import { describe, expect, it } from "vitest";
import { searchHsn } from "../src/data/hsn";
import {
  compareReturns,
  guessColumns,
  matchPurchases,
  normalizeInvoiceNo,
  parseCsv,
  toRecords,
  type ColumnMap,
} from "../src/lib/reconcile";

describe("parseCsv", () => {
  it("handles quotes, commas inside quotes and CRLF", () => {
    expect(parseCsv('a,"b, c","d ""q"""\r\n1,2,3\r\n\r\n')).toEqual([
      ["a", "b, c", 'd "q"'],
      ["1", "2", "3"],
    ]);
  });

  it("detects tab-separated data pasted from Excel", () => {
    expect(parseCsv("x\ty\n1\t2")).toEqual([
      ["x", "y"],
      ["1", "2"],
    ]);
  });
});

describe("matching", () => {
  const csv = `Title row
GSTIN of supplier,Invoice number,Invoice date,Taxable value,Total tax
27AAPFU0939F1ZV,INV/0012,01-10-2026,"10,000.00",1800
24AAACB1234C1Z5,77,02-10-2026,5000,900
29AAACC1111D1Z1,A-5,03-10-2026,2000,360`;

  it("guesses the header row and columns", () => {
    const rows = parseCsv(csv);
    const { headerRow, map } = guessColumns(rows);
    expect(headerRow).toBe(1);
    expect(map).toEqual({ gstin: 0, invoiceNo: 1, date: 2, taxable: 3, tax: 4 });
  });

  it("normalises invoice numbers", () => {
    expect(normalizeInvoiceNo("INV/0012")).toBe(normalizeInvoiceNo("inv-12"));
    expect(normalizeInvoiceNo("A-05")).toBe("A5");
  });

  it("classifies matched, mismatched and missing invoices", () => {
    const rows = parseCsv(csv);
    const { headerRow, map } = guessColumns(rows);
    const books = toRecords(rows, headerRow, map as ColumnMap);
    const twoB = [
      { ...books[0]!, invoiceNo: "INV-12" },
      { ...books[1]!, tax: 450 * 100 },
      { gstin: "07AAACZ9999Z1Z9", invoiceNo: "9", date: "", taxable: 100_00, tax: 18_00, row: 9 },
    ];
    const r = matchPurchases(books, twoB);
    expect(r.counts).toEqual({ matched: 1, mismatch: 1, onlyBooks: 1, only2b: 1 });
    expect(r.booksTax).toBe(180_000 + 90_000 + 36_000);
  });

  it("compares GSTR-1 and GSTR-3B by period", () => {
    const [a, b] = compareReturns([
      {
        period: "Apr",
        gstr1Taxable: 100_000,
        gstr1Tax: 18_000,
        gstr3bTaxable: 100_000,
        gstr3bTax: 18_000,
      },
      {
        period: "May",
        gstr1Taxable: 100_000,
        gstr1Tax: 18_000,
        gstr3bTaxable: 90_000,
        gstr3bTax: 16_200,
      },
    ]);
    expect(a!.ok).toBe(true);
    expect(b!.taxDiff).toBe(1_800);
  });
});

describe("searchHsn", () => {
  it("finds by code or words", () => {
    expect(searchHsn("2523")[0]!.en).toBe("Cement");
    expect(searchHsn("hair oil")).toHaveLength(1);
    expect(searchHsn("सीमेंट")).toHaveLength(1);
  });
});
