/**
 * When to save while the user types. Pure scheduling (timers are injectable for tests); the
 * island hook (islands/ui/use-autosave.ts) also calls flush() when the page is hidden or
 * closed, so closing the tab or switching apps never loses what was typed.
 *
 *   change → wait DELAY_MS for a pause → save
 *   typing without a pause → still save every MAX_WAIT_MS
 *   flush() → save now if anything is waiting
 */

export type SaveState = "saved" | "saving" | "failed";

export const DELAY_MS = 300;
export const MAX_WAIT_MS = 2000;

export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(id: unknown): void;
  now(): number;
}

const realTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
  now: () => Date.now(),
};

export interface AutosaveOptions<T> {
  /** Saves the value; false when it could not be saved (storage full or blocked). */
  save: (value: T) => boolean;
  onState?: (state: SaveState) => void;
  delayMs?: number;
  maxWaitMs?: number;
  timers?: Timers;
}

export interface Autosaver<T> {
  /** Call on every change. */
  change(value: T): void;
  /** Save now if a change is waiting. */
  flush(): void;
  /** Save anything waiting and stop. */
  dispose(): void;
}

export function createAutosaver<T>(options: AutosaveOptions<T>): Autosaver<T> {
  const {
    save,
    onState,
    delayMs = DELAY_MS,
    maxWaitMs = MAX_WAIT_MS,
    timers = realTimers,
  } = options;
  let pending: { value: T } | null = null;
  let firstChangeAt = 0;
  let timer: unknown;

  const flush = () => {
    timers.clear(timer);
    timer = undefined;
    if (!pending) return;
    const { value } = pending;
    pending = null;
    onState?.(save(value) ? "saved" : "failed");
  };

  return {
    change(value) {
      const now = timers.now();
      if (!pending) firstChangeAt = now;
      pending = { value };
      onState?.("saving");
      timers.clear(timer);
      const untilMaxWait = Math.max(0, firstChangeAt + maxWaitMs - now);
      timer = timers.set(flush, Math.min(delayMs, untilMaxWait));
    },
    flush,
    dispose: flush,
  };
}
