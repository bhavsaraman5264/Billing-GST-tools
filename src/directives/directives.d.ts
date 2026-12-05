// Custom client directives registered in astro.config.mjs.
declare module "astro" {
  interface AstroClientDirectives {
    /** Load the island when the user reaches for search (see src/directives/search.ts). */
    "client:search"?: boolean;
    /** Load the island a few seconds after the page, when idle (see src/directives/later.ts). */
    "client:later"?: boolean;
  }
}

export {};
