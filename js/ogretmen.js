/* ================= ÖĞRETMEN SEKMESİ: ders modu, çalışma kâğıdı, karekod, canlı yarışma, ayarlar ================= */
let SON_HASH = '';
const OGR_BOL = [
  ['ders', '🎓', 'Ders modu', 'Adım adım hazır anlatımlar'],
  ['kagit', '📝', 'Çalışma kâğıdı', 'A4, cevap anahtarlı'],
  ['canli', '📱', 'Canlı yarışma', 'Öğrenciler telefondan katılır'],
  ['karekod', '🔳', 'Karekod', 'Kitaplar ve panolar için'],
  ['ayar', '⚙️', 'Ayarlar', 'Hafif mod, ses, dil, tahta testi']
];
function panelOgretmen() {
  const b = OGR_BOL.some(o => o[0] === S.ogr) ? S.ogr : 'ders';
  const seg = `<div class="ogrb">${OGR_BOL.map(o => `<button class="${o[0] === b ? 'on' : ''}" onclick="S.ogr='${o[0]}';panel()"><span>${o[1]}</span><b>${o[2]}</b><small>${o[3]}</small></button>`).join('')}</div>`;
  let body = '';
  if (b === 'ders') body = `<p class="sub" style="margin:0 0 10px">Ders seçin; harita her adımda kendiliğinden doğru yere gider. Akıllı tahtada <b>Sunum modu</b> ile birlikte kullanın.</p>
    <div class="list">${DERSLER.map(d => `<button class="li" onclick="dersBasla('${d.k}')"><span class="no" style="font-size:18px">${d.ik}</span><span class="nm">${esc(d.ad)}<small>${d.sinif} · ${d.adimlar.length} adım</small></span><span class="vl">▶</span></button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn alt" onclick="sunumAc()">📽️ Sunum modunu aç</button></div>`;
  else if (b === 'kagit') body = kagitPanel();
  else if (b === 'canli') body = canliPanel();
  else if (b === 'karekod') body = karekodPanel();
  else body = ayarPanel();
  shell({ over: 'Öğretmen', title: 'Öğretmen araçları', sub: 'Derste ve sınıf dışında kullanabileceğiniz hazır araçlar.', body: `<div class="sgd">${seg + body}</div>` });
  if (b === 'canli' && CN.rol === 'ogretmen') cnOgretmenCiz();
  ogrSigdir();
}
// bilgisayarda ve tahtada öğretmen araçları kaydırmadan tek ekrana sığar: taşan içerik en çok dörtte bir küçülür
function ogrSigdir() {
  const k = S.mode === 'ogretmen' && panelEl.querySelector('.pb'); if (!k) return; const ic = k.firstElementChild && k.querySelector(':scope>.sgd');
  if (ic) ic.style.zoom = ''; if (!ic || document.documentElement.classList.contains('telefon') || darMi()) return;
  for (let z = 1; z > .75 && k.scrollHeight > k.clientHeight + 1; z -= .03) ic.style.zoom = z.toFixed(2);
}
addEventListener('resize', () => { clearTimeout(ogrSigdir.t); ogrSigdir.t = setTimeout(ogrSigdir, 260); });
/* ---------- bağlantılar ---------- */
const HAZIR_LINK = () => [
  ['', 'Siyasi harita'], ['fiziki', 'Fiziki harita'], ['fiziki/dag', 'Dağlar'], ['fiziki/ova', 'Ovalar'], ['fiziki/gol', 'Göller'], ['fiziki/iklim', 'İklim tipleri'], ['fiziki/bitki', 'Bitki örtüsü'],
  ['konu/bolge', 'Coğrafi bölgeler'], ['konu/nufus', 'Nüfus'], ['konu/nufus_tarih', 'Nüfusun değişimi'], ['konu/ik_yagis', 'Yıllık yağış'], ['konu/ik_ocak', 'Ocak sıcaklığı'],
  ['konu/u_findik', 'Fındık'], ['konu/u_cay', 'Çay'], ['konu/n_t_unesco', 'UNESCO Dünya Mirası'], ['oyun/il', 'İli Bul oyunu'], ['oyun/plaka', 'Plaka Avı oyunu'], ['oyun/fdag', 'Dağ oyunu']
];
const tamAdres = h => siteAdresi() + (h ? '#' + h : '');
function gecerliGorunum() { return SON_HASH || ''; }
/* ---------- karekod ---------- */
function qrSVG(metin, boy = 160) {
  const q = qrcode(0, 'M'); q.addData(metin); q.make(); const n = q.getModuleCount(), m = 2, t = n + m * 2;
  let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${boy}" height="${boy}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const KK = { sec: new Set(['', 'fiziki', 'konu/bolge']), ozel: '', ozelAd: '' };
function karekodPanel() {
  const yerel = /^file:/.test(siteAdresi());
  const cur = gecerliGorunum();
  return `${yerel ? `<div class="uyari">⚠️ Atlas şu an internetten değil, bu cihazdaki dosyalardan açık. Karekodların telefonda açılması için site internete yüklenmeli ve <code>js/ayar.js</code> dosyasındaki <b>siteAdresi</b> doldurulmalı.</div>` : ''}<p class="sub" style="margin:0 0 10px">Haritada açtığınız sayfayı öğrencinin telefonunda açar. Karekodu tahtaya yansıtın, çalışma kâğıdına ya da panoya koyun; öğrenci kamerasıyla okutunca aynı harita karşısına gelir.</p>
    <div class="ogr2"><div><h3>Son açtığınız görünüm</h3><div class="kkt">${qrSVG(tamAdres(cur), 120)}<div><code class="kka">${esc(tamAdres(cur))}</code><div class="row" style="margin-top:8px"><button class="btn alt" onclick="kkIndir()">⬇️ PNG indir</button><button class="btn alt" onclick="kopyala(tamAdres(gecerliGorunum()))">🔗 Bağlantıyı kopyala</button></div><p class="muted" style="margin:6px 0 0">Haritada istediğiniz konuyu açıp bu sekmeye dönün; karekod o görünümü açar.</p></div></div>
    ${AYAR.yedekAdres ? `<p class="muted" style="margin:0 0 10px">Açılmazsa yedek adres: <a href="${esc(AYAR.yedekAdres)}" target="_blank" rel="noopener">${esc(AYAR.yedekAdres.replace(/^https?:\/\/|\/$/g, ''))}</a></p>` : ''}
    </div><div><h3>Karekod sayfası (A4)</h3><p class="muted" style="margin:0 0 6px">Kitaba ya da panoya basmak için birkaç görünüm seçin.</p>
    <div class="kksec">${HAZIR_LINK().map(([h, a]) => `<label><input type="checkbox" ${KK.sec.has(h) ? 'checked' : ''} onchange="this.checked?KK.sec.add('${h}'):KK.sec.delete('${h}')"> ${esc(a)}</label>`).join('')}
    <label><input type="checkbox" ${KK.sec.has('@son') ? 'checked' : ''} onchange="this.checked?KK.sec.add('@son'):KK.sec.delete('@son')"> Son açtığım görünüm</label></div>
    <button class="btn big yapis" onclick="kkSayfa()">🔳 Karekod sayfasını oluştur</button></div></div>`;
}
function kkIndir() {
  const s = qrSVG(tamAdres(gecerliGorunum()), 600), img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 600; c.getContext('2d').drawImage(img, 0, 0, 600, 600); c.toBlob(b => dlBlob(b, 'karekod.png')); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
function kkSayfa() {
  const ad = new Map(HAZIR_LINK()); const L = [...KK.sec].map(h => h === '@son' ? [gecerliGorunum(), 'Son açtığım görünüm'] : [h, ad.get(h)]).filter(x => x[1] !== undefined);
  if (!L.length) { toast('En az bir görünüm seçin.'); return; }
  sayfaAc(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Türkiye Atlası karekodları</title><style>@page{size:A4;margin:12mm}body{font-family:Segoe UI,Arial,sans-serif;margin:0}.bar{background:#0f172a;color:#fff;padding:10px 16px}.bar button{font:inherit;font-weight:700;border:0;border-radius:9px;padding:8px 14px}
  .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;padding:10mm}.k{border:1.5px dashed #999;border-radius:10px;padding:5mm;text-align:center;break-inside:avoid}.k svg{width:42mm;height:42mm}.k b{display:block;font-size:15px;margin-top:2mm}.k small{display:block;font-size:9px;color:#666;word-break:break-all;margin-top:1mm}.k i{font-style:normal;font-size:11px;color:#b91c1c}@media print{.bar{display:none}.g{padding:0}}</style></head><body>
  <div class="bar"><button onclick="print()">🖨️ Yazdır</button> Türkiye Atlası · telefon kamerasıyla okutun</div><style>.imz{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;color:#444;margin:6mm 0}.imz img{height:44px}.imz b{color:#8a5a00}</style><div class="g">${L.map(([h, a]) => `<div class="k">${qrSVG(tamAdres(h), 160)}<b>🗺️ ${esc(a)}</b><i>Türkiye Atlası</i><small>${esc(tamAdres(h))}</small></div>`).join('')}</div>${AYAR.yedekAdres ? `<p style="text-align:center;font-size:11px;color:#555">Karekod açılmazsa: ${esc(AYAR.yedekAdres.replace(/^https?:\/\/|\/$/g, ''))}</p>` : ''}${imzaHTML(tabanAdres())}</body></html>`, 'Karekod sayfası');
}
function kopyala(t) { const ok = () => toast('Kopyalandı.'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => prompt('Kopyalayın:', t)); else prompt('Kopyalayın:', t); }
/* ---------- ayarlar ve tahta testi ---------- */
function hafifDegis() { try { localStorage.setItem('tatlas_hafif', HAFIF ? '0' : '1'); } catch (e) { } location.reload(); }
function tahtaBilgi() {
  const t = navigator.maxTouchPoints || 0, c = navigator.hardwareConcurrency || '?', m = navigator.deviceMemory || '?', w = screen.width + '×' + screen.height;
  const ua = navigator.userAgent, krom = (ua.match(/Chrom(e|ium)\/(\d+)/) || [])[2], ff = (ua.match(/Firefox\/(\d+)/) || [])[1];
  const eski = (krom && +krom < 90) || (ff && +ff < 90);
  const yavas = (typeof c === 'number' && c <= 2) || (typeof m === 'number' && m <= 2);
  return `<table class="kv"><tr><td>Ekran</td><td>${w} (pencere ${innerWidth}×${innerHeight})</td></tr><tr><td>Dokunmatik</td><td>${t ? `Evet (${t} nokta${t >= 2 ? ', iki parmakla yakınlaştırma çalışır' : ''})` : 'Hayır'}</td></tr>
    <tr><td>İşlemci / bellek</td><td>${c} çekirdek · ${m === '?' ? 'bilinmiyor' : m + ' GB'}</td></tr><tr><td>Tarayıcı</td><td>${krom ? 'Chrome/Chromium ' + krom : ff ? 'Firefox ' + ff : 'Diğer'}${eski ? ' — <b style="color:#b45309">eski sürüm, güncellemeniz önerilir</b>' : ''}</td></tr>
    <tr><td>Türkçe ses</td><td>${SES.var ? (sesYok() ? 'Bulunamadı' : 'Var') : 'Desteklenmiyor'}</td></tr><tr><td>Öneri</td><td>${yavas || eski ? '<b>Hafif modu açın.</b>' : 'Normal mod uygun.'}</td></tr></table>`;
}
function surumYazi() { const t = window.SURUM_T; return t ? new Date(t * 1000).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }) : '–'; }
function ayarPanel() {
  return `<p class="sub" style="margin:0 0 12px">Bu ayarlar yalnızca bu cihazdaki tarayıcıyı etkiler; başka öğretmenlerin ekranını değiştirmez.</p><div class="ogr2"><div><h3 style="margin-top:0">Görünüm</h3>
    <label class="kmac"><input type="checkbox" ${HAFIF ? 'checked' : ''} onchange="hafifDegis()"> 🐢 Hafif mod (akıllı tahta ve eski bilgisayarlar için: animasyonlar kapanır, köy verisi önceden yüklenmez)</label>
    <label class="kmac"><input type="checkbox" ${SES.oku ? 'checked' : ''} onchange="okumaDegis()"> 🗣️ Oyun sorularını ve ders adımlarını sesli oku</label>
    <label class="kmac"><input type="checkbox" ${SFX.on ? 'checked' : ''} onchange="sesAyarDegis()"> 🔊 Ses efektleri (dokunma, doğa ve oyun sesleri)</label>
    <label class="sesduz"><span>Ses düzeyi</span><input type="range" min="0" max="100" step="5" value="${Math.round(SFX.duzey * 100)}" ${SFX.on ? '' : 'disabled'} aria-label="Ses düzeyi" oninput="sesDuzey(this.value)" onchange="sesDuzey(this.value,true)"></label>
    <h3>Dil / Language</h3><div class="opt">${['tr', 'en'].map(k => `<button class="${DIL.kod === k ? 'on' : ''}" onclick="dilSec('${k}')">${k === 'tr' ? '🇹🇷 Türkçe' : '🇬🇧 English'}</button>`).join('')}</div>
    <h3>Skorlar</h3><p class="muted" style="margin:0">Skor tablosu ve takım adları yalnızca bu tarayıcıda saklanır.</p>
    <div class="row" style="margin-top:8px"><button class="btn alt" onclick="skorSifirla()">🏆 Skor tablosunu sıfırla</button></div>
    <h3>Sürüm</h3><p class="muted" id="surumBilgi" style="margin:0">${surumYazi()}</p>${window.AtlasAndroid && AtlasAndroid.denetle ? '<div class="row" style="margin-top:8px"><button class="btn alt" onclick="AtlasAndroid.denetle(true)">🔄 Güncellemeyi denetle</button></div>' : ''}</div>
    <div><h3 style="margin-top:0">Tahta testi</h3><p class="muted" style="margin:0 0 6px">Bu bilgisayarın / tahtanın özellikleri:</p>${tahtaBilgi()}
    <div class="row" style="margin-top:10px"><button class="btn alt" onclick="seslendir('Merhaba, ses denemesi.')">🔊 Ses dene</button><button class="btn alt" onclick="sunumAc()">📽️ Sunum modunu dene</button></div></div></div>`;
}
