import { effect, useSignal, type ReadonlySignal, type Signal } from "@preact/signals";
import { useEffect, useMemo } from "preact/hooks";
import { createAutosaver, type SaveState } from "../../../lib/autosave";
import * as storage from "../../../lib/storage";

/**
 * Autosaves `source`: 0.3 s after the user stops typing (at least every 2 s while they keep
 * typing) and at once when the page is hidden or closed: closing the tab, switching tabs or
 * apps, locking the phone. Returns the save state for <SaveStatus>.
 *
 * `skip` says which values must not be saved: before the saved data has loaded, and the value
 * as loaded (unchanged).
 *
 * Changes are watched with a plain signals `effect`, which runs at once. (`useSignalEffect`
 * waits for the next animation frame, and a closing or hidden tab never gets one, so the last
 * keystrokes would be lost.) Closing also re-reads the latest value, to be sure.
 */
export function useAutosave<T>(
  source: ReadonlySignal<T>,
  save: (value: T) => boolean,
  skip: (value: T) => boolean,
): Signal<SaveState> {
  const state = useSignal<SaveState>("saved");
  const saver = useMemo(() => {
    let asked = false;
    return createAutosaver<T>({
      save,
      onState: (s) => {
        state.value = s;
        // After the first real save, ask the browser to keep the data (never shows a prompt).
        if (s === "saved" && !asked) {
          asked = true;
          void storage.keepData(true);
        }
      },
    });
  }, []);

  useEffect(() => {
    let last: T | undefined;
    const take = (value: T) => {
      if (value === last || skip(value)) return;
      last = value;
      saver.change(value);
    };
    const stop = effect(() => take(source.value));
    const flush = () => {
      take(source.peek());
      saver.flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      take(source.peek());
      saver.dispose();
    };
  }, []);

  return state;
}

let tidied = false;

/** Storage housekeeping once per visit, when the page is idle (see storage.tidy). */
export function tidySoon(): void {
  if (tidied) return;
  tidied = true;
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void })
    .requestIdleCallback;
  if (idle) idle(storage.tidy);
  else setTimeout(storage.tidy, 1000);
}
