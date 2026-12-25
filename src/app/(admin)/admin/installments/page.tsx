"use client";

import { useCallback, useEffect, useState } from "react";
import { IconCreditCard, IconReceipt } from "@tabler/icons-react";
import { getAllInstallments } from "@/actions/admin";
import {
  AdminToolbar,
  CountDialogButton,
  RelationDialog,
} from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { etbToNumber, formatETB, formatDate, formatDateTime } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllInstallments>>[number];

export default function AdminInstallmentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await getAllInstallments());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = rows.filter((r) =>
    `${r.subscription.user.name} ${r.subscription.plan.label} ${r.status}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const overdueCount = rows.filter((r) => r.status === "OVERDUE").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Installments ({rows.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monthly billing periods. {overdueCount} overdue — the daily cron
          marks these and notifies members on Telegram.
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
                  <IconCreditCard />
                </EmptyMedia>
                <EmptyTitle>No installments found</EmptyTitle>
                <EmptyDescription>
                  Installments are created as members pay each month.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Month</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Paid / Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Relations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">
                      {row.subscription.user.name}
                    </TableCell>
                    <TableCell>
                      <CopyId id={row.id} />
                    </TableCell>
                    <TableCell className="tabular-nums">#{row.installmentNumber}</TableCell>
                    <TableCell>
                      {formatDate(row.periodStart)} – {formatDate(row.periodEnd)}
                    </TableCell>
                    <TableCell>{formatDate(row.dueDate)}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatETB(row.amountPaid)} / {formatETB(row.amountDue)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={row.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <CountDialogButton
                          count={row._count.payments}
                          icon={<IconReceipt size={14} />}
                          title={`Payments — month ${row.installmentNumber}`}
                          description={`${row.subscription.user.name} · ${row.subscription.plan.label}`}
                          emptyText="No payments against this installment yet."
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
                        <RelationDialog
                          title={`Month ${row.installmentNumber} — ${row.subscription.user.name}`}
                          description={`${row.subscription.plan.apartment.name} · ${row.subscription.plan.label}`}
                        >
                          <p className="text-xs text-muted-foreground">
                            Subscription ID:{" "}
                            <span className="font-mono">{row.subscriptionId}</span>
                          </p>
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
