import { describe, expect, it } from "vitest";
import { ctcToInHand, type CtcInput } from "../src/lib/hr/ctc";
import { countedYears, gratuity, serviceBetween } from "../src/lib/hr/gratuity";
import { incomeTax, salaryTax, slabTax } from "../src/lib/hr/income-tax";
import { pfGrowth, pfMonth } from "../src/lib/hr/pf";

const rs = (rupees: number) => Math.round(rupees * 100); // rupees → paise
const L = 100_000; // one lakh rupees

describe("income tax, new regime 2026-27", () => {
  it("slabs", () => {
    expect(slabTax(rs(4 * L))).toBe(0);
    expect(slabTax(rs(12 * L))).toBe(rs(60_000));
    expect(slabTax(rs(24 * L))).toBe(rs(300_000));
  });

  it("no tax up to ₹12 lakh, with marginal relief just above it", () => {
    expect(incomeTax(rs(12 * L)).total).toBe(0);
    // ₹12.5 L: slab tax ₹67,500, but tax can't exceed the ₹50,000 above ₹12 L → +4% cess
    expect(incomeTax(rs(12.5 * L))).toMatchObject({ rebate: rs(17_500), total: rs(52_000) });
    expect(incomeTax(rs(16 * L)).total).toBe(rs(124_800));
  });

  it("rounds income and tax to the nearest ₹10", () => {
    expect(incomeTax(rs(1_234_567)).total).toBe(rs(35_950));
  });

  it("surcharge with marginal relief", () => {
    // ₹51 L: surcharge would add ₹1,11,000, but tax + surcharge can rise only by the ₹1 L above ₹50 L
    expect(incomeTax(rs(51 * L))).toMatchObject({ surcharge: rs(70_000), total: rs(1_227_200) });
    expect(incomeTax(rs(60 * L))).toMatchObject({ surcharge: rs(138_000), total: rs(1_578_720) });
  });

  it("salary gets the ₹75,000 standard deduction", () => {
    expect(salaryTax(rs(12.75 * L)).total).toBe(0);
  });
});

describe("PF", () => {
  it("caps PF wages at ₹25,000 and splits the employer share", () => {
    expect(pfMonth(rs(30_000))).toEqual({
      pfWage: rs(25_000),
      employee: rs(3_000),
      employerEpf: rs(917),
      employerEps: rs(2_083),
      edli: rs(125),
      admin: rs(125),
      toAccount: rs(3_917),
      employerCost: rs(3_250),
    });
  });

  it("below the ceiling, and on full wages (pension stays on the ceiling)", () => {
    expect(pfMonth(rs(20_000))).toMatchObject({ employee: rs(2_400), employerEps: rs(1_666) });
    expect(pfMonth(rs(40_000), true)).toMatchObject({
      pfWage: rs(40_000),
      employee: rs(4_800),
      employerEps: rs(2_083),
      employerEpf: rs(2_717),
      admin: rs(200),
    });
  });

  it("grows the EPF balance with monthly interest credited yearly", () => {
    const flat = pfGrowth({ wages: rs(20_000), balance: 0, raiseBp: 0, interestBp: 0, years: 2 });
    expect(flat.map((y) => y.closing)).toEqual([rs(37_608), rs(75_216)]);
    const oneYear = pfGrowth({
      wages: rs(20_000),
      balance: 0,
      raiseBp: 0,
      interestBp: 825,
      years: 1,
    });
    expect(oneYear[0]).toMatchObject({ interest: rs(1_681), closing: rs(39_289) });
    expect(() => pfGrowth({ wages: 1, balance: 0, raiseBp: 0, years: 0 })).toThrow(RangeError);
  });
});

describe("gratuity", () => {
  it("counts a part year over six months as a full year", () => {
    expect(serviceBetween("2016-04-01", "2026-03-31")).toEqual({ years: 9, months: 11, days: 30 });
    expect(countedYears({ years: 5, months: 6, days: 0 })).toBe(5);
    expect(countedYears({ years: 5, months: 6, days: 1 })).toBe(6);
    expect(countedYears({ years: 5, months: 7, days: 0 })).toBe(6);
  });

  it("15/26 of a month's wages for each year", () => {
    const r = gratuity({
      wages: rs(30_000),
      joining: "2016-04-01",
      leaving: "2026-04-01",
      kind: "permanent",
    });
    expect(r).toMatchObject({ years: 10, eligible: true, amount: 17_307_692, taxable: 0 });
  });

  it("needs 5 years (permanent) or 1 year (fixed term)", () => {
    const base = { wages: rs(30_000), joining: "2020-01-15" };
    expect(gratuity({ ...base, leaving: "2024-08-20", kind: "permanent" }).eligible).toBe(false);
    expect(gratuity({ ...base, leaving: "2021-08-20", kind: "fixedTerm" })).toMatchObject({
      eligible: true,
      years: 2,
    });
    expect(gratuity({ ...base, leaving: "2020-12-20", kind: "fixedTerm" }).eligible).toBe(false);
    expect(gratuity({ ...base, leaving: "2022-04-20", kind: "deathOrDisablement" }).eligible).toBe(
      true,
    );
  });

  it("is capped at ₹20 lakh", () => {
    const r = gratuity({
      wages: rs(300_000),
      joining: "1996-01-01",
      leaving: "2026-01-01",
      kind: "permanent",
    });
    expect(r.uncapped).toBeGreaterThan(rs(20 * L));
    expect(r.amount).toBe(rs(20 * L));
  });
});

describe("CTC to in-hand", () => {
  const base: CtcInput = {
    ctc: rs(12 * L),
    basicBp: 5000,
    hraBp: 4000,
    pf: "capped",
    gratuityInCtc: true,
    variable: 0,
    professionalTax: rs(200),
  };

  it("₹12 lakh CTC → ₹91,395 a month", () => {
    const r = ctcToInHand(base);
    expect(r).toMatchObject({
      basic: rs(50_000),
      hra: rs(20_000),
      special: rs(24_595),
      gross: rs(94_595),
      employerPf: rs(3_000),
      gratuity: rs(2_405),
      employeePf: rs(3_000),
      incomeTax: 0,
      inHand: rs(91_395),
      esiApplies: false,
      warnings: [],
    });
  });

  it("the parts add up to the CTC, and in-hand = gross − deductions", () => {
    for (const ctc of [3 * L, 7.5 * L, 18 * L, 45 * L]) {
      const r = ctcToInHand({ ...base, ctc: rs(ctc), variable: rs(ctc * 0.1) });
      const monthly = r.gross + r.employerPf + r.employerEsi + r.gratuity;
      expect(Math.abs(monthly * 12 + r.variable - rs(ctc))).toBeLessThanOrEqual(12);
      expect(r.inHand).toBe(
        r.gross - r.employeePf - r.employeeEsi - r.professionalTax - r.incomeTax,
      );
      expect(r.yearlyTakeHome).toBe(r.inHand * 12 + r.variable);
    }
  });

  it("small salaries get ESI", () => {
    const r = ctcToInHand({ ...base, ctc: rs(240_000), professionalTax: 0 });
    expect(r).toMatchObject({ esiApplies: true, employeeEsi: rs(134), inHand: 1_640_837 });
    expect(r.employerEsi).toBeGreaterThan(0);
  });

  it("higher salaries pay tax; no PF means no PF either side", () => {
    expect(ctcToInHand({ ...base, ctc: rs(30 * L) }).incomeTax).toBeGreaterThan(0);
    expect(ctcToInHand({ ...base, pf: "none" })).toMatchObject({ employeePf: 0, employerPf: 0 });
  });

  it("labour codes: PF/gratuity wages are at least half the pay", () => {
    const r = ctcToInHand({ ...base, basicBp: 3000 });
    expect(r.warnings).toContain("basicBelowHalf");
    expect(r.statutoryWage).toBeGreaterThan(r.basic);
    expect(r.statutoryWage).toBeGreaterThanOrEqual(Math.ceil(r.gross / 2));
  });

  it("flags a CTC that is all variable pay", () => {
    expect(ctcToInHand({ ...base, variable: rs(12 * L) }).warnings).toContain("noFixedPay");
  });
});
