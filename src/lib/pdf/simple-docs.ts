/** PDF layouts for rent receipts and salary slips (A4), reusing the main renderer's helpers. */
import { formatInr, paiseToDecimal } from "../money";
import type { RentReceiptInput, SalaryResult, SalarySlipInput } from "../payroll";
import { rentReceipts } from "../payroll";
import { amountInWords, type Locale } from "../words";
import {
  ACCENT,
  createPdf,
  embedDataUrl,
  HEAD_BG,
  hline,
  INK,
  LINE,
  MUTED,
  paragraph,
  text,
  type FontBytes,
} from "./render";

const A4: [number, number] = [595.28, 841.89];

function monthName(month: string, locale: Locale) {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(y, m - 1, 1).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    month: "long",
    year: "numeric",
  });
}
function date(iso: string, locale: Locale) {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const RENT_TEXT = {
  en: {
    title: "RENT RECEIPT",
    no: "Receipt No.",
    date: "Date",
    body: (t: string, amt: string, words: string, addr: string, month: string, mode: string) =>
      `Received with thanks from ${t} a sum of ${amt} (${words}) towards rent of the property at ${addr} for the month of ${month}, paid by ${mode}.`,
    landlord: "Landlord",
    pan: "PAN",
    sign: "Signature of landlord",
    stamp: "Revenue stamp",
    modes: { cash: "cash", upi: "UPI", bank: "bank transfer", cheque: "cheque" },
  },
  hi: {
    title: "किराया रसीद",
    no: "रसीद नं.",
    date: "तारीख",
    body: (t: string, amt: string, words: string, addr: string, month: string, mode: string) =>
      `${t} से ${addr} स्थित संपत्ति के ${month} महीने के किराये के रूप में ${amt} (${words}) ${mode} द्वारा धन्यवाद सहित प्राप्त हुए।`,
    landlord: "मकान मालिक",
    pan: "PAN",
    sign: "मकान मालिक के हस्ताक्षर",
    stamp: "रेवेन्यू स्टांप",
    modes: { cash: "नकद", upi: "UPI", bank: "बैंक ट्रांसफ़र", cheque: "चेक" },
  },
};

/** Three receipts per A4 page with cut lines, one per month. */
export async function renderRentReceipts(
  input: RentReceiptInput,
  locale: Locale,
  fontBytes: FontBytes,
  signatureDataUrl?: string,
): Promise<Uint8Array> {
  const { pdf, fonts } = await createPdf(fontBytes);
  pdf.setTitle("Rent receipts");
  const sign = await embedDataUrl(pdf, signatureDataUrl);
  const T = RENT_TEXT[locale];
  const [W, H] = A4;
  const M = 36;
  const slot = (H - 2 * M) / 3;
  const receipts = rentReceipts(input);
  const stampNeeded = input.paymentMode === "cash" && input.monthlyRent > 500_000;

  receipts.forEach((r, i) => {
    const page = i % 3 === 0 ? pdf.addPage(A4) : pdf.getPage(pdf.getPageCount() - 1);
    const top = H - M - (i % 3) * slot;
    const bottom = top - slot + 14;
    page.drawRectangle({
      x: M,
      y: bottom,
      width: W - 2 * M,
      height: slot - 14,
      borderColor: LINE,
      borderWidth: 1,
    });
    if (i % 3 !== 2)
      page.drawLine({
        start: { x: M - 10, y: bottom - 7 },
        end: { x: W - M + 10, y: bottom - 7 },
        thickness: 0.6,
        color: MUTED,
        dashArray: [4, 3],
      });

    const x = M + 16;
    const w = W - 2 * M - 32;
    text(page, fonts, T.title, x, top - 28, { size: 14, bold: true, color: ACCENT });
    text(page, fonts, `${T.no} ${r.no}   ·   ${T.date}: ${date(r.date, locale)}`, x, top - 28, {
      size: 9,
      color: MUTED,
      align: "right",
      width: w,
    });
    hline(page, x, x + w, top - 38, ACCENT, 1);
    const amount = formatInr(r.amount);
    const body = T.body(
      input.tenant || "—",
      amount,
      amountInWords(r.amount, locale),
      input.address || "—",
      monthName(r.month, locale),
      T.modes[input.paymentMode],
    );
    paragraph(page, fonts, body, x, top - 60, w, { size: 10.5, leading: 16 });

    const by = bottom + 18;
    text(page, fonts, `${T.landlord}: ${input.landlord || "—"}`, x, by + 22, {
      size: 10,
      bold: true,
    });
    if (input.landlordPan)
      text(page, fonts, `${T.pan}: ${input.landlordPan.toUpperCase()}`, x, by + 8, {
        size: 9.5,
        color: MUTED,
      });
    text(page, fonts, amount, x, by - 8, { size: 13, bold: true, color: INK });

    const sx = x + w - 150;
    if (sign) {
      const s = Math.min(130 / sign.width, 36 / sign.height);
      page.drawImage(sign, {
        x: x + w - sign.width * s,
        y: by + 6,
        width: sign.width * s,
        height: sign.height * s,
      });
    }
    hline(page, sx, x + w, by + 2, MUTED);
    text(page, fonts, T.sign, sx, by - 10, { size: 8.5, color: MUTED, align: "right", width: 150 });
    if (stampNeeded) {
      page.drawRectangle({
        x: sx - 70,
        y: by - 6,
        width: 54,
        height: 48,
        borderColor: MUTED,
        borderWidth: 0.6,
        borderDashArray: [3, 2],
      });
      paragraph(page, fonts, T.stamp, sx - 66, by + 26, 46, {
        size: 7,
        color: MUTED,
        align: "center",
      });
    }
  });
  if (receipts.length === 0) pdf.addPage(A4);
  return pdf.save();
}

const SLIP_TEXT = {
  en: {
    title: "SALARY SLIP",
    for: "for",
    emp: {
      name: "Employee",
      code: "Employee code",
      designation: "Designation",
      department: "Department",
      pan: "PAN",
      uan: "UAN",
      bankAccount: "Bank A/c",
      joiningDate: "Date of joining",
    },
    paidDays: "Paid days",
    earnings: "Earnings",
    deductions: "Deductions",
    amount: "Amount (₹)",
    gross: "Gross earnings",
    totalDed: "Total deductions",
    net: "Net pay",
    words: "In words",
    note: "This is a computer-generated salary slip and does not need a signature.",
  },
  hi: {
    title: "सैलरी स्लिप",
    for: "",
    emp: {
      name: "कर्मचारी",
      code: "कर्मचारी कोड",
      designation: "पद",
      department: "विभाग",
      pan: "PAN",
      uan: "UAN",
      bankAccount: "बैंक खाता",
      joiningDate: "जॉइनिंग तारीख",
    },
    paidDays: "भुगतान वाले दिन",
    earnings: "कमाई",
    deductions: "कटौती",
    amount: "राशि (₹)",
    gross: "कुल कमाई",
    totalDed: "कुल कटौती",
    net: "शुद्ध वेतन",
    words: "शब्दों में",
    note: "यह कंप्यूटर से बनी सैलरी स्लिप है, इस पर हस्ताक्षर की ज़रूरत नहीं।",
  },
};

export async function renderSalarySlip(
  input: SalarySlipInput,
  result: SalaryResult,
  locale: Locale,
  fontBytes: FontBytes,
  logoDataUrl?: string,
): Promise<Uint8Array> {
  const { pdf, fonts } = await createPdf(fontBytes);
  pdf.setTitle(`Salary slip ${input.month}`);
  const logo = await embedDataUrl(pdf, logoDataUrl);
  const T = SLIP_TEXT[locale];
  const [W, H] = A4;
  const M = 40;
  const CW = W - 2 * M;
  const page = pdf.addPage(A4);
  let y = H - M;

  let tx = M;
  if (logo) {
    const s = Math.min(50 / logo.width, 50 / logo.height);
    page.drawImage(logo, {
      x: M,
      y: y - logo.height * s,
      width: logo.width * s,
      height: logo.height * s,
    });
    tx = M + 60;
  }
  text(page, fonts, input.employer.name || "—", tx, y - 14, { size: 15, bold: true });
  paragraph(page, fonts, input.employer.address, tx, y - 30, CW * 0.6, {
    size: 9,
    color: MUTED,
    maxLines: 3,
  });
  text(page, fonts, T.title, M, y - 14, {
    size: 13,
    bold: true,
    color: ACCENT,
    align: "right",
    width: CW,
  });
  text(page, fonts, `${T.for} ${monthName(input.month, locale)}`.trim(), M, y - 30, {
    size: 10,
    align: "right",
    width: CW,
    color: MUTED,
  });
  y -= 66;
  hline(page, M, W - M, y, ACCENT, 1.2);
  y -= 18;

  const e = input.employee;
  const info: [string, string][] = [
    [T.emp.name, e.name],
    [T.emp.code, e.code],
    [T.emp.designation, e.designation],
    [T.emp.department, e.department],
    [T.emp.pan, e.pan.toUpperCase()],
    [T.emp.uan, e.uan],
    [T.emp.bankAccount, e.bankAccount],
    [T.emp.joiningDate, e.joiningDate ? date(e.joiningDate, locale) : ""],
    [T.paidDays, `${input.paidDays} / ${result.daysInMonth}`],
  ].filter(([, v]) => v) as [string, string][];
  const colW = CW / 2;
  info.forEach(([k, v], i) => {
    const cx = M + (i % 2) * colW;
    const cy = y - Math.floor(i / 2) * 16;
    text(page, fonts, k, cx, cy, { size: 9, color: MUTED });
    text(page, fonts, v, cx + 110, cy, { size: 9.5, bold: true });
  });
  y -= Math.ceil(info.length / 2) * 16 + 14;

  // Earnings | deductions table
  const half = (CW - 12) / 2;
  const head = (x: number, title: string) => {
    page.drawRectangle({ x, y: y - 20, width: half, height: 20, color: HEAD_BG });
    text(page, fonts, title, x + 8, y - 14, { size: 9.5, bold: true });
    text(page, fonts, T.amount, x, y - 14, {
      size: 9.5,
      bold: true,
      align: "right",
      width: half - 8,
    });
  };
  head(M, T.earnings);
  head(M + half + 12, T.deductions);
  let ey = y - 36;
  let dy = y - 36;
  for (const l of result.earnings) {
    text(page, fonts, l.label, M + 8, ey, { size: 9.5 });
    text(page, fonts, paiseToDecimal(l.amount), M, ey, {
      size: 9.5,
      align: "right",
      width: half - 8,
    });
    ey -= 17;
  }
  for (const l of result.deductions) {
    text(page, fonts, l.label, M + half + 20, dy, { size: 9.5 });
    text(page, fonts, paiseToDecimal(l.amount), M + half + 12, dy, {
      size: 9.5,
      align: "right",
      width: half - 8,
    });
    dy -= 17;
  }
  y = Math.min(ey, dy) - 2;
  hline(page, M, M + half, y + 8);
  hline(page, M + half + 12, W - M, y + 8);
  text(page, fonts, T.gross, M + 8, y - 6, { size: 10, bold: true });
  text(page, fonts, formatInr(result.gross), M, y - 6, {
    size: 10,
    bold: true,
    align: "right",
    width: half - 8,
  });
  text(page, fonts, T.totalDed, M + half + 20, y - 6, { size: 10, bold: true });
  text(page, fonts, formatInr(result.totalDeductions), M + half + 12, y - 6, {
    size: 10,
    bold: true,
    align: "right",
    width: half - 8,
  });
  y -= 34;

  page.drawRectangle({ x: M, y: y - 46, width: CW, height: 46, color: HEAD_BG });
  text(page, fonts, T.net, M + 12, y - 20, { size: 12, bold: true });
  text(page, fonts, formatInr(result.net), M, y - 20, {
    size: 15,
    bold: true,
    color: ACCENT,
    align: "right",
    width: CW - 12,
  });
  text(page, fonts, `${T.words}: ${amountInWords(result.net, locale)}`, M + 12, y - 37, {
    size: 9,
    color: MUTED,
  });
  y -= 70;
  text(page, fonts, T.note, M, y, { size: 8.5, color: MUTED });
  return pdf.save();
}
