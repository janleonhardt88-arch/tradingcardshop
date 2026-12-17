// Network first, cache as offline fallback: players always get the newest version when online.
const CACHE = "packrat-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest",
  "art/rat-192.png", "art/rat-512.png", "art/rat-180.png",
  ...["counter","chapters","faces","crest","kc","gh","sf","op","nw","fh","ad","sl","vs"].map(k => "art/"+k+".webp")
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith("http")) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === "navigate" }).then(hit => hit || (req.mode === "navigate" ? caches.match("./") : Response.error())))
  );
});
