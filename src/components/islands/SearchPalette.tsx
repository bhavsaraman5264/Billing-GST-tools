import { useComputed, useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import { Icon } from "./Icon";
import * as I from "../icons";

import { filterItems, type SearchItem, type SearchKey } from "./search-types";
import { logger } from "../../lib/log";
import { userMessage } from "../../lib/errors";

const log = logger("search");

interface Props {
  /** URL of the search index JSON for this language (loaded on first use). */
  indexUrl: string;
  messages: Record<SearchKey, string>;
  /** Feedback page URL in the current language. */
  feedbackHref: string;
}

/** Command-palette search. Opens with Ctrl/⌘+K, "/" or any [data-open-search] button. */
let indexPromise: Promise<SearchItem[]> | null = null;

function loadIndex(url: string): Promise<SearchItem[]> {
  indexPromise ??= fetch(url)
    .then((r) =>
      r.ok ? (r.json() as Promise<SearchItem[]>) : Promise.reject(new Error(String(r.status))),
    )
    .catch((e) => {
      log.warn("search index failed", e);
      indexPromise = null;
      return [];
    });
  return indexPromise;
}

export default function SearchPalette({ indexUrl, messages: m, feedbackHref }: Props) {
  const items = useSignal<SearchItem[]>([]);
  const loading = useSignal(false);
  const failed = useSignal(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const query = useSignal("");
  const active = useSignal(0);
  const results = useComputed(() => filterItems(items.value, query.value));

  async function ensureIndex() {
    if (items.value.length) return;
    loading.value = true;
    items.value = await loadIndex(indexUrl);
    failed.value = items.value.length === 0;
    loading.value = false;
  }

  function open() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    query.value = "";
    active.value = 0;
    dialog.showModal();
    inputRef.current?.focus();
    void ensureIndex();
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        open();
      }
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest("[data-open-search]")) open();
    };
    // Fetch the index as soon as someone points at a search button.
    const warm = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-open-search]"))
        void loadIndex(indexUrl);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    // A request made before this island loaded was queued by the inline script in BaseLayout.
    const w = window as Window & {
      __btSearchReady?: boolean;
      __btSearchQueued?: boolean;
      __btSearchText?: string;
      __btSearchEnter?: boolean;
    };
    w.__btSearchReady = true;
    if (w.__btSearchQueued) {
      w.__btSearchQueued = false;
      open();
      query.value = w.__btSearchText ?? "";
      w.__btSearchText = "";
      if (w.__btSearchEnter) {
        w.__btSearchEnter = false;
        void ensureIndex().then(() => go(results.value[0]));
      }
    }
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    return () => {
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("focusin", warm);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      // Unmounted when the phone app swaps screens: the next screen's palette must queue the
      // tap that loads it again, or that tap would not open it.
      w.__btSearchReady = false;
    };
  }, []);

  function go(item: SearchItem | undefined) {
    if (item?.live) window.location.href = item.href;
  }

  function onInputKey(e: KeyboardEvent) {
    const count = results.value.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      active.value = count ? (active.value + 1) % count : 0;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      active.value = count ? (active.value - 1 + count) % count : 0;
    } else if (e.key === "Enter") {
      e.preventDefault();
      // Typed fast on a slow network: wait for the index, then open the best match.
      if (!items.value.length) void ensureIndex().then(() => go(results.value[0]));
      else go(results.value[active.value]);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={m["search.label"]}
      class="bg-surface text-ink border-line m-auto mt-[10vh] w-[calc(100%-2rem)] max-w-xl rounded-2xl border p-0 shadow-(--shadow-pop) backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div class="border-line flex items-center gap-3 border-b px-4">
        <Icon d={I.search} class="text-muted size-5 shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={query.value}
          onInput={(e) => {
            query.value = e.currentTarget.value;
            active.value = 0;
          }}
          onKeyDown={onInputKey}
          placeholder={m["search.placeholder"]}
          aria-label={m["search.label"]}
          aria-controls="search-results"
          aria-activedescendant={
            results.value[active.value] ? `sr-${results.value[active.value]!.id}` : undefined
          }
          class="h-14 w-full bg-transparent text-base outline-none"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          class="btn-ghost size-9 min-h-9 shrink-0 px-0"
          aria-label={m["search.close"]}
        >
          <Icon d={I.close} class="size-4" />
        </button>
      </div>

      <ul id="search-results" role="listbox" class="max-h-[60vh] overflow-y-auto p-2">
        {results.value.length === 0 && loading.value && (
          <li class="text-muted px-3 py-8 text-center text-sm">…</li>
        )}
        {failed.value && !loading.value && (
          <li role="alert" class="text-bad px-3 py-8 text-center text-sm">
            {userMessage("SRC-01", document.documentElement.lang.startsWith("hi") ? "hi" : "en")}
          </li>
        )}
        {results.value.length === 0 && !loading.value && !failed.value && (
          <li class="text-muted px-3 py-8 text-center text-sm">
            <p>{m["search.empty"]}</p>
            <a
              href={`${feedbackHref}?type=tool&q=${encodeURIComponent(query.value.trim())}`}
              class="btn-secondary mt-3"
            >
              <Icon d={I.plus} class="size-4" />
              {m["search.request"]}
            </a>
          </li>
        )}
        {results.value.map((item, i) => (
          <li
            key={item.id}
            id={`sr-${item.id}`}
            role="option"
            aria-selected={i === active.value}
            aria-disabled={!item.live}
          >
            <a
              href={item.live ? item.href : undefined}
              onMouseEnter={() => (active.value = i)}
              class={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                i === active.value ? "bg-accent-soft" : ""
              } ${item.live ? "" : "cursor-default opacity-60"}`}
            >
              <span class="bg-surface-2 text-accent-text flex size-9 shrink-0 items-center justify-center rounded-lg">
                <Icon d={item.icon} class="size-5" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">{item.name}</span>
                <span class="text-muted block truncate text-xs">{item.description}</span>
              </span>
              <span class="chip shrink-0">{item.live ? item.category : m["search.soon"]}</span>
            </a>
          </li>
        ))}
      </ul>

      <div class="border-line text-muted hidden items-center gap-4 border-t px-4 py-2 text-xs sm:flex">
        <span>
          <kbd class="font-sans">↑↓</kbd> {m["search.hintMove"]}
        </span>
        <span>
          <kbd class="font-sans">Enter</kbd> {m["search.hintOpen"]}
        </span>
        <span>
          <kbd class="font-sans">Esc</kbd> {m["search.hintClose"]}
        </span>
      </div>
    </dialog>
  );
}
