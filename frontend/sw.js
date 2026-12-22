// Lets the app open without internet after the first visit.
//
// The rule that keeps phones off old versions: with a connection, the page
// always comes from the internet; the saved copy is only used when that fails
// or takes more than 4 seconds. Each deploy stamps VERSION (see pages.yml), and
// a version is saved whole or not at all, so old and new files never mix.
const VERSION = "dev";
const CACHE = `nakhlawater-${VERSION}`;
const v = (file) => `${file}?v=${VERSION}`;
const PAGES = ["./", "judges.html"];
const FILES = [
  v("style.css"), v("i18n.js"), v("model.js"), v("app.js"),
  "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js",
  "vendor/leaflet/images/layers.png", "vendor/leaflet/images/layers-2x.png",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "img/owner-reply.jpg",
];
const PAGE_WAIT_MS = 4000;

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  for (const page of PAGES) {
    const res = await fetch(page, { cache: "reload" });
    const html = await res.clone().text();
    // During a deploy the server may still send the previous page: try again on
    // the next visit instead of saving a mixed version.
    if (!res.ok || (page === "./" && !html.includes(`app.js?v=${VERSION}`))) throw new Error(`not ready: ${page}`);
    await cache.put(page, res);
  }
  await cache.addAll(FILES.map((f) => new Request(f, { cache: "reload" })));
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("nakhlawater-") && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Maps, weather and the satellite check go straight to the internet.
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") e.respondWith(page(e, url));
  else e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((hit) => hit || fetch(e.request)));
});

async function page(e, url) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(url.pathname.endsWith("judges.html") ? "judges.html" : "./");
  const live = fetch(e.request);
  if (!saved) return live;
  live.catch(() => {});   // handled below; avoids an "unhandled" warning after the timeout
  const slow = new Promise((resolve) => setTimeout(() => resolve(saved.clone()), PAGE_WAIT_MS));
  return Promise.race([live, slow]).catch(() => saved);
}
