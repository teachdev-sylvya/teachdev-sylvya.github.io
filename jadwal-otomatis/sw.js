/* Service worker Penyusun Jadwal Otomatis (/jadwal-otomatis). Hanya mengurus file halaman ini.
   Selalu ambil versi terbaru dari internet; pakai simpanan hanya kalau offline. */
const C = "jadwal-otomatis-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("jadwal-otomatis-") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !(u.pathname.startsWith("/jadwal-otomatis/")||u.pathname==="/coba/js/store.js")) return;
  e.respondWith(
    fetch(e.request, { cache: "no-store" }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
