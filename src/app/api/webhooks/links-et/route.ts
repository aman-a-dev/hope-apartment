import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  parseLinksWebhookEvent,
  verifyLinksWebhookSignature,
} from "@/lib/payment/webhook";
import { createNotification } from "@/lib/notifications";
import { formatETB } from "@/lib/utils";
import { normalizeEtPhone } from "@/lib/payment/extract";
import { PAYMENTNUMBER } from "@/lib/constants";
import type { VerifyResponse, VerifyImageResponse } from "@/lib/payment/linkset";

/**
 * links.et webhook receiver (POST /api/webhooks/links-et).
 *
 * Configure this URL as `webhookUrl` on async verifications and set
 * LINKS_ET_WEBHOOK_SECRET from https://links.et/dashboard/webhooks.
 * Signature is verified over the RAW body before JSON parsing.
 * Delivery is at-least-once: deduped by event handling + unique
 * resolvedUrl / receiptUrl on Payment.
 *
 * Fulfilment model:
 * - The synchronous verifyAndWait flow (dashboard) carries user +
 *   subscription context and fulfils immediately — that is the primary path.
 * - This webhook handles async completions: if a PENDING Payment row
 *   already exists for the receipt (created at submission time), it is
 *   marked VERIFIED and its installment/subscription advanced exactly
 *   once (guarded by status transition + unique resolvedUrl).
 * - If no pending payment matches, the event is acknowledged (2xx) and
 *   logged — links.et stops retrying and nothing is double-created.
 *   The same receipt can still be redeemed via the dashboard, where the
 *   unique constraints prevent duplicates.
 */
export async function POST(request: Request) {
  const secret = process.env.LINKS_ET_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "Webhook secret not configured" },
      { status: 500 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("links-signature");

  const valid = verifyLinksWebhookSignature({
    rawBody,
    signatureHeader: signature,
    secret,
  });
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid signature" },
      { status: 401 },
    );
  }

  let event;
  try {
    event = parseLinksWebhookEvent<VerifyResponse>(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400 },
    );
  }

  const data = event.data as VerifyResponse | VerifyImageResponse | undefined;
  const resolvedUrl =
    (data as VerifyResponse | undefined)?.resolvedUrl ??
    (data as VerifyImageResponse | undefined)?.upstream?.result?.resolvedUrl ??
    (data as VerifyImageResponse | undefined)?.upstream?.url ??
    (data as VerifyImageResponse | undefined)?.detected?.url ??
    null;

  const completed =
    event.type === "verification.completed" ||
    event.type === "image.completed" ||
    (data as VerifyResponse | undefined)?.ok === true;

  if (!completed || !(data as VerifyResponse | undefined)?.ok) {
    console.warn("[links-et webhook] verification failed", {
      eventId: event.id,
      type: event.type,
      error: (data as VerifyResponse | undefined)?.error ?? null,
    });
    return NextResponse.json({ ok: true, ignored: true });
  }

  // Receiver guard: never fulfil a payment credited elsewhere.
  const rc = (data as VerifyResponse).receiverCheck;
  const credited = rc?.receiver?.account;
  if (credited && normalizeEtPhone(credited) !== normalizeEtPhone(PAYMENTNUMBER)) {
    console.warn("[links-et webhook] receiver mismatch, ignoring", {
      eventId: event.id,
      credited,
    });
    return NextResponse.json({ ok: true, ignored: true });
  }
  if (rc && (rc.account === "mismatch" || rc.name === "mismatch")) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (!resolvedUrl) {
    console.log("[links-et webhook] completed without resolvedUrl", {
      eventId: event.id,
    });
    return NextResponse.json({ ok: true, ignored: true });
  }

  // Already fulfilled via the sync path (or an earlier webhook retry)?
  const existing = await prisma.payment.findFirst({
    where: { OR: [{ resolvedUrl }, { receiptUrl: resolvedUrl }] },
    select: { id: true, status: true, userId: true, subscriptionId: true, amount: true },
  });
  if (existing?.status === "VERIFIED") {
    return NextResponse.json({ ok: true, deduped: true });
  }

  // Pending intent created at submission time -> fulfil exactly once.
  const pending = existing?.status === "PENDING" ? existing : null;
  if (!pending) {
    // No local context: acknowledge so links.et stops retrying.
    // Dashboard verifyAndWait remains the fulfilment path for this receipt.
    console.log("[links-et webhook] completed, no pending payment to fulfil", {
      eventId: event.id,
      resolvedUrl,
      amountPaid: (data as VerifyResponse).amountCheck?.paid ?? null,
    });
    return NextResponse.json({ ok: true, ignored: true });
  }

  const paidAmount =
    (data as VerifyResponse).amountCheck?.paid ?? pending.amount.toNumber();

  try {
    await prisma.$transaction(async (tx) => {
      const fresh = await tx.payment.findUnique({
        where: { id: pending.id },
        select: { id: true, status: true, subscriptionId: true, installmentId: true },
      });
      if (!fresh || fresh.status !== "PENDING") return; // idempotent

      await tx.payment.update({
        where: { id: fresh.id },
        data: {
          status: "VERIFIED",
          amount: paidAmount,
          resolvedUrl,
          responsePayload: data as never,
        },
      });

      if (fresh.installmentId) {
        const inst = await tx.installment.findUnique({
          where: { id: fresh.installmentId },
        });
        if (inst) {
          const paidSoFar = inst.amountPaid.toNumber() + paidAmount;
          const fully = paidSoFar >= inst.amountDue.toNumber();
          await tx.installment.update({
            where: { id: inst.id },
            data: { amountPaid: paidSoFar, status: fully ? "PAID" : "PARTIALLY_PAID" },
          });
          const sub = await tx.subscription.findUnique({ where: { id: fresh.subscriptionId } });
          if (sub) {
            const monthsPaid = sub.monthsPaid + (fully ? 1 : 0);
            const monthsRemaining = Math.max(0, sub.termMonths - monthsPaid);
            const startedAt = sub.startedAt ?? new Date();
            const expiresAt = new Date(startedAt);
            expiresAt.setMonth(expiresAt.getMonth() + sub.termMonths);
            await tx.subscription.update({
              where: { id: sub.id },
              data: {
                status: monthsRemaining === 0 ? "COMPLETED" : "ACTIVE",
                startedAt,
                expiresAt,
                nextPaymentDueAt:
                  monthsRemaining === 0
                    ? null
                    : new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
                monthsPaid,
                monthsRemaining,
              },
            });
          }
        }
      }
    });

    await createNotification({
      userId: pending.userId,
      type: "PAYMENT_VERIFIED",
      title: "Payment verified ✓",
      message: `${formatETB(paidAmount)} verified for your Hope Apartments subscription.`,
      subscriptionId: pending.subscriptionId,
      paymentId: pending.id,
    });
  } catch (error) {
    console.error("[links-et webhook] fulfilment failed", error);
    // 500 -> links.et retries (at-least-once); our transition is idempotent.
    return NextResponse.json(
      { ok: false, error: "Fulfilment failed, will retry" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
