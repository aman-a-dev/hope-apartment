"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconBuildingSkyscraper,
  IconBuildingStore,
  IconLayoutGrid,
  IconSearch,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";

import { hopeApartmentsData, type ApartmentType, type ListingKind } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ApartmentCard from "./apartment-card";

const EASE = [0.22, 1, 0.36, 1] as const;

const headerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const headerItem = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease: EASE },
  },
};

export interface ListingApartment extends ApartmentType {
  description?: string;
  plans?: Array<{
    id: string;
    label: string;
    termMonths: number;
    monthlyPrice: number;
    totalPrice: number;
  }>;
}

type KindFilter = "all" | ListingKind;

const KIND_TABS: Array<{ value: KindFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "residence", label: "Residences" },
  { value: "commercial", label: "Commercial" },
];

function kindOf(apt: ListingApartment): ListingKind {
  return apt.kind ?? (apt.id === "commercial" ? "commercial" : "residence");
}

export default function ApartmentListings({
  apartments,
}: {
  apartments?: ListingApartment[];
}) {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const all = apartments ?? hopeApartmentsData.apartmentTypes;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((apt) => {
      if (kindFilter !== "all" && kindOf(apt) !== kindFilter) return false;
      if (!q) return true;
      const haystack =
        `${apt.id} ${apt.name} ${apt.tagline ?? ""} ${apt.description ?? ""} ${(apt.features ?? []).join(" ")} ${kindOf(apt)} ${apt.pricePerSqm ?? ""} ${apt.sizeSqm} ${apt.sizeSqm}m²`.toLowerCase();
      return haystack.includes(q);
    });
  }, [all, query, kindFilter]);

  const countFor = (value: KindFilter) =>
    value === "all"
      ? all.length
      : all.filter((apt) => kindOf(apt) === value).length;

  return (
    <section
      id="apartments"
      aria-label="Our residences"
      className="relative isolate overflow-hidden bg-background py-20 sm:py-24 lg:py-28"
    >
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-80 w-[820px] -translate-x-1/2 rounded-full bg-primary/12 blur-[130px]" />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-primary/10 blur-[110px]"
        />
        <motion.div
          animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute right-0 top-1/3 h-64 w-64 rounded-full bg-primary/8 blur-[100px]"
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          variants={headerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.p
            variants={headerItem}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-primary"
          >
            <IconSparkles size={13} />
            Our residences
          </motion.p>

          <motion.h2
            variants={headerItem}
            className="font-serif text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Find a home that fits your life.
          </motion.h2>

          <motion.p
            variants={headerItem}
            className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"
          >
            Four thoughtfully sized residences — from compact one-bedrooms to
            spacious family homes — plus commercial shop spaces. Pick a
            payment term that suits you.
          </motion.p>

          {/* Kind filter: All / Residences / Commercial */}
          <motion.div
            variants={headerItem}
            className="mt-7 flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Filter by residences or commercial spaces"
          >
            {KIND_TABS.map((tab) => {
              const active = kindFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKindFilter(tab.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                  )}
                >
                  {tab.value === "commercial" ? (
                    <IconBuildingStore size={15} />
                  ) : tab.value === "all" ? (
                    <IconLayoutGrid size={15} />
                  ) : (
                    <IconBuildingSkyscraper size={15} />
                  )}
                  {tab.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {countFor(tab.value)}
                  </span>
                </button>
              );
            })}
          </motion.div>

          {/* Search bar */}
          <motion.div variants={headerItem} className="mt-8">
            <div className="group/search relative mx-auto max-w-md">
              <IconSearch
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/search:text-primary"
              />
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search residences or commercial spaces…"
                aria-label="Search apartments"
                autoComplete="off"
                className="h-12 rounded-full border-border bg-card/80 pl-11 pr-11 text-sm text-foreground shadow-sm backdrop-blur transition-all focus-visible:border-primary! focus-visible:ring-primary/25! dark:bg-card/80"
              />
              <AnimatePresence>
                {query.length > 0 && (
                  <motion.button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <IconX size={15} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Result count */}
            <p
              className="mt-3 text-xs text-muted-foreground"
              aria-live="polite"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={filtered.length}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="inline-block"
                >
                  {filtered.length} of {all.length} residences
                </motion.span>
              </AnimatePresence>
            </p>
          </motion.div>
        </motion.div>

        {/* Grid + empty state */}
        <motion.div layout className="relative mt-12">
          <motion.div layout className="relative grid gap-6 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((apt, i) => (
                <motion.div
                  key={apt.id}
                  layout
                  initial={{ opacity: 0, y: 26, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, y: 14 }}
                  transition={{
                    duration: 0.5,
                    ease: EASE,
                    delay: Math.min(i * 0.05, 0.2),
                  }}
                >
                  <ApartmentCard apartment={apt} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <AnimatePresence>
            {filtered.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center"
              >
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <IconBuildingSkyscraper size={26} />
                </span>
                <h3 className="text-lg font-semibold text-foreground">
                  No residences found
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Try a different name or size — for example “Mini”, “90” or
                  “Commercial”.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setKindFilter("all");
                  }}
                  className="mt-5 rounded-full"
                >
                  Clear search
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
