/* Offline cache for the cloning reaction calculator.

   The app is one HTML file, so this keeps a copy of it — plus the fonts and the
   spreadsheet reader it borrows from the web — in the browser's cache. After the
   first visit the installed app opens with no connection at all.

   The page itself is fetched from the network first, so an updated version lands
   as soon as it is uploaded; the cached copy is only the fallback. Everything else
   is served from the cache and refreshed quietly in the background.

   Bump CACHE when the cached set changes; old caches are cleared on activation. */

const CACHE = "cloning-calc-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    /* one missing file must not sink the whole install */
    await Promise.all(CORE.map(u => c.add(new Request(u, {cache:"reload"})).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const isPage = req =>
  req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  /* the page: newest wins, cache covers the times there is no network */
  if (isPage(req)){
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(CACHE);
        c.put("./index.html", fresh.clone()).catch(() => {});
        return fresh;
      } catch (err) {
        return (await caches.match(req)) || (await caches.match("./index.html")) ||
               new Response("Offline, and no copy stored yet.", {status:503, headers:{"Content-Type":"text/plain"}});
      }
    })());
    return;
  }

  /* everything else, fonts and the .xlsx reader included: cache first, then top up */
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque"))
        caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
      return res;
    }).catch(() => null);
    return hit || (await net) ||
      new Response("", {status:504, statusText:"Offline"});
  })());
});
