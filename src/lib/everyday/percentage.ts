/**
 * Everyday percentages: marks, price rises, discounts, salary hikes. Plain numbers (not only
 * money), so results are rounded to `PLACES` decimals for display. For money with GST use the
 * GST calculator; for shop discounts the discount calculator.
 */

export const PLACES = 4;

export type PercentMode = "of" | "whatPercent" | "change" | "apply";

export interface PercentResult {
  /** The main answer. */
  value: number;
  /** For "apply": the amount added or taken off. For "change": the difference. */
  difference?: number;
}

const round = (x: number) => {
  const f = 10 ** PLACES;
  return Math.round((x + Number.EPSILON) * f) / f;
};

/**
 * of:          a% of b               (15% of 2,000 = 300)
 * whatPercent: a is what % of b      (300 of 2,000 = 15%)
 * change:      % change from a to b  (2,000 → 2,300 = +15%)
 * apply:       b increased by a%     (2,000 + 15% = 2,300; a negative a decreases)
 * Returns null when the answer is undefined (dividing by zero) or an input is not a number.
 */
export function percent(mode: PercentMode, a: number, b: number): PercentResult | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  switch (mode) {
    case "of":
      return { value: round((a * b) / 100) };
    case "whatPercent":
      return b === 0 ? null : { value: round((a / b) * 100) };
    case "change":
      return a === 0
        ? null
        : { value: round(((b - a) / Math.abs(a)) * 100), difference: round(b - a) };
    case "apply": {
      const diff = (b * a) / 100;
      return { value: round(b + diff), difference: round(diff) };
    }
  }
}
