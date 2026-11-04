import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { calcTotals } from "../src/lib/documents/calc";
import { sampleDocument } from "../src/lib/documents/defaults";
import { DOC_TYPES, type PaperSize } from "../src/lib/documents/types";
import { renderDocumentPdf, type FontBytes } from "../src/lib/pdf/render";
import { toRuns, wrap } from "../src/lib/pdf/text";

const fonts: FontBytes = {
  latin: readFileSync("public/fonts/NotoSans-Regular.ttf"),
  latinBold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
  deva: readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"),
  devaBold: readFileSync("public/fonts/NotoSansDevanagari-Bold.ttf"),
};

describe("renderDocumentPdf", () => {
  it.each(DOC_TYPES)(
    "renders a %s in English and Hindi",
    async (type) => {
      const doc = sampleDocument(type, "2026-11-03");
      doc.number = "X/2026-27/0001";
      for (const locale of ["en", "hi"] as const) {
        const bytes = await renderDocumentPdf({
          doc,
          totals: calcTotals(doc),
          options: { paper: "a4", copies: ["original"], locale },
          fonts,
        });
        const loaded = await PDFDocument.load(bytes);
        expect(loaded.getPageCount()).toBeGreaterThanOrEqual(1);
      }
    },
    30_000,
  );

  it("prints one set of pages per copy and paginates long bills", async () => {
    const doc = sampleDocument("invoice", "2026-11-03");
    doc.items = Array.from({ length: 60 }, (_, i) => ({ ...doc.items[0]!, id: String(i) }));
    const bytes = await renderDocumentPdf({
      doc,
      totals: calcTotals(doc),
      options: { paper: "a4", copies: ["original", "duplicate", "triplicate"], locale: "en" },
      fonts,
    });
    const pages = (await PDFDocument.load(bytes)).getPageCount();
    expect(pages % 3).toBe(0);
    expect(pages / 3).toBeGreaterThan(1);
  }, 30_000);

  it.each(["a5", "thermal80", "thermal58"] as PaperSize[])(
    "renders on %s paper",
    async (paper) => {
      const doc = sampleDocument("cash_memo", "2026-11-03");
      const bytes = await renderDocumentPdf({
        doc,
        totals: calcTotals(doc),
        options: { paper, copies: ["original"], locale: "hi" },
        fonts,
      });
      expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
    },
    30_000,
  );
});

describe("text runs", () => {
  it("splits Devanagari and Latin into separate fonts", async () => {
    const pdf = await PDFDocument.create();
    const fake = (name: string) => ({ name, widthOfTextAtSize: (t: string) => t.length }) as never;
    const set = {
      latin: { regular: fake("L"), bold: fake("LB") },
      deva: { regular: fake("D"), bold: fake("DB") },
    };
    const runs = toRuns("कुल राशि · ₹1,180 मात्र", set);
    expect(runs.map((r) => (r.font as unknown as { name: string }).name)).toEqual(["D", "L", "D"]);
    expect(runs.map((r) => r.text).join("")).toBe("कुल राशि · ₹1,180 मात्र");
    expect(wrap("aaa bbb ccc", 7, 1, set)).toEqual(["aaa bbb", "ccc"]);
    void pdf;
  });
});
