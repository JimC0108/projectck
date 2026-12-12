// Offline cache for Candy Math Kingdoms. All paths are relative, so it works under /candy-math-kingdoms/.
// The build puts a hash of the game in VERSION, so a new game version replaces the old cache.
const VERSION = "376c7a8287";
const CACHE = `cmq-${VERSION}`;
const CORE = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(CORE.map((url) => cache.add(url).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("cmq-") && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});

// Show the cached copy right away, and refresh it in the background for next time.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: req.mode === "navigate" });
      const fresh = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
      if (hit) {
        fresh.catch(() => {});
        return hit;
      }
      try {
        return await fresh;
      } catch (error) {
        if (req.mode === "navigate") return (await cache.match("./index.html")) || (await cache.match("./")) || Response.error();
        throw error;
      }
    }),
  );
});
