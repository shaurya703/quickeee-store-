import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface RadioChipProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** A real radio input dressed as a chip, so arrow keys and screen readers work as expected. */
export function RadioChip({
  name,
  value,
  checked,
  onChange,
  children,
  disabled,
  className,
}: RadioChipProps) {
  return (
    <label className="relative">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        className={cn(
          "chip cursor-pointer peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
          className,
        )}
      >
        {children}
      </span>
    </label>
  );
}
