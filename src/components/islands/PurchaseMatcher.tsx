import { useComputed, useSignal } from "@preact/signals";
import { formatInr, paiseToDecimal } from "../../lib/money";
import {
  guessColumns,
  matchPurchases,
  parseCsv,
  RECORD_FIELDS,
  toRecords,
  type ColumnMap,
  type MatchStatus,
} from "../../lib/reconcile";
import { Select } from "./document/fields";
import { Icon } from "./Icon";
import * as I from "../icons";
import { Choice } from "./ui/Choice";
import type { Locale } from "../../lib/words";
import { logger } from "../../lib/log";
import { userMessage } from "../../lib/errors";

const log = logger("2b-match");

interface Props {
  ui: Record<string, string>;
  locale: Locale;
}

interface Sheet {
  name: string;
  rows: string[][];
  headerRow: number;
  map: Partial<ColumnMap>;
}

const MAX_BYTES = 15 * 1024 * 1024;
const STATUSES: MatchStatus[] = ["mismatch", "onlyBooks", "only2b", "matched"];

function complete(map: Partial<ColumnMap>): map is ColumnMap {
  return RECORD_FIELDS.every((f) => typeof map[f] === "number" && map[f]! >= 0);
}

export default function PurchaseMatcher({ ui, locale }: Props) {
  const books = useSignal<Sheet | null>(null);
  const twoB = useSignal<Sheet | null>(null);
  const show = useSignal<MatchStatus>("mismatch");
  const error = useSignal("");

  async function load(file: File | undefined, target: typeof books) {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      error.value = `${file.name}: ${userMessage("CSV-01", locale)}`;
      return;
    }
    const done = log.time(`parse ${file.name}`);
    const rows = parseCsv(await file.text());
    done();
    log.debug(file.name, "rows", rows.length);
    const { headerRow, map } = guessColumns(rows);
    target.value = { name: file.name, rows, headerRow, map };
    error.value = "";
  }

  const result = useComputed(() => {
    const b = books.value;
    const g = twoB.value;
    if (!b || !g || !complete(b.map) || !complete(g.map)) return null;
    return matchPurchases(
      toRecords(b.rows, b.headerRow, b.map),
      toRecords(g.rows, g.headerRow, g.map),
    );
  });

  function downloadReport() {
    const r = result.value;
    if (!r) return;
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [
      [
        "Status",
        "GSTIN",
        "Invoice (books)",
        "Invoice (2B)",
        "Tax (books)",
        "Tax (2B)",
        "Difference",
      ].join(","),
      ...r.rows.map((row) =>
        [
          ui[row.status]!,
          row.books?.gstin ?? row.gstr2b?.gstin ?? "",
          row.books?.invoiceNo ?? "",
          row.gstr2b?.invoiceNo ?? "",
          row.books ? paiseToDecimal(row.books.tax) : "",
          row.gstr2b ? paiseToDecimal(row.gstr2b.tax) : "",
          paiseToDecimal(row.taxDiff),
        ]
          .map((c) => esc(String(c)))
          .join(","),
      ),
    ];
    const url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gstr2b-reconciliation.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  const sheetCard = (label: string, sheet: Sheet | null, target: typeof books) => (
    <div class="card p-4 sm:p-5">
      <p class="field-label">{label}</p>
      <label class="btn-secondary w-full cursor-pointer">
        <Icon d={I.plus} class="size-4" />
        {sheet ? sheet.name : ui.choose}
        <input
          type="file"
          accept=".csv,text/csv,.tsv,.txt"
          class="sr-only"
          onChange={(e) => load(e.currentTarget.files?.[0], target)}
        />
      </label>
      {sheet && (
        <>
          <p class="text-muted mt-2 text-xs">
            {Math.max(0, sheet.rows.length - sheet.headerRow - 1)} {ui.rows}
          </p>
          <details class="mt-2" open={!complete(sheet.map)}>
            <summary class="cursor-pointer text-sm font-medium">{ui.columns}</summary>
            <div class="mt-2 grid gap-2 sm:grid-cols-2">
              {RECORD_FIELDS.map((f) => (
                <label key={f} class="text-sm">
                  <span class="text-muted mb-1 block text-xs">{ui[f]}</span>
                  <Select
                    value={sheet.map[f] ?? -1}
                    onValue={(v) => (target.value = { ...sheet, map: { ...sheet.map, [f]: v } })}
                    options={[
                      { value: -1, label: "—" },
                      ...(sheet.rows[sheet.headerRow] ?? []).map((h, i) => ({
                        value: i,
                        label: h || `#${i + 1}`,
                      })),
                    ]}
                  />
                </label>
              ))}
            </div>
          </details>
        </>
      )}
    </div>
  );

  const r = result.value;
  const visible = r?.rows.filter((row) => row.status === show.value) ?? [];

  return (
    <div class="space-y-5">
      <div class="grid gap-4 md:grid-cols-2">
        {sheetCard(ui.books!, books.value, books)}
        {sheetCard(ui.gstr2b!, twoB.value, twoB)}
      </div>
      {error.value && <p class="text-bad">{error.value}</p>}

      {r && (
        <>
          <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STATUSES.map((s) => (
              <div key={s} class="card p-4">
                <p class="text-muted text-sm">{ui[s]}</p>
                <p
                  class={`text-2xl font-bold ${s === "matched" ? "text-ok" : s === "mismatch" ? "text-warn" : "text-bad"}`}
                >
                  {r.counts[s]}
                </p>
              </div>
            ))}
          </div>
          <p class="text-muted text-sm">
            {ui.booksTax}: <b class="text-ink">{formatInr(r.booksTax)}</b> · {ui.gstr2bTax}:{" "}
            <b class="text-ink">{formatInr(r.gstr2bTax)}</b>
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-muted text-sm">{ui.show}:</span>
            {STATUSES.map((s) => (
              <div key={s} class="w-auto">
                <Choice name="show" checked={show.value === s} onSelect={() => (show.value = s)}>
                  {ui[s]} ({r.counts[s]})
                </Choice>
              </div>
            ))}
            <button type="button" class="btn-primary ml-auto" onClick={downloadReport}>
              <Icon d={I.download} class="size-4" />
              {ui.download}
            </button>
          </div>
          <div class="card overflow-x-auto">
            <table class="w-full min-w-[40rem] text-sm">
              <thead class="bg-surface-2 text-muted text-left text-xs">
                <tr>
                  <th class="px-3 py-2">{ui.gstin}</th>
                  <th class="px-3 py-2">{ui.invoiceNo}</th>
                  <th class="px-3 py-2 text-right">{ui.booksTax}</th>
                  <th class="px-3 py-2 text-right">{ui.gstr2bTax}</th>
                  <th class="px-3 py-2 text-right">{ui.diff}</th>
                </tr>
              </thead>
              <tbody class="divide-line divide-y">
                {visible.slice(0, 500).map((row) => (
                  <tr key={row.key}>
                    <td class="px-3 py-2 font-mono text-xs">
                      {row.books?.gstin ?? row.gstr2b?.gstin}
                    </td>
                    <td class="px-3 py-2">{row.books?.invoiceNo ?? row.gstr2b?.invoiceNo}</td>
                    <td class="px-3 py-2 text-right tabular-nums">
                      {row.books ? formatInr(row.books.tax) : "—"}
                    </td>
                    <td class="px-3 py-2 text-right tabular-nums">
                      {row.gstr2b ? formatInr(row.gstr2b.tax) : "—"}
                    </td>
                    <td class="px-3 py-2 text-right font-semibold tabular-nums">
                      {formatInr(row.taxDiff)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <p class="text-muted p-6 text-center">—</p>}
          </div>
        </>
      )}
      {books.value && twoB.value && !r && <p class="text-warn">{userMessage("CSV-02", locale)}</p>}
    </div>
  );
}
