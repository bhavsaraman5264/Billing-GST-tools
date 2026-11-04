/**
 * Edge cases: GST Calculator, Reverse GST Calculator, GSTIN Validator, Amount in Words,
 * and the money / UPI helpers every tool uses.
 */
import { describe, expect, it } from "vitest";
import { gstinChecksum, normalizeGstin, validateGstin } from "../../src/lib/gst/gstin";
import { calcGst, GST_SLABS_BP } from "../../src/lib/gst/rates";
import { isStateCode, SELECTABLE_STATES, stateName, STATES } from "../../src/lib/gst/states";
import {
  applyBp,
  formatBp,
  formatInr,
  paiseToDecimal,
  percentToBp,
  roundHalfUp,
  rupeesToPaise,
} from "../../src/lib/money";
import { isValidVpa, upiUri } from "../../src/lib/upi";
import {
  amountInWords,
  currencyInWords,
  integerToWords,
  integerToWordsIntl,
} from "../../src/lib/words";

const valid = (first14: string) => first14 + gstinChecksum(first14);

// ---------------------------------------------------------------------------
describe("GST Calculator (add GST)", () => {
  it.each(GST_SLABS_BP)("every GST 2.0 slab %i bp: total = base + tax, CGST = SGST", (bp) => {
    const r = calcGst({ amount: 123_457, rateBp: bp, mode: "exclusive", interState: false });
    expect(r.base).toBe(123_457);
    expect(r.cgst).toBe(r.sgst);
    expect(r.igst).toBe(0);
    expect(r.total).toBe(r.base + r.tax);
  });

  it("zero amount gives all zeros", () => {
    expect(calcGst({ amount: 0, rateBp: 1800, mode: "exclusive", interState: true })).toEqual({
      base: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      tax: 0,
      total: 0,
    });
  });

  it("1 paisa at 18%: tax rounds to 0 per half", () => {
    const r = calcGst({ amount: 1, rateBp: 1800, mode: "exclusive", interState: false });
    expect(r.tax).toBe(0);
    expect(r.total).toBe(1);
  });

  it("odd tax intra-state: halves rounded separately (may differ from IGST by 1 paisa)", () => {
    const intra = calcGst({ amount: 1_005, rateBp: 1800, mode: "exclusive", interState: false });
    const inter = calcGst({ amount: 1_005, rateBp: 1800, mode: "exclusive", interState: true });
    expect(intra.cgst).toBe(90); // 90.45
    expect(inter.igst).toBe(181); // 180.9
    expect(Math.abs(intra.tax - inter.igst)).toBeLessThanOrEqual(1);
  });

  it("custom rate 12% and 100%", () => {
    expect(
      calcGst({ amount: 10_000, rateBp: 1200, mode: "exclusive", interState: true }).igst,
    ).toBe(1_200);
    expect(
      calcGst({ amount: 10_000, rateBp: 10_000, mode: "exclusive", interState: true }).total,
    ).toBe(20_000);
  });

  it("₹1,000 crore (max allowed in UI) stays exact", () => {
    const amount = 1_000 * 10_000_000 * 100;
    const r = calcGst({ amount, rateBp: 1800, mode: "exclusive", interState: true });
    expect(r.igst).toBe(amount * 0.18);
    expect(Number.isSafeInteger(r.total)).toBe(true);
  });
});

describe("Reverse GST Calculator (remove GST)", () => {
  it.each(GST_SLABS_BP)("slab %i bp: base + tax always equals the inclusive amount", (bp) => {
    for (const amount of [1, 99, 1_180, 11_800, 999_999, 123_456_789]) {
      const r = calcGst({ amount, rateBp: bp, mode: "inclusive", interState: false });
      expect(r.base + r.tax).toBe(amount);
      expect(r.cgst + r.sgst).toBe(r.tax);
      expect(Math.abs(r.cgst - r.sgst)).toBeLessThanOrEqual(1);
    }
  });

  it("MRP ₹1,180 at 18% → ₹1,000 + ₹180", () => {
    expect(
      calcGst({ amount: 118_000, rateBp: 1800, mode: "inclusive", interState: true }),
    ).toMatchObject({
      base: 100_000,
      igst: 18_000,
    });
  });

  it("0% inclusive: whole amount is base", () => {
    expect(calcGst({ amount: 5_000, rateBp: 0, mode: "inclusive", interState: false }).base).toBe(
      5_000,
    );
  });

  it("40% inclusive ₹1,400 → ₹1,000", () => {
    expect(
      calcGst({ amount: 140_000, rateBp: 4000, mode: "inclusive", interState: true }).base,
    ).toBe(100_000);
  });
});

// ---------------------------------------------------------------------------
describe("GSTIN Validator", () => {
  it("accepts lower case, spaces and dashes", () => {
    expect(normalizeGstin(" 27aapfu-0939f 1zv ")).toBe("27AAPFU0939F1ZV");
    expect(validateGstin("27aapfu0939f1zv").ok).toBe(true);
  });

  it.each([
    ["", "empty"],
    ["27AAPFU0939F1Z", "length"],
    ["27AAPFU0939F1ZVX", "length"],
    ["2AAAPFU0939F1ZV", "format"], // state not 2 digits
    ["27AAPF10939F1ZV", "format"], // digit inside the PAN letters
    ["27AAPFU0939F0ZV", "format"], // entity number cannot be 0
    ["27AAPFU0939F1YV", "format"], // 14th must be Z
    ["00AAPFU0939F1ZV", "state"],
    ["39AAPFU0939F1ZV", "state"],
  ])("%s → %s", (input, error) => {
    expect(validateGstin(input)).toMatchObject({ ok: false, error });
  });

  it("checksum: every wrong last character is caught", () => {
    const good = "27AAPFU0939F1ZV";
    for (const c of "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
      if (c === "V") continue;
      expect(validateGstin(good.slice(0, 14) + c)).toMatchObject({
        error: "checksum",
        expectedChecksum: "V",
      });
    }
  });

  it("catches a single typo in the first 14 characters", () => {
    expect(validateGstin("27AAPFU0939F2ZV")).toMatchObject({ ok: false, error: "checksum" });
    expect(validateGstin("72AAPFU0939F1ZV").ok).toBe(false);
  });

  it("legacy state codes 25 and 28 still validate (old GSTINs exist)", () => {
    expect(validateGstin(valid("25AAPFU0939F1Z")).ok).toBe(true);
    expect(validateGstin(valid("28AAPFU0939F1Z")).ok).toBe(true);
  });

  it("entity numbers 1-9 and A-Z are allowed", () => {
    for (const e of ["1", "9", "A", "Z"])
      expect(validateGstin(valid(`07AAACB1234C${e}Z`)).ok).toBe(true);
  });

  it("extracts state and PAN", () => {
    const r = validateGstin(valid("09ABCDE1234F1Z"));
    expect(r).toMatchObject({ ok: true, stateCode: "09", pan: "ABCDE1234F", entityNumber: "1" });
  });

  it("gstinChecksum rejects invalid characters", () => {
    expect(() => gstinChecksum("27AAPFU0939F1#")).toThrow();
  });
});

describe("State codes", () => {
  it("codes are unique, 2 digits, with Hindi names", () => {
    const codes = STATES.map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const s of STATES) {
      expect(s.code).toMatch(/^\d{2}$/);
      expect(s.hi.length).toBeGreaterThan(1);
    }
  });

  it("legacy codes are hidden from pickers", () => {
    const pick = SELECTABLE_STATES.map((s) => s.code);
    expect(pick).not.toContain("25");
    expect(pick).not.toContain("28");
    expect(pick).toContain("37");
  });

  it("names in both languages; unknown code is not a state", () => {
    expect(stateName("27", "en")).toBe("Maharashtra");
    expect(stateName("27", "hi")).toBe("महाराष्ट्र");
    expect(isStateCode("99")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
describe("Amount in Words", () => {
  it.each([
    [1, "One"],
    [10, "Ten"],
    [11, "Eleven"],
    [19, "Nineteen"],
    [20, "Twenty"],
    [21, "Twenty One"],
    [100, "One Hundred"],
    [101, "One Hundred One"],
    [999, "Nine Hundred Ninety Nine"],
    [1_001, "One Thousand One"],
    [99_999, "Ninety Nine Thousand Nine Hundred Ninety Nine"],
    [100_001, "One Lakh One"],
    [9_999_999, "Ninety Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Nine"],
    [10_000_001, "One Crore One"],
    [1_000_000_000, "One Hundred Crore"],
    [10_000_000_000_000, "Ten Lakh Crore"],
  ])("%i → %s", (n, w) => {
    expect(integerToWords(n)).toBe(w);
  });

  it("Hindi irregular numbers 1–99 are all different", () => {
    const words = Array.from({ length: 100 }, (_, i) => integerToWords(i, "hi"));
    expect(new Set(words).size).toBe(100);
    expect(integerToWords(99, "hi")).toBe("निन्यानवे");
    expect(integerToWords(1_00_00_000, "hi")).toBe("एक करोड़");
  });

  it("paise only, and rounding of fractional paise", () => {
    expect(amountInWords(50)).toBe("Rupees Zero and Fifty Paise Only");
    expect(amountInWords(50, "hi")).toBe("शून्य रुपये और पचास पैसे मात्र");
    expect(amountInWords(100.6)).toBe("Rupees One and One Paise Only");
  });

  it("negative amounts (credit notes)", () => {
    expect(amountInWords(-12_345)).toBe(
      "Minus Rupees One Hundred Twenty Three and Forty Five Paise Only",
    );
    expect(amountInWords(-500, "hi")).toBe("ऋण पाँच रुपये मात्र");
  });

  it("rejects unsafe input", () => {
    expect(() => integerToWords(Number.MAX_SAFE_INTEGER + 2)).toThrow(RangeError);
    expect(() => integerToWords(NaN)).toThrow(RangeError);
  });

  it("international words for export invoices", () => {
    expect(integerToWordsIntl(0)).toBe("Zero");
    expect(integerToWordsIntl(1_000_000_000)).toBe("One Billion");
    expect(integerToWordsIntl(1_001_001)).toBe("One Million One Thousand One");
    expect(currencyInWords(100, "EUR")).toBe("Euros One Only");
    expect(currencyInWords(1, "GBP")).toBe("Pounds Sterling Zero and One Pence Only");
    expect(currencyInWords(-250, "USD")).toBe("Minus US Dollars Two and Fifty Cents Only");
    expect(currencyInWords(1_000, "INR")).toBe("Rupees Ten Only"); // INR falls back to rupees
  });
});

// ---------------------------------------------------------------------------
describe("Money helpers", () => {
  it.each([
    ["0", 0],
    ["0.5", 50],
    ["1,00,000", 10_000_000],
    ["₹ 99.99", 9_999],
    ["-10", -1_000],
    ["12.345", 1_235],
  ])("rupeesToPaise(%s) = %i", (input, paise) => {
    expect(rupeesToPaise(input)).toBe(paise);
  });

  it.each([".5", "1e5", "12.", "abc", "1.2.3", "--5", " "])(
    "rupeesToPaise(%s) is invalid",
    (input) => {
      expect(rupeesToPaise(input)).toBeNull();
    },
  );

  it("percentToBp rounds to 2 decimals and rejects bad input", () => {
    expect(percentToBp("18.255")).toBe(1826);
    expect(percentToBp(" 5 % ")).toBe(500);
    expect(percentToBp("abc")).toBeNull();
  });

  it("rounding is symmetric and stable", () => {
    expect(roundHalfUp(0.5)).toBe(1);
    expect(roundHalfUp(-0.5)).toBe(-1);
    expect(roundHalfUp(1.005 * 100)).toBe(101);
    expect(applyBp(-10_000, 1800)).toBe(-1_800);
  });

  it("formats", () => {
    expect(paiseToDecimal(0)).toBe("0.00");
    expect(paiseToDecimal(-5)).toBe("-0.05");
    expect(formatInr(-123_456)).toBe("-₹1,234.56");
    expect(formatInr(1_00_00_000_00)).toBe("₹1,00,00,000.00");
    expect(formatBp(25)).toBe("0.25%");
    expect(formatBp(0)).toBe("0%");
  });
});

describe("UPI QR link", () => {
  it.each(["a.b-c_d@okhdfcbank", "98765@paytm", "shop@upi"])("valid VPA %s", (v) => {
    expect(isValidVpa(v)).toBe(true);
  });
  it.each(["@okaxis", "a@", "a b@okaxis", "a@ok axis", "x@okaxis@y", ""])("invalid VPA %s", (v) => {
    expect(isValidVpa(v)).toBe(false);
  });

  it("skips zero/negative amount, trims, and shortens long notes to 80 chars", () => {
    const uri = upiUri({
      vpa: " shop@upi ",
      payeeName: " Ram & Co ",
      amount: 0,
      note: "x".repeat(200),
    });
    expect(uri).not.toContain("am=");
    expect(uri).toContain("pa=shop%40upi");
    expect(uri).toContain("pn=Ram%20%26%20Co");
    expect(decodeURIComponent(uri.split("tn=")[1]!)).toHaveLength(80);
  });

  it("encodes Hindi names", () => {
    expect(upiUri({ vpa: "a@upi", payeeName: "शर्मा" })).toContain(
      `pn=${encodeURIComponent("शर्मा")}`,
    );
  });
});
