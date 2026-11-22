/**
 * Tiny helpers used across tools. Kept in their own module (not documents/defaults.ts, which
 * also holds the sample invoices) so a small calculator page doesn't download the invoice code.
 */

/** Short random id for list keys (not security sensitive). */
export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Today in the user's local time zone as an ISO date ("2026-11-03"). */
export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** ISO date plus a number of days. */
export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return todayIso(new Date(y, m - 1, d + days));
}
