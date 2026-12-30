const GEO = window.GEO;
/* ================= İKON SİSTEMİ (Fluent Emoji Flat, SVG) ================= */
const IKON = window.IKON || {};
const EMOJI_RE = /\p{RI}\p{RI}|(?:\p{Extended_Pictographic}|[#*0-9]\uFE0F\u20E3)(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const ikKey = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
const ikVar = e => !!IKON[ikKey(e)];
function ikonEl(e, cx, cy, sz) {
  const b = IKON[ikKey(e)], NS = 'http://www.w3.org/2000/svg';
  if (!b) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', cx); t.setAttribute('y', cy); t.setAttribute('font-size', sz); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.textContent = e; return t; }
  const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 32 32'); v.setAttribute('class', 'pi'); v.dataset.cx = cx; v.dataset.cy = cy;
  v.innerHTML = b; ikonBoy(v, sz); return v;
}
function ikonBoy(v, sz) { if (v.tagName === 'text') { v.setAttribute('font-size', sz); return; } v.setAttribute('width', sz); v.setAttribute('height', sz); v.setAttribute('x', v.dataset.cx - sz / 2); v.setAttribute('y', v.dataset.cy - sz / 2); }
const IK_ATLA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'svg', 'SVG', 'CANVAS']);
function ikonla(kok) {
  if (!kok || (kok.nodeType === 1 && (IK_ATLA.has(kok.tagName) || kok.closest('svg,select,textarea')))) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 ? (IK_ATLA.has(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT });
  const L = []; let n; while ((n = w.nextNode())) { EMOJI_RE.lastIndex = 0; if (EMOJI_RE.test(n.nodeValue)) L.push(n); }
  L.forEach(t => {
    const s = t.nodeValue, f = document.createDocumentFragment(); let son = 0, deg = false;
    for (const m of s.matchAll(EMOJI_RE)) {
      const b = IKON[ikKey(m[0])]; if (!b) continue;
      if (m.index > son) f.appendChild(document.createTextNode(s.slice(son, m.index)));
      const sp = document.createElement('span'); sp.className = 'ei'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = `<svg viewBox="0 0 32 32">${b}</svg>`; f.appendChild(sp);
      son = m.index + m[0].length; deg = true;
    }
    if (!deg) return;
    if (son < s.length) f.appendChild(document.createTextNode(s.slice(son).replace(/^\uFE0F/, '')));
    t.parentNode.replaceChild(f, t);
  });
}
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') ikonla(m.target.parentNode); else m.addedNodes.forEach(x => ikonla(x.nodeType === 3 ? x.parentNode : x)); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
document.addEventListener('DOMContentLoaded', () => ikonla(document.body));
ikonla(document.body);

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
  L.push({ id: 'nufus', ad: 'Nüfus (2025)', ik: '👥', kat: 'İstatistik', tip: 'sayi', birim: 'kişi', kaynak: 'TÜİK ADNKS 2025', d: v(x => x.nf) });
  L.push({ id: 'yogunluk', ad: 'Nüfus yoğunluğu', ik: '🏙️', kat: 'İstatistik', tip: 'sayi', birim: 'kişi/km²', kaynak: 'TÜİK nüfusu ÷ HGM yüzölçümü', d: v(x => Math.round(x.nf / x.km)) });
  L.push({ id: 'alan', ad: 'Yüzölçümü', ik: '📐', kat: 'İstatistik', tip: 'sayi', birim: 'km²', kaynak: 'MSB Harita Genel Müdürlüğü', d: v(x => x.km) });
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
  noktaCiz(); panel(); if (n.p) highlightSel(n.p);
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
  const chipBlok = (ik, bg, bas, A) => `<div class="sec"><div class="hd"><span class="e" style="background:${bg}">${ik}</span>${bas} <span class="muted" style="margin-left:auto;font-weight:600">${A.length || '—'}</span></div>${A.length ? `<div class="chips">${A.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b>· ${o.r}.</b></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Öne çıkan kayıt yok.</p>'}</div>`;
  const kat = k => NOKTA.filter(n => n.k === k && n.p === p);
  const blok = (k, katman) => { const A = kat(k); const K = TEMA_KAT[k]; return `<div class="sec"><div class="hd"><span class="e" style="background:${K.renk}18">${K.ik}</span>${K.ad} <span class="muted" style="margin-left:auto;font-weight:600">${A.length || '—'}</span></div>${A.length ? `<div class="list">${A.map(n => `<button class="li" onclick="noktaKatmanAc('${katman}',${n.j})"><span class="no" style="background:${K.renk}18">${noktaIk(n)}</span><span class="nm">${esc(n.ad)}<small>${esc(n.t)}${n.i != null ? ' · ' + esc(ilceAdi(ILCE[n.i])) : ''}</small></span></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Bu ilde öne çıkan kayıt yok.</p>'}</div>`; };
  return `<div class="sec"><div class="hd"><span class="e" style="background:#fef3c7">🌾</span>Tarım ve hayvancılık <span class="muted" style="margin-left:auto;font-weight:600">${urun.length || '—'}</span></div>${urun.length ? `<div class="chips">${urun.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b>· ${o.r}.</b></button>`).join('')}</div>` : '<p class="muted" style="margin:0">Öne çıkan ürün kaydı yok.</p>'}</div>`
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
  const vals = Object.values(L.d).filter(v => v !== null && !isNaN(v)).sort((a, b) => a - b);
  const q = [0.2, 0.4, 0.6, 0.8].map(t => vals[Math.min(vals.length - 1, Math.floor(t * vals.length))]);
  L._q = q;
  return p => { const v = L.d[p]; if (v === undefined || v === null || isNaN(v)) return '#e9edf3'; let k = 0; while (k < 4 && v > q[k]) k++; return SEQ[k]; };
}

/* ================= DURUM ================= */
const S = { su: true, kkat: 'Tümü', mode: 'kesfet', view: 'tr', il: null, ilce: null, layer: null, names: true, all: false, game: null };
const svg = $('#map'), gNokta = $('#gNokta'), gKoy = $('#gKoy'), gSu = $('#gSu'), gIl = $('#gIl'), gIlce = $('#gIlce'), gLbl = $('#gLbl'), gBorder = $('#gBorder');
let VB = [...FULL];

/* ================= ÇİZİM ================= */
const ilPaths = {};
ILS.forEach(x => {
  const p = el('path', { d: x.d, class: 'il', 'data-p': x.p });
  ilPaths[x.p] = p; gIl.appendChild(p);
});
// göller ve akarsular
(function () {
  const f = document.createDocumentFragment();
  GEO.su.forEach(r => f.appendChild(el('path', { d: r.d, class: 'riv' + (r.L >= 3 ? ' big' : r.a ? '' : ' sm') })));
  GEO.gol.forEach(g => f.appendChild(el('path', { d: g.d, class: 'gol' })));
  gSu.appendChild(f);
})();
function fillIl(p) {
  if (fizAktif()) return 'transparent';
  if (S.game) return GPAL[IL_COL[p] % GPAL.length];
  const f = layerColorFn.cur; if (f) return f(p);
  return PAL[IL_COL[p] % PAL.length];
}
function paint() {
  layerColorFn.cur = S.layer ? layerColorFn(S.layer) : null;
  svg.classList.toggle('game', !!S.game);
  for (const p in ilPaths) {
    const e = ilPaths[p];
    e.style.fill = fillIl(+p);
    e.classList.toggle('dim', S.view !== 'tr' && +p !== S.il);
    e.classList.toggle('sel', false);
    e.classList.toggle('off', !!(S.game && S.game.bolge && !BOLGELER[S.game.bolge].il.includes(+p)));
  }
  // ilçeler
  gIlce.innerHTML = ''; gBorder.innerHTML = '';
  let list = [];
  if (S.view !== 'tr') list = ILCELERI[S.il];
  else if (S.all && !S.game && S.mode !== 'fiziki') list = ILCE;
  const frag = document.createDocumentFragment();
  for (const x of list) {
    const e = el('path', { d: x.d, class: 'ilce', 'data-i': x.i });
    let c = PAL[ILCE_COL[x.i] % PAL.length];
    if (S.view === 'tr' && S.all) c = layerColorFn.cur ? layerColorFn.cur(x.p) : c;
    e.style.fill = c;
    if (S.view === 'ilce' && x.i === S.ilce) e.classList.add('sel');
    if (S.view === 'tr' && S.all) e.style.strokeWidth = '.25';
    frag.appendChild(e);
  }
  gIlce.appendChild(frag);
  const selP = gIlce.querySelector('.ilce.sel'); if (selP) gIlce.appendChild(selP);
  if (S.view === 'tr' && S.all) ILS.forEach(x => gBorder.appendChild(el('path', { d: x.d, class: 'ilborder' })));
  if (S.view !== 'tr') gBorder.appendChild(el('path', { d: IL[S.il].d, class: 'ilborder' }));
  labels();
  koyCiz();
  noktaCiz();
  legend();
  fizPaint();
}
function labels() {
  gLbl.innerHTML = '';
  if (!S.names || S.game) return;
  const fs = fontSize();
  const fit = (x, txt, cls = '') => { const e = el('text', { x: x.l[0], y: x.l[1], class: cls, 'data-lw': x.lw, 'data-ld': x.ld }, txt); gLbl.appendChild(e); return e; };
  if (S.view === 'tr') {
    if (!S.all) ILS.forEach(x => fit(x, x.a));
  } else {
    IL[S.il].n.forEach(p => fit(IL[p], IL[p].a, 'small'));
    ILCELERI[S.il].forEach(x => { const e = fit(x, x.a === 'Merkez' ? IL[x.p].a : x.a); if (S.view === 'ilce' && x.i === S.ilce) e.dataset.sel = 1; });
  }
  if (S.su) {
    const bb = S.view === 'tr' ? null : IL[S.il].bb;
    const icinde = l => !bb || (l[0] > bb[0] && l[0] < bb[2] && l[1] > bb[1] && l[1] < bb[3]);
    GEO.gol.filter(g => g.a && (bb ? g.s > .002 : g.s >= .03) && icinde(g.l)).forEach(g => gLbl.appendChild(el('text', { x: g.l[0], y: g.l[1], class: 'su', 'data-k': .82 }, g.a)));
    GEO.su.filter(r => r.a && r.l && (bb ? r.L > .8 : r.L >= 3.5) && icinde(r.l)).forEach(r => gLbl.appendChild(el('text', { x: r.l[0], y: r.l[1], class: 'su', 'data-k': .78, transform: `rotate(${r.l[2]} ${r.l[0]} ${r.l[1]})` }, r.a)));
  }
  fitLabels(fs);
}
// adı sınırın içine sığdır: yer yoksa küçült, çok küçülüyorsa gizle (yakınlaşınca görünür)
function fitLabels(fs) {
  gLbl.querySelectorAll('text').forEach(t => {
    if (t.dataset.k) { t.setAttribute('font-size', fs * t.dataset.k); return; }
    if (!t.dataset.lw) return;
    const base = t.classList.contains('small') ? fs * .9 : fs;
    const n = t.textContent.length, f = Math.min(base, +t.dataset.lw * .94 / (.6 * n), +t.dataset.ld * 1.9);
    const show = f >= base * .6 || t.dataset.sel;
    t.setAttribute('font-size', show ? Math.max(f, base * .6) : base);
    t.style.display = show ? '' : 'none';
    if (t.dataset.sel && S.view === 'ilce' && KOY[S.ilce] && KOY[S.ilce].durum === 'tamam') t.style.display = 'none'; // köyler görünürken ilçe adını gizle
  });
}
function fontSize() { // ekranda sabit piksel boyutu
  const w = svg.clientWidth || 800, h = svg.clientHeight || 400, k = Math.min(w / VB[2], h / VB[3]) || 1;
  const px = S.view === 'tr' ? Math.max(7.5, Math.min(12, w / 125)) : (w < 600 ? 11.5 : 14);
  return px / k;
}
function rescaleLabels() { fitLabels(fontSize()); koyBoyut(); noktaBoyut(); fizBoyut(); }

function legend() {
  const lg = $('#legend'); const L = S.layer;
  if (S.game) { lg.innerHTML = ''; return; }
  if (fizAktif()) { lg.innerHTML = fizLegend(); return; }
  if (!L) {
    if (S.view === 'tr') lg.innerHTML = S.all ? '<span class="muted">973 ilçe · kalın çizgiler il sınırlarıdır. Bir ilçeye tıklayarak sayfasını açabilirsiniz.</span>' : '<span class="muted hint">💡 Bölgeleri, nüfusu ve ürünleri görmek için üstteki <b>Konu Haritaları</b> sekmesini açın.</span>';
    else if (S.view === 'ilce') lg.innerHTML = `<span><i style="background:#fffbeb;border:2px solid #dc2626"></i>Seçili ilçe</span>` + Object.entries(KRENK).slice(0, 2).map(([n, c]) => `<span><i style="background:${c};border-radius:50%"></i>${n}</span>`).join('');
    else lg.innerHTML = `<span><i style="background:#e8edf3"></i>Komşu iller</span>`;
    return;
  }
  if (L.tip === 'bolge') { lg.innerHTML = Object.entries(BOLGELER).map(([b, o]) => `<span><i style="background:${o.r}"></i>${b}</span>`).join(''); return; }
  if (L.tip === 'nokta') { lg.innerHTML = `<b>${L.ik} ${esc(L.ad)}</b><span>${noktaListesi(L).length} nokta</span>${L.yht ? '<span><i style="background:#dc2626;height:4px;border-radius:2px"></i>Hızlı tren</span>' : ''}<span><i style="background:#fde7cf"></i>1 kayıt</span><span><i style="background:#fbcf9f"></i>2</span><span><i style="background:#f6ad66"></i>3+ kayıt olan il</span>`; return; }
  if (L.tip === 'urun') { lg.innerHTML = `<b>${L.ik} ${esc(L.ad)}</b><span><i style="background:#ea8a1f"></i>1. sıradaki il</span><span><i style="background:#f6b44a"></i>2–3.</span><span><i style="background:#fcdc9c"></i>Öne çıkan diğer iller</span>`; return; }
  const q = L._q || []; const ed = [Math.min(...Object.values(L.d)), ...q, Math.max(...Object.values(L.d))];
  lg.innerHTML = `<b>${L.ik || '📊'} ${esc(L.ad)}</b>` + SEQ.map((c, i) => `<span><i style="background:${c}"></i>${fmtShort(ed[i])}–${fmtShort(ed[i + 1])}</span>`).join('') + (L.birim ? `<span class="muted">(${esc(L.birim)})</span>` : '');
}
function fmtShort(v) { if (v === undefined) return ''; if (Math.abs(v) >= 1e6) return (v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' mn'; if (Math.abs(v) >= 1e4) return Math.round(v / 1e3).toLocaleString('tr-TR') + ' bin'; return (+v).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); }

/* ================= GÖRÜNÜM (viewBox) ================= */
function setVB(v) { VB = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' ')); rescaleLabels(); }
function fitBox(b, pad = .08) {
  let [x0, y0, x1, y1] = b; let w = x1 - x0, h = y1 - y0;
  x0 -= w * pad; y0 -= h * pad; w *= 1 + 2 * pad; h *= 1 + 2 * pad;
  const r = svg.clientWidth / Math.max(1, svg.clientHeight);
  if (w / h < r) { const nw = h * r; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / r; y0 -= (nh - h) / 2; h = nh; }
  return [x0, y0, w, h];
}
function animVB(t, ms = 450) {
  const s = [...VB], t0 = performance.now();
  cancelAnimationFrame(animVB.r);
  const step = n => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; setVB(s.map((v, i) => v + (t[i] - v) * e)); if (k < 1) animVB.r = requestAnimationFrame(step); };
  animVB.r = requestAnimationFrame(step);
}
function homeBox() { return fitBox([FULL[0], FULL[1], FULL[0] + FULL[2], FULL[1] + FULL[3]], .02); }

// zoom & pan
function svgPt(cx, cy) { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function zoomAt(cx, cy, k) {
  const p = svgPt(cx, cy); const [x, y, w, h] = VB;
  const nw = Math.min(FULL[2] * 1.6, Math.max(3, w * k)), kk = nw / w;
  setVB([p.x - (p.x - x) * kk, p.y - (p.y - y) * kk, w * kk, h * kk]);
}
svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { passive: false });
const ptrs = new Map(); let drag = null, moved = false, pinch = null;
svg.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, vb: [...VB] }; else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; drag = null; } });
svg.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.d / d); pinch.d = d; moved = true; return; }
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; if (moved) { const m = svg.getScreenCTM(); setVB([drag.vb[0] - dx / m.a, drag.vb[1] - dy / m.d, VB[2], VB[3]]); hideTip(); } }
});
const endPtr = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) drag = null; };
svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr); svg.addEventListener('pointerleave', e => { endPtr(e); hideTip(); });
$('#zIn').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.4); };
$('#zOut').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.4); };
$('#zFit').onclick = () => animVB(varsayilanKutu());
function varsayilanKutu() {
  const G = S.game;
  if (G && G.bolge) { const bb = G.havuz.reduce((a, x) => [Math.min(a[0], x.bb[0]), Math.min(a[1], x.bb[1]), Math.max(a[2], x.bb[2]), Math.max(a[3], x.bb[3])], [1e9, 1e9, -1e9, -1e9]); return fitBox(bb, .06); }
  if (S.view === 'ilce' && !G) return fitBox(ilceBB(S.ilce), .18);
  if (S.view !== 'tr' && !G) return fitBox(IL[S.il].bb);
  return homeBox();
}
$('#zHome').onclick = () => { if (S.game) { animVB(homeBox()); return; } go(''); };

// tıklama & ipucu
svg.addEventListener('click', e => {
  if (moved) return;
  const t = e.target;
  if (S.game) { if (t.classList.contains('il')) gameClick(+t.dataset.p, t, e); return; }
  if (fizAktif()) { const f = t.closest && t.closest('#gFiz [data-f]'); if (f) { const [k, i] = f.dataset.f.split(':'); fizSec(k, +i); return; } if (t.classList.contains('il')) fizIlSec(+t.dataset.p); return; }
  if (t.dataset && t.dataset.n !== undefined && t.closest('#gNokta')) { noktaSec(+t.dataset.n); return; }
  if (t.classList.contains('koy') || t.classList.contains('koyl') || t.classList.contains('kalan')) { koySec(+t.dataset.k); return; }
  if (t.classList.contains('ilce')) { const x = ILCE[+t.dataset.i]; if (S.view === 'ilce' && x.i === S.ilce) { if (S.koy != null) koyGeri(); return; } go(`il/${x.p}/${encodeURIComponent(x.a)}`); return; }
  if (t.classList.contains('il')) { const p = +t.dataset.p; if (S.view === 'tr' && S.layer && S.mode === 'konu') { S.layerSel = p; if (S.noktaSel != null) { S.noktaSel = null; noktaCiz(); } panel(); highlightSel(p); return; } go(`il/${p}`); }
});
const tip = $('#tip');
function hideTip() { tip.style.display = 'none'; }
svg.addEventListener('mousemove', e => {
  if (drag && moved) return;
  const t = e.target; let h = '';
  if (S.game) { hideTip(); return; }
  if (fizAktif()) h = fizTip(e, t);
  else if ((t.classList.contains('koy') || t.classList.contains('koyl') || t.classList.contains('kalan')) && KOY[S.ilce] && KOY[S.ilce].liste) { const k = KOY[S.ilce].liste[+t.dataset.k]; h = `<b>${esc(k.ad)}</b><br><small>${k.tur}${k.nf ? ' · ' + nf(k.nf) + ' kişi' : ''}</small>`; }
  else if (t.dataset && t.dataset.n !== undefined && t.closest('#gNokta')) { const n = NOKTA[+t.dataset.n]; h = `<b>${noktaIk(n)} ${esc(n.ad)}</b><br><small>${esc(n.t)}${n.p ? ' · ' + IL[n.p].a : ''}</small>`; }
  else if (t.classList.contains('yht')) { h = `<b>🚄 ${esc(TEMA.yht[+t.dataset.h].ad)}</b><br><small>yaklaşık güzergâh</small>`; }
  else if (t.classList.contains('ilce')) { const x = ILCE[+t.dataset.i]; h = `<b>${esc(x.a)}</b><br><small>${IL[x.p].a} · ${nf(x.nf || 0)} kişi · ${nf(x.kc || 0)} köy</small>`; }
  else if (t.classList.contains('il')) {
    const x = IL[+t.dataset.p]; h = `<b>${x.a}</b> <small>· ${String(x.p).padStart(2, '0')}</small><br><small>${BOLGE_OF[x.p]} Bölgesi</small>`;
    const L = S.layer; if (L && L.tip === 'sayi') h += `<br>${esc(L.ad)}: <b>${L.d[x.p] !== undefined ? fmtVal(L.d[x.p], L) : '—'}</b>`;
    if (L && L.tip === 'nokta') { const A = noktaListesi(L).filter(n => n.p === x.p); h += `<br>${L.ik} ${esc(L.ad)}: <b>${A.length || 'kayıt yok'}</b>` + (A.length ? '<br><small>' + A.slice(0, 4).map(n => esc(n.ad)).join(', ') + (A.length > 4 ? '…' : '') + '</small>' : ''); }
    if (L && L.tip === 'urun') { const r = L.il.indexOf(x.p); h += `<br>${L.ik} ${esc(L.ad)}: <b>${r < 0 ? 'öne çıkmıyor' : (r + 1) + '. sırada'}</b>`; }
  }
  if (!h) { hideTip(); return; }
  tip.innerHTML = h; tip.style.display = 'block';
  const W = innerWidth; tip.style.left = Math.min(W - 270, e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
});
function fmtVal(v, L) { return (+v).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + (L.birim ? ' ' + L.birim : ''); }
function highlightSel(p) { for (const k in ilPaths) ilPaths[k].classList.toggle('sel', +k === p); }

/* ================= GEOMETRİ YARDIMCILARI ================= */
function km(a, b) { const R = 6371, t = Math.PI / 180; const dLa = (b[1] - a[1]) * t, dLo = (b[0] - a[0]) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const YON = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'];
const YON_EK = ['kuzeyinde', 'kuzeydoğusunda', 'doğusunda', 'güneydoğusunda', 'güneyinde', 'güneybatısında', 'batısında', 'kuzeybatısında'];
function yon(a, b) { const dx = (b[0] - a[0]) * Math.cos(39 * Math.PI / 180), dy = b[1] - a[1]; const ang = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360; return Math.round(ang / 45) % 8; }
function konumIc(x) {
  const b = IL[x.p].bb, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, w = b[2] - b[0], h = b[3] - b[1];
  const dx = (x.l[0] - cx) / w, dy = (x.l[1] - cy) / h;
  const ns = dy < -.17 ? 'kuzey' : dy > .17 ? 'güney' : '', ew = dx < -.17 ? 'batı' : dx > .17 ? 'doğu' : '';
  if (!ns && !ew) return 'orta kesiminde';
  return (ns + ew) + (ns + ew === 'kuzey' || ns + ew === 'güney' ? 'inde' : 'sında');
}
function liste(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1]; }
function gen(s) { // ilgi eki: Sinop'un, Kastamonu'nun, Rize'nin
  const l = trLow(s), m = l.match(/[aeıioöuü](?=[^aeıioöuü]*$)/); const v = m ? m[0] : 'e';
  const e = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v];
  return s + "'" + (/[aeıioöuü]$/.test(l) ? 'n' : '') + e;
}

/* ================= PANEL ================= */
const panelEl = $('#panel');
const KAYNAK = 'Nüfus, köy ve mahalle sayıları: TÜİK MEDAS / ADNKS 2025 (turkiye-api derlemesi, MIT). Yüzölçümü: MSB Harita Genel Müdürlüğü. Sınırlar: geoBoundaries (CC BY 4.0). Koordinat ve uzaklıklar harita geometrisinden hesaplanmış yaklaşık değerlerdir. Ürün haritaları öne çıkan üretici illeri gösteren genel bilgilerdir. Fiziki harita yükseltisi: AWS Terrain Tiles (SRTM, GMTED, ETOPO1; Mapzen/AWS Open Data). İkonlar: Microsoft Fluent Emoji (MIT lisansı).';
function ptab(t) { S.ptab = t; panel(); const b = panelEl.querySelector('.pb'); if (b) b.scrollTop = 0; }
function shell(o) {
  const tabs = o.tabs ? `<div class="seg">${o.tabs.map(([k, ad]) => `<button class="${k === o.cur ? 'on' : ''}" onclick="ptab('${k}')">${ad}</button>`).join('')}</div>` : '<div style="height:14px"></div>';
  setTimeout(hashYaz, 0);
  panelEl.innerHTML = `<div class="handle"></div><div class="ph"><div class="over">${o.over || ''}</div><div class="ttl"><h2>${o.title}</h2>${o.act || ''}</div>${o.sub ? `<p class="sub">${o.sub}</p>` : ''}${tabs}</div><div class="pb">${o.body}</div>`;
}
const curTab = (list, def) => list.some(t => t[0] === S.ptab) ? S.ptab : def;
const plk = p => String(p).padStart(2, '0');
const tile = (lbl, val, small = '') => `<div class="tile"><span>${lbl}</span><b title="${String(val).replace(/<[^>]+>/g, '')}">${val}</b>${small ? `<small>${small}</small>` : ''}</div>`;
const liRow = (no, nm, sub, vl, on, bar) => `<button class="li" onclick="${on}"><span class="no">${no}</span><span class="nm">${nm}${sub ? `<small>${sub}</small>` : ''}${bar !== undefined ? `<div class="bar-in"><i style="width:${Math.max(2, bar)}%"></i></div>` : ''}</span><span class="vl">${vl}</span></button>`;

const GENIS = matchMedia('(min-width:1360px)');
GENIS.addEventListener('change', () => render());
function ikiSutun() { return (S.mode === 'konu' || S.mode === 'fiziki') && S.view === 'tr' && GENIS.matches; }
function kpanelCiz() {
  const k = $('#kpanel'), eski = k.querySelector('.kpb'), sc = eski ? eski.scrollTop : 0;
  k.innerHTML = `<div class="kph"><div class="over">Konu haritaları</div><h2>Konular</h2><p class="sub">${LAYERS.length} harita · seçtiğiniz konu yandaki panelde açılır</p></div><div class="kpb">${konuListe(S.layer)}</div>`;
  k.querySelector('.kpb').scrollTop = sc;
}
function panel() {
  const iki = ikiSutun();
  if (document.body.classList.contains('konu2') !== iki) { document.body.classList.toggle('konu2', iki); setTimeout(() => dispatchEvent(new Event('resize')), 30); }
  document.body.classList.toggle('fizmod', iki && S.mode === 'fiziki');
  if (iki) { if (S.mode === 'fiziki') fizSolCiz(); else { allLayers(); kpanelCiz(); } }
  if (S.mode === 'oyun') return panelOyun();
  if (S.mode === 'fiziki' && S.view === 'tr') return panelFiz();
  if (S.mode === 'veri') return panelVeri();
  if (S.mode === 'konu' && S.view === 'tr') return panelKonu();
  if (S.view === 'tr') return panelTR();
  if (S.view === 'il') return panelIl(S.il);
  if (S.koy != null && KOY[S.ilce] && KOY[S.ilce].durum === 'tamam' && KOY[S.ilce].liste[S.koy]) return panelKoy();
  if (S.resmi != null && resmi(S.ilce)[S.resmi]) return panelResmi();
  return panelIlce(S.ilce);
}
function crumb() {
  const c = $('#crumb');
  if (S.game) { c.innerHTML = `<b>${S.game.def.e} ${esc(S.game.def.ad)}</b>`; return; }
  if (S.view === 'tr' && S.mode === 'fiziki') { c.innerHTML = '<b>Türkiye Fiziki Haritası</b>'; return; }
  if (S.view === 'tr') { c.innerHTML = `<b>${S.layer && S.mode === 'konu' ? esc(S.layer.ad) + ' Haritası' : 'Türkiye Haritası'}</b>`; return; }
  const il = IL[S.il];
  let h = `<a onclick="go('')">Türkiye</a> ›`;
  if (S.view === 'il') h += ` <b>${il.a}</b>`;
  else h += ` <a onclick="go('il/${il.p}')">${il.a}</a> › <b>${esc(ILCE[S.ilce].a)}</b>`;
  c.innerHTML = h;
}

/* ---------- Türkiye ---------- */
function panelTR() {
  const tabs = [['ozet', 'Özet'], ['iller', 'İller (81)'], ['bolgeler', 'Bölgeler']];
  const cur = curTab(tabs, 'ozet');
  const byN = [...ILS].sort((a, b) => b.nf - a.nf), byK = [...ILS].sort((a, b) => b.km - a.km);
  let body = '';
  if (cur === 'ozet') {
    const mx = byN[0].nf;
    body = `<div class="tiles">${tile('Toplam nüfus (2025)', nf(TOPLAM_NUF))}${tile('İl / ilçe', '81 / 973')}${tile('En kalabalık il', byN[0].a, nf(byN[0].nf) + ' kişi')}${tile('Yüzölçümü en büyük il', byK[0].a, '≈ ' + nf(byK[0].km) + ' km²')}${tile('En az nüfuslu il', byN[80].a, nf(byN[80].nf) + ' kişi')}${tile('Yüzölçümü en küçük il', byK[80].a, '≈ ' + nf(byK[80].km) + ' km²')}</div>
    <h3>En kalabalık 10 il</h3><div class="list">${byN.slice(0, 10).map((x, i) => liRow(i + 1, x.a, '', fmtShort(x.nf), `go('il/${x.p}')`, x.nf / mx * 100)).join('')}</div>
    <h3>Keşfetmeye başlayın</h3>
    <div class="gcards">
      <button class="gcard" onclick="setMode('konu')"><span class="e" style="background:#ecfdf5">📊</span><span class="t"><b>Konu haritaları</b><span>Nüfus, bölgeler ve 26 tarım ürünü</span></span><span class="go">›</span></button>
      <button class="gcard" onclick="setMode('oyun')"><span class="e" style="background:#fef2f2">🎯</span><span class="t"><b>Harita oyunları</b><span>İli bul, plaka avı, iki kişilik düello</span></span><span class="go">›</span></button>
    </div><div class="src">${KAYNAK}</div>`;
  } else if (cur === 'iller') {
    body = `<input type="text" id="ilf" placeholder="İl süz… (ad veya plaka)" oninput="ilSuz(this.value)" style="margin-bottom:8px"><div class="list" id="illist">${ilListe('')}</div>`;
  } else {
    body = Object.entries(BOLGELER).map(([b, o]) => {
      const n = o.il.reduce((a, q) => a + IL[q].nf, 0), k = o.il.reduce((a, q) => a + IL[q].km, 0);
      return `<button class="gcard" style="margin-bottom:8px" onclick="bolgeGoster('${b}')"><span class="e" style="background:${o.r}"></span><span class="t"><b>${b} Bölgesi</b><span>${o.il.length} il · ${fmtShort(n)} kişi · ≈ ${nf(k)} km²</span></span><span class="go">›</span></button>`;
    }).join('');
  }
  shell({ over: 'Türkiye Cumhuriyeti', title: 'Türkiye', sub: 'Bir ile dokunarak ilçelerini, meşhur yemeklerini, ürünlerini ve görülecek yerlerini inceleyin.', tabs, cur, body });
}
function ilListe(f) {
  const v = norm(f);
  return [...ILS].sort((a, b) => a.p - b.p).filter(x => !v || norm(x.a).includes(v) || plk(x.p).startsWith(v))
    .map(x => liRow(plk(x.p), x.a, BOLGE_OF[x.p] + ' Bölgesi', fmtShort(x.nf), `go('il/${x.p}')`)).join('') || '<p class="muted">Sonuç yok.</p>';
}
function ilSuz(v) { $('#illist').innerHTML = ilListe(v); }
function bolgeGoster(b) { S.mode = 'konu'; setTabs(); S.layer = LAYERS.find(l => l.id === 'bolge'); S.layerSel = BOLGELER[b].il[0]; S.ptab = 'sira'; render(); }

/* ---------- İl ---------- */
function panelIl(p) {
  const x = IL[p], ilc = ILCELERI[p], b = BOLGE_OF[p];
  const enBuyuk = [...ilc].sort((a, c) => c.km - a.km)[0];
  const ic = ICERIK[p] || { y: [], u: [], g: [] };
  const urunH = URUNLER.filter(u => u.il.includes(p)).map(u => ({ u, r: u.il.indexOf(p) + 1 })).sort((a, c) => a.r - c.r);
  const urun = urunH.filter(o => !TARIM_DISI.includes(o.u.kat)), elS = urunH.filter(o => o.u.kat === 'El sanatları');
  const tabs = [['genel', 'Genel'], ['kultur', 'Meşhurları'], ['ekonomi', 'Ekonomi'], ['ilceler', `İlçeler (${ilc.length})`]];
  const cur = curTab(tabs, 'genel');
  const tags = (a, c) => a.length ? `<div class="tags">${a.map(t => `<span class="tag ${c}">${esc(t)}</span>`).join('')}</div>` : '<p class="muted">Henüz eklenmedi.</p>';
  let body = '';
  if (cur === 'genel') {
    body = `<p>${x.a}, ${b} Bölgesi'nde yer alan ve plaka kodu ${plk(p)} olan ildir. ${ilc.length} ilçesi vardır; yüzölçümü bakımından en büyük ilçesi ${ilceAdi(enBuyuk)} ilçesidir. 2025 yılı nüfusu ${nf(x.nf)} kişidir ve nüfusa göre Türkiye'de ${R_NUF[p]}. sıradadır.</p>
    <div class="tiles t3" style="margin:12px 0">${tile('Nüfus 2025', fmtShort(x.nf), R_NUF[p] + '. sıra')}${tile('Yüzölçümü', nf(x.km) + ' km²', R_KM[p] + '. sıra')}${tile('Yoğunluk', nf(x.nf / x.km) + '/km²', R_YOG[p] + '. sıra')}${tile('Köy sayısı', nf(x.kc || 0), x.kc ? R_KOY[p] + '. sıra' : 'büyükşehir: köyler mahalle oldu')}${tile('Mahalle sayısı', nf(x.mc || 0))}${tile('Belediye', nf(x.bc || 0))}</div>
    <table class="kv">
      <tr><td>Plaka kodu</td><td>${plk(p)}</td></tr>
      <tr><td>Bölge</td><td>${b}</td></tr>
      <tr><td>Nüfus (2025)</td><td>${nf(x.nf)} kişi</td></tr>
      <tr><td>İlçe sayısı</td><td>${ilc.length}</td></tr>
      <tr><td>Büyükşehir</td><td>${x.bs ? 'Evet' : 'Hayır'}</td></tr>
      <tr><td>Denize kıyısı</td><td>${x.kiyi ? 'Var' : 'Yok'}</td></tr>
      ${x.alt !== undefined ? `<tr><td>İl merkezinin rakımı</td><td>${nf(x.alt)} m</td></tr>` : ''}
      ${x.tel ? `<tr><td>Telefon alan kodu</td><td>${x.tel.map(c => '0' + c).join(', ')}</td></tr>` : ''}
      <tr><td>En kalabalık ilçe</td><td>${esc(ilceAdi([...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0))[0]))}</td></tr>
      <tr><td>Yüzölçümü en büyük ilçe</td><td>${esc(ilceAdi(enBuyuk))}</td></tr>
      <tr><td>Koordinat (orta nokta)</td><td>${x.ll[1].toFixed(4)}, ${x.ll[0].toFixed(4)}</td></tr>
    </table>
    <h3>Komşu iller (${x.n.length})</h3>
    <div class="chips">${x.n.map(q => `<button class="chip" onclick="go('il/${q}')">${IL[q].a}</button>`).join('')}</div>
    <div class="src">${KAYNAK}</div>`;
  } else if (cur === 'ekonomi') {
    body = ilEkonomi(p);
  } else if (cur === 'kultur') {
    body = `<div class="sec"><div class="hd"><span class="e" style="background:#fff4e5">🍽️</span>Meşhur yemekleri</div>${tags(ic.y, 'y')}</div>
    <div class="sec"><div class="hd"><span class="e" style="background:#eaf7ee">⭐</span>Meşhur ürünleri</div>${tags(ic.u, 'u')}</div>
    <div class="sec"><div class="hd"><span class="e" style="background:#eaf2ff">📍</span>Görülecek yerler</div>${tags(ic.g, 'g')}</div>
    ${urun.length ? `<div class="sec"><div class="hd"><span class="e" style="background:#fef3c7">🌾</span>Öne çıktığı tarım ve hayvancılık ürünleri</div><div class="chips">${urun.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b>· ${o.r}.</b></button>`).join('')}</div></div>` : ''}
    ${elS.length ? `<div class="sec"><div class="hd"><span class="e" style="background:#fce7f3">🧶</span>El sanatları</div><div class="chips">${elS.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad}</button>`).join('')}</div></div>` : ''}`;
  } else {
    const mx = Math.max(...ilc.map(i => i.km));
    const mxn = Math.max(...ilc.map(i => i.nf || 0));
    body = `<div class="list">${[...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).map((i, k) => liRow(k + 1, esc(ilceAdi(i)), `${nf(i.km)} km² · ${nf(i.kc || 0)} köy · ${nf(i.mc || 0)} mahalle`, fmtShort(i.nf || 0), `go('il/${p}/${encodeURIComponent(i.a)}')`, (i.nf || 0) / mxn * 100)).join('')}</div><p class="muted" style="margin-top:8px">İlçeler 2025 nüfusuna göre sıralanmıştır.</p>`;
  }
  shell({ over: `<span class="pl">Plaka ${plk(p)}</span> ${b} Bölgesi`, title: x.a, act: `<button class="tb" onclick="go('')" title="Türkiye'ye dön">✕</button>`, tabs, cur, body });
}

/* ---------- İlçe ---------- */
function panelIlce(i) {
  const x = ILCE[i], il = IL[x.p], ilc = ILCELERI[x.p];
  const merk = ILCE[il.c];
  const sira = [...ilc].sort((a, b) => b.km - a.km).findIndex(z => z.i === i) + 1;
  const pay = x.km / il.km * 100;
  const ic = x.n.filter(j => ILCE[j].p === x.p), dis = x.n.filter(j => ILCE[j].p !== x.p);
  const gr = {}; ic.forEach(j => { const d = yon(x.ll, ILCE[j].ll); (gr[d] = gr[d] || []).push(ILCE[j].a); });
  const yonMetni = Object.keys(gr).sort((a, b) => a - b).map(d => `${YON_EK[d]} ${liste(gr[d])}`);
  const disG = {}; dis.forEach(j => { const z = ILCE[j]; (disG[z.p] = disG[z.p] || []).push(z.a); });
  const disMetni = Object.entries(disG).map(([p, a]) => `${gen(IL[p].a)} ${liste(a)} ${a.length > 1 ? 'ilçeleri' : 'ilçesi'}`);
  const merkezde = x.i === merk.i;
  const uz = km(x.ll, merk.ll), yy = yon(merk.ll, x.ll);
  const KD = KOY[i];
  const tabs = [['kunye', 'Künye'], ['koyler', `Köyler${KD && KD.durum === 'tamam' ? ' (' + KD.liste.length + ')' : ''}`], ['konum', 'Nerede?'], ['komsu', `Komşular (${x.n.length})`]];
  const cur = curTab(tabs, 'kunye');
  let body = '';
  if (cur === 'kunye') {
    const nsIl = [...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).findIndex(z => z.i === i) + 1;
    body = `<div class="tiles t3" style="margin-bottom:8px">${tile('Nüfus 2025', nf(x.nf || 0), `ilde ${nsIl}. · Türkiye ${R_ILCE_NF[i]}.`)}${tile('Yüzölçümü', nf(x.km) + ' km²', `ilde ${sira}. · ilin %${pay.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}'i`)}${tile('Yoğunluk', nf((x.nf || 0) / x.km) + '/km²')}</div>
    <div class="tiles t3" style="margin-bottom:12px">${tile('Köy', nf(x.kc || 0))}${tile('Mahalle', nf(x.mc || 0))}${tile('İl merkezine', merkezde ? 'Merkez' : '≈ ' + nf(uz) + ' km', merkezde ? 'il merkezi' : YON[yy] + ' yönünde')}</div>
    <table class="kv">
      <tr><td>Bağlı il</td><td><a onclick="go('il/${il.p}')" style="cursor:pointer">${il.a}</a></td></tr>
      <tr><td>Bölge</td><td>${BOLGE_OF[il.p]}</td></tr>
      <tr><td>Plaka kodu</td><td>${plk(il.p)}</td></tr>
      <tr><td>Belediye sayısı</td><td>${nf(x.bc || 0)}</td></tr>
      <tr><td>Komşu ilçe sayısı</td><td>${x.n.length}${dis.length ? ` (${dis.length} tanesi başka ilde)` : ''}</td></tr>
      <tr><td>Koordinatlar</td><td>${x.ll[1].toFixed(4)}, ${x.ll[0].toFixed(4)}</td></tr>
      <tr><td>İl içindeki konumu</td><td>${konumIc(x).replace(/(inde|sında)$/, '').replace(/^./, c => c.toLocaleUpperCase('tr'))}</td></tr>
    </table>
    <div class="src">${KAYNAK}</div>`;
  } else if (cur === 'koyler') {
    body = koyOzet(i) + `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px"><input type="text" id="kSuz" placeholder="Köy veya mahalle ara…" oninput="koySuz(this.value)" style="flex:1"><div class="opt" style="flex:none"><button class="${S.ksir !== 'nf' ? 'on' : ''}" onclick="S.ksir='ad';koySuz($('#kSuz').value);this.parentNode.children[1].classList.remove('on');this.classList.add('on')">A–Z</button><button class="${S.ksir === 'nf' ? 'on' : ''}" onclick="S.ksir='nf';koySuz($('#kSuz').value);this.parentNode.children[0].classList.remove('on');this.classList.add('on')">Nüfus</button></div></div><div class="list" id="koylist">${koyListeHTML(i, '')}</div><div class="src">Köy ve mahalle listesi ile nüfuslar: TÜİK MEDAS / ADNKS 2025 (turkiye-api derlemesi). Haritadaki konumlar: © OpenStreetMap katkıda bulunanlar (ODbL), turkey-admin-units-osm 2026-09 derlemesi; uygulamaya gömülüdür, internet gerekmez.</div>`;
  } else if (cur === 'konum') {
    body = `<p>${esc(x.a)}, ${il.a} iline bağlı olup ilin ${konumIc(x)} yer alır.${merkezde ? ` ${il.a} il merkezi bu ilçededir.` : ` İl merkezine kuş uçuşu yaklaşık ${nf(uz)} km uzaklıkta, merkezin ${YON_EK[yy]} bulunur.`}</p>
    ${yonMetni.length ? `<p>${esc(x.a)} ilçesinin ${il.a} içindeki komşuları şöyledir: ${yonMetni.join(', ')} bulunur.</p>` : ''}
    ${disMetni.length ? `<p>${esc(x.a)} aynı zamanda il sınırında yer alır; ${liste(disMetni)} ile komşudur.</p>` : ''}
    ${x.nf ? `<p>2025 yılı itibarıyla ${esc(x.a)} ilçesinin nüfusu ${nf(x.nf)} kişi olup ${gen(il.a)} ${ilc.length} ilçesi içinde ${[...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).findIndex(z => z.i === i) + 1}. sırada, Türkiye'deki 973 ilçe arasında ise ${R_ILCE_NF[i]}. sırada yer alır. Kilometrekareye yaklaşık ${nf(x.nf / x.km)} kişi düşer. İlçede ${nf(x.kc || 0)} köy ve ${nf(x.mc || 0)} mahalle bulunur.</p>` : ''}
    <p>${nf(x.km)} km²'lik alanıyla ${gen(il.a)} ${ilc.length} ilçesi arasında yüzölçümü bakımından ${sira}. sırada yer alır ve il yüzölçümünün %${pay.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} kadarını kaplar.</p>`;
  } else {
    body = `<div class="list">${x.n.map(j => { const z = ILCE[j]; const d = yon(x.ll, z.ll); return liRow(z.p === x.p ? '•' : plk(z.p), esc(z.a), (z.p !== x.p ? IL[z.p].a + ' · ' : '') + YON[d] + 'de', nf(z.km) + ' km²', `go('il/${z.p}/${encodeURIComponent(z.a)}')`); }).join('')}</div>`;
  }
  shell({ over: `<span class="pl">${plk(il.p)}</span> ${il.a} ilçesi`, title: esc(x.a), act: `<button class="tb" onclick="go('il/${il.p}')" title="${il.a} haritasına dön">↩</button>`, tabs, cur, body });
}

/* ---------- Konu haritaları ---------- */
function katmanAc(id) { S.noktaSel = null; S.mode = 'konu'; setTabs(); S.layer = LAYERS.find(l => l.id === id); if (S.layer) { S.kacik = S.layer.kat; S.kgrp = grupOf(S.kacik); } S.layerSel = null; S.ptab = 'sira'; if (S.view !== 'tr') { go(''); return; } render(); }
const KONU_SIRA = ['İstatistik', 'Meyve', 'Sebze', 'Tahıl', 'Baklagil', 'Endüstri bitkisi', 'Süs ve tıbbi bitki', 'Hayvancılık', 'Sanayi', 'El sanatları', 'Maden', 'Enerji', 'Ulaşım', 'Turizm', 'Doğa', 'Benim katmanlarım'];
const KISA = { 'Endüstri bitkisi': 'Endüstri', 'Süs ve tıbbi bitki': 'Süs/tıbbi', 'Benim katmanlarım': 'Benim' };
const KAT_IK = { 'İstatistik': '📊', 'Meyve': '🍎', 'Sebze': '🍅', 'Tahıl': '🌾', 'Baklagil': '🌱', 'Endüstri bitkisi': '🌻', 'Süs ve tıbbi bitki': '🌹', 'Hayvancılık': '🐄', 'Maden': '⛏️', 'Enerji': '⚡', 'Ulaşım': '🚆', 'Turizm': '🏖️', 'Sanayi': '🏭', 'El sanatları': '🧶', 'Doğa': '🏞️', 'Benim katmanlarım': '⭐' };
const KGRUP = [
  ['Genel', '📊', ['İstatistik', 'Benim katmanlarım']],
  ['Tarım', '🌾', ['Meyve', 'Sebze', 'Tahıl', 'Baklagil', 'Endüstri bitkisi', 'Süs ve tıbbi bitki', 'Hayvancılık']],
  ['Ekonomi', '🏭', ['Sanayi', 'El sanatları', 'Maden', 'Enerji']],
  ['Gezi ve doğa', '🧭', ['Turizm', 'Doğa', 'Ulaşım']]
];
const grupOf = k => (KGRUP.find(g => g[2].includes(k)) || KGRUP[0])[0];
function konuListe(L) {
  if (!S.kacik) S.kacik = L ? L.kat : 'İstatistik';
  if (!S.kgrp) S.kgrp = grupOf(S.kacik);
  return `<input type="text" id="kAra" placeholder="Konu ara… (ör. fındık, mağara, nüfus)" oninput="konuAra()" autocomplete="off" style="margin-bottom:10px" value="${esc(S.kq || '')}"><div id="kList">${konuGovde(L, S.kq || '')}</div>
  <button class="lnk" onclick="setMode('veri')">➕ Kendi verinle yeni konu haritası oluştur</button>`;
}
const KAT_RENK = { 'İstatistik': '#2563eb', 'Meyve': '#dc2626', 'Sebze': '#ea580c', 'Tahıl': '#ca8a04', 'Baklagil': '#65a30d', 'Endüstri bitkisi': '#d97706', 'Süs ve tıbbi bitki': '#db2777', 'Hayvancılık': '#a16207', 'Sanayi': '#4f46e5', 'El sanatları': '#c026d3', 'Maden': '#78350f', 'Enerji': '#b45309', 'Ulaşım': '#1d4ed8', 'Turizm': '#be185d', 'Doğa': '#15803d', 'Benim katmanlarım': '#7c3aed' };
function konuMeta(l) {
  if (l.user) return 'Kendi verin · ' + Object.keys(l.d || {}).length + ' il';
  if (l.tip === 'urun') return l.il.length + ' öne çıkan il';
  if (l.tip === 'nokta') { const n = noktaListesi(l).length; return n ? n + ' yer · harita noktası' : 'Hat haritası'; }
  if (l.tip === 'bolge') return '7 bölge';
  return '81 il · ' + (l.birim || 'değer');
}
function konuKart(l, L) { return `<button class="kt ${L && L.id === l.id ? 'on' : ''}" style="--kc:${KAT_RENK[l.kat] || '#64748b'}" onclick="katmanAc('${l.id}')" title="${esc(l.ad)}"><span class="ki">${l.ik || '📊'}</span><span class="kx"><b>${esc(l.ad)}</b><small>${konuMeta(l)}</small></span><span class="kch">›</span></button>`; }
function konuSec(g, k) { if (g) { S.kgrp = g; const G = KGRUP.find(x => x[0] === g); S.kacik = G[2].find(c => LAYERS.some(l => l.kat === c)) || G[2][0]; } if (k) S.kacik = k; konuAra(); }
function konuGovde(L, q) {
  const v = norm(q || '');
  if (v) {
    const r = LAYERS.filter(l => norm(l.ad).includes(v) || norm(l.kat).includes(v));
    if (!r.length) return '<p class="muted">Bu aramaya uygun konu yok.</p>';
    const gr = {}; r.forEach(l => (gr[l.kat] = gr[l.kat] || []).push(l));
    return Object.entries(gr).map(([k, ls]) => `<div class="kbas">${KAT_IK[k] || '📁'} ${esc(k)} <small>${ls.length}</small></div><div class="kgrid">${ls.map(l => konuKart(l, L)).join('')}</div>`).join('');
  }
  const gruplar = KGRUP.filter(g => g[2].some(k => LAYERS.some(l => l.kat === k)));
  if (!gruplar.some(g => g[0] === S.kgrp)) S.kgrp = gruplar[0][0];
  const G = gruplar.find(g => g[0] === S.kgrp);
  const katlar = G[2].filter(k => LAYERS.some(l => l.kat === k));
  if (!katlar.includes(S.kacik)) S.kacik = katlar[0];
  const say = g => LAYERS.filter(l => g[2].includes(l.kat)).length;
  const seg = `<div class="kseg">${gruplar.map(g => `<button class="${g[0] === S.kgrp ? 'on' : ''}" onclick="konuSec('${g[0]}')"><span>${g[1]}</span>${g[0]}<small>${say(g)}</small></button>`).join('')}</div>`;
  const cips = katlar.length > 1 ? `<div class="kcips">${katlar.map(k => `<button class="${k === S.kacik ? 'on' : ''}" onclick="konuSec(null,'${k}')">${KAT_IK[k] || '📁'} ${esc(KISA[k] || k)} <small>${LAYERS.filter(l => l.kat === k).length}</small></button>`).join('')}</div>` : '';
  const ls = LAYERS.filter(l => l.kat === S.kacik);
  return seg + cips + `<div class="kgrid">${ls.map(l => konuKart(l, L)).join('')}</div>`;
}
function konuAra() { const q = S.kq = ($('#kAra') || {}).value || ''; $('#kList').innerHTML = konuGovde(S.layer, q); }
function panelKonu() {
  allLayers();
  const L = S.layer;
  if (!L && ikiSutun()) {
    const one = ['nufus', 'rakim', 'u_findik', 'u_otomotiv', 'u_hali', 'n_d_magara', 'n_t_unesco', 'n_t_kale', 'bolge'].map(id => LAYERS.find(l => l.id === id)).filter(Boolean);
    shell({ over: 'Konu haritaları', title: 'Bir konu seçin', sub: 'Soldaki listeden bir konu seçin. Harita o konuya göre renklenir; ayrıntılar bu panelde açılır.', body: `<div class="kbas">⭐ Öne çıkanlar</div><div class="kgrid k1">${one.map(l => konuKart(l, null)).join('')}</div><div class="src">Tarım ürünleri TÜİK verileri ve resmî kaynaklarla karşılaştırılmıştır. Sanayi, el sanatları ve noktalar genel derlemedir.</div>` });
    return;
  }
  if (!L) {
    shell({ over: 'Konu haritaları', title: 'Bir konu seçin', sub: 'Her harita 81 ili tek bir konuya göre renklendirir. Konu seçtikten sonra haritada bir ile dokunun.', body: konuListe(null) });
    return;
  }
  const tabs = [['sira', L.tip === 'bolge' ? 'Bölgeler' : L.tip === 'urun' ? 'Öne çıkan iller' : L.tip === 'nokta' ? 'Liste' : 'Sıralama'], ['konular', 'Tüm konular']];
  if (ikiSutun()) tabs.pop();
  const cur = curTab(tabs, 'sira');
  let body = '';
  if (cur === 'konular') body = konuListe(L);
  else if (L.tip === 'nokta') body = noktaPaneli(L) + (L.kaynak ? `<div class="src">Kaynak: ${esc(L.kaynak)}</div>` : '');
  else {
    let sel = '';
    if (S.layerSel) {
      const p = S.layerSel, x = IL[p];
      if (L.tip === 'sayi') {
        const vals = Object.entries(L.d).filter(([k, v]) => v !== null && !isNaN(v));
        const avg = vals.reduce((a, [, v]) => a + v, 0) / vals.length;
        const rk = [...vals].sort((a, b) => b[1] - a[1]).findIndex(([k]) => +k === p) + 1;
        const v = L.d[p];
        sel = `<div class="box"><div class="row" style="justify-content:space-between"><b style="font-size:17px">${x.a}</b><button class="btn alt" style="height:32px" onclick="go('il/${p}')">İl sayfası ›</button></div>
        <div class="tiles t3" style="margin-top:10px">${tile('Değer', v !== undefined ? fmtShort(v) : '—', L.birim || '')}${tile('Türkiye sırası', rk ? rk + '.' : '—', vals.length + ' il içinde')}${tile('Ortalamaya göre', v !== undefined ? (v / avg >= 2 ? '▲ ' + (v / avg).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kat' : v >= avg ? '▲ %' + nf((v / avg - 1) * 100) : '▼ %' + nf((1 - v / avg) * 100)) : '—', 'ort. ' + fmtShort(avg))}</div></div>`;
      } else if (L.tip === 'urun') {
        const r = L.il.indexOf(p);
        sel = `<div class="box"><div class="row" style="justify-content:space-between"><b style="font-size:17px">${x.a}</b><button class="btn alt" style="height:32px" onclick="go('il/${p}')">İl sayfası ›</button></div><p style="margin:8px 0 0">${r < 0 ? `${x.a}, ${L.ad.toLocaleLowerCase('tr')} üretiminde öne çıkan iller arasında yer almıyor.` : `${x.a}, ${L.ad.toLocaleLowerCase('tr')} denince akla gelen iller arasında <b>${r + 1}. sırada</b>.`}</p></div>`;
      } else {
        const b = BOLGE_OF[p];
        sel = `<div class="box"><b style="font-size:17px">${b} Bölgesi</b><p style="margin:6px 0 0">${BOLGELER[b].il.length} il · ${nf(BOLGELER[b].il.reduce((a, q) => a + IL[q].nf, 0))} kişi</p><p class="muted" style="margin:6px 0 0">${BOLGELER[b].il.map(q => IL[q].a).sort((a, c) => a.localeCompare(c, 'tr')).join(', ')}</p></div>`;
      }
    }
    let list = '';
    if (L.tip === 'sayi') {
      const vals = Object.entries(L.d).filter(([k, v]) => v !== null && !isNaN(v) && IL[k]).sort((a, b) => b[1] - a[1]); const mx = vals[0] ? vals[0][1] : 1;
      list = `<div class="list">${vals.map(([k, v], i) => liRow(i + 1, IL[k].a, '', fmtShort(v), `selIl(${k})`, v / mx * 100)).join('')}</div>`;
    } else if (L.tip === 'urun') {
      list = `<div class="list">${L.il.map((k, i) => liRow(i + 1, IL[k].a, BOLGE_OF[k] + ' Bölgesi', '', `selIl(${k})`)).join('')}</div><p class="muted" style="margin-top:10px">Bu liste öne çıkan illeri gösteren genel bir bilgidir. Kesin miktarlar için TÜİK tablosunu "Veri Ekle" bölümünden yükleyebilirsiniz.</p>`;
    } else {
      list = `<div class="list">${Object.entries(BOLGELER).map(([b, o]) => `<button class="li" onclick="selIl(${o.il[0]})"><span class="no" style="background:${o.r}"></span><span class="nm">${b}<small>${o.il.length} il</small></span><span class="vl">${fmtShort(o.il.reduce((a, q) => a + IL[q].nf, 0))}</span></button>`).join('')}</div>`;
    }
    body = sel + list + (L.user ? `<div class="row" style="margin-top:12px"><button class="btn alt" onclick="katmanSil('${L.id}')">🗑️ Bu katmanı sil</button></div>` : '') + (L.kaynak ? `<div class="src">Kaynak: ${esc(L.kaynak)}</div>` : '');
  }
  shell({ over: esc(L.kat), title: `${L.ik || '📊'} ${esc(L.ad)}`, act: ikiSutun() ? `<button class="tb" onclick="S.layer=null;S.layerSel=null;render()" title="Kapat">✕</button>` : `<button class="tb geri" onclick="S.layer=null;S.layerSel=null;S.ptab=null;render()" title="Tüm konulara dön">‹ Konular</button>`, sub: L.tip === 'nokta' ? 'Haritadaki simgelere dokunarak ayrıntıları görün; bir ile dokunursanız o ildeki kayıtlar listelenir.' : L.tip === 'bolge' ? 'Bir ile dokunarak bölgesini görün.' : 'Bir ile dokunarak değerini, sırasını ve ortalamaya göre durumunu görün.', tabs, cur, body });
}
function selIl(p) { S.layerSel = +p; S.ptab = 'sira'; panel(); highlightSel(+p); }

/* ---------- Veri ekle ---------- */
function panelVeri() {
  const body = `<p>TÜİK'ten ya da Excel'den aldığınız bir il tablosunu yapıştırın; uygulama onu renkli bir konu haritasına çevirir. Her satıra bir il yazın: <b>il adı</b> (veya plaka) ve <b>değer</b>. Excel'den kopyaladığınız iki sütun doğrudan çalışır.</p>
  <label class="f">Harita başlığı</label><input type="text" id="vAd" placeholder="ör. Fındık üretimi 2025">
  <div class="row" style="flex-wrap:nowrap"><div style="flex:1"><label class="f">Birim</label><input type="text" id="vBirim" placeholder="ör. ton"></div><div style="flex:2"><label class="f">Kaynak</label><input type="text" id="vKaynak" placeholder="ör. TÜİK"></div></div>
  <label class="f">Veriler</label><textarea id="vTxt" placeholder="Ordu;250000&#10;Giresun;180000&#10;61;150000"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn" onclick="veriKaydet()">Haritayı oluştur</button><button class="btn alt" onclick="ornekDoldur()">Örnek doldur</button></div>
  <h3 style="margin-top:22px">Kayıtlı katmanlarım</h3>
  ${USER_LAYERS.length ? `<div class="list">${USER_LAYERS.map(l => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><button class="lbtn" style="flex:1" onclick="katmanAc('${l.id}')">📊 ${esc(l.ad)} <span class="muted">(${Object.keys(l.d).length} il)</span></button><button class="tb" onclick="katmanSil('${l.id}')">🗑️</button></div>`).join('')}</div>` : '<p class="muted">Henüz katman eklemediniz.</p>'}
  <div class="row" style="margin-top:10px">${USER_LAYERS.length ? '<button class="btn alt" onclick="katmanDisa()">⬇️ Dışa aktar</button>' : ''}<label class="btn alt">⬆️ Katman dosyası yükle<input type="file" accept=".json" style="display:none" onchange="katmanIce(this)"></label></div>
  <p class="muted" style="margin-top:10px">Katmanlar bu tarayıcıda saklanır. Başka bir bilgisayara taşımak için dışa aktarabilirsiniz.</p>`;
  shell({ over: 'Veri ekle', title: 'Kendi haritanı oluştur', body });
}
const ILBUL = {}; ILS.forEach(x => { ILBUL[norm(x.a)] = x.p; ILBUL[String(x.p)] = x.p; ILBUL[plk(x.p)] = x.p; });
ILBUL[norm('Afyon')] = 3; ILBUL[norm('Maraş')] = 46; ILBUL[norm('K.Maraş')] = 46; ILBUL[norm('İçel')] = 33; ILBUL[norm('Urfa')] = 63; ILBUL[norm('Antep')] = 27;
function sayiCoz(s) { s = s.replace(/\s/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return parseFloat(s); }
function veriKaydet() {
  const ad = $('#vAd').value.trim() || 'Benim haritam', txt = $('#vTxt').value; const d = {}, hata = [];
  txt.split(/\r?\n/).forEach(line => {
    if (!line.trim()) return;
    const parts = line.split(/\t|;|:|\s{2,}/).map(s => s.trim()).filter(Boolean);
    if (parts.length < 2) { hata.push(line); return; }
    let p = ILBUL[norm(parts[0])], v = sayiCoz(parts[parts.length - 1]);
    if (!p && parts.length > 2) p = ILBUL[norm(parts[1])];
    if (!p || isNaN(v)) { hata.push(line); return; }
    d[p] = v;
  });
  const n = Object.keys(d).length;
  if (!n) { toast('Hiçbir satır okunamadı. Her satırda il adı ve değer olmalı.'); return; }
  const L = { id: 'k' + Date.now(), ad, birim: $('#vBirim').value.trim(), kaynak: $('#vKaynak').value.trim(), d, ik: '📊' };
  USER_LAYERS.push(L); saveLayers(); allLayers();
  toast(`${n} il okundu${hata.length ? `, ${hata.length} satır atlandı` : ''}.`);
  katmanAc(L.id);
}
function ornekDoldur() {
  $('#vAd').value = 'Örnek: İlçe başına düşen yüzölçümü'; $('#vBirim').value = 'km²'; $('#vKaynak').value = 'Örnek veri';
  $('#vTxt').value = ILS.map(x => `${x.a};${Math.round(x.km / ILCELERI[x.p].length)}`).join('\n');
}
function katmanSil(id) { if (!confirm('Bu katman silinsin mi?')) return; USER_LAYERS = USER_LAYERS.filter(l => l.id !== id); saveLayers(); allLayers(); if (S.layer && S.layer.id === id) S.layer = null; render(); }
function katmanDisa() { dlBlob(new Blob([JSON.stringify(USER_LAYERS, null, 1)], { type: 'application/json' }), 'turkiye_atlasi_katmanlar.json'); }
function katmanIce(inp) { const f = inp.files[0]; if (!f) return; f.text().then(t => { try { const a = JSON.parse(t); (Array.isArray(a) ? a : [a]).forEach(l => { if (l && l.d && l.ad) { l.id = 'k' + Date.now() + Math.random().toString(36).slice(2, 6); USER_LAYERS.push(l); } }); saveLayers(); allLayers(); toast('Katmanlar yüklendi.'); panel(); } catch (e) { toast('Dosya okunamadı.'); } }); }

/* ---------- Oyunlar ---------- */
const SFX = {
  ctx: null, on: true,
  ac() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  t(f, d, type = 'sine', v = .14, w = 0, f2) {
    if (!this.on) return; const c = this.ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + w;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .015); g.gain.exponentialRampToValueAtTime(.0008, t0 + d);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + .05);
  },
  ok() { this.t(660, .12, 'triangle'); this.t(990, .22, 'triangle', .14, .09); },
  seri() { [660, 830, 990, 1320].forEach((f, i) => this.t(f, .16, 'triangle', .12, i * .07)); },
  bad() { this.t(220, .32, 'sawtooth', .07, 0, 110); this.t(165, .3, 'square', .04, .04, 90); },
  tik() { this.t(1200, .04, 'square', .03); },
  ipucu() { this.t(880, .1, 'sine', .08); this.t(660, .14, 'sine', .08, .08); },
  bitti() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.t(f, i === 5 ? .5 : .16, 'triangle', .13, i * .12)); },
  basla() { [392, 523, 659].forEach((f, i) => this.t(f, .14, 'triangle', .1, i * .09)); }
};
const hset = H => new Set(H.havuz.map(x => x.p));
const TARIH_T = ['UNESCO', 'Antik kent', 'Müze', 'Kale ve saray'], GEZI_T = ['Millî park', 'Kayak merkezi', 'Termal'];
function noktaSoru(H, f, baslik, pre) {
  const set = hset(H), A = NOKTA.filter(n => n.p && set.has(n.p) && f(n)), n = rnd(A);
  return { key: pre + n.j, etiket: noktaIk(n) + ' ' + n.ad, nokta: n, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${noktaIk(n)}</span>${esc(n.ad)}</div><div class="qsub">${esc(n.t)}</div>`, dogru: [n.p] };
}
const noktaAdet = f => set => NOKTA.filter(n => n.p && set.has(n.p) && f(n)).length;
const urunF = { tarim: u => !TARIM_DISI.includes(u.kat), sanayi: u => TARIM_DISI.includes(u.kat) };
function urunSoru(H, f, baslik, pre) {
  const set = hset(H), u = rnd(URUNLER.filter(u => f(u) && u.il.some(q => set.has(q))));
  return { key: pre + u.id, etiket: u.ik + ' ' + u.ad, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${u.ik}</span>${esc(u.ad)}</div><div class="qsub">${esc(u.kat)}</div>`, dogru: u.il.filter(q => set.has(q)) };
}
const REKOR = [
  ['En kalabalık il', '👥', x => x.nf, 1], ['Nüfusu en az olan il', '🏡', x => x.nf, -1],
  ['Yüzölçümü en büyük il', '📐', x => x.km, 1], ['Yüzölçümü en küçük il', '🔍', x => x.km, -1],
  ['İl merkezi en yüksekte olan il', '⛰️', x => x.alt, 1], ['İl merkezi en alçakta olan il', '🌊', x => x.alt, -1],
  ['En çok ilçesi olan il', '🧩', x => ILCELERI[x.p].length, 1], ['En çok köyü olan il', '🏘️', x => x.kc || 0, 1],
  ['Ortalama yükseltisi en fazla olan il', '⛰️', x => FIZ.il[x.p].ort, 1], ['Ortalama yükseltisi en az olan il', '🏖️', x => FIZ.il[x.p].ort, -1],
  ['Nüfus yoğunluğu en yüksek il', '🏙️', x => x.nf / x.km, 1], ['Nüfusu en seyrek il', '🌾', x => x.nf / x.km, -1]
];
const komsu = p => (IL[p].n || []).filter(q => IL[q]);
const OYUNLAR = {
  il: { grp: 'Temel', ad: 'İli Bul', e: '📍', bg: ['#fee2e2', '#fecaca'], ac: 'İl adını gör, haritada yerini bul.',
    soru: H => { const p = rnd(H.havuz).p; return { key: 'il' + p, etiket: IL[p].a, kart: `<div class="qk">Haritada bul</div><div class="qbig">${IL[p].a}</div>`, dogru: [p] }; } },
  plaka: { grp: 'Temel', ad: 'Plaka Avı', e: '🚗', bg: ['#dbeafe', '#bfdbfe'], ac: 'Plaka kodunu gör, ilini bul.',
    soru: H => { const p = rnd(H.havuz).p; return { key: 'pl' + p, etiket: 'Plaka ' + plk(p), kart: `<div class="qk">Bu plaka hangi ilin?</div><div class="plate"><span class="trs"><i>☆</i>TR</span><span class="num">${plk(p)}</span></div>`, dogru: [p] }; } },
  komsu: { grp: 'Temel', ad: 'Komşu Bul', e: '🤝', bg: ['#e0e7ff', '#c7d2fe'], ac: 'Verilen ilin komşularından birini bul.',
    adet: set => [...set].filter(p => komsu(p).some(q => set.has(q))).length,
    soru: H => { const set = hset(H), p = rnd([...set].filter(p => komsu(p).some(q => set.has(q)))); return { key: 'k' + p, etiket: IL[p].a + ' komşusu', kart: `<div class="qk">Bu ilin bir komşusunu bul</div><div class="qbig">${IL[p].a}</div><div class="qsub">${komsu(p).length} komşusu var</div>`, dogru: komsu(p).filter(q => set.has(q)) }; } },
  bolge: { grp: 'Temel', ad: 'Bölge Bul', e: '🧭', bg: ['#dcfce7', '#bbf7d0'], ac: 'Söylenen bölgeden bir il seç.', tumu: true,
    soru: () => { const b = rnd(Object.keys(BOLGELER)); return { key: 'b' + b + Math.random(), etiket: b + ' Bölgesi', kart: `<div class="qk">Bu bölgeden bir il bul</div><div class="qbig">${b} Bölgesi</div>`, dogru: BOLGELER[b].il }; } },
  rekor: { grp: 'Temel', ad: 'Rekor Avı', e: '🏆', bg: ['#fef9c3', '#fde68a'], ac: 'En kalabalık, en yüksek, en büyük il hangisi?',
    adet: set => set.size > 2 ? REKOR.length : 0,
    soru: H => { const r = rnd(REKOR), A = H.havuz.filter(x => r[2](x) !== undefined); const v = r[3] > 0 ? Math.max(...A.map(r[2])) : Math.min(...A.map(r[2])); return { key: 'r' + r[0], etiket: r[1] + ' ' + r[0], kart: `<div class="qk">${H.bolge ? H.bolge + ' Bölgesi içinde' : 'Türkiye genelinde'}</div><div class="qbig"><span class="qe">${r[1]}</span>${r[0]}</div>`, dogru: A.filter(x => r[2](x) === v).map(x => x.p) }; } },
  urun: { grp: 'Tarım ve ekonomi', ad: 'Tarım Avı', e: '🌾', bg: ['#fef3c7', '#fde68a'], ac: 'Meyve, sebze, tahıl… hangi ilde öne çıkıyor?',
    adet: set => URUNLER.filter(u => urunF.tarim(u) && u.il.some(q => set.has(q))).length,
    soru: H => urunSoru(H, urunF.tarim, 'Bu ürünle öne çıkan bir il bul', 'u') },
  sanayi: { grp: 'Tarım ve ekonomi', ad: 'Sanayi ve Zanaat', e: '🏭', bg: ['#e0e7ff', '#ddd6fe'], ac: 'Sanayi kolu veya el sanatı hangi ilde?',
    adet: set => URUNLER.filter(u => urunF.sanayi(u) && u.il.some(q => set.has(q))).length,
    soru: H => urunSoru(H, urunF.sanayi, 'Bununla öne çıkan bir il bul', 's') },
  maden: { grp: 'Tarım ve ekonomi', ad: 'Maden ve Enerji', e: '⛏️', bg: ['#fde68a', '#fcd34d'], ac: 'Maden, baraj, santral hangi ilde?',
    adet: noktaAdet(n => n.k === 'maden' || n.k === 'enerji'),
    soru: H => noktaSoru(H, n => n.k === 'maden' || n.k === 'enerji', 'Bu tesis hangi ilde?', 'm') },
  yemek: { grp: 'Kültür ve gezi', ad: 'Lezzet Haritası', e: '🍽️', bg: ['#ffedd5', '#fed7aa'], ac: 'Meşhur yemek hangi ilin?',
    adet: set => [...set].filter(p => ICERIK[p] && ICERIK[p].y.length).length,
    soru: H => { const c = H.havuz.filter(x => ICERIK[x.p].y.length); const p = rnd(c).p; const y = rnd(ICERIK[p].y); return { key: 'y' + y, etiket: '🍽️ ' + y, kart: `<div class="qk">Bu lezzet hangi ilin?</div><div class="qbig"><span class="qe">🍽️</span>${y}</div>`, dogru: ILS.filter(x => ICERIK[x.p].y.includes(y) && hset(H).has(x.p)).map(x => x.p) }; } },
  tarih: { grp: 'Kültür ve gezi', ad: 'Tarih Turu', e: '🏛️', bg: ['#fce7f3', '#fbcfe8'], ac: 'UNESCO alanı, antik kent, müze ve kaleler.',
    adet: noktaAdet(n => TARIH_T.includes(n.t)),
    soru: H => noktaSoru(H, n => TARIH_T.includes(n.t), 'Bu tarihî yer hangi ilde?', 't') },
  gezi: { grp: 'Kültür ve gezi', ad: 'Gezi Rehberi', e: '🧳', bg: ['#cffafe', '#a5f3fc'], ac: 'Görülecek yerler, millî parklar, kaplıcalar.',
    adet: set => [...set].reduce((a, p) => a + (ICERIK[p] ? ICERIK[p].g.length : 0), 0) + noktaAdet(n => GEZI_T.includes(n.t))(set),
    soru: H => { if (Math.random() < .35 && noktaAdet(n => GEZI_T.includes(n.t))(hset(H))) return noktaSoru(H, n => GEZI_T.includes(n.t), 'Burası hangi ilde?', 'g'); const c = H.havuz.filter(x => ICERIK[x.p] && ICERIK[x.p].g.length); const p = rnd(c).p; const g = rnd(ICERIK[p].g); return { key: 'gz' + g, etiket: '📍 ' + g, kart: `<div class="qk">Burası hangi ilde?</div><div class="qbig"><span class="qe">📍</span>${esc(g)}</div>`, dogru: [p] }; } },
  doga: { grp: 'Kültür ve gezi', ad: 'Doğa Kâşifi', e: '🏞️', bg: ['#dcfce7', '#86efac'], ac: 'Göl, mağara, şelale, dağ, ada… nerede?',
    adet: noktaAdet(n => n.k === 'doga'),
    soru: H => noktaSoru(H, n => n.k === 'doga', 'Bu doğal güzellik hangi ilde?', 'd') },
  ulasim: { grp: 'Kültür ve gezi', ad: 'Yolcu Rehberi', e: '✈️', bg: ['#e0f2fe', '#bae6fd'], ac: 'Havalimanı, liman, köprü ve tünel nerede?',
    adet: noktaAdet(n => n.k === 'ulasim'),
    soru: H => noktaSoru(H, n => n.k === 'ulasim', 'Bu ulaşım yapısı hangi ilde?', 'ul') },
  fdag: { grp: 'Fiziki coğrafya', ad: 'Dağ Avı', e: '🏔️', bg: ['#fde7d4', '#f5c6a0'], ac: 'Zirve ya da sıradağ hangi ilde?',
    adet: set => fizSay(['zirve', 'dag'], set), soru: H => fizSoru(H, ['zirve', 'dag'], 'Bu dağ hangi ilde?', 'fd') },
  fova: { grp: 'Fiziki coğrafya', ad: 'Ova ve Plato', e: '🌾', bg: ['#dcfce7', '#bbf7d0'], ac: 'Ova ya da plato nerede?',
    adet: set => fizSay(['ova', 'plato'], set), soru: H => fizSoru(H, ['ova', 'plato'], 'Bu yer şekli hangi ilde?', 'fo') },
  fgol: { grp: 'Fiziki coğrafya', ad: 'Göl Avı', e: '🌊', bg: ['#dbeafe', '#93c5fd'], ac: 'Göl hangi ilde? Oluşum türünü de öğren.',
    adet: set => fizSay(['gol'], set), soru: H => fizSoru(H, ['gol'], 'Bu göl hangi ilde?', 'fg') },
  fkiyi: { grp: 'Fiziki coğrafya', ad: 'Kıyı Avı', e: '🏖️', bg: ['#cffafe', '#a5f3fc'], ac: 'Körfez, yarımada, burun, boğaz, delta.',
    adet: set => fizSay(['kiyi'], set), soru: H => fizSoru(H, ['kiyi'], 'Bu kıyı şekli hangi ilde?', 'fk') },
  fiklim: { grp: 'Fiziki coğrafya', ad: 'İklim ve Bitki', e: '☀️', bg: ['#fef9c3', '#d9f99d'], ac: 'Bu iklim ya da bitki örtüsü hangi ilde görülür?',
    adet: set => set.size > 2 ? 9 : 0,
    soru: H => { const set = hset(H), A = []; FIZ.iklim.forEach((a, i) => A.push(['ik', i, a, '☀️', FZ_IKLIM[i][1]])); FIZ.bitki.forEach((a, i) => A.push(['bt', i, a, '🌳', FZ_BITKI[i][1]]));
      for (let d = 0; d < 20; d++) { const [k, i, a, ik, ac] = rnd(A); const dg = [...set].filter(p => FIZ.il[p][k][0] === i); if (dg.length) return { key: k + i, etiket: ik + ' ' + a, kart: `<div class="qk">${k === 'ik' ? 'Bu iklimin görüldüğü' : 'Bu bitki örtüsünün yaygın olduğu'} bir il bul</div><div class="qbig"><span class="qe">${ik}</span>${a}</div><div class="qsub">${ac}</div>`, dogru: dg }; }
      return { key: 'x', etiket: '', kart: '', dogru: [] }; } }
};
function fizSay(K, set) { return K.reduce((a, k) => a + FIZ[k].filter(o => o.il.some(p => set.has(p))).length, 0); }
function fizSoru(H, K, baslik, pre) {
  const set = hset(H), A = K.flatMap(k => FIZ[k].map((o, i) => ({ k, o, i }))).filter(a => a.o.il.some(p => set.has(p))), { k, o, i } = rnd(A);
  const ik = fizIk(k, o), x = o.pt ? o.pt[Math.floor(o.pt.length / 2)] : [o.x, o.y];
  const alt = k === 'zirve' ? `${o.h.toLocaleString('tr-TR')} m${o.v ? ' · volkanik dağ' : ''}` : k === 'dag' ? 'Sıradağ' : k === 'gol' ? `${o.t} gölü` : k === 'kiyi' ? o.t : FZ_TUR[k][0] + (o.e ? ` · ≈ ${nf(o.e)} m` : '');
  return { key: pre + k + i, etiket: ik + ' ' + o.ad, nokta: { x: x[0], y: x[1], ik }, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${ik}</span>${esc(o.ad)}</div><div class="qsub">${esc(alt)}</div>`, dogru: o.il.filter(p => set.has(p)) };
}
const OY = { kisi: 1, sayi: 10, bolge: '', grp: '' };
try { SFX.on = localStorage.getItem('tatlas_ses') !== '0'; } catch (e) { }
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function oyAyar(k, v) { OY[k] = v; SFX.tik(); panel(); }
function sesDegis() { SFX.on = !SFX.on; try { localStorage.setItem('tatlas_ses', SFX.on ? '1' : '0'); } catch (e) { } if (SFX.on) SFX.ok(); const b = $('#bSes'); if (b) b.textContent = SFX.on ? '🔊' : '🔇'; }
function enIyi(k, b) { try { return +localStorage.getItem('tatlas_best_' + k + (b || '')) || 0; } catch (e) { return 0; } }
function enIyiYaz(k, b, v) { try { if (v > enIyi(k, b)) { localStorage.setItem('tatlas_best_' + k + (b || ''), v); return true; } } catch (e) { } return false; }
const sesBtn = () => `<button class="tb" id="bSes" onclick="sesDegis()" title="Ses efektleri">${SFX.on ? '🔊' : '🔇'}</button>`;

function panelOyun() {
  const G = S.game;
  if (!G) {
    const opt = (k, list) => `<div class="opt">${list.map(([v, a]) => `<button class="${OY[k] === v ? 'on' : ''}" onclick="oyAyar('${k}',${typeof v === 'string' ? `'${v}'` : v})">${a}</button>`).join('')}</div>`;
    const aset = new Set((OY.bolge ? BOLGELER[OY.bolge].il : ILS.map(x => x.p)));
    const gruplar = [...new Set(Object.values(OYUNLAR).map(o => o.grp))];
    if (!gruplar.includes(OY.grp)) OY.grp = gruplar[0];
    const gIk = { 'Temel': '🗺️', 'Tarım ve ekonomi': '🌾', 'Kültür ve gezi': '🧳', 'Fiziki coğrafya': '🏔️' };
    const seg = `<div class="kseg${gruplar.length === 3 ? ' g3' : ''}">${gruplar.map(g => `<button class="${g === OY.grp ? 'on' : ''}" onclick="OY.grp='${g}';SFX.tik();panel()"><span>${gIk[g] || '🎯'}</span>${g}<small>${Object.values(OYUNLAR).filter(o => o.grp === g).length} oyun</small></button>`).join('')}</div>`;
    const kartlar = Object.entries(OYUNLAR).filter(([, o]) => o.grp === OY.grp).map(([k, o]) => { const b = enIyi(k, o.tumu ? '' : OY.bolge); const yok = !o.tumu && o.adet && o.adet(aset) < 3;
      return `<button class="gt" ${yok ? 'disabled title="Bu bölgede yeterli soru yok"' : ''} style="--c1:${o.bg[0]};--c2:${o.bg[1]}" onclick="oyunBasla('${k}')"><span class="e">${o.e}</span><span class="t"><b>${o.ad}</b><small>${yok ? 'Bu bölgede soru yok' : o.ac}</small>${b ? `<em>🏆 ${b}</em>` : ''}</span><span class="go">▶</span></button>`; }).join('');
    const body = `<div class="gayar">
      <div class="ayar"><label>Oyuncu</label>${opt('kisi', [[1, '👤 Tek'], [2, '⚔️ Düello']])}</div>
      <div class="ayar"><label>Soru</label>${opt('sayi', [[10, '10'], [20, '20'], [30, '30']])}</div>
      <div class="ayar"><label for="oyAlan">Alan</label><select id="oyAlan" aria-label="Oyun alanı (bölge)" onchange="OY.bolge=this.value;panel()"><option value="">Tüm Türkiye</option>${Object.keys(BOLGELER).map(b => `<option ${OY.bolge === b ? 'selected' : ''} value="${b}">${b} Bölgesi</option>`).join('')}</select></div>
    </div>
    <div class="kural"><div class="kb">📋 Kurallar</div><div class="kgr">
      <div title="Her doğru cevap 10 puan"><span>✅</span><b>+10</b><small>doğru</small></div>
      <div title="Hızlı cevaplarsan 10 puana kadar bonus"><span>⚡</span><b>+10</b><small>hız bonusu</small></div>
      <div title="Art arda 3 doğruda seri bonusu"><span>🔥</span><b>+5</b><small>3'lü seri</small></div>
      <div title="İpucu kullanmak 5 puan götürür"><span>💡</span><b>−5</b><small>ipucu</small></div>
    </div><p>Cevabı haritada ile dokunarak ver. Düelloda 🔵 mavi ve 🔴 kırmızı sırayla oynar.</p></div>
    ${seg}<div class="gtlist">${kartlar}</div>`;
    shell({ over: 'Oyunlar', title: 'Harita oyunları', act: sesBtn(), sub: 'Ayarları seçin, sonra bir oyun başlatın.', body });
    return;
  }
  const oyuncular = G.kisi === 2 ? `<div class="score">${[0, 1].map(i => `<div class="p ${G.sira === i && !G.bitti ? 'on' : ''}" style="--pc:${i ? '#dc2626' : '#2563eb'}"><span>${i ? '🔴 Kırmızı' : '🔵 Mavi'}</span><b>${G.puan[i]}</b></div>`).join('')}</div>` : '';
  if (G.bitti) {
    const sure = Math.round((G.bitis - G.bas) / 1000);
    let sonuc = G.dogru >= G.toplam * .9 ? '🏆 Muhteşem!' : G.dogru >= G.toplam * .6 ? '👏 Çok iyi!' : '💪 Tekrar dene!';
    if (G.kisi === 2) sonuc = G.puan[0] === G.puan[1] ? '🤝 Berabere!' : G.puan[0] > G.puan[1] ? '🔵 Mavi kazandı!' : '🔴 Kırmızı kazandı!';
    shell({ over: `${G.def.e} ${G.def.ad}`, title: 'Oyun bitti', act: sesBtn(), body: `<div class="final">${sonuc}</div>${G.rekor ? '<div class="rekor">🎉 Yeni rekor!</div>' : ''}${oyuncular}
      <div class="tiles" style="margin-bottom:14px">${G.kisi === 1 ? tile('Puan', G.toplamPuan) : ''}${tile('Doğru', G.dogru + ' / ' + G.toplam)}${tile('Süre', Math.floor(sure / 60) + ':' + String(sure % 60).padStart(2, '0'))}${tile('En uzun seri', '🔥 ' + G.enSeri)}</div>
      <button class="btn big" onclick="oyunBasla('${G.k}')">🔁 Yeniden oyna</button><div style="height:8px"></div><button class="btn alt big" onclick="oyunBitir()">Oyunlara dön</button>
      ${gecmisHTML(G, 30)}` });
    return;
  }
  const tek = G.kisi === 1 ? `<div class="hud"><div><span>Puan</span><b id="gPuan">${G.toplamPuan}</b></div><div><span>Seri</span><b>${G.seri ? '🔥 ' + G.seri : '–'}</b></div><div><span>Doğru</span><b style="color:#16a34a">${G.dogru}</b></div><div><span>Yanlış</span><b style="color:#dc2626">${G.yanlis}</b></div></div>` : '';
  const kim = G.kisi === 2 ? `<div class="sira" style="--pc:${G.sira ? '#dc2626' : '#2563eb'}">${G.sira ? '🔴 Kırmızı' : '🔵 Mavi'} oyuncunun sırası</div>` : '';
  shell({
    over: `${G.def.e} ${G.def.ad}${G.bolge ? ' · ' + G.bolge : ''}`, title: `Soru ${G.n} / ${G.toplam}`, act: `<div class="row" style="flex-wrap:nowrap">${sesBtn()}<span class="pill" id="gTime">0:00</span></div>`,
    body: `<div class="progress"><i style="width:${(G.n - 1) / G.toplam * 100}%"></i></div>${tek}${oyuncular}${kim}
    <div class="qcard" id="qcard" style="--c1:${G.def.bg[0]};--c2:${G.def.bg[1]}">${G.q.kart}</div>
    <div class="fb" id="gFb"></div>
    <div class="gbtns"><button class="btn alt" onclick="ipucu()" ${G.q.ipucu ? 'disabled' : ''}>💡 İpucu <small>−5</small></button><button class="btn alt" onclick="oyunSonraki(true)">⏭ Pas</button><button class="btn alt" onclick="oyunBitir()">✕ Bitir</button></div>
    ${gecmisHTML(G, 6)}`
  });
}
function gecmisHTML(G, n) {
  if (!G.gecmis.length) return '';
  return `<h3 style="margin-top:18px">Son cevaplar</h3><div class="gecmis">${G.gecmis.slice(0, n).map(h => `<div class="${h.ok ? 'ok' : 'no'}"><span>${h.ok ? '✔' : '✘'}</span><span class="nm">${h.metin}</span><b>${h.ok ? '+' + h.puan : h.pas ? 'pas' : '0'}</b></div>`).join('')}</div>`;
}
function oyunBasla(k) {
  const def = OYUNLAR[k];
  const bolge = def.tumu ? '' : OY.bolge;
  const havuz = bolge ? BOLGELER[bolge].il.map(p => IL[p]) : ILS;
  S.mode = 'oyun'; setTabs();
  S.game = { k, def, bolge, havuz, kisi: OY.kisi, sira: 0, puan: [0, 0], toplamPuan: 0, seri: 0, enSeri: 0, n: 0, toplam: OY.sayi, dogru: 0, yanlis: 0, bas: Date.now(), kilit: false, sorulan: new Set(), gecmis: [] };
  S.view = 'tr'; S.il = null; S.layer = null; S.ptab = null;
  history.replaceState(null, '', location.pathname + location.search);
  document.body.dataset.v = 'tr';
  oyunSonraki(); paint(); crumb(); note();
  if (bolge) { const bb = havuz.reduce((a, x) => [Math.min(a[0], x.bb[0]), Math.min(a[1], x.bb[1]), Math.max(a[2], x.bb[2]), Math.max(a[3], x.bb[3])], [1e9, 1e9, -1e9, -1e9]); animVB(fitBox(bb, .06)); }
  else animVB(homeBox());
  SFX.basla();
  clearInterval(S.timer); S.timer = setInterval(() => { const t = $('#gTime'); if (t && S.game && !S.game.bitti) { const s = Math.round((Date.now() - S.game.bas) / 1000); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
}
function soruMetni(q) { if (q.etiket) return q.etiket; return q.kart.replace(/<div class="qk">.*?<\/div>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function oyunSonraki(pas) {
  const G = S.game; if (!G) return;
  if (pas && G.q) { G.yanlis++; G.seri = 0; G.gecmis.unshift({ ok: false, pas: true, metin: soruMetni(G.q) }); if (G.kisi === 2) G.sira = 1 - G.sira; SFX.tik(); }
  if (G.n >= G.toplam) {
    G.bitti = true; G.bitis = Date.now();
    G.rekor = G.kisi === 1 && enIyiYaz(G.k, G.bolge, G.toplamPuan);
    panel(); SFX.bitti(); if (G.kisi === 2 || G.dogru >= G.toplam * .6) konfeti();
    return;
  }
  let q, tries = 0; do { q = G.def.soru(G); tries++; } while ((G.sorulan.has(q.key) || !q.dogru.length) && tries < 60);
  G.sorulan.add(q.key); G.q = q; G.n++; G.kilit = false; G.qBas = Date.now(); panel();
}
function ipucu() {
  const G = S.game; if (!G || G.kilit || G.q.ipucu) return;
  G.q.ipucu = true; SFX.ipucu();
  const d = G.q.dogru;
  let paths, msg;
  if (d.length === 1) { const b = BOLGE_OF[d[0]]; paths = BOLGELER[b].il; msg = `💡 Cevap <b>${b} Bölgesi</b>'nde.`; }
  else { const p = rnd(d); paths = [p]; msg = `💡 Doğru illerden biri parlıyor.`; }
  paths.forEach(p => ilPaths[p].classList.add('hintreg'));
  setTimeout(() => paths.forEach(p => ilPaths[p].classList.remove('hintreg')), 2600);
  $('#gFb').innerHTML = `<span style="color:#b45309">${msg}</span>`;
  const b = panelEl.querySelector('.gbtns button'); if (b) b.disabled = true;
}
function floatTxt(txt, x, y, c) {
  const d = document.createElement('div'); d.className = 'fx'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = c;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
}
function haritaYaz(p, cls) {
  const x = IL[p], fs = fontSize() * 1.25;
  const t = el('text', { x: x.l[0], y: x.l[1], 'font-size': fs, class: 'gl ' + cls }, x.a);
  gLbl.appendChild(t); setTimeout(() => t.remove(), 1500);
}
function gameClick(p, path, ev) {
  const G = S.game; if (!G || G.kilit || G.bitti) return;
  if (G.bolge && !BOLGELER[G.bolge].il.includes(p)) return;
  G.kilit = true; const ok = G.q.dogru.includes(p); const fb = $('#gFb');
  if (G.q.nokta) { const n = G.q.nokta, t = ikonEl(n.ik || noktaIk(n), n.x, n.y, fontSize() * 2.6); t.classList.add('gpin'); gLbl.appendChild(t); setTimeout(() => t.remove(), ok ? 1100 : 2100); }
  const cx = ev ? ev.clientX : innerWidth / 2, cy = ev ? ev.clientY : innerHeight / 2;
  path.classList.add(ok ? 'flash-ok' : 'flash-bad', 'pop');
  haritaYaz(p, ok ? 'ok' : 'no');
  if (ok) {
    const sn = (Date.now() - G.qBas) / 1000;
    G.seri++; G.enSeri = Math.max(G.enSeri, G.seri);
    let kaz = 10 + Math.max(0, 10 - Math.floor(sn)) + (G.seri >= 3 ? 5 : 0) - (G.q.ipucu ? 5 : 0);
    kaz = Math.max(1, kaz);
    G.dogru++; G.toplamPuan += kaz; if (G.kisi === 2) G.puan[G.sira] += kaz;
    G.gecmis.unshift({ ok: true, puan: kaz, metin: IL[p].a });
    fb.innerHTML = `<span style="color:#16a34a">✔ Doğru! ${IL[p].a}${G.seri >= 3 ? ` · 🔥 ${G.seri} seri` : ''}</span>`;
    floatTxt('+' + kaz, cx, cy, '#16a34a');
    G.seri >= 3 && G.seri % 3 === 0 ? SFX.seri() : SFX.ok();
    const qc = $('#qcard'); if (qc) qc.classList.add('good');
  } else {
    G.yanlis++; G.seri = 0;
    G.gecmis.unshift({ ok: false, metin: `${soruMetni(G.q)} → ${IL[p].a}` });
    fb.innerHTML = `<span style="color:#dc2626">✘ Bu ${IL[p].a}. ${G.q.dogru.length === 1 ? 'Doğrusu: <b>' + IL[G.q.dogru[0]].a + '</b>' : 'Doğru iller yanıp sönüyor.'}</span>`;
    G.q.dogru.forEach(q => ilPaths[q].classList.add('hint-ok'));
    if (G.q.dogru.length === 1) setTimeout(() => haritaYaz(G.q.dogru[0], 'ok'), 250);
    floatTxt('✘', cx, cy, '#dc2626'); SFX.bad();
    const qc = $('#qcard'); if (qc) { qc.classList.remove('shake'); void qc.offsetWidth; qc.classList.add('shake'); }
  }
  if (G.kisi === 2) G.sira = 1 - G.sira;
  setTimeout(() => { document.querySelectorAll('.flash-ok,.flash-bad,.hint-ok,.pop').forEach(e => e.classList.remove('flash-ok', 'flash-bad', 'hint-ok', 'pop')); oyunSonraki(); }, ok ? 900 : 2000);
}
function oyunBitir() { S.game = null; clearInterval(S.timer); S.mode = 'oyun'; render(); animVB(homeBox()); }
function konfeti() {
  const c = document.createElement('canvas'); c.className = 'konfeti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), R = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
  const P = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: rnd(R), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  const t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (t - t0 < 2600) requestAnimationFrame(f); else c.remove();
  })(t0);
}


/* ================= KÖYLER (OpenStreetMap + çevrimdışı paket) ================= */
const KOY = {};
const KTUR = { village: 'Köy', hamlet: 'Mezra', neighbourhood: 'Mahalle', quarter: 'Mahalle', suburb: 'Mahalle', town: 'Belde', city: 'Şehir' };
const KRENK = { 'Köy': '#16a34a', 'Mahalle': '#2563eb', 'Mezra': '#a16207', 'Belde': '#9333ea', 'Şehir': '#dc2626' };
const KALAN_RENK = ['#e8f5e9', '#e3f2fd', '#fff3e0', '#f3e5f5', '#fffde7', '#e0f7fa'];
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://z.overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const K_ = Math.cos(39 * Math.PI / 180), S_ = 26;
const toLL = (x, y) => [x / (K_ * S_) + 25.6, 42.15 - y / S_];
const toXY = (lon, lat) => [(lon - 25.6) * K_ * S_, (42.15 - lat) * S_];


/* ---- resmî köy/mahalle listesi (TÜİK 2025, uygulamaya gömülü, internetsiz) ---- */
const ESL = new WeakSet();
/* köy/mahalle verisi ayrı dosyada (data/koy.js) — gerekince yüklenir */
let KV_DURUM = 0;
function koyVeriYukle() {
  if (GEO.resmi) return true;
  if (window.KOY_VERI) { GEO.resmi = window.KOY_VERI; return true; }
  if (KV_DURUM === 1) return false; KV_DURUM = 1;
  const s = document.createElement('script'); s.src = 'data/koy.js';
  s.onload = () => { GEO.resmi = window.KOY_VERI; KV_DURUM = 2; koyVeriHazir(); };
  s.onerror = () => { KV_DURUM = 0; const n = $('#kvNot'); if (n) n.textContent = 'Köy verisi (data/koy.js) yüklenemedi.'; };
  document.head.appendChild(s);
  return false;
}
function koyVeriHazir() {
  if (!GEO.resmi) return;
  for (const k in RESMI_C) delete RESMI_C[k]; RIDX = null;
  if (S.view === 'ilce' && S.ilce != null) { delete KOY[S.ilce]; koyYukle(S.ilce); }
  if (S.resmiHedef && S.view === 'ilce') resmiHedefUygula();
  if (S.view !== 'tr') panel();
  if (qIn.value.trim()) aramaYap();
}
function resmi(i) {
  if (RESMI_C[i]) return RESMI_C[i];
  if (!koyVeriYukle()) return [];
  const s = GEO.resmi[i];
  return RESMI_C[i] = s ? s.split('|').map((r, j) => { const [ad, nf_, t_, pk, x, y] = r.split(','); const o = { ad, nf: +nf_ || 0, tur: t_ === 'K' || t_ === 'Q' ? 'Köy' : 'Mahalle', pk, j, n: norm(ad), osm: t_ === 'Q' || t_ === 'P' }; if (x !== undefined) { o.x = +x; o.y = +y; } return o; }) : [];
}
function eslestir(i) { if (!KOY[i] || KOY[i].durum !== 'tamam') koyYukle(i); }
let RIDX = null;
function resmiAra(v) {
  if (!koyVeriYukle()) return [];
  if (!RIDX) { RIDX = []; for (const i in GEO.resmi) { const x = ILCE[i], il = IL[x.p], ia = x.a === 'Merkez' ? il.a + ' Merkez' : x.a; resmi(i).forEach(r => RIDX.push({ p: x.p, n: r.n, n2: r.n + ' ' + norm(ia) + ' ' + norm(il.a), t: r.ad, s: `${r.tur} · ${ia} / ${il.a}${r.nf ? ' · ' + nf(r.nf) + ' kişi' : ''}`, h: `il/${x.p}/${encodeURIComponent(x.a)}/r/${encodeURIComponent(r.ad)}` })); } }
  const tk = v.split(' ').filter(Boolean), out = [];
  for (const o of RIDX) { if (tk.every(k => o.n2.includes(k))) { out.push(o); if (out.length > 400) break; } }
  return out;
}
function resmiSec(j) { S.koy = null; S.resmi = j; S.ptab = null; koyCiz(); panel(); }
function resmiHedefUygula() {
  if (!koyVeriYukle()) return;
  const ad = S.resmiHedef; S.resmiHedef = null; const L = resmi(S.ilce); const r = L.find(z => z.ad === ad); if (!r) return;
  koyYukle(S.ilce);
  if (r.o !== undefined) koySec(r.o, true); else { S.resmi = r.j; S.koy = null; panel(); S.resmiBekle = r.j; }
}
function panelResmi() {
  const i = S.ilce, x = ILCE[i], il = IL[x.p], r = resmi(i)[S.resmi];
  const ayni = resmi(i).filter(z => z.tur === r.tur && !z.osm).sort((a, b) => b.nf - a.nf), sira = ayni.indexOf(r) + 1;
  const D = KOY[i], yuk = D && D.durum === 'yukleniyor';
  const body = `<div class="tiles" style="margin-bottom:12px">${tile('Yerleşim türü', r.tur)}${tile('Nüfus (2025)', nf(r.nf) + ' kişi', 'TÜİK ADNKS')}${tile(`İlçedeki ${r.tur.toLocaleLowerCase('tr')} sırası`, sira + '. / ' + ayni.length, 'nüfusa göre')}${tile('Posta kodu', r.pk || '—')}</div>
  <p>${esc(r.ad)}, ${il.a} iline bağlı ${esc(x.a)} ilçesinin ${r.tur === 'Köy' ? 'köylerinden' : 'mahallelerinden'} biridir. 2025 yılı nüfusu ${nf(r.nf)} kişidir ve ilçedeki ${ayni.length} ${r.tur.toLocaleLowerCase('tr')} arasında nüfusa göre ${sira}. sıradadır.</p>
  <div class="box"><b>📍 Haritadaki konumu</b><p class="muted" style="margin:6px 0 0">Bu ${r.tur.toLocaleLowerCase('tr')} OpenStreetMap kayıtlarında aynı adla bulunamadığı için haritada gösterilemiyor. Şehir içi mahallelerde bu sık görülür.</p></div>
  <div class="src">Nüfus ve posta kodu: TÜİK MEDAS / ADNKS 2025, PTT (turkiye-api derlemesi).</div>`;
  shell({ over: `<span class="pl">${r.tur}</span> ${esc(x.a)} · ${il.a}`, title: esc(r.ad), act: `<button class="tb" onclick="koyGeri()" title="${esc(x.a)} ilçesine dön">↩</button>`, body });
}

/* ---- geometri: yol çözümleme, nokta-içinde, Voronoi ---- */
const RNG = {};
function halkalar(d) {
  const tk = d.match(/[Mlz]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; const R = []; let cur = null, x = 0, y = 0, i = 0, cmd = 'l';
  while (i < tk.length) {
    const t = tk[i];
    if (t === 'M') { x = +tk[i + 1]; y = +tk[i + 2]; cur = [[x, y]]; R.push(cur); i += 3; cmd = 'l'; continue; }
    if (t === 'l') { cmd = 'l'; i++; continue; }
    if (t === 'z') { i++; continue; }
    x += +tk[i]; y += +tk[i + 1]; cur.push([x, y]); i += 2;
  }
  return R;
}
function ilceHalka(i) { if (!RNG[i]) { const R = halkalar(ILCE[i].d); let b = [1e9, 1e9, -1e9, -1e9]; R.forEach(r => r.forEach(([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; })); RNG[i] = { R, b }; } return RNG[i]; }
function pip(R, x, y) { let c = false; for (const r of R) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const [xa, ya] = r[a], [xb, yb] = r[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c; } return c; }
function ilceIcinde(i, x, y) { const H = ilceHalka(i); return x >= H.b[0] && x <= H.b[2] && y >= H.b[1] && y <= H.b[3] && pip(H.R, x, y); }
function ilceBul(x, y, iller) {
  for (const p of iller || Object.keys(IL)) { const b = IL[p].bb; if (x < b[0] - .5 || x > b[2] + .5 || y < b[1] - .5 || y > b[3] + .5) continue; for (const z of ILCELERI[p]) if (ilceIcinde(z.i, x, y)) return z.i; }
  return -1;
}
function ilceBB(i) { return ilceHalka(i).b; }
function yariDuzlem(P, mx, my, nx, ny, lab) {
  const ic = p => (p.x - mx) * nx + (p.y - my) * ny <= 0, out = [];
  for (let k = 0; k < P.length; k++) {
    const A = P[k], B = P[(k + 1) % P.length], ia = ic(A), ib = ic(B);
    const kes = () => { const da = (A.x - mx) * nx + (A.y - my) * ny, db = (B.x - mx) * nx + (B.y - my) * ny, t = da / (da - db); return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t }; };
    if (ia && ib) out.push(A);
    else if (ia && !ib) { out.push(A); out.push({ ...kes(), e: lab }); }
    else if (!ia && ib) out.push({ ...kes(), e: A.e });
  }
  return out;
}
function voronoi(S, b) {
  return S.map((s, i) => {
    let P = [{ x: b[0], y: b[1], e: -1 }, { x: b[2], y: b[1], e: -1 }, { x: b[2], y: b[3], e: -1 }, { x: b[0], y: b[3], e: -1 }];
    const R2 = () => Math.max(...P.map(p => (p.x - s.x) ** 2 + (p.y - s.y) ** 2));
    let r2 = R2();
    const O = S.map((o, j) => ({ j, d: (o.x - s.x) ** 2 + (o.y - s.y) ** 2 })).filter(q => q.j !== i && q.d > 1e-12).sort((a, c) => a.d - c.d);
    for (const q of O) {
      if (q.d > 4 * r2) break;
      const o = S[q.j]; P = yariDuzlem(P, (s.x + o.x) / 2, (s.y + o.y) / 2, o.x - s.x, o.y - s.y, q.j);
      if (P.length < 3) break; r2 = R2();
    }
    return { P, nb: [...new Set(P.map(p => p.e).filter(e => e >= 0))] };
  });
}
function konveksKes(sub, C, s) { // konkav konu halkasını konveks hücreyle kırp
  let out = sub.map(([x, y]) => ({ x, y }));
  for (let k = 0; k < C.length && out.length; k++) {
    const A = C[k], B = C[(k + 1) % C.length], nx = -(B.y - A.y), ny = B.x - A.x;
    const sg = Math.sign((s.x - A.x) * nx + (s.y - A.y) * ny) || 1;
    const ic = p => ((p.x - A.x) * nx + (p.y - A.y) * ny) * sg >= 0, src = out; out = [];
    for (let m = 0; m < src.length; m++) {
      const P = src[m], Q = src[(m + 1) % src.length], ip = ic(P), iq = ic(Q);
      const kes = () => { const dp = (P.x - A.x) * nx + (P.y - A.y) * ny, dq = (Q.x - A.x) * nx + (Q.y - A.y) * ny, t = dp / (dp - dq); return { x: P.x + (Q.x - P.x) * t, y: P.y + (Q.y - P.y) * t }; };
      if (ip && iq) out.push(Q); else if (ip && !iq) out.push(kes()); else if (!ip && iq) { out.push(kes()); out.push(Q); }
    }
  }
  return out;
}
const alanU = P => { let a = 0; for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length]; a += A.x * B.y - B.x * A.y; } return Math.abs(a / 2); };
function koyAlanlari(i, D) {
  if (D._v) return D._v;
  const idx = D.liste.map((k, j) => ({ k, j })).filter(o => o.k.tur !== 'Mezra');
  if (idx.length < 2) { D._v = { hucre: {} }; return D._v; }
  const b = ilceBB(i), pad = 1, H = ilceHalka(i);
  const V = voronoi(idx.map(o => ({ x: o.k.x, y: o.k.y })), [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]);
  const hucre = {};
  V.forEach((v, n) => {
    const k = idx[n].k, lat = k.ll[1];
    const kx = 111.32 * Math.cos(lat * Math.PI / 180) / (K_ * S_), ky = 110.57 / S_;
    let a = 0, en = null, enA = 0;
    H.R.forEach(r => { const pc = konveksKes(r, v.P, { x: k.x, y: k.y }), aa = alanU(pc); a += aa; if (aa > enA) { enA = aa; en = pc; } });
    const hc = { d: 'M' + v.P.map(p => p.x.toFixed(3) + ' ' + p.y.toFixed(3)).join('L') + 'z', nb: v.nb.map(m => idx[m].j), km: a * kx * ky };
    if (en && en.length > 2) { // adı alanın ortasına koy
      let cx = 0, cy = 0, A2 = 0;
      for (let q = 0; q < en.length; q++) { const P = en[q], Q = en[(q + 1) % en.length], c = P.x * Q.y - Q.x * P.y; A2 += c; cx += (P.x + Q.x) * c; cy += (P.y + Q.y) * c; }
      if (Math.abs(A2) > 1e-9) { cx /= 3 * A2; cy /= 3 * A2; } else { cx = k.x; cy = k.y; }
      if (!pip([en.map(p => [p.x, p.y])], cx, cy)) { cx = k.x; cy = k.y; }
      // ortadan geçen yatay genişlik
      let sol = -1e9, sag = 1e9;
      for (let q = 0; q < en.length; q++) { const P = en[q], Q = en[(q + 1) % en.length]; if ((P.y > cy) !== (Q.y > cy)) { const x = P.x + (cy - P.y) * (Q.x - P.x) / (Q.y - P.y); if (x <= cx) sol = Math.max(sol, x); else sag = Math.min(sag, x); } }
      hc.lx = cx; hc.ly = cy; hc.lw = Math.max(0, 2 * Math.min(cx - sol, sag - cx));
    }
    hucre[idx[n].j] = hc;
  });
  // açık renk ataması (komşular farklı)
  const renk = {}; Object.keys(hucre).map(Number).sort((a, c) => hucre[c].nb.length - hucre[a].nb.length).forEach(j => { const u = new Set(hucre[j].nb.map(n => renk[n])); let c = 0; while (u.has(c)) c++; renk[j] = c; });
  Object.keys(hucre).forEach(j => hucre[j].r = KALAN_RENK[renk[j] % KALAN_RENK.length]);
  D._v = { hucre }; return D._v;
}

/* ---- tarayıcı deposu (IndexedDB) ---- */
const DB = {
  p: null,
  ac() { if (!this.p) this.p = new Promise((ok, no) => { try { const r = indexedDB.open('turkiye_atlasi', 1); r.onupgradeneeded = () => r.result.createObjectStore('koy'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); return this.p; },
  async islem(mod, f) { const db = await this.ac(); return new Promise((ok, no) => { const tx = db.transaction('koy', mod), st = tx.objectStore('koy'), r = f(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error); }); },
  get(k) { return this.islem('readonly', s => s.get(k)).catch(() => null); },
  set(k, v) { return this.islem('readwrite', s => s.put(v, k)).catch(() => null); },
  async hepsi() { try { const db = await this.ac(); return await new Promise(ok => { const o = {}; const r = db.transaction('koy').objectStore('koy').openCursor(); r.onsuccess = () => { const c = r.result; if (c) { o[c.key] = c.value; c.continue(); } else ok(o); }; r.onerror = () => ok(o); }); } catch (e) { return {}; } },
  sil() { return this.islem('readwrite', s => s.clear()).catch(() => null); }
};
let KOYIDX = [];
function koyIndeksEkle(i, D) {
  const x = ILCE[i], il = IL[x.p];
  KOYIDX = KOYIDX.filter(e => e.i !== i);
  D.liste.forEach(k => { if (k.merkez) return; KOYIDX.push({ i, t: k.ad, s: `${k.tur} · ${x.a === 'Merkez' ? il.a + ' Merkez' : x.a} / ${il.a}`, h: `il/${x.p}/${encodeURIComponent(x.a)}/k/${k.id}`, n: norm(k.ad) }); });
}
async function koyDeposuYukle() {
  const H = await DB.hepsi(); let n = 0;
  for (const k in H) { if (H[k] && H[k].liste) { KOY[k] = KOY[k] || H[k]; koyIndeksEkle(+k, H[k]); n++; } }
  KOY_PAKET.ilce = n; KOY_PAKET.yer = KOYIDX.length;
  if (S.mode === 'veri') panel();
}

/* ---- veri çekme ---- */
const OP_DURUM = { mesaj: '', iptal: false };
function opDurum(m) { OP_DURUM.mesaj = m; const e = $('#opDurum'); if (e) e.textContent = m; }
let OP_SIRA = 0, OP_KUYRUK = Promise.resolve();
async function overpassTek(q, sure) {
  let son = ''; OP_DURUM.iptal = false; const t0 = Date.now(), N = OVERPASS.length;
  for (let n = 0; n < N * 2; n++) {
    if (OP_DURUM.iptal) throw new Error('iptal edildi');
    if (Date.now() - t0 > 60000) break; // en fazla ~1 dakika
    const k = (OP_SIRA + n) % N, u = OVERPASS[k], ac = new AbortController(), zm = setTimeout(() => ac.abort(), sure); OP_DURUM.ac = ac;
    opDurum(`${n % N + 1}. sunucu deneniyor (${new URL(u).host})…`);
    try {
      const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ac.signal });
      clearTimeout(zm);
      if (r.ok) { OP_SIRA = k; opDurum(''); return await r.json(); }
      son = 'HTTP ' + r.status;
    } catch (e) {
      clearTimeout(zm);
      if (OP_DURUM.iptal) throw new Error('iptal edildi');
      son = e.name === 'AbortError' ? 'zaman aşımı' : (navigator.onLine === false ? 'internet yok' : 'sunucu isteği reddetti');
    }
    await new Promise(z => setTimeout(z, n === N - 1 ? 4000 : 1200)); // sunucuyu yormadan bekle
  }
  opDurum('');
  throw new Error(son || 'bağlanılamadı');
}
function overpass(q, sure = 15000) { // istekler sırayla gider, üst üste binmez
  const p = OP_KUYRUK.then(() => overpassTek(q, sure));
  OP_KUYRUK = p.catch(() => { });
  return p;
}
const yerSorgu = box => `[out:json][timeout:25];node["place"~"^(village|hamlet|neighbourhood|quarter|suburb|town|city)$"](${box});out body;`;
const sinirSorgu = box => `[out:json][timeout:25];relation["boundary"="administrative"]["admin_level"="8"](${box});out geom;`;
async function sinirEkle(ids, box) { // köy sınırları ayrı ve isteğe bağlı: gelmezse köyler yine görünür
  ids.forEach(i => { if (KOY[i]) KOY[i].sinirDurum = 'yukleniyor'; }); if (ids.includes(S.ilce)) panel();
  try {
    const v = await overpass(sinirSorgu(box), 20000);
    const G = veriAyikla(v.elements, ids);
    for (const i of ids) { if (!KOY[i] || KOY[i].durum !== 'tamam') continue; KOY[i].sinir = G[i].sinir; KOY[i].sinirTamam = true; await DB.set(i, KOY[i]); }
    if (ids.includes(S.ilce)) { koyCiz(); panel(); }
  } catch (e) { ids.forEach(i => { if (KOY[i]) KOY[i].sinirDurum = 'hata'; }); if (ids.includes(S.ilce)) { panel(); toast('Köy sınırları şu an alınamadı, biraz sonra tekrar deneyin.'); } }
  ids.forEach(i => { if (KOY[i] && KOY[i].sinirDurum === 'yukleniyor') KOY[i].sinirDurum = ''; });
}
function kutuLL(b, pad) { const [w, n] = toLL(b[0] - pad, b[1] - pad), [e, s] = toLL(b[2] + pad, b[3] + pad); return `${s.toFixed(4)},${w.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)}`; }
function veriAyikla(elements, ilceler) { // → {ilceIdx: D}
  const G = {}; ilceler.forEach(i => G[i] = { liste: [], sinir: [] });
  const set = new Set(ilceler), iller = [...new Set(ilceler.map(i => ILCE[i].p))];
  for (const el_ of elements) {
    const tg = el_.tags || {};
    if (el_.type === 'node') {
      const tur = KTUR[tg.place]; if (!tur || !tg.name) continue;
      const [x, y] = toXY(el_.lon, el_.lat); const i = ilceBul(x, y, iller); if (!set.has(i)) continue;
      const k = { id: el_.id, ad: tg['name:tr'] || tg.name, tur, ll: [+el_.lon.toFixed(5), +el_.lat.toFixed(5)], x: +x.toFixed(3), y: +y.toFixed(3), pl: tg.place };
      if (tg.population) { k.nf = parseInt(String(tg.population).replace(/\D/g, '')) || undefined; k.nfy = tg['population:date'] || tg['source:population'] || ''; }
      if (tg.ele) k.ele = parseFloat(tg.ele);
      if (tg.wikipedia) k.wiki = tg.wikipedia;
      if (tg.old_name) k.eski = tg.old_name;
      if (tg.postal_code) k.pk = tg.postal_code;
      G[i].liste.push(k);
    } else if (el_.type === 'relation' && el_.members) {
      let d = '', cx = 0, cy = 0, cn = 0;
      el_.members.forEach(m => { if (m.type === 'way' && m.geometry && m.role !== 'inner') m.geometry.forEach((g, j) => { const [x, y] = toXY(g.lon, g.lat); d += (j ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); cx += x; cy += y; cn++; }); });
      if (!cn) continue; const i = ilceBul(cx / cn, cy / cn, iller); if (set.has(i)) G[i].sinir.push(d);
    }
  }
  for (const i of ilceler) {
    const D = G[i], x0 = ILCE[i], ma = norm(x0.a === 'Merkez' ? IL[x0.p].a : x0.a);
    let m = D.liste.find(k => (k.pl === 'town' || k.pl === 'city') && norm(k.ad) === ma);
    if (m) m.merkez = true;
    D.liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    D.merkez = m ? { ad: m.ad, ll: m.ll, id: m.id } : { ad: x0.a, ll: x0.ll, sanal: true };
    D.durum = 'tamam'; D.t = Date.now();
  }
  return G;
}
function koyYukle(i) { // köy konumları data/koy.js içinde (OSM 2026-09, ODbL) — internet gerekmez
  if (!koyVeriYukle()) return;
  if (!(KOY[i] && KOY[i].durum === 'tamam')) {
    const R = resmi(i), liste = [];
    R.forEach(r => { if (r.x === undefined) return; r.o = liste.length; liste.push({ id: 'r' + r.j, ad: r.ad, tur: r.tur, x: r.x, y: r.y, ll: toLL(r.x, r.y).map(v => +v.toFixed(5)), r: r.osm ? undefined : r.j, osm: r.osm }); });
    const eski = KOY[i] || {};
    KOY[i] = { durum: 'tamam', liste, sinir: eski.sinir || [], sinirTamam: eski.sinirTamam, merkez: { ad: ILCE[i].a, ll: ILCE[i].ll } };
    if (S.ilce === i) { koyCiz(); panel(); }
  }
  hedefKoy(i);
}
function hedefKoy(i) {
  if (S.resmiBekle != null && S.ilce === i && KOY[i] && KOY[i].durum === 'tamam') { eslestir(i); const r = resmi(i)[S.resmiBekle]; S.resmiBekle = null; if (r && r.o !== undefined && S.resmi === r.j) { koySec(r.o, true); return; } }
  if (S.koyHedef == null || S.ilce !== i || !KOY[i] || KOY[i].durum !== 'tamam') return;
  const j = KOY[i].liste.findIndex(k => k.id === S.koyHedef); S.koyHedef = null;
  if (j >= 0) koySec(j, true);
}

/* ---- çevrimdışı paket ---- */
const KOY_PAKET = { ilce: 0, yer: 0, calisiyor: false, mesaj: '' };
async function ilPaketi(p) {
  const box = kutuLL(IL[p].bb, .2);
  const v = await overpass(yerSorgu(box), 30000);
  const ids = ILCELERI[p].map(z => z.i), G = veriAyikla(v.elements, ids);
  for (const i of ids) { KOY[i] = G[i]; await DB.set(i, G[i]); koyIndeksEkle(i, G[i]); }
  sinirEkle(ids, box);
  return ids.reduce((a, i) => a + G[i].liste.length, 0);
}
async function paketIndir(hepsi) {
  if (KOY_PAKET.calisiyor) return;
  const iller = hepsi ? ILS.map(x => x.p) : [+($('#pIl') || {}).value || 0].filter(Boolean);
  if (!iller.length) { toast('Bir il seçin.'); return; }
  KOY_PAKET.calisiyor = true; KOY_PAKET.dur = false; let top = 0, hata = 0;
  for (let n = 0; n < iller.length; n++) {
    if (KOY_PAKET.dur) break;
    KOY_PAKET.mesaj = `${IL[iller[n]].a} indiriliyor… (${n + 1}/${iller.length})`; KOY_PAKET.oran = n / iller.length; paketDurum();
    try { top += await ilPaketi(iller[n]); } catch (e) { hata++; }
    if (hepsi) await new Promise(r => setTimeout(r, 1500));
  }
  KOY_PAKET.calisiyor = false; KOY_PAKET.oran = 1;
  KOY_PAKET.mesaj = `${top.toLocaleString('tr-TR')} yerleşim kaydedildi${hata ? `, ${hata} il indirilemedi (tekrar deneyin)` : ''}.`;
  KOY_PAKET.ilce = Object.values(KOY).filter(d => d && d.durum === 'tamam').length; KOY_PAKET.yer = KOYIDX.length;
  if (S.mode === 'veri') panel(); else toast(KOY_PAKET.mesaj);
}
function paketDurum() { const m = $('#pMsg'); if (m) m.innerHTML = `<div class="progress"><i style="width:${(KOY_PAKET.oran || 0) * 100}%"></i></div>${esc(KOY_PAKET.mesaj)}`; }
async function paketDisa() {
  const H = await DB.hepsi(); const o = {};
  for (const k in H) if (H[k] && H[k].liste) { const { _v, ...d } = H[k]; o[k] = d; }
  if (!Object.keys(o).length) { toast('Henüz kayıtlı köy verisi yok.'); return; }
  dlBlob(new Blob([JSON.stringify({ tur: 'turkiye-atlasi-koy', v: 1, tarih: new Date().toISOString(), ilce: o })], { type: 'application/json' }), 'koy_paketi.json');
}
function paketIce(inp) {
  const f = inp.files[0]; if (!f) return;
  f.text().then(async t => {
    try { const J = JSON.parse(t); let n = 0; for (const k in J.ilce) { await DB.set(+k, J.ilce[k]); KOY[k] = J.ilce[k]; koyIndeksEkle(+k, J.ilce[k]); n++; } KOY_PAKET.ilce = Object.keys(KOY).length; KOY_PAKET.yer = KOYIDX.length; toast(`${n} ilçenin köy verisi yüklendi.`); panel(); }
    catch (e) { toast('Dosya okunamadı.'); }
  });
}
async function paketSil() { if (!confirm('Kayıtlı tüm köy verileri bu tarayıcıdan silinsin mi?')) return; await DB.sil(); for (const k in KOY) delete KOY[k]; KOYIDX = []; KOY_PAKET.ilce = 0; KOY_PAKET.yer = 0; panel(); }
function paketHTML() {
  return `<h3 style="margin-top:24px">Çevrimdışı köy paketi</h3>
  <p>Köy ve mahalleler internetten (OpenStreetMap) yüklenir ve bu tarayıcıya kaydedilir. Bir kez indirdiğiniz iller internet olmadan da açılır, arama kutusunda da çıkar.</p>
  <div class="tiles" style="margin-bottom:10px">${tile('Kayıtlı ilçe', KOY_PAKET.ilce + ' / 973')}${tile('Kayıtlı yerleşim', KOY_PAKET.yer.toLocaleString('tr-TR'))}</div>
  <div class="row" style="flex-wrap:nowrap"><select id="pIl" style="flex:1"><option value="">İl seçin…</option>${[...ILS].sort((a, b) => a.a.localeCompare(b.a, 'tr')).map(x => `<option value="${x.p}">${x.a}</option>`).join('')}</select><button class="btn" onclick="paketIndir(false)">⬇️ İli indir</button></div>
  <div class="row" style="margin-top:8px"><button class="btn alt" onclick="paketIndir(true)">🗺️ Tüm Türkiye'yi indir</button>${KOY_PAKET.calisiyor ? '<button class="btn alt" onclick="KOY_PAKET.dur=true">Durdur</button>' : ''}</div>
  <div id="pMsg" class="muted" style="margin-top:8px">${KOY_PAKET.mesaj ? (KOY_PAKET.calisiyor ? `<div class="progress"><i style="width:${(KOY_PAKET.oran || 0) * 100}%"></i></div>` : '') + esc(KOY_PAKET.mesaj) : 'Tüm Türkiye yaklaşık 10–15 dakika sürer; bu sırada uygulamayı kullanmaya devam edebilirsiniz.'}</div>
  <div class="row" style="margin-top:10px"><button class="btn alt" onclick="paketDisa()">💾 Paketi dosyaya kaydet</button><label class="btn alt">📂 Paket dosyası yükle<input type="file" accept=".json" style="display:none" onchange="paketIce(this)"></label><button class="btn alt" onclick="paketSil()">🗑️</button></div>
  <p class="muted" style="margin-top:8px">Paketi dosyaya kaydedip okuldaki bilgisayara "Paket dosyası yükle" ile aktarabilirsiniz; orada internet gerekmez.</p>`;
}

/* ---- çevrimiçi köy araması ---- */
async function koyAraCevrimici(q) {
  const rx = q.replace(/[.*+?^${}()|[\]\\"]/g, '\\$&');
  const v = await overpass(`[out:json][timeout:25];node["place"~"^(village|hamlet|neighbourhood|quarter|suburb|town)$"]["name"~"^${rx}",i](35.8,25.6,42.2,44.9);out 40;`, 30000);
  return v.elements.map(e => { const [x, y] = toXY(e.lon, e.lat); const i = ilceBul(x, y); if (i < 0) return null; const z = ILCE[i], il = IL[z.p]; return { t: e.tags.name, s: `${KTUR[e.tags.place] || 'Yerleşim'} · ${z.a === 'Merkez' ? il.a + ' Merkez' : z.a} / ${il.a}`, h: `il/${z.p}/${encodeURIComponent(z.a)}/k/${e.id}` }; }).filter(Boolean);
}

/* ---- çizim ---- */
function koyCiz() {
  gKoy.innerHTML = '';
  const D = S.view === 'ilce' && KOY[S.ilce];
  if (!D || D.durum !== 'tamam' || S.game) return;
  const f = document.createDocumentFragment();
  if (S.koyAlan !== false) {
    const V = koyAlanlari(S.ilce, D);
    const cp = el('clipPath', { id: 'kclip' }); cp.appendChild(el('path', { d: ILCE[S.ilce].d })); f.appendChild(cp);
    const g = el('g', { 'clip-path': 'url(#kclip)' });
    for (const j in V.hucre) { const h = V.hucre[j]; const e = el('path', { d: h.d, class: 'kalan' + (S.koy === +j ? ' sel' : ''), 'data-k': j }); e.style.fill = S.koy === +j ? '#fecaca' : h.r; g.appendChild(e); }
    f.appendChild(g);
  }
  if (D.sinir.length) f.appendChild(el('path', { d: D.sinir.join(''), class: 'ksinir' }));
  f.appendChild(el('path', { d: ILCE[S.ilce].d, class: 'ilcekenar' }));
  D.liste.forEach((k, j) => { const c = el('circle', { cx: k.x, cy: k.y, r: 1, class: 'koy' + (S.koy === j ? ' sel' : '') + (k.merkez ? ' mrk' : ''), 'data-k': j }); c.style.fill = KRENK[k.tur]; f.appendChild(c); });
  const V2 = S.koyAlan !== false ? koyAlanlari(S.ilce, D).hucre : {};
  D.liste.forEach((k, j) => { const h = V2[j], c = h && h.lx !== undefined; f.appendChild(el('text', { x: c ? h.lx : k.x, y: c ? h.ly : k.y, 'data-c': c ? 1 : '', 'data-lw': c ? h.lw : '', class: 'koyl' + (S.koy === j ? ' sel' : '') + (k.merkez ? ' mrk' : '') + (k.tur === 'Mezra' ? ' mz' : ''), 'data-k': j }, k.ad)); });
  gKoy.appendChild(f);
  fitLabels(fontSize());
  koyBoyut();
}
function koyBoyut() {
  if (!gKoy.firstChild) return;
  const fs = fontSize() * .8, r = fs * .36;
  gKoy.querySelectorAll('circle').forEach(c => c.setAttribute('r', c.classList.contains('sel') || c.classList.contains('mrk') ? r * 1.6 : r));
  const ts = [...gKoy.querySelectorAll('text')].sort((a, b) => (b.classList.contains('sel') - a.classList.contains('sel')) || (b.classList.contains('mrk') - a.classList.contains('mrk')) || (a.classList.contains('mz') - b.classList.contains('mz')));
  const kut = [], [vx, vy, vw, vh] = VB;
  ts.forEach(t => {
    const x = +t.getAttribute('x'), y = +t.getAttribute('y'), c = !!t.dataset.c, n = t.textContent.length, sel = t.classList.contains('sel');
    let f = fs;
    if (c && t.dataset.lw) f = Math.min(fs * 1.15, +t.dataset.lw * .92 / (.56 * n)); // alanın içine sığdır
    const kucuk = c && f < fs * .55 && !sel;
    if (sel) f = Math.max(f, fs);
    const w = f * .56 * n, h = f * 1.1;
    const b = c ? [x - w / 2, y - h / 2, x + w / 2, y + h / 2] : [x - w / 2, y - r - h * 1.05, x + w / 2, y - r - h * .05];
    const gor = x > vx && x < vx + vw && y > vy && y < vy + vh;
    const ok = gor && !kucuk && (sel || !kut.some(k => !(b[2] < k[0] || b[0] > k[2] || b[3] < k[1] || b[1] > k[3])));
    t.setAttribute('font-size', f); t.setAttribute('dy', c ? 0 : -(r + h * .45));
    t.style.display = ok ? '' : 'none'; if (ok) kut.push(b);
  });
}
function koySec(j, yakinlas) {
  S.koy = j; S.resmi = null; S.ptab = null; koyCiz(); panel();
  const k = KOY[S.ilce].liste[j];
  if (yakinlas) { const w = Math.max(3, Math.min(VB[2], (ilceBB(S.ilce)[2] - ilceBB(S.ilce)[0]) * .6)); animVB(fitBox([k.x - w / 2, k.y - w / 3, k.x + w / 2, k.y + w / 3], 0)); }
}
function koyGeri() { S.koy = null; S.resmi = null; S.ptab = 'koyler'; koyCiz(); panel(); }
function koyAlanDegis() { S.koyAlan = S.koyAlan === false; koyCiz(); panel(); }

/* ---- panel parçaları ---- */
function koyListeHTML(i, f) {
  if (!koyVeriYukle()) return '<p class="muted" id="kvNot">⏳ Köy verisi yükleniyor…</p>';
  const D = KOY[i], v = norm(f || ''), R = resmi(i);
  if (D && D.durum === 'tamam') eslestir(i);
  const V = D && D.durum === 'tamam' ? koyAlanlari(i, D) : { hucre: {} };
  let L = R.filter(r => !r.osm && (!v || r.n.includes(v)));
  L = [...L].sort(S.ksir === 'nf' ? (a, b) => b.nf - a.nf : (a, b) => a.ad.localeCompare(b.ad, 'tr'));
  const satir = r => { const k = r.o !== undefined ? D.liste[r.o] : null, h = k ? V.hucre[r.o] : null, d = k ? km(D.merkez.ll, k.ll) : null;
    return `<button class="li" onclick="${k ? `koySec(${r.o},true)` : `resmiSec(${r.j})`}"><span class="no" style="background:${KRENK[r.tur]}22;color:${KRENK[r.tur]}">${r.tur[0]}</span><span class="nm">${esc(r.ad)}<small>${r.tur} · ${nf(r.nf)} kişi${h ? ' · ≈ ' + h.km.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km²' : ''}${k ? '' : D && D.durum === 'tamam' ? ' · haritada yok' : ''}</small></span><span class="vl">${k ? (k.merkez ? 'merkez' : '≈ ' + d.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km') : ''}</span></button>`; };
  let html = L.map(satir).join('');
  if (D && D.durum === 'tamam') {
    const ek = D.liste.map((k, o) => ({ k, o })).filter(z => z.k.r === undefined && (!v || norm(z.k.ad).includes(v)));
    if (ek.length) html += `<h3 style="margin-top:16px">Haritadaki diğer yerleşimler (${ek.length})</h3>` + ek.map(({ k, o }) => `<button class="li" onclick="koySec(${o},true)"><span class="no" style="background:${KRENK[k.tur]}22;color:${KRENK[k.tur]}">${k.tur[0]}</span><span class="nm">${esc(k.ad)}<small>${k.tur}${k.merkez ? ' · ilçe merkezi' : ''} · OSM</small></span><span class="vl">${k.merkez ? 'merkez' : '≈ ' + km(D.merkez.ll, k.ll).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km'}</span></button>`).join('');
  }
  return html || '<p class="muted">Sonuç yok.</p>';
}
function koySuz(v) { $('#koylist').innerHTML = koyListeHTML(S.ilce, v); }
function osmDurum(i) {
  const D = KOY[i]; if (!D || D.durum !== 'tamam') return '';
  const R = resmi(i).filter(r => !r.osm), yok = R.filter(r => r.x === undefined).length;
  return `<div class="osmd ok"><span>📍 ${nf(D.liste.length)} yerleşim haritada${yok ? ` · <small>${yok} yerleşimin konumu bilinmiyor</small>` : ''}</span>${D.sinirTamam ? '' : `<button class="tb" title="OSM'de çizilmiş gerçek köy/mahalle sınırlarını internetten getirir" onclick="sinirEkle([${i}], kutuLL(ilceBB(${i}), .4))" ${D.sinirDurum === 'yukleniyor' ? 'disabled' : ''}>${D.sinirDurum === 'yukleniyor' ? '⏳' : '🗺️'} Gerçek sınırlar</button>`}</div>
  <label class="tgl" style="margin:8px 0 4px"><input type="checkbox" ${S.koyAlan !== false ? 'checked' : ''} onchange="koyAlanDegis()"> Yaklaşık köy alanlarını göster</label>`;
}
function koyOzet(i) {
  const x = ILCE[i], R = resmi(i).filter(r => !r.osm), K = R.filter(r => r.tur === 'Köy'), M = R.filter(r => r.tur === 'Mahalle');
  const kn = K.reduce((a, r) => a + r.nf, 0), en = [...K].sort((a, b) => b.nf - a.nf)[0], ort = K.length ? kn / K.length : 0;
  return `<div class="tiles t3" style="margin-bottom:8px">${tile('Köy', nf(K.length))}${tile('Mahalle', nf(M.length))}${tile('Köy nüfusu', fmtShort(kn), x.nf ? '%' + (kn / x.nf * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kırsal' : '')}</div>
  ${K.length ? `<div class="tiles" style="margin-bottom:10px">${tile('En kalabalık köy', esc(en.ad), nf(en.nf) + ' kişi')}${tile('Köy başına ortalama', nf(ort) + ' kişi', K.filter(r => r.nf < 100).length + ' köyde 100 kişiden az')}</div>` : `<p class="muted">${esc(x.a)} ilçesinde köy yok; 2012'deki büyükşehir düzenlemesiyle köyler mahalleye dönüşmüş olabilir.</p>`}
  ${osmDurum(i)}`;
}
function panelKoy() {
  const i = S.ilce, x = ILCE[i], il = IL[x.p], D = KOY[i], k = D.liste[S.koy];
  const V = koyAlanlari(i, D), h = V.hucre[S.koy];
  const d = km(D.merkez.ll, k.ll), yy = yon(D.merkez.ll, k.ll), dIl = km(ILCE[il.c].ll, k.ll);
  const yakin = D.liste.map((z, j) => ({ z, j, d: km(k.ll, z.ll) })).filter(o => o.j !== S.koy).sort((a, b) => a.d - b.d).slice(0, 6);
  const komsu = h ? h.nb.map(j => ({ z: D.liste[j], j, d: km(k.ll, D.liste[j].ll) })).sort((a, b) => a.d - b.d) : [];
  eslestir(i); const rr = k.r !== undefined ? resmi(i)[k.r] : null; if (rr) { k.nf = rr.nf; k.nfy = 'TÜİK ADNKS 2025'; if (rr.pk && !k.pk) k.pk = rr.pk; }
  const wiki = k.wiki ? k.wiki.split(':') : null;
  const satir = o => `<button class="li" onclick="koySec(${o.j},true)"><span class="no" style="background:${KRENK[o.z.tur]}22;color:${KRENK[o.z.tur]}">${o.z.tur[0]}</span><span class="nm">${esc(o.z.ad)}<small>${o.z.tur} · ${YON[yon(k.ll, o.z.ll)]}de</small></span><span class="vl">${o.d.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km</span></button>`;
  const body = `<div class="tiles" style="margin-bottom:12px">${tile('Yerleşim türü', k.tur, k.merkez ? 'ilçe merkezi' : '')}${tile('İlçe merkezine', k.merkez ? 'Merkez' : '≈ ' + d.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km', k.merkez ? '' : YON[yy] + ' yönünde')}${tile('Yaklaşık alan', h ? '≈ ' + h.km.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km²' : '—', h ? 'tahmini' : 'mezralar için hesaplanmaz')}${tile('Nüfus', k.nf ? nf(k.nf) : 'Kayıtlı değil', k.nf ? (k.nfy ? esc(k.nfy) : 'OSM kaydı') : 'resmî listede eşleşmedi')}</div>
  <table class="kv">
    <tr><td>Bağlı ilçe</td><td><a style="cursor:pointer" onclick="koyGeri()">${esc(x.a)}</a></td></tr>
    <tr><td>İl</td><td><a style="cursor:pointer" onclick="go('il/${il.p}')">${il.a}</a></td></tr>
    <tr><td>İl merkezine</td><td>≈ ${nf(dIl)} km</td></tr>
    <tr><td>Rakım</td><td>${k.ele === undefined || isNaN(k.ele) ? 'Kayıtlı değil' : nf(k.ele) + ' m'}</td></tr>
    <tr><td>Koordinat</td><td>${k.ll[1].toFixed(4)}, ${k.ll[0].toFixed(4)}</td></tr>
    ${k.eski ? `<tr><td>Eski adı</td><td>${esc(k.eski)}</td></tr>` : ''}
    ${k.pk ? `<tr><td>Posta kodu</td><td>${esc(k.pk)}</td></tr>` : ''}
    ${wiki ? `<tr><td>Vikipedi</td><td><a href="https://${wiki[0]}.wikipedia.org/wiki/${encodeURIComponent(wiki.slice(1).join(':'))}" target="_blank" rel="noopener">Maddeyi aç ↗</a></td></tr>` : ''}
  </table>
  <h3>${esc(k.ad)} nerede?</h3>
  <p>${esc(k.ad)}, ${il.a} iline bağlı ${esc(x.a)} ilçesinin ${k.tur.toLocaleLowerCase('tr')} yerleşimidir.${k.merkez ? ' İlçe merkezidir.' : ` İlçe merkezine kuş uçuşu yaklaşık ${d.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km uzaklıkta, merkezin ${YON_EK[yy]} yer alır.`}${komsu.length ? ` Yaklaşık sınır komşuları: ${komsu.length > 5 ? komsu.slice(0, 5).map(o => o.z.ad).join(', ') + ' ve diğerleri' : liste(komsu.map(o => o.z.ad))}.` : ''}</p>
  ${komsu.length ? `<h3>Komşu köyler <span class="muted" style="text-transform:none;letter-spacing:0">(yaklaşık)</span></h3><div class="list">${komsu.map(satir).join('')}</div>` : ''}
  <h3>En yakın yerleşimler</h3><div class="list">${yakin.map(satir).join('')}</div>
  <div class="src">Köy ve mahalle konumları: © OpenStreetMap katkıda bulunanlar (ODbL), 2026-09. Köy alanları ve komşuluklar, köy konumlarından hesaplanmış tahmini değerlerdir; resmî köy sınırı değildir. Nüfus ve rakım yalnızca OSM'de kayıtlıysa gösterilir.</div>`;
  shell({ over: `<span class="pl">${k.tur}</span> ${esc(x.a)} · ${il.a}`, title: esc(k.ad), act: `<button class="tb" onclick="koyGeri()" title="${esc(x.a)} ilçesine dön">↩</button>`, body });
}

/* ================= İNDİRME ================= */
function dlBlob(b, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function baslik() { if (fizAktif()) return fizBaslik(); if (S.view === 'tr') return S.layer ? `Türkiye ${S.layer.ad} Haritası` : 'Türkiye Haritası'; if (S.view === 'il') return `${IL[S.il].a} İlçe Haritası`; return `${ilceAdi(ILCE[S.ilce])} İlçesi Haritası (${IL[S.il].a})`; }
function dosyaAdi(tur) { return (norm(baslik()).slice(0, 60) || 'harita') + '_' + tur; }
function exportSVG(tur, R) {
  const FZX = fizAktif() && tur !== 'kontur';
  // aktif çerçeve: il görünümünde ilin kutusu, Türkiye'de tümü
  let box = S.view === 'tr' ? [FULL[0], FULL[1], FULL[0] + FULL[2], FULL[1] + FULL[3]] : S.view === 'ilce' ? ilceBB(S.ilce) : IL[S.il].bb;
  const pad = .05, w0 = box[2] - box[0], h0 = box[3] - box[1];
  const vb = [box[0] - w0 * pad, box[1] - h0 * pad, w0 * (1 + 2 * pad), h0 * (1 + 2 * pad)];
  const head = vb[3] * .13, foot = vb[3] * (FZX && tur !== 'dilsiz' ? .16 : .05);
  const W = 3200, H = Math.round(W * (vb[3] + head + foot) / vb[2]);
  const ns = 'http://www.w3.org/2000/svg';
  const out = document.createElementNS(ns, 'svg');
  out.setAttribute('xmlns', ns); out.setAttribute('width', W); out.setAttribute('height', H);
  out.setAttribute('viewBox', `${vb[0]} ${vb[1] - head} ${vb[2]} ${vb[3] + head + foot}`);
  const k = vb[2] / 390;
  out.appendChild(Object.assign(el('rect', { x: vb[0], y: vb[1] - head, width: vb[2], height: vb[3] + head + foot, fill: '#fff' })));
  const T = el('text', { x: vb[0] + vb[2] / 2, y: vb[1] - head * .5, 'font-size': head * .38, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'Segoe UI,Arial,sans-serif', fill: '#1d2433' }, baslik() + (tur === 'dilsiz' ? ' · Dilsiz' : tur === 'kontur' ? ' · Sınır' : ''));
  out.appendChild(T);
  const sw = vb[2] / 900;
  const add = (d, fill, stroke, swk) => out.appendChild(el('path', { d, fill, stroke, 'stroke-width': sw * swk, 'stroke-linejoin': 'round' }));
  const renkli = tur === 'renkli' || tur === 'isimli' || tur === 'svg';
  const yaz = (x, txt, base, fill = '#1d2433') => { const f = Math.min(base, x.lw * .94 / (.6 * txt.length), x.ld * 1.9); if (f < base * .4) return; out.appendChild(el('text', { x: x.l[0], y: x.l[1], 'font-size': Math.max(f, base * .4), 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Segoe UI,Arial,sans-serif', fill }, txt)); };
  const su = (clip) => {
    if (!S.su || tur === 'kontur') return;
    const g = el('g', clip ? { 'clip-path': 'url(#ilclip)' } : {});
    if (renkli || tur === 'dilsiz') GEO.su.forEach(r => g.appendChild(el('path', { d: r.d, fill: 'none', stroke: renkli ? '#4f9bd9' : '#64748b', 'stroke-width': sw * (r.L >= 3 ? 1.5 : r.a ? 1.1 : .7), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })));
    GEO.gol.forEach(l => g.appendChild(el('path', { d: l.d, fill: renkli ? '#a9d2f3' : '#e2e8f0', stroke: renkli ? '#6aaee0' : '#64748b', 'stroke-width': sw * .6 })));
    out.appendChild(g);
  };
  if (FZX) {
    fizExport(out, vb, k, tur, sw, R);
    if (tur === 'isimli' || tur === 'svg') ILS.forEach(x => yaz(x, x.a, 2.2 * k, 'rgba(30,41,59,.6)'));
    if (tur !== 'dilsiz') { fizExportEtiket(out, k, sw); fizExportLejant(out, vb, vb[1] + vb[3] + foot * .12, foot * .42); }
  } else if (S.view === 'tr') {
    if (tur === 'kontur') add(GEO.tr, '#fff', '#1d2433', 1.8);
    else ILS.forEach(x => add(x.d, renkli ? ilPaths[x.p].style.fill : '#fff', renkli ? '#fff' : '#1d2433', renkli ? 1 : 1.1));
    if (S.all && renkli) ILCE.forEach(x => add(x.d, 'none', 'rgba(255,255,255,.7)', .4));
    su(false);
    if (tur === 'isimli' || tur === 'svg') ILS.forEach(x => yaz(x, x.a, 2.6 * k));
    if (S.layer && S.layer.tip === 'nokta' && tur !== 'kontur') {
      if (S.layer.yht) TEMA.yht.forEach(h => out.appendChild(el('path', { d: h.d, fill: 'none', stroke: '#dc2626', 'stroke-width': sw * 2.4, 'stroke-linejoin': 'round', 'stroke-dasharray': `${sw * 8} ${sw * 5}` })));
      noktaListesi(S.layer).forEach(n => { out.appendChild(el('circle', { cx: n.x, cy: n.y, r: 2.1 * k, fill: '#fff', stroke: TEMA_KAT[n.k].renk, 'stroke-width': sw * 1.6 })); out.appendChild(ikonEl(noktaIk(n), n.x, n.y, 2.8 * k)); });
    }
  } else if (S.view === 'ilce') { // yalnızca seçili ilçe ve köyleri
    const x = ILCE[S.ilce], D = KOY[S.ilce], ok = D && D.durum === 'tamam';
    const cp = el('clipPath', { id: 'ilclip' }); cp.appendChild(el('path', { d: x.d })); out.appendChild(cp);
    const V = ok && S.koyAlan !== false ? koyAlanlari(S.ilce, D) : { hucre: {} };
    if (tur === 'kontur') add(x.d, '#fff', '#1d2433', 2.2);
    else {
      add(x.d, renkli ? '#fffbeb' : '#fff', 'none', 0);
      const g = el('g', { 'clip-path': 'url(#ilclip)' });
      for (const j in V.hucre) g.appendChild(el('path', { d: V.hucre[j].d, fill: renkli ? V.hucre[j].r : '#fff', stroke: renkli ? '#fff' : '#94a3b8', 'stroke-width': sw * (renkli ? 1.2 : .8) }));
      out.appendChild(g);
      su(true);
      if (ok && D.sinir.length) out.appendChild(el('path', { d: D.sinir.join(''), fill: 'none', stroke: '#64748b', 'stroke-width': sw * .7, 'stroke-dasharray': `${sw * 4} ${sw * 3}`, 'clip-path': 'url(#ilclip)' }));
      add(x.d, 'none', renkli ? '#dc2626' : '#1d2433', 2.4);
      if (ok && tur !== 'dilsiz') { const r = vb[2] / 300; D.liste.forEach(k => out.appendChild(el('circle', { cx: k.x, cy: k.y, r: k.merkez ? r * 1.7 : r, fill: KRENK[k.tur], stroke: '#fff', 'stroke-width': r * .4 }))); }
      if (ok && (tur === 'isimli' || tur === 'svg')) {
        const base = vb[2] / 42, kut = [], ff = 'Segoe UI,Arial,sans-serif';
        const sira = D.liste.map((k, j) => ({ k, j })).sort((a, b) => (b.k.merkez ? 1 : 0) - (a.k.merkez ? 1 : 0) || (a.k.tur === 'Mezra') - (b.k.tur === 'Mezra'));
        sira.forEach(({ k, j }) => {
          const h = V.hucre[j], c = h && h.lx !== undefined, n = k.ad.length;
          let f = c ? Math.min(base * 1.1, h.lw * .92 / (.56 * n)) : base * .7;
          if (f < base * .4) return;
          const X = c ? h.lx : k.x, Y = c ? h.ly : k.y - f * .9, w = f * .56 * n, hh = f * 1.1, b = [X - w / 2, Y - hh / 2, X + w / 2, Y + hh / 2];
          if (kut.some(q => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) return;
          kut.push(b);
          out.appendChild(el('text', { x: X, y: Y, 'font-size': f, 'font-weight': k.merkez ? 800 : 600, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': ff, fill: k.tur === 'Mezra' ? '#78716c' : '#1d2433' }, k.ad));
        });
      }
      if (!ok && (tur === 'isimli' || tur === 'svg')) yaz(x, ilceAdi(x), vb[2] / 10);
    }
  } else {
    const ilc = ILCELERI[S.il];
    const cp = el('clipPath', { id: 'ilclip' }); cp.appendChild(el('path', { d: IL[S.il].d })); out.appendChild(cp);
    if (tur !== 'kontur') ilc.forEach(x => add(x.d, renkli ? (S.view === 'ilce' && x.i === S.ilce ? '#dc2626' : PAL[ILCE_COL[x.i] % PAL.length]) : '#fff', renkli ? '#fff' : '#1d2433', renkli ? 1.2 : 1));
    su(true);
    add(IL[S.il].d, 'none', '#1d2433', 2);
    if (tur === 'isimli' || tur === 'svg') { const fs = vb[2] / 58; ilc.forEach(x => yaz(x, x.a === 'Merkez' ? IL[x.p].a : x.a, fs)); }
  }
  const fo = vb[3] * .05; out.appendChild(el('text', { x: vb[0] + vb[2] / 2, y: vb[1] + vb[3] + foot - fo * .45, 'font-size': fo * .45, 'text-anchor': 'middle', 'font-family': 'Segoe UI,Arial,sans-serif', fill: '#94a3b8' }, 'Türkiye Atlası'));
  return { svg: new XMLSerializer().serializeToString(out), W, H };
}
function indir(tur) {
  $('#dlMenu').classList.remove('open');
  if (tur === 'yazdir') { window.print(); return; }
  if (fizAktif() && tur !== 'kontur' && !window.FIZ_RESIM) {
    toast('Fiziki harita hazırlanıyor…');
    const sc = document.createElement('script'); sc.src = 'data/fiziki_resim.js'; sc.onload = () => indir(tur); sc.onerror = () => toast('Fiziki harita görseli (data/fiziki_resim.js) yüklenemedi.'); document.head.appendChild(sc); return;
  }
  const { svg: s, W, H } = exportSVG(tur, window.FIZ_RESIM);
  if (tur === 'svg') { dlBlob(new Blob([s], { type: 'image/svg+xml' }), dosyaAdi('vektor') + '.svg'); return; }
  const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H); c.toBlob(b => { dlBlob(b, dosyaAdi(tur) + '.png'); toast('Harita indirildi.'); }, 'image/png'); };
  img.onerror = () => toast('Görsel oluşturulamadı.');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
$('#bDl').onclick = e => { e.stopPropagation(); $('#dlMenu').classList.toggle('open'); };
document.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => indir(b.dataset.dl));
document.addEventListener('click', () => $('#dlMenu').classList.remove('open'));

/* ================= ARAMA ================= */
const ARAMA = ILS.map(x => ({ t: x.a, s: `İl · ${String(x.p).padStart(2, '0')}`, h: `il/${x.p}`, n: norm(x.a) }))
  .concat(ILCE.map(x => ({ t: x.a, s: `İlçe · ${IL[x.p].a}`, h: `il/${x.p}/${encodeURIComponent(x.a)}`, n: norm(x.a) + ' ' + norm(IL[x.p].a) })));
let ARAMA_EK = null;
function aramaVeri() {
  if (ARAMA_EK) return ARAMA_EK;
  allLayers();
  const E = [];
  LAYERS.forEach(l => E.push({ t: l.ad, s: 'Konu haritası · ' + l.kat, h: 'konu/' + l.id, n: norm(l.ad) + ' ' + norm(l.kat), ik: l.ik || '📊', r: 2 }));
  NOKTA.forEach(n => { if (n.p) E.push({ t: n.ad, s: `${n.t} · ${IL[n.p].a}`, h: `konu/n_${n.k}/n${n.j}`, n: norm(n.ad) + ' ' + norm(n.t), ik: noktaIk(n), r: 3 }); });
  FZ_KAT.forEach(([kat, ad]) => fizListe(kat).forEach((o, i) => { const tur = kat === 'gol' ? o.t + ' gölü' : kat === 'kiyi' ? o.t : FZ_TUR[kat][0]; E.push({ t: o.ad, s: `Fiziki harita · ${tur}${o.il && o.il.length ? ' · ' + IL[o.il[0]].a : ''}`, h: `fiziki/${kat}/${i}`, n: norm(o.ad) + ' ' + norm(tur), ik: fizIk(kat, o), r: 3 }); }));
  FIZ.iklim.forEach(a => E.push({ t: a, s: 'Fiziki harita · İklim tipleri', h: 'fiziki/iklim', n: norm(a) + ' iklim', ik: '☀️', r: 2 }));
  FIZ.bitki.forEach(a => E.push({ t: a, s: 'Fiziki harita · Bitki örtüsü', h: 'fiziki/bitki', n: norm(a) + ' bitki ortusu', ik: '🌳', r: 2 }));
  Object.entries(OYUNLAR).forEach(([k, o]) => E.push({ t: o.ad, s: 'Oyun · ' + o.grp, h: 'oyun/' + k, n: norm(o.ad) + ' oyun', ik: o.e, r: 4 }));
  return ARAMA_EK = ARAMA.concat(E);
}
const qIn = $('#q'), sres = $('#sres'); let sIdx = 0, sList = [];
qIn.addEventListener('input', aramaYap);
function aramaYap() {
  const ham = qIn.value.trim(), v = norm(ham), vk = ham.split(/\s+/).map(norm).filter(Boolean).join(' '); if (!v) { sres.style.display = 'none'; return; }
  const sir = (a, b) => (a.n.startsWith(v) ? 0 : 1) - (b.n.startsWith(v) ? 0 : 1);
  const rk = o => o.r !== undefined ? o.r : o.h.split('/').length === 2 ? 0 : 1;
  const A = aramaVeri().filter(o => o.n.includes(v)).sort((a, b) => sir(a, b) || rk(a) - rk(b) || a.t.localeCompare(b.t, 'tr')).slice(0, 10);
  const kv = vk.split(' ')[0], kayn = resmiAra(vk);
  const Kx = kayn.sort((a, b) => (a.n.startsWith(kv) ? 0 : 1) - (b.n.startsWith(kv) ? 0 : 1) || (a.p === S.il ? 0 : 1) - (b.p === S.il ? 0 : 1)).slice(0, 12 - A.length).map(o => ({ ...o, koy: true }));
  sList = A.concat(Kx);
  if (kayn.length > Kx.length) sList.push({ t: `… ${kayn.length > 400 ? '400+' : kayn.length - Kx.length} sonuç daha`, s: 'aramaya ilçe ya da il adını ekleyin (ör. “bağlıca boyabat”)', bilgi: true });
  if (ham.length >= 3 && !kayn.length) sList.push({ t: `🌐 “${ham}” yerleşimini internette ara (mezra vb.)`, s: 'internet', cev: ham });
  sIdx = 0;
  sres.innerHTML = sList.length ? sList.map((o, i) => `<div class="${i === 0 ? 'on' : ''}${o.cev ? ' cev' : ''}${o.bilgi ? ' bilgi' : ''}" data-n="${i}">${o.koy ? '🏡 ' : o.ik ? o.ik + ' ' : ''}${esc(o.t)} <small>${esc(o.s)}</small></div>`).join('') : '<div><small>Sonuç yok</small></div>';
  if (A.length + Kx.length === 0) sres.innerHTML = '<div><small>İl, ilçe, köy ya da mahalle bulunamadı</small></div>' + sres.innerHTML;
  sres.style.display = 'block';
}
async function cevrimiciAra(q) {
  sres.innerHTML = '<div><small>Köyler aranıyor…</small></div>'; sres.style.display = 'block';
  try {
    const R = await koyAraCevrimici(q);
    sList = R; sIdx = 0;
    sres.innerHTML = R.length ? R.map((o, i) => `<div class="${i === 0 ? 'on' : ''}" data-n="${i}">🏡 ${esc(o.t)} <small>${esc(o.s)}</small></div>`).join('') : '<div><small>Bu adla yerleşim bulunamadı</small></div>';
  } catch (e) { sres.innerHTML = '<div><small>İnternet bağlantısı yok; yalnızca kayıtlı köylerde arandı.</small></div>'; }
  qIn.focus();
}
function secim(o) { if (!o || o.bilgi) return; if (o.cev) { cevrimiciAra(o.cev); return; } pick(o.h); }
qIn.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sIdx = (sIdx + (e.key === 'ArrowDown' ? 1 : -1) + sList.length) % sList.length; [...sres.children].forEach((c, i) => c.classList.toggle('on', i === sIdx)); }
  if (e.key === 'Enter' && sList[sIdx]) { secim(sList[sIdx]); }
  if (e.key === 'Escape') sres.style.display = 'none';
});
sres.addEventListener('mousedown', e => { const d = e.target.closest('[data-n]'); if (d) { e.preventDefault(); secim(sList[+d.dataset.n]); } });
qIn.addEventListener('blur', () => setTimeout(() => sres.style.display = 'none', 150));
function pick(h) { sres.style.display = 'none'; qIn.value = ''; qIn.blur(); if (/^(konu|fiziki|oyun|veri)/.test(h)) { go(h); return; } if (S.mode !== 'kesfet') { S.mode = 'kesfet'; S.game = null; setTabs(); } go(h); }

/* ================= SEKMELER & YÖNLENDİRME ================= */
function setTabs() { document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.mode)); }
function setMode(m) {
  S.ptab = null;
  S.mode = m; if (m !== 'oyun') { S.game = null; clearInterval(S.timer); }
  if (m !== 'konu') { S.layer = null; S.layerSel = null; }
  setTabs();
  if ((m === 'konu' || m === 'oyun' || m === 'fiziki') && S.view !== 'tr') { go(''); return; }
  render();
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setMode(b.dataset.t));
$('#bNames').onclick = () => { S.names = !S.names; $('#bNames').classList.toggle('on', S.names); labels(); };
$('#bSu').onclick = () => { S.su = !S.su; $('#bSu').classList.toggle('on', S.su); gSu.style.display = S.su ? '' : 'none'; labels(); };
$('#bAll').onclick = () => { S.all = !S.all; $('#bAll').classList.toggle('on', S.all); if (S.view !== 'tr') go(''); else render(); };

function go(h) { if (('#' + h) === location.hash || (!h && !location.hash)) route(); else location.hash = h; }
function route() {
  hideTip();
  const h = decodeURIComponent(location.hash.slice(1)).split('/');
  const prevView = S.view, prevIl = S.il, prevIlce = S.ilce;
  if (['fiziki', 'konu', 'oyun', 'veri'].includes(h[0])) { modRoute(h, prevView); return; }
  if (h[0] === 'il' && IL[+h[1]]) {
    S.il = +h[1]; S.view = 'il'; S.ilce = null;
    if (h[2]) { const x = ILCELERI[S.il].find(z => z.a === h[2]); if (x) { S.view = 'ilce'; S.ilce = x.i; if (h[3] === 'k' && h[4]) S.koyHedef = +h[4]; if (h[3] === 'r' && h[4]) S.resmiHedef = h[4]; } }
    if (S.mode !== 'kesfet') { S.mode = 'kesfet'; S.game = null; S.layer = null; setTabs(); }
  } else { S.view = 'tr'; S.il = null; S.ilce = null; }
  if (prevView !== S.view || prevIl !== S.il || prevIlce !== S.ilce) S.ptab = null;
  render();
  if (S.view === 'tr') { if (prevView !== 'tr' || !route.done) animVB(homeBox(), route.done ? 450 : 1); }
  else if (S.view === 'ilce') { if (prevIlce !== S.ilce) { S.koy = null; S.resmi = null; if (!(KOY[S.ilce] && KOY[S.ilce].durum === 'tamam')) { S.ptab = 'koyler'; panel(); } animVB(fitBox(ilceBB(S.ilce), .18), route.done ? 450 : 1); } if (S.resmiHedef != null) resmiHedefUygula(); koyYukle(S.ilce); }
  else if (S.view === 'il' || prevIl !== S.il || prevView === 'tr') animVB(fitBox(IL[S.il].bb), route.done ? 450 : 1);
  route.done = true;
}
function modRoute(h, prevView) {
  S.view = 'tr'; S.il = null; S.ilce = null; S.game = null; clearInterval(S.timer);
  const m = h[0]; S.mode = m; setTabs(); S.ptab = null; S.noktaSel = null;
  if (m !== 'konu') { S.layer = null; S.layerSel = null; }
  let sonra = null;
  if (m === 'fiziki') {
    const k = h[1]; FZ.sel = null; FZ.il = null;
    if (k && (FZ_KAT.some(x => x[0] === k) || ['genel', 'iklim', 'bitki'].includes(k))) {
      FZ.odak = k; FZ.zemin = k === 'iklim' || k === 'bitki' ? k : 'yukselti'; if (FZ_KAT.some(x => x[0] === k)) FZ.k.add(k);
      if (h[2] && h[2].startsWith('il') && IL[+h[2].slice(2)]) { FZ.il = +h[2].slice(2); sonra = () => { highlightSel(FZ.il); animVB(fitBox(IL[FZ.il].bb, .25)); }; }
      else if (h[2] && fizListe(k)[+h[2]]) sonra = () => fizSec(k, +h[2], true);
    }
  } else if (m === 'konu') {
    allLayers(); const L = LAYERS.find(l => l.id === h[1]); S.layer = L || null; S.layerSel = null;
    if (L) { S.kacik = L.kat; S.kgrp = grupOf(L.kat); if (h[2] && h[2][0] === 'n' && NOKTA[+h[2].slice(1)]) sonra = () => noktaSec(+h[2].slice(1), true); else if (h[2] && IL[+h[2]]) { S.layerSel = +h[2]; sonra = () => highlightSel(S.layerSel); } }
  } else if (m === 'oyun' && OYUNLAR[h[1]]) sonra = () => oyunBasla(h[1]);
  render();
  if (prevView !== 'tr' || !route.done) animVB(homeBox(), route.done ? 450 : 1);
  route.done = true;
  if (sonra) setTimeout(sonra, route.ilk ? 0 : 60);
}
function hashYaz() {
  if (S.view !== 'tr' || !route.done) return;
  let h = '';
  if (S.mode === 'fiziki') { h = 'fiziki'; const o = FZ.odak || 'genel'; if (o !== 'genel' || FZ.sel || FZ.il) h += '/' + o; if (FZ.sel && FZ.sel.kat === o) h += '/' + FZ.sel.i; else if (FZ.il) h += '/il' + FZ.il; }
  else if (S.mode === 'konu') { h = 'konu'; if (S.layer) { h += '/' + S.layer.id; if (S.noktaSel != null) h += '/n' + S.noktaSel; else if (S.layerSel) h += '/' + S.layerSel; } }
  else if (S.mode === 'oyun') h = 'oyun' + (S.game ? '/' + S.game.k : '');
  else if (S.mode === 'veri') h = 'veri';
  const yeni = location.pathname + location.search + (h ? '#' + h : '');
  if (yeni !== location.pathname + location.search + location.hash) history.replaceState(null, '', yeni);
}
function baglantiKopyala() {
  const u = location.href;
  const ok = () => toast('Bağlantı kopyalandı. Bu görünümü paylaşabilirsiniz.');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, () => prompt('Bağlantıyı kopyalayın:', u));
  else prompt('Bağlantıyı kopyalayın:', u);
}
// yazdırırken tüm Türkiye (ya da seçili il) görünsün, sonra eski görünüme dön
let VB_YAZ = null;
addEventListener('beforeprint', () => { VB_YAZ = [...VB]; setVB(S.view === 'tr' ? homeBox() : S.view === 'il' ? fitBox(IL[S.il].bb) : VB); });
addEventListener('afterprint', () => { if (VB_YAZ) setVB(VB_YAZ); VB_YAZ = null; });
function render() { document.body.dataset.v = S.view; paint(); crumb(); panel(); if (S.layerSel) highlightSel(S.layerSel); note(); }
function note() {
  const n = $('#note');
  n.textContent = S.game ? 'Soruyu okuyun ve haritada doğru ile dokunun. Yakınlaştırmak için + düğmesini kullanabilirsiniz.'
    : S.mode === 'konu' && S.layer && S.layer.tip === 'nokta' ? 'Simgelere tıklayarak ayrıntıyı görebilirsiniz.'
    : fizAktif() ? 'Bir yer şekline ya da ile dokunun. İmlecin altındaki yükselti ipucu kutusunda görünür.'
    : S.mode === 'konu' && S.layer ? 'Bir ile tıklayarak değerini ve sırasını görebilirsiniz.'
    : S.view === 'tr' ? 'Haritada bir ile tıklayarak ilçelerini görebilirsiniz. Fare tekerleği ile yakınlaşıp sürükleyerek gezinebilirsiniz.'
    : S.view === 'il' ? `Haritada bir ilçeye tıklayarak o ilçenin sayfasına gidebilirsiniz. Gri iller komşu illerdir.` : 'Başka bir ilçeye tıklayarak geçiş yapabilirsiniz.';
}
addEventListener('hashchange', route);
addEventListener('resize', () => { clearTimeout(render.rt); render.rt = setTimeout(() => { if (S.view === 'tr') setVB(homeBox()); else setVB(fitBox(IL[S.il].bb)); }, 150); });
route();
setTimeout(koyVeriYukle, 700);
