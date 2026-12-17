import { addDays, formatWeekday } from "@/lib/dates";

export interface Slot {
  id: string;
  date: Date;
  dayLabel: string;
  window: string;
}

const WINDOWS = [
  { key: "am", label: "9 am – 12 pm" },
  { key: "pm", label: "12 pm – 4 pm" },
  { key: "eve", label: "4 pm – 8 pm" },
];

/** Delivery slots for the next few days, starting two days out. */
export function upcomingSlots(now = new Date(), days = 4): Slot[] {
  const slots: Slot[] = [];
  for (let d = 2; d < 2 + days; d++) {
    const date = addDays(now, d);
    const iso = date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const dayLabel = formatWeekday(date);
    for (const w of WINDOWS) slots.push({ id: `${iso}|${w.key}`, date, dayLabel, window: w.label });
  }
  return slots;
}
