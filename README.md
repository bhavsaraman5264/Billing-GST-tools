# Billing Tools

Free, no-login GST billing tools for Indian businesses, in English and Hindi. Everything runs in the
browser; there is no server or database.

- **Bills & invoices (17):** GST invoice, bill of supply, delivery challan, credit/debit note,
  quotation, estimate, proforma, cash memo, payment receipt, purchase order, work order, export
  invoice (LUT), freelancer invoice (TDS), transport bilty, contractor RA bill, rent receipt.
  PDF on A4, A5 or 80/58 mm thermal, with UPI QR and Hindi.
- **GST tools (15):** GST and reverse GST calculators, GSTIN validator, amount in words, late fee,
  interest, e-invoice applicability, IRP 30-day, 3-year time limit, e-way bill validity, due-date
  calendar, HSN rate finder, old vs new rates, GSTR-1 vs 3B, GSTR-2B vs purchase matcher.
- **HR & Payroll (6):** salary slip, offer letter, appointment letter, experience letter, relieving
  letter, salary certificate. PDF in English or Hindi.

## Develop

```sh
npm install
cp .env.example .env   # add your Web3Forms key for the feedback form
npm run dev            # http://localhost:4321
npm test               # unit and edge-case tests
npm run ci             # format check + tests + type check + build
```

Project rules and architecture: [CLAUDE.md](CLAUDE.md). Error codes: [docs/ERRORS.md](docs/ERRORS.md).

## Deploy

Static output in `dist/`. Vercel (`vercel.json`) or Cloudflare Pages (`public/_headers`): build
command `npm run build`, output `dist`, environment variable `PUBLIC_WEB3FORMS_KEY`.
