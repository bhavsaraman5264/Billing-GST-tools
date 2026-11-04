import type { DocType, DocumentData, DocumentExtra } from "./types";

export type TaxSetting = "always" | "never" | "optional";

export interface DocConfig {
  /** Number prefix: INV/2026-27/0001. */
  prefix: string;
  tax: TaxSetting;
  /** Default for the tax toggle when tax is "optional". */
  taxDefault?: boolean;
  /** "simple" hides HSN, qty, unit, discount and GST columns (receipt). */
  itemMode: "full" | "simple";
  /** Extra fields shown on the form for this type, in order. */
  fields: readonly (keyof DocumentExtra)[];
  /** Credit/debit notes must reference the original invoice. */
  requiresRef?: boolean;
  /** Show the "ship to" address option. */
  shipTo?: boolean;
  /** Show bank and UPI payment details. */
  payment: boolean;
  /** Print a composition / non-GST declaration. */
  declaration?: "composition";
  /** Types this document can be converted into. */
  convertTo?: readonly DocType[];
  /** Default copies, e.g. challans travel with goods in triplicate. */
  defaultCopies: 1 | 2 | 3;
  /** Who the two parties are. Defaults: "seller" issues to "buyer". */
  roles?: { from: PartyRole; to: PartyRole };
  /** Amounts in a foreign currency, with INR value (export invoice). */
  currency?: boolean;
  /** Amounts held back after the total (TDS, retention money). */
  deductions?: readonly ("tds" | "retention")[];
  /** Show previous / cumulative quantity columns (RA bill). */
  cumulativeQty?: boolean;
  /** Printed declaration under the totals. */
  note?: "lut" | "rcm";
}

export type PartyRole =
  "seller" | "buyer" | "vendor" | "contractor" | "client" | "consignor" | "consignee";

const CORE_CONFIG = {
  invoice: {
    prefix: "INV",
    tax: "always",
    itemMode: "full",
    fields: ["dueDate"],
    shipTo: true,
    payment: true,
    defaultCopies: 1,
  },
  bill_of_supply: {
    prefix: "BOS",
    tax: "never",
    itemMode: "full",
    fields: ["dueDate"],
    shipTo: true,
    payment: true,
    declaration: "composition",
    defaultCopies: 1,
  },
  challan: {
    prefix: "DC",
    tax: "optional",
    taxDefault: false,
    itemMode: "full",
    fields: ["reason", "vehicleNo", "transporter"],
    shipTo: true,
    payment: false,
    defaultCopies: 3,
  },
  credit_note: {
    prefix: "CN",
    tax: "always",
    itemMode: "full",
    fields: ["refInvoiceNo", "refInvoiceDate", "reason"],
    requiresRef: true,
    payment: false,
    defaultCopies: 1,
  },
  debit_note: {
    prefix: "DN",
    tax: "always",
    itemMode: "full",
    fields: ["refInvoiceNo", "refInvoiceDate", "reason"],
    requiresRef: true,
    payment: true,
    defaultCopies: 1,
  },
  quotation: {
    prefix: "QT",
    tax: "always",
    itemMode: "full",
    fields: ["validTill"],
    payment: false,
    convertTo: ["invoice", "proforma"],
    defaultCopies: 1,
  },
  estimate: {
    prefix: "EST",
    tax: "optional",
    taxDefault: true,
    itemMode: "full",
    fields: ["validTill"],
    payment: false,
    convertTo: ["invoice", "quotation"],
    defaultCopies: 1,
  },
  proforma: {
    prefix: "PI",
    tax: "always",
    itemMode: "full",
    fields: ["validTill"],
    payment: true,
    convertTo: ["invoice"],
    defaultCopies: 1,
  },
  cash_memo: {
    prefix: "CM",
    tax: "optional",
    taxDefault: false,
    itemMode: "full",
    fields: ["paymentMode"],
    payment: true,
    defaultCopies: 1,
  },
  receipt: {
    prefix: "RCP",
    tax: "never",
    itemMode: "simple",
    fields: ["paymentMode", "paymentRef", "refInvoiceNo"],
    payment: false,
    defaultCopies: 1,
  },
} satisfies Partial<Record<DocType, DocConfig>>;

const MORE_CONFIG = {
  purchase_order: {
    prefix: "PO",
    tax: "always",
    itemMode: "full",
    fields: ["deliveryDate", "validTill"],
    shipTo: true,
    payment: false,
    defaultCopies: 2,
    roles: { from: "buyer", to: "vendor" },
  },
  work_order: {
    prefix: "WO",
    tax: "optional",
    taxDefault: true,
    itemMode: "full",
    fields: ["deliveryDate"],
    shipTo: true,
    payment: false,
    defaultCopies: 2,
    roles: { from: "client", to: "contractor" },
  },
  export_invoice: {
    prefix: "EXP",
    tax: "never",
    itemMode: "full",
    fields: ["currency", "exchangeRate", "lutNumber", "portOfLoading", "destinationCountry"],
    payment: true,
    defaultCopies: 1,
    currency: true,
    note: "lut",
  },
  freelancer_invoice: {
    prefix: "FL",
    tax: "optional",
    taxDefault: false,
    itemMode: "full",
    fields: ["dueDate", "tdsBp"],
    payment: true,
    defaultCopies: 1,
    deductions: ["tds"],
  },
  bilty: {
    prefix: "LR",
    tax: "optional",
    taxDefault: false,
    itemMode: "full",
    fields: ["fromCity", "toCity", "vehicleNo", "freightTerms", "packages", "weight"],
    shipTo: false,
    payment: false,
    defaultCopies: 3,
    roles: { from: "consignor", to: "consignee" },
    note: "rcm",
  },
  ra_bill: {
    prefix: "RA",
    tax: "always",
    itemMode: "full",
    fields: ["workOrderNo", "retentionBp"],
    payment: true,
    defaultCopies: 1,
    deductions: ["retention"],
    cumulativeQty: true,
    roles: { from: "contractor", to: "client" },
  },
} satisfies Partial<Record<DocType, DocConfig>>;

export const DOC_CONFIG: Record<DocType, DocConfig> = { ...CORE_CONFIG, ...MORE_CONFIG };

/** Whether tax is calculated for this document, given its type and the user's toggle. */
export function isTaxApplied(doc: Pick<DocumentData, "type" | "taxEnabled">): boolean {
  const setting = DOC_CONFIG[doc.type].tax;
  return setting === "always" || (setting === "optional" && doc.taxEnabled);
}
