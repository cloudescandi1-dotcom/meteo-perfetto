// Tiene in memoria la pagina, così l'app si apre anche senza rete.
// I dati meteo passano sempre dalla rete: se manca, la pagina usa l'ultimo salvataggio.
const CACHE = "meteo-perfetto-v8";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon.svg", "privacy.html", "icon-192.png", "icon-512.png",
  "lib/leaflet/leaflet.css", "lib/leaflet/leaflet.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter((k) => k.startsWith("meteo-perfetto-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const shell = url.origin === location.origin;
  if (e.request.method !== "GET" || !shell) return;
  // Prima la rete (versione aggiornata), poi la copia salvata
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: "window"}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow("./")));
});
