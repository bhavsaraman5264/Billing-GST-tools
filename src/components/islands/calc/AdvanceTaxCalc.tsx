/** Advance tax: the four instalments for this tax year and interest on any shortfall. */
import { useMemo, useState } from "preact/hooks";
import { advanceTax, taxYearOf } from "../../../lib/hr/advance-tax";
import { todayIso } from "../../../lib/basics";
import { formatInr, paiseToDecimal, type Paise } from "../../../lib/money";
import { BigResult, CalcLayout, fill, fmtDate, Note, Verdict, type CalcProps } from "./layout";
import { ChoiceGroup, MoneyField } from "./inputs";
import { DataTable } from "./table";

export default function AdvanceTaxCalc({ ui, locale }: CalcProps) {
  const today = todayIso();
  const startYear = taxYearOf(today);
  const [tax, setTax] = useState<Paise>(10_000_000);
  const [kind, setKind] = useState<"regular" | "presumptive">("regular");
  const [paid, setPaid] = useState<Paise[]>([0, 0, 0, 0]);

  const r = useMemo(
    () => advanceTax({ tax, startYear, presumptive: kind === "presumptive", paid }),
    [tax, startYear, kind, paid],
  );
  const next = r.rows.find((row) => row.date >= today);
  const toPayNext = next ? Math.max(0, next.dueByDate - next.paidByDate) : 0;
  const date = (iso: string) => fmtDate(iso, locale);

  return (
    <>
      <CalcLayout
        form={
          <>
            <MoneyField label={ui.tax!} hint={ui.taxHint} value={tax} onValue={setTax} />
            <ChoiceGroup
              legend={ui.kind!}
              name="kind"
              value={kind}
              onValue={(k) => {
                // The instalments differ, so amounts typed for one plan don't fit the other.
                setKind(k);
                setPaid([0, 0, 0, 0]);
              }}
              options={[
                { value: "regular", label: ui.regular! },
                { value: "presumptive", label: ui.presumptive! },
              ]}
            />
            <fieldset class="border-line space-y-4 border-t pt-4">
              <legend class="pr-2 font-semibold">{ui.paidTitle}</legend>
              <p class="text-muted -mt-2 text-sm">{ui.paidHint}</p>
              {r.rows.map((row, i) => (
                <MoneyField
                  key={row.date}
                  label={fill(ui.paidIn!, { date: date(row.date) })}
                  value={paid[i] ?? 0}
                  onValue={(v) => setPaid((old) => old.map((x, k) => (k === i ? v : x)))}
                />
              ))}
            </fieldset>
          </>
        }
        result={
          !r.required ? (
            <Verdict ok text={ui.notNeeded!} />
          ) : (
            <>
              {next ? (
                <BigResult
                  label={fill(ui.next!, { date: date(next.date) })}
                  value={formatInr(toPayNext)}
                  sub={fill(ui.nextSub!, { p: next.duePercent, amt: formatInr(next.dueByDate) })}
                />
              ) : (
                <BigResult label={ui.yearOver!} value={formatInr(r.totalInterest)} />
              )}
              <p class={`mt-4 text-sm ${r.totalInterest > 0 ? "text-bad" : "text-ok"}`}>
                {r.totalInterest > 0
                  ? fill(ui.interestTotal!, { amt: formatInr(r.totalInterest) })
                  : ui.noInterest}
              </p>
              <Note>{ui.note}</Note>
            </>
          )
        }
      />
      {r.required && (
        <DataTable
          caption={fill(ui.schedule!, { y: `${startYear}-${String(startYear + 1).slice(2)}` })}
          head={[ui.colDate!, ui.colDue!, ui.colInstalment!, ui.colPaid!, ui.colInterest!]}
          rows={r.rows.map((row) => [
            date(row.date),
            `${row.duePercent}% · ${formatInr(row.dueByDate)}`,
            formatInr(row.instalment),
            formatInr(row.paidByDate),
            formatInr(row.interest),
          ])}
          csv={{
            name: `advance-tax-${startYear}.csv`,
            label: ui.csv!,
            rows: r.rows.map((row) => [
              row.date,
              paiseToDecimal(row.dueByDate),
              paiseToDecimal(row.instalment),
              paiseToDecimal(row.paidByDate),
              paiseToDecimal(row.interest),
            ]),
          }}
        />
      )}
    </>
  );
}
