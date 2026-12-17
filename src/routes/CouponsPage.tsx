import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { CouponTicket } from "@/components/coupons/CouponTicket";
import { formatINR } from "@/lib/money";
import { evaluateAllCoupons } from "@/lib/pricing";
import { useBagStore, useTotals } from "@/store/bag";
import { toast } from "@/store/toast";

export function CouponsPage() {
  const totals = useTotals();
  const applyCoupon = useBagStore((s) => s.applyCoupon);
  const removeCoupon = useBagStore((s) => s.removeCoupon);
  const couponCode = useBagStore((s) => s.couponCode);
  const navigate = useNavigate();
  const inputId = useId();
  const errorId = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { available, unavailable, bestCode } = useMemo(
    () => evaluateAllCoupons(totals.lines, new Date()),
    [totals.lines],
  );

  const apply = (raw: string) => {
    const result = applyCoupon(raw);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    const saving = available.find((a) => a.coupon.code === result.code)?.discount ?? 0;
    toast(`${result.code} applied. You save ${formatINR(saving)}`, { tone: "success" });
    navigate({ to: "/bag" });
  };

  return (
    <>
      <title>Coupons · Stack Lab</title>
      <Link to="/bag" className="mb-3 inline-flex min-h-11 items-center gap-1.5 font-semibold">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to bag
      </Link>
      <div className="mb-5">
        <p className="num text-xs font-bold tracking-[0.2em] text-muted uppercase">
          Bag value {formatINR(totals.subtotal)} after discounts
        </p>
        <h1 className="label-type mt-1 text-5xl sm:text-6xl">Coupons</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <form
          className="card space-y-3 p-4 shadow-[var(--shadow-hard)] lg:sticky lg:top-24"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            apply(code);
          }}
        >
          <label htmlFor={inputId} className="label-type block text-2xl">
            Have a code?
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              className="field num uppercase"
              placeholder="e.g. LIFT15"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={20}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
            <button type="submit" className="btn-ink shrink-0">
              Apply
            </button>
          </div>
          {error && (
            <p id={errorId} className="field-error" role="alert">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
          {totals.lines.length === 0 && (
            <p className="text-sm text-ink-2">
              Your bag is empty, so nothing can unlock yet.{" "}
              <Link to="/" className="font-semibold underline underline-offset-4">
                Add something first
              </Link>
              .
            </p>
          )}
          <p className="text-xs text-muted">
            One coupon per order. Applying a new one replaces the current one.
          </p>
        </form>

        <div className="space-y-8">
          <section aria-labelledby="available-heading">
            <h2 id="available-heading" className="label-type mb-3 text-3xl">
              Available <span className="num text-xl text-muted">({available.length})</span>
            </h2>
            {available.length === 0 ? (
              <p className="card p-4 text-ink-2">
                No coupons unlocked for this bag yet. The ones below show how close you are.
              </p>
            ) : (
              <ul className="space-y-4">
                {available.map(({ coupon, discount }) => {
                  const isApplied = coupon.code === couponCode;
                  return (
                    <li key={coupon.code}>
                      <CouponTicket
                        coupon={coupon}
                        state={isApplied ? "applied" : "available"}
                        saving={discount}
                        best={coupon.code === bestCode}
                        action={
                          isApplied ? (
                            <button
                              type="button"
                              className="btn-ghost"
                              onClick={() => {
                                removeCoupon();
                                toast(`Removed ${coupon.code}`);
                              }}
                            >
                              Remove<span className="sr-only"> {coupon.code}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={() => apply(coupon.code)}
                            >
                              Apply {coupon.code}
                            </button>
                          )
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="unavailable-heading">
            <h2 id="unavailable-heading" className="label-type mb-3 text-3xl">
              Unavailable <span className="num text-xl text-muted">({unavailable.length})</span>
            </h2>
            <ul className="space-y-4">
              {unavailable.map((e) => (
                <li key={e.coupon.code}>
                  <CouponTicket coupon={e.coupon} state="unavailable" reason={e.message} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
