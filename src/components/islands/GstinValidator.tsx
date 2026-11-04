import { useComputed, useSignal } from "@preact/signals";
import { validateGstin, type GstinResult } from "../../lib/gst/gstin";
import { stateName } from "../../lib/gst/states";
import type { Locale } from "../../lib/words";
import { Icon } from "./Icon";
import { Choice } from "./ui/Choice";
import { useCopy } from "./ui/use-copy";

export const GSTIN_KEYS = [
  "gstin.label",
  "gstin.placeholder",
  "gstin.single",
  "gstin.bulk",
  "gstin.bulkLabel",
  "gstin.valid",
  "gstin.validNote",
  "gstin.err.empty",
  "gstin.err.length",
  "gstin.err.format",
  "gstin.err.state",
  "gstin.err.checksum",
  "gstin.state",
  "gstin.stateCode",
  "gstin.pan",
  "gstin.entity",
  "gstin.checksum",
  "gstin.colGstin",
  "gstin.colResult",
  "gstin.ok",
  "gstin.bad",
  "gstin.summary",
  "gstin.copyValid",
] as const;

type Key = (typeof GSTIN_KEYS)[number];

interface Props {
  locale: Locale;
  messages: Record<Key, string>;
}

const MAX_BULK = 500;

function errorText(r: Extract<GstinResult, { ok: false }>, m: Record<Key, string>): string {
  if (r.error === "checksum") return `${m["gstin.err.checksum"]} "${r.expectedChecksum}".`;
  return m[`gstin.err.${r.error}`];
}

export default function GstinValidator({ locale, messages: m }: Props) {
  const mode = useSignal<"single" | "bulk">("single");
  const single = useSignal("27AAPFU0939F1ZV");
  const bulk = useSignal("");
  const { copied, copy } = useCopy();

  const result = useComputed(() => validateGstin(single.value));
  const bulkResults = useComputed(() =>
    bulk.value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, MAX_BULK)
      .map((line) => validateGstin(line)),
  );
  const validCount = useComputed(() => bulkResults.value.filter((r) => r.ok).length);

  const r = result.value;

  return (
    <div class="space-y-5">
      <div class="grid max-w-sm grid-cols-2 gap-2">
        <Choice
          name="gstin-mode"
          checked={mode.value === "single"}
          onSelect={() => (mode.value = "single")}
        >
          {m["gstin.single"]}
        </Choice>
        <Choice
          name="gstin-mode"
          checked={mode.value === "bulk"}
          onSelect={() => (mode.value = "bulk")}
        >
          {m["gstin.bulk"]}
        </Choice>
      </div>

      {mode.value === "single" ? (
        <div class="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div class="card p-4 sm:p-6">
            <label for="gstin-input" class="field-label">
              {m["gstin.label"]}
            </label>
            <input
              id="gstin-input"
              type="text"
              value={single.value}
              onInput={(e) => (single.value = e.currentTarget.value)}
              placeholder={m["gstin.placeholder"]}
              maxLength={20}
              autoCapitalize="characters"
              autoComplete="off"
              spellcheck={false}
              aria-invalid={!r.ok && r.error !== "empty"}
              aria-describedby="gstin-status"
              class="field h-14 font-mono text-xl tracking-wider uppercase"
            />
            <GstinParts gstin={r.gstin} />
          </div>

          <div id="gstin-status" aria-live="polite" class="card p-4 sm:p-6">
            {r.ok ? (
              <>
                <p class="text-ok flex items-center gap-2 text-lg font-semibold">
                  <Icon name="shieldCheck" class="size-6" />
                  {m["gstin.valid"]}
                </p>
                <dl class="divide-line mt-4 divide-y text-sm">
                  {[
                    [m["gstin.state"], stateName(r.stateCode, locale)],
                    [m["gstin.stateCode"], r.stateCode],
                    [m["gstin.pan"], r.pan],
                    [m["gstin.entity"], r.entityNumber],
                    [m["gstin.checksum"], r.gstin[14]],
                  ].map(([label, value]) => (
                    <div key={label} class="flex justify-between gap-4 py-2.5">
                      <dt class="text-muted">{label}</dt>
                      <dd class="font-mono font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p class="text-muted bg-surface-2 mt-4 rounded-xl p-3 text-sm">
                  {m["gstin.validNote"]}
                </p>
              </>
            ) : (
              <p
                class={`flex items-start gap-2 text-lg font-semibold ${
                  r.error === "empty" ? "text-muted" : "text-bad"
                }`}
              >
                <Icon
                  name={r.error === "empty" ? "info" : "alert"}
                  class="mt-0.5 size-6 shrink-0"
                />
                {errorText(r, m)}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div class="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div class="card p-4 sm:p-6">
            <label for="gstin-bulk" class="field-label">
              {m["gstin.bulkLabel"]}
            </label>
            <textarea
              id="gstin-bulk"
              rows={10}
              value={bulk.value}
              onInput={(e) => (bulk.value = e.currentTarget.value)}
              placeholder={"27AAPFU0939F1ZV\n07AAACB1234C1ZT"}
              spellcheck={false}
              class="field font-mono text-sm uppercase"
            />
          </div>
          <div class="card overflow-hidden" aria-live="polite">
            <div class="border-line flex flex-wrap items-center justify-between gap-2 border-b p-4">
              <p class="text-sm">
                <strong>{validCount.value}</strong> {m["gstin.summary"]}{" "}
                <strong>{bulkResults.value.length}</strong>
              </p>
              <button
                type="button"
                class="btn-secondary min-h-9"
                disabled={validCount.value === 0}
                onClick={() =>
                  copy(
                    bulkResults.value
                      .filter((x) => x.ok)
                      .map((x) => x.gstin)
                      .join("\n"),
                  )
                }
              >
                <Icon name="copy" class="size-4" />
                {copied.value ? "✓" : m["gstin.copyValid"]}
              </button>
            </div>
            <div class="max-h-96 overflow-auto">
              <table class="w-full text-sm">
                <thead class="bg-surface-2 text-muted sticky top-0 text-left">
                  <tr>
                    <th class="px-4 py-2 font-medium">{m["gstin.colGstin"]}</th>
                    <th class="px-4 py-2 font-medium">{m["gstin.colResult"]}</th>
                  </tr>
                </thead>
                <tbody class="divide-line divide-y">
                  {bulkResults.value.map((x, i) => (
                    <tr key={`${x.gstin}-${i}`}>
                      <td class="px-4 py-2 font-mono break-all">{x.gstin}</td>
                      <td class="px-4 py-2">
                        {x.ok ? (
                          <span class="text-ok font-medium">
                            {m["gstin.ok"]} · {stateName(x.stateCode, locale)}
                          </span>
                        ) : (
                          <span class="text-bad">
                            {m["gstin.bad"]}: {errorText(x, m)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Colour-coded breakdown of the 15 characters: state · PAN · entity · Z · checksum. */
function GstinParts({ gstin }: { gstin: string }) {
  const parts = [
    { text: gstin.slice(0, 2), cls: "bg-accent-soft text-accent-soft-ink" },
    { text: gstin.slice(2, 12), cls: "bg-ok-soft text-ok" },
    { text: gstin.slice(12, 13), cls: "bg-warn-soft text-warn" },
    { text: gstin.slice(13, 14), cls: "bg-surface-2 text-muted" },
    { text: gstin.slice(14, 15), cls: "bg-bad-soft text-bad" },
  ];
  if (!gstin) return null;
  return (
    <p class="mt-3 flex flex-wrap gap-1 font-mono text-sm" aria-hidden="true">
      {parts
        .filter((p) => p.text)
        .map((p, i) => (
          <span key={i} class={`rounded-md px-1.5 py-0.5 ${p.cls}`}>
            {p.text}
          </span>
        ))}
    </p>
  );
}
