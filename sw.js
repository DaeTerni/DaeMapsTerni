const CACHE = "dae-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-180.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const attesa = ms => new Promise((_, no) => setTimeout(no, ms));
self.addEventListener("fetch", e => {
  const r = e.request;
  if(r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    Promise.race([fetch(r), attesa(4000)])
      .then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match("./index.html")).then(m => m || fetch(r)))
  );
});
