"use client";

import { useCallback, useEffect, useState } from "react";
import { IconBrandTelegram, IconSend } from "@tabler/icons-react";
import { getAllNotifications, sendAnnouncement } from "@/actions/admin";
import { AdminToolbar, RelationDialog } from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { formatDateTime, humanizeEnum } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllNotifications>>[number];

/** Delivery is derived from the row — there is no status enum/column. */
function deliveryOf(row: Row): { label: string; value: string } {
  if (row.sentAt) return { label: "Delivered", value: "SENT" };
  if (row.failedAt) return { label: "Failed", value: "FAILED" };
  return { label: "Not sent", value: "PENDING" };
}

export default function AdminNotificationsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await getAllNotifications());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = rows.filter((r) =>
    `${r.title} ${r.message} ${r.user.name} ${r.type} ${deliveryOf(r).label}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const onSend = async () => {
    setSending(true);
    const result = await sendAnnouncement({ title, message });
    setSending(false);
    if (!result.ok) {
      toast.add({ title: "Could not send announcement", description: result.error, type: "error" });
      return;
    }
    toast.add({
      title: "Announcement sent",
      description: `${result.data.sent} delivered on Telegram, ${result.data.failed} failed, ${result.data.noTelegram} without a linked Telegram account (of ${result.data.created} users). Everyone also gets it in-app.`,
      type: "success",
    });
    setTitle("");
    setMessage("");
    void load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Notifications ({rows.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every in-app notification and its Telegram delivery status.
          Payment confirmations are created automatically.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Send announcement to all users</CardTitle>
          <CardDescription>
            Creates a notification for every registered user and delivers it
            via the Telegram bot in the standard Hope Apartments format.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="ann-title">Title</Label>
            <Input
              id="ann-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Office hours this week"
              maxLength={120}
              disabled={sending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ann-message">Message</Label>
            <Textarea
              id="ann-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the announcement…"
              rows={3}
              maxLength={2000}
              disabled={sending}
            />
          </div>
          <Button
            type="button"
            onClick={() => void onSend()}
            disabled={sending || title.trim().length < 3 || message.trim().length < 5}
          >
            {sending ? <Spinner /> : <IconSend size={15} />}
            {sending ? "Sending…" : "Send announcement via Telegram bot"}
          </Button>
        </CardContent>
      </Card>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search title, user, type or delivery…"
      />

      <Card>
        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconBrandTelegram />
                </EmptyMedia>
                <EmptyTitle>No notifications found</EmptyTitle>
                <EmptyDescription>
                  Notifications appear after payments and announcements.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Notification</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Relations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="font-medium">{row.title}</span>
                      <span className="block max-w-80 truncate text-xs text-muted-foreground">
                        {row.message}
                      </span>
                    </TableCell>
                    <TableCell>
                      <CopyId id={row.id} />
                    </TableCell>
                    <TableCell>{row.user.name}</TableCell>
                    <TableCell>{humanizeEnum(row.type)}</TableCell>
                    <TableCell>
                      <StatusBadge value={deliveryOf(row).value} />
                      <span className="block text-xs text-muted-foreground">
                        {deliveryOf(row).label}
                      </span>
                    </TableCell>
                    <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <RelationDialog
                          title={row.title}
                          description={humanizeEnum(row.type)}
                        >
                          <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                            {row.message}
                          </p>
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <p>User: {row.user.name} ({row.userId})</p>
                            {row.subscriptionId ? (
                              <p>Subscription: <span className="font-mono">{row.subscriptionId}</span></p>
                            ) : null}
                            {row.paymentId ? (
                              <p>Payment: <span className="font-mono">{row.paymentId}</span></p>
                            ) : null}
                            <p>Sent at: {formatDateTime(row.sentAt)}</p>
                            <p>Failed at: {formatDateTime(row.failedAt)}</p>
                            {row.failureReason ? <p>Failure: {row.failureReason}</p> : null}
                          </div>
                        </RelationDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
