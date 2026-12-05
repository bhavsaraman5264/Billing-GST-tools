/**
 * Site-wide checks: feedback form, search, device storage, and integrity of the catalog,
 * translations and page content for every tool (so a new tool cannot ship half-done).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { filterItems } from "../../src/components/islands/search-types";
import { CALCULATOR_PAGES } from "../../src/data/pages/calculators";
import { COMPLIANCE_PAGES } from "../../src/data/pages/compliance";
import { DOCUMENT_PAGES } from "../../src/data/pages/documents";
import {
  AMOUNT_IN_WORDS,
  GST_CALCULATOR,
  GSTIN_VALIDATOR,
  REVERSE_GST,
} from "../../src/data/pages/gst-tools";
import type { ToolPageContent } from "../../src/data/pages/types";
import { searchIndex } from "../../src/data/search-index";
import { CATEGORIES, DOC_TOOL_IDS, relatedTools, TOOLS, toolById } from "../../src/data/tools";
import en from "../../src/i18n/en.json";
import hi from "../../src/i18n/hi.json";
import appEn from "../../src/i18n/app-en.json";
import appHi from "../../src/i18n/app-hi.json";
import { getMessages, localePath } from "../../src/i18n/t";
import { sampleDocument } from "../../src/lib/documents/defaults";
import { DOC_TYPES } from "../../src/lib/documents/types";
import {
  buildReport,
  MESSAGE_MAX,
  similarTools,
  TOOL_NAME_MAX,
  validateFeedback,
  type FeedbackInput,
} from "../../src/lib/feedback";
import * as storage from "../../src/lib/storage";

// ---------------------------------------------------------------------------
describe("Feedback form", () => {
  const bug: FeedbackInput = {
    type: "bug",
    toolName: "",
    toolId: "",
    message: "x".repeat(10),
    botcheck: "",
  };
  const tool: FeedbackInput = { ...bug, type: "tool", toolName: "abc", message: "" };

  it("bug message: 9 chars fails, 10 passes, 3000 passes, 3001 fails (after trimming)", () => {
    expect(validateFeedback({ ...bug, message: "x".repeat(9) })).toEqual(["messageShort"]);
    expect(validateFeedback({ ...bug, message: `  ${"x".repeat(10)}  ` })).toEqual([]);
    expect(validateFeedback({ ...bug, message: "x".repeat(MESSAGE_MAX) })).toEqual([]);
    expect(validateFeedback({ ...bug, message: "x".repeat(MESSAGE_MAX + 1) })).toEqual([
      "messageLong",
    ]);
  });

  it("tool request: name 3–120 chars, details optional but still max 3000", () => {
    expect(validateFeedback({ ...tool, toolName: "ab" })).toEqual(["toolName"]);
    expect(validateFeedback(tool)).toEqual([]);
    expect(validateFeedback({ ...tool, toolName: "x".repeat(TOOL_NAME_MAX + 1) })).toEqual([
      "toolName",
    ]);
    expect(validateFeedback({ ...tool, message: "x".repeat(MESSAGE_MAX + 1) })).toEqual([
      "messageLong",
    ]);
  });

  it("the report never carries the honeypot, and the browser name is cut", () => {
    const report = buildReport(
      { ...bug, botcheck: "spam" },
      {
        toolName: "",
        page: "",
        locale: "en",
        userAgent: "x".repeat(999),
        source: "web",
        version: "web",
      },
    );
    expect(report.b.split("\n")[0]).toBe("Billing Tools problem: the website in general");
    expect(report.b).not.toContain("spam");
    expect(report.b).toContain(`\n${"x".repeat(200)}\n`);
    expect(report.b).not.toContain("x".repeat(201));
  });

  it("'already on the site' suggestions work in English, Hinglish and Hindi", () => {
    const tools = searchIndex("en").filter((t) => t.live);
    expect(similarTools("delivery chalan", tools).map((t) => t.id)).toContain("challan");
    expect(similarTools("चालान", tools).map((t) => t.id)).toContain("challan");
    expect(similarTools("salary", tools)[0]!.id).toBe("salary-slip");
    expect(similarTools("free online generator tool", tools)).toEqual([]);
    expect(similarTools("gst", tools).length).toBeLessThanOrEqual(3);
  });
});

describe("Search", () => {
  const items = searchIndex("en");

  it("empty query lists everything with ready tools first", () => {
    const all = filterItems(items, "");
    expect(all).toHaveLength(TOOLS.length);
    const firstSoon = all.findIndex((i) => !i.live);
    if (firstSoon >= 0) expect(all.slice(firstSoon).every((i) => !i.live)).toBe(true);
  });

  it("every word must match; case and extra spaces do not matter", () => {
    expect(filterItems(items, "  GST   CALCULATOR ").map((i) => i.id)).toContain("gst-calculator");
    expect(filterItems(items, "gst zzz")).toEqual([]);
  });

  it("finds tools by Hindi name and Hinglish keywords from either language index", () => {
    expect(filterItems(searchIndex("en"), "रसीद").map((i) => i.id)).toContain("receipt");
    expect(filterItems(searchIndex("hi"), "kiraya").map((i) => i.id)).toContain("rent-receipt");
  });

  it("Hindi index has Hindi names and /hi links", () => {
    const hiItems = searchIndex("hi");
    expect(hiItems.every((i) => i.href.startsWith("/hi/"))).toBe(true);
    expect(hiItems.find((i) => i.id === "invoice")!.name).toMatch(/[ऀ-ॿ]/);
  });
});

// ---------------------------------------------------------------------------
describe("Device storage", () => {
  class MemoryStorage {
    data = new Map<string, string>();
    full = false;
    getItem(k: string) {
      return this.data.get(k) ?? null;
    }
    setItem(k: string, v: string) {
      if (this.full) throw new DOMException("full", "QuotaExceededError");
      this.data.set(k, v);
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
  });

  it("draft round-trip keeps everything, including RA bill previous quantities", () => {
    const doc = sampleDocument("ra_bill", "2026-11-03");
    expect(storage.saveDraft(doc)).toBe(true);
    expect(storage.loadDraft("ra_bill")).toEqual(doc);
    expect(storage.loadDraft("invoice")).toBeNull();
  });

  it("corrupt, old or edited data is ignored instead of crashing", () => {
    mem.data.set("bt:v1:draft:invoice", "{not json");
    expect(storage.loadDraft("invoice")).toBeNull();
    mem.data.set(
      "bt:v1:draft:invoice",
      JSON.stringify({ ...sampleDocument("invoice"), schemaVersion: 0 }),
    );
    expect(storage.loadDraft("invoice")).toBeNull();
    mem.data.set(
      "bt:v1:draft:invoice",
      JSON.stringify({ ...sampleDocument("invoice"), placeOfSupply: "99" }),
    );
    expect(storage.loadDraft("invoice")).toBeNull();
    mem.data.set("bt:v1:draft:quotation", JSON.stringify(sampleDocument("invoice")));
    expect(storage.loadDraft("quotation")).toBeNull(); // wrong type under this key
  });

  it("storage full or blocked: save returns false, nothing throws", () => {
    mem.full = true;
    expect(storage.saveDraft(sampleDocument("invoice"))).toBe(false);
    expect(storage.saveCounter("invoice", "2026-27", 5)).toBe(false);
    delete (globalThis as { localStorage?: unknown }).localStorage;
    expect(storage.loadProfile()).toBeNull();
    expect(storage.loadPrefs()).toEqual({});
  });

  it("counters ignore junk values; prefs merge", () => {
    mem.data.set("bt:v1:counter:invoice:2026-27", JSON.stringify(-3));
    expect(storage.loadCounter("invoice", "2026-27")).toBe(0);
    mem.data.set("bt:v1:counter:invoice:2026-27", JSON.stringify(2.5));
    expect(storage.loadCounter("invoice", "2026-27")).toBe(0);
    storage.saveCounter("invoice", "2026-27", 12);
    expect(storage.loadCounter("invoice", "2026-27")).toBe(12);
    storage.savePrefs({ paper: "a5" });
    storage.savePrefs({ docLocale: "hi" });
    expect(storage.loadPrefs()).toEqual({ paper: "a5", docLocale: "hi" });
  });

  it("profile round-trip; clearing a draft removes it", () => {
    const d = sampleDocument("invoice");
    storage.saveProfile({ seller: d.seller, bank: d.bank, upi: d.upi, terms: "T" });
    expect(storage.loadProfile()).toMatchObject({ seller: d.seller, terms: "T" });
    storage.saveDraft(d);
    storage.clearDraft("invoice");
    expect(storage.loadDraft("invoice")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
describe("Catalog integrity", () => {
  it("tool ids and URLs are unique, URLs are clean slugs", () => {
    expect(new Set(TOOLS.map((t) => t.id)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.path)).size).toBe(TOOLS.length);
    for (const t of TOOLS) expect(t.path).toMatch(/^\/[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("every tool belongs to a category and has both languages", () => {
    const cats = new Set(CATEGORIES.map((c) => c.id));
    for (const t of TOOLS) {
      expect(cats.has(t.category)).toBe(true);
      expect(t.name.hi).toMatch(/[ऀ-ॿ]/);
      expect(t.description.en.length).toBeGreaterThan(15);
    }
  });

  it("every document type maps to a live tool", () => {
    for (const type of DOC_TYPES) expect(toolById(DOC_TOOL_IDS[type]).live).toBe(true);
  });

  it("related tools never include the tool itself or unfinished tools", () => {
    for (const t of TOOLS) {
      const rel = relatedTools(t.id);
      expect(rel.some((r) => r.id === t.id)).toBe(false);
      expect(rel.every((r) => r.live)).toBe(true);
    }
  });

  it("locale paths", () => {
    expect(localePath("en", "/gst-calculator")).toBe("/gst-calculator");
    expect(localePath("hi", "/gst-calculator")).toBe("/hi/gst-calculator");
    expect(localePath("hi", "/")).toBe("/hi");
  });

  it("locale paths in the phone app build end in .html (its file server needs the file name)", () => {
    vi.stubEnv("PUBLIC_APP", "1");
    try {
      expect(localePath("en", "/")).toBe("/");
      expect(localePath("en", "/gst-calculator")).toBe("/gst-calculator.html");
      expect(localePath("hi", "/")).toBe("/hi.html");
      expect(localePath("hi", "/gst-calculator")).toBe("/hi/gst-calculator.html");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("Translations", () => {
  it("English and Hindi have exactly the same keys, none empty", () => {
    expect(Object.keys(hi).sort()).toEqual(Object.keys(en).sort());
    for (const [k, v] of [...Object.entries(en), ...Object.entries(hi)])
      expect(v.trim(), k).not.toBe("");
  });

  it("Hindi strings are really in Hindi (except brand/code-like strings)", () => {
    const allowSame =
      /^(site\.name|app\.tab\.gst|gstCalc\.(cgst|sgst|igst)|gstin\.(label|pan|colGstin)|docui\.(paper\.a4|paper\.a5|field\.(hsn|ifsc|gstRate|lutNumber))|words\.)/;
    const notHindi = Object.entries(hi).filter(([k, v]) => !allowSame.test(k) && !/[ऀ-ॿ]/.test(v));
    expect(notHindi.map(([k]) => k)).toEqual([]);
  });

  it("phone app wording replaces the same keys in both languages, only in the app build", () => {
    expect(Object.keys(appHi).sort()).toEqual(Object.keys(appEn).sort());
    for (const k of Object.keys(appEn)) expect(k in en, k).toBe(true);
    expect(getMessages("en")["data.lead"]).toBe(en["data.lead"]);
    vi.stubEnv("PUBLIC_APP", "1");
    try {
      expect(getMessages("en")["data.lead"]).toBe(appEn["data.lead"]);
      expect(getMessages("hi")["data.lead"]).toBe(appHi["data.lead"]);
      expect(getMessages("hi")["app.tab.home"]).toBe(hi["app.tab.home"]);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("Page content for every live tool", () => {
  const pageFor = (id: string): Record<"en" | "hi", ToolPageContent> | undefined => {
    const fixed: Record<string, Record<"en" | "hi", ToolPageContent>> = {
      "gst-calculator": GST_CALCULATOR,
      "reverse-gst": REVERSE_GST,
      "gstin-validator": GSTIN_VALIDATOR,
      "amount-in-words": AMOUNT_IN_WORDS,
    };
    if (fixed[id]) return fixed[id];
    const docType = DOC_TYPES.find((t) => DOC_TOOL_IDS[t] === id);
    if (docType) return DOCUMENT_PAGES[docType];
    const c = COMPLIANCE_PAGES[id] ?? CALCULATOR_PAGES[id];
    return c ? { en: c.en.page, hi: c.hi.page } : undefined;
  };

  it.each(TOOLS.filter((t) => t.live).map((t) => t.id))(
    "%s has complete English and Hindi pages",
    (id) => {
      const page = pageFor(id);
      expect(page, `no page content for ${id}`).toBeDefined();
      for (const locale of ["en", "hi"] as const) {
        const p = page![locale];
        expect(p.title.length, `${id} ${locale} title`).toBeLessThanOrEqual(90);
        expect(p.description.length, `${id} ${locale} description`).toBeGreaterThanOrEqual(60);
        expect(p.description.length, `${id} ${locale} description`).toBeLessThanOrEqual(220);
        expect(p.h1.length).toBeGreaterThan(3);
        expect(p.howTo.length).toBeGreaterThanOrEqual(2);
        expect(p.faq.length).toBeGreaterThanOrEqual(1);
        for (const f of p.faq) expect(f.q.length && f.a.length).toBeTruthy();
        if (locale === "hi") expect(p.h1 + p.lead).toMatch(/[ऀ-ॿ]/);
      }
    },
  );

  it("titles are unique across tools (SEO)", () => {
    const titles = TOOLS.filter((t) => t.live).map((t) => pageFor(t.id)!.en.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
