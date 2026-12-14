import type { Locale } from "../../lib/words";
import { BUSINESS_PAGES } from "./business-calcs";
import type { CompliancePage } from "./compliance";
import { EVERYDAY_PAGES } from "./everyday-calcs";
import { SALARY_PAGES } from "./salary-calcs";
import { TAX_PAGES } from "./tax-calcs";

/** Page copy + island labels for the business, salary, tax and everyday calculators, by tool id. */
export const CALCULATOR_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  ...BUSINESS_PAGES,
  ...SALARY_PAGES,
  ...TAX_PAGES,
  ...EVERYDAY_PAGES,
};
