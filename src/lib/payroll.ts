/**
 * Rent receipts and salary slips: pure data + maths. PDF drawing lives in lib/pdf/simple-docs.ts.
 */
import { addMonths, daysInMonth } from "./gst/dates";
import { pfMonth } from "./hr/pf";
import { roundHalfUp, type Paise } from "./money";

// ---------------------------------------------------------------------------
// Rent receipts (for HRA claims)
// ---------------------------------------------------------------------------

export interface RentReceiptInput {
  tenant: string;
  landlord: string;
  landlordPan: string;
  address: string;
  monthlyRent: Paise;
  /** "YYYY-MM", inclusive. */
  fromMonth: string;
  toMonth: string;
  paymentMode: "cash" | "upi" | "bank" | "cheque";
  /** Date printed on each receipt: last day of the month, or a fixed day. */
  receiptDay: number | "last";
}

export interface RentReceipt {
  no: number;
  month: string; // "YYYY-MM"
  date: string; // ISO
  amount: Paise;
}

/** Receipts are limited to 24 months per PDF. */
export const MAX_RENT_MONTHS = 24;

export function rentMonths(fromMonth: string, toMonth: string): string[] {
  const out: string[] = [];
  let cur = `${fromMonth}-01`;
  const end = `${toMonth}-01`;
  while (cur <= end && out.length < MAX_RENT_MONTHS) {
    out.push(cur.slice(0, 7));
    cur = addMonths(cur, 1);
  }
  return out;
}

export function rentReceipts(input: RentReceiptInput): RentReceipt[] {
  return rentMonths(input.fromMonth, input.toMonth).map((month, i) => {
    const [y, m] = month.split("-").map(Number) as [number, number];
    const day =
      input.receiptDay === "last"
        ? daysInMonth(y, m)
        : Math.min(input.receiptDay, daysInMonth(y, m));
    return {
      no: i + 1,
      month,
      date: `${month}-${String(day).padStart(2, "0")}`,
      amount: input.monthlyRent,
    };
  });
}

/** Landlord PAN is needed for HRA claims when yearly rent is above ₹1,00,000. */
export const PAN_REQUIRED_ABOVE: Paise = 100_000 * 100;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

/**
 * Indian Stamp Act, Schedule I, Article 53: a receipt for more than ₹5,000 carries a ₹1 revenue
 * stamp. The Act has no exemption for payment by UPI, bank or cheque, so this applies to every
 * mode. States with their own Stamp Act mostly follow the same limit.
 */
export const REVENUE_STAMP_ABOVE: Paise = 5_000 * 100;

export function needsRevenueStamp(monthlyRent: Paise): boolean {
  return monthlyRent > REVENUE_STAMP_ABOVE;
}

export function rentWarnings(
  input: RentReceiptInput,
): ("panRequired" | "panInvalid" | "revenueStamp")[] {
  const w: ("panRequired" | "panInvalid" | "revenueStamp")[] = [];
  const pan = input.landlordPan.trim().toUpperCase();
  if (input.monthlyRent * 12 > PAN_REQUIRED_ABOVE && !pan) w.push("panRequired");
  if (pan && !PAN_RE.test(pan)) w.push("panInvalid");
  if (needsRevenueStamp(input.monthlyRent)) w.push("revenueStamp");
  return w;
}

// ---------------------------------------------------------------------------
// Salary slip
// ---------------------------------------------------------------------------

export interface PayLine {
  id: string;
  label: string;
  amount: Paise;
  /** Counts as "wages" under the Code on Wages (basic, DA, retaining allowance). */
  wage?: boolean;
}

export interface SalarySlipInput {
  employer: { name: string; address: string };
  employee: {
    name: string;
    code: string;
    designation: string;
    department: string;
    pan: string;
    uan: string;
    bankAccount: string;
    joiningDate: string;
  };
  month: string; // "YYYY-MM"
  paidDays: number;
  earnings: PayLine[];
  deductions: PayLine[];
  /** Earnings are full-month amounts; scale them by paid days / days in month. */
  prorate: boolean;
}

export interface SalaryResult {
  daysInMonth: number;
  earnings: PayLine[];
  deductions: PayLine[];
  gross: Paise;
  totalDeductions: Paise;
  net: Paise;
  /** Share of wages (basic + DA) in gross, in basis points. */
  wageShareBp: number;
}

export function calcSalary(input: SalarySlipInput): SalaryResult {
  const [y, m] = input.month.split("-").map(Number) as [number, number];
  const dim = daysInMonth(y, m);
  const factor = input.prorate ? Math.min(1, Math.max(0, input.paidDays) / dim) : 1;
  const earnings = input.earnings.map((e) => ({ ...e, amount: roundHalfUp(e.amount * factor) }));
  const gross = earnings.reduce((a, e) => a + e.amount, 0);
  const totalDeductions = input.deductions.reduce((a, d) => a + d.amount, 0);
  const isWage = (e: PayLine) => e.wage ?? /basic|dearness|da|मूल|महंगाई/i.test(e.label);
  const wages = earnings.filter(isWage).reduce((a, e) => a + e.amount, 0);
  return {
    daysInMonth: dim,
    earnings,
    deductions: input.deductions,
    gross,
    totalDeductions,
    net: gross - totalDeductions,
    wageShareBp: gross > 0 ? Math.round((wages * 10_000) / gross) : 0,
  };
}

/**
 * Employee PF: 12% of basic + DA, on wages capped at the PF wage ceiling (₹25,000 from
 * 17 Sep 2026) unless the employer pays on full wages. Rules live in hr/pf.ts.
 */
export function pfEmployee(wages: Paise, capped = true): Paise {
  return pfMonth(wages, !capped).employee;
}

/** Employee ESI: 0.75% of gross when gross is up to ₹21,000 a month (rules in hr/esi.ts). */
export { esiEmployee } from "./hr/esi";
