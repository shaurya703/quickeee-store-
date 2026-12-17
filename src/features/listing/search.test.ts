import { PRODUCTS } from "@/data/products";
import { applyListing, leadSize, listingSearchSchema } from "./search";

describe("listing sort and filter", () => {
  it("sorts by price both ways", () => {
    const asc = applyListing(PRODUCTS, { sort: "price-asc" }, []).map((p) => leadSize(p).price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = applyListing(PRODUCTS, { sort: "price-desc" }, []).map((p) => leadSize(p).price);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it("filters by category and price band together", () => {
    const result = applyListing(PRODUCTS, { cat: "health", price: "under-500" }, []);
    expect(result.length).toBeGreaterThan(0);
    for (const p of result) {
      expect(p.category).toBe("health");
      expect(leadSize(p).price).toBeLessThan(500);
    }
  });

  it("searches across name, brand and flavours", () => {
    expect(
      applyListing(PRODUCTS, { q: "kesar pista" }, []).every((p) =>
        p.flavours?.includes("Kesar Pista"),
      ),
    ).toBe(true);
    expect(applyListing(PRODUCTS, { q: "shilajit" }, []).map((p) => p.id)).toEqual(["shilajit"]);
    expect(applyListing(PRODUCTS, { q: "zzzz" }, [])).toHaveLength(0);
  });

  it("shows only wishlisted items when asked", () => {
    expect(
      applyListing(PRODUCTS, { wish: true }, ["nac", "zinc"])
        .map((p) => p.id)
        .sort(),
    ).toEqual(["nac", "zinc"]);
  });

  it("ignores junk in the URL", () => {
    expect(listingSearchSchema.parse({ sort: "cheapest", cat: "candy", q: "whey" })).toEqual({
      q: "whey",
      sort: undefined,
      cat: undefined,
      price: undefined,
      wish: undefined,
    });
  });
});
