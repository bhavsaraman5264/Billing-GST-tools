/** Split a bill equally or by items, and settle up with the fewest payments. */
import { useMemo, useState } from "preact/hooks";
import { newId } from "../../../lib/basics";
import { splitBill, type SplitItem, type SplitPerson } from "../../../lib/everyday/split";
import { formatInr, type Bp, type Paise } from "../../../lib/money";
import { Select, TextInput } from "../document/fields";
import { Icon } from "../Icon";
import * as I from "../../icons";
import { BigResult, CalcLayout, fill, Note, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField, PercentField } from "./inputs";

const MAX_PEOPLE = 30;
const MAX_ITEMS = 60;
const SEVERAL = "*";

const person = (): SplitPerson => ({ id: newId(), name: "", paid: 0 });
const item = (): SplitItem => ({ id: newId(), name: "", amount: 0, sharedBy: [] });

export default function BillSplitCalc({ ui }: CalcProps) {
  const [people, setPeople] = useState<SplitPerson[]>(() => [person(), person(), person()]);
  const [mode, setMode] = useState<"equal" | "items">("equal");
  const [total, setTotal] = useState<Paise>(240_000);
  const [items, setItems] = useState<SplitItem[]>(() => [item()]);
  const [taxBp, setTaxBp] = useState<Bp>(0);
  const [tip, setTip] = useState<Paise>(0);
  const [discount, setDiscount] = useState<Paise>(0);
  const [payer, setPayer] = useState<string>(() => people[0]!.id);

  const nameOf = (id: string) => {
    const i = people.findIndex((p) => p.id === id);
    return people[i]?.name.trim() || fill(ui.person!, { n: i + 1 });
  };
  const several = payer === SEVERAL;

  const r = useMemo(() => {
    const input = { people, mode, total, items, taxBp, tip, discount };
    if (several) return splitBill(input);
    // One person paid the whole bill.
    const billTotal = splitBill(input).total;
    return splitBill({
      ...input,
      people: people.map((p) => ({ ...p, paid: p.id === payer ? billTotal : 0 })),
    });
  }, [people, mode, total, items, taxBp, tip, discount, payer, several]);

  const updatePerson = (id: string, change: Partial<SplitPerson>) =>
    setPeople((old) => old.map((p) => (p.id === id ? { ...p, ...change } : p)));
  const removePerson = (id: string) => {
    setPeople((old) => old.filter((p) => p.id !== id));
    setItems((old) => old.map((it) => ({ ...it, sharedBy: it.sharedBy.filter((x) => x !== id) })));
    if (payer === id) setPayer(people.find((p) => p.id !== id)!.id);
  };
  const updateItem = (id: string, change: Partial<SplitItem>) =>
    setItems((old) => old.map((it) => (it.id === id ? { ...it, ...change } : it)));
  const toggleSharer = (it: SplitItem, id: string) =>
    updateItem(it.id, {
      sharedBy: it.sharedBy.includes(id)
        ? it.sharedBy.filter((x) => x !== id)
        : [...it.sharedBy, id],
    });

  const settleLines = r.transfers.map((t) =>
    fill(ui.pays!, { from: nameOf(t.from), to: nameOf(t.to), amt: formatInr(t.amount) }),
  );
  const shareText = [
    `${ui.billTotal}: ${formatInr(r.total)}`,
    ...r.shares.map((s) => `${nameOf(s.id)}: ${formatInr(s.share)}`),
    "",
    ...(settleLines.length ? [`${ui.settle}:`, ...settleLines] : [ui.allSettled!]),
  ].join("\n");
  const share = () => {
    if (navigator.share) {
      navigator.share({ text: shareText }).catch(() => undefined);
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
  };

  const chip =
    "min-h-11 rounded-xl border px-3 text-sm font-medium transition aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-soft-ink border-line bg-surface";

  return (
    <CalcLayout
      form={
        <>
          <ChoiceGroup
            legend={ui.mode!}
            name="mode"
            value={mode}
            onValue={setMode}
            options={[
              { value: "equal", label: ui.equal! },
              { value: "items", label: ui.byItems! },
            ]}
          />

          <fieldset class="space-y-2">
            <legend class="field-label">{ui.people}</legend>
            {people.map((p, i) => (
              <div key={p.id} class="flex gap-2">
                <TextInput
                  aria-label={fill(ui.person!, { n: i + 1 })}
                  placeholder={fill(ui.person!, { n: i + 1 })}
                  value={p.name}
                  onValue={(name) => updatePerson(p.id, { name })}
                  maxLength={40}
                />
                {people.length > 2 && (
                  <button
                    type="button"
                    class="btn-ghost size-12 shrink-0 px-0"
                    aria-label={fill(ui.remove!, { name: nameOf(p.id) })}
                    onClick={() => removePerson(p.id)}
                  >
                    <Icon d={I.trash} class="size-5" />
                  </button>
                )}
              </div>
            ))}
            {people.length < MAX_PEOPLE && (
              <button
                type="button"
                class="btn-secondary min-h-11"
                onClick={() => setPeople((old) => [...old, person()])}
              >
                <Icon d={I.plus} class="size-4" />
                {ui.addPerson}
              </button>
            )}
          </fieldset>

          {mode === "equal" ? (
            <MoneyField label={ui.total!} value={total} onValue={setTotal} />
          ) : (
            <fieldset class="space-y-3">
              <legend class="field-label">{ui.items}</legend>
              {items.map((it, i) => (
                <div key={it.id} class="border-line space-y-3 rounded-xl border p-3">
                  <div class="flex gap-2">
                    <TextInput
                      aria-label={fill(ui.itemName!, { n: i + 1 })}
                      placeholder={fill(ui.itemName!, { n: i + 1 })}
                      value={it.name}
                      onValue={(name) => updateItem(it.id, { name })}
                      maxLength={60}
                    />
                    <button
                      type="button"
                      class="btn-ghost size-12 shrink-0 px-0"
                      aria-label={fill(ui.removeItem!, { n: i + 1 })}
                      onClick={() => setItems((old) => old.filter((x) => x.id !== it.id))}
                    >
                      <Icon d={I.trash} class="size-5" />
                    </button>
                  </div>
                  <MoneyField
                    label={ui.price!}
                    value={it.amount}
                    onValue={(amount) => updateItem(it.id, { amount })}
                  />
                  <div>
                    <p class="text-muted mb-1.5 text-xs">{ui.whoHad}</p>
                    <div class="flex flex-wrap gap-2">
                      {people.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          class={chip}
                          aria-pressed={it.sharedBy.includes(p.id)}
                          onClick={() => toggleSharer(it, p.id)}
                        >
                          {nameOf(p.id)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {items.length < MAX_ITEMS && (
                <button
                  type="button"
                  class="btn-secondary min-h-11"
                  onClick={() => setItems((old) => [...old, item()])}
                >
                  <Icon d={I.plus} class="size-4" />
                  {ui.addItem}
                </button>
              )}
              <PercentField label={ui.tax!} hint={ui.taxHint} value={taxBp} onValue={setTaxBp} />
              <div class="grid gap-4 sm:grid-cols-2">
                <MoneyField label={ui.tip!} value={tip} onValue={setTip} />
                <MoneyField label={ui.discount!} value={discount} onValue={setDiscount} />
              </div>
            </fieldset>
          )}

          <div>
            <label class="field-label" for="payer">
              {ui.whoPaid}
            </label>
            <Select
              id="payer"
              value={payer}
              onValue={setPayer}
              options={[
                ...people.map((p) => ({ value: p.id, label: nameOf(p.id) })),
                { value: SEVERAL, label: ui.several! },
              ]}
            />
          </div>
          {several &&
            people.map((p) => (
              <MoneyField
                key={p.id}
                label={fill(ui.paidBy!, { name: nameOf(p.id) })}
                value={p.paid}
                onValue={(paid) => updatePerson(p.id, { paid })}
              />
            ))}
        </>
      }
      result={
        <>
          <BigResult
            label={mode === "equal" ? ui.each! : ui.billTotal!}
            value={formatInr(mode === "equal" ? (r.shares[0]?.share ?? 0) : r.total)}
            sub={
              mode === "items" && r.tax > 0
                ? fill(ui.withTax!, { sub: formatInr(r.subtotal), tax: formatInr(r.tax) })
                : undefined
            }
          />
          <ResultRows rows={r.shares.map((s) => [nameOf(s.id), formatInr(s.share)])} />
          {r.unpaid !== 0 && (
            <p class="text-warn mt-3 text-sm">
              {fill(ui.mismatch!, { paid: formatInr(r.paidTotal), total: formatInr(r.total) })}
            </p>
          )}
          <h3 class="mt-5 font-semibold">{ui.settle}</h3>
          {settleLines.length ? (
            <ul class="mt-2 space-y-2">
              {settleLines.map((line) => (
                <li key={line} class="bg-surface-2 rounded-lg px-3 py-2 text-sm">
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            <p class="text-muted mt-2 text-sm">{ui.allSettled}</p>
          )}
          <button type="button" class="btn-primary mt-4 w-full" onClick={share}>
            <Icon d={I.share} class="size-4" />
            {ui.share}
          </button>
          <Note>{ui.note}</Note>
        </>
      }
    />
  );
}
