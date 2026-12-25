/**
 * Extract the first http(s) URL out of arbitrary user-pasted text
 * (a full telebirr SMS / confirmation message, or a bare receipt link).
 * Pure function — safe to import from client components.
 */
export function extractReceiptUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return null;
  // Trim trailing punctuation that commonly clings to a pasted link.
  return match[0].replace(/[.,;:!?)\]]+$/, "");
}

/** Normalise an Ethiopian phone number to local 09... form for display/comparison. */
export function normalizeEtPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("251") && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}
