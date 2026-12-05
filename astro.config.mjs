// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { inlineIcons } from "./scripts/inline-icons.mjs";

/**
 * `client:search`: load the search palette only when the user reaches for it.
 * `client:later`: load an island a few seconds after the page, when idle (the usage count).
 * @type {import("astro").AstroIntegration}
 */
const searchDirective = {
  name: "search-directive",
  hooks: {
    "astro:config:setup": ({ addClientDirective }) => {
      addClientDirective({
        name: "search",
        entrypoint: fileURLToPath(new URL("./src/directives/search.ts", import.meta.url)),
      });
      addClientDirective({
        name: "later",
        entrypoint: fileURLToPath(new URL("./src/directives/later.ts", import.meta.url)),
      });
    },
  },
};

/**
 * `npm run build:app` sets PUBLIC_APP=1: the same site, built into dist-app/ for the Android and
 * iOS app (Capacitor, see mobile/README.md). App-only code sits behind
 * `import.meta.env.PUBLIC_APP === "1"`, so the website build drops it.
 */
const APP = process.env.PUBLIC_APP === "1";

// https://astro.build/config
export default defineConfig({
  // TODO: replace with the real domain once it is bought.
  site: "https://billing-tools.vercel.app",
  output: "static",
  outDir: APP ? "./dist-app" : "./dist",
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
    // A fixed value (never undefined), so the website build can drop every app-only branch.
    define: { "import.meta.env.PUBLIC_APP": JSON.stringify(APP ? "1" : "") },
    // inlineIcons: each island ships only the icons it shows (see scripts/inline-icons.mjs).
    plugins: [tailwindcss(), inlineIcons()],
  },
});
