/** Picks black or white text for a hex background using WCAG relative luminance. */
export function readableOn(hex: string): "#121212" | "#ffffff" {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? [...m].map((c) => c + c).join("") : m;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Contrast against white vs. against near-black; pick the larger.
  const vsWhite = 1.05 / (luminance + 0.05);
  const vsInk = (luminance + 0.05) / 0.057;
  return vsWhite >= vsInk ? "#ffffff" : "#121212";
}
