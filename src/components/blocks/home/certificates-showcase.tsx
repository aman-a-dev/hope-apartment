"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  IconArrowUpRight,
  IconAward,
  IconCertificate as IconCert,
  IconSparkles,
} from "@tabler/icons-react";

import { certificates } from "@/lib/data";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const ROTATION_SPEED = 12; // deg / second

type Cert = (typeof certificates)[number];

export default function CertificatesShowcase() {
  const rotation = useMotionValue(40); // start offset so cards aren't dead-center
  const pausedRef = useRef(false);
  const [radius, setRadius] = useState(260);
  const [hovered, setHovered] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  // Responsive orbit radius
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 640) setRadius(150);
      else if (w < 1024) setRadius(200);
      else setRadius(260);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  // Smooth continuous orbit. Pauses when hovering the stage.
  useAnimationFrame((_, delta) => {
    if (reduceMotion) return;
    if (pausedRef.current) return;
    rotation.set(rotation.get() + (delta / 1000) * ROTATION_SPEED);
  });

  const total = certificates.length;

  return (
    <section
      id="certificates"
      aria-label="Certificates and achievements"
      className="relative isolate overflow-hidden bg-background py-24 sm:py-28 lg:py-32"
    >
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/12 blur-[140px]" />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[10%] top-[15%] h-64 w-64 rounded-full bg-primary/10 blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute bottom-[10%] left-[8%] h-72 w-72 rounded-full bg-primary/8 blur-[110px]"
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, black 20%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, black 20%, transparent 100%)",
          }}
        />
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="mx-auto max-w-2xl px-4 text-center sm:px-6"
      >
        <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-primary">
          <IconSparkles size={13} />
          Trusted &amp; Certified
        </p>
        <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Credentials that back every promise.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Officially certified in real property valuation and recognized for
          outstanding performance — so you can buy with confidence.
        </p>
      </motion.div>

      {/* 3D Orbit Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: EASE }}
        onPointerEnter={() => {
          pausedRef.current = true;
        }}
        onPointerLeave={() => {
          pausedRef.current = false;
          setHovered(null);
        }}
        className="relative mx-auto mt-14 flex h-[440px] w-full max-w-5xl items-center justify-center px-4 sm:h-[500px] sm:px-6 lg:h-[560px] lg:px-8"
        style={{ perspective: "1200px" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* ─────────── Central hero (no circle, bigger, bottom fade) ─────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              type: "spring",
              stiffness: 160,
              damping: 18,
              delay: 0.15,
            }}
            className="relative z-10"
          >
            <div className="relative">
              {/* Image with bottom fade — mask lives on this wrapper only,
                  so the badge below is unaffected. */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative aspect-[4/5] w-56 sm:w-72 lg:w-96"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 68%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to bottom, black 68%, transparent 100%)",
                }}
              >
                <Image
                  src="/hero-2.png"
                  alt="Amanuel Tesfaye — Hope Apartments Supervisor"
                  fill
                  priority
                  sizes="(max-width: 640px) 224px, (max-width: 1024px) 288px, 384px"
                  className="object-cover object-top"
                />
              </motion.div>

              {/* Floating CERTIFIED badge — outside the mask */}
              <motion.span
                initial={{ scale: 0, opacity: 0, y: 10 }}
                whileInView={{ scale: 1, opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 18,
                  delay: 0.5,
                }}
                className="absolute right-0 bottom-10 z-20 sm:bottom-12 lg:bottom-16"
              >
                <motion.span
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-[#15130f] shadow-lg shadow-primary/30 sm:px-3.5 sm:text-xs"
                >
                  <IconAward size={12} stroke={2.2} />
                  CERTIFIED
                </motion.span>
              </motion.span>
            </div>
          </motion.div>

          {/* Orbiting certificate cards */}
          {certificates.slice(0, 3).map((cert, i) => (
            <OrbitCard
              key={cert.id}
              cert={cert}
              index={i}
              total={total}
              rotation={rotation}
              radius={radius}
              hovered={hovered}
              onHover={setHovered}
            />
          ))}
        </div>
      </motion.div>

      {/* Footer CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
        className="mt-10 flex flex-col items-center gap-4 px-4 sm:mt-14"
      >
        <p className="text-xs text-muted-foreground">
          {certificates.length} verified credentials · Hover to pause
        </p>
        <Link
          href="/certificates"
          className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-medium text-foreground backdrop-blur transition-all hover:border-primary/60 hover:bg-accent/40 hover:text-primary"
        >
          <IconCert size={16} className="text-primary" />
          View all certificates
          <IconArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </motion.div>
    </section>
  );
}

function OrbitCard({
  cert,
  index,
  total,
  rotation,
  radius,
  hovered,
  onHover,
}: {
  cert: Cert;
  index: number;
  total: number;
  rotation: MotionValue<number>;
  radius: number;
  hovered: number | null;
  onHover: (i: number | null) => void;
}) {
  // Each card sits at a fixed base angle around the circle,
  // then the shared `rotation` orbits them all together.
  const baseAngle = (360 / total) * index;
  const orbitAngle = useTransform(rotation, (v) => v + baseAngle);
  const negAngle = useTransform(orbitAngle, (v) => -v);

  // rotateY(angle) → move outward → rotateY(-angle) = always face the viewer
  const transform = useMotionTemplate`rotateY(${orbitAngle}deg) translateZ(${radius}px) rotateY(${negAngle}deg)`;

  const isHovered = hovered === index;

  return (
    <motion.div
      style={{ transform }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <motion.div
        animate={{ scale: isHovered ? 1.08 : 1, y: isHovered ? -6 : 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        className="pointer-events-auto relative w-[140px] sm:w-[168px] lg:w-[192px]"
        onPointerEnter={() => onHover(index)}
        onPointerLeave={() => onHover(null)}
      >
        <Link href="/certificates" className="group block">
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-card/90 p-2.5 shadow-2xl backdrop-blur-xl transition-all duration-300",
              isHovered
                ? "border-primary/60 ring-2 ring-primary/30"
                : "border-primary/25 ring-1 ring-primary/10"
            )}
          >
            {/* Hover glow */}
            {isHovered && (
              <motion.span
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-primary/40 blur-2xl"
              />
            )}

            {/* Certificate image */}
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
              <Image
                src={`/${cert.image}`}
                alt={cert.title}
                fill
                sizes="240px"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-white/10" />
              {/* Shine sweep */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
              />
            </div>

            {/* Label */}
            <div className="px-1 pb-1 pt-2.5">
              <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-primary sm:text-[10px]">
                {cert.category}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] font-semibold leading-snug text-foreground sm:text-xs">
                {cert.title}
              </p>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}