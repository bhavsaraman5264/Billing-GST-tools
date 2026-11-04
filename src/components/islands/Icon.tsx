import { ICONS, type IconName } from "../icons";

interface Props {
  name: IconName;
  class?: string;
  label?: string;
}

/** Preact twin of Icon.astro for use inside islands. */
export function Icon({ name, class: className = "size-5", label }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
