/** Days between two dates (with or without Sundays), or a date plus or minus a period. */
import { useMemo, useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { dateSpan, shiftDate } from "../../../lib/everyday/dates";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, fmtDate, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, CountField, DateField } from "./inputs";

export default function DateCalc({ ui, locale }: CalcProps) {
  const today = todayIso();
  const [mode, setMode] = useState<"between" | "add">("between");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(() => shiftDate(today, { years: 0, months: 0, days: 30 }));
  const [includeEnd, setIncludeEnd] = useState<"no" | "yes">("no");
  const [sign, setSign] = useState<"add" | "sub">("add");
  const [years, setYears] = useState(0);
  const [months, setMonths] = useState(0);
  const [days, setDays] = useState(45);

  const num = (n: number) => n.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN");
  const span = useMemo(() => dateSpan(from, to, includeEnd === "yes"), [from, to, includeEnd]);
  const moved = useMemo(
    () => shiftDate(from, { years, months, days }, sign === "add" ? 1 : -1),
    [from, years, months, days, sign],
  );
  const result =
    mode === "between" ? fill(ui.daysIs!, { n: num(span.totalDays) }) : fmtDate(moved, locale);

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
              { value: "between", label: ui.between! },
              { value: "add", label: ui.add! },
            ]}
          />
          {mode === "between" ? (
            <>
              <div class="grid gap-4 sm:grid-cols-2">
                <DateField label={ui.from!} value={from} onValue={setFrom} />
                <DateField label={ui.to!} value={to} onValue={setTo} />
              </div>
              <ChoiceGroup
                legend={ui.includeEnd!}
                name="end"
                value={includeEnd}
                onValue={setIncludeEnd}
                options={[
                  { value: "no", label: ui.no! },
                  { value: "yes", label: ui.yes! },
                ]}
              />
            </>
          ) : (
            <>
              <DateField label={ui.start!} value={from} onValue={setFrom} />
              <ChoiceGroup
                legend={ui.direction!}
                name="sign"
                value={sign}
                onValue={setSign}
                options={[
                  { value: "add", label: ui.plus! },
                  { value: "sub", label: ui.minus! },
                ]}
              />
              <div class="grid grid-cols-3 gap-3">
                <CountField label={ui.years!} value={years} onValue={setYears} max={200} />
                <CountField label={ui.months!} value={months} onValue={setMonths} max={2400} />
                <CountField label={ui.days!} value={days} onValue={setDays} max={100_000} />
              </div>
            </>
          )}
        </>
      }
      result={
        <>
          <BigResult label={ui.result!} value={result} />
          {mode === "between" ? (
            <ResultRows
              rows={[
                [ui.ymd!, fill(ui.ymdIs!, { y: span.years, m: span.months, d: span.days })],
                [ui.weeks!, fill(ui.weeksIs!, { w: num(span.weeks), d: span.weekDays })],
                [ui.noSundays!, fill(ui.daysIs!, { n: num(span.withoutSundays) })],
              ]}
            />
          ) : (
            <ResultRows rows={[[ui.start!, fmtDate(from, locale)]]} />
          )}
          <CopyButton text={result} ui={ui} />
        </>
      }
    />
  );
}
