/* Türkiye Atlası çevrimdışı çalışma (PWA). Bu dosya araclar/surum.py ile üretilir; elle değiştirmeyin (şablon: araclar/sw.sablon.js). */
const SURUM = '6f483ea534';
const ONBELLEK = 'tatlas-' + SURUM;
const ONCEDEN = ['./', 'index.html', 'manifest.webmanifest', 'js/yatay.js?v=8d028483', 'css/atlas.css?v=2cb3d28f', 'css/kilavuz.css?v=c96fa7ba', 'data/geo.js?v=1e836341', 'data/icerik.js?v=caa5fb23', 'data/tema.js?v=b7cd86df', 'data/ikon.js?v=188b91a1', 'data/zaman.js?v=20463a35', 'data/kilavuz.js?v=ec6e0f29', 'js/lib/qrcode.js?v=fbb6b69b', 'js/ayar.js?v=64244137', 'js/dil.js?v=73dae3df', 'data/komsu.js?v=b831db7a', 'js/fiziki.js?v=8eb4d047', 'js/kesit.js?v=ed8dbc00', 'js/komsu.js?v=3615fe64', 'js/sunum.js?v=8a9b51d1', 'js/zaman.js?v=ef815a48', 'js/ses.js?v=09308d12', 'js/ders.js?v=ed60e7ad', 'js/kagit.js?v=1d012e06', 'js/ogretmen.js?v=ff9823f2', 'js/yapboz.js?v=ebc0308f', 'js/canli.js?v=8b4af5e9', 'js/ikon.js?v=16bbbdb0', 'js/temel.js?v=e21cd36a', 'js/harita.js?v=966f2f9f', 'js/panel.js?v=e4dfa0e7', 'js/konu.js?v=d60f0ea2', 'js/karsilastir.js?v=17a2647c', 'js/oyun.js?v=c567b891', 'js/efekt.js?v=d18ac891', 'js/koy.js?v=92f0fe31', 'js/indir.js?v=dc4a15a2', 'js/arama.js?v=4e64d1d5', 'js/baslat.js?v=8c80ee4e', 'js/kilavuz.js?v=6c2b82a0', 'data/ses.js?v=4a7d3e66', 'data/fiziki.js?v=0194c5bc', 'data/fiziki_renk.webp?v=49384b3c', 'data/fiziki_gri.webp?v=106cfaa4', 'img/ikon.svg', 'img/ikon-192.png', 'img/ikon-512.png'];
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
