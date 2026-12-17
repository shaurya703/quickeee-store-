import { Heart } from "lucide-react";
import { motion } from "motion/react";
import type { Product } from "@/data/types";
import { cn } from "@/lib/cn";
import { useIsWishlisted, useWishlistStore } from "@/store/wishlist";

export function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const saved = useIsWishlisted(product.id);
  const toggle = useWishlistStore((s) => s.toggle);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={() => toggle(product.id)}
      aria-pressed={saved}
      aria-label={
        saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
      }
      className={cn(
        "grid size-11 place-items-center rounded-full border-2 border-ink bg-card shadow-[var(--shadow-hard-sm)]",
        className,
      )}
    >
      <Heart className={cn("size-5", saved && "fill-hot text-hot")} aria-hidden="true" />
    </motion.button>
  );
}
