import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";
import { formatETB } from "@/lib/utils";

/**
 * Billing cron: mark overdue installments and send due-date reminders.
 *
 * Protect with CRON_SECRET (Authorization: Bearer <CRON_SECRET>)
 * or rely on the deployment platform's cron auth.
 * Schedule: daily (see vercel.json / platform cron config).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { ok: false, error: "CRON_SECRET is not configured" },
        { status: 500 },
      );
    }
  } else {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  const now = new Date();
  const soon = new Date(now);
  soon.setDate(soon.getDate() + 3);

  const [overdue, dueSoon] = await Promise.all([
    prisma.installment.findMany({
      where: {
        status: { in: ["PENDING", "PARTIALLY_PAID"] },
        dueDate: { lt: now },
      },
      include: { subscription: { select: { id: true, userId: true, monthlyPrice: true } } },
      take: 500,
    }),
    prisma.installment.findMany({
      where: {
        status: { in: ["PENDING", "PARTIALLY_PAID"] },
        dueDate: { gte: now, lte: soon },
      },
      include: { subscription: { select: { id: true, userId: true, monthlyPrice: true } } },
      take: 500,
    }),
  ]);

  // Overdue transition is idempotent: only PENDING/PARTIALLY_PAID rows are
  // selected above, so each installment notifies exactly once — the next
  // daily run only sees it after the status flips to OVERDUE.
  let overdueMarked = 0;
  for (const inst of overdue) {
    const flipped = await prisma.installment.updateMany({
      where: { id: inst.id, status: { in: ["PENDING", "PARTIALLY_PAID"] } },
      data: { status: "OVERDUE" },
    });
    if (flipped.count === 0) continue; // already handled by a concurrent run
    overdueMarked += 1;
    await prisma.subscription.updateMany({
      where: { id: inst.subscriptionId, status: "ACTIVE" },
      data: { status: "PAST_DUE" },
    });
    await createNotification({
      userId: inst.subscription.userId,
      type: "PAYMENT_DUE",
      title: "Payment overdue",
      message: `Your ${formatETB(inst.subscription.monthlyPrice)} installment (month ${inst.installmentNumber}) is overdue. Please pay and verify in your dashboard to stay active.`,
      subscriptionId: inst.subscriptionId,
    });
  }

  // Due-soon reminders: skip if this user already got a reminder for this
  // subscription today, so daily cron runs don't spam every day of the window.
  let remindersSent = 0;
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  for (const inst of dueSoon) {
    const already = await prisma.notification.findFirst({
      where: {
        userId: inst.subscription.userId,
        subscriptionId: inst.subscriptionId,
        type: "BILLING_REMINDER",
        createdAt: { gte: startOfToday },
      },
      select: { id: true },
    });
    if (already) continue;
    remindersSent += 1;
    await createNotification({
      userId: inst.subscription.userId,
      type: "BILLING_REMINDER",
      title: "Payment due soon",
      message: `Your ${formatETB(inst.subscription.monthlyPrice)} installment is due on ${inst.dueDate.toLocaleDateString("en-GB")}. Pay via telebirr and verify in your dashboard.`,
      subscriptionId: inst.subscriptionId,
    });
  }

  return NextResponse.json({
    ok: true,
    overdueMarked,
    remindersSent,
  });
}
