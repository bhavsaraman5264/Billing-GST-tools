// Measures load speed on a throttled "slow 4G" connection against the production build.
// Run: npm run build && npx astro preview --port 4322   then   node scripts/perf.mjs
import { chromium } from "@playwright/test";

const base = process.env.BASE ?? "http://localhost:4322";
const pages = ["/", "/gst-calculator", "/gst-invoice-generator", "/hi/gst-invoice-generator"];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.emulateNetworkConditions", {
  offline: false,
  latency: 150, // ms
  downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1.6 Mbps
  uploadThroughput: (750 * 1024) / 8,
});
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); // budget Android phone

async function measure(path) {
  let bytes = 0;
  const onResponse = async (r) => {
    try {
      bytes += Number(r.headers()["content-length"] ?? (await r.body()).length);
    } catch {
      /* ignore */
    }
  };
  page.on("response", onResponse);
  await page.goto(base + path, { waitUntil: "load" });
  const m = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let lcp = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) lcp = e.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => {
          const nav = performance.getEntriesByType("navigation")[0];
          const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
          resolve({
            fcp: Math.round(fcp),
            lcp: Math.round(lcp),
            load: Math.round(nav.loadEventEnd),
          });
        }, 500);
      }),
  );
  page.off("response", onResponse);
  return { ...m, kb: Math.round(bytes / 1024) };
}

for (const p of pages) console.log("first ", p.padEnd(28), JSON.stringify(await measure(p)));
await page.waitForTimeout(1500); // let the service worker install and cache
for (const p of pages) console.log("repeat", p.padEnd(28), JSON.stringify(await measure(p)));

await ctx.setOffline(true);
await page.goto(base + "/gst-calculator").catch(() => {});
console.log("offline /gst-calculator title:", await page.title().catch(() => "FAILED"));
await browser.close();
