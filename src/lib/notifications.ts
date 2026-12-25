import prisma from "@/lib/prisma";
import {
  formatNotificationHtml,
  sendTelegramMessage,
} from "@/lib/telegram";
import type {
  NotificationStatus,
  NotificationType,
} from "@/generated/prisma/enums";

/**
 * Notification persistence + Telegram delivery (server-side only).
 *
 * Every notification is first stored as PENDING, then delivery is
 * attempted via the Telegram bot and the row is marked SENT or FAILED
 * (with a failureReason). Delivery failures never throw to callers —
 * a broken bot must not break payments.
 */

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  subscriptionId?: string | null;
  paymentId?: string | null;
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<void> {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        subscriptionId: input.subscriptionId ?? null,
        paymentId: input.paymentId ?? null,
        status: "PENDING",
      },
    });
    await deliverNotification(notification.id);
  } catch (error) {
    console.error("[notifications] failed to create/deliver", error);
  }
}

/** Attempt Telegram delivery for one stored notification. */
export async function deliverNotification(
  notificationId: string,
): Promise<NotificationStatus | null> {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: { user: { select: { telegramId: true } } },
  });
  if (!notification) return null;
  if (notification.status === "SENT") return "SENT";

  const fail = async (reason: string) => {
    await prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: "FAILED",
        failedAt: new Date(),
        failureReason: reason.slice(0, 500),
      },
    });
    return "FAILED" as const;
  };

  if (!notification.user.telegramId) {
    return fail("User has no Telegram account linked");
  }

  try {
    await sendTelegramMessage(
      notification.user.telegramId,
      formatNotificationHtml(notification.title, notification.message),
    );
    await prisma.notification.update({
      where: { id: notificationId },
      data: { status: "SENT", sentAt: new Date(), failureReason: null },
    });
    return "SENT";
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Telegram delivery failed";
    return fail(reason);
  }
}

/**
 * Broadcast an announcement to every registered user.
 * Returns delivery tallies for the admin UI.
 */
export async function broadcastAnnouncement(input: {
  title: string;
  message: string;
}): Promise<{ created: number; sent: number; failed: number }> {
  const users = await prisma.user.findMany({ select: { id: true } });
  let sent = 0;
  let failed = 0;

  for (const user of users) {
    const notification = await prisma.notification.create({
      data: {
        userId: user.id,
        type: "ANNOUNCEMENT",
        title: input.title,
        message: input.message,
        status: "PENDING",
      },
    });
    const status = await deliverNotification(notification.id);
    if (status === "SENT") sent += 1;
    else failed += 1;
  }

  return { created: users.length, sent, failed };
}
