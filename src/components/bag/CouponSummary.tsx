import { Link } from "@tanstack/react-router";
import { ChevronRight, TicketPercent, TriangleAlert, X } from "lucide-react";
import { useMemo } from "react";
import { formatINR } from "@/lib/money";
import { evaluateAllCoupons, type Totals } from "@/lib/pricing";
import { useBagStore, useCouponIssue } from "@/store/bag";
import { toast } from "@/store/toast";

/** Shows the applied coupon (with remove), a saved-but-not-applied coupon, or a nudge to the best one. */
export function CouponSummary({ totals }: { totals: Totals }) {
  const removeCoupon = useBagStore((s) => s.removeCoupon);
  const couponCode = useBagStore((s) => s.couponCode);
  const issue = useCouponIssue();
  const best = useMemo(() => {
    const { available, bestCode } = evaluateAllCoupons(totals.lines, new Date());
    return available.find((a) => a.coupon.code === bestCode) ?? null;
  }, [totals.lines]);

  const remove = () => {
    removeCoupon();
    toast(`Removed coupon ${couponCode}`);
  };

  if (totals.appliedCoupon) {
    const { coupon, discount } = totals.appliedCoupon;
    const better = best && best.discount > discount ? best : null;
    return (
      <section aria-label="Coupon" className="card border-dashed bg-lime/40 p-4">
        <div className="flex items-start gap-3">
          <TicketPercent className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              <span className="num">{coupon.code}</span> applied
            </p>
            <p className="text-sm">
              You save <span className="num font-bold">{formatINR(discount)}</span> with this coupon
            </p>
          </div>
          <button type="button" className="btn-ghost min-h-10 px-3 text-sm" onClick={remove}>
            <X className="size-4" aria-hidden="true" /> Remove
          </button>
        </div>
        <Link
          to="/coupons"
          className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-4"
        >
          {better
            ? `${better.coupon.code} saves ${formatINR(better.discount)}. Switch?`
            : "See all coupons"}
        </Link>
      </section>
    );
  }

  if (issue) {
    return (
      <section aria-label="Coupon" className="card border-warn bg-[#fff6e5] p-4" role="status">
        <div className="flex items-start gap-3">
          <TriangleAlert className="mt-0.5 size-6 shrink-0 text-warn" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              <span className="num">{issue.coupon.code}</span> isn't applied right now
            </p>
            <p className="text-sm">{issue.message}. It will apply again once your bag qualifies.</p>
          </div>
          <button type="button" className="btn-ghost min-h-10 px-3 text-sm" onClick={remove}>
            <X className="size-4" aria-hidden="true" /> Remove
          </button>
        </div>
      </section>
    );
  }

  return (
    <Link
      to="/coupons"
      className="card flex min-h-16 items-center gap-3 p-4 transition-shadow hover:shadow-[var(--shadow-hard)]"
    >
      <TicketPercent className="size-6 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Apply a coupon</span>
        <span className="block text-sm text-ink-2">
          {best ? (
            <>
              Best for this bag: <span className="num font-semibold">{best.coupon.code}</span> saves{" "}
              <span className="num font-semibold">{formatINR(best.discount)}</span>
            </>
          ) : (
            "See offers and what it takes to unlock them"
          )}
        </span>
      </span>
      <ChevronRight className="size-5" aria-hidden="true" />
    </Link>
  );
}
