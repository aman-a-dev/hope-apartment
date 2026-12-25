/**
 * links.et client — verify Ethiopian payment receipts at the source.
 *
 * Server-side only. The API key (`vk_live_...`) is a server credential:
 * never hardcode it and never send it from a browser. Read it from the
 * `LINKS_ET_API_KEY` environment variable.
 *
 * Built from the official docs:
 *   - https://links.et/agents.md            (base URL, auth, endpoints, errors, limits)
 *   - https://links.et/docs/verify.md       (POST /api/verify, expect, typo, history)
 *   - https://links.et/docs/verify-image.md (POST /api/verify-image)
 *   - https://links.et/docs/integration-flows.md (waitMs, polling, SSE, idempotency)
 *   - https://links.et/docs/errors.md       (error codes + retry rules)
 *   - https://links.et/docs/webhooks.md     (signed webhook callbacks)
 *
 * No dependencies. Uses the global `fetch` (Node 18+, Bun, Deno, workers).
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LinksEtClientOptions {
  /** Defaults to the `LINKS_ET_API_KEY` environment variable. */
  apiKey?: string;
  /** Defaults to `https://links.et`. */
  baseUrl?: string;
  /** Injectable fetch (tests, custom agents). Defaults to global fetch. */
  fetchFn?: typeof fetch;
  /**
   * Per-request timeout in ms. Default: none — a synchronous verify against a
   * busy bank can legitimately hold for over a minute (slot wait up to 30s /
   * 120s ceiling, fetch 20s, one egress retry 20s; telebirr raced up to 30s).
   * If you cannot hold a socket that long, use `waitMs` + polling/SSE via
   * `verifyAndWait()` instead of a client timeout.
   */
  timeoutMs?: number;
}

export interface Expect {
  /** Your account / wallet / phone / merchant number, in full. */
  receiverAccount?: string;
  /** Name the account is held in (full name). */
  receiverName?: string;
  /** Amount the receiver should have received, in birr, as a number (e.g. 185, not "187 Birr"). */
  amount?: number;
}

export interface VerifyInput {
  /** Full receipt URL. Works for every supported provider. Wins over `reference` if both are sent. */
  url?: string;
  /**
   * Shorthand reference: telebirr (`transactioninfo.ethiotelecom.et/receipt/<ref>`)
   * or M-PESA (`m-pesabusiness.safaricom.et/receipt/<ref>`). Any letter case.
   */
  reference?: string;
  /** Ask links.et to confirm the payment went to you / was the right amount. */
  expect?: Expect;
  /**
   * Block up to this many ms, then return 202 + requestId. Whole number;
   * values over 30000 are clamped server-side, over 60000 is a 400.
   */
  waitMs?: number;
  /** Public https:// URL. links.et POSTs the signed result there when finished (call returns 202 at once). */
  webhookUrl?: string;
}

export interface RequestOptions {
  /**
   * One fresh key per try (UUID recommended, never the receipt reference).
   * The same key replays the first call's request — including its failure —
   * for 30 days, and links.et does not ask the bank again. A key sent
   * without `waitMs` returns 202 at once.
   */
  idempotencyKey?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Throw a `LinksEtError` on non-2xx instead of returning the error body. Default false. */
  throwOnHttpError?: boolean;
}

export type ProviderKey =
  | "telebirr" | "cbe" | "cbebirr" | "zemen" | "boa" | "awashbank" | "dashen"
  | "hulubeje" | "coopay" | "kaafi" | "mpesa" | "amharabank" | "abaybank"
  | "berhanbank" | "oromiabank" | "ahadubank" | "siinqeebank" | "zamzambank"
  | (string & {});

/** Provider-specific receipt. Switch on `source`, never on the host. */
export interface Receipt {
  source: string;
  [key: string]: unknown;
}

/** telebirr (`telebirr-html`). Amounts are strings like "187 Birr" — parse, don't do arithmetic on them. */
export interface TelebirrReceipt extends Receipt {
  source: "telebirr-html";
  payerName?: string;
  receiptNo?: string;
  serviceFee?: string;
  paymentDate?: string;
  paymentMode?: string;
  paymentReason?: string;
  serviceFeeVAT?: string;
  settledAmount?: string;
  paymentChannel?: string;
  payerTelebirrNo?: string;
  totalPaidAmount?: string;
  payerAccountType?: string;
  creditedPartyName?: string;
  transactionStatus?: string;
  creditedPartyAccountNo?: string;
}

export interface ReceiptHistory {
  scope: "account";
  /** true on a new order = one payment is being shown twice. */
  checkedBefore: boolean;
  previousChecks: number;
  firstCheckedAt: string | null;
  lastCheckedAt: string | null;
}

export interface ReceiverCheck {
  /** true = paid to that receiver, false = paid to someone else, null = receipt shows nothing comparable. */
  match: boolean | null;
  account: "match" | "mismatch" | "not_shown" | "not_sent";
  name: "match" | "mismatch" | "not_shown" | "not_sent";
  receiver: { name: string | null; account: string | null };
}

export interface AmountCheck {
  match: boolean | null;
  result: "exact" | "over" | "under" | null;
  expected: number;
  /** What reached the receiver, without the sender's fee/VAT. null when not in birr. */
  paid: number | null;
  difference: number | null;
}

export interface Typo {
  reference: string;
  suggestion: string | null;
  message: string;
  /** Success envelope for `suggestion`, already checked in the same call, or null. */
  verification: VerifyResponse | null;
}

/** Error object links.et raises itself: `{ ok: false, error: { code, message, ... } }`. */
export interface LinksEtApiError {
  code: string;
  message: string;
  used?: number;
  cap?: number;
  issues?: unknown;
  detected?: string;
  index?: number;
  [key: string]: unknown;
}

/**
 * The /api/verify envelope. On a failed verification `ok` is false and
 * `error` is a plain string (the bank gave no valid receipt); a 502 can
 * still carry the receipt in `typo.verification` for a mistyped telebirr number.
 */
export interface VerifyResponse {
  ok: boolean;
  providerKey?: ProviderKey;
  resolvedUrl?: string;
  httpStatus?: number | null;
  fetchedAt?: string;
  rawHtmlLength?: number;
  /** null on success; string on verification failure; object on links.et's own errors. */
  error: string | LinksEtApiError | null;
  cached?: boolean;
  cachedFailure?: boolean;
  receipt?: Receipt;
  history?: ReceiptHistory;
  receiverCheck?: ReceiverCheck;
  amountCheck?: AmountCheck;
  typo?: Typo;
  processingStatus?: "queued" | "completed" | "failed";
  requestId?: string;
  statusUrl?: string;
  eventsUrl?: string;
  quotaExceeded?: boolean;
  [key: string]: unknown;
}

export interface QueuedResponse {
  processingStatus: "queued";
  requestId: string;
  statusUrl: string;
  eventsUrl: string;
  [key: string]: unknown;
}

export type VerifyResult = VerifyResponse | QueuedResponse;

export interface Detected {
  provider: string;
  tokens?: Array<{ label: string; value: string }>;
  reference: string | null;
  url: string | null;
  confidence: number;
  printedTime?: string | null;
}

export interface Upstream {
  attempted: boolean;
  reason?: string;
  via?: "qr" | "printed" | "reference";
  correctedFrom?: string;
  url?: string;
  provider?: string;
  /** Bank of Abyssinia QR slips: the receipt is in the QR itself (weaker evidence, no bank fetch). */
  receipt?: Receipt;
  result?: VerifyResponse;
  error?: string | null;
  [key: string]: unknown;
}

export interface VerifyImageResponse {
  ok: boolean;
  source?: "image";
  fetchedAt?: string;
  detected?: Detected;
  upstream?: Upstream;
  /** Top-level, only when the bank confirmed the receipt (upstream.result.ok). */
  receiverCheck?: ReceiverCheck;
  amountCheck?: AmountCheck;
  error: string | LinksEtApiError | null;
  webhook?: { id: string; url: string };
  [key: string]: unknown;
}

export interface HealthResponse {
  ok: boolean;
  ts: string;
}

export interface StatusComponent {
  name: string;
  host: string;
  group: "internal" | "upstream";
  status: "operational" | "slow" | "down";
  responseMs: number | null;
  httpStatus: number | null;
  error: string | null;
}

export interface StatusResponse {
  ok: boolean;
  status: "operational" | "slow" | "down";
  checkedAt: string;
  cached: boolean;
  components: StatusComponent[];
}

export interface WebhookSecretResponse {
  ok: boolean;
  secret?: string;
  rotated?: boolean;
  [key: string]: unknown;
}

export interface PollOptions {
  /** Default 2000. Docs suggest 1.5–3s; faster than 1s buys nothing. */
  intervalMs?: number;
  /** Default 300000 (5 min). The stored result stays readable for 30 days. */
  timeoutMs?: number;
  signal?: AbortSignal;
  onPoll?: (body: VerifyResult, httpStatus: number) => void;
}

export interface SseEvent {
  event: string;
  data: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Errors & retry classification (https://links.et/docs/errors.md)
// ---------------------------------------------------------------------------

export class LinksEtError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly body: unknown;
  readonly retryable: boolean;
  readonly retryAfterSeconds: number | null;

  constructor(init: {
    message: string;
    status: number;
    code?: string | null;
    body?: unknown;
    retryable?: boolean;
    retryAfterSeconds?: number | null;
  }) {
    super(init.message);
    this.name = "LinksEtError";
    this.status = init.status;
    this.code = init.code ?? null;
    this.body = init.body;
    this.retryable = init.retryable ?? false;
    this.retryAfterSeconds = init.retryAfterSeconds ?? null;
  }
}

export interface ErrorClassification {
  code: string | null;
  retryable: boolean;
  retryAfterSeconds: number | null;
  reason: string;
}

const NO_RETRY_CODES = new Set([
  "invalid_json", "invalid_request", "not_an_image", "image_too_large",
  "invalid_request_id", "not_found",
  "missing_key", "invalid_key", "revoked_key", "banned_ip",
  "quota_exceeded", "image_cap_reached", "ai_not_configured",
]);

/**
 * Classify a response per the official retry table.
 * - `rate_limited` / `ocr_daily_cap_reached`: retry after `Retry-After`.
 * - `quota_exceeded` / `image_cap_reached`: no timer — Retry-After can be days away.
 * - Verification failure (no code, `error` is a string) with status 400/502:
 *   retry with backoff, at least a minute later (failures are cached: 1 min for
 *   timeout/bank 5xx/unreadable body, 24h for bank 4xx and every Siinqee failure).
 *   Never retry a failure carrying `typo`, and never poll/retry-loop a Siinqee link.
 * - `detection_failed` (502): retryable, not counted against your allowance.
 */
export function classifyError(
  httpStatus: number,
  body: unknown,
  retryAfterSeconds: number | null = null,
): ErrorClassification {
  const code = getErrorCode(body);

  if (code && NO_RETRY_CODES.has(code)) {
    return {
      code, retryable: false, retryAfterSeconds,
      reason: code === "quota_exceeded" || code === "image_cap_reached"
        ? "Plan cap spent; Retry-After can be days away. Upgrade, enable overage, or wait for rollover."
        : "Do not retry; fix the request/key or mint a new key.",
    };
  }
  if (code === "rate_limited" || code === "ocr_daily_cap_reached") {
    return { code, retryable: true, retryAfterSeconds, reason: "Retry after the Retry-After interval." };
  }
  if (code === "detection_failed") {
    return { code, retryable: true, retryAfterSeconds, reason: "Screenshot reader failed; retryable and not counted." };
  }
  if (!code) {
    const typo = (body as VerifyResponse | null)?.typo;
    if (typo) {
      return { code, retryable: false, retryAfterSeconds, reason: "Mistyped telebirr number; use typo.verification, do not retry as-is." };
    }
    if (httpStatus === 400 || httpStatus === 502) {
      return {
        code, retryable: true, retryAfterSeconds,
        reason: "Bank unreachable / no valid receipt. Wait at least a minute before retrying with a NEW Idempotency-Key (24h for bank 4xx / Siinqee).",
      };
    }
  }
  return { code, retryable: false, retryAfterSeconds, reason: "Not classified as retryable." };
}

export function getErrorCode(body: unknown): string | null {
  if (body && typeof body === "object") {
    const err = (body as { error?: unknown }).error;
    if (err && typeof err === "object" && "code" in err) {
      return String((err as LinksEtApiError).code);
    }
  }
  return null;
}

/**
 * The docs' release-order pattern:
 * `const check = res.ok ? res : res.typo?.verification;`
 * Returns the verified envelope, or null when there is none.
 */
export function getVerifiedEnvelope(
  res: VerifyResponse | null | undefined,
): VerifyResponse | null {
  if (!res) return null;
  if (res.ok) return res;
  return res.typo?.verification ?? null;
}

/**
 * Parse a provider amount to a number. telebirr returns "187 Birr", Awash
 * returns "100 ETB", CBE/Zemen/BoA/JSON sources return numbers.
 * Returns null when there is no number to parse. Never feed raw amounts
 * straight into arithmetic.
 */
export function parseAmount(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/,/g, "").replace(/[^\d.\-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

function envApiKey(): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.LINKS_ET_API_KEY;
}

function parseRetryAfter(header: string | null): number | null {
  if (!header) return null;
  const secs = Number(header);
  if (Number.isFinite(secs)) return Math.max(0, Math.floor(secs));
  const when = Date.parse(header);
  if (!Number.isNaN(when)) return Math.max(0, Math.ceil((when - Date.now()) / 1000));
  return null;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error("Aborted"));
    const t = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(signal?.reason ?? new Error("Aborted"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

interface RawResponse {
  status: number;
  body: Record<string, unknown>;
  retryAfterSeconds: number | null;
}

export class LinksEtClient {
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;
  private readonly defaultTimeoutMs?: number;

  constructor(options: LinksEtClientOptions = {}) {
    this.apiKey = options.apiKey ?? envApiKey();
    this.baseUrl = (options.baseUrl ?? "https://links.et").replace(/\/+$/, "");
    this.fetchFn = options.fetchFn ?? fetch;
    this.defaultTimeoutMs = options.timeoutMs;
  }

  private requireKey(): string {
    if (!this.apiKey) {
      throw new Error(
        "links.et API key missing. Set LINKS_ET_API_KEY in your server environment " +
        "(mint a key at https://links.et/dashboard/keys). Never hardcode it or send it from a browser.",
      );
    }
    return this.apiKey;
  }

  private async request(
    method: string,
    path: string,
    init: {
      body?: unknown;
      auth?: boolean;
      idempotencyKey?: string;
      timeoutMs?: number;
      signal?: AbortSignal;
      accept?: string;
    } = {},
  ): Promise<RawResponse> {
    const headers: Record<string, string> = {};
    if (init.auth !== false) headers["x-api-key"] = this.requireKey();
    if (init.body !== undefined) headers["content-type"] = "application/json";
    if (init.accept) headers["accept"] = init.accept;
    if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;

    const timeoutMs = init.timeoutMs ?? this.defaultTimeoutMs;
    const controller = new AbortController();
    let timedOut = false;
    const timer = timeoutMs
      ? setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs)
      : undefined;
    const onUserAbort = () => controller.abort(init.signal?.reason);
    init.signal?.addEventListener("abort", onUserAbort, { once: true });

    try {
      const res = await this.fetchFn(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        signal: controller.signal,
      });
      const text = await res.text();
      let parsed: Record<string, unknown>;
      try {
        parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
      } catch {
        throw new LinksEtError({
          message: `links.et returned non-JSON (HTTP ${res.status}): ${text.slice(0, 200)}`,
          status: res.status,
          body: text,
        });
      }
      return {
        status: res.status,
        body: parsed,
        retryAfterSeconds: parseRetryAfter(res.headers.get("retry-after")),
      };
    } catch (err) {
      if (timedOut) {
        throw new LinksEtError({
          message: `links.et request timed out after ${timeoutMs}ms. For slow banks use waitMs + polling/SSE (verifyAndWait) instead of holding one socket.`,
          status: 0,
          retryable: true,
          retryAfterSeconds: null,
        });
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
      init.signal?.removeEventListener("abort", onUserAbort);
    }
  }

  private finish<T>(
    raw: RawResponse,
    opts?: RequestOptions,
  ): T {
    const body = raw.body as unknown as T;
    const isErrorStatus = raw.status < 200 || raw.status >= 300;
    // A 202 queued body has no `ok`; a verification failure (400/502 with a
    // string error, possibly carrying `typo`) is a normal return value here —
    // parse it before treating non-2xx as lost.
    if (opts?.throwOnHttpError && isErrorStatus) {
      const c = classifyError(raw.status, raw.body, raw.retryAfterSeconds);
      const errObj = (raw.body as { error?: unknown }).error;
      const message =
        errObj && typeof errObj === "object" && "message" in errObj
          ? String((errObj as LinksEtApiError).message)
          : typeof errObj === "string"
            ? errObj
            : `links.et HTTP ${raw.status}`;
      throw new LinksEtError({
        message,
        status: raw.status,
        code: c.code,
        body: raw.body,
        retryable: c.retryable,
        retryAfterSeconds: c.retryAfterSeconds,
      });
    }
    return body;
  }

  // -- POST /api/verify ------------------------------------------------------

  /**
   * Verify one receipt by full URL or telebirr/M-PESA reference.
   * Synchronous by default (can hold >1 minute against a busy bank);
   * send `waitMs` to cap the wait and follow up on 202.
   */
  async verify(input: VerifyInput, opts: RequestOptions = {}): Promise<VerifyResult> {
    if (!input.url && !input.reference) {
      throw new TypeError("verify() needs exactly one of `url` or `reference`.");
    }
    if (input.webhookUrl && !input.webhookUrl.startsWith("https://")) {
      throw new TypeError("`webhookUrl` must be a public https:// URL.");
    }
    if (input.expect) {
      const e = input.expect;
      if (!e.receiverAccount && !e.receiverName && e.amount === undefined) {
        throw new TypeError("`expect` needs at least one of receiverAccount, receiverName, amount.");
      }
      if (e.amount !== undefined && (!Number.isFinite(e.amount) || e.amount < 0)) {
        throw new TypeError("`expect.amount` must be a number of birr (e.g. 185).");
      }
    }
    const body: Record<string, unknown> = {};
    if (input.url) body.url = input.url;
    else body.reference = input.reference;
    if (input.expect) body.expect = input.expect;
    if (input.waitMs !== undefined) body.waitMs = input.waitMs;
    if (input.webhookUrl) body.webhookUrl = input.webhookUrl;

    const raw = await this.request("POST", "/api/verify", {
      body,
      idempotencyKey: opts.idempotencyKey,
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
    });
    return this.finish<VerifyResult>(raw, opts);
  }

  verifyByUrl(url: string, opts: RequestOptions & Omit<VerifyInput, "url" | "reference"> = {}): Promise<VerifyResult> {
    const { idempotencyKey, timeoutMs, signal, throwOnHttpError, ...rest } = opts;
    return this.verify({ ...rest, url }, { idempotencyKey, timeoutMs, signal, throwOnHttpError });
  }

  verifyByReference(reference: string, opts: RequestOptions & Omit<VerifyInput, "url" | "reference"> = {}): Promise<VerifyResult> {
    const { idempotencyKey, timeoutMs, signal, throwOnHttpError, ...rest } = opts;
    return this.verify({ ...rest, reference }, { idempotencyKey, timeoutMs, signal, throwOnHttpError });
  }

  /** GET /api/verify/:requestId — same envelope once resolved, plus processingStatus + requestId. */
  async getRequest(requestId: string, opts: RequestOptions = {}): Promise<VerifyResult> {
    const raw = await this.request("GET", `/api/verify/${encodeURIComponent(requestId)}`, {
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
    });
    return this.finish<VerifyResult>(raw, opts);
  }

  /** Poll until the request resolves (completed/failed) or times out locally. */
  async pollRequest(requestId: string, opts: PollOptions = {}): Promise<VerifyResult> {
    const intervalMs = opts.intervalMs ?? 2000;
    const deadline = Date.now() + (opts.timeoutMs ?? 300_000);
    for (; ;) {
      const raw = await this.request("GET", `/api/verify/${encodeURIComponent(requestId)}`, {
        signal: opts.signal,
      });
      const body = raw.body as VerifyResult;
      opts.onPoll?.(body, raw.status);
      const ps = (body as VerifyResponse).processingStatus;
      if (ps === "completed" || ps === "failed") return body;
      if (raw.status !== 202 && "ok" in body) return body; // terminal error envelope (401/404/…)
      if (Date.now() >= deadline) {
        throw new LinksEtError({
          message: `Polling timed out after ${opts.timeoutMs ?? 300_000}ms; requestId ${requestId} is still readable via GET /api/verify/${requestId} for 30 days.`,
          status: 0,
          body,
          retryable: true,
        });
      }
      await sleep(intervalMs, opts.signal);
    }
  }

  /**
   * Recommended pattern: submit with a short wait (`waitMs: 2000` by default),
   * and if links.et answers 202, poll until the result lands.
   */
  async verifyAndWait(
    input: VerifyInput,
    opts: RequestOptions & PollOptions & { waitMs?: number } = {},
  ): Promise<VerifyResult> {
    const waitMs = opts.waitMs ?? input.waitMs ?? 2000;
    const first = await this.verify(
      { ...input, waitMs },
      { idempotencyKey: opts.idempotencyKey, timeoutMs: opts.timeoutMs, signal: opts.signal },
    );
    if ((first as QueuedResponse).processingStatus !== "queued") return first;
    const requestId = (first as QueuedResponse).requestId;
    return this.pollRequest(requestId, {
      intervalMs: opts.intervalMs,
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
      onPoll: opts.onPoll,
    });
  }

  /**
   * Subscribe to GET /api/verify/:requestId/events (SSE) until a terminal
   * event (completed/failed/timeout) arrives. Resolves with the last event.
   * Note: the `failed` event has no `typo` — poll `getRequest()` once after
   * it for a mistyped telebirr number. Server-side this sends the key as a
   * header; the endpoint also accepts `?x-api-key=` (e.g. browser EventSource).
   */
  async subscribeEvents(
    requestId: string,
    onEvent: (e: SseEvent) => void,
    opts: { signal?: AbortSignal; timeoutMs?: number } = {},
  ): Promise<SseEvent | null> {
    const timeoutMs = opts.timeoutMs ?? this.defaultTimeoutMs;
    const controller = new AbortController();
    const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : undefined;
    const onUserAbort = () => controller.abort(opts.signal?.reason);
    opts.signal?.addEventListener("abort", onUserAbort, { once: true });
    try {
      const res = await this.fetchFn(
        `${this.baseUrl}/api/verify/${encodeURIComponent(requestId)}/events`,
        {
          headers: { "x-api-key": this.requireKey(), accept: "text/event-stream" },
          signal: controller.signal,
        },
      );
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        throw new LinksEtError({
          message: `SSE failed (HTTP ${res.status}): ${text.slice(0, 200)}`,
          status: res.status,
          body: text,
        });
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let last: SseEvent | null = null;
      let terminal = false;
      let eventName = "";
      const dispatch = (dataLine: string) => {
        if (!dataLine) return;
        try {
          const data = JSON.parse(dataLine) as Record<string, unknown>;
          const e: SseEvent = { event: eventName || String(data.type ?? ""), data };
          last = e;
          if (e.event === "completed" || e.event === "failed" || e.event === "timeout") terminal = true;
          onEvent(e);
        } catch { /* keep-alive comment lines etc. */ }
      };
      for (; ;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, idx).replace(/\r$/, "");
          buffer = buffer.slice(idx + 1);
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          else if (line.startsWith("data:")) dispatch(line.slice(5).trim());
          else if (line === "") eventName = "";
        }
        if (terminal) break;
      }
      return last;
    } finally {
      if (timer) clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onUserAbort);
    }
  }

  // -- POST /api/verify-image --------------------------------------------------

  /**
   * Verify from a screenshot. Up to 5 images of the same transaction,
   * 5 MB of base64 each; one billed call whatever the image count.
   * Trust only `upstream.result.receipt` (the bank's copy) — the detector's
   * `detected` output is not a receipt. Screenshots are stored by links.et
   * until the account owner deletes them (dashboard/screenshots); reflect
   * that in your own privacy notice.
   */
  async verifyImage(
    input:
      | { imageBase64: string; images?: never }
      | { images: Array<string | { imageBase64: string }>; imageBase64?: never },
    opts: RequestOptions & { expect?: Expect; webhookUrl?: string } = {},
  ): Promise<VerifyImageResponse> {
    const rawImages: Array<string | { imageBase64: string }> =
      "images" in input && input.images
        ? input.images
        : [{ imageBase64: (input as { imageBase64: string }).imageBase64 }];
    if (!rawImages.length || rawImages.length > 5) {
      throw new TypeError("verifyImage() needs 1–5 images of the same transaction.");
    }
    const images = rawImages.map((img) =>
      typeof img === "string" ? { imageBase64: img } : img,
    );
    for (const img of images) {
      if (!img.imageBase64) throw new TypeError("Each image needs a non-empty `imageBase64`.");
      if (img.imageBase64.length > 5 * 1024 * 1024) {
        throw new TypeError("One image is over the 5 MB base64 cap (image_too_large).");
      }
    }
    const body: Record<string, unknown> = { images };
    if (opts.expect) body.expect = opts.expect;
    if (opts.webhookUrl) body.webhookUrl = opts.webhookUrl;

    const raw = await this.request("POST", "/api/verify-image", {
      body,
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
    });
    return this.finish<VerifyImageResponse>(raw, opts);
  }

  // -- Health (open, no key needed) --------------------------------------------

  /** GET /api/verify → { ok, ts }. "Is links.et alive" — not upstream health. */
  async health(opts: { signal?: AbortSignal } = {}): Promise<HealthResponse> {
    const raw = await this.request("GET", "/api/verify", { auth: false, signal: opts.signal });
    return raw.body as unknown as HealthResponse;
  }

  /** GET /api/status → per-component status. 503 only when links.et itself is down. */
  async status(opts: { signal?: AbortSignal } = {}): Promise<StatusResponse> {
    const raw = await this.request("GET", "/api/status", { auth: false, signal: opts.signal });
    return raw.body as unknown as StatusResponse;
  }

  // -- Webhook secret ------------------------------------------------------------

  /** GET /api/webhooks/secret → { ok, secret, rotated }. Secret for verifying Links-Signature. */
  async getWebhookSecret(opts: RequestOptions = {}): Promise<WebhookSecretResponse> {
    const raw = await this.request("GET", "/api/webhooks/secret", {
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
    });
    return this.finish<WebhookSecretResponse>(raw, opts);
  }

  /**
   * POST /api/webhooks/secret — replace the signing secret.
   * The old secret stops working at once, including for queued retries.
   * Prefer rotating from the dashboard (https://links.et/dashboard/webhooks).
   */
  async rotateWebhookSecret(opts: RequestOptions = {}): Promise<WebhookSecretResponse> {
    const raw = await this.request("POST", "/api/webhooks/secret", {
      body: {},
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
    });
    return this.finish<WebhookSecretResponse>(raw, opts);
  }
}

export function createLinksEtClient(options: LinksEtClientOptions = {}): LinksEtClient {
  return new LinksEtClient(options);
}


export const linkset = createLinksEtClient(); // reads LINKS_ET_API_KEY

