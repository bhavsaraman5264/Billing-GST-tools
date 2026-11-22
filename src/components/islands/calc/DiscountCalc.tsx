/** Discount calculator: price after (chained) discounts, or the discount % between two prices. */
import { useState } from "preact/hooks";
import { applyDiscounts, discountBetween, parseDiscounts } from "../../../lib/business/discount";
import { formatBp, formatInr, type Paise } from "../../../lib/money";
import { Field, TextInput } from "../document/fields";
import { BigResult, CalcLayout, ResultRows, Verdict, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField } from "./inputs";
import { CopyButton } from "./CopyButton";

export default function DiscountCalc({ ui }: CalcProps) {
  const [mode, setMode] = useState<"price" | "rate">("price");
  const [price, setPrice] = useState<Paise>(100_000);
  const [discText, setDiscText] = useState("10+5");
  const [sale, setSale] = useState<Paise>(80_000);

  const discounts = parseDiscounts(discText);
  const r = discounts ? applyDiscounts(price, discounts) : null;
  const rate = discountBetween(price, sale);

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
              { value: "price", label: ui.modePrice! },
              { value: "rate", label: ui.modeRate! },
            ]}
          />
          <MoneyField label={ui.price!} value={price} onValue={setPrice} />
          {mode === "price" ? (
            <Field label={ui.discount!} hint={ui.discountHint} error={!discounts && ui.invalid}>
              {(id, db) => (
                <TextInput
                  id={id}
                  aria-describedby={db}
                  value={discText}
                  onValue={setDiscText}
                  invalid={!discounts}
                  inputMode="text"
                  autoComplete="off"
                  class="h-12 text-lg font-semibold tabular-nums"
                />
              )}
            </Field>
          ) : (
            <MoneyField label={ui.sale!} value={sale} onValue={setSale} />
          )}
        </>
      }
      result={
        mode === "price" ? (
          r ? (
            <>
              <ResultRows
                rows={[
                  [ui.price!, formatInr(r.price)],
                  [ui.saved!, formatInr(r.saved)],
                  [ui.effective!, formatBp(r.effectiveBp)],
                ]}
              />
              <BigResult label={ui.final!} value={formatInr(r.final)} />
              {r.steps.length > 1 && (
                <div class="mt-4">
                  <p class="text-muted text-sm font-medium">{ui.steps}</p>
                  <ol class="mt-1 space-y-1 text-sm tabular-nums">
                    {r.steps.map((s, i) => (
                      <li key={i}>
                        {formatInr(s.before)} − {formatBp(s.discountBp)} ({formatInr(s.off)}) ={" "}
                        <b>{formatInr(s.after)}</b>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <CopyButton
                ui={ui}
                text={`${ui.price}: ${formatInr(r.price)}\n${ui.discount}: ${discText}\n${ui.final}: ${formatInr(r.final)}\n${ui.saved}: ${formatInr(r.saved)} (${formatBp(r.effectiveBp)})`}
              />
            </>
          ) : (
            <Verdict ok={false} text={ui.invalid!} />
          )
        ) : rate === null ? (
          <Verdict ok={false} text={ui.notDiscount!} />
        ) : (
          <>
            <ResultRows
              rows={[
                [ui.price!, formatInr(price)],
                [ui.sale!, formatInr(sale)],
                [ui.saved!, formatInr(price - sale)],
              ]}
            />
            <BigResult label={ui.rateOut!} value={formatBp(rate)} />
          </>
        )
      }
    />
  );
}
