/**
 * Small rule-based GST tools. Each export is its own island; they share one module because
 * each is tiny. Labels come from data/pages/compliance.ts.
 */
import { useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { todayIso } from "../../lib/documents/defaults";
import {
  dueDateCalendar,
  EINVOICE_EXEMPT,
  einvoiceApplicability,
  ewayValidity,
  gstInterest,
  gstLateFee,
  irpReportingWindow,
  returnTimeBar,
  toIcs,
  type EinvoiceExempt,
  type FilingScheme,
  type ReturnType,
  type TurnoverBand,
} from "../../lib/gst/compliance";
import { addMonths, daysBetween } from "../../lib/gst/dates";
import { SELECTABLE_STATES } from "../../lib/gst/states";
import { formatInr } from "../../lib/money";
import type { Locale } from "../../lib/words";
import { Field, MoneyInput, NumberInput, Select, TextInput, Toggle } from "./document/fields";
import { Icon } from "./Icon";
import { Choice } from "./ui/Choice";

type L = Record<string, string>;
interface Props {
  ui: L;
  locale: Locale;
}

const CRORE = 10_000_000 * 100;

function fmtDate(iso: string, locale: Locale) {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Layout({ form, result }: { form: ComponentChildren; result: ComponentChildren }) {
  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div class="card space-y-4 p-4 sm:p-6">{form}</div>
      <section aria-live="polite" class="card p-4 sm:p-6 lg:sticky lg:top-20">
        {result}
      </section>
    </div>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl class="divide-line divide-y">
      {rows.map(([k, v]) => (
        <div key={k} class="flex items-baseline justify-between gap-4 py-2.5">
          <dt class="text-muted">{k}</dt>
          <dd class="text-right font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Big({
  label,
  value,
  tone = "accent",
}: {
  label: string;
  value: string;
  tone?: "accent" | "ok" | "bad";
}) {
  const cls = {
    accent: "bg-accent-soft text-accent-soft-ink",
    ok: "bg-ok-soft text-ok",
    bad: "bg-bad-soft text-bad",
  }[tone];
  return (
    <div class={`mt-3 rounded-xl p-4 ${cls}`}>
      <p class="text-sm">{label}</p>
      <p class="mt-1 text-3xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Verdict({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p
      class={`flex items-start gap-2 rounded-xl p-4 font-semibold ${ok ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
    >
      <Icon name={ok ? "check" : "alert"} class="mt-0.5 size-5 shrink-0" />
      {text}
    </p>
  );
}

function DateField({
  label,
  value,
  onValue,
}: {
  label: string;
  value: string;
  onValue: (v: string) => void;
}) {
  return (
    <Field label={label}>
      {(id) => <TextInput id={id} type="date" value={value} onValue={(v) => v && onValue(v)} />}
    </Field>
  );
}

// ---------------------------------------------------------------------------

export function LateFee({ ui }: Props) {
  const today = todayIso();
  const due = useSignal(addMonths(today, -2).slice(0, 8) + "20");
  const filed = useSignal(today);
  const nil = useSignal(false);
  const band = useSignal<TurnoverBand>("upto1_5cr");
  const r = useComputed(() =>
    gstLateFee({
      dueDate: due.value,
      filedDate: filed.value,
      nilReturn: nil.value,
      turnover: band.value,
    }),
  );
  return (
    <Layout
      form={
        <>
          <div class="grid gap-3 sm:grid-cols-2">
            <DateField label={ui.dueDate!} value={due.value} onValue={(v) => (due.value = v)} />
            <DateField
              label={ui.filedDate!}
              value={filed.value}
              onValue={(v) => (filed.value = v)}
            />
          </div>
          <Toggle checked={nil.value} onToggle={(v) => (nil.value = v)}>
            {ui.nil}
          </Toggle>
          <fieldset disabled={nil.value} class={nil.value ? "opacity-50" : ""}>
            <legend class="field-label">{ui.turnover}</legend>
            <div class="grid gap-2 sm:grid-cols-3">
              {(["upto1_5cr", "1_5to5cr", "above5cr"] as const).map((b, i) => (
                <Choice
                  key={b}
                  name="band"
                  checked={band.value === b}
                  onSelect={() => (band.value = b)}
                >
                  {ui[`t${i + 1}`]}
                </Choice>
              ))}
            </div>
          </fieldset>
        </>
      }
      result={
        r.value.daysLate === 0 ? (
          <Verdict ok text={ui.onTime!} />
        ) : (
          <>
            <Rows
              rows={[
                [ui.daysLate!, `${r.value.daysLate} ${ui.days}`],
                [ui.perDay!, formatInr(r.value.perDay)],
                [ui.cap!, formatInr(r.value.cap)],
                [ui.cgst!, formatInr(r.value.cgst)],
                [ui.sgst!, formatInr(r.value.sgst)],
              ]}
            />
            <Big label={ui.fee!} value={formatInr(r.value.total)} />
          </>
        )
      }
    />
  );
}

export function Interest({ ui }: Props) {
  const today = todayIso();
  const tax = useSignal(10_000_000);
  const due = useSignal(addMonths(today, -1).slice(0, 8) + "20");
  const paid = useSignal(today);
  const rate = useSignal<1800 | 2400>(1800);
  const r = useComputed(() =>
    gstInterest({ tax: tax.value, dueDate: due.value, paidDate: paid.value, rateBp: rate.value }),
  );
  return (
    <Layout
      form={
        <>
          <Field label={ui.tax!}>
            {(id) => (
              <MoneyInput
                id={id}
                value={tax.value}
                onValue={(v) => (tax.value = v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <div class="grid gap-3 sm:grid-cols-2">
            <DateField label={ui.dueDate!} value={due.value} onValue={(v) => (due.value = v)} />
            <DateField label={ui.paidDate!} value={paid.value} onValue={(v) => (paid.value = v)} />
          </div>
          <fieldset>
            <legend class="field-label">{ui.rate}</legend>
            <div class="grid gap-2 sm:grid-cols-2">
              <Choice
                name="rate"
                checked={rate.value === 1800}
                onSelect={() => (rate.value = 1800)}
              >
                {ui.r18}
              </Choice>
              <Choice
                name="rate"
                checked={rate.value === 2400}
                onSelect={() => (rate.value = 2400)}
              >
                {ui.r24}
              </Choice>
            </div>
          </fieldset>
        </>
      }
      result={
        <>
          <Rows
            rows={[
              [ui.days!.replace(/^./, (c) => c.toUpperCase()), String(r.value.days)],
              [ui.interest!, formatInr(r.value.interest)],
            ]}
          />
          <Big label={ui.total!} value={formatInr(r.value.total)} />
        </>
      }
    />
  );
}

export function Einvoice({ ui }: Props) {
  const turnoverCr = useSignal(6);
  const cat = useSignal<EinvoiceExempt | "none">("none");
  const r = useComputed(() =>
    einvoiceApplicability(
      Math.round(turnoverCr.value * CRORE),
      cat.value === "none" ? null : cat.value,
    ),
  );
  return (
    <Layout
      form={
        <>
          <Field label={ui.turnover!}>
            {(id) => (
              <NumberInput
                id={id}
                value={turnoverCr.value}
                format={(v) => String(v)}
                parse={(t) => (Number.isFinite(Number(t)) && Number(t) >= 0 ? Number(t) : null)}
                onValue={(v) => (turnoverCr.value = v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <Field label={ui.category!}>
            {(id) => (
              <Select
                id={id}
                value={cat.value}
                onValue={(v) => (cat.value = v)}
                options={[
                  { value: "none" as const, label: ui.none! },
                  ...EINVOICE_EXEMPT.map((c) => ({ value: c, label: ui[c]! })),
                ]}
              />
            )}
          </Field>
        </>
      }
      result={
        <>
          <Verdict ok={!r.value.applicable} text={r.value.applicable ? ui.yes! : ui.no!} />
          <p class="text-muted mt-3">{ui[r.value.reason]}</p>
        </>
      }
    />
  );
}

export function Irp({ ui, locale }: Props) {
  const today = todayIso();
  const inv = useSignal(today);
  const aato = useSignal(12);
  const r = useComputed(() => irpReportingWindow(inv.value, today, Math.round(aato.value * CRORE)));
  return (
    <Layout
      form={
        <>
          <DateField label={ui.invoiceDate!} value={inv.value} onValue={(v) => (inv.value = v)} />
          <Field label={ui.aato!}>
            {(id) => (
              <NumberInput
                id={id}
                value={aato.value}
                format={(v) => String(v)}
                parse={(t) => (Number.isFinite(Number(t)) && Number(t) >= 0 ? Number(t) : null)}
                onValue={(v) => (aato.value = v)}
              />
            )}
          </Field>
        </>
      }
      result={
        <>
          {!r.value.applies ? (
            <Verdict ok text={ui.notApplies!} />
          ) : (
            <Verdict ok={!r.value.late} text={r.value.late ? ui.late! : ui.ok!} />
          )}
          <Rows
            rows={[
              [ui.lastDate!, fmtDate(r.value.lastDate, locale)],
              [ui.left!, `${Math.max(0, r.value.daysLeft)} ${ui.days}`],
            ]}
          />
        </>
      }
    />
  );
}

const RETURN_TYPES: ReturnType[] = [
  "gstr3b",
  "gstr1",
  "gstr3b_qrmp_x",
  "gstr3b_qrmp_y",
  "cmp08",
  "gstr4",
  "gstr9",
];

export function TimeBar({ ui, locale }: Props) {
  const today = todayIso();
  const type = useSignal<ReturnType>("gstr3b");
  const month = useSignal(addMonths(today, -36).slice(0, 7));
  const fy = useSignal(Number(today.slice(0, 4)) - 3);
  const annual = useComputed(() => type.value === "gstr4" || type.value === "gstr9");
  const r = useComputed(() =>
    returnTimeBar(type.value, annual.value ? String(fy.value) : month.value, today),
  );
  return (
    <Layout
      form={
        <>
          <Field label={ui.type!}>
            {(id) => (
              <Select
                id={id}
                value={type.value}
                onValue={(v) => (type.value = v)}
                options={RETURN_TYPES.map((t) => ({ value: t, label: ui[t]! }))}
              />
            )}
          </Field>
          {annual.value ? (
            <Field label={ui.fy!}>
              {(id) => (
                <Select
                  id={id}
                  value={fy.value}
                  onValue={(v) => (fy.value = v)}
                  options={Array.from({ length: 9 }, (_, i) => {
                    const y = Number(today.slice(0, 4)) - 8 + i;
                    return { value: y, label: `${y}-${String((y + 1) % 100).padStart(2, "0")}` };
                  })}
                />
              )}
            </Field>
          ) : (
            <Field label={ui.period!}>
              {(id) => (
                <TextInput
                  id={id}
                  type="month"
                  value={month.value}
                  onValue={(v) => v && (month.value = v)}
                />
              )}
            </Field>
          )}
        </>
      }
      result={
        <>
          <Verdict ok={!r.value.barred} text={r.value.barred ? ui.barred! : ui.open!} />
          <Rows
            rows={[
              [ui.dueDate!, fmtDate(r.value.dueDate, locale)],
              [ui.lastDate!, fmtDate(r.value.lastDate, locale)],
              [ui.left!, `${Math.max(0, r.value.daysLeft)} ${ui.days}`],
            ]}
          />
        </>
      }
    />
  );
}

export function Eway({ ui, locale }: Props) {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
  const km = useSignal(450);
  const at = useSignal(local);
  const odc = useSignal(false);
  const r = useComputed(() =>
    ewayValidity({ distanceKm: km.value, overDimensional: odc.value, generatedAt: at.value }),
  );
  const dt = (s: string) => `${fmtDate(s.slice(0, 10), locale)} ${ui.at} ${s.slice(11, 16)}`;
  return (
    <Layout
      form={
        <>
          <Field label={ui.distance!}>
            {(id) => (
              <NumberInput
                id={id}
                value={km.value}
                format={(v) => String(v)}
                parse={(t) => (/^\d+$/.test(t.trim()) ? Number(t) : null)}
                onValue={(v) => (km.value = v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <Field label={ui.generated!}>
            {(id) => (
              <TextInput
                id={id}
                type="datetime-local"
                value={at.value}
                onValue={(v) => v && (at.value = v)}
              />
            )}
          </Field>
          <Toggle checked={odc.value} onToggle={(v) => (odc.value = v)}>
            {ui.odc}
          </Toggle>
        </>
      }
      result={
        <>
          <Big label={ui.validTill!} value={`${fmtDate(r.value.validTill, locale)}, 23:59`} />
          <Rows
            rows={[
              [ui.validDays!, `${r.value.days} ${ui.days}`],
              [ui.extend!, `${dt(r.value.extendFrom)} – ${dt(r.value.extendTo)}`],
            ]}
          />
        </>
      }
    />
  );
}

export function DueDates({ ui, locale }: Props) {
  const today = todayIso();
  const ty = Number(today.slice(0, 4));
  const currentFy = Number(today.slice(5, 7)) >= 4 ? ty : ty - 1;
  const fy = useSignal(currentFy);
  const scheme = useSignal<FilingScheme>("monthly");
  const state = useSignal("27");
  const events = useComputed(() => dueDateCalendar(fy.value, scheme.value, state.value));
  const nextIdx = useComputed(() => events.value.findIndex((e) => e.date >= today));

  function download() {
    const ics = toIcs(events.value, (e) => `${e.form} due (${e.period})`);
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `gst-due-dates-${fy.value}-${scheme.value}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div class="space-y-5">
      <div class="card grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
        <Field label={ui.fy!}>
          {(id) => (
            <Select
              id={id}
              value={fy.value}
              onValue={(v) => (fy.value = v)}
              options={[currentFy - 1, currentFy, currentFy + 1].map((y) => ({
                value: y,
                label: `${y}-${String((y + 1) % 100).padStart(2, "0")}`,
              }))}
            />
          )}
        </Field>
        <Field label={ui.scheme!}>
          {(id) => (
            <Select
              id={id}
              value={scheme.value}
              onValue={(v) => (scheme.value = v)}
              options={(["monthly", "qrmp", "composition"] as const).map((s) => ({
                value: s,
                label: ui[s]!,
              }))}
            />
          )}
        </Field>
        <Field label={ui.state!}>
          {(id) => (
            <Select
              id={id}
              value={state.value}
              onValue={(v) => (state.value = v)}
              options={SELECTABLE_STATES.map((s) => ({
                value: s.code as string,
                label: s[locale],
              }))}
            />
          )}
        </Field>
        <button type="button" class="btn-primary sm:col-span-3 sm:w-fit" onClick={download}>
          <Icon name="calendar" class="size-4" />
          {ui.add}
        </button>
      </div>
      <ol class="card divide-line divide-y overflow-hidden">
        {events.value.map((e, i) => {
          const past = e.date < today;
          const next = i === nextIdx.value;
          return (
            <li
              key={`${e.form}-${e.period}`}
              class={`flex items-center gap-3 px-4 py-3 ${next ? "bg-accent-soft" : ""} ${past ? "opacity-55" : ""}`}
            >
              <span class="bg-surface-2 w-14 shrink-0 rounded-lg py-1 text-center">
                <span class="block text-lg leading-none font-bold">{Number(e.date.slice(8))}</span>
                <span class="text-muted text-[11px] uppercase">
                  {new Date(`${e.date}T00:00`).toLocaleDateString(
                    locale === "hi" ? "hi-IN" : "en-IN",
                    { month: "short" },
                  )}
                </span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold">{e.form}</span>
                <span class="text-muted text-sm">
                  {ui.for} {e.period}
                </span>
              </span>
              {next && <span class="chip bg-accent text-on-accent">{ui.upcoming}</span>}
              {past && <span class="chip">{ui.past}</span>}
              {!past && !next && (
                <span class="text-muted text-xs tabular-nums">
                  {daysBetween(today, e.date)} {ui.days}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
