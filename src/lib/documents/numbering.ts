import { DOC_CONFIG } from "./config";
import type { DocType } from "./types";

/** GST allows at most 16 characters in a document number (CGST Rule 46). */
export const MAX_DOC_NUMBER_LENGTH = 16;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Indian financial year (April–March) for an ISO date: "2026-11-03" → "2026-27". */
export function financialYear(isoDate: string): string {
  const match = ISO_DATE_RE.exec(isoDate);
  if (!match) throw new RangeError(`Expected an ISO date (YYYY-MM-DD), got "${isoDate}"`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

/** Builds "INV/2026-27/0001" from a type, date and sequence number (1-based). */
export function formatDocNumber(type: DocType, isoDate: string, sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new RangeError(`Sequence must be a positive integer, got ${sequence}`);
  }
  return `${DOC_CONFIG[type].prefix}/${financialYear(isoDate)}/${String(sequence).padStart(4, "0")}`;
}

/** Allowed characters: letters, digits, "/" and "-" (CGST Rule 46). */
export function isValidDocNumber(number: string): boolean {
  return (
    number.length > 0 && number.length <= MAX_DOC_NUMBER_LENGTH && /^[A-Za-z0-9/-]+$/.test(number)
  );
}
