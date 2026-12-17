import { cn } from "@/lib/cn";
import { discountPercent, formatINR } from "@/lib/money";

interface PriceProps {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Prefix "from" when the product has several sizes at different prices. */
  from?: boolean;
}

export function Price({ price, mrp, size = "md", className, from }: PriceProps) {
  const off = discountPercent(mrp, price);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className="sr-only">
        {from ? "From " : ""}Price {formatINR(price)}
        {off > 0 ? `, MRP ${formatINR(mrp)}, ${off}% off` : ""}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "num font-bold text-ink",
          size === "sm" && "text-base",
          size === "md" && "text-lg",
          size === "lg" && "text-2xl",
        )}
      >
        {from && <span className="mr-1 text-xs font-medium text-muted">from</span>}
        {formatINR(price)}
      </span>
      {off > 0 && (
        <>
          <s aria-hidden="true" className="num text-sm text-muted">
            {formatINR(mrp)}
          </s>
          <span
            aria-hidden="true"
            className="num rounded bg-hot px-1.5 py-0.5 text-xs font-bold text-white"
          >
            {off}% OFF
          </span>
        </>
      )}
    </p>
  );
}
