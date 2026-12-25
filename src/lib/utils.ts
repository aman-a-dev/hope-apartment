export { cn } from "cn"

/**
 * Ethiopian Birr (ETB) helpers.
 *
 * The application only deals in whole birr in the UI, but amounts coming
 * from Prisma are Decimals — always convert with `etbToNumber` before
 * formatting so no floating-point surprises reach the screen.
 */

export type EtbValue = number | string | { toNumber: () => number };

export function etbToNumber(value: EtbValue): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return value.toNumber();
}

const etbAmountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 10000 -> "10,000" */
export function formatETBAmount(value: EtbValue): string {
  return etbAmountFormatter.format(etbToNumber(value));
}

/** 10000 -> "10,000 ETB" */
export function formatETB(value: EtbValue): string {
  return `${formatETBAmount(value)} ETB`;
}

/** 3600000 -> "3.6M ETB", 10000 -> "10,000 ETB" */
export function formatETBCompact(value: EtbValue): string {
  const n = etbToNumber(value);
  if (Math.abs(n) >= 1_000_000) {
    const millions = n / 1_000_000;
    const text = Number.isInteger(millions)
      ? String(millions)
      : millions.toFixed(2).replace(/0$/, "");
    return `${text}M ETB`;
  }
  return formatETB(n);
}

/** Parse a user-entered ETB amount like "10,000" or "10000 birr". */
export function parseETBInput(input: string): number | null {
  const cleaned = input.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return `${formatDate(d)} · ${d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

/** "PENDING_PAYMENT" -> "Pending payment" */
export function humanizeEnum(value: string): string {
  const lower = value.toLowerCase().replace(/_/g, " ");
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}
