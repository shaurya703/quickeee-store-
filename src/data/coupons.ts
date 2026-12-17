import type { Coupon } from "./types";

export const COUPONS: Coupon[] = [
  {
    code: "FIRSTREP",
    title: "₹100 off your first stack",
    description: "A small welcome for new lifters.",
    kind: { type: "flat", amount: 100 },
    minOrder: 499,
    expiresOn: "2027-03-31",
    terms: [
      "Valid on orders of ₹499 or more, after product discounts.",
      "One coupon per order.",
    ],
  },
  {
    code: "STACK200",
    title: "Flat ₹200 off",
    description: "On any order of ₹1,499 or more.",
    kind: { type: "flat", amount: 200 },
    minOrder: 1499,
    expiresOn: "2027-01-31",
    terms: [
      "Minimum order is counted after product discounts.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "LIFT15",
    title: "15% off, up to ₹300",
    description: "Works across the whole store.",
    kind: { type: "percent", percent: 15, cap: 300 },
    minOrder: 999,
    expiresOn: "2027-02-28",
    terms: [
      "Discount is 15% of the bag value, capped at ₹300.",
      "Minimum order ₹999 after product discounts.",
    ],
  },
  {
    code: "WHEY10",
    title: "10% off protein, up to ₹400",
    description: "Only protein items count towards this one.",
    kind: { type: "percent", percent: 10, cap: 400 },
    minOrder: 1999,
    category: "protein",
    expiresOn: "2027-03-15",
    terms: [
      "Applies only to items in the Protein category.",
      "You need ₹1,999 of protein in your bag to unlock it.",
      "Discount is capped at ₹400.",
    ],
  },
  {
    code: "NICHE20",
    title: "20% off niche, up to ₹500",
    description: "For the ashwagandha-and-shilajit crowd.",
    kind: { type: "percent", percent: 20, cap: 500 },
    minOrder: 1200,
    category: "niche",
    expiresOn: "2027-01-15",
    terms: [
      "Applies only to items in Niche & Adaptogens.",
      "You need ₹1,200 of niche items to unlock it.",
      "Discount is capped at ₹500.",
    ],
  },
  {
    code: "BULK750",
    title: "Flat ₹750 off big hauls",
    description: "Stocking up for the cut? This one's for you.",
    kind: { type: "flat", amount: 750 },
    minOrder: 6999,
    expiresOn: "2027-06-30",
    terms: [
      "Minimum order ₹6,999 after product discounts.",
      "Cash on delivery is only for orders under ₹5,000, so pay online with this one.",
    ],
  },
  {
    code: "DIWALI500",
    title: "Diwali ₹500 off",
    description: "Our festive offer, now over.",
    kind: { type: "flat", amount: 500 },
    minOrder: 2499,
    expiresOn: "2026-11-15",
    terms: ["Was valid on orders of ₹2,499 or more until 15 Nov 2026."],
  },
];
