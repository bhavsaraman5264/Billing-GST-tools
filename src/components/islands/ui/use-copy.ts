import { useSignal } from "@preact/signals";

/** Copies text to the clipboard and exposes a short-lived "copied" flag for button feedback. */
export function useCopy(resetMs = 1500) {
  const copied = useSignal<string | false>(false);

  async function copy(text: string, id = "default") {
    try {
      await navigator.clipboard.writeText(text);
      copied.value = id;
      setTimeout(() => {
        if (copied.value === id) copied.value = false;
      }, resetMs);
    } catch {
      // Clipboard can be blocked (insecure context or permissions). The text stays visible.
    }
  }

  return { copied, copy };
}
