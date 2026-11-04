import { describe, expect, it } from "vitest";
import { calcGst } from "../src/lib/gst/rates";

describe("calcGst", () => {
  it("adds GST intra-state (CGST + SGST)", () => {
    expect(calcGst({ amount: 100000, rateBp: 1800, mode: "exclusive", interState: false })).toEqual(
      { base: 100000, cgst: 9000, sgst: 9000, igst: 0, tax: 18000, total: 118000 },
    );
  });

  it("adds GST inter-state (IGST)", () => {
    expect(calcGst({ amount: 100000, rateBp: 4000, mode: "exclusive", interState: true })).toEqual({
      base: 100000,
      cgst: 0,
      sgst: 0,
      igst: 40000,
      tax: 40000,
      total: 140000,
    });
  });

  it("removes GST from an inclusive amount, keeping the total exact", () => {
    const r = calcGst({ amount: 100000, rateBp: 1800, mode: "inclusive", interState: false });
    expect(r.base).toBe(84746); // 1000 / 1.18 = 847.457…
    expect(r.tax).toBe(15254);
    expect(r.cgst + r.sgst).toBe(r.tax);
    expect(r.base + r.tax).toBe(100000);
  });

  it("handles 0.25% and 0%", () => {
    expect(calcGst({ amount: 10000, rateBp: 25, mode: "exclusive", interState: false }).tax).toBe(
      26, // 12.5 → 13 paise each half
    );
    expect(calcGst({ amount: 10000, rateBp: 0, mode: "inclusive", interState: true }).tax).toBe(0);
  });
});
