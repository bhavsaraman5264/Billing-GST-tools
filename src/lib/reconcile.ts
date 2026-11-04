/**
 * Reconciliation helpers: CSV parsing, column guessing, and matching purchase records
 * with GSTR-2B. Pure functions, so they run in the browser on the user's own files.
 */
import { rupeesToPaise, type Paise } from "./money";

/** Parses CSV text (commas or tabs, quoted fields, "" escapes). Empty lines are skipped. */
export function parseCsv(text: string): string[][] {
  const sample = text.slice(0, 2000);
  const delimiter =
    (sample.match(/\t/g)?.length ?? 0) > (sample.match(/,/g)?.length ?? 0) ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  row.push(field.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export const RECORD_FIELDS = ["gstin", "invoiceNo", "date", "taxable", "tax"] as const;
export type RecordField = (typeof RECORD_FIELDS)[number];
export type ColumnMap = Record<RecordField, number>;

const GUESS: Record<RecordField, RegExp> = {
  gstin: /gstin|gst no|supplier gst|ctin/i,
  invoiceNo: /inv(oice)?\s*(no|number|#)|bill\s*no|document\s*no|^invoice$/i,
  date: /date/i,
  taxable: /taxable/i,
  tax: /total\s*tax|tax\s*amount|^tax$|igst\+cgst|itc/i,
};

/** Finds the header row (first row with a GSTIN-like column) and guesses columns from it. */
export function guessColumns(rows: string[][]): { headerRow: number; map: Partial<ColumnMap> } {
  const headerRow = Math.max(
    0,
    rows.findIndex((r) => r.some((c) => GUESS.gstin.test(c))),
  );
  const header = rows[headerRow] ?? [];
  const map: Partial<ColumnMap> = {};
  for (const field of RECORD_FIELDS) {
    const idx = header.findIndex((c) => GUESS[field].test(c));
    if (idx >= 0) map[field] = idx;
  }
  return { headerRow, map };
}

export interface TaxRecord {
  gstin: string;
  invoiceNo: string;
  date: string;
  taxable: Paise;
  tax: Paise;
  /** 1-based row number in the source file, for the report. */
  row: number;
}

/** Same invoice written differently: "INV/0012", "inv-12", "12" all become "12" (with prefix letters kept). */
export function normalizeInvoiceNo(no: string): string {
  const cleaned = no.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.replace(/(\D*)0*(\d+)$/, "$1$2").replace(/^(INV|BILL|TI|GST)/, "");
}

export function toRecords(rows: string[][], headerRow: number, map: ColumnMap): TaxRecord[] {
  return rows
    .slice(headerRow + 1)
    .map((r, i) => ({
      gstin: (r[map.gstin] ?? "").toUpperCase().replace(/\s/g, ""),
      invoiceNo: r[map.invoiceNo] ?? "",
      date: r[map.date] ?? "",
      taxable: rupeesToPaise(r[map.taxable] ?? "") ?? 0,
      tax: rupeesToPaise(r[map.tax] ?? "") ?? 0,
      row: headerRow + i + 2,
    }))
    .filter((r) => r.gstin.length === 15 && r.invoiceNo);
}

export type MatchStatus = "matched" | "mismatch" | "onlyBooks" | "only2b";

export interface MatchRow {
  status: MatchStatus;
  key: string;
  books?: TaxRecord;
  gstr2b?: TaxRecord;
  taxDiff: Paise;
}

export interface MatchSummary {
  rows: MatchRow[];
  counts: Record<MatchStatus, number>;
  booksTax: Paise;
  gstr2bTax: Paise;
}

/**
 * Matches by supplier GSTIN + normalised invoice number. Amounts within `tolerance`
 * (default ₹1) count as matched.
 */
export function matchPurchases(
  books: TaxRecord[],
  gstr2b: TaxRecord[],
  tolerance: Paise = 100,
): MatchSummary {
  const key = (r: TaxRecord) => `${r.gstin}|${normalizeInvoiceNo(r.invoiceNo)}`;
  const twoB = new Map<string, TaxRecord>();
  for (const r of gstr2b) twoB.set(key(r), r);

  const rows: MatchRow[] = [];
  const seen = new Set<string>();
  for (const b of books) {
    const k = key(b);
    const g = twoB.get(k);
    if (!g) {
      rows.push({ status: "onlyBooks", key: k, books: b, taxDiff: b.tax });
      continue;
    }
    seen.add(k);
    const diff = b.tax - g.tax;
    const same = Math.abs(diff) <= tolerance && Math.abs(b.taxable - g.taxable) <= tolerance;
    rows.push({
      status: same ? "matched" : "mismatch",
      key: k,
      books: b,
      gstr2b: g,
      taxDiff: diff,
    });
  }
  for (const [k, g] of twoB)
    if (!seen.has(k)) rows.push({ status: "only2b", key: k, gstr2b: g, taxDiff: -g.tax });

  const counts = { matched: 0, mismatch: 0, onlyBooks: 0, only2b: 0 };
  for (const r of rows) counts[r.status]++;
  return {
    rows,
    counts,
    booksTax: books.reduce((a, r) => a + r.tax, 0),
    gstr2bTax: gstr2b.reduce((a, r) => a + r.tax, 0),
  };
}

export interface PeriodRow {
  period: string;
  gstr1Taxable: Paise;
  gstr1Tax: Paise;
  gstr3bTaxable: Paise;
  gstr3bTax: Paise;
}

export interface PeriodDiff extends PeriodRow {
  taxableDiff: Paise;
  taxDiff: Paise;
  ok: boolean;
}

/** GSTR-1 (declared sales) vs GSTR-3B (tax paid), period by period. */
export function compareReturns(rows: PeriodRow[], tolerance: Paise = 100): PeriodDiff[] {
  return rows.map((r) => {
    const taxableDiff = r.gstr1Taxable - r.gstr3bTaxable;
    const taxDiff = r.gstr1Tax - r.gstr3bTax;
    return {
      ...r,
      taxableDiff,
      taxDiff,
      ok: Math.abs(taxableDiff) <= tolerance && Math.abs(taxDiff) <= tolerance,
    };
  });
}
