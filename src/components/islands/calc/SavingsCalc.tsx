/** SIP / lump sum, FD, RD and PPF: what savings grow to, with a year-by-year table (CSV). */
import { useMemo, useState } from "preact/hooks";
import { formatBp, formatInr, paiseToDecimal, type Bp, type Paise } from "../../../lib/money";
import {
  fixedDeposit,
  lumpSum,
  MAX_YEARS,
  ppf,
  PPF_MAX,
  PPF_RATE_BP,
  PPF_YEARS,
  recurringDeposit,
  sip,
  type Compounding,
  type GrowthResult,
} from "../../../lib/everyday/savings";
import { BigResult, CalcLayout, fill, Note, ResultRows, type CalcProps } from "./layout";
import { ChoiceGroup, CountField, MoneyField, PercentField } from "./inputs";
import { DataTable } from "./table";

export type SavingsKind = "sip" | "fd" | "rd" | "ppf";

const START: Record<SavingsKind, { amount: Paise; rate: Bp }> = {
  sip: { amount: 500_000, rate: 1200 },
  fd: { amount: 10_000_000, rate: 700 },
  rd: { amount: 500_000, rate: 700 },
  ppf: { amount: PPF_MAX, rate: PPF_RATE_BP },
};

export default function SavingsCalc({ ui, kind }: CalcProps & { kind: SavingsKind }) {
  const [amount, setAmount] = useState<Paise>(START[kind].amount);
  const [rate, setRate] = useState<Bp>(START[kind].rate);
  const [mode, setMode] = useState<"sip" | "lump">("sip");
  const [stepUp, setStepUp] = useState<Bp>(0);
  const [unit, setUnit] = useState<"years" | "months">("years");
  const [tenure, setTenure] = useState(kind === "ppf" ? PPF_YEARS : kind === "sip" ? 10 : 5);
  const [how, setHow] = useState<Compounding>("quarterly");

  const months = unit === "years" ? tenure * 12 : tenure;
  const r = useMemo((): GrowthResult | null => {
    if (amount <= 0 || tenure < 1) return null;
    try {
      if (kind === "sip")
        return mode === "sip" ? sip(amount, rate, tenure, stepUp) : lumpSum(amount, rate, tenure);
      if (kind === "fd") return fixedDeposit(amount, rate, months, how);
      if (kind === "rd") return recurringDeposit(amount, rate, months);
      return ppf(amount, rate, tenure);
    } catch {
      return null; // out-of-range period: the field shows it
    }
  }, [kind, amount, rate, mode, stepUp, tenure, months, how]);

  const gainShare = r && r.value > 0 ? Math.round((r.gains * 10_000) / r.value) : 0;
  const byMonths = kind === "fd" || kind === "rd";

  return (
    <>
      <CalcLayout
        form={
          <>
            {kind === "sip" && (
              <ChoiceGroup
                legend={ui.mode!}
                name="mode"
                value={mode}
                onValue={setMode}
                options={[
                  { value: "sip", label: ui.modeSip! },
                  { value: "lump", label: ui.modeLump! },
                ]}
              />
            )}
            <MoneyField
              label={kind === "sip" && mode === "lump" ? ui.lumpAmount! : ui.amount!}
              hint={ui.amountHint}
              value={amount}
              onValue={(v) => setAmount(kind === "ppf" ? Math.min(v, PPF_MAX) : v)}
            />
            <PercentField
              label={ui.rate!}
              hint={ui.rateHint}
              value={rate}
              onValue={setRate}
              max={5000}
            />
            {kind === "sip" && mode === "sip" && (
              <PercentField
                label={ui.stepUp!}
                hint={ui.stepUpHint}
                value={stepUp}
                onValue={setStepUp}
                max={10_000}
              />
            )}
            {byMonths && (
              <ChoiceGroup
                legend={ui.unit!}
                name="unit"
                value={unit}
                onValue={(u) => {
                  setTenure(u === "months" ? tenure * 12 : Math.max(1, Math.round(tenure / 12)));
                  setUnit(u);
                }}
                options={[
                  { value: "years", label: ui.unitYears! },
                  { value: "months", label: ui.unitMonths! },
                ]}
              />
            )}
            <CountField
              label={ui.tenure!}
              hint={ui.tenureHint}
              value={tenure}
              onValue={setTenure}
              unit={byMonths && unit === "months" ? ui.months : ui.years}
              min={kind === "ppf" ? PPF_YEARS : 1}
              max={byMonths && unit === "months" ? MAX_YEARS * 12 : MAX_YEARS}
            />
            {kind === "fd" && (
              <ChoiceGroup
                legend={ui.compounding!}
                name="how"
                cols={3}
                value={how}
                onValue={setHow}
                options={[
                  { value: "quarterly", label: ui.cQuarterly! },
                  { value: "monthly", label: ui.cMonthly! },
                  { value: "half", label: ui.cHalf! },
                  { value: "yearly", label: ui.cYearly! },
                  { value: "simple", label: ui.cSimple! },
                ]}
              />
            )}
          </>
        }
        result={
          r && (
            <>
              <BigResult label={ui.value!} value={formatInr(r.value)} tone="ok" />
              <ResultRows
                rows={[
                  [ui.invested!, formatInr(r.invested)],
                  [ui.gains!, formatInr(r.gains)],
                ]}
              />
              <div
                class="bg-accent-soft mt-3 flex h-3 overflow-hidden rounded-full"
                role="img"
                aria-label={fill(ui.share!, { p: formatBp(gainShare) })}
              >
                <div class="bg-accent h-full" style={{ width: `${100 - gainShare / 100}%` }} />
              </div>
              <p class="text-muted mt-2 text-sm">{fill(ui.share!, { p: formatBp(gainShare) })}</p>
              <Note>{ui.note}</Note>
            </>
          )
        }
      />
      {r && (
        <DataTable
          caption={ui.schedule!}
          head={[ui.colYear!, ui.colDeposit!, ui.colInvested!, ui.colGains!, ui.colValue!]}
          rows={r.rows.map((row) => [
            String(row.year),
            formatInr(row.deposit),
            formatInr(row.invested),
            formatInr(row.gains),
            formatInr(row.value),
          ])}
          csv={{
            name: `${kind}-growth.csv`,
            label: ui.csv!,
            rows: r.rows.map((row) => [
              String(row.year),
              paiseToDecimal(row.deposit),
              paiseToDecimal(row.invested),
              paiseToDecimal(row.gains),
              paiseToDecimal(row.value),
            ]),
          }}
        />
      )}
    </>
  );
}
