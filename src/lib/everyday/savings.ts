/**
 * Savings and investment growth: SIP, lump sum, FD, RD and PPF. Amounts in paise, rates in
 * basis points a year. These are estimates: market returns vary, and banks round interest
 * their own way, so the bank's figure can differ by a few rupees.
 *   SIP: each instalment is invested at the start of the month and grows at rate ÷ 12 a month
 *        (the method most fund-house calculators use); optional yearly step-up.
 *   Lump sum: compounded yearly.
 *   FD: compounded monthly, quarterly (most banks), half-yearly or yearly; or simple interest
 *       paid out. Part of a period is counted as a fraction.
 *   RD: monthly deposits, interest compounded quarterly (Indian bank method):
 *       maturity = Σ deposit × (1 + r/4)^(months left ÷ 3)
 *   PPF: deposit at the start of the year (by 5 April), interest credited yearly.
 *        Rate 7.1% (government sets it each quarter; unchanged since April 2020).
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export const PPF_RATE_BP: Bp = 710;
export const PPF_MIN: Paise = 500 * 100;
export const PPF_MAX: Paise = 150_000 * 100;
export const PPF_YEARS = 15;
export const MAX_YEARS = 50;

export interface GrowthRow {
  year: number;
  /** Put in during the year. */
  deposit: Paise;
  /** Put in so far. */
  invested: Paise;
  /** Interest or gains so far. */
  gains: Paise;
  /** Value at the end of the year. */
  value: Paise;
}

export interface GrowthResult {
  invested: Paise;
  gains: Paise;
  value: Paise;
  rows: GrowthRow[];
}

function result(rows: GrowthRow[]): GrowthResult {
  const last = rows.at(-1);
  return {
    invested: last?.invested ?? 0,
    gains: last?.gains ?? 0,
    value: last?.value ?? 0,
    rows,
  };
}

const rate = (bp: Bp) => Math.max(0, bp) / BP_PER_UNIT;

function checkYears(years: number): void {
  if (!Number.isInteger(years) || years < 1 || years > MAX_YEARS)
    throw new RangeError(`years must be 1–${MAX_YEARS}`);
}

/** Monthly SIP; `stepUpBp` raises the instalment every year (1000 = +10%). */
export function sip(monthly: Paise, yearlyBp: Bp, years: number, stepUpBp: Bp = 0): GrowthResult {
  checkYears(years);
  const i = rate(yearlyBp) / 12;
  let amount = Math.max(0, monthly);
  let value = 0;
  let invested = 0;
  const rows: GrowthRow[] = [];
  for (let year = 1; year <= years; year++) {
    const instalment = roundHalfUp(amount);
    for (let m = 0; m < 12; m++) value = (value + instalment) * (1 + i);
    invested += instalment * 12;
    const v = roundHalfUp(value);
    rows.push({ year, deposit: instalment * 12, invested, gains: v - invested, value: v });
    amount *= 1 + rate(stepUpBp);
  }
  return result(rows);
}

/** One-time investment compounded yearly. */
export function lumpSum(principal: Paise, yearlyBp: Bp, years: number): GrowthResult {
  checkYears(years);
  const p = Math.max(0, principal);
  const rows: GrowthRow[] = [];
  for (let year = 1; year <= years; year++) {
    const value = roundHalfUp(p * (1 + rate(yearlyBp)) ** year);
    rows.push({ year, deposit: year === 1 ? p : 0, invested: p, gains: value - p, value });
  }
  return result(rows);
}

export type Compounding = "monthly" | "quarterly" | "half" | "yearly" | "simple";
const PER_YEAR: Record<Exclude<Compounding, "simple">, number> = {
  monthly: 12,
  quarterly: 4,
  half: 2,
  yearly: 1,
};

/** Value of a deposit after `months`. */
function fdValue(p: Paise, yearlyBp: Bp, months: number, how: Compounding): number {
  const r = rate(yearlyBp);
  if (how === "simple") return p * (1 + (r * months) / 12);
  const n = PER_YEAR[how];
  return p * (1 + r / n) ** ((n * months) / 12);
}

/** Fixed deposit for 1–600 months; one row per year (the last may be part of a year). */
export function fixedDeposit(
  principal: Paise,
  yearlyBp: Bp,
  months: number,
  how: Compounding,
): GrowthResult {
  if (!Number.isInteger(months) || months < 1 || months > MAX_YEARS * 12)
    throw new RangeError("months must be 1–600");
  const p = Math.max(0, principal);
  const rows: GrowthRow[] = [];
  for (let m = 12; m < months + 12; m += 12) {
    const at = Math.min(m, months);
    const value = roundHalfUp(fdValue(p, yearlyBp, at, how));
    rows.push({
      year: rows.length + 1,
      deposit: m === 12 ? p : 0,
      invested: p,
      gains: value - p,
      value,
    });
  }
  return result(rows);
}

/** Recurring deposit: `monthly` paid at the start of each month for `months` months. */
export function recurringDeposit(monthly: Paise, yearlyBp: Bp, months: number): GrowthResult {
  if (!Number.isInteger(months) || months < 1 || months > MAX_YEARS * 12)
    throw new RangeError("months must be 1–600");
  const q = rate(yearlyBp) / 4;
  const d = Math.max(0, monthly);
  // Value at month `at` of the deposits made so far.
  const valueAt = (at: number) => {
    let v = 0;
    for (let k = 0; k < at; k++) v += d * (1 + q) ** ((at - k) / 3);
    return v;
  };
  const rows: GrowthRow[] = [];
  for (let m = 12; m < months + 12; m += 12) {
    const at = Math.min(m, months);
    const value = roundHalfUp(valueAt(at));
    const invested = d * at;
    const before = rows.at(-1)?.invested ?? 0;
    rows.push({
      year: rows.length + 1,
      deposit: invested - before,
      invested,
      gains: value - invested,
      value,
    });
  }
  return result(rows);
}

/** PPF: the same deposit every year, interest credited yearly (rounded to the rupee). */
export function ppf(yearly: Paise, yearlyBp: Bp = PPF_RATE_BP, years = PPF_YEARS): GrowthResult {
  checkYears(years);
  const d = Math.min(Math.max(0, yearly), PPF_MAX);
  let value = 0;
  const rows: GrowthRow[] = [];
  for (let year = 1; year <= years; year++) {
    value += d;
    value += roundHalfUp((value * rate(yearlyBp)) / 100) * 100;
    rows.push({ year, deposit: d, invested: d * year, gains: value - d * year, value });
  }
  return result(rows);
}
