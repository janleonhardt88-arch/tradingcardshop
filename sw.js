// Network first, cache as offline fallback: players always get the newest version when online.
const CACHE = "packrat-v2";
const SHELL = ["./", "index.html", "manifest.webmanifest",
  "art/rat-192.png", "art/rat-512.png", "art/rat-180.png",
  ...["counter","chapters","faces","crest","kc","gh","sf","op","nw","fh","ad","sl","vs"].map(k => "art/"+k+".webp")
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith("http")) return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {}));
      }
      return res;
    } catch {
      const cache = await caches.open(CACHE);
      const navigation = req.mode === "navigate";
      const hit = await cache.match(req, {ignoreSearch: navigation});
      return hit || (navigation && await cache.match("./")) || Response.error();
    }
  })());
});
