import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  calcSalary,
  esiEmployee,
  needsRevenueStamp,
  pfEmployee,
  rentMonths,
  rentReceipts,
  rentWarnings,
} from "../src/lib/payroll";
import { renderRentReceipts, renderSalarySlip } from "../src/lib/pdf/simple-docs";
import { currencyInWords, integerToWordsIntl } from "../src/lib/words";

const fonts = {
  latin: readFileSync("public/fonts/NotoSans-Regular.ttf"),
  latinBold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
  deva: readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"),
  devaBold: readFileSync("public/fonts/NotoSansDevanagari-Bold.ttf"),
};

const rent = {
  tenant: "Aman",
  landlord: "R. Sharma",
  landlordPan: "",
  address: "Flat 4, Pune",
  monthlyRent: 1_500_000,
  fromMonth: "2026-04",
  toMonth: "2027-03",
  paymentMode: "cash" as const,
  receiptDay: "last" as const,
};

describe("rent receipts", () => {
  it("one receipt per month, dated on the last day", () => {
    expect(rentMonths("2026-11", "2027-02")).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
    const r = rentReceipts(rent);
    expect(r).toHaveLength(12);
    expect(r[10]!.date).toBe("2027-02-28");
  });

  it("warns about PAN and revenue stamp", () => {
    expect(rentWarnings(rent)).toEqual(["panRequired", "revenueStamp"]);
    // The stamp rule is about the receipt amount, not how the rent was paid.
    expect(rentWarnings({ ...rent, landlordPan: "ABCDE1234F", paymentMode: "upi" })).toEqual([
      "revenueStamp",
    ]);
    expect(rentWarnings({ ...rent, landlordPan: "ABCDE1234F", monthlyRent: 500_000 })).toEqual([]);
  });

  it("needs a revenue stamp only above ₹5,000", () => {
    expect(needsRevenueStamp(500_000)).toBe(false);
    expect(needsRevenueStamp(500_001)).toBe(true);
  });

  it("renders 4 pages for 12 months", async () => {
    const bytes = await renderRentReceipts(rent, "hi", fonts);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(4);
  }, 30_000);
});

describe("salary slip", () => {
  const input = {
    employer: { name: "Sharma Traders", address: "Pune" },
    employee: {
      name: "Ravi",
      code: "E01",
      designation: "",
      department: "",
      pan: "",
      uan: "",
      bankAccount: "",
      joiningDate: "",
    },
    month: "2026-10",
    paidDays: 15.5,
    earnings: [
      { id: "1", label: "Basic", amount: 2_000_000 },
      { id: "2", label: "HRA", amount: 1_000_000 },
      { id: "3", label: "Special", amount: 1_100_000 },
    ],
    deductions: [{ id: "4", label: "PF", amount: 180_000 }],
    prorate: true,
  };

  it("prorates by paid days and checks the wage share", () => {
    const r = calcSalary(input);
    expect(r.daysInMonth).toBe(31);
    expect(r.gross).toBe(2_050_000); // half of ₹41,000
    expect(r.net).toBe(2_050_000 - 180_000);
    expect(r.wageShareBp).toBe(4878); // basic is 48.8% → below 50%
  });

  it("statutory helpers", () => {
    expect(pfEmployee(2_000_000)).toBe(240_000); // ₹20,000 is under the ₹25,000 ceiling → ₹2,400
    expect(pfEmployee(3_000_000)).toBe(300_000); // capped at ₹25,000 → ₹3,000
    expect(pfEmployee(3_000_000, false)).toBe(360_000); // employer pays on full wages
    expect(esiEmployee(2_000_000)).toBe(15_000);
    expect(esiEmployee(2_200_000)).toBe(0);
  });

  it("renders a one-page slip", async () => {
    const bytes = await renderSalarySlip(input, calcSalary(input), "en", fonts);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  }, 30_000);
});

describe("foreign currency words", () => {
  it("uses million/billion and cents", () => {
    expect(integerToWordsIntl(1_250_000)).toBe("One Million Two Hundred Fifty Thousand");
    expect(currencyInWords(355_050, "USD")).toBe(
      "US Dollars Three Thousand Five Hundred Fifty and Fifty Cents Only",
    );
  });
});
