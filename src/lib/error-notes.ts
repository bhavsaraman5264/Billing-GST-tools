/**
 * Developer notes for every error code in errors.ts: why it happens and what to check.
 * Used only by docs/ERRORS.md (scripts/errors-doc.ts) and tests, never by pages, so browsers
 * don't download them. Every code must have notes: the type below enforces it.
 */
import type { ErrorCode } from "./errors";

export interface ErrorNote {
  /** Why this happens. */
  cause: string;
  /** What to check or change. */
  fix: string;
}

export const ERROR_NOTES: Record<ErrorCode, ErrorNote> = {
  // ---- Feedback form (our server: D:\app-server, settings apps\gst; /report → Resend → support Gmail) ----
  "FB-01": {
    cause:
      "SERVER.url in src/config/site.ts is empty in this build, so the form has nowhere to send.",
    fix: "Deploy the server (D:\\app-server README: app.cmd → gst → deploy), put its https://….workers.dev address in SERVER.url (no trailing slash), then build and deploy the site and the app again.",
  },
  "FB-02": {
    cause:
      "fetch() to the server threw: offline, DNS, an ad-blocker or firewall blocking workers.dev, or a reply without CORS headers.",
    fix: "Usually the user's network. If many users report it, open the server URL + /report in a browser (405 means it is up) and check the CORS headers in the server's src/index.js (D:\\app-server).",
  },
  "FB-03": {
    cause:
      "The server answered 4xx other than 429: 400 = the report's format doesn't match the server's src/report.js (kind from reportKinds in apps/gst/wrangler.jsonc, version, text length), 413 = too big, 404 = wrong SERVER.url path.",
    fix: "Compare buildReport() in src/lib/feedback.ts with the server's src/report.js and apps/gst/wrangler.jsonc (D:\\app-server); run `npm test` there.",
  },
  "FB-04": {
    cause:
      'The server answered 429 (spam guard: more than 10 reports a minute from everyone together), 503 (Resend secrets not set, or the report came from the website while "web" is in pausedPlatforms in the server\'s apps/gst/wrangler.jsonc) or 502 (Resend refused: wrong key or the free 100 a day used up).',
    fix: "Check the secrets with `node scripts/app.mjs gst wrangler secret list` in D:\\app-server, and Resend → Emails/Logs for the reason.",
  },

  // ---- PDF download / share / print ----
  "PDF-01": {
    cause:
      "Fonts (/fonts/*.ttf) or the lazy PDF engine chunk failed to download (first use while offline or a flaky network).",
    fix: "Make sure public/fonts/*.ttf are deployed and served with 200. After one successful use the service worker caches them for offline use.",
  },
  "PDF-02": {
    cause:
      "renderDocumentPdf() threw: usually unusual input (a character missing from the fonts, a corrupt logo) or a bug in src/lib/pdf/render.ts.",
    fix: "Open the page with ?debug=1, reproduce, and read the [bt:pdf] / [bt:doc] errors. Bug reports include them under technical_details.",
  },
  "PDF-03": {
    cause:
      "navigator.share with files is not supported (most desktops, some browsers), so we fell back to download + WhatsApp link.",
    fix: "Expected on desktop. Nothing to fix.",
  },

  // ---- Logo / signature upload ----
  "IMG-01": {
    cause: "The file type is not image/png, image/jpeg or image/webp (e.g. PDF, HEIC from iPhone).",
    fix: "Expected. To support HEIC, convert it in the browser before fileToDataUrl().",
  },
  "IMG-02": {
    cause: "File is over MAX_INPUT_BYTES (2 MB) in islands/document/image.ts.",
    fix: "Expected. Raise the limit only if phones commonly produce bigger logos.",
  },
  "IMG-03": {
    cause: "The browser could not decode the image (corrupt file) or canvas is unavailable.",
    fix: "Ask for the file if it is reported often; check the [bt:doc] error in technical details.",
  },

  // ---- Saving on the device ----
  "STO-01": {
    cause:
      "localStorage.setItem threw: private mode, storage disabled, or quota full (~5 MB per site). Shown by autosave (SaveStatus), Save business details and Restore.",
    fix: "Logos are resized to ≤480 px and stored once (image:<id>, see stored-images.ts). The user can see sizes and delete items on /my-data. If reports continue, move images to IndexedDB.",
  },
  "STO-02": {
    cause:
      "parseBackup() in src/lib/backup.ts: not JSON, `app` is not billing-tools, fields missing, or the file is over MAX_BACKUP_BYTES (10 MB).",
    fix: "Expected for wrong files. If a real backup fails, compare it with makeBackup() (was the format changed without bumping BACKUP_VERSION?).",
  },
  "STO-03": {
    cause:
      "The backup's `version` is higher than BACKUP_VERSION: an old cached page (service worker) is reading a file made after a newer deploy.",
    fix: "Reloading loads the new version. If it keeps happening, check that the deploy that bumped BACKUP_VERSION also shipped the restore code.",
  },

  // ---- CSV reconciliation ----
  "CSV-01": {
    cause: "File over MAX_BYTES in PurchaseMatcher.tsx (protects phones from freezing).",
    fix: "Expected. Users can split the file by month.",
  },
  "CSV-02": {
    cause:
      "After column mapping, no row had a 15-character GSTIN and an invoice number (wrong sheet, wrong columns, or Excel saved with a title block).",
    fix: "Improve GUESS patterns in src/lib/reconcile.ts if a common export format is missed.",
  },

  // ---- Search ----
  "SRC-01": {
    cause: "/search/<locale>.json failed to download (offline on first visit, or not deployed).",
    fix: "Confirm dist/search/en.json and hi.json exist after build.",
  },
};
