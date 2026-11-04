/**
 * Feedback form logic (pure). The form posts to Web3Forms, which emails the site owner.
 * This is the only place the site sends user-typed text to a third party.
 */

export const FEEDBACK_TYPES = ["tool", "bug"] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 3000;
export const TOOL_NAME_MIN = 3;
export const TOOL_NAME_MAX = 120;

export interface FeedbackInput {
  type: FeedbackType;
  /** Tool request: the tool the user wants, in their own words. */
  toolName: string;
  /** Bug: catalog id of the tool with the problem, or "" for the website in general. */
  toolId: string;
  /** Required for bugs, optional for tool requests. */
  message: string;
  /** Optional address for a reply. */
  email: string;
  /** Honeypot: real people never fill this hidden field. */
  botcheck: string;
}

export type FeedbackError = "toolName" | "messageShort" | "messageLong" | "email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  if (input.email.trim() && !EMAIL_RE.test(input.email.trim())) errors.push("email");
  return errors;
}

export interface FeedbackContext {
  accessKey: string;
  /** English name of the selected tool (bugs only), for the subject line. */
  toolName: string;
  page: string;
  locale: string;
  userAgent: string;
  siteName: string;
}

/** Body for POST https://api.web3forms.com/submit */
export function buildPayload(input: FeedbackInput, ctx: FeedbackContext): Record<string, string> {
  const isTool = input.type === "tool";
  const subject = isTool
    ? `[Tool request] ${input.toolName.trim()}`
    : `[Bug] ${ctx.toolName || "Website"}`;
  const payload: Record<string, string> = {
    access_key: ctx.accessKey,
    subject: `${subject} · ${ctx.siteName}`,
    from_name: ctx.siteName,
    type: isTool ? "Tool request" : "Bug",
    tool: isTool ? input.toolName.trim() : ctx.toolName || "Website in general",
    message: input.message.trim() || "—",
    page: ctx.page,
    language: ctx.locale,
    browser: ctx.userAgent.slice(0, 300),
    botcheck: input.botcheck,
  };
  const email = input.email.trim();
  if (email) {
    payload.email = email; // Web3Forms uses this as the reply-to address
    payload.reply_email = email;
  }
  return payload;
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
