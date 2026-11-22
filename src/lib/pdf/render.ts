/**
 * Builds a document PDF with pdf-lib. Pure: it takes the document, totals and font bytes, and
 * returns PDF bytes, so it runs in the browser and in tests. fontkit shapes Devanagari
 * (conjuncts, matras), so Hindi prints correctly.
 */
import "regenerator-runtime/runtime.js";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import QRCode from "qrcode";
import { DOC_CONFIG } from "../documents/config";
import type { Totals } from "../documents/calc";
import { COPY_ORDER, DOC_LABELS, type DocLabels } from "../documents/labels";
import type { CopyLabel, DocumentData, OutputOptions } from "../documents/types";
import { stateName } from "../gst/states";
import { formatBp, formatInr, paiseToDecimal } from "../money";
import { upiUri } from "../upi";
import {
  docMoney,
  docWords,
  inrValue,
  metaRows as sharedMetaRows,
  partyTitles,
} from "../documents/meta";
import { ellipsize, measure, toRuns, wrap, type FontSet } from "./text";
import { logger } from "../log";

export interface FontBytes {
  latin: ArrayBuffer | Uint8Array;
  latinBold: ArrayBuffer | Uint8Array;
  deva: ArrayBuffer | Uint8Array;
  devaBold: ArrayBuffer | Uint8Array;
}

export interface RenderInput {
  doc: DocumentData;
  totals: Totals;
  options: OutputOptions;
  fonts: FontBytes;
}

export const INK = rgb(0.07, 0.09, 0.15);
export const MUTED = rgb(0.36, 0.4, 0.47);
export const LINE = rgb(0.82, 0.84, 0.88);
export const ACCENT = rgb(0.749, 0.247, 0.043); // #bf3f0b, same as --c-accent (light)
export const HEAD_BG = rgb(1, 0.941, 0.898); // #fff0e5, --c-accent-soft (light)
const WHITE = rgb(1, 1, 1);

const MM = 72 / 25.4;

export async function renderDocumentPdf({
  doc,
  totals,
  options,
  fonts,
}: RenderInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${DOC_LABELS[options.locale].title[doc.type]} ${doc.number}`.trim());
  pdf.setCreator("Billing Tools");
  pdf.setProducer("Billing Tools (pdf-lib)");

  const fontSet: FontSet = {
    latin: {
      regular: await pdf.embedFont(fonts.latin, { subset: true }),
      bold: await pdf.embedFont(fonts.latinBold, { subset: true }),
    },
    deva: {
      regular: await pdf.embedFont(fonts.deva, { subset: true }),
      bold: await pdf.embedFont(fonts.devaBold, { subset: true }),
    },
  };

  const images = {
    logo: await embedDataUrl(pdf, doc.logoDataUrl),
    signature: await embedDataUrl(pdf, doc.signatureDataUrl),
  };
  const labels = DOC_LABELS[options.locale];
  const copies = options.copies.length ? sortCopies(options.copies) : (["original"] as CopyLabel[]);
  const ctx = { pdf, fonts: fontSet, images, labels, doc, totals, options };
  money = docMoney(doc);

  if (options.paper === "thermal80" || options.paper === "thermal58") {
    for (const copy of copies) drawThermal(ctx, copy, copies.length > 1);
  } else {
    for (const copy of copies) drawSheet(ctx, copy, copies.length > 1 || showsCopyLabel(doc));
  }
  return pdf.save();
}

function sortCopies(copies: CopyLabel[]): CopyLabel[] {
  return COPY_ORDER.filter((c) => copies.includes(c));
}

/** GST documents carry "ORIGINAL FOR RECIPIENT"; quotes and receipts do not. */
function showsCopyLabel(doc: DocumentData): boolean {
  return ["invoice", "bill_of_supply", "challan", "credit_note", "debit_note"].includes(doc.type);
}

export async function embedDataUrl(
  pdf: PDFDocument,
  dataUrl?: string,
): Promise<PDFImage | undefined> {
  if (!dataUrl) return undefined;
  const match = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(dataUrl);
  if (!match) return undefined;
  try {
    const bytes = base64ToBytes(match[2]!);
    return match[1]!.toLowerCase() === "png"
      ? await pdf.embedPng(bytes)
      : await pdf.embedJpg(bytes);
  } catch {
    logger("pdf").warn("image skipped (could not embed)");
    return undefined; // A broken image should never block the PDF.
  }
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

interface Ctx {
  pdf: PDFDocument;
  fonts: FontSet;
  images: { logo?: PDFImage; signature?: PDFImage };
  labels: DocLabels;
  doc: DocumentData;
  totals: Totals;
  options: OutputOptions;
}

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

interface TextOpts {
  size: number;
  bold?: boolean;
  color?: RGB;
  align?: "left" | "right" | "center";
  /** Width used for right/center alignment. */
  width?: number;
}

export function text(
  page: PDFPage,
  fonts: FontSet,
  value: string,
  x: number,
  y: number,
  o: TextOpts,
) {
  if (!value) return;
  const total = measure(value, o.size, fonts, o.bold);
  let cx = x;
  if (o.align === "right") cx = x + (o.width ?? 0) - total;
  else if (o.align === "center") cx = x + ((o.width ?? 0) - total) / 2;
  for (const run of toRuns(value, fonts, o.bold)) {
    page.drawText(run.text, { x: cx, y, size: o.size, font: run.font, color: o.color ?? INK });
    cx += run.font.widthOfTextAtSize(run.text, o.size);
  }
}

/** Draws wrapped lines top-down from y (baseline of the first line). Returns the next y. */
export function paragraph(
  page: PDFPage,
  fonts: FontSet,
  value: string,
  x: number,
  y: number,
  width: number,
  o: TextOpts & { leading?: number; maxLines?: number },
): number {
  const leading = o.leading ?? o.size * 1.35;
  let lines = wrap(value, width, o.size, fonts, o.bold);
  if (o.maxLines && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] = ellipsize(
      `${lines[lines.length - 1]} …`,
      width,
      o.size,
      fonts,
      o.bold,
    );
  }
  for (const line of lines) {
    text(page, fonts, line, x, y, { ...o, width });
    y -= leading;
  }
  return y;
}

export function hline(
  page: PDFPage,
  x1: number,
  x2: number,
  y: number,
  color = LINE,
  thickness = 0.6,
) {
  page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color });
}

export function drawQr(page: PDFPage, value: string, x: number, yTop: number, size: number) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const cell = size / (n + 2); // 1-module quiet zone
  page.drawRectangle({ x, y: yTop - size, width: size, height: size, color: WHITE });
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) {
        page.drawRectangle({
          x: x + (c + 1) * cell,
          y: yTop - (r + 2) * cell,
          width: cell + 0.05,
          height: cell + 0.05,
          color: INK,
        });
      }
    }
  }
}

/** Set per document in renderDocumentPdf (currency-aware). Noto Sans has ₹, $, €, £. */
let money: (p: number) => string = formatInr;

function qtyText(q: number): string {
  return Number.isInteger(q) ? String(q) : q.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

function partyLines(ctx: Ctx, party: DocumentData["seller"]): string[] {
  const { labels, options } = ctx;
  return [
    party.address,
    party.gstin ? `${labels.gstin}: ${party.gstin}` : "",
    `${labels.state}: ${stateName(party.stateCode, options.locale)} (${party.stateCode})`,
    party.phone ? `${labels.phone}: ${party.phone}` : "",
  ].filter(Boolean);
}

function metaRows(ctx: Ctx): [string, string][] {
  return sharedMetaRows(ctx.doc, ctx.labels, ctx.options.locale);
}

// ---------------------------------------------------------------------------
// A4 / A5 sheet
// ---------------------------------------------------------------------------

interface Column {
  key:
    "no" | "item" | "hsn" | "prev" | "qty" | "cum" | "rate" | "disc" | "taxable" | "gst" | "amount";
  label: string;
  weight: number;
  align: "left" | "right" | "center";
}

function columns(ctx: Ctx): Column[] {
  const { doc, labels, totals } = ctx;
  const cfg = DOC_CONFIG[doc.type];
  if (cfg.itemMode === "simple") {
    return [
      { key: "no", label: labels.colNo, weight: 0.6, align: "center" },
      { key: "item", label: labels.colItem, weight: 8, align: "left" },
      { key: "amount", label: labels.colAmount, weight: 2.4, align: "right" },
    ];
  }
  const anyDiscount = doc.items.some((i) => i.discountBp > 0);
  const cols: Column[] = [
    { key: "no", label: labels.colNo, weight: 0.55, align: "center" },
    { key: "item", label: labels.colItem, weight: 4.6, align: "left" },
    { key: "hsn", label: labels.colHsn, weight: 1.15, align: "center" },
    ...(cfg.cumulativeQty
      ? [{ key: "prev", label: labels.colPrevQty, weight: 0.95, align: "right" } as Column]
      : []),
    { key: "qty", label: labels.colQty, weight: 1.15, align: "right" },
    ...(cfg.cumulativeQty
      ? [{ key: "cum", label: labels.colCumQty, weight: 0.95, align: "right" } as Column]
      : []),
    { key: "rate", label: labels.colRate, weight: 1.6, align: "right" },
  ];
  if (anyDiscount) cols.push({ key: "disc", label: labels.colDisc, weight: 0.9, align: "right" });
  if (totals.taxApplied) {
    cols.push({ key: "taxable", label: labels.colTaxable, weight: 1.75, align: "right" });
    cols.push({ key: "gst", label: labels.colGst, weight: 0.85, align: "right" });
  }
  cols.push({ key: "amount", label: labels.colAmount, weight: 1.9, align: "right" });
  return cols;
}

function drawSheet(ctx: Ctx, copy: CopyLabel, showCopy: boolean) {
  const { pdf, fonts, labels, doc, totals, options, images } = ctx;
  const a5 = options.paper === "a5";
  const [W, H] = a5 ? [420, 595] : [595.28, 841.89];
  const M = a5 ? 22 : 34; // margin
  const s = a5 ? 0.78 : 1; // type scale
  const fs = (n: number) => n * s;
  const contentW = W - 2 * M;
  const cfg = DOC_CONFIG[doc.type];
  const pages: PDFPage[] = [];

  const newPage = () => {
    const p = pdf.addPage([W, H]);
    pages.push(p);
    return p;
  };

  let page = newPage();
  let y = H - M;

  // ---- Copy label + title band ----
  if (showCopy) {
    text(page, fonts, labels.copy[copy], M, y - fs(7), {
      size: fs(7.5),
      bold: true,
      color: MUTED,
      align: "right",
      width: contentW,
    });
  }
  text(page, fonts, labels.title[doc.type], M, y - fs(8), {
    size: fs(15),
    bold: true,
    color: ACCENT,
  });
  y -= fs(26);
  hline(page, M, W - M, y, ACCENT, 1.4);
  y -= fs(14);

  // ---- Seller (left) and document meta (right) ----
  const metaW = contentW * 0.38;
  const sellerX = M;
  let sellerTextX = sellerX;
  const top = y;
  if (images.logo) {
    const box = fs(54);
    const scale = Math.min(box / images.logo.width, box / images.logo.height);
    const w = images.logo.width * scale;
    const h = images.logo.height * scale;
    page.drawImage(images.logo, { x: sellerX, y: top - h + fs(4), width: w, height: h });
    sellerTextX = sellerX + box + fs(10);
  }
  const sellerW = contentW - metaW - (sellerTextX - sellerX) - fs(12);
  let ly = paragraph(page, fonts, doc.seller.name, sellerTextX, top - fs(6), sellerW, {
    size: fs(13),
    bold: true,
    maxLines: 2,
  });
  for (const line of partyLines(ctx, doc.seller)) {
    ly = paragraph(page, fonts, line, sellerTextX, ly, sellerW, {
      size: fs(8.5),
      color: MUTED,
      maxLines: 3,
    });
  }

  let ry = top - fs(6);
  const metaX = W - M - metaW;
  for (const [k, v] of metaRows(ctx)) {
    text(page, fonts, k, metaX, ry, { size: fs(8.5), color: MUTED });
    text(page, fonts, ellipsize(v, metaW * 0.55, fs(8.5), fonts, true), metaX, ry, {
      size: fs(8.5),
      bold: true,
      align: "right",
      width: metaW,
    });
    ry -= fs(13);
  }
  y = Math.min(ly, ry, images.logo ? top - fs(58) : top) - fs(8);

  // ---- Parties ----
  const boxes: { title: string; party?: DocumentData["buyer"]; rows?: [string, string][] }[] = [
    { title: partyTitles(doc, labels).to, party: doc.buyer },
  ];
  if (cfg.shipTo && doc.shipTo?.name) boxes.push({ title: labels.shipTo, party: doc.shipTo });
  if (doc.type !== "receipt") {
    const rows: [string, string][] = [
      [
        labels.placeOfSupply,
        `${stateName(doc.placeOfSupply, options.locale)} (${doc.placeOfSupply})`,
      ],
    ];
    if (totals.taxApplied)
      rows.push([labels.reverseCharge, doc.reverseCharge ? labels.yes : labels.no]);
    boxes.push({ title: "", rows });
  }
  const gap = fs(10);
  const boxW = (contentW - gap * (boxes.length - 1)) / boxes.length;
  const boxTop = y;
  let boxBottom = y;
  boxes.forEach((b, i) => {
    const bx = M + i * (boxW + gap);
    let by = boxTop - fs(14);
    if (b.title) {
      text(page, fonts, b.title.toUpperCase(), bx + fs(8), by, {
        size: fs(7.5),
        bold: true,
        color: MUTED,
      });
      by -= fs(13);
    }
    if (b.party) {
      by = paragraph(page, fonts, b.party.name || "—", bx + fs(8), by, boxW - fs(16), {
        size: fs(10),
        bold: true,
        maxLines: 2,
      });
      for (const line of partyLines(ctx, b.party)) {
        by = paragraph(page, fonts, line, bx + fs(8), by, boxW - fs(16), {
          size: fs(8.5),
          color: MUTED,
          maxLines: 3,
        });
      }
    }
    for (const [k, v] of b.rows ?? []) {
      text(page, fonts, k, bx + fs(8), by, { size: fs(8), color: MUTED });
      by -= fs(11);
      by = paragraph(page, fonts, v, bx + fs(8), by, boxW - fs(16), {
        size: fs(9),
        bold: true,
        maxLines: 2,
      });
      by -= fs(3);
    }
    boxBottom = Math.min(boxBottom, by);
  });
  const boxH = boxTop - boxBottom + fs(4);
  boxes.forEach((_, i) => {
    page.drawRectangle({
      x: M + i * (boxW + gap),
      y: boxTop - boxH,
      width: boxW,
      height: boxH,
      borderColor: LINE,
      borderWidth: 0.8,
    });
  });
  y = boxTop - boxH - fs(14);

  // ---- Items table ----
  const cols = columns(ctx);
  const totalWeight = cols.reduce((a, c) => a + c.weight, 0);
  const colX: number[] = [];
  let acc = M;
  for (const c of cols) {
    colX.push(acc);
    acc += (c.weight / totalWeight) * contentW;
  }
  const colW = cols.map((c) => (c.weight / totalWeight) * contentW);
  const pad = fs(4);
  const rowSize = fs(8.5);
  const headH = fs(20);
  const bottomLimit = M + fs(28); // keep room for the footer

  const drawHead = () => {
    page.drawRectangle({ x: M, y: y - headH, width: contentW, height: headH, color: HEAD_BG });
    cols.forEach((c, i) => {
      text(page, fonts, c.label, colX[i]! + pad, y - headH / 2 - fs(3), {
        size: fs(8),
        bold: true,
        color: INK,
        align: c.align,
        width: colW[i]! - 2 * pad,
      });
    });
    y -= headH;
  };
  drawHead();

  doc.items.forEach((item, idx) => {
    const line = totals.lines[idx]!;
    const itemCol = cols.findIndex((c) => c.key === "item");
    const descLines = wrap(item.description || "—", colW[itemCol]! - 2 * pad, rowSize, fonts);
    const rowH = Math.max(fs(18), descLines.length * rowSize * 1.3 + fs(8));
    if (y - rowH < bottomLimit) {
      page = newPage();
      y = H - M;
      drawHead();
    }
    const values: Record<Column["key"], string> = {
      no: String(idx + 1),
      item: "",
      hsn: item.hsn ?? "",
      qty: `${qtyText(item.qty)} ${item.unit}`.trim(),
      prev: qtyText(item.prevQty ?? 0),
      cum: qtyText((item.prevQty ?? 0) + item.qty),
      rate: paiseToDecimal(item.rate),
      disc: item.discountBp ? formatBp(item.discountBp) : "",
      taxable: paiseToDecimal(line.taxable),
      gst: formatBp(item.gstRateBp),
      amount: paiseToDecimal(cfg.itemMode === "simple" ? line.taxable : line.total),
    };
    const baseY = y - fs(12);
    cols.forEach((c, i) => {
      if (c.key === "item") {
        descLines.forEach((l, li) =>
          text(page, fonts, l, colX[i]! + pad, baseY - li * rowSize * 1.3, { size: rowSize }),
        );
      } else {
        text(page, fonts, values[c.key], colX[i]! + pad, baseY, {
          size: rowSize,
          align: c.align,
          width: colW[i]! - 2 * pad,
          color: c.key === "no" ? MUTED : INK,
        });
      }
    });
    y -= rowH;
    hline(page, M, W - M, y);
  });
  y -= fs(10);

  // ---- Totals (right) + words / tax summary / payment (left) ----
  const sumRows: [string, number, boolean?][] = [];
  if (cfg.itemMode === "full") sumRows.push([labels.taxable, totals.taxable]);
  if (totals.taxApplied) {
    if (totals.isInterState) sumRows.push([labels.igst, totals.igst]);
    else {
      sumRows.push([labels.cgst, totals.cgst]);
      sumRows.push([labels.sgst, totals.sgst]);
    }
  }
  if (totals.roundOff !== 0) sumRows.push([labels.roundOff, totals.roundOff]);
  sumRows.push([
    doc.type === "receipt" ? labels.totalReceived : labels.total,
    totals.grandTotal,
    true,
  ]);
  for (const d of totals.deductions) {
    sumRows.push([
      `${d.kind === "tds" ? labels.lessTds : labels.lessRetention} @ ${formatBp(d.bp)}`,
      -d.amount,
    ]);
  }
  if (totals.deductions.length) sumRows.push([labels.netPayable, totals.netPayable, true]);
  const inr = inrValue(doc, totals.grandTotal);
  if (inr !== null) sumRows.push([labels.inrValue, inr]);

  const sumW = contentW * 0.4;
  const leftW = contentW - sumW - fs(16);
  const needed = sumRows.length * fs(15) + fs(90);
  if (y - needed < bottomLimit) {
    page = newPage();
    y = H - M;
  }
  const blockTop = y;
  let sy = blockTop;
  const sx = W - M - sumW;
  for (const [k, v, strong] of sumRows) {
    if (strong) {
      page.drawRectangle({ x: sx, y: sy - fs(20), width: sumW, height: fs(22), color: HEAD_BG });
      text(page, fonts, k, sx + fs(8), sy - fs(13), { size: fs(10.5), bold: true });
      text(page, fonts, money(v), sx, sy - fs(13), {
        size: fs(11.5),
        bold: true,
        align: "right",
        width: sumW - fs(8),
        color: ACCENT,
      });
      sy -= fs(26);
    } else {
      text(page, fonts, k, sx + fs(8), sy - fs(10), { size: fs(9), color: MUTED });
      text(page, fonts, k === labels.inrValue ? formatInr(v) : money(v), sx, sy - fs(10), {
        size: fs(9),
        align: "right",
        width: sumW - fs(8),
      });
      sy -= fs(15);
    }
  }

  let lyy = blockTop - fs(10);
  text(page, fonts, labels.inWords, M, lyy, { size: fs(7.5), bold: true, color: MUTED });
  lyy -= fs(12);
  lyy = paragraph(page, fonts, docWords(doc, totals.grandTotal, options.locale), M, lyy, leftW, {
    size: fs(9),
    bold: true,
  });
  lyy -= fs(6);

  if (totals.taxApplied && totals.groups.length > 0) {
    text(page, fonts, labels.taxSummary, M, lyy, { size: fs(7.5), bold: true, color: MUTED });
    lyy -= fs(12);
    const tcols = totals.isInterState
      ? [labels.colGst, labels.taxable, labels.igst]
      : [labels.colGst, labels.taxable, labels.cgst, labels.sgst];
    const tw = leftW / tcols.length;
    tcols.forEach((c, i) =>
      text(page, fonts, c, M + i * tw, lyy, {
        size: fs(7.5),
        bold: true,
        align: i === 0 ? "left" : "right",
        width: tw - fs(4),
      }),
    );
    lyy -= fs(4);
    hline(page, M, M + leftW, lyy);
    lyy -= fs(10);
    for (const g of totals.groups) {
      const vals = totals.isInterState
        ? [formatBp(g.gstRateBp), paiseToDecimal(g.taxable), paiseToDecimal(g.igst)]
        : [
            formatBp(g.gstRateBp),
            paiseToDecimal(g.taxable),
            paiseToDecimal(g.cgst),
            paiseToDecimal(g.sgst),
          ];
      vals.forEach((v, i) =>
        text(page, fonts, v, M + i * tw, lyy, {
          size: fs(8),
          align: i === 0 ? "left" : "right",
          width: tw - fs(4),
        }),
      );
      lyy -= fs(11);
    }
    lyy -= fs(4);
  }
  y = Math.min(sy, lyy) - fs(6);

  // ---- Payment: bank + UPI QR ----
  const hasBank = cfg.payment && doc.bank?.accountNo;
  const upiValue =
    cfg.payment && doc.upi?.vpa
      ? upiUri({
          vpa: doc.upi.vpa,
          payeeName: doc.upi.payeeName || doc.seller.name,
          amount: totals.grandTotal,
          note: doc.number,
        })
      : "";
  if (hasBank || upiValue) {
    const qrSize = fs(74);
    if (y - qrSize - fs(20) < bottomLimit) {
      page = newPage();
      y = H - M;
    }
    const payTop = y;
    let py = payTop - fs(10);
    if (hasBank) {
      text(page, fonts, labels.bank, M, py, { size: fs(7.5), bold: true, color: MUTED });
      py -= fs(12);
      const rows: [string, string][] = [
        [labels.bankName, doc.bank!.name],
        [labels.accountNo, doc.bank!.accountNo],
        [labels.ifsc, doc.bank!.ifsc],
        [labels.branch, doc.bank!.branch ?? ""],
      ];
      for (const [k, v] of rows) {
        if (!v) continue;
        text(page, fonts, `${k}: ${v}`, M, py, { size: fs(8.5) });
        py -= fs(12);
      }
    }
    if (upiValue) {
      const qx = hasBank ? M + leftW * 0.6 : M;
      drawQr(page, upiValue, qx, payTop - fs(2), qrSize);
      paragraph(page, fonts, labels.scanToPay, qx + qrSize + fs(8), payTop - fs(14), fs(110), {
        size: fs(8),
        color: MUTED,
      });
      text(page, fonts, doc.upi!.vpa, qx + qrSize + fs(8), payTop - fs(46), {
        size: fs(8.5),
        bold: true,
      });
      py = Math.min(py, payTop - qrSize - fs(6));
    }
    y = py - fs(6);
  }

  // ---- Notes, terms, declaration ----
  const blocks: [string, string][] = [];
  if (doc.notes?.trim()) blocks.push([labels.notes, doc.notes]);
  if (doc.terms?.trim()) blocks.push([labels.terms, doc.terms]);
  if (cfg.declaration === "composition") blocks.push(["", labels.compositionDeclaration]);
  if (cfg.note === "lut") blocks.push(["", labels.lutNote]);
  if (cfg.note === "rcm" && !totals.taxApplied) blocks.push(["", labels.rcmNote]);
  for (const [title, body] of blocks) {
    const lines = wrap(body, contentW * 0.6, fs(8.5), fonts);
    const h = lines.length * fs(11.5) + fs(16);
    if (y - h < bottomLimit + fs(60)) {
      page = newPage();
      y = H - M;
    }
    if (title) {
      text(page, fonts, title, M, y - fs(8), { size: fs(7.5), bold: true, color: MUTED });
      y -= fs(12);
    }
    y = paragraph(page, fonts, body, M, y - fs(8), contentW * 0.6, { size: fs(8.5) });
    y -= fs(4);
  }

  // ---- Signatures ----
  const signH = fs(62);
  if (y - signH < bottomLimit) {
    page = newPage();
    y = H - M;
  }
  const signW = contentW * 0.34;
  const signX = W - M - signW;
  text(page, fonts, `${labels.forSeller} ${doc.seller.name}`, signX, y - fs(10), {
    size: fs(8.5),
    bold: true,
    align: "right",
    width: signW,
  });
  if (images.signature) {
    const maxW = signW * 0.7;
    const maxH = fs(32);
    const scale = Math.min(maxW / images.signature.width, maxH / images.signature.height);
    const w = images.signature.width * scale;
    const h = images.signature.height * scale;
    page.drawImage(images.signature, { x: W - M - w, y: y - fs(16) - h, width: w, height: h });
  }
  hline(page, signX + signW * 0.25, W - M, y - signH + fs(10), MUTED);
  text(page, fonts, labels.signatory, signX, y - signH, {
    size: fs(8),
    color: MUTED,
    align: "right",
    width: signW,
  });
  if (doc.type === "challan") {
    hline(page, M, M + signW * 0.75, y - signH + fs(10), MUTED);
    text(page, fonts, labels.receiverSign, M, y - signH, { size: fs(8), color: MUTED });
  }

  // ---- Footer on every page of this copy ----
  pages.forEach((p, i) => {
    hline(p, M, W - M, M + fs(12));
    text(p, fonts, labels.computerGenerated, M, M, { size: fs(7), color: MUTED });
    text(p, fonts, `${labels.page} ${i + 1} ${labels.of} ${pages.length}`, M, M, {
      size: fs(7),
      color: MUTED,
      align: "right",
      width: contentW,
    });
  });
}

// ---------------------------------------------------------------------------
// Thermal roll (80 mm / 58 mm): one long page, cropped to the content height.
// ---------------------------------------------------------------------------

function drawThermal(ctx: Ctx, copy: CopyLabel, showCopy: boolean) {
  const { pdf, fonts, labels, doc, totals, options } = ctx;
  const narrow = options.paper === "thermal58";
  const W = (narrow ? 58 : 80) * MM;
  const M = (narrow ? 2.5 : 4) * MM;
  const CW = W - 2 * M;
  const TALL = 14_400; // max PDF page size; cropped at the end
  const base = narrow ? 7 : 8;
  const cfg = DOC_CONFIG[doc.type];
  let page = pdf.addPage([W, TALL]);
  let y = TALL - M - base;
  /** Very long receipts continue on a new roll page instead of being cut off. */
  const room = (h: number) => {
    if (y - h >= M) return;
    page = pdf.addPage([W, TALL]);
    y = TALL - M - base;
  };

  const center = (value: string, size: number, bold = false) => {
    for (const line of wrap(value, CW, size, fonts, bold)) {
      room(size * 1.35);
      text(page, fonts, line, M, y, { size, bold, align: "center", width: CW });
      y -= size * 1.35;
    }
  };
  const pair = (k: string, v: string, size = base, bold = false) => {
    const kw = measure(k, size, fonts, bold);
    const vLines = wrap(v, CW - kw - 6, size, fonts, bold);
    room(Math.max(1, vLines.length) * size * 1.3 + 1);
    text(page, fonts, k, M, y, { size, bold });
    vLines.forEach((l, i) => {
      text(page, fonts, l, M, y - i * size * 1.3, { size, bold, align: "right", width: CW });
    });
    y -= Math.max(1, vLines.length) * size * 1.3 + 1;
  };
  const dashed = () => {
    room(base * 0.9);
    page.drawLine({
      start: { x: M, y: y + base * 0.4 },
      end: { x: W - M, y: y + base * 0.4 },
      thickness: 0.5,
      color: INK,
      dashArray: [2, 2],
    });
    y -= base * 0.9;
  };

  if (showCopy) center(labels.copy[copy], base - 1);
  center(doc.seller.name || "—", base + 3, true);
  for (const line of partyLines(ctx, doc.seller)) center(line, base - 0.5);
  y -= 2;
  center(labels.title[doc.type], base + 1.5, true);
  dashed();
  for (const [k, v] of metaRows(ctx)) pair(k, v);
  if (doc.buyer.name) pair(partyTitles(doc, labels).to, doc.buyer.name, base, true);
  if (doc.buyer.gstin) pair(labels.gstin, doc.buyer.gstin);
  dashed();

  doc.items.forEach((item, i) => {
    const line = totals.lines[i]!;
    for (const l of wrap(`${i + 1}. ${item.description || "—"}`, CW, base, fonts)) {
      room(base * 1.3);
      text(page, fonts, l, M, y, { size: base });
      y -= base * 1.3;
    }
    if (cfg.itemMode === "full") {
      const detail = `${qtyText(item.qty)} ${item.unit} × ${paiseToDecimal(item.rate)}${
        item.discountBp ? ` −${formatBp(item.discountBp)}` : ""
      }${totals.taxApplied ? ` +${formatBp(item.gstRateBp)}` : ""}`;
      pair(`  ${detail}`, paiseToDecimal(line.total), base - 0.5);
    } else {
      pair("", paiseToDecimal(line.taxable));
    }
  });
  dashed();

  if (cfg.itemMode === "full") pair(labels.taxable, paiseToDecimal(totals.taxable));
  if (totals.taxApplied) {
    if (totals.isInterState) pair(labels.igst, paiseToDecimal(totals.igst));
    else {
      pair(labels.cgst, paiseToDecimal(totals.cgst));
      pair(labels.sgst, paiseToDecimal(totals.sgst));
    }
  }
  if (totals.roundOff) pair(labels.roundOff, paiseToDecimal(totals.roundOff));
  pair(
    doc.type === "receipt" ? labels.totalReceived : labels.total,
    money(totals.grandTotal),
    base + 2.5,
    true,
  );
  y -= 2;
  for (const l of wrap(docWords(doc, totals.grandTotal, options.locale), CW, base - 0.5, fonts)) {
    room((base - 0.5) * 1.3);
    text(page, fonts, l, M, y, { size: base - 0.5 });
    y -= (base - 0.5) * 1.3;
  }

  if (cfg.payment && doc.upi?.vpa) {
    dashed();
    const size = Math.min(CW * 0.6, 34 * MM);
    room(size + base * 4);
    drawQr(
      page,
      upiUri({
        vpa: doc.upi.vpa,
        payeeName: doc.upi.payeeName || doc.seller.name,
        amount: totals.grandTotal,
        note: doc.number,
      }),
      M + (CW - size) / 2,
      y + base,
      size,
    );
    y -= size + 2;
    center(labels.scanToPay, base - 1);
    center(doc.upi.vpa, base - 0.5, true);
  }
  if (doc.terms?.trim()) {
    dashed();
    center(doc.terms, base - 1.5);
  }
  y -= 4;
  center(labels.computerGenerated, base - 2);

  const used = TALL - y + M;
  page.setMediaBox(0, TALL - used, W, used);
}

/** Creates a PDF with the four fonts embedded, for the simpler document renderers. */
export async function createPdf(fonts: FontBytes): Promise<{ pdf: PDFDocument; fonts: FontSet }> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setCreator("Billing Tools");
  return {
    pdf,
    fonts: {
      latin: {
        regular: await pdf.embedFont(fonts.latin, { subset: true }),
        bold: await pdf.embedFont(fonts.latinBold, { subset: true }),
      },
      deva: {
        regular: await pdf.embedFont(fonts.deva, { subset: true }),
        bold: await pdf.embedFont(fonts.devaBold, { subset: true }),
      },
    },
  };
}
