/** EMI calculator with a year-wise / month-wise repayment schedule (CSV). */
import { useMemo, useState } from "preact/hooks";
import { emiByYear, emiSchedule, MAX_MONTHS } from "../../../lib/business/emi";
import { formatBp, formatInr, paiseToDecimal, type Bp, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, fill, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, CountField, MoneyField, PercentField } from "./inputs";
import { DataTable } from "./table";

export default function EmiCalc({ ui }: CalcProps) {
  const [amount, setAmount] = useState<Paise>(50_000_000);
  const [rate, setRate] = useState<Bp>(1100);
  const [unit, setUnit] = useState<"years" | "months">("years");
  const [tenure, setTenure] = useState(5);
  const [view, setView] = useState<"year" | "month">("year");

  const months = unit === "years" ? tenure * 12 : tenure;
  const valid = amount > 0 && months >= 1 && months <= MAX_MONTHS;
  const r = useMemo(
    () => (valid ? emiSchedule(amount, rate, months) : null),
    [amount, rate, months, valid],
  );
  const interestShare = r && r.totalPaid > 0 ? (r.totalInterest * 10_000) / r.totalPaid : 0;

  const head =
    view === "year"
      ? [ui.colYear!, ui.colPrincipal!, ui.colInterest!, ui.colBalance!]
      : [ui.colMonth!, ui.colEmi!, ui.colPrincipal!, ui.colInterest!, ui.colBalance!];
  const rows = !r
    ? []
    : view === "year"
      ? emiByYear(r.rows).map((y) => [
          String(y.year),
          formatInr(y.principal),
          formatInr(y.interest),
          formatInr(y.closing),
        ])
      : r.rows.map((m) => [
          String(m.month),
          formatInr(m.emi),
          formatInr(m.principal),
          formatInr(m.interest),
          formatInr(m.closing),
        ]);
  // CSV gets plain numbers, so it adds up in Excel.
  const csvRows = !r
    ? []
    : view === "year"
      ? emiByYear(r.rows).map((y) => [
          String(y.year),
          paiseToDecimal(y.principal),
          paiseToDecimal(y.interest),
          paiseToDecimal(y.closing),
        ])
      : r.rows.map((m) => [
          String(m.month),
          paiseToDecimal(m.emi),
          paiseToDecimal(m.principal),
          paiseToDecimal(m.interest),
          paiseToDecimal(m.closing),
        ]);

  return (
    <>
      <CalcLayout
        form={
          <>
            <MoneyField label={ui.amount!} value={amount} onValue={setAmount} />
            <PercentField label={ui.rate!} value={rate} onValue={setRate} max={5000} />
            <ChoiceGroup
              legend={ui.unit!}
              name="unit"
              value={unit}
              onValue={(u) => {
                // Keep the same period when switching units.
                setTenure(u === "months" ? tenure * 12 : Math.max(1, Math.round(tenure / 12)));
                setUnit(u);
              }}
              options={[
                { value: "years", label: ui.unitYears! },
                { value: "months", label: ui.unitMonths! },
              ]}
            />
            <CountField
              label={ui.tenure!}
              value={tenure}
              onValue={setTenure}
              unit={unit === "years" ? ui.years : ui.months}
              min={1}
              max={unit === "years" ? 50 : MAX_MONTHS}
            />
          </>
        }
        result={
          r && (
            <>
              <BigResult label={ui.emi!} value={formatInr(r.emi)} />
              <ResultRows
                rows={[
                  [ui.principal!, formatInr(amount)],
                  [ui.interest!, formatInr(r.totalInterest)],
                  [ui.total!, formatInr(r.totalPaid)],
                ]}
              />
              <div
                class="bg-accent-soft mt-3 flex h-3 overflow-hidden rounded-full"
                role="img"
                aria-label={fill(ui.share!, { p: formatBp(Math.round(interestShare)) })}
              >
                <div class="bg-accent h-full" style={{ width: `${100 - interestShare / 100}%` }} />
              </div>
              <p class="text-muted mt-2 text-sm">
                {fill(ui.share!, { p: formatBp(Math.round(interestShare)) })}
              </p>
            </>
          )
        }
      />
      {r && (
        <>
          <div class="mt-5 max-w-sm">
            <ChoiceGroup
              legend={ui.schedule!}
              name="view"
              value={view}
              onValue={setView}
              options={[
                { value: "year", label: ui.byYear! },
                { value: "month", label: ui.byMonth! },
              ]}
            />
          </div>
          <DataTable
            caption={view === "year" ? ui.byYear! : ui.byMonth!}
            head={head}
            rows={rows}
            csv={{ name: `emi-schedule-${view}.csv`, label: ui.csv!, rows: csvRows }}
          />
        </>
      )}
    </>
  );
}
