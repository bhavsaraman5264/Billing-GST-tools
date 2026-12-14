/**
 * The only module that touches localStorage. Every call is wrapped so the app keeps working
 * in private mode, with storage blocked, or when the quota is full.
 *
 * Items are stored as "bt:v1:<name>" (every name is listed in saved-data.ts). Logos and signatures
 * are stored once as "image:<id>" and items hold "img:<id>" references (stored-images.ts), so
 * many drafts with the same logo stay small. Callers always see plain data URLs.
 */
import * as v from "valibot";
import { isStateCode, type StateCode } from "./gst/states";
import {
  DOC_TYPES,
  type BankDetails,
  type DocType,
  type DocumentData,
  type Party,
  type UpiDetails,
} from "./documents/types";
import type { HrLetterInput } from "./hr-letters";
import type { RentReceiptInput, SalarySlipInput } from "./payroll";
import {
  IMAGE_FIELDS,
  entryKind,
  persistNeedsPrompt,
  type BackupInfo,
  type EntryKindName,
} from "./saved-data";
import {
  IMAGE_REF_PREFIX,
  hasInlineImages,
  imageId,
  isImageDataUrl,
  packImages,
  refsIn,
  unpackImages,
} from "./stored-images";
import type { ShoppingItem } from "./everyday/shopping";
import { isUnit, type Unit } from "./everyday/units";
import { logger } from "./log";
import type { Paise } from "./money";
import { addUse, type Usage, type UseKind } from "./usage";
import { addShare, EMPTY_SHARE, type ShareState } from "./usage-report";

const PREFIX = "bt:v1:";
const log = logger("storage");

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function read(key: string): unknown {
  const raw = readRaw(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Returns false when the value could not be saved (blocked or full). */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (e) {
    log.warn(`could not save "${key}"`, e);
    return false;
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}

/** Names of everything this site saved (without the prefix). */
function savedNames(): string[] {
  try {
    const names: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) names.push(key.slice(PREFIX.length));
    }
    return names;
  } catch {
    return [];
  }
}

// ---------- Images (stored once, see stored-images.ts) ----------

const imageName = (ref: string) => `image:${ref.slice(IMAGE_REF_PREFIX.length)}`;

function lookupImage(ref: string): string | null {
  const data = read(imageName(ref));
  return isImageDataUrl(data) ? data : null;
}

/** Saves an image once and returns its reference; null when it could not be saved. */
function storeImage(dataUrl: string): string | null {
  const id = imageId(dataUrl);
  // Same name but different content (a hash clash) gets a numbered name instead.
  for (let n = 0; n < 5; n++) {
    const ref = `${IMAGE_REF_PREFIX}${n ? `${id}-${n}` : id}`;
    const existing = read(imageName(ref));
    if (existing === dataUrl) return ref;
    if (existing === null) return write(imageName(ref), dataUrl) ? ref : null;
  }
  return null;
}

/** Reads an item with its images put back. */
function readItem(name: string, kind: EntryKindName): unknown {
  return unpackImages(read(name), IMAGE_FIELDS[kind], lookupImage);
}

/** Saves an item, its images first. False when anything could not be saved. */
function writeItem(name: string, kind: EntryKindName, value: object): boolean {
  const packed = packImages(value, IMAGE_FIELDS[kind], storeImage);
  return packed !== null && write(name, packed);
}

// ---------- Schemas (stored data may be old or edited by hand) ----------

const StateCodeSchema = v.custom<StateCode>((x) => typeof x === "string" && isStateCode(x));
const Str = v.optional(v.string(), "");

const PartySchema = v.object({
  name: Str,
  gstin: Str,
  address: Str,
  stateCode: StateCodeSchema,
  phone: Str,
  email: v.optional(v.string()),
});

const ItemSchema = v.object({
  id: v.string(),
  description: Str,
  hsn: Str,
  qty: v.number(),
  unit: Str,
  rate: v.number(),
  discountBp: v.number(),
  gstRateBp: v.number(),
  prevQty: v.optional(v.number()),
});

const BankSchema = v.object({
  name: Str,
  accountNo: Str,
  ifsc: Str,
  branch: v.optional(v.string()),
});
const UpiSchema = v.object({ vpa: Str, payeeName: Str });

const DocumentSchema = v.object({
  schemaVersion: v.literal(1),
  type: v.picklist(DOC_TYPES),
  number: Str,
  date: v.string(),
  seller: PartySchema,
  buyer: PartySchema,
  shipTo: v.optional(PartySchema),
  placeOfSupply: StateCodeSchema,
  items: v.array(ItemSchema),
  reverseCharge: v.boolean(),
  taxEnabled: v.boolean(),
  extra: v.record(v.string(), v.any()),
  notes: v.optional(v.string()),
  terms: v.optional(v.string()),
  bank: v.optional(BankSchema),
  upi: v.optional(UpiSchema),
  logoDataUrl: v.optional(v.string()),
  signatureDataUrl: v.optional(v.string()),
});

/** Saved business details, reused on every new document. */
export interface BusinessProfile {
  seller: Party;
  bank?: BankDetails;
  upi?: UpiDetails;
  terms?: string;
  logoDataUrl?: string;
  signatureDataUrl?: string;
}

const ProfileSchema = v.object({
  seller: PartySchema,
  bank: v.optional(BankSchema),
  upi: v.optional(UpiSchema),
  terms: v.optional(v.string()),
  logoDataUrl: v.optional(v.string()),
  signatureDataUrl: v.optional(v.string()),
});

// ---------- Documents ----------

export function loadDraft(type: DocType): DocumentData | null {
  const parsed = v.safeParse(DocumentSchema, readItem(`draft:${type}`, "draft"));
  return parsed.success && parsed.output.type === type ? (parsed.output as DocumentData) : null;
}

export function saveDraft(doc: DocumentData): boolean {
  return writeItem(`draft:${doc.type}`, "draft", doc);
}

export function clearDraft(type: DocType): void {
  remove(`draft:${type}`);
}

export function loadProfile(): BusinessProfile | null {
  const parsed = v.safeParse(ProfileSchema, readItem("profile", "profile"));
  return parsed.success ? (parsed.output as BusinessProfile) : null;
}

export function saveProfile(profile: BusinessProfile): boolean {
  return writeItem("profile", "profile", profile);
}

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0;

/** Last used sequence number for a type in a financial year (0 when none). */
export function loadCounter(type: DocType, fy: string): number {
  const n = read(`counter:${type}:${fy}`);
  return isCount(n) ? n : 0;
}

export function saveCounter(type: DocType, fy: string, value: number): boolean {
  return write(`counter:${type}:${fy}`, value);
}

// ---------- HR letter, salary slip, rent receipt ----------

const PayLineSchema = v.object({
  id: v.string(),
  label: Str,
  amount: v.pipe(v.number(), v.safeInteger()),
  wage: v.optional(v.boolean()),
});

const Count = v.optional(v.pipe(v.number(), v.minValue(0)), 0);

const HrLetterSchema = v.object({
  company: v.object({ name: Str, address: Str }),
  signatory: v.object({ name: Str, title: Str }),
  refNo: Str,
  letterDate: Str,
  employee: v.object({ name: Str, code: Str, address: Str, designation: Str, department: Str }),
  location: Str,
  joiningDate: Str,
  lastWorkingDay: Str,
  resignationDate: Str,
  offerValidUntil: Str,
  probationMonths: Count,
  noticeDays: Count,
  workingHours: Str,
  earnings: v.array(PayLineSchema),
  deductions: v.array(PayLineSchema),
  goodConduct: v.optional(v.boolean(), true),
  duesCleared: v.optional(v.boolean(), true),
  purpose: Str,
  extra: Str,
  logo: v.optional(v.string()),
  signature: v.optional(v.string()),
});

/** One HR draft shared by all letters, with its images. */
export type HrLetterDraft = HrLetterInput & { logo?: string; signature?: string };

export function loadHrLetter(): HrLetterDraft | null {
  const parsed = v.safeParse(HrLetterSchema, readItem("hr-letter", "hr-letter"));
  return parsed.success ? parsed.output : null;
}

export function saveHrLetter(draft: HrLetterDraft): boolean {
  return writeItem("hr-letter", "hr-letter", draft);
}

// The tools merge these over their defaults, so only the shape and the image fields are checked.
const SalarySchema = v.looseObject({ logo: v.optional(v.string()) });
const RentSchema = v.looseObject({ signature: v.optional(v.string()) });

export type SalaryDraft = SalarySlipInput & { logo?: string };
export type RentDraft = RentReceiptInput & { signature?: string };

export function loadSalary(): Partial<SalaryDraft> | null {
  const parsed = v.safeParse(SalarySchema, readItem("salary", "salary"));
  return parsed.success ? (parsed.output as Partial<SalaryDraft>) : null;
}

export function saveSalary(draft: SalaryDraft): boolean {
  return writeItem("salary", "salary", draft);
}

export function loadRent(): Partial<RentDraft> | null {
  const parsed = v.safeParse(RentSchema, readItem("rent", "rent"));
  return parsed.success ? (parsed.output as Partial<RentDraft>) : null;
}

export function saveRent(draft: RentDraft): boolean {
  return writeItem("rent", "rent", draft);
}

// ---------- Shopping list ----------

const ShoppingItemSchema = v.object({
  id: v.string(),
  name: Str,
  qty: v.pipe(v.number(), v.minValue(0)),
  unit: v.custom<Unit>(isUnit),
  rate: v.pipe(v.number(), v.safeInteger(), v.minValue(0)),
  rateUnit: v.custom<Unit>(isUnit),
  done: v.optional(v.boolean(), false),
});

const ShoppingSchema = v.object({
  items: v.array(ShoppingItemSchema),
  budget: v.optional(v.pipe(v.number(), v.safeInteger(), v.minValue(0)), 0),
});

export interface ShoppingList {
  items: ShoppingItem[];
  budget: Paise;
}

export function loadShopping(): ShoppingList | null {
  const parsed = v.safeParse(ShoppingSchema, read("shopping"));
  return parsed.success ? parsed.output : null;
}

export function saveShopping(list: ShoppingList): boolean {
  return write("shopping", list);
}

// ---------- Preferences ----------

export interface Prefs {
  paper?: string;
  copies?: number;
  docLocale?: "en" | "hi";
}

const PrefsSchema = v.object({
  paper: v.optional(v.string()),
  copies: v.optional(v.number()),
  docLocale: v.optional(v.picklist(["en", "hi"])),
});

export function loadPrefs(): Prefs {
  const p = read("prefs");
  return p && typeof p === "object" ? (p as Prefs) : {};
}

export function savePrefs(prefs: Prefs): boolean {
  return write("prefs", { ...loadPrefs(), ...prefs });
}

// ---------- Tools used (Home's "Your bills" and "Your tools") ----------

const UsageSchema = v.record(
  v.string(),
  v.object({ score: v.pipe(v.number(), v.minValue(0)), at: v.number() }),
);

export function loadUsage(): Usage {
  const parsed = v.safeParse(UsageSchema, read("usage"));
  return parsed.success ? parsed.output : {};
}

/**
 * Counts one use of a tool (open, or a PDF made): for Home's shortcuts, and for the anonymous
 * daily count unless the user turned that off. Never fails loudly: it is only a count.
 */
export function recordUse(toolId: string, kind: UseKind, now = Date.now(), share = true): void {
  write("usage", addUse(loadUsage(), toolId, kind, now));
  if (share) countForShare(toolId, kind);
}

/** Counts a use for the anonymous daily count only (not Home's shortcuts). */
export function countForShare(toolId: string, kind: UseKind): void {
  if (!isSharingOff()) saveShare(addShare(loadShare(), toolId, kind));
}

// ---------- Anonymous daily usage count (usage-report.ts) ----------
// Notes about this device, not the user's data: "meta:" names are never in a backup.

const META_SHARE = "meta:share";
const META_SHARE_OFF = "meta:share-off";

// Counts only ever grow by 1; the server drops anything that isn't a whole number.
const CountsSchema = v.record(v.string(), v.pipe(v.number(), v.minValue(0)));
const ShareSchema = v.object({
  day: v.optional(v.string()),
  month: v.optional(v.string()),
  week: v.optional(v.string()),
  open: v.optional(CountsSchema, {}),
  out: v.optional(CountsSchema, {}),
});

export function loadShare(): ShareState {
  const parsed = v.safeParse(ShareSchema, read(META_SHARE));
  return parsed.success ? parsed.output : EMPTY_SHARE;
}

export function saveShare(state: ShareState): boolean {
  return write(META_SHARE, state);
}

export function isSharingOff(): boolean {
  return read(META_SHARE_OFF) === true;
}

/** Turning it off also forgets the counts not sent yet (the last report's dates stay). */
export function setSharingOff(off: boolean): void {
  if (off) {
    write(META_SHARE_OFF, true);
    saveShare({ ...loadShare(), open: {}, out: {} });
  } else {
    remove(META_SHARE_OFF);
  }
}

// ---------- Housekeeping ----------

/**
 * Safe to run any time (tools run it once per visit when idle):
 * 1. Items saved before images were stored once get their images moved to the image store.
 *    The image is saved first and the item only rewritten after that, so if anything fails
 *    (e.g. storage full) the item simply stays as it was.
 * 2. Images that no saved item mentions any more are deleted.
 */
export function tidy(): void {
  for (const name of savedNames()) {
    const kind = entryKind(name)?.kind;
    if (!kind || !IMAGE_FIELDS[kind].length) continue;
    const value = read(name);
    if (!hasInlineImages(value, IMAGE_FIELDS[kind])) continue;
    const packed = packImages(value as object, IMAGE_FIELDS[kind], storeImage);
    if (packed) write(name, packed);
  }
  const used = new Set<string>();
  const images: string[] = [];
  for (const name of savedNames()) {
    if (entryKind(name)?.kind === "image") images.push(name);
    else for (const ref of refsIn(readRaw(name) ?? "")) used.add(imageName(ref));
  }
  for (const name of images) if (!used.has(name)) remove(name);
}

// ---------- What is saved (for the "Your data" page) ----------

export interface SavedItem {
  /** Name to delete it by ("image:*" / "counter:*" stand for all images / all counters). */
  name: string;
  kind: EntryKindName;
  type?: DocType;
  /** How many items it stands for (images, counters), else 1. */
  count: number;
  /** Space used, in characters (≈ bytes). */
  chars: number;
}

/** Everything saved, biggest first. Images and invoice counters are grouped. */
export function listSaved(): SavedItem[] {
  const items: SavedItem[] = [];
  const groups = new Map<"image" | "counter", SavedItem>();
  for (const name of savedNames()) {
    const kind = entryKind(name);
    if (!kind) continue;
    const chars = PREFIX.length + name.length + (readRaw(name)?.length ?? 0);
    if (kind.kind === "image" || kind.kind === "counter") {
      const group = groups.get(kind.kind) ?? {
        name: `${kind.kind}:*`,
        kind: kind.kind,
        count: 0,
        chars: 0,
      };
      group.count++;
      group.chars += chars;
      groups.set(kind.kind, group);
    } else {
      items.push({
        name,
        kind: kind.kind,
        type: "type" in kind ? kind.type : undefined,
        count: 1,
        chars,
      });
    }
  }
  return [...items, ...groups.values()].sort((a, b) => b.chars - a.chars);
}

/** Total space this site uses on the device, in characters (≈ bytes). */
export function usedChars(): number {
  return savedNames().reduce(
    (sum, name) => sum + PREFIX.length + name.length + (readRaw(name)?.length ?? 0),
    0,
  );
}

/**
 * Deletes one saved item (by SavedItem.name). Invoice counters are never deleted one by one:
 * starting a series again would repeat invoice numbers.
 */
export function deleteSaved(name: string): boolean {
  if (name === "image:*") {
    for (const n of savedNames()) if (entryKind(n)?.kind === "image") remove(n);
  } else {
    const kind = entryKind(name)?.kind;
    if (!kind || kind === "counter" || kind === "image") return false;
    remove(name);
  }
  tidy();
  return true;
}

/**
 * Deletes everything this site saved in this browser. The theme setting stays, and so does
 * "don't share the usage count", so clearing data never turns sharing back on.
 */
export function clearAll(): void {
  for (const name of savedNames()) if (name !== META_SHARE_OFF) remove(name);
}

// ---------- Backup and restore ----------

/** Every saved item a backup carries, exactly as stored (images once, notes about the device left out). */
export function exportData(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const name of savedNames()) {
    if (!entryKind(name)) continue;
    const value = read(name);
    if (value !== null) out[name] = value;
  }
  return out;
}

export interface RestoreResult {
  restored: number;
  /** Unknown or broken items that were left out. */
  skipped: number;
  /** Items that could not be written (storage full). */
  failed: number;
}

/** Checks one backed-up item like a normal load would; undefined means skip it. */
function cleanItem(name: string, value: unknown): unknown {
  const kind = entryKind(name);
  if (!kind) return undefined;
  switch (kind.kind) {
    case "image":
      return isImageDataUrl(value) ? value : undefined;
    case "draft": {
      const doc = v.safeParse(DocumentSchema, value);
      return doc.success && doc.output.type === kind.type ? doc.output : undefined;
    }
    case "profile": {
      const profile = v.safeParse(ProfileSchema, value);
      return profile.success ? profile.output : undefined;
    }
    case "hr-letter": {
      const letter = v.safeParse(HrLetterSchema, value);
      return letter.success ? letter.output : undefined;
    }
    case "salary": {
      const salary = v.safeParse(SalarySchema, value);
      return salary.success ? salary.output : undefined;
    }
    case "rent": {
      const rent = v.safeParse(RentSchema, value);
      return rent.success ? rent.output : undefined;
    }
    case "shopping": {
      const list = v.safeParse(ShoppingSchema, value);
      return list.success ? list.output : undefined;
    }
    case "usage": {
      const usage = v.safeParse(UsageSchema, value);
      return usage.success ? usage.output : undefined;
    }
    case "prefs": {
      const prefs = v.safeParse(PrefsSchema, value);
      return prefs.success ? { ...loadPrefs(), ...prefs.output } : undefined;
    }
    case "counter":
      // Never move a series back: an old backup must not make an invoice number repeat.
      return isCount(value) ? Math.max(value, loadCounter(kind.type, kind.fy)) : undefined;
  }
}

/**
 * Puts a backup's items back on this device, replacing items with the same name. Each item is
 * checked first, so a broken or unknown one is skipped instead of overwriting good data.
 */
export function importData(entries: Record<string, unknown>): RestoreResult {
  const result: RestoreResult = { restored: 0, skipped: 0, failed: 0 };
  // Images first, so no item is ever saved pointing at an image that isn't there yet.
  const names = Object.keys(entries).sort(
    (a, b) => Number(b.startsWith("image:")) - Number(a.startsWith("image:")),
  );
  for (const name of names) {
    const clean = cleanItem(name, entries[name]);
    if (clean === undefined) result.skipped++;
    else if (write(name, clean)) result.restored++;
    else result.failed++;
  }
  tidy();
  return result;
}

// ---------- Backup reminder notes (about this device; never in a backup) ----------

const META_LAST_BACKUP = "meta:last-backup";
const META_SINCE = "meta:since";
const META_SNOOZED = "meta:backup-snoozed";

const readTime = (name: string) => {
  const t = read(name);
  return typeof t === "string" ? t : undefined;
};

export function loadBackupInfo(): BackupInfo {
  return {
    lastBackupAt: readTime(META_LAST_BACKUP),
    since: readTime(META_SINCE),
    snoozedAt: readTime(META_SNOOZED),
  };
}

export function markBackedUp(now: Date): void {
  write(META_LAST_BACKUP, now.toISOString());
}

/** Notes when business details were first saved here (kept if already set). */
export function markDataSince(now: Date): void {
  if (!readTime(META_SINCE)) write(META_SINCE, now.toISOString());
}

export function snoozeBackupReminder(now: Date): void {
  write(META_SNOOZED, now.toISOString());
}

// ---------- Keeping the data (persistent storage) ----------

type StorageApi = Pick<StorageManager, "persist" | "persisted">;
const storageApi = (): StorageApi | undefined =>
  (globalThis.navigator as (Navigator & { storage?: StorageApi }) | undefined)?.storage;

/** Whether the browser promised not to clear this site's data on its own (null: can't tell). */
export async function isDataKept(): Promise<boolean | null> {
  try {
    const api = storageApi();
    return api?.persisted ? await api.persisted() : null;
  } catch {
    return null;
  }
}

/**
 * Asks the browser to keep this site's data even when the device is low on space. With
 * `quiet`, browsers that would show a prompt (Firefox) are not asked: the site shows no popups.
 * Returns the browser's answer, or null when it was not asked or can't do this.
 */
export async function keepData(quiet: boolean): Promise<boolean | null> {
  try {
    const api = storageApi();
    if (!api?.persist || !api.persisted) return null;
    if (await api.persisted()) return true;
    if (quiet && persistNeedsPrompt(globalThis.navigator.userAgent)) return null;
    return await api.persist();
  } catch {
    return null;
  }
}
