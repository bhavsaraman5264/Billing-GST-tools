/**
 * Drawing a QR code from its module matrix (from `QRCode.create(text).modules` of the qrcode
 * package), so pages can show it as plain SVG or paint it on a canvas without HTML strings.
 */

export interface QrMatrix {
  size: number;
  get(row: number, col: number): number | boolean;
}

/** Runs of dark modules per row: [row, startCol, length]. */
export function qrRuns(m: QrMatrix): [number, number, number][] {
  const runs: [number, number, number][] = [];
  for (let r = 0; r < m.size; r++) {
    let c = 0;
    while (c < m.size) {
      if (!m.get(r, c)) {
        c++;
        continue;
      }
      let end = c;
      while (end < m.size && m.get(r, end)) end++;
      runs.push([r, c, end - c]);
      c = end;
    }
  }
  return runs;
}

/** SVG path of the dark modules, 1 unit per module, shifted by `margin` (quiet zone). */
export function qrPath(m: QrMatrix, margin = 0): string {
  return qrRuns(m)
    .map(([r, c, n]) => `M${c + margin} ${r + margin}h${n}v1h-${n}z`)
    .join("");
}
