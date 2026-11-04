import { applyBp, BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";
import { DOC_CONFIG, isTaxApplied } from "./config";
import type { DocumentData, LineItem } from "./types";

export interface LineResult {
  id: string;
  taxable: Paise;
  cgst: Paise;
  sgst: Paise;
  igst: Paise;
  total: Paise;
}

export interface TaxGroup {
  gstRateBp: Bp;
  taxable: Paise;
  cgst: Paise;
  sgst: Paise;
  igst: Paise;
}

export interface Totals {
  lines: LineResult[];
  /** Rate-wise summary, sorted by rate. Empty when tax is not applied. */
  groups: TaxGroup[];
  taxable: Paise;
  cgst: Paise;
  sgst: Paise;
  igst: Paise;
  tax: Paise;
  /** Adjustment to reach a whole-rupee total (half-up), at most 50 paise either way. */
  roundOff: Paise;
  grandTotal: Paise;
  isInterState: boolean;
  taxApplied: boolean;
  /** TDS or retention held back, worked out on the taxable value. */
  deductions: Deduction[];
  /** Grand total minus deductions. */
  netPayable: Paise;
}

export interface Deduction {
  kind: "tds" | "retention";
  bp: Bp;
  amount: Paise;
}

/** Value of a line after discount, before tax. */
export function lineTaxable(item: Pick<LineItem, "qty" | "rate" | "discountBp">): Paise {
  return roundHalfUp((item.qty * item.rate * (BP_PER_UNIT - item.discountBp)) / BP_PER_UNIT);
}

function calcLine(item: LineItem, taxApplied: boolean, interState: boolean): LineResult {
  const taxable = lineTaxable(item);
  if (!taxApplied) return { id: item.id, taxable, cgst: 0, sgst: 0, igst: 0, total: taxable };
  if (interState) {
    const igst = applyBp(taxable, item.gstRateBp);
    return { id: item.id, taxable, cgst: 0, sgst: 0, igst, total: taxable + igst };
  }
  // CGST and SGST are rounded separately so they are always equal.
  const half = applyBp(taxable, item.gstRateBp / 2);
  return { id: item.id, taxable, cgst: half, sgst: half, igst: 0, total: taxable + half * 2 };
}

type CalcInput = Pick<DocumentData, "type" | "taxEnabled" | "items" | "placeOfSupply"> & {
  extra?: Partial<Pick<DocumentData["extra"], "tdsBp" | "retentionBp">>;
  seller: Pick<DocumentData["seller"], "stateCode">;
};

/** All totals for a document. Pure: same input, same output. */
export function calcTotals(doc: CalcInput): Totals {
  const taxApplied = isTaxApplied(doc);
  const isInterState = doc.seller.stateCode !== doc.placeOfSupply;
  const lines = doc.items.map((item) => calcLine(item, taxApplied, isInterState));

  const groupsByRate = new Map<Bp, TaxGroup>();
  if (taxApplied) {
    doc.items.forEach((item, i) => {
      const line = lines[i]!;
      const group = groupsByRate.get(item.gstRateBp) ?? {
        gstRateBp: item.gstRateBp,
        taxable: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
      };
      group.taxable += line.taxable;
      group.cgst += line.cgst;
      group.sgst += line.sgst;
      group.igst += line.igst;
      groupsByRate.set(item.gstRateBp, group);
    });
  }

  const sum = (key: keyof Omit<LineResult, "id">) => lines.reduce((acc, l) => acc + l[key], 0);
  const taxable = sum("taxable");
  const cgst = sum("cgst");
  const sgst = sum("sgst");
  const igst = sum("igst");
  const exact = sum("total");
  const grandTotal = roundHalfUp(exact / 100) * 100;

  // TDS (e.g. 194J) and retention are worked out on the value before GST.
  const deductions: Deduction[] = (DOC_CONFIG[doc.type].deductions ?? [])
    .map((kind) => {
      const bp = (kind === "tds" ? doc.extra?.tdsBp : doc.extra?.retentionBp) ?? 0;
      return { kind, bp, amount: roundHalfUp((taxable * bp) / BP_PER_UNIT) };
    })
    .filter((d) => d.bp > 0);
  const netPayable = grandTotal - deductions.reduce((a, d) => a + d.amount, 0);

  return {
    lines,
    groups: [...groupsByRate.values()].sort((a, b) => a.gstRateBp - b.gstRateBp),
    taxable,
    cgst,
    sgst,
    igst,
    tax: cgst + sgst + igst,
    roundOff: grandTotal - exact,
    grandTotal,
    isInterState,
    taxApplied,
    deductions,
    netPayable,
  };
}
