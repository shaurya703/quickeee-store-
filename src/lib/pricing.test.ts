import { COUPONS } from "@/data/coupons";
import {
  type BagLine,
  computeTotals,
  DELIVERY_FEE,
  discountFor,
  evaluateAllCoupons,
  evaluateCoupon,
  findCoupon,
  isCodAllowed,
  lineIdFor,
  priceLines,
} from "./pricing";

const NOW = new Date("2026-12-17T12:00:00+05:30");

const line = (
  productId: string,
  sizeId: string,
  qty = 1,
  flavour: string | null = null,
): BagLine => ({
  lineId: lineIdFor(productId, sizeId, flavour),
  productId,
  sizeId,
  flavour,
  qty,
});

const coupon = (code: string) => {
  const c = findCoupon(code);
  if (!c) throw new Error(`missing ${code}`);
  return c;
};

describe("computeTotals", () => {
  it("returns zeros for an empty bag, with no delivery fee", () => {
    const t = computeTotals([], null, NOW);
    expect(t).toMatchObject({
      itemCount: 0,
      totalMrp: 0,
      subtotal: 0,
      deliveryFee: 0,
      freeDeliveryShortfall: 0,
      payable: 0,
    });
  });

  it("charges ₹49 delivery below ₹999 and tells you how much more to add", () => {
    // Creatine 100 g: ₹499 (MRP ₹699)
    const t = computeTotals([line("creatine", "100g")], null, NOW);
    expect(t.subtotal).toBe(499);
    expect(t.totalMrp).toBe(699);
    expect(t.productDiscount).toBe(200);
    expect(t.deliveryFee).toBe(DELIVERY_FEE);
    expect(t.freeDeliveryShortfall).toBe(500);
    expect(t.payable).toBe(499 + 49);
  });

  it("gives free delivery at exactly ₹999", () => {
    // Citrulline ₹999
    const t = computeTotals([line("citrulline", "250g")], null, NOW);
    expect(t.subtotal).toBe(999);
    expect(t.deliveryFee).toBe(0);
    expect(t.freeDeliveryShortfall).toBe(0);
  });

  it("multiplies by quantity and adds lines together", () => {
    const t = computeTotals([line("creatine", "100g", 2), line("zinc", "60tab", 3)], null, NOW);
    expect(t.itemCount).toBe(5);
    expect(t.subtotal).toBe(499 * 2 + 299 * 3);
    expect(t.totalMrp).toBe(699 * 2 + 449 * 3);
  });

  it("ignores lines for products or sizes that no longer exist", () => {
    const t = computeTotals([line("ghost", "1kg"), line("creatine", "5kg")], null, NOW);
    expect(t.lines).toHaveLength(0);
    expect(t.payable).toBe(0);
  });

  it("applies a qualifying coupon and keeps the maths consistent", () => {
    const t = computeTotals([line("whey-concentrate", "1kg")], "STACK200", NOW);
    expect(t.appliedCoupon?.coupon.code).toBe("STACK200");
    expect(t.couponDiscount).toBe(200);
    expect(t.payable).toBe(1999 - 200);
    expect(t.totalSavings).toBe(2799 - 1999 + 200);
    expect(t.payable).toBe(t.totalMrp - t.productDiscount - t.couponDiscount + t.deliveryFee);
  });

  it("does not apply a coupon whose minimum isn't met", () => {
    const t = computeTotals([line("creatine", "100g")], "STACK200", NOW);
    expect(t.appliedCoupon).toBeNull();
    expect(t.couponDiscount).toBe(0);
  });

  it("keeps free delivery when a coupon pulls the payable below ₹999", () => {
    // Subtotal ₹1,049 qualifies for free delivery; FIRSTREP takes ₹100.
    const t = computeTotals(
      [line("creatine", "100g"), line("peanut-butter", "1kg", 1, "Crunchy")],
      "FIRSTREP",
      NOW,
    );
    expect(t.subtotal).toBe(1048);
    expect(t.deliveryFee).toBe(0);
    expect(t.payable).toBe(948);
  });

  it("treats coupon codes case-insensitively", () => {
    const t = computeTotals([line("whey-concentrate", "1kg")], "stack200", NOW);
    expect(t.couponDiscount).toBe(200);
  });
});

describe("coupon rules", () => {
  it("flat coupons take the flat amount", () => {
    expect(discountFor({ type: "flat", amount: 200 }, 1500)).toBe(200);
  });

  it("percentage coupons round down and respect the cap", () => {
    expect(discountFor({ type: "percent", percent: 15, cap: 300 }, 1099)).toBe(164); // 164.85
    expect(discountFor({ type: "percent", percent: 15, cap: 300 }, 5000)).toBe(300);
  });

  it("never discounts more than the eligible amount", () => {
    expect(discountFor({ type: "flat", amount: 500 }, 300)).toBe(300);
  });

  it("explains how much more is needed", () => {
    const e = evaluateCoupon(coupon("STACK200"), priceLines([line("zinc", "60tab")]), NOW);
    expect(e.status).toBe("unavailable");
    if (e.status === "unavailable") {
      expect(e.reason).toBe("min-order");
      expect(e.shortfall).toBe(1499 - 299);
      expect(e.message).toBe("Add ₹1,200 more to unlock");
    }
  });

  it("counts only the right category for category coupons", () => {
    // ₹1,999 whey + lots of non-protein; WHEY10 needs ₹1,999 of protein.
    const lines = priceLines([line("whey-concentrate", "1kg"), line("omega-3", "120cap")]);
    const e = evaluateCoupon(coupon("WHEY10"), lines, NOW);
    expect(e).toMatchObject({ status: "available", discount: 199 });

    const short = evaluateCoupon(
      coupon("WHEY10"),
      priceLines([line("plant-protein", "500g"), line("omega-3", "120cap")]),
      NOW,
    );
    expect(short).toMatchObject({
      status: "unavailable",
      shortfall: 800,
      message: "Add ₹800 more of Protein to unlock",
    });
  });

  it("rejects expired coupons with the date", () => {
    const e = evaluateCoupon(coupon("DIWALI500"), priceLines([line("whey-isolate", "2kg")]), NOW);
    expect(e).toMatchObject({
      status: "unavailable",
      reason: "expired",
      message: "Expired on 15 Nov 2026",
    });
  });

  it("keeps a coupon valid for the whole of its last day in IST", () => {
    const lines = priceLines([line("whey-isolate", "1kg")]);
    const lastMinute = new Date("2027-01-31T23:59:00+05:30");
    const nextDay = new Date("2027-02-01T00:00:01+05:30");
    expect(evaluateCoupon(coupon("STACK200"), lines, lastMinute).status).toBe("available");
    expect(evaluateCoupon(coupon("STACK200"), lines, nextDay).status).toBe("unavailable");
  });

  it("picks the coupon that saves the most as the best offer", () => {
    // Subtotal ₹3,299: WHEY10 = ₹329, LIFT15 = ₹300 (capped), STACK200 = ₹200, FIRSTREP = ₹100.
    const { bestCode, available } = evaluateAllCoupons(
      priceLines([line("whey-isolate", "1kg")]),
      NOW,
    );
    expect(bestCode).toBe("WHEY10");
    expect(available.map((a) => a.coupon.code)).toEqual([
      "WHEY10",
      "LIFT15",
      "STACK200",
      "FIRSTREP",
    ]);
  });

  it("splits every coupon into available or unavailable", () => {
    const { available, unavailable } = evaluateAllCoupons([], NOW);
    expect(available).toHaveLength(0);
    expect(unavailable).toHaveLength(COUPONS.length);
  });
});

describe("cash on delivery", () => {
  it("is allowed only under ₹5,000", () => {
    expect(isCodAllowed(4999)).toBe(true);
    expect(isCodAllowed(5000)).toBe(false);
    expect(isCodAllowed(0)).toBe(false);
  });
});
