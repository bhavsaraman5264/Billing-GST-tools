/** Depreciation calculator: straight line or written-down value, year-wise schedule (CSV). */
import { useState } from "preact/hooks";
import {
  IT_RATES,
  MAX_YEARS,
  slmSchedule,
  totalDepreciation,
  wdvSchedule,
  type ItRateId,
} from "../../../lib/business/depreciation";
import { formatInr, paiseToDecimal, type Bp, type Paise } from "../../../lib/money";
import { Field, Select, Toggle } from "../document/fields";
import { BigResult, CalcLayout, fill, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, CountField, MoneyField, PercentField } from "./inputs";
import { DataTable } from "./table";

type Asset = ItRateId | "custom";

export default function DepreciationCalc({ ui }: CalcProps) {
  const [method, setMethod] = useState<"wdv" | "slm">("wdv");
  const [cost, setCost] = useState<Paise>(10_000_000);
  const [residual, setResidual] = useState<Paise>(500_000);
  const [life, setLife] = useState(10);
  const [asset, setAsset] = useState<Asset>("plant");
  const [customRate, setCustomRate] = useState<Bp>(1500);
  const [half, setHalf] = useState(false);
  const [years, setYears] = useState(5);

  const rateBp = asset === "custom" ? customRate : IT_RATES.find((r) => r.id === asset)!.rateBp;
  const n = method === "slm" ? life : years;
  const rows =
    n >= 1 && n <= MAX_YEARS
      ? method === "slm"
        ? slmSchedule(cost, residual, n)
        : wdvSchedule(cost, rateBp, n, half)
      : [];
  const last = rows.at(-1);

  return (
    <>
      <CalcLayout
        form={
          <>
            <ChoiceGroup
              legend={ui.method!}
              name="method"
              value={method}
              onValue={setMethod}
              options={[
                { value: "wdv", label: ui.wdv! },
                { value: "slm", label: ui.slm! },
              ]}
            />
            <MoneyField label={ui.cost!} value={cost} onValue={setCost} />
            {method === "slm" ? (
              <div class="grid gap-3 sm:grid-cols-2">
                <MoneyField
                  label={ui.residual!}
                  hint={ui.residualHint}
                  value={residual}
                  onValue={setResidual}
                />
                <CountField
                  label={ui.life!}
                  value={life}
                  onValue={setLife}
                  unit={ui.years}
                  min={1}
                  max={MAX_YEARS}
                />
              </div>
            ) : (
              <>
                <Field label={ui.asset!}>
                  {(id) => (
                    <Select
                      id={id}
                      value={asset}
                      onValue={setAsset}
                      options={[
                        ...IT_RATES.map((r) => ({ value: r.id as Asset, label: ui[r.id]! })),
                        { value: "custom" as const, label: ui.custom! },
                      ]}
                    />
                  )}
                </Field>
                {asset === "custom" && (
                  <PercentField label={ui.rate!} value={customRate} onValue={setCustomRate} />
                )}
                <Toggle checked={half} onToggle={setHalf}>
                  {ui.half}
                </Toggle>
                <CountField
                  label={ui.show!}
                  value={years}
                  onValue={setYears}
                  unit={ui.years}
                  min={1}
                  max={MAX_YEARS}
                />
              </>
            )}
          </>
        }
        result={
          last && (
            <>
              <BigResult
                label={fill(ui.valueAfter!, { n: rows.length })}
                value={formatInr(last.closing)}
              />
              <ResultRows
                rows={[
                  [ui.cost!, formatInr(cost)],
                  [ui.total!, formatInr(totalDepreciation(rows))],
                  [`${ui.colYear} 1`, formatInr(rows[0]!.depreciation)],
                ]}
              />
            </>
          )
        }
      />
      {rows.length > 0 && (
        <DataTable
          caption={ui.table!}
          head={[ui.colYear!, ui.colOpening!, ui.colDep!, ui.colClosing!]}
          rows={rows.map((r) => [
            String(r.year),
            formatInr(r.opening),
            formatInr(r.depreciation),
            formatInr(r.closing),
          ])}
          csv={{
            name: `depreciation-${method}.csv`,
            label: ui.csv!,
            rows: rows.map((r) => [
              String(r.year),
              paiseToDecimal(r.opening),
              paiseToDecimal(r.depreciation),
              paiseToDecimal(r.closing),
            ]),
          }}
        />
      )}
    </>
  );
}
