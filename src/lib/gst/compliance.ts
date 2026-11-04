/**
 * GST compliance rules as pure functions. Each rule cites its source so it can be reviewed.
 * Rates and limits change by notification: keep `RULES_AS_OF` updated when you re-check them.
 */
import { roundHalfUp, type Paise } from "../money";
import { addDays, addYears, daysBetween, dayOfNextMonth, parseIso, toIso } from "./dates";

export const RULES_AS_OF = "2026-11-01";

// ---------------------------------------------------------------------------
// Late fee (Section 47; caps from Notifications 19/2021 and 20/2021–Central Tax)
// ---------------------------------------------------------------------------

export type LateFeeReturn = "gstr3b" | "gstr1";
export type TurnoverBand = "upto1_5cr" | "1_5to5cr" | "above5cr";

export interface LateFeeInput {
  dueDate: string;
  filedDate: string;
  nilReturn: boolean;
  turnover: TurnoverBand;
}

export interface LateFeeResult {
  daysLate: number;
  perDay: Paise; // CGST + SGST together
  uncapped: Paise;
  cap: Paise;
  total: Paise;
  cgst: Paise;
  sgst: Paise;
}

/** Same caps apply to GSTR-1 and GSTR-3B (Notifications 19/2021 & 20/2021-CT, from June 2021). */
export function gstLateFee({
  dueDate,
  filedDate,
  nilReturn,
  turnover,
}: LateFeeInput): LateFeeResult {
  const daysLate = Math.max(0, daysBetween(dueDate, filedDate));
  const perDay = nilReturn ? 2_000 : 5_000; // ₹20 or ₹50 per day (CGST + SGST)
  const cap = nilReturn
    ? 50_000 // ₹500
    : turnover === "upto1_5cr"
      ? 200_000 // ₹2,000
      : turnover === "1_5to5cr"
        ? 500_000 // ₹5,000
        : 1_000_000; // ₹10,000
  const uncapped = daysLate * perDay;
  const total = Math.min(uncapped, cap);
  return { daysLate, perDay, uncapped, cap, total, cgst: total / 2, sgst: total / 2 };
}

// ---------------------------------------------------------------------------
// Interest (Section 50): 18% p.a. on late payment; 24% p.a. on wrongly availed
// and utilised ITC. Interest is on the net cash liability, day by day.
// ---------------------------------------------------------------------------

export interface InterestInput {
  tax: Paise;
  dueDate: string;
  paidDate: string;
  rateBp: 1800 | 2400;
}

export interface InterestResult {
  days: number;
  interest: Paise;
  total: Paise;
}

export function gstInterest({ tax, dueDate, paidDate, rateBp }: InterestInput): InterestResult {
  const days = Math.max(0, daysBetween(dueDate, paidDate));
  const interest = roundHalfUp((tax * rateBp * days) / (10_000 * 365));
  return { days, interest, total: tax + interest };
}

// ---------------------------------------------------------------------------
// E-invoicing (Rule 48(4); Notification 10/2023-CT): mandatory when aggregate
// turnover exceeded ₹5 crore in any financial year from 2017-18, from 1 Aug 2023.
// ---------------------------------------------------------------------------

export const EINVOICE_THRESHOLD: Paise = 5 * 10_000_000 * 100; // ₹5 crore

export const EINVOICE_EXEMPT = [
  "sez_unit",
  "insurance_banking_nbfc",
  "gta",
  "passenger_transport",
  "multiplex",
  "government",
] as const;
export type EinvoiceExempt = (typeof EINVOICE_EXEMPT)[number];

export interface EinvoiceResult {
  applicable: boolean;
  reason: "exempt" | "above" | "below";
}

export function einvoiceApplicability(
  highestTurnover: Paise,
  exemptCategory: EinvoiceExempt | null,
): EinvoiceResult {
  if (exemptCategory) return { applicable: false, reason: "exempt" };
  return highestTurnover > EINVOICE_THRESHOLD
    ? { applicable: true, reason: "above" }
    : { applicable: false, reason: "below" };
}

// ---------------------------------------------------------------------------
// IRP 30-day reporting limit (GSTN advisory): from 1 April 2025, taxpayers with
// AATO ≥ ₹10 crore cannot report an invoice to the IRP more than 30 days after its date.
// ---------------------------------------------------------------------------

export const IRP_30_DAY_THRESHOLD: Paise = 10 * 10_000_000 * 100; // ₹10 crore

export interface IrpResult {
  applies: boolean;
  lastDate: string;
  daysLeft: number;
  late: boolean;
}

export function irpReportingWindow(invoiceDate: string, today: string, aato: Paise): IrpResult {
  const lastDate = addDays(invoiceDate, 30);
  const daysLeft = daysBetween(today, lastDate);
  const applies = aato >= IRP_30_DAY_THRESHOLD;
  return { applies, lastDate, daysLeft, late: applies && daysLeft < 0 };
}

// ---------------------------------------------------------------------------
// Return due dates and the 3-year time limit (Finance Act 2023; barred on the
// portal after 3 years from the due date).
// ---------------------------------------------------------------------------

export type ReturnType =
  "gstr1" | "gstr3b" | "gstr3b_qrmp_x" | "gstr3b_qrmp_y" | "gstr9" | "gstr4" | "cmp08";

/**
 * Regular due date for a return. `period` is "YYYY-MM" (month; for quarterly returns, the
 * last month of the quarter) or "YYYY" (financial year start, for annual returns).
 */
export function returnDueDate(type: ReturnType, period: string): string {
  switch (type) {
    case "gstr1":
      return dayOfNextMonth(period, 11);
    case "gstr3b":
      return dayOfNextMonth(period, 20);
    case "gstr3b_qrmp_x":
      return dayOfNextMonth(period, 22);
    case "gstr3b_qrmp_y":
      return dayOfNextMonth(period, 24);
    case "cmp08":
      return dayOfNextMonth(period, 18);
    case "gstr4": {
      const fy = Number(period.slice(0, 4));
      return toIso({ y: fy + 1, m: 4, d: 30 });
    }
    case "gstr9": {
      const fy = Number(period.slice(0, 4));
      return toIso({ y: fy + 1, m: 12, d: 31 });
    }
  }
}

export interface TimeBarResult {
  dueDate: string;
  lastDate: string;
  daysLeft: number;
  barred: boolean;
}

export function returnTimeBar(type: ReturnType, period: string, today: string): TimeBarResult {
  const dueDate = returnDueDate(type, period);
  const lastDate = addYears(dueDate, 3);
  const daysLeft = daysBetween(today, lastDate);
  return { dueDate, lastDate, daysLeft, barred: daysLeft < 0 };
}

// ---------------------------------------------------------------------------
// E-way bill validity (Rule 138(10)): 1 day per 200 km (20 km for over-dimensional
// cargo). Each day ends at midnight of the day after generation.
// ---------------------------------------------------------------------------

export interface EwayInput {
  distanceKm: number;
  overDimensional: boolean;
  /** ISO date-time of generation, local time: "2026-11-03T15:30". */
  generatedAt: string;
}

export interface EwayResult {
  days: number;
  /** Valid until 23:59 on this date. */
  validTill: string;
  /** Extension can be requested from 8 hours before to 8 hours after expiry. */
  extendFrom: string;
  extendTo: string;
}

export function ewayValidity({ distanceKm, overDimensional, generatedAt }: EwayInput): EwayResult {
  const perDay = overDimensional ? 20 : 200;
  const days = Math.max(1, Math.ceil(Math.max(0, distanceKm) / perDay));
  const date = generatedAt.slice(0, 10);
  parseIso(date);
  const validTill = addDays(date, days);
  return {
    days,
    validTill,
    extendFrom: `${validTill}T16:00`,
    extendTo: `${addDays(validTill, 1)}T08:00`,
  };
}

/** Category X states for QRMP GSTR-3B (due on the 22nd); all others are due on the 24th. */
export const QRMP_22ND_STATES = [
  "22",
  "23",
  "24",
  "26",
  "27",
  "29",
  "30",
  "32",
  "33",
  "36",
  "37",
  "34",
  "35",
  "31",
] as const;

// ---------------------------------------------------------------------------
// Due-date calendar for one financial year
// ---------------------------------------------------------------------------

export type FilingScheme = "monthly" | "qrmp" | "composition";

export interface DueEvent {
  date: string;
  form: "GSTR-1" | "IFF" | "GSTR-3B" | "PMT-06" | "CMP-08" | "GSTR-4" | "GSTR-9" | "GSTR-9C";
  /** Period the return is for: "2026-04" (month), "2026-Q1" (quarter) or "2026-27" (year). */
  period: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Regular (un-extended) due dates for the financial year starting in April of `fyStart`. */
export function dueDateCalendar(
  fyStart: number,
  scheme: FilingScheme,
  stateCode: string,
): DueEvent[] {
  const events: DueEvent[] = [];
  const fyLabel = `${fyStart}-${pad((fyStart + 1) % 100)}`;
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = ((3 + i) % 12) + 1; // Apr..Mar
    const y = m >= 4 ? fyStart : fyStart + 1;
    return `${y}-${pad(m)}`;
  });
  const qrmp3bDay = (QRMP_22ND_STATES as readonly string[]).includes(stateCode) ? 22 : 24;

  months.forEach((ym, i) => {
    const quarterEnd = i % 3 === 2;
    const q = `${fyStart}-Q${Math.floor(i / 3) + 1}`;
    if (scheme === "monthly") {
      events.push({ date: dayOfNextMonth(ym, 11), form: "GSTR-1", period: ym });
      events.push({ date: dayOfNextMonth(ym, 20), form: "GSTR-3B", period: ym });
    } else if (scheme === "qrmp") {
      if (quarterEnd) {
        events.push({ date: dayOfNextMonth(ym, 13), form: "GSTR-1", period: q });
        events.push({ date: dayOfNextMonth(ym, qrmp3bDay), form: "GSTR-3B", period: q });
      } else {
        events.push({ date: dayOfNextMonth(ym, 13), form: "IFF", period: ym });
        events.push({ date: dayOfNextMonth(ym, 25), form: "PMT-06", period: ym });
      }
    } else if (quarterEnd) {
      events.push({ date: dayOfNextMonth(ym, 18), form: "CMP-08", period: q });
    }
  });

  if (scheme === "composition") {
    events.push({ date: `${fyStart + 1}-04-30`, form: "GSTR-4", period: fyLabel });
  } else {
    events.push({ date: `${fyStart + 1}-12-31`, form: "GSTR-9", period: fyLabel });
    events.push({ date: `${fyStart + 1}-12-31`, form: "GSTR-9C", period: fyLabel });
  }
  return events.sort((a, b) => a.date.localeCompare(b.date));
}

/** iCalendar file (all-day events, reminder 2 days before) that phone calendars can import. */
export function toIcs(events: DueEvent[], title: (e: DueEvent) => string): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Billing Tools//GST due dates//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const e of events) {
    const d = e.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.form}-${e.period}-${d}@billing-tools`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d}`,
      `DTEND;VALUE=DATE:${addDays(e.date, 1).replace(/-/g, "")}`,
      `SUMMARY:${title(e).replace(/[,;\\]/g, " ")}`,
      "BEGIN:VALARM",
      "TRIGGER:-P2D",
      "ACTION:DISPLAY",
      "DESCRIPTION:GST due date",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
