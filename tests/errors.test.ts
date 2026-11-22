import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ERROR_NOTES } from "../src/lib/error-notes";
import { AppError, ERRORS, toAppError, userMessage, type ErrorCode } from "../src/lib/errors";
import { errorsMarkdown } from "../scripts/errors-doc";

describe("error codes", () => {
  it("every code has both languages and developer notes", () => {
    for (const [code, e] of Object.entries(ERRORS)) {
      const notes = ERROR_NOTES[code as ErrorCode];
      expect(code).toMatch(/^[A-Z]{2,3}-\d{2}$/);
      for (const field of [e.en, e.hi, notes.cause, notes.fix])
        expect(field.length).toBeGreaterThan(5);
    }
    expect(Object.keys(ERROR_NOTES).sort()).toEqual(Object.keys(ERRORS).sort());
  });

  it("developer notes never reach the browser bundle (they live in error-notes.ts)", () => {
    for (const e of Object.values(ERRORS))
      expect(Object.keys(e).sort()).toEqual(["en", "hi", "side"]);
  });

  it("user message ends with the code; unknown errors map to the fallback", () => {
    expect(userMessage("FB-04", "en")).toMatch(/\(FB-04\)$/);
    expect(toAppError(new TypeError("x"), "PDF-02").code).toBe("PDF-02");
    expect(toAppError(new AppError("PDF-01"), "PDF-02").code).toBe("PDF-01");
  });

  it("docs/ERRORS.md is up to date (run: npx vite-node scripts/gen-errors-doc.ts)", () => {
    expect(readFileSync("docs/ERRORS.md", "utf8")).toBe(errorsMarkdown());
  });
});
