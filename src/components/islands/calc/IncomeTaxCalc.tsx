/** Income tax for 2026-27: old and new regime side by side, and which one is cheaper. */
import { useMemo, useState } from "preact/hooks";
import {
  compareRegimes,
  DEDUCTION_CAPS,
  type AgeGroup,
  type RegimeOutcome,
} from "../../../lib/hr/tax-regimes";
import { formatInr, roundHalfUp, type Paise } from "../../../lib/money";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, Note, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField } from "./inputs";

export default function IncomeTaxCalc({ ui }: CalcProps) {
  const [income, setIncome] = useState<Paise>(150_000_000);
  const [salaried, setSalaried] = useState<"yes" | "no">("yes");
  const [age, setAge] = useState<AgeGroup>("below60");
  const [hraExempt, setHra] = useState<Paise>(0);
  const [sec80c, set80c] = useState<Paise>(15_000_000);
  const [sec80d, set80d] = useState<Paise>(2_500_000);
  const [nps, setNps] = useState<Paise>(0);
  const [homeLoan, setHomeLoan] = useState<Paise>(0);
  const [other, setOther] = useState<Paise>(0);

  const isSalaried = salaried === "yes";
  const r = useMemo(
    () =>
      compareRegimes({
        income,
        salaried: isSalaried,
        age,
        hraExempt,
        sec80c,
        sec80d,
        nps,
        homeLoan,
        other,
      }),
    [income, isSalaried, age, hraExempt, sec80c, sec80d, nps, homeLoan, other],
  );

  const verdict =
    r.better === "same"
      ? ui.same!
      : fill(r.better === "new" ? ui.newBetter! : ui.oldBetter!, { amt: formatInr(r.saving) });
  const best = r.better === "old" ? r.oldRegime : r.newRegime;
  const line = (label: string, pick: (o: RegimeOutcome) => Paise): [string, Paise, Paise] => [
    label,
    pick(r.newRegime),
    pick(r.oldRegime),
  ];
  const rows = [
    line(ui.deductions!, (o) => o.deductions),
    line(ui.taxable!, (o) => o.taxable),
    line(ui.slabTax!, (o) => o.tax.slabTax),
    line(ui.rebate!, (o) => o.tax.rebate),
    line(ui.surcharge!, (o) => o.tax.surcharge),
    line(ui.cess!, (o) => o.tax.cess),
  ];
  const copyText = [
    `${ui.colNew}: ${formatInr(r.newRegime.tax.total)}`,
    `${ui.colOld}: ${formatInr(r.oldRegime.tax.total)}`,
    verdict,
  ].join("\n");
  const cap = (p: Paise) => fill(ui.upTo!, { amt: formatInr(p) });

  return (
    <CalcLayout
      form={
        <>
          <MoneyField label={ui.income!} hint={ui.incomeHint} value={income} onValue={setIncome} />
          <ChoiceGroup
            legend={ui.kind!}
            name="kind"
            value={salaried}
            onValue={setSalaried}
            options={[
              { value: "yes", label: ui.salaried! },
              { value: "no", label: ui.notSalaried! },
            ]}
          />
          <ChoiceGroup
            legend={ui.age!}
            name="age"
            cols={3}
            value={age}
            onValue={setAge}
            options={[
              { value: "below60", label: ui.below60! },
              { value: "60to79", label: ui.age60! },
              { value: "80plus", label: ui.age80! },
            ]}
          />
          <fieldset class="border-line space-y-4 border-t pt-4">
            <legend class="pr-2 font-semibold">{ui.oldDed}</legend>
            <p class="text-muted -mt-2 text-sm">{ui.oldDedHint}</p>
            {isSalaried && (
              <MoneyField
                label={ui.hraExempt!}
                hint={ui.hraHint}
                value={hraExempt}
                onValue={setHra}
              />
            )}
            <MoneyField
              label={ui.sec80c!}
              hint={`${ui.sec80cHint} ${cap(DEDUCTION_CAPS.sec80c)}`}
              value={sec80c}
              onValue={set80c}
            />
            <MoneyField
              label={ui.sec80d!}
              hint={`${ui.sec80dHint} ${cap(DEDUCTION_CAPS.sec80d)}`}
              value={sec80d}
              onValue={set80d}
            />
            <MoneyField
              label={ui.nps!}
              hint={cap(DEDUCTION_CAPS.nps)}
              value={nps}
              onValue={setNps}
            />
            <MoneyField
              label={ui.homeLoan!}
              hint={cap(DEDUCTION_CAPS.homeLoan)}
              value={homeLoan}
              onValue={setHomeLoan}
            />
            <MoneyField label={ui.other!} hint={ui.otherHint} value={other} onValue={setOther} />
          </fieldset>
        </>
      }
      result={
        <>
          <BigResult
            label={verdict}
            value={formatInr(best.tax.total)}
            sub={fill(ui.monthly!, { amt: formatInr(roundHalfUp(best.tax.total / 12)) })}
            tone={r.better === "same" ? "accent" : "ok"}
          />
          <table class="mt-4 w-full text-sm">
            <thead>
              <tr class="text-muted text-left">
                <th class="py-2 font-medium">{ui.colItem}</th>
                <th class={`py-2 text-right font-medium ${r.better === "new" ? "text-ok" : ""}`}>
                  {ui.colNew}
                </th>
                <th class={`py-2 text-right font-medium ${r.better === "old" ? "text-ok" : ""}`}>
                  {ui.colOld}
                </th>
              </tr>
            </thead>
            <tbody class="divide-line divide-y">
              {rows.map(([label, a, b]) => (
                <tr key={label}>
                  <th scope="row" class="text-muted py-2 pr-2 text-left font-normal">
                    {label}
                  </th>
                  <td class="py-2 text-right tabular-nums">{formatInr(a)}</td>
                  <td class="py-2 pl-2 text-right tabular-nums">{formatInr(b)}</td>
                </tr>
              ))}
              <tr class="font-semibold">
                <th scope="row" class="py-2.5 text-left">
                  {ui.total}
                </th>
                <td class="py-2.5 text-right tabular-nums">{formatInr(r.newRegime.tax.total)}</td>
                <td class="py-2.5 pl-2 text-right tabular-nums">
                  {formatInr(r.oldRegime.tax.total)}
                </td>
              </tr>
            </tbody>
          </table>
          <CopyButton text={copyText} ui={ui} />
          <Note>{ui.note}</Note>
        </>
      }
    />
  );
}
