import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Prevent closing (e.g. while a payment is processing). */
  locked?: boolean;
  className?: string;
}

/**
 * Bottom sheet on phones, centred dialog on larger screens.
 * Built on the native <dialog>, which gives focus trapping, Esc and inert background for free.
 */
export function Sheet({ open, onClose, title, children, locked, className }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget && !locked) onClose();
      }}
      onKeyDown={undefined}
      className={cn(
        "m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl border-2 border-b-0 border-ink bg-card p-0 text-ink",
        "sm:m-auto sm:max-w-lg sm:rounded-3xl sm:border-b-2 sm:shadow-[var(--shadow-hard)]",
        "backdrop:bg-ink/50",
        className,
      )}
    >
      {open && (
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="label-type text-3xl">{title}</h2>
            {!locked && (
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost size-11 shrink-0 px-0"
                aria-label="Close"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
