const CACHE_NAME = "pas-curieux-v3";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./assets/jldapps-logo.png",
  "./assets/monuments/eiffel.jpg",
  "./assets/monuments/strasbourg.jpg",
  "./assets/monuments/mont-saint-michel.jpg",
  "./assets/monuments/pont-du-gard.jpg",
  "./assets/monuments/colisee.jpg",
  "./assets/monuments/sagrada-familia.jpg",
  "./assets/monuments/big-ben.jpg",
  "./assets/monuments/acropole.jpg",
  "./assets/monuments/liberte.jpg",
  "./assets/monuments/taj-mahal.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
