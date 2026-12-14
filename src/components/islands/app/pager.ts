/**
 * Phone app only: swipe tabs on the main screen (AppMain). shell.ts calls startPager() after
 * every screen change; the listeners sit on that screen's elements, so they go with it.
 *   - the screen follows the finger (one transform per frame on the track, one on the tab
 *     highlight); lifting settles on a tab by the rules in src/lib/pager.ts
 *   - vertical drags stay scrolls: panels are `touch-action: pan-y`, so the browser keeps them
 *   - a touch on something that scrolls sideways itself, or on a field, never swipes
 *   - tapping a tab slides to it; tapping the open tab scrolls it to the top
 *   - the tab bar hides while scrolling down and comes back on scrolling up
 * The open tab's address replaces the current history entry, so back from a tool and a restart
 * land on the same tab. Each tab's scroll position is kept for this app start.
 */
import {
  barHidden,
  clampIndex,
  dragPosition,
  PAGER,
  settleIndex,
  velocity,
  type Sample,
} from "../../../lib/pager";

export interface Pager {
  readonly index: number;
  go(index: number): void;
}

let current: Pager | null = null;
const scrolls = new Map<string, number>();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The main screen's pager, or null on any other screen. */
export function activePager(): Pager | null {
  return current;
}

/** True when the touch belongs to the element under the finger, not to the pager. */
function ownsSwipe(target: EventTarget | null, stop: Element): boolean {
  for (
    let el = target instanceof Element ? target : null;
    el && el !== stop;
    el = el.parentElement
  ) {
    if (el.matches("input, textarea, select, [data-swipe-off]")) return true;
    if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX))
      return true;
  }
  return false;
}

export function startPager(): void {
  current = null;
  const found = document.querySelector<HTMLElement>("[data-pager]");
  const tracked = found?.querySelector<HTMLElement>("[data-pager-track]");
  if (!found || !tracked) return;
  const root: HTMLElement = found;
  const track: HTMLElement = tracked;
  const panels = [...track.querySelectorAll<HTMLElement>("[data-panel]")];
  const bar = document.querySelector<HTMLElement>("[data-tabbar]");
  const thumb = bar?.querySelector<HTMLElement>("[data-pager-thumb]");
  const tabs = [...(bar?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])];
  const heading = document.querySelector("header h1");
  const count = panels.length;
  let index = Math.max(
    panels.findIndex((p) => !p.inert),
    0,
  );

  function paint(pos: number, animate: boolean): void {
    const transition =
      animate && !reducedMotion.matches
        ? `transform ${PAGER.settleMs}ms cubic-bezier(0.2, 0, 0, 1)`
        : "none";
    track.style.transition = transition;
    track.style.transform = `translate3d(${-pos * 100}%,0,0)`;
    if (thumb) {
      thumb.style.transition = transition;
      thumb.style.transform = `translateX(${Math.min(Math.max(pos, 0), count - 1) * 100}%)`;
    }
  }

  let hidden = false;
  function showBar(show: boolean): void {
    hidden = !show;
    bar?.toggleAttribute("data-hidden", hidden);
  }

  function go(to: number): void {
    const next = clampIndex(to, count);
    paint(next, true);
    if (next === index) return;
    index = next;
    const panel = panels[index]!;
    panels.forEach((p, i) => (p.inert = i !== index));
    tabs.forEach((tab, i) =>
      i === index ? tab.setAttribute("aria-current", "page") : tab.removeAttribute("aria-current"),
    );
    if (heading) heading.textContent = panel.dataset.heading ?? "";
    document.title = panel.dataset.title ?? document.title;
    if (panel.dataset.href) history.replaceState(history.state, "", panel.dataset.href);
    showBar(true);
  }

  // Scroll positions from earlier in this start (back from a tool).
  for (const p of panels) p.scrollTop = scrolls.get(p.dataset.panel ?? "") ?? 0;
  document.addEventListener(
    "astro:before-swap",
    () => {
      for (const p of panels) scrolls.set(p.dataset.panel ?? "", p.scrollTop);
    },
    { once: true },
  );

  // Swipe.
  let start: { x: number; y: number } | null = null;
  let dx = 0;
  let dragging = false;
  let samples: Sample[] = [];
  let frame = 0;
  let noClickUntil = 0;

  root.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || ownsSwipe(e.target, root)) return;
    start = { x: e.clientX, y: e.clientY };
    dx = 0;
    dragging = false;
    samples = [{ t: e.timeStamp, x: e.clientX }];
  });

  root.addEventListener("pointermove", (e) => {
    if (!start || !e.isPrimary) return;
    dx = e.clientX - start.x;
    if (!dragging) {
      if (Math.abs(dx) < PAGER.slop) return;
      if (Math.abs(e.clientY - start.y) > Math.abs(dx)) {
        start = null; // a scroll
        return;
      }
      dragging = true;
      root.setPointerCapture(e.pointerId);
    }
    samples.push({ t: e.timeStamp, x: e.clientX });
    if (samples.length > 16) samples.shift();
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      if (dragging) paint(dragPosition(index, count, dx, root.clientWidth), false);
    });
  });

  function end(e: PointerEvent): void {
    if (!start || !e.isPrimary) return;
    start = null;
    if (!dragging) return;
    dragging = false;
    cancelAnimationFrame(frame);
    frame = 0;
    noClickUntil = e.timeStamp + 400; // the drag is not a tap on the link it began on
    go(
      e.type === "pointercancel"
        ? index
        : settleIndex(index, count, dx, root.clientWidth, velocity(samples)),
    );
  }
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);

  // Taps on a tab (the bar, or a link such as Home's "All bills").
  function onClick(e: MouseEvent): void {
    if (e.timeStamp < noClickUntil) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const id = (e.target as Element).closest<HTMLElement>("[data-tab]")?.dataset.tab;
    const to = panels.findIndex((p) => p.dataset.panel === id);
    if (!id || to < 0) return;
    e.preventDefault();
    if (to === index) panels[to]!.scrollTo({ top: 0, behavior: "smooth" });
    else go(to);
  }
  root.addEventListener("click", onClick, { capture: true });
  bar?.addEventListener("click", onClick);
  bar?.addEventListener("focusin", () => showBar(true));

  // Tab bar hides scrolling down.
  const lastTop = panels.map((p) => p.scrollTop);
  panels.forEach((p, i) =>
    p.addEventListener(
      "scroll",
      () => {
        if (i !== index) return;
        const top = p.scrollTop;
        const next = barHidden(hidden, top - lastTop[i]!, top);
        lastTop[i] = top;
        if (next !== hidden) showBar(!next);
      },
      { passive: true },
    ),
  );

  current = {
    get index() {
      return index;
    },
    go,
  };
}
