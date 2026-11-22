/**
 * Loan EMI on a reducing balance (how banks and NBFCs calculate business and personal loans):
 *   EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1),  r = yearly rate ÷ 12,  n = months
 * Amounts in paise, rate in basis points. Each month's interest is rounded to the paisa and the
 * last EMI absorbs the rounding, so the balance ends at exactly zero.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export const MAX_MONTHS = 600; // 50 years

export interface EmiRow {
  month: number;
  opening: Paise;
  emi: Paise;
  interest: Paise;
  principal: Paise;
  closing: Paise;
}

export interface EmiResult {
  emi: Paise;
  totalInterest: Paise;
  totalPaid: Paise;
  rows: EmiRow[];
}

/** Monthly instalment. 0% interest = the loan split evenly. */
export function emiAmount(principal: Paise, yearlyRateBp: Bp, months: number): Paise {
  if (principal <= 0 || months <= 0) return 0;
  const r = yearlyRateBp / BP_PER_UNIT / 12;
  if (r === 0) return roundHalfUp(principal / months);
  const f = (1 + r) ** months;
  return roundHalfUp((principal * r * f) / (f - 1));
}

/** Month-by-month schedule. Throws for months outside 1–600. */
export function emiSchedule(principal: Paise, yearlyRateBp: Bp, months: number): EmiResult {
  if (!Number.isInteger(months) || months < 1 || months > MAX_MONTHS)
    throw new RangeError(`months must be 1–${MAX_MONTHS}`);
  const emi = emiAmount(principal, yearlyRateBp, months);
  const r = yearlyRateBp / BP_PER_UNIT / 12;
  const rows: EmiRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  for (let month = 1; month <= months && balance > 0; month++) {
    const interest = roundHalfUp(balance * r);
    const last = month === months;
    const pay = last ? balance + interest : Math.min(emi, balance + interest);
    const principalPart = pay - interest;
    rows.push({
      month,
      opening: balance,
      emi: pay,
      interest,
      principal: principalPart,
      closing: balance - principalPart,
    });
    balance -= principalPart;
    totalInterest += interest;
    totalPaid += pay;
  }
  return { emi, totalInterest, totalPaid, rows };
}

export interface EmiYear {
  year: number;
  principal: Paise;
  interest: Paise;
  closing: Paise;
}

/** Year-wise totals of a schedule (year 1 = the first 12 EMIs). */
export function emiByYear(rows: EmiRow[]): EmiYear[] {
  const years: EmiYear[] = [];
  for (const row of rows) {
    const year = Math.ceil(row.month / 12);
    const y =
      years[year - 1] ?? (years[year - 1] = { year, principal: 0, interest: 0, closing: 0 });
    y.principal += row.principal;
    y.interest += row.interest;
    y.closing = row.closing;
  }
  return years;
}
