/**
 * Stops API keys, passwords and signing keys from reaching git (rules in scripts/secret-scan.ts).
 *
 *   node scripts/check-secrets.ts            every file in git (npm run secrets, part of npm run ci)
 *   node scripts/check-secrets.ts --staged   what is about to be committed (.githooks/pre-commit)
 *
 * Prints only the file, the line and what it looks like, never the secret itself.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { findSecrets, isSecretFile } from "./secret-scan.ts";

const staged = process.argv.includes("--staged");

function git(args: string[]): Buffer {
  return execFileSync("git", args, { maxBuffer: 256 * 1024 * 1024 });
}

const paths = git(
  staged ? ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"] : ["ls-files", "-z"],
)
  .toString()
  .split("\0")
  .filter(Boolean);

/** The staged copy when committing, else the file on disk. Null for binaries and missing files. */
function textOf(path: string): string | null {
  let bytes: Buffer;
  if (staged) bytes = git(["show", `:${path}`]);
  else if (existsSync(path)) bytes = readFileSync(path);
  else return null;
  return bytes.includes(0) ? null : bytes.toString("utf8");
}

const problems: string[] = [];
for (const path of paths) {
  if (isSecretFile(path)) {
    problems.push(`${path}: this kind of file holds secrets and must stay out of git`);
    continue;
  }
  const text = textOf(path);
  if (text === null) continue;
  for (const { line, rule } of findSecrets(text)) problems.push(`${path}:${line}: ${rule}`);
}

if (problems.length) {
  console.error(
    [
      `Stopped: ${problems.length} possible secret(s). The repo is public, so these must not be committed.`,
      ...problems.map((p) => `  ${p}`),
      "",
      "Keep keys in Cloudflare secrets (wrangler secret put) or a .env file (ignored by git).",
      "If a line is not a secret, add the comment `secret-scan: allow` to it.",
      ...(staged ? ["Remove it from the commit with: git restore --staged <file>"] : []),
    ].join("\n"),
  );
  process.exit(1);
}
console.log(`No secrets found (${paths.length} files${staged ? " staged" : ""}).`);
