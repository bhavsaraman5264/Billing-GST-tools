import { describe, expect, it } from "vitest";
import {
  barHidden,
  clampIndex,
  dragPosition,
  PAGER,
  settleIndex,
  velocity,
} from "../src/lib/pager";

const W = 400;

describe("pager", () => {
  it("clamps to the tabs that exist", () => {
    expect(clampIndex(-1, 5)).toBe(0);
    expect(clampIndex(5, 5)).toBe(4);
    expect(clampIndex(2, 5)).toBe(2);
  });

  it("measures speed over the last moments only", () => {
    expect(velocity([])).toBe(0);
    expect(velocity([{ t: 0, x: 0 }])).toBe(0);
    // The slow start 300 ms ago is left out.
    expect(
      velocity([
        { t: 0, x: 0 },
        { t: 300, x: 10 },
        { t: 350, x: 10 },
        { t: 400, x: -40 },
      ]),
    ).toBe(-50 / 100);
  });

  it("follows the finger, with a rubber band past the ends", () => {
    expect(dragPosition(1, 5, -200, W)).toBe(1.5);
    expect(dragPosition(0, 5, 100, W)).toBeCloseTo(-0.25 * PAGER.edge);
    expect(dragPosition(4, 5, -100, W)).toBeCloseTo(4 + 0.25 * PAGER.edge);
  });

  it("a quarter screen changes tab, less springs back", () => {
    expect(settleIndex(1, 5, -W * 0.25, W, 0)).toBe(2);
    expect(settleIndex(1, 5, W * 0.25, W, 0)).toBe(0);
    expect(settleIndex(1, 5, -W * 0.2, W, 0)).toBe(1);
    expect(settleIndex(1, 5, 0, W, 1)).toBe(1);
  });

  it("a light flick changes tab, only in the direction of the drag", () => {
    expect(settleIndex(1, 5, -20, W, -PAGER.flick)).toBe(2);
    expect(settleIndex(1, 5, -20, W, PAGER.flick)).toBe(1);
    expect(settleIndex(1, 5, -20, W, -0.1)).toBe(1);
  });

  it("never goes past the first or last tab", () => {
    expect(settleIndex(0, 5, W, W, 1)).toBe(0);
    expect(settleIndex(4, 5, -W, W, -1)).toBe(4);
  });

  it("hides the bar scrolling down, shows it scrolling up or at the top", () => {
    expect(barHidden(false, 10, 200)).toBe(true);
    expect(barHidden(false, 10, 30)).toBe(false);
    expect(barHidden(true, -10, 200)).toBe(false);
    expect(barHidden(true, 2, 200)).toBe(true);
    expect(barHidden(true, 10, 0)).toBe(false);
  });
});
