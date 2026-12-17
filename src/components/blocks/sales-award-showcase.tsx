"use client";

import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { IconTrophy } from "@tabler/icons-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE },
  },
};

export default function SalesAwardShowcase() {
  const reduce = useReducedMotion();

  return (
    <section
      id="sales-award"
      className="relative overflow-hidden border-y border-border bg-background"
    >

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">
        {/* Left — headings + badge */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-foreground"
          >
            <IconTrophy className="h-3.5 w-3.5 text-primary" stroke={2} />
            Award-winning sales
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-4xl font-bold tracking-tight md:text-6xl"
          >
            July&apos;s{" "}
            <span className="text-primary">Top Sales Supervisor</span>
          </motion.h1>
        </motion.div>

        {/* Right — image + gold badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="absolute -inset-4 rounded-[2rem] bg-primary/15 blur-2xl" />

          {/* floating card */}
          <motion.div
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={
              reduce
                ? undefined
                : { duration: 5, repeat: Infinity, ease: "easeInOut" }
            }
            className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-card shadow-2xl"
          >
            <Image
              src="/top-sales-supervisor.jpg"
              alt="July's Top Sales Supervisor holding a gold trophy"
              width={900}
              height={1200}
              priority
              className="h-[560px] w-full object-cover object-[50%_30%]"
            />
          </motion.div>

          {/* gold badge */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: -14 }}
            whileInView={{ scale: 1, opacity: 1, rotate: -8 }}
            viewport={{ once: true }}
            transition={{
              delay: 0.55,
              type: "spring",
              stiffness: 220,
              damping: 16,
            }}
            className="absolute -bottom-6 -right-4 h-32 w-32 md:h-36 md:w-36"
          >
            {/* pulsing glow */}
            <motion.span
              aria-hidden
              animate={
                reduce
                  ? undefined
                  : { opacity: [0.4, 0.9, 0.4], scale: [1, 1.08, 1] }
              }
              transition={
                reduce
                  ? undefined
                  : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
              }
              className="absolute inset-0 rounded-full bg-amber-400/40 blur-xl"
            />

            <div className="relative flex h-full w-full flex-col items-center justify-center rounded-full border-2 border-amber-200/70 bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 text-center shadow-xl ring-4 ring-amber-500/30">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-900/80">
                July&apos;s
              </span>
              <span className="text-[11px] font-extrabold leading-tight text-amber-950">
                TOP SALES
              </span>
              <span className="text-[11px] font-extrabold leading-tight text-amber-950">
                SUPERVISOR
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}