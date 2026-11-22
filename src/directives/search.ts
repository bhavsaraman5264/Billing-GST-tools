import type { ClientDirective } from "astro";

/**
 * `client:search`: loads the search palette only when the user reaches for it: pointer over,
 * focus, touch or click on a [data-open-search] button, or the keys Ctrl/⌘+K and "/". Until
 * then pages ship none of its JavaScript. A request made while it loads is queued by the inline
 * script in BaseLayout and replayed by the palette, so nothing the user typed is lost.
 */
const searchDirective: ClientDirective = (load) => {
  const pointerEvents = ["pointerover", "focusin", "touchstart", "click"] as const;
  let started = false;

  const start = () => {
    if (started) return;
    started = true;
    for (const type of pointerEvents) document.removeEventListener(type, onPointer, true);
    document.removeEventListener("keydown", onKey, true);
    void load().then((hydrate) => hydrate());
  };
  function onPointer(e: Event) {
    if ((e.target as Element | null)?.closest?.("[data-open-search]")) start();
  }
  function onKey(e: KeyboardEvent) {
    const target = e.target as HTMLElement | null;
    const typing =
      target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing))
      start();
  }

  for (const type of pointerEvents)
    document.addEventListener(type, onPointer, { capture: true, passive: true });
  document.addEventListener("keydown", onKey, true);
};

export default searchDirective;
