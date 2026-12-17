import type { CategoryId } from "@/data/types";

/** Background tint behind each pack, from the category colour. */
export const CATEGORY_TINT: Record<CategoryId, string> = {
  protein: "bg-[color-mix(in_oklab,var(--color-cat-protein)_16%,var(--color-card))]",
  performance: "bg-[color-mix(in_oklab,var(--color-cat-performance)_16%,var(--color-card))]",
  health: "bg-[color-mix(in_oklab,var(--color-cat-health)_16%,var(--color-card))]",
  niche: "bg-[color-mix(in_oklab,var(--color-cat-niche)_16%,var(--color-card))]",
  "food-gear": "bg-[color-mix(in_oklab,var(--color-cat-food-gear)_18%,var(--color-card))]",
};

export const CATEGORY_DOT: Record<CategoryId, string> = {
  protein: "bg-cat-protein",
  performance: "bg-cat-performance",
  health: "bg-cat-health",
  niche: "bg-cat-niche",
  "food-gear": "bg-cat-food-gear",
};
