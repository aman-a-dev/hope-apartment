import { NextResponse } from "next/server";

const EXPECTED_AMOUNT = 10_000;
const VERIFICATION_DELAY_MS = 1500;

/**
 * Simulated telebirr payment verification.
 *
 * Expected body:
 *   { amount: number, receiptUrl: string }
 *
 * Responses:
 *   200 { verified: true, reference, amount, receiptUrl, verifiedAt }
 *   400 { verified: false, error }  — validation
 *   422 { verified: false, error }  — simulated mismatch
 *   500 { verified: false, error }  — unexpected
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const receiptUrl = body?.receiptUrl;
    const amount = body?.amount;

    if (!receiptUrl || typeof receiptUrl !== "string") {
      return NextResponse.json(
        { verified: false, error: "Receipt URL is required" },
        { status: 400 }
      );
    }

    // Must be a well-formed URL.
    try {
      new URL(receiptUrl);
    } catch {
      return NextResponse.json(
        { verified: false, error: "Invalid receipt URL" },
        { status: 400 }
      );
    }

    if (typeof amount !== "number" || amount !== EXPECTED_AMOUNT) {
      return NextResponse.json(
        {
          verified: false,
          error: `Amount must be ${EXPECTED_AMOUNT.toLocaleString()} ETB`,
        },
        { status: 400 }
      );
    }

    // Simulate network round-trip with the telebirr gateway.
    await new Promise((resolve) => setTimeout(resolve, VERIFICATION_DELAY_MS));

    // Test hook: any URL containing "fail" triggers a simulated mismatch.
    if (receiptUrl.toLowerCase().includes("fail")) {
      return NextResponse.json(
        {
          verified: false,
          error:
            "Payment receipt could not be verified. Please double-check the link and try again.",
        },
        { status: 422 }
      );
    }

    const reference = `TB-${Date.now()
      .toString(36)
      .toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    return NextResponse.json({
      verified: true,
      reference,
      amount,
      receiptUrl,
      verifiedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Failed to process verification request" },
      { status: 500 }
    );
  }
}