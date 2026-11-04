/**
 * Error codes: the single list of things that can go wrong for a user.
 *
 * Users see a short, friendly message plus the code, e.g. "Our message service is not
 * responding. Please try again later. (FB-04)". When a user reports a code, or you see it in
 * the console / a bug report's technical details, look it up here: `cause` says why it happens
 * and `fix` says what to check. docs/ERRORS.md is generated from this file
 * (npx vite-node scripts/gen-errors-doc.ts).
 *
 * Rules: never show raw technical errors to users; add new codes here, not inline strings.
 */
import type { Locale } from "./words";

export interface ErrorInfo {
  /** Who is at fault, so the user knows whether to retry: "us" (provider/site) or "you" (input/device). */
  side: "provider" | "network" | "input" | "device" | "site";
  en: string;
  hi: string;
  /** Developer notes: why this happens. */
  cause: string;
  /** Developer notes: what to check or change. */
  fix: string;
}

export const ERRORS = {
  // ---- Feedback form (Web3Forms) ----
  "FB-01": {
    side: "site",
    en: "Messages can't be sent right now. Please try again later.",
    hi: "अभी संदेश नहीं भेजा जा सकता। कृपया थोड़ी देर बाद कोशिश करें।",
    cause: "PUBLIC_WEB3FORMS_KEY is empty in this build, so the form has nowhere to send.",
    fix: "Local: put the key in .env (not .env.example) and restart `astro dev`. Live: add it in Vercel → Settings → Environment Variables, then redeploy.",
  },
  "FB-02": {
    side: "network",
    en: "No internet connection. Check your network and try again.",
    hi: "इंटरनेट कनेक्शन नहीं है। नेटवर्क जाँचें और फिर कोशिश करें।",
    cause:
      "fetch() to api.web3forms.com threw (offline, DNS, ad-blocker or firewall blocking the request).",
    fix: "Usually the user's network. If many users report it, check whether an ad-blocker list started blocking web3forms.com.",
  },
  "FB-03": {
    side: "provider",
    en: "Our message service didn't accept this message. Please try again later.",
    hi: "हमारी संदेश सेवा ने यह संदेश स्वीकार नहीं किया। कृपया बाद में कोशिश करें।",
    cause:
      "Web3Forms answered 4xx or success:false: invalid/disabled access key, domain not allowed for this key, or the message flagged as spam.",
    fix: "Check the key in Web3Forms dashboard (is the form active? allowed domains include this site?). Console shows the provider's message.",
  },
  "FB-04": {
    side: "provider",
    en: "Our message service is busy right now. Please try again in a few minutes.",
    hi: "हमारी संदेश सेवा अभी व्यस्त है। कुछ मिनट बाद फिर कोशिश करें।",
    cause:
      "Web3Forms answered 429 (rate limit / monthly quota of 250 used up) or 5xx (their outage).",
    fix: "Check status.web3forms.com and the monthly usage in the dashboard. If the quota is regularly hit, upgrade the plan or move to Cloudflare Worker + Resend.",
  },
  "FB-05": {
    side: "input",
    en: "Please wait a few seconds before sending again.",
    hi: "दोबारा भेजने से पहले कुछ सेकंड रुकें।",
    cause: "Client-side cooldown (30 s) between messages, to stop double-sends and spam.",
    fix: "Expected behaviour. Change COOLDOWN_MS in FeedbackForm.tsx if needed.",
  },

  // ---- PDF download / share / print ----
  "PDF-01": {
    side: "network",
    en: "Couldn't load what's needed to make the PDF. Check your internet and try again.",
    hi: "PDF बनाने के लिए ज़रूरी फ़ाइलें लोड नहीं हुईं। इंटरनेट जाँचें और फिर कोशिश करें।",
    cause:
      "Fonts (/fonts/*.ttf) or the lazy PDF engine chunk failed to download (first use while offline or a flaky network).",
    fix: "Make sure public/fonts/*.ttf are deployed and served with 200. After one successful use the service worker caches them for offline use.",
  },
  "PDF-02": {
    side: "site",
    en: "Something went wrong while making the PDF. Please try again. If it keeps happening, report it.",
    hi: "PDF बनाते समय कुछ गड़बड़ हुई। फिर कोशिश करें। बार-बार हो तो हमें बताएँ।",
    cause:
      "renderDocumentPdf() threw: usually unusual input (a character missing from the fonts, a corrupt logo) or a bug in src/lib/pdf/render.ts.",
    fix: "Open the page with ?debug=1, reproduce, and read the [bt:pdf] / [bt:doc] errors. Bug reports include them under technical_details.",
  },
  "PDF-03": {
    side: "device",
    en: "Sharing isn't available on this device. The PDF was downloaded instead.",
    hi: "इस डिवाइस पर शेयर नहीं हो सकता। PDF डाउनलोड कर दिया गया है।",
    cause:
      "navigator.share with files is not supported (most desktops, some browsers), so we fell back to download + WhatsApp link.",
    fix: "Expected on desktop. Nothing to fix.",
  },

  // ---- Logo / signature upload ----
  "IMG-01": {
    side: "input",
    en: "Please choose a PNG or JPG image.",
    hi: "कृपया PNG या JPG फ़ोटो चुनें।",
    cause: "The file type is not image/png, image/jpeg or image/webp (e.g. PDF, HEIC from iPhone).",
    fix: "Expected. To support HEIC, convert it in the browser before fileToDataUrl().",
  },
  "IMG-02": {
    side: "input",
    en: "This image is too large. Please use one under 2 MB.",
    hi: "फ़ोटो बहुत बड़ी है। 2 MB से छोटी फ़ोटो लगाएँ।",
    cause: "File is over MAX_INPUT_BYTES (2 MB) in islands/document/image.ts.",
    fix: "Expected. Raise the limit only if phones commonly produce bigger logos.",
  },
  "IMG-03": {
    side: "input",
    en: "Couldn't open this image. Please try another file.",
    hi: "यह फ़ोटो खुल नहीं पाई। कोई दूसरी फ़ाइल आज़माएँ।",
    cause: "The browser could not decode the image (corrupt file) or canvas is unavailable.",
    fix: "Ask for the file if it is reported often; check the [bt:doc] error in technical details.",
  },

  // ---- Saving on the device ----
  "STO-01": {
    side: "device",
    en: "Couldn't save on this device (storage is full or blocked). Your work is still on screen; download it before closing.",
    hi: "इस डिवाइस पर सेव नहीं हो सका (स्टोरेज भरा है या बंद है)। काम स्क्रीन पर है; बंद करने से पहले डाउनलोड कर लें।",
    cause:
      "localStorage.setItem threw: private mode, storage disabled, or quota full (often large logos in drafts).",
    fix: "Logos are already resized to ≤480 px; if reports continue, store images in IndexedDB instead of localStorage.",
  },

  // ---- CSV reconciliation ----
  "CSV-01": {
    side: "input",
    en: "This file is too large. Please use a CSV under 15 MB.",
    hi: "फ़ाइल बहुत बड़ी है। 15 MB से छोटी CSV फ़ाइल लगाएँ।",
    cause: "File over MAX_BYTES in PurchaseMatcher.tsx (protects phones from freezing).",
    fix: "Expected. Users can split the file by month.",
  },
  "CSV-02": {
    side: "input",
    en: "We couldn't find invoice rows in this file. Check that the right columns are selected.",
    hi: "इस फ़ाइल में इनवॉइस की लाइनें नहीं मिलीं। जाँचें कि सही कॉलम चुने हैं।",
    cause:
      "After column mapping, no row had a 15-character GSTIN and an invoice number (wrong sheet, wrong columns, or Excel saved with a title block).",
    fix: "Improve GUESS patterns in src/lib/reconcile.ts if a common export format is missed.",
  },

  // ---- Search ----
  "SRC-01": {
    side: "network",
    en: "Search couldn't load. Check your internet and try again.",
    hi: "सर्च लोड नहीं हुआ। इंटरनेट जाँचें और फिर कोशिश करें।",
    cause: "/search/<locale>.json failed to download (offline on first visit, or not deployed).",
    fix: "Confirm dist/search/en.json and hi.json exist after build.",
  },
} as const satisfies Record<string, ErrorInfo>;

export type ErrorCode = keyof typeof ERRORS;

/** An error with a known code; anything else is treated as a site bug by `toAppError`. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly detail?: unknown,
  ) {
    super(`${code}: ${ERRORS[code].cause}`);
    this.name = "AppError";
  }
}

/** Wraps any thrown value: keeps AppError codes, maps everything else to `fallback`. */
export function toAppError(e: unknown, fallback: ErrorCode): AppError {
  return e instanceof AppError ? e : new AppError(fallback, e);
}

/** Friendly text for users, with the code at the end: "… (FB-04)". */
export function userMessage(code: ErrorCode, locale: Locale): string {
  return `${ERRORS[code][locale]} (${code})`;
}
