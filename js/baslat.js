/* Türkiye Atlası — sekmeler, yönlendirme, başlangıç (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= SEKMELER & YÖNLENDİRME ================= */
function setTabs() { document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.mode)); }
function setMode(m) {
  if (m === 'veri') { S.ogr = 'veri'; m = 'ogretmen'; } // veri ekleme öğretmen araçlarında
  if (m === 'konu') { konuPanelAc(); return; } // eski ad: konular artık siyasi haritada
  if (YB) yapbozBitir(false);
  if (!window.FIZ && (m === 'fiziki' || m === 'oyun')) { S.mode = m; setTabs(); yukleniyor(); fizYukle().then(() => setMode(m), yuklemeHata); return; }
  S.ptab = null;
  S.mode = m; if (m !== 'oyun') { S.game = null; clearInterval(S.timer); }
  S.layer = null; S.layer2 = null; S.kSec = false; S.layerSel = null; S.noktaSel = null;
  setTabs();
  if ((m === 'oyun' || m === 'fiziki') && S.view !== 'tr') { go(''); return; }
  render();
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setMode(b.dataset.t));
$('#bNames').onclick = () => { S.names = !S.names; $('#bNames').classList.toggle('on', S.names); labels(); };
$('#bSu').onclick = () => { S.su = !S.su; $('#bSu').classList.toggle('on', S.su); gSu.style.display = S.su ? '' : 'none'; labels(); };
$('#bAll').onclick = () => { S.all = !S.all; $('#bAll').classList.toggle('on', S.all); if (S.view !== 'tr') go(''); else render(); };

function go(h) { clearTimeout(hashYaz.z); if (('#' + h) === location.hash || (!h && !location.hash)) route(); else location.hash = h; }
function route() {
  hideTip();
  const h = decodeURIComponent(location.hash.slice(1)).split('/');
  if (!window.FIZ && (h[0] === 'fiziki' || h[0] === 'oyun')) { yukleniyor(); fizYukle().then(route, yuklemeHata); return; }
  const prevView = S.view, prevIl = S.il, prevIlce = S.ilce;
  if (!/^ogretmen/.test(h[0])) SON_HASH = decodeURIComponent(location.hash.slice(1));
  if (['fiziki', 'konu', 'oyun', 'veri', 'ogretmen'].includes(h[0])) { modRoute(h, prevView); return; }
  if (YB) yapbozBitir(false);
  if (h[0] === 'il' && IL[+h[1]]) {
    S.il = +h[1]; S.view = 'il'; S.ilce = null;
    if (h[2]) { const x = ILCELERI[S.il].find(z => z.a === h[2]); if (x) { S.view = 'ilce'; S.ilce = x.i; if (h[3] === 'k' && h[4]) S.koyHedef = +h[4]; if (h[3] === 'r' && h[4]) S.resmiHedef = h[4]; } }
    if (S.mode !== 'kesfet') { S.mode = 'kesfet'; S.game = null; S.layer = null; setTabs(); }
  } else { S.view = 'tr'; S.il = null; S.ilce = null; }
  if (prevView !== S.view || prevIl !== S.il || prevIlce !== S.ilce) S.ptab = null;
  render();
  if (S.view === 'tr') { if (prevView !== 'tr' || !route.done) animVB(homeBox(), route.done ? 450 : 1); }
  else if (S.view === 'ilce') { if (prevIlce !== S.ilce) { S.koy = null; S.resmi = null; S.ptab = 'kunye'; animVB(fitBox(ilceBB(S.ilce), .18), route.done ? 450 : 1); } if (S.resmiHedef != null) resmiHedefUygula(); koyYukle(S.ilce); }
  else if (S.view === 'il' || prevIl !== S.il || prevView === 'tr') animVB(fitBox(IL[S.il].bb), route.done ? 450 : 1);
  route.done = true;
}
function modRoute(h, prevView) {
  if (YB) yapbozBitir(false);
  if (h[0] === 'veri') h = ['ogretmen', 'veri']; // eski bağlantı
  S.view = 'tr'; S.il = null; S.ilce = null; S.game = null; clearInterval(S.timer);
  // #konu/... bağlantıları ve basılmış karekodlar çalışmayı sürdürür
  const m = h[0]; S.mode = m === 'konu' ? 'kesfet' : m; setTabs(); S.ptab = null; S.noktaSel = null;
  S.layer = null; S.layer2 = null; S.kSec = false; S.layerSel = null;
  let sonra = null;
  if (m === 'fiziki') {
    const k = h[1]; FZ.sel = null; FZ.il = null;
    if (k && (FZ_KAT.some(x => x[0] === k) || ['genel', 'iklim', 'bitki'].includes(k))) {
      FZ.odak = k; FZ.zemin = k === 'iklim' || k === 'bitki' ? k : 'yukselti'; if (FZ_KAT.some(x => x[0] === k)) FZ.k.add(k);
      if (h[2] && h[2].startsWith('il') && IL[+h[2].slice(2)]) { FZ.il = +h[2].slice(2); sonra = () => { highlightSel(FZ.il); animVB(fitBox(IL[FZ.il].bb, .25)); }; }
      else if (h[2] && fizListe(k)[+h[2]]) sonra = () => fizSec(k, +h[2], true);
    }
  } else if (m === 'konu') {
    allLayers(); const [k1, k2] = (h[1] || '').split('+'), L = krBul(k1); S.layer2 = L && k2 && k2 !== k1 ? krBul(k2) || null : null; if (S.layer2 && S.layer2.zaman) { const g = S.layer2; S.layer2 = L; S.layer = g; } if (!S.layer2 || S.layer2 !== L) S.layer = L || null; S.konuAc = GENIS.matches && !S.layer2; if (!L) S.ptab = 'konular';
    if (L) { S.kacik = L.kat; S.kgrp = grupOf(L.kat); if (h[2] && h[2][0] === 'n' && NOKTA[+h[2].slice(1)]) sonra = () => noktaSec(+h[2].slice(1), true); else if (h[2] && IL[+h[2]]) { S.layerSel = +h[2]; sonra = () => highlightSel(S.layerSel); } }
  } else if (m === 'oyun' && h[1] === 'yapboz') sonra = () => yapbozBasla();
  else if (m === 'oyun' && OYUNLAR[h[1]]) sonra = () => oyunBasla(h[1]);
  else if (m === 'ogretmen' && h[1]) S.ogr = h[1];
  render();
  if (prevView !== 'tr' || !route.done) animVB(homeBox(), route.done ? 450 : 1);
  route.done = true;
  if (sonra) setTimeout(sonra, route.ilk ? 0 : 60);
}
function hashYaz() {
  if (S.view !== 'tr' || !route.done) return;
  let h = '';
  if (S.mode === 'fiziki') { h = 'fiziki'; const o = FZ.odak || 'genel'; if (o !== 'genel' || FZ.sel || FZ.il) h += '/' + o; if (FZ.sel && FZ.sel.kat === o) h += '/' + FZ.sel.i; else if (FZ.il) h += '/il' + FZ.il; }
  else if (S.mode === 'kesfet') { if (S.layer) { h = 'konu/' + S.layer.id + (S.layer2 ? '+' + S.layer2.id : ''); if (S.noktaSel != null) h += '/n' + S.noktaSel; else if (S.layerSel) h += '/' + S.layerSel; } }
  else if (S.mode === 'oyun') h = 'oyun' + (S.game ? '/' + S.game.k : YB ? '/yapboz' : '');
  else if (S.mode === 'ogretmen') h = 'ogretmen' + (S.ogr ? '/' + S.ogr : '');
  if (S.mode !== 'ogretmen') SON_HASH = h;
  const yeni = location.pathname + location.search + (h ? '#' + h : '');
  if (yeni !== location.pathname + location.search + location.hash) history.replaceState(null, '', yeni);
}
function baglantiKopyala() {
  const u = AYAR.siteAdresi ? siteAdresi() + location.hash : location.href; // okul ağında da açılan ana adres
  const ok = () => toast('Bağlantı kopyalandı. Bu görünümü paylaşabilirsiniz.');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, () => prompt('Bağlantıyı kopyalayın:', u));
  else prompt('Bağlantıyı kopyalayın:', u);
}
// yazdırırken tüm Türkiye (ya da seçili il) görünsün, sonra eski görünüme dön
let VB_YAZ = null;
addEventListener('beforeprint', () => { VB_YAZ = [...VB]; setVB(S.view === 'tr' ? homeBox() : S.view === 'il' ? fitBox(IL[S.il].bb) : VB); });
addEventListener('afterprint', () => { if (VB_YAZ) setVB(VB_YAZ); VB_YAZ = null; });
function render() { document.body.dataset.v = S.view; paint(); crumb(); panel(); if (S.layerSel && S.layer && S.view === 'tr') highlightSel(S.layerSel); note(); }
function note() {
  const n = $('#note');
  n.textContent = krAktif() ? 'İki harita birlikte hareket eder. Bir ile tıklayınca iki değeri de görünür, tekrar tıklayınca il sayfası açılır.' : YB ? 'Sol alttaki parçayı sürükleyip haritadaki yerine bırakın.' : S.game ? 'Soruyu okuyun ve haritada doğru ile dokunun. Yakınlaştırmak için + düğmesini kullanabilirsiniz.'
    : S.view === 'tr' && S.layer && S.layer.tip === 'nokta' ? 'Simgelere tıklayarak ayrıntıyı görebilirsiniz.'
    : fizAktif() ? 'Bir yer şekline ya da ile dokunun. İmlecin altındaki yükselti ipucu kutusunda görünür.'
    : S.view === 'tr' && S.layer ? 'Bir ile tıklayınca değeri görünür, tekrar tıklayınca il sayfası açılır.'
    : S.view === 'tr' ? 'Haritada bir ile tıklayarak ilçelerini görebilirsiniz. Fare tekerleği ile yakınlaşıp sürükleyerek gezinebilirsiniz.'
    : S.view === 'il' ? `Haritada bir ilçeye tıklayarak o ilçenin sayfasına gidebilirsiniz. Gri iller komşu illerdir.` : 'Başka bir ilçeye tıklayarak geçiş yapabilirsiniz.';
}
kilitYaz();
addEventListener('hashchange', route);
addEventListener('resize', () => { clearTimeout(render.rt); render.rt = setTimeout(() => { if (S.view === 'tr') setVB(homeBox()); else setVB(fitBox(IL[S.il].bb)); }, 150); });
route();
if (!HAFIF) setTimeout(koyVeriYukle, 700);
// çevrimdışı kullanım (yalnızca web sunucusundan açıldığında; dosyadan açınca gerekmez)
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
if (GOMME) { const a = document.createElement('a'); a.className = 'gomlink'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Türkiye Atlası ↗'; const yaz = () => a.href = location.href.replace(/[?&](gom|panel)=1/g, '').replace(/\?&/, '?').replace(/\?(#|$)/, '$1'); yaz(); addEventListener('hashchange', yaz); $('#mapbox').appendChild(a); }
if (!HAFIF) { try { const c = navigator.hardwareConcurrency, m = navigator.deviceMemory; if (((c && c <= 2) || (m && m <= 2)) && !localStorage.getItem('tatlas_hafif_sor')) { localStorage.setItem('tatlas_hafif_sor', '1'); setTimeout(() => toast('Bu cihaz yavaş görünüyor. Öğretmen › Ayarlar bölümünden hafif modu açabilirsiniz.'), 2500); } } catch (e) { } }
