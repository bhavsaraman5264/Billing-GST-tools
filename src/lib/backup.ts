/**
 * The backup file: every saved item (see saved-data.ts) in one JSON file the user keeps, to
 * bring the data back after the browser was cleared or on another device. Pure functions,
 * used only by the "Your data" page (so tool pages don't load them).
 *
 * Changing the file format? Bump BACKUP_VERSION and keep reading the old version.
 */
import * as v from "valibot";
import type { ErrorCode } from "./errors";
import { entryKind } from "./saved-data";

export const BACKUP_APP = "billing-tools";
export const BACKUP_VERSION = 1;
/** Browser storage holds about 5 MB, so a real backup is far smaller; a bigger file is the wrong file. */
export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;
/** localStorage space per site in most browsers, ~5 MB (characters, roughly bytes for our data). */
export const STORAGE_LIMIT_CHARS = 5 * 1024 * 1024;
/** Warn when this share of the space is used. */
export const NEARLY_FULL_SHARE = 0.8;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  /** ISO time the file was made. */
  createdAt: string;
  /** Saved items by name, exactly as stored. */
  entries: Record<string, unknown>;
}

const BackupSchema = v.object({
  app: v.literal(BACKUP_APP),
  version: v.pipe(v.number(), v.integer(), v.minValue(1)),
  createdAt: v.pipe(
    v.string(),
    v.check((s) => !Number.isNaN(Date.parse(s))),
  ),
  entries: v.record(v.string(), v.unknown()),
});

export function makeBackup(entries: Record<string, unknown>, now: Date): Backup {
  return { app: BACKUP_APP, version: BACKUP_VERSION, createdAt: now.toISOString(), entries };
}

export type ParsedBackup = { ok: true; backup: Backup } | { ok: false; code: ErrorCode };

/** Reads a backup file's text. STO-02: not our backup. STO-03: made by a newer version of the site. */
export function parseBackup(text: string): ParsedBackup {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, code: "STO-02" };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, code: "STO-02" };
  }
  // Check the version first: a newer file may have a different shape.
  const head = raw as { app?: unknown; version?: unknown } | null;
  if (
    head &&
    head.app === BACKUP_APP &&
    typeof head.version === "number" &&
    head.version > BACKUP_VERSION
  )
    return { ok: false, code: "STO-03" };
  const parsed = v.safeParse(BackupSchema, raw);
  return parsed.success ? { ok: true, backup: parsed.output } : { ok: false, code: "STO-02" };
}

/** "billing-tools-backup-2026-11-21.json" (local date). */
export function backupFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `billing-tools-backup-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

export interface SavedSummary {
  drafts: number;
  profile: boolean;
  hrLetter: boolean;
  salary: boolean;
  rent: boolean;
  shopping: boolean;
  counters: number;
  images: number;
}

/** Counts what a set of saved items (e.g. a backup) contains. */
export function summarize(names: Iterable<string>): SavedSummary {
  const s: SavedSummary = {
    drafts: 0,
    profile: false,
    hrLetter: false,
    salary: false,
    rent: false,
    shopping: false,
    counters: 0,
    images: 0,
  };
  for (const name of names) {
    const k = entryKind(name)?.kind;
    if (k === "draft") s.drafts++;
    else if (k === "counter") s.counters++;
    else if (k === "image") s.images++;
    else if (k === "profile") s.profile = true;
    else if (k === "hr-letter") s.hrLetter = true;
    else if (k === "salary") s.salary = true;
    else if (k === "rent") s.rent = true;
    else if (k === "shopping") s.shopping = true;
  }
  return s;
}

/** "12 KB", "1.4 MB", "5 MB". */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}
