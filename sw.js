/* Netz zuerst, damit Änderungen sofort ankommen; ohne Empfang aus dem Cache. */
const CACHE = "apres-ski-v1";
const FILES = ["./","index.html","extras.css","extras.js","manifest.webmanifest","icon-192.png","icon-512.png"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache:"reload"}))))
    .then(() => self.skipWaiting())
));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("apres-ski-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === "opaque") await c.put(e.request, r.clone());
      return r;
    })());
  } else if (u.origin === location.origin) {
    const net = fetch(e.request).then(async r => {
      if (r.ok && !u.search) await (await caches.open(CACHE)).put(e.request, r.clone());
      return r;
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith((async () => {
      const hit = await caches.match(e.request, {ignoreSearch:true});
      if (!hit) return net;
      /* Bei lahmem Empfang nach 3 Sekunden die gespeicherte Fassung zeigen */
      const slow = new Promise(res => setTimeout(() => res(hit), 3000));
      return Promise.race([net.catch(() => hit), slow]);
    })());
  }
});
