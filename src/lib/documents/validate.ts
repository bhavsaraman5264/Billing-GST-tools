import { validateGstin } from "../gst/gstin";
import { DOC_CONFIG } from "./config";
import { isValidDocNumber } from "./numbering";
import type { DocumentData } from "./types";

export type IssueCode =
  | "sellerName"
  | "buyerName"
  | "number"
  | "noItems"
  | "itemDescription"
  | "itemQty"
  | "itemRate"
  | "refInvoice"
  | "sellerGstin"
  | "buyerGstin"
  | "buyerStateMismatch"
  | "missingHsn"
  | "upiVpa";

export interface Issue {
  code: IssueCode;
  /** Form field path to focus, e.g. "items.2.qty". */
  path: string;
  /** Item row (1-based) when the issue is about an item. */
  row?: number;
}

export interface ValidationResult {
  /** Block download until fixed. */
  errors: Issue[];
  /** Shown to the user, but the document can still be downloaded. */
  warnings: Issue[];
}

const VPA_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

export function validateDocument(doc: DocumentData): ValidationResult {
  const cfg = DOC_CONFIG[doc.type];
  const errors: Issue[] = [];
  const warnings: Issue[] = [];

  if (!doc.seller.name.trim()) errors.push({ code: "sellerName", path: "seller.name" });
  if (!doc.buyer.name.trim()) errors.push({ code: "buyerName", path: "buyer.name" });
  if (doc.number && !isValidDocNumber(doc.number)) errors.push({ code: "number", path: "number" });
  if (doc.items.length === 0) errors.push({ code: "noItems", path: "items" });

  doc.items.forEach((item, i) => {
    const row = i + 1;
    if (!item.description.trim())
      errors.push({ code: "itemDescription", path: `items.${i}.description`, row });
    if (!(item.qty > 0)) errors.push({ code: "itemQty", path: `items.${i}.qty`, row });
    if (!Number.isFinite(item.rate))
      errors.push({ code: "itemRate", path: `items.${i}.rate`, row });
    if (cfg.itemMode === "full" && cfg.tax !== "never" && !item.hsn?.trim())
      warnings.push({ code: "missingHsn", path: `items.${i}.hsn`, row });
  });

  if (cfg.requiresRef && !doc.extra.refInvoiceNo?.trim())
    errors.push({ code: "refInvoice", path: "extra.refInvoiceNo" });

  if (doc.seller.gstin?.trim() && !validateGstin(doc.seller.gstin).ok)
    warnings.push({ code: "sellerGstin", path: "seller.gstin" });

  if (doc.buyer.gstin?.trim()) {
    const result = validateGstin(doc.buyer.gstin);
    if (!result.ok) warnings.push({ code: "buyerGstin", path: "buyer.gstin" });
    else if (result.stateCode !== doc.placeOfSupply && !doc.shipTo)
      warnings.push({ code: "buyerStateMismatch", path: "placeOfSupply" });
  }

  if (doc.upi?.vpa?.trim() && !VPA_RE.test(doc.upi.vpa.trim()))
    warnings.push({ code: "upiVpa", path: "upi.vpa" });

  return { errors, warnings };
}
