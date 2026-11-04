// Day-1 spike: does pdf-lib + fontkit shape Devanagari correctly?
import "regenerator-runtime/runtime.js";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { readFileSync, writeFileSync } from "node:fs";
const doc = await PDFDocument.create();
doc.registerFontkit(fontkit);
const deva = await doc.embedFont(readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"), {
  subset: true,
});
const latin = await doc.embedFont(readFileSync("public/fonts/NotoSans-Regular.ttf"), {
  subset: true,
});
const page = doc.addPage([595, 842]);
const lines = [
  "क्षत्रिय श्री प्रिंटर्स, कुल राशि",
  "कर बीजक · प्रेषक · प्राप्तकर्ता · हस्ताक्षर",
  "एक लाख तेईस हज़ार चार सौ छप्पन रुपये और पचास पैसे मात्र",
  "द्वितीय प्रति · ट्रांसपोर्टर के लिए · कृष्ण · स्त्री · ह्रदय",
];
let y = 780;
for (const l of lines) {
  page.drawText(l, { x: 40, y, size: 18, font: deva, color: rgb(0, 0, 0) });
  y -= 40;
}
page.drawText("TAX INVOICE  ₹1,23,456.50  GSTIN 27AAPFU0939F1ZV", {
  x: 40,
  y,
  size: 16,
  font: latin,
});
writeFileSync(process.argv[2], await doc.save());
console.log("written");
