// Usage: node shot.mjs <outDir> <path> [path...]  (env: BASE, WIDTHS="390,1366", THEMES="light,dark")
import { chromium } from "@playwright/test";
const [outDir, ...paths] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:4321";
const widths = (process.env.WIDTHS ?? "390,1366").split(",").map(Number);
const themes = (process.env.THEMES ?? "light,dark").split(",");
const browser = await chromium.launch();
for (const theme of themes)
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w < 800 ? 844 : 900 },
      colorScheme: theme,
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
      const name = `${p.replace(/\W+/g, "_") || "home"}-${w}-${theme}.png`;
      await page.screenshot({ path: `${outDir}/${name}`, fullPage: process.env.FULL !== "0" });
      console.log(name, scrollW > w ? `OVERFLOW ${scrollW}` : "ok", errors.splice(0).join(" | "));
    }
    await ctx.close();
  }
await browser.close();
