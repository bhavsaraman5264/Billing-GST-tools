/** Calculator inputs with units: dates, rupees, percentages, whole numbers and choice chips. */
import type { ComponentChildren } from "preact";
import {
  paiseToDecimal,
  percentToBp,
  rupeesToPaise,
  type Bp,
  type Paise,
} from "../../../lib/money";
import { Field, NumberInput, TextInput } from "../document/fields";
import { Choice } from "../ui/Choice";

export function DateField({
  label,
  value,
  onValue,
}: {
  label: string;
  value: string;
  onValue: (v: string) => void;
}) {
  return (
    <Field label={label}>
      {(id) => <TextInput id={id} type="date" value={value} onValue={(v) => v && onValue(v)} />}
    </Field>
  );
}

/** A number box with a unit inside it ("₹" before, "%" or "months" after). */
function Unit({
  before,
  after,
  children,
}: {
  before?: string;
  after?: string;
  children: ComponentChildren;
}) {
  return (
    <div class="relative">
      {before && (
        <span class="text-muted pointer-events-none absolute inset-y-0 left-3 flex items-center">
          {before}
        </span>
      )}
      {children}
      {after && (
        <span class="text-muted pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
          {after}
        </span>
      )}
    </div>
  );
}

const big = "h-12 text-lg font-semibold";

/** Rupee amount (stored as paise). Empty means 0. */
export function MoneyField({
  label,
  value,
  onValue,
  hint,
}: {
  label: string;
  value: Paise;
  onValue: (v: Paise) => void;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {(id, db) => (
        <Unit before="₹">
          <NumberInput
            id={id}
            aria-describedby={db}
            value={value}
            format={(v) => (v === 0 ? "" : paiseToDecimal(v).replace(/\.00$/, ""))}
            parse={(t) => {
              const p = rupeesToPaise(t);
              return p !== null && p >= 0 ? p : null;
            }}
            onValue={onValue}
            class={`pl-8 ${big}`}
          />
        </Unit>
      )}
    </Field>
  );
}

/** Percentage (stored as basis points: 1800 = 18%). */
export function PercentField({
  label,
  value,
  onValue,
  max = 10_000,
  hint,
}: {
  label: string;
  value: Bp;
  onValue: (v: Bp) => void;
  max?: Bp;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {(id, db) => (
        <Unit after="%">
          <NumberInput
            id={id}
            aria-describedby={db}
            value={value}
            format={(v) => String(v / 100)}
            parse={(t) => {
              const bp = percentToBp(t);
              return bp !== null && bp <= max ? bp : null;
            }}
            onValue={onValue}
            class={`pr-9 ${big}`}
          />
        </Unit>
      )}
    </Field>
  );
}

/** Whole number (months, years, units) between min and max. */
export function CountField({
  label,
  value,
  onValue,
  unit,
  min = 0,
  max = 1_000_000_000,
  hint,
}: {
  label: string;
  value: number;
  onValue: (v: number) => void;
  unit?: string;
  min?: number;
  max?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {(id, db) => (
        <Unit after={unit}>
          <NumberInput
            id={id}
            aria-describedby={db}
            inputMode="numeric"
            value={value}
            format={(v) => String(v)}
            parse={(t) => {
              const digits = t.replace(/[,\s]/g, "");
              const n = Number(digits);
              return /^\d+$/.test(digits) && n >= min && n <= max ? n : null;
            }}
            onValue={onValue}
            class={`${unit ? "pr-20" : ""} ${big}`}
          />
        </Unit>
      )}
    </Field>
  );
}

/** One choice from a few options, as large tappable chips. */
export function ChoiceGroup<T extends string | number>({
  legend,
  name,
  value,
  options,
  onValue,
  cols = 2,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onValue: (v: T) => void;
  cols?: 2 | 3 | 4;
}) {
  const grid = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[cols];
  return (
    <fieldset>
      <legend class="field-label">{legend}</legend>
      <div class={`grid gap-2 ${grid}`}>
        {options.map((o) => (
          <Choice
            key={o.value}
            name={name}
            checked={value === o.value}
            onSelect={() => onValue(o.value)}
          >
            {o.label}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}
