import { useState } from "preact/hooks";

/**
 * Copies text to the clipboard and exposes a short-lived `copied` id for button feedback.
 * Plain hooks (no signals), so small calculator pages don't load the signals runtime.
 */
export function useCopy(resetMs = 1500) {
  const [copied, setCopied] = useState<string | false>(false);

  async function copy(text: string, id = "default") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? false : c)), resetMs);
    } catch {
      // Clipboard can be blocked (insecure context or permissions). The text stays visible.
    }
  }

  return { copied, copy };
}
