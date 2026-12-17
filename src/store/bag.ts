import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  type BagLine,
  computeTotals,
  evaluateCoupon,
  findCoupon,
  lineIdFor,
  MAX_QTY,
  priceLines,
} from "@/lib/pricing";
import { couponCodeSchema, firstError } from "@/lib/validation";

interface RemovedLine {
  line: BagLine;
  index: number;
}

export type ApplyCouponResult = { ok: true; code: string } | { ok: false; message: string };

interface BagState {
  lines: BagLine[];
  couponCode: string | null;
  /** The last removed line, kept in memory (not persisted) for "Undo". */
  lastRemoved: RemovedLine | null;

  add: (productId: string, sizeId: string, flavour: string | null, qty?: number) => void;
  setQty: (lineId: string, qty: number) => void;
  changeVariant: (lineId: string, sizeId: string, flavour: string | null) => void;
  remove: (lineId: string) => void;
  undoRemove: () => void;
  applyCoupon: (code: string, now?: Date) => ApplyCouponResult;
  removeCoupon: () => void;
  clear: () => void;
}

const clampQty = (qty: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(qty)));

export const useBagStore = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      lastRemoved: null,

      add: (productId, sizeId, flavour, qty = 1) =>
        set((state) => {
          const lineId = lineIdFor(productId, sizeId, flavour);
          const existing = state.lines.find((l) => l.lineId === lineId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.lineId === lineId ? { ...l, qty: clampQty(l.qty + qty) } : l,
              ),
            };
          }
          return {
            lines: [...state.lines, { lineId, productId, sizeId, flavour, qty: clampQty(qty) }],
          };
        }),

      setQty: (lineId, qty) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.lineId === lineId ? { ...l, qty: clampQty(qty) } : l)),
        })),

      changeVariant: (lineId, sizeId, flavour) =>
        set((state) => {
          const current = state.lines.find((l) => l.lineId === lineId);
          if (!current) return state;
          const nextId = lineIdFor(current.productId, sizeId, flavour);
          if (nextId === lineId) return state;
          const clash = state.lines.find((l) => l.lineId === nextId);
          if (clash) {
            // Same product and variant already in the bag: merge the two rows.
            return {
              lines: state.lines
                .filter((l) => l.lineId !== lineId)
                .map((l) =>
                  l.lineId === nextId ? { ...l, qty: clampQty(l.qty + current.qty) } : l,
                ),
            };
          }
          return {
            lines: state.lines.map((l) =>
              l.lineId === lineId ? { ...l, lineId: nextId, sizeId, flavour } : l,
            ),
          };
        }),

      remove: (lineId) =>
        set((state) => {
          const index = state.lines.findIndex((l) => l.lineId === lineId);
          const line = state.lines[index];
          if (!line) return state;
          return {
            lines: state.lines.filter((l) => l.lineId !== lineId),
            lastRemoved: { line, index },
          };
        }),

      undoRemove: () =>
        set((state) => {
          if (!state.lastRemoved) return state;
          const { line, index } = state.lastRemoved;
          if (state.lines.some((l) => l.lineId === line.lineId)) return { lastRemoved: null };
          const lines = [...state.lines];
          lines.splice(Math.min(index, lines.length), 0, line);
          return { lines, lastRemoved: null };
        }),

      applyCoupon: (code, now = new Date()) => {
        const formatError = firstError(couponCodeSchema, code);
        if (formatError) return { ok: false, message: formatError };
        const coupon = findCoupon(code);
        if (!coupon) {
          return {
            ok: false,
            message: `We couldn't find a coupon called ${code.trim().toUpperCase()}`,
          };
        }
        const evaluation = evaluateCoupon(coupon, priceLines(get().lines), now);
        if (evaluation.status === "unavailable") {
          return { ok: false, message: `${coupon.code}: ${evaluation.message}` };
        }
        set({ couponCode: coupon.code });
        return { ok: true, code: coupon.code };
      },

      removeCoupon: () => set({ couponCode: null }),

      clear: () => set({ lines: [], couponCode: null, lastRemoved: null }),
    }),
    {
      name: "stacklab:bag",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines, couponCode: state.couponCode }),
    },
  ),
);

/** Live totals for the current bag. Every screen uses this, so they can't drift apart. */
export function useTotals() {
  const lines = useBagStore((s) => s.lines);
  const couponCode = useBagStore((s) => s.couponCode);
  return useMemo(() => computeTotals(lines, couponCode, new Date()), [lines, couponCode]);
}

/**
 * When a coupon is saved but the bag no longer qualifies (e.g. a quantity went down),
 * we keep the code and explain why it isn't applied instead of silently dropping it.
 */
export function useCouponIssue() {
  const lines = useBagStore((s) => s.lines);
  const couponCode = useBagStore((s) => s.couponCode);
  return useMemo(() => {
    const coupon = couponCode ? findCoupon(couponCode) : undefined;
    if (!coupon) return null;
    const evaluation = evaluateCoupon(coupon, priceLines(lines), new Date());
    return evaluation.status === "unavailable" ? evaluation : null;
  }, [lines, couponCode]);
}

export const useBagCount = () => useBagStore((s) => s.lines.reduce((n, l) => n + l.qty, 0));
