import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "Notifications",
  description: "Telegram notifications and announcements sent to your Hope Apartments account.",
  path: "/dashboard/notifications",
});

import { IconBrandTelegram } from "@tabler/icons-react";
import { getMyNotifications } from "@/actions/user";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatDateTime, humanizeEnum } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Delivery is derived from the row — there is no status enum/column. */
function deliveryValue(n: { sentAt: unknown; failedAt: unknown }): string {
  if (n.sentAt) return "SENT";
  if (n.failedAt) return "FAILED";
  return "PENDING";
}

export default async function NotificationsPage() {
  const notifications = await getMyNotifications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Payment confirmations, due-date reminders and announcements.
          Copies are also sent to your Telegram.
        </p>
      </div>

      {notifications.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconBrandTelegram />
            </EmptyMedia>
            <EmptyTitle>No notifications yet</EmptyTitle>
            <EmptyDescription>
              When a payment is verified or an announcement is sent, it will
              appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card>
          <CardContent className="pt-2">
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-medium">{n.title}</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {n.message}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {humanizeEnum(n.type)} · {formatDateTime(n.createdAt)}
                      {n.sentAt ? ` · Sent ${formatDateTime(n.sentAt)}` : ""}
                    </p>
                  </div>
                  <StatusBadge value={deliveryValue(n)} className="shrink-0" />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
