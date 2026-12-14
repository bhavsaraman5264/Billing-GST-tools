/** Byaj: simple or compound interest between two dates, at % a year or ₹ per ₹100 a month. */
import { useMemo, useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { shiftDate } from "../../../lib/everyday/dates";
import {
  bpToPerHundred,
  interestBetween,
  perHundredToBp,
  type InterestKind,
} from "../../../lib/everyday/interest";
import { formatBp, formatInr, roundHalfUp, type Bp, type Paise } from "../../../lib/money";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, Note, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, DateField, MoneyField, PercentField } from "./inputs";

export default function InterestCalc({ ui }: CalcProps) {
  const today = todayIso();
  const [principal, setPrincipal] = useState<Paise>(10_000_000);
  const [rateIn, setRateIn] = useState<"per100" | "yearly">("per100");
  const [rate, setRate] = useState<Bp>(2400);
  const [from, setFrom] = useState(() => shiftDate(today, { years: 1, months: 0, days: 0 }, -1));
  const [to, setTo] = useState(today);
  const [kind, setKind] = useState<InterestKind>("simple");

  const r = useMemo(
    () => interestBetween(principal, rate, from, to, kind),
    [principal, rate, from, to, kind],
  );
  const span = fill(ui.span!, { y: r.years, m: r.months, d: r.days });
  const perHundred = roundHalfUp(bpToPerHundred(rate));
  const copyText = [
    `${ui.principal}: ${formatInr(principal)}`,
    `${ui.time}: ${span}`,
    `${ui.interest}: ${formatInr(r.interest)}`,
    `${ui.total}: ${formatInr(r.total)}`,
  ].join("\n");

  return (
    <CalcLayout
      form={
        <>
          <MoneyField label={ui.principal!} value={principal} onValue={setPrincipal} />
          <ChoiceGroup
            legend={ui.rateIn!}
            name="rateIn"
            value={rateIn}
            onValue={setRateIn}
            options={[
              { value: "per100", label: ui.per100! },
              { value: "yearly", label: ui.yearly! },
            ]}
          />
          {rateIn === "per100" ? (
            <MoneyField
              label={ui.per100Rate!}
              hint={fill(ui.equals!, { p: formatBp(rate) })}
              value={perHundred}
              onValue={(p) => setRate(perHundredToBp(p))}
            />
          ) : (
            <PercentField
              label={ui.yearlyRate!}
              hint={fill(ui.equalsPer100!, { amt: formatInr(perHundred) })}
              value={rate}
              onValue={setRate}
              max={12_000}
            />
          )}
          <div class="grid gap-4 sm:grid-cols-2">
            <DateField label={ui.from!} value={from} onValue={setFrom} />
            <DateField label={ui.to!} value={to} onValue={setTo} />
          </div>
          <ChoiceGroup
            legend={ui.kind!}
            name="kind"
            cols={3}
            value={kind}
            onValue={setKind}
            options={[
              { value: "simple", label: ui.simple! },
              { value: "yearly", label: ui.cYearly! },
              { value: "half", label: ui.cHalf! },
              { value: "quarterly", label: ui.cQuarterly! },
              { value: "monthly", label: ui.cMonthly! },
            ]}
          />
        </>
      }
      result={
        <>
          <BigResult label={ui.interest!} value={formatInr(r.interest)} sub={span} />
          <ResultRows
            rows={[
              [ui.principal!, formatInr(principal)],
              [ui.interest!, formatInr(r.interest)],
              [ui.total!, formatInr(r.total)],
            ]}
          />
          <CopyButton text={copyText} ui={ui} />
          <Note>{ui.note}</Note>
        </>
      }
    />
  );
}
