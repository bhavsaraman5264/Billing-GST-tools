import { Icon } from "../Icon";
import * as I from "../../icons";
import { useCopy } from "../ui/use-copy";
import type { CalcUi } from "./layout";

/** Copies a plain-text summary of the result (labels ui.copy / ui.copied). */
export function CopyButton({ text, ui }: { text: string; ui: CalcUi }) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" class="btn-secondary mt-4 w-full" onClick={() => void copy(text)}>
      <Icon d={copied ? I.check : I.copy} class="size-4" />
      {copied ? ui.copied : ui.copy}
    </button>
  );
}
