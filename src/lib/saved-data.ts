/**
 * What this site saves on the device, by name, and when to remind the user to back it up.
 * Pure functions; storage.ts reads and writes. (The backup file itself is in backup.ts, which
 * only the "Your data" page loads.)
 *
 * Saved item names (each stored as "bt:v1:<name>"):
 *   draft:<docType>            the unfinished document of that type (one per type)
 *   counter:<docType>:<fy>     last invoice number used in a financial year, e.g. 2026-27
 *   profile                    business details reused on every new document
 *   hr-letter, salary, rent    HR letter, salary slip and rent receipt forms
 *   shopping                   the shopping list with prices (shopping-list calculator)
 *   prefs                      paper size, PDF language
 *   usage                      which tools are used most, for Home's shortcuts (usage.ts)
 *   image:<id>                 a logo or signature, stored once (see stored-images.ts)
 *   meta:*                     notes about this device (last backup…): never in a backup
 *
 * Adding a new kind of saved data? Give it a kind here, or it is left out of backups.
 */
import { DOC_TYPES, type DocType } from "./documents/types";
import { isImageId } from "./stored-images";

export type EntryKind =
  | { kind: "draft"; type: DocType }
  | { kind: "counter"; type: DocType; fy: string }
  | { kind: "profile" }
  | { kind: "hr-letter" }
  | { kind: "salary" }
  | { kind: "rent" }
  | { kind: "shopping" }
  | { kind: "prefs" }
  | { kind: "usage" }
  | { kind: "image"; id: string };

export type EntryKindName = EntryKind["kind"];

/** Fields of each kind that hold a logo or signature. */
export const IMAGE_FIELDS: Record<EntryKindName, readonly string[]> = {
  draft: ["logoDataUrl", "signatureDataUrl"],
  profile: ["logoDataUrl", "signatureDataUrl"],
  "hr-letter": ["logo", "signature"],
  salary: ["logo"],
  rent: ["signature"],
  shopping: [],
  counter: [],
  prefs: [],
  usage: [],
  image: [],
};

const isDocType = (s: string): s is DocType => (DOC_TYPES as readonly string[]).includes(s);

/** What a saved item name holds, or null for names that are not backed up (meta, unknown). */
export function entryKind(name: string): EntryKind | null {
  switch (name) {
    case "profile":
      return { kind: "profile" };
    case "hr-letter":
      return { kind: "hr-letter" };
    case "salary":
      return { kind: "salary" };
    case "rent":
      return { kind: "rent" };
    case "shopping":
      return { kind: "shopping" };
    case "prefs":
      return { kind: "prefs" };
    case "usage":
      return { kind: "usage" };
  }
  const [head, a, b, ...rest] = name.split(":");
  if (rest.length || !a) return null;
  if (head === "draft" && b === undefined && isDocType(a)) return { kind: "draft", type: a };
  if (head === "counter" && b && /^\d{4}-\d{2}$/.test(b) && isDocType(a))
    return { kind: "counter", type: a, fy: b };
  if (head === "image" && b === undefined && isImageId(a)) return { kind: "image", id: a };
  return null;
}

// ---------- Backup reminder ----------

/** First reminder: this many days after business details were first saved, if never backed up. */
export const FIRST_REMIND_DAYS = 3;
/** Later reminders: this many days after the last backup. */
export const BACKUP_REMIND_DAYS = 14;
/** "Later" hides the reminder for this many days. */
export const SNOOZE_DAYS = 7;

export interface BackupInfo {
  lastBackupAt?: string;
  /** When business details were first saved on this device. */
  since?: string;
  snoozedAt?: string;
}

const DAY_MS = 86_400_000;

/** Whole days from an ISO time to now; null when the time is missing or unreadable. */
export function daysSince(iso: string | undefined, now: Date): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : Math.max(0, Math.floor((now.getTime() - t) / DAY_MS));
}

/** Whether to show the "keep a backup" note. Never on the first days, never right after "Later". */
export function isBackupDue(info: BackupInfo, now: Date): boolean {
  const snoozed = daysSince(info.snoozedAt, now);
  if (snoozed !== null && snoozed < SNOOZE_DAYS) return false;
  const last = daysSince(info.lastBackupAt, now);
  if (last !== null) return last >= BACKUP_REMIND_DAYS;
  const since = daysSince(info.since, now);
  return since !== null && since >= FIRST_REMIND_DAYS;
}

// ---------- Keeping the data ----------

/**
 * Firefox asks the user ("Allow this site to store data in persistent storage?") when a site
 * requests persistent storage; Chrome, Edge and Safari decide silently. The site shows no
 * popups, so Firefox is only asked when the user presses the button on the "Your data" page.
 */
export function persistNeedsPrompt(userAgent: string): boolean {
  return /\bFirefox\//.test(userAgent);
}
