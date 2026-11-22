// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { inlineIcons } from "./scripts/inline-icons.mjs";

/**
 * `client:search`: load the search palette only when the user reaches for it.
 * @type {import("astro").AstroIntegration}
 */
const searchDirective = {
  name: "search-directive",
  hooks: {
    "astro:config:setup": ({ addClientDirective }) =>
      addClientDirective({
        name: "search",
        entrypoint: fileURLToPath(new URL("./src/directives/search.ts", import.meta.url)),
      }),
  },
};

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the real domain once it is bought.
  site: "https://billing-tools.vercel.app",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  i18n: {
    locales: ["en", "hi"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  // Load the next page when a link is hovered or focused, so clicks feel instant.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [preact(), searchDirective],
  vite: {
    // inlineIcons: each island ships only the icons it shows (see scripts/inline-icons.mjs).
    plugins: [tailwindcss(), inlineIcons()],
  },
});
