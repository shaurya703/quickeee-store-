import { CircleX, LoaderCircle } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { formatINR } from "@/lib/money";

export type PayStatus =
  | { kind: "idle" }
  | { kind: "processing"; label: string; amount: number }
  | { kind: "failed"; message: string; label: string }
  | { kind: "placed" };

/**
 * Processing and failure states. While processing the sheet is locked:
 * no close button, Esc and backdrop clicks do nothing, and the page behind is inert.
 */
export function PaymentStatusSheet({
  status,
  onRetry,
  onChangeMethod,
}: {
  status: PayStatus;
  onRetry: () => void;
  onChangeMethod: () => void;
}) {
  const open = status.kind === "processing" || status.kind === "failed" || status.kind === "placed";
  const processing = status.kind === "processing" || status.kind === "placed";

  return (
    <Sheet
      open={open}
      onClose={onChangeMethod}
      locked={processing}
      title={status.kind === "failed" ? "Payment failed" : "Processing payment"}
    >
      {processing && (
        <div role="status" aria-live="polite" className="py-4 text-center">
          <LoaderCircle
            className="mx-auto size-12 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          {status.kind === "processing" ? (
            <>
              <p className="mt-4 text-lg font-bold">
                Paying <span className="num">{formatINR(status.amount)}</span>
              </p>
              <p className="mt-1 text-sm text-ink-2">{status.label}</p>
            </>
          ) : (
            <p className="mt-4 text-lg font-bold">Order placed. Opening your receipt…</p>
          )}
          <p className="mt-4 text-sm text-muted">Please don't close or refresh this page.</p>
        </div>
      )}
      {status.kind === "failed" && (
        <div role="alert">
          <div className="flex gap-3">
            <CircleX className="size-8 shrink-0 text-hot" aria-hidden="true" />
            <div>
              <p className="font-bold">{status.message}</p>
              <p className="mt-1 text-sm text-ink-2">
                Tried with {status.label}. Your bag is still here.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={onRetry}>
              Try again
            </button>
            <button type="button" className="btn-ghost" onClick={onChangeMethod}>
              Use another method
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
