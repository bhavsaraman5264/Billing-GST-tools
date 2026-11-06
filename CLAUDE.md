# Billing Tools: project rules

Free, no-login GST billing tools for India: invoice, quotation, proforma, delivery challan,
credit/debit note, bill of supply and receipt generators, plus a GST calculator, a GSTIN
validator and amount-in-words. Everything runs in the browser. There is no server and no database.

@AGENTS.md

## Stack

Astro 7 (static output) · Preact islands + `@preact/signals` · Tailwind 4 · Valibot · Vitest.
Node 26 (`.nvmrc`).

## Commands

| Command                         | What it does                                                                                        |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run dev`                   | Dev server                                                                                          |
| `npm test`                      | Unit tests (Vitest)                                                                                 |
| `npm run check`                 | Type check (`astro check`)                                                                          |
| `npm run build`                 | Type check + static build to `dist/`                                                                |
| `npm run format`                | Prettier                                                                                            |
| `npm run ci`                    | format check + tests + build (run before a PR)                                                      |
| `npm run test:e2e`              | Uses every tool in a real browser (needs `npm run dev` running)                                     |
| `node scripts/e2e-feedback.mjs` | Feedback form flow with Web3Forms mocked (dev server started with `PUBLIC_WEB3FORMS_KEY=test-key`)  |
| `npm run audit`                 | All pages × 3 widths: JS errors, overflow, broken links, labels (needs `astro preview --port 4322`) |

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
- PDFs: `src/lib/pdf/render.ts` (pdf-lib + fontkit, shapes Devanagari). Fonts are subset by
  `scripts/subset-fonts.mjs` from `fonts-src/` into `public/fonts/`. The renderer is lazy-loaded.
- Feedback: `/feedback` posts to Web3Forms (key in `PUBLIC_WEB3FORMS_KEY`, see `.env.example`). It is the
  only place the site sends user-typed text to a third party; keep it opt-in and say so on the page.
- Errors users can see: only through codes in `src/lib/errors.ts` (`throw new AppError("PDF-01")`,
  `userMessage(code, locale)`). Never show raw error text. Lookup table: `docs/ERRORS.md`
  (regenerate with `npx vite-node scripts/gen-errors-doc.ts`; a test fails if it is stale).
- Logging: `const log = logger("area")` from `src/lib/log.ts`. `log.debug/info/time` only print when
  debugging is on (dev, or open any page with `?debug=1`; `?debug=0` turns it off). `log.warn/error`
  always print and keep the last 20 in sessionStorage, which bug reports attach. Never use bare
  `console.*`, and never log user-typed bill data.
- Speed: `public/sw.js` caches assets/fonts/pages (bump the cache names if its logic changes);
  the search index is lazy (`/search/<locale>.json`); the PDF engine is prefetched on first form
  input. Measure with `scripts/perf.mjs` against `astro preview --port 4322`.
- Dark mode: tokens in `src/styles/global.css` (`--c-*`), toggled by `data-theme` on `<html>`.
  Use token classes (`bg-surface`, `text-muted`, `border-line`, `bg-accent`), never raw colours.
- No tax or money maths in components. Call `src/lib` instead.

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

## Performance budgets

- Calculator pages: < 20 KB JS (gzip). Invoice page: < 80 KB JS, PDF excluded.
- Lighthouse mobile ≥ 98.

## Responsive design (mobile-first)

- Phone (< 640px): one column, Form/Preview tabs, sticky Total + Download bar, items as cards.
- Tablet (`md`, 768px+): two-column form, items as a table.
- Desktop (`lg`, 1024px+): form on the left, sticky live preview on the right, max width ~1280px.
- Touch targets ≥ 44px. Inputs at least 16px text (`text-base`). No horizontal scroll at any width.
- Check at 360, 390, 768, 1024 and 1920px.

## UX rules

- No login, no watermark, no popups.
- Autosave drafts. Never lose user data.
- Numeric inputs use `inputmode="decimal"`.
- Errors block the download. Warnings (bad GSTIN checksum, missing HSN) only inform the user.

## Owner preferences

<!-- Add your design/brand preferences here: colors, tone, logo, anything Claude should follow. -->
