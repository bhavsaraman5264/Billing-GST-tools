/**
 * Profit margin and markup. Amounts in paise, rates in basis points (see money.ts).
 *   margin = profit ÷ selling price      (share of the price that is profit)
 *   markup = profit ÷ cost               (how much was added on top of cost)
 * Works on prices before GST: GST is collected for the government, not profit.
 */
import { applyBp, BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export interface MarginResult {
  cost: Paise;
  price: Paise;
  profit: Paise;
  /** null when the price is 0. */
  marginBp: Bp | null;
  /** null when the cost is 0. */
  markupBp: Bp | null;
}

const ratio = (part: Paise, whole: Paise): Bp | null =>
  whole === 0 ? null : roundHalfUp((part * BP_PER_UNIT) / whole);

/** Profit, margin and markup from what you pay and what you sell for. */
export function fromCostAndPrice(cost: Paise, price: Paise): MarginResult {
  const profit = price - cost;
  return { cost, price, profit, marginBp: ratio(profit, price), markupBp: ratio(profit, cost) };
}

/** Selling price that gives a wanted margin. null when the margin is 100% or more (impossible). */
export function priceForMargin(cost: Paise, marginBp: Bp): Paise | null {
  if (marginBp >= BP_PER_UNIT) return null;
  return roundHalfUp((cost * BP_PER_UNIT) / (BP_PER_UNIT - marginBp));
}

/** Selling price after adding a markup to the cost. */
export function priceForMarkup(cost: Paise, markupBp: Bp): Paise {
  return cost + applyBp(cost, markupBp);
}

/** Price including GST at a rate (for showing what the customer pays). */
export function withGst(price: Paise, gstBp: Bp): Paise {
  return price + applyBp(price, gstBp);
}
