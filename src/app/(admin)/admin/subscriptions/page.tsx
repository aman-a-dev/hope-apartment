"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCalendarDue, IconReceipt, IconSubscript } from "@tabler/icons-react";
import { getAllSubscriptions, setSubscriptionStatus } from "@/actions/admin";
import {
  AdminToolbar,
  CountDialogButton,
  RelationDialog,
} from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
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
import { toast } from "@/components/ui/toast";
import { etbToNumber, formatETB, formatDate, formatDateTime } from "@/lib/utils";
import type { SubscriptionStatus } from "@/generated/prisma/enums";

type Row = Awaited<ReturnType<typeof getAllSubscriptions>>[number];

const STATUSES: SubscriptionStatus[] = [
  "PENDING_PAYMENT",
  "ACTIVE",
  "PAST_DUE",
  "PAUSED",
  "COMPLETED",
  "CANCELLED",
];

export default function AdminSubscriptionsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await getAllSubscriptions());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = rows.filter((r) =>
    `${r.user.name} ${r.user.email ?? ""} ${r.plan.label} ${r.plan.apartment.name} ${r.status}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const changeStatus = async (row: Row, status: SubscriptionStatus) => {
    setBusyId(row.id);
    const result = await setSubscriptionStatus(row.id, status);
    setBusyId(null);
    if (!result.ok) {
      toast.add({ title: "Could not update status", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: "Subscription updated", description: `${row.user.name} → ${status}`, type: "success" });
    router.refresh();
    void load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Subscriptions ({rows.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All member subscriptions. Change status for pauses, cancellations
          and manual corrections.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search user, plan or status…"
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
                  <IconSubscript />
                </EmptyMedia>
                <EmptyTitle>No subscriptions found</EmptyTitle>
                <EmptyDescription>Try a different search.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Next due</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="font-medium">{row.user.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {row.user.telegramUsername
                          ? `@${row.user.telegramUsername}`
                          : row.user.email}
                      </span>
                    </TableCell>
                    <TableCell>
                      <CopyId id={row.id} />
                    </TableCell>
                    <TableCell>
                      {row.plan.apartment.name} · {row.plan.label}
                      <span className="block text-xs text-muted-foreground tabular-nums">
                        {formatETB(row.monthlyPrice)}/mo
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {row.monthsPaid}/{row.termMonths}
                      <span className="block text-xs text-muted-foreground">
                        {row._count.payments} payments · {row._count.installments} inst.
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        <CountDialogButton
                          count={row._count.payments}
                          icon={<IconReceipt size={14} />}
                          title={`Payments — ${row.user.name}`}
                          description={`${row.plan.label} subscription payments.`}
                          emptyText="No payments for this subscription yet."
                        >
                          <ul className="divide-y divide-border">
                            {row.payments.map((p) => (
                              <li
                                key={p.id}
                                className="flex items-center justify-between gap-2 py-2.5"
                              >
                                <span className="tabular-nums">
                                  {formatETB(etbToNumber(p.amount))}
                                  <span className="block text-xs text-muted-foreground">
                                    {formatDateTime(p.createdAt)} · {p.method}
                                  </span>
                                </span>
                                <StatusBadge value={p.status} />
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                        <CountDialogButton
                          count={row._count.installments}
                          icon={<IconCalendarDue size={14} />}
                          title={`Installments — ${row.user.name}`}
                          description="Monthly billing periods for this subscription."
                          emptyText="No installments yet."
                        >
                          <ul className="divide-y divide-border">
                            {row.installments.map((i) => (
                              <li
                                key={i.id}
                                className="flex items-center justify-between gap-2 py-2.5"
                              >
                                <span>
                                  Month #{i.installmentNumber} ·{" "}
                                  {formatDate(i.dueDate)}
                                  <span className="block text-xs text-muted-foreground tabular-nums">
                                    {formatETB(i.amountPaid)} / {formatETB(i.amountDue)} paid
                                  </span>
                                </span>
                                <StatusBadge value={i.status} />
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={row.status} />
                    </TableCell>
                    <TableCell>{formatDate(row.nextPaymentDueAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <RelationDialog
                          title={`${row.user.name} — ${row.plan.label}`}
                          description={`Started ${formatDate(row.startedAt)} · Ends ${formatDate(row.expiresAt)}`}
                        >
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-muted/60 p-3">
                              <p className="text-xs text-muted-foreground">Paid so far</p>
                              <p className="mt-1 font-semibold tabular-nums">
                                {formatETB(etbToNumber(row.monthlyPrice) * row.monthsPaid)}
                              </p>
                            </div>
                            <div className="rounded-xl bg-muted/60 p-3">
                              <p className="text-xs text-muted-foreground">Remaining</p>
                              <p className="mt-1 font-semibold tabular-nums">
                                {formatETB(etbToNumber(row.monthlyPrice) * row.monthsRemaining)}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            User ID: <span className="font-mono">{row.userId}</span> ·
                            Plan ID: <span className="font-mono">{row.planId}</span>
                          </p>
                        </RelationDialog>
                        <NativeSelect
                          value={row.status}
                          disabled={busyId === row.id}
                          onChange={(e) =>
                            void changeStatus(row, e.target.value as SubscriptionStatus)
                          }
                          aria-label={`Status for ${row.user.name}`}
                        >
                          {STATUSES.map((s) => (
                            <NativeSelectOption key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                        {busyId === row.id ? <Spinner /> : null}
                        <Button variant="ghost" size="icon-sm" className="hidden" aria-hidden tabIndex={-1} />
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
