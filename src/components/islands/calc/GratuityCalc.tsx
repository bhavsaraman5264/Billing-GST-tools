/** Gratuity calculator under the Code on Social Security, 2020. */
import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { gratuity, GRATUITY_CAP, type EmployeeKind } from "../../../lib/hr/gratuity";
import { formatInr, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, fill, Note, ResultRows, Verdict, type CalcProps } from "./layout";
import { ChoiceGroup, DateField, MoneyField } from "./inputs";
import { CopyButton } from "./CopyButton";

export default function GratuityCalc({ ui }: CalcProps) {
  const [wages, setWages] = useState<Paise>(3_000_000);
  const [joining, setJoining] = useState("2018-04-01");
  const [leaving, setLeaving] = useState(todayIso());
  const [kind, setKind] = useState<EmployeeKind>("permanent");

  const r = gratuity({ wages, joining, leaving, kind });
  const s = r.service;
  const serviceText = `${s.years} ${ui.yearsWord}, ${s.months} ${ui.monthsWord}, ${s.days} ${ui.daysWord}`;

  return (
    <CalcLayout
      form={
        <>
          <MoneyField label={ui.wages!} hint={ui.wagesHint} value={wages} onValue={setWages} />
          <div class="grid gap-3 sm:grid-cols-2">
            <DateField label={ui.joining!} value={joining} onValue={setJoining} />
            <DateField label={ui.leaving!} value={leaving} onValue={setLeaving} />
          </div>
          <ChoiceGroup
            legend={ui.kind!}
            name="kind"
            value={kind}
            onValue={setKind}
            cols={3}
            options={[
              { value: "permanent", label: ui.permanent! },
              { value: "fixedTerm", label: ui.fixedTerm! },
              { value: "deathOrDisablement", label: ui.deathOrDisablement! },
            ]}
          />
        </>
      }
      result={
        <>
          <Verdict
            ok={r.eligible}
            text={r.eligible ? ui.eligible! : fill(ui.notEligible!, { n: r.minYears })}
          />
          <ResultRows
            rows={[
              [ui.service!, serviceText],
              [ui.counted!, `${r.years} ${ui.yearsWord}`],
              [ui.formula!, `${formatInr(wages)} × 15 ÷ 26 × ${r.years}`],
              ...(r.eligible
                ? ([
                    [ui.taxFree!, formatInr(r.taxFree)],
                    [ui.taxable!, formatInr(r.taxable)],
                  ] as [string, string][])
                : []),
            ]}
          />
          {r.eligible && (
            <>
              <BigResult label={ui.amount!} value={formatInr(r.amount)} />
              {r.uncapped > GRATUITY_CAP && <Note>{ui.capped}</Note>}
              <CopyButton
                ui={ui}
                text={`${ui.service}: ${serviceText}\n${ui.counted}: ${r.years}\n${ui.amount}: ${formatInr(r.amount)}`}
              />
            </>
          )}
        </>
      }
    />
  );
}
