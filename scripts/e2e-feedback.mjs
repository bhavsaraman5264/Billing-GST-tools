// Smoke test for the feedback form with Web3Forms mocked (no real email is sent).
// Start the dev server with a dummy key first:  PUBLIC_WEB3FORMS_KEY=test-key npx astro dev
// Then: node scripts/e2e-feedback.mjs <screenshotDir>
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? ".";
const base = "http://localhost:4321";
const browser = await chromium.launch();

for (const [w, theme] of [
  [1366, "light"],
  [390, "dark"],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sent = [];
  let mode = "ok";
  await page.route("https://api.web3forms.com/submit", (route) => {
    sent.push(JSON.parse(route.request().postData() ?? "{}"));
    const ok = mode === "ok";
    return route.fulfill({
      status: ok ? 200 : 500,
      contentType: "application/json",
      body: JSON.stringify({ success: ok }),
    });
  });

  // 1) Bug from a tool page: tool preselected, message required, failure then retry.
  await page.goto(`${base}/gst-calculator`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Report a problem", exact: true }).click();
  await page.waitForURL(/feedback/);
  await page.waitForLoadState("networkidle");
  const bugTab = await page
    .getByRole("tab", { name: "Report a bug" })
    .getAttribute("aria-selected");
  const tool = await page.locator("select").first().inputValue();
  await page.getByRole("button", { name: "Send" }).click();
  const needsMessage = await page.getByText("at least 10 characters").isVisible();
  await page.getByLabel("What went wrong?").fill("Total is wrong when I pick 0.25% GST.");
  mode = "fail";
  await page.getByRole("button", { name: "Send" }).click();
  await page.getByRole("alert").waitFor();
  mode = "ok";
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByText("Thanks, message sent.").waitFor();

  // 2) Tool request: name only (details empty), with "already on the site" hint.
  await page.getByRole("button", { name: "Send another" }).click();
  await page.waitForTimeout(31_000 * 0); // cooldown is per message; bypassed below by a new page
  await page.goto(`${base}/feedback`, { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: "Request a tool" }).click();
  const noToolSelect = (await page.locator("select").count()) === 0;
  await page.getByLabel("Tool name").fill("payslip maker");
  const hint = await page.getByText("Already on the site:").isVisible();
  const hintLink = await page
    .getByRole("link", { name: /Salary Slip/ })
    .first()
    .isVisible();
  await page.getByLabel("Tool name").fill("TDS return calculator");
  await page.getByRole("button", { name: "Send" }).click();
  await page.getByText("Thanks, message sent.").waitFor();
  if (w < 800) await page.screenshot({ path: `${out}/feedback-sent-390.png` });

  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(
    w,
    theme,
    "| bug tab:",
    bugTab,
    "| tool:",
    tool,
    "| bug needs message:",
    needsMessage,
    "| request has no tool list:",
    noToolSelect,
    "| existing-tool hint:",
    hint && hintLink,
    "| subjects:",
    sent.map((s) => s.subject).join(" / "),
    "| overflow:",
    scrollW > w ? scrollW : "no",
    "| errors:",
    errors.join(" | ") || "none",
  );
  await ctx.close();
}

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto(`${base}/hi/feedback`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}/feedback-hi-390.png`, fullPage: true });
await page.goto(`${base}/feedback?type=tool&q=xyzabc`, { waitUntil: "networkidle" });
console.log("search query prefilled:", await page.getByLabel("Tool name").inputValue());
await page.goto(`${base}/hi/feedback?type=bug`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}/feedback-hi-bug-390.png`, fullPage: true });
await browser.close();
