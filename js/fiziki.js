/* ================= FİZİKİ HARİTA MODU =================
   Zemin: renkli yükselti basamakları + gölgeli kabartma (data/fiziki_renk.webp),
   iklim ve bitki örtüsü için gri kabartma (data/fiziki_gri.webp) üzerine ilçe renkleri.
   Katmanlar: sıradağlar, zirveler, ovalar, platolar, göller (oluşum türü), akarsular, kıyı şekilleri, fay hatları. */
const FZ_RESIM = [-70, -80, 530, 325];
const FZ = { zemin: 'yukselti', k: new Set(['dag', 'zirve', 'ova', 'plato', 'gol', 'nehir', 'kiyi']), sel: null, il: null, q: '' };
const FZ_KAT = [
  ['dag', 'Sıradağlar', '🏔️'], ['zirve', 'Zirveler', '🔺'], ['ova', 'Ovalar', '🌾'], ['plato', 'Platolar', '🟫'],
  ['gol', 'Göller', '🌊'], ['nehir', 'Akarsular', '💧'], ['kiyi', 'Kıyı şekilleri', '🏖️'], ['fay', 'Fay hatları', '⚠️']
];
const FZ_YUK = [[4000, '#7c3f2a', '4000 m üstü'], [3000, '#a9603a', '3000–4000 m'], [2000, '#d08a49', '2000–3000 m'], [1500, '#e8b766', '1500–2000 m'], [1000, '#f0dd8e', '1000–1500 m'], [500, '#c9d98a', '500–1000 m'], [200, '#86bd5e', '200–500 m'], [0, '#4e9a4a', '0–200 m']];
const FZ_DERIN = [['#cfe9f8', '0–50 m'], ['#b3dbf2', '50–200 m'], ['#8ec3e6', '200–1000 m'], ['#6aa9d8', '1000–2000 m'], ['#4f90c8', '2000 m üstü']];
const FZ_IKLIM = [
  ['#2e8b57', 'Her mevsim yağışlı; yazlar serin, kışlar ılık geçer.'],
  ['#e67e22', 'Yazlar sıcak ve kurak, kışlar ılık ve yağışlı geçer.'],
  ['#3498db', 'Karadeniz, Akdeniz ve karasal iklim arasında geçiş özelliği gösterir.'],
  ['#d4ac0d', 'Yazlar sıcak ve kurak, kışlar soğuk ve kar yağışlı geçer.']
];
const FZ_BITKI = [
  ['#1e7838', 'Bol yağış alan yerlerde görülen ağaç toplulukları.'],
  ['#a8bc3c', 'Akdeniz ikliminde kısa boylu, her mevsim yeşil çalılar (zeytin, defne, mersin).'],
  ['#5aa078', 'Orman ve makinin bir arada görüldüğü geçiş alanları.'],
  ['#dcc678', 'Yazın kuruyan otlardan oluşan, ağaçsız geniş alanlar.'],
  ['#9678c8', 'Yüksek dağlarda yazın yeşeren gür otlaklar (dağ çayırı).']
];
const FZ_GOL = {
  'Tektonik': ['#7c3aed', 'Yer kabuğu hareketleriyle oluşan çukurlara suların dolmasıyla oluşur.'],
  'Volkanik set': ['#dc2626', 'Lav akıntılarının bir vadinin önünü kapatmasıyla oluşur.'],
  'Krater': ['#ea580c', 'Sönmüş yanardağların ağzında (krater) suların birikmesiyle oluşur.'],
  'Karstik': ['#0891b2', 'Kalkerli kayaçların suda erimesiyle oluşan çukurlarda oluşur.'],
  'Heyelan set': ['#65a30d', 'Toprak kaymasının bir akarsu vadisinin önünü kapatmasıyla oluşur.'],
  'Alüvyal set': ['#ca8a04', 'Akarsuların taşıdığı alüvyonların bir vadinin önünü kapatmasıyla oluşur.'],
  'Kıyı set': ['#2563eb', 'Kıyıda biriken kum ve çakılların bir koyun önünü kapatmasıyla oluşur (lagün).'],
  'Baraj': ['#64748b', 'Akarsuların önüne baraj yapılarak oluşturulan yapay göllerdir.']
};
const FZ_TUR = {
  dag: ['Sıradağ', 'Aynı yönde uzanan dağların oluşturduğu dağ sırasıdır.'],
  zirve: ['Zirve', 'Bir dağın en yüksek noktasıdır.'],
  ova: ['Ova', 'Çevresine göre alçakta kalan, geniş ve düz yer şeklidir.'],
  plato: ['Plato', 'Akarsularla derin yarılmış, yüksekte kalan geniş düzlüktür.'],
  nehir: ['Akarsu', 'Kaynağından denize ya da bir göle doğru akan sudur.'],
  fay: ['Fay hattı', 'Yer kabuğundaki kırık hatlarıdır. Depremler çoğunlukla bu hatlar boyunca olur.'],
  'Körfez': 'Denizin karaya doğru sokulduğu geniş girintidir.',
  'Yarımada': 'Üç tarafı denizle çevrili kara parçasıdır.',
  'Burun': 'Karanın denize doğru sivri biçimde uzandığı yerdir.',
  'Boğaz': 'İki denizi birbirine bağlayan dar su yoludur.',
  'Delta': 'Akarsuyun denize döküldüğü yerde biriktirdiği alüvyonlarla oluşan üçgen biçimli ovadır.'
};
const FZ_KIYI_IK = { 'Körfez': '🌊', 'Yarımada': '🏝️', 'Burun': '📍', 'Boğaz': '⛴️', 'Delta': '🔺' };
const fizAktif = () => S.mode === 'fiziki' && S.view === 'tr' && !S.game;
function fizIk(kat, o) { return kat === 'kiyi' ? (FZ_KIYI_IK[o.t] || '🏖️') : kat === 'gol' ? '🌊' : (FZ_KAT.find(k => k[0] === kat) || [])[2] || '📍'; }
function fizNehirler() { return GEO.su.map((r, i) => ({ ...r, i })).filter(r => r.a && r.L >= 2); }
function fizListe(kat) { return kat === 'nehir' ? fizNehirler().map(r => ({ ad: r.a, il: [], ri: r.i, L: r.L })) : FIZ[kat]; }
let FZ_GRID = null;
const fizSurum = f => f + (window.SURUM && SURUM[f] ? '?v=' + SURUM[f] : '');
/* fiziki veri (≈250 KB) yalnızca gerektiğinde yüklenir: Fiziki Harita, Oyunlar ya da arama */
let FIZ_SOZ = null;
function fizYukle() {
  if (window.FIZ) return Promise.resolve();
  if (!FIZ_SOZ) FIZ_SOZ = new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = fizSurum('data/fiziki.js');
    sc.onload = () => { ARAMA_EK = null; ok(); }; sc.onerror = () => { FIZ_SOZ = null; sc.remove(); no(); };
    document.head.appendChild(sc);
  });
  return FIZ_SOZ;
}
function fizYuk(x, y) {
  if (!FZ_GRID) { const b = atob(FIZ.izgara), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); FZ_GRID = new Int16Array(u.buffer); }
  const [fx, fy, w, h] = FIZ.cerceve, gx = Math.floor(x - fx), gy = Math.floor(y - fy);
  if (gx < 0 || gy < 0 || gx >= w || gy >= h) return null;
  return FZ_GRID[gy * w + gx];
}
function fizTurkiyeOrt() { let a = 0, b = 0; ILS.forEach(x => { a += FIZ.il[x.p].ort * x.km; b += x.km; }); return Math.round(a / b); }

/* ---------- çizim ---------- */
let FZ_CIZILI = '';
function fizPaint() {
  const zz = $('#gFizZ'), gf = $('#gFiz');
  svg.classList.toggle('fiz', fizAktif()); document.body.classList.toggle('fizaktif', fizAktif());
  if (!fizAktif() && KS.acik) kesitKapat();
  if (!fizAktif()) { if (FZ_CIZILI) { zz.innerHTML = ''; gf.innerHTML = ''; FZ_CIZILI = ''; } return; }
  const imza = FZ.zemin + '|' + [...FZ.k].join(',') + '|' + FZ_KAT.map(x => x[0]).filter(k => !FZ.k.has(k) && fizGor(k)).join(',');
  if (FZ_CIZILI !== imza) { fizZemin(); fizKatmanlar(); FZ_CIZILI = imza; }
  fizIsaretle();
}
function fizZemin() {
  const zz = $('#gFizZ'); zz.innerHTML = '';
  const [fx, fy, w, h] = FZ_RESIM;
  zz.appendChild(el('image', { href: fizSurum(FZ.zemin === 'yukselti' ? 'data/fiziki_renk.webp' : 'data/fiziki_gri.webp'), x: fx, y: fy, width: w, height: h, preserveAspectRatio: 'none' }));
  if (FZ.zemin === 'yukselti') return;
  const j = FZ.zemin === 'iklim' ? 2 : 3, R = FZ.zemin === 'iklim' ? FZ_IKLIM : FZ_BITKI, f = document.createDocumentFragment();
  ILCE.forEach((z, i) => { const v = FIZ.ilce[i]; if (!v) return; f.appendChild(el('path', { d: z.d, class: 'fzt', fill: R[v[j]][0], 'data-i': i })); });
  zz.appendChild(f);
}
function fizKatmanlar() {
  const g = $('#gFiz'); g.innerHTML = '';
  const f = document.createDocumentFragment(), defs = el('defs'); f.appendChild(defs);
  const uzat = (a, b, t) => [a[0] + (a[0] - b[0]) * t, a[1] + (a[1] - b[1]) * t];
  const yol = (id, pts) => { let P = pts; if (P[0][0] > P[P.length - 1][0]) P = [...P].reverse(); const n = P.length; P = [uzat(P[0], P[1], n === 2 ? 1.2 : .6), ...P, uzat(P[n - 1], P[n - 2], n === 2 ? 1.2 : .6)]; defs.appendChild(el('path', { id, d: 'M' + P.map(p => p.join(' ')).join(' L') })); };
  const yazi = (cls, kat, i, x, y, txt, k, ek = {}) => { const t = el('text', { class: 'fz ' + cls, 'data-f': kat + ':' + i, 'data-k': k, x, y, ...ek }, txt); f.appendChild(t); return t; };
  if (fizGor('fay')) FIZ.fay.forEach((o, i) => {
    f.appendChild(el('path', { class: 'fzfay', d: 'M' + o.pt.map(p => p.join(' ')).join(' L'), 'data-f': 'fay:' + i }));
    yol('fzf' + i, o.pt);
    const t = el('text', { class: 'fz fay', 'data-f': 'fay:' + i, 'data-k': .95, dy: '-0.45em' }); const tp = el('textPath', { href: '#fzf' + i, startOffset: '50%', 'text-anchor': 'middle' }, o.ad); t.appendChild(tp); f.appendChild(t);
  });
  if (fizGor('nehir')) fizNehirler().forEach((r, j) => {
    const t = el('text', { class: 'fz nehir', 'data-f': 'nehir:' + j, 'data-k': .9, 'data-ri': r.i, 'text-anchor': 'middle' }, r.a); f.appendChild(t);
  });
  if (fizGor('dag')) FIZ.dag.forEach((o, i) => {
    yol('fzd' + i, o.pt);
    const t = el('text', { class: 'fz dag', 'data-f': 'dag:' + i, 'data-k': 1.05 }); t.appendChild(el('textPath', { href: '#fzd' + i, startOffset: '50%', 'text-anchor': 'middle' }, o.ad.toLocaleUpperCase('tr-TR'))); f.appendChild(t);
  });
  if (fizGor('plato')) FIZ.plato.forEach((o, i) => yazi('plato', 'plato', i, o.x, o.y, o.ad, .95, { 'text-anchor': 'middle' }));
  if (fizGor('ova')) FIZ.ova.forEach((o, i) => yazi('ova', 'ova', i, o.x, o.y, o.ad, 1.0, { 'text-anchor': 'middle' }));
  if (fizGor('kiyi')) FIZ.kiyi.forEach((o, i) => {
    if (o.t === 'Burun') f.appendChild(el('circle', { class: 'fzdot', cx: o.x, cy: o.y, 'data-f': 'kiyi:' + i, 'data-r': .28, fill: '#0f172a' }));
    yazi('kiyi' + (o.t === 'Yarımada' || o.t === 'Burun' ? ' kara' : ''), 'kiyi', i, o.x, o.y, o.ad, .9, { 'text-anchor': o.t === 'Burun' ? 'start' : 'middle', 'data-dx': o.t === 'Burun' ? .5 : 0 });
  });
  if (fizGor('gol')) FIZ.gol.forEach((o, i) => {
    f.appendChild(el('circle', { class: 'fzdot', cx: o.x, cy: o.y, 'data-f': 'gol:' + i, 'data-r': .42, fill: FZ_GOL[o.t][0] }));
    yazi('golad', 'gol', i, o.x, o.y, o.ad, .85, { fill: FZ_GOL[o.t][0], 'data-dx': .7 });
  });
  if (fizGor('zirve')) FIZ.zirve.forEach((o, i) => {
    yazi('zt', 'zirve', i, o.x, o.y, '▲', 1.0, { 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: o.v ? '#b91c1c' : '#4a2511' });
    yazi('zirve', 'zirve', i, o.x, o.y, `${o.ad} ${o.h.toLocaleString('tr-TR')}`, .82, { 'data-dx': .75 });
  });
  g.appendChild(f);
  // akarsu adları: yolun ortasına, okunabilir açıyla
  g.querySelectorAll('text[data-ri]').forEach(t => {
    const p = el('path', { d: GEO.su[+t.dataset.ri].d }); g.appendChild(p);
    try { const L = p.getTotalLength(), a = p.getPointAtLength(L * .48), b = p.getPointAtLength(L * .52); let ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180; t.dataset.cx = (a.x + b.x) / 2; t.dataset.cy = (a.y + b.y) / 2; t.dataset.ang = ang; } catch (e) { }
    p.remove();
  });
  fizBoyut();
}
const FZ_ONEMLI = new Set(['Van Gölü', 'Tuz Gölü', 'Beyşehir Gölü', 'Eğirdir Gölü', 'Atatürk Baraj Gölü', 'Keban Baraj Gölü', 'İstanbul Boğazı', 'Çanakkale Boğazı', 'Ağrı Dağı', 'Erciyes Dağı', 'Kaçkar Dağı', 'Uludoruk (Cilo)', 'Süphan Dağı', 'Uludağ', 'Hasan Dağı']);
// yakınlaştıkça açılan etiketler: [tür, gereken yakınlık]
function fizGoster(t, z) {
  const [kat, i] = t.dataset.f.split(':'), o = kat === 'nehir' ? null : FIZ[kat][+i];
  if (t.classList.contains('zt') || kat === 'dag' || kat === 'fay') return true;
  if (o && FZ_ONEMLI.has(o.ad)) return true;
  if (FZ.sel && FZ.sel.kat === kat && FZ.sel.i === +i) return true;
  if (FZ.odak === kat && fizAktif()) return true;
  const esik = { ova: 1.25, plato: 1.6, nehir: 1.6, zirve: 1.9, kiyi: o && (o.t === 'Körfez' || o.t === 'Yarımada') ? 1.7 : 2.2, gol: 2.2 }[kat] || 1;
  return z >= esik;
}
function fizBoyut() {
  const g = $('#gFiz'); if (!g || !g.firstChild) return;
  const fs = fontSize(), z = FULL[2] / VB[2];
  const sec = FZ.sel ? FZ.sel.kat + ':' + FZ.sel.i : '', yeni = FZ.vurgu && Date.now() - FZ.vurgu < 3200;
  g.querySelectorAll('text.fz').forEach(t => {
    t.style.display = fizGoster(t, z) ? '' : 'none';
    const kat = t.dataset.f.split(':')[0], buyut = t.dataset.f === sec && !t.classList.contains('zt') ? (yeni ? 2.3 : 1.55) : (FZ.odak === kat ? 1.12 : 1);
    t.classList.toggle('odakk', FZ.odak === kat && !t.classList.contains('zt'));
    const s = fs * +t.dataset.k * buyut; t.setAttribute('font-size', s); t.style.fontSize = s + 'px'; t.setAttribute('stroke-width', s * .24);
    if (t.dataset.dx) { const f = FIZ[t.dataset.f.split(':')[0]][+t.dataset.f.split(':')[1]]; t.setAttribute('x', f.x + fs * +t.dataset.dx); t.setAttribute('dominant-baseline', 'central'); }
    if (t.dataset.cx) { t.setAttribute('x', t.dataset.cx); t.setAttribute('y', t.dataset.cy); t.setAttribute('dy', -s * .35); t.setAttribute('transform', `rotate(${(+t.dataset.ang).toFixed(1)} ${t.dataset.cx} ${t.dataset.cy})`); }
  });
  g.querySelectorAll('circle.fzdot').forEach(c => c.setAttribute('r', fs * +c.dataset.r));
  g.querySelectorAll('#gFizV circle').forEach(c => c.setAttribute('r', fs * 1.6));
  clearTimeout(fizBoyut.t); fizBoyut.t = setTimeout(fizCakisma, 90);
}
/* üst üste binen ve harita kenarından taşan etiketleri gizle (önemliler önce yerleşir) */
function fizOncelik(t) {
  const [kat, i] = t.dataset.f.split(':'), o = kat === 'nehir' ? null : FIZ[kat][+i];
  if (FZ.sel && FZ.sel.kat === kat && FZ.sel.i === +i) return 0;
  if (FZ.odak === kat) return 1.5;
  if (o && FZ_ONEMLI.has(o.ad)) return 1;
  return { dag: 2, gol: 3, zirve: 4, ova: 5, plato: 6, kiyi: 7, nehir: 8, fay: 9 }[kat] || 9;
}
function fizCakisma() {
  const g = $('#gFiz'); if (!g || !g.firstChild || !fizAktif()) return;
  const kut = svg.getBoundingClientRect(), A = [], K = [];
  g.querySelectorAll('text.fz').forEach(t => { t.style.visibility = ''; if (t.style.display !== 'none' && !t.classList.contains('zt')) A.push(t); });
  A.map(t => ({ t, o: fizOncelik(t), r: t.getBoundingClientRect() })).sort((a, b) => a.o - b.o).forEach(({ t, o, r }) => {
    if (!r.width) return;
    const tasar = r.left < kut.left + 2 || r.right > kut.right - 2 || r.top < kut.top + 2 || r.bottom > kut.bottom - 2;
    const cakis = K.some(k => r.left < k.right + 1 && r.right > k.left - 1 && r.top < k.bottom && r.bottom > k.top);
    if (o > 0 && (tasar || cakis)) { t.style.visibility = 'hidden'; return; }
    K.push(r);
  });
}
function fizIsaretle() {
  const g = $('#gFiz'); if (!g) return; fizBoyut();
  g.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
  if (FZ.sel) g.querySelectorAll(`[data-f="${FZ.sel.kat}:${FZ.sel.i}"]`).forEach(e => e.classList.add('on'));
  fizVurguCiz();
}
/* seçilen yer şeklini haritada vurgula: akarsu ve dağ çizgisi parlar, ova/plato/göl çevresinde halka atar */
function fizVurguCiz() {
  let v = $('#gFizV'); if (v) v.remove(); if (!FZ.sel || !fizAktif()) return;
  const { kat, i } = FZ.sel, o = fizListe(kat)[i]; if (!o) return;
  v = el('g', { id: 'gFizV', 'aria-hidden': 'true' }); const g = $('#gFiz'); g.insertBefore(v, g.firstChild);
  const fs = fontSize(), ana = fizAna(o), bir = o.il && o.il.length === 1 ? o.il : [];
  // bulunduğu iller haritada da belli olur: başlıca il kalın turuncu, diğerleri ince kesikli
  if (kat !== 'fay' && o.il && o.il.length < 7) [...o.il].reverse().forEach(p => v.appendChild(el('path', { d: IL[p].d, class: 'fzilc' + (ana.includes(p) || bir.includes(p) ? ' ana' : '') })));
  if (kat === 'nehir') { v.appendChild(el('path', { d: GEO.su[o.ri].d, class: 'fzv hat' })); v.appendChild(el('path', { d: GEO.su[o.ri].d, class: 'fzv hat2' })); }
  else if (o.pt) { const d = 'M' + o.pt.map(p => p.join(' ')).join(' L'); if (kat === 'dag') v.appendChild(el('path', { d, class: 'fzv hat dag alt' })); v.appendChild(el('path', { d, class: 'fzv hat' + (kat === 'fay' ? ' fay' : ' dag') })); }
  else { v.appendChild(el('circle', { cx: o.x, cy: o.y, r: fs * 1.6, class: 'fzv halka' })); v.appendChild(el('circle', { cx: o.x, cy: o.y, r: fs * 1.6, class: 'fzv halka h2' })); }
}
function fizAdTik(k) {
  // katman adına ikinci kez dokununca tik kalkar
  if (FZ.odak === k && FZ.k.has(k)) { FZ.k.delete(k); FZ.odak = 'genel'; FZ.sel = FZ.ilden = null; FZ.zemin = FZ.zemin === 'iklim' || FZ.zemin === 'bitki' ? FZ.zemin : 'yukselti'; SFX.tik(); paint(); legend(); panel(); return; }
  fizOdak(k); SFX.tik();
}

/* seçilen ya da odaktaki katman, tiki kapalı olsa da çizilir (önizleme hep görünsün) */
function fizGor(k) { return FZ.k.has(k) || FZ.odak === k || (FZ.sel && FZ.sel.kat === k); }

/* ---------- etkileşim ---------- */
/* başlıca iller: yer şeklinin en çok bilinen ili listede başta durur; uzun sıradağ ve faylarda öne çıkan il yoktur (ana: 0) */
const fizAna = o => !o.il || o.il.length < 2 ? [] : o.il.slice(0, o.ana === undefined ? 1 : o.ana);
function fizSec(kat, i, yak) {
  const oo = fizListe(kat)[i], nereden = FZ.il || FZ.ilden; FZ.ilden = nereden && oo.il && oo.il.includes(nereden) ? nereden : null; // bir ilin yer şekillerine bakılıyorsa o il unutulmaz
  const ciz = !fizGor(kat) || !document.querySelector(`#gFiz [data-f="${kat}:${i}"]`);
  FZ.sel = { kat, i }; if (ciz && fizAktif()) paint(); FZ.il = null; FZ.vurgu = Date.now(); highlightSel(0); fizIsaretle(); fizSes(kat); clearTimeout(fizSec.t); fizSec.t = setTimeout(fizBoyut, 3300); if (typeof SN !== "undefined" && SN.acik) snGuncelle(); if (!ikiSutun()) S.ptab = 'liste'; if (FZ_KAT.some(x => x[0] === kat)) FZ.odak = kat; panel(); fizPanelYukari();
  if (!yak) return;
  const o = fizListe(kat)[i];
  if (kat === 'nehir') { const p = el('path', { d: GEO.su[o.ri].d }); $('#gFiz').appendChild(p); const b = p.getBBox(); p.remove(); animVB(fitBox([b.x, b.y, b.x + b.width, b.y + b.height], .15)); return; }
  if (o.pt) { const xs = o.pt.map(p => p[0]), ys = o.pt.map(p => p[1]); animVB(fitBox([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], .2)); return; }
  const w = 70; animVB(fitBox([o.x - w / 2, o.y - w / 4, o.x + w / 2, o.y + w / 4], 0));
}
function fizIleDon() { const p = FZ.ilden; if (!p) return; fizIlSec(p); animVB(fitBox(IL[p].bb, .25)); }
function fizIlKapat() { FZ.il = FZ.ilden = FZ.sel = null; SFX.tik(); fizIsaretle(); highlightSel(0); panel(); fizPanelYukari(); if (typeof SN !== "undefined" && SN.acik) snGuncelle(); }
function fizIlSec(p) { SFX.klik('il'); FZ.il = p; FZ.ilden = null; FZ.sel = null; fizIsaretle(); highlightSel(p); if (!ikiSutun()) S.ptab = 'liste'; panel(); fizPanelYukari(); if (typeof SN !== "undefined" && SN.acik) snGuncelle(); }
function fizKatDegis(k) { if (FZ.k.has(k)) { FZ.k.delete(k); if (FZ.odak === k) FZ.odak = 'genel'; if (FZ.sel && FZ.sel.kat === k) FZ.sel = FZ.ilden = null; } else FZ.k.add(k); SFX.tik(); paint(); panel(); }
function fizPanelYukari() { const pb = panelEl.querySelector('.pb'); if (pb) pb.scrollTop = 0; }
function fizTum(ac) { FZ.k = new Set(ac ? FZ_KAT.map(k => k[0]) : []); paint(); panel(); }
function fizZeminSec(z) { fizOdak(z === 'yukselti' ? 'genel' : z); }
function fizTip(e, t) {
  const f = t.closest && t.closest('[data-f]');
  if (f) {
    const [kat, i] = f.dataset.f.split(':'), o = fizListe(kat)[+i];
    if (kat === 'nehir') return `<b>💧 ${esc(o.ad)}</b><br><small>Akarsu</small>`;
    const tur = kat === 'gol' ? o.t + ' gölü' : kat === 'kiyi' ? o.t : FZ_TUR[kat][0];
    return `<b>${esc(o.ad)}</b><br><small>${esc(tur)}${o.h ? ' · ' + o.h.toLocaleString('tr-TR') + ' m' : o.e ? ' · ≈ ' + nf(o.e) + ' m' : ''}${o.il && o.il.length ? ' · ' + o.il.slice(0, 3).map(p => IL[p].a).join(', ') : ''}</small>`;
  }
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = pt.matrixTransform(svg.getScreenCTM().inverse());
  const y = fizYuk(m.x, m.y); let h = '';
  if (t.classList.contains('il')) { const x = IL[+t.dataset.p]; h = `<b>${x.a}</b>`; }
  if (FZ.zemin !== 'yukselti' && t.classList.contains('il')) {
    const z = ILCELERI[+t.dataset.p].find(z => { const pe = $('#gFizZ').querySelector(`[data-i="${z.i}"]`); return pe && pe.isPointInFill && pe.isPointInFill(new DOMPoint(m.x, m.y)); });
    if (z) { const v = FIZ.ilce[z.i]; h += `<br><small>${esc(ilceAdi(z))}</small><br>${FZ.zemin === 'iklim' ? FIZ.iklim[v[2]] : FIZ.bitki[v[3]]}`; }
  }
  if (y !== null) h += (h ? '<br>' : '') + (y > 0 ? `⛰️ Yükselti ≈ <b>${nf(y)} m</b>` : y < -5 ? `🌊 Derinlik ≈ <b>${nf(-y)} m</b>` : '');
  return h;
}
function fizLegend() {
  if (FZ.zemin === 'iklim') return `<b>☀️ İklim tipleri</b>` + FIZ.iklim.map((a, i) => `<span><i style="background:${FZ_IKLIM[i][0]}"></i>${a}</span>`).join('');
  if (FZ.zemin === 'bitki') return `<b>🌳 Bitki örtüsü</b>` + FIZ.bitki.map((a, i) => `<span><i style="background:${FZ_BITKI[i][0]}"></i>${a}</span>`).join('');
  return `<b>⛰️ Yükselti</b><span class="yband">${[...FZ_YUK].reverse().map(([v, c]) => `<i style="background:${c}" title="${v} m"></i>`).join('')}</span><span class="muted">0 → 4000+ m</span><span class="yband">${FZ_DERIN.map(([c]) => `<i style="background:${c}"></i>`).join('')}</span><span class="muted">Deniz derinliği</span>`;
}

/* ---------- panel ---------- */
// bir ildeki yer şekilleri; o ilin başlıca olduğu şekiller önce gelir
function fizIldeki(p) {
  return FZ_KAT.filter(k => k[0] !== 'nehir').flatMap(([kat]) => FIZ[kat].map((o, i) => ({ kat, i, o })).filter(a => a.o.il.includes(p)).sort((a, b) => (a.o.il[0] !== p) - (b.o.il[0] !== p)));
}
const fizIlCipleri = p => fizIldeki(p).map(a => `<button class="chip ${FZ.sel && FZ.sel.kat === a.kat && FZ.sel.i === a.i ? 'secili' : ''}" onclick="fizSec('${a.kat}',${a.i},true)">${fizIk(a.kat, a.o)} ${esc(a.o.ad)}</button>`).join('');
function fizKart() {
  if (FZ.il) {
    const p = FZ.il, x = IL[p], v = FIZ.il[p];
    const burada = fizIldeki(p);
    return `<div class="box fzkart"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b style="font-size:17px;flex:1">${x.a}</b><button class="btn alt" style="height:30px" onclick="setMode('kesfet');go('il/${p}')">İl sayfası ›</button><button class="tb" style="height:30px" title="Kapat" aria-label="Kapat" onclick="fizIlKapat()">✕</button></div>
      <div class="tiles fzt3" style="margin:10px 0">${tile('Ort. yükselti', nf(v.ort) + ' m')}${tile('En yüksek', nf(v.en) + ' m')}${tile('En alçak', nf(v.dus) + ' m')}</div>
      <div class="fzsat"><span>☀️ İklim</span><div>${v.ik.map(i => `<em style="--c:${FZ_IKLIM[i][0]}">${FIZ.iklim[i]}</em>`).join('')}</div></div>
      <div class="fzsat"><span>🌳 Bitki örtüsü</span><div>${v.bt.map(i => `<em style="--c:${FZ_BITKI[i][0]}">${FIZ.bitki[i]}</em>`).join('')}</div></div>
      ${burada.length ? `<div class="fzsat"><span>🗺️ Yer şekilleri</span><div>${fizIlCipleri(p)}</div></div>` : ''}
      <p class="muted" style="margin:8px 0 0;font-size:11.5px">Yükselti değerleri harita verisinden hesaplanmış yaklaşık değerlerdir.</p></div>`;
  }
  if (!FZ.sel) return '';
  const { kat, i } = FZ.sel, o = fizListe(kat)[i];
  if (kat === 'nehir') return `<div class="box fzkart"><b style="font-size:17px">💧 ${esc(o.ad)}</b><div class="muted">Akarsu</div><p style="margin:8px 0 0">${FZ_TUR.nehir[1]}</p></div>`;
  const tur = kat === 'gol' ? o.t + ' gölü' : kat === 'kiyi' ? o.t : FZ_TUR[kat][0];
  const ac = kat === 'gol' ? FZ_GOL[o.t][1] : kat === 'kiyi' ? FZ_TUR[o.t] : FZ_TUR[kat][1];
  const bilgi = [o.h ? tile('Yükseklik', o.h.toLocaleString('tr-TR') + ' m', o.v ? 'volkanik dağ' : '') : '', o.e ? tile('Yükselti', '≈ ' + nf(o.e) + ' m') : '', tile('İl', o.il.length)].join('');
  const ana = fizAna(o), don = FZ.ilden ? `<button class="fzdon" onclick="fizIleDon()">‹ <b>${IL[FZ.ilden].a}</b> iline dön</button>` : '';
  return `${don}<div class="box fzkart" ${kat === 'gol' ? `style="--fc:${FZ_GOL[o.t][0]}"` : ''}><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><div><b style="font-size:17px">${fizIk(kat, o)} ${esc(o.ad)}</b><div class="muted">${esc(tur)}</div></div><button class="tb" style="height:30px" title="Kapat" aria-label="Kapat" onclick="${FZ.ilden ? 'fizIleDon()' : 'FZ.sel=null;fizIsaretle();panel()'}">✕</button></div>
    <div class="tiles fzt3" style="margin:10px 0">${bilgi}</div>
    <div class="fziller">Bulunduğu ${o.il.length > 1 ? 'iller' : 'il'}${ana.length ? `<span><i></i>${ana.length > 1 ? 'Başlıca iller' : 'Başlıca il'}</span>` : ''}</div>
    <div class="chips">${o.il.map(p => `<button class="chip ${ana.includes(p) ? 'ana' : ''}" onclick="fizIlSec(${p})">${ana.includes(p) ? '★ ' : ''}${IL[p].a}</button>`).join('')}</div>
    ${o.b ? `<p style="margin:12px 0 0">${esc(o.b)}</p>` : ''}<p class="fzac" style="margin-top:12px">💡 <b>${esc(kat === 'gol' ? o.t + ' göl' : tur)}:</b> ${esc(ac)}</p></div>`;
}
function fizOdak(k) {
  FZ.odak = k; FZ.sel = null; FZ.il = FZ.ilden = null; highlightSel(0);
  if (FZ_KAT.some(x => x[0] === k)) FZ.k.add(k);
  if (k === 'iklim' || k === 'bitki') FZ.zemin = k; else if (k === 'genel') FZ.zemin = 'yukselti';
  S.ptab = 'liste'; paint(); legend(); panel();
  const pb = panelEl.querySelector('.pb'); if (pb) pb.scrollTop = 0;
}
function fizKontrolHTML() {
  const zem = [['genel', 'yukselti', '⛰️', 'Yükselti'], ['iklim', 'iklim', '☀️', 'İklim'], ['bitki', 'bitki', '🌳', 'Bitki örtüsü']];
  let h = `<div class="kbas">Zemin</div><div class="kseg g3">${zem.map(([o, z, ik, ad]) => `<button class="${FZ.zemin === z ? 'on' : ''}" onclick="fizOdak('${o}')"><span>${ik}</span>${ad}</button>`).join('')}</div>`;
  if (FZ.zemin === 'yukselti') h += `<div class="fzband">${[...FZ_YUK].reverse().map(([v, c]) => `<i style="background:${c}"></i>`).join('')}</div><div class="fzbandy"><span>0</span><span>500</span><span>1500</span><span>3000</span><span>4000+ m</span></div>`;
  h += `<div class="kbas" style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">Katmanlar <span><button class="lnk mini" onclick="fizTum(true)">Hepsi</button> · <button class="lnk mini" onclick="fizTum(false)">Hiçbiri</button></span></div>
    <div class="fzrows">${FZ_KAT.map(([k, ad, ik]) => `<div class="fzrow ${FZ.odak === k ? 'odak' : ''}"><button class="ck ${FZ.k.has(k) ? 'on' : ''}" title="${FZ.k.has(k) ? 'Haritada gizle' : 'Haritada göster'}" onclick="fizKatDegis('${k}')">${FZ.k.has(k) ? '✓' : ''}</button><button class="fzad" onclick="fizAdTik('${k}')" aria-pressed="${FZ.k.has(k) && FZ.odak === k}"><span class="ik">${ik}</span>${ad}<small>${fizListe(k).length}</small><span class="ok">›</span></button></div>`).join('')}</div>
    <p class="muted" style="font-size:11.5px;margin:10px 2px 0">Kutucuk katmanı haritada açıp kapatır. Katmanın adına dokununca listesi ve bilgileri ${ikiSutun() ? 'yandaki sütunda' : 'Liste sekmesinde'} açılır.</p>`;
  return h;
}
function fizSatir(kat, o, i, no, sub, vl) {
  const on = FZ.sel && FZ.sel.kat === kat && FZ.sel.i === i;
  return `<button class="li ${on ? 'on' : ''}" onclick="${FZ.k.has(kat) ? '' : `FZ.k.add('${kat}');paint();`}fizSec('${kat}',${i},true)"><span class="no" ${kat === 'gol' ? `style="background:${FZ_GOL[o.t][0]}22"` : ''}>${no}</span><span class="nm">${esc(o.ad)}${sub ? `<small>${sub}</small>` : ''}</span><span class="vl">${vl || ''}</span></button>`;
}
const fizIller = (o, n = 3) => o.il && o.il.length ? o.il.slice(0, n).map(p => IL[p].a).join(', ') + (o.il.length > n ? '…' : '') : '';
function fizOdakHTML() {
  if (FZ.il || FZ.ilden) { // bir ile bakılırken Türkiye listesi araya girmez
    const kt = FZ_KAT.find(x => x[0] === FZ.odak), L = FZ.ilden ? fizIldeki(FZ.ilden) : [];
    return `${L.length > 1 ? `<div class="fzbilgi"><b>📍 ${IL[FZ.ilden].a} ilindeki yer şekilleri</b><div class="chips" style="margin-top:9px">${fizIlCipleri(FZ.ilden)}</div></div>` : ''}<button class="btn alt fztumu" onclick="fizIlKapat()">${kt ? `${kt[2]} Türkiye’deki bütün ${kt[1].toLocaleLowerCase('tr-TR')} (${fizListe(FZ.odak).length})` : '🇹🇷 Türkiye geneline dön'} ›</button>`;
  }
  const k = FZ.odak || 'genel', v = norm(FZ.q || '');
  const ara = `<input type="text" placeholder="Bu listede ara…" value="${esc(FZ.q || '')}" oninput="FZ.q=this.value;const L=panelEl.querySelector('#fzList');L.innerHTML=fizOdakListe()" style="margin:10px 0">`;
  if (k === 'genel') {
    const ort = ILS.map(x => ({ x, v: FIZ.il[x.p].ort })).sort((a, b) => b.v - a.v);
    const row = ({ x, v }, i) => `<button class="li" onclick="fizIlSec(${x.p})"><span class="no">${i + 1}</span><span class="nm">${x.a}<small>en yüksek ≈ ${nf(FIZ.il[x.p].en)} m</small></span><span class="vl">${nf(v)} m</span></button>`;
    return `<div class="fzbilgi"><b>⛰️ Yükselti</b><p>Türkiye'nin ortalama yükseltisi yaklaşık <b>${nf(fizTurkiyeOrt())} m</b>. Yükselti genel olarak batıdan doğuya doğru artar. En yüksek nokta Ağrı Dağı (5.137 m), en alçak yerler kıyı ovalarıdır.</p>
      <div class="fzlej">${FZ_YUK.map(([vv, c, a]) => `<div><i style="background:${c}"></i>${a}</div>`).join('')}</div></div>
      <h3>Ortalama yükseltisi en fazla olan iller</h3><div class="list">${ort.slice(0, 10).map(row).join('')}</div>
      <h3>Ortalama yükseltisi en az olan iller</h3><div class="list">${ort.slice(-10).reverse().map((a, i) => row(a, ILS.length - 1 - i)).join('')}</div>`;
  }
  if (k === 'iklim' || k === 'bitki') {
    const N = FIZ[k], P = k === 'iklim' ? FZ_IKLIM : FZ_BITKI, j = k === 'iklim' ? 'ik' : 'bt';
    return `<p class="muted" style="font-size:12px;margin:0 0 10px">Basitleştirilmiş harita: ilçeler yükselti ve denize uzaklığa göre sınıflandırılmıştır. İl adlarına dokunarak ayrıntıyı görebilirsiniz.</p>` + N.map((a, i) => { const L = ILS.filter(x => FIZ.il[x.p][j][0] === i); return `<div class="fzgrp" style="--c:${P[i][0]}"><div class="fzgh"><i></i><b>${a}</b><small>${L.length} il</small></div><p>${P[i][1]}</p><div class="chips">${L.map(x => `<button class="chip" onclick="fizIlSec(${x.p})">${x.a}</button>`).join('') || '<span class="muted">Ağırlıklı olarak görüldüğü il yok.</span>'}</div></div>`; }).join('');
  }
  const tanim = k === 'gol' ? 'Göl; karalar üzerindeki çukurlarda biriken durgun su kütlesidir. Oluşumlarına göre gruplandırılmıştır.' : k === 'kiyi' ? 'Denizle karanın birleştiği yerde oluşan yer şekilleri.' : FZ_TUR[k][1];
  return `<div class="fzbilgi"><b>${fizIk(k, {})} ${FZ_KAT.find(x => x[0] === k)[1]}</b><p>${tanim}</p></div>${ara}<div id="fzList">${fizOdakListe()}</div>`;
}
function fizOdakListe() {
  const k = FZ.odak, v = norm(FZ.q || ''), L = fizListe(k).map((o, i) => ({ o, i })).filter(a => !v || norm(a.o.ad).includes(v) || (a.o.il || []).some(p => norm(IL[p].a).includes(v)));
  if (!L.length) return '<p class="muted">Sonuç yok.</p>';
  const lst = A => `<div class="list">${A.join('')}</div>`;
  if (k === 'zirve') return lst(L.sort((a, b) => b.o.h - a.o.h).map(({ o, i }, n) => fizSatir(k, o, i, n + 1, fizIller(o) + (o.v ? ' · volkanik' : ''), o.h.toLocaleString('tr-TR') + ' m')));
  if (k === 'ova' || k === 'plato') return lst(L.sort((a, b) => a.o.e - b.o.e).map(({ o, i }, n) => fizSatir(k, o, i, fizIk(k, o), fizIller(o) + (o.b ? '<br>' + esc(o.b) : ''), '≈ ' + nf(o.e) + ' m')));
  if (k === 'dag' || k === 'fay') return lst(L.map(({ o, i }) => fizSatir(k, o, i, fizIk(k, o), fizIller(o, 5), o.il.length + ' il')));
  if (k === 'nehir') return lst(L.sort((a, b) => b.o.L - a.o.L).map(({ o, i }) => fizSatir(k, o, i, '💧', 'Akarsu', '')));
  const grp = k === 'gol' ? Object.keys(FZ_GOL) : ['Körfez', 'Yarımada', 'Burun', 'Boğaz', 'Delta'];
  return grp.map(t => { const A = L.filter(a => a.o.t === t); if (!A.length) return '';
    const c = k === 'gol' ? FZ_GOL[t][0] : '#0e7490', ac = k === 'gol' ? FZ_GOL[t][1] : FZ_TUR[t];
    return `<div class="fzgrp" style="--c:${c}"><div class="fzgh"><i></i><b>${k === 'gol' ? t + ' gölleri' : t}</b><small>${A.length}</small></div><p>${ac}</p>${lst(A.map(({ o, i }) => fizSatir(k, o, i, k === 'gol' ? '🌊' : FZ_KIYI_IK[t], fizIller(o), o.e ? '≈ ' + nf(o.e) + ' m' : '')))}</div>`; }).join('');
}
function fizSolCiz() {
  const k = $('#kpanel'), eski = k.querySelector('.kpb'), sc = eski ? eski.scrollTop : 0;
  k.innerHTML = `<div class="kph"><div class="over">Fiziki harita</div><h2>Türkiye fiziki haritası</h2><p class="sub">Zemin ve katman seçin; bilgiler yandaki sütunda açılır.</p></div><div class="kpb">${fizKontrolHTML()}</div>`;
  k.querySelector('.kpb').scrollTop = sc;
}
function panelFiz() {
  if (!FZ.odak) FZ.odak = 'genel';
  const bas = { genel: ['⛰️', 'Yükselti'], iklim: ['☀️', 'İklim tipleri'], bitki: ['🌳', 'Bitki örtüsü'] }[FZ.odak] || [fizIk(FZ.odak, {}), FZ_KAT.find(x => x[0] === FZ.odak)[1]];
  const ilp = FZ.il || FZ.ilden;
  if (ikiSutun()) {
    if (ilp) { shell({ over: 'Fiziki harita', title: `📍 ${IL[ilp].a}`, sub: 'Bir yer şekline dokunun; harita oraya yakınlaşır.', body: fizKart() + fizOdakHTML() }); return; }
    shell({ over: 'Fiziki harita', title: `${bas[0]} ${bas[1]}`, sub: 'Bir satıra dokunun; harita oraya yakınlaşır. Haritada bir ile dokunursanız ilin özeti üstte açılır.', body: fizKart() + fizOdakHTML() });
    return;
  }
  const tabs = [['kat', 'Katmanlar'], ['liste', ilp ? IL[ilp].a : bas[1]]], cur = curTab(tabs, 'kat');
  shell({ over: 'Fiziki harita', title: 'Türkiye fiziki haritası', sub: 'Yükselti, yer şekilleri, iklim ve bitki örtüsü.', tabs, cur, body: fizKart() + (cur === 'kat' ? fizKontrolHTML() : fizOdakHTML()) });
}
/* ---------- PNG / SVG dışa aktarma ---------- */
const FZ_CSS = `.fz{font-family:Segoe UI,Arial,sans-serif;paint-order:stroke;stroke:rgba(255,255,255,.92);stroke-linejoin:round}
.fz.dag{font-weight:800;fill:#6b3416;letter-spacing:.16em}.fz.zt{stroke-width:0}.fz.zirve{fill:#4a2511;font-weight:700}
.fz.ova{fill:#14532d;font-style:italic;font-weight:700}.fz.plato{fill:#7c2d12;font-style:italic;font-weight:700;letter-spacing:.05em}
.fz.golad{font-weight:700}.fz.nehir{fill:#1d4ed8;font-style:italic;font-weight:600}.fz.kiyi{fill:#0b5d8f;font-style:italic;font-weight:700}
.fz.kiyi.kara{fill:#334155;font-style:normal}.fz.fay{fill:#b91c1c;font-weight:800}`;
function fizBaslik() { return 'Türkiye Fiziki Haritası' + (FZ.zemin === 'iklim' ? ' · İklim Tipleri' : FZ.zemin === 'bitki' ? ' · Bitki Örtüsü' : ''); }
function fizExport(out, vb, k, tur, sw, R) {
  const id = 'fzclip'; const cp = el('clipPath', { id }); cp.appendChild(el('rect', { x: vb[0], y: vb[1], width: vb[2], height: vb[3] })); out.appendChild(cp);
  const g = el('g', { 'clip-path': `url(#${id})` }); out.appendChild(g);
  const [fx, fy, w, h] = FZ_RESIM;
  g.appendChild(el('image', { href: FZ.zemin === 'yukselti' ? R.renk : R.gri, x: fx, y: fy, width: w, height: h, preserveAspectRatio: 'none' }));
  if (FZ.zemin !== 'yukselti') {
    const j = FZ.zemin === 'iklim' ? 2 : 3, P = FZ.zemin === 'iklim' ? FZ_IKLIM : FZ_BITKI;
    ILCE.forEach((z, i) => { const v = FIZ.ilce[i]; if (v) g.appendChild(el('path', { d: z.d, fill: P[v[j]][0], 'fill-opacity': .62, stroke: 'rgba(255,255,255,.55)', 'stroke-width': sw * .4 })); });
  }
  if (S.su) {
    GEO.su.forEach(r => g.appendChild(el('path', { d: r.d, fill: 'none', stroke: '#4f9bd9', 'stroke-width': sw * (r.L >= 3 ? 1.5 : r.a ? 1.1 : .7), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })));
    GEO.gol.forEach(l => g.appendChild(el('path', { d: l.d, fill: '#a9d2f3', stroke: '#6aaee0', 'stroke-width': sw * .6 })));
  }
  ILS.forEach(x => g.appendChild(el('path', { d: x.d, fill: 'none', stroke: 'rgba(30,41,59,.45)', 'stroke-width': sw * .8, 'stroke-linejoin': 'round' })));
  return g;
}
function fizExportEtiket(out, k, sw) {
  if (!$('#gFiz').firstChild) fizKatmanlar();
  const st = el('style'); st.textContent = FZ_CSS; out.appendChild(st);
  const c = $('#gFiz').cloneNode(true), base = 2.15 * k;
  c.removeAttribute('id');
  c.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
  c.querySelectorAll('text.fz').forEach(t => {
    if (!fizGoster(t, 1.8)) { t.remove(); return; }
    t.style.display = ''; t.style.visibility = ''; t.style.fontSize = '';
    const s = base * +t.dataset.k; t.setAttribute('font-size', s); t.setAttribute('stroke-width', s * .24);
    if (t.dataset.dx) { const [kat, i] = t.dataset.f.split(':'); t.setAttribute('x', FIZ[kat][+i].x + base * +t.dataset.dx); }
    if (t.dataset.cx) t.setAttribute('dy', -s * .35);
  });
  c.querySelectorAll('circle.fzdot').forEach(e => { e.setAttribute('r', base * +e.dataset.r); e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', sw * 1.2); });
  c.querySelectorAll('path.fzfay').forEach(e => { e.setAttribute('fill', 'none'); e.setAttribute('stroke', '#dc2626'); e.setAttribute('stroke-width', sw * 2.6); e.setAttribute('stroke-dasharray', `${sw * 8} ${sw * 5}`); e.setAttribute('stroke-linecap', 'round'); });
  out.appendChild(c);
}
function fizExportLejant(out, vb, y, hh) {
  const ff = 'Segoe UI,Arial,sans-serif', fs = hh * .3;
  let A;
  if (FZ.zemin === 'yukselti') A = [...FZ_YUK].reverse().map(([v, c, a]) => [c, a]).concat(FZ_DERIN.slice(1, 4).map(([c, a]) => [c, 'Derinlik ' + a]));
  else { const P = FZ.zemin === 'iklim' ? FZ_IKLIM : FZ_BITKI, N = FZ.zemin === 'iklim' ? FIZ.iklim : FIZ.bitki; A = N.map((a, i) => [P[i][0], a]); }
  const kolon = A.length > 6 ? Math.ceil(A.length / 2) : A.length, cw = vb[2] * .94 / kolon;
  A.forEach(([c, a], i) => {
    const x = vb[0] + vb[2] * .03 + (i % kolon) * cw, yy = y + Math.floor(i / kolon) * hh * .48;
    out.appendChild(el('rect', { x, y: yy, width: fs * 1.6, height: fs, rx: fs * .15, fill: c, stroke: 'rgba(0,0,0,.15)', 'stroke-width': fs * .05 }));
    out.appendChild(el('text', { x: x + fs * 2, y: yy + fs * .5, 'font-size': fs * .95, 'dominant-baseline': 'central', 'font-family': ff, fill: '#334155' }, a));
  });
}
