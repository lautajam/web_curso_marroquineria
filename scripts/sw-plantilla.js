/* Service worker: red primero para páginas, caché primero para lo que no cambia. */
const CACHE = "cuero-__VERSION__";
const ARCHIVOS = __ARCHIVOS__;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.allSettled(ARCHIVOS.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  const fijo = url.pathname.startsWith("/_next/static/");
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const guardado = () => cache.match(e.request, { ignoreSearch: true, ignoreVary: true });
      if (fijo) {
        const hit = await guardado();
        if (hit) return hit;
      }
      try {
        const res = await fetch(e.request);
        if (res.ok && res.status === 200) await cache.put(url.pathname, res.clone());
        return res;
      } catch {
        return (await guardado()) ?? Response.error();
      }
    })(),
  );
});
