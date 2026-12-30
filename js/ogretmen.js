/* ================= ÖĞRETMEN SEKMESİ: ders modu, çalışma kâğıdı, karekod, canlı yarışma, siteye ekleme, ayarlar ================= */
let SON_HASH = '';
const OGR_BOL = [
  ['ders', '🎓', 'Ders modu', 'Adım adım hazır anlatımlar'],
  ['kagit', '📝', 'Çalışma kâğıdı', 'A4, cevap anahtarlı'],
  ['canli', '📱', 'Canlı yarışma', 'Öğrenciler telefondan katılır'],
  ['karekod', '🔳', 'Karekod', 'Kitaplar ve panolar için'],
  ['gom', '🧩', 'Siteye ekle', 'Menüsüz harita kodu'],
  ['veri', '➕', 'Veri Ekle', 'Kendi konunuzu oluşturun'],
  ['ayar', '⚙️', 'Ayarlar', 'Hafif mod, ses, dil, tahta testi']
];
function panelOgretmen() {
  const b = S.ogr || 'ders';
  const seg = `<div class="ogrb">${OGR_BOL.map(o => `<button class="${o[0] === b ? 'on' : ''}" onclick="S.ogr='${o[0]}';panel()"><span>${o[1]}</span><b>${o[2]}</b><small>${o[3]}</small></button>`).join('')}</div>`;
  let body = '';
  if (b === 'ders') body = `<p class="sub" style="margin:0 0 10px">Ders seçin; harita her adımda kendiliğinden doğru yere gider. Akıllı tahtada <b>Sunum modu</b> ile birlikte kullanın.</p>
    <div class="list">${DERSLER.map(d => `<button class="li" onclick="dersBasla('${d.k}')"><span class="no" style="font-size:18px">${d.ik}</span><span class="nm">${esc(d.ad)}<small>${d.sinif} · ${d.adimlar.length} adım</small></span><span class="vl">▶</span></button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn alt" onclick="sunumAc()">📽️ Sunum modunu aç</button></div>`;
  else if (b === 'kagit') body = kagitPanel();
  else if (b === 'canli') body = canliPanel();
  else if (b === 'karekod') body = karekodPanel();
  else if (b === 'gom') body = gomPanel();
  else if (b === 'veri') body = veriPanel();
  else body = ayarPanel();
  shell({ over: 'Öğretmen', title: 'Öğretmen araçları', sub: 'Derste ve sınıf dışında kullanabileceğiniz hazır araçlar.', body: seg + body });
  if (b === 'canli' && CN.rol === 'ogretmen') cnOgretmenCiz();
}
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
  return `${yerel ? `<div class="uyari">⚠️ Atlas şu an internetten değil, bu cihazdaki dosyalardan açık. Karekodların telefonda açılması için site internete yüklenmeli ve <code>js/ayar.js</code> dosyasındaki <b>siteAdresi</b> doldurulmalı (ör. https://ilkokul1.com/atlas/).</div>` : ''}
    <h3>Son açtığınız görünüm</h3><div class="kkt">${qrSVG(tamAdres(cur), 120)}<div><code class="kka">${esc(tamAdres(cur))}</code><div class="row" style="margin-top:8px"><button class="btn alt" onclick="kkIndir()">⬇️ PNG indir</button><button class="btn alt" onclick="kopyala(tamAdres(gecerliGorunum()))">🔗 Bağlantıyı kopyala</button></div><p class="muted" style="margin:6px 0 0">Haritada istediğiniz konuyu açıp bu sekmeye dönün; karekod o görünümü açar.</p></div></div>
    ${AYAR.yedekAdres ? `<p class="muted" style="margin:0 0 10px">Açılmazsa yedek adres: <a href="${esc(AYAR.yedekAdres)}" target="_blank" rel="noopener">${esc(AYAR.yedekAdres.replace(/^https?:\/\/|\/$/g, ''))}</a></p>` : ''}
    <h3>Karekod sayfası (A4)</h3><p class="muted" style="margin:0 0 6px">Kitaba ya da panoya basmak için birkaç görünüm seçin.</p>
    <div class="kksec">${HAZIR_LINK().map(([h, a]) => `<label><input type="checkbox" ${KK.sec.has(h) ? 'checked' : ''} onchange="this.checked?KK.sec.add('${h}'):KK.sec.delete('${h}')"> ${esc(a)}</label>`).join('')}
    <label><input type="checkbox" ${KK.sec.has('@son') ? 'checked' : ''} onchange="this.checked?KK.sec.add('@son'):KK.sec.delete('@son')"> Son açtığım görünüm</label></div>
    <button class="btn big" onclick="kkSayfa()">🔳 Karekod sayfasını oluştur</button>`;
}
function kkIndir() {
  const s = qrSVG(tamAdres(gecerliGorunum()), 600), img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 600; c.getContext('2d').drawImage(img, 0, 0, 600, 600); c.toBlob(b => dlBlob(b, 'karekod.png')); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
function kkSayfa() {
  const ad = new Map(HAZIR_LINK()); const L = [...KK.sec].map(h => h === '@son' ? [gecerliGorunum(), 'Son açtığım görünüm'] : [h, ad.get(h)]).filter(x => x[1] !== undefined);
  if (!L.length) { toast('En az bir görünüm seçin.'); return; }
  const w = window.open('', '_blank'); if (!w) { toast('Açılır pencere engellendi.'); return; }
  w.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Türkiye Atlası karekodları</title><style>@page{size:A4;margin:12mm}body{font-family:Segoe UI,Arial,sans-serif;margin:0}.bar{background:#0f172a;color:#fff;padding:10px 16px}.bar button{font:inherit;font-weight:700;border:0;border-radius:9px;padding:8px 14px}
  .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;padding:10mm}.k{border:1.5px dashed #999;border-radius:10px;padding:5mm;text-align:center;break-inside:avoid}.k svg{width:42mm;height:42mm}.k b{display:block;font-size:15px;margin-top:2mm}.k small{display:block;font-size:9px;color:#666;word-break:break-all;margin-top:1mm}.k i{font-style:normal;font-size:11px;color:#b91c1c}@media print{.bar{display:none}.g{padding:0}}</style></head><body>
  <div class="bar"><button onclick="print()">🖨️ Yazdır</button> Türkiye Atlası · telefon kamerasıyla okutun</div><div class="g">${L.map(([h, a]) => `<div class="k">${qrSVG(tamAdres(h), 160)}<b>🗺️ ${esc(a)}</b><i>Türkiye Atlası</i><small>${esc(tamAdres(h))}</small></div>`).join('')}</div>${AYAR.yedekAdres ? `<p style="text-align:center;font-size:11px;color:#555">Karekod açılmazsa: ${esc(AYAR.yedekAdres.replace(/^https?:\/\/|\/$/g, ''))}</p>` : ''}</body></html>`);
  w.document.close();
}
function kopyala(t) { const ok = () => toast('Kopyalandı.'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => prompt('Kopyalayın:', t)); else prompt('Kopyalayın:', t); }
/* ---------- siteye ekleme (gömme) ---------- */
const GM = { panel: false, yuk: 560, gor: '@son' };
function gomKod() {
  const h = GM.gor === '@son' ? gecerliGorunum() : GM.gor;
  const u = siteAdresi() + '?gom=1' + (GM.panel ? '&panel=1' : '') + (h ? '#' + h : '');
  return `<iframe src="${u}" width="100%" height="${GM.yuk}" style="border:0;border-radius:12px;max-width:100%" loading="lazy" allowfullscreen title="Türkiye Atlası"></iframe>`;
}
function gomPanel() {
  return `<p class="sub" style="margin:0 0 10px">ilkokul1.com yazılarına ya da başka bir sayfaya yalnızca haritayı ekleyin. Üst menü gizlenir; harita seçtiğiniz konuda açılır.</p>
    <label class="f" for="gmG">Açılacak görünüm</label><select id="gmG" onchange="GM.gor=this.value;panel()"><option value="@son">Son açtığım görünüm (${esc(gecerliGorunum() || 'Siyasi harita')})</option>${HAZIR_LINK().map(([h, a]) => `<option value="${h}" ${GM.gor === h ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
    <div class="gayar" style="margin-top:10px"><div class="ayar"><label>Yan panel</label><div class="opt"><button class="${!GM.panel ? 'on' : ''}" onclick="GM.panel=false;panel()">Yalnız harita</button><button class="${GM.panel ? 'on' : ''}" onclick="GM.panel=true;panel()">Panelli</button></div></div>
    <div class="ayar"><label>Yükseklik</label><div class="opt">${[420, 560, 720].map(v => `<button class="${GM.yuk === v ? 'on' : ''}" onclick="GM.yuk=${v};panel()">${v}</button>`).join('')}</div></div></div>
    <label class="f" for="gmK">Sayfaya eklenecek kod</label><textarea id="gmK" readonly onclick="this.select()" style="height:96px;font-family:monospace;font-size:12px">${esc(gomKod())}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn" onclick="kopyala(gomKod())">📋 Kodu kopyala</button><a class="btn alt" href="${esc(gomKod().match(/src="([^"]+)"/)[1])}" target="_blank" rel="noopener">👁️ Önizle</a></div>
    <p class="muted" style="margin-top:8px">WordPress'te yazıya "Özel HTML" bloğu ekleyip kodu yapıştırın.${/^file:/.test(siteAdresi()) ? ' Kodun çalışması için site internete yüklenmeli ve js/ayar.js içindeki siteAdresi doldurulmalı.' : ''}</p>`;
}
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
function ayarPanel() {
  return `<h3 style="margin-top:0">Görünüm</h3>
    <label class="kmac"><input type="checkbox" ${HAFIF ? 'checked' : ''} onchange="hafifDegis()"> 🐢 Hafif mod (akıllı tahta ve eski bilgisayarlar için: animasyonlar kapanır, köy verisi önceden yüklenmez)</label>
    <label class="kmac"><input type="checkbox" ${SES.oku ? 'checked' : ''} onchange="okumaDegis()"> 🗣️ Oyun sorularını ve ders adımlarını sesli oku</label>
    <label class="kmac"><input type="checkbox" ${SFX.on ? 'checked' : ''} onchange="sesAyarDegis()"> 🔊 Ses efektleri (dokunma, doğa ve oyun sesleri)</label>
    <label class="sesduz"><span>Ses düzeyi</span><input type="range" min="0" max="100" step="5" value="${Math.round(SFX.duzey * 100)}" ${SFX.on ? '' : 'disabled'} aria-label="Ses düzeyi" oninput="sesDuzey(this.value)" onchange="sesDuzey(this.value,true)"></label>
    <h3>Dil / Language</h3><div class="opt">${['tr', 'en'].map(k => `<button class="${DIL.kod === k ? 'on' : ''}" onclick="dilSec('${k}')">${k === 'tr' ? '🇹🇷 Türkçe' : '🇬🇧 English'}</button>`).join('')}</div>
    <h3>Tahta testi</h3><p class="muted" style="margin:0 0 6px">Bu bilgisayarın / tahtanın özellikleri:</p>${tahtaBilgi()}
    <div class="row" style="margin-top:10px"><button class="btn alt" onclick="seslendir('Merhaba, ses denemesi.')">🔊 Ses dene</button><button class="btn alt" onclick="sunumAc()">📽️ Sunum modunu dene</button></div>
    <h3>Veri</h3><p class="muted" style="margin:0">Skor tablosu, takım adları ve kendi katmanlarınız bu tarayıcıda saklanır.</p>
    <div class="row" style="margin-top:8px"><button class="btn alt" onclick="skorSifirla()">🏆 Skor tablosunu sıfırla</button></div>`;
}
