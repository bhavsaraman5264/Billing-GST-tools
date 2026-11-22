import { useState } from "preact/hooks";
import {
  EINVOICE_EXEMPT,
  einvoiceApplicability,
  type EinvoiceExempt,
} from "../../../lib/gst/compliance";
import { CalcLayout, Verdict, type CalcProps } from "../calc/layout";
import { Field, NumberInput, Select } from "../document/fields";

const CRORE = 10_000_000 * 100;

/** Whether e-invoicing applies. Labels come from data/pages/compliance.ts. */
export default function Einvoice({ ui }: CalcProps) {
  const [turnoverCr, setTurnoverCr] = useState(6);
  const [cat, setCat] = useState<EinvoiceExempt | "none">("none");
  const r = einvoiceApplicability(Math.round(turnoverCr * CRORE), cat === "none" ? null : cat);
  return (
    <CalcLayout
      form={
        <>
          <Field label={ui.turnover!}>
            {(id) => (
              <NumberInput
                id={id}
                value={turnoverCr}
                format={(v) => String(v)}
                parse={(t) => (Number.isFinite(Number(t)) && Number(t) >= 0 ? Number(t) : null)}
                onValue={(v) => setTurnoverCr(v)}
                class="text-lg font-semibold"
              />
            )}
          </Field>
          <Field label={ui.category!}>
            {(id) => (
              <Select
                id={id}
                value={cat}
                onValue={(v) => setCat(v)}
                options={[
                  { value: "none" as const, label: ui.none! },
                  ...EINVOICE_EXEMPT.map((c) => ({ value: c, label: ui[c]! })),
                ]}
              />
            )}
          </Field>
        </>
      }
      result={
        <>
          <Verdict ok={!r.applicable} text={r.applicable ? ui.yes! : ui.no!} />
          <p class="text-muted mt-3">{ui[r.reason]}</p>
        </>
      }
    />
  );
}
