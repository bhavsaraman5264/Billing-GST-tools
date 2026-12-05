/**
 * Props for islands that appear both on a website page and on a phone app screen, built in one
 * place so the two never drift apart.
 */
import type { FeedbackTool } from "../islands/FeedbackForm";
import { SERVER } from "../../config/site";
import { DOC_TOOL_IDS, TOOLS, toolById } from "../../data/tools";
import { DOC_TYPES, type DocType } from "../../lib/documents/types";
import { createT, getMessages, localePath, type Locale, type MessageKey } from "../../i18n/t";

/** Messages starting with `prefix`, without it (an island gets only the ones it shows). */
function messagesFor(locale: Locale, prefix: string, skip?: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(getMessages(locale))
      .filter(([k]) => k.startsWith(prefix) && !(skip && k.startsWith(skip)))
      .map(([k, v]) => [k.slice(prefix.length), v]),
  );
}

/** DataManager on /my-data: the "data.*" messages (not the FAQ) and the document names. */
export function dataManagerProps(locale: Locale) {
  const docNames = Object.fromEntries(
    DOC_TYPES.map((type) => [type, toolById(DOC_TOOL_IDS[type]).name[locale]]),
  ) as Record<DocType, string>;
  return {
    locale,
    ui: messagesFor(locale, "data.", "data.faq."),
    docNames,
    invoiceHref: localePath(locale, toolById(DOC_TOOL_IDS.invoice).path),
  };
}

/** The questions and answers shown with /my-data. */
export function dataFaq(locale: Locale): { q: string; a: string }[] {
  const t = createT(locale);
  return [1, 2, 3, 4, 5].map((i) => ({
    q: t(`data.faq.q${i}` as MessageKey),
    a: t(`data.faq.a${i}` as MessageKey),
  }));
}

/** FeedbackForm on /feedback: every live tool, so new tools appear as they are launched. */
export function feedbackFormProps(locale: Locale) {
  const tools: FeedbackTool[] = TOOLS.filter((x) => x.live)
    .map((x) => ({
      id: x.id,
      name: x.name[locale],
      en: x.name.en,
      href: localePath(locale, x.path),
      haystack: [x.name.en, x.name.hi, x.description.en, x.keywords].join(" ").toLowerCase(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale === "hi" ? "hi" : "en"));
  return {
    locale,
    ui: messagesFor(locale, "feedback."),
    tools,
    endpoint: SERVER.url ? `${SERVER.url}/report` : "",
  };
}
