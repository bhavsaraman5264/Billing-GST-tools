/** CTC → monthly in-hand salary (new tax regime 2026-27, labour codes), with the full breakup. */
import { useState } from "preact/hooks";
import { ctcToInHand, type PfMode } from "../../../lib/hr/ctc";
import { formatInr, paiseToDecimal, type Bp, type Paise } from "../../../lib/money";
import { Toggle } from "../document/fields";
import { BigResult, CalcLayout, fill, Note, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField, PercentField } from "./inputs";
import { DataTable } from "./table";

export default function CtcCalc({ ui }: CalcProps) {
  const [ctc, setCtc] = useState<Paise>(120_000_000);
  const [basicBp, setBasicBp] = useState<Bp>(5000);
  const [hraBp, setHraBp] = useState<Bp>(4000);
  const [pf, setPf] = useState<PfMode>("capped");
  const [gratuityInCtc, setGratuityInCtc] = useState(true);
  const [variable, setVariable] = useState<Paise>(0);
  const [pt, setPt] = useState<Paise>(20_000);

  const r = ctcToInHand({
    ctc,
    basicBp,
    hraBp,
    pf,
    gratuityInCtc,
    variable,
    professionalTax: pt,
  });

  const monthlyCtc = r.gross + r.employerPf + r.employerEsi + r.gratuity;
  // [label, monthly, yearly]; monthly null = paid once a year. Zero lines are left out.
  const lines: [string, Paise | null, Paise][] = [];
  const add = (label: string, monthly: Paise | null, yearly: Paise, always = false) => {
    if (always || yearly !== 0) lines.push([label, monthly, yearly]);
  };
  add(ui.basicRow!, r.basic, r.basic * 12, true);
  add(ui.hraRow!, r.hra, r.hra * 12);
  add(ui.special!, r.special, r.special * 12);
  add(ui.gross!, r.gross, r.gross * 12, true);
  add(ui.employerPf!, r.employerPf, r.employerPf * 12);
  add(ui.employerEsi!, r.employerEsi, r.employerEsi * 12);
  add(ui.gratuityRow!, r.gratuity, r.gratuity * 12);
  add(ui.variableRow!, null, r.variable);
  add(ui.ctcRow!, monthlyCtc, monthlyCtc * 12 + r.variable, true);
  add(`− ${ui.employeePf}`, r.employeePf, r.employeePf * 12);
  add(`− ${ui.employeeEsi}`, r.employeeEsi, r.employeeEsi * 12);
  add(`− ${ui.ptRow}`, r.professionalTax, r.professionalTax * 12);
  add(`− ${ui.tax}`, r.incomeTax, r.tax.total, true);
  add(ui.net!, r.inHand, r.yearlyTakeHome, true);

  return (
    <>
      <CalcLayout
        form={
          <>
            <MoneyField label={ui.ctc!} value={ctc} onValue={setCtc} />
            <div class="grid gap-3 sm:grid-cols-2">
              <PercentField label={ui.basic!} value={basicBp} onValue={setBasicBp} />
              <PercentField label={ui.hra!} hint={ui.hraHint} value={hraBp} onValue={setHraBp} />
            </div>
            <ChoiceGroup
              legend={ui.pf!}
              name="pf"
              value={pf}
              onValue={setPf}
              cols={3}
              options={[
                { value: "capped", label: ui.pfCapped! },
                { value: "full", label: ui.pfFull! },
                { value: "none", label: ui.pfNone! },
              ]}
            />
            <Toggle checked={gratuityInCtc} onToggle={setGratuityInCtc}>
              {ui.gratuity}
            </Toggle>
            <div class="grid gap-3 sm:grid-cols-2">
              <MoneyField label={ui.variable!} value={variable} onValue={setVariable} />
              <MoneyField label={ui.pt!} hint={ui.ptHint} value={pt} onValue={setPt} />
            </div>
          </>
        }
        result={
          <>
            <BigResult
              label={ui.inHand!}
              value={formatInr(r.inHand)}
              sub={`${ui.yearly}: ${formatInr(r.yearlyTakeHome)}`}
              tone={r.inHand < 0 ? "bad" : "accent"}
            />
            {r.warnings.includes("noFixedPay") && <Note>{ui.warnNoFixed}</Note>}
            {r.warnings.includes("basicBelowHalf") && (
              <Note>{fill(ui.warnBasic!, { w: formatInr(r.statutoryWage) })}</Note>
            )}
            {r.esiApplies && <Note>{ui.esiNote}</Note>}
            <Note>
              {fill(ui.taxNote!, { t: formatInr(r.tax.income), y: formatInr(r.tax.total) })}
            </Note>
          </>
        }
      />
      <DataTable
        caption={ui.breakup!}
        head={[ui.colItem!, ui.colMonthly!, ui.colYearly!]}
        rows={lines.map(([k, m, y]) => [k, m === null ? "—" : formatInr(m), formatInr(y)])}
        csv={{
          name: "ctc-breakup.csv",
          label: ui.csv!,
          rows: lines.map(([k, m, y]) => [
            k,
            m === null ? "" : paiseToDecimal(m),
            paiseToDecimal(y),
          ]),
        }}
      />
    </>
  );
}
