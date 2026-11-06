/** PDF layout for HR letters (A4): letterhead, body that flows over pages, signature block. */
import type { PDFImage, PDFPage } from "pdf-lib";
import { formatInr, type Paise } from "../money";
import {
  formatLetterDate,
  letterContent,
  type HrLetterInput,
  type HrLetterKind,
  type PayRow,
} from "../hr-letters";
import type { Locale } from "../words";
import {
  ACCENT,
  createPdf,
  embedDataUrl,
  HEAD_BG,
  hline,
  LINE,
  MUTED,
  paragraph,
  text,
  type FontBytes,
} from "./render";
import { ellipsize, wrap } from "./text";

const A4: [number, number] = [595.28, 841.89];
const M = 50;
const BOTTOM = 56;
const SIZE = 10.5;
const LEADING = 16;
const ROW = 19;
const GAP = 9;

/** "25,000.00": the column heading already carries the ₹. */
const amount = (value: Paise) => formatInr(value).replace(/[^\d.,-]/g, "");

export async function renderHrLetter(
  kind: HrLetterKind,
  input: HrLetterInput,
  locale: Locale,
  fontBytes: FontBytes,
  images: { logo?: string; signature?: string } = {},
): Promise<Uint8Array> {
  const { pdf, fonts } = await createPdf(fontBytes);
  const c = letterContent(kind, input, locale);
  pdf.setTitle(`${c.title} ${input.employee.name}`.trim());
  const logo = await embedDataUrl(pdf, images.logo);
  const sign = await embedDataUrl(pdf, images.signature);
  const [W, H] = A4;
  const CW = W - 2 * M;

  let page: PDFPage = pdf.addPage(A4);
  let y = H - 44;
  /** Starts a new page when the next `height` points would not fit. */
  const room = (height: number) => {
    if (y - height >= BOTTOM) return;
    page = pdf.addPage(A4);
    y = H - M;
  };
  const lines = (value: string, x: number, width: number, bold = false) => {
    for (const line of wrap(value, width, SIZE, fonts, bold)) {
      room(LEADING);
      text(page, fonts, line, x, y, { size: SIZE, bold });
      y -= LEADING;
    }
  };

  // Letterhead
  let tx = M;
  if (logo) {
    const s = Math.min(50 / logo.width, 50 / logo.height);
    page.drawImage(logo, {
      x: M,
      y: y - logo.height * s + 8,
      width: logo.width * s,
      height: logo.height * s,
    });
    tx = M + 60;
  }
  const headW = W - M - tx;
  y = paragraph(page, fonts, input.company.name || "—", tx, y - 6, headW, {
    size: 15,
    bold: true,
    leading: 18,
    maxLines: 2,
  });
  y = paragraph(page, fonts, input.company.address, tx, y + 2, headW, {
    size: 9,
    color: MUTED,
    leading: 12,
    maxLines: 3,
  });
  if (logo) y = Math.min(y, H - 44 - 50);
  y -= 2;
  hline(page, M, W - M, y, ACCENT, 1.2);
  y -= 20;

  // Reference and date
  if (input.refNo.trim()) {
    text(page, fonts, `${c.labels.ref}: ${input.refNo.trim()}`, M, y, { size: 9.5, color: MUTED });
  }
  if (input.letterDate) {
    text(page, fonts, `${c.labels.date}: ${formatLetterDate(input.letterDate, locale)}`, M, y, {
      size: 9.5,
      color: MUTED,
      align: "right",
      width: CW,
    });
  }
  y -= 28;

  text(page, fonts, c.title, M, y, {
    size: 13,
    bold: true,
    color: ACCENT,
    align: "center",
    width: CW,
  });
  y -= 26;

  if (c.addressee.length > 0) {
    c.addressee.forEach((line, i) => lines(line, M, CW * 0.7, i === 0));
    y -= GAP;
  }
  if (c.subject) {
    lines(c.subject, M, CW, true);
    y -= GAP;
  }
  if (c.salutation) {
    lines(c.salutation, M, CW);
    y -= 4;
  }

  const payTable = (rows: PayRow[], annual: boolean) => {
    const amountW = 90;
    const labelW = CW - (annual ? 2 : 1) * amountW - 16;
    const money = (row: PayRow, bold: boolean) => {
      const monthlyX = annual ? W - M - 2 * amountW - 8 : W - M - amountW - 8;
      text(page, fonts, amount(row.monthly), monthlyX, y - 13, {
        size: 9.5,
        bold,
        align: "right",
        width: amountW,
      });
      if (annual && row.annual !== undefined) {
        text(page, fonts, amount(row.annual), W - M - amountW - 8, y - 13, {
          size: 9.5,
          bold,
          align: "right",
          width: amountW,
        });
      }
    };
    const header = () => {
      page.drawRectangle({ x: M, y: y - ROW, width: CW, height: ROW, color: HEAD_BG });
      text(page, fonts, c.labels.component, M + 8, y - 13, { size: 9.5, bold: true });
      const monthlyX = annual ? W - M - 2 * amountW - 8 : W - M - amountW - 8;
      text(page, fonts, c.labels.monthly, monthlyX, y - 13, {
        size: 9.5,
        bold: true,
        align: "right",
        width: amountW,
      });
      if (annual) {
        text(page, fonts, c.labels.annual, W - M - amountW - 8, y - 13, {
          size: 9.5,
          bold: true,
          align: "right",
          width: amountW,
        });
      }
      y -= ROW;
    };

    y += 6;
    room(ROW * 2);
    header();
    for (const row of rows) {
      if (y - ROW < BOTTOM) {
        room(ROW * 2);
        header();
      }
      const bold = Boolean(row.total);
      text(page, fonts, ellipsize(row.label || "—", labelW, 9.5, fonts, bold), M + 8, y - 13, {
        size: 9.5,
        bold,
      });
      money(row, bold);
      y -= ROW;
      hline(page, M, W - M, y, LINE);
    }
    y -= 22;
  };

  const signOffLines = c.signOff.split("\n");
  const signHeight = signOffLines.length * LEADING + 74 + (c.acceptance ? 64 : 0);

  c.blocks.forEach((block, index) => {
    if (block.type === "p") {
      if (index === c.blocks.length - 1) {
        room(wrap(block.text, CW, SIZE, fonts).length * LEADING + GAP + signHeight);
      }
      lines(block.text, M, CW);
      y -= GAP;
    } else if (block.type === "numbered") {
      block.items.forEach((item, i) => {
        room(LEADING);
        text(page, fonts, `${i + 1}.`, M, y, { size: SIZE });
        lines(item, M + 20, CW - 20);
        y -= 4;
      });
      y -= GAP;
    } else {
      payTable(block.rows, block.annual);
    }
  });

  // Signature block stays on one page.
  room(signHeight);
  y -= 4;
  signOffLines.forEach((line, i) => {
    text(page, fonts, line, M, y, { size: SIZE, bold: i === signOffLines.length - 1 });
    y -= LEADING;
  });
  signature(page, sign, M, y);
  y -= 42;
  hline(page, M, M + 170, y, MUTED);
  y -= 13;
  text(page, fonts, input.signatory.name, M, y, { size: 10, bold: true });
  y -= 13;
  text(page, fonts, input.signatory.title || c.labels.signature, M, y, { size: 9, color: MUTED });

  if (c.acceptance) {
    y -= 20;
    hline(page, M, W - M, y + 10, LINE);
    text(page, fonts, c.acceptance, M, y - 6, { size: 9.5 });
    y -= 34;
    hline(page, M, M + 170, y, MUTED);
    text(page, fonts, c.labels.signed, M, y - 12, { size: 8.5, color: MUTED });
  }

  const pages = pdf.getPages();
  if (pages.length > 1) {
    pages.forEach((p, i) => {
      text(p, fonts, `${c.labels.page} ${i + 1} / ${pages.length}`, M, 30, {
        size: 8.5,
        color: MUTED,
        align: "right",
        width: CW,
      });
    });
  }
  return pdf.save();
}

function signature(page: PDFPage, image: PDFImage | undefined, x: number, y: number) {
  if (!image) return;
  const s = Math.min(130 / image.width, 40 / image.height);
  page.drawImage(image, {
    x,
    y: y - 40,
    width: image.width * s,
    height: image.height * s,
  });
}
