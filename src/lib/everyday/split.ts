/**
 * Splitting a shared bill (restaurant, trip, flat groceries) and settling up with the fewest
 * payments. Amounts in paise. Shares always add up to the bill to the paisa: each share is
 * rounded down and the leftover paise go to the largest remainders (largest-remainder method).
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export interface SplitPerson {
  id: string;
  name: string;
  /** What this person paid towards the bill. */
  paid: Paise;
}

export interface SplitItem {
  id: string;
  name: string;
  amount: Paise;
  /** Ids of the people sharing it; empty = everyone. */
  sharedBy: string[];
}

export interface SplitInput {
  people: SplitPerson[];
  /** "equal": the total split evenly. "items": each person pays for what they had. */
  mode: "equal" | "items";
  /** Bill total, equal mode. */
  total: Paise;
  items: SplitItem[];
  /** Items mode: tax / service charge on the items, tip and discount, spread by each share. */
  taxBp: Bp;
  tip: Paise;
  discount: Paise;
}

export interface PersonShare {
  id: string;
  name: string;
  /** Items mode: their items before tax, tip and discount. */
  items: Paise;
  share: Paise;
  paid: Paise;
  /** paid − share: positive gets money back, negative owes. */
  balance: Paise;
}

export interface Transfer {
  from: string;
  to: string;
  amount: Paise;
}

export interface SplitResult {
  /** Items mode: item total before tax, tip and discount. */
  subtotal: Paise;
  tax: Paise;
  total: Paise;
  shares: PersonShare[];
  paidTotal: Paise;
  /** total − paidTotal; settle-up is exact only when this is 0. */
  unpaid: Paise;
  transfers: Transfer[];
}

/** Whole paise that add up to `total`, in proportion to `weights`. */
export function allocate(total: Paise, weights: readonly number[]): Paise[] {
  const sum = weights.reduce((a, w) => a + Math.max(0, w), 0);
  if (weights.length === 0) return [];
  const exact = weights.map((w) =>
    sum > 0 ? (total * Math.max(0, w)) / sum : total / weights.length,
  );
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k]!.i]! += 1;
  return out;
}

/** The fewest payments that clear all balances: largest debtor pays largest creditor. */
export function settle(balances: readonly { id: string; balance: Paise }[]): Transfer[] {
  const owe = balances
    .filter((b) => b.balance < 0)
    .map((b) => ({ id: b.id, left: -b.balance }))
    .sort((a, b) => b.left - a.left);
  const get = balances
    .filter((b) => b.balance > 0)
    .map((b) => ({ id: b.id, left: b.balance }))
    .sort((a, b) => b.left - a.left);
  const out: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < owe.length && j < get.length) {
    const amount = Math.min(owe[i]!.left, get[j]!.left);
    if (amount > 0) out.push({ from: owe[i]!.id, to: get[j]!.id, amount });
    owe[i]!.left -= amount;
    get[j]!.left -= amount;
    if (owe[i]!.left === 0) i++;
    if (get[j]!.left === 0) j++;
  }
  return out;
}

export function splitBill(input: SplitInput): SplitResult {
  const people = input.people;
  const ids = people.map((p) => p.id);
  let subtotal = 0;
  let tax = 0;
  let total: Paise;
  const itemsOf = new Map<string, number>(ids.map((id) => [id, 0]));

  if (input.mode === "equal") {
    total = Math.max(0, input.total);
  } else {
    for (const item of input.items) {
      const amount = Math.max(0, item.amount);
      const sharers = item.sharedBy.filter((id) => itemsOf.has(id));
      const by = sharers.length ? sharers : ids;
      subtotal += amount;
      for (const id of by) itemsOf.set(id, itemsOf.get(id)! + amount / by.length);
    }
    tax = roundHalfUp((subtotal * Math.max(0, input.taxBp)) / BP_PER_UNIT);
    total = Math.max(0, subtotal + tax + Math.max(0, input.tip) - Math.max(0, input.discount));
  }

  const weights = input.mode === "equal" ? ids.map(() => 1) : ids.map((id) => itemsOf.get(id)!);
  const amounts = allocate(total, weights);
  const itemAmounts = allocate(subtotal, weights);
  const shares = people.map((p, k): PersonShare => {
    const paid = Math.max(0, p.paid);
    const share = amounts[k] ?? 0;
    return {
      id: p.id,
      name: p.name,
      items: input.mode === "items" ? (itemAmounts[k] ?? 0) : 0,
      share,
      paid,
      balance: paid - share,
    };
  });
  const paidTotal = shares.reduce((a, s) => a + s.paid, 0);
  return {
    subtotal,
    tax,
    total,
    shares,
    paidTotal,
    unpaid: total - paidTotal,
    transfers: settle(shares),
  };
}
