/**
 * Byaj (interest) on money lent or borrowed, between two dates. Amounts in paise.
 * The rate is a yearly rate in basis points; the desi way, "₹2 per ₹100 per month", is 24% a
 * year (perHundredToBp). Time is counted the traditional way: whole calendar months, plus
 * leftover days as days ÷ 30 of a month.
 * Compound interest adds the interest to the principal at the end of each full period
 * (year, half-year, quarter or month); a part period at the end earns simple interest.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";
import { diffYmd } from "./dates";

export type InterestKind = "simple" | "yearly" | "half" | "quarterly" | "monthly";
const PERIOD_MONTHS: Record<Exclude<InterestKind, "simple">, number> = {
  yearly: 12,
  half: 6,
  quarterly: 3,
  monthly: 1,
};

/** "₹x per ₹100 per month" (x in paise: 200 = ₹2) as a yearly rate in basis points. */
export function perHundredToBp(perHundredMonthly: Paise): Bp {
  return perHundredMonthly * 12;
}

/** Yearly rate as "₹ per ₹100 per month", in paise. */
export function bpToPerHundred(yearlyBp: Bp): Paise {
  return yearlyBp / 12;
}

export interface InterestResult {
  years: number;
  months: number;
  days: number;
  /** Time in months, days counted as days ÷ 30. */
  monthsExact: number;
  interest: Paise;
  total: Paise;
}

export function interestBetween(
  principal: Paise,
  yearlyBp: Bp,
  from: string,
  to: string,
  kind: InterestKind,
): InterestResult {
  const span = diffYmd(from, to);
  const monthsExact = span.years * 12 + span.months + span.days / 30;
  const interest = interestFor(principal, yearlyBp, monthsExact, kind);
  return { ...span, monthsExact, interest, total: Math.max(0, principal) + interest };
}

/** Interest for a time in months (decimals allowed). */
export function interestFor(
  principal: Paise,
  yearlyBp: Bp,
  months: number,
  kind: InterestKind,
): Paise {
  const p = Math.max(0, principal);
  const monthly = Math.max(0, yearlyBp) / BP_PER_UNIT / 12;
  const t = Math.max(0, months);
  if (kind === "simple") return roundHalfUp(p * monthly * t);
  const len = PERIOD_MONTHS[kind];
  const full = Math.floor(t / len + 1e-9);
  const rest = t - full * len;
  const amount = p * (1 + monthly * len) ** full * (1 + monthly * rest);
  return roundHalfUp(amount - p);
}
