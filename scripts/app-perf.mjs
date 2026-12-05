/**
 * Measures the phone app on an Android phone connected over USB (USB debugging on):
 *   1. cold start  - app launched from closed → home page painted
 *   2. tool switch - tap a link → new screen in place, its form works (no page load)
 *   3. PDF         - "Download PDF" on a sample invoice → PDF made → share sheet asked for
 *
 *   node scripts/app-perf.mjs [runs=5]
 *
 * Needs the debug app installed (npm run build:app, then Run in Android Studio, or
 * `gradlew installDebug` in mobile/android). The phone must stay unlocked with the screen on.
 */
import { _android as android } from "@playwright/test";

const PKG = "com.billingtools.app";
const RUNS = Number(process.argv[2] ?? 5);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const fmt = (xs) =>
  `median ${Math.round(median(xs))} ms  (runs: ${xs.map((x) => Math.round(x)).join(", ")})`;

const [device] = await android.devices();
if (!device) throw new Error("No phone found: connect it over USB with USB debugging on.");
const shell = async (cmd) => (await device.shell(cmd)).toString().trim();
console.log(`Phone: ${device.model()}, Android ${await shell("getprop ro.build.version.release")}`);

async function pageTimes(page) {
  await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length);
  return page.evaluate(() => ({
    origin: performance.timeOrigin,
    painted: performance.getEntriesByName("first-contentful-paint")[0].startTime,
  }));
}

// ---- 1. Cold start ----
const cold = [];
const firstFrame = [];
for (let i = 0; i < RUNS; i++) {
  await shell(`am force-stop ${PKG}`);
  await sleep(1500);
  const out = await shell(`date +%s%3N; am start -W -n ${PKG}/.MainActivity`);
  const launchedAt = Number(out.split("\n")[0]);
  firstFrame.push(Number(/TotalTime: (\d+)/.exec(out)?.[1] ?? NaN));
  // Attach only after the start is over: connecting the debugger while the page loads slows it
  // down. The browser keeps the paint times, so nothing is lost by reading them later.
  await sleep(6000);
  const page = await (await device.webView({ pkg: PKG })).page();
  const t = await pageTimes(page);
  cold.push(t.origin + t.painted - launchedAt);
}

// ---- 2. Tool switch: a tap on a link, handled by the app's router (no page load) ----
const page = await (await device.webView({ pkg: PKG })).page();
/** Taps a link to `path`: time until the new screen is in place, and until its form works. */
const open = (path) =>
  page.evaluate(
    (p) =>
      new Promise((resolve) => {
        const t0 = performance.now();
        let shown = 0;
        document.addEventListener("astro:after-swap", () => (shown = performance.now() - t0), {
          once: true,
        });
        document.addEventListener(
          "astro:page-load",
          () => {
            const check = () => {
              if (document.querySelector('astro-island[ssr][client="load"]'))
                return requestAnimationFrame(check);
              resolve({ shown, ready: performance.now() - t0 });
            };
            check();
          },
          { once: true },
        );
        const a = document.createElement("a");
        a.href = p;
        document.body.append(a);
        a.click();
      }),
    path,
  );
const ROUTE = [
  "/gst-invoice-generator.html",
  "/gst-calculator.html",
  "/hi/gst-invoice-generator.html",
  "/emi-calculator.html",
  "/",
];
const switches = Object.fromEntries(ROUTE.map((p) => [p, { shown: [], ready: [] }]));
for (let i = 0; i < RUNS; i++) {
  for (const path of ROUTE) {
    const t = await open(path);
    switches[path].shown.push(t.shown);
    switches[path].ready.push(t.ready);
    await sleep(400); // let the slide finish, like a person would
  }
}

// ---- 3. PDF: sample invoice → Download PDF → share sheet ----
await open("/gst-invoice-generator.html");
/** Taps the first visible button with one of these labels. */
const clickButton = (...labels) =>
  page.evaluate((texts) => {
    const b = [...document.querySelectorAll("button")].find(
      (x) => texts.includes(x.textContent?.trim() ?? "") && x.offsetParent !== null,
    );
    if (!b) throw new Error(`button "${texts.join('" / "')}" not found`);
    b.click();
  }, labels);
await clickButton("Fill sample");
await sleep(500);
// Note when the page asks the phone to write the file and to open the share sheet.
await page.evaluate(() => {
  const cap = window.Capacitor;
  const call = cap.nativePromise.bind(cap);
  window.__calls = [];
  cap.nativePromise = (plugin, method, options) => {
    window.__calls.push({ plugin, method, at: performance.now() });
    return call(plugin, method, options);
  };
});
const made = [];
const sheet = [];
for (let i = 0; i < RUNS; i++) {
  await page.evaluate(() => {
    window.__calls = [];
    window.__t0 = performance.now();
  });
  // The bar at the bottom of a phone screen says just "PDF".
  await clickButton("Download PDF", "PDF");
  await page.waitForFunction(() => window.__calls.some((c) => c.plugin === "Share"), null, {
    timeout: 30_000,
  });
  const t = await page.evaluate(() => {
    const at = (p) => window.__calls.find((c) => c.plugin === p).at - window.__t0;
    return { made: at("Filesystem"), sheet: at("Share") };
  });
  made.push(t.made);
  sheet.push(t.sheet);
  await sleep(1200);
  await shell("input keyevent KEYCODE_BACK"); // close the share sheet
  await sleep(1200);
}

console.log("\n1. App start (closed → home page painted)");
console.log(`   first frame (splash): ${fmt(firstFrame)}`);
console.log(`   home page painted:    ${fmt(cold)}`);
console.log("\n2. Tool switch (tap → new screen in place / its form works)");
for (const [path, t] of Object.entries(switches)) {
  console.log(`   ${path.padEnd(32)} shown ${fmt(t.shown)}`);
  console.log(`   ${"".padEnd(32)} ready ${fmt(t.ready)}`);
}
console.log("\n3. PDF (tap Download → …)");
console.log(`   PDF made:            ${fmt(made)}  (1st run loads the PDF engine and fonts)`);
console.log(`   share sheet opens:   ${fmt(sheet)}`);
await device.close();
