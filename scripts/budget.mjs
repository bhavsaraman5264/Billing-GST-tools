// JavaScript budget check on the production build (run after `astro build`; part of `npm run ci`).
// Counts the JS each page downloads up front, gzipped: its islands, their static imports and
// page scripts. Not counted: lazy `import()` chunks (PDF engine, QR, fonts) and islands that load
// on demand (`client:search`) or seconds after the page (`client:later`). Budgets come from CLAUDE.md.
//   node scripts/budget.mjs            → fails when a page is over budget
//   node scripts/budget.mjs --report   → also lists every page, biggest first
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = "dist";
const KB = 1024;
/** Pages that are full form tools (documents, HR letters, payroll, reconcilers). */
const FORM_BUDGET = 80 * KB;
/** Calculators and checkers. */
const CALC_BUDGET = 20 * KB;
/** Home, lists, feedback, your data. */
const OTHER_BUDGET = 30 * KB;
const FORM_CATEGORIES = new Set(["Bills", "HR"]);
/**
 * Tools in calculator categories that are really form tools (file import, big tables, a list
 * saved on the device: the shopping list loads storage.ts and its schemas).
 */
const FORM_TOOLS = new Set(["gstr2b-match", "gstr1-3b", "shopping-list"]);
/** Calculators that live in a form-tool category (HR) but must meet the calculator budget. */
const CALC_TOOLS = new Set(["ctc-in-hand", "gratuity", "pf"]);
const ON_DEMAND = new Set(["search", "later"]);

if (!existsSync(DIST)) {
  console.error("No dist/ folder: run `npm run build` first.");
  process.exit(1);
}

const index = JSON.parse(readFileSync(join(DIST, "search/en.json"), "utf8"));
const toolByPath = new Map(index.map((t) => [t.href, t]));

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : [],
  );

const gzCache = new Map();
const gz = (url) => {
  if (!gzCache.has(url))
    gzCache.set(url, gzipSync(readFileSync(join(DIST, url)), { level: 9 }).length);
  return gzCache.get(url);
};

/** Static import graph from the given module URLs (dynamic import() is not followed). */
function graph(roots) {
  const seen = new Set();
  const visit = (url) => {
    if (seen.has(url) || !existsSync(join(DIST, url))) return;
    seen.add(url);
    const code = readFileSync(join(DIST, url), "utf8");
    for (const m of code.matchAll(
      /(?:import|export)\s*(?:[\w*{}\s,$]*?from\s*)?["'](\.{1,2}\/[^"']+\.js|\/_astro\/[^"']+\.js)["']/g,
    ))
      visit(m[1].startsWith("/") ? m[1] : posix.join(posix.dirname(url), m[1]));
  };
  roots.forEach(visit);
  return seen;
}

const rows = [];
for (const file of walk(DIST)) {
  const html = readFileSync(file, "utf8");
  const path =
    "/" +
    file
      .slice(DIST.length + 1)
      .replace(/\\/g, "/")
      .replace(/(index)?\.html$/, "")
      .replace(/\/$/, "");
  const roots = new Set();
  for (const [island] of html.matchAll(/<astro-island\b[^>]*>/g)) {
    const client = island.match(/\sclient="([^"]+)"/)?.[1];
    if (client && ON_DEMAND.has(client)) continue;
    for (const m of island.matchAll(/(?:component|renderer)-url="(\/_astro\/[^"]+\.js)"/g))
      roots.add(m[1]);
  }
  for (const m of html.matchAll(/<script[^>]*\ssrc="(\/_astro\/[^"]+\.js)"/g)) roots.add(m[1]);
  for (const m of html.matchAll(/(?:import\s*|from\s*)["'](\/_astro\/[^"']+\.js)["']/g))
    roots.add(m[1]);
  const files = graph(roots);
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter((m) => !/ld\+json/.test(m[1]))
    .map((m) => m[2])
    .join("");
  const bytes = [...files].reduce((s, u) => s + gz(u), 0) + gzipSync(inline, { level: 9 }).length;
  const enPath = path.replace(/^\/hi(?=\/|$)/, "") || "/";
  const tool = toolByPath.get(enPath);
  const budget = !tool
    ? OTHER_BUDGET
    : !CALC_TOOLS.has(tool.id) && (FORM_CATEGORIES.has(tool.category) || FORM_TOOLS.has(tool.id))
      ? FORM_BUDGET
      : CALC_BUDGET;
  rows.push({ path: path || "/", bytes, budget });
}

rows.sort((a, b) => b.bytes - a.bytes);
const over = rows.filter((r) => r.bytes > r.budget);
const fmt = (n) => `${(n / KB).toFixed(1)} KB`;
if (process.argv.includes("--report"))
  for (const r of rows)
    console.log(
      `${r.bytes > r.budget ? "OVER" : "ok  "}  ${fmt(r.bytes).padStart(8)} / ${fmt(r.budget).padStart(7)}  ${r.path}`,
    );
if (over.length) {
  console.error(`\n${over.length} page(s) over their JS budget:`);
  for (const r of over) console.error(`  ${r.path}: ${fmt(r.bytes)} (budget ${fmt(r.budget)})`);
  process.exit(1);
}
console.log(
  `JS budget: all ${rows.length} pages within budget (largest ${rows[0].path} ${fmt(rows[0].bytes)}).`,
);
