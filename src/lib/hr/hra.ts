/**
 * HRA exemption (old regime only), Income-tax Rules, 2026, in force from 1 April 2026.
 * Exempt HRA is the least of:
 *   1. HRA actually received
 *   2. 50% of salary in the 8 listed cities, 40% elsewhere
 *   3. rent paid minus 10% of salary
 * "Salary" here is basic + DA (the DA that counts for retirement benefits). Amounts in paise.
 * The 8 cities (50%) since 1 April 2026: Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad,
 * Pune, Ahmedabad. Before that only the first four. Update when the Rules change.
 */
import { roundHalfUp, type Paise } from "../money";

export const HRA_FROM = "2026-04-01";
export const METRO_PERCENT = 50;
export const OTHER_PERCENT = 40;
export const RENT_OVER_PERCENT = 10;

export const HRA_CITIES = [
  "delhi",
  "mumbai",
  "kolkata",
  "chennai",
  "bengaluru",
  "hyderabad",
  "pune",
  "ahmedabad",
] as const;

export interface HraInput {
  /** All amounts for the same period (a month or a year). */
  basicDa: Paise;
  hraReceived: Paise;
  rentPaid: Paise;
  /** Lives in one of the 8 cities. */
  metro: boolean;
}

export interface HraResult {
  /** The three limits; the exemption is the smallest. */
  received: Paise;
  cityLimit: Paise;
  rentOverTenth: Paise;
  exempt: Paise;
  taxable: Paise;
  /** Which limit decided the exemption. */
  limitedBy: "received" | "city" | "rent";
}

const pct = (amount: Paise, percent: number): Paise => roundHalfUp((amount * percent) / 100);

export function hraExemption(input: HraInput): HraResult {
  const basicDa = Math.max(0, input.basicDa);
  const received = Math.max(0, input.hraReceived);
  const cityLimit = pct(basicDa, input.metro ? METRO_PERCENT : OTHER_PERCENT);
  const rentOverTenth = Math.max(0, Math.max(0, input.rentPaid) - pct(basicDa, RENT_OVER_PERCENT));
  const exempt = Math.min(received, cityLimit, rentOverTenth);
  const limitedBy = exempt === rentOverTenth ? "rent" : exempt === cityLimit ? "city" : "received";
  return { received, cityLimit, rentOverTenth, exempt, taxable: received - exempt, limitedBy };
}
