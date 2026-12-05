import { describe, expect, it } from "vitest";
import {
  addUse,
  HALF_LIFE_DAYS,
  MAX_TOOLS,
  pointsNow,
  POINTS,
  rankTools,
  type Usage,
} from "../src/lib/usage";

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1);

describe("points", () => {
  it("open is 1 point, a PDF is 3", () => {
    expect(POINTS).toEqual({ open: 1, output: 3 });
    let u: Usage = {};
    u = addUse(u, "invoice", "open", T0);
    u = addUse(u, "invoice", "output", T0);
    expect(u.invoice).toEqual({ score: 4, at: T0 });
  });

  it("halve every half-life", () => {
    const r = { score: 8, at: T0 };
    expect(pointsNow(r, T0)).toBe(8);
    expect(pointsNow(r, T0 + HALF_LIFE_DAYS * DAY)).toBeCloseTo(4);
    expect(pointsNow(r, T0 + 2 * HALF_LIFE_DAYS * DAY)).toBeCloseTo(2);
    // A clock set back never adds points.
    expect(pointsNow(r, T0 - 5 * DAY)).toBe(8);
  });

  it("a new use adds to what is left of the old points", () => {
    let u = addUse({}, "challan", "output", T0); // 3
    u = addUse(u, "challan", "open", T0 + HALF_LIFE_DAYS * DAY); // 1.5 + 1
    expect(u.challan!.score).toBeCloseTo(2.5);
    expect(u.challan!.at).toBe(T0 + HALF_LIFE_DAYS * DAY);
  });

  it("forgets tools not used for months, and keeps at most MAX_TOOLS", () => {
    let u = addUse({}, "old", "open", T0);
    u = addUse(u, "new", "open", T0 + 90 * DAY);
    expect(Object.keys(u)).toEqual(["new"]);

    let many: Usage = {};
    for (let i = 0; i < MAX_TOOLS + 10; i++) many = addUse(many, `t${i}`, "open", T0 + i);
    expect(Object.keys(many)).toHaveLength(MAX_TOOLS);
    expect(many[`t${MAX_TOOLS + 9}`]).toBeDefined(); // the latest stays
  });
});

describe("rankTools", () => {
  const bills = ["invoice", "quotation", "challan", "receipt", "proforma", "credit-note", "bilty"];
  const defaults = ["invoice", "quotation", "challan", "receipt", "proforma", "credit-note"];

  it("a new user sees the defaults", () => {
    expect(rankTools({}, bills, defaults, 6, T0)).toEqual(defaults);
  });

  it("used tools come first, most points first; defaults fill the rest", () => {
    let u: Usage = {};
    for (let i = 0; i < 5; i++) u = addUse(u, "bilty", "output", T0);
    u = addUse(u, "challan", "open", T0);
    expect(rankTools(u, bills, defaults, 6, T0)).toEqual([
      "bilty",
      "challan",
      "invoice",
      "quotation",
      "receipt",
      "proforma",
    ]);
  });

  it("a tool used heavily long ago gives way to one used lately", () => {
    let u: Usage = {};
    for (let i = 0; i < 6; i++) u = addUse(u, "credit-note", "output", T0); // 18 points
    for (let i = 0; i < 3; i++) u = addUse(u, "receipt", "output", T0 + 60 * DAY); // 9 points
    const later = T0 + 60 * DAY;
    expect(pointsNow(u["credit-note"]!, later)).toBeLessThan(2);
    expect(rankTools(u, bills, defaults, 2, later)).toEqual(["receipt", "credit-note"]);
  });

  it("equal points: the most recently used first", () => {
    const now = T0 + DAY;
    // Both have exactly 1 point now: quotation earned a little more, a day earlier.
    const u: Usage = {
      quotation: { score: 2 ** (1 / HALF_LIFE_DAYS), at: T0 },
      proforma: { score: 1, at: now },
    };
    expect(pointsNow(u.quotation!, now)).toBeCloseTo(pointsNow(u.proforma!, now), 12);
    expect(rankTools(u, bills, defaults, 2, now)).toEqual(["proforma", "quotation"]);
  });

  it("only lists candidates (tools of other sections or removed tools are ignored)", () => {
    const u = addUse({}, "gst-calculator", "open", T0);
    expect(rankTools(u, bills, defaults, 3, T0)).toEqual(["invoice", "quotation", "challan"]);
    expect(rankTools({}, ["a", "b"], ["x", "b"], 5, T0)).toEqual(["b", "a"]);
  });
});
