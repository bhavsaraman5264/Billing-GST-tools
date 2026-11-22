import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { irpReportingWindow } from "../../../lib/gst/compliance";
import { CalcLayout, fmtDate, ResultRows, Verdict, type CalcProps } from "../calc/layout";
import { DateField } from "../calc/inputs";
import { Field, NumberInput } from "../document/fields";

const CRORE = 10_000_000 * 100;

/** 30-day IRP reporting window for e-invoices. Labels come from data/pages/compliance.ts. */
export default function Irp({ ui, locale }: CalcProps) {
  const today = todayIso();
  const [inv, setInv] = useState(today);
  const [aato, setAato] = useState(12);
  const r = irpReportingWindow(inv, today, Math.round(aato * CRORE));
  return (
    <CalcLayout
      form={
        <>
          <DateField label={ui.invoiceDate!} value={inv} onValue={(v) => setInv(v)} />
          <Field label={ui.aato!}>
            {(id) => (
              <NumberInput
                id={id}
                value={aato}
                format={(v) => String(v)}
                parse={(t) => (Number.isFinite(Number(t)) && Number(t) >= 0 ? Number(t) : null)}
                onValue={(v) => setAato(v)}
              />
            )}
          </Field>
        </>
      }
      result={
        <>
          {!r.applies ? (
            <Verdict ok text={ui.notApplies!} />
          ) : (
            <Verdict ok={!r.late} text={r.late ? ui.late! : ui.ok!} />
          )}
          <ResultRows
            rows={[
              [ui.lastDate!, fmtDate(r.lastDate, locale)],
              [ui.left!, `${Math.max(0, r.daysLeft)} ${ui.days}`],
            ]}
          />
        </>
      }
    />
  );
}
