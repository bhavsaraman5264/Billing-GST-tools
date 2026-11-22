import type { MessageKey } from "../../../i18n/t";

/** Messages for the save status line and backup note (pass with pickMessages(locale, SAVE_KEYS)). */
export const SAVE_KEYS = [
  "save.saving",
  "save.saved",
  "save.savedShort",
  "save.failed",
  "save.failedShort",
  "save.backup",
  "save.fix",
  "save.due",
  "save.dueAction",
  "save.later",
] as const satisfies readonly MessageKey[];

export type SaveKey = (typeof SAVE_KEYS)[number];
export type SaveUi = Record<SaveKey, string>;
