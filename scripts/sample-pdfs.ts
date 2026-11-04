// Renders sample PDFs for visual review: npx vite-node scripts/sample-pdfs.ts <outDir>
import { readFileSync, writeFileSync } from "node:fs";
import { calcTotals } from "../src/lib/documents/calc";
import { sampleDocument } from "../src/lib/documents/defaults";
import type { DocType, PaperSize } from "../src/lib/documents/types";
import { renderDocumentPdf } from "../src/lib/pdf/render";

const out = process.argv[2] ?? ".";
const fonts = {
  latin: readFileSync("public/fonts/NotoSans-Regular.ttf"),
  latinBold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
  deva: readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"),
  devaBold: readFileSync("public/fonts/NotoSansDevanagari-Bold.ttf"),
};
const jobs: [DocType, PaperSize, "en" | "hi"][] = [
  ["invoice", "a4", "en"],
  ["invoice", "a4", "hi"],
  ["challan", "a5", "en"],
  ["cash_memo", "thermal80", "hi"],
  ["receipt", "a4", "en"],
];
for (const [type, paper, locale] of jobs) {
  const doc = sampleDocument(type, "2026-11-03");
  doc.number = "INV/2026-27/0001";
  if (locale === "hi") {
    doc.seller.name = "शर्मा ट्रेडर्स";
    doc.items[0]!.description = "ऑफ़िस कुर्सी (मेश बैक)";
  }
  const bytes = await renderDocumentPdf({
    doc,
    totals: calcTotals(doc),
    options: { paper, copies: ["original"], locale },
    fonts,
  });
  writeFileSync(`${out}/${type}-${paper}-${locale}.pdf`, bytes);
  console.log("wrote", type, paper, locale, bytes.length);
}
