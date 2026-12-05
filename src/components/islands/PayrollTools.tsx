/** Rent receipt and salary slip tools (two islands in one small module). */
import { useComputed, useSignal, type Signal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import type { SaveState } from "../../lib/autosave";
import { userMessage } from "../../lib/errors";
import * as storage from "../../lib/storage";
import { addMonths, daysInMonth } from "../../lib/gst/dates";
import { newId, todayIso } from "../../lib/basics";
import { formatBp, formatInr } from "../../lib/money";
import {
  calcSalary,
  esiEmployee,
  pfEmployee,
  rentMonths,
  rentWarnings,
  type PayLine,
  type RentReceiptInput,
  type SalarySlipInput,
} from "../../lib/payroll";
import type { Locale } from "../../lib/words";
import { amountInWords } from "../../lib/words";
import {
  Field,
  MoneyInput,
  NumberInput,
  Section,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "./document/fields";
import { fileToDataUrl } from "./document/image";
import { downloadBlob, loadFonts } from "./document/pdf-actions";
import { recordToolUse } from "./ui/record-use";
import { Icon } from "./Icon";
import * as I from "../icons";
import { DownloadButton } from "./DownloadButton";
import type { SaveUi } from "./ui/save-keys";
import { SaveFailedBanner, SaveStatus } from "./ui/SaveStatus";
import { tidySoon, useAutosave } from "./ui/use-autosave";

type L = Record<string, string>;
interface Props {
  ui: L;
  locale: Locale;
  saveUi: SaveUi;
  /** The "Your data" page (backup, restore, free up space). */
  dataHref: string;
}

/** Form data kept on the device (storage.ts) and autosaved; saved fields win over the defaults. */
function useStored<T extends object>(
  load: () => Partial<T> | null,
  save: (value: T) => boolean,
  initial: T,
): [Signal<T>, Signal<SaveState>] {
  const s = useSignal<T>(initial);
  const ready = useSignal(false);
  const loaded = useRef<T | null>(null);
  const saveState = useAutosave(s, save, (v) => !ready.value || v === loaded.current);
  useEffect(() => {
    const saved = load();
    if (saved) s.value = { ...initial, ...saved };
    loaded.current = s.value;
    ready.value = true;
    tidySoon();
  }, []);
  return [s, saveState];
}

function SaveLine({
  state,
  locale,
  saveUi,
  dataHref,
}: {
  state: SaveState;
  locale: Locale;
  saveUi: SaveUi;
  dataHref: string;
}) {
  return state === "failed" ? (
    <SaveFailedBanner message={userMessage("STO-01", locale)} ui={saveUi} dataHref={dataHref} />
  ) : (
    <SaveStatus state={state} ui={saveUi} dataHref={dataHref} />
  );
}

// ---------------------------------------------------------------------------

export function RentReceiptTool({ ui, locale, saveUi, dataHref }: Props) {
  const now = todayIso();
  const fyStart =
    Number(now.slice(5, 7)) >= 4 ? Number(now.slice(0, 4)) : Number(now.slice(0, 4)) - 1;
  const [data, saveState] = useStored<storage.RentDraft>(storage.loadRent, storage.saveRent, {
    tenant: "",
    landlord: "",
    landlordPan: "",
    address: "",
    monthlyRent: 1_500_000,
    fromMonth: `${fyStart}-04`,
    toMonth: addMonths(`${fyStart}-04-01`, 11).slice(0, 7),
    paymentMode: "upi",
    receiptDay: "last",
  });
  const set = (p: Partial<RentReceiptInput & { signature?: string }>) =>
    (data.value = { ...data.value, ...p });
  const d = data.value;
  const months = useComputed(() => rentMonths(data.value.fromMonth, data.value.toMonth));
  const warnings = useComputed(() => rentWarnings(data.value));
  const total = months.value.length * d.monthlyRent;

  async function download() {
    const [{ renderRentReceipts }, fonts] = await Promise.all([
      import("../../lib/pdf/simple-docs"),
      loadFonts(),
    ]);
    const bytes = await renderRentReceipts(data.value, locale, fonts, data.value.signature);
    downloadBlob(
      new Blob([bytes as BlobPart], { type: "application/pdf" }),
      `rent-receipts-${d.fromMonth}-to-${d.toMonth}.pdf`,
    );
    recordToolUse("output");
  }

  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <div class="space-y-4">
        <Section title={ui.people!} icon={<Icon d={I.user} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.tenant!}>
              {(id) => <TextInput id={id} value={d.tenant} onValue={(v) => set({ tenant: v })} />}
            </Field>
            <Field label={ui.landlord!}>
              {(id) => (
                <TextInput id={id} value={d.landlord} onValue={(v) => set({ landlord: v })} />
              )}
            </Field>
            <Field
              label={ui.pan!}
              warn={
                warnings.value.includes("panRequired")
                  ? ui.panRequired
                  : warnings.value.includes("panInvalid")
                    ? ui.panInvalid
                    : false
              }
            >
              {(id, db) => (
                <TextInput
                  id={id}
                  aria-describedby={db}
                  value={d.landlordPan}
                  class="font-mono uppercase"
                  onValue={(v) => set({ landlordPan: v.toUpperCase().slice(0, 10) })}
                />
              )}
            </Field>
            <Field label={ui.mode!}>
              {(id) => (
                <Select
                  id={id}
                  value={d.paymentMode}
                  onValue={(v) => set({ paymentMode: v })}
                  options={(["upi", "bank", "cash", "cheque"] as const).map((m) => ({
                    value: m,
                    label: ui[`mode_${m}`]!,
                  }))}
                />
              )}
            </Field>
            <Field label={ui.address!} class="sm:col-span-2">
              {(id) => <TextArea id={id} value={d.address} onValue={(v) => set({ address: v })} />}
            </Field>
          </div>
        </Section>
        <Section title={ui.period!} icon={<Icon d={I.calendar} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-3">
            <Field label={ui.rent!}>
              {(id) => (
                <MoneyInput
                  id={id}
                  value={d.monthlyRent}
                  onValue={(v) => set({ monthlyRent: v })}
                  class="font-semibold"
                />
              )}
            </Field>
            <Field label={ui.from!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="month"
                  value={d.fromMonth}
                  onValue={(v) => v && set({ fromMonth: v })}
                />
              )}
            </Field>
            <Field label={ui.to!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="month"
                  value={d.toMonth}
                  onValue={(v) => v && set({ toMonth: v })}
                />
              )}
            </Field>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <label class="btn-secondary cursor-pointer">
              <Icon d={I.image} class="size-4" />
              {d.signature ? ui.signatureChange : ui.signature}
              <input
                type="file"
                accept="image/png,image/jpeg"
                class="sr-only"
                onChange={async (e) => {
                  const f = e.currentTarget.files?.[0];
                  if (f) set({ signature: await fileToDataUrl(f, 480) });
                }}
              />
            </label>
            {d.signature && (
              <img src={d.signature} alt="" class="bg-paper h-10 rounded object-contain p-1" />
            )}
          </div>
        </Section>
      </div>
      <aside class="card space-y-3 p-4 sm:p-6 lg:sticky lg:top-20">
        <p class="text-muted text-sm">{ui.summary}</p>
        <p class="text-3xl font-bold tabular-nums">
          {months.value.length} × {formatInr(d.monthlyRent)}
        </p>
        <p class="text-muted">
          = <b class="text-ink">{formatInr(total)}</b> · {amountInWords(total, locale)}
        </p>
        {warnings.value.includes("revenueStamp") && (
          <p class="bg-warn-soft text-warn rounded-xl p-3 text-sm">{ui.stamp}</p>
        )}
        <DownloadButton
          locale={locale}
          label={ui.download!}
          busyLabel={ui.working!}
          onClick={download}
        />
        <SaveLine state={saveState.value} locale={locale} saveUi={saveUi} dataHref={dataHref} />
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------

const defaultEarnings = (): PayLine[] => [
  { id: newId(), label: "Basic", amount: 2_500_000, wage: true },
  { id: newId(), label: "HRA", amount: 1_000_000 },
  { id: newId(), label: "Special allowance", amount: 1_000_000 },
];

export function SalarySlipTool({ ui, locale, saveUi, dataHref }: Props) {
  const now = todayIso();
  const [data, saveState] = useStored<storage.SalaryDraft>(storage.loadSalary, storage.saveSalary, {
    employer: { name: "", address: "" },
    employee: {
      name: "",
      code: "",
      designation: "",
      department: "",
      pan: "",
      uan: "",
      bankAccount: "",
      joiningDate: "",
    },
    month: addMonths(now, -1).slice(0, 7),
    paidDays: daysInMonth(
      Number(addMonths(now, -1).slice(0, 4)),
      Number(addMonths(now, -1).slice(5, 7)),
    ),
    earnings: defaultEarnings(),
    deductions: [
      { id: newId(), label: "Provident fund (PF)", amount: 180_000 },
      { id: newId(), label: "Professional tax", amount: 20_000 },
    ],
    prorate: false,
  });
  const set = (p: Partial<SalarySlipInput & { logo?: string }>) =>
    (data.value = { ...data.value, ...p });
  const d = data.value;
  const r = useComputed(() => calcSalary(data.value));

  const lines = (key: "earnings" | "deductions") => (
    <div class="space-y-2">
      {d[key].map((l, i) => (
        <div key={l.id} class="flex gap-2">
          <TextInput
            aria-label={ui.label}
            value={l.label}
            class="flex-1"
            onValue={(v) =>
              set({ [key]: d[key].map((x, j) => (j === i ? { ...x, label: v } : x)) })
            }
          />
          <MoneyInput
            aria-label={ui.amount}
            value={l.amount}
            class="w-32 text-right"
            onValue={(v) =>
              set({ [key]: d[key].map((x, j) => (j === i ? { ...x, amount: v } : x)) })
            }
          />
          <button
            type="button"
            class="btn-ghost size-11 shrink-0 px-0"
            aria-label={ui.remove}
            onClick={() => set({ [key]: d[key].filter((_, j) => j !== i) })}
          >
            <Icon d={I.trash} class="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        class="btn-secondary w-full border-dashed"
        onClick={() => set({ [key]: [...d[key], { id: newId(), label: "", amount: 0 }] })}
      >
        <Icon d={I.plus} class="size-4" />
        {ui.addLine}
      </button>
    </div>
  );

  function autoStatutory() {
    const wages = r.value.earnings.filter((e) => e.wage).reduce((a, e) => a + e.amount, 0);
    const pf = pfEmployee(wages);
    const esi = esiEmployee(r.value.gross);
    const others = d.deductions.filter((x) => !/^(Provident fund|ESI)/.test(x.label));
    set({
      deductions: [
        { id: newId(), label: "Provident fund (PF)", amount: pf },
        ...(esi ? [{ id: newId(), label: "ESI", amount: esi }] : []),
        ...others,
      ],
    });
  }

  async function download() {
    const [{ renderSalarySlip }, fonts] = await Promise.all([
      import("../../lib/pdf/simple-docs"),
      loadFonts(),
    ]);
    const bytes = await renderSalarySlip(data.value, r.value, locale, fonts, data.value.logo);
    const who = (d.employee.name || "employee").replace(/[^\w]+/g, "-");
    downloadBlob(
      new Blob([bytes as BlobPart], { type: "application/pdf" }),
      `salary-slip-${who}-${d.month}.pdf`,
    );
    recordToolUse("output");
  }

  const emp = (k: keyof SalarySlipInput["employee"], type = "text") => (
    <Field label={ui[`emp_${k}`]!}>
      {(id) => (
        <TextInput
          id={id}
          type={type}
          value={d.employee[k]}
          class={k === "pan" ? "font-mono uppercase" : ""}
          onValue={(v) =>
            set({
              employee: { ...d.employee, [k]: k === "pan" ? v.toUpperCase().slice(0, 10) : v },
            })
          }
        />
      )}
    </Field>
  );

  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <div class="space-y-4">
        <Section title={ui.employer!} icon={<Icon d={I.home} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            <Field label={ui.employerName!}>
              {(id) => (
                <TextInput
                  id={id}
                  value={d.employer.name}
                  onValue={(v) => set({ employer: { ...d.employer, name: v } })}
                />
              )}
            </Field>
            <Field label={ui.month!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="month"
                  value={d.month}
                  onValue={(v) => v && set({ month: v })}
                />
              )}
            </Field>
            <Field label={ui.employerAddress!} class="sm:col-span-2">
              {(id) => (
                <TextArea
                  id={id}
                  value={d.employer.address}
                  onValue={(v) => set({ employer: { ...d.employer, address: v } })}
                />
              )}
            </Field>
            <label class="btn-secondary w-fit cursor-pointer">
              <Icon d={I.image} class="size-4" />
              {ui.logo}
              <input
                type="file"
                accept="image/png,image/jpeg"
                class="sr-only"
                onChange={async (e) => {
                  const f = e.currentTarget.files?.[0];
                  if (f) set({ logo: await fileToDataUrl(f, 360) });
                }}
              />
            </label>
          </div>
        </Section>
        <Section title={ui.employee!} icon={<Icon d={I.idCard} class="text-accent-text size-5" />}>
          <div class="grid gap-3 sm:grid-cols-2">
            {emp("name")}
            {emp("code")}
            {emp("designation")}
            {emp("department")}
            {emp("pan")}
            {emp("uan")}
            {emp("bankAccount")}
            {emp("joiningDate", "date")}
            <Field label={ui.paidDays!}>
              {(id) => (
                <NumberInput
                  id={id}
                  value={d.paidDays}
                  format={(v) => String(v)}
                  parse={(t) =>
                    /^\d{1,2}(\.5)?$/.test(t.trim()) && Number(t) <= 31 ? Number(t) : null
                  }
                  onValue={(v) => set({ paidDays: v })}
                />
              )}
            </Field>
            <div class="self-end">
              <Toggle checked={d.prorate} onToggle={(v) => set({ prorate: v })}>
                {ui.prorate}
              </Toggle>
            </div>
          </div>
        </Section>
        <div class="grid gap-4 xl:grid-cols-2">
          <Section
            title={ui.earnings!}
            icon={<Icon d={I.trendingUp} class="text-accent-text size-5" />}
          >
            {lines("earnings")}
          </Section>
          <Section
            title={ui.deductions!}
            icon={<Icon d={I.fileMinus} class="text-accent-text size-5" />}
            aside={
              <button
                type="button"
                class="btn-ghost text-accent-text min-h-9 px-2 text-xs"
                onClick={autoStatutory}
              >
                {ui.auto}
              </button>
            }
          >
            {lines("deductions")}
          </Section>
        </div>
      </div>
      <aside class="card space-y-3 p-4 sm:p-6 lg:sticky lg:top-20">
        <dl class="divide-line divide-y">
          {[
            [ui.gross!, r.value.gross],
            [ui.totalDed!, r.value.totalDeductions],
          ].map(([k, v]) => (
            <div key={k} class="flex justify-between py-2">
              <dt class="text-muted">{k}</dt>
              <dd class="font-medium tabular-nums">{formatInr(v as number)}</dd>
            </div>
          ))}
        </dl>
        <div class="bg-accent-soft text-accent-soft-ink rounded-xl p-4">
          <p class="text-sm">{ui.net}</p>
          <p class="text-accent-text text-3xl font-bold tabular-nums">{formatInr(r.value.net)}</p>
          <p class="mt-1 text-sm">{amountInWords(r.value.net, locale)}</p>
        </div>
        {r.value.gross > 0 && r.value.wageShareBp < 5000 && (
          <p class="bg-warn-soft text-warn rounded-xl p-3 text-sm">
            {ui.wageWarn} ({formatBp(r.value.wageShareBp)})
          </p>
        )}
        <DownloadButton
          locale={locale}
          label={ui.download!}
          busyLabel={ui.working!}
          onClick={download}
        />
        <SaveLine state={saveState.value} locale={locale} saveUi={saveUi} dataHref={dataHref} />
      </aside>
    </div>
  );
}
