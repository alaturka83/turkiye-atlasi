/* Türkiye Atlası çevrimdışı çalışma (PWA). Bu dosya araclar/surum.py ile güncellenir. */
const SURUM = 'SURUM_YER';
const ONBELLEK = 'tatlas-' + SURUM;
const ONCEDEN = ['./', 'index.html', 'manifest.webmanifest' /*LISTE*/];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(ONCEDEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('tatlas-') && k !== ONBELLEK).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // köy arama vb. dış istekler doğrudan ağa gider
  if (r.mode === 'navigate') { // sayfa: önce ağ, yoksa önbellek
    e.respondWith(fetch(r).then(y => { const k = y.clone(); caches.open(ONBELLEK).then(c => c.put('index.html', k)); return y; }).catch(() => caches.match('index.html')));
    return;
  }
  // sürüm numaralı dosyalar değişmez: önce önbellek, yoksa ağdan alıp sakla (köy verisi, fiziki görsel vb.)
  e.respondWith(caches.match(r).then(v => v || fetch(r).then(y => { if (y.ok) { const k = y.clone(); caches.open(ONBELLEK).then(c => c.put(r, k)); } return y; })));
});
