/** PDF download button for the payroll and HR tools: warms the fonts, shows friendly errors. */
import { useSignal } from "@preact/signals";
import { toAppError, userMessage } from "../../lib/errors";
import { logger } from "../../lib/log";
import type { Locale } from "../../lib/words";
import { loadFonts } from "./document/pdf-actions";
import { Icon } from "./Icon";
import * as I from "../icons";

const log = logger("payroll");

export function DownloadButton({
  label,
  busyLabel,
  onClick,
  locale,
  disabled = false,
}: {
  label: string;
  busyLabel: string;
  onClick: () => Promise<void>;
  locale: Locale;
  disabled?: boolean;
}) {
  const busy = useSignal(false);
  const failure = useSignal("");
  return (
    <div class="space-y-2">
      <button
        type="button"
        class="btn-primary w-full sm:w-auto"
        disabled={busy.value || disabled}
        onPointerEnter={() => void loadFonts()}
        onClick={async () => {
          busy.value = true;
          failure.value = "";
          try {
            await onClick();
          } catch (e) {
            const err = toAppError(e, "PDF-02");
            log.error("pdf failed", err.code, err.detail ?? e);
            failure.value = userMessage(err.code, locale);
          } finally {
            busy.value = false;
          }
        }}
      >
        <Icon d={I.download} class="size-4" />
        {busy.value ? busyLabel : label}
      </button>
      {failure.value && (
        <p role="alert" class="text-bad text-sm">
          {failure.value}
        </p>
      )}
    </div>
  );
}
