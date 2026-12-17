import { Truck } from "lucide-react";
import { motion } from "motion/react";
import { formatINR } from "@/lib/money";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";

export function FreeDeliveryMeter({
  subtotal,
  shortfall,
}: {
  subtotal: number;
  shortfall: number;
}) {
  const progress = Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD);
  const unlocked = shortfall === 0;
  return (
    <div className="card flex items-center gap-3 p-3.5">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime"
        aria-hidden="true"
      >
        <Truck className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold" aria-live="polite">
          {unlocked ? (
            <>Free delivery unlocked. Nice set.</>
          ) : (
            <>
              Add <span className="num font-bold">{formatINR(shortfall)}</span> more for free
              delivery
            </>
          )}
        </p>
        <div
          className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-paper-2"
          role="progressbar"
          aria-label="Progress to free delivery"
          aria-valuemin={0}
          aria-valuemax={FREE_DELIVERY_THRESHOLD}
          aria-valuenow={Math.min(subtotal, FREE_DELIVERY_THRESHOLD)}
        >
          <motion.div
            className="h-full bg-ink"
            initial={false}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 30 }}
          />
        </div>
      </div>
    </div>
  );
}
