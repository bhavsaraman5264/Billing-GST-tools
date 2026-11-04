import { AppError } from "../../../lib/errors";

const MAX_INPUT_BYTES = 2 * 1024 * 1024;

/**
 * Reads an image file and returns a small data URL (longest side ≤ maxSide).
 * PNG keeps transparency (signatures, logos); everything else becomes JPEG.
 */
export async function fileToDataUrl(file: File, maxSide = 480): Promise<string> {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) throw new AppError("IMG-01");
  if (file.size > MAX_INPUT_BYTES) throw new AppError("IMG-02");

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new AppError("IMG-03"));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new AppError("IMG-03");
    ctx.drawImage(img, 0, 0, w, h);
    return file.type === "image/png"
      ? canvas.toDataURL("image/png")
      : canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
