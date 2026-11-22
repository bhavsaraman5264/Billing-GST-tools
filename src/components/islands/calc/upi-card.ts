/**
 * The Scan & Pay card as a PNG (canvas). Loaded only when the user presses "Download card", so
 * the UPI QR page stays light.
 */
import { qrRuns, type QrMatrix } from "../../../lib/qr";

export interface CardText {
  title: string;
  name: string;
  vpa: string;
  /** Formatted amount, or "" for none. */
  amount: string;
}

/** Draws the card and returns it as a PNG. `quiet`: white modules around the code. */
export async function cardPng(matrix: QrMatrix, text: CardText, quiet = 2): Promise<Blob> {
  const W = 900;
  const H = 1250;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  const font = (px: number, weight = 400) =>
    `${weight} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", sans-serif`;
  // A printed card is always dark on white (theme tokens don't reach a canvas), for scanning.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#d0d5dd";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.fillStyle = "#111111";
  ctx.textAlign = "center";
  ctx.font = font(44, 700);
  ctx.fillText(text.title, W / 2, 120, W - 120);

  const size = matrix.size + quiet * 2;
  const unit = Math.floor(660 / size);
  const x0 = Math.round((W - unit * size) / 2);
  const y0 = 170;
  for (const [r, c, n] of qrRuns(matrix))
    ctx.fillRect(x0 + (c + quiet) * unit, y0 + (r + quiet) * unit, n * unit, unit);

  let y = y0 + unit * size + 80;
  ctx.font = font(50, 700);
  ctx.fillText(text.name, W / 2, y, W - 120);
  y += 60;
  ctx.font = font(36);
  ctx.fillText(text.vpa, W / 2, y, W - 120);
  if (text.amount) {
    y += 80;
    ctx.font = font(58, 700);
    ctx.fillText(text.amount, W / 2, y, W - 120);
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
  );
}
