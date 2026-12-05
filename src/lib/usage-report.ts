/**
 * The anonymous daily usage count sent to our server (pure; storage.ts keeps the state,
 * islands/ui/usage-ping.ts sends it). Once a day it says how often each tool was opened and how
 * often a PDF/download was made since the last report, plus the date, app or website, language
 * and version. No name, no ID, nothing the user typed.
 *
 * Users are counted without an ID: `m` / `w` say "first report this month / this week (from
 * Monday)", so the server can add them up. The user can turn it off on the Your data page; that
 * also forgets the counts.
 */

export type ShareSource = "app" | "web";

/** Counts waiting to be sent, and when the last report went. */
export interface ShareState {
  /** Day (YYYY-MM-DD, device time) of the last report that reached the server. */
  day?: string;
  /** Month (YYYY-MM) and Monday (YYYY-MM-DD) of that report. */
  month?: string;
  week?: string;
  /** Tool id → times opened / PDFs made since the last report. */
  open: Record<string, number>;
  out: Record<string, number>;
}

export interface UsageReport {
  d: string;
  s: ShareSource;
  v: string;
  l: "en" | "hi";
  m: boolean;
  w: boolean;
  t: Record<string, number>;
  p: Record<string, number>;
}

export const EMPTY_SHARE: ShareState = { open: {}, out: {} };
/** Same limits as the server: higher counts are cut, more tools are left out. */
export const MAX_COUNT = 999;
export const MAX_TOOLS = 60;
const TOOL_ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
const VERSION_UNSAFE = /[^0-9A-Za-z.-]/g;
const MAX_VERSION = 20;

/** Device-local date as YYYY-MM-DD. */
export function localDay(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Monday of the week that holds `day` (YYYY-MM-DD). */
export function mondayOf(day: string): string {
  const at = new Date(`${day}T00:00:00Z`);
  at.setUTCDate(at.getUTCDate() - ((at.getUTCDay() + 6) % 7));
  return at.toISOString().slice(0, 10);
}

/**
 * The state after one more use of a tool. Returns a new object. Kept tiny because storage.ts
 * (loaded up front on many pages) calls it; ids come from the tool catalog, and reportFor()
 * leaves out anything odd before it is sent.
 */
export function addShare(state: ShareState, toolId: string, kind: "open" | "output"): ShareState {
  const field = kind === "open" ? "open" : "out";
  const counts = state[field];
  return { ...state, [field]: { ...counts, [toolId]: (counts[toolId] ?? 0) + 1 } };
}

/** Counts as sent: only tool-like ids, at most MAX_TOOLS of them, each at most MAX_COUNT. */
function cleanCounts(counts: Record<string, number>): Record<string, number> {
  const ok = Object.entries(counts).filter(([id, n]) => TOOL_ID.test(id) && n > 0);
  return Object.fromEntries(
    ok.slice(0, MAX_TOOLS).map(([id, n]) => [id, Math.min(Math.round(n), MAX_COUNT)]),
  );
}

/** Today's report, or null when one already reached the server today. */
export function reportFor(
  state: ShareState,
  today: string,
  source: ShareSource,
  version: string,
  locale: string,
): UsageReport | null {
  if (state.day === today) return null;
  return {
    d: today,
    s: source,
    v: version.replace(VERSION_UNSAFE, "").slice(0, MAX_VERSION) || "0",
    l: locale === "hi" ? "hi" : "en",
    m: state.month !== today.slice(0, 7),
    w: state.week !== mondayOf(today),
    t: cleanCounts(state.open),
    p: cleanCounts(state.out),
  };
}

/** The state once `report` reached the server: its day noted, its counts taken off. */
export function afterSent(state: ShareState, report: UsageReport): ShareState {
  // Odd ids (never sent) are dropped here, so they can't pile up.
  const left = (counts: Record<string, number>, sent: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(counts)
        .map(([id, n]) => [id, n - (sent[id] ?? 0)] as const)
        .filter(([id, n]) => n > 0 && TOOL_ID.test(id)),
    );
  return {
    day: report.d,
    month: report.d.slice(0, 7),
    week: mondayOf(report.d),
    open: left(state.open, report.t),
    out: left(state.out, report.p),
  };
}
