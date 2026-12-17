import { useMemo } from "react";
import { RadioChip } from "@/components/ui/RadioChip";
import { type Slot, upcomingSlots } from "@/features/checkout/slots";

/** Delivery day + time window. Returns the chosen slot to the parent through `onChange`. */
export function SlotPicker({ value, onChange }: { value: Slot; onChange: (slot: Slot) => void }) {
  const slots = useMemo(() => upcomingSlots(), []);
  const days = [...new Set(slots.map((s) => s.dayLabel))];
  const dayLabel = value.dayLabel;

  return (
    <section aria-labelledby="slot-heading" className="card bg-card p-4 sm:p-5">
      <h2 id="slot-heading" className="label-type text-3xl">
        <span className="num mr-2 text-base text-muted">02</span>Delivery slot
      </h2>
      <fieldset className="mt-3">
        <legend className="field-label">Day</legend>
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {days.map((day) => (
            <RadioChip
              key={day}
              name="slot-day"
              value={day}
              checked={day === dayLabel}
              onChange={() => {
                const sameWindow = slots.find(
                  (s) => s.dayLabel === day && s.window === value.window,
                );
                const first = slots.find((s) => s.dayLabel === day);
                const next = sameWindow ?? first;
                if (next) onChange(next);
              }}
            >
              {day}
            </RadioChip>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-3">
        <legend className="field-label">Time</legend>
        <div className="flex flex-wrap gap-2">
          {slots
            .filter((s) => s.dayLabel === dayLabel)
            .map((s) => (
              <RadioChip
                key={s.id}
                name="slot-window"
                value={s.id}
                checked={s.id === value.id}
                onChange={() => onChange(s)}
              >
                {s.window}
              </RadioChip>
            ))}
        </div>
      </fieldset>
    </section>
  );
}
