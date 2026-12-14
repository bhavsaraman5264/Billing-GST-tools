# Billing Tools

Free, no-login GST billing tools for Indian businesses, in English and Hindi. Everything runs in the
browser and nothing the user types leaves it. A small server of our own
([`D:\app-server`](../app-server/README.md), settings in `apps/gst`) only takes the feedback form and an
anonymous once-a-day count of which tools were used (users can turn it off on Your data).

- **Bills & invoices (17):** GST invoice, bill of supply, delivery challan, credit/debit note,
  quotation, estimate, proforma, cash memo, payment receipt, purchase order, work order, export
  invoice (LUT), freelancer invoice (TDS), transport bilty, contractor RA bill, rent receipt.
  PDF on A4, A5 or 80/58 mm thermal, with UPI QR and Hindi.
- **GST tools (15):** GST and reverse GST calculators, GSTIN validator, amount in words, late fee,
  interest, e-invoice applicability, IRP 30-day, 3-year time limit, e-way bill validity, due-date
  calendar, HSN rate finder, old vs new rates, GSTR-1 vs 3B, GSTR-2B vs purchase matcher.
- **HR & Payroll:** salary slip (PDF in English or Hindi), CTC to in-hand, gratuity and PF
  calculators. The HR letters (offer, appointment, experience, relieving, salary certificate) are
  built but hidden for now: `hidden: true` in `src/data/tools.ts` brings them back.

## Develop

```sh
npm install
npm run dev            # http://localhost:4321 (server address: SERVER_URL in src/config/site.ts)
npm test               # unit and edge-case tests
npm run ci             # format check + tests + type check + build
```

Project rules and architecture: [CLAUDE.md](CLAUDE.md). Error codes: [docs/ERRORS.md](docs/ERRORS.md).

## Deploy

Static output in `dist/`. Vercel (`vercel.json`) or Cloudflare Pages (`public/_headers`): build
command `npm run build`, output `dist`. No environment variables are needed.
