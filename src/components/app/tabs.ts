/**
 * The phone app's bottom tabs (PUBLIC_APP build only). Every other screen is "pushed" on top of
 * a tab and has a back arrow instead of the tab bar.
 */
import { categoryById, type CategoryId, type Tool } from "../../data/tools";
import type { MessageKey } from "../../i18n/t";
import type { IconName } from "../icons";

export type TabId = "home" | "bills" | "gst" | "calc" | "more";

export const TABS: readonly { id: TabId; path: string; icon: IconName; label: MessageKey }[] = [
  { id: "home", path: "/", icon: "home", label: "app.tab.home" },
  { id: "bills", path: categoryById("documents").path, icon: "invoice", label: "app.tab.bills" },
  { id: "gst", path: categoryById("gst").path, icon: "percent", label: "app.tab.gst" },
  // "/tools" is "all tools" on the website; in the app it is the Calculators tab.
  { id: "calc", path: "/tools", icon: "calculator", label: "app.tab.calc" },
  { id: "more", path: "/more", icon: "menu", label: "app.tab.more" },
];

/** The catalog categories each list tab shows. */
export const TAB_CATEGORIES = {
  bills: ["documents"],
  gst: ["gst"],
  calc: ["business", "hr"],
} as const satisfies Partial<Record<TabId, readonly CategoryId[]>>;

/**
 * The GST tab in three short lists instead of one list of 15. Every live GST tool must be in
 * exactly one group (a test checks), or the app would not list it.
 */
export const GST_GROUPS: readonly { title: MessageKey; ids: readonly string[] }[] = [
  {
    title: "app.gst.calculate",
    ids: [
      "gst-calculator",
      "reverse-gst",
      "amount-in-words",
      "rate-comparison",
      "late-fee",
      "gst-interest",
    ],
  },
  {
    title: "app.gst.check",
    ids: [
      "gstin-validator",
      "hsn-finder",
      "einvoice-check",
      "irp-30-day",
      "eway-validity",
      "time-bar",
    ],
  },
  { title: "app.gst.returns", ids: ["due-dates", "gstr1-3b", "gstr2b-match"] },
];

export function tabPath(id: TabId): string {
  return TABS.find((t) => t.id === id)!.path;
}

/** The tab a tool is listed under: its back arrow leads there when there is no earlier screen. */
export function tabOf(tool: Tool): TabId {
  const tab = (["bills", "gst", "calc"] as const).find((id) =>
    (TAB_CATEGORIES[id] as readonly CategoryId[]).includes(tool.category),
  );
  return tab ?? "home";
}
