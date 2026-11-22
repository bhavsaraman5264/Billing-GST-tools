import { useState } from "preact/hooks";
import { todayIso } from "../../../lib/basics";
import { returnTimeBar, type ReturnType } from "../../../lib/gst/compliance";
import { addMonths } from "../../../lib/gst/dates";
import { CalcLayout, fmtDate, ResultRows, Verdict, type CalcProps } from "../calc/layout";
import { Field, Select, TextInput } from "../document/fields";

const RETURN_TYPES: ReturnType[] = [
  "gstr3b",
  "gstr1",
  "gstr3b_qrmp_x",
  "gstr3b_qrmp_y",
  "cmp08",
  "gstr4",
  "gstr9",
];

/** Whether a GST return is time-barred (3-year limit). Labels come from data/pages/compliance.ts. */
export default function TimeBar({ ui, locale }: CalcProps) {
  const today = todayIso();
  const [type, setType] = useState<ReturnType>("gstr3b");
  const [month, setMonth] = useState(addMonths(today, -36).slice(0, 7));
  const [fy, setFy] = useState(Number(today.slice(0, 4)) - 3);
  const annual = type === "gstr4" || type === "gstr9";
  const r = returnTimeBar(type, annual ? String(fy) : month, today);
  return (
    <CalcLayout
      form={
        <>
          <Field label={ui.type!}>
            {(id) => (
              <Select
                id={id}
                value={type}
                onValue={(v) => setType(v)}
                options={RETURN_TYPES.map((t) => ({ value: t, label: ui[t]! }))}
              />
            )}
          </Field>
          {annual ? (
            <Field label={ui.fy!}>
              {(id) => (
                <Select
                  id={id}
                  value={fy}
                  onValue={(v) => setFy(v)}
                  options={Array.from({ length: 9 }, (_, i) => {
                    const y = Number(today.slice(0, 4)) - 8 + i;
                    return { value: y, label: `${y}-${String((y + 1) % 100).padStart(2, "0")}` };
                  })}
                />
              )}
            </Field>
          ) : (
            <Field label={ui.period!}>
              {(id) => (
                <TextInput id={id} type="month" value={month} onValue={(v) => v && setMonth(v)} />
              )}
            </Field>
          )}
        </>
      }
      result={
        <>
          <Verdict ok={!r.barred} text={r.barred ? ui.barred! : ui.open!} />
          <ResultRows
            rows={[
              [ui.dueDate!, fmtDate(r.dueDate, locale)],
              [ui.lastDate!, fmtDate(r.lastDate, locale)],
              [ui.left!, `${Math.max(0, r.daysLeft)} ${ui.days}`],
            ]}
          />
        </>
      }
    />
  );
}
