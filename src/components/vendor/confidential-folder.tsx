// src/components/vendor/confidential-folder.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { IconArrowRight } from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ConfidentialFolderSection() {
  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center bg-background px-6 py-20">
      {/* Heading block */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mb-12 flex max-w-2xl flex-col items-center text-center"
      >
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 font-mono text-[11px] tracking-[0.14em] text-secondary-foreground uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Hope Apartments
        </span>
        <h2 className="font-sans text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
          Own a home in Addis —{" "}
          <span className="text-primary">at a price you can afford.</span>
        </h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
          Flexible payment plans starting from{" "}
          <span className="font-medium text-foreground">
            10,000 birr a month
          </span>
          . No committees, no fine print — just a clear path to your own front
          door.
        </p>
      </motion.div>

      {/* Animated Card */}
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.94, rotateX: -10 }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        whileHover={{ y: -10, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 180, damping: 20 }}
        style={{ perspective: 1200, transformStyle: "preserve-3d" }}
        className="w-full max-w-md"
      >
        <Card className="relative overflow-hidden shadow-lg transition-shadow duration-300 hover:shadow-2xl">
          {/* subtle gradient accent */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent"
          />

          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="h-3 w-3"
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 5v14m-7-7l7 7 7-7"
                  />
                </svg>
              </span>
              Home ownership plan
            </CardTitle>
            <CardDescription>
              A clear path to your own front door.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <p className="text-sm leading-relaxed text-card-foreground text-pretty">
              We don’t just build apartments; we create homes, build trust, and
              inspire better living. Flexible payment plans start from 10,000
              birr a month — owning a home in Addis is within reach.
            </p>
          </CardContent>

          <CardFooter className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Hope Apartments
            </span>
            <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Learn more
                <IconArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </motion.div>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Hint */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-8 flex items-center gap-2 font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase"
      >
        <motion.svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-4 w-4"
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 5l7 7-7 7M5 12h15"
          />
        </motion.svg>
        Hover to tilt · Tap to peek
      </motion.p>
    </section>
  );
}