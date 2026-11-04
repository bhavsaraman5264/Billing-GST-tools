// Shrinks the PDF fonts to the characters we print. Run after updating fonts: node scripts/subset-fonts.mjs
// Sources live in fonts-src/ (not shipped); output goes to public/fonts/.
import { readFileSync, writeFileSync, statSync } from "node:fs";
import subsetFont from "subset-font";

const range = (a, b) =>
  Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join("");
const LATIN = range(0x20, 0x7e) + range(0xa0, 0xff) + range(0x2000, 0x206f) + "₹×−–—•·…₹€$£%°";
const DEVA =
  range(0x0900, 0x097f) + range(0xa8e0, 0xa8ff) + "\u200c\u200d" + range(0x20, 0x7e) + "₹";

const jobs = [
  ["NotoSans-Regular.ttf", LATIN],
  ["NotoSans-Bold.ttf", LATIN],
  ["NotoSansDevanagari-Regular.ttf", DEVA],
  ["NotoSansDevanagari-Bold.ttf", DEVA],
];
for (const [file, text] of jobs) {
  const src = readFileSync(`fonts-src/${file}`);
  // Keep OpenType layout features so Devanagari still shapes after subsetting.
  const out = await subsetFont(src, text, {
    targetFormat: "truetype",
    preserveNameIds: [0, 1, 2, 3, 4, 5, 6],
  });
  writeFileSync(`public/fonts/${file}`, out);
  console.log(file, statSync(`fonts-src/${file}`).size, "→", out.length);
}
