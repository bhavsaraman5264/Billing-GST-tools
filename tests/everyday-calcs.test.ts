import { describe, expect, it } from "vitest";
import { ageOn, dateSpan, diffYmd, isIsoDate, shiftDate, weekday } from "../src/lib/everyday/dates";
import { interestBetween, interestFor, perHundredToBp } from "../src/lib/everyday/interest";
import { percent } from "../src/lib/everyday/percentage";
import { fixedDeposit, lumpSum, ppf, recurringDeposit, sip } from "../src/lib/everyday/savings";
import {
  cheapestPack,
  lineAmount,
  rateUnitsFor,
  shoppingTotals,
  unitPrice,
  type ShoppingItem,
} from "../src/lib/everyday/shopping";
import { allocate, settle, splitBill, type SplitInput } from "../src/lib/everyday/split";

const rs = (rupees: number) => Math.round(rupees * 100); // rupees → paise

describe("bill split", () => {
  const people = [
    { id: "a", name: "Asha", paid: 0 },
    { id: "b", name: "Bilal", paid: 0 },
    { id: "c", name: "Chetan", paid: 0 },
  ];
  const base: SplitInput = {
    people,
    mode: "equal",
    total: 0,
    items: [],
    taxBp: 0,
    tip: 0,
    discount: 0,
  };

  it("allocates every paisa", () => {
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocate(1000, [1, 3])).toEqual([250, 750]);
    expect(allocate(5, [0, 0])).toEqual([3, 2]);
    expect(allocate(5, [])).toEqual([]);
  });

  it("equal split: one person paid, the others pay them back", () => {
    const r = splitBill({
      ...base,
      total: rs(1000),
      people: people.map((p) => (p.id === "a" ? { ...p, paid: rs(1000) } : p)),
    });
    expect(r.shares.map((s) => s.share)).toEqual([33_334, 33_333, 33_333]);
    expect(r.unpaid).toBe(0);
    expect(r.transfers).toEqual([
      { from: "b", to: "a", amount: 33_333 },
      { from: "c", to: "a", amount: 33_333 },
    ]);
  });

  it("by items, with tax spread by each share", () => {
    const r = splitBill({
      ...base,
      mode: "items",
      taxBp: 1000,
      items: [
        { id: "1", name: "Pizza", amount: rs(600), sharedBy: ["a", "b"] },
        { id: "2", name: "Cola", amount: rs(100), sharedBy: ["b"] },
        { id: "3", name: "Pasta", amount: rs(300), sharedBy: ["c"] },
      ],
      people: people.map((p) => (p.id === "c" ? { ...p, paid: rs(1100) } : p)),
    });
    expect(r).toMatchObject({ subtotal: rs(1000), tax: rs(100), total: rs(1100) });
    expect(r.shares.map((s) => s.items)).toEqual([rs(300), rs(400), rs(300)]);
    expect(r.shares.map((s) => s.share)).toEqual([rs(330), rs(440), rs(330)]);
    expect(r.transfers).toEqual([
      { from: "b", to: "c", amount: rs(440) },
      { from: "a", to: "c", amount: rs(330) },
    ]);
  });

  it("an item nobody is ticked for is shared by everyone; tip and discount", () => {
    const r = splitBill({
      ...base,
      mode: "items",
      tip: rs(60),
      discount: rs(30),
      items: [{ id: "1", name: "Thali", amount: rs(300), sharedBy: [] }],
    });
    expect(r.total).toBe(rs(330));
    expect(r.shares.map((s) => s.share)).toEqual([rs(110), rs(110), rs(110)]);
    expect(r.unpaid).toBe(rs(330));
  });

  it("settles several creditors", () => {
    expect(
      settle([
        { id: "a", balance: 50 },
        { id: "b", balance: 30 },
        { id: "c", balance: -80 },
      ]),
    ).toEqual([
      { from: "c", to: "a", amount: 50 },
      { from: "c", to: "b", amount: 30 },
    ]);
  });
});

describe("shopping list", () => {
  const item = (over: Partial<ShoppingItem>): ShoppingItem => ({
    id: "x",
    name: "Onion",
    qty: 1,
    unit: "kg",
    rate: rs(40),
    rateUnit: "kg",
    done: false,
    ...over,
  });

  it("prices any quantity against a rate in another unit", () => {
    expect(lineAmount(item({ qty: 750, unit: "g" }))).toBe(rs(30));
    expect(lineAmount(item({ qty: 2, unit: "dozen", rate: rs(5), rateUnit: "pc" }))).toBe(rs(120));
    expect(lineAmount(item({ qty: 500, unit: "ml", rate: rs(60), rateUnit: "l" }))).toBe(rs(30));
    expect(lineAmount(item({ qty: 1.5 }))).toBe(rs(60));
  });

  it("units of different kinds don't mix", () => {
    expect(lineAmount(item({ unit: "pc" }))).toBe(0);
    expect(rateUnitsFor("g")).toEqual(["kg", "g"]);
  });

  it("totals, bought and budget", () => {
    const t = shoppingTotals([item({}), item({ qty: 2, rate: rs(50), done: true })], rs(120));
    expect(t).toMatchObject({
      total: rs(140),
      bought: rs(100),
      left: rs(40),
      underBudget: rs(-20),
    });
    expect(shoppingTotals([], 0).underBudget).toBeNull();
  });

  it("compares pack prices per kg", () => {
    expect(unitPrice({ price: rs(45), size: 200, unit: "g" })).toEqual({
      price: rs(225),
      per: "kg",
    });
    const packs = [
      { price: rs(45), size: 200, unit: "g" as const },
      { price: rs(210), size: 1, unit: "kg" as const },
    ];
    expect(cheapestPack(packs)).toBe(1);
    expect(cheapestPack([packs[0]!, { price: rs(10), size: 1, unit: "pc" as const }])).toBe(-1);
  });
});

describe("savings", () => {
  it("SIP, as fund-house calculators show it", () => {
    expect(sip(rs(5000), 1200, 10)).toMatchObject({
      invested: rs(600_000),
      value: rs(1_161_695.38),
    });
    const stepped = sip(rs(5000), 1200, 2, 1000);
    expect(stepped.rows.map((r) => r.deposit)).toEqual([rs(60_000), rs(66_000)]);
  });

  it("lump sum compounded yearly", () => {
    expect(lumpSum(rs(100_000), 1200, 10).value).toBe(rs(310_584.82));
  });

  it("FD compounded quarterly, and with part of a year", () => {
    expect(fixedDeposit(rs(100_000), 700, 12, "quarterly").value).toBe(rs(107_185.9));
    const fd = fixedDeposit(rs(100_000), 700, 18, "quarterly");
    expect(fd.rows).toHaveLength(2);
    expect(fd.value).toBe(rs(110_970.24));
    expect(fixedDeposit(rs(100_000), 700, 24, "simple").gains).toBe(rs(14_000));
  });

  it("RD compounded quarterly", () => {
    expect(recurringDeposit(rs(1000), 700, 12)).toMatchObject({
      invested: rs(12_000),
      value: rs(12_462.13),
    });
  });

  it("PPF over 15 years at 7.1%, deposit capped at ₹1.5 lakh", () => {
    expect(ppf(rs(150_000)).value).toBe(rs(4_068_208));
    expect(ppf(rs(200_000)).invested).toBe(rs(2_250_000));
  });

  it("rejects silly periods", () => {
    expect(() => sip(rs(1000), 1200, 0)).toThrow(RangeError);
    expect(() => fixedDeposit(rs(1000), 700, 601, "yearly")).toThrow(RangeError);
  });
});

describe("dates", () => {
  it("years, months and days between dates", () => {
    expect(diffYmd("1990-05-15", "2026-12-13")).toEqual({ years: 36, months: 6, days: 28 });
    expect(diffYmd("2000-01-31", "2000-03-01")).toEqual({ years: 0, months: 1, days: 1 });
    expect(diffYmd("2026-03-01", "2026-01-01")).toEqual({ years: 0, months: 2, days: 0 });
  });

  it("age and next birthday (29 February → 28 February)", () => {
    const a = ageOn("2000-02-29", "2026-12-13");
    expect(a).toMatchObject({
      years: 26,
      months: 9,
      days: 14,
      nextBirthday: "2027-02-28",
      turning: 27,
    });
    expect(ageOn("2027-01-01", "2026-12-13")).toBeNull();
    expect(ageOn("1990-12-13", "2026-12-13")).toMatchObject({ daysToBirthday: 0, turning: 36 });
  });

  it("days, weeks and days without Sundays", () => {
    expect(weekday("2026-12-13")).toBe(0);
    expect(dateSpan("2026-12-01", "2026-12-31")).toMatchObject({
      totalDays: 30,
      withoutSundays: 26,
    });
    expect(dateSpan("2026-12-01", "2026-12-31", true)).toMatchObject({
      totalDays: 31,
      weeks: 4,
      weekDays: 3,
      withoutSundays: 27,
      months: 1,
      days: 0,
    });
  });

  it("adds and takes away", () => {
    expect(shiftDate("2026-01-31", { years: 0, months: 1, days: 0 })).toBe("2026-02-28");
    expect(shiftDate("2026-03-01", { years: 0, months: 0, days: 1 }, -1)).toBe("2026-02-28");
    expect(shiftDate("2026-12-13", { years: 1, months: 0, days: 90 })).toBe("2028-03-12");
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("2028-02-29")).toBe(true);
  });
});

describe("byaj (interest)", () => {
  it("₹2 per ₹100 a month, simple, 6 months 15 days", () => {
    expect(perHundredToBp(rs(2))).toBe(2400);
    const r = interestBetween(rs(10_000), 2400, "2026-01-01", "2026-07-16", "simple");
    expect(r).toMatchObject({ months: 6, days: 15, interest: rs(1_300), total: rs(11_300) });
  });

  it("compound: full periods compounded, the rest simple", () => {
    expect(interestFor(rs(100_000), 1200, 24, "yearly")).toBe(rs(25_440));
    expect(interestFor(rs(100_000), 1200, 30, "yearly")).toBe(rs(32_966.4));
    expect(interestFor(rs(100_000), 1200, 12, "monthly")).toBe(rs(12_682.5));
  });
});

describe("percentage", () => {
  it("four ways", () => {
    expect(percent("of", 15, 2000)).toEqual({ value: 300 });
    expect(percent("whatPercent", 300, 2000)).toEqual({ value: 15 });
    expect(percent("change", 2000, 2300)).toEqual({ value: 15, difference: 300 });
    expect(percent("apply", -10, 2000)).toEqual({ value: 1800, difference: -200 });
    expect(percent("of", 10, 3)).toEqual({ value: 0.3 });
  });

  it("no answer when dividing by zero", () => {
    expect(percent("whatPercent", 5, 0)).toBeNull();
    expect(percent("change", 0, 5)).toBeNull();
    expect(percent("of", Number.NaN, 5)).toBeNull();
  });
});
