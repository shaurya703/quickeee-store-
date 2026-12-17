import { Link } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { factsFromTotals, OrderFacts } from "@/components/bag/OrderFacts";
import { variantLabel } from "@/components/product/VariantPicker";
import { formatINR } from "@/lib/money";
import type { Totals } from "@/lib/pricing";
import { useCouponIssue } from "@/store/bag";

/** Items + price breakdown. Side panel on desktop, inside a sheet on phones. */
export function CheckoutSummary({ totals }: { totals: Totals }) {
  const couponIssue = useCouponIssue();
  return (
    <div className="space-y-4">
      <section aria-label="Items" className="card bg-card p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="label-type text-2xl">In this order</h2>
          <Link to="/bag" className="text-sm font-semibold underline underline-offset-4">
            Edit bag
          </Link>
        </div>
        <ul className="mt-2 divide-y divide-ink/15">
          {totals.lines.map((line) => (
            <li key={line.lineId} className="flex justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{line.product.name}</span>
                <span className="text-ink-2">
                  {variantLabel(line.product, line.sizeId, line.flavour)} · Qty {line.qty}
                </span>
              </span>
              <span className="num shrink-0 font-semibold">{formatINR(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </section>
      {couponIssue && (
        <p className="flex gap-2 rounded-xl border-2 border-warn bg-[#fff6dc] p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="num font-bold">{couponIssue.coupon.code}</span> isn't applied:{" "}
            {couponIssue.message}.
          </span>
        </p>
      )}
      <OrderFacts facts={factsFromTotals(totals)} />
    </div>
  );
}
