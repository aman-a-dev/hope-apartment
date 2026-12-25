"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconCheck,
  IconCopy,
  IconPhoto,
  IconReceipt,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { PaymentGuideDialog } from "@/components/payment/payment-guide-dialog";
import {
  verifyImagePaymentAction,
  verifyReceiptPayment,
} from "@/actions/user";
import { PAYMENTNAME, PAYMENTNUMBER } from "@/lib/constants";
import { extractReceiptUrl } from "@/lib/payment/extract";
import { formatETB } from "@/lib/utils";

/**
 * Pay-outside-then-verify form.
 *
 * Tab 1 — paste the full telebirr SMS/receipt text (URL extracted here
 *         and re-checked on the server) -> verifyAndWait.
 * Tab 2 — upload a telebirr screenshot -> verifyImageAndCheck.
 * Both check receiver account (PAYMENTNUMBER), receiver name
 * (PAYMENTNAME) and the exact monthly amount on the server.
 */
export function PaymentVerifyForm({
  subscriptionId,
  amount,
  apartmentName,
}: {
  subscriptionId: string;
  amount: number;
  apartmentName?: string;
}) {
  const router = useRouter();
  const [receiptText, setReceiptText] = useState("");
  const [imageName, setImageName] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const detectedUrl = useMemo(
    () => extractReceiptUrl(receiptText),
    [receiptText],
  );

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENTNUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const onFile = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image screenshot (PNG or JPG).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("That image is over 5 MB. Please use a smaller screenshot.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setImageBase64(base64);
      setImageName(file.name);
    };
    reader.onerror = () => setError("Could not read that image. Please try again.");
    reader.readAsDataURL(file);
  };

  const submitReceipt = async () => {
    setError(null);
    setSuccess(null);
    if (!detectedUrl) {
      setError(
        "No receipt link found yet. Paste the full telebirr message — we will pull the link out for you.",
      );
      return;
    }
    setBusy(true);
    try {
      const result = await verifyReceiptPayment({
        subscriptionId,
        receiptText,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess(result.data.message);
      toast.add({ title: "Payment verified", description: result.data.message, type: "success" });
      router.refresh();
    } catch {
      setError("Verification could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitImage = async () => {
    setError(null);
    setSuccess(null);
    if (!imageBase64) {
      setError("Please upload your telebirr screenshot first.");
      return;
    }
    setBusy(true);
    try {
      const result = await verifyImagePaymentAction({
        subscriptionId,
        imageBase64,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess(result.data.message);
      toast.add({ title: "Payment verified", description: result.data.message, type: "success" });
      router.refresh();
    } catch {
      setError("Verification could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Pay-to card */}
      <div className="rounded-2xl border border-border bg-secondary/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Send {formatETB(amount)} via telebirr to
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {PAYMENTNAME.join(" or ")}
            </p>
            <p className="font-mono text-lg font-bold tracking-wide text-primary">
              {PAYMENTNUMBER}
            </p>
            {apartmentName ? (
              <p className="mt-1 text-xs text-muted-foreground">
                For: {apartmentName}
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyNumber}
              aria-label="Copy payment number"
            >
              {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <PaymentGuideDialog amountLabel={formatETB(amount)} />
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Check the receiver name matches before you confirm. After paying,
          paste the telebirr SMS below or upload a screenshot — we verify it
          against the bank receipt, the number above, and the{" "}
          {formatETB(amount)} amount.
        </p>
      </div>

      <Tabs defaultValue="receipt">
        <TabsList>
          <TabsTrigger value="receipt">
            <IconReceipt size={14} /> Paste receipt
          </TabsTrigger>
          <TabsTrigger value="image">
            <IconPhoto size={14} /> Upload screenshot
          </TabsTrigger>
        </TabsList>

        <TabsContent value="receipt" className="space-y-3 pt-3">
          <div className="space-y-2">
            <Label htmlFor="receipt-text">Telebirr confirmation message</Label>
            <Textarea
              id="receipt-text"
              value={receiptText}
              onChange={(e) => setReceiptText(e.target.value)}
              placeholder="Paste the full SMS from telebirr here, e.g. “You have transferred … https://transactioninfo.ethiotelecom.et/receipt/…”"
              rows={4}
              disabled={busy}
            />
            {detectedUrl ? (
              <p className="break-all rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
                Receipt link found: {detectedUrl}
              </p>
            ) : receiptText ? (
              <p className="text-xs text-muted-foreground">
                No link detected yet — paste the full message including the
                https:// link.
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            onClick={submitReceipt}
            disabled={busy || !detectedUrl}
            className="h-11 w-full"
          >
            {busy ? <Spinner /> : <IconReceipt size={16} />}
            {busy ? "Verifying with the bank…" : `Verify ${formatETB(amount)} payment`}
          </Button>
        </TabsContent>

        <TabsContent value="image" className="space-y-3 pt-3">
          <div className="space-y-2">
            <Label htmlFor="receipt-image">Telebirr screenshot</Label>
            <Input
              ref={fileRef}
              id="receipt-image"
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            {imageName ? (
              <p className="text-xs text-muted-foreground">
                Selected: {imageName} — we will read the receiver, amount and
                reference from the bank&apos;s copy of the receipt.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                PNG or JPG, up to 5 MB. Make sure the receiver name, number
                and amount are visible.
              </p>
            )}
          </div>
          <Button
            type="button"
            onClick={submitImage}
            disabled={busy || !imageBase64}
            className="h-11 w-full"
          >
            {busy ? <Spinner /> : <IconPhoto size={16} />}
            {busy ? "Checking screenshot…" : "Verify from screenshot"}
          </Button>
        </TabsContent>
      </Tabs>

      {error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {success ? (
        <p role="status" className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
          {success} Your dashboard has been updated.
        </p>
      ) : null}
    </div>
  );
}
