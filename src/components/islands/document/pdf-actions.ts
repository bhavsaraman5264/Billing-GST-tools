/**
 * Browser side of PDF output: loads fonts and the renderer on first use (lazy chunk),
 * then downloads, shares or prints the result.
 */
import { calcTotals } from "../../../lib/documents/calc";
import type { DocumentData, OutputOptions } from "../../../lib/documents/types";
import type { FontBytes } from "../../../lib/pdf/render";
import { logger } from "../../../lib/log";
import { AppError, toAppError } from "../../../lib/errors";
import { saveFile } from "../ui/save-file";

const log = logger("pdf");

let fontsPromise: Promise<FontBytes> | null = null;

export function loadFonts(): Promise<FontBytes> {
  if (!fontsPromise) {
    const get = (name: string) =>
      fetch(`/fonts/${name}`).then((r) => {
        if (!r.ok) throw new AppError("PDF-01", `font ${name} HTTP ${r.status}`);
        return r.arrayBuffer();
      });
    fontsPromise = Promise.all([
      get("NotoSans-Regular.ttf"),
      get("NotoSans-Bold.ttf"),
      get("NotoSansDevanagari-Regular.ttf"),
      get("NotoSansDevanagari-Bold.ttf"),
    ])
      .then(([latin, latinBold, deva, devaBold]) => ({ latin, latinBold, deva, devaBold }))
      .catch((e) => Promise.reject(toAppError(e, "PDF-01")));
    fontsPromise.catch((e) => {
      log.error("font load failed", e);
      fontsPromise = null; // allow a retry after a network error
    });
  }
  return fontsPromise;
}

/** Start loading the renderer and fonts early (e.g. when the user hovers the button). */
export function prefetchPdf(): void {
  void import("../../../lib/pdf/render");
  void loadFonts();
}

export async function makePdf(doc: DocumentData, options: OutputOptions): Promise<Blob> {
  const done = log.time(`make ${doc.type} ${options.paper} ×${options.copies.length}`);
  const [{ renderDocumentPdf }, fonts] = await Promise.all([
    import("../../../lib/pdf/render").catch((e) => Promise.reject(new AppError("PDF-01", e))),
    loadFonts(),
  ]);
  const bytes = await renderDocumentPdf({ doc, totals: calcTotals(doc), options, fonts }).catch(
    (e) => Promise.reject(toAppError(e, "PDF-02")),
  );
  done();
  log.debug("pdf bytes", bytes.length, "items", doc.items.length);
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

export function pdfFileName(doc: DocumentData): string {
  const base = `${doc.type.replace(/_/g, "-")}-${doc.number || doc.date}`;
  return `${base.replace(/[^\w.-]+/g, "-")}.pdf`;
}

export { saveFile as downloadBlob } from "../ui/save-file";

/**
 * Shares the PDF through the phone's share sheet (WhatsApp, email…). Falls back to downloading
 * the file and opening WhatsApp with a text message. Returns how it was shared.
 */
export async function sharePdf(
  blob: Blob,
  name: string,
  text: string,
): Promise<"shared" | "fallback" | "cancelled"> {
  if (import.meta.env.PUBLIC_APP === "1") {
    const { shareFile } = await import("../app/native-file");
    return shareFile(blob, name, text);
  }
  const file = new File([blob], name, { type: "application/pdf" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return "cancelled";
      log.warn("share failed, using fallback", e);
    }
  }
  saveFile(blob, name);
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  return "fallback";
}

/**
 * Prints through a hidden iframe on desktop; opens the PDF in a new tab where that is not
 * supported. The phone app cannot print from its WebView: the share sheet has the phone's
 * Print option and PDF viewers.
 */
export function printPdf(blob: Blob, name: string): void {
  if (import.meta.env.PUBLIC_APP === "1") {
    saveFile(blob, name);
    return;
  }
  const url = URL.createObjectURL(blob);
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (mobile) {
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return;
  }
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.src = url;
  frame.onload = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } catch {
      window.open(url, "_blank", "noopener");
    }
    setTimeout(() => {
      frame.remove();
      URL.revokeObjectURL(url);
    }, 60_000);
  };
  document.body.append(frame);
}
