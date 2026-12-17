import { PRODUCTS } from "@/data/products";
import type { Product } from "@/data/types";

/**
 * Pretend API for the catalogue. The products are local JSON-like data, but going
 * through an async function keeps the loading state honest and makes it easy to
 * point at a real endpoint later.
 */
let cache: Product[] | null = null;

export async function fetchProducts({ delayMs = 650 } = {}): Promise<Product[]> {
  if (cache) return cache;
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  cache = PRODUCTS;
  return cache;
}
