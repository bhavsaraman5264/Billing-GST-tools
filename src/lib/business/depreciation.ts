/**
 * Depreciation schedules. Amounts in paise, rates in basis points.
 * - Straight line (SLM, as in books under the Companies Act): the same amount every year,
 *   (cost − residual value) ÷ useful life.
 * - Written-down value (WDV, as in the Income-tax Act, 2025, section 33): a fixed rate on the
 *   value left at the start of each year. An asset put to use for less than 180 days in the year
 *   it was bought gets half the rate that year.
 */
import { applyBp, roundHalfUp, type Bp, type Paise } from "../money";

export const MAX_YEARS = 50;

/** Common Income-tax WDV rates (same in the 2025 Act as before). */
export const IT_RATES = [
  { id: "building-res", rateBp: 500 },
  { id: "building", rateBp: 1000 },
  { id: "furniture", rateBp: 1000 },
  { id: "plant", rateBp: 1500 },
  { id: "car", rateBp: 1500 },
  { id: "computer", rateBp: 4000 },
  { id: "intangible", rateBp: 2500 },
] as const;

export type ItRateId = (typeof IT_RATES)[number]["id"];

export interface DepRow {
  year: number;
  opening: Paise;
  depreciation: Paise;
  closing: Paise;
}

const checkYears = (years: number) => {
  if (!Number.isInteger(years) || years < 1 || years > MAX_YEARS)
    throw new RangeError(`years must be 1–${MAX_YEARS}`);
};

/** Straight line over `lifeYears`; the last year takes the rounding, ending at the residual value. */
export function slmSchedule(cost: Paise, residual: Paise, lifeYears: number): DepRow[] {
  checkYears(lifeYears);
  const floor = Math.max(0, Math.min(residual, cost)); // never depreciate below the residual value
  const yearly = roundHalfUp((cost - floor) / lifeYears);
  const rows: DepRow[] = [];
  let value = cost;
  for (let year = 1; year <= lifeYears; year++) {
    const dep = year === lifeYears ? value - floor : Math.min(yearly, value - floor);
    rows.push({ year, opening: value, depreciation: dep, closing: value - dep });
    value -= dep;
  }
  return rows;
}

/**
 * Written-down value for `years`. `halfFirstYear`: the asset was used for less than 180 days in
 * the first year, so that year uses half the rate.
 */
export function wdvSchedule(
  cost: Paise,
  rateBp: Bp,
  years: number,
  halfFirstYear = false,
): DepRow[] {
  checkYears(years);
  const rows: DepRow[] = [];
  let value = cost;
  for (let year = 1; year <= years; year++) {
    const rate = year === 1 && halfFirstYear ? rateBp / 2 : rateBp;
    const dep = Math.min(value, applyBp(value, rate));
    rows.push({ year, opening: value, depreciation: dep, closing: value - dep });
    value -= dep;
  }
  return rows;
}

export const totalDepreciation = (rows: DepRow[]): Paise =>
  rows.reduce((sum, r) => sum + r.depreciation, 0);
