// Saving on the device, in a real browser: nothing typed is lost when the tab closes or the
// page is hidden, a failed save is shown, backup → delete everything → restore brings data
// back, and data saved before images were stored once is moved without loss.
// Run against the dev server (http://localhost:4321) or BASE=http://localhost:4322 for preview.
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.BASE ?? "http://localhost:4321";
const INVOICE = "/gst-invoice-generator";
const PREFIX = "bt:v1:";
const LOGO =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";

const browser = await chromium.launch();
const results = [];
const check = (name, ok, info = "") =>
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`);

/** A fresh browser profile (empty storage) for each scenario. */
async function scenario(name, width, fn) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true });
  const errors = [];
  ctx.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
  try {
    await fn(ctx);
  } catch (e) {
    errors.push(`step failed: ${e.message.split("\n")[0]}`);
  }
  await ctx.close();
  check(`${name}: no JS errors`, !errors.length, errors.join(" | "));
}
/** Waits up to 5 s for an element to appear (the UI updates after async work). */
const shows = (locator) =>
  locator.waitFor({ state: "visible", timeout: 5000 }).then(
    () => true,
    () => false,
  );
const open = async (ctx, path) => {
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  return page;
};
const businessName = (page) => page.getByLabel("Business name", { exact: true });
const stored = (page, name) => page.evaluate((k) => localStorage.getItem(k), PREFIX + name);

// 1. Type, then close the tab at once (before the 0.3 s autosave): the text must survive.
await scenario("Close tab right after typing", 390, async (ctx) => {
  let page = await open(ctx, INVOICE);
  await businessName(page).fill("Ramesh Traders");
  const beforeClose = await stored(page, "draft:invoice");
  check(
    "Close tab right after typing: not saved yet when closing (so the close itself saves)",
    !beforeClose?.includes("Ramesh Traders"),
  );
  await page.close({ runBeforeUnload: true });
  page = await open(ctx, INVOICE);
  check(
    "Close tab right after typing: text is back",
    (await businessName(page).inputValue()) === "Ramesh Traders",
  );
});

// 2. Page hidden (app switch / screen lock): saved at once, before the timer.
await scenario("Page hidden", 390, async (ctx) => {
  const page = await open(ctx, INVOICE);
  await businessName(page).fill("Gupta Stores");
  check(
    "Page hidden: not saved yet before hiding",
    !(await stored(page, "draft:invoice"))?.includes("Gupta Stores"),
  );
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const draft = await stored(page, "draft:invoice");
  check("Page hidden: saved at once", !!draft && draft.includes("Gupta Stores"));
});

// 3. Storage full: the page must say "Not saved", never a silent "Saved".
await scenario("Storage full", 1280, async (ctx) => {
  const page = await open(ctx, INVOICE);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await businessName(page).fill("Full Storage Co");
  await page.waitForTimeout(600);
  check(
    "Storage full: red banner with STO-01",
    await shows(page.getByRole("alert").filter({ hasText: "STO-01" }).first()),
  );
  check(
    "Storage full: status says not saved",
    await shows(page.getByText("Not saved on this device").first()),
  );
});

// 4. Saved status, then backup → delete everything → restore.
await scenario("Backup and restore", 1280, async (ctx) => {
  let page = await open(ctx, INVOICE);
  await businessName(page).fill("Sharma Traders");
  await page.getByRole("button", { name: "Save as my business" }).click();
  await page.waitForTimeout(600);
  check("Status shows saved", await shows(page.getByText("Saved on this device").first()));
  await page.close();

  page = await open(ctx, "/my-data");
  check("Your data lists the business details", await shows(page.getByText("Business details")));
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download backup" }).first().click();
  const download = await dl;
  const file = await download.path();
  const backup = JSON.parse(readFileSync(file, "utf8"));
  check(
    "Backup file has the draft and business details",
    backup.app === "billing-tools" &&
      "draft:invoice" in backup.entries &&
      "profile" in backup.entries,
    download.suggestedFilename(),
  );
  check("Last backup date shown", await shows(page.getByText(/^Last backup: /)));

  await page.getByRole("button", { name: "Delete all data on this device" }).click();
  await page.getByRole("button", { name: "Yes, delete everything" }).click();
  check(
    "Delete everything empties the device",
    await shows(page.getByText("Nothing is saved on this device yet.")),
  );
  const left = await page.evaluate(
    (p) => Object.keys(localStorage).filter((k) => k.startsWith(p)),
    PREFIX,
  );
  check("Delete everything removes all saved items", left.length === 0, left.join(","));

  await page.locator('input[type="file"]').setInputFiles(file);
  check("Restore shows what the backup holds", await shows(page.getByText(/^Backup from /)));
  await page.getByRole("button", { name: "Restore now" }).click();
  check("Restore reports success", await shows(page.getByText(/^Restored \d+ items/)));
  await page.close();

  page = await open(ctx, INVOICE);
  check(
    "After restore the invoice is back",
    (await businessName(page).inputValue()) === "Sharma Traders",
  );
});

// 5. A wrong file is refused with STO-02 and changes nothing.
await scenario("Wrong backup file", 390, async (ctx) => {
  const page = await open(ctx, "/my-data");
  await page.locator('input[type="file"]').setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello":"world"}'),
  });
  check("Wrong file: STO-02 message", await shows(page.getByText("(STO-02)")));
});

// 6. Old data (logo inside the draft) is moved to the image store without loss.
await scenario("Old saved data", 1280, async (ctx) => {
  let page = await open(ctx, INVOICE);
  await businessName(page).fill("Old Format Traders");
  await page.waitForTimeout(600);
  await page.evaluate(
    ([p, logo]) => {
      const key = `${p}draft:invoice`;
      const draft = JSON.parse(localStorage.getItem(key));
      draft.logoDataUrl = logo; // how drafts were saved before
      localStorage.setItem(key, JSON.stringify(draft));
    },
    [PREFIX, LOGO],
  );
  await page.close();
  page = await open(ctx, INVOICE);
  await page.waitForTimeout(1500); // housekeeping runs when the page is idle
  const draft = await stored(page, "draft:invoice");
  const images = await page.evaluate(
    (p) => Object.keys(localStorage).filter((k) => k.startsWith(`${p}image:`)),
    PREFIX,
  );
  check("Old data: draft no longer holds the image", !!draft && !draft.includes("base64"));
  check("Old data: image stored once", images.length === 1, images.join(","));
  check(
    "Old data: business name kept",
    (await businessName(page).inputValue()) === "Old Format Traders",
  );
  check("Old data: logo still shown", (await page.locator(`img[src="${LOGO}"]`).count()) > 0);
});

// 7. Pages render in both languages without sideways scrolling on a phone.
await scenario("Your data page on a phone", 360, async (ctx) => {
  for (const path of ["/my-data", "/hi/my-data"]) {
    const page = await open(ctx, path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(`${path}: no sideways scroll at 360px`, overflow <= 0, `${overflow}px`);
    check(`${path}: has one H1`, (await page.locator("h1").count()) === 1);
    await page.close();
  }
});

await browser.close();
console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
