import type { SaveState } from "../../../lib/autosave";
import { Icon } from "../Icon";
import * as I from "../../icons";
import type { SaveUi } from "./save-keys";

/** "Saving…" / "✓ Saved on this device" / red "Not saved", with a link to the "Your data" page. */
export function SaveStatus({
  state,
  ui,
  dataHref,
}: {
  state: SaveState;
  ui: SaveUi;
  dataHref: string;
}) {
  const failed = state === "failed";
  return (
    <p class={`flex flex-wrap items-center gap-x-2 text-xs ${failed ? "text-bad" : "text-muted"}`}>
      <span class="inline-flex items-center gap-1.5">
        <Icon
          d={failed ? I.alert : state === "saving" ? I.clock : I.check}
          class="size-3.5 shrink-0"
        />
        {failed ? ui["save.failed"] : state === "saving" ? ui["save.saving"] : ui["save.saved"]}
      </span>
      <a
        href={dataHref}
        class="text-accent-text inline-flex min-h-11 items-center font-medium hover:underline"
      >
        {failed ? ui["save.fix"] : ui["save.backup"]}
      </a>
    </p>
  );
}

/** Short status for the phone's bottom bar. */
export function SaveBadge({ state, ui }: { state: SaveState; ui: SaveUi }) {
  if (state === "failed") return <span class="text-bad font-medium">{ui["save.failedShort"]}</span>;
  return <span>{state === "saving" ? ui["save.saving"] : ui["save.savedShort"]}</span>;
}

/** Shown while saves fail: the full reason (STO-01) and a way to free up space. */
export function SaveFailedBanner({
  message,
  ui,
  dataHref,
}: {
  message: string;
  ui: SaveUi;
  dataHref: string;
}) {
  return (
    <div
      role="alert"
      class="bg-bad-soft text-bad flex flex-wrap items-center gap-3 rounded-xl p-4 text-sm"
    >
      <Icon d={I.alert} class="size-5 shrink-0" />
      <p class="min-w-0 flex-1">{message}</p>
      <a href={dataHref} class="btn-secondary min-h-11">
        {ui["save.fix"]}
      </a>
    </div>
  );
}
