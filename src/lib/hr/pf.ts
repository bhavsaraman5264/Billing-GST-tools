/**
 * Provident fund (EPF) under the Code on Social Security, 2020. Amounts in paise, rates in bp.
 *   wage ceiling ₹25,000 a month (S.O. 5109(E), from 17 Sep 2026; it was ₹15,000)
 *   employee 12% of PF wages · employer 12%: 8.33% to the pension (EPS, on wages up to the
 *   ceiling) and the rest to the EPF account · EDLI insurance 0.5% · admin charges 0.5%
 *   EPF interest 8.25% (2025-26), credited yearly on the monthly running balance
 * Contributions are rounded to whole rupees, as EPFO does.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export const PF_WAGE_CEILING: Paise = 25_000 * 100;
export const PF_RATE_BP: Bp = 1200;
export const EPS_RATE_BP: Bp = 833;
export const EDLI_RATE_BP: Bp = 50;
export const ADMIN_RATE_BP: Bp = 50;
export const EPF_INTEREST_BP: Bp = 825;

const rupees = (paise: number): Paise => roundHalfUp(paise / 100) * 100;
const pct = (amount: Paise, rateBp: Bp): Paise => rupees((amount * rateBp) / BP_PER_UNIT);

export interface PfMonth {
  /** Wages PF is paid on: basic + DA, capped at the ceiling unless paid on full wages. */
  pfWage: Paise;
  employee: Paise;
  employerEpf: Paise;
  employerEps: Paise;
  edli: Paise;
  admin: Paise;
  /** What reaches the employee's EPF account each month (employee + employer EPF part). */
  toAccount: Paise;
  /** Employer's total cost (12% + EDLI + admin). */
  employerCost: Paise;
}

/**
 * One month's PF. `onFullWages`: the employer pays on the whole basic + DA, not only up to the
 * ceiling. The pension part always stays on wages up to the ceiling.
 */
export function pfMonth(wages: Paise, onFullWages = false): PfMonth {
  const pfWage = onFullWages ? wages : Math.min(wages, PF_WAGE_CEILING);
  const capped = Math.min(pfWage, PF_WAGE_CEILING);
  const employee = pct(pfWage, PF_RATE_BP);
  const employerEps = pct(capped, EPS_RATE_BP);
  const employerEpf = pct(pfWage, PF_RATE_BP) - employerEps;
  const edli = pct(capped, EDLI_RATE_BP);
  const admin = pct(pfWage, ADMIN_RATE_BP);
  return {
    pfWage,
    employee,
    employerEpf,
    employerEps,
    edli,
    admin,
    toAccount: employee + employerEpf,
    employerCost: employerEpf + employerEps + edli + admin,
  };
}

export interface PfYear {
  year: number;
  contributions: Paise;
  interest: Paise;
  closing: Paise;
}

export interface PfGrowthInput {
  /** Basic + DA per month now. */
  wages: Paise;
  onFullWages?: boolean;
  /** EPF balance today. */
  balance: Paise;
  /** Yearly salary increase. */
  raiseBp: Bp;
  interestBp?: Bp;
  years: number;
}

/**
 * EPF balance year by year (pension part not included: it is paid as pension, not a lump sum).
 * Interest is worked out monthly on the running balance and added at the end of each year.
 */
export function pfGrowth(input: PfGrowthInput): PfYear[] {
  const { onFullWages = false, raiseBp, interestBp = EPF_INTEREST_BP, years } = input;
  if (!Number.isInteger(years) || years < 1 || years > 50)
    throw new RangeError("years must be 1–50");
  const monthlyRate = interestBp / BP_PER_UNIT / 12;
  const out: PfYear[] = [];
  let balance = input.balance;
  let wages = input.wages;
  for (let year = 1; year <= years; year++) {
    const perMonth = pfMonth(wages, onFullWages).toAccount;
    let interest = 0;
    for (let m = 0; m < 12; m++) {
      balance += perMonth;
      interest += balance * monthlyRate;
    }
    const credited = rupees(interest);
    balance += credited;
    out.push({ year, contributions: perMonth * 12, interest: credited, closing: balance });
    wages = wages + roundHalfUp((wages * raiseBp) / BP_PER_UNIT);
  }
  return out;
}
