const FILES = ["/", "/images/logo.webp?v=2e64f9f2ad", "/images/icon.png?v=afad353b0f", "/images/parcels.webp?v=d3a2f98485", "/images/service-air.webp?v=1d3fa5bd46", "/images/service-express.webp?v=e06385aea4", "/images/service-sea.webp?v=6e5db4c802", "/images/service-exchange.webp?v=be06223602", "/images/service-purchasing.webp?v=dae04e46c3", "/images/service-visa.webp?v=ef071e589d"], PREFIX = "freight-costa-cargo-", CACHE = PREFIX + "c8dff4af92", PAGE = FILES[0];
const path = (u) => new URL(u, location.origin).pathname;
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
async function page(e) {
  const c = await caches.open(CACHE), hit = await c.match(PAGE);
  const fresh = fetch(PAGE).then(async (r) => { if (r.ok) await c.put(PAGE, r.clone()); return r; });
  if (!hit) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  return hit;
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { if (path(u).replace(/\/$/, "") === path(PAGE).replace(/\/$/, "")) e.respondWith(page(e)); return; }
  if (FILES.includes(u.pathname + u.search) && u.search.startsWith("?v=")) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
  }
});
