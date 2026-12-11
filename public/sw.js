const CACHE_NAME = "hilsakarya-pos-v4";
const APP_SHELL = [
  "/",
  "/pos",
  "/pos/barcodes",
  "/pos/opname",
  "/pos/shifts",
  "/logo-mark.png",
  "/pwa-icon.png",
  "/pwa-icon-192.png",
  "/pwa-icon-maskable.png",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/.well-known/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (
          res.ok &&
          (url.pathname === "/" ||
            url.pathname.startsWith("/pos") ||
            url.pathname.startsWith("/_next/static"))
        ) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match("/pos") || caches.match("/"))
      )
  );
});

