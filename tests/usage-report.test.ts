import { describe, expect, it } from "vitest";
import {
  addShare,
  afterSent,
  EMPTY_SHARE,
  localDay,
  MAX_COUNT,
  MAX_TOOLS,
  mondayOf,
  reportFor,
  type ShareState,
} from "../src/lib/usage-report";

describe("addShare", () => {
  it("counts opens and PDFs per tool, without changing the old state", () => {
    let s = addShare(EMPTY_SHARE, "gst-invoice", "open");
    s = addShare(s, "gst-invoice", "open");
    s = addShare(s, "gst-invoice", "output");
    expect(s.open).toEqual({ "gst-invoice": 2 });
    expect(s.out).toEqual({ "gst-invoice": 1 });
    expect(EMPTY_SHARE).toEqual({ open: {}, out: {} });
  });

  it("the report leaves out odd ids and caps counts and the number of tools", () => {
    const odd: ShareState = {
      open: { "<b>x</b>": 4, "": 1, ok: MAX_COUNT + 5, zero: 0 },
      out: Object.fromEntries(Array.from({ length: MAX_TOOLS + 5 }, (_, i) => [`t${i}`, 1])),
    };
    const report = reportFor(odd, "2026-11-28", "web", "web", "en")!;
    expect(report.t).toEqual({ ok: MAX_COUNT });
    expect(Object.keys(report.p)).toHaveLength(MAX_TOOLS);
    // After sending, odd ids are dropped and the cut-off part waits for the next day.
    const next = afterSent(odd, report);
    expect(next.open).toEqual({ ok: 5 });
    expect(Object.keys(next.out)).toEqual(["t60", "t61", "t62", "t63", "t64"]);
  });
});

describe("reportFor", () => {
  const s: ShareState = { open: { "gst-invoice": 3 }, out: { quotation: 1 } };

  it("first report ever: first this month and this week", () => {
    expect(reportFor(s, "2026-11-28", "app", "1.2.0", "hi")).toEqual({
      d: "2026-11-28",
      s: "app",
      v: "1.2.0",
      l: "hi",
      m: true,
      w: true,
      t: { "gst-invoice": 3 },
      p: { quotation: 1 },
    });
  });

  it("one report a day; month and week flags follow the last report", () => {
    const sent = afterSent(s, reportFor(s, "2026-11-28", "web", "web", "en")!);
    expect(reportFor(sent, "2026-11-28", "web", "web", "en")).toBeNull();
    const sunday = reportFor(sent, "2026-11-29", "web", "web", "en")!;
    expect([sunday.m, sunday.w]).toEqual([false, false]);
    const monday = reportFor(sent, "2026-11-30", "web", "web", "en")!;
    expect([monday.m, monday.w]).toEqual([false, true]);
    const december = reportFor(sent, "2026-12-01", "web", "web", "en")!;
    expect([december.m, december.w]).toEqual([true, true]);
  });

  it("cleans the version and the language", () => {
    const r = reportFor(s, "2026-11-28", "app", "1.0 (beta)<x>", "fr")!;
    expect(r.v).toBe("1.0betax");
    expect(r.l).toBe("en");
    expect(reportFor(s, "2026-11-28", "app", "!!", "en")!.v).toBe("0");
  });
});

describe("afterSent", () => {
  it("keeps uses that happened while the report was on its way", () => {
    const before: ShareState = { open: { a: 2 }, out: {} };
    const report = reportFor(before, "2026-11-28", "app", "1", "en")!;
    const meanwhile = addShare(addShare(before, "a", "open"), "b", "output");
    expect(afterSent(meanwhile, report)).toEqual({
      day: "2026-11-28",
      month: "2026-11",
      week: "2026-11-23",
      open: { a: 1 },
      out: { b: 1 },
    });
  });
});

describe("dates", () => {
  it("local day and Monday of the week", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(mondayOf("2026-11-30")).toBe("2026-11-30");
    expect(mondayOf("2026-11-29")).toBe("2026-11-23");
    expect(mondayOf("2026-03-01")).toBe("2026-02-23");
  });
});
