"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  IconPhone,
  IconUser,
  IconArrowUpRight,
  IconSparkles,
} from "@tabler/icons-react";

import { CONTACTS } from "@/lib/data";
import { ShimmerButton } from "@/components/vendor/shimmer-button";

const EASE = [0.22, 1, 0.36, 1] as const;

// Format "0910279260" -> "091 027 9260" for display while tel: uses raw digits
const displayPhone = CONTACTS.phoneNo.replace(
  /^(\d{3})(\d{3})(\d{4})$/,
  "$1 $2 $3"
);

const headlineContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.25 },
  },
};

const lineReveal = {
  hidden: { y: "115%", rotateX: -35, opacity: 0 },
  show: {
    y: "0%",
    rotateX: 0,
    opacity: 1,
    transition: { duration: 0.9, ease: EASE },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Scroll parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const avatarY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 22]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, -70]);

  // Pointer-follow spotlight inside the hero card
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const spotlightX = useSpring(mx, { stiffness: 120, damping: 20 });
  const spotlightY = useSpring(my, { stiffness: 120, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(620px circle at ${spotlightX}% ${spotlightY}%, hsl(var(--primary) / 0.15), transparent 70%)`;

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 100);
    my.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const telHref = `tel:${CONTACTS.phoneNo}`;

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex flex-col justify-center overflow-hidden bg-background pt-6 pb-28 sm:pt-12 sm:pb-32 lg:min-h-[86svh] lg:pt-16 lg:pb-36"
    >
      {/* ---------- Ambient Background ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">


        {/* Subtle drifting orbs */}
        <motion.div
          animate={{ x: [0, 45, 0], y: [0, -25, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[6%] top-[18%] h-72 w-72 rounded-full bg-primary/12 blur-[110px] lg:h-96 lg:w-96"
        />
        <motion.div
          animate={{ x: [0, -35, 0], y: [0, 30, 0] }}
          transition={{
            duration: 17,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5,
          }}
          className="absolute bottom-[8%] left-[4%] h-64 w-64 rounded-full bg-primary/10 blur-[100px] lg:h-80 lg:w-80"
        />

        {/* Desktop-only architectural grid glow */}
        <div
          className="absolute inset-0 hidden opacity-[0.14] lg:block"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 100%)",
          }}
        />

        {/* Faint backdrop wordmark */}
        <motion.span
          style={{ y: glowY }}
          className="pointer-events-none absolute left-1/2 top-[10%] -translate-x-1/2 select-none whitespace-nowrap text-[21vw] font-bold leading-none tracking-tighter text-foreground/[0.02]"
        >
          HOPE
        </motion.span>
      </div>

      {/* ---------- Main Hero Card ---------- */}
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:max-w-6xl lg:px-8">
        <motion.div
          ref={cardRef}
          onMouseMove={handlePointerMove}
          initial={{ opacity: 0, y: 34, scale: 0.97, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="group relative overflow-hidden rounded-[30px] border border-border/70 bg-card/75 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:p-10 lg:rounded-[40px] lg:p-12 xl:p-16"
        >
          {/* Top edge highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-70"
          />

          {/* Spotlight overlay */}
          <motion.div
            aria-hidden
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          {/* Inner ambient accents */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-[90px] lg:h-96 lg:w-96"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-primary/10 blur-[80px] lg:h-72 lg:w-72"
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 xl:gap-16">
            {/* ---- Circular Avatar Block (Centered) ---- */}
            <motion.div
              style={{ y: avatarY }}
              className="flex justify-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.82, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 180,
                  damping: 18,
                  delay: 0.15,
                }}
                whileHover={{ scale: 1.025 }}
                className="relative"
              >
                {/* Outer soft pulsing halo */}
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.06, 1], opacity: [0.35, 0.7, 0.35] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -inset-3 rounded-full bg-primary/25 blur-xl sm:-inset-4"
                />

                {/* Rotating dashed orbit (desktop / tablet) */}
                <motion.span
                  aria-hidden
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 38,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute -inset-4 hidden rounded-full border border-dashed border-primary/30 sm:block lg:-inset-6"
                >
                  {/* Orbiting dot */}
                  <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_14px_var(--primary)]" />
                </motion.span>

                {/* Rotating conic gold border + larger size */}
                <div className="relative h-64 w-64 rounded-full p-[5px] shadow-2xl sm:h-72 sm:w-72 sm:p-[6px] lg:h-[21.5rem] lg:w-[21.5rem] xl:h-[24rem] xl:w-[24rem]">
                  <motion.div
                    aria-hidden
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 14,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "conic-gradient(from 0deg, var(--primary), #fff3d1, var(--primary), #b97900, var(--primary))",
                    }}
                  />

                  {/* Dark gap ring */}
                  <div className="relative h-full w-full rounded-full bg-card p-[4px] sm:p-[5px]">
                    {/* Image circle */}
                    <div className="relative h-full w-full overflow-hidden rounded-full bg-background">
                      <motion.div
                        animate={{ scale: [1, 1.035, 1] }}
                        transition={{
                          duration: 7,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="h-full w-full"
                      >
                        <Image
                          src="/hero.png"
                          alt="Amanuel Tesfaye, Hope Apartments Supervisor"
                          width={720}
                          height={720}
                          priority
                          sizes="(max-width: 640px) 256px, (max-width: 1024px) 288px, 384px"
                          className="h-full w-full object-cover object-top"
                        />
                      </motion.div>

                      {/* Soft vignette inside avatar */}
                      <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/10" />
                      <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-black/25 via-transparent to-white/5" />
                    </div>
                  </div>

                  {/* Floating HOPE badge */}
                  <motion.span
                    initial={{ scale: 0, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 320,
                      damping: 18,
                      delay: 0.55,
                    }}
                    className="absolute -bottom-1 -right-2 z-20 sm:bottom-1 sm:right-1 lg:bottom-3 lg:right-3"
                  >
                    <motion.span
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 3.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-xs font-extrabold tracking-wide text-[#15130f] shadow-lg shadow-primary/30 sm:px-5 sm:py-2 sm:text-sm"
                    >
                      HOPE
                    </motion.span>
                  </motion.span>
                </div>
              </motion.div>
            </motion.div>

            {/* ---- Copy & Actions Block ---- */}
            <motion.div
              style={{ y: contentY }}
              variants={{
                hidden: {},
                show: {
                  transition: { staggerChildren: 0.09, delayChildren: 0.2 },
                },
              }}
              initial="hidden"
              animate="show"
              className="flex flex-col items-start text-left"
            >
              {/* Eyebrow pill */}
              <motion.div variants={fadeUp} className="mb-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-accent/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/85 backdrop-blur-sm lg:px-4 lg:py-2 lg:text-xs">
                  <IconSparkles size={12} className="text-primary lg:hidden" />
                  <IconSparkles
                    size={14}
                    className="hidden text-primary lg:block"
                  />
                  Hope Apartments · Developer
                </span>
              </motion.div>

              {/* Supervisor name */}
              <motion.div
                variants={fadeUp}
                className="mb-3 flex items-center gap-2 text-base font-bold text-primary sm:text-lg lg:mb-4 lg:text-xl"
              >
                <motion.span
                  initial={{ rotate: -18, scale: 0.7 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 15,
                    delay: 0.35,
                  }}
                  className="inline-flex"
                >
                  <IconUser
                    size={20}
                    stroke={2.1}
                    className="lg:h-[22px] lg:w-[22px]"
                  />
                </motion.span>
                Amanuel Tesfaye · Supervisor
              </motion.div>

              {/* Serif Headline with masked 3D line reveal */}
              <motion.h1
                variants={headlineContainer}
                className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-[4.1rem] [perspective:900px]"
              >
                <span className="block overflow-hidden py-0.5">
                  <motion.span
                    variants={lineReveal}
                    className="inline-block origin-bottom will-change-transform"
                  >
                    Live today,
                  </motion.span>
                </span>
                <span className="block overflow-hidden py-0.5">
                  <motion.span
                    variants={lineReveal}
                    className="inline-block origin-bottom will-change-transform"
                  >
                    Look forward.
                  </motion.span>
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base lg:mt-6 lg:max-w-xl lg:text-lg lg:leading-relaxed"
              >
                Four home sizes plus commercial shop spaces in Addis Ababa,
                with flexible payment plans — pick a size and a term, see
                the exact monthly number before you call.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                variants={fadeUp}
                className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center lg:mt-9 lg:gap-4"
              >
                {/* Primary Call CTA using ShimmerButton */}
                <div className="relative w-full sm:w-auto">
                  <motion.div
                    aria-hidden
                    animate={{
                      opacity: [0.35, 0.7, 0.35],
                      scale: [0.97, 1.03, 0.97],
                    }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute -inset-1 rounded-full bg-primary/35 blur-md"
                  />
                  <ShimmerButton
                    type="button"
                    onClick={() => {
                      window.location.href = telHref;
                    }}
                    background="var(--primary)"
                    shimmerColor="rgba(255,255,255,0.85)"
                    shimmerDuration="2.6s"
                    shimmerSize="1px"
                    borderRadius="9999px"
                    className="relative z-10 h-13 w-full border-transparent px-7 text-sm font-bold text-[#15130f]! shadow-xl shadow-primary/25 sm:w-auto lg:h-14 lg:px-8 lg:text-base"
                  >
                    <IconPhone
                      size={17}
                      stroke={2.2}
                      className="mr-2 lg:h-[18px] lg:w-[18px]"
                    />
                    Call · {displayPhone}
                  </ShimmerButton>
                </div>

                {/* Secondary CTA */}
                <Link
                  href="/apartments"
                  className="group/btn inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border border-border bg-background/50 px-7 text-sm font-medium text-foreground backdrop-blur transition-all duration-300 hover:border-primary/60 hover:bg-accent/40 hover:text-primary sm:w-auto lg:h-14 lg:px-8 lg:text-base"
                >
                  See residences
                  <IconArrowUpRight
                    size={17}
                    stroke={2}
                    className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5 lg:h-[18px] lg:w-[18px]"
                  />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ---------- Bottom Fade + Blur ---------- */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 sm:h-44 lg:h-48"
        style={{
          maskImage: "linear-gradient(to top, black 25%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, black 25%, transparent 100%)",
        }}
      >
        <div className="absolute inset-0 backdrop-blur-xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>
    </section>
  );
}
