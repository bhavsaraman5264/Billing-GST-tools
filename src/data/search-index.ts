import { ICONS } from "../components/icons";
import type { SearchItem } from "../components/islands/search-types";
import { localePath, type Locale } from "../i18n/t";
import { CATEGORIES, TOOLS } from "./tools";

/** Search entries for the command palette, in one language. Served as /search/<locale>.json. */
export function searchIndex(locale: Locale): SearchItem[] {
  return TOOLS.map((tool) => ({
    id: tool.id,
    name: tool.name[locale],
    description: tool.description[locale],
    href: localePath(locale, tool.path),
    icon: ICONS[tool.icon],
    live: tool.live,
    category: CATEGORIES.find((c) => c.id === tool.category)!.short[locale],
    // Search both languages so "chalan" or "चालान" both work.
    haystack: [tool.name.en, tool.name.hi, tool.description.en, tool.keywords]
      .join(" ")
      .toLowerCase(),
  }));
}
