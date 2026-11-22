import AmountInWordsPage from "./AmountInWordsPage.astro";
import CalcToolPage from "./CalcToolPage.astro";
import CompliancePage from "./CompliancePage.astro";
import { CALCULATOR_PAGES } from "../../../data/pages/calculators";
import DocumentPage from "./DocumentPage.astro";
import { DOC_TOOL_IDS } from "../../../data/tools";
import { DOC_TYPES } from "../../../lib/documents/types";
import { HR_LETTER_TOOL_IDS } from "../../../lib/hr-letters";
import GstCalculatorPage from "./GstCalculatorPage.astro";
import GstinValidatorPage from "./GstinValidatorPage.astro";

/**
 * Tool id → page component (+ extra props). A tool is "live" only when it is listed here;
 * the router checks this matches `live` in data/tools.ts.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PageComponent = (props: any) => unknown;

export const TOOL_PAGES: Record<
  string,
  { component: PageComponent; props?: Record<string, unknown> }
> = {
  "gst-calculator": { component: GstCalculatorPage },
  "reverse-gst": { component: GstCalculatorPage, props: { reverse: true } },
  "gstin-validator": { component: GstinValidatorPage },
  "amount-in-words": { component: AmountInWordsPage },
  ...Object.fromEntries(
    DOC_TYPES.map((docType) => [
      DOC_TOOL_IDS[docType],
      { component: DocumentPage, props: { docType } },
    ]),
  ),
  ...Object.fromEntries(
    [
      "late-fee",
      "gst-interest",
      "einvoice-check",
      "irp-30-day",
      "time-bar",
      "eway-validity",
      "due-dates",
      "hsn-finder",
      "rate-comparison",
      "gstr1-3b",
      "gstr2b-match",
      "rent-receipt",
      "salary-slip",
      ...Object.values(HR_LETTER_TOOL_IDS),
    ].map((toolId) => [toolId, { component: CompliancePage, props: { toolId } }]),
  ),
  // Business and salary calculators: every tool with copy in data/pages/calculators.ts.
  ...Object.fromEntries(
    Object.keys(CALCULATOR_PAGES).map((toolId) => [
      toolId,
      { component: CalcToolPage, props: { toolId } },
    ]),
  ),
};
