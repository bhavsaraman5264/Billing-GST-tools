/**
 * Error codes: the single list of things that can go wrong for a user.
 *
 * Users see a short, friendly message plus the code, e.g. "Our message service is not
 * responding. Please try again later. (FB-04)". When a user reports a code, or you see it in
 * the console / a bug report's technical details, look it up in docs/ERRORS.md: why it happens
 * and what to check are in error-notes.ts (kept out of this file so browsers never download
 * them). Regenerate the doc with: npx vite-node scripts/gen-errors-doc.ts
 *
 * Rules: never show raw technical errors to users; add new codes here (and their notes in
 * error-notes.ts, which the type checker enforces), not inline strings.
 */
import type { Locale } from "./words";

export interface ErrorInfo {
  /** Who is at fault, so the user knows whether to retry: "us" (provider/site) or "you" (input/device). */
  side: "provider" | "network" | "input" | "device" | "site";
  en: string;
  hi: string;
}

export const ERRORS = {
  // ---- Feedback form (Web3Forms) ----
  "FB-01": {
    side: "site",
    en: "Messages can't be sent right now. Please try again later.",
    hi: "अभी संदेश नहीं भेजा जा सकता। कृपया थोड़ी देर बाद कोशिश करें।",
  },
  "FB-02": {
    side: "network",
    en: "No internet connection. Check your network and try again.",
    hi: "इंटरनेट कनेक्शन नहीं है। नेटवर्क जाँचें और फिर कोशिश करें।",
  },
  "FB-03": {
    side: "provider",
    en: "Our message service didn't accept this message. Please try again later.",
    hi: "हमारी संदेश सेवा ने यह संदेश स्वीकार नहीं किया। कृपया बाद में कोशिश करें।",
  },
  "FB-04": {
    side: "provider",
    en: "Our message service is busy right now. Please try again in a few minutes.",
    hi: "हमारी संदेश सेवा अभी व्यस्त है। कुछ मिनट बाद फिर कोशिश करें।",
  },
  "FB-05": {
    side: "input",
    en: "Please wait a few seconds before sending again.",
    hi: "दोबारा भेजने से पहले कुछ सेकंड रुकें।",
  },

  // ---- PDF download / share / print ----
  "PDF-01": {
    side: "network",
    en: "Couldn't load what's needed to make the PDF. Check your internet and try again.",
    hi: "PDF बनाने के लिए ज़रूरी फ़ाइलें लोड नहीं हुईं। इंटरनेट जाँचें और फिर कोशिश करें।",
  },
  "PDF-02": {
    side: "site",
    en: "Something went wrong while making the PDF. Please try again. If it keeps happening, report it.",
    hi: "PDF बनाते समय कुछ गड़बड़ हुई। फिर कोशिश करें। बार-बार हो तो हमें बताएँ।",
  },
  "PDF-03": {
    side: "device",
    en: "Sharing isn't available on this device. The PDF was downloaded instead.",
    hi: "इस डिवाइस पर शेयर नहीं हो सकता। PDF डाउनलोड कर दिया गया है।",
  },

  // ---- Logo / signature upload ----
  "IMG-01": {
    side: "input",
    en: "Please choose a PNG or JPG image.",
    hi: "कृपया PNG या JPG फ़ोटो चुनें।",
  },
  "IMG-02": {
    side: "input",
    en: "This image is too large. Please use one under 2 MB.",
    hi: "फ़ोटो बहुत बड़ी है। 2 MB से छोटी फ़ोटो लगाएँ।",
  },
  "IMG-03": {
    side: "input",
    en: "Couldn't open this image. Please try another file.",
    hi: "यह फ़ोटो खुल नहीं पाई। कोई दूसरी फ़ाइल आज़माएँ।",
  },

  // ---- Saving on the device ----
  "STO-01": {
    side: "device",
    en: "Couldn't save on this device (storage is full or blocked). Your work is still on screen; download it before closing.",
    hi: "इस डिवाइस पर सेव नहीं हो सका (स्टोरेज भरा है या बंद है)। काम स्क्रीन पर है; बंद करने से पहले डाउनलोड कर लें।",
  },
  "STO-02": {
    side: "input",
    en: "This file is not a Billing Tools backup. Choose the .json file you downloaded from the “Your data” page.",
    hi: "यह Billing Tools का बैकअप नहीं है। “आपका डेटा” पेज से डाउनलोड की हुई .json फ़ाइल चुनें।",
  },
  "STO-03": {
    side: "site",
    en: "This backup was made by a newer version of the site. Reload the page and try again.",
    hi: "यह बैकअप साइट के नए वर्ज़न से बना है। पेज रीलोड करके फिर कोशिश करें।",
  },

  // ---- CSV reconciliation ----
  "CSV-01": {
    side: "input",
    en: "This file is too large. Please use a CSV under 15 MB.",
    hi: "फ़ाइल बहुत बड़ी है। 15 MB से छोटी CSV फ़ाइल लगाएँ।",
  },
  "CSV-02": {
    side: "input",
    en: "We couldn't find invoice rows in this file. Check that the right columns are selected.",
    hi: "इस फ़ाइल में इनवॉइस की लाइनें नहीं मिलीं। जाँचें कि सही कॉलम चुने हैं।",
  },

  // ---- Search ----
  "SRC-01": {
    side: "network",
    en: "Search couldn't load. Check your internet and try again.",
    hi: "सर्च लोड नहीं हुआ। इंटरनेट जाँचें और फिर कोशिश करें।",
  },
} as const satisfies Record<string, ErrorInfo>;

export type ErrorCode = keyof typeof ERRORS;

/** An error with a known code; anything else is treated as a site bug by `toAppError`. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly detail?: unknown,
  ) {
    super(code);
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
