/** HRA exemption (old regime): the least of three limits, monthly or yearly. */
import { useMemo, useState } from "preact/hooks";
import { hraExemption, METRO_PERCENT, OTHER_PERCENT } from "../../../lib/hr/hra";
import { formatInr, type Paise } from "../../../lib/money";
import { CopyButton } from "./CopyButton";
import { BigResult, CalcLayout, fill, Note, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField } from "./inputs";

export default function HraCalc({ ui }: CalcProps) {
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [basicDa, setBasic] = useState<Paise>(5_000_000);
  const [hra, setHra] = useState<Paise>(2_000_000);
  const [rent, setRent] = useState<Paise>(2_200_000);
  const [city, setCity] = useState<"metro" | "other">("metro");

  const r = useMemo(
    () => hraExemption({ basicDa, hraReceived: hra, rentPaid: rent, metro: city === "metro" }),
    [basicDa, hra, rent, city],
  );
  const perYear = period === "month" ? r.exempt * 12 : r.exempt;
  const mark = (on: boolean, text: string) => (on ? `${text} ✓` : text);
  const pct = city === "metro" ? METRO_PERCENT : OTHER_PERCENT;
  const copyText = [
    `${ui.exempt}: ${formatInr(r.exempt)}`,
    `${ui.taxable}: ${formatInr(r.taxable)}`,
  ].join("\n");

  return (
    <CalcLayout
      form={
        <>
          <ChoiceGroup
            legend={ui.period!}
            name="period"
            value={period}
            onValue={setPeriod}
            options={[
              { value: "month", label: ui.monthly! },
              { value: "year", label: ui.yearly! },
            ]}
          />
          <MoneyField label={ui.basic!} hint={ui.basicHint} value={basicDa} onValue={setBasic} />
          <MoneyField label={ui.hra!} value={hra} onValue={setHra} />
          <MoneyField label={ui.rent!} value={rent} onValue={setRent} />
          <ChoiceGroup
            legend={ui.city!}
            name="city"
            value={city}
            onValue={setCity}
            options={[
              { value: "metro", label: ui.metro! },
              { value: "other", label: ui.other! },
            ]}
          />
          <p class="text-muted -mt-2 text-xs">{ui.metroHint}</p>
        </>
      }
      result={
        <>
          <BigResult
            label={ui.exempt!}
            value={formatInr(r.exempt)}
            sub={period === "month" ? fill(ui.perYear!, { amt: formatInr(perYear) }) : undefined}
            tone={r.exempt > 0 ? "ok" : "bad"}
          />
          <p class="mt-4 mb-1 text-sm font-semibold">{ui.least}</p>
          <ResultRows
            rows={[
              [mark(r.limitedBy === "received", ui.limitReceived!), formatInr(r.received)],
              [
                mark(r.limitedBy === "city", fill(ui.limitCity!, { p: pct })),
                formatInr(r.cityLimit),
              ],
              [mark(r.limitedBy === "rent", ui.limitRent!), formatInr(r.rentOverTenth)],
              [ui.taxable!, formatInr(r.taxable)],
            ]}
          />
          <CopyButton text={copyText} ui={ui} />
          <Note>{ui.note}</Note>
        </>
      }
    />
  );
}
