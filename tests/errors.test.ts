import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AppError, ERRORS, toAppError, userMessage } from "../src/lib/errors";
import { errorsMarkdown } from "../scripts/errors-doc";

describe("error codes", () => {
  it("every code has both languages and developer notes", () => {
    for (const [code, e] of Object.entries(ERRORS)) {
      expect(code).toMatch(/^[A-Z]{2,3}-\d{2}$/);
      for (const field of [e.en, e.hi, e.cause, e.fix]) expect(field.length).toBeGreaterThan(5);
    }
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
