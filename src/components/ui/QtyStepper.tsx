import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/lib/pricing";

interface QtyStepperProps {
  value: number;
  onChange: (qty: number) => void;
  label: string;
}

export function QtyStepper({ value, onChange, label }: QtyStepperProps) {
  return (
    <fieldset className="inline-flex items-center rounded-xl border-2 border-ink bg-card">
      <legend className="sr-only">Quantity for {label}</legend>
      <button
        type="button"
        className="grid size-10 place-items-center rounded-l-[10px] hover:bg-paper-2 disabled:cursor-not-allowed disabled:text-muted/50"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output
        className="num w-8 text-center font-bold"
        aria-live="polite"
        aria-label={`Quantity ${value}`}
      >
        {value}
      </output>
      <button
        type="button"
        className="grid size-10 place-items-center rounded-r-[10px] hover:bg-paper-2 disabled:cursor-not-allowed disabled:text-muted/50"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </fieldset>
  );
}
