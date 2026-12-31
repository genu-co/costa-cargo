const FILES = ["/", "/images/logo.webp?v=2e64f9f2ad", "/images/icon.png?v=afad353b0f", "/images/card-air.webp?v=283c161029", "/images/card-sea.webp?v=664e1fe234", "/images/card-battery.webp?v=251d9cab06", "/images/card-grouping.webp?v=b92c0ddcf2", "/images/card-purchasing.webp?v=7cc86ede0b", "/images/card-exchange.webp?v=05417b939e", "/images/card-visa.webp?v=4d274353d4"], PREFIX = "freight-costa-cargo-", CACHE = PREFIX + "df056d1436", PAGE = FILES[0];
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
