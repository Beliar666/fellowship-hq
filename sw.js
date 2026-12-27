const CACHE = "video-tabelle-v281";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "manifest.webmanifest", "icon-192.png"]))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const own = u.origin === location.origin;
  if (!own && u.hostname !== "cdn.jsdelivr.net" && u.hostname !== "cdnjs.cloudflare.com") return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request);
    if (hit && (!own || u.pathname.includes("/img/"))) return hit;
    try { const r = await fetch(own ? new Request(e.request.url, {cache:"no-cache"}) : e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { if (hit) return hit; throw err; }
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window", includeUncontrolled:true}).then(list => list.length ? list[0].focus() : clients.openWindow("./")));
});
const PUSH_URL = "https://ff-push.keksi0135.workers.dev";
async function showPush() {
  let due = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    due = await (await fetch(PUSH_URL + "/due", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({endpoint:sub.endpoint})})).json();
  } catch {}
  const show = (title, body, tag) => self.registration.showNotification(title, {body, tag, icon:"icon-192.png", badge:"icon-192.png"});
  if (!due.length) return show("⏰ Fellowship HQ", "Event soon", "ff-soon");
  return Promise.all(due.map(e => {
    const min = Math.max(0, Math.round((e.start - Date.now()) / 60000));
    const at = new Date(e.start).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
    return show("⏰ " + e.name, at + (min ? " · " + min + " min" : ""), e.id + "@" + e.start);
  }));
}
self.addEventListener("push", e => e.waitUntil(showPush()));
