"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconCheck,
  IconCopy,
  IconCrown,
  IconLoader2,
  IconShieldCheck,
  IconSparkles,
} from "@tabler/icons-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BRAND, CONTACTS } from "@/lib/data";

const SUBSCRIPTION_AMOUNT = 10_000;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Pull the first http(s) URL out of arbitrary text (e.g. a telebirr SMS). */
const extractUrl = (text: string): string | null => {
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return null;
  return match[0].replace(/[.,;:!?)\]]+$/, "");
};

const displayPhone = CONTACTS.phoneNo.replace(
  /^(\d{3})(\d{3})(\d{4})$/,
  "$1 $2 $3"
);

const formatAmount = (n: number) => n.toLocaleString("en-US");

type Status = "idle" | "verifying" | "success" | "error";

interface PaymentResult {
  reference: string;
  verifiedAt: string;
}

export default function SubscriptionCard({
  className,
}: {
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [copied, setCopied] = useState(false);

  const detectedUrl = useMemo(() => extractUrl(receipt), [receipt]);

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CONTACTS.phoneNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setReceipt(text);
    } catch {
      /* permission denied — user can paste manually */
    }
  };

  const reset = () => {
    setReceipt("");
    setStatus("idle");
    setError(null);
    setResult(null);
  };

  const closeDialog = (next: boolean) => {
    setOpen(next);
    if (!next) reset();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!detectedUrl) {
      setError(
        "No receipt URL found. Paste the full telebirr message or just the link."
      );
      return;
    }

    setStatus("verifying");
    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: SUBSCRIPTION_AMOUNT,
          receiptUrl: detectedUrl,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.verified) {
        throw new Error(
          data?.requiresAuth
            ? "Please sign in with Telegram and choose a plan on the Plans page first — then verify your receipt in your dashboard."
            : data?.error || "Payment verification failed",
        );
      }

      setResult({
        reference: data.reference,
        verifiedAt: data.verifiedAt,
      });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <>
      {/* ──────────────── Card ──────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={cn(
          "relative overflow-hidden rounded-3xl border border-primary/25 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8",
          className
        )}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          <IconCrown size={12} stroke={2.2} />
          Unit reservation
        </span>

        <h3 className="mt-4 font-serif text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">
          Reserve your Hope Apartment
        </h3>

        <div className="mt-5 flex items-end gap-2">
          <span className="font-serif text-4xl font-bold leading-none tracking-tight text-primary tabular-nums sm:text-5xl">
            {formatAmount(SUBSCRIPTION_AMOUNT)}
          </span>
          <span className="pb-1 text-sm font-medium text-muted-foreground">
            ETB
          </span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          One-time fee · Credited to your first installment
        </p>

        <ul className="mt-6 space-y-2.5 text-sm">
          {[
            "Priority on unit selection",
            "Direct line to the owner",
            "7-day price lock",
            "No hidden fees — ever",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-foreground">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <IconCheck size={11} stroke={3} />
              </span>
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        <Button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-7 h-12 w-full rounded-full text-sm font-bold shadow-lg shadow-primary/25 transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <IconSparkles size={16} />
          Subscribe with telebirr
        </Button>

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          Secure telebirr payment · Verified in under a minute
        </p>
      </motion.div>

      {/* ──────────────── Checkout dialog ──────────────── */}
      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-lg">
          <AnimatePresence mode="wait" initial={false}>
            {status === "success" && result ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex flex-col items-center py-4 text-center"
              >
                <div className="relative mb-4">
                  <motion.span
                    aria-hidden
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full bg-primary/40"
                  />
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                    <IconCheck size={28} stroke={3} />
                  </div>
                </div>

                <DialogTitle className="font-serif text-2xl tracking-tight">
                  Payment verified
                </DialogTitle>
                <DialogDescription className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Your reservation is confirmed. Our team will reach out within
                  24 hours to help you choose your unit.
                </DialogDescription>

                <div className="mt-6 w-full space-y-2 rounded-xl border border-border bg-secondary/40 p-4 text-left text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Reference</span>
                    <span className="font-mono font-semibold tracking-wide text-foreground">
                      {result.reference}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatAmount(SUBSCRIPTION_AMOUNT)} ETB
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Verified at</span>
                    <span className="text-foreground">
                      {new Date(result.verifiedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => closeDialog(false)}
                  className="mt-6 h-11 w-full rounded-full"
                >
                  Done
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="checkout"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl tracking-tight">
                    Complete your subscription
                  </DialogTitle>
                  <DialogDescription className="text-sm leading-relaxed">
                    Send{" "}
                    <span className="font-semibold text-foreground">
                      {formatAmount(SUBSCRIPTION_AMOUNT)} ETB
                    </span>{" "}
                    via telebirr, then paste your receipt to verify.
                  </DialogDescription>
                </DialogHeader>

                {/* Payment instructions */}
                <div className="rounded-2xl border border-border bg-secondary/40 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Send to
                  </p>
                  <div className="mt-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {BRAND.owner}
                      </p>
                      <p className="mt-1 font-mono text-lg font-bold tracking-wide text-primary tabular-nums">
                        {displayPhone}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={copyPhone}
                      aria-label="Copy phone number"
                      className="shrink-0"
                    >
                      {copied ? (
                        <IconCheck size={16} className="text-primary" />
                      ) : (
                        <IconCopy size={16} />
                      )}
                    </Button>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
                    <span className="text-xs text-muted-foreground">Amount</span>
                    <span className="font-mono text-sm font-bold tabular-nums text-foreground">
                      {formatAmount(SUBSCRIPTION_AMOUNT)} ETB
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                    <IconShieldCheck
                      size={14}
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    <p className="leading-relaxed">
                      Open the telebirr app, send the amount to the number
                      above, then copy the receipt link from your confirmation
                      message.
                    </p>
                  </div>
                </div>

                {/* Receipt form */}
                <form onSubmit={onSubmit} className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="receipt"
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                      >
                        Payment receipt URL or message
                      </label>
                      <button
                        type="button"
                        onClick={pasteFromClipboard}
                        disabled={status === "verifying"}
                        className="text-[11px] font-semibold text-primary hover:underline disabled:opacity-50"
                      >
                        Paste
                      </button>
                    </div>
                    <textarea
                      id="receipt"
                      value={receipt}
                      onChange={(e) => {
                        setReceipt(e.target.value);
                        setError(null);
                      }}
                      disabled={status === "verifying"}
                      rows={3}
                      placeholder="Paste the telebirr receipt link, or the full payment message — we'll find the URL."
                      className="mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 disabled:opacity-60"
                    />
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {detectedUrl ? (
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <IconCheck size={12} stroke={3} />
                          URL detected — ready to verify
                        </span>
                      ) : (
                        "Paste the receipt link or the full message from telebirr."
                      )}
                    </p>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-relaxed text-destructive"
                    >
                      {error}
                    </motion.div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => closeDialog(false)}
                      disabled={status === "verifying"}
                      className="h-11 flex-1 rounded-full"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={status === "verifying" || !receipt.trim()}
                      className="h-11 flex-1 rounded-full"
                    >
                      {status === "verifying" ? (
                        <>
                          <IconLoader2 size={16} className="animate-spin" />
                          Verifying…
                        </>
                      ) : (
                        "Verify payment"
                      )}
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}