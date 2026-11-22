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
  // ---- Feedback form (Web3Forms) ----
  "FB-01": {
    cause: "PUBLIC_WEB3FORMS_KEY is empty in this build, so the form has nowhere to send.",
    fix: "Local: put the key in .env (not .env.example) and restart `astro dev`. Live: add it in Vercel → Settings → Environment Variables, then redeploy.",
  },
  "FB-02": {
    cause:
      "fetch() to api.web3forms.com threw (offline, DNS, ad-blocker or firewall blocking the request).",
    fix: "Usually the user's network. If many users report it, check whether an ad-blocker list started blocking web3forms.com.",
  },
  "FB-03": {
    cause:
      "Web3Forms answered 4xx or success:false: invalid/disabled access key, domain not allowed for this key, or the message flagged as spam.",
    fix: "Check the key in Web3Forms dashboard (is the form active? allowed domains include this site?). Console shows the provider's message.",
  },
  "FB-04": {
    cause:
      "Web3Forms answered 429 (rate limit / monthly quota of 250 used up) or 5xx (their outage).",
    fix: "Check status.web3forms.com and the monthly usage in the dashboard. If the quota is regularly hit, upgrade the plan or move to Cloudflare Worker + Resend.",
  },
  "FB-05": {
    cause: "Client-side cooldown (30 s) between messages, to stop double-sends and spam.",
    fix: "Expected behaviour. Change COOLDOWN_MS in FeedbackForm.tsx if needed.",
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
