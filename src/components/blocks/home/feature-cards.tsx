"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { IconArrowUpRight, IconBuildingSkyscraper } from "@tabler/icons-react";

import RollingCardStack, {
  DEFAULT_CARDS,
} from "@/components/vendor/rolling-card-stack";
import { Button } from "@/components/ui/button";

function GlowingApartmentsCta() {
  return (
    <div className="relative inline-flex items-center justify-center">

      {/* Expanding pulse ring */}
      <motion.span
        aria-hidden
        animate={{ scale: [1, 1.35], opacity: [0.55, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 rounded-full border border-primary/70"
      />

      <motion.div
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
        className="relative z-10"
      >
        <Button
          nativeButton={false}
          render={<Link href="/apartments" />}
          variant="default"
          size="lg"
          className="group/cta relative h-12 gap-2 overflow-hidden rounded-full border border-primary/40 px-7 text-sm font-semibold text-[#15130f]! shadow-[0_10px_35px_-10px_var(--primary)] transition-shadow duration-300 hover:shadow-[0_16px_55px_-8px_var(--primary)] sm:h-[52px] sm:px-8 sm:text-base"
        >
          {/* Shimmer sweep */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <motion.span
              animate={{ x: ["-160%", "460%"] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                repeatDelay: 1.8,
                ease: "easeInOut",
              }}
              className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
          </span>

          <IconBuildingSkyscraper
            className="relative size-[18px] sm:size-5"
            stroke={2}
          />
          <span className="relative">Explore Apartments</span>
          <IconArrowUpRight
            stroke={2.2}
            className="relative size-[18px] transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 sm:size-5"
          />
        </Button>
      </motion.div>
    </div>
  );
}

export default function FeatureCards() {
  return (
    <div className="relative bg-background">
      <RollingCardStack
        cards={DEFAULT_CARDS}
        showDeviceToggle={false}
        showPagination
        autoPlay
        autoPlayInterval={4800}
      />

      {/* Animated glowing CTA at the bottom of the stack */}
      <div className="relative mx-auto -mt-10 flex w-full max-w-4xl justify-center px-4 pb-16 sm:-mt-12 md:-mt-16 md:px-8 md:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-[440px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl"
        />
        <GlowingApartmentsCta />
      </div>
    </div>
  );
}