/** PF calculator: this month's split and the EPF balance year by year (CSV). */
import { useMemo, useState } from "preact/hooks";
import { EPF_INTEREST_BP, pfGrowth, pfMonth } from "../../../lib/hr/pf";
import { formatInr, paiseToDecimal, type Bp, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, CountField, MoneyField, PercentField } from "./inputs";
import { DataTable } from "./table";

export default function PfCalc({ ui }: CalcProps) {
  const [wages, setWages] = useState<Paise>(3_000_000);
  const [full, setFull] = useState(false);
  const [balance, setBalance] = useState<Paise>(0);
  const [raise, setRaise] = useState<Bp>(500);
  const [rate, setRate] = useState<Bp>(EPF_INTEREST_BP);
  const [years, setYears] = useState(25);

  const m = pfMonth(wages, full);
  const valid = years >= 1 && years <= 50;
  const growth = useMemo(
    () =>
      valid
        ? pfGrowth({ wages, onFullWages: full, balance, raiseBp: raise, interestBp: rate, years })
        : [],
    [wages, full, balance, raise, rate, years, valid],
  );
  const last = growth.at(-1);

  return (
    <>
      <CalcLayout
        form={
          <>
            <MoneyField label={ui.wages!} value={wages} onValue={setWages} />
            <ChoiceGroup
              legend={ui.on!}
              name="on"
              value={full ? "full" : "capped"}
              onValue={(v) => setFull(v === "full")}
              options={[
                { value: "capped", label: ui.capped! },
                { value: "full", label: ui.full! },
              ]}
            />
            <MoneyField label={ui.balance!} value={balance} onValue={setBalance} />
            <div class="grid gap-3 sm:grid-cols-2">
              <PercentField label={ui.raise!} value={raise} onValue={setRaise} max={5000} />
              <PercentField label={ui.rate!} value={rate} onValue={setRate} max={2000} />
            </div>
            <CountField
              label={ui.years!}
              value={years}
              onValue={setYears}
              unit={ui.yearsUnit}
              min={1}
              max={50}
            />
          </>
        }
        result={
          <>
            <p class="text-muted text-sm font-medium">{ui.monthly}</p>
            <ResultRows
              rows={[
                [ui.employee!, formatInr(m.employee)],
                [ui.employerEpf!, formatInr(m.employerEpf)],
                [ui.employerEps!, formatInr(m.employerEps)],
                [ui.edli!, formatInr(m.edli)],
                [ui.admin!, formatInr(m.admin)],
                [ui.toAccount!, formatInr(m.toAccount)],
              ]}
            />
            {last && <BigResult label={ui.corpus!} value={formatInr(last.closing)} />}
          </>
        }
      />
      {growth.length > 0 && (
        <DataTable
          caption={ui.growth!}
          head={[ui.colYear!, ui.colAdded!, ui.colInterest!, ui.colBalance!]}
          rows={growth.map((y) => [
            String(y.year),
            formatInr(y.contributions),
            formatInr(y.interest),
            formatInr(y.closing),
          ])}
          csv={{
            name: "epf-balance.csv",
            label: ui.csv!,
            rows: growth.map((y) => [
              String(y.year),
              paiseToDecimal(y.contributions),
              paiseToDecimal(y.interest),
              paiseToDecimal(y.closing),
            ]),
          }}
        />
      )}
    </>
  );
}
