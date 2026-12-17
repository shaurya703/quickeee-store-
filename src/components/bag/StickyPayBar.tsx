import type { ReactNode } from "react";
import { formatINR } from "@/lib/money";

/** Mobile-only bar pinned to the bottom with the amount and the next step. */
export function StickyPayBar({
  amount,
  caption,
  children,
}: {
  amount: number;
  caption: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0">
          <p className="num text-xl leading-none font-extrabold">{formatINR(amount)}</p>
          <p className="mt-1 truncate text-xs text-muted">{caption}</p>
        </div>
        <div className="ml-auto">{children}</div>
      </div>
    </div>
  );
}
