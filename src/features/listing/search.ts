import { z } from "zod";
import type { Product } from "@/data/types";

export const SORTS = {
  recommended: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  discount: "Biggest discount",
} as const;
export type SortId = keyof typeof SORTS;

export const PRICE_BANDS = {
  "under-500": { label: "Under ₹500", min: 0, max: 499 },
  "500-1499": { label: "₹500–₹1,499", min: 500, max: 1499 },
  "1500-2999": { label: "₹1,500–₹2,999", min: 1500, max: 2999 },
  "3000-plus": { label: "₹3,000+", min: 3000, max: Number.POSITIVE_INFINITY },
} as const;
export type PriceBandId = keyof typeof PRICE_BANDS;

/**
 * Sort, filters and search live in the URL, so a filtered view can be shared,
 * survives a refresh and works with the back button. Bad values fall back to defaults.
 */
export const listingSearchSchema = z.object({
  q: z.string().trim().max(60).optional().catch(undefined),
  cat: z
    .enum(["protein", "performance", "health", "niche", "food-gear"])
    .optional()
    .catch(undefined),
  sort: z.enum(["recommended", "price-asc", "price-desc", "discount"]).optional().catch(undefined),
  price: z.enum(["under-500", "500-1499", "1500-2999", "3000-plus"]).optional().catch(undefined),
  wish: z.boolean().optional().catch(undefined),
});
export type ListingSearch = z.infer<typeof listingSearchSchema>;

/** The size shown on the card: the cheapest one. */
export const leadSize = (p: Product) =>
  p.sizes.reduce(
    (best, s) => (s.price < best.price ? s : best),
    p.sizes[0] ?? { id: "", label: "", price: 0, mrp: 0 },
  );

const discountOf = (p: Product) => {
  const s = leadSize(p);
  return s.mrp > 0 ? (s.mrp - s.price) / s.mrp : 0;
};

function matchesQuery(p: Product, q: string) {
  const haystack = [p.name, p.brand, p.category, p.highlight, ...(p.flavours ?? [])]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function applyListing(
  products: Product[],
  search: ListingSearch,
  wishlist: string[],
): Product[] {
  const band = search.price ? PRICE_BANDS[search.price] : null;
  const filtered = products.filter((p) => {
    if (search.cat && p.category !== search.cat) return false;
    if (search.wish && !wishlist.includes(p.id)) return false;
    if (band) {
      const price = leadSize(p).price;
      if (price < band.min || price > band.max) return false;
    }
    if (search.q && !matchesQuery(p, search.q)) return false;
    return true;
  });
  const sort = search.sort ?? "recommended";
  const sorted = [...filtered];
  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => leadSize(a).price - leadSize(b).price || a.rank - b.rank);
      break;
    case "price-desc":
      sorted.sort((a, b) => leadSize(b).price - leadSize(a).price || a.rank - b.rank);
      break;
    case "discount":
      sorted.sort((a, b) => discountOf(b) - discountOf(a) || a.rank - b.rank);
      break;
    default:
      sorted.sort((a, b) => a.rank - b.rank);
  }
  return sorted;
}
