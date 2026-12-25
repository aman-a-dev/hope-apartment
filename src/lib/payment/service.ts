import "server-only";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { PAYMENTNAME, PAYMENTNUMBER } from "@/lib/constants";
import { normalizeEtPhone } from "@/lib/payment/extract";
import { linkset } from "@/lib/payment/linkset";
import type { VerifyResponse } from "@/lib/payment/linkset";
import { createNotification } from "@/lib/notifications";
import { formatETB } from "@/lib/utils";

/**
 * Payment verification + subscription fulfilment (server-side only).
 *
 * Flow (receipt URL):
 *   linkset.verifyAndWait({ url, expect: { receiverAccount, receiverName, amount } })
 *   -> require ok + receiverCheck match + amountCheck not UNDER
 *   -> resolvedUrl is the anti-duplication key (unique column)
 *   -> transaction: create Payment(VERIFIED) + apply to installment
 *      + advance subscription progress/dates
 *   -> notify user (Telegram + in-app row)
 *
 * Flow (screenshot):
 *   linkset.verifyImage({ imageBase64 }, { expect })  [verifyImageAndCheck]
 *   -> only trust upstream.result (the bank's copy), never `detected`
 *   -> resolvedUrl falls back to detected.url / reference-based key
 *
 * Only VERIFIED payments are persisted (per schema comment); failures
 * return a safe message to the UI without writing a Payment row.
 */

export type PaymentOutcome =
  | {
      ok: true;
      paymentId: string;
      subscriptionId: string;
      amountPaid: number;
      monthsPaid: number;
      monthsRemaining: number;
      status: string;
    }
  | { ok: false; error: string };

const expectFor = (amount: number) => ({
  receiverAccount: PAYMENTNUMBER,
  receiverName: PAYMENTNAME[0],
  amount,
});

function failureMessage(result: VerifyResponse): string {
  if (result.receiverCheck) {
    const rc = result.receiverCheck;
    if (rc.account === "mismatch" || rc.name === "mismatch") {
      return `This payment went to ${rc.receiver.name ?? "a different account"} (${rc.receiver.account ?? "—"}), not Hope Apartments (${PAYMENTNUMBER}). Please pay the correct number and try again.`;
    }
  }
  if (result.amountCheck?.result === "under") {
    return `Amount paid (${result.amountCheck.paid ?? "—"} ETB) is less than expected (${result.amountCheck.expected} ETB). Please top up and verify again.`;
  }
  const err = result.error;
  if (typeof err === "string" && err) return err;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  if (result.typo?.suggestion) {
    return `We could not verify that receipt. Did you mean ${result.typo.suggestion}? Check the reference and try again.`;
  }
  return "We could not verify this receipt. Please double-check the link and try again.";
}

function isAccepted(result: VerifyResponse): boolean {
  if (!result.ok) return false;
  const rc = result.receiverCheck;
  if (rc) {
    if (rc.account === "mismatch" || rc.name === "mismatch") return false;
    // Require a positive account match when the bank showed an account.
    if (rc.account === "not_shown" || rc.account === "not_sent") return false;
    // The payment guide promises the receiver name is checked too.
    // Accept only an explicit name match, or a receipt that shows no
    // comparable name at all — never a silent "not_shown" name.
    if (rc.name !== "match" && rc.name !== "not_shown") return false;
    if (rc.match === false) return false;
  }
  if (result.amountCheck?.result === "under") return false;
  // When links.et reports what actually reached the receiver, it must
  // cover the expected amount — "over" (tip) is allowed, under is not.
  const paid = result.amountCheck?.paid;
  const expected = result.amountCheck?.expected;
  if (paid != null && expected != null && paid < expected) return false;
  return true;
}

async function assertSubscriptionOpen(subscriptionId: string, userId: string) {
  const sub = await prisma.subscription.findFirst({
    where: { id: subscriptionId, userId },
    select: { id: true, status: true, monthlyPrice: true },
  });
  if (!sub) throw new Error("Subscription not found.");
  if (sub.status === "CANCELLED" || sub.status === "COMPLETED") {
    throw new Error("This subscription is no longer accepting payments.");
  }
  return sub;
}

async function fulfilVerifiedPayment(input: {
  userId: string;
  subscriptionId: string;
  receiptUrl: string;
  resolvedUrl: string | null;
  amount: number;
  payload: unknown;
}): Promise<PaymentOutcome> {
  const sub = await assertSubscriptionOpen(input.subscriptionId, input.userId);
  const expectedAmount = sub.monthlyPrice.toNumber();

  // Duplicate guard: same upstream receipt can never pay twice.
  if (input.resolvedUrl) {
    const existing = await prisma.payment.findUnique({
      where: { resolvedUrl: input.resolvedUrl },
      select: { id: true },
    });
    if (existing) {
      return {
        ok: false,
        error:
          "This receipt has already been used for a payment. If you paid twice, contact us with both receipts.",
      };
    }
  }

  const now = new Date();
  try {
    const payment = await prisma.$transaction(async (tx) => {
      // Next unpaid installment (oldest first); create #1 lazily on first payment.
      let installment = await tx.installment.findFirst({
        where: {
          subscriptionId: sub.id,
          status: { in: ["PENDING", "PARTIALLY_PAID", "OVERDUE"] },
        },
        orderBy: { installmentNumber: "asc" },
      });

      if (!installment) {
        const count = await tx.installment.count({
          where: { subscriptionId: sub.id },
        });
        const number = count + 1;
        const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const dueDate = new Date(periodStart);
        dueDate.setDate(dueDate.getDate() + 5);
        installment = await tx.installment.create({
          data: {
            subscriptionId: sub.id,
            installmentNumber: number,
            periodStart,
            periodEnd,
            dueDate,
            amountDue: expectedAmount,
            amountPaid: 0,
            status: "PENDING",
          },
        });
      }

      // Credit exactly what was verified upstream (may be > monthly price
      // when the payer tipped). Never credit more than the installment due.
      const remainingDue = Math.max(
        0,
        installment.amountDue.toNumber() - installment.amountPaid.toNumber(),
      );
      const creditedAmount = Math.min(input.amount, remainingDue > 0 ? remainingDue : input.amount);

      const created = await tx.payment.create({
        data: {
          userId: input.userId,
          subscriptionId: sub.id,
          installmentId: installment.id,
          amount: creditedAmount,
          resolvedUrl: input.resolvedUrl,
          receiptUrl: input.receiptUrl,
          status: "VERIFIED",
          responsePayload: input.payload as Prisma.InputJsonValue,
        },
      });

      const paidSoFar = installment.amountPaid.toNumber() + creditedAmount;
      const fullyPaid = paidSoFar >= installment.amountDue.toNumber();
      await tx.installment.update({
        where: { id: installment.id },
        data: {
          amountPaid: paidSoFar,
          status: fullyPaid ? "PAID" : "PARTIALLY_PAID",
        },
      });

      const subscription = await tx.subscription.findUnique({
        where: { id: sub.id },
      });
      if (!subscription) throw new Error("Subscription disappeared during payment.");

      const monthsPaid = subscription.monthsPaid + (fullyPaid ? 1 : 0);
      const monthsRemaining = Math.max(
        0,
        subscription.termMonths - monthsPaid,
      );
      const startedAt = subscription.startedAt ?? now;
      const expiresAt = new Date(startedAt);
      expiresAt.setMonth(expiresAt.getMonth() + subscription.termMonths);
      const nextPaymentDueAt = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      const updated = await tx.subscription.update({
        where: { id: sub.id },
        data: {
          status:
            monthsRemaining === 0
              ? "COMPLETED"
              : fullyPaid
                ? "ACTIVE"
                : subscription.status === "PENDING_PAYMENT"
                  ? subscription.status
                  : "ACTIVE",
          startedAt,
          expiresAt,
          nextPaymentDueAt: monthsRemaining === 0 ? null : nextPaymentDueAt,
          monthsPaid,
          monthsRemaining,
        },
      });

      return { payment: created, updated };
    });

    await createNotification({
      userId: input.userId,
      type:
        payment.updated.status === "COMPLETED"
          ? "SUBSCRIPTION_COMPLETED"
          : payment.updated.monthsPaid === 1 && fullyPaidNotification(payment)
            ? "SUBSCRIPTION_STARTED"
            : "PAYMENT_VERIFIED",
      title:
        payment.updated.status === "COMPLETED"
          ? "Subscription completed 🎉"
          : "Payment verified ✓",
      message: `${formatETB(payment.payment.amount.toNumber())} verified for your Hope Apartments subscription. ${payment.updated.monthsPaid} of ${payment.updated.termMonths} months paid.`,
      subscriptionId: payment.updated.id,
      paymentId: payment.payment.id,
    });

    return {
      ok: true,
      paymentId: payment.payment.id,
      subscriptionId: payment.updated.id,
      amountPaid: payment.payment.amount.toNumber(),
      monthsPaid: payment.updated.monthsPaid,
      monthsRemaining: payment.updated.monthsRemaining,
      status: payment.updated.status,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false,
        error:
          "This receipt has already been used for a payment. If you paid twice, contact us with both receipts.",
      };
    }
    throw error;
  }
}

function fullyPaidNotification(result: {
  updated: { monthsPaid: number };
}): boolean {
  return result.updated.monthsPaid === 1;
}

/** Verify a pasted telebirr receipt URL (or SMS containing one). */
export async function verifyReceiptUrlPayment(input: {
  userId: string;
  subscriptionId: string;
  receiptUrl: string;
}): Promise<PaymentOutcome> {
  const sub = await assertSubscriptionOpen(
    input.subscriptionId,
    input.userId,
  );
  const expectedAmount = sub.monthlyPrice.toNumber();

  const result = (await linkset.verifyAndWait(
    {
      url: input.receiptUrl,
      expect: expectFor(expectedAmount),
    },
    { timeoutMs: 120_000 },
  )) as VerifyResponse;

  if (!isAccepted(result)) {
    return { ok: false, error: failureMessage(result) };
  }

  // Extra local guard: credited account must match our number when shown.
  const credited = result.receiverCheck?.receiver.account;
  if (credited && normalizeEtPhone(credited) !== normalizeEtPhone(PAYMENTNUMBER)) {
    return {
      ok: false,
      error: `This payment went to ${credited}, not Hope Apartments (${PAYMENTNUMBER}).`,
    };
  }

  const verifiedAmount =
    result.amountCheck?.paid != null && result.amountCheck.paid > 0
      ? result.amountCheck.paid
      : expectedAmount;
  return fulfilVerifiedPayment({
    userId: input.userId,
    subscriptionId: input.subscriptionId,
    receiptUrl: input.receiptUrl,
    resolvedUrl: result.resolvedUrl ?? input.receiptUrl,
    amount: verifiedAmount,
    payload: result,
  });
}

/**
 * Verify a screenshot (verifyImageAndCheck equivalent):
 * sends the image with the same `expect`, then only trusts the
 * bank-confirmed `upstream.result`.
 */
export async function verifyImagePayment(input: {
  userId: string;
  subscriptionId: string;
  imageBase64: string;
  fileName?: string;
}): Promise<PaymentOutcome> {
  const sub = await assertSubscriptionOpen(
    input.subscriptionId,
    input.userId,
  );
  const expectedAmount = sub.monthlyPrice.toNumber();

  const imageResult = await linkset.verifyImage(
    { imageBase64: input.imageBase64 },
    { expect: expectFor(expectedAmount) },
  );

  const upstream = imageResult.upstream?.result as
    | VerifyResponse
    | undefined;
  const effective: VerifyResponse | undefined =
    upstream ??
    (imageResult.ok
      ? {
          ok: true,
          receiverCheck: imageResult.receiverCheck,
          amountCheck: imageResult.amountCheck,
          error: null,
        }
      : undefined);

  if (!effective || !isAccepted(effective)) {
    return {
      ok: false,
      error: effective
        ? failureMessage(effective)
        : "We could not read a valid receipt from that image. Please upload a clear telebirr screenshot or paste the receipt link instead.",
    };
  }

  const credited = effective.receiverCheck?.receiver.account;
  if (credited && normalizeEtPhone(credited) !== normalizeEtPhone(PAYMENTNUMBER)) {
    return {
      ok: false,
      error: `This payment went to ${credited}, not Hope Apartments (${PAYMENTNUMBER}).`,
    };
  }

  // Only trust a receipt links.et confirmed against the bank
  // (upstream.result). The detector's `detected` output is OCR, not proof.
  const bankConfirmed = imageResult.upstream?.result;
  if (!bankConfirmed || !bankConfirmed.ok) {
    return {
      ok: false,
      error:
        "We could not confirm that screenshot with the bank. Please paste the telebirr receipt link from your confirmation SMS instead.",
    };
  }

  const detectedUrl =
    effective.resolvedUrl ??
    imageResult.upstream?.url ??
    imageResult.detected?.url ??
    (imageResult.detected?.reference
      ? `https://transactioninfo.ethiotelecom.et/receipt/${imageResult.detected.reference}`
      : null);

  // receiptUrl is UNIQUE in the schema — it is the anti-replay key.
  // If we cannot derive a real receipt URL, refuse rather than
  // inventing `image:<user>:<timestamp>`, which would let the same
  // screenshot be redeemed repeatedly.
  if (!detectedUrl) {
    return {
      ok: false,
      error:
        "That screenshot does not contain a verifiable receipt link. Please paste the telebirr receipt link from your confirmation SMS.",
    };
  }

  const verifiedAmount =
    effective.amountCheck?.paid != null && effective.amountCheck.paid > 0
      ? effective.amountCheck.paid
      : expectedAmount;

  return fulfilVerifiedPayment({
    userId: input.userId,
    subscriptionId: input.subscriptionId,
    receiptUrl: detectedUrl,
    resolvedUrl: detectedUrl,
    amount: verifiedAmount,
    payload: imageResult,
  });
}
