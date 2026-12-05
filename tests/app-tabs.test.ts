/** Phone app tabs: every tool people can see must be listed under exactly one tab. */
import { describe, expect, it } from "vitest";
import { GST_GROUPS, TAB_CATEGORIES, TABS, tabOf, tabPath } from "../src/components/app/tabs";
import { CATEGORIES, TOOLS, toolsIn } from "../src/data/tools";

describe("phone app tabs", () => {
  it("every category is listed by exactly one tab", () => {
    const listed = Object.values(TAB_CATEGORIES).flat();
    expect([...listed].sort()).toEqual(CATEGORIES.map((c) => c.id).sort());
  });

  it("the GST groups hold every live GST tool exactly once", () => {
    const grouped = GST_GROUPS.flatMap((g) => g.ids);
    const live = toolsIn("gst")
      .filter((t) => t.live)
      .map((t) => t.id);
    expect([...grouped].sort()).toEqual([...live].sort());
  });

  it("each tool's back arrow leads to the tab that lists it", () => {
    for (const tool of TOOLS) {
      const tab = tabOf(tool) as keyof typeof TAB_CATEGORIES;
      expect(TAB_CATEGORIES[tab] as readonly string[], tool.id).toContain(tool.category);
    }
  });

  it("five tabs with different pages, Home first", () => {
    expect(TABS.map((t) => t.id)).toEqual(["home", "bills", "gst", "calc", "more"]);
    expect(new Set(TABS.map((t) => t.path)).size).toBe(TABS.length);
    expect(tabPath("home")).toBe("/");
  });
});
