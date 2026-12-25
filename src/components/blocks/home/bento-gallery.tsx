"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  IconChevronLeft,
  IconChevronRight,
  IconX,
} from "@tabler/icons-react";

interface GalleryItem {
  id: number;
  src: string;
  alt: string;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

/**
 * 5 items in a 4×2 bento — one 2×2 "big" block + four 1×1 blocks.
 * Image paths mirror the `galleryImages` array from index.html.
 */
const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 1,
    src: "/assets/gallery/1.jpg",
    alt: "Hope Apartments — exterior view at dusk",
    col: 0,
    row: 0,
    colSpan: 2,
    rowSpan: 2,
  },
  {
    id: 2,
    src: "/assets/gallery/2.jpg",
    alt: "Hope Apartments — lobby interior",
    col: 2,
    row: 0,
    colSpan: 1,
    rowSpan: 1,
  },
  {
    id: 3,
    src: "/assets/gallery/3.jpg",
    alt: "Hope Apartments — living space",
    col: 3,
    row: 0,
    colSpan: 1,
    rowSpan: 1,
  },
  {
    id: 4,
    src: "/assets/gallery/4.jpg",
    alt: "Hope Apartments — bedroom view",
    col: 2,
    row: 1,
    colSpan: 1,
    rowSpan: 1,
  },
  {
    id: 5,
    src: "/assets/gallery/5.jpg",
    alt: "Hope Apartments — detail shot",
    col: 3,
    row: 1,
    colSpan: 1,
    rowSpan: 1,
  },
];

/** Weight given to rows/cols that overlap the hovered item. */
const HOVER_WEIGHT = 1.75;
const DEFAULT_WEIGHT = 1;

export default function BentoGallery() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  /* ─── Dynamic grid template ─── */
  const gridStyles: React.CSSProperties = (() => {
    const cols = [
      DEFAULT_WEIGHT,
      DEFAULT_WEIGHT,
      DEFAULT_WEIGHT,
      DEFAULT_WEIGHT,
    ];
    const rows = [DEFAULT_WEIGHT, DEFAULT_WEIGHT];

    if (hoveredIndex !== null) {
      const item = GALLERY_ITEMS[hoveredIndex];
      for (let c = item.col; c < item.col + item.colSpan; c++) {
        cols[c] = HOVER_WEIGHT;
      }
      for (let r = item.row; r < item.row + item.rowSpan; r++) {
        rows[r] = HOVER_WEIGHT;
      }
    }

    return {
      gridTemplateColumns: cols.map((v) => `${v}fr`).join(" "),
      gridTemplateRows: rows.map((v) => `${v}fr`).join(" "),
      transitionProperty: "grid-template-columns, grid-template-rows",
      transitionDuration: "500ms",
      transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)",
    };
  })();

  /* ─── Lightbox helpers ─── */
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const nextImage = useCallback(() => {
    setLightboxIndex((i) =>
      i === null ? null : (i + 1) % GALLERY_ITEMS.length,
    );
  }, []);
  const prevImage = useCallback(() => {
    setLightboxIndex((i) =>
      i === null
        ? null
        : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length,
    );
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "ArrowRight") nextImage();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, closeLightbox, nextImage, prevImage]);

  const active = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <>
      <section
        id="gallery"
        aria-label="Project gallery"
        className="mx-auto max-w-6xl px-5 py-16 md:px-8"
      >
        <h2 className="mb-10 font-serif text-3xl font-semibold tracking-tight text-foreground">
          Project gallery
        </h2>

        <div
          className="h-[360px] w-full sm:h-[460px] md:h-[560px]"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <div
            className="grid h-full w-full gap-3.5"
            style={gridStyles}
          >
            {GALLERY_ITEMS.map((item, i) => {
              const isHovered = hoveredIndex === i;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onClick={() => setLightboxIndex(i)}
                  aria-label={item.alt}
                  className="group relative overflow-hidden rounded-xl bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  style={{
                    gridColumn: `${item.col + 1} / span ${item.colSpan}`,
                    gridRow: `${item.row + 1} / span ${item.rowSpan}`,
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div
                    className={cn(
                      "absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-black/10 to-transparent p-4 transition-opacity duration-300",
                      isHovered ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <span className="text-sm font-medium text-white">
                      View Block {String.fromCharCode(65 + i)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────── Lightbox ─────────── */}
      <Dialog
        open={lightboxIndex !== null}
        onOpenChange={(open) => !open && closeLightbox()}
      >
        <DialogContent
          className="max-w-5xl gap-0 overflow-hidden p-0 sm:max-w-5xl"
          showCloseButton={false}
        >
          {active && (
            <>
              <DialogTitle className="sr-only">{active.alt}</DialogTitle>

              <div className="relative aspect-video w-full bg-black">
                <img
                  src={active.src}
                  alt={active.alt}
                  className="h-full w-full object-contain"
                />

                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Previous image"
                  className="absolute top-1/2 left-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <IconChevronLeft size={20} />
                </button>

                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next image"
                  className="absolute top-1/2 right-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <IconChevronRight size={20} />
                </button>

                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <IconX size={20} />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
                  {lightboxIndex! + 1} / {GALLERY_ITEMS.length}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}