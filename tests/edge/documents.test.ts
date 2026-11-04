/**
 * Edge cases for every billing document (invoice, bill of supply, challan, credit/debit note,
 * quotation, estimate, proforma, cash memo, receipt, PO, work order, export, freelancer,
 * bilty, RA bill): defaults, samples, validation, maths, conversion, numbering and labels.
 */
import { describe, expect, it } from "vitest";
import { calcTotals, lineTaxable } from "../../src/lib/documents/calc";
import { DOC_CONFIG, isTaxApplied } from "../../src/lib/documents/config";
import { convertDocument } from "../../src/lib/documents/convert";
import {
  addDaysIso,
  createDocument,
  emptyItem,
  newId,
  sampleDocument,
  todayIso,
} from "../../src/lib/documents/defaults";
import { COPY_ORDER, DOC_LABELS } from "../../src/lib/documents/labels";
import {
  docCurrency,
  docMoney,
  docWords,
  inrValue,
  metaRows,
  partyTitles,
} from "../../src/lib/documents/meta";
import {
  financialYear,
  formatDocNumber,
  isValidDocNumber,
  MAX_DOC_NUMBER_LENGTH,
} from "../../src/lib/documents/numbering";
import { DOC_TYPES, type DocType, type DocumentData } from "../../src/lib/documents/types";
import { validateDocument } from "../../src/lib/documents/validate";
import { gstinChecksum } from "../../src/lib/gst/gstin";

const DATE = "2026-11-03";
const gstin = (first14: string) => first14 + gstinChecksum(first14);

function withItems(
  type: DocType,
  items: Partial<DocumentData["items"][number]>[],
  patch: Partial<DocumentData> = {},
) {
  const doc = sampleDocument(type, DATE);
  doc.items = items.map((p) => ({ ...emptyItem(), description: "Item", ...p }));
  return { ...doc, ...patch };
}

// ---------------------------------------------------------------------------
describe.each(DOC_TYPES)("%s", (type) => {
  const cfg = DOC_CONFIG[type];

  it("blank document has the right shape and defaults", () => {
    const doc = createDocument(type, DATE);
    expect(doc.type).toBe(type);
    expect(doc.items).toHaveLength(1);
    expect(doc.taxEnabled).toBe(cfg.taxDefault ?? cfg.tax === "always");
    if (cfg.fields.includes("validTill")) expect(doc.extra.validTill).toBe(addDaysIso(DATE, 15));
    if (cfg.currency) expect(doc.placeOfSupply).toBe("96");
  });

  it("blank document is rejected until names and items are filled", () => {
    const codes = validateDocument(createDocument(type, DATE)).errors.map((e) => e.code);
    expect(codes).toEqual(expect.arrayContaining(["sellerName", "buyerName", "itemDescription"]));
  });

  it("sample document has no errors", () => {
    expect(validateDocument(sampleDocument(type, DATE)).errors).toEqual([]);
  });

  it("totals add up: grand total = taxable + tax + round off, whole rupees", () => {
    const t = calcTotals(sampleDocument(type, DATE));
    expect(t.grandTotal).toBe(t.taxable + t.tax + t.roundOff);
    expect(t.grandTotal % 100).toBe(0);
    expect(Math.abs(t.roundOff)).toBeLessThanOrEqual(50);
    if (!t.taxApplied) expect(t.tax).toBe(0);
    if (t.taxApplied && !t.isInterState) expect(t.cgst).toBe(t.sgst);
    if (t.isInterState) expect(t.cgst + t.sgst).toBe(0);
    expect(t.netPayable).toBe(t.grandTotal - t.deductions.reduce((a, d) => a + d.amount, 0));
  });

  it("tax setting is respected", () => {
    const on = { type, taxEnabled: true };
    const off = { type, taxEnabled: false };
    if (cfg.tax === "always") expect([isTaxApplied(on), isTaxApplied(off)]).toEqual([true, true]);
    if (cfg.tax === "never") expect([isTaxApplied(on), isTaxApplied(off)]).toEqual([false, false]);
    if (cfg.tax === "optional")
      expect([isTaxApplied(on), isTaxApplied(off)]).toEqual([true, false]);
  });

  it("number with 9999 sequence fits the 16-character GST limit", () => {
    const n = formatDocNumber(type, DATE, 9999);
    expect(n.length).toBeLessThanOrEqual(MAX_DOC_NUMBER_LENGTH);
    expect(isValidDocNumber(n)).toBe(true);
    expect(n.startsWith(cfg.prefix + "/")).toBe(true);
  });

  it("has a title and number label in English and Hindi", () => {
    for (const locale of ["en", "hi"] as const) {
      expect(DOC_LABELS[locale].title[type].length).toBeGreaterThan(2);
      expect(DOC_LABELS[locale].number[type].length).toBeGreaterThan(2);
    }
  });

  it("header rows always start with number and date, and include filled extra fields", () => {
    const doc = sampleDocument(type, DATE);
    doc.number = "X/1";
    const rows = metaRows(doc, DOC_LABELS.en, "en");
    expect(rows[0]).toEqual([DOC_LABELS.en.number[type], "X/1"]);
    expect(rows[1]![0]).toBe("Date");
    expect(rows.every(([k, v]) => k && v)).toBe(true);
  });

  it("party box titles exist in both languages", () => {
    for (const locale of ["en", "hi"] as const) {
      const t = partyTitles(sampleDocument(type, DATE), DOC_LABELS[locale]);
      expect(t.from.length && t.to.length).toBeTruthy();
    }
  });

  it("allowed conversions copy items and drop fields the target does not use", () => {
    for (const to of cfg.convertTo ?? []) {
      const src = sampleDocument(type, DATE);
      const out = convertDocument(src, to, { number: "", date: DATE });
      expect(out.type).toBe(to);
      expect(out.items).toEqual(src.items);
      for (const key of Object.keys(out.extra)) expect(DOC_CONFIG[to].fields).toContain(key);
    }
  });
});

// ---------------------------------------------------------------------------
describe("calculation edge cases", () => {
  it("line value: decimals, 100% discount, zero rate", () => {
    expect(lineTaxable({ qty: 0.001, rate: 100, discountBp: 0 })).toBe(0);
    expect(lineTaxable({ qty: 2.5, rate: 99, discountBp: 0 })).toBe(248); // 247.5 → 248
    expect(lineTaxable({ qty: 10, rate: 10_000, discountBp: 10_000 })).toBe(0);
    expect(lineTaxable({ qty: 5, rate: 0, discountBp: 0 })).toBe(0);
  });

  it("round off: .50 rounds up, .49 rounds down", () => {
    const up = calcTotals(withItems("bill_of_supply", [{ rate: 10_050, gstRateBp: 0 }]));
    expect([up.grandTotal, up.roundOff]).toEqual([10_100, 50]);
    const down = calcTotals(withItems("bill_of_supply", [{ rate: 10_049, gstRateBp: 0 }]));
    expect([down.grandTotal, down.roundOff]).toEqual([10_000, -49]);
  });

  it("place of supply decides IGST vs CGST+SGST", () => {
    const intra = calcTotals(withItems("invoice", [{ rate: 10_000 }], { placeOfSupply: "27" }));
    const inter = calcTotals(withItems("invoice", [{ rate: 10_000 }], { placeOfSupply: "29" }));
    expect([intra.cgst, intra.igst]).toEqual([900, 0]);
    expect([inter.cgst, inter.igst]).toEqual([0, 1_800]);
  });

  it("export invoice never charges GST (LUT)", () => {
    const t = calcTotals(withItems("export_invoice", [{ rate: 10_000, gstRateBp: 1800 }]));
    expect(t.tax).toBe(0);
  });

  it("TDS and retention are on the value before GST, rounded to paise", () => {
    const fl = withItems("freelancer_invoice", [{ rate: 100_000, gstRateBp: 1800 }], {
      taxEnabled: true,
    });
    fl.extra.tdsBp = 1000;
    const t = calcTotals(fl);
    expect(t.deductions).toEqual([{ kind: "tds", bp: 1000, amount: 10_000 }]);
    expect(t.netPayable).toBe(t.grandTotal - 10_000);

    const ra = withItems("ra_bill", [{ rate: 33_333, qty: 1 }]);
    ra.extra.retentionBp = 500;
    expect(calcTotals(ra).deductions[0]!.amount).toBe(1_667); // 1666.65 → 1667
  });

  it("zero TDS means no deduction row; other doc types ignore TDS fields", () => {
    const fl = sampleDocument("freelancer_invoice", DATE);
    fl.extra.tdsBp = 0;
    expect(calcTotals(fl).deductions).toEqual([]);
    const inv = sampleDocument("invoice", DATE);
    inv.extra.tdsBp = 1000;
    expect(calcTotals(inv).deductions).toEqual([]);
  });

  it("100 items with mixed rates stay consistent", () => {
    const items = Array.from({ length: 100 }, (_, i) => ({
      rate: 1_000 + i * 37,
      qty: (i % 7) + 0.5,
      discountBp: (i % 3) * 250,
      gstRateBp: [0, 25, 300, 500, 1800, 4000][i % 6]!,
    }));
    const t = calcTotals(withItems("invoice", items));
    expect(t.groups.map((g) => g.gstRateBp)).toEqual([0, 25, 300, 500, 1800, 4000]);
    expect(t.groups.reduce((a, g) => a + g.taxable, 0)).toBe(t.taxable);
    expect(t.groups.reduce((a, g) => a + g.cgst + g.sgst + g.igst, 0)).toBe(t.tax);
  });
});

// ---------------------------------------------------------------------------
describe("validation edge cases", () => {
  const base = () => sampleDocument("invoice", DATE);

  it("quantity must be above zero; whitespace-only names are empty", () => {
    const d = base();
    d.items[0]!.qty = 0;
    d.seller.name = "   ";
    const codes = validateDocument(d).errors.map((e) => e.code);
    expect(codes).toContain("itemQty");
    expect(codes).toContain("sellerName");
    expect(validateDocument(d).errors.find((e) => e.code === "itemQty")!.row).toBe(1);
  });

  it("no items is an error", () => {
    const d = base();
    d.items = [];
    expect(validateDocument(d).errors.map((e) => e.code)).toContain("noItems");
  });

  it.each(["INV 001", "INV#1", "A".repeat(17)])("bad document number %s", (number) => {
    expect(validateDocument({ ...base(), number }).errors.map((e) => e.code)).toContain("number");
  });

  it("credit and debit notes need the original invoice number", () => {
    for (const type of ["credit_note", "debit_note"] as const) {
      const d = sampleDocument(type, DATE);
      d.extra.refInvoiceNo = " ";
      expect(validateDocument(d).errors.map((e) => e.code)).toContain("refInvoice");
    }
  });

  it("warnings: bad GSTINs, state mismatch, missing HSN, bad UPI", () => {
    const d = base();
    d.seller.gstin = "27AAPFU0939F1ZA"; // wrong checksum
    d.buyer.gstin = gstin("29ABCDE1234F1Z"); // Karnataka
    d.placeOfSupply = "24";
    d.items[0]!.hsn = "";
    d.upi = { vpa: "not a vpa", payeeName: "" };
    const codes = validateDocument(d).warnings.map((w) => w.code);
    expect(codes).toEqual(
      expect.arrayContaining(["sellerGstin", "buyerStateMismatch", "missingHsn", "upiVpa"]),
    );
    expect(validateDocument(d).errors).toEqual([]); // warnings never block download
  });

  it("no state-mismatch warning when goods ship to another address", () => {
    const d = base();
    d.buyer.gstin = gstin("29ABCDE1234F1Z");
    d.placeOfSupply = "24";
    d.shipTo = { name: "Warehouse", address: "Surat", stateCode: "24" };
    expect(validateDocument(d).warnings.map((w) => w.code)).not.toContain("buyerStateMismatch");
  });

  it("no HSN warning for documents without tax or with simple items", () => {
    for (const type of ["bill_of_supply", "receipt"] as const) {
      const d = sampleDocument(type, DATE);
      d.items.forEach((i) => (i.hsn = ""));
      expect(validateDocument(d).warnings.map((w) => w.code)).not.toContain("missingHsn");
    }
  });
});

// ---------------------------------------------------------------------------
describe("conversion", () => {
  it("rejects conversions that are not allowed", () => {
    expect(() =>
      convertDocument(sampleDocument("invoice", DATE), "quotation", { number: "", date: DATE }),
    ).toThrow();
    expect(() =>
      convertDocument(sampleDocument("receipt", DATE), "invoice", { number: "", date: DATE }),
    ).toThrow();
  });

  it("does not change the source document", () => {
    const src = sampleDocument("quotation", DATE);
    const before = JSON.stringify(src);
    const out = convertDocument(src, "invoice", { number: "INV/1", date: DATE });
    out.items[0]!.qty = 999;
    expect(JSON.stringify(src)).toBe(before);
  });
});

describe("numbering", () => {
  it("financial year boundaries and century roll-over", () => {
    expect(financialYear("2026-03-31")).toBe("2025-26");
    expect(financialYear("2026-04-01")).toBe("2026-27");
    expect(financialYear("2099-12-31")).toBe("2099-00");
    expect(() => financialYear("2026-4-1")).toThrow(RangeError);
  });

  it("sequence must be a positive integer; numbers pad to 4 digits", () => {
    expect(formatDocNumber("invoice", DATE, 7)).toBe("INV/2026-27/0007");
    expect(formatDocNumber("invoice", DATE, 12345)).toBe("INV/2026-27/12345");
    for (const bad of [0, -1, 1.5, NaN])
      expect(() => formatDocNumber("invoice", DATE, bad)).toThrow();
  });

  it("valid characters only", () => {
    expect(isValidDocNumber("A-1/2")).toBe(true);
    expect(isValidDocNumber("")).toBe(false);
    expect(isValidDocNumber("A_1")).toBe(false);
  });
});

describe("export invoice currency", () => {
  const doc = () => sampleDocument("export_invoice", DATE);

  it("formats money and words in the chosen currency", () => {
    const d = doc();
    expect(docCurrency(d)).toBe("USD");
    expect(docMoney(d)(355_000)).toBe("$3,550.00");
    expect(docWords(d, 355_000, "en")).toBe("US Dollars Three Thousand Five Hundred Fifty Only");
    d.extra.currency = "AED";
    expect(docMoney(d)(100)).toBe("AED 1.00");
  });

  it("INR value needs a valid positive exchange rate", () => {
    const d = doc();
    expect(inrValue(d, 100)).toBe(8_410);
    for (const bad of ["", "0", "-5", "abc"]) {
      d.extra.exchangeRate = bad;
      expect(inrValue(d, 100)).toBeNull();
    }
    d.extra.exchangeRate = "1,000";
    expect(inrValue(d, 1)).toBe(1_000);
  });

  it("other documents are always INR", () => {
    const inv = sampleDocument("invoice", DATE);
    inv.extra.currency = "USD";
    expect(docCurrency(inv)).toBe("INR");
    expect(inrValue(inv, 100)).toBeNull();
  });
});

describe("labels and helpers", () => {
  it("English and Hindi labels have exactly the same keys", () => {
    const keys = (o: object, prefix = ""): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      );
    expect(keys(DOC_LABELS.hi).sort()).toEqual(keys(DOC_LABELS.en).sort());
  });

  it("copies are printed in order original → duplicate → triplicate", () => {
    expect(COPY_ORDER).toEqual(["original", "duplicate", "triplicate"]);
  });

  it("date helpers", () => {
    expect(addDaysIso("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysIso("2028-02-28", 1)).toBe("2028-02-29");
    expect(todayIso(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(new Set(Array.from({ length: 200 }, newId)).size).toBe(200);
  });
});
