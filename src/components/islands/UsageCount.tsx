/**
 * Website only, loaded with `client:later` (a few seconds after the page, see
 * src/directives/later.ts), so it ships no JavaScript up front. Counts this tool page as opened
 * for the anonymous daily usage count, then sends the day's report if it hasn't gone yet
 * (ui/usage-ping.ts). Renders nothing. The phone app does the same from islands/app/shell.ts.
 */
import { useEffect } from "preact/hooks";
import * as storage from "../../lib/storage";
import { sendUsageOnce } from "./ui/usage-ping";

export default function UsageCount({ locale }: { locale: string }) {
  useEffect(() => {
    const id = document.querySelector<HTMLElement>("[data-tool-id]")?.dataset.toolId;
    if (id) storage.countForShare(id, "open");
    void sendUsageOnce("web", "web", locale);
  }, []);
  return null;
}
