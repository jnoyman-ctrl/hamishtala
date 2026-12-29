// Keeps a copy of every file (the pages stay encrypted), so that the site opens without reception.
// With reception the newest files always win; the copy is used only when the network fails or stalls.
const NAME = 'hamishtala-8959327d6f', WAIT = 4000;
const FILES = ["./","index.html","money.html","project.html","area.html","day.html","p/index.bin","p/money.bin","p/project.bin","p/area.bin","p/day.bin","a/9735653743753b.bin","a/f52e6b85843e81.bin","a/456625e03e898e.bin","a/391497cb2654ed.bin","a/80c64652f163fc.bin","a/1b40cbf021736d.bin","a/05a2cf4d3ab811.bin","a/7644113af0a6b6.bin","a/4fa1f4c7bacd93.bin","a/7981544f82b985.bin","a/ca34fbe1a1f67a.bin","a/3ddbc030fd5d2f.bin","a/6453b5c656e42d.bin","a/f7867b877abde3.bin","a/22f69a407f862a.bin","a/51005917d667bd.bin","a/818cb5cdbe7985.bin","a/bf7623140fb088.bin","a/08ea3409f41da6.bin","a/c21d43e9212694.bin","a/174ca2a89572a7.bin","a/d390ea224030cb.bin","a/d841c587048086.bin","a/7ce484656a1339.bin","a/c83c06d5b3e443.bin","a/d910b84b082fbb.bin","a/1cd9e3e02857c2.bin","a/b519ae372f081e.bin","a/68180ec934f348.bin","a/58b90f5511b50e.bin","a/eed5a2c036d80f.bin","a/b6b4b6b8487a36.bin","a/83d6361df9cd16.bin","a/659adf58cd1d67.bin","manifest.webmanifest","vendor/qrcode.js","img/icon-192.png","img/icon-512.png","img/icon.svg","img/nav.svg","fonts/assistant-hebrew-400-normal.woff2","fonts/assistant-hebrew-600-normal.woff2","fonts/assistant-hebrew-700-normal.woff2","fonts/assistant-latin-400-normal.woff2","fonts/assistant-latin-600-normal.woff2","fonts/assistant-latin-700-normal.woff2","fonts/frank-ruhl-libre-hebrew-500-normal.woff2","fonts/frank-ruhl-libre-hebrew-700-normal.woff2","fonts/frank-ruhl-libre-latin-500-normal.woff2","fonts/frank-ruhl-libre-latin-700-normal.woff2"];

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
