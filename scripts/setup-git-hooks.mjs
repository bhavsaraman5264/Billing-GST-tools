// npm install runs this (package.json "prepare"): git then runs .githooks/pre-commit before every
// commit, which stops API keys and passwords from being committed (scripts/check-secrets.ts).
import { execFileSync } from "node:child_process";

try {
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "ignore" });
} catch {
  // Not a git checkout (e.g. a build server that has only the files): nothing to set up.
}
