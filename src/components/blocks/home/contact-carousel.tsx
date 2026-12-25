"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  IconPhone,
  IconBrandWhatsapp,
  IconBrandTelegram,
  IconBrandFacebook,
  IconBrandTiktok,
  IconMapPin,
  IconArrowUpRight,
} from "@tabler/icons-react";

import { CONTACTS } from "@/lib/data";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTOPLAY_MS = 4200;

// Format "0910279260" -> "091 027 9260"
const formatLocalPhone = (raw: string) =>
  raw.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

// Format "https://wa.me/251910279260" / "0910279260" -> "+251 91 027 9260"
const formatIntlPhone = (raw: string) => {
  const digits = raw.replace(/\D/g, "");
  const normalized = digits.startsWith("251")
    ? digits
    : digits.startsWith("0")
      ? `251${digits.slice(1)}`
      : `251${digits}`;
  return normalized.replace(/^(251)(\d{2})(\d{3})(\d{4})$/, "+$1 $2 $3 $4");
};

const contactItems = [
  {
    label: "PHONE",
    value: formatLocalPhone(CONTACTS.phoneNo),
    href: `tel:${CONTACTS.phoneNo}`,
    icon: IconPhone,
    external: false,
  },
  {
    label: "WHATSAPP",
    value: formatIntlPhone(CONTACTS.whatsapp),
    href: CONTACTS.whatsapp,
    icon: IconBrandWhatsapp,
    external: true,
  },
  {
    label: "TELEGRAM",
    value: "@amanueltesfayerealestate",
    href: CONTACTS.telegram,
    icon: IconBrandTelegram,
    external: true,
  },
  {
    label: "FACEBOOK",
    value: "Hope Apartments",
    href: CONTACTS.facebook,
    icon: IconBrandFacebook,
    external: true,
  },
  {
    label: "TIKTOK",
    value: "@amanueltesfayehopeempire",
    href: CONTACTS.toktok,
    icon: IconBrandTiktok,
    external: true,
  },
  {
    label: "LOCATION",
    value: CONTACTS.location,
    href: CONTACTS.mapLocation,
    icon: IconMapPin,
    external: true,
  },
];

/** Closest card to the left edge of the track (clamped at ends). */
function getClosestIndex(el: HTMLElement) {
  const cards = Array.from(el.children) as HTMLElement[];
  if (!cards.length) return 0;
  if (el.scrollLeft <= 4) return 0;
  if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
    return cards.length - 1;
  }
  const trackLeft = el.getBoundingClientRect().left;
  let closest = 0;
  let minDistance = Infinity;
  cards.forEach((card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
    if (distance < minDistance) {
      minDistance = distance;
      closest = index;
    }
  });
  return closest;
}

export default function ContactCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;

  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const activeRef = useRef(0);
  const ignoreUntil = useRef(0);
  const lastInteract = useRef(0);

  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const dragRef = useRef(false);
  const inViewRef = useRef(true);

  const isPointerDown = useRef(false);
  const moved = useRef(false);
  const startX = useRef(0);
  const scrollStart = useRef(0);

  const updateFromScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);

    // Ignore active-index recalculations during programmatic smooth scrolls
    if (Date.now() < ignoreUntil.current) return;

    const idx = getClosestIndex(el);
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  }, []);

  const goTo = useCallback(
    (index: number, user = false) => {
      const el = trackRef.current;
      if (!el) return;
      const card = el.children[index] as HTMLElement | undefined;
      if (!card) return;

      const padLeft =
        parseFloat(window.getComputedStyle(el).paddingLeft) || 0;
      const maxScroll = el.scrollWidth - el.clientWidth;
      const delta =
        card.getBoundingClientRect().left - el.getBoundingClientRect().left;
      const target = Math.max(
        0,
        Math.min(maxScroll, el.scrollLeft + delta - padLeft)
      );

      ignoreUntil.current = Date.now() + 800;
      el.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });

      activeRef.current = index;
      setActive(index);
      if (user) lastInteract.current = Date.now();
    },
    [reduce]
  );

  // Scroll + resize tracking
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(updateFromScroll);
    el.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateFromScroll);
      ro.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      ro?.disconnect();
    };
  }, [updateFromScroll]);

  // Pause autoplay when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle autoplay (pauses on hover / focus / drag / offscreen / hidden tab)
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (
        hoverRef.current ||
        focusRef.current ||
        dragRef.current ||
        !inViewRef.current
      ) {
        return;
      }
      if (Date.now() - lastInteract.current < AUTOPLAY_MS + 800) return;
      const next = (activeRef.current + 1) % contactItems.length;
      goTo(next);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [goTo, reduce]);

  // Mouse drag-to-scroll (capture only after threshold so clicks still work)
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    isPointerDown.current = true;
    moved.current = false;
    startX.current = e.clientX;
    scrollStart.current = el.scrollLeft;
    lastInteract.current = Date.now();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPointerDown.current) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - startX.current;
    if (!moved.current) {
      if (Math.abs(dx) < 6) return;
      moved.current = true;
      dragRef.current = true;
      setDragging(true);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    }
    el.scrollLeft = scrollStart.current - dx;
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPointerDown.current) return;
    isPointerDown.current = false;
    const el = trackRef.current;
    const wasDrag = moved.current;
    dragRef.current = false;
    setDragging(false);
    if (el?.hasPointerCapture?.(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
    if (wasDrag && el) {
      goTo(getClosestIndex(el), true);
      // Suppress the click that follows a drag, then reset
      window.setTimeout(() => {
        moved.current = false;
      }, 120);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Contact channels"
      onPointerEnter={() => {
        hoverRef.current = true;
      }}
      onPointerLeave={() => {
        hoverRef.current = false;
      }}
      onFocus={() => {
        focusRef.current = true;
      }}
      onBlur={() => {
        focusRef.current = false;
      }}
      /* Self-contained layout: overlaps hero bottom fade + own container/padding */
      className="relative z-10 mx-auto -mt-14 w-full max-w-6xl px-4 pb-16 sm:-mt-16 sm:px-6 lg:-mt-20 lg:px-8 lg:pb-24"
    >
      <div className="relative">
        {/* Scroll track */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={() => {
            lastInteract.current = Date.now();
          }}
          onTouchStart={() => {
            lastInteract.current = Date.now();
          }}
          className={cn(
            "flex gap-3.5 overflow-x-auto px-1 py-3",
            dragging ? "snap-none" : "snap-x snap-mandatory",
            "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "cursor-grab select-none active:cursor-grabbing"
          )}
        >
          {contactItems.map((item, i) => {
            const Icon = item.icon;
            const isActive = active === i;

            return (
              <motion.a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                draggable={false}
                onClick={(e) => {
                  if (moved.current) {
                    e.preventDefault();
                    moved.current = false;
                  }
                }}
                initial={{ opacity: 0, y: 26, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: EASE, delay: 0.07 * i }}
                className="snap-start group relative flex min-w-[230px] max-w-[270px] shrink-0 sm:min-w-[252px]"
              >
                <motion.div
                  animate={
                    reduce
                      ? undefined
                      : { scale: isActive ? 1 : 0.96, y: isActive ? 0 : 2 }
                  }
                  whileHover={reduce ? undefined : { y: -5, scale: 1 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  className={cn(
                    "relative flex min-h-[112px] w-full flex-col justify-between overflow-hidden rounded-[22px] border p-5 sm:min-h-[124px] sm:p-6",
                    "bg-card/85 backdrop-blur-md",
                    isActive
                      ? "border-primary/55 ring-1 ring-primary/25"
                      : "border-border/75"
                  )}
                >
                  {/* Active glow */}
                  <motion.span
                    aria-hidden
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/25 blur-2xl"
                  />

                  {/* Hover sheen sweep */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground transition-colors duration-300 group-hover:text-foreground/75 sm:text-xs">
                      {item.label}
                    </span>

                    <span className="flex items-center gap-1 text-muted-foreground/60 transition-colors duration-300 group-hover:text-primary">
                      <Icon size={16} stroke={1.9} />
                      <IconArrowUpRight
                        size={14}
                        stroke={2}
                        className="-translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                      />
                    </span>
                  </div>

                  <p className="relative mt-4 truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                    {item.value}
                  </p>
                </motion.div>
              </motion.a>
            );
          })}
        </div>

        {/* ---- Left edge fade + blur (appears only when scrollable left) ---- */}
        <motion.div
          aria-hidden
          animate={{ opacity: canLeft ? 1 : 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10 sm:w-14 lg:w-16"
        >
          <div
            className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent backdrop-blur-md"
            style={{
              maskImage:
                "linear-gradient(to right, black 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, black 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
            }}
          />
        </motion.div>

        {/* ---- Right edge fade + blur (appears only when scrollable right) ---- */}
        <motion.div
          aria-hidden
          animate={{ opacity: canRight ? 1 : 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 sm:w-14 lg:w-16"
        >
          <div
            className="absolute inset-0 bg-gradient-to-l from-background via-background/70 to-transparent backdrop-blur-md"
            style={{
              maskImage:
                "linear-gradient(to left, black 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to left, black 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
            }}
          />
        </motion.div>
      </div>

      {/* Pagination dots — active is a spring-animated gold pill */}
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {contactItems.map((item, i) => {
          const isActive = active === i;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => goTo(i, true)}
              aria-label={`Go to ${item.label}`}
              aria-current={isActive ? "true" : undefined}
              className="group/dot relative flex h-6 items-center justify-center px-0.5"
            >
              <motion.span
                animate={{ width: isActive ? 28 : 7 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className={cn(
                  "block h-[7px] rounded-full transition-colors duration-300",
                  isActive
                    ? "bg-primary shadow-[0_0_10px_var(--primary)]"
                    : "bg-muted-foreground/30 group-hover/dot:bg-muted-foreground/50"
                )}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}