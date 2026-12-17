import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { BagLineItem } from "@/components/bag/BagLineItem";
import { CouponSummary } from "@/components/bag/CouponSummary";
import { FreeDeliveryMeter } from "@/components/bag/FreeDeliveryMeter";
import { factsFromTotals, OrderFacts } from "@/components/bag/OrderFacts";
import { StickyPayBar } from "@/components/bag/StickyPayBar";
import { ProductArt } from "@/components/product/ProductArt";
import { EmptyState } from "@/components/ui/EmptyState";
import { getProduct } from "@/data/products";
import { formatINR } from "@/lib/money";
import { useTotals } from "@/store/bag";

export function BagPage() {
  const totals = useTotals();
  const shaker = getProduct("shaker");

  if (totals.lines.length === 0) {
    return (
      <>
        <title>Your bag · Stack Lab</title>
        <h1 className="sr-only">Your bag</h1>
        <EmptyState
          title="Bag's empty"
          body="Lighter than a rest day. Your protein isn't going to order itself."
          art={shaker && <ProductArt product={shaker} />}
          action={
            <Link to="/" className="btn-primary">
              Back to the shelf <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      </>
    );
  }

  const checkoutButton = (
    <Link to="/checkout" className="btn-primary text-base">
      Checkout <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );

  return (
    <>
      <title>{`Your bag (${totals.itemCount}) · Stack Lab`}</title>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="num text-xs font-bold tracking-[0.2em] text-muted uppercase">
            Step 1 of 3 · Review
          </p>
          <h1 className="label-type mt-1 text-5xl sm:text-6xl">Your bag</h1>
        </div>
        <p className="num text-sm text-ink-2">
          {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"} · {totals.lines.length}{" "}
          {totals.lines.length === 1 ? "line" : "lines"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="space-y-3">
          <FreeDeliveryMeter subtotal={totals.subtotal} shortfall={totals.freeDeliveryShortfall} />
          <ul className="space-y-3" aria-label="Items in your bag">
            <AnimatePresence initial={false}>
              {totals.lines.map((line) => (
                <BagLineItem key={line.lineId} line={line} />
              ))}
            </AnimatePresence>
          </ul>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Keep shopping
          </Link>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24" aria-label="Order summary">
          <CouponSummary totals={totals} />
          <OrderFacts facts={factsFromTotals(totals)} />
          <div className="hidden lg:block">
            <Link to="/checkout" className="btn-primary w-full text-lg">
              Checkout · <span className="num">{formatINR(totals.payable)}</span>
            </Link>
          </div>
          <p className="flex items-center gap-2 text-sm text-ink-2">
            <ShieldCheck className="size-4" aria-hidden="true" /> Safe, mocked payments. No real
            money moves.
          </p>
        </aside>
      </div>

      <StickyPayBar amount={totals.payable} caption={`${totals.itemCount} items · incl. delivery`}>
        {checkoutButton}
      </StickyPayBar>
    </>
  );
}
