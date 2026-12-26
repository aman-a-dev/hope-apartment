import Link from "next/link";
import { IconArrowRight, IconBuildingSkyscraper, IconBuildingStore, IconCalendarTime } from "@tabler/icons-react";
import { getCatalogue } from "@/actions/user";
import { hopeApartmentsData } from "@/lib/data";
import { SubscribeButton } from "@/components/payment/subscribe-button";
import { formatETB, formatETBCompact } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Payment plans",
  description: "Compare Hope Apartments payment plans — residences from 10,000 birr/month over 5–30 years, plus commercial spaces on a 1-year plan.",
  path: "/plans",
  keywords: [
    "Hope Apartments payment plans",
    "10,000 birr per month apartment",
    "telebirr installment Ethiopia",
    "commercial space payment plan",
  ],
});

export const dynamic = "force-dynamic";

function isCommercial(codeOrId: string, name?: string | null) {
  return codeOrId === "commercial" || (name ?? "").toLowerCase().includes("commercial");
}

function yearsLabel(termMonthsOrYears: number, isMonths: boolean) {
  const years = isMonths ? Math.round(termMonthsOrYears / 12) : termMonthsOrYears;
  return years === 1 ? "1 year" : `${years} years`;
}

export default async function PlansPage() {
  let apartments: Awaited<ReturnType<typeof getCatalogue>> = [];
  try {
    apartments = await getCatalogue();
  } catch {
    apartments = [];
  }

  const hasDb = apartments.length > 0;

  return (
    <main className="flex-1">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
          Payment plans
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          Choose your apartment, choose your term.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every plan is a monthly ETB amount paid via telebirr. Pick a plan,
          sign in with Telegram, pay outside the app, then verify your
          receipt in your dashboard — your subscription starts the moment
          the bank confirms it.
        </p>

        <div className="mt-12 space-y-12">
          {(hasDb ? apartments : []).map((apt) => (
            <div key={apt.id}>
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                {isCommercial(apt.code, apt.name) ? (
                  <IconBuildingStore size={20} className="text-primary" />
                ) : (
                  <IconBuildingSkyscraper size={20} className="text-primary" />
                )}
                {apt.name}
                {apt.sizeSqm ? (
                  <span className="text-sm font-normal text-muted-foreground">
                    · {apt.sizeSqm} m²
                  </span>
                ) : null}
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {apt.plans.map((plan) => (
                  <Card key={plan.id} className="flex flex-col">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-1.5 text-sm">
                        <IconCalendarTime size={15} className="text-primary" />
                        {yearsLabel(plan.termMonths, true)}
                      </CardTitle>
                      <CardDescription>{plan.label}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-2xl font-bold tabular-nums text-primary">
                        {formatETB(plan.monthlyPrice)}
                      </p>
                      <p className="text-xs text-muted-foreground">per month</p>
                      <p className="mt-3 text-sm tabular-nums">
                        Total {formatETBCompact(plan.totalPrice)}
                      </p>
                    </CardContent>
                    <CardFooter>
                      <SubscribeButton planId={plan.id} className="h-10 w-full rounded-full" />
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))}

          {!hasDb
            ? hopeApartmentsData.apartmentTypes.map((apt) => (
                <div key={apt.id}>
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    {isCommercial(apt.id, apt.name) ? (
                      <IconBuildingStore size={20} className="text-primary" />
                    ) : (
                      <IconBuildingSkyscraper size={20} className="text-primary" />
                    )}
                    {apt.name}
                    <span className="text-sm font-normal text-muted-foreground">
                      · {apt.sizeSqm} m²
                    </span>
                  </h2>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {apt.paymentPlans.map((plan) => (
                      <Card key={plan.durationYears} className="flex flex-col">
                        <CardHeader>
                          <CardTitle className="text-sm">
                            {yearsLabel(plan.durationYears, false)}
                          </CardTitle>
                          <CardDescription>
                            {apt.name} · {plan.durationYears} Years
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1">
                          <p className="text-2xl font-bold tabular-nums text-primary">
                            {formatETB(plan.monthlyPaymentBirr)}
                          </p>
                          <p className="text-xs text-muted-foreground">per month</p>
                          <p className="mt-3 text-sm tabular-nums">
                            Total {formatETBCompact(plan.totalPriceBirr)}
                          </p>
                        </CardContent>
                        <CardFooter>
                          <Link
                            href="/apartments"
                            className={cn(buttonVariants(), "h-10 w-full rounded-full")}
                          >
                            View apartment <IconArrowRight size={15} />
                          </Link>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </div>
              ))
            : null}
        </div>

        <p className="mt-12 rounded-2xl border border-border bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
          Prices are snapshots: the monthly amount you subscribe at is locked
          for your subscription even if plan prices change later. Pay via
          telebirr to the number shown at checkout, then verify your receipt
          in the dashboard.
        </p>
      </section>
    </main>
  );
}
