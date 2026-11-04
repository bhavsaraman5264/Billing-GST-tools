import type { IconName } from "../icons";

export interface SearchItem {
  id: string;
  name: string;
  description: string;
  href: string;
  icon: IconName;
  live: boolean;
  category: string;
  /** Lowercased text to match against (both languages + keywords). */
  haystack: string;
}

export const SEARCH_KEYS = [
  "search.placeholder",
  "search.label",
  "search.empty",
  "search.soon",
  "search.close",
  "search.hintMove",
  "search.hintOpen",
  "search.hintClose",
  "search.request",
] as const;

export type SearchKey = (typeof SEARCH_KEYS)[number];

/** Every word typed must appear somewhere in the item. Live tools rank first. */
export function filterItems(items: readonly SearchItem[], query: string): SearchItem[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = words.length
    ? items.filter((item) =>
        words.every((w) => item.haystack.includes(w) || item.name.toLowerCase().includes(w)),
      )
    : [...items];
  return matches.sort((a, b) => Number(b.live) - Number(a.live));
}
