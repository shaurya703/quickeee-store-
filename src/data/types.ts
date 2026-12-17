export type CategoryId = "protein" | "performance" | "health" | "niche" | "food-gear";

export interface Category {
  id: CategoryId;
  label: string;
  /** Short tag used on the drawn pack label. */
  tag: string;
}

/** Packaging shape used to draw the product art. */
export type PackForm = "tub" | "pouch" | "bottle" | "jar" | "bar" | "shaker" | "belt" | "box";

export interface SizeOption {
  id: string;
  label: string;
  price: number;
  mrp: number;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: CategoryId;
  form: PackForm;
  /** Accent colour for the pack label (any CSS colour). */
  accent: string;
  /** One line under the name, e.g. "24 g protein per scoop". */
  highlight: string;
  sizes: SizeOption[];
  /** Flavours, or undefined for unflavoured products. */
  flavours?: string[];
  rating: number;
  /** Popularity rank used for the default "Recommended" sort (lower is better). */
  rank: number;
}

export interface Variant {
  sizeId: string;
  flavour: string | null;
}

export type CouponKind =
  | { type: "flat"; amount: number }
  | { type: "percent"; percent: number; cap: number };

export interface Coupon {
  code: string;
  title: string;
  description: string;
  kind: CouponKind;
  /** Minimum value of eligible items (after product discounts) needed to unlock. */
  minOrder: number;
  /** ISO date (inclusive, end of day IST) after which the coupon stops working. */
  expiresOn: string;
  /** Restrict to one category. Undefined means the whole bag counts. */
  category?: CategoryId;
  terms: string[];
}
