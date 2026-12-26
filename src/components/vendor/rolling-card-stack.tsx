"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  IconHome,
  IconBuildingSkyscraper,
  IconHome2,
  IconBuildingStore,
  IconShoppingBag,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface CardItem {
  id: string | number;
  caption: string;
  title: string;
  description: string;
  image: string;
  accentColor?: string;
  icon?: React.ReactNode;
}

export interface RollingCardStackProps
  extends React.HTMLAttributes<HTMLDivElement> {
  cards?: CardItem[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showDeviceToggle?: boolean;
  defaultDevice?: "desktop" | "mobile";
  showPagination?: boolean;
  onCardChange?: (index: number, card: CardItem) => void;
}

export const DEFAULT_CARDS: CardItem[] = [
  {
    id: "mini",
    caption: "1 Bedroom · ባለ 1 መኝታ",
    title: "Mini Apartments",
    description:
      "29.52 – 52.5 m² · From 2,597,760 ETB · 88,000 ETB/m² · 30% off until Tahsas 7.",
    image: "/assets/cover/mini.jpg",
    accentColor: "text-primary",
    icon: <IconHome size={16} stroke={2} />,
  },
  {
    id: "meta",
    caption: "2 Bedroom · ባለ 2 መኝታ",
    title: "Meta Apartments",
    description:
      "60.27 – 101.25 m² · From 5,303,760 ETB · 15% discount on 50% payment.",
    image: "/assets/cover/meta.jpg",
    accentColor: "text-primary",
    icon: <IconBuildingSkyscraper size={16} stroke={2} />,
  },
  {
    id: "medium",
    caption: "3 Bedroom · ባለ 3 መኝታ",
    title: "Medium Apartments",
    description:
      "119.31 – 194.34 m² · From 10,499,280 ETB · 25% discount on 100% payment.",
    image: "/assets/cover/medium.jpg",
    accentColor: "text-primary",
    icon: <IconHome2 size={16} stroke={2} />,
  },
  {
    id: "mega",
    caption: "Mega · ሜጋ አፓርታማ",
    title: "Mega Apartments",
    description:
      "12 – 304 m² · 115,000 ETB/m² · From 1,380,000 ETB · 50% upfront, 3-month delivery.",
    image: "/assets/cover/mega.jpg",
    accentColor: "text-primary",
    icon: <IconBuildingStore size={16} stroke={2} />,
  },

  {
    id: "commercial",
    caption: "Commercial · ንግድ ቦታ",
    title: "Commercial Space",
    description:
      "13 – 304 m² · 115,000 ETB/m² · From 1,495,000 ETB · 12-month payment plan.",
    image: "/assets/cover/commercial.jpg",
    accentColor: "text-primary",
    icon: <IconShoppingBag size={16} stroke={2} />,
  },

];

export const RollingCardStack: React.FC<RollingCardStackProps> = ({
  cards = DEFAULT_CARDS,
  autoPlay = false,
  autoPlayInterval = 4800,
  showDeviceToggle = true,
  showPagination = true,
  defaultDevice = "desktop",
  onCardChange,
  className,
  ...props
}) => {
  const [device, setDevice] = useState<"desktop" | "mobile">(defaultDevice);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const draggedRef = useRef(false);
  const totalCards = cards.length;

  const goTo = useCallback(
    (index: number) => {
      if (totalCards === 0) return;
      const next = ((index % totalCards) + totalCards) % totalCards;
      setActiveIndex(next);
      onCardChange?.(next, cards[next]);
    },
    [cards, onCardChange, totalCards]
  );

  const handleNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const handlePrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  const handleCardClick = useCallback(
    (index: number) => {
      if (draggedRef.current) {
        draggedRef.current = false;
        return;
      }
      goTo(index);
    },
    [goTo]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  // Autoplay pauses on hover, drag/touch interaction, or hidden tab.
  useEffect(() => {
    if (!autoPlay || isHovered || isInteracting || totalCards <= 1) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      handleNext();
    }, autoPlayInterval);
    return () => window.clearInterval(timer);
  }, [
    autoPlay,
    autoPlayInterval,
    handleNext,
    isHovered,
    isInteracting,
    totalCards,
  ]);

  const isMobile = device === "mobile";

  const springConfig = {
    type: "spring" as const,
    stiffness: 380,
    damping: 30,
    mass: 0.75,
  };

  return (
    <div
      className={cn(
        "relative isolate flex w-full flex-col items-center justify-center overflow-hidden",
        "bg-background text-foreground",
        "px-4 py-16 md:px-8 md:py-24",
        "font-sans select-none",
        "outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        className
      )}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured residences"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {/* Soft ambient glow using theme primary */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-6 h-72 w-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-8 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center">
        {/* Optional Desktop/Mobile toggle */}
        {showDeviceToggle && (
          <div className="mb-6 flex shrink-0 items-center">
            <div className="relative flex h-11 w-44 items-center overflow-hidden rounded-full border border-border bg-card p-1 shadow-md">
              <motion.div
                layout
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 28,
                  mass: 0.7,
                }}
                className="absolute bottom-1 top-1 z-10 rounded-full bg-primary shadow-sm"
                style={{
                  left: device === "desktop" ? "4px" : "calc(50% + 2px)",
                  width: "calc(50% - 6px)",
                }}
              />
              <button
                type="button"
                onClick={() => setDevice("desktop")}
                className={cn(
                  "relative z-20 flex h-full w-1/2 items-center justify-center text-xs font-semibold tracking-tight transition-colors duration-200",
                  device === "desktop"
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                className={cn(
                  "relative z-20 flex h-full w-1/2 items-center justify-center text-xs font-semibold tracking-tight transition-colors duration-200",
                  device === "mobile"
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Mobile
              </button>
            </div>
          </div>
        )}

        {/* Card Stage */}
        <div className="relative flex h-[540px] w-full items-center justify-center sm:h-[560px]">
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onPointerDown={() => setIsInteracting(true)}
            onPointerUp={() => setIsInteracting(false)}
            onPointerCancel={() => setIsInteracting(false)}
            className="relative flex h-full w-full items-center justify-center transition-all duration-300"
            style={{
              width: isMobile ? "320px" : "800px",
              maxWidth: isMobile ? "92vw" : "800px",
            }}
          >
            {cards.map((card, index) => {
              const relativePosition =
                (index - activeIndex + totalCards) % totalCards;
              const isTop = relativePosition === 0;
              const depth = Math.min(relativePosition, 3);

              const widthPercent = isMobile
                ? `${100 - depth * 8}%`
                : `${100 - depth * 10}%`;
              const yOffset = isMobile ? depth * 42 : depth * 50;

              return (
                <motion.div
                  key={card.id}
                  onPointerDown={() => {
                    draggedRef.current = false;
                  }}
                  onClick={() => handleCardClick(index)}
                  drag={isTop ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.35}
                  dragMomentum={false}
                  onDragStart={() => {
                    draggedRef.current = false;
                    setIsInteracting(true);
                  }}
                  onDrag={(_, info) => {
                    if (!isTop) return;
                    setDragOffset(info.offset.x);
                    if (Math.abs(info.offset.x) > 6) {
                      draggedRef.current = true;
                    }
                  }}
                  onDragEnd={(_, info) => {
                    setDragOffset(0);
                    setIsInteracting(false);
                    if (!isTop) return;

                    if (info.offset.x < -80 || info.velocity.x < -400) {
                      draggedRef.current = true;
                      handleNext();
                    } else if (info.offset.x > 80 || info.velocity.x > 400) {
                      draggedRef.current = true;
                      handlePrev();
                    }
                  }}
                  initial={false}
                  animate={{
                    y: -yOffset,
                    width: widthPercent,
                    rotate: isTop ? dragOffset * 0.04 : 0,
                    opacity: 1,
                  }}
                  whileHover={
                    !isTop
                      ? {
                        y: -yOffset - 8,
                        transition: {
                          type: "spring",
                          stiffness: 450,
                          damping: 25,
                        },
                      }
                      : {}
                  }
                  whileTap={isTop ? { scale: 0.99 } : { scale: 0.98 }}
                  transition={springConfig}
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    margin: "0 auto",
                    transformOrigin: "bottom center",
                    willChange: "transform, width",
                    zIndex: totalCards - relativePosition,
                  }}
                  className={cn(
                    "group overflow-hidden rounded-2xl border bg-card text-card-foreground",
                    isTop
                      ? "cursor-grab border-primary/50 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.65)] active:cursor-grabbing"
                      : "cursor-pointer border-border shadow-xl",
                    isMobile ? "h-[390px]" : "h-auto"
                  )}
                >
                  {/* Card Header */}
                  <div
                    className={cn(
                      "flex select-none items-center justify-between border-b border-border bg-muted/50 transition-colors duration-200",
                      !isTop && "group-hover:bg-muted",
                      isMobile ? "h-11 px-4 py-2" : "h-14 px-6 py-3.5"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105",
                          card.accentColor || "text-primary"
                        )}
                      >
                        {card.icon}
                      </div>
                      <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                        {card.caption}
                      </span>
                    </div>

                    <span className="shrink-0 font-mono text-xs font-medium text-muted-foreground">
                      0{index + 1}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div
                    className={cn(
                      "flex bg-card",
                      isMobile
                        ? "flex-col p-0 pb-3"
                        : "flex-row items-start gap-2.5 p-0 pb-6"
                    )}
                  >
                    {/* Text */}
                    <div
                      className={cn(
                        "flex flex-col gap-2",
                        isMobile
                          ? "w-full p-4 pb-2"
                          : "min-w-[250px] flex-1 p-8"
                      )}
                    >
                      <h3
                        className={cn(
                          "font-semibold leading-tight tracking-tight text-foreground",
                          isMobile ? "text-lg" : "text-2xl"
                        )}
                      >
                        {card.title}
                      </h3>
                      <p className="line-clamp-2 text-sm font-normal leading-relaxed text-muted-foreground">
                        {card.description}
                      </p>
                    </div>

                    {/* Image */}
                    <div
                      className={cn(
                        "flex items-center justify-center",
                        isMobile
                          ? "w-full px-4 pb-2.5"
                          : "min-w-[250px] flex-1 p-6 pt-0"
                      )}
                    >
                      <div
                        className={cn(
                          "relative w-full overflow-hidden rounded-xl border border-border bg-muted",
                          isMobile ? "h-40" : "h-64"
                        )}
                      >
                        <img
                          src={card.image}
                          alt={card.title}
                          draggable={false}
                          loading="lazy"
                          className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Pagination */}
        {showPagination && (
          <div
            className={cn(
              "mt-6 flex w-full items-center justify-between px-2 text-muted-foreground transition-[max-width] duration-300",
              isMobile ? "max-w-[320px]" : "max-w-3xl"
            )}
          >
            {/* Step dots */}
            <div
              className={cn(
                "flex items-center",
                isMobile ? "gap-1" : "gap-1.5"
              )}
            >
              {cards.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleCardClick(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={cn(
                    "group rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60",
                    isMobile ? "p-0.5" : "p-1"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-full transition-all duration-300",
                      isMobile ? "h-1" : "h-1.5",
                      i === activeIndex
                        ? isMobile
                          ? "w-5 bg-primary"
                          : "w-7 bg-primary"
                        : isMobile
                          ? "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                          : "w-2 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                    )}
                  />
                </button>
              ))}
            </div>

            {/* Prev / Next */}
            <div
              className={cn(
                "flex items-center",
                isMobile ? "gap-1.5" : "gap-2"
              )}
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous card"
                className={cn(
                  "inline-flex items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-all hover:bg-accent active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60",
                  isMobile ? "h-6 w-6" : "h-8 w-8"
                )}
              >
                <IconChevronLeft
                  size={isMobile ? 14 : 17}
                  stroke={2.2}
                />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next card"
                className={cn(
                  "inline-flex items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-all hover:bg-accent active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/60",
                  isMobile ? "h-6 w-6" : "h-8 w-8"
                )}
              >
                <IconChevronRight
                  size={isMobile ? 14 : 17}
                  stroke={2.2}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RollingCardStack;