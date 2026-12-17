import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/money";
import type { Totals } from "@/lib/pricing";
import type { Order } from "@/store/orders";

export interface FactsNumbers {
  itemCount: number;
  totalMrp: number;
  productDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
}

interface OrderFactsProps {
  facts: FactsNumbers;
  title?: string;
  payableLabel?: string;
  className?: string;
}

function Row({
  label,
  value,
  tone,
  strong,
}: {
  label: string;
  value: string;
  tone?: "save";
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 py-1.5",
        strong && "text-lg font-extrabold",
      )}
    >
      <dt>{label}</dt>
      <dd className={cn("num", tone === "save" && "font-bold text-ok")}>{value}</dd>
    </div>
  );
}

/** The price breakdown, styled like a supplement facts panel. */
export function OrderFacts({
  facts,
  title = "Order facts",
  payableLabel = "Amount payable",
  className,
}: OrderFactsProps) {
  const savings = facts.productDiscount + facts.couponDiscount;
  return (
    <section aria-label="Price breakdown" className={cn("card bg-card p-4 sm:p-5", className)}>
      <h2 className="label-type text-4xl">{title}</h2>
      <p className="num mt-1 text-xs text-ink-2">
        Serving size: {facts.itemCount} {facts.itemCount === 1 ? "item" : "items"}
      </p>
      <div className="rule-thick mt-2" />
      <dl className="text-[15px]">
        <Row label="Total MRP" value={formatINR(facts.totalMrp)} />
        <div className="border-t border-ink/30" />
        <Row label="Discount on MRP" value={`−${formatINR(facts.productDiscount)}`} tone="save" />
        <div className="border-t border-ink/30" />
        <Row
          label={facts.couponCode ? `Coupon (${facts.couponCode})` : "Coupon discount"}
          value={facts.couponDiscount > 0 ? `−${formatINR(facts.couponDiscount)}` : formatINR(0)}
          tone={facts.couponDiscount > 0 ? "save" : undefined}
        />
        <div className="border-t border-ink/30" />
        <Row
          label="Delivery fee"
          value={
            facts.deliveryFee === 0
              ? facts.itemCount
                ? "FREE"
                : formatINR(0)
              : formatINR(facts.deliveryFee)
          }
        />
        <div className="rule-mid mt-1" />
        <Row label={payableLabel} value={formatINR(facts.payable)} strong />
      </dl>
      <div className="rule-thick" />
      {savings > 0 && (
        <p className="mt-3 text-[15px] font-semibold">
          <span className="highlighter">
            You're saving <span className="num">{formatINR(savings)}</span> on this order
          </span>
        </p>
      )}
    </section>
  );
}

export function factsFromTotals(totals: Totals): FactsNumbers {
  return {
    itemCount: totals.itemCount,
    totalMrp: totals.totalMrp,
    productDiscount: totals.productDiscount,
    couponCode: totals.appliedCoupon?.coupon.code ?? null,
    couponDiscount: totals.couponDiscount,
    deliveryFee: totals.deliveryFee,
    payable: totals.payable,
  };
}

export function factsFromOrder(order: Order): FactsNumbers {
  return {
    itemCount: order.items.reduce((n, i) => n + i.qty, 0),
    totalMrp: order.totalMrp,
    productDiscount: order.productDiscount,
    couponCode: order.couponCode,
    couponDiscount: order.couponDiscount,
    deliveryFee: order.deliveryFee,
    payable: order.amount,
  };
}
