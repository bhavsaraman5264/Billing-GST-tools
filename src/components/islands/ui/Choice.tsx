import type { ComponentChildren } from "preact";

interface Props {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ComponentChildren;
}

/** A native radio button styled as a large tappable chip (keyboard and screen-reader friendly). */
export function Choice({ name, checked, onSelect, children }: Props) {
  return (
    <label class="block cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} class="peer sr-only" />
      <span class="border-line bg-surface hover:border-line-strong peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent-soft-ink flex min-h-11 items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-medium transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--c-accent)">
        {children}
      </span>
    </label>
  );
}
