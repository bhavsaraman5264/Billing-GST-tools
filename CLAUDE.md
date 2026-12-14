# Billing Tools: project rules

Free, no-login GST billing tools for India: invoice, quotation, proforma, delivery challan,
credit/debit note, bill of supply and receipt generators, plus a GST calculator, a GSTIN
validator and amount-in-words. Everything runs in the browser. There is no server and no database.

@AGENTS.md

## Stack

Astro 7 (static output) · Preact islands + `@preact/signals` · Tailwind 4 · Valibot · Vitest.
Node 26 (`.nvmrc`).

## Commands

| Command                         | What it does                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run dev`                   | Dev server                                                                                                  |
| `npm test`                      | Unit tests (Vitest)                                                                                         |
| `npm run check`                 | Type check (`astro check`)                                                                                  |
| `npm run build`                 | Type check + static build to `dist/`                                                                        |
| `npm run format`                | Prettier                                                                                                    |
| `npm run ci`                    | format check + secrets check + tests + build + JS budget (run before a PR)                                  |
| `npm run secrets`               | Looks for API keys, passwords and signing keys in every file in git (`scripts/check-secrets.ts`)            |
| `npm run budget`                | Up-front JS per page vs budgets (after `npm run build`; `--report` lists every page)                        |
| `npm run test:e2e`              | Uses every tool in a real browser (needs `npm run dev` running)                                             |
| `node scripts/e2e-storage.mjs`  | Saving on the device: close-tab save, failed save, backup → clear → restore, old-format migration           |
| `node scripts/e2e-feedback.mjs` | Feedback form flow with our server mocked (dev server started with `PUBLIC_SERVER_URL=https://server.test`) |
| `npm run audit`                 | All pages × 3 widths: JS errors, overflow, broken links, labels (needs `astro preview --port 4322`)         |
| `npm run build:app`             | Phone app build (`dist-app/`) + copy into `mobile/android` (see `mobile/README.md`)                         |
| `node scripts/app-perf.mjs`     | Times the phone app on a USB-connected Android phone: start, screen changes, PDF                            |

## Architecture (dependencies point downward only)

```
src/pages/*.astro          pages: static HTML, SEO, FAQ, 0 JS
src/components/static/     .astro components, 0 JS
src/components/islands/    Preact (.tsx), the only place that ships JS
src/lib/                   pure TypeScript: no Preact, no DOM, fully unit-tested
src/lib/storage.ts         the only file that touches localStorage
src/i18n/                  en.json, hi.json
tests/                     Vitest tests for src/lib
```

- `src/lib` must never import from `components/` or `pages/`.
- `src/pages/[...slug].astro` is the only route file. It builds every page in English and Hindi
  from `src/data/tools.ts` (catalog) and `src/components/pages/tools/registry.ts` (built tools).
- **Add a tool:** (1) logic + tests in `src/lib`, (2) island in `components/islands`, (3) page copy
  in `src/data/pages/*.ts` (en + hi), (4) page component in `components/pages/tools`,
  (5) register it in `registry.ts`, (6) set `live: true` in `data/tools.ts`. The build fails if
  (5) and (6) disagree.
- **Add a document type:** add it to `DOC_TYPES`, `DOC_CONFIG`, `DOC_LABELS`, `DOC_TOOL_IDS` and
  `data/pages/documents.ts`. The shared engine (form, preview, PDF) handles the rest.
- **Add a calculator** (business, salary, income tax or everyday): logic in `src/lib/business/`,
  `src/lib/hr/` or `src/lib/everyday/` with tests, an island in `islands/calc/` built from
  `layout.tsx`, `inputs.tsx`, `table.tsx` (import only what it uses), copy + labels in
  `data/pages/business-calcs.ts`, `salary-calcs.ts`, `tax-calcs.ts` or `everyday-calcs.ts`, a line
  in `CalcToolPage.astro`, and the catalog entry. It is registered automatically from
  `data/pages/calculators.ts`. Add its checks to `scripts/e2e-tools.mjs`. Watch for shared chunks:
  a module imported by two islands becomes its own chunk, which can push a page over 20 KB (why
  `hr/tax-regimes.ts` repeats the new-regime numbers instead of importing `income-tax.ts`).
- Tax and payroll rules (tax slabs, PF ceiling, ESI, gratuity) live in `src/lib/hr/*.ts` with the
  date they apply from in the header comment. When a Budget or notification changes them, update
  the constants and their tests, and the "rules as of" note in `data/pages/salary-calcs.ts`.
- PDFs: `src/lib/pdf/render.ts` (pdf-lib + fontkit, shapes Devanagari). Fonts are subset by
  `scripts/subset-fonts.mjs` from `fonts-src/` into `public/fonts/`. The renderer is lazy-loaded.
- Our server: one Cloudflare Worker from `D:\app-server` (shared by all apps; ours is `apps/gst`, see its README), address in
  `SERVER_URL` in `src/config/site.ts` (no key, nothing secret in the site or the app).
  - Feedback: `/feedback` posts `buildReport()` (`src/lib/feedback.ts`) to `/report`; the server
    mails it to support through Resend. No name or email field. It is the only place the site sends
    user-typed text off the device; keep it opt-in and say so on the page.
  - Anonymous usage count: `recordUse()` also counts opens/PDFs per tool for a once-a-day report
    (`src/lib/usage-report.ts`, state in `meta:share`, never in backups), sent by
    `islands/ui/usage-ping.ts`. Website: the `UsageCount` island in BaseLayout loads with
    `client:later` (`src/directives/later.ts`, 4 s after the page, not in the JS budget), counts the
    tool page's open and sends; Home's shortcut clicks don't count for it. App: `islands/app/shell.ts`
    counts every screen and sends 4 s after start. No ID, no user text. The user turns it off on
    Your data (`setSharingOff`); clearing all data keeps it off. The server mails a daily summary at
    9 AM IST. Never send anything else from these paths, and keep the privacy texts
    (`tool.privacyText`, `footer.note`, `data.*`) true.
- Saving on the device: every tool saves through `src/lib/storage.ts` (never call localStorage
  in a component) with `useAutosave` (`islands/ui/use-autosave.ts`, timing in `src/lib/autosave.ts`):
  0.3 s after typing stops, at least every 2 s while typing, and at once when the page is hidden
  or closed. Show `<SaveStatus>`; a failed save must be visible (STO-01), never a silent "Saved".
  Islands built with hooks (no signals) use `useAutosaveValue` (`islands/ui/use-autosave-value.ts`,
  same timing); the shopping list does.
  Logos and signatures are stored once as `image:<id>` and items hold `img:<id>` references
  (`src/lib/stored-images.ts`); `storage.tidy()` moves old inline images and drops unused ones.
- Your data page (`/my-data`, `DataManager` island): shows what is saved, backup file, restore,
  delete one item or everything. Every saved item name is listed in `src/lib/saved-data.ts`:
  new saved data needs an entry kind there or it is left out of backups. The backup file is in
  `src/lib/backup.ts` (loaded only by that page); a format change must bump `BACKUP_VERSION`.
  Restore never moves an invoice counter back.
- Errors users can see: only through codes in `src/lib/errors.ts` (`throw new AppError("PDF-01")`,
  `userMessage(code, locale)`). Never show raw error text. Why each happens and what to check go
  in `src/lib/error-notes.ts` (never shipped to browsers; the type checker makes every code have
  notes). Lookup table: `docs/ERRORS.md` (regenerate with `npx vite-node scripts/gen-errors-doc.ts`;
  a test fails if it is stale).
- Logging: `const log = logger("area")` from `src/lib/log.ts`. `log.debug/info/time` only print when
  debugging is on (dev, or open any page with `?debug=1`; `?debug=0` turns it off). `log.warn/error`
  always print and keep the last 20 in sessionStorage, which bug reports attach. Never use bare
  `console.*`, and never log user-typed bill data.
- Speed: `public/sw.js` caches assets/fonts/pages (bump the cache names if its logic changes);
  the search palette loads only when the user reaches for it (`client:search`,
  `src/directives/search.ts`) and its index is lazy (`/search/<locale>.json`); the PDF engine is
  prefetched on first form input. Measure with `scripts/perf.mjs` against `astro preview --port 4322`.
- Icons in islands: `import * as I from "../icons"` then `<Icon d={I.download} />`. A build plugin
  (`scripts/inline-icons.mjs`) swaps `I.name` for the path, so each island ships only its icons.
  Never import `ICONS` (all icons) in an island; it is for Astro components and data.
- Calculator islands (GST rules, business and salary calculators) use Preact hooks, not signals
  (signals add ~4 KB, which a 20 KB page can't afford), and the shared kit in
  `islands/calc/kit.tsx` (layout, money/percent/count fields, result rows, tables with CSV).
  Big form tools (documents, HR letters, payroll) use signals. Import small helpers like
  `todayIso` from `src/lib/basics.ts`, not `documents/defaults.ts`.
- Dark mode: tokens in `src/styles/global.css` (`--c-*`), toggled by `data-theme` on `<html>`.
  Use token classes (`bg-surface`, `text-muted`, `border-line`, `bg-accent`), never raw colours.
- Brand: "Kesariya" colours (accent `#bf3f0b` light, `#ff9a52` dark) and the "Mohar" logo
  (`components/static/Logo.astro`, also `public/favicon.svg` and `favicon.ico`). Printed bills
  repeat the light accent outside the tokens: `ACCENT`/`HEAD_BG` in `src/lib/pdf/render.ts` and
  the paper colours in `islands/document/Preview.tsx`. Change all of them together.
- No tax or money maths in components. Call `src/lib` instead.
- Hide a built tool everywhere (page, lists, search, links) with `hidden: true` in `data/tools.ts`;
  its code and copy stay. The HR letters are hidden this way.
- Phone app (Capacitor, `mobile/README.md`): the same pages built with `PUBLIC_APP=1`. App screens
  live in `src/components/app`; the router and `ToolLayout` pick them in the app build, so a new
  tool appears in the app by itself. App-only code goes behind `import.meta.env.PUBLIC_APP === "1"`
  written at each place (an exported constant is not dropped from the website build). Downloads go
  through `saveFile()` (`islands/ui/save-file.ts`), never `<a download>`. Texts that say "this
  browser" need app wording in `src/i18n/app-{en,hi}.json`.

## Money and tax rules

- Money is **integer paise** (`Paise`): `12345` means ₹123.45. Never use float rupees in logic.
  Format only at display time with `formatInr()`.
- Percentages are **basis points** (`Bp`): `1800` means 18%.
- Rounding is half-up (`roundHalfUp`). CGST and SGST are each rounded separately, so they are always equal.
- GST 2.0 slabs: 0, 0.25, 3, 5, 18, 40%.
- Intra-state supply (seller state = place of supply) → CGST + SGST. Otherwise → IGST.

## Code conventions

- TypeScript strict. No `any`. Prefer `type` imports.
- File names `kebab-case.ts`. Components `PascalCase.tsx`. Functions `camelCase`.
- Every `src/lib` function has tests in `tests/`. Fix logic first, then UI.
- No hardcoded UI text. Use `src/i18n/*.json`, in both English and Hindi.
- Every tool page has a title, meta description, one H1 and an FAQ.
- Ask before adding a dependency. Heavy libraries (PDF, QR) must be lazy-loaded with `import()`.
- No secrets in git: the GitHub repo is public. Keys go in Cloudflare secrets (`wrangler secret put`)
  or `.env` (ignored); the app signing key and its passwords stay off the repo. `.githooks/pre-commit`
  (turned on by `npm install`) and `npm run ci` run `scripts/check-secrets.ts`; patterns are in
  `scripts/secret-scan.ts`. A line that only looks like a key can carry `secret-scan: allow`.

## Performance budgets

- Calculator pages: < 20 KB JS (gzip). Invoice page: < 80 KB JS, PDF excluded.
- Other pages (home, lists, feedback, your data): < 30 KB.
- Counted: everything a page downloads up front, gzipped (islands, their imports, page scripts,
  inline scripts). Not counted: lazy `import()` chunks and on-demand islands. `npm run budget`
  enforces this in `npm run ci`.
- Lighthouse mobile ≥ 98.

## Responsive design (mobile-first)

- Phone (< 640px): one column, Form/Preview tabs, sticky Total + Download bar, items as cards.
- Tablet (`md`, 768px+): two-column form, items as a table.
- Desktop (`lg`, 1024px+): form on the left, sticky live preview on the right, max width ~1280px.
- Touch targets ≥ 44px. Inputs at least 16px text (`text-base`). No horizontal scroll at any width.
- Check at 360, 390, 768, 1024 and 1920px.

## UX rules

- No login, no watermark, no popups.
- Autosave drafts. Never lose user data, and never delete it unless the user asks (no automatic
  clean-up of drafts). No "leave page?" dialogs: save on `pagehide`/`visibilitychange` instead.
- Numeric inputs use `inputmode="decimal"`.
- Errors block the download. Warnings (bad GSTIN checksum, missing HSN) only inform the user.

## Owner preferences

<!-- Add your design/brand preferences here: colors, tone, logo, anything Claude should follow. -->
