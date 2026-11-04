/* Service worker: makes repeat visits instant and lets tools work offline.
 * - /_astro/* (hashed JS/CSS): cache-first. File names change on every deploy, so never stale.
 * - /fonts/*, icons: stale-while-revalidate.
 * - Pages (HTML): network-first with a 3 s timeout, falling back to the cached copy offline.
 * Nothing user-typed ever passes through here; only GET requests to this site are cached.
 */
const ASSETS = "bt-assets-v1";
const STATIC = "bt-static-v1";
const PAGES = "bt-pages-v1";
const KEEP = [ASSETS, STATIC, PAGES];
const MAX_ASSETS = 150;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.add("/"))
      .catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (!KEEP.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    cache.put(request, res.clone());
    trim(ASSETS, MAX_ASSETS);
  }
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(request);
  const fresh = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || fresh;
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000)),
    ]);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request)) || (await cache.match("/")) || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_astro/")) event.respondWith(cacheFirst(request));
  else if (
    url.pathname.startsWith("/fonts/") ||
    url.pathname.startsWith("/search/") ||
    /\.(svg|ico|png|webmanifest)$/.test(url.pathname)
  )
    event.respondWith(staleWhileRevalidate(request));
  else if (request.mode === "navigate") event.respondWith(networkFirst(request));
});
