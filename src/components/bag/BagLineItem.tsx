import { Heart, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useId } from "react";
import { CATEGORY_TINT } from "@/components/product/categoryStyle";
import { ProductArt } from "@/components/product/ProductArt";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/money";
import type { PricedLine } from "@/lib/pricing";
import { useBagStore } from "@/store/bag";
import { toast } from "@/store/toast";
import { useWishlistStore } from "@/store/wishlist";

export function BagLineItem({ line }: { line: PricedLine }) {
  const { product, size } = line;
  const setQty = useBagStore((s) => s.setQty);
  const remove = useBagStore((s) => s.remove);
  const undo = useBagStore((s) => s.undoRemove);
  const changeVariant = useBagStore((s) => s.changeVariant);
  const addToWishlist = useWishlistStore((s) => s.add);
  const sizeId = useId();
  const flavourId = useId();
  const flavourLabel = product.form === "shaker" ? "Colour" : "Flavour";

  const removeWithUndo = (message: string) => {
    remove(line.lineId);
    toast(message, { action: { label: "Undo", onClick: undo } }, 6000);
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
      className="card flex gap-3 p-3 sm:gap-4 sm:p-4"
    >
      <div
        className={cn(
          "w-20 shrink-0 self-start rounded-xl border-2 border-ink p-1 sm:w-28",
          CATEGORY_TINT[product.category],
        )}
      >
        <ProductArt product={product} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="num text-[11px] font-bold tracking-wider text-muted uppercase">
              {product.brand}
            </p>
            <h3 className="leading-tight font-bold">{product.name}</h3>
          </div>
          <div className="text-right">
            <p className="num font-bold">{formatINR(line.lineTotal)}</p>
            {line.lineMrp > line.lineTotal && (
              <p className="num text-xs text-muted">
                <span className="sr-only">MRP </span>
                <s>{formatINR(line.lineMrp)}</s>
              </p>
            )}
          </div>
        </div>
        <p className="num mt-0.5 text-xs text-muted">{formatINR(size.price)} each</p>

        <div className="mt-3 flex flex-wrap gap-2">
          <div>
            <label htmlFor={sizeId} className="sr-only">
              Size for {product.name}
            </label>
            <select
              id={sizeId}
              className="field min-h-10 w-auto py-1 pr-8 text-sm"
              value={line.sizeId}
              disabled={product.sizes.length < 2}
              onChange={(e) => changeVariant(line.lineId, e.target.value, line.flavour)}
            >
              {product.sizes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} · {formatINR(s.price)}
                </option>
              ))}
            </select>
          </div>
          {product.flavours && product.flavours.length > 0 && (
            <div>
              <label htmlFor={flavourId} className="sr-only">
                {flavourLabel} for {product.name}
              </label>
              <select
                id={flavourId}
                className="field min-h-10 w-auto py-1 pr-8 text-sm"
                value={line.flavour ?? ""}
                disabled={product.flavours.length < 2}
                onChange={(e) => changeVariant(line.lineId, line.sizeId, e.target.value)}
              >
                {product.flavours.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <QtyStepper
            value={line.qty}
            onChange={(q) => setQty(line.lineId, q)}
            label={product.name}
          />
          <div className="flex gap-1">
            <button
              type="button"
              className="btn min-h-10 border-transparent px-2.5 text-sm hover:border-ink"
              onClick={() => {
                addToWishlist(product.id);
                removeWithUndo(`Moved ${product.name} to your wishlist`);
              }}
            >
              <Heart className="size-4" aria-hidden="true" />
              <span>
                Save<span className="sr-only"> {product.name}</span> for later
              </span>
            </button>
            <button
              type="button"
              className="btn min-h-10 border-transparent px-2.5 text-sm text-hot hover:border-hot"
              onClick={() => removeWithUndo(`Removed ${product.name}`)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>
                Remove<span className="sr-only"> {product.name}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
