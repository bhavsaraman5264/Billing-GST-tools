/** Percentage calculator: X% of Y, X is what % of Y, % change, and adding or taking off a %. */
import { useMemo, useState } from "preact/hooks";
import { percent, type PercentMode } from "../../../lib/everyday/percentage";
import { Field, NumberInput } from "../document/fields";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, type CalcProps } from "./layout";
import { ChoiceGroup } from "./inputs";

function NumField({
  label,
  value,
  onValue,
}: {
  label: string;
  value: number;
  onValue: (v: number) => void;
}) {
  return (
    <Field label={label}>
      {(id) => (
        <NumberInput
          id={id}
          inputMode="decimal"
          value={value}
          format={(v) => String(v)}
          parse={(t) => {
            const clean = t.replace(/[,\s]/g, "");
            const n = Number(clean);
            return clean !== "" && Number.isFinite(n) ? n : null;
          }}
          onValue={onValue}
          class="h-12 text-lg font-semibold"
        />
      )}
    </Field>
  );
}

export default function PercentCalc({ ui, locale }: CalcProps) {
  const [mode, setMode] = useState<PercentMode>("of");
  const [a, setA] = useState(15);
  const [b, setB] = useState(2000);

  const r = useMemo(() => percent(mode, a, b), [mode, a, b]);
  const num = (n: number) =>
    n.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN", { maximumFractionDigits: 4 });
  const answer = !r
    ? ""
    : mode === "whatPercent" || mode === "change"
      ? `${r.value > 0 && mode === "change" ? "+" : ""}${num(r.value)}%`
      : num(r.value);
  const sentence = r
    ? fill(ui[`${mode}Says`]!, {
        a: num(a),
        b: num(b),
        v: answer,
        d: num(Math.abs(r.difference ?? 0)),
      })
    : ui.undefined!;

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
              { value: "of", label: ui.of! },
              { value: "whatPercent", label: ui.whatPercent! },
              { value: "change", label: ui.change! },
              { value: "apply", label: ui.apply! },
            ]}
          />
          <NumField label={ui[`${mode}A`]!} value={a} onValue={setA} />
          <NumField label={ui[`${mode}B`]!} value={b} onValue={setB} />
        </>
      }
      result={
        <>
          <BigResult
            label={ui.result!}
            value={answer || "—"}
            sub={sentence}
            tone={r ? "accent" : "bad"}
          />
          {r && <CopyButton text={sentence} ui={ui} />}
        </>
      }
    />
  );
}
