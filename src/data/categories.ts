import type { Category, CategoryId } from "./types";

export const CATEGORIES: Category[] = [
  { id: "protein", label: "Protein", tag: "PRO" },
  { id: "performance", label: "Performance", tag: "PRF" },
  { id: "health", label: "Health", tag: "HLT" },
  { id: "niche", label: "Niche & Adaptogens", tag: "NCH" },
  { id: "food-gear", label: "Food & Gear", tag: "FDG" },
];

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id: CategoryId): Category {
  const category = byId.get(id);
  if (!category) throw new Error(`Unknown category ${id}`);
  return category;
}
