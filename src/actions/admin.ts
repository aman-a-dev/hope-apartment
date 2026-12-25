"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { broadcastAnnouncement } from "@/lib/notifications";
import { parseETBInput } from "@/lib/utils";
import type { ActionResult } from "@/actions/user";
import type {
  SubscriptionStatus,
  UserRole,
} from "@/generated/prisma/enums";

/**
 * Admin server actions. Every action re-verifies ADMIN role on the
 * server — the admin layout/page guards are UX, not security.
 */

async function requireAdminUser() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/apartments");
  revalidatePath("/admin/plans");
  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/installments");
  revalidatePath("/admin/notifications");
  revalidatePath("/admin/database");
  revalidatePath("/dashboard");
}

export async function getAdminStats() {
  const admin = await requireAdminUser();
  if (!admin) return null;

  const [users, subscriptions, payments, revenue, apartments] =
    await Promise.all([
      prisma.user.count(),
      prisma.subscription.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.payment.count({ where: { status: "VERIFIED" } }),
      prisma.payment.aggregate({
        where: { status: "VERIFIED" },
        _sum: { amount: true },
      }),
      prisma.apartment.count(),
      prisma.plan.count(),
    ]);

  const byStatus = Object.fromEntries(
    subscriptions.map((s) => [s.status, s._count._all]),
  ) as Partial<Record<SubscriptionStatus, number>>;

  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const recentPayments = await prisma.payment.findMany({
    where: { status: "VERIFIED", createdAt: { gte: last30Days[0] } },
    select: { amount: true, createdAt: true },
  });
  const revenueByDay = last30Days.map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const total = recentPayments
      .filter((p) => p.createdAt >= day && p.createdAt < next)
      .reduce((sum, p) => sum + p.amount.toNumber(), 0);
    return {
      date: day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      revenue: total,
    };
  });

  const planMix = await prisma.subscription.groupBy({
    by: ["planId"],
    _count: { _all: true },
  });
  const plans = await prisma.plan.findMany({
    include: { apartment: { select: { name: true } } },
  });
  const subscriptionsByPlan = planMix.map((row) => ({
    name:
      plans.find((p) => p.id === row.planId)?.label ?? "Unknown plan",
    apartment:
      plans.find((p) => p.id === row.planId)?.apartment.name ?? "",
    subscriptions: row._count._all,
  }));

  return {
    totalUsers: users,
    verifiedPayments: payments,
    totalRevenue: revenue._sum.amount?.toNumber() ?? 0,
    apartments,
    plans: plans.length,
    subscriptionsByStatus: byStatus,
    activeSubscriptions: byStatus.ACTIVE ?? 0,
    pendingSubscriptions: byStatus.PENDING_PAYMENT ?? 0,
    revenueByDay,
    subscriptionsByPlan,
  };
}

export async function searchUsers(query: string) {
  if (!(await requireAdminUser())) return [];
  const q = query.trim();
  return prisma.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { telegramUsername: { contains: q, mode: "insensitive" } },
            { id: { contains: q } },
          ],
        }
      : undefined,
    include: {
      _count: { select: { subscriptions: true, payments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getAllUsers() {
  return searchUsers("");
}

export async function getAllApartments() {
  if (!(await requireAdminUser())) return [];
  return prisma.apartment.findMany({
    include: { plans: { orderBy: { termMonths: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getAllPlans() {
  if (!(await requireAdminUser())) return [];
  return prisma.plan.findMany({
    include: { apartment: true },
    orderBy: [{ apartment: { sortOrder: "asc" } }, { termMonths: "asc" }],
  });
}

export async function getAllSubscriptions() {
  if (!(await requireAdminUser())) return [];
  return prisma.subscription.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, telegramUsername: true } },
      plan: { include: { apartment: true } },
      _count: { select: { payments: true, installments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function getAllPayments() {
  if (!(await requireAdminUser())) return [];
  return prisma.payment.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      subscription: {
        include: { plan: { include: { apartment: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function getAllInstallments() {
  if (!(await requireAdminUser())) return [];
  return prisma.installment.findMany({
    include: {
      subscription: {
        include: {
          user: { select: { id: true, name: true } },
          plan: { include: { apartment: true } },
        },
      },
    },
    orderBy: { dueDate: "asc" },
    take: 200,
  });
}

export async function getAllNotifications() {
  if (!(await requireAdminUser())) return [];
  return prisma.notification.findMany({
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

const setRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["USER", "ADMIN"]),
});

export async function setUserRole(
  userId: string,
  role: UserRole,
): Promise<ActionResult> {
  const admin = await requireAdminUser();
  if (!admin) return { ok: false, error: "Admin access required." };
  const parsed = setRoleSchema.safeParse({ userId, role });
  if (!parsed.success) return { ok: false, error: "Invalid role change." };
  if (parsed.data.userId === admin.id && parsed.data.role === "USER") {
    return { ok: false, error: "You cannot demote your own account." };
  }
  await prisma.user.update({
    where: { id: parsed.data.userId },
    data: { role: parsed.data.role },
  });
  revalidateAdmin();
  return { ok: true, data: undefined };
}

const subscriptionStatusSchema = z.object({
  subscriptionId: z.string().min(1),
  status: z.enum([
    "PENDING_PAYMENT",
    "ACTIVE",
    "PAST_DUE",
    "PAUSED",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export async function setSubscriptionStatus(
  subscriptionId: string,
  status: SubscriptionStatus,
): Promise<ActionResult> {
  if (!(await requireAdminUser())) {
    return { ok: false, error: "Admin access required." };
  }
  const parsed = subscriptionStatusSchema.safeParse({
    subscriptionId,
    status,
  });
  if (!parsed.success) return { ok: false, error: "Invalid status." };
  await prisma.subscription.update({
    where: { id: parsed.data.subscriptionId },
    data: {
      status: parsed.data.status,
      cancelledAt:
        parsed.data.status === "CANCELLED" ? new Date() : undefined,
    },
  });
  revalidateAdmin();
  return { ok: true, data: undefined };
}

const planPriceSchema = z.object({
  planId: z.string().min(1),
  monthlyPrice: z.number().positive().max(10_000_000),
});

export async function updatePlanPrice(
  planId: string,
  monthlyPriceInput: string,
): Promise<ActionResult> {
  if (!(await requireAdminUser())) {
    return { ok: false, error: "Admin access required." };
  }
  const monthly = parseETBInput(monthlyPriceInput);
  const parsed = planPriceSchema.safeParse({
    planId,
    monthlyPrice: monthly ?? -1,
  });
  if (!parsed.success || monthly === null) {
    return { ok: false, error: "Enter a valid monthly price in ETB." };
  }

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return { ok: false, error: "Plan not found." };

  await prisma.plan.update({
    where: { id: planId },
    data: {
      monthlyPrice: monthly,
      totalPrice: monthly * plan.termMonths,
    },
  });
  revalidateAdmin();
  revalidatePath("/apartments");
  revalidatePath("/plans");
  return { ok: true, data: undefined };
}

export async function togglePlanActive(
  planId: string,
  isActive: boolean,
): Promise<ActionResult> {
  if (!(await requireAdminUser())) {
    return { ok: false, error: "Admin access required." };
  }
  await prisma.plan.update({ where: { id: planId }, data: { isActive } });
  revalidateAdmin();
  revalidatePath("/apartments");
  revalidatePath("/plans");
  return { ok: true, data: undefined };
}

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(120),
  message: z.string().trim().min(5).max(2000),
});

export async function sendAnnouncement(input: {
  title: string;
  message: string;
}): Promise<
  ActionResult<{ created: number; sent: number; failed: number }>
> {
  if (!(await requireAdminUser())) {
    return { ok: false, error: "Admin access required." };
  }
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Title (3–120 chars) and message (5–2000 chars) are required.",
    };
  }
  const result = await broadcastAnnouncement(parsed.data);
  revalidateAdmin();
  return { ok: true, data: result };
}

/** Counts + recent rows for every table, for the Database explorer. */
export async function getDatabaseOverview() {
  if (!(await requireAdminUser())) return null;
  const [
    users,
    sessions,
    accounts,
    apartments,
    plans,
    subscriptions,
    installments,
    payments,
    notifications,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.session.count(),
    prisma.account.count(),
    prisma.apartment.count(),
    prisma.plan.count(),
    prisma.subscription.count(),
    prisma.installment.count(),
    prisma.payment.count(),
    prisma.notification.count(),
  ]);
  return [
    { table: "user", label: "Users", count: users, href: "/admin/users" },
    { table: "session", label: "Sessions", count: sessions, href: "/admin/database" },
    { table: "account", label: "Accounts", count: accounts, href: "/admin/database" },
    { table: "apartment", label: "Apartments", count: apartments, href: "/admin/apartments" },
    { table: "plan", label: "Plans", count: plans, href: "/admin/plans" },
    { table: "subscription", label: "Subscriptions", count: subscriptions, href: "/admin/subscriptions" },
    { table: "installment", label: "Installments", count: installments, href: "/admin/installments" },
    { table: "payment", label: "Payments", count: payments, href: "/admin/payments" },
    { table: "notification", label: "Notifications", count: notifications, href: "/admin/notifications" },
  ];
}
