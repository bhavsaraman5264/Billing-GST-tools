/**
 * Old tax regime and old vs new comparison, tax year 2026-27 (rules in income-tax.ts).
 * Old regime (chosen by the taxpayer; unchanged by Budget 2026):
 *   slabs: nil up to ₹2.5 L (₹3 L at 60–79, ₹5 L at 80+) · to 5 L 5% · to 10 L 20% · above 30%
 *   standard deduction for salary: ₹50,000; rebate: up to ₹12,500 when income ≤ ₹5 lakh
 *   (no marginal relief); surcharge as the new regime plus 37% above ₹5 Cr; deductions allowed.
 * Amounts in paise.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";
import type { TaxResult } from "./income-tax";

// The new-regime numbers are repeated from income-tax.ts on purpose: importing them would put
// income-tax.ts in a chunk of its own and push the CTC page over its 20 KB budget. A test checks
// that taxWith(NEW_REGIME) and incomeTax() agree, so a Budget change must update both files.
const L = 100_000 * 100; // ₹1 lakh in paise
const CESS_BP: Bp = 400;
const STANDARD_DEDUCTION: Paise = 75_000 * 100;
const SURCHARGE = [
  { over: 200 * L, rateBp: 2500 },
  { over: 100 * L, rateBp: 1500 },
  { over: 50 * L, rateBp: 1000 },
] as const;

type Slabs = readonly { upTo: Paise; rateBp: Bp }[];

export interface RegimeRules {
  slabs: Slabs;
  rebateIncomeLimit: Paise;
  rebateMax: Paise;
  /** New regime: just above the limit, tax can't exceed the income above it. */
  rebateMarginalRelief: boolean;
  surcharge: readonly { over: Paise; rateBp: Bp }[];
}

/** The new regime as rules (same numbers as income-tax.ts, which the CTC calculator uses). */
export const NEW_REGIME: RegimeRules = {
  slabs: [
    { upTo: 4 * L, rateBp: 0 },
    { upTo: 8 * L, rateBp: 500 },
    { upTo: 12 * L, rateBp: 1000 },
    { upTo: 16 * L, rateBp: 1500 },
    { upTo: 20 * L, rateBp: 2000 },
    { upTo: 24 * L, rateBp: 2500 },
    { upTo: Number.POSITIVE_INFINITY, rateBp: 3000 },
  ],
  rebateIncomeLimit: 12 * L,
  rebateMax: 60_000 * 100,
  rebateMarginalRelief: true,
  surcharge: SURCHARGE,
};

export type AgeGroup = "below60" | "60to79" | "80plus";

export const OLD_STANDARD_DEDUCTION: Paise = 50_000 * 100;

/** Old regime: income up to this is tax-free, by age. */
export const OLD_EXEMPT: Record<AgeGroup, Paise> = {
  below60: 2.5 * L,
  "60to79": 3 * L,
  "80plus": 5 * L,
};

export function oldRegime(age: AgeGroup): RegimeRules {
  return {
    slabs: [
      { upTo: OLD_EXEMPT[age], rateBp: 0 },
      { upTo: 5 * L, rateBp: 500 },
      { upTo: 10 * L, rateBp: 2000 },
      { upTo: Number.POSITIVE_INFINITY, rateBp: 3000 },
    ],
    rebateIncomeLimit: 5 * L,
    rebateMax: 12_500 * 100,
    rebateMarginalRelief: false,
    surcharge: [{ over: 500 * L, rateBp: 3700 }, ...SURCHARGE],
  };
}

const roundTo10 = (paise: Paise): Paise => roundHalfUp(paise / 1000) * 1000;

function slabTaxWith(income: Paise, slabs: Slabs): Paise {
  let tax = 0;
  let lower = 0;
  for (const { upTo, rateBp } of slabs) {
    if (income <= lower) break;
    tax += ((Math.min(income, upTo) - lower) * rateBp) / BP_PER_UNIT;
    lower = upTo;
  }
  return roundHalfUp(tax);
}

/**
 * incomeTax() of income-tax.ts for any regime's rules (a test checks both agree on the new
 * regime): slabs, rebate, surcharge with marginal relief, 4% cess, rounding to ₹10.
 */
export function taxWith(totalIncome: Paise, rules: RegimeRules): TaxResult {
  const income = roundTo10(Math.max(0, totalIncome));
  const base = slabTaxWith(income, rules.slabs);
  let rebate = 0;
  if (income <= rules.rebateIncomeLimit) rebate = Math.min(base, rules.rebateMax);
  else if (rules.rebateMarginalRelief)
    rebate = Math.max(0, base - (income - rules.rebateIncomeLimit));
  const tax = base - rebate;
  const rate = (at: Paise): Bp => rules.surcharge.find((s) => at > s.over)?.rateBp ?? 0;
  const withSurcharge = (at: Paise, t: Paise): Paise =>
    t + roundHalfUp((t * rate(at)) / BP_PER_UNIT);
  let taxPlusSurcharge = withSurcharge(income, tax);
  const crossed = rules.surcharge.find((s) => income > s.over);
  if (crossed) {
    const atThreshold = withSurcharge(crossed.over, slabTaxWith(crossed.over, rules.slabs));
    taxPlusSurcharge = Math.min(taxPlusSurcharge, atThreshold + (income - crossed.over));
  }
  const cess = roundHalfUp((taxPlusSurcharge * CESS_BP) / BP_PER_UNIT);
  return {
    income,
    slabTax: base,
    rebate,
    surcharge: taxPlusSurcharge - tax,
    cess,
    total: roundTo10(taxPlusSurcharge + cess),
  };
}

/** Yearly caps of the old-regime deductions the calculator asks for. */
export const DEDUCTION_CAPS = {
  /** 80C: PPF, EPF, LIC, ELSS, home-loan principal, children's tuition fees. */
  sec80c: 1.5 * L,
  /** 80CCD(1B): own NPS, over and above 80C. */
  nps: 50_000 * 100,
  /** Interest on a loan for a self-occupied house. */
  homeLoan: 2 * L,
  /** 80D: health insurance, self and parents (the largest possible: both senior citizens). */
  sec80d: 1 * L,
} as const;

export interface TaxInput {
  /** Yearly income from all sources, before any deduction. */
  income: Paise;
  /** Gets the standard deduction and can claim HRA. */
  salaried: boolean;
  age: AgeGroup;
  /** Old regime only. */
  hraExempt: Paise;
  sec80c: Paise;
  sec80d: Paise;
  nps: Paise;
  homeLoan: Paise;
  /** Other deductions (80G donations, 80E education-loan interest…), not capped here. */
  other: Paise;
}

export interface RegimeOutcome {
  deductions: Paise;
  taxable: Paise;
  tax: TaxResult;
}

export interface RegimeComparison {
  newRegime: RegimeOutcome;
  oldRegime: RegimeOutcome;
  better: "new" | "old" | "same";
  /** How much less the better regime costs. */
  saving: Paise;
}

const nonNeg = (p: Paise) => Math.max(0, p);

function outcome(income: Paise, deductions: Paise, rules: RegimeRules): RegimeOutcome {
  const used = Math.min(nonNeg(income), deductions);
  const taxable = nonNeg(income) - used;
  return { deductions: used, taxable, tax: taxWith(taxable, rules) };
}

/** Tax under both regimes for the same income, and which one is cheaper. */
export function compareRegimes(input: TaxInput): RegimeComparison {
  const newDeductions = input.salaried ? STANDARD_DEDUCTION : 0;
  const oldDeductions =
    (input.salaried ? OLD_STANDARD_DEDUCTION + nonNeg(input.hraExempt) : 0) +
    Math.min(nonNeg(input.sec80c), DEDUCTION_CAPS.sec80c) +
    Math.min(nonNeg(input.sec80d), DEDUCTION_CAPS.sec80d) +
    Math.min(nonNeg(input.nps), DEDUCTION_CAPS.nps) +
    Math.min(nonNeg(input.homeLoan), DEDUCTION_CAPS.homeLoan) +
    nonNeg(input.other);
  const newRegime = outcome(input.income, newDeductions, NEW_REGIME);
  const oldRegimeResult = outcome(input.income, oldDeductions, oldRegime(input.age));
  const diff = oldRegimeResult.tax.total - newRegime.tax.total;
  return {
    newRegime,
    oldRegime: oldRegimeResult,
    better: diff > 0 ? "new" : diff < 0 ? "old" : "same",
    saving: Math.abs(diff),
  };
}
