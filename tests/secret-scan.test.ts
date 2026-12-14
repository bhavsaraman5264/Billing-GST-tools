import { describe, expect, it } from "vitest";
import { findSecrets, isSecretFile } from "../scripts/secret-scan.ts";

// Fake keys are put together at run time, so this file never holds key-like text itself
// (npm run secrets scans it too).
const fill = (n: number) => "a1B2c3D4e5".repeat(Math.ceil(n / 10)).slice(0, n);
const rules = (text: string) => findSecrets(text).map((f) => f.rule);

describe("isSecretFile", () => {
  it.each([
    ".env",
    ".env.production",
    "apps/x/.env.local",
    "mobile/android/app/release.jks",
    "upload.keystore",
    "cert.p12",
    "server.pem",
    "mobile/android/key.properties",
    "mobile/android/app/google-services.json",
    "ios/App/GoogleService-Info.plist",
    ".dev.vars",
    "server/stats.local.json",
    "mobile\\android\\app\\release.jks",
  ])("blocks %s", (path) => expect(isSecretFile(path)).toBe(true));

  it.each([
    ".env.example",
    "src/lib/env.ts",
    "docs/keystore-notes.md",
    "README.md",
    "package.json",
  ])("allows %s", (path) => expect(isSecretFile(path)).toBe(false));
});

describe("findSecrets", () => {
  it("finds known key formats", () => {
    expect(rules(`const k = "re_${fill(8)}_${fill(24)}";`)).toEqual(["Resend API key"]);
    expect(rules(`token: ghp_${fill(36)}`)).toEqual(["GitHub token"]);
    expect(rules(`key=AIza${fill(35)}`)).toEqual(["Google API key"]);
    expect(rules(`AKIA${"ABCDEFGH23456789"}`)).toEqual(["AWS access key"]);
    expect(rules(`sk-ant-${fill(40)}`)).toEqual(["Secret key (sk-…)"]);
    expect(rules(`-----BEGIN ${"PRIVATE"} KEY-----`)).toEqual(["Private key"]);
    expect(rules(`eyJ${fill(20)}.eyJ${fill(20)}.${fill(20)}`)).toEqual(["Login token (JWT)"]);
  });

  it("finds a written-out Android signing password, not one read from elsewhere", () => {
    expect(rules(`storePassword "${fill(10)}"`)).toEqual(["Android signing password"]);
    expect(rules(`keyPassword = '${fill(8)}'`)).toEqual(["Android signing password"]);
    expect(rules(`storePassword System.getenv("KEYSTORE_PASSWORD")`)).toEqual([]);
    expect(rules(`storePassword keystoreProperties['storePassword']`)).toEqual([]);
  });

  it("finds a long key-like value given to a secret-sounding name", () => {
    expect(rules(`{ "token": "${fill(40)}" }`)).toEqual(["Password, token or key"]);
    expect(rules(`API_KEY=${fill(32)}`)).toEqual(["Password, token or key"]);
    expect(rules(`const stripeSecret = \`${fill(24)}\`;`)).toEqual(["Password, token or key"]);
  });

  it("leaves placeholders, words, numbers and links alone", () => {
    expect(rules("PUBLIC_WEB3FORMS_KEY=test-key")).toEqual([]);
    expect(rules(`token: "your-token-goes-here"`)).toEqual([]);
    expect(rules(`apiKey: "https://example.com/api/v1/123"`)).toEqual([]);
    expect(rules("const tokenCount = 12345678901234567;")).toEqual([]);
    expect(rules(`password: ""`)).toEqual([]);
    expect(rules(`"js-tokens": "^4.0.0"`)).toEqual([]);
    expect(rules("secret: env.RESEND_API_KEY")).toEqual([]);
  });

  it("gives line numbers, one finding per line, and skips allowed lines", () => {
    const text = [
      "first line",
      `a = "re_${fill(8)}_${fill(24)}" token="${fill(30)}"`,
      `example: re_${fill(8)}_${fill(24)} // secret-scan: allow`,
      `API_KEY=${fill(32)}`,
    ].join("\n");
    expect(findSecrets(text)).toEqual([
      { line: 2, rule: "Resend API key" },
      { line: 4, rule: "Password, token or key" },
    ]);
  });
});
