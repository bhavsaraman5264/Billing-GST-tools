// Writes docs/ERRORS.md from src/lib/errors.ts.  Run: npx vite-node scripts/gen-errors-doc.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { errorsMarkdown } from "./errors-doc";

mkdirSync("docs", { recursive: true });
writeFileSync("docs/ERRORS.md", errorsMarkdown());
console.log("wrote docs/ERRORS.md");
