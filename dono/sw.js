// Aviso no celular do Samuel (30/11/2026): recebe o Web Push do servidor e mostra a notificação no
// alto da tela, mesmo com o app fechado. Não guarda nada em cache (a agenda é sempre ao vivo).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: "AgendaAí", corpo: e.data ? e.data.text() : "" }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.titulo || "AgendaAí", {
      body: d.corpo || "",
      tag: d.tag || "aviso",
      renotify: true,
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 800],
      icon: "icone-192.png",
      badge: "favicon-64.png",
      data: { dia: d.data || null },
    });
    // App aberto: toca o som característico e atualiza a agenda na hora.
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertas) c.postMessage({ tipo: "aviso", titulo: d.titulo, corpo: d.corpo, dia: d.data || null });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const dia = e.notification.data && e.notification.data.dia;
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (abertas.length) {
      await abertas[0].focus();
      abertas[0].postMessage({ tipo: "abrir", dia });
      return;
    }
    await self.clients.openWindow(new URL(dia ? `./?d=${dia}` : "./", self.registration.scope).href);
  })());
});
