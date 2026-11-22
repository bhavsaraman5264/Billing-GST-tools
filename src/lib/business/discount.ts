/**
 * Discounts, including chained ones ("10+5%" = 10% off, then 5% off the reduced price).
 * Amounts in paise, rates in basis points. Each step is rounded to the paisa, as a bill would.
 */
import { applyBp, BP_PER_UNIT, percentToBp, roundHalfUp, type Bp, type Paise } from "../money";

/** At most this many discounts in a chain ("10+5+2"). */
export const MAX_DISCOUNTS = 5;

/**
 * Reads "10", "10%", "10+5", "12.5 + 2.5%" into basis points. Empty text = no discount ([]).
 * null when anything is not a percentage between 0 and 100, or there are too many.
 */
export function parseDiscounts(text: string): Bp[] | null {
  const trimmed = text.trim();
  if (trimmed === "") return [];
  const parts = trimmed.split("+").map((p) => p.trim());
  if (parts.length > MAX_DISCOUNTS) return null;
  const out: Bp[] = [];
  for (const p of parts) {
    const bp = percentToBp(p);
    if (bp === null || bp > BP_PER_UNIT) return null;
    out.push(bp);
  }
  return out;
}

export interface DiscountStep {
  discountBp: Bp;
  before: Paise;
  off: Paise;
  after: Paise;
}

export interface DiscountResult {
  price: Paise;
  final: Paise;
  saved: Paise;
  /** One discount that would give the same final price. */
  effectiveBp: Bp;
  steps: DiscountStep[];
}

export function applyDiscounts(price: Paise, discounts: Bp[]): DiscountResult {
  const steps: DiscountStep[] = [];
  let current = price;
  for (const d of discounts) {
    const off = applyBp(current, d);
    steps.push({ discountBp: d, before: current, off, after: current - off });
    current -= off;
  }
  const saved = price - current;
  return {
    price,
    final: current,
    saved,
    effectiveBp: price === 0 ? 0 : roundHalfUp((saved * BP_PER_UNIT) / price),
    steps,
  };
}

/** The discount % between a marked price and a sale price. null when it isn't a discount. */
export function discountBetween(price: Paise, sale: Paise): Bp | null {
  if (price <= 0 || sale < 0 || sale > price) return null;
  return roundHalfUp(((price - sale) * BP_PER_UNIT) / price);
}
