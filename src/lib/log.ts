/**
 * Tiny logger. Costs almost nothing for normal users:
 * - debug/info/time are no-ops unless debugging is on (dev server, ?debug=1, or
 *   localStorage "bt:debug" = "1"). Turn it off again with ?debug=0.
 * - warn/error always go to the console and into a small in-memory ring buffer (last 20),
 *   which the bug-report form can attach so we see what broke without asking the user.
 *
 * Usage:  const log = logger("pdf");  log.debug("start", opts);  const done = log.time("render"); …; done();
 */

export interface LogEntry {
  t: string; // ISO time
  level: "warn" | "error";
  ns: string;
  msg: string;
}

const MAX_ENTRIES = 20;
const STORE_KEY = "bt:logs";
// Survives navigation within the tab, so a bug report on /feedback still has the errors
// from the tool page. Only touched when a warning or error happens.
const buffer: LogEntry[] = loadBuffer();

function loadBuffer(): LogEntry[] {
  try {
    const raw = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as LogEntry[]).slice(-MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}
let enabled: boolean | null = null;

function debugOn(): boolean {
  if (enabled !== null) return enabled;
  enabled = false;
  if (typeof window === "undefined") return enabled;
  try {
    const q = new URLSearchParams(location.search).get("debug");
    if (q === "1") localStorage.setItem("bt:debug", "1");
    if (q === "0") localStorage.removeItem("bt:debug");
    enabled = import.meta.env.DEV || localStorage.getItem("bt:debug") === "1";
  } catch {
    enabled = Boolean(import.meta.env.DEV);
  }
  return enabled;
}

/** One-line text for any thrown value, without huge objects. */
export function describe(value: unknown): string {
  if (value instanceof Error) {
    const stack = value.stack
      ?.split("\n")
      .slice(1, 3)
      .map((l) => l.trim())
      .join(" | ");
    return `${value.name}: ${value.message}${stack ? ` @ ${stack}` : ""}`;
  }
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value)?.slice(0, 300) ?? String(value);
  } catch {
    return String(value);
  }
}

function record(level: LogEntry["level"], ns: string, args: unknown[]) {
  const msg = args.map(describe).join(" ").slice(0, 500);
  buffer.push({ t: new Date().toISOString(), level, ns, msg });
  if (buffer.length > MAX_ENTRIES) buffer.shift();
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(buffer));
  } catch {
    // storage blocked or unavailable (tests): keep in memory only
  }
}

export interface Logger {
  debug(...args: unknown[]): void;
  info(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
  /** Starts a timer; call the returned function to log the elapsed time (debug only). */
  time(label: string): () => void;
}

const noop = () => {};

export function logger(ns: string): Logger {
  const tag = `[bt:${ns}]`;
  return {
    debug: (...a) => debugOn() && console.debug(tag, ...a),
    info: (...a) => debugOn() && console.info(tag, ...a),
    warn: (...a) => {
      record("warn", ns, a);
      console.warn(tag, ...a);
    },
    error: (...a) => {
      record("error", ns, a);
      console.error(tag, ...a);
    },
    time: (label) => {
      if (!debugOn()) return noop;
      const start = performance.now();
      return () => console.debug(tag, `${label}: ${Math.round(performance.now() - start)} ms`);
    },
  };
}

/** Recent warnings and errors, newest last (for bug reports). */
export function recentLogs(): readonly LogEntry[] {
  return buffer;
}

/** Plain-text block for an email: "12:03:04 error pdf: TypeError: …". */
export function formatLogs(entries: readonly LogEntry[] = buffer): string {
  return entries.map((e) => `${e.t.slice(11, 19)} ${e.level} ${e.ns}: ${e.msg}`).join("\n");
}

let installed = false;

/** Catches errors nothing else caught. Call once per page (BaseLayout does this). */
export function installGlobalHandlers(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const log = logger("page");
  window.addEventListener("error", (e) =>
    log.error(e.error ?? e.message, e.filename ? `${e.filename}:${e.lineno}` : ""),
  );
  window.addEventListener("unhandledrejection", (e) => log.error("unhandled promise:", e.reason));
}
