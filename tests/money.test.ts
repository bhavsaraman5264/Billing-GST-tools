import { describe, expect, it } from "vitest";
import {
  applyBp,
  formatInr,
  paiseToDecimal,
  percentToBp,
  roundHalfUp,
  rupeesToPaise,
} from "../src/lib/money";

describe("roundHalfUp", () => {
  it("rounds halves away from zero", () => {
    expect(roundHalfUp(2.5)).toBe(3);
    expect(roundHalfUp(-2.5)).toBe(-3);
    expect(roundHalfUp(2.4999)).toBe(2);
  });

  it("absorbs float noise", () => {
    expect(roundHalfUp(0.1 * 3 * 100)).toBe(30);
    expect(roundHalfUp(12344.999999999998)).toBe(12345);
  });
});

describe("conversions", () => {
  it("parses rupees to paise", () => {
    expect(rupeesToPaise("123.45")).toBe(12345);
    expect(rupeesToPaise("₹1,23,456.7")).toBe(12345670);
    expect(rupeesToPaise(0.29)).toBe(29);
    expect(rupeesToPaise("abc")).toBeNull();
    expect(rupeesToPaise("")).toBeNull();
  });

  it("parses percent to basis points", () => {
    expect(percentToBp("18")).toBe(1800);
    expect(percentToBp("0.25%")).toBe(25);
    expect(percentToBp("-5")).toBeNull();
  });

  it("formats paise", () => {
    expect(paiseToDecimal(12345)).toBe("123.45");
    expect(paiseToDecimal(5)).toBe("0.05");
    expect(paiseToDecimal(-150)).toBe("-1.50");
    expect(formatInr(12345678)).toBe("₹1,23,456.78");
  });

  it("applies basis points", () => {
    expect(applyBp(10000, 1800)).toBe(1800);
    expect(applyBp(333, 900)).toBe(30); // 29.97 → 30
  });
});
