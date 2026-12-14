import { describe, expect, it } from "vitest";
import {
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  STORAGE_LIMIT_CHARS,
  backupFileName,
  formatBytes,
  makeBackup,
  parseBackup,
  summarize,
} from "../src/lib/backup";
import { daysSince, entryKind, isBackupDue, persistNeedsPrompt } from "../src/lib/saved-data";

const NOW = new Date("2026-11-21T10:00:00.000Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

describe("saved item names", () => {
  it("knows every kind of saved data", () => {
    expect(entryKind("draft:invoice")).toEqual({ kind: "draft", type: "invoice" });
    expect(entryKind("counter:invoice:2026-27")).toEqual({
      kind: "counter",
      type: "invoice",
      fy: "2026-27",
    });
    expect(entryKind("image:k3j9x2m1p0")).toEqual({ kind: "image", id: "k3j9x2m1p0" });
    for (const k of [
      "profile",
      "hr-letter",
      "salary",
      "rent",
      "shopping",
      "prefs",
      "usage",
    ] as const)
      expect(entryKind(k)).toEqual({ kind: k });
  });

  it("rejects device notes, unknown names and bad parts", () => {
    for (const name of [
      "meta:last-backup",
      "theme",
      "draft:unknown",
      "draft:invoice:extra",
      "counter:invoice",
      "counter:invoice:26-27",
      "image:BAD",
      "image:",
      "",
    ])
      expect(entryKind(name)).toBeNull();
  });

  it("summarizes a set of items", () => {
    expect(
      summarize([
        "draft:invoice",
        "draft:quotation",
        "profile",
        "counter:invoice:2026-27",
        "image:a1",
        "image:b2",
        "shopping",
        "meta:since",
      ]),
    ).toEqual({
      drafts: 2,
      profile: true,
      hrLetter: false,
      salary: false,
      rent: false,
      shopping: true,
      counters: 1,
      images: 2,
    });
  });
});

describe("backup file", () => {
  it("round-trips", () => {
    const backup = makeBackup({ profile: { seller: { name: "A" } } }, NOW);
    expect(backup).toMatchObject({ app: "billing-tools", version: BACKUP_VERSION });
    expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
  });

  it("rejects files that are not our backup (STO-02)", () => {
    for (const text of [
      "not json",
      "[]",
      "null",
      JSON.stringify({ app: "other", version: 1, createdAt: NOW.toISOString(), entries: {} }),
      JSON.stringify({ app: "billing-tools", version: 1, createdAt: NOW.toISOString() }),
      JSON.stringify({ app: "billing-tools", version: 1, createdAt: "yesterday", entries: {} }),
      JSON.stringify({
        app: "billing-tools",
        version: 0,
        createdAt: NOW.toISOString(),
        entries: {},
      }),
    ])
      expect(parseBackup(text)).toEqual({ ok: false, code: "STO-02" });
    expect(parseBackup("x".repeat(MAX_BACKUP_BYTES + 1))).toEqual({ ok: false, code: "STO-02" });
  });

  it("says when a backup comes from a newer version of the site (STO-03)", () => {
    const newer = { app: "billing-tools", version: BACKUP_VERSION + 1, different: "shape" };
    expect(parseBackup(JSON.stringify(newer))).toEqual({ ok: false, code: "STO-03" });
  });

  it("names the file with the local date", () => {
    expect(backupFileName(new Date(2026, 10, 1, 23, 59))).toBe(
      "billing-tools-backup-2026-11-01.json",
    );
  });
});

describe("backup reminder", () => {
  it("counts whole days", () => {
    expect(daysSince(undefined, NOW)).toBeNull();
    expect(daysSince("not a date", NOW)).toBeNull();
    expect(daysSince(daysAgo(0), NOW)).toBe(0);
    expect(daysSince(daysAgo(13.9), NOW)).toBe(13);
    expect(daysSince(new Date(NOW.getTime() + 5000).toISOString(), NOW)).toBe(0);
  });

  it("first reminder 3 days after details were saved, if never backed up", () => {
    expect(isBackupDue({}, NOW)).toBe(false);
    expect(isBackupDue({ since: daysAgo(2) }, NOW)).toBe(false);
    expect(isBackupDue({ since: daysAgo(3) }, NOW)).toBe(true);
  });

  it("then 14 days after the last backup", () => {
    expect(isBackupDue({ since: daysAgo(90), lastBackupAt: daysAgo(13) }, NOW)).toBe(false);
    expect(isBackupDue({ since: daysAgo(90), lastBackupAt: daysAgo(14) }, NOW)).toBe(true);
  });

  it("“Later” hides it for 7 days", () => {
    expect(isBackupDue({ since: daysAgo(90), snoozedAt: daysAgo(6) }, NOW)).toBe(false);
    expect(isBackupDue({ since: daysAgo(90), snoozedAt: daysAgo(7) }, NOW)).toBe(true);
  });
});

describe("helpers", () => {
  it("only Firefox prompts for persistent storage", () => {
    const firefox =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0";
    const firefoxAndroid = "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0";
    const chrome =
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
    const safari =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
    const firefoxIos =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15";
    expect(persistNeedsPrompt(firefox)).toBe(true);
    expect(persistNeedsPrompt(firefoxAndroid)).toBe(true);
    expect(persistNeedsPrompt(chrome)).toBe(false);
    expect(persistNeedsPrompt(safari)).toBe(false);
    expect(persistNeedsPrompt(firefoxIos)).toBe(false); // WebKit underneath: no prompt
  });

  it("formats sizes", () => {
    expect(formatBytes(0)).toBe("0 KB");
    expect(formatBytes(100)).toBe("1 KB");
    expect(formatBytes(240 * 1024)).toBe("240 KB");
    expect(formatBytes(1.45 * 1024 * 1024)).toBe("1.4 MB");
    expect(formatBytes(STORAGE_LIMIT_CHARS)).toBe("5 MB");
  });
});
