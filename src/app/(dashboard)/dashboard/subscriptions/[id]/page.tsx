import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "Subscription details",
  description: "Details and installment schedule for your Hope Apartments subscription.",
  path: "/dashboard/subscriptions",
});

import { notFound } from "next/navigation";
import { IconArrowLeft, IconReceipt } from "@tabler/icons-react";
import { getMySubscription } from "@/actions/user";
import { StatusBadge } from "@/components/common/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatETB, formatDate, formatDateTime, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sub = await getMySubscription(id);
  if (!sub) notFound();

  const canPay = sub.status !== "CANCELLED" && sub.status !== "COMPLETED";

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/subscriptions"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <IconArrowLeft size={15} /> All subscriptions
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {sub.plan.apartment.name} · {sub.plan.label}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatETB(sub.monthlyPrice)} / month · Total {formatETB(sub.totalPrice)} ·{" "}
            {sub.termMonths} months
          </p>
        </div>
        <StatusBadge value={sub.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Progress</CardTitle>
          <CardDescription>
            {sub.monthsPaid} paid · {sub.monthsRemaining} remaining
            {sub.startedAt ? ` · Started ${formatDate(sub.startedAt)}` : " · Not started yet (awaiting first payment)"}
            {sub.expiresAt ? ` · Ends ${formatDate(sub.expiresAt)}` : ""}
            {sub.nextPaymentDueAt ? ` · Next due ${formatDate(sub.nextPaymentDueAt)}` : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress
            value={
              sub.termMonths > 0
                ? Math.round((sub.monthsPaid / sub.termMonths) * 100)
                : 0
            }
          />
          <div className="flex flex-wrap gap-2">
            {canPay ? (
              <Link
                href={`/dashboard/subscriptions/${sub.id}/checkout`}
                className={cn(buttonVariants(), "rounded-full")}
              >
                <IconReceipt size={15} /> Pay this month
              </Link>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Installments</CardTitle>
          <CardDescription>One row per monthly billing period.</CardDescription>
        </CardHeader>
        <CardContent>
          {sub.installments.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No installments yet — your first month is created when your
              first payment is verified.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sub.installments.map((inst) => (
                  <TableRow key={inst.id}>
                    <TableCell>{inst.installmentNumber}</TableCell>
                    <TableCell>
                      {formatDate(inst.periodStart)} – {formatDate(inst.periodEnd)}
                    </TableCell>
                    <TableCell>{formatDate(inst.dueDate)}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatETB(inst.amountPaid)} / {formatETB(inst.amountDue)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={inst.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {sub.payments.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No verified payments yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {sub.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    <span className="font-medium tabular-nums">{formatETB(p.amount)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatDateTime(p.createdAt)} · {p.method}
                    </span>
                  </span>
                  <StatusBadge value={p.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
