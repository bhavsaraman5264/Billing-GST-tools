import type { StateCode } from "../gst/states";
import type { Bp, Paise } from "../money";

export const DOC_TYPES = [
  "invoice",
  "bill_of_supply",
  "challan",
  "credit_note",
  "debit_note",
  "quotation",
  "estimate",
  "proforma",
  "cash_memo",
  "receipt",
  "purchase_order",
  "work_order",
  "export_invoice",
  "freelancer_invoice",
  "bilty",
  "ra_bill",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const PAYMENT_MODES = ["cash", "upi", "bank", "cheque", "card"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

/** Currencies for export invoices. INR is the default for everything else. */
export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const FREIGHT_TERMS = ["paid", "toPay", "toBeBilled"] as const;
export type FreightTerms = (typeof FREIGHT_TERMS)[number];

export interface Party {
  name: string;
  /** Empty for an unregistered party. */
  gstin?: string;
  address: string;
  stateCode: StateCode;
  phone?: string;
  email?: string;
}

export interface LineItem {
  /** Stable id for UI keys. */
  id: string;
  description: string;
  hsn?: string;
  /** Up to 3 decimals, e.g. 1.25 kg. */
  qty: number;
  unit: string;
  /** Price per unit, before tax. */
  rate: Paise;
  discountBp: Bp;
  gstRateBp: Bp;
  /** RA bill only: quantity already billed in earlier bills. */
  prevQty?: number;
}

export interface DocumentExtra {
  dueDate: string;
  validTill: string;
  refInvoiceNo: string;
  refInvoiceDate: string;
  reason: string;
  vehicleNo: string;
  transporter: string;
  paymentMode: PaymentMode;
  /** UPI transaction id, cheque number, etc. */
  paymentRef: string;
  deliveryDate: string;
  /** Export invoice. */
  currency: Currency;
  /** INR per 1 unit of currency, as typed ("83.25"). */
  exchangeRate: string;
  lutNumber: string;
  portOfLoading: string;
  destinationCountry: string;
  /** Freelancer invoice: TDS the client will deduct, in basis points (1000 = 10%). */
  tdsBp: number;
  /** RA bill: retention money held back, in basis points. */
  retentionBp: number;
  workOrderNo: string;
  /** Bilty / LR. */
  fromCity: string;
  toCity: string;
  freightTerms: FreightTerms;
  packages: string;
  weight: string;
}

export interface BankDetails {
  name: string;
  accountNo: string;
  ifsc: string;
  branch?: string;
}

export interface UpiDetails {
  vpa: string;
  payeeName: string;
}

export interface DocumentData {
  schemaVersion: 1;
  type: DocType;
  number: string;
  /** ISO date, "2026-11-03". */
  date: string;
  seller: Party;
  buyer: Party;
  /** Separate delivery address, when goods go somewhere other than the buyer's address. */
  shipTo?: Party;
  placeOfSupply: StateCode;
  items: LineItem[];
  reverseCharge: boolean;
  /** Only read for doc types whose tax setting is "optional". */
  taxEnabled: boolean;
  extra: Partial<DocumentExtra>;
  notes?: string;
  terms?: string;
  bank?: BankDetails;
  upi?: UpiDetails;
  /** PNG/JPEG data URL, kept small (≤ ~200 KB). */
  logoDataUrl?: string;
  signatureDataUrl?: string;
}

/** Output options chosen at download/print time (not part of the document itself). */
export type PaperSize = "a4" | "a5" | "thermal80" | "thermal58";
export type CopyLabel = "original" | "duplicate" | "triplicate";

export interface OutputOptions {
  paper: PaperSize;
  copies: CopyLabel[];
  locale: "en" | "hi";
}
