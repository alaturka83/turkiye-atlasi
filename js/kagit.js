/* ================= ÇALIŞMA KÂĞIDI ÜRETİCİ (A4, cevap anahtarlı) ================= */
const KG = { tur: 'il', kapsam: '', adet: 10, baslik: '', ad: true, cevap: true, sinif: '' };
const KG_TUR = [
  ['il', '📍', 'İl adları', 'Numaralı illerin adlarını yazma'],
  ['plaka', '🚗', 'İl adı ve plaka', 'Numaralı illerin adını ve plaka kodunu yazma'],
  ['bolge', '🧭', 'Coğrafi bölgeler', 'Bölge adlarını yazma ve boyama'],
  ['fiziki', '⛰️', 'Yer şekilleri', 'Dağ, ova, plato ve gölleri bulma'],
  ['komsu', '🌍', 'Komşular ve denizler', 'Komşu ülke ve deniz adlarını yazma'],
  ['urun', '🌾', 'Ürün eşleştirme', 'Ürünleri en çok üretildiği ille eşleştirme'],
  ['bos', '🗺️', 'Dilsiz harita', 'Boş il sınırları (serbest etkinlik için)'],
  ['isimli', '🏷️', 'İsimli harita', 'İl adlarıyla birlikte harita']
];
const kgKarisik = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ikHTML = e => { const b = IKON[ikKey(e)]; return b ? `<svg class="e" viewBox="0 0 32 32">${b}</svg>` : e; };
function kgHavuz() { return (KG.kapsam ? BOLGELER[KG.kapsam].il : ILS.map(x => x.p)); }
function kgSec(havuz, n) { // birbirine çok yakın illeri ayrı seçmeye çalış (numaralar üst üste binmesin)
  const S0 = kgKarisik(havuz), sec = [];
  for (const p of S0) { if (sec.length >= n) break; if (sec.every(q => Math.hypot(IL[p].l[0] - IL[q].l[0], IL[p].l[1] - IL[q].l[1]) > 6)) sec.push(p); }
  for (const p of S0) { if (sec.length >= n) break; if (!sec.includes(p)) sec.push(p); }
  return sec;
}
function kgIcerik() {
  const T = KG.tur, H = kgHavuz(), n = KG.adet;
  const isaret = [], sorular = [], cevaplar = [];
  let yonerge = '', bb = KG.kapsam ? dersBB(BOLGELER[KG.kapsam].il) : [0, 0, 390, 166], komsu = false, adlar = false, bolgeRenk = false;
  if (T === 'il' || T === 'plaka') {
    kgSec(H, n).forEach((p, i) => { isaret.push([IL[p].l[0], IL[p].l[1], i + 1]); sorular.push(T === 'il' ? '' : 'Plaka: ____'); cevaplar.push(T === 'il' ? IL[p].a : `${IL[p].a} (${plk(p)})`); });
    yonerge = T === 'il' ? 'Haritada numaralanan illerin adlarını yazınız.' : 'Haritada numaralanan illerin adlarını ve plaka kodlarını yazınız.';
  } else if (T === 'bolge') {
    bb = [0, 0, 390, 166]; bolgeRenk = 'cizgi';
    kgKarisik(Object.keys(BOLGELER)).forEach((b, i) => { const L = BOLGELER[b].il, c = L.reduce((a, p) => [a[0] + IL[p].l[0] / L.length, a[1] + IL[p].l[1] / L.length], [0, 0]); isaret.push([c[0], c[1], i + 1]); sorular.push(''); cevaplar.push(b + ' Bölgesi'); });
    yonerge = 'Numaralanan coğrafi bölgelerin adlarını yazınız. Her bölgeyi farklı bir renge boyayınız.';
  } else if (T === 'fiziki') {
    const tur = { dag: 'dağ', zirve: 'dağ / zirve', ova: 'ova', plato: 'plato', gol: 'göl' }, A = [];
    Object.keys(tur).forEach(k => FIZ[k].forEach(o => { const x = o.x !== undefined ? o.x : o.pt[Math.floor(o.pt.length / 2)][0], y = o.y !== undefined ? o.y : o.pt[Math.floor(o.pt.length / 2)][1]; if (!KG.kapsam || (o.il || []).some(p => H.includes(p))) A.push({ k, ad: o.ad, x, y }); }));
    const sec = []; for (const o of kgKarisik(A)) { if (sec.length >= n) break; if (sec.every(q => Math.hypot(o.x - q.x, o.y - q.y) > 7)) sec.push(o); }
    sec.forEach((o, i) => { isaret.push([o.x, o.y, i + 1, o.k]); sorular.push(`(${tur[o.k]})`); cevaplar.push(o.ad + (o.k === 'zirve' ? '' : '')); });
    yonerge = 'Haritada numaralanan yer şekillerinin adlarını yazınız. Parantez içinde yer şeklinin türü verilmiştir.';
  } else if (T === 'komsu') {
    bb = [-60, -30, 470, 205]; komsu = true;
    const L = KOMSU.etiket.filter(e => e[3]).map(e => ({ ad: e[0].replace(' (Azerbaycan)', ''), la: e[1], lo: e[2] })).concat(KOMSU.deniz.map(d => ({ ad: d[0].toLocaleLowerCase('tr-TR').replace(/(^|\s)\S/g, s => s.toLocaleUpperCase('tr-TR')), la: d[1], lo: d[2] })));
    kgKarisik(L).forEach((o, i) => { const [x, y] = kmXY(o.la, o.lo); isaret.push([x, y, i + 1]); sorular.push(''); cevaplar.push(o.ad); });
    yonerge = 'Numaralanan komşu ülkelerin ve denizlerin adlarını yazınız.';
  } else if (T === 'urun') {
    const U = kgKarisik(URUNLER.filter(u => !TARIM_DISI.includes(u.kat) && H.includes(u.il[0])));
    const sec = [], iller = [];
    for (const u of U) { if (sec.length >= Math.min(n, 12)) break; if (!iller.includes(u.il[0])) { sec.push(u); iller.push(u.il[0]); } }
    const sira = kgKarisik(iller); sira.forEach((p, i) => isaret.push([IL[p].l[0], IL[p].l[1], i + 1]));
    sec.forEach(u => { sorular.push(`${ikHTML(u.ik)} ${esc(u.ad)}`); cevaplar.push(`${u.ad} → ${sira.indexOf(u.il[0]) + 1} (${IL[u.il[0]].a})`); });
    yonerge = 'Her ürünü en çok üretildiği ille eşleştiriniz. Ürünün yanındaki boşluğa haritadaki numarayı yazınız.';
  } else if (T === 'bos') { yonerge = 'Öğretmeninizin yönergesine göre haritayı tamamlayınız.'; }
  else if (T === 'isimli') { adlar = true; yonerge = 'İl adlarını inceleyiniz.'; }
  return { isaret, sorular, cevaplar, yonerge, bb, komsu, adlar, bolgeRenk };
}
function kgHarita(I, cevapli) {
  const [x0, y0, x1, y1] = I.bb, pad = (x1 - x0) * .04, vb = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad], H = KG.kapsam ? BOLGELER[KG.kapsam].il : null;
  const k = vb[2] / 390, r = Math.max(2.6, 3.6 * k * (KG.kapsam ? .7 : 1)), sw = .35 * k;
  let s = `<svg viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" class="kgh">`;
  if (I.komsu && window.KOMSU) KOMSU.ulke.forEach(u => s += `<path d="${u.d}" fill="#fff" stroke="#888" stroke-width="${sw}"/>`);
  ILS.forEach(x => { const ic = !H || H.includes(x.p); s += `<path d="${x.d}" fill="${ic ? '#fff' : '#eee'}" stroke="${ic ? '#333' : '#bbb'}" stroke-width="${sw}" stroke-linejoin="round"/>`; });
  if (I.adlar) ILS.filter(x => !H || H.includes(x.p)).forEach(x => s += `<text x="${x.l[0]}" y="${x.l[1]}" font-size="${(KG.kapsam ? 3.4 : 2.6) * k}" text-anchor="middle" dominant-baseline="central" font-family="Arial" font-weight="700" fill="#222">${x.a}</text>`);
  I.isaret.forEach(([x, y, n, tur]) => {
    if (tur === 'dag' || tur === 'zirve') s += `<path d="M${x - r * .9} ${y + r * 1.6} L${x} ${y + r * .2} L${x + r * .9} ${y + r * 1.6}Z" fill="#555"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#111" stroke-width="${sw * 1.6}"/><text x="${x}" y="${y}" font-size="${r * 1.15}" text-anchor="middle" dominant-baseline="central" font-family="Arial" font-weight="800">${n}</text>`;
    if (cevapli) s += `<text x="${x + r * 1.2}" y="${y}" font-size="${r * .95}" dominant-baseline="central" font-family="Arial" font-weight="700" fill="#b91c1c">${esc(I.cevaplar[n - 1] || '')}</text>`;
  });
  return s + '</svg>';
}
function kagitHTML() {
  const T = KG_TUR.find(t => t[0] === KG.tur), I = kgIcerik();
  const baslik = esc(KG.baslik || T[2] + (KG.kapsam ? ' — ' + KG.kapsam + ' Bölgesi' : ''));
  const ust = `<div class="ust"><div class="mk">Türkiye Atlası · Çalışma Kâğıdı${KG.sinif ? ' · ' + esc(KG.sinif) : ''}</div>${KG.ad ? '<div class="ad"><span>Adı Soyadı: ____________________________</span><span>Sınıfı: ______</span><span>No: ______</span></div>' : ''}<h1>${baslik}</h1><p class="yn">${I.yonerge}</p></div>`;
  const tablo = I.sorular.length ? `<ol class="cv ${KG.tur === 'urun' ? 'urun' : ''}">${I.sorular.map((q, i) => KG.tur === 'urun' ? `<li><span>${q}</span><b>( ____ )</b></li>` : `<li>${q ? `<small>${q}</small>` : ''}<span class="cz"></span></li>`).join('')}</ol>` : '';
  const anahtar = KG.cevap && I.cevaplar.length ? `<section class="sayfa anahtar"><div class="ust"><div class="mk">Cevap anahtarı</div><h1>${baslik}</h1></div><div class="hr">${kgHarita(I, KG.tur !== 'urun')}</div><ol class="ck">${I.cevaplar.map(c => `<li>${esc(c)}</li>`).join('')}</ol></section>` : '';
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${baslik} — Çalışma Kâğıdı</title><style>
  @page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Segoe UI,Arial,sans-serif;color:#111;margin:0;background:#e5e7eb}
  .bar{position:sticky;top:0;background:#0f172a;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;z-index:2}.bar button{font:inherit;font-weight:700;border:0;border-radius:9px;padding:8px 14px;cursor:pointer}.bar .p{background:#fff;color:#0f172a}.bar span{opacity:.8;font-size:13px}
  .sayfa{background:#fff;width:210mm;min-height:297mm;margin:14px auto;padding:12mm;box-shadow:0 2px 12px rgba(0,0,0,.15)}
  .mk{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#555;font-weight:700}.ad{display:flex;justify-content:space-between;font-size:13px;margin:8px 0 4px}
  h1{font-size:22px;margin:8px 0 4px}.yn{margin:0 0 8px;font-size:14px}.hr{border:1.5px solid #333;border-radius:8px;padding:4px;margin:6px 0 10px}.kgh{width:100%;height:auto;display:block}
  ol.cv{columns:2;column-gap:12mm;margin:0;padding-left:22px;font-size:15px}ol.cv li{break-inside:avoid;padding:7px 0 3px}ol.cv li .cz{display:inline-block;width:78%;border-bottom:1.5px dotted #333;height:18px;vertical-align:bottom}ol.cv li small{display:block;color:#444;font-size:12px}
  ol.cv.urun li{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ddd}ol.cv.urun li b{font-weight:600}
  svg.e{width:1.2em;height:1.2em;vertical-align:-.25em}ol.ck{columns:2;font-size:14px}ol.ck li{padding:3px 0}
  .alt{font-size:10px;color:#666;margin-top:8px}
  @media print{body{background:#fff}.bar{display:none}.sayfa{margin:0;box-shadow:none;width:auto;min-height:0;padding:0}.anahtar{page-break-before:always}}
  </style></head><body><div class="bar"><button class="p" onclick="print()">🖨️ Yazdır / PDF olarak kaydet</button><span>Yazdırma penceresinde "PDF olarak kaydet" seçerek dosya olarak da alabilirsiniz.${KG.cevap ? ' Cevap anahtarı ikinci sayfadadır.' : ''}</span></div>
  <section class="sayfa">${ust}<div class="hr">${kgHarita(I, false)}</div>${tablo}<div class="alt">Türkiye Atlası · ilkokul1.com</div></section>${anahtar}</body></html>`;
}
function kagitAc() {
  const uret = () => {
    const w = window.open('', '_blank'); if (!w) { toast('Açılır pencere engellendi. Tarayıcıda açılır pencerelere izin verin.'); return; }
    w.document.open(); w.document.write(kagitHTML()); w.document.close();
  };
  if (KG.tur === 'fiziki' && !window.FIZ) fizYukle().then(uret); else uret();
}
function kagitPanel() {
  const opt = (k, v, ad) => `<button class="${KG[k] === v ? 'on' : ''}" onclick="KG.${k}=${typeof v === 'string' ? `'${v}'` : v};panel()">${ad}</button>`;
  return `<p class="sub" style="margin:0 0 10px">Bir etkinlik türü seçin; her basışta sorular yeniden karışır. Sayfa A4 olarak açılır, yazdırabilir ya da PDF olarak kaydedebilirsiniz.</p>
    <div class="kgtur">${KG_TUR.map(t => `<button class="${KG.tur === t[0] ? 'on' : ''}" onclick="KG.tur='${t[0]}';panel()"><span>${t[1]}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join('')}</div>
    <div class="gayar">
      ${['bolge', 'komsu'].includes(KG.tur) ? '' : `<div class="ayar"><label for="kgK">Kapsam</label><select id="kgK" onchange="KG.kapsam=this.value;panel()"><option value="">Tüm Türkiye</option>${Object.keys(BOLGELER).map(b => `<option ${KG.kapsam === b ? 'selected' : ''} value="${b}">${b} Bölgesi</option>`).join('')}</select></div>`}
      ${['il', 'plaka', 'fiziki', 'urun'].includes(KG.tur) ? `<div class="ayar"><label>Soru sayısı</label><div class="opt">${opt('adet', 6, '6')}${opt('adet', 10, '10')}${opt('adet', 15, '15')}${opt('adet', 20, '20')}</div></div>` : ''}
    </div>
    <label class="f" for="kgB">Başlık (isteğe bağlı)</label><input type="text" id="kgB" value="${esc(KG.baslik)}" placeholder="ör. Karadeniz Bölgesi illeri" oninput="KG.baslik=this.value">
    <label class="f" for="kgS">Sınıf / ders (isteğe bağlı)</label><input type="text" id="kgS" value="${esc(KG.sinif)}" placeholder="ör. 4-A · Sosyal Bilgiler" oninput="KG.sinif=this.value">
    <label class="kmac"><input type="checkbox" ${KG.ad ? 'checked' : ''} onchange="KG.ad=this.checked"> Ad, sınıf ve numara satırı</label>
    <label class="kmac"><input type="checkbox" ${KG.cevap ? 'checked' : ''} onchange="KG.cevap=this.checked"> Cevap anahtarını ikinci sayfaya ekle</label>
    <button class="btn big" onclick="kagitAc()">📝 Çalışma kâğıdını oluştur</button>`;
}
