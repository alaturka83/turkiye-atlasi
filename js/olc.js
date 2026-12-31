/* ================= MESAFE ÖLÇME (Siyasi harita) =================
   Haritada dokunulan noktalar arasındaki gerçek kuş uçuşu uzaklık. Harita noktası enlem ve boylama çevrilir, uzaklık
   Dünya'nın basık biçimi (WGS84 elipsoidi) üzerinde hesaplanır. İki il merkezi seçilince karayolu
   uzaklığı da yazılır: data/karayolu.js (Karayolları il mesafe cetveli) */
const OLC = { acik: false, n: [], uc: null };
const olcUygun = () => S.mode === 'kesfet' && !S.game && !YB && !krAktif() && CN.rol !== 'ogrenci';

/* WGS84 üzerinde iki nokta arası en kısa yol (km), Vincenty yöntemi. Noktalar [boylam, enlem] */
function olcKm(p, q) {
  const a = 6378.137, f = 1 / 298.257223563, b = a * (1 - f), r = Math.PI / 180, L = (q[0] - p[0]) * r;
  const U1 = Math.atan((1 - f) * Math.tan(p[1] * r)), U2 = Math.atan((1 - f) * Math.tan(q[1] * r));
  const s1 = Math.sin(U1), c1 = Math.cos(U1), s2 = Math.sin(U2), c2 = Math.cos(U2);
  let l = L, ss, cs, sg, k2, cm;
  for (let i = 0; i < 100; i++) {
    const sl = Math.sin(l), cl = Math.cos(l);
    ss = Math.hypot(c2 * sl, c1 * s2 - s1 * c2 * cl); if (!ss) return 0;
    cs = s1 * s2 + c1 * c2 * cl; sg = Math.atan2(ss, cs);
    const sa = c1 * c2 * sl / ss; k2 = 1 - sa * sa; cm = k2 ? cs - 2 * s1 * s2 / k2 : 0;
    const C = f / 16 * k2 * (4 + f * (4 - 3 * k2)), eski = l;
    l = L + (1 - C) * f * sa * (sg + C * ss * (cm + C * cs * (2 * cm * cm - 1)));
    if (Math.abs(l - eski) < 1e-12) break;
  }
  const u = k2 * (a * a - b * b) / (b * b), A = 1 + u / 16384 * (4096 + u * (-768 + u * (320 - 175 * u))), B = u / 1024 * (256 + u * (-128 + u * (74 - 47 * u)));
  return b * A * (sg - B * ss * (cm + B / 4 * (cs * (2 * cm * cm - 1) - B / 6 * cm * (4 * ss * ss - 3) * (4 * cm * cm - 3))));
}
// iki il merkezi arası karayolu (km); başka noktalar için cetvelde değer yok
function olcYol(a, b) { if (!a.il || !b.il || !window.KARAYOLU) return null; if (a.il === b.il) return 0; const p = Math.min(a.il, b.il), q = Math.max(a.il, b.il); return KARAYOLU[p - 1][q - p - 1]; }
const olcLL = p => { const [la, lo] = ksLL(p); return [lo, la]; };
const olcOlcek = () => { const m = svg.getScreenCTM(); return m ? m.a : 1; }; // bir harita biriminin ekrandaki pikseli
const olcArasi = (a, b) => ({ km: olcKm(a.ll, b.ll), yol: olcYol(a, b), ince: (a.tam && b.tam) || 4.3 / olcOlcek() < .1 });
// ekran hassasiyetinden ince basamak yazılmaz: uzak görünümde tam km, yakında ondalık ya da metre
function olcYaz(d, ince) {
  if (d < 1) return Math.round(d * 100) * 10 + ' m';
  return d.toLocaleString('tr-TR', { maximumFractionDigits: ince && d < 100 ? 1 : 0 }) + ' km';
}

/* ---- dokununca tam yakalanan yerler: il merkezleri; yakınlaşınca ilçe merkezleri; ilçe sayfasında köyler ---- */
const OLC_YER = { il: [], ilce: [] };
(function () {
  const ek = (L, ll, o) => { const [x, y] = ksXY([ll[1], ll[0]]); L.push({ x, y, ll, tam: true, ...o }); };
  ILS.forEach(z => ek(OLC_YER.il, z.mll, { ad: z.a, il: z.p }));
  ILCE.forEach(z => { if (z.a !== 'Merkez') ek(OLC_YER.ilce, z.ll, { ad: z.a }); });
})();
function olcYerler() {
  const [x, y, w, h] = VB, gor = o => o.x > x && o.x < x + w && o.y > y && o.y < y + h;
  const L = OLC_YER.il.filter(gor); if (w > 130) return L;
  const uzak = o => !OLC_YER.il.some(m => Math.hypot(m.x - o.x, m.y - o.y) * olcOlcek() < 9); // il merkeziyle aynı yer iki kez çıkmasın
  L.push(...OLC_YER.ilce.filter(o => gor(o) && uzak(o)));
  const D = S.view === 'ilce' && KOY[S.ilce]; if (D && D.durum === 'tamam') D.liste.forEach(k => { if (!k.merkez) L.push({ x: k.x, y: k.y, ll: k.ll, ad: k.ad, tam: true, koy: true }); });
  return L;
}
function olcNokta(cx, cy, dokunma) {
  const p = svgPt(cx, cy), pay = (dokunma ? 20 : 11) / olcOlcek();
  let en = null, u = pay; olcYerler().forEach(o => { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < u) { u = d; en = o; } });
  return en || { x: p.x, y: p.y, ll: olcLL([p.x, p.y]), tam: false };
}
function olcAd(o) {
  if (o.ad) return o.ad;
  const pt = new DOMPoint(o.x, o.y);
  for (const e of gIlce.children) if (e.dataset.i && e.isPointInFill(pt)) { const z = ILCE[+e.dataset.i]; return z.a === 'Merkez' ? IL[z.p].a : z.a; }
  const p = ksIl(o.x, o.y, 0); return p ? IL[p].a : '';
}
const olcYerAd = o => { const a = o.yer; return o.tam ? `<b>${esc(a)}</b>` : a ? `<b>${esc(a)}</b> <small>içinde bir nokta</small>` : '<small>Türkiye dışında bir nokta</small>'; };

/* ---- aç, kapat, dokun ---- */
function olcAc() {
  if (OLC.acik) { olcKapat(); return; }
  if (!olcUygun()) return;
  if (SN.kalem) kalemSec(SN.kalem);
  OLC.acik = true; OLC.n = []; OLC.uc = null; olcDugme(); hideTip(); olcCiz(); olcKart();
}
function olcHazir(...il) { // verilen plakaların merkezlerini ölçer (kılavuz ve ders için)
  if (!OLC.acik) olcAc(); if (!OLC.acik) return;
  OLC.n = il.map(p => { const o = OLC_YER.il.find(z => z.il === p); return { ...o, yer: o.ad }; }); olcCiz(); olcKart();
}
function olcKapat() {
  OLC.acik = false; OLC.n = []; OLC.uc = null; olcDugme(); hideTip();
  ['#gOlc', '#olcKart'].forEach(q => { const e = $(q); if (e) e.remove(); });
}
function olcDugme() {
  const b = $('#bOlc'); b.style.display = olcUygun() ? '' : 'none'; b.classList.toggle('on', OLC.acik); b.setAttribute('aria-pressed', OLC.acik);
  svg.classList.toggle('olcmod', OLC.acik); sunumBarCiz();
}
// her çizimden sonra: araç yalnız siyasi haritada durur
function olcDenetle() { if (OLC.acik && !olcUygun()) { olcKapat(); return; } olcDugme(); olcCiz(); }
let OLC_DOK = false;
svg.addEventListener('pointerdown', e => { OLC_DOK = e.pointerType === 'touch'; }, true);
function olcTik(e) {
  const o = { ...olcNokta(e.clientX, e.clientY, OLC_DOK) }, s = OLC.n[OLC.n.length - 1];
  if (s && Math.hypot(s.x - o.x, s.y - o.y) * olcOlcek() < 3) return; // aynı yere ikinci dokunuş
  o.yer = olcAd(o); OLC.n.push(o); OLC.uc = null; hideTip(); SFX.tik(); olcCiz(); olcKart();
}
function olcGeri() { OLC.n.pop(); OLC.uc = null; olcCiz(); olcKart(); }
function olcSil() { OLC.n = []; OLC.uc = null; olcCiz(); olcKart(); }
// fareyle gezerken son noktadan imlece uzaklık
svg.addEventListener('pointermove', e => {
  if (!OLC.acik || e.pointerType !== 'mouse') return;
  if (e.buttons) { hideTip(); return; }
  const o = olcNokta(e.clientX, e.clientY, false), s = OLC.n[OLC.n.length - 1]; OLC.uc = o; olcCiz();
  let h = o.tam ? `<b>${esc(o.ad)}</b>` : '';
  if (s) { const d = olcArasi(s, o); h += (h ? '<br>' : '') + `<b>${olcYaz(d.km, d.ince)}</b>` + (d.yol ? `<br><small>karayolu ${olcYaz(d.yol)}</small>` : ''); }
  if (!h) { hideTip(); return; }
  tip.innerHTML = h; tip.style.display = 'block';
  const z = window.MOBIL_Z || 1; tip.style.left = Math.min(innerWidth / z - 270, (e.clientX + 16) / z) + 'px'; tip.style.top = (e.clientY + 16) / z + 'px';
});
svg.addEventListener('pointerleave', () => { if (OLC.uc) { OLC.uc = null; olcCiz(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && OLC.acik && !$('#sayfa') && !$('#kilavuz.acik') && !$('#klvTur')) { e.stopImmediatePropagation(); olcKapat(); } }, true);

/* ---- çizim ---- */
function olcCiz() {
  if (!OLC.acik) return;
  let g = $('#gOlc'); if (!g) g = svg.appendChild(el('g', { id: 'gOlc' }));
  g.innerHTML = ''; const N = OLC.n, z = window.MOBIL_Z || 1, k = olcOlcek(), px = v => v * z / k, f = document.createDocumentFragment();
  olcYerler().forEach(o => { if (!o.koy) f.appendChild(el('circle', { cx: o.x, cy: o.y, r: px(o.il ? 3.6 : 2.6), class: 'olm' })); });
  const s = N[N.length - 1];
  if (N.length > 1) f.appendChild(el('polyline', { points: N.map(o => o.x + ',' + o.y).join(' '), class: 'oll' }));
  if (s && OLC.uc) f.appendChild(el('line', { x1: s.x, y1: s.y, x2: OLC.uc.x, y2: OLC.uc.y, class: 'olu' }));
  if (OLC.uc && OLC.uc.tam) f.appendChild(el('circle', { cx: OLC.uc.x, cy: OLC.uc.y, r: px(7), class: 'olh' }));
  N.forEach((o, i) => f.appendChild(el('circle', { cx: o.x, cy: o.y, r: px(i && i < N.length - 1 ? 5 : 6.5), class: 'oln' })));
  for (let i = 1; i < N.length; i++) {
    const a = N[i - 1], b = N[i], d = olcArasi(a, b), t = olcYaz(d.km, d.ince), w = px(t.length * 7.4 + 14), h = px(21);
    if (Math.hypot(a.x - b.x, a.y - b.y) < w + px(14)) continue; // sığmayan parçanın uzunluğu yalnız kartta yazar
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    f.appendChild(el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, class: 'olk' })); f.appendChild(el('text', { x, y, 'font-size': px(13), class: 'olt' }, t));
  }
  g.appendChild(f);
}
function olcBoyut() { if (OLC.acik) { const k = $('#olcKart'); if (k) olcYerles(k); olcCiz(); } }
// alçak ekranda (telefon) kart haritanın altına iner, sunumda ve geniş ekranda haritanın köşesinde durur
function olcYerles(k) {
  const ince = innerHeight / (window.MOBIL_Z || 1) <= 560, yer = ince && !SN.acik ? $('#mapcard') : $('#mapbox');
  k.classList.toggle('ince', ince); if (k.parentNode !== yer) yer.appendChild(k);
}
function olcKart() {
  let k = $('#olcKart'); if (!k) { k = document.createElement('div'); k.id = 'olcKart'; k.className = 'olckart'; k.setAttribute('role', 'region'); k.setAttribute('aria-label', 'Mesafe ölçme'); olcYerles(k); }
  const N = OLC.n, P = []; for (let i = 1; i < N.length; i++) P.push(olcArasi(N[i - 1], N[i]));
  let h = `<div class="olu1"><b>📏 Mesafe ölçme</b>${N.length ? `<button class="tb" onclick="olcGeri()" title="Son noktayı geri al">Geri al</button><button class="tb" onclick="olcSil()" title="Bütün noktaları sil">Temizle</button>` : ''}<button class="tb" onclick="olcKapat()" title="Mesafe ölçmeyi kapat" aria-label="Mesafe ölçmeyi kapat">✕</button></div>`;
  if (!P.length) h += `<p>${N.length ? 'Şimdi ikinci noktaya dokunun.' : 'Haritada ilk noktaya dokunun. Küçük mavi noktalar şehir merkezleridir.'}</p>`;
  else {
    const T = P.reduce((t, d) => t + d.km, 0), ince = P.every(d => d.ince), yol = P.every(d => d.yol !== null) ? P.reduce((t, d) => t + d.yol, 0) : null;
    h += `<div class="olsonuc" aria-live="polite"><div><strong>${olcYaz(T, ince)}</strong><span>${P.length > 1 ? 'toplam kuş uçuşu' : 'kuş uçuşu'}</span></div>${yol !== null ? `<div><strong class="yol" title="Karayolları Genel Müdürlüğü il mesafe cetveli, 3 Mart 2026">${olcYaz(yol)}</strong><span>karayolu</span></div>` : ''}</div>`;
    h += P.length === 1 ? `<div class="olyol${yol !== null ? ' kisa' : ''}">${olcYerAd(N[0])}<i>→</i>${olcYerAd(N[1])}</div>`
      : `<ol>${P.map((d, i) => `<li><span>${olcYerAd(N[i])}<i>→</i>${olcYerAd(N[i + 1])}</span><b>${olcYaz(d.km, d.ince)}${yol !== null ? ` <em>${olcYaz(d.yol)}</em>` : ''}</b></li>`).join('')}</ol>`;
    h += `<p>${yol === null ? 'Karayolu uzaklığı yalnız il merkezleri arasında gösterilir.' : P.length === 1 ? 'Yolu uzatmak için yeni noktalara dokunabilirsiniz.' : 'Mavi sayılar karayolu uzaklığıdır.'}</p>`;
  }
  k.innerHTML = h; const ol = k.querySelector('ol'); if (ol) ol.scrollTop = ol.scrollHeight;
}
