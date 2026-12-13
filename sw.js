// Service worker de Vermar: recibe el push, lo muestra y al tocarlo
// registra el clic en el backend y abre la playa. Sin caché de páginas:
// el estado del mar debe ser siempre el de ahora.
const PUSH_API = "https://vermar-push.onrender.com";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", () => { /* red siempre */ });

self.addEventListener("push", e => {
  let data = {};
  try { data = e.data.json(); } catch { data = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(data.title || "🌊 Vermar", {
    body: data.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: "vermar-alerta",
    data: { url: data.url || "/", id: data.id || null },
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const { url, id } = e.notification.data || {};
  e.waitUntil((async () => {
    if (id) {
      try {
        await fetch(PUSH_API + "/api/click", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }), keepalive: true,
        });
      } catch { /* el clic no debe bloquear abrir la playa */ }
    }
    const target = new URL(url || "/", self.location.origin).href;
    const wins = await clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = wins.find(w => w.url.startsWith(self.location.origin));
    if (open) { await open.focus(); if ("navigate" in open) await open.navigate(target); }
    else await clients.openWindow(target);
  })());
});
