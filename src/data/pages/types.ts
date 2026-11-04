import type { Locale } from "../../lib/words";

/** Copy for one tool page in one language. */
export interface ToolPageContent {
  /** <title>, ~60 characters, main keyword first. */
  title: string;
  /** Meta description, ~150 characters. */
  description: string;
  h1: string;
  lead: string;
  howTo: string[];
  glance: { input: string; output: string; limits?: string };
  limitations: string[];
  faq: { q: string; a: string }[];
}

export type LocalizedPage = Record<Locale, ToolPageContent>;
