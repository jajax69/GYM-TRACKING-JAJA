const C = "muscu-v3";
const FILES = ["index.html", "manifest.webmanifest", "inter.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
// ne garde jamais une page d'erreur ou d'avertissement a la place de l'appli
const good = async (r) => { if (!r.ok) return false; if (!(r.headers.get("content-type") || "").includes("html")) return true; return (await r.clone().text()).includes("pm_log_v1"); };
self.addEventListener("install", (e) => e.waitUntil(caches.open(C).then((c) => Promise.all(FILES.map(async (f) => { const r = await fetch(f, { cache: "reload" }); if (!(await good(r))) throw new Error(f); await c.put(f, r); }))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("muscu-") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// copie locale d'abord (marche sans réseau), mise à jour en arrière-plan
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async (c) => {
    const hit = (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? await c.match("index.html") : undefined);
    const net = fetch(e.request).then(async (r) => { const copy = r.clone(); if (await good(copy)) await c.put(e.request, copy); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
