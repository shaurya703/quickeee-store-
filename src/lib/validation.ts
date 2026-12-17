import { z } from "zod";
import { detectBrand, digitsOnly, passesLuhn } from "./card";

/** Returns the first error message for a value, or null if it's valid. */
export function firstError<T>(schema: z.ZodType<T>, value: unknown): string | null {
  const result = schema.safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? "Please check this field");
}

export const upiIdSchema = z
  .string()
  .trim()
  .min(1, "Enter your UPI ID")
  .refine((v) => v.includes("@"), "A UPI ID looks like name@bank, with an @ in the middle")
  .refine(
    (v) => /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/.test(v),
    "That UPI ID doesn't look right. Check for spaces or extra symbols.",
  );

export const cardNumberSchema = z
  .string()
  .transform(digitsOnly)
  .pipe(
    z
      .string()
      .min(1, "Enter your card number")
      .length(16, "Card numbers have 16 digits")
      .refine((v) => detectBrand(v) !== null, "We accept Visa, Mastercard and RuPay cards")
      .refine(passesLuhn, "This card number doesn't look right. Check the digits."),
  );

/** MM/YY, not in the past and not unrealistically far ahead. */
export const expirySchema = (now = new Date()) =>
  z
    .string()
    .min(1, "Enter the expiry date")
    .regex(/^\d{2}\/\d{2}$/, "Use the MM/YY format, like 08/29")
    .refine((v) => {
      const month = Number(v.slice(0, 2));
      return month >= 1 && month <= 12;
    }, "The month should be between 01 and 12")
    .refine((v) => {
      const month = Number(v.slice(0, 2));
      const year = 2000 + Number(v.slice(3));
      const current = now.getFullYear() * 12 + now.getMonth();
      const expiry = year * 12 + (month - 1);
      return expiry >= current;
    }, "This card has expired")
    .refine((v) => 2000 + Number(v.slice(3)) <= now.getFullYear() + 20, "Check the expiry year");

export const cvvSchema = z
  .string()
  .min(1, "Enter the CVV")
  .regex(/^\d{3}$/, "The CVV is the 3 digits on the back of your card");

export const cardNameSchema = z
  .string()
  .trim()
  .min(1, "Enter the name on the card")
  .min(2, "Enter the name as printed on the card")
  .max(26, "Names on cards are 26 characters or fewer")
  .regex(/^[a-zA-Z .']+$/, "Use letters only, as printed on the card");

export const couponCodeSchema = z
  .string()
  .trim()
  .min(1, "Enter a coupon code")
  .regex(/^[a-zA-Z0-9]+$/, "Coupon codes only have letters and numbers")
  .min(4, "Coupon codes are 4 to 12 characters long")
  .max(12, "Coupon codes are 4 to 12 characters long");

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name of the person receiving the order"),
  phone: z
    .string()
    .trim()
    .transform(digitsOnly)
    .pipe(
      z
        .string()
        .min(1, "Enter a phone number")
        .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number starting with 6, 7, 8 or 9"),
    ),
  line1: z.string().trim().min(5, "Enter the house number and street"),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2, "Enter the city"),
  state: z.string().trim().min(2, "Choose a state"),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Pincodes have 6 digits and don't start with 0"),
  label: z.enum(["Home", "Work", "Gym", "Other"]).default("Home"),
});

export type AddressInput = z.input<typeof addressSchema>;
export type AddressValues = z.output<typeof addressSchema>;
