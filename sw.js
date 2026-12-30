/* Türkiye Atlası çevrimdışı çalışma (PWA). Bu dosya araclar/surum.py ile üretilir; elle değiştirmeyin (şablon: araclar/sw.sablon.js). */
const SURUM = 'a381274d92';
const ONBELLEK = 'tatlas-' + SURUM;
const ONCEDEN = ['./', 'index.html', 'manifest.webmanifest', 'js/yatay.js?v=2b42dae8', 'css/atlas.css?v=05ed3822', 'css/kilavuz.css?v=4ad58fae', 'data/geo.js?v=1e836341', 'data/icerik.js?v=caa5fb23', 'data/tema.js?v=b7cd86df', 'data/ikon.js?v=188b91a1', 'data/zaman.js?v=20463a35', 'data/kilavuz.js?v=0f48da6b', 'js/lib/qrcode.js?v=fbb6b69b', 'js/ayar.js?v=d68983f3', 'js/dil.js?v=2cdfbd73', 'data/komsu.js?v=b831db7a', 'js/fiziki.js?v=8eb4d047', 'js/kesit.js?v=ed8dbc00', 'js/komsu.js?v=5aaaac7e', 'js/sunum.js?v=642264b1', 'js/zaman.js?v=ef815a48', 'js/ses.js?v=09308d12', 'js/ders.js?v=ed60e7ad', 'js/sayfa.js?v=093e9991', 'js/kagit.js?v=d66eab5e', 'js/ogretmen.js?v=5f8c24c9', 'js/yapboz.js?v=ebc0308f', 'js/canli.js?v=12032356', 'js/ikon.js?v=16bbbdb0', 'js/temel.js?v=818d525b', 'js/harita.js?v=ed02001e', 'js/panel.js?v=35986afb', 'js/konu.js?v=5bbec220', 'js/karsilastir.js?v=8a6efc27', 'js/oyun.js?v=17ba9fc1', 'js/efekt.js?v=d18ac891', 'js/koy.js?v=d3c114d3', 'js/indir.js?v=006f3a1d', 'js/arama.js?v=4e64d1d5', 'js/baslat.js?v=02958542', 'js/kilavuz.js?v=2bef8c57', 'data/ses.js?v=4a7d3e66', 'data/fiziki.js?v=0194c5bc', 'data/fiziki_renk.webp?v=49384b3c', 'data/fiziki_gri.webp?v=106cfaa4', 'img/ikon.svg', 'img/ikon-192.png', 'img/ikon-512.png'];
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
