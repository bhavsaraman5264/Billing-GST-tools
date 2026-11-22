import { useState } from "preact/hooks";
import { ewayValidity } from "../../../lib/gst/compliance";
import { BigResult, CalcLayout, fmtDate, ResultRows, type CalcProps } from "../calc/layout";
import { Field, NumberInput, TextInput, Toggle } from "../document/fields";

/** E-way bill validity by distance. Labels come from data/pages/compliance.ts. */
export default function Eway({ ui, locale }: CalcProps) {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
  const [km, setKm] = useState(450);
  const [at, setAt] = useState(local);
  const [odc, setOdc] = useState(false);
  const r = ewayValidity({
    distanceKm: km,
    overDimensional: odc,
    generatedAt: at,
  });
  const dt = (s: string) => `${fmtDate(s.slice(0, 10), locale)} ${ui.at} ${s.slice(11, 16)}`;
  return (
    <CalcLayout
      form={
        <>
          <Field label={ui.distance!}>
            {(id) => (
              <NumberInput
                id={id}
                value={km}
                format={(v) => String(v)}
                parse={(t) => (/^\d+$/.test(t.trim()) ? Number(t) : null)}
                onValue={(v) => setKm(v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <Field label={ui.generated!}>
            {(id) => (
              <TextInput id={id} type="datetime-local" value={at} onValue={(v) => v && setAt(v)} />
            )}
          </Field>
          <Toggle checked={odc} onToggle={(v) => setOdc(v)}>
            {ui.odc}
          </Toggle>
        </>
      }
      result={
        <>
          <BigResult label={ui.validTill!} value={`${fmtDate(r.validTill, locale)}, 23:59`} />
          <ResultRows
            rows={[
              [ui.validDays!, `${r.days} ${ui.days}`],
              [ui.extend!, `${dt(r.extendFrom)} – ${dt(r.extendTo)}`],
            ]}
          />
        </>
      }
    />
  );
}
