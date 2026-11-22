import { useMemo, useState } from "preact/hooks";
import { HSN_ITEMS, searchHsn } from "../../data/hsn";
import { formatBp } from "../../lib/money";
import type { Locale } from "../../lib/words";
import { Icon } from "./Icon";
import * as I from "../icons";
import { Choice } from "./ui/Choice";
import { useCopy } from "./ui/use-copy";

interface Props {
  ui: Record<string, string>;
  locale: Locale;
  /** true = "Old vs New GST rates" view with change filters. */
  compare?: boolean;
}

type Filter = "all" | "down" | "up";

export default function HsnFinder({ ui, locale, compare = false }: Props) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>(compare ? "down" : "all");
  const { copied, copy } = useCopy();

  // Searching the whole HSN list: only redone when the query or the filter changes.
  const results = useMemo(
    () =>
      searchHsn(q, HSN_ITEMS).filter((it) =>
        filter === "all" ? true : filter === "down" ? it.newBp < it.oldBp : it.newBp > it.oldBp,
      ),
    [q, filter],
  );

  return (
    <div class="space-y-4">
      <div class="card p-4 sm:p-5">
        <label for="hsn-q" class="field-label">
          {ui.search}
        </label>
        <div class="relative">
          <Icon
            d={I.search}
            class="text-muted pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
          />
          <input
            id="hsn-q"
            type="search"
            value={q}
            onInput={(e) => setQ(e.currentTarget.value)}
            placeholder={ui.placeholder}
            autoComplete="off"
            class="field h-12 pl-10 text-base"
          />
        </div>
        {compare && (
          <div class="mt-3 grid max-w-md grid-cols-3 gap-2">
            {(["all", "down", "up"] as const).map((f) => (
              <Choice
                key={f}
                name="hsn-filter"
                checked={filter === f}
                onSelect={() => setFilter(f)}
              >
                {ui[f === "all" ? "filterAll" : f === "down" ? "filterDown" : "filterUp"]}
              </Choice>
            ))}
          </div>
        )}
        <p class="text-muted mt-2 text-xs">
          {results.length} {ui.count}
        </p>
      </div>

      {results.length === 0 ? (
        <p class="card text-muted p-6 text-center">{ui.empty}</p>
      ) : (
        <ul class="card divide-line divide-y overflow-hidden">
          {results.map((it, i) => {
            const change = it.newBp - it.oldBp;
            const key = `${it.code}-${i}`;
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => copy(it.code, key)}
                  class="hover:bg-surface-2 flex w-full items-center gap-3 px-4 py-3 text-left transition"
                >
                  <span class="bg-accent-soft text-accent-soft-ink w-20 shrink-0 rounded-lg py-1 text-center font-mono text-sm font-semibold">
                    {copied === key ? "✓" : it.code}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block font-medium">{it[locale]}</span>
                    {it.note && <span class="text-muted block text-xs">{it.note[locale]}</span>}
                  </span>
                  <span class="shrink-0 text-right">
                    {compare && (
                      <span class="text-muted block text-xs line-through">
                        {formatBp(it.oldBp)}
                      </span>
                    )}
                    <span class="block text-lg font-bold tabular-nums">{formatBp(it.newBp)}</span>
                    {change !== 0 && (
                      <span
                        class={`block text-xs font-semibold ${change < 0 ? "text-ok" : "text-bad"}`}
                      >
                        {change < 0 ? "▼" : "▲"} {formatBp(Math.abs(change))}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
