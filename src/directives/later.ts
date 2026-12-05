import type { ClientDirective } from "astro";

/**
 * `client:later`: loads the island a few seconds after the page, so it never competes with the
 * page itself and ships no JavaScript up front. Short visits (bounces) never load it. Used for
 * the anonymous usage count (islands/UsageCount.tsx). Kept tiny: Astro puts this code inline in
 * every page, and the JS budget counts it.
 */
const laterDirective: ClientDirective = (load) => {
  setTimeout(() => void load().then((hydrate) => hydrate()), 4000);
};

export default laterDirective;
