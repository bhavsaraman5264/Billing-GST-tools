import { describe, expect, it } from "vitest";
import { gstinChecksum, normalizeGstin, validateGstin } from "../src/lib/gst/gstin";

// Publicly documented sample GSTIN with a correct checksum.
const VALID = "27AAPFU0939F1ZV";

describe("validateGstin", () => {
  it("accepts a valid GSTIN and extracts parts", () => {
    expect(validateGstin(VALID)).toEqual({
      ok: true,
      gstin: VALID,
      stateCode: "27",
      pan: "AAPFU0939F",
      entityNumber: "1",
    });
  });

  it("normalizes case and spaces", () => {
    expect(normalizeGstin(" 27aapfu0939f1zv ")).toBe(VALID);
    expect(validateGstin("27 AAPFU 0939F 1ZV").ok).toBe(true);
  });

  it("reports each error type", () => {
    expect(validateGstin("")).toMatchObject({ ok: false, error: "empty" });
    expect(validateGstin("27AAPFU0939F1Z")).toMatchObject({ ok: false, error: "length" });
    expect(validateGstin("27AAPFU0939F1XV")).toMatchObject({ ok: false, error: "format" });
    expect(validateGstin("99AAPFU0939F1ZV")).toMatchObject({ ok: false, error: "state" });
    expect(validateGstin("27AAPFU0939F1ZA")).toMatchObject({
      ok: false,
      error: "checksum",
      expectedChecksum: "V",
    });
  });

  it("checksum is self-consistent for generated GSTINs", () => {
    const first14 = "07AAACB1234C1Z";
    const full = first14 + gstinChecksum(first14);
    expect(validateGstin(full).ok).toBe(true);
  });
});
