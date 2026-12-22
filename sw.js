/* Uso senza internet: prima la rete (così gli aggiornamenti si vedono subito), se manca la copia salvata. */
const NOME = 'esa-v1';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'assets/style.css', 'assets/data.js', 'assets/extra.js', 'assets/gen.js', 'assets/figure.js', 'assets/scritture.js', 'assets/lab.js', 'assets/app.js', 'assets/studio.js', 'assets/font/inter.woff2', 'assets/font/lora.woff2', 'assets/font/lora-italic.woff2', 'assets/icona.svg', 'assets/icona-192.png', 'assets/icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('esa-') && x !== NOME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(NOME).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
