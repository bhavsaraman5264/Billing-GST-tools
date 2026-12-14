/**
 * Feedback form logic (pure). The form posts to our own server (SERVER.url + "/report", see
 * D:\app-server, settings apps\gst), which emails it to support. No name or email is asked. This is the
 * only place the site sends user-typed text off the device.
 */

export const FEEDBACK_TYPES = ["tool", "bug"] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 3000;
export const TOOL_NAME_MIN = 3;
export const TOOL_NAME_MAX = 120;
/** Technical details (recent errors) attached to a bug report, at most. */
export const LOGS_MAX = 4000;

export interface FeedbackInput {
  type: FeedbackType;
  /** Tool request: the tool the user wants, in their own words. */
  toolName: string;
  /** Bug: catalog id of the tool with the problem, or "" for the website in general. */
  toolId: string;
  /** Required for bugs, optional for tool requests. */
  message: string;
  /** Honeypot: real people never fill this hidden field. */
  botcheck: string;
}

export type FeedbackError = "toolName" | "messageShort" | "messageLong";

export function validateFeedback(input: FeedbackInput): FeedbackError[] {
  const errors: FeedbackError[] = [];
  const msg = input.message.trim();
  if (input.type === "tool") {
    const name = input.toolName.trim();
    if (name.length < TOOL_NAME_MIN || name.length > TOOL_NAME_MAX) errors.push("toolName");
  } else if (msg.length < MESSAGE_MIN) {
    errors.push("messageShort");
  }
  if (msg.length > MESSAGE_MAX) errors.push("messageLong");
  return errors;
}

export interface FeedbackContext {
  /** English name of the selected tool (bugs only), for the subject line. */
  toolName: string;
  page: string;
  locale: string;
  userAgent: string;
  /** Phone app or website, and the app's version ("web" on the website). */
  source: "app" | "web";
  version: string;
  /** Recent errors on this device, only when the user ticked the box. */
  logs?: string;
}

/** What the server takes: kind, app or website, version, and the mail text (first line = subject). */
export interface FeedbackReport {
  k: FeedbackType;
  s: "app" | "web";
  v: string;
  b: string;
}

/**
 * Body for POST SERVER.url + "/report": the short email that reaches support, always in English,
 * in the same shape as the Docvue app's reports. The first line is the subject (the server adds
 * " · v<version>"). Short labelled lines, no column padding: Gmail shows plain text in a
 * proportional font. [now] is when it is sent (a parameter so tests are fixed).
 */
export function buildReport(
  input: FeedbackInput,
  ctx: FeedbackContext,
  now: number = Date.now(),
): FeedbackReport {
  const isTool = input.type === "tool";
  const app = ctx.source === "app";
  const version = ctx.version.replace(/[^0-9A-Za-z.-]/g, "").slice(0, 20) || "0";
  const message = input.message.trim();
  const lines = [
    isTool
      ? `Billing Tools new tool request: ${input.toolName.trim()}`
      : `Billing Tools problem: ${ctx.toolName || (app ? "the app in general" : "the website in general")}`,
    "",
    message ? `Message: ${message}` : "No message from the user.",
    "",
    `${app ? `Version ${version}` : "Website"} · ${LANGUAGES[ctx.locale] ?? ctx.locale}`,
    deviceOf(ctx.userAgent),
    `Screen: ${screenOf(ctx.page)}`,
    `Sent ${sentAt(now)}`,
  ];
  const logs = isTool ? "" : (ctx.logs ?? "").trim();
  if (logs) lines.push("", "Recent warnings and errors in the app:", logs.slice(0, LOGS_MAX));
  return { k: input.type, s: ctx.source, v: version, b: lines.join("\n") };
}

const LANGUAGES: Record<string, string> = { en: "English", hi: "Hindi" };

/** "5 Dec 2026, 6:40 pm IST". */
function sentAt(now: number): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  return `${time} IST`;
}

/**
 * "24095PCADI · Android 16" from an Android user agent (like Docvue's "<model> · Android <n>");
 * other devices get the user agent itself, cut short. The model is the phone's, not a person's.
 */
export function deviceOf(userAgent: string): string {
  const android = /Android ([\d.]+);\s*([^;)]*?)(?:\s+Build\/[^;)]*)?(?:;|\))/.exec(userAgent);
  if (android) {
    const model = android[2]!.trim();
    const known = model && model !== "K" && model !== "wv";
    return known ? `${model} · Android ${android[1]}` : `Android ${android[1]}`;
  }
  return userAgent.slice(0, 200) || "—";
}

/** Path of the screen ("/hi/gst-invoice"), without the app's file origin or ".html". */
export function screenOf(page: string): string {
  try {
    const url = new URL(page);
    return url.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
  } catch {
    return page.slice(0, 200) || "—";
  }
}

export interface MatchableTool {
  id: string;
  name: string;
  /** Lowercased text in both languages plus keywords. */
  haystack: string;
}

/**
 * Existing tools that look like what the user is typing, so they can open it right away
 * instead of requesting it. Needs at least one word of 3+ letters.
 */
export function similarTools<T extends MatchableTool>(
  query: string,
  tools: readonly T[],
  limit = 3,
): T[] {
  const words = query
    .toLowerCase()
    // \p{M} keeps Devanagari vowel signs (ा ि े …) inside words, so "चालान" stays one word.
    .split(/[^\p{L}\p{M}\p{N}%]+/u)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  if (words.length === 0) return [];
  return tools
    .map((t) => ({ t, score: words.filter((w) => t.haystack.includes(w)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}

const STOP_WORDS = new Set([
  "tool",
  "generator",
  "maker",
  "calculator",
  "online",
  "free",
  "the",
  "for",
  "and",
  "with",
  "format",
]);
