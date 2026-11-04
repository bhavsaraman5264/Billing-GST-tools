import type { MessageKey } from "../../../i18n/t";

export type DocUiKey = Extract<MessageKey, `docui.${string}`>;
export type DocUiMessages = Record<DocUiKey, string>;
export type Msg = (key: DocUiKey) => string;
