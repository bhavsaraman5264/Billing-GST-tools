/**
 * Shopping list with prices: "1 kg onion at ₹40/kg, I need 750 g → ₹30". Quantities can be
 * in g/kg, ml/L or pieces/dozen, and the rate can be for a different unit of the same kind.
 * Amounts in paise, each line rounded half-up to the paisa.
 */
import { roundHalfUp, type Paise } from "../money";
import { UNITS, type Unit } from "./units";

export { isUnit, UNITS, type Unit } from "./units";

/** Size of each unit in its base unit (g, ml, piece) and the kind it measures. */
const UNIT_INFO: Record<Unit, { base: number; kind: "weight" | "volume" | "count" }> = {
  kg: { base: 1000, kind: "weight" },
  g: { base: 1, kind: "weight" },
  l: { base: 1000, kind: "volume" },
  ml: { base: 1, kind: "volume" },
  pc: { base: 1, kind: "count" },
  dozen: { base: 12, kind: "count" },
};

/** The units a rate can be given in for this quantity unit. */
export function rateUnitsFor(unit: Unit): Unit[] {
  return UNITS.filter((u) => UNIT_INFO[u].kind === UNIT_INFO[unit].kind);
}

export function sameKind(a: Unit, b: Unit): boolean {
  return UNIT_INFO[a].kind === UNIT_INFO[b].kind;
}

export interface ShoppingItem {
  id: string;
  name: string;
  /** How much to buy, in `unit` (decimals allowed: 1.5 kg, 250 g). */
  qty: number;
  unit: Unit;
  /** Price per one `rateUnit`. */
  rate: Paise;
  rateUnit: Unit;
  /** Ticked off as bought. */
  done: boolean;
}

/** Price of one line; 0 when the quantity or units don't fit together. */
export function lineAmount(item: Pick<ShoppingItem, "qty" | "unit" | "rate" | "rateUnit">): Paise {
  if (!(item.qty > 0) || item.rate <= 0 || !sameKind(item.unit, item.rateUnit)) return 0;
  return roundHalfUp(
    (item.rate * item.qty * UNIT_INFO[item.unit].base) / UNIT_INFO[item.rateUnit].base,
  );
}

export interface ShoppingTotals {
  total: Paise;
  /** Already bought (ticked). */
  bought: Paise;
  left: Paise;
  count: number;
  /** budget − total; negative when over budget. null without a budget. */
  underBudget: Paise | null;
}

export function shoppingTotals(items: readonly ShoppingItem[], budget: Paise): ShoppingTotals {
  let total = 0;
  let bought = 0;
  for (const item of items) {
    const amount = lineAmount(item);
    total += amount;
    if (item.done) bought += amount;
  }
  return {
    total,
    bought,
    left: total - bought,
    count: items.length,
    underBudget: budget > 0 ? budget - total : null,
  };
}

// ---------- Which pack is cheaper ----------

export interface Pack {
  price: Paise;
  size: number;
  unit: Unit;
}

/** Price per kg, per litre or per piece (the unit of `per` in the answer). */
export function unitPrice(pack: Pack): { price: Paise; per: "kg" | "l" | "pc" } | null {
  if (!(pack.size > 0) || pack.price <= 0) return null;
  const info = UNIT_INFO[pack.unit];
  const per = info.kind === "weight" ? "kg" : info.kind === "volume" ? "l" : "pc";
  const perBase = UNIT_INFO[per].base;
  return { price: roundHalfUp((pack.price * perBase) / (pack.size * info.base)), per };
}

/** Index of the cheapest pack, or -1 when fewer than two packs can be compared. */
export function cheapestPack(packs: readonly Pack[]): number {
  const priced = packs.map(unitPrice);
  const valid = priced.filter((p) => p !== null);
  if (valid.length < 2 || new Set(valid.map((p) => p.per)).size > 1) return -1;
  let best = -1;
  priced.forEach((p, i) => {
    if (p && (best < 0 || p.price < priced[best]!.price)) best = i;
  });
  return best;
}
