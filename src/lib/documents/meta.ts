import { formatBp } from "../money";
import type { Locale } from "../words";
import { currencyInWords, amountInWords } from "../words";
import { DOC_CONFIG, type PartyRole } from "./config";
import type { DocLabels } from "./labels";
import type { Currency, DocumentData } from "./types";

export function formatDocDate(iso: string | undefined, locale: Locale): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Label/value pairs printed in the document header, in form order. */
export function metaRows(
  doc: DocumentData,
  L: DocLabels,
  locale: Locale,
  numberFallback = "",
): [string, string][] {
  const cfg = DOC_CONFIG[doc.type];
  const rows: [string, string][] = [];
  const number = doc.number || numberFallback;
  if (number) rows.push([L.number[doc.type], number]);
  rows.push([L.date, formatDocDate(doc.date, locale)]);
  const e = doc.extra;
  for (const f of cfg.fields) {
    const v = e[f];
    if (v === undefined || v === "" || v === 0) continue;
    switch (f) {
      case "dueDate":
      case "validTill":
      case "refInvoiceDate":
      case "deliveryDate":
        rows.push([L[f], formatDocDate(String(v), locale)]);
        break;
      case "paymentMode":
        rows.push([L.paymentModeLabel, L.paymentMode[e.paymentMode!]]);
        break;
      case "freightTerms":
        rows.push([L.freightTerms, L.freight[e.freightTerms!]]);
        break;
      case "tdsBp":
      case "retentionBp":
        rows.push([L[f], formatBp(Number(v))]);
        break;
      case "exchangeRate":
        rows.push([L.exchangeRate, `1 ${docCurrency(doc)} = ₹${v}`]);
        break;
      case "currency":
        break; // shown with the amounts instead
      default:
        rows.push([L[f], String(v)]);
    }
  }
  return rows;
}

export function docCurrency(doc: DocumentData): Currency {
  return DOC_CONFIG[doc.type].currency ? (doc.extra.currency ?? "USD") : "INR";
}

const SYMBOLS: Partial<Record<Currency, string>> = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

/** Formats an amount in the document's currency: "₹1,23,456.00" or "USD 1,234.50". */
export function docMoney(doc: DocumentData): (minor: number) => string {
  const cur = docCurrency(doc);
  if (cur === "INR") {
    const f = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });
    return (p) => f.format(p / 100);
  }
  const f = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sym = SYMBOLS[cur];
  return (p) => (sym ? `${sym}${f.format(p / 100)}` : `${cur} ${f.format(p / 100)}`);
}

export function docWords(doc: DocumentData, amount: number, locale: Locale): string {
  const cur = docCurrency(doc);
  return cur === "INR" ? amountInWords(amount, locale) : currencyInWords(amount, cur);
}

/** INR value of a foreign-currency amount, or null when there is no valid rate. */
export function inrValue(doc: DocumentData, minor: number): number | null {
  if (docCurrency(doc) === "INR") return null;
  const rate = Number(String(doc.extra.exchangeRate ?? "").replace(/,/g, ""));
  return Number.isFinite(rate) && rate > 0 ? Math.round(minor * rate) : null;
}

/** Party box titles for this document type. */
export function partyTitles(doc: DocumentData, L: DocLabels): { from: string; to: string } {
  const roles = DOC_CONFIG[doc.type].roles;
  if (!roles) return { from: L.from, to: doc.type === "receipt" ? L.receivedFrom : L.billTo };
  const t = (r: PartyRole) => L.role[r];
  return { from: t(roles.from), to: t(roles.to) };
}
