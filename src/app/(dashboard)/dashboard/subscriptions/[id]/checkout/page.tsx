import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "Checkout",
  description: "Complete your Hope Apartments installment payment securely with telebirr.",
  path: "/dashboard/subscriptions",
});

import { notFound } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";
import { getMySubscription } from "@/actions/user";
import { StatusBadge } from "@/components/common/status-badge";
import { PaymentVerifyForm } from "@/components/payment/payment-verify-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { etbToNumber, formatETB, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sub = await getMySubscription(id);
  if (!sub) notFound();

  const monthly = etbToNumber(sub.monthlyPrice);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href={`/dashboard/subscriptions/${sub.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <IconArrowLeft size={15} /> Back to subscription
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pay &amp; verify</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pay outside the app via telebirr, then verify here. Your
          subscription activates as soon as the bank confirms the receipt.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                {sub.plan.apartment.name} · {sub.plan.label}
              </CardTitle>
              <CardDescription>
                {formatETB(monthly)} this month · {sub.monthsPaid} of{" "}
                {sub.termMonths} months paid
                {sub.nextPaymentDueAt
                  ? ` · Due ${formatDate(sub.nextPaymentDueAt)}`
                  : ""}
              </CardDescription>
            </div>
            <StatusBadge value={sub.status} />
          </div>
        </CardHeader>
        <CardContent>
          {sub.status === "CANCELLED" || sub.status === "COMPLETED" ? (
            <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              This subscription is {sub.status.toLowerCase().replace(/_/g, " ")} and
              no longer accepts payments.
            </p>
          ) : (
            <PaymentVerifyForm
              subscriptionId={sub.id}
              amount={monthly}
              apartmentName={`${sub.plan.apartment.name} · ${sub.plan.label}`}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
