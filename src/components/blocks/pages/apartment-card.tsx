"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  IconArrowUpRight,
  IconCalendarTime,
  IconBuildingStore,
  IconPhone,
  IconPhoto,
  IconRulerMeasure,
} from "@tabler/icons-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTACTS, type ApartmentType } from "@/lib/data";
import ApartmentDetailsDialog from "./apartment-details-dialog";
import { SubscribeButton } from "@/components/payment/subscribe-button";

const EASE = [0.22, 1, 0.36, 1] as const;

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * Cover fallback by id. Preferred source is `apartment.coverImage`
 * (now carried on every entry in src/lib/data.ts, DB rows included
 * via enrichment in the apartments page).
 */
const COVER_FALLBACK: Record<string, string> = {
  mini: "/assets/cover/mini.jpg",
  meta: "/assets/cover/meta.jpg",
  medium: "/assets/cover/medium.jpg",
  mega: "/assets/cover/mega.jpg",
  commercial: "/assets/cover/commercial.jpg",
};

const displayPhone = CONTACTS.phoneNo.replace(
  /^(\d{3})(\d{3})(\d{4})$/,
  "$1 $2 $3",
);

export interface ApartmentCardProps {
  apartment: ApartmentType & {
    plans?: Array<{
      id: string;
      label: string;
      termMonths: number;
      monthlyPrice: number;
      totalPrice: number;
    }>;
  };
  className?: string;
}

export default function ApartmentCard({
  apartment,
  className,
}: ApartmentCardProps) {
  const [planIndex, setPlanIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const plan = apartment.paymentPlans[planIndex];
  const isCommercial = apartment.kind === "commercial" || apartment.id === "commercial";
  const cover =
    apartment.coverImage ??
    COVER_FALLBACK[apartment.id] ??
    "/assets/cover/commercial.jpg";

  return (
    <>
      <Card
        className={cn(
          "group relative overflow-hidden pt-0 shadow-xl ring-foreground/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 hover:ring-primary/30",
          className,
        )}
      >
        {/* Cover image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <Image
            src={cover}
            alt={apartment.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 560px"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

          {/* Hover sheen */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
          />

          {/* Size badge */}
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
            <IconRulerMeasure size={14} className="text-primary" />
            {apartment.sizeSqm} m²
          </span>

          {/* Commercial badge */}
          {isCommercial ? (
            <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm">
              <IconBuildingStore size={14} />
              Commercial
            </span>
          ) : null}

          {/* Name */}
          <div className="absolute inset-x-4 bottom-4">
            <h3 className="font-serif text-2xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-[26px]">
              {apartment.name}
            </h3>
            {apartment.tagline ? (
              <p className="mt-0.5 text-xs font-medium text-white/85 drop-shadow-sm">
                {apartment.tagline}
              </p>
            ) : null}
          </div>
        </div>

        <CardContent>
          {/* Plan selector */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <IconCalendarTime size={13} className="text-primary" />
              Payment plan
            </p>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Payment plan duration"
            >
              {apartment.paymentPlans.map((p, i) => {
                const active = i === planIndex;
                return (
                  <button
                    key={p.durationYears}
                    type="button"
                    onClick={() => setPlanIndex(i)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-background/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                    )}
                    >
                    {p.durationYears === 1 ? "1 yr" : `${p.durationYears} yrs`}
                  </button>
                );
              })}
            </div>
            {apartment.pricePerSqm ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {fmt(apartment.pricePerSqm)} ETB per m² · {apartment.sizeSqm} m²
              </p>
            ) : null}
          </div>

          {/* Price display with animated swap */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Monthly
              </p>
              <div className="relative mt-1 h-7 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.p
                    key={`month-${planIndex}`}
                    initial={{ y: 22, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -22, opacity: 0 }}
                    transition={{ duration: 0.32, ease: EASE }}
                    className="absolute inset-0 text-lg font-bold leading-7 tabular-nums text-primary"
                  >
                    {fmt(plan.monthlyPaymentBirr)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <p className="text-[10px] text-muted-foreground">ETB / month</p>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Total price
              </p>
              <div className="relative mt-1 h-7 overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.p
                    key={`total-${planIndex}`}
                    initial={{ y: 22, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -22, opacity: 0 }}
                    transition={{ duration: 0.32, ease: EASE }}
                    className="absolute inset-0 text-lg font-bold leading-7 tabular-nums text-foreground"
                  >
                    {fmt(plan.totalPriceBirr)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <p className="text-[10px] text-muted-foreground">ETB total</p>
            </div>
          </div>
        </CardContent>

        {apartment.plans?.[planIndex] ? (
          <div className="px-6 pb-3">
            <SubscribeButton
              planId={apartment.plans[planIndex].id}
              label={`Subscribe · ${fmt(plan.monthlyPaymentBirr)} ETB/mo`}
              className="h-10 w-full rounded-full text-sm font-bold"
            />
          </div>
        ) : null}
        <CardFooter className="flex items-center gap-2">
          <Link
            href={`tel:${CONTACTS.phoneNo}`}
            aria-label={`Call about ${apartment.name}`}
            className={cn(
              buttonVariants(),
              "h-10 flex-1 rounded-full text-sm font-bold shadow-md shadow-primary/20 transition-transform hover:-translate-y-0.5 active:translate-y-0",
            )}
          >
            <IconPhone size={16} />
            Call · {displayPhone}
          </Link>

          {/* ← NEW: opens the photo details dialog */}
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            aria-label={`View photos of ${apartment.name}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "h-10 w-10 shrink-0 rounded-full",
            )}
          >
            <IconPhoto size={17} />
          </button>

          <Link
            href="/apartments"
            aria-label={`View ${apartment.name} details`}
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "h-10 w-10 shrink-0 rounded-full",
            )}
          >
            <IconArrowUpRight size={17} />
          </Link>
        </CardFooter>
      </Card>

      {/* Dialog lives as a sibling so it doesn't affect card layout */}
      <ApartmentDetailsDialog
        apartmentId={apartment.id}
        apartmentName={apartment.name}
        description={apartment.description}
        features={apartment.features}
        photos={apartment.photos}
        kind={apartment.kind}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </>
  );
}
