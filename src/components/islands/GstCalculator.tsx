import { useState } from "preact/hooks";
import { calcGst, GST_SLABS_BP, type GstMode } from "../../lib/gst/rates";
import { formatBp, formatInr, percentToBp, rupeesToPaise, type Bp } from "../../lib/money";
import { amountInWords, type Locale } from "../../lib/words";
import { Choice } from "./ui/Choice";
import { useCopy } from "./ui/use-copy";

export const GST_CALC_KEYS = [
  "gstCalc.amount",
  "gstCalc.amountMrp",
  "gstCalc.amountPlaceholder",
  "gstCalc.rate",
  "gstCalc.custom",
  "gstCalc.mode",
  "gstCalc.mode.exclusive",
  "gstCalc.mode.inclusive",
  "gstCalc.supply",
  "gstCalc.supply.intra",
  "gstCalc.supply.inter",
  "gstCalc.base",
  "gstCalc.cgst",
  "gstCalc.sgst",
  "gstCalc.igst",
  "gstCalc.tax",
  "gstCalc.total",
  "gstCalc.inWords",
  "gstCalc.invalid",
  "gstCalc.copy",
  "gstCalc.copied",
  "gstCalc.reset",
] as const;

type Key = (typeof GST_CALC_KEYS)[number];

interface Props {
  locale: Locale;
  messages: Record<Key, string>;
  /** "inclusive" makes this the reverse GST calculator. */
  initialMode?: GstMode;
}

const MAX_AMOUNT_PAISE = 1_000_000_000_000; // ₹1,000 crore
const CUSTOM = -1;

export default function GstCalculator({ locale, messages: m, initialMode = "exclusive" }: Props) {
  const [amountText, setAmountText] = useState(initialMode === "inclusive" ? "1180" : "1000");
  const [slab, setSlab] = useState<Bp>(1800);
  const [customText, setCustomText] = useState("12");
  const [mode, setMode] = useState<GstMode>(initialMode);
  const [interState, setInterState] = useState(false);
  const { copied, copy } = useCopy();

  const customBp = percentToBp(customText);
  const rateBp: Bp | null =
    slab !== CUSTOM ? slab : customBp !== null && customBp <= 10000 ? customBp : null;

  const paise = amountText.trim() === "" ? null : rupeesToPaise(amountText);
  // null: empty, undefined: not a valid amount.
  const amount =
    paise === null && amountText.trim() === ""
      ? null
      : paise !== null && paise >= 0 && paise <= MAX_AMOUNT_PAISE
        ? paise
        : undefined;

  const result =
    typeof amount === "number" && rateBp !== null
      ? calcGst({ amount, rateBp, mode, interState })
      : null;

  const half = rateBp === null ? "" : formatBp(rateBp / 2);
  const rows =
    result && rateBp !== null
      ? [
          { label: m["gstCalc.base"], value: result.base },
          ...(interState
            ? [{ label: `${m["gstCalc.igst"]} @ ${formatBp(rateBp)}`, value: result.igst }]
            : [
                { label: `${m["gstCalc.cgst"]} @ ${half}`, value: result.cgst },
                { label: `${m["gstCalc.sgst"]} @ ${half}`, value: result.sgst },
              ]),
          { label: m["gstCalc.tax"], value: result.tax },
        ]
      : [];

  const invalid = amount === undefined;

  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <form class="card space-y-6 p-4 sm:p-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label for="gst-amount" class="field-label">
            {mode === "inclusive" ? m["gstCalc.amountMrp"] : m["gstCalc.amount"]}
          </label>
          <div class="relative">
            <span class="text-muted pointer-events-none absolute inset-y-0 left-3 flex items-center text-lg">
              ₹
            </span>
            <input
              id="gst-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={m["gstCalc.amountPlaceholder"]}
              value={amountText}
              onInput={(e) => setAmountText(e.currentTarget.value)}
              aria-invalid={invalid}
              aria-describedby={invalid ? "gst-amount-error" : undefined}
              class="field h-14 pl-8 text-xl font-semibold tabular-nums"
            />
          </div>
          {invalid && (
            <p id="gst-amount-error" class="text-bad mt-2 text-sm">
              {m["gstCalc.invalid"]}
            </p>
          )}
        </div>

        <fieldset>
          <legend class="field-label">{m["gstCalc.rate"]}</legend>
          <div class="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {GST_SLABS_BP.map((bp) => (
              <Choice key={bp} name="gst-rate" checked={slab === bp} onSelect={() => setSlab(bp)}>
                {formatBp(bp)}
              </Choice>
            ))}
            <Choice name="gst-rate" checked={slab === CUSTOM} onSelect={() => setSlab(CUSTOM)}>
              {m["gstCalc.custom"]}
            </Choice>
          </div>
          {slab === CUSTOM && (
            <div class="relative mt-2 max-w-40">
              <input
                type="text"
                inputMode="decimal"
                aria-label={m["gstCalc.rate"]}
                value={customText}
                onInput={(e) => setCustomText(e.currentTarget.value)}
                aria-invalid={rateBp === null}
                class="field pr-8 tabular-nums"
              />
              <span class="text-muted pointer-events-none absolute inset-y-0 right-3 flex items-center">
                %
              </span>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend class="field-label">{m["gstCalc.mode"]}</legend>
          <div class="grid gap-2 sm:grid-cols-2">
            {(["exclusive", "inclusive"] as const).map((value) => (
              <Choice
                key={value}
                name="gst-mode"
                checked={mode === value}
                onSelect={() => setMode(value)}
              >
                {m[`gstCalc.mode.${value}`]}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend class="field-label">{m["gstCalc.supply"]}</legend>
          <div class="grid gap-2 sm:grid-cols-2">
            <Choice name="gst-supply" checked={!interState} onSelect={() => setInterState(false)}>
              {m["gstCalc.supply.intra"]}
            </Choice>
            <Choice name="gst-supply" checked={interState} onSelect={() => setInterState(true)}>
              {m["gstCalc.supply.inter"]}
            </Choice>
          </div>
        </fieldset>
      </form>

      <section aria-live="polite" class="card p-4 sm:p-6 lg:sticky lg:top-20">
        <dl class="divide-line divide-y">
          {rows.map((row) => (
            <div key={row.label} class="flex items-baseline justify-between gap-4 py-2.5">
              <dt class="text-muted">{row.label}</dt>
              <dd class="font-medium tabular-nums">{formatInr(row.value)}</dd>
            </div>
          ))}
        </dl>

        <div class="bg-accent-soft mt-3 rounded-xl p-4">
          <p class="text-accent-soft-ink text-sm">
            {mode === "inclusive" ? m["gstCalc.base"] : m["gstCalc.total"]}
          </p>
          <p class="text-accent-text mt-1 text-3xl font-bold tabular-nums">
            {formatInr((mode === "inclusive" ? result?.base : result?.total) ?? 0)}
          </p>
          {result && (
            <p class="text-accent-soft-ink mt-2 text-sm leading-relaxed">
              <span class="sr-only">{m["gstCalc.inWords"]}: </span>
              {amountInWords(mode === "inclusive" ? result.base : result.total, locale)}
            </p>
          )}
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!result}
            onClick={() =>
              result &&
              copy(
                [
                  ...rows.map((row) => `${row.label}: ${formatInr(row.value)}`),
                  `${m["gstCalc.total"]}: ${formatInr(result.total)}`,
                ].join("\n"),
              )
            }
            class="btn-primary"
          >
            {copied ? m["gstCalc.copied"] : m["gstCalc.copy"]}
          </button>
          <button type="button" onClick={() => setAmountText("")} class="btn-secondary">
            {m["gstCalc.reset"]}
          </button>
        </div>
      </section>
    </div>
  );
}
