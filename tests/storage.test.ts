/**
 * Saving on the device: images stored once, old data moved to the new format without loss,
 * backup / restore, deleting, and asking the browser to keep the data.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sampleDocument } from "../src/lib/documents/defaults";
import type { DocumentData } from "../src/lib/documents/types";
import * as storage from "../src/lib/storage";

const PREFIX = "bt:v1:";
const LOGO =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";
const SIGN =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////w==";
const NEW_LOGO =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP8z8DwnwEJMDEgAQDZ7wb/AAAAAElFTkSuQmCC";

class MemoryStorage {
  data = new Map<string, string>();
  /** Makes setItem throw (storage full) for matching keys. */
  failWhen: ((key: string) => boolean) | null = null;
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.failWhen?.(k)) throw new DOMException("full", "QuotaExceededError");
    this.data.set(k, String(v));
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

let mem: MemoryStorage;
beforeEach(() => {
  mem = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = mem;
});
afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
  vi.unstubAllGlobals();
});

const raw = (name: string) => mem.data.get(PREFIX + name);
const imageNames = () => [...mem.data.keys()].filter((k) => k.startsWith(`${PREFIX}image:`));
const withImages = (type: DocumentData["type"], logo = LOGO): DocumentData => ({
  ...sampleDocument(type, "2026-11-21"),
  logoDataUrl: logo,
  signatureDataUrl: SIGN,
});

describe("images are stored once", () => {
  it("many drafts and the business details share one copy of each image", () => {
    const docs = (["invoice", "quotation", "challan", "receipt", "proforma"] as const).map((type) =>
      withImages(type),
    );
    for (const doc of docs) expect(storage.saveDraft(doc)).toBe(true);
    const seller = docs[0]!.seller;
    expect(storage.saveProfile({ seller, logoDataUrl: LOGO, signatureDataUrl: SIGN })).toBe(true);

    expect(imageNames()).toHaveLength(2); // logo + signature, once
    for (const doc of docs) {
      expect(raw(`draft:${doc.type}`)).not.toContain("base64"); // drafts only hold references
      expect(storage.loadDraft(doc.type)).toEqual(doc); // callers still get data URLs
    }
    expect(storage.loadProfile()).toMatchObject({ logoDataUrl: LOGO, signatureDataUrl: SIGN });
  });

  it("a missing image drops the logo instead of losing the draft", () => {
    storage.saveDraft(withImages("invoice"));
    for (const k of imageNames()) mem.removeItem(k);
    const loaded = storage.loadDraft("invoice");
    expect(loaded?.seller.name).toBe("Sharma Traders");
    expect(loaded?.logoDataUrl).toBeUndefined();
  });

  it("does not save the draft when its image can't be saved (storage full)", () => {
    mem.failWhen = (k) => k.includes("image:");
    expect(storage.saveDraft(withImages("invoice"))).toBe(false);
    expect(raw("draft:invoice")).toBeUndefined();
  });

  it("works for the HR letter, salary slip and rent receipt too", () => {
    expect(
      storage.saveSalary({ ...({} as storage.SalaryDraft), month: "2026-10", logo: LOGO }),
    ).toBe(true);
    expect(
      storage.saveRent({ ...({} as storage.RentDraft), tenant: "Asha", signature: SIGN }),
    ).toBe(true);
    expect(raw("salary")).not.toContain("base64");
    expect(raw("rent")).not.toContain("base64");
    expect(storage.loadSalary()).toMatchObject({ month: "2026-10", logo: LOGO });
    expect(storage.loadRent()).toMatchObject({ tenant: "Asha", signature: SIGN });
    expect(imageNames()).toHaveLength(2);
  });

  it("ignores unreadable salary / rent data", () => {
    mem.setItem(`${PREFIX}salary`, "{broken");
    mem.setItem(`${PREFIX}rent`, '"just text"');
    expect(storage.loadSalary()).toBeNull();
    expect(storage.loadRent()).toBeNull();
  });
});

describe("tidy: moving old data and removing unused images", () => {
  it("moves images out of drafts saved before this change, without losing anything", () => {
    // Old format: the image sits inside the draft.
    const old = withImages("invoice");
    mem.setItem(`${PREFIX}draft:invoice`, JSON.stringify(old));
    mem.setItem(`${PREFIX}hr-letter`, JSON.stringify({ company: { name: "Acme" }, logo: LOGO }));
    storage.tidy();
    expect(raw("draft:invoice")).not.toContain("base64");
    expect(raw("hr-letter")).not.toContain("base64");
    expect(imageNames()).toHaveLength(2);
    expect(storage.loadDraft("invoice")).toEqual(old);
  });

  it("leaves old data exactly as it was when the image can't be saved", () => {
    const doc = withImages("invoice");
    const before = JSON.stringify(doc);
    mem.setItem(`${PREFIX}draft:invoice`, before);
    mem.failWhen = (k) => k.includes("image:");
    storage.tidy();
    expect(raw("draft:invoice")).toBe(before);
    expect(storage.loadDraft("invoice")).toEqual(doc);
  });

  it("deletes an image only when nothing refers to it", () => {
    storage.saveDraft(withImages("invoice"));
    storage.saveDraft(withImages("quotation"));
    storage.saveDraft(withImages("invoice", NEW_LOGO)); // new logo on the invoice only
    expect(imageNames()).toHaveLength(3);
    storage.tidy();
    expect(imageNames()).toHaveLength(3); // the old logo is still used by the quotation
    storage.saveDraft(withImages("quotation", NEW_LOGO));
    storage.tidy();
    expect(imageNames()).toHaveLength(2); // old logo gone, new logo + signature stay
    expect(storage.loadDraft("quotation")?.logoDataUrl).toBe(NEW_LOGO);
  });
});

describe("backup and restore", () => {
  /** Saves a typical device's data and returns the invoice draft. */
  function fillDevice(): DocumentData {
    const doc = withImages("invoice");
    storage.saveDraft(doc);
    storage.saveProfile({ seller: doc.seller, logoDataUrl: LOGO });
    storage.saveCounter("invoice", "2026-27", 12);
    storage.savePrefs({ paper: "a5" });
    storage.markBackedUp(new Date("2026-11-01T00:00:00Z"));
    mem.setItem("theme", "dark"); // not ours: never exported
    return doc;
  }

  it("exports every saved item once, without notes about the device", () => {
    fillDevice();
    const data = storage.exportData();
    expect(Object.keys(data).sort()).toEqual(
      [
        "counter:invoice:2026-27",
        "draft:invoice",
        "prefs",
        "profile",
        ...imageNames().map((k) => k.slice(PREFIX.length)),
      ].sort(),
    );
  });

  it("restores everything on an empty device (images first, whatever the order in the file)", () => {
    const doc = fillDevice();
    const data = storage.exportData();
    const reversed = Object.fromEntries(Object.entries(data).reverse());
    mem.data.clear();
    expect(storage.importData(reversed)).toEqual({
      restored: Object.keys(data).length,
      skipped: 0,
      failed: 0,
    });
    expect(storage.loadDraft("invoice")).toEqual(doc);
    expect(storage.loadProfile()?.logoDataUrl).toBe(LOGO);
    expect(storage.loadCounter("invoice", "2026-27")).toBe(12);
    expect(storage.loadPrefs()).toEqual({ paper: "a5" });
  });

  it("skips unknown and broken items instead of overwriting good data", () => {
    storage.saveDraft(sampleDocument("invoice", "2026-11-21"));
    const result = storage.importData({
      "draft:invoice": { ...sampleDocument("quotation"), type: "quotation" }, // wrong type for the name
      "draft:quotation": { not: "a document" },
      "image:abc": "data:image/svg+xml;base64,PHN2Zz4=", // SVG is never accepted
      "counter:invoice:2026-27": -3,
      "meta:last-backup": "2020-01-01T00:00:00Z",
      unknown: 1,
    });
    expect(result).toEqual({ restored: 0, skipped: 6, failed: 0 });
    expect(storage.loadDraft("invoice")?.type).toBe("invoice");
    expect(storage.loadBackupInfo().lastBackupAt).toBeUndefined();
  });

  it("never moves an invoice number series back", () => {
    storage.saveCounter("invoice", "2026-27", 20);
    storage.saveCounter("quotation", "2026-27", 3);
    storage.importData({ "counter:invoice:2026-27": 12, "counter:quotation:2026-27": 9 });
    expect(storage.loadCounter("invoice", "2026-27")).toBe(20);
    expect(storage.loadCounter("quotation", "2026-27")).toBe(9);
  });

  it("merges settings", () => {
    storage.savePrefs({ paper: "a5", docLocale: "hi" });
    storage.importData({ prefs: { paper: "thermal80" } });
    expect(storage.loadPrefs()).toEqual({ paper: "thermal80", docLocale: "hi" });
  });

  it("reports items that could not be written (storage full)", () => {
    mem.failWhen = () => true;
    expect(storage.importData({ "counter:invoice:2026-27": 5 })).toEqual({
      restored: 0,
      skipped: 0,
      failed: 1,
    });
  });
});

describe("what is saved, and deleting", () => {
  it("lists items biggest first, with images and counters grouped", () => {
    storage.saveDraft(withImages("invoice"));
    storage.saveCounter("invoice", "2025-26", 40);
    storage.saveCounter("invoice", "2026-27", 12);
    const list = storage.listSaved();
    expect(list.map((i) => i.kind).sort()).toEqual(["counter", "draft", "image"]);
    expect(list.find((i) => i.kind === "image")).toMatchObject({ name: "image:*", count: 2 });
    expect(list.find((i) => i.kind === "counter")).toMatchObject({ name: "counter:*", count: 2 });
    expect(list.find((i) => i.kind === "draft")).toMatchObject({ type: "invoice" });
    for (let i = 1; i < list.length; i++)
      expect(list[i - 1]!.chars).toBeGreaterThanOrEqual(list[i]!.chars);
    expect(storage.usedChars()).toBe(list.reduce((s, i) => s + i.chars, 0));
  });

  it("deletes one item and its images when nothing else uses them", () => {
    storage.saveDraft(withImages("invoice"));
    expect(storage.deleteSaved("draft:invoice")).toBe(true);
    expect(storage.loadDraft("invoice")).toBeNull();
    expect(imageNames()).toHaveLength(0);
  });

  it("never deletes invoice counters one by one", () => {
    storage.saveCounter("invoice", "2026-27", 12);
    expect(storage.deleteSaved("counter:*")).toBe(false);
    expect(storage.deleteSaved("counter:invoice:2026-27")).toBe(false);
    expect(storage.loadCounter("invoice", "2026-27")).toBe(12);
  });

  it("can delete all logos and signatures (documents stay, without images)", () => {
    storage.saveDraft(withImages("invoice"));
    expect(storage.deleteSaved("image:*")).toBe(true);
    expect(imageNames()).toHaveLength(0);
    expect(storage.loadDraft("invoice")?.logoDataUrl).toBeUndefined();
    expect(storage.loadDraft("invoice")?.seller.name).toBe("Sharma Traders");
  });

  it("delete everything removes all of ours and nothing else", () => {
    storage.saveDraft(withImages("invoice"));
    storage.saveCounter("invoice", "2026-27", 12);
    storage.markBackedUp(new Date());
    mem.setItem("theme", "dark");
    storage.clearAll();
    expect([...mem.data.keys()]).toEqual(["theme"]);
  });
});

describe("backup reminder notes", () => {
  it("remembers the last backup, first save and snooze", () => {
    expect(storage.loadBackupInfo()).toEqual({});
    storage.markDataSince(new Date("2026-11-01T00:00:00Z"));
    storage.markDataSince(new Date("2026-11-20T00:00:00Z")); // kept: only the first time counts
    storage.markBackedUp(new Date("2026-11-10T00:00:00Z"));
    storage.snoozeBackupReminder(new Date("2026-11-12T00:00:00Z"));
    expect(storage.loadBackupInfo()).toEqual({
      since: "2026-11-01T00:00:00.000Z",
      lastBackupAt: "2026-11-10T00:00:00.000Z",
      snoozedAt: "2026-11-12T00:00:00.000Z",
    });
  });
});

describe("asking the browser to keep the data", () => {
  const browser = (userAgent: string, persisted: boolean, grant = true) => {
    const persist = vi.fn(async () => grant);
    vi.stubGlobal("navigator", {
      userAgent,
      storage: { persisted: async () => persisted, persist },
    });
    return persist;
  };
  const CHROME =
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36";
  const FIREFOX = "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";

  it("asks Chrome quietly", async () => {
    const persist = browser(CHROME, false);
    expect(await storage.keepData(true)).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
  });

  it("does not ask Firefox quietly (it would show a prompt), only on the button", async () => {
    const persist = browser(FIREFOX, false);
    expect(await storage.keepData(true)).toBeNull();
    expect(persist).not.toHaveBeenCalled();
    expect(await storage.keepData(false)).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
  });

  it("does not ask again once kept, and reports what the browser says", async () => {
    const persist = browser(CHROME, true);
    expect(await storage.keepData(true)).toBe(true);
    expect(persist).not.toHaveBeenCalled();
    expect(await storage.isDataKept()).toBe(true);
    browser(CHROME, false, false);
    expect(await storage.keepData(false)).toBe(false);
  });

  it("returns null where the browser can't do this", async () => {
    vi.stubGlobal("navigator", { userAgent: CHROME });
    expect(await storage.keepData(true)).toBeNull();
    expect(await storage.isDataKept()).toBeNull();
  });
});
