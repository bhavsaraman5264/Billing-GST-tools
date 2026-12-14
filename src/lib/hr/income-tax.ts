/**
 * Income tax on salary under the new tax regime, tax year 2026-27 (Income-tax Act, 2025; rates
 * unchanged by Budget 2026). Amounts in paise.
 *   slabs: 0–4 L nil · 4–8 L 5% · 8–12 L 10% · 12–16 L 15% · 16–20 L 20% · 20–24 L 25% · above 30%
 *   standard deduction for salary: ₹75,000
 *   rebate: no tax when total income ≤ ₹12 lakh (up to ₹60,000), with marginal relief above it
 *   surcharge: 10% above ₹50 L, 15% above ₹1 Cr, 25% above ₹2 Cr (new regime cap), with marginal relief
 *   health & education cess: 4% of tax + surcharge
 *   income and tax rounded to the nearest ₹10
 * The old regime and old vs new comparison are in tax-regimes.ts (the CTC calculator needs only
 * this file). When a Budget changes the rules, update both files (a test checks they agree).
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

const L = 100_000 * 100; // ₹1 lakh in paise

export const TAX_YEAR = "2026-27";
export const STANDARD_DEDUCTION: Paise = 75_000 * 100;
export const REBATE_INCOME_LIMIT: Paise = 12 * L;
export const REBATE_MAX: Paise = 60_000 * 100;
export const CESS_BP: Bp = 400;

/** Upper limit of each slab and its rate. */
export const SLABS: readonly { upTo: Paise; rateBp: Bp }[] = [
  { upTo: 4 * L, rateBp: 0 },
  { upTo: 8 * L, rateBp: 500 },
  { upTo: 12 * L, rateBp: 1000 },
  { upTo: 16 * L, rateBp: 1500 },
  { upTo: 20 * L, rateBp: 2000 },
  { upTo: 24 * L, rateBp: 2500 },
  { upTo: Number.POSITIVE_INFINITY, rateBp: 3000 },
];

/** Income above `over` pays `rateBp` surcharge on the tax (highest band first). */
export const SURCHARGE: readonly { over: Paise; rateBp: Bp }[] = [
  { over: 200 * L, rateBp: 2500 },
  { over: 100 * L, rateBp: 1500 },
  { over: 50 * L, rateBp: 1000 },
];

const roundTo10 = (paise: Paise): Paise => roundHalfUp(paise / 1000) * 1000;

/** Tax on income by the slabs alone. */
export function slabTax(income: Paise): Paise {
  let tax = 0;
  let lower = 0;
  for (const { upTo, rateBp } of SLABS) {
    if (income <= lower) break;
    tax += ((Math.min(income, upTo) - lower) * rateBp) / BP_PER_UNIT;
    lower = upTo;
  }
  return roundHalfUp(tax);
}

const surchargeRate = (income: Paise): Bp => SURCHARGE.find((s) => income > s.over)?.rateBp ?? 0;

/** Tax + surcharge, before marginal relief on the surcharge. */
const withSurcharge = (income: Paise, tax: Paise): Paise =>
  tax + roundHalfUp((tax * surchargeRate(income)) / BP_PER_UNIT);

export interface TaxResult {
  /** Total income after rounding to the nearest ₹10. */
  income: Paise;
  slabTax: Paise;
  rebate: Paise;
  surcharge: Paise;
  cess: Paise;
  /** Tax payable for the year, rounded to the nearest ₹10. */
  total: Paise;
}

/** Tax on total (taxable) income under the new regime. */
export function incomeTax(totalIncome: Paise): TaxResult {
  const income = roundTo10(Math.max(0, totalIncome));
  const base = slabTax(income);

  // Rebate, with marginal relief: just above ₹12 lakh, tax can't be more than the income above it.
  let rebate = 0;
  if (income <= REBATE_INCOME_LIMIT) rebate = Math.min(base, REBATE_MAX);
  else rebate = Math.max(0, base - (income - REBATE_INCOME_LIMIT));
  const tax = base - rebate;

  // Surcharge, with marginal relief: tax + surcharge can't rise by more than the income above
  // the threshold that was crossed.
  let taxPlusSurcharge = withSurcharge(income, tax);
  const crossed = SURCHARGE.find((s) => income > s.over);
  if (crossed) {
    const atThreshold = withSurcharge(crossed.over, slabTax(crossed.over));
    taxPlusSurcharge = Math.min(taxPlusSurcharge, atThreshold + (income - crossed.over));
  }
  const surcharge = taxPlusSurcharge - tax;
  const cess = roundHalfUp((taxPlusSurcharge * CESS_BP) / BP_PER_UNIT);
  return {
    income,
    slabTax: base,
    rebate,
    surcharge,
    cess,
    total: roundTo10(taxPlusSurcharge + cess),
  };
}

/** Tax on a year's salary: standard deduction first, then incomeTax(). */
export function salaryTax(grossSalary: Paise): TaxResult {
  return incomeTax(Math.max(0, grossSalary - STANDARD_DEDUCTION));
}
