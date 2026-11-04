import { useComputed, useSignal } from "@preact/signals";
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
  const amountText = useSignal(initialMode === "inclusive" ? "1180" : "1000");
  const slab = useSignal<Bp>(1800);
  const customText = useSignal("12");
  const mode = useSignal<GstMode>(initialMode);
  const interState = useSignal(false);
  const { copied, copy } = useCopy();

  const rateBp = useComputed<Bp | null>(() => {
    if (slab.value !== CUSTOM) return slab.value;
    const bp = percentToBp(customText.value);
    return bp !== null && bp <= 10000 ? bp : null;
  });

  const amount = useComputed(() => {
    if (amountText.value.trim() === "") return null;
    const paise = rupeesToPaise(amountText.value);
    return paise !== null && paise >= 0 && paise <= MAX_AMOUNT_PAISE ? paise : undefined;
  });

  const result = useComputed(() =>
    typeof amount.value === "number" && rateBp.value !== null
      ? calcGst({
          amount: amount.value,
          rateBp: rateBp.value,
          mode: mode.value,
          interState: interState.value,
        })
      : null,
  );

  const rows = useComputed(() => {
    const r = result.value;
    const rate = rateBp.value;
    if (!r || rate === null) return [];
    const half = formatBp(rate / 2);
    return [
      { label: m["gstCalc.base"], value: r.base },
      ...(interState.value
        ? [{ label: `${m["gstCalc.igst"]} @ ${formatBp(rate)}`, value: r.igst }]
        : [
            { label: `${m["gstCalc.cgst"]} @ ${half}`, value: r.cgst },
            { label: `${m["gstCalc.sgst"]} @ ${half}`, value: r.sgst },
          ]),
      { label: m["gstCalc.tax"], value: r.tax },
    ];
  });

  const invalid = amount.value === undefined;

  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <form class="card space-y-6 p-4 sm:p-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label for="gst-amount" class="field-label">
            {mode.value === "inclusive" ? m["gstCalc.amountMrp"] : m["gstCalc.amount"]}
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
              value={amountText.value}
              onInput={(e) => (amountText.value = e.currentTarget.value)}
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
              <Choice
                key={bp}
                name="gst-rate"
                checked={slab.value === bp}
                onSelect={() => (slab.value = bp)}
              >
                {formatBp(bp)}
              </Choice>
            ))}
            <Choice
              name="gst-rate"
              checked={slab.value === CUSTOM}
              onSelect={() => (slab.value = CUSTOM)}
            >
              {m["gstCalc.custom"]}
            </Choice>
          </div>
          {slab.value === CUSTOM && (
            <div class="relative mt-2 max-w-40">
              <input
                type="text"
                inputMode="decimal"
                aria-label={m["gstCalc.rate"]}
                value={customText.value}
                onInput={(e) => (customText.value = e.currentTarget.value)}
                aria-invalid={rateBp.value === null}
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
                checked={mode.value === value}
                onSelect={() => (mode.value = value)}
              >
                {m[`gstCalc.mode.${value}`]}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend class="field-label">{m["gstCalc.supply"]}</legend>
          <div class="grid gap-2 sm:grid-cols-2">
            <Choice
              name="gst-supply"
              checked={!interState.value}
              onSelect={() => (interState.value = false)}
            >
              {m["gstCalc.supply.intra"]}
            </Choice>
            <Choice
              name="gst-supply"
              checked={interState.value}
              onSelect={() => (interState.value = true)}
            >
              {m["gstCalc.supply.inter"]}
            </Choice>
          </div>
        </fieldset>
      </form>

      <section aria-live="polite" class="card p-4 sm:p-6 lg:sticky lg:top-20">
        <dl class="divide-line divide-y">
          {rows.value.map((row) => (
            <div key={row.label} class="flex items-baseline justify-between gap-4 py-2.5">
              <dt class="text-muted">{row.label}</dt>
              <dd class="font-medium tabular-nums">{formatInr(row.value)}</dd>
            </div>
          ))}
        </dl>

        <div class="bg-accent-soft mt-3 rounded-xl p-4">
          <p class="text-accent-soft-ink text-sm">
            {mode.value === "inclusive" ? m["gstCalc.base"] : m["gstCalc.total"]}
          </p>
          <p class="text-accent-text mt-1 text-3xl font-bold tabular-nums">
            {formatInr(
              (mode.value === "inclusive" ? result.value?.base : result.value?.total) ?? 0,
            )}
          </p>
          {result.value && (
            <p class="text-accent-soft-ink mt-2 text-sm leading-relaxed">
              <span class="sr-only">{m["gstCalc.inWords"]}: </span>
              {amountInWords(
                mode.value === "inclusive" ? result.value.base : result.value.total,
                locale,
              )}
            </p>
          )}
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!result.value}
            onClick={() =>
              result.value &&
              copy(
                [
                  ...rows.value.map((row) => `${row.label}: ${formatInr(row.value)}`),
                  `${m["gstCalc.total"]}: ${formatInr(result.value.total)}`,
                ].join("\n"),
              )
            }
            class="btn-primary"
          >
            {copied.value ? m["gstCalc.copied"] : m["gstCalc.copy"]}
          </button>
          <button type="button" onClick={() => (amountText.value = "")} class="btn-secondary">
            {m["gstCalc.reset"]}
          </button>
        </div>
      </section>
    </div>
  );
}
