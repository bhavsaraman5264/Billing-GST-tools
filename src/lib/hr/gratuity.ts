/**
 * Gratuity under the Code on Social Security, 2020 (in force from 21 Nov 2025). Amounts in paise.
 *   gratuity = last monthly wages (basic + DA) × 15 ÷ 26 × years of service
 *   a part year of more than six months counts as a full year
 *   needs 5 years of continuous service; fixed-term employees: 1 year (pro rata);
 *   no minimum on death or disablement
 *   most it can be: ₹20 lakh; also the lifetime tax-free limit for non-government employees
 */
import { roundHalfUp, type Paise } from "../money";

export const GRATUITY_CAP: Paise = 20_00_000 * 100;
export const TAX_FREE_LIMIT: Paise = 20_00_000 * 100;

export type EmployeeKind = "permanent" | "fixedTerm" | "deathOrDisablement";

export interface Service {
  years: number;
  months: number;
  days: number;
}

/** Completed years, months and days between two ISO dates (inclusive of neither end). */
export function serviceBetween(fromIso: string, toIso: string): Service {
  const [y1, m1, d1] = fromIso.split("-").map(Number) as [number, number, number];
  const [y2, m2, d2] = toIso.split("-").map(Number) as [number, number, number];
  let years = y2 - y1;
  let months = m2 - m1;
  let days = d2 - d1;
  if (days < 0) {
    months -= 1;
    days += new Date(y2, m2 - 1, 0).getDate(); // days in the month before the end month
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return years < 0 ? { years: 0, months: 0, days: 0 } : { years, months, days };
}

/** Years counted for gratuity: completed years, plus one if the rest is more than six months. */
export function countedYears(s: Service): number {
  const overSixMonths = s.months > 6 || (s.months === 6 && s.days > 0);
  return s.years + (overSixMonths ? 1 : 0);
}

export interface GratuityInput {
  /** Last drawn basic + DA per month. */
  wages: Paise;
  joining: string;
  leaving: string;
  kind: EmployeeKind;
}

export interface GratuityResult {
  service: Service;
  years: number;
  eligible: boolean;
  /** Minimum completed years for this kind of employee (0 = none). */
  minYears: number;
  /** Before the ₹20 lakh cap. */
  uncapped: Paise;
  amount: Paise;
  taxFree: Paise;
  taxable: Paise;
}

export function gratuity({ wages, joining, leaving, kind }: GratuityInput): GratuityResult {
  const service = serviceBetween(joining, leaving);
  const years = countedYears(service);
  const minYears = kind === "permanent" ? 5 : kind === "fixedTerm" ? 1 : 0;
  const eligible = service.years >= minYears && (kind === "deathOrDisablement" || years > 0);
  const uncapped = eligible ? roundHalfUp((wages * 15 * years) / 26) : 0;
  const amount = Math.min(uncapped, GRATUITY_CAP);
  const taxFree = Math.min(amount, TAX_FREE_LIMIT);
  return {
    service,
    years,
    eligible,
    minYears,
    uncapped,
    amount,
    taxFree,
    taxable: amount - taxFree,
  };
}
