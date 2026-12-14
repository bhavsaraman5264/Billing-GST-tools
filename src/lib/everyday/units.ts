/**
 * Units of the shopping list. Kept apart from shopping.ts so storage.ts (loaded by every saving
 * page) can check saved lists without pulling in the shopping maths.
 */
export const UNITS = ["kg", "g", "l", "ml", "pc", "dozen"] as const;
export type Unit = (typeof UNITS)[number];

export function isUnit(value: unknown): value is Unit {
  return typeof value === "string" && (UNITS as readonly string[]).includes(value);
}
