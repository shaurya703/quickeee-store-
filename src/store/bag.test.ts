import { useBagStore } from "./bag";

const NOW = new Date("2026-12-17T12:00:00+05:30");
const bag = () => useBagStore.getState();

beforeEach(() => {
  localStorage.clear();
  bag().clear();
});

describe("bag store", () => {
  it("merges the same variant into one line and caps quantity at 10", () => {
    bag().add("creatine", "100g", null);
    bag().add("creatine", "100g", null, 12);
    expect(bag().lines).toHaveLength(1);
    expect(bag().lines[0]?.qty).toBe(10);
  });

  it("keeps different flavours as separate lines", () => {
    bag().add("whey-isolate", "1kg", "Kesar Pista");
    bag().add("whey-isolate", "1kg", "Cold Coffee");
    expect(bag().lines).toHaveLength(2);
  });

  it("merges lines when a variant change makes them identical", () => {
    bag().add("whey-isolate", "1kg", "Kesar Pista", 2);
    bag().add("whey-isolate", "2kg", "Kesar Pista", 1);
    const small = bag().lines[0];
    if (!small) throw new Error("missing line");
    bag().changeVariant(small.lineId, "2kg", "Kesar Pista");
    expect(bag().lines).toHaveLength(1);
    expect(bag().lines[0]).toMatchObject({ sizeId: "2kg", qty: 3 });
  });

  it("restores a removed line in its old position with undo", () => {
    bag().add("creatine", "100g", null);
    bag().add("zinc", "60tab", null);
    bag().add("omega-3", "60cap", null);
    bag().remove("zinc:60tab:-");
    expect(bag().lines.map((l) => l.productId)).toEqual(["creatine", "omega-3"]);
    bag().undoRemove();
    expect(bag().lines.map((l) => l.productId)).toEqual(["creatine", "zinc", "omega-3"]);
  });

  it("explains why a coupon can't be applied", () => {
    bag().add("creatine", "100g", null);
    expect(bag().applyCoupon("", NOW)).toEqual({ ok: false, message: "Enter a coupon code" });
    expect(bag().applyCoupon("NOPE99", NOW)).toEqual({
      ok: false,
      message: "We couldn't find a coupon called NOPE99",
    });
    expect(bag().applyCoupon("stack200", NOW)).toEqual({
      ok: false,
      message: "STACK200: Add ₹1,000 more to unlock",
    });
    expect(bag().couponCode).toBeNull();
  });

  it("applies one coupon at a time", () => {
    bag().add("whey-isolate", "1kg", "Kesar Pista");
    expect(bag().applyCoupon("LIFT15", NOW)).toEqual({ ok: true, code: "LIFT15" });
    expect(bag().applyCoupon("STACK200", NOW)).toEqual({ ok: true, code: "STACK200" });
    expect(bag().couponCode).toBe("STACK200");
  });

  it("persists the bag and coupon to localStorage", () => {
    bag().add("whey-isolate", "1kg", "Kesar Pista");
    bag().applyCoupon("LIFT15", NOW);
    const saved = JSON.parse(localStorage.getItem("stacklab:bag") ?? "{}");
    expect(saved.state.lines).toHaveLength(1);
    expect(saved.state.couponCode).toBe("LIFT15");
    expect(saved.state.lastRemoved).toBeUndefined();
  });
});
