"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, type Variants } from "motion/react";
import { certificates } from "@/lib/data"; // adjust import path to your data.ts
import { cn } from "@/lib/utils";

/* ─────────────────────────── motion variants ─────────────────────────── */

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const heroTitle: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const heroFade: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.15 },
  },
};

const card: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.96, rotateX: -8 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: { type: "spring", stiffness: 110, damping: 15, mass: 0.9 },
  },
};

const backdrop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const modal: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 22 },
  },
  exit: { opacity: 0, scale: 0.95, y: 12, transition: { duration: 0.18 } },
};

/* ─────────────────────────────── page ─────────────────────────────── */

export default function CertificatesBlock() {
  const [activeId, setActiveId] = useState<number | null>(null);
  const active = certificates.find((c) => c.id === activeId) ?? null;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background px-6 py-20 sm:px-10">
      {/* soft ambient glow behind the grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--primary)_0%,transparent_70%)] opacity-[0.12]"
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Hero */}
        <motion.header
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-2xl text-center"
        >
          <motion.span
            variants={heroFade}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 font-mono text-[11px] tracking-[0.14em] text-secondary-foreground uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Credentials
          </motion.span>

          <motion.h1
            variants={heroTitle}
            className="font-sans text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-foreground sm:text-5xl"
          >
            Certified. Awarded.{" "}
            <span className="text-primary">Trusted.</span>
          </motion.h1>

          <motion.p
            variants={heroFade}
            className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Recognized by the City Government of Addis Ababa and industry
            leaders — proof that your home is in qualified hands.
          </motion.p>
        </motion.header>

        {/* Grid */}
        <motion.ul
          variants={container}
          initial="hidden"
          animate="show"
          className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {certificates.map((cert) => (
            <motion.li
              key={cert.id}
              variants={card}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="group"
            >
              <motion.button
                type="button"
                onClick={() => setActiveId(cert.id)}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left",
                  "shadow-sm transition-shadow duration-300",
                  "hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                )}
              >
                {/* Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
                  <motion.div
                    className="absolute inset-0"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Image
                      src={`/${cert.image}`}
                      alt={cert.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                      priority={cert.id === 1}
                    />
                  </motion.div>

                  {/* category pill */}
                  <span className="absolute top-3 left-3 rounded-full bg-background/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-foreground uppercase backdrop-blur-sm">
                    {cert.category}
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h2 className="font-sans text-lg leading-tight tracking-[-0.02em] text-card-foreground">
                    {cert.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {cert.issuer}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                      {cert.date}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.1em] text-primary uppercase">
                      View
                      <motion.svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3.5 w-3.5"
                        initial={false}
                        whileHover={{ x: 3 }}
                        aria-hidden
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14M13 6l6 6-6 6"
                        />
                      </motion.svg>
                    </span>
                  </div>
                </div>
              </motion.button>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            variants={backdrop}
            initial="hidden"
            animate="show"
            exit="exit"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            onClick={() => setActiveId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
          >
            {/* backdrop */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md" />

            {/* panel */}
            <motion.div
              variants={modal}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              {/* close */}
              <button
                type="button"
                onClick={() => setActiveId(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 6l12 12M18 6L6 18"
                  />
                </svg>
              </button>

              {/* image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                <Image
                  src={`/${active.image}`}
                  alt={active.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-contain"
                />
              </div>

              {/* text */}
              <div className="overflow-y-auto p-6">
                <span className="inline-block rounded-full border border-border bg-secondary px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-secondary-foreground uppercase">
                  {active.category}
                </span>
                <h3 className="mt-3 font-sans text-xl leading-tight tracking-[-0.02em] text-card-foreground">
                  {active.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span>{active.issuer}</span>
                  <span aria-hidden>·</span>
                  <span className="font-mono text-[11px] tracking-[0.08em] uppercase">
                    {active.date}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/80 text-pretty">
                  {active.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}