// Keeps a copy of every file (the pages stay encrypted), so that the site opens without reception.
// With reception the newest files always win; the copy is used only when the network fails or stalls.
const NAME = 'hamishtala-c3b3d0218c', WAIT = 4000;
const FILES = ["./","index.html","money.html","project.html","area.html","day.html","p/index.bin","p/money.bin","p/project.bin","p/area.bin","p/day.bin","a/9735653743753b.bin","a/f52e6b85843e81.bin","a/4fa1f4c7bacd93.bin","a/7981544f82b985.bin","a/ca34fbe1a1f67a.bin","a/3ddbc030fd5d2f.bin","a/6453b5c656e42d.bin","manifest.webmanifest","vendor/qrcode.js","img/icon-192.png","img/icon-512.png","img/icon.svg","img/nav.svg","fonts/assistant-hebrew-400-normal.woff2","fonts/assistant-hebrew-600-normal.woff2","fonts/assistant-hebrew-700-normal.woff2","fonts/assistant-latin-400-normal.woff2","fonts/assistant-latin-600-normal.woff2","fonts/assistant-latin-700-normal.woff2","fonts/frank-ruhl-libre-hebrew-500-normal.woff2","fonts/frank-ruhl-libre-hebrew-700-normal.woff2","fonts/frank-ruhl-libre-latin-500-normal.woff2","fonts/frank-ruhl-libre-latin-700-normal.woff2"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {        // other sites of the same account share this storage: remove only our own old copies
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('hamishtala-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url), key = url.origin + url.pathname;
  if (e.request.method !== 'GET' || !key.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const store = await caches.open(NAME), old = () => store.match(key);
    const net = fetch(url.href, { cache: 'no-cache' }).then((r) => { if (r.ok) store.put(key, r.clone()); return r; });
    net.catch(() => {});
    try {
      const r = await Promise.race([net, new Promise((ok) => setTimeout(ok, WAIT))]);
      if (r && r.ok) return r;
      return (await old()) || net;
    } catch (err) { return (await old()) || Response.error(); }
  })());
});
