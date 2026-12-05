import en from "./en.json";
import hi from "./hi.json";
import appEn from "./app-en.json";
import appHi from "./app-hi.json";
import type { Locale } from "../lib/words";

export type { Locale };
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

// `satisfies` makes the build fail if hi.json is missing a key that en.json has.
const DICTIONARIES = { en, hi: hi satisfies Messages } as const;

/**
 * Phone-app wording ("this app, on this phone" instead of "this browser") for the few texts
 * that differ. Used only in the PUBLIC_APP build; `satisfies` keeps the keys real.
 */
const APP_WORDING = {
  en: appEn satisfies Partial<Messages>,
  hi: appHi satisfies Partial<Messages>,
} as const;

export const LOCALES: readonly Locale[] = ["en", "hi"];

export function getMessages(locale: Locale): Messages {
  if (import.meta.env.PUBLIC_APP === "1")
    return { ...DICTIONARIES[locale], ...APP_WORDING[locale] };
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

/**
 * Path for a page in a locale: localePath("hi", "/gst-calculator") → "/hi/gst-calculator".
 * The phone app build (PUBLIC_APP) adds ".html": the app's file server finds a page only by its
 * file name, and opens the home page for any path without one.
 */
export function localePath(locale: Locale, path: string): string {
  const p = locale === "en" ? path : path === "/" ? "/hi" : `/hi${path}`;
  return import.meta.env.PUBLIC_APP === "1" && p !== "/" ? `${p}.html` : p;
}

/** Locale from a URL path. */
export function localeFromPath(pathname: string): Locale {
  return pathname === "/hi" || pathname === "/hi.html" || pathname.startsWith("/hi/") ? "hi" : "en";
}
