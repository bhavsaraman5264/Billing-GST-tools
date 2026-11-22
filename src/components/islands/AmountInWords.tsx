import { useComputed, useSignal } from "@preact/signals";
import { formatInr, rupeesToPaise } from "../../lib/money";
import { amountInWords } from "../../lib/words";
import { Icon } from "./Icon";
import * as I from "../icons";
import { useCopy } from "./ui/use-copy";

export const WORDS_KEYS = [
  "words.amount",
  "words.placeholder",
  "words.english",
  "words.hindi",
  "words.copy",
  "words.copied",
  "words.invalid",
  "words.tooBig",
  "words.digits",
] as const;

type Key = (typeof WORDS_KEYS)[number];

const MAX_PAISE = 100_000 * 10_000_000 * 100; // ₹1,00,000 crore

export default function AmountInWords({ messages: m }: { messages: Record<Key, string> }) {
  const text = useSignal("125000.50");
  const { copied, copy } = useCopy();

  const paise = useComputed(() => (text.value.trim() ? rupeesToPaise(text.value) : null));
  const error = useComputed(() => {
    if (!text.value.trim()) return null;
    if (
      paise.value === null ||
      paise.value < 0 ||
      !/^[\d,₹\s]*(\.\d{0,2})?$/.test(text.value.trim())
    )
      return m["words.invalid"];
    if (paise.value >= MAX_PAISE) return m["words.tooBig"];
    return null;
  });
  const ready = useComputed(() => paise.value !== null && !error.value);

  const outputs = [
    { id: "en", label: m["words.english"], locale: "en" as const },
    { id: "hi", label: m["words.hindi"], locale: "hi" as const },
  ];

  return (
    <div class="grid gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
      <div class="card p-4 sm:p-6">
        <label for="words-amount" class="field-label">
          {m["words.amount"]}
        </label>
        <div class="relative">
          <span class="text-muted pointer-events-none absolute inset-y-0 left-3 flex items-center text-lg">
            ₹
          </span>
          <input
            id="words-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text.value}
            onInput={(e) => (text.value = e.currentTarget.value)}
            placeholder={m["words.placeholder"]}
            aria-invalid={!!error.value}
            class="field h-14 pl-8 text-xl font-semibold tabular-nums"
          />
        </div>
        {error.value ? (
          <p class="text-bad mt-2 text-sm">{error.value}</p>
        ) : (
          ready.value && (
            <p class="text-muted mt-2 text-sm">
              {m["words.digits"]}:{" "}
              <span class="text-ink font-medium">{formatInr(paise.value!)}</span>
            </p>
          )
        )}
      </div>

      <div class="space-y-3" aria-live="polite">
        {outputs.map((o) => {
          const words = ready.value ? amountInWords(paise.value!, o.locale) : "";
          return (
            <div key={o.id} class="card p-4 sm:p-5" lang={o.locale}>
              <div class="flex items-center justify-between gap-3">
                <h2 class="text-muted text-sm font-medium">{o.label}</h2>
                <button
                  type="button"
                  class="btn-secondary min-h-9"
                  disabled={!words}
                  onClick={() => copy(words, o.id)}
                >
                  <Icon d={I.copy} class="size-4" />
                  {copied === o.id ? m["words.copied"] : m["words.copy"]}
                </button>
              </div>
              <p class="mt-2 text-lg leading-relaxed font-medium">{words || "—"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
