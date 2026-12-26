"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconX,
} from "@tabler/icons-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTACTS, getApartmentTypeById, type ListingKind } from "@/lib/data";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Fallback photo map, keyed by apartment id. The primary source is now
 * `ApartmentType.photos` in src/lib/data.ts (passed via props, or looked
 * up from the merged catalogue) — this map is only kept so the dialog
 * still works if it is ever rendered without catalogue data.
 * Note: commercial-8.jpg is not in the repo yet (only 0–7 exist), so it
 * is intentionally not listed here or in data.ts.
 */
const UNIT_PHOTOS: Record<string, string[]> = {
  mini: [
    "1BR - Bathroom.jpg",
    "1BR Bath 1.jpg",
    "1BR Bath 2.jpg",
    "1BR Bath 3.jpg",
    "1BR Bath 4 .jpg",
    "1BR Bath 5.jpg",
    "1BR Bedroom 1.jpg",
    "1BR Kichen 1.jpg",
    "1BR kichen 2.jpg",
  ],
  meta: [
    "Lobby1.jpg",
    "Lobby2.jpg",
    "Lobby3.jpg",
    "Lobby4.jpg",
    "Lobby5.jpg",
  ],
  medium: [
    "Bed Room 1.jpg",
    "Bed Room 2.jpg",
    "Bed Room 3.jpg",
    "Bed Room 4.jpg",
    "Bed Room 5.jpg",
    "Bath Room 1.jpg",
    "Bath Room 2.jpg",
    "Bath Room 3.jpg",
    "Bath Room 4.jpg",
    "Bath Room 5.jpg",
    "Bedroom.jpeg",
  ],
  mega: [
    "3BR - Living 1.jpeg",
    "3BR - Living 2.jpg",
    "3BR - living 3.jpg",
    "3BR - living 4.jpg",
    "3BR - Living 5.jpg",
    "3BR - Living 6.jpg",
    "3BR - Living 7.jpg",
    "3BR - Living 8.jpg",
    "3BR - living 9.jpg",
    "3BR - living 10.jpg",
    "3BR - living 11.jpg",
    "3BR - living 12.jpg",
    "3BR - living 13.jpg",
    "3BR - Master BR1.jpg",
    "3BR - Master BR2.jpg",
    "3BR - Master BR3.jpg",
    "3BR - Master BR4.jpg",
    "3BR - Master Closet 1.jpg",
    "3BR - Master Closet 2.jpg",
    "3BR - Master Closet 3.jpg",
    "3BR - Master Closet 4.jpg",
    "3BR - Bath 1.jpg",
    "3BR - Bath Room 1.jpg",
    "3BR - Closed Kichen1.jpg",
    "3BR - Closed Kichen2.jpg",
    "3BR - Closed Kichen3.jpeg",
    "3BR - Laundry 1.jpg",
    "3BR - Laundry 2.jpg",
    "3BR Maid 1.jpg",
  ],
  commercial: [
    "commercial-0.jpg",
    "commercial-1.jpg",
    "commercial-2.jpg",
    "commercial-3.jpg",
    "commercial-4.jpg",
    "commercial-5.jpg",
    "commercial-6.jpg",
    "commercial-7.jpg",
  ],
};

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : dir < 0 ? "-100%" : 0,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

const photoSrc = (file: string) => `/assets/imgs/${encodeURIComponent(file)}`;

const displayPhone = CONTACTS.phoneNo.replace(
  /^(\d{3})(\d{3})(\d{4})$/,
  "$1 $2 $3",
);

export interface ApartmentDetailsDialogProps {
  apartmentId: string;
  apartmentName: string;
  description?: string;
  features?: string[];
  photos?: string[];
  kind?: ListingKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ApartmentDetailsDialog({
  apartmentId,
  apartmentName,
  description,
  features,
  photos: photosProp,
  kind: kindProp,
  open,
  onOpenChange,
}: ApartmentDetailsDialogProps) {
  const catalogueEntry = getApartmentTypeById(apartmentId);
  const photos =
    photosProp ?? catalogueEntry?.photos ?? UNIT_PHOTOS[apartmentId] ?? [];
  const isCommercial =
    kindProp === "commercial" ||
    catalogueEntry?.kind === "commercial" ||
    apartmentId === "commercial";
  const resolvedDescription =
    description ??
    catalogueEntry?.description ??
    (isCommercial
      ? "A closer look inside the commercial space — shopfront, layout and finishes."
      : `A closer look inside the ${apartmentName.toLowerCase()} layout — bedrooms, bathrooms, kitchen and finishes.`);
  const resolvedFeatures = features ?? catalogueEntry?.features;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  // Reset the carousel each time the dialog closes.
  useEffect(() => {
    if (!open) {
      setIndex(0);
      setDirection(0);
    }
  }, [open]);

  // Arrow-key navigation while the dialog is open.
  useEffect(() => {
    if (!open || photos.length === 0) return;
    const count = photos.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setDirection(-1);
        setIndex((i) => (i - 1 + count) % count);
      } else if (e.key === "ArrowRight") {
        setDirection(1);
        setIndex((i) => (i + 1) % count);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  const goTo = (next: number, dir?: number) => {
    const count = photos.length;
    if (count === 0) return;
    const wrapped = ((next % count) + count) % count;
    setDirection(dir ?? (wrapped > index ? 1 : -1));
    setIndex(wrapped);
  };

  const current = photos[index];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[calc(100%-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl"
        showCloseButton={false}
      >
        {/* ───────────── Header ───────────── */}
        <DialogHeader className="flex flex-row items-start justify-between gap-4 border-b border-border p-5">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
              Hope Site · Addis Ababa
            </p>
            <DialogTitle className="mt-1 font-serif text-2xl font-semibold tracking-tight">
              {apartmentName}
            </DialogTitle>
          </div>
          <DialogClose
            render={
              <button
                type="button"
                aria-label="Close"
                className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            }
          >
            <IconX size={18} />
          </DialogClose>
        </DialogHeader>

        {/* ───────────── Carousel ───────────── */}
        <div
          className="relative w-full bg-secondary"
          style={{ aspectRatio: "4 / 3" }}
        >
          <div className="absolute inset-0 overflow-hidden">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: EASE }}
                className="absolute inset-0"
              >
                {current ? (
                  <Image
                    src={photoSrc(current)}
                    alt={`${apartmentName} photo ${index + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="object-cover"
                    priority={index === 0}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                    No photos yet
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(index - 1, -1)}
                aria-label="Previous photo"
                className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <IconChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1, 1)}
                aria-label="Next photo"
                className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <IconChevronRight size={20} />
              </button>
            </>
          )}

          {photos.length > 0 && (
            <div className="absolute right-3 bottom-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
              {index + 1} / {photos.length}
            </div>
          )}
        </div>

        {/* ───────────── Thumbnails ───────────── */}
        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-4">
            {photos.map((photo, i) => (
              <button
                key={photo}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  i === index
                    ? "border-primary opacity-100"
                    : "border-transparent opacity-60 hover:opacity-100",
                )}
              >
                <Image
                  src={photoSrc(photo)}
                  alt=""
                  width={56}
                  height={56}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* ───────────── Footer ───────────── */}
        <div className="p-5 pt-0">
          <DialogDescription className="mb-4 text-sm leading-relaxed text-muted-foreground">
            {resolvedDescription}
          </DialogDescription>
          {resolvedFeatures && resolvedFeatures.length > 0 ? (
            <ul className="mb-4 flex flex-wrap gap-1.5">
              {resolvedFeatures.map((feature) => (
                <li
                  key={feature}
                  className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  {feature}
                </li>
              ))}
            </ul>
          ) : null}
          <Link
            href={`tel:${CONTACTS.phoneNo}`}
            className={cn(
              buttonVariants(),
              "inline-flex h-11 rounded-full px-6 text-sm font-bold shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5",
            )}
          >
            Enquire · {displayPhone}
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
