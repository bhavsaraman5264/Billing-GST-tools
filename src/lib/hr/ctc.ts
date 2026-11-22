/**
 * CTC → monthly in-hand salary (tax year 2026-27, new tax regime). Amounts in paise, shares in
 * basis points.
 *
 *   CTC = fixed pay (gross) + employer PF + employer ESI + gratuity + variable pay
 *   in-hand = gross − employee PF − employee ESI − professional tax − income tax (spread monthly)
 *
 * Labour codes: PF and gratuity are worked out on "wages" (basic + DA), which must be at least
 * half of the pay; when allowances are more than half, the excess counts as wages. Employer PF
 * and gratuity depend on gross and gross depends on them, so the split is settled in a few rounds.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";
import { ESI_CEILING, ESI_EMPLOYER_BP, esiEmployee } from "./esi";
import { salaryTax, type TaxResult } from "./income-tax";
import { pfMonth } from "./pf";

/** Gratuity employers set aside each year: 15/26 of a month's wages ÷ 12 ≈ 4.81% of basic. */
export const GRATUITY_BP: Bp = 481;

export type PfMode = "capped" | "full" | "none";

export interface CtcInput {
  /** Yearly cost to company. */
  ctc: Paise;
  /** Basic + DA as a share of CTC. */
  basicBp: Bp;
  /** HRA as a share of basic (40% non-metro, 50% metro is common). */
  hraBp: Bp;
  /** PF on wages up to the ceiling, on full wages, or no PF. */
  pf: PfMode;
  /** The employer counts gratuity inside the CTC. */
  gratuityInCtc: boolean;
  /** Yearly bonus or variable pay inside the CTC (paid separately). */
  variable: Paise;
  /** Per month (₹200 in most states that have it; 0 where there is none). */
  professionalTax: Paise;
}

export type CtcWarning = "basicBelowHalf" | "noFixedPay";

export interface CtcResult {
  // Monthly fixed pay
  basic: Paise;
  hra: Paise;
  special: Paise;
  gross: Paise;
  // Employer's monthly costs inside the CTC
  employerPf: Paise;
  employerEsi: Paise;
  gratuity: Paise;
  // Monthly deductions
  employeePf: Paise;
  employeeEsi: Paise;
  professionalTax: Paise;
  incomeTax: Paise;
  /** Monthly take-home from fixed pay. */
  inHand: Paise;
  /** Yearly variable pay (as entered). */
  variable: Paise;
  /** In-hand × 12 + variable pay (its tax is already in the monthly income tax). */
  yearlyTakeHome: Paise;
  tax: TaxResult;
  /** Wages PF and gratuity are worked out on (labour codes: at least half the gross). */
  statutoryWage: Paise;
  esiApplies: boolean;
  warnings: CtcWarning[];
}

const share = (amount: Paise, bp: Bp): Paise => roundHalfUp((amount * bp) / BP_PER_UNIT);

export function ctcToInHand(input: CtcInput): CtcResult {
  const { ctc, basicBp, hraBp, pf, gratuityInCtc, variable } = input;
  const monthlyFixed = roundHalfUp(Math.max(0, ctc - variable) / 12);
  const basicFromCtc = roundHalfUp((ctc * basicBp) / BP_PER_UNIT / 12);

  let gross = monthlyFixed;
  let statutoryWage = 0;
  let employerPf = 0;
  let gratuity = 0;
  let pool = monthlyFixed;
  let esiApplies = false;
  for (let round = 0; round < 10; round++) {
    const basic = Math.min(basicFromCtc, gross);
    statutoryWage = Math.max(basic, Math.ceil(gross / 2));
    const pfm = pf === "none" ? null : pfMonth(statutoryWage, pf === "full");
    employerPf = pfm ? pfm.employerEpf + pfm.employerEps : 0;
    gratuity = gratuityInCtc ? share(statutoryWage, GRATUITY_BP) : 0;
    pool = Math.max(0, monthlyFixed - employerPf - gratuity);
    const grossIfEsi = roundHalfUp((pool * BP_PER_UNIT) / (BP_PER_UNIT + ESI_EMPLOYER_BP));
    esiApplies = grossIfEsi > 0 && grossIfEsi <= ESI_CEILING;
    const next = esiApplies ? grossIfEsi : pool;
    if (next === gross) break;
    gross = next;
  }

  const basic = Math.min(basicFromCtc, gross);
  const hra = Math.min(share(basic, hraBp), gross - basic);
  const special = gross - basic - hra;
  const employerEsi = esiApplies ? pool - gross : 0;
  const employeePf = pf === "none" ? 0 : pfMonth(statutoryWage, pf === "full").employee;
  const employeeEsi = esiApplies ? esiEmployee(gross) : 0;
  const professionalTax = gross > 0 ? input.professionalTax : 0;
  const tax = salaryTax(gross * 12 + variable);
  const incomeTax = roundHalfUp(tax.total / 12);
  const inHand = gross - employeePf - employeeEsi - professionalTax - incomeTax;

  const warnings: CtcWarning[] = [];
  if (gross <= 0) warnings.push("noFixedPay");
  else if (basic * 2 < gross) warnings.push("basicBelowHalf");

  return {
    basic,
    hra,
    special,
    gross,
    employerPf,
    employerEsi,
    gratuity,
    employeePf,
    employeeEsi,
    professionalTax,
    incomeTax,
    inHand,
    variable,
    yearlyTakeHome: inHand * 12 + variable,
    tax,
    statutoryWage,
    esiApplies,
    warnings,
  };
}
