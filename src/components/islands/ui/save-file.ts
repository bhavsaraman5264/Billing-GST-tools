/**
 * Saves a file the user asked for (PDF, CSV, QR card, calendar, backup). On the website the
 * browser downloads it. In the phone app (PUBLIC_APP build) a WebView cannot download, so the
 * phone's share sheet opens instead (save to Files or Drive, send on WhatsApp, print).
 *
 * Check `import.meta.env.PUBLIC_APP` directly at each branch (not through an exported constant):
 * only then does the website build drop the app chunk.
 */
export function saveFile(blob: Blob, name: string): void {
  if (import.meta.env.PUBLIC_APP === "1") {
    void import("../app/native-file").then((m) => m.saveToPhone(blob, name));
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
