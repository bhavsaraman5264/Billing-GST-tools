/**
 * Finds API keys, passwords and signing keys before they reach git. The repo on GitHub is
 * public, so anything committed can be read by anyone, even after it is deleted again.
 * Pure functions: scripts/check-secrets.ts runs them on what git is about to commit.
 *
 * A line that is meant to show a key-like example can say so with `secret-scan: allow`.
 */

export interface Finding {
  /** 1-based line number. */
  line: number;
  /** What it looks like, e.g. "Resend API key". Never the secret itself. */
  rule: string;
}

/** Files that hold secrets by nature: blocked whatever is inside. */
const SECRET_FILES: readonly RegExp[] = [
  /(^|\/)\.env(\.[^/]+)?$/, // .env, .env.production … (.env.example is allowed below)
  /\.(jks|keystore|p12|pfx|pem)$/i, // app signing keys, certificates
  /(^|\/)(key|keystore|signing)\.properties$/i, // Android signing passwords
  /(^|\/)google-services\.json$/i,
  /(^|\/)GoogleService-Info\.plist$/i,
  /(^|\/)\.dev\.vars$/, // Cloudflare Worker secrets for local runs
  /(^|\/)stats\.local\.json$/, // Cloudflare account ID + token (server folders)
];

const ALLOWED_FILES: readonly RegExp[] = [/(^|\/)\.env\.example$/];

const ALLOW_MARK = "secret-scan: allow";

const RULES: readonly { rule: string; pattern: RegExp }[] = [
  { rule: "Resend API key", pattern: /\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}/ },
  { rule: "GitHub token", pattern: /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/ },
  { rule: "Google API key", pattern: /\bAIza[0-9A-Za-z_-]{35}/ },
  { rule: "AWS access key", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { rule: "Secret key (sk-…)", pattern: /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{32,}/ },
  { rule: "Payment key", pattern: /\b[sr]k_(live|test)_[A-Za-z0-9]{20,}/ },
  { rule: "Slack token", pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { rule: "Login token (JWT)", pattern: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./ },
  { rule: "Private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  // A written-out password only: `storePassword System.getenv("…")` or one read from
  // key.properties is the safe way and passes.
  {
    rule: "Android signing password",
    pattern: /\b(storePassword|keyPassword)\b\s*[=:]?\s*["'][^"'$]{4,}["']/,
  },
];

/**
 * `token = "…"`, `"apiKey": "…"`, `PASSWORD=…`: a secret-sounding name given a long value
 * that has both letters and digits (real keys do; words, paths and placeholders mostly don't).
 */
const NAMED_VALUE =
  /([A-Za-z0-9_]*(?:secret|token|passw(?:or)?d|api_?key|apikey|access_?key|private_?key|auth_?key)[A-Za-z0-9_]*)["']?\s*[:=]\s*["'`]?([A-Za-z0-9_\-./+=]{16,})/gi;

function looksLikeKey(value: string): boolean {
  return /[A-Za-z]/.test(value) && /\d/.test(value) && !/^(https?:)?\/\//.test(value);
}

/** True for a file that must never be committed, whatever it holds. */
export function isSecretFile(path: string): boolean {
  const p = path.replaceAll("\\", "/");
  if (ALLOWED_FILES.some((re) => re.test(p))) return false;
  return SECRET_FILES.some((re) => re.test(p));
}

/** Key-like text in a file, one finding per line at most. */
export function findSecrets(text: string): Finding[] {
  const found: Finding[] = [];
  text.split("\n").forEach((line, i) => {
    if (line.includes(ALLOW_MARK)) return;
    const hit = RULES.find(({ pattern }) => pattern.test(line));
    if (hit) {
      found.push({ line: i + 1, rule: hit.rule });
      return;
    }
    for (const [, , value] of line.matchAll(NAMED_VALUE)) {
      if (value && looksLikeKey(value)) {
        found.push({ line: i + 1, rule: "Password, token or key" });
        return;
      }
    }
  });
  return found;
}
