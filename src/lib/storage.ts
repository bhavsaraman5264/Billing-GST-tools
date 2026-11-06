/**
 * The only module that touches localStorage. Every call is wrapped so the app keeps working
 * in private mode, with storage blocked, or when the quota is full.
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
import { logger } from "./log";

const PREFIX = "bt:v1:";
const log = logger("storage");

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? null : JSON.parse(raw);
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

// ---------- Public API ----------

export function loadDraft(type: DocType): DocumentData | null {
  const parsed = v.safeParse(DocumentSchema, read(`draft:${type}`));
  return parsed.success && parsed.output.type === type ? (parsed.output as DocumentData) : null;
}

export function saveDraft(doc: DocumentData): boolean {
  return write(`draft:${doc.type}`, doc);
}

export function clearDraft(type: DocType): void {
  remove(`draft:${type}`);
}

export function loadProfile(): BusinessProfile | null {
  const parsed = v.safeParse(ProfileSchema, read("profile"));
  return parsed.success ? (parsed.output as BusinessProfile) : null;
}

export function saveProfile(profile: BusinessProfile): boolean {
  return write("profile", profile);
}

/** Last used sequence number for a type in a financial year (0 when none). */
export function loadCounter(type: DocType, fy: string): number {
  const n = read(`counter:${type}:${fy}`);
  return typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0;
}

export function saveCounter(type: DocType, fy: string, value: number): boolean {
  return write(`counter:${type}:${fy}`, value);
}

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
  const parsed = v.safeParse(HrLetterSchema, read("hr-letter"));
  return parsed.success ? parsed.output : null;
}

export function saveHrLetter(draft: HrLetterDraft): boolean {
  return write("hr-letter", draft);
}

export interface Prefs {
  paper?: string;
  copies?: number;
  docLocale?: "en" | "hi";
}

export function loadPrefs(): Prefs {
  const p = read("prefs");
  return p && typeof p === "object" ? (p as Prefs) : {};
}

export function savePrefs(prefs: Prefs): boolean {
  return write("prefs", { ...loadPrefs(), ...prefs });
}
