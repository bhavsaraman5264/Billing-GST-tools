// Builds docs/ERRORS.md content from src/lib/errors.ts (used by the generator and by a test).
import { ERRORS } from "../src/lib/errors";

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
    const cell = (s: string) => s.replace(/\|/g, "\\|");
    lines.push(`| **${code}** | ${e.side} | ${cell(e.en)} | ${cell(e.cause)} | ${cell(e.fix)} |`);
  }
  return lines.join("\n") + "\n";
}
