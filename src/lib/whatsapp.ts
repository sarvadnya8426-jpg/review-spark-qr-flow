/** Saved form: "+" and digits, or null when empty or invalid. */
export function normalizeWhatsAppNumber(value: string | null | undefined): string | null {
  const url = getWhatsAppUrl(value);
  return url ? `+${url.slice("https://wa.me/".length)}` : null;
}

/** wa.me link for a business number; null when the number is missing or invalid. */
export function getWhatsAppUrl(value: string | null | undefined): string | null {
  let digits = (value ?? "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  // Older records saved without a country code are Indian numbers.
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}
