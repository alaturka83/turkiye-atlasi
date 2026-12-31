/* Türkiye Atlası çevrimdışı çalışma (PWA). Bu dosya araclar/surum.py ile üretilir; elle değiştirmeyin (şablon: araclar/sw.sablon.js). */
const SURUM = '1f25635c64';
const ONBELLEK = 'tatlas-' + SURUM;
const ONCEDEN = ['./', 'index.html', 'manifest.webmanifest', 'js/yatay.js?v=2b42dae8', 'css/atlas.css?v=961f1217', 'css/kilavuz.css?v=7a66b4e8', 'data/geo.js?v=a9fded36', 'data/icerik.js?v=4835fa94', 'data/tema.js?v=b7cd86df', 'data/ikon.js?v=188b91a1', 'data/zaman.js?v=20463a35', 'data/kilavuz.js?v=ee577cd7', 'data/karayolu.js?v=392ddd54', 'js/lib/qrcode.js?v=fbb6b69b', 'js/ayar.js?v=3b9a8db4', 'js/dil.js?v=c8169735', 'data/komsu.js?v=b831db7a', 'js/fiziki.js?v=bfd01dbf', 'js/kesit.js?v=ed8dbc00', 'js/komsu.js?v=5aaaac7e', 'js/sunum.js?v=5b282739', 'js/zaman.js?v=ef815a48', 'js/ses.js?v=09308d12', 'js/ders.js?v=ed60e7ad', 'js/sayfa.js?v=891ca928', 'js/kagit.js?v=81c02359', 'js/ogretmen.js?v=768d034a', 'js/yapboz.js?v=ebc0308f', 'js/canli.js?v=ade4cde1', 'js/ikon.js?v=16bbbdb0', 'js/temel.js?v=818d525b', 'js/harita.js?v=59fc2337', 'js/olc.js?v=8d0b8887', 'js/panel.js?v=d149a364', 'js/konu.js?v=5bbec220', 'js/karsilastir.js?v=8a6efc27', 'js/oyun.js?v=e757c059', 'js/efekt.js?v=d18ac891', 'js/koy.js?v=99a0dc36', 'js/indir.js?v=819639bb', 'js/arama.js?v=4e64d1d5', 'js/baslat.js?v=5ad8f2b5', 'js/kilavuz.js?v=6b0c5d90', 'data/ses.js?v=4a7d3e66', 'data/fiziki.js?v=30c8906e', 'data/fiziki_renk.webp?v=49384b3c', 'data/fiziki_gri.webp?v=106cfaa4', 'img/ikon.svg', 'img/ikon-192.png', 'img/ikon-512.png'];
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
