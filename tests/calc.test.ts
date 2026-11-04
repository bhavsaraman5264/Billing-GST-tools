import { describe, expect, it } from "vitest";
import { calcTotals, lineTaxable } from "../src/lib/documents/calc";
import type { DocType, LineItem } from "../src/lib/documents/types";
import type { StateCode } from "../src/lib/gst/states";

let nextId = 0;
function item(partial: Partial<LineItem>): LineItem {
  return {
    id: String(++nextId),
    description: "Item",
    qty: 1,
    unit: "pcs",
    rate: 10000,
    discountBp: 0,
    gstRateBp: 1800,
    ...partial,
  };
}

function doc(
  items: LineItem[],
  opts: { type?: DocType; seller?: StateCode; pos?: StateCode; taxEnabled?: boolean } = {},
) {
  return {
    type: opts.type ?? "invoice",
    taxEnabled: opts.taxEnabled ?? true,
    seller: { stateCode: opts.seller ?? "27" },
    placeOfSupply: opts.pos ?? "27",
    items,
  } as const;
}

describe("lineTaxable", () => {
  it("applies quantity and discount", () => {
    expect(lineTaxable({ qty: 3, rate: 25000, discountBp: 1000 })).toBe(67500);
    expect(lineTaxable({ qty: 1.333, rate: 300, discountBp: 0 })).toBe(400); // 399.9
    expect(lineTaxable({ qty: 2, rate: 5000, discountBp: 10000 })).toBe(0);
  });
});

describe("calcTotals", () => {
  it("intra-state: CGST + SGST, equal halves", () => {
    const t = calcTotals(doc([item({ rate: 100000 })], { seller: "27", pos: "27" }));
    expect(t.isInterState).toBe(false);
    expect(t.cgst).toBe(9000);
    expect(t.sgst).toBe(9000);
    expect(t.igst).toBe(0);
    expect(t.grandTotal).toBe(118000);
    expect(t.roundOff).toBe(0);
  });

  it("inter-state: IGST", () => {
    const t = calcTotals(doc([item({ rate: 100000 })], { seller: "27", pos: "24" }));
    expect(t.isInterState).toBe(true);
    expect(t.igst).toBe(18000);
    expect(t.cgst + t.sgst).toBe(0);
  });

  it("mixed rates: grouped and sorted, with round off", () => {
    const t = calcTotals(
      doc([
        item({ rate: 12345, gstRateBp: 1800 }),
        item({ rate: 9999, gstRateBp: 500 }),
        item({ rate: 50000, gstRateBp: 4000, qty: 2 }),
        item({ rate: 2000, gstRateBp: 500 }),
      ]),
    );
    expect(t.groups.map((g) => g.gstRateBp)).toEqual([500, 1800, 4000]);
    expect(t.groups[0]!.taxable).toBe(11999);
    expect(t.taxable).toBe(12345 + 9999 + 100000 + 2000);
    // 12345*9% = 1111.05 → 1111 each; 9999*2.5% = 249.975 → 250 each; 2000*2.5% = 50 each; 100000*20% = 20000 each
    expect(t.cgst).toBe(1111 + 250 + 20000 + 50);
    expect(t.cgst).toBe(t.sgst);
    const exact = t.taxable + t.tax;
    expect(t.grandTotal % 100).toBe(0);
    expect(t.grandTotal - exact).toBe(t.roundOff);
    expect(Math.abs(t.roundOff)).toBeLessThanOrEqual(50);
  });

  it("bill of supply and receipt never apply tax", () => {
    for (const type of ["bill_of_supply", "receipt"] as const) {
      const t = calcTotals(doc([item({ rate: 100000 })], { type }));
      expect(t.taxApplied).toBe(false);
      expect(t.tax).toBe(0);
      expect(t.groups).toEqual([]);
      expect(t.grandTotal).toBe(100000);
    }
  });

  it("challan applies tax only when enabled", () => {
    expect(calcTotals(doc([item({})], { type: "challan", taxEnabled: false })).tax).toBe(0);
    expect(calcTotals(doc([item({})], { type: "challan", taxEnabled: true })).tax).toBe(1800);
  });

  it("credit note with negative values rounds symmetrically", () => {
    const t = calcTotals(doc([item({ rate: -12345 })], { type: "credit_note" }));
    expect(t.cgst).toBe(-1111);
    expect(t.grandTotal).toBe(-14600); // -14567 → -146 rupees
  });

  it("empty document is all zeros", () => {
    const t = calcTotals(doc([]));
    expect(t.grandTotal).toBe(0);
    expect(t.lines).toEqual([]);
  });
});
