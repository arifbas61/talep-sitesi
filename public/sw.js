/* birtalep: telefona anlık bildirim. Sayfaları önbelleğe almaz. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data.json(); } catch { /* boş bildirim */ }
  event.waitUntil(
    self.registration.showNotification(d.title || "birtalep", {
      body: d.text || "Yeni bir bildirimin var.",
      icon: "/simge-192.png",
      badge: "/rozet-96.png",
      data: { url: d.url || "/bildirimler" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/bildirimler", self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin + "/bildirimler";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      const c = list[0];
      if (c && "navigate" in c) {
        try { await c.focus(); return await c.navigate(url); } catch { /* yeni pencere aç */ }
      }
      return self.clients.openWindow(url);
    }),
  );
});
