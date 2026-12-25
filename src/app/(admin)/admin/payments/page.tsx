"use client";

import { useCallback, useEffect, useState } from "react";
import { IconReceipt } from "@tabler/icons-react";
import { getAllPayments } from "@/actions/admin";
import { AdminToolbar, RelationDialog } from "@/components/admin/admin-table-tools";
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
import { etbToNumber, formatETB, formatDateTime } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllPayments>>[number];

export default function AdminPaymentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await getAllPayments());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = rows.filter((r) =>
    `${r.user.name} ${r.user.email ?? ""} ${r.subscription.plan.label} ${r.status} ${r.receiptUrl}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const total = rows
    .filter((r) => r.status === "VERIFIED")
    .reduce((sum, r) => sum + etbToNumber(r.amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Payments ({rows.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verified telebirr revenue:{" "}
          <span className="font-semibold tabular-nums">{formatETB(total)}</span>.
          Only verified payments are stored — failures never reach this table.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search user, plan, status or receipt…"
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
                  <IconReceipt />
                </EmptyMedia>
                <EmptyTitle>No payments found</EmptyTitle>
                <EmptyDescription>
                  Verified payments will appear here once members pay.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.user.name}</TableCell>
                    <TableCell>
                      <CopyId id={row.id} />
                    </TableCell>
                    <TableCell>
                      {row.subscription.plan.apartment.name} · {row.subscription.plan.label}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatETB(row.amount)}
                    </TableCell>
                    <TableCell>{row.method}</TableCell>
                    <TableCell>
                      <StatusBadge value={row.status} />
                    </TableCell>
                    <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <RelationDialog
                          title={`Payment ${formatETB(row.amount)}`}
                          description={`${row.user.name} · ${formatDateTime(row.createdAt)}`}
                        >
                          <div className="space-y-2 text-xs">
                            <p>
                              <span className="text-muted-foreground">Receipt URL:</span>{" "}
                              <a
                                href={row.receiptUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="break-all text-primary underline"
                              >
                                {row.receiptUrl}
                              </a>
                            </p>
                            {row.resolvedUrl ? (
                              <p className="break-all">
                                <span className="text-muted-foreground">Resolved URL:</span>{" "}
                                <span className="font-mono">{row.resolvedUrl}</span>
                              </p>
                            ) : null}
                            <p>
                              <span className="text-muted-foreground">Subscription ID:</span>{" "}
                              <span className="font-mono">{row.subscriptionId}</span>
                            </p>
                            {row.failureReason ? (
                              <p>
                                <span className="text-muted-foreground">Failure:</span>{" "}
                                {row.failureReason}
                              </p>
                            ) : null}
                            {row.responsePayload ? (
                              <details>
                                <summary className="cursor-pointer font-medium">
                                  links.et response payload
                                </summary>
                                <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-muted/60 p-3 font-mono text-[11px]">
                                  {JSON.stringify(row.responsePayload, null, 2)}
                                </pre>
                              </details>
                            ) : null}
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
