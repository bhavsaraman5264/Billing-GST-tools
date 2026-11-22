/** Break-even calculator: units and sales needed to cover fixed costs (and a profit target). */
import { useState } from "preact/hooks";
import { breakEven } from "../../../lib/business/break-even";
import { formatBp, formatInr, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, ResultRows, Verdict, type CalcProps } from "./layout";
import { CopyButton } from "./CopyButton";
import { MoneyField } from "./inputs";

const units = (n: number, word: string, locale: string) =>
  `${n.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN")} ${word}`;

export default function BreakEvenCalc({ ui, locale }: CalcProps) {
  const [fixed, setFixed] = useState<Paise>(5_000_000);
  const [price, setPrice] = useState<Paise>(50_000);
  const [variable, setVariable] = useState<Paise>(30_000);
  const [target, setTarget] = useState<Paise>(0);

  const r = breakEven({
    fixedCost: fixed,
    pricePerUnit: price,
    variableCostPerUnit: variable,
    targetProfit: target,
  });

  return (
    <CalcLayout
      form={
        <>
          <MoneyField label={ui.fixed!} hint={ui.fixedHint} value={fixed} onValue={setFixed} />
          <div class="grid gap-3 sm:grid-cols-2">
            <MoneyField label={ui.price!} value={price} onValue={setPrice} />
            <MoneyField
              label={ui.variable!}
              hint={ui.variableHint}
              value={variable}
              onValue={setVariable}
            />
          </div>
          <MoneyField label={ui.target!} value={target} onValue={setTarget} />
        </>
      }
      result={
        r.units === null ? (
          <Verdict ok={false} text={ui.never!} />
        ) : (
          <>
            <BigResult
              label={ui.units!}
              value={units(r.units, ui.unitsWord!, locale)}
              sub={`${ui.sales}: ${formatInr(r.revenue!)}`}
            />
            <ResultRows
              rows={[
                [ui.contribution!, formatInr(r.contribution)],
                [ui.ratio!, r.contributionBp === null ? "—" : formatBp(r.contributionBp)],
                ...(target > 0
                  ? ([
                      [ui.targetUnits!, units(r.unitsForTarget!, ui.unitsWord!, locale)],
                      [ui.targetSales!, formatInr(r.revenueForTarget!)],
                    ] as [string, string][])
                  : []),
              ]}
            />
            <CopyButton
              ui={ui}
              text={`${ui.units}: ${r.units}\n${ui.sales}: ${formatInr(r.revenue!)}\n${ui.contribution}: ${formatInr(r.contribution)}`}
            />
          </>
        )
      }
    />
  );
}
