import { batch, useComputed, useSignal, useSignalEffect } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import { calcTotals } from "../../../lib/documents/calc";
import { DOC_CONFIG } from "../../../lib/documents/config";
import { convertDocument } from "../../../lib/documents/convert";
import { DOC_LABELS } from "../../../lib/documents/labels";
import {
  createDocument,
  emptyParty,
  sampleDocument,
  todayIso,
} from "../../../lib/documents/defaults";
import { financialYear, formatDocNumber } from "../../../lib/documents/numbering";
import {
  CURRENCIES,
  FREIGHT_TERMS,
  PAYMENT_MODES,
  type CopyLabel,
  type DocType,
  type DocumentData,
  type OutputOptions,
  type PaperSize,
  type Party,
} from "../../../lib/documents/types";
import { validateDocument, type Issue } from "../../../lib/documents/validate";
import { validateGstin } from "../../../lib/gst/gstin";
import { SELECTABLE_STATES, type StateCode } from "../../../lib/gst/states";
import { formatBp, formatInr } from "../../../lib/money";
import * as storage from "../../../lib/storage";
import type { Locale } from "../../../lib/words";
import { Icon } from "../Icon";
import * as I from "../../icons";
import { Field, Section, Select, TextArea, TextInput, Toggle } from "./fields";
import { fileToDataUrl } from "./image";
import { ItemsEditor } from "./ItemsEditor";
import type { DocUiKey, DocUiMessages } from "./messages";
import { downloadBlob, makePdf, pdfFileName, prefetchPdf, printPdf, sharePdf } from "./pdf-actions";
import { recordToolUse } from "../ui/record-use";
import { Preview } from "./Preview";
import { logger } from "../../../lib/log";
import { toAppError, userMessage } from "../../../lib/errors";
import { isBackupDue } from "../../../lib/saved-data";
import type { SaveUi } from "../ui/save-keys";
import { SaveBadge, SaveFailedBanner, SaveStatus } from "../ui/SaveStatus";
import { tidySoon, useAutosave } from "../ui/use-autosave";

const log = logger("doc");

export interface ConvertTarget {
  type: DocType;
  label: string;
  href: string;
}

interface Props {
  type: DocType;
  locale: Locale;
  messages: DocUiMessages;
  convertTargets?: ConvertTarget[];
  saveUi: SaveUi;
  /** The "Your data" page (backup, restore, free up space). */
  dataHref: string;
}

const PAPERS: PaperSize[] = ["a4", "a5", "thermal80", "thermal58"];
const COPY_SETS: CopyLabel[][] = [
  ["original"],
  ["original", "duplicate"],
  ["original", "duplicate", "triplicate"],
];

export default function DocumentTool({
  type,
  locale,
  messages,
  convertTargets = [],
  saveUi,
  dataHref,
}: Props) {
  const m = (k: DocUiKey) => messages[k];
  const cfg = DOC_CONFIG[type];

  const doc = useSignal<DocumentData>(createDocument(type));
  const ready = useSignal(false);
  const paper = useSignal<PaperSize>("a4");
  const copies = useSignal<1 | 2 | 3>(cfg.defaultCopies);
  const docLocale = useSignal<Locale>(locale);
  const tab = useSignal<"form" | "preview">("form");
  const busy = useSignal<"" | "download" | "share" | "print">("");
  const issues = useSignal<{ errors: Issue[]; warnings: Issue[] } | null>(null);
  const toast = useSignal("");
  const counter = useSignal(0);
  const backupDue = useSignal(false);
  // The document as loaded from the device: not saved again until the user changes something.
  const loadedDoc = useRef<DocumentData | null>(null);
  // Autosave the draft: after a pause, every 2 s while typing, and at once when the page is hidden.
  const saveState = useAutosave(
    doc,
    storage.saveDraft,
    (d) => !ready.value || d === loadedDoc.current,
  );

  const totals = useComputed(() => calcTotals(doc.value));
  const options = useComputed<OutputOptions>(() => ({
    paper: paper.value,
    copies: COPY_SETS[copies.value - 1]!,
    locale: docLocale.value,
  }));
  const fy = useComputed(() => {
    try {
      return financialYear(doc.value.date);
    } catch {
      return financialYear(todayIso());
    }
  });
  const nextNumber = useComputed(() => {
    try {
      return formatDocNumber(type, doc.value.date, counter.value + 1);
    } catch {
      return "";
    }
  });

  // ---- Load draft / profile once on the client ----
  useEffect(() => {
    const draft = storage.loadDraft(type);
    const profile = storage.loadProfile();
    const prefs = storage.loadPrefs();
    batch(() => {
      if (draft) doc.value = draft;
      else if (profile) {
        doc.value = {
          ...doc.value,
          seller: profile.seller,
          placeOfSupply: profile.seller.stateCode,
          buyer: emptyParty(profile.seller.stateCode),
          bank: profile.bank,
          upi: profile.upi,
          terms: profile.terms ?? "",
          logoDataUrl: profile.logoDataUrl,
          signatureDataUrl: profile.signatureDataUrl,
        };
      }
      if (prefs.paper && PAPERS.includes(prefs.paper as PaperSize))
        paper.value = prefs.paper as PaperSize;
      if (prefs.docLocale) docLocale.value = prefs.docLocale;
      loadedDoc.current = doc.value;
      ready.value = true;
    });
    if (profile) {
      const now = new Date();
      storage.markDataSince(now);
      backupDue.value = isBackupDue(storage.loadBackupInfo(), now);
    }
    tidySoon();
  }, []);

  useSignalEffect(() => {
    counter.value = storage.loadCounter(type, fy.value);
  });

  // When saving stops working, say once in full why (the status line stays red meanwhile).
  const saveFailed = useComputed(() => saveState.value === "failed");
  useSignalEffect(() => {
    if (saveFailed.value) flash(userMessage("STO-01", locale));
  });

  // Re-check issues live once the user has tried to download.
  useSignalEffect(() => {
    const current = doc.value;
    if (issues.peek()) issues.value = validateDocument(current);
  });

  const set = (patch: Partial<DocumentData>) => (doc.value = { ...doc.value, ...patch });
  const setExtra = (patch: Partial<DocumentData["extra"]>) =>
    (doc.value = { ...doc.value, extra: { ...doc.value.extra, ...patch } });
  const setParty = (role: "seller" | "buyer" | "shipTo", patch: Partial<Party>) => {
    const current =
      (role === "shipTo" ? doc.value.shipTo : doc.value[role]) ??
      emptyParty(doc.value.placeOfSupply);
    const next = { ...current, ...patch };
    const extra: Partial<DocumentData> = {};
    // A valid buyer GSTIN tells us the state; default the place of supply to it.
    if (patch.gstin !== undefined) {
      const r = validateGstin(patch.gstin);
      if (r.ok) {
        next.stateCode = r.stateCode;
        if (role === "buyer" && !doc.value.shipTo?.name) extra.placeOfSupply = r.stateCode;
        if (role === "shipTo") extra.placeOfSupply = r.stateCode;
      }
    }
    if (patch.stateCode && role === "buyer" && !doc.value.shipTo?.name)
      extra.placeOfSupply = patch.stateCode;
    if (patch.stateCode && role === "shipTo") extra.placeOfSupply = patch.stateCode;
    doc.value = { ...doc.value, ...extra, [role]: next };
  };

  const flash = (text: string) => {
    toast.value = text;
    window.setTimeout(() => {
      if (toast.value === text) toast.value = "";
    }, 3000);
  };

  // Start downloading the PDF engine and fonts (~1 MB, lazy) once the user starts filling in,
  // so Download is instant even on phones where there is no hover.
  const warmed = useRef(false);
  const warmUp = () => {
    if (warmed.current) return;
    warmed.current = true;
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void })
      .requestIdleCallback;
    if (idle) idle(prefetchPdf);
    else setTimeout(prefetchPdf, 200);
  };

  // ---- Actions ----
  async function run(action: "download" | "share" | "print") {
    const result = validateDocument(doc.value);
    issues.value = result;
    if (result.errors.length) {
      tab.value = "form";
      document.getElementById(fieldId(result.errors[0]!.path))?.focus();
      document
        .getElementById("doc-issues")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    busy.value = action;
    try {
      let current = doc.value;
      if (!current.number) {
        current = { ...current, number: nextNumber.value };
        doc.value = current;
        storage.saveCounter(type, fy.value, counter.value + 1);
        counter.value += 1;
      }
      const blob = await makePdf(current, options.value);
      const name = pdfFileName(current);
      if (action === "download") downloadBlob(blob, name);
      else if (action === "print") printPdf(blob, name);
      else {
        const text = `${current.seller.name}: ${current.number} · ${formatInr(totals.value.grandTotal)}. ${m("docui.share.text")}`;
        if ((await sharePdf(blob, name, text)) === "fallback") flash(userMessage("PDF-03", locale));
      }
      recordToolUse("output");
      storage.savePrefs({ paper: paper.value, docLocale: docLocale.value });
    } catch (e) {
      const err = toAppError(e, "PDF-02");
      log.error(`${action} failed for ${type}`, err.code, err.detail ?? e);
      flash(userMessage(err.code, locale));
    } finally {
      busy.value = "";
    }
  }

  function saveProfile() {
    const d = doc.value;
    const ok = storage.saveProfile({
      seller: d.seller,
      bank: d.bank,
      upi: d.upi,
      terms: d.terms,
      logoDataUrl: d.logoDataUrl,
      signatureDataUrl: d.signatureDataUrl,
    });
    if (ok) {
      storage.markDataSince(new Date());
      void storage.keepData(true);
    }
    flash(ok ? m("docui.profile.saved") : userMessage("STO-01", locale));
  }

  function snoozeBackup() {
    storage.snoozeBackupReminder(new Date());
    backupDue.value = false;
  }

  function reset(sample: boolean) {
    if (!sample && !window.confirm(m("docui.clearConfirm"))) return;
    const profile = storage.loadProfile();
    const fresh = sample ? sampleDocument(type) : createDocument(type);
    if (!sample && profile) {
      fresh.seller = profile.seller;
      fresh.placeOfSupply = profile.seller.stateCode;
      fresh.bank = profile.bank;
      fresh.upi = profile.upi;
      fresh.terms = profile.terms ?? "";
      fresh.logoDataUrl = profile.logoDataUrl;
      fresh.signatureDataUrl = profile.signatureDataUrl;
    }
    issues.value = null;
    doc.value = fresh;
  }

  function convert(target: ConvertTarget) {
    const converted = convertDocument(doc.value, target.type, { number: "", date: todayIso() });
    storage.saveDraft(converted);
    // The phone app changes screens without a page load (a load would forget the way back).
    if (import.meta.env.PUBLIC_APP === "1")
      void import("astro:transitions/client").then((m) => m.navigate(target.href));
    else window.location.href = target.href;
  }

  async function pickImage(kind: "logoDataUrl" | "signatureDataUrl", file?: File) {
    if (!file) return;
    try {
      set({ [kind]: await fileToDataUrl(file, kind === "logoDataUrl" ? 360 : 480) });
    } catch (e) {
      const err = toAppError(e, "IMG-03");
      log.warn("image upload", err.code);
      flash(userMessage(err.code, locale));
    }
  }

  // ---- Helpers for issues ----
  const issueList = issues.value;
  const errorPaths = new Set(issueList?.errors.map((e) => e.path) ?? []);
  const warnPaths = new Set(issueList?.warnings.map((e) => e.path) ?? []);
  const errorRows = new Set(
    (issueList?.errors ?? [])
      .filter((e) => e.path.startsWith("items."))
      .map((e) => e.path.split(".")[1]!),
  );
  const issueText = (i: Issue) =>
    `${i.row ? `${m("docui.issue.row")} ${i.row}: ` : ""}${m(`docui.issue.${i.code}` as DocUiKey)}`;
  const err = (path: string, code: Issue["code"]) =>
    errorPaths.has(path) ? m(`docui.issue.${code}` as DocUiKey) : false;
  const warn = (path: string, code: Issue["code"]) =>
    warnPaths.has(path) ? m(`docui.issue.${code}` as DocUiKey) : false;

  const d = doc.value;
  const t = totals.value;
  const stateOptions = SELECTABLE_STATES.map((s) => ({
    value: s.code as StateCode,
    label: `${s.code} · ${s[locale]}`,
  }));
  const showTaxToggle = cfg.tax === "optional";

  const partyFields = (role: "seller" | "buyer" | "shipTo", p: Party) => (
    <div class="grid gap-3 sm:grid-cols-2">
      <Field
        id={fieldId(`${role}.name`)}
        label={role === "seller" ? m("docui.field.businessName") : m("docui.field.name")}
        error={
          role !== "shipTo" && err(`${role}.name`, role === "seller" ? "sellerName" : "buyerName")
        }
        class="sm:col-span-2"
      >
        {(id, db) => (
          <TextInput
            id={id}
            aria-describedby={db}
            value={p.name}
            onValue={(v) => setParty(role, { name: v })}
            autoComplete="organization"
            invalid={errorPaths.has(`${role}.name`)}
          />
        )}
      </Field>
      <Field
        id={fieldId(`${role}.gstin`)}
        label={m("docui.field.gstin")}
        warn={
          role !== "shipTo" &&
          warn(`${role}.gstin`, role === "seller" ? "sellerGstin" : "buyerGstin")
        }
      >
        {(id, db) => (
          <TextInput
            id={id}
            aria-describedby={db}
            value={p.gstin ?? ""}
            onValue={(v) =>
              setParty(role, { gstin: v.toUpperCase().replace(/\s/g, "").slice(0, 15) })
            }
            class="font-mono uppercase"
            spellcheck={false}
            autoCapitalize="characters"
          />
        )}
      </Field>
      <Field label={m("docui.field.state")}>
        {(id) => (
          <Select
            id={id}
            value={p.stateCode}
            onValue={(v) => setParty(role, { stateCode: v })}
            options={stateOptions}
          />
        )}
      </Field>
      <Field label={m("docui.field.address")} class="sm:col-span-2">
        {(id) => (
          <TextArea
            id={id}
            value={p.address}
            onValue={(v) => setParty(role, { address: v })}
            rows={2}
          />
        )}
      </Field>
      <Field label={m("docui.field.phone")}>
        {(id) => (
          <TextInput
            id={id}
            type="tel"
            inputMode="tel"
            value={p.phone ?? ""}
            onValue={(v) => setParty(role, { phone: v })}
          />
        )}
      </Field>
    </div>
  );

  return (
    <div class="pb-28 lg:pb-0" onInputCapture={warmUp} onClickCapture={warmUp}>
      {/* Toolbar */}
      <div class="card mb-4 flex flex-wrap items-end gap-3 p-3 sm:p-4">
        <Field label={m("docui.printLanguage")} class="w-[calc(50%-0.375rem)] sm:w-36">
          {(id) => (
            <Select
              id={id}
              value={docLocale.value}
              onValue={(v) => (docLocale.value = v)}
              options={[
                { value: "en", label: "English" },
                { value: "hi", label: "हिंदी" },
              ]}
            />
          )}
        </Field>
        <Field label={m("docui.paper")} class="w-[calc(50%-0.375rem)] sm:w-40">
          {(id) => (
            <Select
              id={id}
              value={paper.value}
              onValue={(v) => (paper.value = v)}
              options={PAPERS.map((p) => ({ value: p, label: m(`docui.paper.${p}` as DocUiKey) }))}
            />
          )}
        </Field>
        <Field label={m("docui.copies")} class="w-full sm:w-64">
          {(id) => (
            <Select
              id={id}
              value={copies.value}
              onValue={(v) => (copies.value = v)}
              options={([1, 2, 3] as const).map((n) => ({
                value: n,
                label: m(`docui.copies.${n}` as DocUiKey),
              }))}
            />
          )}
        </Field>
        <div class="flex w-full gap-2 sm:ml-auto sm:w-auto">
          <button
            type="button"
            class="btn-secondary flex-1 sm:flex-none"
            onClick={() => reset(true)}
          >
            <Icon d={I.sparkles} class="size-4" />
            {m("docui.sample")}
          </button>
          <button type="button" class="btn-ghost flex-1 sm:flex-none" onClick={() => reset(false)}>
            <Icon d={I.plus} class="size-4" />
            {m("docui.clear")}
          </button>
        </div>
      </div>

      {/* Mobile tabs */}
      <div class="bg-surface-2 mb-4 grid grid-cols-2 gap-1 rounded-xl p-1 lg:hidden" role="tablist">
        {(["form", "preview"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab.value === k}
            onClick={() => (tab.value = k)}
            class={`min-h-10 rounded-lg text-sm font-semibold transition ${
              tab.value === k
                ? "bg-surface text-ink shadow-(--shadow-card)"
                : "text-muted hover:text-ink"
            }`}
          >
            <span class="inline-flex items-center gap-2">
              <Icon d={k === "form" ? I.edit : I.eye} class="size-4" />
              {k === "form" ? m("docui.tabForm") : m("docui.tabPreview")}
            </span>
          </button>
        ))}
      </div>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
        {/* ---------- Form ---------- */}
        <div class={`min-w-0 space-y-4 ${tab.value === "form" ? "" : "hidden lg:block"}`}>
          {saveFailed.value && (
            <SaveFailedBanner
              message={userMessage("STO-01", locale)}
              ui={saveUi}
              dataHref={dataHref}
            />
          )}
          {issueList && (issueList.errors.length > 0 || issueList.warnings.length > 0) && (
            <div id="doc-issues" role="alert" class="space-y-2">
              {issueList.errors.length > 0 && (
                <div class="bg-bad-soft text-bad rounded-xl p-4 text-sm">
                  <p class="flex items-center gap-2 font-semibold">
                    <Icon d={I.alert} class="size-4" />
                    {m("docui.issue.title")}
                  </p>
                  <ul class="mt-1 list-disc pl-6">
                    {issueList.errors.map((i) => (
                      <li key={i.path + i.code}>{issueText(i)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {issueList.warnings.length > 0 && (
                <div class="bg-warn-soft text-warn rounded-xl p-4 text-sm">
                  <p class="flex items-center gap-2 font-semibold">
                    <Icon d={I.info} class="size-4" />
                    {m("docui.issue.warnTitle")}
                  </p>
                  <ul class="mt-1 list-disc pl-6">
                    {issueList.warnings.map((i) => (
                      <li key={i.path + i.code}>{issueText(i)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <Section
            title={m("docui.section.details")}
            icon={<Icon d={I.invoice} class="text-accent-text size-5" />}
          >
            <div class="grid gap-3 sm:grid-cols-2">
              <Field
                id={fieldId("number")}
                label={m("docui.field.number")}
                hint={!d.number ? `${m("docui.field.numberAuto")}: ${nextNumber.value}` : undefined}
                error={err("number", "number")}
              >
                {(id, db) => (
                  <TextInput
                    id={id}
                    aria-describedby={db}
                    value={d.number}
                    placeholder={nextNumber.value}
                    onValue={(v) => set({ number: v.slice(0, 16) })}
                    class="font-mono"
                    invalid={errorPaths.has("number")}
                  />
                )}
              </Field>
              <Field label={m("docui.field.date")}>
                {(id) => (
                  <TextInput
                    id={id}
                    type="date"
                    value={d.date}
                    onValue={(v) => v && set({ date: v })}
                  />
                )}
              </Field>
              {cfg.fields.map((f) => (
                <ExtraField
                  key={f}
                  field={f}
                  doc={d}
                  locale={locale}
                  m={m}
                  id={fieldId(`extra.${f}`)}
                  error={f === "refInvoiceNo" ? err("extra.refInvoiceNo", "refInvoice") : false}
                  onChange={setExtra}
                />
              ))}
              {type !== "receipt" && (
                <Field
                  label={m("docui.field.placeOfSupply")}
                  warn={warn("placeOfSupply", "buyerStateMismatch")}
                >
                  {(id, db) => (
                    <Select
                      id={id}
                      aria-describedby={db}
                      value={d.placeOfSupply}
                      onValue={(v) => set({ placeOfSupply: v })}
                      options={stateOptions}
                    />
                  )}
                </Field>
              )}
            </div>
            {(showTaxToggle || t.taxApplied) && (
              <div class="mt-3 flex flex-wrap gap-x-6">
                {showTaxToggle && (
                  <Toggle checked={d.taxEnabled} onToggle={(v) => set({ taxEnabled: v })}>
                    {m("docui.field.applyTax")}
                  </Toggle>
                )}
                {t.taxApplied && (
                  <Toggle checked={d.reverseCharge} onToggle={(v) => set({ reverseCharge: v })}>
                    {m("docui.field.reverseCharge")}
                  </Toggle>
                )}
              </div>
            )}
          </Section>

          <Section
            title={m("docui.section.seller")}
            icon={<Icon d={I.home} class="text-accent-text size-5" />}
            aside={
              <button
                type="button"
                onClick={saveProfile}
                class="btn-ghost text-accent-text min-h-9 px-2 text-xs"
              >
                <Icon d={I.save} class="size-4" />
                <span class="hidden sm:inline">{m("docui.profile.save")}</span>
              </button>
            }
          >
            {partyFields("seller", d.seller)}
            {backupDue.value && (
              <div class="bg-accent-soft text-accent-soft-ink mt-4 rounded-xl p-3 text-sm">
                <p class="flex items-start gap-2">
                  <Icon d={I.shieldCheck} class="mt-0.5 size-4 shrink-0" />
                  {saveUi["save.due"]}
                </p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <a href={dataHref} class="btn-primary min-h-11">
                    {saveUi["save.dueAction"]}
                  </a>
                  <button type="button" class="btn-ghost min-h-11" onClick={snoozeBackup}>
                    {saveUi["save.later"]}
                  </button>
                </div>
              </div>
            )}
          </Section>

          <Section
            title={
              cfg.roles
                ? DOC_LABELS[locale].role[cfg.roles.to]
                : type === "receipt"
                  ? m("docui.section.receivedFrom")
                  : m("docui.section.buyer")
            }
            icon={<Icon d={I.user} class="text-accent-text size-5" />}
          >
            {partyFields("buyer", d.buyer)}
            {cfg.shipTo && (
              <div class="border-line mt-4 border-t pt-2">
                <Toggle
                  checked={!!d.shipTo}
                  onToggle={(v) => set({ shipTo: v ? emptyParty(d.buyer.stateCode) : undefined })}
                >
                  {m("docui.field.shipTo")}
                </Toggle>
                {d.shipTo && <div class="mt-3">{partyFields("shipTo", d.shipTo)}</div>}
              </div>
            )}
          </Section>

          <Section
            title={m("docui.section.items")}
            icon={<Icon d={I.package} class="text-accent-text size-5" />}
            aside={<span class="chip">{d.items.length}</span>}
          >
            <ItemsEditor
              items={d.items}
              totals={t}
              mode={cfg.itemMode}
              showTax={t.taxApplied}
              cumulative={!!cfg.cumulativeQty}
              errorRows={errorRows}
              m={m}
              onChange={(items) => set({ items })}
            />
            <TotalsSummary total={t.grandTotal} m={m} />
          </Section>

          {cfg.payment && (
            <Section
              title={m("docui.section.payment")}
              icon={<Icon d={I.banknote} class="text-accent-text size-5" />}
            >
              <div class="grid gap-3 sm:grid-cols-2">
                <Field
                  id={fieldId("upi.vpa")}
                  label={m("docui.field.upiVpa")}
                  warn={warn("upi.vpa", "upiVpa")}
                >
                  {(id, db) => (
                    <TextInput
                      id={id}
                      aria-describedby={db}
                      placeholder="name@okaxis"
                      value={d.upi?.vpa ?? ""}
                      onValue={(v) =>
                        set({ upi: { vpa: v.trim(), payeeName: d.upi?.payeeName ?? "" } })
                      }
                      spellcheck={false}
                      autoCapitalize="off"
                    />
                  )}
                </Field>
                <Field label={m("docui.field.upiName")}>
                  {(id) => (
                    <TextInput
                      id={id}
                      placeholder={d.seller.name}
                      value={d.upi?.payeeName ?? ""}
                      onValue={(v) => set({ upi: { vpa: d.upi?.vpa ?? "", payeeName: v } })}
                    />
                  )}
                </Field>
                {(["name", "accountNo", "ifsc", "branch"] as const).map((k) => (
                  <Field
                    key={k}
                    label={m(`docui.field.${k === "name" ? "bankName" : k}` as DocUiKey)}
                  >
                    {(id) => (
                      <TextInput
                        id={id}
                        value={d.bank?.[k] ?? ""}
                        inputMode={k === "accountNo" ? "numeric" : undefined}
                        class={k === "ifsc" ? "font-mono uppercase" : ""}
                        onValue={(v) =>
                          set({
                            bank: {
                              name: d.bank?.name ?? "",
                              accountNo: d.bank?.accountNo ?? "",
                              ifsc: d.bank?.ifsc ?? "",
                              branch: d.bank?.branch ?? "",
                              [k]: k === "ifsc" ? v.toUpperCase() : v,
                            },
                          })
                        }
                      />
                    )}
                  </Field>
                ))}
              </div>
            </Section>
          )}

          <Section
            title={m("docui.section.notes")}
            icon={<Icon d={I.edit} class="text-accent-text size-5" />}
          >
            <div class="grid gap-3">
              <Field label={m("docui.field.notes")}>
                {(id) => (
                  <TextArea id={id} value={d.notes ?? ""} onValue={(v) => set({ notes: v })} />
                )}
              </Field>
              <Field label={m("docui.field.terms")}>
                {(id) => (
                  <TextArea id={id} value={d.terms ?? ""} onValue={(v) => set({ terms: v })} />
                )}
              </Field>
            </div>
          </Section>

          <Section
            title={m("docui.section.branding")}
            icon={<Icon d={I.image} class="text-accent-text size-5" />}
          >
            <div class="grid gap-4 sm:grid-cols-2">
              {(["logoDataUrl", "signatureDataUrl"] as const).map((k) => (
                <div key={k}>
                  <p class="field-label">
                    {m(k === "logoDataUrl" ? "docui.field.logo" : "docui.field.signature")}
                  </p>
                  <div class="border-line bg-surface-2/50 flex items-center gap-3 rounded-xl border border-dashed p-3">
                    <span class="bg-paper flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                      {d[k] ? (
                        <img src={d[k]} alt="" class="max-h-full max-w-full object-contain" />
                      ) : (
                        <Icon d={I.image} class="size-6 text-black/30" />
                      )}
                    </span>
                    <div class="min-w-0 flex-1">
                      <label class="btn-secondary min-h-9 cursor-pointer">
                        <Icon d={I.plus} class="size-4" />
                        {m("docui.field.upload")}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          class="sr-only"
                          onChange={(e) => {
                            void pickImage(k, e.currentTarget.files?.[0]);
                            e.currentTarget.value = "";
                          }}
                        />
                      </label>
                      {d[k] ? (
                        <button
                          type="button"
                          class="btn-ghost text-bad ml-1 min-h-9 px-2"
                          onClick={() => set({ [k]: undefined })}
                        >
                          {m("docui.field.removeImage")}
                        </button>
                      ) : (
                        <p class="text-muted mt-1 text-xs">{m("docui.field.imageHint")}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ---------- Preview + actions ---------- */}
        <aside class={`min-w-0 ${tab.value === "preview" ? "" : "hidden lg:block"}`}>
          <div class="space-y-3 lg:sticky lg:top-20">
            <div class="hidden gap-2 lg:grid lg:grid-cols-[1fr_auto_auto]">
              <ActionButtons busy={busy.value} m={m} onRun={run} />
            </div>
            <div class="bg-surface-2 border-line max-h-[calc(100dvh-11rem)] overflow-auto rounded-2xl border p-3 sm:p-4">
              <Preview
                doc={d}
                totals={t}
                options={options.value}
                numberPlaceholder={nextNumber.value}
              />
            </div>
            {convertTargets.length > 0 && (
              <div class="flex flex-wrap gap-2">
                {convertTargets.map((c) => (
                  <button
                    key={c.type}
                    type="button"
                    class="btn-secondary min-h-9"
                    onClick={() => convert(c)}
                  >
                    <Icon d={I.arrowRight} class="size-4" />
                    {m("docui.action.convert")}: {c.label}
                  </button>
                ))}
              </div>
            )}
            <SaveStatus state={saveState.value} ui={saveUi} dataHref={dataHref} />
          </div>
        </aside>
      </div>

      {/* Sticky bottom bar on phones and tablets */}
      <div class="border-line bg-surface/95 fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div class="mx-auto flex max-w-3xl items-center gap-2">
          <div class="mr-auto min-w-0">
            <p class="text-muted text-xs">
              {m("docui.summary.total")} · {d.items.length} {m("docui.summary.items")} ·{" "}
              <SaveBadge state={saveState.value} ui={saveUi} />
            </p>
            <p class="truncate text-lg font-bold tabular-nums">{formatInr(t.grandTotal)}</p>
          </div>
          <ActionButtons busy={busy.value} m={m} onRun={run} compact />
        </div>
      </div>

      {toast.value && (
        <div
          role="status"
          class="bg-ink text-canvas fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm rounded-xl px-4 py-3 text-center text-sm shadow-(--shadow-pop) lg:bottom-6"
        >
          {toast.value}
        </div>
      )}
    </div>
  );
}

function TotalsSummary({ total, m }: { total: number; m: (k: DocUiKey) => string }) {
  return (
    <div class="bg-accent-soft text-accent-soft-ink mt-4 flex items-center justify-between rounded-xl px-4 py-3">
      <span class="text-sm font-medium">{m("docui.summary.total")}</span>
      <span class="text-xl font-bold tabular-nums">{formatInr(total)}</span>
    </div>
  );
}

function ActionButtons({
  busy,
  m,
  onRun,
  compact = false,
}: {
  busy: string;
  m: (k: DocUiKey) => string;
  onRun: (a: "download" | "share" | "print") => void;
  compact?: boolean;
}) {
  return (
    <>
      <button
        type="button"
        class="btn-primary"
        disabled={!!busy}
        onClick={() => onRun("download")}
        onPointerEnter={prefetchPdf}
        onFocus={prefetchPdf}
      >
        <Icon d={I.download} class="size-4" />
        {busy === "download"
          ? m("docui.action.working")
          : compact
            ? "PDF"
            : m("docui.action.download")}
      </button>
      <button
        type="button"
        class="btn-secondary"
        disabled={!!busy}
        onClick={() => onRun("share")}
        onPointerEnter={prefetchPdf}
        aria-label={m("docui.action.share")}
      >
        <Icon d={I.share} class="size-4" />
        <span class={compact ? "sr-only" : ""}>{m("docui.action.share")}</span>
      </button>
      <button
        type="button"
        class="btn-secondary"
        disabled={!!busy}
        onClick={() => onRun("print")}
        onPointerEnter={prefetchPdf}
        aria-label={m("docui.action.print")}
      >
        <Icon d={I.printer} class="size-4" />
        <span class={compact ? "sr-only" : ""}>{m("docui.action.print")}</span>
      </button>
    </>
  );
}

/** DOM id for a form path, so validation can focus the field. */
function fieldId(path: string) {
  return `doc-${path.replace(/\./g, "-")}`;
}

const DATE_FIELDS = new Set(["dueDate", "validTill", "refInvoiceDate", "deliveryDate"]);
const TDS_OPTIONS = [0, 100, 200, 1000];
const RETENTION_OPTIONS = [0, 250, 500, 1000];

/** One "document details" field, with the right control for its type. */
function ExtraField({
  field,
  doc,
  locale,
  m,
  id,
  error,
  onChange,
}: {
  field: keyof DocumentData["extra"];
  doc: DocumentData;
  locale: Locale;
  m: (k: DocUiKey) => string;
  id: string;
  error: string | false;
  onChange: (patch: Partial<DocumentData["extra"]>) => void;
}) {
  const L = DOC_LABELS[locale];
  const label = m(`docui.field.${field}` as DocUiKey);
  const e = doc.extra;
  const control = (cid: string, db?: string) => {
    switch (field) {
      case "paymentMode":
        return (
          <Select
            id={cid}
            value={e.paymentMode ?? "cash"}
            onValue={(v) => onChange({ paymentMode: v })}
            options={PAYMENT_MODES.map((p) => ({ value: p, label: L.paymentMode[p] }))}
          />
        );
      case "currency":
        return (
          <Select
            id={cid}
            value={e.currency ?? "USD"}
            onValue={(v) => onChange({ currency: v })}
            options={CURRENCIES.filter((c) => c !== "INR").map((c) => ({ value: c, label: c }))}
          />
        );
      case "freightTerms":
        return (
          <Select
            id={cid}
            value={e.freightTerms ?? "toPay"}
            onValue={(v) => onChange({ freightTerms: v })}
            options={FREIGHT_TERMS.map((f) => ({ value: f, label: L.freight[f] }))}
          />
        );
      case "tdsBp":
      case "retentionBp":
        return (
          <Select
            id={cid}
            value={e[field] ?? 0}
            onValue={(v) => onChange({ [field]: v })}
            options={(field === "tdsBp" ? TDS_OPTIONS : RETENTION_OPTIONS).map((bp) => ({
              value: bp,
              label:
                bp === 0
                  ? "—"
                  : formatBp(bp) +
                    (field === "tdsBp" && bp === 1000
                      ? " (194J)"
                      : field === "tdsBp" && bp === 200
                        ? " (194J tech.)"
                        : ""),
            }))}
          />
        );
      default:
        return (
          <TextInput
            id={cid}
            aria-describedby={db}
            type={DATE_FIELDS.has(field) ? "date" : "text"}
            inputMode={field === "exchangeRate" ? "decimal" : undefined}
            value={String(e[field] ?? "")}
            onValue={(v) => onChange({ [field]: v })}
            invalid={!!error}
          />
        );
    }
  };
  return (
    <Field id={id} label={label} error={error}>
      {(cid, db) => control(cid, db)}
    </Field>
  );
}
