/**
 * Sends the anonymous daily usage count (src/lib/usage-report.ts) once a day. Always loaded
 * lazily, a few seconds after start (website: BaseLayout; app: islands/app/shell.ts), so it
 * never counts towards a page's JS budget. Does nothing when the server isn't set, the user
 * turned sharing off on the Your data page, or today's report already went.
 */
import { SERVER } from "../../../config/site";
import { logger } from "../../../lib/log";
import * as storage from "../../../lib/storage";
import { afterSent, localDay, reportFor, type ShareSource } from "../../../lib/usage-report";

const log = logger("usage");
let busy = false;

export async function sendUsageOnce(
  source: ShareSource,
  version: string,
  locale: string,
): Promise<void> {
  if (!SERVER.url || busy || storage.isSharingOff()) return;
  const report = reportFor(storage.loadShare(), localDay(new Date()), source, version, locale);
  if (!report) return;
  busy = true;
  try {
    const res = await fetch(`${SERVER.url}/usage`, {
      method: "POST",
      // text/plain keeps it a "simple" request: no extra preflight round trip.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(report),
      keepalive: true,
    });
    // 429 or 5xx: try again on the next start. Other 4xx: the server will never take this
    // report, so note the day anyway instead of asking again on every page.
    if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
      storage.saveShare(afterSent(storage.loadShare(), report));
    }
    if (!res.ok) log.debug("usage count not taken", res.status);
  } catch (e) {
    log.debug("usage count not sent (offline?)", e);
  } finally {
    busy = false;
  }
}
