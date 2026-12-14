/**
 * Swipe tabs of the phone app: the maths only (the DOM side is islands/app/pager.ts).
 * Numbers follow the reference apps' pager: a drag of a quarter screen or a light flick
 * (150 dp/s; a CSS pixel is one dp in the WebView) changes the tab, which settles in 280 ms.
 */

export const PAGER = {
  /** Share of the screen width a drag must cover to change tab. */
  threshold: 0.25,
  /** A flick at least this fast changes tab however short it is (px per ms = 150 px/s). */
  flick: 0.15,
  /** Time the screen takes to settle on a tab, and a tapped tab to slide in. */
  settleMs: 280,
  /** Movement before a touch counts as a swipe, so taps and wobbles stay taps. */
  slop: 8,
  /** Past the first or last tab the screen follows the finger this much (rubber band). */
  edge: 0.35,
  /** Only the last moments of a drag count for its speed. */
  window: 100,
} as const;

export interface Sample {
  /** Time in ms. */
  t: number;
  /** Finger x in px. */
  x: number;
}

export function clampIndex(index: number, count: number): number {
  return Math.min(Math.max(index, 0), count - 1);
}

/** Speed of the finger (px per ms, negative = leftwards) over the last PAGER.window ms. */
export function velocity(samples: readonly Sample[]): number {
  const last = samples.at(-1);
  if (!last) return 0;
  const first = samples.find((s) => last.t - s.t <= PAGER.window) ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? (last.x - first.x) / dt : 0;
}

/**
 * Where the screen is while dragging, in tabs (1.5 = halfway between tab 1 and 2).
 * `dx` is how far the finger moved (negative = leftwards, towards the next tab).
 */
export function dragPosition(index: number, count: number, dx: number, width: number): number {
  const pos = index - dx / Math.max(width, 1);
  const last = count - 1;
  if (pos < 0) return pos * PAGER.edge;
  if (pos > last) return last + (pos - last) * PAGER.edge;
  return pos;
}

/** The tab a drag lands on when the finger lifts. `v` is from velocity(). */
export function settleIndex(
  index: number,
  count: number,
  dx: number,
  width: number,
  v: number,
): number {
  if (dx === 0) return index;
  const far = Math.abs(dx) >= width * PAGER.threshold;
  const flick = Math.abs(v) >= PAGER.flick && Math.sign(v) === Math.sign(dx);
  return far || flick ? clampIndex(index + (dx < 0 ? 1 : -1), count) : index;
}

/** Tab bar: hides while scrolling down a screen, comes back on any scroll up or at the top. */
export function barHidden(hidden: boolean, dy: number, scrollTop: number): boolean {
  if (scrollTop <= 0 || dy < -4) return false;
  if (dy > 4 && scrollTop > 56) return true;
  return hidden;
}
