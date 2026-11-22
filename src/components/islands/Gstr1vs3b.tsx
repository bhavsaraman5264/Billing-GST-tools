import { useComputed, useSignal } from "@preact/signals";
import { formatInr, rupeesToPaise, type Paise } from "../../lib/money";
import { compareReturns, parseCsv, type PeriodRow } from "../../lib/reconcile";
import type { Locale } from "../../lib/words";
import { MoneyInput } from "./document/fields";
import { Icon } from "./Icon";
import * as I from "../icons";
import { useCopy } from "./ui/use-copy";

interface Props {
  ui: Record<string, string>;
  locale: Locale;
}

const MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
const FIELDS = ["gstr1Taxable", "gstr1Tax", "gstr3bTaxable", "gstr3bTax"] as const;

export default function Gstr1vs3b({ ui, locale }: Props) {
  const monthName = (m: number) =>
    new Date(2026, m - 1, 1).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
      month: "short",
    });
  const rows = useSignal<PeriodRow[]>(
    MONTHS.map((m) => ({
      period: monthName(m),
      gstr1Taxable: 0,
      gstr1Tax: 0,
      gstr3bTaxable: 0,
      gstr3bTax: 0,
    })),
  );
  const paste = useSignal("");
  const { copied, copy } = useCopy();

  const diffs = useComputed(() => compareReturns(rows.value));
  const total = useComputed(() =>
    diffs.value.reduce((a, r) => ({ taxable: a.taxable + r.taxableDiff, tax: a.tax + r.taxDiff }), {
      taxable: 0 as Paise,
      tax: 0 as Paise,
    }),
  );

  function setCell(i: number, key: (typeof FIELDS)[number], v: Paise) {
    rows.value = rows.value.map((r, j) => (j === i ? { ...r, [key]: v } : r));
  }

  function applyPaste() {
    const parsed = parseCsv(paste.value)
      .map((r) => r.map((c) => rupeesToPaise(c)))
      .filter((r) => r.filter((c) => c !== null).length >= 4)
      .map((r) => r.filter((c): c is number => c !== null).slice(-4));
    rows.value = rows.value.map((r, i) => {
      const p = parsed[i];
      return p
        ? { ...r, gstr1Taxable: p[0]!, gstr1Tax: p[1]!, gstr3bTaxable: p[2]!, gstr3bTax: p[3]! }
        : r;
    });
  }

  const summary = () =>
    [
      `${ui.month}\t${ui.r1Tax}\t${ui.b3Tax}\t${ui.diff}`,
      ...diffs.value.map(
        (d) =>
          `${d.period}\t${formatInr(d.gstr1Tax)}\t${formatInr(d.gstr3bTax)}\t${formatInr(d.taxDiff)}`,
      ),
      `${ui.total}\t\t\t${formatInr(total.value.tax)}`,
    ].join("\n");

  return (
    <div class="space-y-5">
      <details class="card p-4 sm:p-5">
        <summary class="cursor-pointer font-medium">{ui.paste}</summary>
        <textarea
          aria-label={ui.paste}
          rows={5}
          value={paste.value}
          onInput={(e) => (paste.value = e.currentTarget.value)}
          class="field mt-3 font-mono text-sm"
          placeholder={"100000\t18000\t100000\t18000\n…"}
        />
        <div class="mt-2 flex gap-2">
          <button type="button" class="btn-primary" onClick={applyPaste}>
            {ui.apply}
          </button>
          <button type="button" class="btn-ghost" onClick={() => (paste.value = "")}>
            {ui.clear}
          </button>
        </div>
      </details>

      <div class="card overflow-x-auto">
        <table class="w-full min-w-[44rem] text-sm">
          <thead class="bg-surface-2 text-muted text-left text-xs">
            <tr>
              <th class="px-3 py-2">{ui.month}</th>
              {FIELDS.map((f) => (
                <th key={f} class="px-2 py-2 text-right">
                  {
                    ui[
                      {
                        gstr1Taxable: "r1Taxable",
                        gstr1Tax: "r1Tax",
                        gstr3bTaxable: "b3Taxable",
                        gstr3bTax: "b3Tax",
                      }[f]
                    ]
                  }
                </th>
              ))}
              <th class="px-3 py-2 text-right">{ui.diff}</th>
            </tr>
          </thead>
          <tbody class="divide-line divide-y">
            {diffs.value.map((d, i) => (
              <tr key={d.period} class={!d.ok ? "bg-bad-soft/60" : ""}>
                <td class="px-3 py-1.5 font-medium">{d.period}</td>
                {FIELDS.map((f) => (
                  <td key={f} class="px-1 py-1">
                    <MoneyInput
                      value={rows.value[i]![f]}
                      onValue={(v) => setCell(i, f, v)}
                      class="min-h-9 py-1 text-right text-sm"
                      aria-label={`${d.period} ${f}`}
                    />
                  </td>
                ))}
                <td
                  class={`px-3 py-1.5 text-right font-semibold tabular-nums ${d.ok ? "text-ok" : "text-bad"}`}
                >
                  {d.ok ? "✓" : formatInr(d.taxDiff)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr class="bg-surface-2 font-bold">
              <td class="px-3 py-2">{ui.total}</td>
              <td colSpan={4} />
              <td class="px-3 py-2 text-right tabular-nums">{formatInr(total.value.tax)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <p
          class={`rounded-xl px-4 py-3 font-semibold ${
            total.value.tax === 0
              ? "bg-ok-soft text-ok"
              : total.value.tax > 0
                ? "bg-bad-soft text-bad"
                : "bg-warn-soft text-warn"
          }`}
        >
          {total.value.tax === 0 ? ui.ok : total.value.tax > 0 ? ui.short : ui.more}
          {total.value.tax !== 0 && `: ${formatInr(Math.abs(total.value.tax))}`}
        </p>
        <button type="button" class="btn-secondary" onClick={() => copy(summary())}>
          <Icon d={I.copy} class="size-4" />
          {copied ? ui.copied : ui.copySummary}
        </button>
      </div>
    </div>
  );
}
