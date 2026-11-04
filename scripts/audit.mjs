// Site audit against the production build: every page × 3 widths × 2 themes.
// Run: npm run build && npx astro preview --port 4322   then   node scripts/audit.mjs
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { chromium } from "@playwright/test";

const base = process.env.BASE ?? "http://localhost:4322";
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
const paths = walk("dist")
  .map(
    (f) =>
      "/" +
      relative("dist", f)
        .replace(/\\/g, "/")
        .replace(/(index)?\.html$/, ""),
  )
  .map((p) => (p.length > 1 ? p.replace(/\/$/, "") : p))
  .sort();

const problems = [];
const add = (path, what) => problems.push(`${path}: ${what}`);
const browser = await chromium.launch();
const linkStatus = new Map();

for (const [width, theme] of [
  [360, "dark"],
  [768, "light"],
  [1366, "light"],
]) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: theme });
  const page = await ctx.newPage();
  for (const path of paths) {
    const errors = [];
    const onErr = (e) => errors.push(e.message);
    const onConsole = (m) => m.type() === "error" && errors.push(m.text());
    page.on("pageerror", onErr);
    page.on("console", onConsole);
    const res = await page.goto(base + path, { waitUntil: "networkidle" });
    if (!res || res.status() >= 400) add(path, `HTTP ${res?.status()}`);
    await page.waitForTimeout(150);

    const r = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const wide =
        overflow > 1
          ? [...document.querySelectorAll("body *")]
              .filter(
                (el) =>
                  el.getBoundingClientRect().right > window.innerWidth + 1 &&
                  getComputedStyle(el).position !== "fixed",
              )
              .slice(0, 3)
              .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")}`)
          : [];
      const h1 = document.querySelectorAll("h1").length;
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      const unnamedButtons = [...document.querySelectorAll("button, a[href]")]
        .filter((b) => b.offsetParent !== null)
        .filter(
          (b) =>
            !(b.textContent?.trim() || b.getAttribute("aria-label") || b.getAttribute("title")),
        )
        .map((b) => b.outerHTML.slice(0, 80));
      const unlabeled = [
        ...document.querySelectorAll(
          "input:not([type=hidden]):not(.sr-only):not([tabindex='-1']), select, textarea",
        ),
      ]
        .filter((el) => el.offsetParent !== null)
        .filter(
          (el) =>
            !(
              el.labels?.length ||
              el.getAttribute("aria-label") ||
              el.getAttribute("aria-labelledby")
            ),
        )
        .map((el) => el.outerHTML.slice(0, 80));
      const imgsNoAlt = [...document.querySelectorAll("img:not([alt])")].length;
      const links = [...document.querySelectorAll("a[href^='/']")].map(
        (a) => a.getAttribute("href").split("?")[0].split("#")[0],
      );
      const title = document.title;
      const desc = document.querySelector("meta[name=description]")?.getAttribute("content") ?? "";
      const lang = document.documentElement.lang;
      return {
        overflow,
        wide,
        h1,
        dupIds,
        unnamedButtons,
        unlabeled,
        imgsNoAlt,
        links,
        title,
        desc,
        lang,
      };
    });

    if (r.overflow > 1)
      add(path, `${width}px horizontal scroll +${r.overflow}px (${r.wide.join(", ")})`);
    if (width === 1366) {
      if (r.h1 !== 1) add(path, `${r.h1} <h1> elements`);
      if (r.dupIds.length) add(path, `duplicate ids: ${r.dupIds.join(", ")}`);
      if (r.unnamedButtons.length)
        add(path, `buttons/links without a name: ${r.unnamedButtons.slice(0, 2).join(" | ")}`);
      if (r.unlabeled.length)
        add(path, `fields without a label: ${r.unlabeled.slice(0, 2).join(" | ")}`);
      if (r.imgsNoAlt) add(path, `${r.imgsNoAlt} images without alt`);
      if (!r.title || !r.desc) add(path, "missing title or description");
      if (path.startsWith("/hi") !== r.lang.startsWith("hi"))
        add(path, `wrong lang attribute ${r.lang}`);
      for (const l of r.links) if (!linkStatus.has(l)) linkStatus.set(l, path);
    }
    if (errors.length)
      add(path, `${width}px ${theme} JS errors: ${[...new Set(errors)].join(" | ").slice(0, 200)}`);
    page.off("pageerror", onErr);
    page.off("console", onConsole);
  }
  await ctx.close();
}

// Internal links: every one must load.
const req = await browser.newContext();
for (const [link, from] of linkStatus) {
  const res = await req.request.get(base + link);
  if (res.status() >= 400) add(from, `broken link ${link} (HTTP ${res.status()})`);
}
await browser.close();

console.log(`Audited ${paths.length} pages × 3 widths, ${linkStatus.size} internal links.`);
console.log(
  problems.length
    ? `${problems.length} problems:\n- ${problems.join("\n- ")}`
    : "No problems found.",
);
