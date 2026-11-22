/**
 * Calculator layout and result pieces, shared by every calculator island. Kept apart from the
 * inputs and tables so a simple checker only downloads what it shows (see also inputs.tsx,
 * table.tsx, CopyButton.tsx).
 */
import type { ComponentChildren } from "preact";
import type { Locale } from "../../../lib/words";
import { Icon } from "../Icon";
import * as I from "../../icons";

/** Labels for one tool, from data/pages (both languages). */
export type CalcUi = Record<string, string>;

export interface CalcProps {
  ui: CalcUi;
  locale: Locale;
}

/** Fills "{name}" placeholders in a label: fill("Value after {n} years", { n: 5 }). */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** "Mon, 3 Nov 2026" / "सोम, 3 नव॰ 2026". */
export function fmtDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Form on the left, sticky result on the right (stacked on phones). */
export function CalcLayout({
  form,
  result,
}: {
  form: ComponentChildren;
  result: ComponentChildren;
}) {
  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div class="card space-y-4 p-4 sm:p-6">{form}</div>
      <section aria-live="polite" class="card p-4 sm:p-6 lg:sticky lg:top-20">
        {result}
      </section>
    </div>
  );
}

export function ResultRows({ rows }: { rows: [string, string][] }) {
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

/** The main answer, large. `sub` is a second line (e.g. the yearly figure). */
export function BigResult({
  label,
  value,
  sub,
  tone = "accent",
}: {
  label: string;
  value: string;
  sub?: string;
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
      <p class="mt-1 text-3xl font-bold break-words tabular-nums">{value}</p>
      {sub && <p class="mt-2 text-sm leading-relaxed">{sub}</p>}
    </div>
  );
}

export function Verdict({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p
      class={`flex items-start gap-2 rounded-xl p-4 font-semibold ${ok ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
    >
      <Icon d={ok ? I.check : I.alert} class="mt-0.5 size-5 shrink-0" />
      {text}
    </p>
  );
}

/** A short note under a result (assumptions, rules used). */
export function Note({ children }: { children: ComponentChildren }) {
  return (
    <p class="text-muted mt-3 flex items-start gap-2 text-xs leading-relaxed">
      <Icon d={I.info} class="mt-0.5 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
