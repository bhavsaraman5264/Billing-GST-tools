import { describe, expect, it } from "vitest";
import { amountInWords, integerToWords } from "../src/lib/words";

describe("integerToWords (English)", () => {
  it.each([
    [0, "Zero"],
    [7, "Seven"],
    [40, "Forty"],
    [99, "Ninety Nine"],
    [105, "One Hundred Five"],
    [1000, "One Thousand"],
    [100000, "One Lakh"],
    [1234567, "Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven"],
    [10000000, "One Crore"],
    [
      1234567890,
      "One Hundred Twenty Three Crore Forty Five Lakh Sixty Seven Thousand Eight Hundred Ninety",
    ],
  ])("%i → %s", (n, words) => {
    expect(integerToWords(n, "en")).toBe(words);
  });

  it("rejects bad input", () => {
    expect(() => integerToWords(-1)).toThrow(RangeError);
    expect(() => integerToWords(1.5)).toThrow(RangeError);
  });
});

describe("integerToWords (Hindi)", () => {
  it.each([
    [0, "शून्य"],
    [56, "छप्पन"],
    [123456, "एक लाख तेईस हज़ार चार सौ छप्पन"],
    [25000000, "दो करोड़ पचास लाख"],
    [250000000, "पच्चीस करोड़"],
  ])("%i → %s", (n, words) => {
    expect(integerToWords(n, "hi")).toBe(words);
  });
});

describe("amountInWords", () => {
  it("English with and without paise", () => {
    expect(amountInWords(12345650, "en")).toBe(
      "Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Fifty Paise Only",
    );
    expect(amountInWords(100, "en")).toBe("Rupees One Only");
    expect(amountInWords(0, "en")).toBe("Rupees Zero Only");
    expect(amountInWords(-5000, "en")).toBe("Minus Rupees Fifty Only");
  });

  it("Hindi", () => {
    expect(amountInWords(12345650, "hi")).toBe(
      "एक लाख तेईस हज़ार चार सौ छप्पन रुपये और पचास पैसे मात्र",
    );
    expect(amountInWords(500, "hi")).toBe("पाँच रुपये मात्र");
  });
});
