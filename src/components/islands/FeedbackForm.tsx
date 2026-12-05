import { useComputed, useSignal, useSignalEffect } from "@preact/signals";
import { useEffect } from "preact/hooks";
import {
  buildReport,
  FEEDBACK_TYPES,
  MESSAGE_MAX,
  similarTools,
  TOOL_NAME_MAX,
  validateFeedback,
  type FeedbackError,
  type FeedbackInput,
  type FeedbackType,
} from "../../lib/feedback";
import type { Locale } from "../../lib/words";
import { Field, Select, TextArea, TextInput, Toggle } from "./document/fields";
import { formatLogs, logger, recentLogs } from "../../lib/log";
import { AppError, toAppError, userMessage, type ErrorCode } from "../../lib/errors";

const log = logger("feedback");

export interface FeedbackTool {
  id: string;
  name: string;
  /** English name, used in the email subject. */
  en: string;
  href: string;
  haystack: string;
}

interface Props {
  locale: Locale;
  ui: Record<string, string>;
  tools: FeedbackTool[];
  /** Our server's /report address (SERVER.url in config/site.ts); "" when not set. */
  endpoint: string;
}

const DRAFT_KEY = "bt:v1:feedback-draft";

/** The phone app's version for the report; "web" on the website. */
async function appVersion(): Promise<string> {
  if (import.meta.env.PUBLIC_APP === "1") {
    try {
      const { App } = await import("@capacitor/app");
      return (await App.getInfo()).version;
    } catch {
      return "0";
    }
  }
  return "web";
}

export default function FeedbackForm({ locale, ui, tools, endpoint }: Props) {
  const form = useSignal<FeedbackInput>({
    type: "tool",
    toolName: "",
    toolId: "",
    message: "",
    botcheck: "",
  });
  const status = useSignal<"idle" | "sending" | "sent" | "error">("idle");
  const touched = useSignal(false);
  const errorCode = useSignal<ErrorCode | null>(null);
  const attachLogs = useSignal(true);
  const logCount = recentLogs().length;

  // Prefill from the link (?type=bug&tool=gst-calculator or ?type=tool&q=…) and any unsent draft.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    let draft: Partial<FeedbackInput> = {};
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}");
    } catch {
      // no draft
    }
    const type = params.get("type");
    const tool = params.get("tool");
    const q = params.get("q")?.trim().slice(0, TOOL_NAME_MAX);
    form.value = {
      ...form.value,
      ...draft,
      ...(FEEDBACK_TYPES.includes(type as FeedbackType) ? { type: type as FeedbackType } : {}),
      ...(tool && tools.some((t) => t.id === tool) ? { toolId: tool, type: "bug" as const } : {}),
      ...(q ? { toolName: q, type: "tool" as const } : {}),
      botcheck: "",
    };
  }, []);

  useSignalEffect(() => {
    const { botcheck: _b, ...rest } = form.value;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch {
      // storage blocked: fine
    }
  });

  const errors = useComputed(() => validateFeedback(form.value));
  const matches = useComputed(() =>
    form.value.type === "tool" ? similarTools(form.value.toolName, tools) : [],
  );
  const set = (p: Partial<FeedbackInput>) => (form.value = { ...form.value, ...p });
  const err = (...codes: FeedbackError[]) => {
    if (!touched.value) return false;
    const hit = codes.find((c) => errors.value.includes(c));
    return hit ? ui[`err.${hit}`]! : false;
  };

  async function submit(e: Event) {
    e.preventDefault();
    touched.value = true;
    errorCode.value = null;
    if (errors.value.length) {
      const first = errors.value[0] === "toolName" ? "fb-tool-name" : "fb-message";
      document.getElementById(first)?.focus();
      return;
    }
    if (!endpoint) {
      log.error("FB-01 SERVER.url is empty in config/site.ts");
      errorCode.value = "FB-01";
      status.value = "error";
      return;
    }
    // A bot filled the hidden field: look sent, send nothing.
    if (form.value.botcheck) {
      status.value = "sent";
      return;
    }
    status.value = "sending";
    const tool =
      form.value.type === "bug" ? tools.find((t) => t.id === form.value.toolId) : undefined;
    const report = buildReport(form.value, {
      toolName: tool?.en ?? "",
      page: document.referrer || location.href,
      locale,
      userAgent: navigator.userAgent,
      source: import.meta.env.PUBLIC_APP === "1" ? "app" : "web",
      version: await appVersion(),
      logs: attachLogs.value && recentLogs().length ? formatLogs() : "",
    });
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        // text/plain keeps it a "simple" request: no extra preflight round trip.
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(report),
      }).catch((e) => Promise.reject(new AppError("FB-02", e)));
      if (!res.ok) {
        const code: ErrorCode = res.status === 429 || res.status >= 500 ? "FB-04" : "FB-03";
        throw new AppError(code, `HTTP ${res.status}`);
      }
      status.value = "sent";
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
    } catch (error) {
      const err = toAppError(error, navigator.onLine === false ? "FB-02" : "FB-03");
      log.error("send failed", err.code, err.detail ?? error);
      errorCode.value = err.code;
      status.value = "error";
    }
  }

  if (status.value === "sent") {
    return (
      <div role="status" class="card p-6 sm:p-8">
        <h2 class="text-ok text-lg font-semibold">✓ {ui.successTitle}</h2>
        <p class="text-muted mt-1">{ui.successText}</p>
        <button
          type="button"
          class="btn-secondary mt-5"
          onClick={() => {
            form.value = { ...form.value, toolName: "", message: "", botcheck: "" };
            touched.value = false;
            status.value = "idle";
          }}
        >
          {ui.another}
        </button>
      </div>
    );
  }

  const f = form.value;
  const isTool = f.type === "tool";

  return (
    <form class="card overflow-hidden" onSubmit={submit} noValidate>
      {/* Two plain tabs instead of a separate "type" question. */}
      <div class="border-line grid grid-cols-2 border-b" role="tablist">
        {FEEDBACK_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={f.type === t}
            onClick={() => {
              set({ type: t });
              touched.value = false;
            }}
            class={`min-h-12 border-b-2 text-sm font-semibold transition ${
              f.type === t
                ? "border-accent text-ink"
                : "text-muted hover:text-ink border-transparent"
            }`}
          >
            {ui[`type.${t}`]}
          </button>
        ))}
      </div>

      <div class="space-y-4 p-4 sm:p-6">
        {isTool ? (
          <>
            <Field id="fb-tool-name" label={ui.toolName!} error={err("toolName")}>
              {(id, db) => (
                <TextInput
                  id={id}
                  aria-describedby={db}
                  value={f.toolName}
                  maxLength={TOOL_NAME_MAX}
                  placeholder={ui.toolNamePlaceholder}
                  autoComplete="off"
                  onValue={(v) => set({ toolName: v })}
                />
              )}
            </Field>

            {matches.value.length > 0 && (
              <div class="bg-surface-2 rounded-xl p-3 text-sm" aria-live="polite">
                <p class="text-muted">{ui.exists}</p>
                <ul class="mt-1">
                  {matches.value.map((t) => (
                    <li key={t.id}>
                      <a href={t.href} class="text-accent-text font-medium hover:underline">
                        {t.name} →
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Field id="fb-message" label={ui.details!} error={err("messageLong")}>
              {(id, db) => (
                <TextArea
                  id={id}
                  aria-describedby={db}
                  rows={3}
                  value={f.message}
                  placeholder={ui.detailsPlaceholder}
                  onValue={(v) => set({ message: v })}
                />
              )}
            </Field>
          </>
        ) : (
          <>
            <Field label={ui.tool!}>
              {(id) => (
                <Select
                  id={id}
                  value={f.toolId}
                  onValue={(v) => set({ toolId: v })}
                  options={[
                    { value: "", label: ui.toolNone! },
                    ...tools.map((t) => ({ value: t.id, label: t.name })),
                  ]}
                />
              )}
            </Field>
            <Field id="fb-message" label={ui.message!} error={err("messageShort", "messageLong")}>
              {(id, db) => (
                <TextArea
                  id={id}
                  aria-describedby={db}
                  rows={5}
                  maxLength={MESSAGE_MAX + 200}
                  value={f.message}
                  placeholder={ui.messagePlaceholder}
                  onValue={(v) => set({ message: v })}
                />
              )}
            </Field>
          </>
        )}

        {!isTool && logCount > 0 && (
          <Toggle checked={attachLogs.value} onToggle={(v) => (attachLogs.value = v)}>
            <span class="text-sm font-normal">{ui.attachLogs}</span>
          </Toggle>
        )}

        {/* Honeypot for bots: hidden from people and screen readers. */}
        <input
          type="text"
          name="botcheck"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          class="hidden"
          value={f.botcheck}
          onInput={(e) => set({ botcheck: e.currentTarget.value })}
        />

        {status.value === "error" && (
          <p role="alert" class="text-bad text-sm">
            {userMessage(errorCode.value ?? "FB-03", locale)}
          </p>
        )}

        <div class="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-muted text-xs">{ui.privacy}</p>
          <button
            type="submit"
            class="btn-primary sm:min-w-32"
            disabled={status.value === "sending"}
          >
            {status.value === "sending"
              ? ui.sending
              : status.value === "error"
                ? ui.retry
                : ui.send}
          </button>
        </div>
      </div>
    </form>
  );
}
