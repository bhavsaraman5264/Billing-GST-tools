/**
 * Shopping list with prices, saved on the device: "750 g onion at ₹40/kg = ₹30". Running total,
 * budget, ticking off what is bought, and a "which pack is cheaper" check.
 */
import { useEffect, useMemo, useState } from "preact/hooks";
import { newId } from "../../../lib/basics";
import {
  cheapestPack,
  lineAmount,
  rateUnitsFor,
  sameKind,
  shoppingTotals,
  unitPrice,
  UNITS,
  type Pack,
  type ShoppingItem,
  type Unit,
} from "../../../lib/everyday/shopping";
import { formatInr, paiseToDecimal, rupeesToPaise, type Paise } from "../../../lib/money";
import * as storage from "../../../lib/storage";
import { Field, NumberInput, Select, TextInput } from "../document/fields";
import { Icon } from "../Icon";
import * as I from "../../icons";
import { SaveStatus } from "../ui/SaveStatus";
import type { SaveUi } from "../ui/save-keys";
import { useAutosaveValue } from "../ui/use-autosave-value";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, Note, ResultRows, type CalcProps } from "./layout";
import { MoneyField } from "./inputs";

const MAX_ITEMS = 200;

type Props = CalcProps & { saveUi: SaveUi; dataHref: string };

const newItem = (): ShoppingItem => ({
  id: newId(),
  name: "",
  qty: 1,
  unit: "kg",
  rate: 0,
  rateUnit: "kg",
  done: false,
});

function QtyInput({
  value,
  onValue,
  ...rest
}: { value: number; onValue: (v: number) => void } & Record<string, unknown>) {
  return (
    <NumberInput
      {...rest}
      inputMode="decimal"
      value={value}
      format={(v) => (v === 0 ? "" : String(v))}
      parse={(t) => {
        const clean = t.replace(/[,\s]/g, "");
        const n = clean === "" ? 0 : Number(clean);
        return /^\d*\.?\d{0,3}$/.test(clean) && Number.isFinite(n) ? n : null;
      }}
      onValue={onValue}
    />
  );
}

function RupeeInput({
  value,
  onValue,
  ...rest
}: { value: Paise; onValue: (v: Paise) => void } & Record<string, unknown>) {
  return (
    <div class="relative">
      <span class="text-muted pointer-events-none absolute inset-y-0 left-3 flex items-center">
        ₹
      </span>
      <NumberInput
        {...rest}
        value={value}
        format={(v) => (v === 0 ? "" : paiseToDecimal(v).replace(/\.00$/, ""))}
        parse={(t) => {
          const p = rupeesToPaise(t);
          return p !== null && p >= 0 ? p : null;
        }}
        onValue={onValue}
        class="pl-7"
      />
    </div>
  );
}

export default function ShoppingCalc({ ui, saveUi, dataHref }: Props) {
  const [items, setItems] = useState<ShoppingItem[]>(() => [
    { ...newItem(), name: ui.sample1!, qty: 750, unit: "g", rate: 4000, rateUnit: "kg" },
    { ...newItem(), name: ui.sample2!, qty: 5, unit: "kg", rate: 6000, rateUnit: "kg" },
    { ...newItem(), name: ui.sample3!, qty: 2, unit: "dozen", rate: 600, rateUnit: "pc" },
  ]);
  const [budget, setBudget] = useState<Paise>(0);
  const [ready, setReady] = useState(false);
  const [undo, setUndo] = useState<ShoppingItem[] | null>(null);

  useEffect(() => {
    const saved = storage.loadShopping();
    if (saved) {
      setItems(saved.items);
      setBudget(saved.budget);
    }
    setReady(true);
  }, []);

  const list = useMemo(() => ({ items, budget }), [items, budget]);
  const saveState = useAutosaveValue(list, ready, storage.saveShopping);
  const totals = useMemo(() => shoppingTotals(items, budget), [items, budget]);

  const unitLabel = (u: Unit) => ui[`u_${u}`]!;
  const unitOptions = (units: readonly Unit[]) =>
    units.map((u) => ({ value: u, label: unitLabel(u) }));

  const update = (id: string, change: Partial<ShoppingItem>) => {
    setUndo(null);
    setItems((old) =>
      old.map((it) => {
        if (it.id !== id) return it;
        const next = { ...it, ...change };
        // A rate per kg can't price pieces: switch the rate to the new kind of unit.
        if (!sameKind(next.unit, next.rateUnit)) next.rateUnit = rateUnitsFor(next.unit)[0]!;
        return next;
      }),
    );
  };

  const shareText = [
    ...items
      .filter((it) => it.name.trim() || lineAmount(it) > 0)
      .map(
        (it) =>
          `${it.done ? "✓ " : ""}${it.name.trim() || "—"}: ${it.qty} ${unitLabel(it.unit)} = ${formatInr(lineAmount(it))}`,
      ),
    `${ui.total}: ${formatInr(totals.total)}`,
  ].join("\n");
  const share = () => {
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => undefined);
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
  };

  return (
    <>
      <CalcLayout
        form={
          <>
            <ul class="space-y-3">
              {items.map((it, i) => {
                const amount = lineAmount(it);
                return (
                  <li
                    key={it.id}
                    class={`border-line rounded-xl border p-3 ${it.done ? "bg-surface-2" : ""}`}
                  >
                    <div class="flex items-center gap-2">
                      <label class="flex size-11 shrink-0 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          class="size-5 accent-(--c-accent)"
                          checked={it.done}
                          onChange={(e) => update(it.id, { done: e.currentTarget.checked })}
                          aria-label={fill(ui.bought!, { name: it.name || i + 1 })}
                        />
                      </label>
                      <TextInput
                        aria-label={fill(ui.itemName!, { n: i + 1 })}
                        placeholder={fill(ui.itemName!, { n: i + 1 })}
                        value={it.name}
                        onValue={(name) => update(it.id, { name })}
                        maxLength={60}
                        class={it.done ? "line-through" : ""}
                      />
                      <button
                        type="button"
                        class="btn-ghost size-11 shrink-0 px-0"
                        aria-label={fill(ui.remove!, { n: i + 1 })}
                        onClick={() => {
                          setUndo(null);
                          setItems((old) => old.filter((x) => x.id !== it.id));
                        }}
                      >
                        <Icon d={I.trash} class="size-5" />
                      </button>
                    </div>
                    <div class="mt-2 grid gap-2 sm:grid-cols-2">
                      <Field label={ui.qty!}>
                        {(id) => (
                          <div class="flex gap-1.5">
                            <QtyInput
                              id={id}
                              value={it.qty}
                              onValue={(qty: number) => update(it.id, { qty })}
                            />
                            <Select
                              aria-label={ui.unit}
                              value={it.unit}
                              onValue={(unit: Unit) => update(it.id, { unit })}
                              options={unitOptions(UNITS)}
                            />
                          </div>
                        )}
                      </Field>
                      <Field label={ui.rate!}>
                        {(id) => (
                          <div class="flex gap-1.5">
                            <RupeeInput
                              id={id}
                              value={it.rate}
                              onValue={(rate: Paise) => update(it.id, { rate })}
                            />
                            <Select
                              aria-label={ui.per}
                              value={it.rateUnit}
                              onValue={(rateUnit: Unit) => update(it.id, { rateUnit })}
                              options={unitOptions(rateUnitsFor(it.unit)).map((o) => ({
                                ...o,
                                label: fill(ui.perUnit!, { u: o.label }),
                              }))}
                            />
                          </div>
                        )}
                      </Field>
                    </div>
                    <p class="mt-2 text-right font-semibold tabular-nums">= {formatInr(amount)}</p>
                  </li>
                );
              })}
            </ul>
            {items.length < MAX_ITEMS && (
              <button
                type="button"
                class="btn-secondary min-h-11 w-full"
                onClick={() => {
                  setUndo(null);
                  setItems((old) => [...old, newItem()]);
                }}
              >
                <Icon d={I.plus} class="size-4" />
                {ui.add}
              </button>
            )}
            <MoneyField
              label={ui.budget!}
              hint={ui.budgetHint}
              value={budget}
              onValue={setBudget}
            />
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="btn-ghost min-h-11"
                onClick={() => setItems((old) => old.map((it) => ({ ...it, done: false })))}
              >
                <Icon d={I.undo} class="size-4" />
                {ui.untick}
              </button>
              {undo ? (
                <button
                  type="button"
                  class="btn-ghost min-h-11"
                  onClick={() => {
                    setItems(undo);
                    setUndo(null);
                  }}
                >
                  <Icon d={I.undo} class="size-4" />
                  {ui.undo}
                </button>
              ) : (
                items.length > 0 && (
                  <button
                    type="button"
                    class="btn-ghost text-bad min-h-11"
                    onClick={() => {
                      setUndo(items);
                      setItems([]);
                    }}
                  >
                    <Icon d={I.trash} class="size-4" />
                    {ui.clear}
                  </button>
                )
              )}
            </div>
          </>
        }
        result={
          <>
            <BigResult
              label={ui.total!}
              value={formatInr(totals.total)}
              sub={fill(ui.count!, { n: totals.count })}
              tone={totals.underBudget !== null && totals.underBudget < 0 ? "bad" : "accent"}
            />
            <ResultRows
              rows={[
                [ui.boughtSoFar!, formatInr(totals.bought)],
                [ui.left!, formatInr(totals.left)],
                ...(totals.underBudget === null
                  ? []
                  : [
                      [
                        totals.underBudget < 0 ? ui.overBudget! : ui.underBudget!,
                        formatInr(Math.abs(totals.underBudget)),
                      ] as [string, string],
                    ]),
              ]}
            />
            <button type="button" class="btn-primary mt-4 w-full" onClick={share}>
              <Icon d={I.share} class="size-4" />
              {ui.share}
            </button>
            <CopyButton text={shareText} ui={ui} />
            <div class="mt-3">
              <SaveStatus state={saveState} ui={saveUi} dataHref={dataHref} />
            </div>
          </>
        }
      />
      <PackCompare ui={ui} unitOptions={unitOptions(UNITS)} />
    </>
  );
}

function PackCompare({
  ui,
  unitOptions,
}: {
  ui: CalcProps["ui"];
  unitOptions: { value: Unit; label: string }[];
}) {
  const [packs, setPacks] = useState<Pack[]>([
    { price: 4500, size: 200, unit: "g" },
    { price: 21000, size: 1, unit: "kg" },
  ]);
  const best = cheapestPack(packs);
  const prices = packs.map(unitPrice);
  const set = (i: number, change: Partial<Pack>) =>
    setPacks((old) => old.map((p, k) => (k === i ? { ...p, ...change } : p)));
  const perLabel = { kg: ui.u_kg!, l: ui.u_l!, pc: ui.u_pc! };

  return (
    <section class="card mt-5 p-4 sm:p-6">
      <h2 class="font-semibold">{ui.compare}</h2>
      <p class="text-muted mt-1 text-sm">{ui.compareHint}</p>
      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        {packs.map((p, i) => {
          const up = prices[i];
          const letter = String.fromCharCode(65 + i);
          return (
            <div
              key={i}
              class={`rounded-xl border p-3 ${best === i ? "border-ok bg-ok-soft" : "border-line"}`}
            >
              <p class="mb-2 text-sm font-semibold">
                {fill(ui.pack!, { x: letter })}
                {best === i && <span class="text-ok ml-2">✓ {ui.cheapest}</span>}
              </p>
              <div class="grid gap-2 sm:grid-cols-2">
                <Field label={ui.packPrice!}>
                  {(id) => (
                    <RupeeInput
                      id={id}
                      value={p.price}
                      onValue={(price: Paise) => set(i, { price })}
                    />
                  )}
                </Field>
                <Field label={ui.packSize!}>
                  {(id) => (
                    <div class="flex gap-1.5">
                      <QtyInput
                        id={id}
                        value={p.size}
                        onValue={(size: number) => set(i, { size })}
                      />
                      <Select
                        aria-label={ui.unit}
                        value={p.unit}
                        onValue={(unit: Unit) => set(i, { unit })}
                        options={unitOptions}
                      />
                    </div>
                  )}
                </Field>
              </div>
              <p class="mt-2 text-sm tabular-nums">
                {up ? fill(ui.perPrice!, { amt: formatInr(up.price), u: perLabel[up.per] }) : "—"}
              </p>
            </div>
          );
        })}
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        {packs.length < 4 && (
          <button
            type="button"
            class="btn-secondary min-h-11"
            onClick={() =>
              setPacks((old) => [...old, { price: 0, size: 0, unit: old[0]?.unit ?? "kg" }])
            }
          >
            <Icon d={I.plus} class="size-4" />
            {ui.addPack}
          </button>
        )}
        {packs.length > 2 && (
          <button
            type="button"
            class="btn-ghost min-h-11"
            onClick={() => setPacks((old) => old.slice(0, -1))}
          >
            <Icon d={I.trash} class="size-4" />
            {ui.removePack}
          </button>
        )}
      </div>
      {best < 0 && <Note>{ui.compareNote}</Note>}
    </section>
  );
}
