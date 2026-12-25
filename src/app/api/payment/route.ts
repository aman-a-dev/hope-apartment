import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { extractReceiptUrl } from "@/lib/payment/extract";
import { verifyReceiptUrlPayment } from "@/lib/payment/service";

/**
 * POST { receiptUrl | receiptText, subscriptionId?, amount? }
 *
 * - With an authenticated session + subscriptionId: real links.et
 *   verification (verifyAndWait) against that subscription.
 * - Without (legacy demo card): verifies the receipt link only and
 *   reports the outcome — no subscription is created implicitly.
 *   Sign in and pick a plan on /plans for the full flow.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const receiptText: string | undefined =
    body?.receiptText ?? body?.receiptUrl;
  const subscriptionId: string | undefined = body?.subscriptionId;

  if (!receiptText || typeof receiptText !== "string") {
    return NextResponse.json(
      { verified: false, error: "Receipt URL is required" },
      { status: 400 },
    );
  }

  const receiptUrl = extractReceiptUrl(receiptText) ?? receiptText;
  try {
    new URL(receiptUrl);
  } catch {
    return NextResponse.json(
      { verified: false, error: "Invalid receipt URL" },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();
  if (!user || !subscriptionId) {
    return NextResponse.json(
      {
        verified: false,
        error:
          "Please sign in with Telegram and choose a plan first — then verify your receipt in your dashboard.",
        requiresAuth: true,
      },
      { status: 401 },
    );
  }

  try {
    const outcome = await verifyReceiptUrlPayment({
      userId: user.id,
      subscriptionId,
      receiptUrl,
    });
    if (!outcome.ok) {
      return NextResponse.json(
        { verified: false, error: outcome.error },
        { status: 422 },
      );
    }
    return NextResponse.json({
      verified: true,
      paymentId: outcome.paymentId,
      subscriptionId: outcome.subscriptionId,
      amount: outcome.amountPaid,
      monthsPaid: outcome.monthsPaid,
      verifiedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Failed to process verification request" },
      { status: 500 },
    );
  }
}
