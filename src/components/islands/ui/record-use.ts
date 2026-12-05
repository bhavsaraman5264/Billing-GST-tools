/**
 * Counts a use of the tool on this page for Home's shortcuts (src/lib/usage.ts). The tool
 * layouts mark the page with data-tool-id. For islands that already load storage.ts.
 */
import { recordUse } from "../../../lib/storage";
import type { UseKind } from "../../../lib/usage";

export function recordToolUse(kind: UseKind): void {
  const id = document.querySelector<HTMLElement>("[data-tool-id]")?.dataset.toolId;
  if (id) recordUse(id, kind);
}
