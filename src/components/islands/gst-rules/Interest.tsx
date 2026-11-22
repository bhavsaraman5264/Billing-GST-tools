import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { gstInterest } from "../../../lib/gst/compliance";
import { addMonths } from "../../../lib/gst/dates";
import { formatInr } from "../../../lib/money";
import { BigResult, CalcLayout, ResultRows, type CalcProps } from "../calc/layout";
import { DateField } from "../calc/inputs";
import { Field, MoneyInput } from "../document/fields";
import { Choice } from "../ui/Choice";

/** Interest on late GST payment (18% or 24%). Labels come from data/pages/compliance.ts. */
export default function Interest({ ui }: CalcProps) {
  const today = todayIso();
  const [tax, setTax] = useState(10_000_000);
  const [due, setDue] = useState(addMonths(today, -1).slice(0, 8) + "20");
  const [paid, setPaid] = useState(today);
  const [rate, setRate] = useState<1800 | 2400>(1800);
  const r = gstInterest({
    tax: tax,
    dueDate: due,
    paidDate: paid,
    rateBp: rate,
  });
  return (
    <CalcLayout
      form={
        <>
          <Field label={ui.tax!}>
            {(id) => (
              <MoneyInput
                id={id}
                value={tax}
                onValue={(v) => setTax(v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <div class="grid gap-3 sm:grid-cols-2">
            <DateField label={ui.dueDate!} value={due} onValue={(v) => setDue(v)} />
            <DateField label={ui.paidDate!} value={paid} onValue={(v) => setPaid(v)} />
          </div>
          <fieldset>
            <legend class="field-label">{ui.rate}</legend>
            <div class="grid gap-2 sm:grid-cols-2">
              <Choice name="rate" checked={rate === 1800} onSelect={() => setRate(1800)}>
                {ui.r18}
              </Choice>
              <Choice name="rate" checked={rate === 2400} onSelect={() => setRate(2400)}>
                {ui.r24}
              </Choice>
            </div>
          </fieldset>
        </>
      }
      result={
        <>
          <ResultRows
            rows={[
              [ui.days!.replace(/^./, (c) => c.toUpperCase()), String(r.days)],
              [ui.interest!, formatInr(r.interest)],
            ]}
          />
          <BigResult label={ui.total!} value={formatInr(r.total)} />
        </>
      }
    />
  );
}
