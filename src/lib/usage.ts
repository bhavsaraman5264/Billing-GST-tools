/**
 * Which tools this person uses, so Home can put them first ("Your bills", "Your tools").
 * Pure functions; storage.ts keeps the record on the device (never sent anywhere).
 *
 * Each use adds points: opening a tool 1, making its PDF (download, share, print) 3. Points
 * halve every HALF_LIFE_DAYS, so a tool used a lot long ago slowly gives way to what is used
 * now: "most used" and "used lately" in one number.
 */

export type UseKind = "open" | "output";

/** One tool's points as of `at` (epoch ms of its last use). */
export interface UseRecord {
  score: number;
  at: number;
}

/** Tool id → its record. */
export type Usage = Record<string, UseRecord>;

export const POINTS: Record<UseKind, number> = { open: 1, output: 3 };
export const HALF_LIFE_DAYS = 14;
/** Tools kept in the record; the least used beyond this are dropped. */
export const MAX_TOOLS = 60;
/** Below this a tool counts as unused and is dropped (about 2 months after one open). */
const FORGET_BELOW = 0.05;

const DAY_MS = 86_400_000;

/** A record's points now, after halving for the time since its last use. */
export function pointsNow(record: UseRecord, now: number): number {
  const days = Math.max(0, now - record.at) / DAY_MS;
  return record.score * 0.5 ** (days / HALF_LIFE_DAYS);
}

/** The record after one more use of `id`. Returns a new object; tidies old entries too. */
export function addUse(usage: Usage, id: string, kind: UseKind, now: number): Usage {
  const old = usage[id];
  const next: Usage = {
    ...usage,
    [id]: { score: (old ? pointsNow(old, now) : 0) + POINTS[kind], at: now },
  };
  const kept = Object.entries(next)
    .map(([key, r]) => [key, r, pointsNow(r, now)] as const)
    .filter(([, , p]) => p >= FORGET_BELOW)
    .sort((a, b) => b[2] - a[2])
    .slice(0, MAX_TOOLS);
  return Object.fromEntries(kept.map(([key, r]) => [key, r]));
}

/**
 * Up to `limit` ids from `candidates`: the used ones first (most points first, then the most
 * recent), then `defaults` in their order, then the other candidates in theirs.
 */
export function rankTools(
  usage: Usage,
  candidates: readonly string[],
  defaults: readonly string[],
  limit: number,
  now: number,
): string[] {
  const allowed = new Set(candidates);
  const used = candidates
    .filter((id) => usage[id] && pointsNow(usage[id], now) >= FORGET_BELOW)
    .sort((a, b) => {
      const diff = pointsNow(usage[b]!, now) - pointsNow(usage[a]!, now);
      return Math.abs(diff) > 1e-9 ? diff : usage[b]!.at - usage[a]!.at;
    });
  const out = [...used];
  for (const id of [...defaults, ...candidates]) {
    if (out.length >= limit) break;
    if (allowed.has(id) && !out.includes(id)) out.push(id);
  }
  return out.slice(0, limit);
}
