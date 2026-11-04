import { applyBp, BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

/** GST 2.0 slabs in basis points: 0%, 0.25%, 3%, 5%, 18%, 40%. */
export const GST_SLABS_BP = [0, 25, 300, 500, 1800, 4000] as const satisfies readonly Bp[];

export type GstMode = "exclusive" | "inclusive";

export interface GstBreakup {
  base: Paise;
  cgst: Paise;
  sgst: Paise;
  igst: Paise;
  tax: Paise;
  total: Paise;
}

export interface GstInput {
  amount: Paise;
  rateBp: Bp;
  /** "exclusive": amount is before tax (add GST). "inclusive": amount already contains GST. */
  mode: GstMode;
  interState: boolean;
}

/**
 * GST calculator.
 * - Exclusive: CGST and SGST are each rounded from the base (same rule as invoices).
 * - Inclusive: base is backed out, and tax is the exact remainder, so base + tax always equals
 *   the amount entered. Any odd paisa goes to CGST.
 */
export function calcGst({ amount, rateBp, mode, interState }: GstInput): GstBreakup {
  if (mode === "exclusive") {
    const base = amount;
    if (interState) {
      const igst = applyBp(base, rateBp);
      return { base, cgst: 0, sgst: 0, igst, tax: igst, total: base + igst };
    }
    const half = applyBp(base, rateBp / 2);
    return { base, cgst: half, sgst: half, igst: 0, tax: half * 2, total: base + half * 2 };
  }

  const total = amount;
  const base = roundHalfUp((total * BP_PER_UNIT) / (BP_PER_UNIT + rateBp));
  const tax = total - base;
  if (interState) return { base, cgst: 0, sgst: 0, igst: tax, tax, total };
  const sgst = Math.trunc(tax / 2);
  return { base, cgst: tax - sgst, sgst, igst: 0, tax, total };
}
