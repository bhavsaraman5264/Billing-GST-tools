import en from "./en.json";
import hi from "./hi.json";
import type { Locale } from "../lib/words";

export type { Locale };
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

// `satisfies` makes the build fail if hi.json is missing a key that en.json has.
const DICTIONARIES = { en, hi: hi satisfies Messages } as const;

export const LOCALES: readonly Locale[] = ["en", "hi"];

export function getMessages(locale: Locale): Messages {
  return DICTIONARIES[locale];
}

/** Translator bound to a locale: `const t = createT("hi"); t("home.h1")`. */
export function createT(locale: Locale) {
  const messages = getMessages(locale);
  return (key: MessageKey): string => messages[key];
}

/** Picks a subset of messages to pass to an island, so it never bundles both dictionaries. */
export function pickMessages<K extends MessageKey>(
  locale: Locale,
  keys: readonly K[],
): Record<K, string> {
  const messages = getMessages(locale);
  return Object.fromEntries(keys.map((k) => [k, messages[k]])) as Record<K, string>;
}

/** Path for a page in a locale: localePath("hi", "/gst-calculator") → "/hi/gst-calculator". */
export function localePath(locale: Locale, path: string): string {
  if (locale === "en") return path;
  return path === "/" ? "/hi" : `/hi${path}`;
}

/** Locale from a URL path. */
export function localeFromPath(pathname: string): Locale {
  return pathname === "/hi" || pathname.startsWith("/hi/") ? "hi" : "en";
}
