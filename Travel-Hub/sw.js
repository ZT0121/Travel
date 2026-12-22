const prefix = "travel-hub:" + self.registration.scope + ":";
const cacheName = prefix + "v1-34";
const shell = [
  "./",
  "./index.html",
  "./app.js",
  "./updates.js",
  "./store.js",
  "./fields.js",
  "./preparation.js",
  "./style.css",
  "./fonts/SarasaMonoTC-Regular.woff2",
  "./fonts/SarasaMonoTC-SemiBold.woff2",
  "./supabase.js",
  "./manifest.webmanifest",
  "./icon-32.png?v=plane1",
  "./icon-192.png?v=plane1",
  "./icon-512.png?v=plane1",
];
self.addEventListener("install", (e) =>
  // Never seed a new release with the previous release's HTTP cache.
  e.waitUntil(
    caches.open(cacheName).then((cache) =>
      cache.addAll(shell.map((url) => new Request(url, { cache: "reload" }))),
    ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
const urls = new Set(
  shell.map((p) => new URL(p, self.registration.scope).href),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET" && urls.has(e.request.url))
    e.respondWith(
      caches
        .open(cacheName)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "ACTIVATE_UPDATE")
    event.waitUntil(self.skipWaiting());
});
