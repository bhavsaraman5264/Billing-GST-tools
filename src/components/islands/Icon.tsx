interface Props {
  /** Path data of one icon: `import * as I from "../icons"` then `d={I.download}`. */
  d: string;
  class?: string;
  label?: string;
}

/**
 * Preact twin of Icon.astro for use inside islands. It takes the path itself (not a name), so
 * each island bundles only the icons it shows instead of the whole set.
 */
export function Icon({ d, class: className = "size-5", label }: Props) {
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
      <path d={d} />
    </svg>
  );
}
