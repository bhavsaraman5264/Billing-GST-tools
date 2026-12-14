import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { createAutosaver, type SaveState } from "../../../lib/autosave";
import * as storage from "../../../lib/storage";

/**
 * useAutosave for islands built with hooks instead of signals (signals cost a small page ~4 KB).
 * Same timing: 0.3 s after the last change, at least every 2 s while changing, and at once when
 * the page is hidden or closed.
 *
 * Pass `ready` = false until the saved data has been loaded; the first value after that is the
 * loaded one and is not saved again.
 */
export function useAutosaveValue<T>(
  value: T,
  ready: boolean,
  save: (value: T) => boolean,
): SaveState {
  const [state, setState] = useState<SaveState>("saved");
  const latest = useRef(value);
  latest.current = value;
  const seen = useRef<{ value: T } | null>(null);

  const saver = useMemo(() => {
    let asked = false;
    return createAutosaver<T>({
      save,
      onState: (s) => {
        setState(s);
        // After the first real save, ask the browser to keep the data (never shows a prompt).
        if (s === "saved" && !asked) {
          asked = true;
          void storage.keepData(true);
        }
      },
    });
  }, []);

  /** Queues the newest value if it changed since the last one seen. */
  const take = () => {
    if (!seen.current || latest.current === seen.current.value) return;
    seen.current = { value: latest.current };
    saver.change(latest.current);
  };

  useEffect(() => {
    if (!ready) return;
    if (!seen.current) seen.current = { value };
    else take();
  }, [value, ready]);

  useEffect(() => {
    const flush = () => {
      take();
      saver.flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, []);

  return state;
}
