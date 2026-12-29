// Keeps a copy of every file (the pages stay encrypted), so that the site opens without reception.
// With reception the newest files always win; the copy is used only when the network fails or stalls.
const NAME = 'hamishtala-05bdfb2bd7', WAIT = 4000;
const FILES = ["./","index.html","money.html","project.html","area.html","day.html","p/index.bin","p/money.bin","p/project.bin","p/area.bin","p/day.bin","a/9735653743753b.bin","a/f52e6b85843e81.bin","a/456625e03e898e.bin","a/391497cb2654ed.bin","a/80c64652f163fc.bin","a/1b40cbf021736d.bin","a/05a2cf4d3ab811.bin","a/7644113af0a6b6.bin","a/4fa1f4c7bacd93.bin","a/7981544f82b985.bin","a/ca34fbe1a1f67a.bin","a/3ddbc030fd5d2f.bin","a/6453b5c656e42d.bin","a/fee9f1a5b4ccfe.bin","a/c955addc1274b6.bin","a/0dd11b8ee204fc.bin","a/dc5f32045a8d62.bin","a/cf1e9c8a5c293e.bin","a/4f7014f5260c9a.bin","a/d9d05f8d9e2875.bin","a/1fd9a7d913f60f.bin","a/fae09bcfe3ac45.bin","a/ee9c4821cb81bd.bin","a/39fe2845b508b4.bin","a/39ac2922c05c70.bin","a/ea7634adc05a62.bin","a/1183fa8ad7126b.bin","a/620e3c88371395.bin","a/8a1ce7d57c735c.bin","a/f2b4bfbf9ff167.bin","a/42bb452293edec.bin","a/533d35c35dfafa.bin","a/70d9d8013217b6.bin","a/0f718f62e26f0a.bin","a/760cfc2b36752d.bin","a/0192fb96b8577f.bin","a/61b19167ff42c7.bin","a/284a4a082f164e.bin","a/419faf77b881d9.bin","a/028eafcd0b4edd.bin","a/bcea6bc5f1f903.bin","a/34f9f4e8a76e43.bin","a/797dee9d51240d.bin","a/83387ea21deed7.bin","a/e65bd254ae15c0.bin","a/21da7dd3b2104c.bin","a/07201f31c6c120.bin","a/f29772474fdfb8.bin","manifest.webmanifest","vendor/qrcode.js","img/icon-192.png","img/icon-512.png","img/icon.svg","img/nav.svg","fonts/assistant-hebrew-400-normal.woff2","fonts/assistant-hebrew-600-normal.woff2","fonts/assistant-hebrew-700-normal.woff2","fonts/assistant-latin-400-normal.woff2","fonts/assistant-latin-600-normal.woff2","fonts/assistant-latin-700-normal.woff2","fonts/frank-ruhl-libre-hebrew-500-normal.woff2","fonts/frank-ruhl-libre-hebrew-700-normal.woff2","fonts/frank-ruhl-libre-latin-500-normal.woff2","fonts/frank-ruhl-libre-latin-700-normal.woff2"];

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
