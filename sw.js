// Keeps a copy of every file (the pages stay encrypted), so that the site opens without reception.
// With reception the newest files always win; the copy is used only when the network fails or stalls.
const NAME = 'hamishtala-50214ccf8f', WAIT = 4000;
const FILES = ["./","index.html","money.html","project.html","area.html","day.html","p/index.bin","p/money.bin","p/project.bin","p/area.bin","p/day.bin","a/2dca844e14b00b.bin","a/2e9f23fc45df5a.bin","a/0c8ad0e375812e.bin","a/5e0ac3f3ff0833.bin","a/8b91d7497b8e7f.bin","a/b57dbd1ecdcb6f.bin","a/f452074e582ac8.bin","a/589ed1641b7eae.bin","a/4162386f4edd61.bin","a/7a4e8f0f3797be.bin","a/ad5a2c0a923957.bin","a/3d4767ced5f2c7.bin","a/4d7021b073bf00.bin","a/139770b0a49bad.bin","a/690a98808d4582.bin","a/fe1f65193f8995.bin","a/71a94876469b77.bin","a/45ba1b01d8d6fe.bin","a/3e8f81fbf70fae.bin","a/e6bdd3451bba93.bin","a/6ee74c7f87b541.bin","a/441e7fa055ca34.bin","a/5edd05f80226e2.bin","a/42cd473d396825.bin","a/7aeff9789b1a18.bin","a/c66a0c5fbb478a.bin","a/cd6845c3ea1653.bin","a/20aef5c915810e.bin","a/58d2f8cfe2c731.bin","a/2b0da6cc232ada.bin","a/ea9ee1b1a1e7d6.bin","a/bd3a0ada546e9b.bin","a/80c106ee3cda31.bin","a/023a382d97aa2c.bin","a/a2f560c3106675.bin","a/5b87bc21ca1946.bin","a/2749d562eb650b.bin","a/5759c204f5fed3.bin","a/129c9a4356009c.bin","a/ca78b3f69a21e8.bin","a/042e29a0b87c15.bin","a/f9b2e9d9eb55e9.bin","a/d35e8d7c28bc92.bin","a/559092b5eeebfb.bin","a/e5497c87767264.bin","a/4d33029ffd67c4.bin","a/18b8005fffa063.bin","a/ae0a3e4b6b7b31.bin","manifest.webmanifest","vendor/qrcode.js","img/icon-192.png","img/icon-512.png","img/icon.svg","img/nav.svg","fonts/assistant-hebrew-400-normal.woff2","fonts/assistant-hebrew-600-normal.woff2","fonts/assistant-hebrew-700-normal.woff2","fonts/assistant-latin-400-normal.woff2","fonts/assistant-latin-600-normal.woff2","fonts/assistant-latin-700-normal.woff2","fonts/frank-ruhl-libre-hebrew-500-normal.woff2","fonts/frank-ruhl-libre-hebrew-700-normal.woff2","fonts/frank-ruhl-libre-latin-500-normal.woff2","fonts/frank-ruhl-libre-latin-700-normal.woff2"];

const LASTING = /\/a\/[0-9a-f]+\.bin$/;          // pictures and rooms: a new content always gets a new name, so a copy from the previous version is as good

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(NAME), fresh = [];
    for (const f of FILES) { const u = new URL(f, self.registration.scope).href, had = LASTING.test(u) && await caches.match(u); if (had) await c.put(u, had); else fresh.push(new Request(f, { cache: 'no-cache' })); }
    await c.addAll(fresh); await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {        // other sites of the same account share this storage: remove only our own old copies
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('hamishtala-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url), key = url.origin + url.pathname;
  if (e.request.method !== 'GET' || !key.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const store = await caches.open(NAME), old = () => store.match(key);
    if (LASTING.test(key)) { const o = await old(); if (o) return o; }
    const net = fetch(url.href, { cache: 'no-cache' }).then((r) => { if (r.ok) store.put(key, r.clone()); return r; });
    net.catch(() => {});
    try {
      const r = await Promise.race([net, new Promise((ok) => setTimeout(ok, WAIT))]);
      if (r && r.ok) return r;
      return (await old()) || net;
    } catch (err) { return (await old()) || Response.error(); }
  })());
});
