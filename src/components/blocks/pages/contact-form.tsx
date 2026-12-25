"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconArrowUpRight,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconCheck,
  IconLoader2,
  IconMail,
  IconMapPin,
  IconMessage,
  IconPhone,
  IconSend,
  IconSparkles,
  IconUser,
} from "@tabler/icons-react";

import { CONTACTS } from "@/lib/data";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const EASE = [0.22, 1, 0.36, 1] as const;

// Format "0910279260" -> "091 027 9260"
const formatPhone = (raw: string) =>
  raw.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

type FormState = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const initialForm: FormState = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle"
  );

  const updateField =
    (field: keyof FormState) =>
      (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
      };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "submitting") return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
    };

    if (!payload.name || !payload.email || !payload.phone || !payload.message) {
      toast.add({
        type: "error",
        title: "Missing details",
        description:
          "Please fill in your name, email, phone number, and message.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      toast.add({
        type: "error",
        title: "Invalid email",
        description: "Please enter a valid email address (e.g. name@example.com).",
      });
      return;
    }

    const digits = payload.phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      toast.add({
        type: "error",
        title: "Invalid phone number",
        description: "Please enter a valid phone number, e.g. 0910 279 260.",
      });
      return;
    }

    setStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null;

      if (!res.ok || !data?.ok) {
        throw new Error(
          data?.message || "We couldn't send your request. Please try again."
        );
      }

      toast.add({
        type: "success",
        title: "Request sent",
        description:
          data.message ||
          "Thank you! Our team received your message and will contact you shortly.",
      });

      setForm(initialForm);
      setStatus("success");
      window.setTimeout(() => setStatus("idle"), 2600);
    } catch (err) {
      toast.add({
        type: "error",
        title: "Something went wrong",
        description:
          err instanceof Error ? err.message : "Please try again in a moment.",
      });
      setStatus("idle");
    }
  };

  const isSubmitting = status === "submitting";

  return (
    <section
      id="contact"
      aria-label="Book a visit"
      className="relative isolate overflow-hidden bg-background py-16 sm:py-20 lg:py-24"
    >
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-72 w-[760px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-[100px]"
        />
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:px-8">
        {/* ---- Left: Info ---- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-primary">
            <IconSparkles size={13} />
            Book a visit
          </p>

          <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Let&apos;s find your next home.
            <span className="mt-2 block text-lg font-normal text-muted-foreground sm:text-xl">
              Leave your details — our team calls back the same day.
            </span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tell us which residence or shop you&apos;re interested in, and
            we&apos;ll share pricing, availability, and payment options right
            away.
          </p>

          {/* Contact details */}
          <div className="mt-8 space-y-3">
            <a
              href={`tel:${CONTACTS.phoneNo}`}
              className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 p-4 backdrop-blur transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                <IconPhone size={18} stroke={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Phone
                </span>
                <span className="block text-sm font-semibold text-foreground">
                  {formatPhone(CONTACTS.phoneNo)}
                </span>
              </span>
              <IconArrowUpRight
                size={16}
                className="ml-auto shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </a>

            <a
              href="mailto:info@hopeapartments.et"
              className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 p-4 backdrop-blur transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                <IconMail size={18} stroke={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Email
                </span>
                <span className="block truncate text-sm font-semibold text-foreground">
                  info@hopeapartments.et
                </span>
              </span>
              <IconArrowUpRight
                size={16}
                className="ml-auto shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </a>

            <a
              href={CONTACTS.mapLocation}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 p-4 backdrop-blur transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary transition-transform duration-300 group-hover:scale-110">
                <IconMapPin size={18} stroke={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Office location
                </span>
                <span className="block text-sm font-semibold leading-snug text-foreground">
                  {CONTACTS.location}
                </span>
              </span>
              <IconArrowUpRight
                size={16}
                className="ml-auto shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </a>
          </div>

          {/* Quick chat links */}
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={CONTACTS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/50 px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <IconBrandWhatsapp size={15} />
              WhatsApp
            </a>
            <a
              href={CONTACTS.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/50 px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <IconBrandTelegram size={15} />
              Telegram
            </a>
          </div>
        </motion.div>

        {/* ---- Right: Form Card ---- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: EASE, delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} noValidate>
            <Card className="relative overflow-hidden shadow-2xl shadow-black/25">
              {/* Inner glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl"
              />

              <CardHeader className="relative">
                <div className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-border/70 bg-accent/50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  <IconSparkles size={12} className="text-primary" />
                  Request a callback
                </div>
                <CardTitle className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                  Book a visit
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  Fill in your details below — we&apos;ll call you back with
                  unit availability and payment plans.
                </CardDescription>
              </CardHeader>

              <CardContent className="relative">
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
                    >
                      <IconUser size={13} className="text-primary" />
                      Full name
                    </label>
                    <Input
                      id="contact-name"
                      name="name"
                      value={form.name}
                      onChange={updateField("name")}
                      placeholder="Amanuel Tesfaye"
                      autoComplete="name"
                      required
                      disabled={isSubmitting}
                      className="h-10 bg-background/60 focus-visible:border-primary focus-visible:ring-primary/25"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
                    >
                      <IconPhone size={13} className="text-primary" />
                      Phone number
                    </label>
                    <Input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={updateField("phone")}
                      placeholder="0910 279 260"
                      autoComplete="tel"
                      required
                      disabled={isSubmitting}
                      className="h-10 bg-background/60 focus-visible:border-primary focus-visible:ring-primary/25"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="contact-email"
                      className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
                    >
                      <IconMail size={13} className="text-primary" />
                      Email address
                    </label>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={updateField("email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      disabled={isSubmitting}
                      className="h-10 bg-background/60 focus-visible:border-primary focus-visible:ring-primary/25"
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="contact-message"
                      className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
                    >
                      <IconMessage size={13} className="text-primary" />
                      Message
                    </label>
                    <Textarea
                      id="contact-message"
                      name="message"
                      value={form.message}
                      onChange={updateField("message")}
                      rows={4}
                      placeholder="Tell us which residence or shop you're interested in, or ask us anything..."
                      required
                      disabled={isSubmitting}
                      className="min-h-28 bg-background/60 focus-visible:border-primary focus-visible:ring-primary/25"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="relative flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    "group/submit h-11 w-full rounded-full px-7 text-sm font-bold shadow-lg shadow-primary/25 sm:w-auto",
                    "hover:-translate-y-0.5 active:translate-y-0"
                  )}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isSubmitting ? (
                      <motion.span
                        key="loading"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-2"
                      >
                        <IconLoader2 size={17} className="animate-spin" />
                        Sending...
                      </motion.span>
                    ) : status === "success" ? (
                      <motion.span
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="inline-flex items-center gap-2"
                      >
                        <IconCheck size={17} stroke={2.4} />
                        Sent
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-2"
                      >
                        <IconSend size={16} />
                        Request a callback
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>

                <p className="text-center text-xs text-muted-foreground sm:text-right">
                  Or call directly:{" "}
                  <a
                    href={`tel:${CONTACTS.phoneNo}`}
                    className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
                  >
                    {formatPhone(CONTACTS.phoneNo)}
                  </a>
                </p>
              </CardFooter>
            </Card>
          </form>
        </motion.div>
      </div>
    </section>
  );
}