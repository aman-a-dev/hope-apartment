"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import {
  IconArrowUpRight,
  IconAward,
  IconBrandWhatsapp,
  IconBulb,
  IconEye,
  IconHandFinger,
  IconHeartHandshake,
  IconHome,
  IconLeaf,
  IconPhone,
  IconRocket,
  IconShieldCheck,
  IconSparkles,
  IconTarget,
  IconTrendingUp,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react";

import { CONTACTS, hopeApartmentsData } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ShimmerButton } from "@/components/vendor/shimmer-button";

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const displayPhone = CONTACTS.phoneNo.replace(
  /^(\d{3})(\d{3})(\d{4})$/,
  "$1 $2 $3"
);

const formatNumber = (value: number) => value.toLocaleString("en-US");

const coreValues = [
  {
    title: "Integrity",
    description: "We act with honesty, transparency, and accountability.",
    icon: IconShieldCheck,
  },
  {
    title: "Quality",
    description:
      "We maintain high standards in design, construction, and service.",
    icon: IconAward,
  },
  {
    title: "Customer Satisfaction",
    description:
      "We put our customers' needs, comfort, and happiness first.",
    icon: IconHeartHandshake,
  },
  {
    title: "Innovation",
    description: "We embrace modern ideas, technology, and creative solutions.",
    icon: IconBulb,
  },
  {
    title: "Trust",
    description:
      "We build lasting relationships through reliability and commitment.",
    icon: IconHandFinger,
  },
  {
    title: "Excellence",
    description: "We strive for outstanding performance in everything we do.",
    icon: IconTrophy,
  },
  {
    title: "Sustainability",
    description:
      "We promote responsible development and a better future for generations to come.",
    icon: IconLeaf,
  },
  {
    title: "Community",
    description:
      "We create safe, welcoming, and supportive living environments.",
    icon: IconUsers,
  },
];

const philosophy = [
  {
    letter: "H",
    word: "Home",
    description: "Creating comfortable places where families belong.",
    icon: IconHome,
  },
  {
    letter: "O",
    word: "Opportunity",
    description: "Making homeownership an opportunity for a better future.",
    icon: IconTrendingUp,
  },
  {
    letter: "P",
    word: "Progress",
    description: "Building modern communities and improving lifestyles.",
    icon: IconRocket,
  },
  {
    letter: "E",
    word: "Excellence",
    description: "Delivering quality, trust, and outstanding service.",
    icon: IconAward,
  },
];

// Residence terms only for the headline stats — the commercial 1-year
// plan would otherwise turn "Fastest plan" into 1y. Commercial is still
// counted in the sizes stat and shown in the tabs/mosaic below.
const residenceTypes = hopeApartmentsData.apartmentTypes.filter(
  (apt) => apt.kind !== "commercial" && apt.id !== "commercial"
);
const residencePlanYears = residenceTypes.flatMap((apt) =>
  apt.paymentPlans.map((plan) => plan.durationYears)
);
const maxPlanYears = residencePlanYears.length
  ? Math.max(...residencePlanYears)
  : 0;
const minPlanYears = residencePlanYears.length
  ? Math.min(...residencePlanYears)
  : 0;

const stats = [
  {
    value: `${hopeApartmentsData.apartmentTypes.length}`,
    label: "Apartment sizes",
  },
  { value: `${maxPlanYears}y`, label: "Longest plan" },
  { value: `${minPlanYears}y`, label: "Fastest plan" },
  { value: `${coreValues.length}`, label: "Core values" },
];

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="mx-auto max-w-2xl text-center"
    >
      <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.24em] text-primary">
        <IconSparkles size={13} />
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </motion.div>
  );
}

export default function About() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.7], [0.05, 0]);

  const [activeId, setActiveId] = useState(
    hopeApartmentsData.apartmentTypes[0]?.id ?? ""
  );
  const activeType =
    hopeApartmentsData.apartmentTypes.find((apt) => apt.id === activeId) ??
    hopeApartmentsData.apartmentTypes[0];

  return (
    <>
      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        className="relative isolate overflow-hidden bg-background pb-20 pt-16 sm:pt-20 lg:pb-28 lg:pt-24"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/2 h-[540px] w-[980px] -translate-x-1/2 rounded-full bg-primary/15 blur-[140px]" />
          <motion.div
            style={{ y: bgY, opacity: bgOpacity }}
            className="pointer-events-none absolute left-1/2 top-[14%] -translate-x-1/2 select-none whitespace-nowrap text-[24vw] font-bold leading-none tracking-tighter text-foreground"
          >
            HOPE
          </motion.div>
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-8">
          {/* Copy */}
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.p
              variants={fadeUp}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/70 bg-accent/50 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground backdrop-blur"
            >
              <IconSparkles size={13} className="text-primary" />
              About Hope Apartments
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Live Today,
              <span className="block text-primary">Look Forward.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base lg:text-lg"
            >
              We don&apos;t just build apartments; we create homes, build trust,
              and inspire better living.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 grid max-w-lg grid-cols-2 gap-4 border-t border-border/60 pt-6 sm:grid-cols-4"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1">
                  <span className="font-serif text-2xl font-bold tracking-tight text-primary">
                    {stat.value}
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/apartments"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-[#15130f] shadow-lg shadow-primary/25 transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Explore residences
                <IconArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-background/50 px-6 text-sm font-medium text-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
              >
                <IconPhone size={16} stroke={1.9} />
                Contact us
              </Link>
            </motion.div>
          </motion.div>

          {/* Image mosaic */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="relative"
          >
            <div
              aria-hidden
              className="absolute -inset-8 -z-10 rounded-[48px] bg-primary/10 blur-3xl"
            />
            <div className="grid grid-cols-2 gap-4 sm:gap-5">
              {hopeApartmentsData.apartmentTypes.map((apt, index) => (
                <div
                  key={apt.id}
                  className={cn(index % 2 === 1 && "sm:mt-8")}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.7,
                      ease: EASE,
                      delay: 0.25 + index * 0.1,
                    }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xl"
                  >
                    <Image
                      src={`/assets/cover/${apt.id}.jpg`}
                      alt={apt.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">
                        {apt.sizeSqm} m²
                      </p>
                      <p className="font-serif text-lg font-semibold text-white">
                        {apt.name}
                      </p>
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= VISION & MISSION ================= */}
      <section className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-6 lg:grid-cols-2"
        >
          {[
            {
              label: "Our Vision",
              icon: IconEye,
              text: "To become one of the most trusted and respected real estate companies in Ethiopia, recognized for developing quality homes, creating lasting value, and improving the lives of our residents and communities.",
            },
            {
              label: "Our Mission",
              icon: IconTarget,
              text: "To provide high-quality, affordable, and modern apartment homes through innovative design, excellent construction, professional property management, and outstanding customer service. We are committed to creating comfortable, safe, and sustainable living environments that meet the needs of our customers and contribute to community development.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                variants={fadeUp}
                className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-8 shadow-xl lg:p-10"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="relative">
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                    <Icon size={24} stroke={1.8} />
                  </span>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                    {item.label}
                  </p>
                  <p className="text-base leading-relaxed text-foreground/90 sm:text-lg">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ================= HOPE PHILOSOPHY ================= */}
      <section className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <SectionHeader
          eyebrow="Brand Philosophy"
          title="The HOPE Philosophy"
          subtitle="Home • Opportunity • Progress • Excellence"
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {philosophy.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.letter}
                variants={fadeUp}
                className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-7 pt-16 shadow-lg transition-colors hover:border-primary/50"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-6 right-4 select-none font-serif text-[7rem] font-bold leading-none text-primary/10 transition-all duration-500 group-hover:scale-110 group-hover:text-primary/20"
                >
                  {item.letter}
                </span>
                <span className="relative mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                  <Icon size={20} stroke={1.9} />
                </span>
                <h3 className="relative font-serif text-xl font-semibold text-foreground">
                  {item.word}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ================= CORE VALUES ================= */}
      <section className="relative border-t border-border/60 bg-muted/20 py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="What guides us"
            title="Core Values"
            subtitle="Our values guide every decision and every relationship."
          />

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {coreValues.map((value) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={value.title}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-lg transition-colors hover:border-primary/50"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <span className="relative mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                    <Icon size={21} stroke={1.8} />
                  </span>
                  <h3 className="relative text-base font-semibold text-foreground">
                    {value.title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ================= RESIDENCES & PAYMENT PLANS ================= */}
      <section
        id="residences"
        className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <SectionHeader
          eyebrow="Residences & Pricing"
          title="Find your perfect size"
          subtitle="Choose a residence and compare flexible payment plans."
        />

        {/* Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {hopeApartmentsData.apartmentTypes.map((apt) => {
            const isActive = apt.id === activeType?.id;
            return (
              <button
                key={apt.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveId(apt.id)}
                className={cn(
                  "relative rounded-full border px-5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary/50 text-foreground"
                    : "border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="about-apt-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary/15"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {apt.name}
                <span className="ml-2 text-xs text-muted-foreground">
                  {apt.sizeSqm} m²
                </span>
              </button>
            );
          })}
        </div>

        {activeType ? (
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeType.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="relative overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl"
              >
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={`/assets/cover/${activeType.id}.jpg`}
                    alt={activeType.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
                      {activeType.sizeSqm} m²
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                      {activeType.name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Plans */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeType.id}-plans`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="grid gap-4 sm:grid-cols-2"
              >
                {activeType.paymentPlans.map((plan, index) => (
                  <motion.div
                    key={plan.durationYears}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      ease: EASE,
                      delay: 0.06 * index,
                    }}
                    className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-lg transition-colors hover:border-primary/50"
                  >
                    <div
                      aria-hidden
                      className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div className="relative flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                        {plan.durationYears === 1
                          ? "1 Year Plan"
                          : `${plan.durationYears} Year Plan`}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="mt-5 font-serif text-3xl font-semibold text-foreground">
                      {formatNumber(plan.monthlyPaymentBirr)}
                      <span className="ml-1 text-sm font-normal text-muted-foreground">
                        Birr / month
                      </span>
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        Total price
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatNumber(plan.totalPriceBirr)} Birr
                      </span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}
      </section>
    </>
  );
}
