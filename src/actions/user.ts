"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { extractReceiptUrl } from "@/lib/payment/extract";
import {
  verifyImagePayment,
  verifyReceiptUrlPayment,
} from "@/lib/payment/service";
import { formatETB } from "@/lib/utils";
import type { ApartmentModel as Apartment, PlanModel as Plan } from "@/generated/prisma/models";

/**
 * User-facing server actions.
 * Every action re-checks the session and ownership on the server.
 * Prices are always read from the database Plan row — never trusted
 * from the client.
 */

export type CatalogueApartment = Apartment & { plans: Plan[] };

export async function getCatalogue(): Promise<CatalogueApartment[]> {
  return prisma.apartment.findMany({
    where: { isActive: true },
    include: {
      plans: {
        where: { isActive: true },
        orderBy: { termMonths: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPlanById(planId: string) {
  return prisma.plan.findFirst({
    where: { id: planId, isActive: true },
    include: { apartment: true },
  });
}

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const createSubscriptionSchema = z.object({
  planId: z.string().min(1),
});

/**
 * Create a PENDING_PAYMENT subscription from a plan.
 * Idempotent per user+plan while an open subscription exists.
 */
export async function createSubscription(
  planIdInput: string,
): Promise<ActionResult<{ subscriptionId: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in with Telegram first." };

  const parsed = createSubscriptionSchema.safeParse({ planId: planIdInput });
  if (!parsed.success) return { ok: false, error: "Invalid plan selected." };

  const plan = await prisma.plan.findFirst({
    where: { id: parsed.data.planId, isActive: true },
    include: { apartment: true },
  });
  if (!plan) return { ok: false, error: "That plan is not available." };

  const existing = await prisma.subscription.findFirst({
    where: {
      userId: user.id,
      planId: plan.id,
      status: { in: ["PENDING_PAYMENT", "ACTIVE", "PAST_DUE", "PAUSED"] },
    },
    select: { id: true },
  });
  if (existing) {
    return { ok: true, data: { subscriptionId: existing.id } };
  }

  const subscription = await prisma.subscription.create({
    data: {
      userId: user.id,
      planId: plan.id,
      status: "PENDING_PAYMENT",
      monthlyPrice: plan.monthlyPrice,
      totalPrice: plan.totalPrice,
      termMonths: plan.termMonths,
      monthsRemaining: plan.termMonths,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { ok: true, data: { subscriptionId: subscription.id } };
}

export async function getMySubscriptions() {
  const user = await getCurrentUser();
  if (!user) return [];
  return prisma.subscription.findMany({
    where: { userId: user.id },
    include: {
      plan: { include: { apartment: true } },
      installments: { orderBy: { installmentNumber: "asc" }, take: 24 },
      _count: { select: { payments: true, installments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getMySubscription(subscriptionId: string) {
  const user = await getCurrentUser();
  if (!user) return null;
  return prisma.subscription.findFirst({
    where: { id: subscriptionId, userId: user.id },
    include: {
      plan: { include: { apartment: true } },
      installments: { orderBy: { installmentNumber: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getMyPayments() {
  const user = await getCurrentUser();
  if (!user) return [];
  return prisma.payment.findMany({
    where: { userId: user.id },
    include: {
      subscription: {
        include: { plan: { include: { apartment: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getMyNotifications() {
  const user = await getCurrentUser();
  if (!user) return [];
  return prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getDashboardSummary() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [subscriptions, payments, notifications] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId: user.id },
      include: { plan: { include: { apartment: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { userId: user.id, status: "VERIFIED" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const allPayments = await prisma.payment.findMany({
    where: { userId: user.id, status: "VERIFIED" },
    select: { amount: true },
  });
  const totalPaid = allPayments.reduce(
    (sum, p) => sum + p.amount.toNumber(),
    0,
  );
  const active = subscriptions.find((s) => s.status === "ACTIVE");
  const pending = subscriptions.find((s) => s.status === "PENDING_PAYMENT");

  return {
    subscriptions,
    recentPayments: payments,
    recentNotifications: notifications,
    totalPaid,
    activeSubscription: active ?? null,
    pendingSubscription: pending ?? null,
    unreadCount: notifications.filter((n) => !n.readAt).length,
  };
}

const verifyReceiptSchema = z.object({
  subscriptionId: z.string().min(1),
  receiptText: z.string().min(8).max(5000),
});

/** Verify a pasted telebirr SMS / receipt URL against a subscription. */
export async function verifyReceiptPayment(input: {
  subscriptionId: string;
  receiptText: string;
}): Promise<ActionResult<{ subscriptionId: string; message: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in with Telegram first." };

  const parsed = verifyReceiptSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please paste your full telebirr receipt message." };
  }

  const receiptUrl = extractReceiptUrl(parsed.data.receiptText);
  if (!receiptUrl) {
    return {
      ok: false,
      error:
        "No receipt link found in that text. Paste the full telebirr message or just the receipt URL.",
    };
  }

  try {
    const outcome = await verifyReceiptUrlPayment({
      userId: user.id,
      subscriptionId: parsed.data.subscriptionId,
      receiptUrl,
    });
    if (!outcome.ok) return { ok: false, error: outcome.error };

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/subscriptions");
    revalidatePath("/dashboard/payments");
    revalidatePath(`/dashboard/subscriptions/${outcome.subscriptionId}`);
    return {
      ok: true,
      data: {
        subscriptionId: outcome.subscriptionId,
        message: `${formatETB(outcome.amountPaid)} verified. ${outcome.monthsPaid} of ${outcome.monthsPaid + outcome.monthsRemaining} months paid.`,
      },
    };
  } catch (error) {
    console.error("[verifyReceiptPayment]", error);
    return {
      ok: false,
      error:
        "Verification could not be completed right now. Please try again in a moment.",
    };
  }
}

const verifyImageSchema = z.object({
  subscriptionId: z.string().min(1),
  imageBase64: z.string().min(100),
});

/** Verify a telebirr screenshot upload against a subscription. */
export async function verifyImagePaymentAction(input: {
  subscriptionId: string;
  imageBase64: string;
}): Promise<ActionResult<{ subscriptionId: string; message: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in with Telegram first." };

  const parsed = verifyImageSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please upload a clear receipt screenshot." };
  }
  if (parsed.data.imageBase64.length > 7_000_000) {
    return { ok: false, error: "That image is too large. Please use a smaller screenshot." };
  }

  try {
    const outcome = await verifyImagePayment({
      userId: user.id,
      subscriptionId: parsed.data.subscriptionId,
      imageBase64: parsed.data.imageBase64,
    });
    if (!outcome.ok) return { ok: false, error: outcome.error };

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/subscriptions");
    revalidatePath("/dashboard/payments");
    revalidatePath(`/dashboard/subscriptions/${outcome.subscriptionId}`);
    return {
      ok: true,
      data: {
        subscriptionId: outcome.subscriptionId,
        message: `${formatETB(outcome.amountPaid)} verified from your screenshot.`,
      },
    };
  } catch (error) {
    console.error("[verifyImagePaymentAction]", error);
    return {
      ok: false,
      error:
        "We could not verify that image right now. Try the receipt link instead, or upload a clearer screenshot.",
    };
  }
}

export async function cancelSubscription(
  subscriptionId: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const updated = await prisma.subscription.updateMany({
    where: {
      id: subscriptionId,
      userId: user.id,
      status: { in: ["PENDING_PAYMENT", "ACTIVE", "PAST_DUE", "PAUSED"] },
    },
    data: { status: "CANCELLED", cancelledAt: new Date() },
  });
  if (updated.count === 0) {
    return { ok: false, error: "This subscription cannot be cancelled." };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { ok: true, data: undefined };
}
