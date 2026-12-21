/* Service worker dashboard "Aplikasi Ku".
   Hanya mengurus halaman dashboard sendiri; aplikasi lain di alamat yang sama
   (Planner, Hapalan, BukuKas, dll.) TIDAK disentuh. */
const C = "aplikasiku-v16";
const OWN = ["/", "/index.html", "/lama/", "/lama/index.html", "/manifest.webmanifest", "/ikon-192.png", "/ikon-512.png", "/ikon-maskable-512.png", "/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(OWN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("aplikasiku-") && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // GitHub API, font, dll. lewat biasa
  if (!OWN.includes(u.pathname)) return;                                  // aplikasi lain: tidak diurus
  // utamakan versi terbaru dari internet, pakai simpanan kalau offline
  e.respondWith(
    fetch(e.request, { cache: "no-store" }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(u.pathname === "/index.html" ? "/" : u.pathname, cp)); }
      return r;
    }).catch(() => caches.match(u.pathname === "/index.html" ? "/" : u.pathname, { ignoreSearch: true }))
  );
});
