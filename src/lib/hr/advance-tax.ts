/**
 * Advance tax schedule and interest for deferment, Income-tax Act, 2025 (from 1 April 2026):
 * sections 403–408 (old 207–211) and 425 (old 234C). Rates unchanged from the 1961 Act.
 *   - Payable when the year's tax, after TDS/TCS, is ₹10,000 or more.
 *   - Due by 15 June 15%, 15 September 45%, 15 December 75%, 15 March 100% (cumulative).
 *   - Presumptive income (old 44AD/44ADA, now section 58): 100% by 15 March.
 *   - Interest: 1% a month on each shortfall, for 3 months on the first three instalments and
 *     1 month on the last. None on the first two if 12% was paid by June and 36% by September.
 *   - The shortfall is rounded down to a multiple of ₹100; interest to the nearest rupee.
 * Interest for paying less than 90% in all (section 424, old 234B) is not computed here.
 * Amounts in paise.
 */
import { roundHalfUp, type Paise } from "../money";

export const ADVANCE_TAX_MIN: Paise = 10_000 * 100;

export interface Instalment {
  /** "06-15" style month and day; the year comes from the tax year. */
  monthDay: string;
  /** Cumulative share due by this date, in percent. */
  duePercent: number;
  /** Paying at least this share by the date avoids interest (first two only). */
  safePercent: number;
  /** Months of interest on a shortfall. */
  months: number;
}

export const INSTALMENTS: readonly Instalment[] = [
  { monthDay: "06-15", duePercent: 15, safePercent: 12, months: 3 },
  { monthDay: "09-15", duePercent: 45, safePercent: 36, months: 3 },
  { monthDay: "12-15", duePercent: 75, safePercent: 75, months: 3 },
  { monthDay: "03-15", duePercent: 100, safePercent: 100, months: 1 },
];

const PRESUMPTIVE: readonly Instalment[] = [
  { monthDay: "03-15", duePercent: 100, safePercent: 100, months: 1 },
];

export interface AdvanceTaxInput {
  /** Tax for the year after TDS/TCS. */
  tax: Paise;
  /** First year of the tax year: 2026 for 2026-27. */
  startYear: number;
  presumptive: boolean;
  /** Paid in each instalment period (not cumulative), one per instalment. Missing = 0. */
  paid: readonly Paise[];
}

export interface AdvanceTaxRow {
  /** ISO due date. */
  date: string;
  duePercent: number;
  /** Cumulative amount due by the date. */
  dueByDate: Paise;
  /** To pay in this instalment if nothing is paid early. */
  instalment: Paise;
  paidByDate: Paise;
  shortfall: Paise;
  interest: Paise;
}

export interface AdvanceTaxResult {
  /** False when the tax is below ₹10,000: no advance tax is needed. */
  required: boolean;
  rows: AdvanceTaxRow[];
  totalInterest: Paise;
}

const down100 = (paise: Paise): Paise => Math.floor(paise / 10_000) * 10_000;
const toRupee = (paise: Paise): Paise => roundHalfUp(paise / 100) * 100;

export function dueDate(startYear: number, monthDay: string): string {
  const year = monthDay.startsWith("03") ? startYear + 1 : startYear;
  return `${year}-${monthDay}`;
}

/** The tax year a date falls in (April to March): 2026 for any date from 2026-04-01 to 2027-03-31. */
export function taxYearOf(iso: string): number {
  const [y, m] = iso.split("-").map(Number) as [number, number];
  return m >= 4 ? y : y - 1;
}

export function advanceTax(input: AdvanceTaxInput): AdvanceTaxResult {
  const tax = Math.max(0, input.tax);
  const plan = input.presumptive ? PRESUMPTIVE : INSTALMENTS;
  let paidSoFar = 0;
  let dueBefore = 0;
  let totalInterest = 0;
  const rows = plan.map((inst, i): AdvanceTaxRow => {
    paidSoFar += Math.max(0, input.paid[i] ?? 0);
    const dueByDate = roundHalfUp((tax * inst.duePercent) / 100);
    const safe = (tax * inst.safePercent) / 100;
    const shortfall = paidSoFar >= safe ? 0 : down100(Math.max(0, dueByDate - paidSoFar));
    const interest = toRupee((shortfall * inst.months) / 100);
    totalInterest += interest;
    const row = {
      date: dueDate(input.startYear, inst.monthDay),
      duePercent: inst.duePercent,
      dueByDate,
      instalment: dueByDate - dueBefore,
      paidByDate: paidSoFar,
      shortfall,
      interest,
    };
    dueBefore = dueByDate;
    return row;
  });
  if (tax < ADVANCE_TAX_MIN) {
    return {
      required: false,
      rows: rows.map((r) => ({ ...r, shortfall: 0, interest: 0 })),
      totalInterest: 0,
    };
  }
  return { required: true, rows, totalInterest };
}
