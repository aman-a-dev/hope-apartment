/**
 * links.et webhook verification (Node.js server-side only).
 *
 * Docs: https://links.et/docs/webhooks.md
 *
 * Send `webhookUrl` with POST /api/verify (or /api/verify-image) and links.et
 * POSTs the result to you, signed with HMAC-SHA256 (`Links-Signature` header:
 * `t=<unix seconds>,v1=<hex>`), retried up to 6 times over ~8.5 hours.
 * Delivery is at-least-once: dedupe on the event `id`.
 *
 * Get the secret from GET /api/webhooks/secret (client.getWebhookSecret())
 * or the dashboard: https://links.et/dashboard/webhooks
 *
 * Important: verify the signature over the RAW request body bytes, before
 * JSON parsing. Answer 2xx within 10 seconds; do slow work after responding.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { VerifyResponse, VerifyImageResponse } from "./linkset";

export interface LinksWebhookEvent<TData = VerifyResponse> {
  id: string;
  type: "verification.completed" | "verification.failed" | "image.completed" | "image.failed" | (string & {});
  createdAt: string;
  data: TData;
}

export function parseLinksSignature(
  header: string | null | undefined,
): { t: string; v1: string } | null {
  if (!header) return null;
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    }),
  ) as Record<string, string | undefined>;
  if (!parts.t || !parts.v1) return null;
  return { t: parts.t, v1: parts.v1 };
}

/**
 * True when the request really came from links.et and is fresh
 * (timestamp within `toleranceSeconds`, default 300s / 5 minutes).
 * Each retry is signed again with a fresh timestamp, so late retries pass.
 */
export function verifyLinksWebhookSignature(init: {
  /** Raw body exactly as received (string or Buffer) — do not re-serialize parsed JSON. */
  rawBody: string | Buffer;
  /** The `Links-Signature` header value. */
  signatureHeader: string | null | undefined;
  /** Webhook secret (`whsec_...`) for your API key. */
  secret: string;
  toleranceSeconds?: number;
  /** Override for tests. Unix seconds. */
  nowSeconds?: number;
}): boolean {
  const parsed = parseLinksSignature(init.signatureHeader);
  if (!parsed) return false;
  const t = Number(parsed.t);
  if (!Number.isFinite(t)) return false;
  const now = init.nowSeconds ?? Date.now() / 1000;
  if (Math.abs(now - t) >= (init.toleranceSeconds ?? 300)) return false;

  const bodyStr = Buffer.isBuffer(init.rawBody) ? init.rawBody.toString("utf8") : init.rawBody;
  const expected = createHmac("sha256", init.secret)
    .update(`${parsed.t}.${bodyStr}`)
    .digest("hex");
  if (parsed.v1.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(parsed.v1), Buffer.from(expected));
}

/** Parse a verified webhook body. Call only after verifyLinksWebhookSignature(). */
export function parseLinksWebhookEvent<TData = VerifyResponse>(
  rawBody: string | Buffer,
): LinksWebhookEvent<TData> {
  const text = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : rawBody;
  return JSON.parse(text) as LinksWebhookEvent<TData>;
}

export type VerifyImageWebhookEvent = LinksWebhookEvent<VerifyImageResponse>;
