import type { PDFFont } from "pdf-lib";

/** One font family in two weights, for one script. */
export interface FontPair {
  regular: PDFFont;
  bold: PDFFont;
}

export interface FontSet {
  latin: FontPair;
  deva: FontPair;
}

export interface Run {
  text: string;
  font: PDFFont;
}

// Devanagari block, Vedic extensions, Devanagari Extended, and ZWJ/ZWNJ (which join Devanagari).
const DEVA_RE = /[ऀ-ॿ᳐-᳿꣠-ꣿ‌‍]/;
// Characters both fonts have; keep them with the surrounding script so runs stay long.
const NEUTRAL_RE = /[\s\d.,:;()\-/%&'"+]/;

/**
 * Splits text into runs that each use one font: Devanagari text uses Noto Sans Devanagari,
 * everything else (Latin, ₹, ·, symbols) uses Noto Sans. Neutral characters (spaces, digits,
 * punctuation) stay with the previous run, so a Hindi phrase is shaped as one piece.
 */
export function toRuns(text: string, fonts: FontSet, bold = false): Run[] {
  const runs: Run[] = [];
  let current = "";
  let currentDeva: boolean | null = null;

  for (const ch of text) {
    const isDeva = DEVA_RE.test(ch);
    const neutral = !isDeva && NEUTRAL_RE.test(ch);
    if (currentDeva === null) {
      currentDeva = neutral ? false : isDeva;
      current = ch;
      continue;
    }
    if (neutral || isDeva === currentDeva) {
      current += ch;
      continue;
    }
    runs.push({ text: current, font: pick(fonts, currentDeva, bold) });
    current = ch;
    currentDeva = isDeva;
  }
  if (current) runs.push({ text: current, font: pick(fonts, currentDeva ?? false, bold) });
  return runs;
}

function pick(fonts: FontSet, deva: boolean, bold: boolean): PDFFont {
  const pair = deva ? fonts.deva : fonts.latin;
  return bold ? pair.bold : pair.regular;
}

export function measure(text: string, size: number, fonts: FontSet, bold = false): number {
  return toRuns(text, fonts, bold).reduce((w, r) => w + r.font.widthOfTextAtSize(r.text, size), 0);
}

/**
 * Word-wraps text to a width. Words longer than the width are broken by character.
 * Explicit newlines are kept.
 */
export function wrap(
  text: string,
  width: number,
  size: number,
  fonts: FontSet,
  bold = false,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate, size, fonts, bold) <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      if (measure(word, size, fonts, bold) <= width) {
        line = word;
        continue;
      }
      // Break a very long word (e.g. an address without spaces).
      let piece = "";
      for (const ch of word) {
        if (measure(piece + ch, size, fonts, bold) > width && piece) {
          lines.push(piece);
          piece = ch;
        } else piece += ch;
      }
      line = piece;
    }
    lines.push(line);
  }
  return lines;
}

/** Shortens text with "…" so it fits in one line. */
export function ellipsize(text: string, width: number, size: number, fonts: FontSet, bold = false) {
  if (measure(text, size, fonts, bold) <= width) return text;
  let out = text;
  while (out.length > 1 && measure(`${out}…`, size, fonts, bold) > width) out = out.slice(0, -1);
  return `${out}…`;
}
