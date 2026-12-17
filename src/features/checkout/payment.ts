import { ALL_BANKS } from "@/data/banks";
import { CARD_BRAND_LABEL, detectBrand, digitsOnly, maskCard } from "@/lib/card";
import {
  cardNameSchema,
  cardNumberSchema,
  cvvSchema,
  expirySchema,
  firstError,
  upiIdSchema,
} from "@/lib/validation";
import type { PaymentMethod, UpiApp } from "@/services/payment/types";
import { type MethodType, SAVED_CARDS } from "@/store/checkout";

export const UPI_APPS: { id: UpiApp; label: string }[] = [
  { id: "gpay", label: "Google Pay" },
  { id: "phonepe", label: "PhonePe" },
  { id: "paytm", label: "Paytm" },
];

export const METHOD_LABEL: Record<MethodType, string> = {
  upi: "UPI",
  card: "Credit / debit card",
  netbanking: "Net banking",
  cod: "Cash on delivery",
};

/** Everything the payment form holds. Lives only in component state, never persisted. */
export interface PaymentDraft {
  type: MethodType;
  upiChoice: UpiApp | "vpa" | null;
  vpa: string;
  /** A saved card id, or "new" for a card typed in now. */
  cardChoice: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  cardName: string;
  savedCvv: string;
  bankCode: string | null;
}

export const emptyDraft = (type: MethodType = "upi"): PaymentDraft => ({
  type,
  upiChoice: null,
  vpa: "",
  cardChoice: SAVED_CARDS[0]?.id ?? "new",
  cardNumber: "",
  expiry: "",
  cvv: "",
  cardName: "",
  savedCvv: "",
  bankCode: null,
});

export type DraftField = "vpa" | "cardNumber" | "expiry" | "cvv" | "cardName" | "savedCvv";
export type DraftErrors = Partial<Record<DraftField, string>>;

export type ResolvedPayment =
  | { ok: true; method: PaymentMethod; label: string }
  | { ok: false; reason: string; errors: DraftErrors };

/**
 * Turns the form state into a payment method, or explains what's missing.
 * Pure, so the Pay button's enabled state is easy to test.
 */
export function resolvePayment(
  draft: PaymentDraft,
  { codAllowed, now = new Date() }: { codAllowed: boolean; now?: Date },
): ResolvedPayment {
  switch (draft.type) {
    case "upi": {
      if (draft.upiChoice === null) {
        return { ok: false, reason: "Choose a UPI app or enter your UPI ID", errors: {} };
      }
      if (draft.upiChoice !== "vpa") {
        const app = UPI_APPS.find((a) => a.id === draft.upiChoice);
        return {
          ok: true,
          method: { type: "upi", app: draft.upiChoice },
          label: `UPI · ${app?.label ?? draft.upiChoice}`,
        };
      }
      const error = firstError(upiIdSchema, draft.vpa);
      if (error) return { ok: false, reason: "Enter a valid UPI ID", errors: { vpa: error } };
      const vpa = draft.vpa.trim();
      return { ok: true, method: { type: "upi", vpa }, label: `UPI · ${vpa}` };
    }

    case "card": {
      const saved = SAVED_CARDS.find((c) => c.id === draft.cardChoice);
      if (saved) {
        const error = firstError(cvvSchema, draft.savedCvv);
        if (error) {
          return {
            ok: false,
            reason: "Enter the CVV for your saved card",
            errors: { savedCvv: error },
          };
        }
        return {
          ok: true,
          method: { type: "card", brand: saved.brand, last4: saved.last4, savedCardId: saved.id },
          label: `${CARD_BRAND_LABEL[saved.brand]} ${maskCard(saved.last4)}`,
        };
      }
      const errors: DraftErrors = {};
      const numberError = firstError(cardNumberSchema, draft.cardNumber);
      const expiryError = firstError(expirySchema(now), draft.expiry);
      const cvvError = firstError(cvvSchema, draft.cvv);
      const nameError = firstError(cardNameSchema, draft.cardName);
      if (numberError) errors.cardNumber = numberError;
      if (expiryError) errors.expiry = expiryError;
      if (cvvError) errors.cvv = cvvError;
      if (nameError) errors.cardName = nameError;
      const brand = detectBrand(draft.cardNumber);
      if (Object.keys(errors).length > 0 || !brand) {
        return { ok: false, reason: "Fill in your card details", errors };
      }
      const last4 = digitsOnly(draft.cardNumber).slice(-4);
      return {
        ok: true,
        method: { type: "card", brand, last4 },
        label: `${CARD_BRAND_LABEL[brand]} ${maskCard(last4)}`,
      };
    }

    case "netbanking": {
      const bank = ALL_BANKS.find((b) => b.code === draft.bankCode);
      if (!bank) return { ok: false, reason: "Choose your bank", errors: {} };
      return {
        ok: true,
        method: { type: "netbanking", bankCode: bank.code, bankName: bank.name },
        label: `Net banking · ${bank.name}`,
      };
    }

    case "cod":
      if (!codAllowed) {
        return {
          ok: false,
          reason: "Cash on delivery is only for orders under ₹5,000",
          errors: {},
        };
      }
      return { ok: true, method: { type: "cod" }, label: "Cash on delivery" };
  }
}

/** "SL-261217-K4QZ": date plus four characters, easy to read out on a support call. */
export function makeOrderNumber(now = new Date()): string {
  const ymd = now
    .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    .replaceAll("-", "")
    .slice(2);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `SL-${ymd}-${tail}`;
}
