// Smoke test: fill sample → download PDF on a document page. node scripts/e2e-doc.mjs <outDir> [path]
import { chromium } from "@playwright/test";
const [out, path = "/gst-invoice-generator"] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [w, h, theme] of [
  [1366, 900, "light"],
  [390, 844, "dark"],
]) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    colorScheme: theme,
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("http://localhost:4321" + path, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Fill sample|नमूना/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/doc-${w}-${theme}.png`, fullPage: w > 800 });
  const dl = page.waitForEvent("download", { timeout: 20000 });
  await page
    .getByRole("button", { name: /Download PDF|^PDF$|PDF डाउनलोड/ })
    .first()
    .click();
  const file = await dl;
  await file.saveAs(`${out}/downloaded-${w}.pdf`);
  if (w < 800) {
    await page.getByRole("tab", { name: /Preview|प्रीव्यू/ }).click();
    await page.screenshot({ path: `${out}/doc-${w}-${theme}-preview.png` });
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(
    w,
    theme,
    "download:",
    file.suggestedFilename(),
    "overflow:",
    sw > w ? sw : "no",
    "errors:",
    errors.join(" | ") || "none",
  );
  await ctx.close();
}
await browser.close();
