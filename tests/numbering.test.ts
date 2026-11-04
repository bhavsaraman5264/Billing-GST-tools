import { describe, expect, it } from "vitest";
import { financialYear, formatDocNumber, isValidDocNumber } from "../src/lib/documents/numbering";

describe("financialYear", () => {
  it("uses April–March", () => {
    expect(financialYear("2026-11-03")).toBe("2026-27");
    expect(financialYear("2027-03-31")).toBe("2026-27");
    expect(financialYear("2027-04-01")).toBe("2027-28");
    expect(financialYear("2099-06-01")).toBe("2099-00");
  });

  it("rejects non-ISO dates", () => {
    expect(() => financialYear("03/11/2026")).toThrow(RangeError);
  });
});

describe("formatDocNumber", () => {
  it("builds numbers within the 16-character GST limit", () => {
    expect(formatDocNumber("invoice", "2026-11-03", 1)).toBe("INV/2026-27/0001");
    const longest = formatDocNumber("bill_of_supply", "2026-11-03", 9999);
    expect(longest).toBe("BOS/2026-27/9999");
    expect(isValidDocNumber(longest)).toBe(true);
  });

  it("rejects invalid sequences and numbers", () => {
    expect(() => formatDocNumber("invoice", "2026-11-03", 0)).toThrow(RangeError);
    expect(isValidDocNumber("INV 01")).toBe(false);
    expect(isValidDocNumber("A".repeat(17))).toBe(false);
  });
});
