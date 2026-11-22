/**
 * ESI (Employees' State Insurance) under the Code on Social Security, 2020: covers employees with
 * gross pay up to ₹21,000 a month (unchanged in 2026). Amounts in paise, rates in basis points.
 */
import { BP_PER_UNIT, type Bp, type Paise } from "../money";

export const ESI_CEILING: Paise = 21_000 * 100;
export const ESI_EMPLOYEE_BP: Bp = 75;
export const ESI_EMPLOYER_BP: Bp = 325;

/** Employee ESI: 0.75% of gross, rounded up to the next rupee (as ESIC does); 0 above the ceiling. */
export function esiEmployee(gross: Paise): Paise {
  return gross <= ESI_CEILING ? Math.ceil((gross * ESI_EMPLOYEE_BP) / BP_PER_UNIT / 100) * 100 : 0;
}
