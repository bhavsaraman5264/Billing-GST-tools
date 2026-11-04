import type { ComponentChildren } from "preact";

/** Extra native attributes passed through to the control (aria-*, inputMode, placeholder…). */
type LooseAttrs = Record<string, unknown> & { class?: string; id?: string };
import { useEffect, useState } from "preact/hooks";
import { paiseToDecimal, rupeesToPaise, type Paise } from "../../../lib/money";

let uid = 0;
const nextId = (p: string) => `${p}-${++uid}`;

interface FieldProps {
  /** Fixed id for the control (so validation can focus it); generated when omitted. */
  id?: string;
  label: string;
  hint?: string;
  error?: string | false;
  warn?: string | false;
  class?: string;
  children: (id: string, describedBy?: string) => ComponentChildren;
}

/** Label + control + hint/error, wired together for screen readers. */
export function Field({
  id: fixedId,
  label,
  hint,
  error,
  warn,
  class: cls = "",
  children,
}: FieldProps) {
  const [generated] = useState(() => nextId("f"));
  const id = fixedId ?? generated;
  const msg = error || warn || hint;
  const msgId = msg ? `${id}-msg` : undefined;
  return (
    <div class={cls}>
      <label for={id} class="field-label">
        {label}
      </label>
      {children(id, msgId)}
      {msg && (
        <p
          id={msgId}
          class={`mt-1 text-xs ${error ? "text-bad" : warn ? "text-warn" : "text-muted"}`}
        >
          {msg}
        </p>
      )}
    </div>
  );
}

type InputProps = LooseAttrs & {
  value: string;
  onValue: (v: string) => void;
  invalid?: boolean;
};

export function TextInput({ value, onValue, invalid, class: cls = "", ...rest }: InputProps) {
  return (
    <input
      type="text"
      {...rest}
      value={value}
      onInput={(e) => onValue(e.currentTarget.value)}
      aria-invalid={invalid || undefined}
      class={`field ${cls}`}
    />
  );
}

export function TextArea({
  value,
  onValue,
  rows = 2,
  ...rest
}: LooseAttrs & {
  value: string;
  onValue: (v: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      {...rest}
      rows={rows}
      value={value}
      onInput={(e) => onValue(e.currentTarget.value)}
      class="field resize-y"
    />
  );
}

export function Select<T extends string | number>({
  value,
  onValue,
  options,
  ...rest
}: LooseAttrs & {
  value: T;
  onValue: (v: T) => void;
  options: readonly { value: T; label: string }[];
}) {
  return (
    <select
      {...rest}
      value={String(value)}
      onChange={(e) => {
        const raw = e.currentTarget.value;
        const opt = options.find((o) => String(o.value) === raw);
        if (opt) onValue(opt.value);
      }}
      class="field bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23889%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')] appearance-none bg-[length:1.1rem] bg-[right_0.6rem_center] bg-no-repeat pr-9"
    >
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Number field that keeps what the user typed ("12." or "") while editing, and reports a parsed
 * value. `parse` returns null for invalid text.
 */
export function NumberInput({
  value,
  format,
  parse,
  onValue,
  ...rest
}: LooseAttrs & {
  value: number;
  format: (v: number) => string;
  parse: (text: string) => number | null;
  onValue: (v: number) => void;
}) {
  const [text, setText] = useState(() => format(value));
  const [invalid, setInvalid] = useState(false);

  // Follow outside changes (sample data, reset) without fighting the user's typing.
  useEffect(() => {
    const parsed = parse(text);
    if (parsed !== value) {
      setText(format(value));
      setInvalid(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      {...rest}
      value={text}
      aria-invalid={invalid || undefined}
      onInput={(e) => {
        const t = e.currentTarget.value;
        setText(t);
        const parsed = t.trim() === "" ? 0 : parse(t);
        setInvalid(parsed === null);
        if (parsed !== null) onValue(parsed);
      }}
      class={`field tabular-nums ${rest.class ?? ""}`}
    />
  );
}

export function MoneyInput(props: LooseAttrs & { value: Paise; onValue: (v: Paise) => void }) {
  return (
    <NumberInput
      {...props}
      format={(v) => (v === 0 ? "" : paiseToDecimal(v).replace(/\.00$/, ""))}
      parse={(t) => rupeesToPaise(t)}
    />
  );
}

export function Toggle({
  checked,
  onToggle,
  children,
}: {
  checked: boolean;
  onToggle: (v: boolean) => void;
  children: ComponentChildren;
}) {
  return (
    <label class="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onToggle(e.currentTarget.checked)}
        class="peer sr-only"
      />
      <span class="bg-line-strong peer-checked:bg-accent relative h-6 w-11 shrink-0 rounded-full transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--c-accent) after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      {children}
    </label>
  );
}

export function Section({
  title,
  icon,
  children,
  aside,
}: {
  title: string;
  icon?: ComponentChildren;
  children: ComponentChildren;
  aside?: ComponentChildren;
}) {
  return (
    <section class="card p-4 sm:p-5">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2 font-semibold">
          {icon}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
