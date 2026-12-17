import { Check, Copy } from "lucide-react";
import type { ReactNode } from "react";
import type { Coupon } from "@/data/types";
import { cn } from "@/lib/cn";
import { endOfDayIST, formatDate } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { toast } from "@/store/toast";

export function couponHeadline(coupon: Coupon) {
  return coupon.kind.type === "flat"
    ? `₹${coupon.kind.amount.toLocaleString("en-IN")}`
    : `${coupon.kind.percent}%`;
}

interface CouponTicketProps {
  coupon: Coupon;
  state: "available" | "unavailable" | "applied";
  saving?: number;
  reason?: string;
  best?: boolean;
  action?: ReactNode;
}

async function copyCode(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    toast(`Copied ${code}`, { tone: "success" });
  } catch {
    toast(`Couldn't copy. The code is ${code}`, { tone: "error" });
  }
}

export function CouponTicket({ coupon, state, saving, reason, best, action }: CouponTicketProps) {
  const muted = state === "unavailable";
  const headingId = `coupon-${coupon.code}`;
  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "relative flex overflow-hidden rounded-[var(--radius-card)] border-2 border-ink bg-card",
        state !== "unavailable" && "shadow-[var(--shadow-hard)]",
        muted && "border-dashed bg-paper-2/60",
      )}
    >
      {/* Stub */}
      <div
        className={cn(
          "flex w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink px-2 py-4 text-center sm:w-28",
          muted ? "bg-paper-2 text-muted" : "bg-ink text-lime",
        )}
      >
        <span className="label-type text-4xl sm:text-5xl">{couponHeadline(coupon)}</span>
        <span className="label-type text-xl">off</span>
        {coupon.kind.type === "percent" && (
          <span className="num mt-1 text-[10px] opacity-80">
            up to {formatINR(coupon.kind.cap)}
          </span>
        )}
      </div>
      {/* Notches */}
      <span
        aria-hidden="true"
        className="absolute -top-3 left-[5.25rem] size-6 rounded-full border-2 border-ink bg-paper sm:left-[6.25rem]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-3 left-[5.25rem] size-6 rounded-full border-2 border-ink bg-paper sm:left-[6.25rem]"
      />

      <div className="min-w-0 flex-1 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            id={headingId}
            className="num rounded-md border-2 border-ink px-2 py-0.5 text-sm font-bold tracking-wider"
          >
            {coupon.code}
          </h3>
          {best && (
            <span className="label-type -rotate-2 rounded bg-hot px-2 py-1 text-sm text-white">
              Best offer
            </span>
          )}
          {state === "applied" && (
            <span className="inline-flex items-center gap-1 rounded bg-lime px-2 py-0.5 text-xs font-bold">
              <Check className="size-3.5" aria-hidden="true" /> Applied
            </span>
          )}
          <button
            type="button"
            onClick={() => copyCode(coupon.code)}
            className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold hover:bg-paper-2"
          >
            <Copy className="size-4" aria-hidden="true" /> Copy
            <span className="sr-only"> code {coupon.code}</span>
          </button>
        </div>
        <p className="mt-2 font-bold">{coupon.title}</p>
        <p className="text-sm text-ink-2">{coupon.description}</p>
        <p className="num mt-2 text-xs text-muted">
          Min. order {formatINR(coupon.minOrder)} · Valid till{" "}
          {formatDate(endOfDayIST(coupon.expiresOn))}
        </p>

        {state !== "unavailable" && saving !== undefined && saving > 0 && (
          <p className="mt-2 text-sm font-semibold text-ok">
            Saves <span className="num">{formatINR(saving)}</span> on this bag
          </p>
        )}
        {muted && reason && <p className="mt-2 text-sm font-semibold text-hot">{reason}</p>}

        <details className="group mt-2">
          <summary className="inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-4 marker:content-['']">
            <span className="group-open:hidden">View terms</span>
            <span className="hidden group-open:inline">Hide terms</span>
          </summary>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-2">
            {coupon.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>

        {action && <div className="mt-3">{action}</div>}
      </div>
    </article>
  );
}
