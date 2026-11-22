/**
 * Edge cases: HSN finder, Old vs New rates, GSTR-1 vs 3B reconciler, GSTR-2B matcher,
 * Rent receipt and Salary slip.
 */
import { describe, expect, it } from "vitest";
import { HSN_ITEMS, searchHsn } from "../../src/data/hsn";
import { GST_SLABS_BP } from "../../src/lib/gst/rates";
import {
  calcSalary,
  esiEmployee,
  MAX_RENT_MONTHS,
  pfEmployee,
  rentMonths,
  rentReceipts,
  rentWarnings,
  type SalarySlipInput,
} from "../../src/lib/payroll";
import {
  compareReturns,
  guessColumns,
  matchPurchases,
  normalizeInvoiceNo,
  parseCsv,
  toRecords,
  type TaxRecord,
} from "../../src/lib/reconcile";

// ---------------------------------------------------------------------------
describe("HSN data and finder", () => {
  it("every item has code, both names and GST 2.0 rates", () => {
    for (const it of HSN_ITEMS) {
      expect(it.code).toMatch(/^\d{4}(–\d{4})?$|^\d{2}–\d{2}$/);
      expect(it.en.length).toBeGreaterThan(2);
      expect(it.hi).toMatch(/[ऀ-ॿ]/);
      expect(GST_SLABS_BP as readonly number[]).toContain(it.newBp);
      if (it.note) expect(it.note.hi.length).toBeGreaterThan(2);
    }
  });

  it("no duplicate entries", () => {
    const keys = HSN_ITEMS.map((i) => `${i.code}|${i.en}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("empty or blank query returns everything", () => {
    expect(searchHsn("")).toHaveLength(HSN_ITEMS.length);
    expect(searchHsn("   ")).toHaveLength(HSN_ITEMS.length);
  });

  it("search by code prefix, range code, words, case and Hindi", () => {
    expect(searchHsn("84").every((i) => i.code.startsWith("84"))).toBe(true);
    expect(searchHsn("61").map((i) => i.code)).toContain("61–62");
    expect(searchHsn("CEMENT")[0]!.code).toBe("2523");
    expect(searchHsn("small cars")).toHaveLength(1);
    expect(searchHsn("साबुन")[0]!.code).toBe("3401");
    expect(searchHsn("zzzz")).toEqual([]);
  });

  it("rate comparison: items that went down and up", () => {
    const down = HSN_ITEMS.filter((i) => i.newBp < i.oldBp);
    const up = HSN_ITEMS.filter((i) => i.newBp > i.oldBp);
    expect(down.length).toBeGreaterThan(20);
    expect(up.map((i) => i.code)).toEqual(expect.arrayContaining(["2202", "2701"]));
  });
});

// ---------------------------------------------------------------------------
describe("CSV parsing", () => {
  it.each([
    ["", []],
    ["\n\n", []],
    ["a", [["a"]]],
    ["a,b\n", [["a", "b"]]],
    ["a,,c", [["a", "", "c"]]],
  ])("%j", (input, rows) => {
    expect(parseCsv(input)).toEqual(rows);
  });

  it("quoted newlines and commas stay in one field", () => {
    expect(parseCsv('"line 1\nline 2","a,b"\nx,y')).toEqual([
      ["line 1\nline 2", "a,b"],
      ["x", "y"],
    ]);
  });

  it("Windows line endings and trailing spaces", () => {
    expect(parseCsv("a , b \r\nc,d\r\n")).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("an Excel UTF-8 BOM does not break the header guess", () => {
    const rows = parseCsv(
      "﻿GSTIN,Invoice No,Date,Taxable Value,Total Tax\n27AAPFU0939F1ZV,1,x,100,18",
    );
    expect(guessColumns(rows).map.invoiceNo).toBe(1);
  });
});

describe("GSTR-2B vs purchase matcher", () => {
  const rec = (gstin: string, invoiceNo: string, tax: number, taxable = tax * 5): TaxRecord => ({
    gstin,
    invoiceNo,
    date: "",
    taxable,
    tax,
    row: 1,
  });
  const G = "27AAPFU0939F1ZV";

  it("invoice numbers written differently still match", () => {
    expect(normalizeInvoiceNo("INV/2026-27/0012")).toBe(normalizeInvoiceNo("2026270012"));
    expect(normalizeInvoiceNo(" inv-007 ")).toBe("7");
    expect(normalizeInvoiceNo("A-001")).not.toBe(normalizeInvoiceNo("B-001"));
  });

  it("difference up to ₹1 counts as matched; more is a mismatch", () => {
    expect(
      matchPurchases([rec(G, "1", 10_000)], [rec(G, "1", 10_100, 50_000)]).counts.matched,
    ).toBe(1);
    expect(
      matchPurchases([rec(G, "1", 10_000)], [rec(G, "1", 10_101, 50_000)]).counts.mismatch,
    ).toBe(1);
  });

  it("same invoice number from two suppliers are different invoices", () => {
    const r = matchPurchases([rec(G, "1", 100)], [rec("29AAPFU0939F1ZQ", "1", 100)]);
    expect(r.counts).toEqual({ matched: 0, mismatch: 0, onlyBooks: 1, only2b: 1 });
  });

  it("empty files", () => {
    expect(matchPurchases([], []).counts).toEqual({
      matched: 0,
      mismatch: 0,
      onlyBooks: 0,
      only2b: 0,
    });
    expect(matchPurchases([rec(G, "1", 1)], []).counts.onlyBooks).toBe(1);
  });

  it("rows without a 15-character GSTIN or invoice number are skipped", () => {
    const rows = parseCsv(
      "GSTIN,Invoice No,Date,Taxable,Total Tax\nBAD,1,,100,18\n27AAPFU0939F1ZV,,,100,18\n27aapfu0939f1zv,5,,100,18",
    );
    const { headerRow, map } = guessColumns(rows);
    const out = toRecords(rows, headerRow, {
      gstin: 0,
      invoiceNo: 1,
      date: 2,
      taxable: 3,
      tax: 4,
      ...map,
    });
    expect(out).toHaveLength(1);
    expect(out[0]!.gstin).toBe("27AAPFU0939F1ZV"); // upper-cased
  });

  it("amounts with commas and ₹ are read; bad amounts become 0", () => {
    const rows = parseCsv(
      'GSTIN,Invoice No,Date,Taxable,Total Tax\n27AAPFU0939F1ZV,9,,"₹1,000.50",n/a',
    );
    const out = toRecords(rows, 0, { gstin: 0, invoiceNo: 1, date: 2, taxable: 3, tax: 4 });
    expect(out[0]).toMatchObject({ taxable: 100_050, tax: 0, row: 2 });
  });
});

describe("GSTR-1 vs GSTR-3B reconciler", () => {
  const row = (r1: number, b3: number) => ({
    period: "M",
    gstr1Taxable: r1 * 5,
    gstr1Tax: r1,
    gstr3bTaxable: b3 * 5,
    gstr3bTax: b3,
  });

  it("±₹1 is fine; more is flagged with the sign of the gap", () => {
    const [a, b, c] = compareReturns([row(10_000, 9_950), row(10_000, 10_000), row(9_000, 10_000)]);
    expect(a!.ok).toBe(false); // taxable differs by 250
    expect(b!.ok).toBe(true);
    expect(c!.taxDiff).toBe(-1_000); // paid more than declared
  });

  it("empty year and zero months are all OK", () => {
    expect(compareReturns([])).toEqual([]);
    expect(compareReturns([row(0, 0)])[0]!.ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------
describe("Rent receipt", () => {
  const base = {
    tenant: "A",
    landlord: "B",
    landlordPan: "",
    address: "X",
    monthlyRent: 800_000,
    fromMonth: "2026-04",
    toMonth: "2027-03",
    paymentMode: "upi" as const,
    receiptDay: "last" as const,
  };

  it("single month, reversed range, and the 24-month cap", () => {
    expect(rentMonths("2026-04", "2026-04")).toEqual(["2026-04"]);
    expect(rentMonths("2026-05", "2026-04")).toEqual([]);
    expect(rentMonths("2020-01", "2030-12")).toHaveLength(MAX_RENT_MONTHS);
  });

  it("fixed receipt day is clamped to short months", () => {
    const r = rentReceipts({ ...base, fromMonth: "2027-02", toMonth: "2027-04", receiptDay: 31 });
    expect(r.map((x) => x.date)).toEqual(["2027-02-28", "2027-03-31", "2027-04-30"]);
    expect(r.map((x) => x.no)).toEqual([1, 2, 3]);
  });

  it("PAN needed only above ₹1 lakh a year", () => {
    const panOnly = (o: Partial<typeof base>) =>
      rentWarnings({ ...base, ...o }).filter((w) => w !== "revenueStamp");
    expect(panOnly({ monthlyRent: 833_300 })).toEqual([]); // ₹99,996 a year
    expect(panOnly({ monthlyRent: 833_400 })).toEqual(["panRequired"]); // ₹1,00,008
    expect(panOnly({ landlordPan: "abcde1234f" })).toEqual([]); // lower case accepted
    expect(panOnly({ landlordPan: "ABC" })).toEqual(["panInvalid"]);
  });

  it("revenue stamp above ₹5,000 whatever the payment mode (Stamp Act, Art. 53)", () => {
    for (const paymentMode of ["cash", "upi", "bank", "cheque"] as const) {
      expect(rentWarnings({ ...base, paymentMode, monthlyRent: 500_000 })).toEqual([]);
      expect(rentWarnings({ ...base, paymentMode, monthlyRent: 500_100 })).toEqual([
        "revenueStamp",
      ]);
    }
  });
});

describe("Salary slip", () => {
  const slip = (o: Partial<SalarySlipInput> = {}): SalarySlipInput => ({
    employer: { name: "E", address: "" },
    employee: {
      name: "",
      code: "",
      designation: "",
      department: "",
      pan: "",
      uan: "",
      bankAccount: "",
      joiningDate: "",
    },
    month: "2027-02",
    paidDays: 28,
    earnings: [
      { id: "1", label: "Basic", amount: 3_000_000 },
      { id: "2", label: "HRA", amount: 1_000_000 },
    ],
    deductions: [{ id: "3", label: "PF", amount: 180_000 }],
    prorate: true,
    ...o,
  });

  it("full month paid in February (28 days) is not reduced", () => {
    const r = calcSalary(slip());
    expect([r.daysInMonth, r.gross, r.net]).toEqual([28, 4_000_000, 3_820_000]);
  });

  it("0 paid days gives 0 gross; more paid days than the month is capped", () => {
    expect(calcSalary(slip({ paidDays: 0 })).gross).toBe(0);
    expect(calcSalary(slip({ paidDays: 40 })).gross).toBe(4_000_000);
  });

  it("without prorating, paid days do not change the amounts", () => {
    expect(calcSalary(slip({ paidDays: 1, prorate: false })).gross).toBe(4_000_000);
  });

  it("deductions larger than pay give a negative net (shown, not hidden)", () => {
    expect(
      calcSalary(slip({ deductions: [{ id: "x", label: "Advance", amount: 5_000_000 }] })).net,
    ).toBe(-1_000_000);
  });

  it("wage share: basic, DA and Hindi labels count as wages", () => {
    expect(calcSalary(slip()).wageShareBp).toBe(7_500);
    const da = calcSalary(
      slip({
        earnings: [
          { id: "1", label: "Dearness Allowance", amount: 100 },
          { id: "2", label: "मूल वेतन", amount: 100 },
          { id: "3", label: "Bonus", amount: 200 },
        ],
      }),
    );
    expect(da.wageShareBp).toBe(5_000);
    expect(calcSalary(slip({ earnings: [] })).wageShareBp).toBe(0);
  });

  it("PF: capped at ₹25,000 wages (from 17 Sep 2026) unless uncapped; ESI only up to ₹21,000 gross", () => {
    expect(pfEmployee(1_000_000)).toBe(120_000);
    expect(pfEmployee(5_000_000)).toBe(300_000);
    expect(pfEmployee(5_000_000, false)).toBe(600_000);
    expect(esiEmployee(2_100_000)).toBe(15_800); // 157.5 → ₹158
    expect(esiEmployee(2_100_001)).toBe(0);
    expect(esiEmployee(0)).toBe(0);
  });
});
