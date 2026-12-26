import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "My dashboard",
  description: "Your Hope Apartments member dashboard — subscriptions, payments and notifications in one place.",
  path: "/dashboard",
});

import {
  IconArrowRight,
  IconBrandTelegram,
  IconCreditCard,
  IconReceipt,
  IconShieldLock,
  IconSubscript,
} from "@tabler/icons-react";
import { getDashboardSummary } from "@/actions/user";
import { requireUser } from "@/lib/session";
import { StatusBadge } from "@/components/common/status-badge";
import { PaymentGuideDialog } from "@/components/payment/payment-guide-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatETB, formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const summary = await getDashboardSummary();
  const isAdmin = user.role === "ADMIN";

  const active = summary?.activeSubscription ?? null;
  const pending = summary?.pendingSubscription ?? null;
  const focus = active ?? pending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.telegramUsername
              ? `@${user.telegramUsername} · `
              : ""}
            Track your Hope Apartments subscription and monthly payments.
          </p>
        </div>
        {isAdmin ? (
          <Link
            href="/admin"
            className={cn(buttonVariants(), "gap-2 rounded-full")}
          >
            <IconShieldLock size={16} /> Open admin panel
          </Link>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <IconCreditCard size={14} /> Total paid
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatETB(summary?.totalPaid ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Across all verified payments
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <IconSubscript size={14} /> Subscription
            </CardDescription>
            <CardTitle className="text-2xl">
              {focus ? (
                <StatusBadge value={focus.status} />
              ) : (
                <span className="text-base text-muted-foreground">None yet</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {focus
              ? `${focus.plan.apartment.name} · ${formatETB(focus.monthlyPrice)}/mo`
              : "Choose a plan to get started"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5">
              <IconBrandTelegram size={14} /> Notifications
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {summary?.recentNotifications.filter((n) => !n.readAt).length ?? 0}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                unread
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Also sent to your Telegram
          </CardContent>
        </Card>
      </div>

      {focus ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>
                {focus.plan.apartment.name} · {focus.plan.label}
              </CardTitle>
              <StatusBadge value={focus.status} />
            </div>
            <CardDescription>
              {formatETB(focus.monthlyPrice)} / month ·{" "}
              {focus.monthsPaid} of {focus.termMonths} months paid
              {focus.nextPaymentDueAt
                ? ` · Next due ${formatDate(focus.nextPaymentDueAt)}`
                : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress
              value={
                focus.termMonths > 0
                  ? Math.round((focus.monthsPaid / focus.termMonths) * 100)
                  : 0
              }
            />
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/dashboard/subscriptions/${focus.id}/checkout`}
                className={cn(buttonVariants(), "rounded-full")}
              >
                <IconReceipt size={15} /> Pay this month
              </Link>
              <PaymentGuideDialog
                amountLabel={formatETB(focus.monthlyPrice)}
              />
              <Link
                href={`/dashboard/subscriptions/${focus.id}`}
                className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
              >
                View details <IconArrowRight size={15} />
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconSubscript />
            </EmptyMedia>
            <EmptyTitle>No subscription yet</EmptyTitle>
            <EmptyDescription>
              Pick an apartment and payment plan, pay via telebirr, then
              verify your receipt — your subscription will appear here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/plans" className={cn(buttonVariants(), "rounded-full")}>
              Browse payment plans <IconArrowRight size={15} />
            </Link>
          </EmptyContent>
        </Empty>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent payments</CardTitle>
          </CardHeader>
          <CardContent>
            {summary && summary.recentPayments.length > 0 ? (
              <ul className="divide-y divide-border">
                {summary.recentPayments.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span>
                      <span className="font-medium tabular-nums">
                        {formatETB(p.amount)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDate(p.createdAt)}
                      </span>
                    </span>
                    <StatusBadge value={p.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-sm text-muted-foreground">
                No verified payments yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest notifications</CardTitle>
          </CardHeader>
          <CardContent>
            {summary && summary.recentNotifications.length > 0 ? (
              <ul className="divide-y divide-border">
                {summary.recentNotifications.map((n) => (
                  <li key={n.id} className="py-3">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {n.message}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDate(n.createdAt)} ·{" "}
                      {n.sentAt ? "Delivered" : n.failedAt ? "Failed" : "Not sent"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-sm text-muted-foreground">
                Payment confirmations and reminders will show up here (and on
                Telegram).
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
