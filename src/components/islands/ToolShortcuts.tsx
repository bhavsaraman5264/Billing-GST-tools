/**
 * Home shortcuts that put the tools this person uses first ("Your bills", "Your tools" in the
 * phone app; the quick-start links on the website). The page renders the defaults; once loaded,
 * the island reads what was used on this device (a lazy chunk) and reorders.
 */
import { useEffect, useState } from "preact/hooks";
import { rankTools } from "../../lib/usage";
import { Icon } from "./Icon";
import * as I from "../icons";

export interface ShortcutItem {
  id: string;
  href: string;
  name: string;
  /** Icon path data. */
  icon: string;
}

interface Props {
  /** Every tool this row may show. */
  items: ShortcutItem[];
  /** The order for someone who has used none of them yet. */
  defaults: string[];
  limit: number;
  /** App tiles with a solid or a soft icon square, or the website's link rows. */
  look: "tile-solid" | "tile-soft" | "row";
  /**
   * Phone app: keep the tiles out of sight until they are in order, so they never visibly
   * reshuffle. CSS shows them after 0.8 s anyway (global.css `bt-reveal`).
   */
  hideUntilRanked?: boolean;
  /**
   * Website home: a tap on any link to a tool on this page counts as a use. (Tool pages on the
   * website count only PDFs: an "opened" counter there would cost every page up-front JS.
   * The app's shell counts opens instead.)
   */
  countClicks?: boolean;
}

const TILE =
  "card flex h-full flex-col items-center gap-2 px-2 py-4 text-center transition active:scale-[0.97]";
const ROW =
  "border-line bg-surface hover:border-accent/60 hover:text-accent-text flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2 text-sm font-medium transition";

export default function ToolShortcuts({
  items,
  defaults,
  limit,
  look,
  hideUntilRanked,
  countClicks,
}: Props) {
  const ids = items.map((i) => i.id);
  const [order, setOrder] = useState(() => rankTools({}, ids, defaults, limit, 0));
  const [ranked, setRanked] = useState(false);

  useEffect(() => {
    let stop = () => {};
    import("../../lib/storage")
      .then((storage) => {
        setOrder(rankTools(storage.loadUsage(), ids, defaults, limit, Date.now()));
        if (!countClicks) return;
        const idByHref = new Map(items.map((i) => [i.href, i.id]));
        const onClick = (e: MouseEvent) => {
          const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href");
          const id = href && idByHref.get(href);
          // Not for the anonymous daily count: the tool page counts its own open (UsageCount).
          if (id) storage.recordUse(id, "open", Date.now(), false);
        };
        document.addEventListener("click", onClick);
        stop = () => document.removeEventListener("click", onClick);
      })
      .catch(() => {})
      .finally(() => setRanked(true));
    return () => stop();
  }, []);

  const byId = new Map(items.map((i) => [i.id, i]));
  const shown = order.map((id) => byId.get(id)!).filter(Boolean);
  const hidden = hideUntilRanked && !ranked;

  return (
    <ul
      class={
        look === "row"
          ? "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
          : "grid grid-cols-3 gap-3 sm:grid-cols-6"
      }
      style={hidden ? "opacity:0;animation:bt-reveal 0s 0.8s forwards" : "transition:opacity 150ms"}
    >
      {shown.map((tool) => (
        <li key={tool.id}>
          {look === "row" ? (
            <a href={tool.href} class={ROW}>
              <Icon d={tool.icon} class="text-accent-text size-4 shrink-0" />
              <span class="flex-1">{tool.name}</span>
              <Icon d={I.arrowRight} class="text-muted size-4" />
            </a>
          ) : (
            <a href={tool.href} class={TILE}>
              <span
                class={`flex size-12 items-center justify-center rounded-2xl ${
                  look === "tile-solid"
                    ? "bg-accent text-on-accent"
                    : "bg-accent-soft text-accent-text"
                }`}
              >
                <Icon d={tool.icon} class="size-6" />
              </span>
              <span class="text-sm leading-tight font-medium">{tool.name}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
