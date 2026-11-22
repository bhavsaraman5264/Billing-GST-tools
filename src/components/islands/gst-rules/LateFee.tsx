import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { gstLateFee, type TurnoverBand } from "../../../lib/gst/compliance";
import { addMonths } from "../../../lib/gst/dates";
import { formatInr } from "../../../lib/money";
import { BigResult, CalcLayout, ResultRows, Verdict, type CalcProps } from "../calc/layout";
import { DateField } from "../calc/inputs";
import { Toggle } from "../document/fields";
import { Choice } from "../ui/Choice";

/** GST late fee for a delayed GSTR-3B / GSTR-1. Labels come from data/pages/compliance.ts. */
export default function LateFee({ ui }: CalcProps) {
  const today = todayIso();
  const [due, setDue] = useState(addMonths(today, -2).slice(0, 8) + "20");
  const [filed, setFiled] = useState(today);
  const [nil, setNil] = useState(false);
  const [band, setBand] = useState<TurnoverBand>("upto1_5cr");
  const r = gstLateFee({
    dueDate: due,
    filedDate: filed,
    nilReturn: nil,
    turnover: band,
  });
  return (
    <CalcLayout
      form={
        <>
          <div class="grid gap-3 sm:grid-cols-2">
            <DateField label={ui.dueDate!} value={due} onValue={(v) => setDue(v)} />
            <DateField label={ui.filedDate!} value={filed} onValue={(v) => setFiled(v)} />
          </div>
          <Toggle checked={nil} onToggle={(v) => setNil(v)}>
            {ui.nil}
          </Toggle>
          <fieldset disabled={nil} class={nil ? "opacity-50" : ""}>
            <legend class="field-label">{ui.turnover}</legend>
            <div class="grid gap-2 sm:grid-cols-3">
              {(["upto1_5cr", "1_5to5cr", "above5cr"] as const).map((b, i) => (
                <Choice key={b} name="band" checked={band === b} onSelect={() => setBand(b)}>
                  {ui[`t${i + 1}`]}
                </Choice>
              ))}
            </div>
          </fieldset>
        </>
      }
      result={
        r.daysLate === 0 ? (
          <Verdict ok text={ui.onTime!} />
        ) : (
          <>
            <ResultRows
              rows={[
                [ui.daysLate!, `${r.daysLate} ${ui.days}`],
                [ui.perDay!, formatInr(r.perDay)],
                [ui.cap!, formatInr(r.cap)],
                [ui.cgst!, formatInr(r.cgst)],
                [ui.sgst!, formatInr(r.sgst)],
              ]}
            />
            <BigResult label={ui.fee!} value={formatInr(r.total)} />
          </>
        )
      }
    />
  );
}
