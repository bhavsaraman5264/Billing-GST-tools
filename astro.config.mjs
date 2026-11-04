// @ts-check
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";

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
  integrations: [preact()],
  vite: {
    plugins: [tailwindcss()],
  },
});
