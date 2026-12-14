/** Age on any date in years, months and days, the weekday of birth and the next birthday. */
import { useMemo, useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { ageOn } from "../../../lib/everyday/dates";
import { CopyButton } from "./CopyButton";
import {
  BigResult,
  CalcLayout,
  fill,
  fmtDate,
  ResultRows,
  Verdict,
  type CalcProps,
} from "./layout";
import { DateField } from "./inputs";

export default function AgeCalc({ ui, locale }: CalcProps) {
  const [birth, setBirth] = useState("2000-01-01");
  const [on, setOn] = useState(todayIso);

  const r = useMemo(() => ageOn(birth, on), [birth, on]);
  const lang = locale === "hi" ? "hi-IN" : "en-IN";
  const num = (n: number) => n.toLocaleString(lang);
  const weekdayOf = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang, { weekday: "long", timeZone: "UTC" });
  const age = r ? fill(ui.ageIs!, { y: r.years, m: r.months, d: r.days }) : "";

  return (
    <CalcLayout
      form={
        <>
          <DateField label={ui.birth!} value={birth} onValue={setBirth} />
          <DateField label={ui.on!} value={on} onValue={setOn} />
        </>
      }
      result={
        !r ? (
          <Verdict ok={false} text={ui.future!} />
        ) : (
          <>
            <BigResult label={ui.age!} value={age} />
            <ResultRows
              rows={[
                [ui.totalMonths!, num(r.years * 12 + r.months)],
                [ui.totalWeeks!, num(Math.floor(r.totalDays / 7))],
                [ui.totalDays!, num(r.totalDays)],
                [ui.bornOn!, weekdayOf(birth)],
                [ui.nextBirthday!, fmtDate(r.nextBirthday, locale)],
                [
                  ui.daysLeft!,
                  r.daysToBirthday === 0
                    ? ui.today!
                    : fill(ui.inDays!, { n: num(r.daysToBirthday), age: r.turning }),
                ],
              ]}
            />
            <CopyButton text={age} ui={ui} />
          </>
        )
      }
    />
  );
}
