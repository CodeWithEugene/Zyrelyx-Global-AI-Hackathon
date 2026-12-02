// SecondLook service worker: makes the app installable and keeps the shell usable on a flaky connection.
// API calls always go to the network; checks need live evidence.
const CACHE = "secondlook-v1";
const SHELL = ["/app", "/fonts/Manrope.ttf", "/brand/secondlook-mark.svg", "/manifest.webmanifest"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname === "/mcp") return;
  // Network first, cache as fallback, so new deploys show up at once.
  e.respondWith(
    fetch(e.request)
      .then((res) => { if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: url.pathname === "/app" }).then((r) => r || caches.match("/app"))),
  );
});
