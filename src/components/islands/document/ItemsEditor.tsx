import type { ComponentChildren } from "preact";
import type { Totals } from "../../../lib/documents/calc";
import { emptyItem } from "../../../lib/documents/defaults";
import type { LineItem } from "../../../lib/documents/types";
import { GST_SLABS_BP } from "../../../lib/gst/rates";
import { formatBp, formatInr, percentToBp } from "../../../lib/money";
import { Icon } from "../Icon";
import * as I from "../../icons";
import { MoneyInput, NumberInput, Select, TextInput } from "./fields";
import type { Msg } from "./messages";

interface Props {
  items: LineItem[];
  totals: Totals;
  mode: "full" | "simple";
  showTax: boolean;
  /** RA bill: show the previously billed quantity. */
  cumulative?: boolean;
  errorRows: Set<string>;
  m: Msg;
  onChange: (items: LineItem[]) => void;
}

const UNITS = [
  "pcs",
  "nos",
  "kg",
  "g",
  "ltr",
  "m",
  "sq ft",
  "box",
  "set",
  "hrs",
  "job",
  "day",
  "month",
];
const GST_OPTIONS = GST_SLABS_BP.map((bp) => ({ value: bp as number, label: formatBp(bp) }));

/** Small label above a compact control inside an item card. */
function Mini({
  label,
  class: cls = "",
  children,
}: {
  label: string;
  class?: string;
  children: ComponentChildren;
}) {
  return (
    <label class={`block min-w-0 ${cls}`}>
      <span class="text-muted mb-1 block text-[11px] font-medium">{label}</span>
      {children}
    </label>
  );
}

/**
 * One card per item: description on its own line (it is the longest field), then the numbers
 * in a row that wraps on phones. Works at every width without a cramped table.
 */
export function ItemsEditor({
  items,
  totals,
  mode,
  showTax,
  cumulative = false,
  errorRows,
  m,
  onChange,
}: Props) {
  const update = (i: number, patch: Partial<LineItem>) =>
    onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const add = () => {
    const last = items[items.length - 1];
    onChange([
      ...items,
      { ...emptyItem(showTax ? (last?.gstRateBp ?? 1800) : 0), unit: last?.unit ?? "pcs" },
    ]);
    requestAnimationFrame(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>("[data-item-desc]");
      inputs[inputs.length - 1]?.focus();
    });
  };

  const numbersGrid = cumulative
    ? "grid-cols-6 sm:grid-cols-[5rem_4rem_4rem_5rem_minmax(6rem,1fr)_4rem_5rem]"
    : showTax
      ? "grid-cols-6 sm:grid-cols-[5.5rem_4.5rem_5.5rem_minmax(6rem,1fr)_4.5rem_5rem]"
      : "grid-cols-6 sm:grid-cols-[5.5rem_4.5rem_5.5rem_minmax(6rem,1fr)_4.5rem]";

  return (
    <div>
      <ol class="space-y-3">
        {items.map((item, i) => {
          const line = totals.lines[i];
          const bad = errorRows.has(String(i));
          return (
            <li
              key={item.id}
              class={`bg-surface-2/60 rounded-xl border p-3 ${bad ? "border-bad" : "border-line"}`}
            >
              <div class="flex items-center gap-2">
                <span class="bg-surface text-muted border-line flex size-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold">
                  {i + 1}
                </span>
                <TextInput
                  data-item-desc
                  id={`doc-items-${i}-description`}
                  aria-label={`${m("docui.field.description")} ${i + 1}`}
                  placeholder={m("docui.field.description")}
                  value={item.description}
                  onValue={(v) => update(i, { description: v })}
                  invalid={bad && !item.description.trim()}
                  class="flex-1"
                />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={items.length === 1}
                  aria-label={`${m("docui.field.removeItem")} ${i + 1}`}
                  title={m("docui.field.removeItem")}
                  class="btn-ghost text-muted hover:text-bad size-10 shrink-0 px-0"
                >
                  <Icon d={I.trash} class="size-4" />
                </button>
              </div>

              {mode === "full" ? (
                <div class={`mt-2 grid gap-2 ${numbersGrid}`}>
                  <Mini label={m("docui.field.hsn")} class="col-span-2 sm:col-span-1">
                    <TextInput
                      inputMode="numeric"
                      value={item.hsn ?? ""}
                      onValue={(v) => update(i, { hsn: v.replace(/[^\d]/g, "").slice(0, 8) })}
                    />
                  </Mini>
                  {cumulative && (
                    <Mini label={m("docui.field.prevQty")} class="col-span-2 sm:col-span-1">
                      <NumberInput
                        value={item.prevQty ?? 0}
                        format={(v) => (v ? String(v) : "")}
                        parse={(t) => {
                          const n = Number(t.replace(/,/g, ""));
                          return Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) / 1000 : null;
                        }}
                        onValue={(v) => update(i, { prevQty: v })}
                        class="text-right"
                      />
                    </Mini>
                  )}
                  <Mini label={m("docui.field.qty")} class="col-span-2 sm:col-span-1">
                    <NumberInput
                      value={item.qty}
                      format={(v) => String(v)}
                      parse={(t) => {
                        const n = Number(t.replace(/,/g, ""));
                        return Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) / 1000 : null;
                      }}
                      onValue={(v) => update(i, { qty: v })}
                      class="text-right"
                    />
                  </Mini>
                  <Mini label={m("docui.field.unit")} class="col-span-2 sm:col-span-1">
                    <Select
                      value={item.unit}
                      onValue={(v) => update(i, { unit: v })}
                      options={(UNITS.includes(item.unit) ? UNITS : [item.unit, ...UNITS]).map(
                        (u) => ({ value: u, label: u }),
                      )}
                    />
                  </Mini>
                  <Mini label={m("docui.field.rate")} class="col-span-3 sm:col-span-1">
                    <MoneyInput
                      value={item.rate}
                      onValue={(v) => update(i, { rate: v })}
                      class="text-right"
                    />
                  </Mini>
                  <Mini
                    label={m("docui.field.discount")}
                    class={showTax ? "col-span-1 sm:col-span-1" : "col-span-3 sm:col-span-1"}
                  >
                    <NumberInput
                      value={item.discountBp}
                      format={(v) => (v ? String(v / 100) : "")}
                      parse={(t) => {
                        const bp = percentToBp(t);
                        return bp !== null && bp <= 10000 ? bp : null;
                      }}
                      onValue={(v) => update(i, { discountBp: v })}
                      class="text-right"
                    />
                  </Mini>
                  {showTax && (
                    <Mini label={m("docui.field.gstRate")} class="col-span-2 sm:col-span-1">
                      <Select
                        value={item.gstRateBp}
                        onValue={(v) => update(i, { gstRateBp: v })}
                        options={
                          GST_OPTIONS.some((o) => o.value === item.gstRateBp)
                            ? GST_OPTIONS
                            : [
                                { value: item.gstRateBp, label: formatBp(item.gstRateBp) },
                                ...GST_OPTIONS,
                              ]
                        }
                      />
                    </Mini>
                  )}
                </div>
              ) : (
                <div class="mt-2 sm:ml-10 sm:max-w-56">
                  <Mini label={m("docui.field.amount")}>
                    <MoneyInput
                      value={item.rate}
                      onValue={(v) => update(i, { rate: v, qty: 1 })}
                      class="text-right"
                    />
                  </Mini>
                </div>
              )}

              {mode === "full" && (
                <p class="text-muted mt-2 text-right text-sm tabular-nums">
                  {showTax && line && line.total !== line.taxable && (
                    <span class="mr-2">
                      {formatInr(line.taxable)} + {formatBp(item.gstRateBp)}
                    </span>
                  )}
                  = <b class="text-ink">{formatInr(line?.total ?? 0)}</b>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <button type="button" onClick={add} class="btn-secondary mt-3 w-full border-dashed">
        <Icon d={I.plus} class="size-4" />
        {m("docui.field.addItem")}
      </button>
    </div>
  );
}
