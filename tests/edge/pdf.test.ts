/** Edge cases for PDF output: every document × paper × language, and hostile input. */
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { calcTotals } from "../../src/lib/documents/calc";
import { emptyItem, sampleDocument } from "../../src/lib/documents/defaults";
import {
  DOC_TYPES,
  type DocumentData,
  type OutputOptions,
  type PaperSize,
} from "../../src/lib/documents/types";
import { renderDocumentPdf } from "../../src/lib/pdf/render";
import { ellipsize, toRuns, wrap, type FontSet } from "../../src/lib/pdf/text";

const fonts = {
  latin: readFileSync("public/fonts/NotoSans-Regular.ttf"),
  latinBold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
  deva: readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"),
  devaBold: readFileSync("public/fonts/NotoSansDevanagari-Bold.ttf"),
};
const PAPERS: PaperSize[] = ["a4", "a5", "thermal80", "thermal58"];
const opts = (o: Partial<OutputOptions> = {}): OutputOptions => ({
  paper: "a4",
  copies: ["original"],
  locale: "en",
  ...o,
});

async function pages(doc: DocumentData, o: Partial<OutputOptions> = {}) {
  const bytes = await renderDocumentPdf({ doc, totals: calcTotals(doc), options: opts(o), fonts });
  expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  return (await PDFDocument.load(bytes)).getPages();
}

describe("every document on every paper", () => {
  it.each(DOC_TYPES.flatMap((t) => PAPERS.map((p) => [t, p] as const)))(
    "%s on %s",
    async (type, paper) => {
      const doc = sampleDocument(type, "2026-11-03");
      for (const locale of ["en", "hi"] as const) {
        const p = await pages(doc, { paper, locale });
        expect(p.length).toBeGreaterThanOrEqual(1);
        if (paper === "thermal80") expect(Math.round(p[0]!.getWidth())).toBe(227); // 80 mm
        if (paper === "thermal58") expect(Math.round(p[0]!.getWidth())).toBe(164); // 58 mm
        if (paper === "a5") expect(Math.round(p[0]!.getWidth())).toBe(420);
      }
    },
    60_000,
  );
});

describe("hostile and unusual input", () => {
  const doc = () => sampleDocument("invoice", "2026-11-03");

  it("document with no items still renders", async () => {
    const d = doc();
    d.items = [];
    expect((await pages(d)).length).toBe(1);
  });

  it("emoji, symbols and mixed scripts do not crash", async () => {
    const d = doc();
    d.seller.name = "Café 😀 ✓ शर्मा & Sons <b>";
    d.items[0]!.description = "Item — “quotes” • 50% off ™ ® © ½ 😀 क्ष त्र ज्ञ श्र";
    d.notes = "Line 1\nLine 2\n\nLine 4\t tab";
    expect((await pages(d, { locale: "hi" })).length).toBeGreaterThanOrEqual(1);
  });

  it("very long names and words wrap instead of overflowing", async () => {
    const d = doc();
    d.seller.name = "VeryLongBusinessNameWithoutAnySpaces".repeat(6);
    d.buyer.address = "A".repeat(500);
    d.items[0]!.description = "word ".repeat(300);
    expect((await pages(d)).length).toBeGreaterThanOrEqual(1);
  });

  it("broken or unsupported logo/signature images are skipped", async () => {
    const d = doc();
    d.logoDataUrl = "data:image/png;base64,not-really-a-png";
    d.signatureDataUrl = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
    expect((await pages(d)).length).toBe(1);
  });

  it("huge amounts and negative credit notes", async () => {
    const d = doc();
    d.items = [{ ...emptyItem(1800), description: "Big", qty: 1000, rate: 99_99_99_999 }];
    expect((await pages(d)).length).toBe(1);
    const cn = sampleDocument("credit_note", "2026-11-03");
    cn.items[0]!.rate = -cn.items[0]!.rate;
    expect((await pages(cn)).length).toBeGreaterThanOrEqual(1);
  });

  it("long A4 bill paginates; every copy repeats the pages", async () => {
    const d = doc();
    d.items = Array.from({ length: 120 }, (_, i) => ({
      ...emptyItem(1800),
      description: `Item ${i}`,
      hsn: "9401",
      rate: 1000,
    }));
    const one = (await pages(d)).length;
    expect(one).toBeGreaterThan(2);
    expect((await pages(d, { copies: ["original", "duplicate", "triplicate"] })).length).toBe(
      one * 3,
    );
  }, 30_000);

  it("thermal receipt with many items stays one long page, cropped to content", async () => {
    const d = sampleDocument("cash_memo", "2026-11-03");
    const short = (await pages(d, { paper: "thermal80" }))[0]!.getHeight();
    d.items = Array.from({ length: 60 }, (_, i) => ({
      ...emptyItem(0),
      description: `Item ${i}`,
      rate: 500,
    }));
    const long = await pages(d, { paper: "thermal80" });
    expect(long).toHaveLength(1);
    expect(long[0]!.getHeight()).toBeGreaterThan(short);
  }, 30_000);

  it("thermal receipt too long for one PDF page still renders every item", async () => {
    const d = sampleDocument("cash_memo", "2026-11-03");
    d.items = Array.from({ length: 1000 }, (_, i) => ({
      ...emptyItem(0),
      description: `Item ${i}`,
      rate: 500,
    }));
    const p = await pages(d, { paper: "thermal58" });
    expect(p.length).toBeGreaterThanOrEqual(2);
  }, 60_000);
});

describe("text layout helpers", () => {
  const fake = (name: string) =>
    ({ name, widthOfTextAtSize: (t: string, s: number) => t.length * s }) as never;
  const set: FontSet = {
    latin: { regular: fake("L"), bold: fake("LB") },
    deva: { regular: fake("D"), bold: fake("DB") },
  };
  const names = (t: string, bold = false) =>
    toRuns(t, set, bold).map((r) => (r.font as unknown as { name: string }).name);

  it("font runs: Latin, Devanagari, bold, digits stay with neighbours", () => {
    expect(names("abc")).toEqual(["L"]);
    expect(names("क्षत्रिय 123")).toEqual(["D"]);
    expect(names("कुल ₹100", true)).toEqual(["DB", "LB"]);
    expect(names("")).toEqual([]);
  });

  it("wrap keeps blank lines, breaks long words, never returns over-wide lines", () => {
    expect(wrap("a\n\nb", 10, 1, set)).toEqual(["a", "", "b"]);
    expect(wrap("abcdefghij", 4, 1, set)).toEqual(["abcd", "efgh", "ij"]);
    for (const line of wrap("lorem ipsum dolor sit amet consectetur", 9, 1, set))
      expect(line.length).toBeLessThanOrEqual(9);
  });

  it("ellipsize only when needed", () => {
    expect(ellipsize("short", 10, 1, set)).toBe("short");
    const cut = ellipsize("a very long sentence", 8, 1, set);
    expect(cut.endsWith("…")).toBe(true);
    expect(cut.length).toBeLessThanOrEqual(8);
  });
});
