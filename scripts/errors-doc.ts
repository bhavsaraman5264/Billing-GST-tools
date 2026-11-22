// Builds docs/ERRORS.md content from src/lib/errors.ts and src/lib/error-notes.ts
// (used by the generator and by a test).
import { ERROR_NOTES } from "../src/lib/error-notes";
import { ERRORS, type ErrorCode } from "../src/lib/errors";

export function errorsMarkdown(): string {
  const lines = [
    "# Error codes",
    "",
    "Generated from `src/lib/errors.ts`, so edit that file and re-run `npx vite-node scripts/gen-errors-doc.ts`.",
    "",
    'Users see the friendly message plus the code, e.g. *"Our message service is busy right now. (FB-04)"*.',
    "Open any page with `?debug=1` to see detailed `[bt:…]` logs in the browser console.",
    "",
    "| Code | Side | What the user sees | Why it happens | What to check |",
    "|---|---|---|---|---|",
  ];
  for (const [code, e] of Object.entries(ERRORS)) {
    const notes = ERROR_NOTES[code as ErrorCode];
    const cell = (s: string) => s.replace(/\|/g, "\\|");
    lines.push(
      `| **${code}** | ${e.side} | ${cell(e.en)} | ${cell(notes.cause)} | ${cell(notes.fix)} |`,
    );
  }
  return lines.join("\n") + "\n";
}
