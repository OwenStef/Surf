// Keeps the last page and forecasts on the phone for beaches with weak signal.
// The network always goes first. The saved copy is used only if there is no answer within 4 seconds, or none at all.
const NAME = 'sandbar-1', WAIT = 4000, base = new URL('./', self.location).pathname;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'icon.png'])).catch(console.error)); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  const path = u.pathname === base + 'index.html' ? base : u.pathname;
  if (path !== base && path !== base + 'icon.png' && !path.startsWith(base + 'data/')) return;
  const net = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(NAME)).put(path, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(path);
    if (!saved) return net;
    return Promise.race([net.then(r => r.ok ? r : saved, () => saved), new Promise(done => setTimeout(done, WAIT, saved))]);
  })());
});
