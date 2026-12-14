/** "Your data" page: what this browser saved, backup, restore, and deleting items or everything. */
import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import {
  MAX_BACKUP_BYTES,
  NEARLY_FULL_SHARE,
  STORAGE_LIMIT_CHARS,
  backupFileName,
  formatBytes,
  makeBackup,
  parseBackup,
  summarize,
  type Backup,
} from "../../lib/backup";
import type { DocType } from "../../lib/documents/types";
import { userMessage, type ErrorCode } from "../../lib/errors";
import { logger } from "../../lib/log";
import * as storage from "../../lib/storage";
import type { Locale } from "../../lib/words";
import { Icon } from "./Icon";
import * as I from "../icons";
import { saveFile as saveBlob } from "./ui/save-file";

const log = logger("data");

interface Props {
  locale: Locale;
  /** "data.*" messages without the prefix. */
  ui: Record<string, string>;
  /** Tool name of each document type, for "GST Invoice (draft)". */
  docNames: Record<DocType, string>;
  invoiceHref: string;
}

type Note = { tone: "ok" | "bad"; text: string } | null;

function saveFile(text: string, name: string) {
  saveBlob(new Blob([text], { type: "application/json" }), name);
}

export default function DataManager({ locale, ui, docNames, invoiceHref }: Props) {
  const t = (key: string, vars: Record<string, string | number> = {}) =>
    Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), ui[key] ?? "");

  const items = useSignal<storage.SavedItem[] | null>(null); // null until read on the device
  const used = useSignal(0);
  const lastBackup = useSignal<string | undefined>(undefined);
  const kept = useSignal<boolean | null>(null);
  const keepAsked = useSignal(false);
  const canShare = useSignal(false);
  const pending = useSignal<Backup | null>(null);
  const confirming = useSignal<string | null>(null); // item name, or "*" for everything
  const note = useSignal<Note>(null);
  const sharing = useSignal<boolean | null>(null); // null until read on the device

  const dateFormat = new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const formatDate = (iso: string) => dateFormat.format(new Date(iso));

  const refresh = () => {
    items.value = storage.listSaved().filter((i) => i.kind !== "prefs");
    used.value = storage.usedChars();
    lastBackup.value = storage.loadBackupInfo().lastBackupAt;
  };

  useEffect(() => {
    storage.tidy();
    refresh();
    sharing.value = !storage.isSharingOff();
    void storage.keepData(true).then(async (answer) => {
      kept.value = answer ?? (await storage.isDataKept());
    });
    try {
      const probe = new File(["{}"], "backup.json", { type: "application/json" });
      canShare.value =
        typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] });
    } catch {
      canShare.value = false;
    }
  }, []);

  const label = (item: storage.SavedItem) => {
    switch (item.kind) {
      case "draft":
        return t("item.draft", { name: item.type ? docNames[item.type] : "" });
      case "profile":
        return t("item.profile");
      case "hr-letter":
        return t("item.hrLetter");
      case "salary":
        return t("item.salary");
      case "rent":
        return t("item.rent");
      case "shopping":
        return t("item.shopping");
      case "usage":
        return t("item.usage");
      case "image":
        return t("item.images", { n: item.count });
      case "counter":
        return t("item.counters", { n: item.count });
      default:
        return item.name;
    }
  };

  // ---- Backup ----
  function backup(share: boolean) {
    const now = new Date();
    const text = JSON.stringify(makeBackup(storage.exportData(), now));
    const name = backupFileName(now);
    const done = () => {
      storage.markBackedUp(now);
      refresh();
      note.value = { tone: "ok", text: t("backup.done") };
    };
    if (!share) {
      saveFile(text, name);
      done();
      return;
    }
    const file = new File([text], name, { type: "application/json" });
    navigator.share({ files: [file], title: name }).then(done, (e: unknown) => {
      if (e instanceof DOMException && e.name === "AbortError") return; // the user closed the sheet
      log.warn("share backup failed, downloading instead", e);
      saveFile(text, name);
      done();
    });
  }

  // ---- Restore ----
  function reject(code: ErrorCode) {
    log.warn("backup file rejected", code);
    note.value = { tone: "bad", text: userMessage(code, locale) };
  }

  async function pick(file: File | undefined) {
    note.value = null;
    pending.value = null;
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) return reject("STO-02");
    let text: string;
    try {
      text = await file.text();
    } catch {
      return reject("STO-02");
    }
    const parsed = parseBackup(text);
    if (!parsed.ok) return reject(parsed.code);
    if (!Object.keys(parsed.backup.entries).length) {
      note.value = { tone: "bad", text: t("restore.empty") };
      return;
    }
    pending.value = parsed.backup;
  }

  function restore() {
    const b = pending.value;
    if (!b) return;
    const result = storage.importData(b.entries);
    log.info("restore", result); // counts only, never the data
    pending.value = null;
    refresh();
    if (result.failed) note.value = { tone: "bad", text: userMessage("STO-01", locale) };
    else if (!result.restored) note.value = { tone: "bad", text: t("restore.empty") };
    else
      note.value = {
        tone: "ok",
        text: [
          t("restore.done", { n: result.restored }),
          result.skipped ? t("restore.skipped", { n: result.skipped }) : "",
        ]
          .filter(Boolean)
          .join(" "),
      };
  }

  // ---- Delete ----
  function remove(name: string) {
    if (name === "*") storage.clearAll();
    else storage.deleteSaved(name);
    confirming.value = null;
    refresh();
    note.value = { tone: "ok", text: name === "*" ? t("clear.done") : t("deleted") };
  }

  async function askKeep() {
    kept.value = await storage.keepData(false);
    keepAsked.value = true;
  }

  const list = items.value;
  const share = used.value / STORAGE_LIMIT_CHARS;
  const summary = pending.value ? summarize(Object.keys(pending.value.entries)) : null;

  return (
    <div class="space-y-4">
      {note.value && (
        <p
          role="status"
          class={`rounded-xl p-3 text-sm ${note.value.tone === "ok" ? "bg-accent-soft text-accent-soft-ink" : "bg-bad-soft text-bad"}`}
        >
          {note.value.text}
        </p>
      )}

      {/* ---- What is saved ---- */}
      <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="saved-title">
        <h2 id="saved-title" class="flex items-center gap-2 text-lg font-semibold">
          <Icon d={I.save} class="text-accent-text size-5" />
          {t("saved.title")}
        </h2>
        {list === null ? (
          <p class="text-muted text-sm">…</p>
        ) : list.length === 0 ? (
          <div class="space-y-3">
            <p class="text-muted">{t("saved.empty")}</p>
            <a href={invoiceHref} class="btn-primary min-h-11">
              {t("saved.start")}
            </a>
          </div>
        ) : (
          <>
            <div>
              <div
                class="bg-surface-2 h-2 overflow-hidden rounded-full"
                role="presentation"
                aria-hidden="true"
              >
                <div
                  class={`h-full rounded-full ${share >= NEARLY_FULL_SHARE ? "bg-bad" : "bg-accent"}`}
                  style={{ width: `${Math.min(100, Math.max(2, share * 100))}%` }}
                />
              </div>
              <p class="text-muted mt-1 text-xs">
                {t("used", {
                  used: formatBytes(used.value),
                  limit: formatBytes(STORAGE_LIMIT_CHARS),
                })}
              </p>
              {share >= NEARLY_FULL_SHARE && <p class="text-bad mt-1 text-sm">{t("nearlyFull")}</p>}
            </div>
            <ul class="divide-line divide-y">
              {list.map((item) => (
                <li key={item.name} class="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div class="min-w-0">
                    <p class="font-medium">{label(item)}</p>
                    <p class="text-muted text-xs">
                      {formatBytes(item.chars)}
                      {item.kind === "counter" && ` · ${t("item.countersNote")}`}
                    </p>
                  </div>
                  {item.kind !== "counter" &&
                    (confirming.value === item.name ? (
                      <div class="flex gap-2">
                        <button
                          type="button"
                          class="btn-secondary text-bad min-h-11"
                          onClick={() => remove(item.name)}
                        >
                          {t("deleteYes")}
                        </button>
                        <button
                          type="button"
                          class="btn-ghost min-h-11"
                          onClick={() => (confirming.value = null)}
                        >
                          {t("cancel")}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        class="btn-ghost text-bad min-h-11"
                        aria-label={`${t("delete")}: ${label(item)}`}
                        onClick={() => (confirming.value = item.name)}
                      >
                        <Icon d={I.trash} class="size-4" />
                        {t("delete")}
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          </>
        )}
        {/* The phone app keeps its data on its own: "ask the browser to keep it" does not apply. */}
        {import.meta.env.PUBLIC_APP !== "1" && kept.value === true && (
          <p class="text-muted flex items-start gap-2 text-sm">
            <Icon d={I.shieldCheck} class="text-accent-text mt-0.5 size-4 shrink-0" />
            {t("keep.yes")}
          </p>
        )}
        {import.meta.env.PUBLIC_APP !== "1" && kept.value === false && (
          <div class="text-muted space-y-2 text-sm">
            <p class="flex items-start gap-2">
              <Icon d={I.info} class="mt-0.5 size-4 shrink-0" />
              {keepAsked.value ? t("keep.denied") : t("keep.no")}
            </p>
            {!keepAsked.value && (
              <button type="button" class="btn-secondary min-h-11" onClick={askKeep}>
                {t("keep.ask")}
              </button>
            )}
          </div>
        )}
      </section>

      {/* ---- Backup ---- */}
      <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="backup-title">
        <h2 id="backup-title" class="flex items-center gap-2 text-lg font-semibold">
          <Icon d={I.download} class="text-accent-text size-5" />
          {t("backup.title")}
        </h2>
        <p class="text-muted">{t("backup.lead")}</p>
        <p class="text-sm font-medium">
          {lastBackup.value
            ? t("backup.last", { date: formatDate(lastBackup.value) })
            : t("backup.never")}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn-primary min-h-11"
            disabled={!list?.length}
            onClick={() => backup(false)}
          >
            <Icon d={I.download} class="size-4" />
            {t("backup.download")}
          </button>
          {canShare.value && (
            <button
              type="button"
              class="btn-secondary min-h-11"
              disabled={!list?.length}
              onClick={() => backup(true)}
            >
              <Icon d={I.share} class="size-4" />
              {t("backup.share")}
            </button>
          )}
        </div>
        <p class="text-muted flex items-start gap-2 text-xs">
          <Icon d={I.lock} class="mt-0.5 size-3.5 shrink-0" />
          {t("backup.private")}
        </p>
      </section>

      {/* ---- Restore ---- */}
      <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="restore-title">
        <h2 id="restore-title" class="flex items-center gap-2 text-lg font-semibold">
          <Icon d={I.upload} class="text-accent-text size-5" />
          {t("restore.title")}
        </h2>
        <p class="text-muted">{t("restore.lead")}</p>
        {pending.value && summary ? (
          <div class="border-line space-y-3 rounded-xl border p-4">
            <p class="font-medium">
              {t("restore.found", { date: formatDate(pending.value.createdAt) })}
            </p>
            <ul class="text-muted list-disc space-y-1 pl-5 text-sm">
              {summary.drafts > 0 && <li>{t("restore.drafts", { n: summary.drafts })}</li>}
              {summary.profile && <li>{t("item.profile")}</li>}
              {summary.hrLetter && <li>{t("item.hrLetter")}</li>}
              {summary.salary && <li>{t("item.salary")}</li>}
              {summary.rent && <li>{t("item.rent")}</li>}
              {summary.shopping && <li>{t("item.shopping")}</li>}
              {summary.images > 0 && <li>{t("item.images", { n: summary.images })}</li>}
              {summary.counters > 0 && <li>{t("item.counters", { n: summary.counters })}</li>}
            </ul>
            <p class="text-sm">{t("restore.replace")}</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn-primary min-h-11" onClick={restore}>
                {t("restore.confirm")}
              </button>
              <button
                type="button"
                class="btn-ghost min-h-11"
                onClick={() => (pending.value = null)}
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        ) : (
          <label class="btn-secondary min-h-11 cursor-pointer">
            <Icon d={I.upload} class="size-4" />
            {t("restore.choose")}
            <input
              type="file"
              accept=".json,application/json"
              class="sr-only"
              onChange={(e) => {
                void pick(e.currentTarget.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>
        )}
      </section>

      {/* ---- Moving to a new device ---- */}
      <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="move-title">
        <h2 id="move-title" class="flex items-center gap-2 text-lg font-semibold">
          <Icon d={I.route} class="text-accent-text size-5" />
          {t("move.title")}
        </h2>
        <ol class="list-decimal space-y-1 pl-5">
          <li>{t("move.1")}</li>
          <li>{t("move.2")}</li>
          <li>{t("move.3")}</li>
        </ol>
        <p class="bg-warn-soft text-warn rounded-xl p-3 text-sm">{t("iphone")}</p>
      </section>

      {/* ---- Anonymous usage count (src/lib/usage-report.ts) ---- */}
      {sharing.value !== null && (
        <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="share-title">
          <h2 id="share-title" class="flex items-center gap-2 text-lg font-semibold">
            <Icon d={I.trendingUp} class="text-accent-text size-5" />
            {t("share.title")}
          </h2>
          <p class="text-muted">{t("share.text")}</p>
          {/* Same look as Toggle in document/fields.tsx, without loading that module here. */}
          <label class="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium select-none">
            <input
              type="checkbox"
              checked={sharing.value}
              onChange={(e) => {
                const on = e.currentTarget.checked;
                storage.setSharingOff(!on);
                sharing.value = on;
              }}
              class="peer sr-only"
            />
            <span class="bg-line-strong peer-checked:bg-accent relative h-6 w-11 shrink-0 rounded-full transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--c-accent) after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
            {t("share.toggle")}
          </label>
        </section>
      )}

      {/* ---- Delete everything ---- */}
      {list && list.length > 0 && (
        <section class="card space-y-3 p-4 sm:p-6" aria-labelledby="clear-title">
          <h2 id="clear-title" class="flex items-center gap-2 text-lg font-semibold">
            <Icon d={I.trash} class="text-bad size-5" />
            {t("clear.title")}
          </h2>
          <p class="text-muted">{t("clear.lead")}</p>
          {confirming.value === "*" ? (
            <div class="bg-bad-soft text-bad space-y-3 rounded-xl p-4 text-sm">
              <p>{t("clear.confirm")}</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn-secondary min-h-11" onClick={() => backup(false)}>
                  <Icon d={I.download} class="size-4" />
                  {t("backup.download")}
                </button>
                <button
                  type="button"
                  class="btn-secondary text-bad min-h-11"
                  onClick={() => remove("*")}
                >
                  {t("clear.yes")}
                </button>
                <button
                  type="button"
                  class="btn-ghost min-h-11"
                  onClick={() => (confirming.value = null)}
                >
                  {t("cancel")}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              class="btn-secondary text-bad min-h-11"
              onClick={() => (confirming.value = "*")}
            >
              <Icon d={I.trash} class="size-4" />
              {t("clear.button")}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
