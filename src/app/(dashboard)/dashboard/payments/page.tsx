import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "My payments",
  description: "Review your Hope Apartments telebirr payments and installment history.",
  path: "/dashboard/payments",
});

import { IconArrowRight, IconReceipt } from "@tabler/icons-react";
import { getMyPayments } from "@/actions/user";
import { StatusBadge } from "@/components/common/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatETB, formatDateTime, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const payments = await getMyPayments();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every verified telebirr payment against your subscriptions.
        </p>
      </div>

      {payments.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconReceipt />
            </EmptyMedia>
            <EmptyTitle>No payments yet</EmptyTitle>
            <EmptyDescription>
              Verified payments will appear here after you pay and submit a
              receipt.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/dashboard/subscriptions" className={cn(buttonVariants(), "rounded-full")}>
              Go to subscriptions <IconArrowRight size={15} />
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <Card>
          <CardContent className="pt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{formatDateTime(p.createdAt)}</TableCell>
                    <TableCell>
                      {p.subscription.plan.apartment.name} · {p.subscription.plan.label}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatETB(p.amount)}
                    </TableCell>
                    <TableCell>{p.method}</TableCell>
                    <TableCell>
                      <StatusBadge value={p.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
