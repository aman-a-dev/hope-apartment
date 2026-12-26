import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "My subscriptions",
  description: "Track your Hope Apartments apartment and commercial space subscriptions and installment progress.",
  path: "/dashboard/subscriptions",
});

import { IconArrowRight, IconSubscript } from "@tabler/icons-react";
import { getMySubscriptions } from "@/actions/user";
import { StatusBadge } from "@/components/common/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { formatETB, formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage() {
  const subscriptions = await getMySubscriptions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My subscriptions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your Hope Apartments payment plans and progress.
        </p>
      </div>

      {subscriptions.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconSubscript />
            </EmptyMedia>
            <EmptyTitle>No subscriptions yet</EmptyTitle>
            <EmptyDescription>
              Choose an apartment plan to start your monthly payments.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/plans" className={cn(buttonVariants(), "rounded-full")}>
              Browse payment plans <IconArrowRight size={15} />
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {subscriptions.map((sub) => (
            <Card key={sub.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      {sub.plan.apartment.name} · {sub.plan.label}
                    </CardTitle>
                    <CardDescription>
                      {formatETB(sub.monthlyPrice)} / month · Total{" "}
                      {formatETB(sub.totalPrice)}
                    </CardDescription>
                  </div>
                  <StatusBadge value={sub.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress
                  value={
                    sub.termMonths > 0
                      ? Math.round((sub.monthsPaid / sub.termMonths) * 100)
                      : 0
                  }
                />
                <p className="text-sm text-muted-foreground">
                  {sub.monthsPaid} of {sub.termMonths} months paid
                  {sub.nextPaymentDueAt
                    ? ` · Next due ${formatDate(sub.nextPaymentDueAt)}`
                    : ""}
                  {sub.startedAt ? ` · Started ${formatDate(sub.startedAt)}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/dashboard/subscriptions/${sub.id}`}
                    className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
                  >
                    Details
                  </Link>
                  {sub.status !== "CANCELLED" && sub.status !== "COMPLETED" ? (
                    <Link
                      href={`/dashboard/subscriptions/${sub.id}/checkout`}
                      className={cn(buttonVariants(), "rounded-full")}
                    >
                      Pay / verify <IconArrowRight size={15} />
                    </Link>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
