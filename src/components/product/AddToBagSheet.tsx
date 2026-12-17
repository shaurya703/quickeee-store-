import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Price } from "@/components/ui/Price";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { Sheet } from "@/components/ui/Sheet";
import type { Product } from "@/data/types";
import { formatINR } from "@/lib/money";
import { useBagStore } from "@/store/bag";
import { toast } from "@/store/toast";
import { ProductArt } from "./ProductArt";
import { VariantPicker, variantLabel } from "./VariantPicker";

interface AddToBagSheetProps {
  product: Product | null;
  onClose: () => void;
}

export function AddToBagSheet({ product, onClose }: AddToBagSheetProps) {
  return (
    <Sheet open={product !== null} onClose={onClose} title="Pick your variant">
      {/* Keyed so the choices reset for each product. */}
      {product && <AddToBagForm key={product.id} product={product} onDone={onClose} />}
    </Sheet>
  );
}

function AddToBagForm({ product, onDone }: { product: Product; onDone: () => void }) {
  const add = useBagStore((s) => s.add);
  const navigate = useNavigate();
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id ?? "");
  const [flavour, setFlavour] = useState<string | null>(product.flavours?.[0] ?? null);
  const [qty, setQty] = useState(1);
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0];
  if (!size) return null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add(product.id, size.id, flavour, qty);
        onDone();
        toast(`Added ${product.name} (${variantLabel(product, size.id, flavour)})`, {
          tone: "success",
          action: { label: "View bag", onClick: () => navigate({ to: "/bag" }) },
        });
      }}
    >
      <div className="mb-5 flex gap-4">
        <div className="w-24 shrink-0 rounded-xl border-2 border-ink bg-paper-2 p-1">
          <ProductArt product={product} />
        </div>
        <div className="min-w-0">
          <p className="num text-xs font-bold tracking-wider text-muted uppercase">
            {product.brand}
          </p>
          <p className="text-lg leading-tight font-bold">{product.name}</p>
          <Price price={size.price} mrp={size.mrp} className="mt-1" />
        </div>
      </div>
      <VariantPicker
        product={product}
        sizeId={size.id}
        flavour={flavour}
        onSizeChange={setSizeId}
        onFlavourChange={setFlavour}
      />
      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="field-label mb-0">Quantity</span>
        <QtyStepper value={qty} onChange={setQty} label={product.name} />
      </div>
      <button type="submit" className="btn-primary mt-6 w-full text-lg">
        Add to bag · <span className="num">{formatINR(size.price * qty)}</span>
      </button>
    </form>
  );
}
