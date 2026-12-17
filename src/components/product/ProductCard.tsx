import { Plus, Star } from "lucide-react";
import { motion } from "motion/react";
import { Price } from "@/components/ui/Price";
import type { Product } from "@/data/types";
import { leadSize } from "@/features/listing/search";
import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/money";
import { CATEGORY_TINT } from "./categoryStyle";
import { ProductArt } from "./ProductArt";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  index: number;
}

export function ProductCard({ product, onAdd, index }: ProductCardProps) {
  const lead = leadSize(product);
  const hasRange = new Set(product.sizes.map((s) => s.price)).size > 1;
  const off = discountPercent(lead.mrp, lead.price);
  const options = [
    product.sizes.length > 1 && `${product.sizes.length} sizes`,
    product.flavours &&
      product.flavours.length > 1 &&
      `${product.flavours.length} ${product.form === "shaker" ? "colours" : "flavours"}`,
  ].filter(Boolean);
  const titleId = `p-${product.id}`;

  return (
    <motion.article
      aria-labelledby={titleId}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 12) * 0.03, duration: 0.3 }}
      className="card group flex w-full flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-hard)] focus-within:shadow-[var(--shadow-hard)]"
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden border-b-2 border-ink",
          CATEGORY_TINT[product.category],
        )}
      >
        <ProductArt
          product={product}
          className="size-full p-3 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3"
        />
        {/* Back of the pack: slides up on hover or keyboard focus. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2 bottom-2 translate-y-[120%] rounded-lg border-2 border-ink bg-card px-2.5 py-2 transition-transform duration-300 group-focus-within:translate-y-0 group-hover:translate-y-0"
        >
          <p className="num text-[10px] font-bold tracking-widest text-muted">PER SERVING</p>
          <p className="text-xs leading-snug font-semibold">{product.highlight}</p>
        </div>
        {off >= 30 && (
          <span className="label-type absolute top-2.5 left-2.5 -rotate-6 rounded-md border-2 border-ink bg-lime px-1.5 py-1 text-sm shadow-[var(--shadow-hard-sm)]">
            Steal
          </span>
        )}
        <WishlistButton product={product} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="num flex items-center justify-between gap-2 text-[11px] font-bold tracking-wider text-muted uppercase">
          <span className="truncate">{product.brand}</span>
          <span className="flex shrink-0 items-center gap-0.5 text-ink-2">
            <Star className="size-3 fill-ink" aria-hidden="true" />
            <span className="sr-only">Rated </span>
            {product.rating.toFixed(1)}
            <span className="sr-only"> out of 5</span>
          </span>
        </p>
        <h3 id={titleId} className="text-[15px] leading-tight font-bold sm:text-base">
          {product.name}
        </h3>
        <Price price={lead.price} mrp={lead.mrp} from={hasRange} size="sm" className="mt-1" />
        <p className="num min-h-4 text-[11px] text-muted">{options.join(" · ") || lead.label}</p>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="btn-ink mt-auto w-full text-sm"
          aria-label={`Add ${product.name} to bag`}
        >
          <Plus className="size-4" aria-hidden="true" /> Add
        </button>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="aspect-square animate-pulse border-b-2 border-ink bg-paper-2" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/2 animate-pulse rounded bg-paper-2" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-paper-2" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-paper-2" />
        <div className="mt-3 h-11 animate-pulse rounded-xl bg-paper-2" />
      </div>
    </div>
  );
}
