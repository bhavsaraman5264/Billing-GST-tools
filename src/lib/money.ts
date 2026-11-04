/**
 * Money helpers. All amounts in logic are integer paise; all percentages are basis points.
 */

/** Integer amount in paise: 12345 = ₹123.45. */
export type Paise = number;

/** Basis points: 1800 = 18%, 25 = 0.25%. */
export type Bp = number;

export const BP_PER_UNIT = 10_000;

/**
 * Rounds half away from zero (2.5 → 3, -2.5 → -3).
 * A tiny epsilon absorbs binary float noise such as 12344.999999999998.
 */
export function roundHalfUp(value: number): number {
  const sign = value < 0 ? -1 : 1;
  return sign * Math.floor(Math.abs(value) + 0.5 + 1e-9);
}

/** Applies a basis-point rate to an amount and rounds to whole paise. */
export function applyBp(amount: Paise, rateBp: Bp): Paise {
  return roundHalfUp((amount * rateBp) / BP_PER_UNIT);
}

/** Converts user input in rupees ("123.45", 123.45) to paise. Returns null for invalid input. */
export function rupeesToPaise(input: string | number): Paise | null {
  const text = typeof input === "number" ? String(input) : input.trim().replace(/[,₹\s]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return roundHalfUp(Number(text) * 100);
}

/** Converts a percentage ("18", 0.25) to basis points. Returns null for invalid input. */
export function percentToBp(input: string | number): Bp | null {
  const text = typeof input === "number" ? String(input) : input.replace(/[%\s]/g, "");
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  return roundHalfUp(Number(text) * 100);
}

/** Paise → plain decimal string with 2 places, no grouping: 12345 → "123.45". */
export function paiseToDecimal(amount: Paise): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Paise → "₹1,23,456.78" (Indian digit grouping). */
export function formatInr(amount: Paise): string {
  return inrFormatter.format(amount / 100);
}

/** Basis points → "18%" / "0.25%". */
export function formatBp(rateBp: Bp): string {
  return `${rateBp / 100}%`;
}
