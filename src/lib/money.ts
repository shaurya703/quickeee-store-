const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** Formats whole rupees in the Indian system: 1299 → "₹1,299", 124999 → "₹1,24,999". */
export function formatINR(rupees: number): string {
  return inr.format(Math.round(rupees));
}

/** Discount percentage from MRP to selling price, rounded down so we never over-promise. */
export function discountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.floor(((mrp - price) / mrp) * 100);
}
