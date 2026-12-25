"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  IconHome,
  IconBuildingSkyscraper,
  IconCreditCard,
  IconInfoCircle,
  IconPhone,
  IconCertificate,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { AnimatedThemeToggler } from "@/components/common/animated-theme-toggler";
import UserMenu from "@/components/common/user-menu";

export const navItems = [
  { label: "Home", href: "/", icon: IconHome },
  { label: "Apartments", href: "/apartments", icon: IconBuildingSkyscraper },
  { label: "Plans", href: "/plans", icon: IconCreditCard },
  { label: "About", href: "/about", icon: IconInfoCircle },
  { label: "Contact", href: "/contact", icon: IconPhone },
  { label: "Certificates", href: "/certificates", icon: IconCertificate },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-4 z-50 mx-4 overflow-hidden rounded-2xl border border-border/60 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 lg:mx-8">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6 lg:px-10">
        {/* Logo */}
        <Link href="/" className="relative z-10 flex items-center">
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Image
              src="/logo.png"
              alt="Hope Apartments"
              width={168}
              height={40}
              priority
              className="h-9 w-auto object-contain"
            />
          </motion.div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon
                  size={16}
                  stroke={1.75}
                  className={cn(
                    "transition-colors",
                    active ? "text-primary" : "text-muted-foreground/70 group-hover:text-primary"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          <UserMenu />
          <AnimatedThemeToggler variant="square" />

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent lg:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <IconX size={22} stroke={1.75} />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <IconMenu2 size={22} stroke={1.75} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-b-2xl border-t border-border/60 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 lg:hidden"
          >
            <nav className="flex flex-col px-6 py-4">
              {navItems.map((item, i) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ delay: i * 0.05 + 0.05, duration: 0.3, ease: "easeOut" }}
                  >
                    <Link
                      href={item.href}
                      className="group flex items-center justify-between border-b border-border/50 py-4 last:border-none"
                    >
                      <span
                        className={cn(
                          "relative text-2xl font-light transition-colors",
                          active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      >
                        {item.label}
                        {active && (
                          <motion.span
                            layoutId="mobile-nav-underline"
                            className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-primary"
                          />
                        )}
                      </span>
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors",
                          active
                            ? "border-primary text-primary"
                            : "border-border text-muted-foreground group-hover:border-primary/60 group-hover:text-primary"
                        )}
                      >
                        <Icon size={18} stroke={1.75} />
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
              <div className="flex items-center gap-3 py-4">
                <UserMenu />
                <span className="text-sm text-muted-foreground">Your account</span>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
