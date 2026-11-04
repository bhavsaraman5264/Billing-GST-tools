import { describe, expect, it } from "vitest";
import {
  dueDateCalendar,
  einvoiceApplicability,
  ewayValidity,
  gstInterest,
  gstLateFee,
  irpReportingWindow,
  returnDueDate,
  returnTimeBar,
  toIcs,
} from "../src/lib/gst/compliance";
import { addMonths, daysBetween, dayOfNextMonth } from "../src/lib/gst/dates";

const CRORE = 10_000_000 * 100;

describe("dates", () => {
  it("adds months with clamping and handles leap years", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(dayOfNextMonth("2026-12", 20)).toBe("2027-01-20");
    expect(daysBetween("2026-03-01", "2026-04-01")).toBe(31);
  });
});

describe("gstLateFee", () => {
  const base = { dueDate: "2026-05-20", nilReturn: false } as const;

  it("charges ₹50/day up to the turnover cap", () => {
    const r = gstLateFee({ ...base, filedDate: "2026-05-30", turnover: "upto1_5cr" });
    expect(r.daysLate).toBe(10);
    expect(r.total).toBe(50_000);
    expect(r.cgst).toBe(25_000);
    expect(gstLateFee({ ...base, filedDate: "2026-12-20", turnover: "upto1_5cr" }).total).toBe(
      200_000,
    );
    expect(gstLateFee({ ...base, filedDate: "2027-05-20", turnover: "1_5to5cr" }).total).toBe(
      500_000,
    );
    expect(gstLateFee({ ...base, filedDate: "2027-05-20", turnover: "above5cr" }).total).toBe(
      1_000_000,
    );
  });

  it("nil return: ₹20/day, max ₹500; nothing when on time", () => {
    expect(
      gstLateFee({ ...base, nilReturn: true, filedDate: "2026-06-19", turnover: "above5cr" }).total,
    ).toBe(50_000);
    expect(
      gstLateFee({ ...base, nilReturn: true, filedDate: "2026-05-23", turnover: "upto1_5cr" })
        .total,
    ).toBe(6_000);
    expect(gstLateFee({ ...base, filedDate: "2026-05-20", turnover: "upto1_5cr" }).total).toBe(0);
  });
});

describe("gstInterest", () => {
  it("18% p.a., day by day", () => {
    const r = gstInterest({
      tax: 10_000_000,
      dueDate: "2026-05-20",
      paidDate: "2026-06-19",
      rateBp: 1800,
    });
    expect(r.days).toBe(30);
    expect(r.interest).toBe(147_945); // ₹1,00,000 × 18% × 30/365 = ₹1,479.45
  });
});

describe("e-invoice and IRP", () => {
  it("applies above ₹5 crore unless exempt", () => {
    expect(einvoiceApplicability(6 * CRORE, null).applicable).toBe(true);
    expect(einvoiceApplicability(5 * CRORE, null).applicable).toBe(false);
    expect(einvoiceApplicability(50 * CRORE, "gta")).toEqual({
      applicable: false,
      reason: "exempt",
    });
  });

  it("30-day IRP window for AATO of ₹10 crore or more", () => {
    const r = irpReportingWindow("2026-10-01", "2026-11-03", 12 * CRORE);
    expect(r.lastDate).toBe("2026-10-31");
    expect(r.late).toBe(true);
    expect(irpReportingWindow("2026-10-01", "2026-11-03", 8 * CRORE).applies).toBe(false);
  });
});

describe("returns", () => {
  it("due dates", () => {
    expect(returnDueDate("gstr1", "2026-04")).toBe("2026-05-11");
    expect(returnDueDate("gstr3b", "2027-03")).toBe("2027-04-20");
    expect(returnDueDate("gstr9", "2025")).toBe("2026-12-31");
  });

  it("3-year time limit", () => {
    const r = returnTimeBar("gstr3b", "2023-07", "2026-11-03");
    expect(r.dueDate).toBe("2023-08-20");
    expect(r.lastDate).toBe("2026-08-20");
    expect(r.barred).toBe(true);
  });

  it("builds a calendar and an .ics file", () => {
    const monthly = dueDateCalendar(2026, "monthly", "27");
    expect(monthly.filter((e) => e.form === "GSTR-3B")).toHaveLength(12);
    expect(dueDateCalendar(2026, "qrmp", "09").find((e) => e.form === "GSTR-3B")!.date).toBe(
      "2026-07-24",
    );
    expect(dueDateCalendar(2026, "qrmp", "27").find((e) => e.form === "GSTR-3B")!.date).toBe(
      "2026-07-22",
    );
    const ics = toIcs(monthly.slice(0, 2), (e) => `${e.form} ${e.period}`);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART;VALUE=DATE:20260511");
  });
});

describe("ewayValidity", () => {
  it("1 day per 200 km, ending at midnight of the following day", () => {
    expect(
      ewayValidity({ distanceKm: 150, overDimensional: false, generatedAt: "2026-11-03T15:30" }),
    ).toMatchObject({ days: 1, validTill: "2026-11-04" });
    expect(
      ewayValidity({ distanceKm: 401, overDimensional: false, generatedAt: "2026-11-03T09:00" })
        .days,
    ).toBe(3);
    expect(
      ewayValidity({ distanceKm: 45, overDimensional: true, generatedAt: "2026-11-03T09:00" }).days,
    ).toBe(3);
  });
});
