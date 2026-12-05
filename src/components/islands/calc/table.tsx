/** Schedules (year-wise / month-wise tables) with CSV download, for calculator islands. */
import { Icon } from "../Icon";
import * as I from "../../icons";

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/**
 * Saves rows as a CSV file (opens in Excel and Google Sheets). This is saveFile() from
 * ui/save-file written out here: imported, it becomes a separate chunk that costs calculator
 * pages ~50 bytes, and they sit at the edge of their 20 KB budget.
 */
export function downloadCsv(name: string, head: string[], rows: string[][]): void {
  // Byte order mark, so Excel reads ₹ and Hindi correctly.
  const text = "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  if (import.meta.env.PUBLIC_APP === "1") {
    void import("../app/native-file").then((m) => m.saveToPhone(blob, name));
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * A schedule. Scrolls sideways inside its own box on small phones, never the page. `csv` adds a
 * download button; give `csv.rows` with plain numbers (no ₹ or commas) so the sheet can add
 * them up, else the shown rows are used.
 */
export function DataTable({
  caption,
  head,
  rows,
  csv,
}: {
  caption: string;
  head: string[];
  rows: string[][];
  csv?: { name: string; label: string; rows?: string[][] };
}) {
  return (
    <section class="card mt-5 p-4 sm:p-6">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-semibold">{caption}</h2>
        {csv && (
          <button
            type="button"
            class="btn-secondary min-h-11"
            onClick={() => downloadCsv(csv.name, head, csv.rows ?? rows)}
          >
            <Icon d={I.download} class="size-4" />
            {csv.label}
          </button>
        )}
      </div>
      <div class="border-line max-h-[32rem] overflow-auto rounded-xl border">
        <table class="w-full text-sm tabular-nums">
          <thead class="bg-surface-2 sticky top-0">
            <tr>
              {head.map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  class={`px-3 py-2 font-semibold whitespace-nowrap ${i ? "text-right" : "text-left"}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody class="divide-line divide-y">
            {rows.map((r, ri) => (
              <tr key={ri}>
                {r.map((c, ci) => (
                  <td key={ci} class={`px-3 py-2 whitespace-nowrap ${ci ? "text-right" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
