/**
 * Edge cases: GST Late Fee, Interest, E-invoice applicability, IRP 30-day, 3-year time limit,
 * E-way bill validity, Due-date calendar, plus the date helpers they share.
 */
import { describe, expect, it } from "vitest";
import {
  dueDateCalendar,
  EINVOICE_EXEMPT,
  einvoiceApplicability,
  ewayValidity,
  gstInterest,
  gstLateFee,
  irpReportingWindow,
  QRMP_22ND_STATES,
  returnDueDate,
  returnTimeBar,
  toIcs,
} from "../../src/lib/gst/compliance";
import {
  addDays,
  addMonths,
  addYears,
  dayOfNextMonth,
  daysBetween,
  daysInMonth,
  fromDayNumber,
  dayNumber,
  parseIso,
} from "../../src/lib/gst/dates";
import { SELECTABLE_STATES } from "../../src/lib/gst/states";

const CRORE = 10_000_000 * 100;

describe("date helpers", () => {
  it("month lengths including leap years", () => {
    expect([
      daysInMonth(2028, 2),
      daysInMonth(2027, 2),
      daysInMonth(2100, 2),
      daysInMonth(2000, 2),
    ]).toEqual([29, 28, 28, 29]);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it("adding months/years clamps end of month and rolls the year", () => {
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
    expect(addMonths("2026-03-31", -1)).toBe("2026-02-28");
    expect(addMonths("2026-01-31", 13)).toBe("2027-02-28");
    expect(addYears("2028-02-29", 1)).toBe("2029-02-28");
    expect(dayOfNextMonth("2027-03", 20)).toBe("2027-04-20");
  });

  it("day maths across year and leap boundaries", () => {
    expect(daysBetween("2027-12-31", "2028-01-01")).toBe(1);
    expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2);
    expect(daysBetween("2026-05-20", "2026-05-10")).toBe(-10);
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(fromDayNumber(dayNumber("2026-11-03"))).toBe("2026-11-03");
  });

  it("rejects bad dates", () => {
    expect(() => parseIso("03-11-2026")).toThrow(RangeError);
    expect(() => parseIso("")).toThrow(RangeError);
  });
});

describe("GST Late Fee", () => {
  const fee = (filedDate: string, o: Partial<Parameters<typeof gstLateFee>[0]> = {}) =>
    gstLateFee({ dueDate: "2026-05-20", filedDate, nilReturn: false, turnover: "upto1_5cr", ...o });

  it("filed before or on the due date: no fee", () => {
    expect(fee("2026-05-01").total).toBe(0);
    expect(fee("2026-05-01").daysLate).toBe(0);
    expect(fee("2026-05-20").total).toBe(0);
  });

  it("1 day late = ₹50 (₹25 + ₹25)", () => {
    expect(fee("2026-05-21")).toMatchObject({
      daysLate: 1,
      total: 5_000,
      cgst: 2_500,
      sgst: 2_500,
    });
  });

  it("exactly at each cap, and one day past it", () => {
    expect(fee(addDays("2026-05-20", 40)).total).toBe(200_000); // 40 × 50 = 2,000
    expect(fee(addDays("2026-05-20", 41)).total).toBe(200_000);
    expect(fee(addDays("2026-05-20", 100), { turnover: "1_5to5cr" }).total).toBe(500_000);
    expect(fee(addDays("2026-05-20", 99), { turnover: "1_5to5cr" }).total).toBe(495_000);
    expect(fee(addDays("2026-05-20", 365), { turnover: "above5cr" }).total).toBe(1_000_000);
  });

  it("nil return: ₹20/day, cap ₹500 whatever the turnover", () => {
    expect(fee(addDays("2026-05-20", 25), { nilReturn: true }).total).toBe(50_000);
    expect(fee(addDays("2026-05-20", 26), { nilReturn: true, turnover: "above5cr" }).total).toBe(
      50_000,
    );
    expect(fee(addDays("2026-05-20", 24), { nilReturn: true }).total).toBe(48_000);
  });

  it("CGST and SGST are always equal halves", () => {
    for (let d = 0; d < 60; d++) {
      const r = fee(addDays("2026-05-20", d), { nilReturn: d % 2 === 0 });
      expect(r.cgst).toBe(r.sgst);
      expect(r.cgst + r.sgst).toBe(r.total);
    }
  });
});

describe("GST Interest", () => {
  it("paid on time or early: no interest", () => {
    expect(
      gstInterest({ tax: 100_000, dueDate: "2026-05-20", paidDate: "2026-05-19", rateBp: 1800 }),
    ).toMatchObject({ days: 0, interest: 0, total: 100_000 });
  });

  it("24% for wrong ITC is a third more than 18%", () => {
    const a = gstInterest({
      tax: 36_500_00,
      dueDate: "2026-01-01",
      paidDate: "2026-01-11",
      rateBp: 1800,
    });
    const b = gstInterest({
      tax: 36_500_00,
      dueDate: "2026-01-01",
      paidDate: "2026-01-11",
      rateBp: 2400,
    });
    expect(a.interest).toBe(18_000); // 36,500 × 18% × 10/365 = 180
    expect(b.interest).toBe(24_000);
  });

  it("a full year late ≈ the yearly rate; zero tax means zero interest", () => {
    expect(
      gstInterest({ tax: 100_000, dueDate: "2026-01-01", paidDate: "2027-01-01", rateBp: 1800 })
        .interest,
    ).toBe(18_000);
    expect(
      gstInterest({ tax: 0, dueDate: "2026-01-01", paidDate: "2027-01-01", rateBp: 1800 }).interest,
    ).toBe(0);
  });
});

describe("E-invoice applicability", () => {
  it("₹5 crore exactly is not above the limit; 1 paisa more is", () => {
    expect(einvoiceApplicability(5 * CRORE, null)).toEqual({ applicable: false, reason: "below" });
    expect(einvoiceApplicability(5 * CRORE + 1, null)).toEqual({
      applicable: true,
      reason: "above",
    });
    expect(einvoiceApplicability(0, null).applicable).toBe(false);
  });

  it.each(EINVOICE_EXEMPT)("exempt category %s never needs e-invoices", (cat) => {
    expect(einvoiceApplicability(1000 * CRORE, cat)).toEqual({
      applicable: false,
      reason: "exempt",
    });
  });
});

describe("IRP 30-day reporting", () => {
  it("day 30 is the last day; day 31 is late", () => {
    expect(irpReportingWindow("2026-10-01", "2026-10-31", 10 * CRORE)).toMatchObject({
      daysLeft: 0,
      late: false,
    });
    expect(irpReportingWindow("2026-10-01", "2026-11-01", 10 * CRORE)).toMatchObject({
      daysLeft: -1,
      late: true,
    });
  });

  it("applies from exactly ₹10 crore AATO, not below", () => {
    expect(irpReportingWindow("2026-10-01", "2026-12-01", 10 * CRORE).applies).toBe(true);
    const below = irpReportingWindow("2026-10-01", "2026-12-01", 10 * CRORE - 1);
    expect(below).toMatchObject({ applies: false, late: false });
  });

  it("window crosses month and year ends", () => {
    expect(irpReportingWindow("2026-12-15", "2026-12-15", 20 * CRORE).lastDate).toBe("2027-01-14");
    expect(irpReportingWindow("2028-02-10", "2028-02-10", 20 * CRORE).lastDate).toBe("2028-03-11");
  });
});

describe("Return due dates and 3-year time limit", () => {
  it.each([
    ["gstr1", "2026-04", "2026-05-11"],
    ["gstr3b", "2026-12", "2027-01-20"],
    ["gstr3b_qrmp_x", "2026-06", "2026-07-22"],
    ["gstr3b_qrmp_y", "2026-06", "2026-07-24"],
    ["cmp08", "2026-06", "2026-07-18"],
    ["gstr4", "2026", "2027-04-30"],
    ["gstr9", "2026", "2027-12-31"],
  ] as const)("%s for %s is due %s", (type, period, due) => {
    expect(returnDueDate(type, period)).toBe(due);
  });

  it("open on the last day, barred the next day", () => {
    const due = returnDueDate("gstr3b", "2023-07"); // 2023-08-20
    expect(returnTimeBar("gstr3b", "2023-07", "2026-08-20")).toMatchObject({
      barred: false,
      daysLeft: 0,
    });
    expect(returnTimeBar("gstr3b", "2023-07", "2026-08-21")).toMatchObject({ barred: true });
    expect(due).toBe("2023-08-20");
  });

  it("annual return due 31 Dec, barred after 3 years", () => {
    expect(returnTimeBar("gstr9", "2022", "2026-11-03")).toMatchObject({
      dueDate: "2023-12-31",
      lastDate: "2026-12-31",
      barred: false,
    });
  });
});

describe("E-way bill validity", () => {
  const v = (distanceKm: number, overDimensional = false) =>
    ewayValidity({ distanceKm, overDimensional, generatedAt: "2026-11-03T23:50" }).days;

  it.each([
    [0, 1],
    [1, 1],
    [200, 1],
    [201, 2],
    [400, 2],
    [401, 3],
    [2000, 10],
  ])("normal cargo %i km → %i day(s)", (km, days) => {
    expect(v(km)).toBe(days);
  });

  it.each([
    [1, 1],
    [20, 1],
    [21, 2],
    [100, 5],
  ])("over-dimensional %i km → %i day(s)", (km, days) => {
    expect(v(km, true)).toBe(days);
  });

  it("negative distance is treated as 0; generated just before midnight still gets the next full day", () => {
    expect(v(-50)).toBe(1);
    const r = ewayValidity({
      distanceKm: 100,
      overDimensional: false,
      generatedAt: "2026-11-03T23:50",
    });
    expect(r.validTill).toBe("2026-11-04");
    expect(r.extendFrom).toBe("2026-11-04T16:00");
    expect(r.extendTo).toBe("2026-11-05T08:00");
  });

  it("month-end generation rolls over correctly", () => {
    expect(
      ewayValidity({ distanceKm: 600, overDimensional: false, generatedAt: "2026-12-30T10:00" })
        .validTill,
    ).toBe("2027-01-02");
  });
});

describe("GST due-date calendar", () => {
  it("monthly filer: 12 GSTR-1, 12 GSTR-3B, GSTR-9 and 9C; sorted by date", () => {
    const e = dueDateCalendar(2026, "monthly", "27");
    const count = (f: string) => e.filter((x) => x.form === f).length;
    expect([count("GSTR-1"), count("GSTR-3B"), count("GSTR-9"), count("GSTR-9C")]).toEqual([
      12, 12, 1, 1,
    ]);
    expect(e.map((x) => x.date)).toEqual([...e.map((x) => x.date)].sort());
    expect(e[0]!.date).toBe("2026-05-11");
    expect(e.at(-1)!.date).toBe("2027-12-31");
  });

  it("QRMP: 4 quarterly returns, IFF/PMT-06 for the other 8 months", () => {
    const e = dueDateCalendar(2026, "qrmp", "09");
    const count = (f: string) => e.filter((x) => x.form === f).length;
    expect([count("GSTR-1"), count("GSTR-3B"), count("IFF"), count("PMT-06")]).toEqual([
      4, 4, 8, 8,
    ]);
  });

  it("QRMP GSTR-3B is on the 22nd only for category X states", () => {
    for (const s of SELECTABLE_STATES) {
      const d = dueDateCalendar(2026, "qrmp", s.code).find((x) => x.form === "GSTR-3B")!.date;
      expect(
        d.endsWith((QRMP_22ND_STATES as readonly string[]).includes(s.code) ? "-22" : "-24"),
      ).toBe(true);
    }
  });

  it("composition: 4 CMP-08 and GSTR-4, no GSTR-1/3B", () => {
    const e = dueDateCalendar(2026, "composition", "27");
    expect(e.filter((x) => x.form === "CMP-08")).toHaveLength(4);
    expect(e.find((x) => x.form === "GSTR-4")!.date).toBe("2027-04-30");
    expect(e.some((x) => x.form === "GSTR-1" || x.form === "GSTR-3B")).toBe(false);
  });

  it(".ics: one event per due date, CRLF lines, unsafe characters removed from titles", () => {
    const events = dueDateCalendar(2026, "monthly", "27");
    const ics = toIcs(events, (e) => `${e.form}; due, ${e.period}`);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(events.length);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).not.toMatch(/SUMMARY:.*[;,]/);
    expect(ics).toContain("TRIGGER:-P2D");
  });
});
