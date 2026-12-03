const CACHE = "secondlook-v2";
const SHARE_CACHE = "secondlook-share";
const SHELL = ["/app", "/fonts/Manrope.ttf", "/brand/secondlook-mark.svg", "/manifest.webmanifest"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== SHARE_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method === "POST" && url.origin === location.origin && url.pathname === "/app/share") {
    e.respondWith((async () => {
      try {
        const form = await e.request.formData();
        const text = ["title", "text", "url"].map((k) => form.get(k)).filter((v) => typeof v === "string" && v).join("\n");
        const file = form.get("file");
        const share = await caches.open(SHARE_CACHE);
        await share.put("/__shared/meta", new Response(JSON.stringify({ text }), { headers: { "content-type": "application/json" } }));
        if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
          await share.put("/__shared/file", new Response(file, {
            headers: { "content-type": file.type || "application/octet-stream", "x-name": encodeURIComponent(file.name || "shared") },
          }));
        } else {
          await share.delete("/__shared/file");
        }
        return Response.redirect("/app?shared=1", 303);
      } catch {
        return Response.redirect("/app", 303);
      }
    })());
    return;
  }
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname === "/mcp") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => { if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: url.pathname === "/app" }).then((r) => r || (e.request.mode === "navigate" ? caches.match("/app") : Response.error()))),
  );
});
