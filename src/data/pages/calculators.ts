import type { Locale } from "../../lib/words";
import { BUSINESS_PAGES } from "./business-calcs";
import type { CompliancePage } from "./compliance";
import { SALARY_PAGES } from "./salary-calcs";

/** Page copy + island labels for the business and salary calculators, by tool id. */
export const CALCULATOR_PAGES: Record<string, Record<Locale, CompliancePage>> = {
  ...BUSINESS_PAGES,
  ...SALARY_PAGES,
};
