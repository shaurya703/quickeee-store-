export type CardBrand = "visa" | "mastercard" | "rupay";

export const CARD_BRAND_LABEL: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  rupay: "RuPay",
};

export const digitsOnly = (value: string) => value.replace(/\D/g, "");

/** Detects the network from the leading digits (IIN). Works on partial input. */
export function detectBrand(input: string): CardBrand | null {
  const n = digitsOnly(input);
  if (n.startsWith("4")) return "visa";
  // RuPay ranges used in India: 60, 65, 81, 82, 508, 353, 356.
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "rupay";
  const two = Number(n.slice(0, 2));
  const four = Number(n.slice(0, 4));
  if ((two >= 51 && two <= 55) || (n.length >= 4 && four >= 2221 && four <= 2720)) {
    return "mastercard";
  }
  return null;
}

/** "4111111111111111" → "4111 1111 1111 1111" (max 16 digits). */
export function formatCardNumber(input: string): string {
  return digitsOnly(input)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Accepts typing like "1", "12", "122", "1227" and returns "12/27" style. */
export function formatExpiry(input: string, previous = ""): string {
  const d = digitsOnly(input).slice(0, 4);
  // Typing a lone 2–9 means a single-digit month: "4" → "04/".
  if (d.length === 1 && Number(d) > 1) return `0${d}/`;
  // Let backspace remove the slash we added.
  if (d.length === 2 && previous.length === 3 && input.length === 2) return d;
  if (d.length >= 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

/** Luhn checksum used by every card network. */
export function passesLuhn(input: string): boolean {
  const n = digitsOnly(input);
  if (n.length === 0) return false;
  let sum = 0;
  let double = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let digit = Number(n[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export const maskCard = (last4: string) => `•••• ${last4}`;
