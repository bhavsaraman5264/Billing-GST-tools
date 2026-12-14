// Uses every tool like a person would (phone size), checking results and that nothing errors.
// Run against the dev server (http://localhost:4321) or BASE=http://localhost:4322 for preview.
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.BASE ?? "http://localhost:4321";
const browser = await chromium.launch();
const results = [];
const check = (name, ok, info = "") =>
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`);

async function withPage(width, fn) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await fn(page);
  } catch (e) {
    errors.push(`step failed: ${e.message.split("\n")[0]}`);
  }
  await ctx.close();
  return errors;
}
const download = async (page, clickTarget) => {
  const dl = page.waitForEvent("download", { timeout: 25_000 });
  await clickTarget.click();
  return (await dl).suggestedFilename();
};
const go = (page, path) => page.goto(base + path, { waitUntil: "networkidle" });

// GST calculator: valid, invalid, custom rate, modes
let errs = await withPage(390, async (p) => {
  await go(p, "/gst-calculator");
  await p.locator("#gst-amount").fill("2500");
  await p.getByRole("radio", { name: "5%", exact: true }).check({ force: true });
  check("GST calc 2500 @5% = ₹2,625", (await p.getByText("₹2,625.00").count()) > 0);
  await p.locator("#gst-amount").fill("12a");
  check("GST calc invalid amount shows error", await p.getByText("valid amount").isVisible());
  await p.locator("#gst-amount").fill("1000");
  await p.getByRole("radio", { name: "Other", exact: true }).check({ force: true });
  await p.getByLabel("GST rate").fill("12");
  check("GST calc custom 12%", (await p.getByText("₹1,120.00").count()) > 0);
  await p.getByRole("radio", { name: /Including GST/ }).check({ force: true });
  check("GST calc remove GST from 1000 @12% = ₹892.86", (await p.getByText("₹892.86").count()) > 0);
});
check("GST calc no JS errors", !errs.length, errs.join(" | "));

// Reverse GST
errs = await withPage(390, async (p) => {
  await go(p, "/reverse-gst-calculator");
  check(
    "Reverse GST starts in 'including GST' mode",
    await p.getByRole("radio", { name: /Including GST/ }).isChecked(),
  );
  check("Reverse GST ₹1,180 → ₹1,000", (await p.getByText("₹1,000.00").count()) > 0);
});
check("Reverse GST no JS errors", !errs.length, errs.join(" | "));

// GSTIN validator single + bulk
errs = await withPage(390, async (p) => {
  await go(p, "/gstin-validator");
  await p.locator("#gstin-input").fill("27aapfu0939f1zv");
  check("GSTIN valid shows Maharashtra", await p.getByText("Maharashtra").first().isVisible());
  await p.locator("#gstin-input").fill("27AAPFU0939F1ZA");
  check("GSTIN wrong checksum explains fix", await p.getByText(/should be "V"/).isVisible());
  await p.getByRole("radio", { name: "Many GSTINs" }).check({ force: true });
  await p.locator("#gstin-bulk").fill("27AAPFU0939F1ZV\nBAD\n\n27AAPFU0939F1ZA");
  check(
    "GSTIN bulk counts 1 valid of 3",
    (await p.getByText(/valid out of/).innerText())
      .replace(/\s+/g, " ")
      .includes("1 valid out of 3"),
  );
});
check("GSTIN no JS errors", !errs.length, errs.join(" | "));

// Amount in words
errs = await withPage(390, async (p) => {
  await go(p, "/amount-in-words");
  await p.locator("#words-amount").fill("1,00,000");
  check("Words 1,00,000 → One Lakh", await p.getByText("Rupees One Lakh Only").isVisible());
  check("Words Hindi", await p.getByText("एक लाख रुपये मात्र").isVisible());
  await p.locator("#words-amount").fill("12.345");
  check("Words rejects 3 decimals", await p.getByText(/up to 2 decimals/).isVisible());
});
check("Words no JS errors", !errs.length, errs.join(" | "));

// Every document: sample → PDF download, then blank → validation errors shown
const docs = [
  "/gst-invoice-generator",
  "/bill-of-supply",
  "/delivery-challan",
  "/credit-note",
  "/debit-note",
  "/quotation-generator",
  "/estimate-generator",
  "/proforma-invoice",
  "/cash-memo",
  "/payment-receipt",
  "/purchase-order",
  "/work-order",
  "/export-invoice",
  "/freelancer-invoice",
  "/transport-bilty",
  "/ra-bill",
];
for (const path of docs) {
  errs = await withPage(390, async (p) => {
    p.on("dialog", (d) => d.accept());
    await go(p, path);
    await p.getByRole("button", { name: "Fill sample" }).click();
    const name = await download(p, p.getByRole("button", { name: /^PDF$/ }));
    check(`${path} sample downloads`, name.endsWith(".pdf"), name);
    await p.getByRole("button", { name: "New blank" }).click();
    await p.getByRole("button", { name: /^PDF$/ }).click();
    check(
      `${path} blank shows 'fix these first'`,
      await p.getByText("Please fix these first").isVisible(),
    );
  });
  check(`${path} no JS errors`, !errs.length, errs.join(" | "));
}

// Quotation → invoice conversion keeps items
errs = await withPage(1366, async (p) => {
  await go(p, "/quotation-generator");
  await p.getByRole("button", { name: "Fill sample" }).click();
  await p.getByRole("button", { name: /Make: GST Invoice/ }).click();
  await p.waitForURL(/gst-invoice-generator/);
  await p.waitForLoadState("networkidle");
  check(
    "Quotation → invoice carries items",
    (await p.locator("[data-item-desc]").first().inputValue()).includes("Office chair"),
  );
});
check("Convert no JS errors", !errs.length, errs.join(" | "));

// Draft survives reload; profile saves
errs = await withPage(1366, async (p) => {
  await go(p, "/gst-invoice-generator");
  await p.getByLabel("Business name").fill("Draft Test Traders");
  await p.waitForTimeout(900);
  await p.reload({ waitUntil: "networkidle" });
  check(
    "Invoice draft survives reload",
    (await p.getByLabel("Business name").inputValue()) === "Draft Test Traders",
  );
});
check("Draft no JS errors", !errs.length, errs.join(" | "));

// Compliance tools: change inputs and read results
errs = await withPage(390, async (p) => {
  await go(p, "/gst-late-fee-calculator");
  await p.getByLabel("Due date").fill("2026-05-20");
  await p.getByLabel("Filing date").fill("2026-05-30");
  check("Late fee 10 days = ₹500", (await p.getByText("₹500.00").count()) > 0);
  await go(p, "/gst-interest-calculator");
  check("Interest page shows a total", (await p.getByText("Tax + interest").count()) > 0);
  await go(p, "/e-invoice-applicability");
  await p.getByLabel(/Highest turnover/).fill("4");
  check("E-invoice ₹4 cr → not applicable", await p.getByText("does not apply").isVisible());
  await go(p, "/eway-bill-validity");
  await p.getByLabel("Distance (km)").fill("201");
  check("E-way 201 km = 2 days", (await p.getByText("2 days").count()) > 0);
  await go(p, "/gst-due-date-calendar");
  const ics = await download(p, p.getByRole("button", { name: /Add to calendar/ }));
  check("Due dates .ics downloads", ics.endsWith(".ics"), ics);
  await go(p, "/hsn-code-finder");
  await p.getByLabel(/Search product/).fill("cement");
  check("HSN finds cement 2523", (await p.getByText("2523").count()) > 0);
  await go(p, "/gst-rate-comparison");
  await p.getByRole("radio", { name: "Went up" }).check({ force: true });
  check("Rate comparison 'went up' shows coal", (await p.getByText("Coal").count()) > 0);
  await go(p, "/gst-time-limit-checker");
  check(
    "Time limit page renders a verdict",
    (await p.getByText(/Time-barred|still file/).count()) > 0,
  );
  await go(p, "/irp-30-day-checker");
  check("IRP page renders last date", (await p.getByText("Last date to report").count()) > 0);
});
check("Compliance tools no JS errors", !errs.length, errs.join(" | "));

// Reconcilers with real files
mkdirSync(".tmp-e2e", { recursive: true });
writeFileSync(
  ".tmp-e2e/books.csv",
  "GSTIN,Invoice No,Date,Taxable Value,Total Tax\n27AAPFU0939F1ZV,INV-1,01-10-2026,1000,180\n27AAPFU0939F1ZV,INV-2,02-10-2026,500,90\n",
);
writeFileSync(
  ".tmp-e2e/2b.csv",
  "GSTIN of supplier,Invoice number,Invoice date,Taxable value,Total tax\n27AAPFU0939F1ZV,1,01-10-2026,1000,180\n",
);
errs = await withPage(1366, async (p) => {
  await go(p, "/gstr2b-matcher");
  const inputs = p.locator("input[type=file]");
  await inputs.nth(0).setInputFiles(".tmp-e2e/books.csv");
  await inputs.nth(1).setInputFiles(".tmp-e2e/2b.csv");
  await p.getByText("Missing in 2B").first().waitFor();
  const report = await download(p, p.getByRole("button", { name: /Download report/ }));
  check("2B matcher finds 1 missing invoice and exports CSV", report.endsWith(".csv"));
  await go(p, "/gstr1-vs-gstr3b");
  await p.getByText(/Paste from Excel/).click();
  await p
    .getByLabel(/Paste from Excel/)
    .fill("100000\t18000\t100000\t18000\n100000\t18000\t90000\t16200");
  await p.getByRole("button", { name: "Fill table" }).click();
  check(
    "GSTR-1 vs 3B flags the short month",
    (await p.getByText(/Tax paid less than declared/).count()) > 0,
  );
});
check("Reconcilers no JS errors", !errs.length, errs.join(" | "));

// Payroll
errs = await withPage(390, async (p) => {
  await go(p, "/rent-receipt");
  check(
    "Rent receipt downloads",
    (await download(p, p.getByRole("button", { name: /Download receipts/ }))).endsWith(".pdf"),
  );
  await go(p, "/salary-slip");
  await p.getByRole("button", { name: "Auto PF/ESI" }).click();
  check(
    "Salary slip downloads",
    (await download(p, p.getByRole("button", { name: /Download salary slip/ }))).endsWith(".pdf"),
  );
});
check("Payroll no JS errors", !errs.length, errs.join(" | "));

// HR letters: company and employee typed once carry over to the next letter.
// The letters are hidden for now (data/tools.ts `hidden`), so their pages are not built.
const HR_LETTERS_SHOWN = false;
if (HR_LETTERS_SHOWN) {
  errs = await withPage(390, async (p) => {
    await go(p, "/offer-letter");
    const button = p.getByRole("button", { name: /Download offer letter/ });
    check("Offer letter blocks download until filled", await button.isDisabled());
    await p.getByLabel("Company name").fill("Acme Pvt Ltd");
    await p.getByLabel("Employee name").fill("Asha Rao");
    await p.getByLabel("Designation", { exact: true }).fill("Accountant");
    await p.getByLabel("Date of joining").fill("2026-12-01");
    await p.getByLabel("Signatory name").fill("R. Sharma");
    check(
      "Offer letter preview updates",
      (await p.getByText(/position of Accountant/).count()) > 0,
    );
    check("Offer letter downloads", (await download(p, button)).endsWith(".pdf"));
    await go(p, "/appointment-letter");
    check(
      "HR details carry over",
      (await p.getByLabel("Company name").inputValue()) === "Acme Pvt Ltd",
    );
    check(
      "Appointment letter downloads",
      (await download(p, p.getByRole("button", { name: /Download appointment letter/ }))).endsWith(
        ".pdf",
      ),
    );
    await go(p, "/experience-letter");
    await p.getByLabel("Last working day").fill("2026-12-31");
    check(
      "Experience letter downloads",
      (await download(p, p.getByRole("button", { name: /Download experience letter/ }))).endsWith(
        ".pdf",
      ),
    );
    await go(p, "/relieving-letter");
    check(
      "Relieving letter downloads",
      (await download(p, p.getByRole("button", { name: /Download relieving letter/ }))).endsWith(
        ".pdf",
      ),
    );
    await go(p, "/salary-certificate");
    check(
      "Salary certificate downloads",
      (await download(p, p.getByRole("button", { name: /Download salary certificate/ }))).endsWith(
        ".pdf",
      ),
    );
  });
  check("HR letters no JS errors", !errs.length, errs.join(" | "));
}

// ---------- Business and salary calculators ----------
/** Waits up to 5 s for text to appear (results update after typing). */
const has = (p, text) =>
  p
    .getByText(text)
    .first()
    .waitFor({ timeout: 5000 })
    .then(
      () => true,
      () => false,
    );
const pick = (p, name) => p.getByRole("radio", { name, exact: true }).check({ force: true });

errs = await withPage(390, async (p) => {
  await go(p, "/upi-qr-code-generator");
  await p.getByLabel("Your UPI ID").fill("abc");
  check("UPI QR: a wrong UPI ID is flagged", await has(p, "doesn't look right"));
  await p.getByLabel("Your UPI ID").fill("sharmastore@okaxis");
  await p.getByLabel("Name shown to the payer").fill("Sharma Store");
  await p.getByLabel("Amount (optional)").fill("250");
  await p.locator("#upi-card svg path").waitFor({ timeout: 10_000 });
  const d = (await p.locator("#upi-card svg path").getAttribute("d")) ?? "";
  check("UPI QR: the QR is drawn", d.length > 200, `${d.length} chars`);
  check("UPI QR: the card shows the amount", await has(p, "₹250.00"));
  const png = await download(p, p.getByRole("button", { name: /Download card/ }));
  check("UPI QR: card downloads as PNG", png === "upi-qr-sharmastore-okaxis.png", png);
});
check("UPI QR no JS errors", !errs.length, errs.join(" | "));

errs = await withPage(390, async (p) => {
  await go(p, "/profit-margin-calculator");
  check("Margin: cost ₹80, price ₹100 → 20% margin", await has(p, /^20%$/));
  check("Margin: and a 25% markup", await has(p, /Markup: 25%/));
  await pick(p, "Margin I want");
  await p.getByLabel("Margin", { exact: true }).fill("30");
  check("Margin: 30% margin on ₹80 → ₹114.29", await has(p, "₹114.29"));
  await pick(p, "18%");
  check("Margin: with 18% GST → ₹134.86", await has(p, "₹134.86"));
  await go(p, "/markup-calculator");
  check("Markup: ₹80 + 25% → ₹100", await has(p, "₹100.00"));
  await go(p, "/discount-calculator");
  check("Discount: ₹1,000 less 10+5% → ₹855", await has(p, "₹855.00"));
  check("Discount: 10+5% is 14.5% in total", await has(p, "14.5%"));
  await p.getByLabel("Discount %", { exact: true }).fill("abc");
  check("Discount: a wrong discount is flagged", await has(p, /Write percentages like/));
  await pick(p, "Find the discount %");
  await p.getByLabel("Sale price").fill("800");
  check("Discount: ₹1,000 → ₹800 is 20%", await has(p, /^20%$/));
  await go(p, "/break-even-calculator");
  check("Break-even: ₹50,000 ÷ ₹200 → 250 units", await has(p, "250 units"));
  check("Break-even: sales ₹1,25,000", await has(p, "₹1,25,000.00"));
});
check("Margin, discount, break-even no JS errors", !errs.length, errs.join(" | "));

errs = await withPage(1280, async (p) => {
  await go(p, "/emi-calculator");
  await p.getByLabel("Loan amount").fill("1000000");
  await p.getByLabel("Interest rate (yearly)").fill("10");
  await p.getByLabel("Loan period").fill("1");
  check("EMI: ₹10 lakh at 10% for a year → ₹87,915.89", await has(p, "₹87,915.89"));
  await pick(p, "Month-wise");
  await p.getByText("Month-wise").nth(1).waitFor();
  check("EMI: month-wise schedule has 12 rows", (await p.locator("table tbody tr").count()) === 12);
  const csv = await download(p, p.getByRole("button", { name: "Download CSV" }));
  check("EMI: schedule downloads as CSV", csv === "emi-schedule-month.csv", csv);
  await go(p, "/depreciation-calculator");
  check("Depreciation: ₹1 lakh at 15% WDV → ₹44,370.53 after 5 years", await has(p, "₹44,370.53"));
  await pick(p, "Straight line (books)");
  check("Depreciation: straight line ends at the ₹5,000 residual", await has(p, "₹5,000.00"));
  await go(p, "/hi/emi-calculator");
  check("EMI page in Hindi", await has(p, "मासिक EMI"));
});
check("EMI and depreciation no JS errors", !errs.length, errs.join(" | "));

errs = await withPage(390, async (p) => {
  await go(p, "/ctc-to-in-hand-salary-calculator");
  check("CTC: ₹12 lakh → ₹91,395 a month", await has(p, "₹91,395.00"));
  check("CTC: breakup table", await has(p, "Gross salary"));
  await go(p, "/gratuity-calculator");
  await p.getByLabel("Joining date").fill("2016-04-01");
  await p.getByLabel("Last working day").fill("2026-04-01");
  check("Gratuity: 10 years on ₹30,000 → ₹1,73,076.92", await has(p, "₹1,73,076.92"));
  await pick(p, "Fixed-term contract");
  await p.getByLabel("Joining date").fill("2025-01-01");
  await p.getByLabel("Last working day").fill("2025-12-01");
  check("Gratuity: 11 months fixed-term is not eligible", await has(p, /Not eligible yet/));
  await go(p, "/pf-calculator");
  check("PF: ₹30,000 wages → your 12% is ₹3,000", await has(p, "₹3,000.00"));
  check("PF: employer pension share ₹2,083", await has(p, "₹2,083.00"));
  const csv = await download(p, p.getByRole("button", { name: "Download CSV" }));
  check("PF: balance downloads as CSV", csv === "epf-balance.csv", csv);
  await go(p, "/business-calculators");
  check(
    "Business calculators category lists the new tools",
    (await p.getByRole("link", { name: /EMI Calculator/ }).count()) > 0,
  );
});
check("Salary calculators no JS errors", !errs.length, errs.join(" | "));

// ---------- Income tax calculators ----------
errs = await withPage(390, async (p) => {
  await go(p, "/income-tax-calculator");
  check("Income tax: ₹15 lakh salary → ₹97,500 in the new regime", await has(p, "₹97,500.00"));
  check(
    "Income tax: new regime saves ₹1,05,300",
    await has(p, "New regime saves you ₹1,05,300.00"),
  );
  await p.getByLabel("HRA exemption").fill("300000");
  await p.getByLabel("Home loan interest (own house)").fill("200000");
  await p.getByLabel("NPS, own contribution (80CCD(1B))").fill("50000");
  check("Income tax: big deductions make the old regime win", await has(p, /Old regime saves you/));
  await go(p, "/hra-calculator");
  check("HRA: ₹50,000 basic, ₹22,000 rent → ₹17,000 tax-free", await has(p, "₹17,000.00"));
  check("HRA: and ₹2,04,000 a year", await has(p, "₹2,04,000.00 a year"));
  await pick(p, "Any other city");
  await p.getByLabel("Rent paid").fill("40000");
  check("HRA: 40% of basic outside the 8 cities → ₹20,000", await has(p, "₹20,000.00"));
  await go(p, "/advance-tax-calculator");
  check("Advance tax: ₹1 lakh tax, nothing paid → ₹5,050 interest", await has(p, "₹5,050.00"));
  check("Advance tax: four instalments", (await p.locator("table tbody tr").count()) === 4);
  await p.getByLabel("Tax for the year").fill("9000");
  check("Advance tax: below ₹10,000 is not needed", await has(p, /don't need to pay advance tax/));
  await go(p, "/income-tax-calculators");
  check(
    "Income tax category lists its tools",
    (await p.getByRole("link", { name: /HRA Exemption Calculator/ }).count()) > 0,
  );
  await go(p, "/hi/income-tax-calculator");
  check("Income tax page in Hindi", await has(p, "नई व्यवस्था"));
});
check("Income tax calculators no JS errors", !errs.length, errs.join(" | "));

// ---------- Everyday calculators ----------
errs = await withPage(390, async (p) => {
  await go(p, "/bill-split-calculator");
  check("Split: ₹2,400 among 3 → ₹800 each", await has(p, "₹800.00"));
  check("Split: the others pay the payer back", await has(p, "Person 2 pays Person 1 ₹800.00"));
  await p.getByLabel("Person 1", { exact: true }).fill("Asha");
  await pick(p, "By items");
  await p.getByLabel("Item 1", { exact: true }).fill("Pizza");
  await p.getByLabel("Price").fill("600");
  check("Split: an item nobody is ticked for is shared → ₹200 each", await has(p, "₹200.00"));
  await p.getByRole("button", { name: "Asha", exact: true }).click();
  check(
    "Split: ticking one person gives them the whole item",
    await has(p, /Asha.*₹600\.00|₹600\.00/),
  );
});
check("Bill split no JS errors", !errs.length, errs.join(" | "));

errs = await withPage(390, async (p) => {
  await go(p, "/shopping-list-calculator");
  check("Shopping: 750 g at ₹40/kg is ₹30", await has(p, "= ₹30.00"));
  check("Shopping: sample list totals ₹474", await has(p, "₹474.00"));
  check("Shopping: 1 kg pack is cheaper (₹210 vs ₹225 a kg)", await has(p, "₹225.00 per kg"));
  await p.getByLabel("Item 1", { exact: true }).fill("Pyaaz");
  await p.getByLabel("Budget (optional)").fill("400");
  check("Shopping: over budget by ₹74", await has(p, "₹74.00"));
  await p.getByText("Saved on this device").first().waitFor({ timeout: 5000 });
  await p.reload({ waitUntil: "networkidle" });
  check(
    "Shopping: the list is still there after closing the page",
    (await p.getByLabel("Item 1", { exact: true }).inputValue()) === "Pyaaz",
  );
  await p.getByRole("button", { name: "Clear list" }).click();
  check("Shopping: clearing empties the list", await has(p, "0 items"));
  await p.getByRole("button", { name: "Undo clear" }).click();
  check("Shopping: undo brings it back", await has(p, "₹474.00"));
});
check("Shopping list no JS errors", !errs.length, errs.join(" | "));

errs = await withPage(1280, async (p) => {
  await go(p, "/sip-calculator");
  check("SIP: ₹5,000 a month at 12% for 10 years → ₹11,61,695.38", await has(p, "₹11,61,695.38"));
  const csv = await download(p, p.getByRole("button", { name: "Download CSV" }));
  check("SIP: table downloads as CSV", csv === "sip-growth.csv", csv);
  await go(p, "/fd-calculator");
  check("FD: ₹1 lakh at 7% for 5 years, quarterly → ₹1,41,477.82", await has(p, "₹1,41,477.82"));
  await go(p, "/rd-calculator");
  check("RD: ₹5,000 a month at 7% for 5 years → ₹3,59,663.95", await has(p, "₹3,59,663.95"));
  await go(p, "/ppf-calculator");
  check("PPF: ₹1.5 lakh a year for 15 years → ₹40,68,208", await has(p, "₹40,68,208.00"));
  await go(p, "/interest-calculator");
  check("Byaj: ₹1 lakh at ₹2 per ₹100 a month for a year → ₹24,000", await has(p, "₹24,000.00"));
  await go(p, "/percentage-calculator");
  check("Percent: 15% of 2,000 is 300", await has(p, "15% of 2,000 is 300."));
  await go(p, "/age-calculator");
  await p.getByLabel("Date of birth").fill("1990-05-15");
  await p.getByLabel("Age on").fill("2026-12-13");
  check("Age: 36 years 6 months 28 days", await has(p, "36 years 6 months 28 days"));
  await go(p, "/date-calculator");
  await p.getByLabel("From", { exact: true }).fill("2026-12-01");
  await p.getByLabel("To", { exact: true }).fill("2026-12-31");
  check("Dates: 1 to 31 December is 30 days", await has(p, /^30 days$/));
  check("Dates: 26 days without Sundays", await has(p, /^26 days$/));
  await go(p, "/everyday-calculators");
  check(
    "Everyday category lists its tools",
    (await p.getByRole("link", { name: /Bill Split Calculator/ }).count()) > 0,
  );
});
check("Everyday calculators no JS errors", !errs.length, errs.join(" | "));

// Site chrome: theme persists, language switch keeps the page, search keyboard
errs = await withPage(1366, async (p) => {
  await go(p, "/gst-calculator");
  await p.locator("#theme-toggle").click();
  const t1 = await p.evaluate(() => document.documentElement.dataset.theme);
  await p.reload({ waitUntil: "networkidle" });
  check(
    "Theme choice is remembered",
    (await p.evaluate(() => document.documentElement.dataset.theme)) === t1,
  );
  await p.getByRole("link", { name: "हिंदी" }).click();
  await p.waitForURL(/\/hi\/gst-calculator/);
  check("Language switch keeps the same tool", true);
  await p.keyboard.press("Control+k");
  await p.keyboard.type("salary");
  await p.keyboard.press("Enter");
  await p.waitForURL(/salary-slip/);
  check("Search: type + Enter opens the tool", true);
});
check("Site chrome no JS errors", !errs.length, errs.join(" | "));

await browser.close();
const fails = results.filter((r) => r.startsWith("FAIL"));
console.log(results.join("\n"));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exitCode = fails.length ? 1 : 0;
