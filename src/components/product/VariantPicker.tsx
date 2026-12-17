import type { Product } from "@/data/types";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/money";

interface VariantPickerProps {
  product: Product;
  sizeId: string;
  flavour: string | null;
  onSizeChange: (sizeId: string) => void;
  onFlavourChange: (flavour: string) => void;
  /** Hide prices on size chips (e.g. in the bag where the line price already updates). */
  compact?: boolean;
}

/** Native radio groups styled as chips: arrow keys, labels and screen readers all just work. */
export function VariantPicker({
  product,
  sizeId,
  flavour,
  onSizeChange,
  onFlavourChange,
  compact,
}: VariantPickerProps) {
  const name = product.id;
  return (
    <div className="space-y-4">
      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="field-label">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label key={s.id} className="relative">
                <input
                  type="radio"
                  name={`${name}-size`}
                  value={s.id}
                  checked={s.id === sizeId}
                  onChange={() => onSizeChange(s.id)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "chip cursor-pointer peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                  )}
                >
                  {s.label}
                  {!compact && product.sizes.length > 1 && (
                    <span className="num text-xs opacity-80">{formatINR(s.price)}</span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {product.flavours && product.flavours.length > 0 && (
        <fieldset>
          <legend className="field-label">
            {product.category === "food-gear" && product.form === "shaker" ? "Colour" : "Flavour"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.flavours.map((f) => (
              <label key={f} className="relative">
                <input
                  type="radio"
                  name={`${name}-flavour`}
                  value={f}
                  checked={f === flavour}
                  onChange={() => onFlavourChange(f)}
                  className="peer sr-only"
                />
                <span className="chip cursor-pointer peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                  {f}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

export const variantLabel = (product: Product, sizeId: string, flavour: string | null) =>
  [product.sizes.find((s) => s.id === sizeId)?.label, flavour].filter(Boolean).join(" · ");
