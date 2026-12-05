/* Herrenabend-App MCT – Service Worker nur für Push-Mitteilungen (kein Offline-Cache) */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "Herrenabend MCT", body: e.data ? e.data.text() : "" }; }
  const title = d.title || "Herrenabend MCT";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: d.tag || undefined,
    requireInteraction: true,
    renotify: !!d.tag,
    data: { url: d.url || "./#/push" }
  }));
});

/* Antippen öffnet die App (bestehendes Fenster bevorzugt) – Code und Vorname bleiben über localStorage erhalten */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "./#/push", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) {
        try { await c.focus(); const h = new URL(target).hash; if (h && "navigate" in c) { const u = new URL(c.url); u.hash = h; await c.navigate(u.href); } return; } catch (x) {}
      }
    }
    await self.clients.openWindow(target);
  })());
});
