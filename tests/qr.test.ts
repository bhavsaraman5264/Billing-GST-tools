import { describe, expect, it } from "vitest";
import { qrPath, qrRuns, type QrMatrix } from "../src/lib/qr";

/** Matrix from rows of "#" (dark) and "." (light). */
const matrix = (rows: string[]): QrMatrix => ({
  size: rows.length,
  get: (r, c) => rows[r]![c] === "#",
});

describe("QR drawing", () => {
  const m = matrix(["##.", ".#.", "###"]);

  it("merges dark modules in a row into runs", () => {
    expect(qrRuns(m)).toEqual([
      [0, 0, 2],
      [1, 1, 1],
      [2, 0, 3],
    ]);
  });

  it("draws one rectangle per run, shifted by the quiet zone", () => {
    expect(qrPath(m)).toBe("M0 0h2v1h-2zM1 1h1v1h-1zM0 2h3v1h-3z");
    expect(qrPath(matrix(["#"]), 2)).toBe("M2 2h1v1h-1z");
    expect(qrPath(matrix(["..", ".."]))).toBe("");
  });

  it("works with the real qrcode library", async () => {
    const QRCode = await import("qrcode");
    const { modules } = QRCode.create("upi://pay?pa=shop@okaxis&pn=Shop&cu=INR", {
      errorCorrectionLevel: "M",
    });
    expect(modules.size).toBeGreaterThanOrEqual(21);
    // Every run is inside the matrix and the three finder squares are dark at their corners.
    for (const [r, c, n] of qrRuns(modules)) {
      expect(r).toBeLessThan(modules.size);
      expect(c + n).toBeLessThanOrEqual(modules.size);
    }
    expect(Boolean(modules.get(0, 0))).toBe(true);
    expect(Boolean(modules.get(0, modules.size - 1))).toBe(true);
    expect(Boolean(modules.get(modules.size - 1, 0))).toBe(true);
  });
});
