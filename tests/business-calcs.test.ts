import { describe, expect, it } from "vitest";
import { breakEven } from "../src/lib/business/break-even";
import {
  slmSchedule,
  totalDepreciation,
  wdvSchedule,
  IT_RATES,
} from "../src/lib/business/depreciation";
import { applyDiscounts, discountBetween, parseDiscounts } from "../src/lib/business/discount";
import { emiAmount, emiByYear, emiSchedule } from "../src/lib/business/emi";
import {
  fromCostAndPrice,
  priceForMargin,
  priceForMarkup,
  withGst,
} from "../src/lib/business/margin";

const rs = (rupees: number) => Math.round(rupees * 100); // rupees → paise

describe("profit margin and markup", () => {
  it("margin is profit ÷ price, markup is profit ÷ cost", () => {
    expect(fromCostAndPrice(rs(80), rs(100))).toEqual({
      cost: rs(80),
      price: rs(100),
      profit: rs(20),
      marginBp: 2000,
      markupBp: 2500,
    });
  });

  it("shows losses as negative and avoids dividing by zero", () => {
    expect(fromCostAndPrice(rs(100), rs(90))).toMatchObject({
      profit: rs(-10),
      marginBp: -1111,
      markupBp: -1000,
    });
    expect(fromCostAndPrice(0, rs(50)).markupBp).toBeNull();
    expect(fromCostAndPrice(rs(50), 0).marginBp).toBeNull();
  });

  it("finds the price for a wanted margin or markup", () => {
    expect(priceForMargin(rs(80), 2000)).toBe(rs(100));
    expect(priceForMargin(rs(80), 10_000)).toBeNull(); // 100% margin is impossible
    expect(priceForMarkup(rs(80), 2500)).toBe(rs(100));
    expect(withGst(rs(100), 1800)).toBe(rs(118));
  });
});

describe("discount", () => {
  it("reads single and chained discounts", () => {
    expect(parseDiscounts("")).toEqual([]);
    expect(parseDiscounts("10")).toEqual([1000]);
    expect(parseDiscounts("10+5")).toEqual([1000, 500]);
    expect(parseDiscounts(" 12.5 + 2.5% ")).toEqual([1250, 250]);
    for (const bad of ["abc", "110", "-5", "10++5", "1+1+1+1+1+1"])
      expect(parseDiscounts(bad), bad).toBeNull();
  });

  it("applies chained discounts on the reduced price", () => {
    const r = applyDiscounts(rs(1000), [1000, 500]);
    expect(r.final).toBe(rs(855));
    expect(r.saved).toBe(rs(145));
    expect(r.effectiveBp).toBe(1450); // 10% + 5% is 14.5%, not 15%
    expect(r.steps.map((s) => s.after)).toEqual([rs(900), rs(855)]);
  });

  it("rounds each step to the paisa", () => {
    expect(applyDiscounts(999, [3333]).final).toBe(666);
  });

  it("works out the discount between two prices", () => {
    expect(discountBetween(rs(1000), rs(800))).toBe(2000);
    expect(discountBetween(rs(1000), rs(1200))).toBeNull();
    expect(discountBetween(0, 0)).toBeNull();
  });
});

describe("EMI", () => {
  it("matches the bank formula (₹10 lakh at 10% for a year = ₹87,915.89)", () => {
    expect(emiAmount(rs(1_000_000), 1000, 12)).toBe(8_791_589);
  });

  it("schedule ends at zero and repays exactly the loan", () => {
    const r = emiSchedule(rs(500_000), 1250, 60);
    expect(r.rows).toHaveLength(60);
    expect(r.rows.at(-1)!.closing).toBe(0);
    expect(r.totalPaid - r.totalInterest).toBe(rs(500_000));
    for (const row of r.rows.slice(0, -1)) expect(row.emi).toBe(r.emi);
    expect(Math.abs(r.rows.at(-1)!.emi - r.emi)).toBeLessThan(100); // last EMI only absorbs paise
  });

  it("0% interest splits the loan evenly", () => {
    expect(emiAmount(rs(120_000), 0, 12)).toBe(rs(10_000));
    expect(emiSchedule(rs(120_000), 0, 12).totalInterest).toBe(0);
  });

  it("year-wise totals add up", () => {
    const r = emiSchedule(rs(300_000), 1100, 24);
    const years = emiByYear(r.rows);
    expect(years).toHaveLength(2);
    expect(years.reduce((s, y) => s + y.principal, 0)).toBe(rs(300_000));
    expect(years[1]!.closing).toBe(0);
  });

  it("rejects impossible tenures", () => {
    expect(() => emiSchedule(rs(1000), 1000, 0)).toThrow(RangeError);
    expect(() => emiSchedule(rs(1000), 1000, 601)).toThrow(RangeError);
  });
});

describe("break-even", () => {
  it("units = fixed costs ÷ contribution, rounded up", () => {
    expect(
      breakEven({ fixedCost: rs(50_000), pricePerUnit: rs(100), variableCostPerUnit: rs(60) }),
    ).toMatchObject({
      contribution: rs(40),
      contributionBp: 4000,
      units: 1250,
      revenue: rs(125_000),
    });
    expect(
      breakEven({ fixedCost: rs(100), pricePerUnit: rs(50), variableCostPerUnit: rs(20) }).units,
    ).toBe(4);
  });

  it("adds a profit target", () => {
    const r = breakEven({
      fixedCost: rs(50_000),
      pricePerUnit: rs(100),
      variableCostPerUnit: rs(60),
      targetProfit: rs(20_000),
    });
    expect(r.unitsForTarget).toBe(1750);
    expect(r.revenueForTarget).toBe(rs(175_000));
  });

  it("no break-even when each sale loses money", () => {
    expect(
      breakEven({ fixedCost: rs(1000), pricePerUnit: rs(50), variableCostPerUnit: rs(50) }).units,
    ).toBeNull();
    expect(
      breakEven({ fixedCost: 0, pricePerUnit: rs(50), variableCostPerUnit: rs(10) }).units,
    ).toBe(0);
  });
});

describe("depreciation", () => {
  it("straight line ends at the residual value", () => {
    const rows = slmSchedule(rs(100_000), rs(10_000), 5);
    expect(rows.map((r) => r.depreciation)).toEqual(Array(5).fill(rs(18_000)));
    expect(rows.at(-1)!.closing).toBe(rs(10_000));
    expect(totalDepreciation(rows)).toBe(rs(90_000));
  });

  it("straight line puts the rounding in the last year", () => {
    const rows = slmSchedule(rs(1000), 0, 3);
    expect(rows.map((r) => r.depreciation)).toEqual([33_333, 33_333, 33_334]);
    expect(rows.at(-1)!.closing).toBe(0);
  });

  it("written-down value at 15%, with the half rate for under 180 days", () => {
    expect(wdvSchedule(rs(100_000), 1500, 3).map((r) => r.closing)).toEqual([
      rs(85_000),
      rs(72_250),
      rs(61_412.5),
    ]);
    const half = wdvSchedule(rs(100_000), 1500, 2, true);
    expect(half.map((r) => r.depreciation)).toEqual([rs(7_500), rs(13_875)]);
  });

  it("knows the common Income-tax rates and rejects bad years", () => {
    expect(IT_RATES.find((r) => r.id === "computer")!.rateBp).toBe(4000);
    expect(() => wdvSchedule(rs(1000), 1500, 0)).toThrow(RangeError);
    expect(() => slmSchedule(rs(1000), 0, 51)).toThrow(RangeError);
  });
});
