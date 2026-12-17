import { getCategory } from "@/data/categories";
import { COUPONS } from "@/data/coupons";
import { getProduct } from "@/data/products";
import type { Coupon, CouponKind, Product, SizeOption } from "@/data/types";
import { endOfDayIST, formatDate } from "./dates";
import { formatINR } from "./money";

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000;
export const MAX_QTY = 10;

/** What we persist for each row in the bag. Prices are never stored, only looked up. */
export interface BagLine {
  lineId: string;
  productId: string;
  sizeId: string;
  flavour: string | null;
  qty: number;
}

export interface PricedLine extends BagLine {
  product: Product;
  size: SizeOption;
  lineTotal: number;
  lineMrp: number;
}

export type CouponEvaluation =
  | { status: "available"; coupon: Coupon; discount: number }
  | {
      status: "unavailable";
      coupon: Coupon;
      reason: "expired" | "min-order" | "empty";
      message: string;
      /** Rupees still needed to unlock, for "min-order". */
      shortfall?: number;
    };

export interface Totals {
  lines: PricedLine[];
  itemCount: number;
  totalMrp: number;
  /** Sum of selling prices: what the items cost after product discounts. */
  subtotal: number;
  productDiscount: number;
  /** The applied coupon and its discount, only if it currently qualifies. */
  appliedCoupon: { coupon: Coupon; discount: number } | null;
  couponDiscount: number;
  deliveryFee: number;
  /** Rupees to add for free delivery; 0 once it's free or when the bag is empty. */
  freeDeliveryShortfall: number;
  payable: number;
  /** Product discount + coupon discount. */
  totalSavings: number;
}

export const lineIdFor = (productId: string, sizeId: string, flavour: string | null) =>
  `${productId}:${sizeId}:${flavour ?? "-"}`;

/** Joins bag lines with catalogue data. Lines whose product or size no longer exists are dropped. */
export function priceLines(lines: BagLine[]): PricedLine[] {
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = getProduct(line.productId);
    const size = product?.sizes.find((s) => s.id === line.sizeId);
    if (!product || !size || line.qty < 1) continue;
    priced.push({
      ...line,
      product,
      size,
      lineTotal: size.price * line.qty,
      lineMrp: size.mrp * line.qty,
    });
  }
  return priced;
}

export function discountFor(kind: CouponKind, eligibleAmount: number): number {
  const raw =
    kind.type === "flat"
      ? kind.amount
      : Math.min(Math.floor((eligibleAmount * kind.percent) / 100), kind.cap);
  // A coupon can never take more than the items it applies to.
  return Math.max(0, Math.min(raw, eligibleAmount));
}

/** Value of the items a coupon counts: the whole bag, or one category. */
export function eligibleAmount(coupon: Coupon, lines: PricedLine[]): number {
  return lines
    .filter((l) => !coupon.category || l.product.category === coupon.category)
    .reduce((sum, l) => sum + l.lineTotal, 0);
}

export function isExpired(coupon: Coupon, now: Date): boolean {
  return now.getTime() > endOfDayIST(coupon.expiresOn).getTime();
}

export function evaluateCoupon(coupon: Coupon, lines: PricedLine[], now: Date): CouponEvaluation {
  if (isExpired(coupon, now)) {
    return {
      status: "unavailable",
      coupon,
      reason: "expired",
      message: `Expired on ${formatDate(endOfDayIST(coupon.expiresOn))}`,
    };
  }
  if (lines.length === 0) {
    return {
      status: "unavailable",
      coupon,
      reason: "empty",
      message: "Add items to your bag to use this",
    };
  }
  const amount = eligibleAmount(coupon, lines);
  if (amount < coupon.minOrder) {
    const shortfall = coupon.minOrder - amount;
    const scope = coupon.category ? ` of ${getCategory(coupon.category).label}` : "";
    return {
      status: "unavailable",
      coupon,
      reason: "min-order",
      shortfall,
      message: `Add ${formatINR(shortfall)} more${scope} to unlock`,
    };
  }
  return { status: "available", coupon, discount: discountFor(coupon.kind, amount) };
}

export function evaluateAllCoupons(lines: PricedLine[], now: Date, coupons = COUPONS) {
  const evaluations = coupons.map((c) => evaluateCoupon(c, lines, now));
  const available = evaluations
    .filter((e) => e.status === "available")
    .sort((a, b) => b.discount - a.discount);
  const unavailable = evaluations
    .filter((e) => e.status === "unavailable")
    // Closest to unlocking first; expired ones last.
    .sort(
      (a, b) =>
        (a.shortfall ?? Number.POSITIVE_INFINITY) - (b.shortfall ?? Number.POSITIVE_INFINITY),
    );
  const best = available[0] && available[0].discount > 0 ? available[0].coupon.code : null;
  return { available, unavailable, bestCode: best };
}

export function findCoupon(code: string, coupons = COUPONS): Coupon | undefined {
  const normalised = code.trim().toUpperCase();
  return coupons.find((c) => c.code === normalised);
}

/**
 * The one place totals are calculated. Every screen reads from this,
 * so the bag, coupons, checkout and success screens can never disagree.
 */
export function computeTotals(lines: BagLine[], couponCode: string | null, now: Date): Totals {
  const priced = priceLines(lines);
  const itemCount = priced.reduce((n, l) => n + l.qty, 0);
  const totalMrp = priced.reduce((sum, l) => sum + l.lineMrp, 0);
  const subtotal = priced.reduce((sum, l) => sum + l.lineTotal, 0);

  let appliedCoupon: Totals["appliedCoupon"] = null;
  const coupon = couponCode ? findCoupon(couponCode) : undefined;
  if (coupon) {
    const evaluation = evaluateCoupon(coupon, priced, now);
    if (evaluation.status === "available") {
      appliedCoupon = { coupon, discount: evaluation.discount };
    }
  }
  const couponDiscount = appliedCoupon?.discount ?? 0;

  // Free delivery is judged on the item value after product discounts, before the coupon,
  // so applying a coupon never makes a shopper lose free delivery.
  const isEmpty = priced.length === 0;
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isEmpty || freeDelivery ? 0 : DELIVERY_FEE;
  const freeDeliveryShortfall = isEmpty || freeDelivery ? 0 : FREE_DELIVERY_THRESHOLD - subtotal;

  return {
    lines: priced,
    itemCount,
    totalMrp,
    subtotal,
    productDiscount: totalMrp - subtotal,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    freeDeliveryShortfall,
    payable: subtotal - couponDiscount + deliveryFee,
    totalSavings: totalMrp - subtotal + couponDiscount,
  };
}

export const isCodAllowed = (payable: number) => payable > 0 && payable < COD_LIMIT;
