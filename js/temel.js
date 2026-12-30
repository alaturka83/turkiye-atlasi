/* Türkiye Atlası — temel veriler, katmanlar, durum (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= TEMEL ================= */
const IL = {}; GEO.il.forEach(x => IL[x.p] = x);
const ILCE = GEO.ilce;
const RESMI_C = {};
ILCE.forEach(x => { x.kmH = x.km; if (x.ka) x.km = x.ka; });
GEO.il.forEach(x => { if (x.ka) x.km = x.ka; });
ILCE.forEach((x, i) => x.i = i);
const ILCELERI = {}; ILCE.forEach(x => (ILCELERI[x.p] = ILCELERI[x.p] || []).push(x));
Object.values(ILCELERI).forEach(a => a.sort((a, b) => a.a.localeCompare(b.a, 'tr')));
const BOLGE_OF = {}; for (const [b, o] of Object.entries(BOLGELER)) o.il.forEach(p => BOLGE_OF[p] = b);
const FULL = [0, 0, 390, 166];
const GPAL = ['#cfe0ef', '#d3eee6', '#fde3c4', '#fbd3ce', '#e2e0f0', '#e0f0c6', '#fbf3c2'];
const PAL = ['#7EB0D5', '#8DD3C0', '#FFB55A', '#FD7F6F', '#BEB9DB', '#B2E061', '#FFEE65'];
const nf = n => Math.round(n).toLocaleString('tr-TR');
const $ = s => document.querySelector(s);
const el = (t, a = {}, h = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (h) e.textContent = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const trLow = s => s.toLocaleLowerCase('tr-TR');
const norm = s => trLow(s).replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/[^a-z0-9]/g, '');
function ilceAdi(x) { return x.a === 'Merkez' ? IL[x.p].a + ' Merkez' : x.a; }
function toast(m) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 2200); }

// greedy coloring
function colorize(items, keyNb) {
  const col = {};
  const order = [...items].sort((a, b) => keyNb(b).length - keyNb(a).length);
  for (const it of order) {
    const used = new Set(keyNb(it).map(n => col[n]).filter(v => v !== undefined));
    let c = 0; while (used.has(c)) c++;
    col[it] = c;
  }
  return col;
}
const IL_COL = colorize(Object.keys(IL).map(Number), p => IL[p].nc || IL[p].n);
const ILCE_COL = {};
for (const p in ILCELERI) {
  const ids = ILCELERI[p].map(x => x.i);
  const set = new Set(ids);
  Object.assign(ILCE_COL, colorize(ids, i => (ILCE[i].nc || ILCE[i].n).filter(j => set.has(j))));
}
// sıralamalar
const rankBy = (arr, f) => { const s = [...arr].sort((a, b) => f(b) - f(a)); const r = {}; s.forEach((x, i) => r[x.p] = i + 1); return r; };
const ILS = Object.values(IL);
const R_KOY = rankBy(ILS, x => x.kc || 0), R_NUF = rankBy(ILS, x => x.nf), R_KM = rankBy(ILS, x => x.km), R_YOG = rankBy(ILS, x => x.nf / x.km);
const R_ILCE_NF = (() => { const s = [...ILCE].sort((a, b) => (b.nf || 0) - (a.nf || 0)); const r = {}; s.forEach((x, k) => r[x.i] = k + 1); return r; })();
const TOPLAM_NUF = ILS.reduce((a, b) => a + b.nf, 0);

/* ================= KATMANLAR ================= */
let USER_LAYERS = [];
try { USER_LAYERS = JSON.parse(localStorage.getItem('tatlas_layers') || '[]'); } catch (e) { USER_LAYERS = []; }
function saveLayers() { try { localStorage.setItem('tatlas_layers', JSON.stringify(USER_LAYERS)); } catch (e) { toast('Tarayıcı kaydı yapılamadı (veriler bu oturumda kalır).'); } }

function builtinLayers() {
  const L = [];
  const v = f => { const o = {}; ILS.forEach(x => o[x.p] = f(x)); return o; };
  L.push({ id: 'nufus', ad: `Nüfus (${NUFUS_YIL})`, ik: '👥', kat: 'İstatistik', tip: 'sayi', birim: 'kişi', kaynak: 'TÜİK ADNKS ' + NUFUS_YIL, d: v(x => x.nf) });
  L.push({ id: 'yogunluk', ad: 'Nüfus yoğunluğu', ik: '🏙️', kat: 'İstatistik', tip: 'sayi', birim: 'kişi/km²', kaynak: 'TÜİK nüfusu ÷ HGM yüzölçümü', d: v(x => Math.round(x.nf / x.km)) });
  L.push({ id: 'alan', ad: 'Yüzölçümü', ik: '📐', kat: 'İstatistik', tip: 'sayi', birim: 'km²', kaynak: 'MSB Harita Genel Müdürlüğü', d: v(x => x.km) });
  zamanKatmanlari(L, v);
  L.push({ id: 'ilcesayi', ad: 'İlçe sayısı', ik: '🧩', kat: 'İstatistik', tip: 'sayi', birim: 'ilçe', kaynak: 'İçişleri Bakanlığı idari yapısı', d: v(x => ILCELERI[x.p].length) });
  L.push({ id: 'koysayi', ad: 'Köy sayısı', ik: '🏡', kat: 'İstatistik', tip: 'sayi', birim: 'köy', kaynak: 'TÜİK MEDAS 2025', d: v(x => x.kc || 0) });
  L.push({ id: 'mahsayi', ad: 'Mahalle sayısı', ik: '🏘️', kat: 'İstatistik', tip: 'sayi', birim: 'mahalle', kaynak: 'TÜİK MEDAS 2025', d: v(x => x.mc || 0) });
  L.push({ id: 'koynuf', ad: 'Köylerde yaşayan nüfus oranı', ik: '🌾', kat: 'İstatistik', tip: 'sayi', birim: '%', kaynak: 'TÜİK ADNKS 2025 köy nüfuslarının il nüfusuna oranı', d: v(x => Math.round((x.kn || 0) / x.nf * 1000) / 10) });
  L.push({ id: 'rakim', ad: 'İl merkezinin rakımı', ik: '⛰️', kat: 'İstatistik', tip: 'sayi', birim: 'm', kaynak: 'İl merkezlerinin denizden yüksekliği', d: v(x => x.alt === undefined ? null : x.alt) });
  L.push({ id: 'belediye', ad: 'Belediye sayısı', ik: '🏛️', kat: 'İstatistik', tip: 'sayi', birim: 'belediye', kaynak: 'İçişleri Bakanlığı idari yapısı', d: v(x => x.bc || 0) });
  L.push({ id: 'ortilce', ad: 'Ortalama ilçe nüfusu', ik: '⚖️', kat: 'İstatistik', tip: 'sayi', birim: 'kişi', kaynak: 'TÜİK ADNKS 2025 ÷ ilçe sayısı', d: v(x => Math.round(x.nf / ILCELERI[x.p].length)) });
  L.push({ id: 'ortilcekm', ad: 'Ortalama ilçe yüzölçümü', ik: '🗺️', kat: 'İstatistik', tip: 'sayi', birim: 'km²', kaynak: 'HGM yüzölçümü ÷ ilçe sayısı', d: v(x => Math.round(x.km / ILCELERI[x.p].length)) });
  L.push({ id: 'ortkoy', ad: 'Ortalama köy nüfusu', ik: '🏠', kat: 'İstatistik', tip: 'sayi', birim: 'kişi', kaynak: 'TÜİK ADNKS 2025 köy nüfusu ÷ köy sayısı (köyü olmayan iller boş)', d: v(x => x.kc ? Math.round((x.kn || 0) / x.kc) : null) });
  L.push({ id: 'buyukilce', ad: 'En kalabalık ilçenin il nüfusundaki payı', ik: '🎯', kat: 'İstatistik', tip: 'sayi', birim: '%', kaynak: 'TÜİK ADNKS 2025 ilçe nüfusları', d: v(x => Math.round(Math.max(...ILCELERI[x.p].map(z => z.nf || 0)) / x.nf * 1000) / 10) });
  L.push({ id: 'bolge', ad: 'Coğrafi bölgeler', ik: '🧭', kat: 'İstatistik', tip: 'bolge' });
  temaKatmanlari().forEach(l => L.push(l));
  URUNLER.forEach(u => L.push({ id: 'u_' + u.id, ad: u.ad, ik: u.ik, kat: u.kat, tip: 'urun', il: u.il, kaynak: u.kat === 'El sanatları' ? 'Geleneği yaşatılan öne çıkan iller (genel bilgi)' : u.kat === 'Sanayi' ? 'Sektörün yoğunlaştığı öne çıkan iller (genel bilgi)' : 'Öne çıkan üretici iller (genel bilgi)' }));
  return L;
}
(TEMA.urun || []).forEach(u => { if (!URUNLER.some(z => z.id === u.id)) URUNLER.push(u); });
/* ================= TEMA KATMANLARI: MADEN · ENERJİ · ULAŞIM · TURİZM ================= */
const TEMA_KAT = {
  maden: { ad: 'Maden', renk: '#92400e', ik: '⛏️' },
  enerji: { ad: 'Enerji', renk: '#b45309', ik: '⚡' },
  ulasim: { ad: 'Ulaşım', renk: '#1d4ed8', ik: '🚆' },
  turizm: { ad: 'Turizm', renk: '#be185d', ik: '🏖️' },
  doga: { ad: 'Doğa', renk: '#15803d', ik: '🏞️' }
};
const TARIM_DISI = ['Sanayi', 'El sanatları'];
const TUR_IK = { 'Bor': '🔷', 'Altın': '🥇', 'Bakır': '🟤', 'Krom': '⚙️', 'Demir': '⛓️', 'Kurşun-Çinko': '🔩', 'Kömür': '⚫', 'Petrol-Doğalgaz': '🛢️', 'Mermer': '⬜', 'Tuz': '🧂', 'Endüstriyel': '💎', 'Baraj / HES': '💧', 'Termik': '🏭', 'Nükleer': '☢️', 'Yenilenebilir': '🌞', 'Rafineri / Depolama': '🛢️', 'Havalimanı': '✈️', 'Liman': '⚓', 'Köprü / Tünel': '🌉', 'UNESCO': '🏛️', 'Millî park': '🌲', 'Kayak merkezi': '⛷️', 'Antik kent': '🏺', 'Müze': '🖼️', 'Termal': '♨️', 'Göl': '🌊', 'Mağara': '🦇', 'Şelale': '💦', 'Kanyon': '🏜️', 'Yayla': '🏕️', 'Dağ': '🏔️', 'Ada': '🏝️', 'Kale ve saray': '🏰' };
function noktaIk(n) {
  if (n.t === 'Yenilenebilir') return /rüzgâr/i.test(n.ad) ? '🌬️' : /güneş/i.test(n.ad) ? '☀️' : /jeotermal/i.test(n.ad) ? '♨️' : '🌞';
  if (n.t === 'Altın' && /gümüş/i.test(n.ad)) return '🥈';
  return TUR_IK[n.t] || '📍';
}
const NOKTA = (TEMA.nokta || []).map((n, j) => ({ ...n, j }));
function temaKatmanlari() {
  const L = [], mk = (id, ad, ik, kat, f, ek = {}) => L.push({ id, ad, ik, kat, tip: 'nokta', f, ...ek });
  const turler = k => [...new Set(NOKTA.filter(n => n.k === k).map(n => n.t))];
  mk('n_maden', 'Tüm madenler', '⛏️', 'Maden', n => n.k === 'maden', { kaynak: 'MTA ve Eti Maden kamuya açık bilgileri, genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  turler('maden').forEach(t => mk('n_m_' + norm(t), t === 'Altın' ? 'Altın ve gümüş' : t === 'Kömür' ? 'Kömür (taşkömürü, linyit)' : t === 'Endüstriyel' ? 'Endüstriyel mineraller' : t, TUR_IK[t], 'Maden', n => n.k === 'maden' && n.t === t, { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' }));
  mk('n_enerji', 'Tüm enerji tesisleri', '⚡', 'Enerji', n => n.k === 'enerji', { kaynak: 'EÜAŞ, DSİ ve kamuya açık bilgiler, genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  turler('enerji').forEach(t => mk('n_e_' + norm(t), t === 'Baraj / HES' ? 'Barajlar ve HES' : t === 'Termik' ? 'Termik santraller' : t === 'Nükleer' ? 'Nükleer santral' : t === 'Yenilenebilir' ? 'Rüzgâr, güneş, jeotermal' : 'Rafineri ve doğalgaz depolama', TUR_IK[t], 'Enerji', n => n.k === 'enerji' && n.t === t, { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' }));
  mk('n_ulasim', 'Tüm ulaşım', '🚆', 'Ulaşım', n => n.k === 'ulasim', { yht: true, kaynak: 'Havalimanı konumları: Turkey-Maps-GeoJSON (güncellendi). Liman ve köprüler ilçe merkezinde gösterilir. Hızlı tren hatları yaklaşık güzergâhtır.' });
  mk('n_u_hava', 'Havalimanları', '✈️', 'Ulaşım', n => n.t === 'Havalimanı', { kaynak: 'Turkey-Maps-GeoJSON; Atatürk ve Şakirpaşa için güncel durum, Çukurova ve Rize-Artvin eklendi.' });
  mk('n_u_liman', 'Limanlar', '⚓', 'Ulaşım', n => n.t === 'Liman', { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_u_yht', 'Hızlı tren hatları', '🚄', 'Ulaşım', n => false, { yht: true, kaynak: 'TCDD hatlarının yaklaşık güzergâhı (ilçe merkezlerinden geçirilerek çizilmiştir).' });
  mk('n_u_kopru', 'Köprüler ve tüneller', '🌉', 'Ulaşım', n => n.t === 'Köprü / Tünel', { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_turizm', 'Tüm turizm noktaları', '🏖️', 'Turizm', n => n.k === 'turizm', { kaynak: 'UNESCO Dünya Mirası Listesi (22 alan, 2025), millî parklar ve kayak merkezleri. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_t_unesco', 'UNESCO Dünya Mirası (22)', '🏛️', 'Turizm', n => n.t === 'UNESCO', { kaynak: 'UNESCO Dünya Mirası Listesi; Türkiye\'den 22 alan (son eklenen: Sardes, 2025). Ahşap hipostil camiler dosyası 5 cami içerir.' });
  mk('n_t_milli', 'Millî parklar (seçilmiş)', '🌲', 'Turizm', n => n.t === 'Millî park', { kaynak: 'Doğa Koruma ve Millî Parklar; öne çıkan millî parklar.' });
  mk('n_t_kayak', 'Kayak merkezleri', '⛷️', 'Turizm', n => n.t === 'Kayak merkezi', { kaynak: 'Genel derleme.' });
  mk('n_t_antik', 'Antik kentler', '🏺', 'Turizm', n => n.t === 'Antik kent', { kaynak: 'Genel derleme (UNESCO listesindekiler ayrı katmandadır). Noktalar ilçe merkezinde gösterilir.' });
  mk('n_t_muze', 'Önemli müzeler', '🖼️', 'Turizm', n => n.t === 'Müze', { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_t_kale', 'Kaleler ve saraylar', '🏰', 'Turizm', n => n.t === 'Kale ve saray', { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_t_termal', 'Kaplıca ve termal merkezler', '♨️', 'Turizm', n => n.t === 'Termal', { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' });
  mk('n_doga', 'Tüm doğal güzellikler', '🏞️', 'Doğa', n => n.k === 'doga', { kaynak: 'Genel derleme; göller, mağaralar, şelaleler, kanyonlar, yaylalar, dağlar ve adalar. Noktalar ilçe merkezinde gösterilir.' });
  [['Göl', 'Göller'], ['Mağara', 'Mağaralar'], ['Şelale', 'Şelaleler'], ['Kanyon', 'Kanyonlar ve vadiler'], ['Yayla', 'Yaylalar'], ['Dağ', 'Dağlar ve zirveler'], ['Ada', 'Adalar']].forEach(([t, ad]) => mk('n_d_' + norm(t), ad, TUR_IK[t], 'Doğa', n => n.k === 'doga' && n.t === t, { kaynak: 'Genel derleme. Noktalar ilçe merkezinde gösterilir.' }));
  return L;
}
function noktaListesi(L) { return NOKTA.filter(L.f); }
function noktaCiz() {
  gNokta.innerHTML = '';
  const L = S.layer; if (!L || L.tip !== 'nokta' || S.game || S.view !== 'tr') return;
  const f = document.createDocumentFragment();
  if (L.yht) (TEMA.yht || []).forEach((h, k) => { f.appendChild(el('path', { d: h.d, class: 'yht-z' })); f.appendChild(el('path', { d: h.d, class: 'yht', 'data-h': k })); });
  const renk = n => TEMA_KAT[n.k].renk;
  noktaListesi(L).forEach(n => {
    const g = el('g', { class: 'pin' + (S.noktaSel === n.j ? ' sel' : ''), 'data-n': n.j });
    const c = el('circle', { cx: n.x, cy: n.y, r: 1, 'data-n': n.j }); c.style.stroke = renk(n);
    g.appendChild(c); const ie = ikonEl(noktaIk(n), n.x, n.y, 2); ie.dataset.n = n.j; g.appendChild(ie);
    f.appendChild(g);
  });
  gNokta.appendChild(f);
  noktaBoyut();
}
function noktaBoyut() {
  if (!gNokta.firstChild) return;
  const fs = fontSize(), r = fs * .95;
  gNokta.querySelectorAll('.pin').forEach(g => { const s = g.classList.contains('sel') ? 1.45 : 1; g.querySelector('circle').setAttribute('r', r * s); ikonBoy(g.querySelector('.pi,text'), r * 1.55 * s); });
  gNokta.querySelectorAll('.yht').forEach(p => p.setAttribute('stroke-dasharray', `${fs * 1.2} ${fs * .7}`));
}
function noktaSec(j, yak) {
  const n = NOKTA[j]; if (!n) return;
  S.noktaSel = j; S.layerSel = n.p || S.layerSel; S.ptab = 'sira';
  SFX.klik('ilce'); noktaCiz(); panel(); if (n.p) highlightSel(n.p); if (typeof SN !== "undefined" && SN.acik) snNokta(j);
  if (yak) { const w = 60; animVB(fitBox([n.x - w / 2, n.y - w / 4, n.x + w / 2, n.y + w / 4], 0)); }
}
function noktaKatmanAc(id, j) { katmanAc(id); if (j != null) noktaSec(j, true); }
function noktaPaneli(L) {
  const T = noktaListesi(L);
  let sel = '';
  if (S.noktaSel != null && NOKTA[S.noktaSel] && L.f(NOKTA[S.noktaSel])) {
    const n = NOKTA[S.noktaSel], il = n.p ? IL[n.p] : null, z = n.i != null ? ILCE[n.i] : null;
    sel = `<div class="box nbox" style="--nc:${TEMA_KAT[n.k].renk}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="nik">${noktaIk(n)}</span><div style="flex:1"><b style="font-size:16px">${esc(n.ad)}</b><div class="muted">${esc(n.t)}${il ? ' · ' + (z ? esc(ilceAdi(z)) + ', ' : '') + il.a : ''}</div></div><button class="tb" style="height:30px" onclick="S.noktaSel=null;noktaCiz();panel()">✕</button></div>${n.b ? `<p style="margin:8px 0 0">${esc(n.b)}</p>` : ''}${il ? `<div class="row" style="margin-top:10px">${z ? `<button class="btn alt" style="height:32px" onclick="go('il/${z.p}/${encodeURIComponent(z.a)}')">${esc(ilceAdi(z))} ›</button>` : ''}<button class="btn alt" style="height:32px" onclick="go('il/${il.p}')">${il.a} ›</button></div>` : ''}</div>`;
  }
  let filtre = '';
  let G = T;
  if (S.layerSel && S.noktaSel == null) { G = T.filter(n => n.p === S.layerSel); filtre = `<div class="osmd" style="margin-bottom:10px"><span><b>${IL[S.layerSel].a}</b>: ${G.length ? G.length + ' kayıt' : 'bu konuda kayıt yok'}</span><button class="tb" onclick="S.layerSel=null;highlightSel(0);panel()">Tümü</button></div>`; }
  const gr = {}; G.forEach(n => (gr[n.t] = gr[n.t] || []).push(n));
  const liste = Object.entries(gr).map(([t, A]) => `<h3>${TUR_IK[t] || ''} ${esc(t)} <span class="muted" style="text-transform:none;letter-spacing:0">${A.length}</span></h3><div class="list">${A.sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map(n => { const il = n.p ? IL[n.p] : null, z = n.i != null ? ILCE[n.i] : null; return `<button class="li${S.noktaSel === n.j ? ' on' : ''}" onclick="noktaSec(${n.j},true)"><span class="no" style="background:${TEMA_KAT[n.k].renk}18">${noktaIk(n)}</span><span class="nm">${esc(n.ad)}<small>${il ? (z ? esc(ilceAdi(z)) + ' · ' : '') + il.a : ''}</small></span></button>`; }).join('')}</div>`).join('');
  const yht = L.yht ? `<h3>🚄 Hızlı tren hatları</h3><div class="list">${(TEMA.yht || []).map(h => `<div class="li" style="cursor:default"><span class="no" style="background:#fee2e2">🚄</span><span class="nm">${esc(h.ad)}<small>yaklaşık güzergâh</small></span></div>`).join('')}</div>` : '';
  return `<div class="tiles t3" style="margin-bottom:10px">${tile('Kayıt', T.length)}${tile('İl sayısı', new Set(T.map(n => n.p).filter(Boolean)).size)}${tile('Tür', new Set(T.map(n => n.t)).size)}</div>` + sel + filtre + yht + liste;
}
// il paneli: Ekonomi sekmesi
function ilEkonomi(p) {
  const hepsi = URUNLER.filter(u => u.il.includes(p)).map(u => ({ u, r: u.il.indexOf(p) + 1 })).sort((a, b) => a.r - b.r);
  const urun = hepsi.filter(o => !TARIM_DISI.includes(o.u.kat));
  const chipBlok = (ik, bg, bas, A) => `<div class="sec"><div class="hd"><span class="e" style="background:${bg}">${ik}</span>${bas} <span class="muted" style="margin-left:auto;font-weight:600">${A.length || '—'}</span></div>${A.length ? `<div class="chips">${A.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b class="rk${o.r === 1 ? ' r1' : ''}" title="Türkiye'de ${o.r}. sırada">${o.r}.</b></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Öne çıkan kayıt yok.</p>'}</div>`;
  const kat = k => NOKTA.filter(n => n.k === k && n.p === p);
  const blok = (k, katman) => { const A = kat(k); const K = TEMA_KAT[k]; return `<div class="sec"><div class="hd"><span class="e" style="background:${K.renk}18">${K.ik}</span>${K.ad} <span class="muted" style="margin-left:auto;font-weight:600">${A.length || '—'}</span></div>${A.length ? `<div class="list">${A.map(n => `<button class="li" onclick="noktaKatmanAc('${katman}',${n.j})"><span class="no" style="background:${K.renk}18">${noktaIk(n)}</span><span class="nm">${esc(n.ad)}<small>${esc(n.t)}${n.i != null ? ' · ' + esc(ilceAdi(ILCE[n.i])) : ''}</small></span></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Bu ilde öne çıkan kayıt yok.</p>'}</div>`; };
  return `<div class="sec"><div class="hd"><span class="e" style="background:#fef3c7">🌾</span>Tarım ve hayvancılık <span class="muted" style="margin-left:auto;font-weight:600">${urun.length || '—'}</span></div>${urun.length ? `<div class="chips">${urun.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b class="rk${o.r === 1 ? ' r1' : ''}" title="Türkiye'de ${o.r}. sırada">${o.r}.</b></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Öne çıkan ürün kaydı yok.</p>'}</div>`
    + chipBlok('🏭', '#e0e7ff', 'Sanayi', hepsi.filter(o => o.u.kat === 'Sanayi')) + chipBlok('🧶', '#fce7f3', 'El sanatları', hepsi.filter(o => o.u.kat === 'El sanatları'))
    + blok('maden', 'n_maden') + blok('enerji', 'n_enerji') + blok('ulasim', 'n_ulasim') + blok('turizm', 'n_turizm') + blok('doga', 'n_doga')
    + `<div class="src">Tarım, sanayi ve el sanatları listeleri öne çıkan illeri gösteren genel bilgilerdir. Maden, enerji, ulaşım, turizm ve doğa noktaları genel derlemedir; tam liste değildir.</div>`;
}
let LAYERS = [];
function allLayers() { LAYERS = builtinLayers().concat(USER_LAYERS.map(u => ({ ...u, kat: 'Benim katmanlarım', tip: 'sayi', user: true }))); return LAYERS; }
allLayers();
const SEQ = ['#e6f4ef', '#bfe5d6', '#8fd0b9', '#5fb69b', '#3a9a7e'];
function layerColorFn(L) {
  if (!L) return null;
  if (L.tip === 'bolge') return p => BOLGELER[BOLGE_OF[p]].r;
  if (L.tip === 'nokta') { const c = {}; noktaListesi(L).forEach(n => { if (n.p) c[n.p] = (c[n.p] || 0) + 1; }); L._c = c; return p => { const v = c[p] || 0; return v === 0 ? '#eef1f5' : v === 1 ? '#fde7cf' : v === 2 ? '#fbcf9f' : '#f6ad66'; }; }
  if (L.tip === 'urun') return p => { const r = L.il.indexOf(+p); return r < 0 ? '#e9edf3' : r === 0 ? '#ea8a1f' : r < 3 ? '#f6b44a' : '#fcdc9c'; };
  const vals = Object.values(L.d).filter(v => v !== undefined && v !== null && !isNaN(v)).sort((a, b) => a - b);
  const q = L.esik || [0.2, 0.4, 0.6, 0.8].map(t => vals[Math.min(vals.length - 1, Math.floor(t * vals.length))]);
  L._q = q; const R = L.pal || SEQ;
  return p => { const v = L.d[p]; if (v === undefined || v === null || isNaN(v)) return '#e9edf3'; let k = 0; while (k < 4 && v > q[k]) k++; return R[k]; };
}

/* ================= DURUM ================= */
const S = { su: true, kkat: 'Tümü', mode: 'kesfet', view: 'tr', il: null, ilce: null, layer: null, layer2: null, konuAc: false, names: true, all: false, game: null };
const svg = $('#map'), gNokta = $('#gNokta'), gKoy = $('#gKoy'), gSu = $('#gSu'), gIl = $('#gIl'), gIlce = $('#gIlce'), gLbl = $('#gLbl'), gBorder = $('#gBorder');
let VB = [...FULL];
