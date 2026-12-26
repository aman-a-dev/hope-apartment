"use client";

import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  IconArrowUp,
  IconArrowUpRight,
  IconBrandFacebook,
  IconBrandTelegram,
  IconBrandTiktok,
  IconBrandWhatsapp,
  IconCheck,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSend,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { CONTACTS } from "@/lib/data";
import { navItems } from "@/components/common/navbar";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const marqueeWords = [
  "Luxury Living",
  "Trusted Since Day One",
  "Certified & Verified",
  "Your Next Chapter",
  "Hope Apartments",
];

const socials = [
  { label: "Facebook", icon: IconBrandFacebook, href: CONTACTS.facebook },
  { label: "Telegram", icon: IconBrandTelegram, href: CONTACTS.telegram },
  { label: "TikTok", icon: IconBrandTiktok, href: CONTACTS.toktok },
  { label: "WhatsApp", icon: IconBrandWhatsapp, href: CONTACTS.whatsapp },
];

const ctaWords = [
  { text: "Ready" },
  { text: "to" },
  { text: "find" },
  { text: "your", className: "font-normal" },
  { text: "next", className: "font-normal" },
  { text: "home", className: "font-normal" },
  { text: "?" },
];

const wordVariant = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE },
  },
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  // Parallax watermark
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [140, 0]);
  const watermarkOpacity = useTransform(scrollYProgress, [0, 0.55], [0, 1]);

  // 3D tilt for CTA card (smoothed via springs)
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [7, -7]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 150,
    damping: 20,
  });

  const handleCardMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleCardLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setEmail("");
    window.setTimeout(() => setSent(false), 2600);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // Format phone for display and tel: link from CONTACTS.phoneNo
  const phoneDisplay = `+251 ${CONTACTS.phoneNo.slice(1, 3)} ${CONTACTS.phoneNo.slice(
    3,
    6
  )} ${CONTACTS.phoneNo.slice(6)}`;
  const phoneHref = `tel:+251${CONTACTS.phoneNo.replace(/^0/, "")}`;

  return (
    <footer
      ref={footerRef}
      className="relative mt-24 overflow-hidden border-t border-border/60 bg-background"
    >
      {/* Ambient glow — continuous float */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-1/4 h-[420px] w-[420px] rounded-full bg-primary/20 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 25, 0], scale: [1, 1.15, 1] }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute -bottom-32 right-0 h-[360px] w-[360px] rounded-full bg-primary/15 blur-[110px]"
        />
      </div>

      {/* Marquee band */}
      <div className="relative flex overflow-hidden border-b border-border/60 py-4">
        <motion.div
          className="flex w-max shrink-0 items-center"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, ease: "linear", repeat: Infinity }}
        >
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-12 pr-12"
              aria-hidden={dup === 1}
            >
              {marqueeWords.map((word) => (
                <div key={word} className="flex items-center gap-12">
                  <span className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground/70">
                    {word}
                  </span>
                  <motion.span
                    className="h-1 w-1 shrink-0 rounded-full bg-primary/60"
                    animate={{ scale: [1, 1.8, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pt-16 lg:px-10">
        {/* CTA card — reveal + 3D tilt on hover */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <motion.div
            style={{ rotateX, rotateY, transformPerspective: 1200 }}
            onMouseMove={handleCardMove}
            onMouseLeave={handleCardLeave}
            className="relative overflow-hidden rounded-[28px] border border-border/70 bg-accent/40 px-6 py-12 sm:px-12 sm:py-16"
          >
            {/* Floating inner glow */}
            <motion.div
              aria-hidden
              animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/25 blur-[90px]"
            />

            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-primary"
                >
                  Let&apos;s talk
                </motion.p>

                {/* Word-by-word heading reveal */}
                <motion.h2
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.5 }}
                  variants={{
                    hidden: {},
                    show: {
                      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
                    },
                  }}
                  className="text-3xl font-light leading-tight tracking-tight sm:text-4xl lg:text-5xl"
                >
                  {ctaWords.map((word, i) => (
                    <motion.span
                      key={`${word.text}-${i}`}
                      variants={wordVariant}
                      className={cn(
                        "mr-[0.25em] inline-block",
                        word.className
                      )}
                    >
                      {word.text}
                    </motion.span>
                  ))}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
                  className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base"
                >
                  Browse our verified apartments or reach out — our team
                  replies within a few hours.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.7 }}
                className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row"
              >
                {/* Primary button with shimmer */}
                <Link
                  href="/apartments"
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-[200%]"
                    style={{
                      background:
                        "linear-gradient(110deg, transparent 40%, rgba(255,255,255,0.35) 50%, transparent 60%)",
                    }}
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      repeatDelay: 2.5,
                      ease: "easeInOut",
                    }}
                  />
                  <span className="relative">Browse Apartments</span>
                  <IconArrowUpRight
                    size={18}
                    className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:rotate-45"
                  />
                </Link>

                {/* Secondary button with icon wiggle */}
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3.5 text-sm font-medium text-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <IconPhone
                    size={17}
                    stroke={1.75}
                    className="transition-transform duration-300 group-hover:rotate-12"
                  />
                  Contact Us
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* Link grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-16 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-8"
        >
          {/* Brand + newsletter */}
          <motion.div variants={item}>
            <Link href="/" className="inline-flex items-center">
              <motion.span
                whileHover={{
                  scale: 1.04,
                  filter: "drop-shadow(0 0 12px hsl(var(--primary) / 0.4))",
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="inline-flex"
              >
                <Image
                  src="/logo.png"
                  alt="Hope Apartments"
                  width={168}
                  height={40}
                  className="h-9 w-auto object-contain"
                />
              </motion.span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Thoughtfully designed apartments with everything you need for
              comfortable, modern living — verified, certified, and ready for
              you.
            </p>

            <form onSubmit={handleSubscribe} className="mt-7 max-w-sm">
              <label
                htmlFor="footer-email"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground"
              >
                Newsletter
              </label>
              <div className="relative flex items-center">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-border bg-background/60 py-3 pl-5 pr-14 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {sent ? (
                      <motion.span
                        key="done"
                        initial={{ scale: 0, opacity: 0, rotate: -45 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        exit={{ scale: 0, opacity: 0, rotate: 45 }}
                        transition={{ duration: 0.25 }}
                        className="inline-flex"
                      >
                        <IconCheck size={17} stroke={2} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="send"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="inline-flex"
                      >
                        <IconSend size={16} stroke={1.9} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              <AnimatePresence>
                {sent && (
                  <motion.p
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -6, height: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="mt-2 text-xs text-primary"
                  >
                    Thanks — you&apos;re on the list.
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </motion.div>

          {/* Explore column — shared nav links from Navbar */}
          <motion.div variants={item}>
            <h3 className="relative mb-4 inline-block text-xs font-medium uppercase tracking-[0.25em] text-foreground">
              Explore
              <motion.span
                className="absolute -bottom-1 left-0 h-[2px] w-full origin-left rounded-full bg-primary/70"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
              />
            </h3>
            <ul className="space-y-3">
              {navItems.map((link, idx) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.5,
                    ease: EASE,
                    delay: 0.15 + idx * 0.05,
                  }}
                >
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="relative">
                      {link.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Contact + socials */}
        <motion.div
          variants={item}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mt-14 flex flex-col gap-6 border-t border-border/60 pt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-8">
            <a
              href={phoneHref}
              className="group inline-flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <IconPhone
                size={16}
                stroke={1.75}
                className="text-primary transition-transform duration-300 group-hover:rotate-12"
              />
              {phoneDisplay}
            </a>
            <a
              href="mailto:amanuelhoperealestate@gmail.com"
              className="group inline-flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <IconMail
                size={16}
                stroke={1.75}
                className="text-primary transition-transform duration-300 group-hover:-rotate-12"
              />
              amanuelhoperealestate@gmail.com
            </a>
            <a
              href={CONTACTS.mapLocation}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <IconMapPin size={16} stroke={1.75} className="text-primary" />
              {CONTACTS.location}
            </a>
          </div>

          <div className="flex items-center gap-2">
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  whileHover={{ y: -4, rotate: 6, scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <Icon size={18} stroke={1.75} />
                </motion.a>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom bar */}
        <div className="relative mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/60 py-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Hope Apartments. All rights reserved.
          </p>

          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className={cn(
              "group inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium",
              "text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
            )}
          >
            Back to top
            <span className="inline-flex transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-180">
              <IconArrowUp size={15} stroke={1.75} />
            </span>
          </motion.button>
        </div>
      </div>

      {/* Parallax watermark + subtle float */}
      <motion.div
        aria-hidden
        style={{ y: watermarkY, opacity: watermarkOpacity, x: "-50%" }}
        className="pointer-events-none absolute -bottom-[5vw] left-1/2 select-none whitespace-nowrap text-[22vw] font-bold leading-none tracking-tighter text-foreground/[0.035]"
      >
        <motion.span
          className="inline-block"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          HOPE
        </motion.span>
      </motion.div>
    </footer>
  );
}