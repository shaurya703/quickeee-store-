import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import { useToastStore } from "@/store/toast";

/** Toasts live in a polite live region so screen readers hear "Added to bag" etc. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-8"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={cn(
              "pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border-2 border-ink px-4 py-3 font-semibold shadow-[var(--shadow-hard)]",
              t.tone === "error" ? "bg-hot text-white" : "bg-ink text-paper",
            )}
            role={t.tone === "error" ? "alert" : "status"}
          >
            {t.tone === "success" && (
              <span className="size-2.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
            )}
            <span className="flex-1 text-sm">{t.message}</span>
            {t.action && (
              <button
                type="button"
                className="min-h-10 rounded-lg bg-lime px-3 text-sm font-bold text-ink"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
