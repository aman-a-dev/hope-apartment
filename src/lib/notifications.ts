import prisma from "@/lib/prisma";
import {
  formatNotificationHtml,
  sendTelegramMessage,
} from "@/lib/telegram";
import type { NotificationType } from "@/generated/prisma/enums";

/**
 * Notification persistence + Telegram delivery (server-side only).
 *
 * There is no delivery-status enum: outcome is derived from the row —
 * `sentAt` set = delivered to Telegram, `failedAt`/`failureReason` set =
 * delivery failed, neither = not attempted yet. Delivery failures never
 * throw to callers — a broken bot must not break payments.
 */

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  subscriptionId?: string | null;
  paymentId?: string | null;
}

export type DeliveryOutcome = "sent" | "failed" | "skipped";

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
): Promise<DeliveryOutcome | null> {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: { user: { select: { telegramId: true } } },
  });
  if (!notification) return null;
  if (notification.sentAt) return "sent";

  const fail = async (reason: string) => {
    await prisma.notification.update({
      where: { id: notificationId },
      data: { failedAt: new Date(), failureReason: reason.slice(0, 500) },
    });
    return "failed" as const;
  };

  if (!notification.user.telegramId) {
    return fail("User has no Telegram account linked (telegramId missing)");
  }

  try {
    await sendTelegramMessage(
      notification.user.telegramId,
      formatNotificationHtml(notification.title, notification.message),
    );
    await prisma.notification.update({
      where: { id: notificationId },
      data: { sentAt: new Date(), failedAt: null, failureReason: null },
    });
    return "sent";
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Telegram delivery failed";
    return fail(reason);
  }
}

/**
 * Broadcast an announcement to every registered user.
 * Every user gets an in-app Notification row; users with a linked
 * Telegram id also receive the bot message. Returns delivery tallies.
 */
export async function broadcastAnnouncement(input: {
  title: string;
  message: string;
}): Promise<{ created: number; sent: number; failed: number; noTelegram: number }> {
  const users = await prisma.user.findMany({
    select: { id: true, telegramId: true },
  });
  let sent = 0;
  let failed = 0;
  let noTelegram = 0;

  for (const user of users) {
    const notification = await prisma.notification.create({
      data: {
        userId: user.id,
        type: "ANNOUNCEMENT",
        title: input.title,
        message: input.message,
      },
    });
    if (!user.telegramId) {
      noTelegram += 1;
      continue;
    }
    const outcome = await deliverNotification(notification.id);
    if (outcome === "sent") sent += 1;
    else failed += 1;
  }

  return { created: users.length, sent, failed, noTelegram };
}
