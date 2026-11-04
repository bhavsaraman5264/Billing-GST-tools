import { isStateCode, type StateCode } from "./states";

const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export type GstinError = "empty" | "length" | "format" | "state" | "checksum";

export type GstinResult =
  | { ok: true; gstin: string; stateCode: StateCode; pan: string; entityNumber: string }
  | { ok: false; gstin: string; error: GstinError; expectedChecksum?: string };

/** Uppercases and strips spaces/dashes so pasted values validate. */
export function normalizeGstin(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, "");
}

/**
 * Computes the 15th (check) character from the first 14.
 * Each character's value (0–35) is multiplied by 1 or 2 alternately; the product's
 * base-36 digits are summed; the check value is (36 − sum mod 36) mod 36.
 */
export function gstinChecksum(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = CHARSET.indexOf(first14[i] ?? "");
    if (value < 0) throw new Error(`Invalid GSTIN character: ${first14[i]}`);
    const product = value * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36]!;
}

/** Offline GSTIN check: length, format, state code and checksum. Does not confirm registration. */
export function validateGstin(input: string): GstinResult {
  const gstin = normalizeGstin(input);
  if (gstin.length === 0) return { ok: false, gstin, error: "empty" };
  if (gstin.length !== 15) return { ok: false, gstin, error: "length" };
  if (!GSTIN_RE.test(gstin)) return { ok: false, gstin, error: "format" };

  const stateCode = gstin.slice(0, 2);
  if (!isStateCode(stateCode)) return { ok: false, gstin, error: "state" };

  const expected = gstinChecksum(gstin.slice(0, 14));
  if (gstin[14] !== expected) {
    return { ok: false, gstin, error: "checksum", expectedChecksum: expected };
  }

  return { ok: true, gstin, stateCode, pan: gstin.slice(2, 12), entityNumber: gstin[12]! };
}
