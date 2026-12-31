/* Türkiye Atlası — harita çizimi, görünüm, geometri (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= ÇİZİM ================= */
const ilPaths = {};
ILS.forEach(x => {
  const p = el('path', { d: x.d, class: 'il', 'data-p': x.p, tabindex: 0, role: 'button', 'aria-label': x.a });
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
  if (YB) return ybRenk(p);
  if (fizAktif()) return 'transparent';
  if (S.game) return GPAL[IL_COL[p] % GPAL.length];
  const f = layerColorFn.cur; if (f) return f(p);
  return PAL[IL_COL[p] % PAL.length];
}
function paint() {
  layerColorFn.cur = S.layer && S.view === 'tr' ? layerColorFn(S.layer) : null; // konu renkleri yalnız Türkiye görünümünde
  svg.classList.toggle('game', !!S.game); svg.classList.toggle('yapboz', !!YB);
  for (const p in ilPaths) {
    const e = ilPaths[p];
    e.style.fill = fillIl(+p);
    e.classList.toggle('dim', S.view !== 'tr' && +p !== S.il);
    e.classList.toggle('sel', false);
    e.classList.toggle('off', !!(S.game && S.game.bolge && !BOLGELER[S.game.bolge].il.includes(+p)));
    e.setAttribute('aria-label', S.game ? 'İl (oyun)' : IL[p].a); e.setAttribute('tabindex', e.classList.contains('off') || e.classList.contains('dim') ? -1 : 0);
  }
  // ilçeler
  gIlce.innerHTML = ''; gBorder.innerHTML = '';
  let list = [];
  if (S.view !== 'tr') list = ILCELERI[S.il];
  else if (S.all && !S.game && S.mode !== 'fiziki') list = ILCE;
  const frag = document.createDocumentFragment();
  for (const x of list) {
    const e = el('path', { d: x.d, class: 'ilce', 'data-i': x.i, tabindex: 0, role: 'button', 'aria-label': x.a + ' ilçesi' });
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
  komsuGoster();
  krPaint();
  olcDenetle();
  document.body.dataset.m = S.game ? 'oyun' : S.mode; document.body.dataset.k = S.layer && S.view === 'tr' ? 1 : 0;
}
// koyu zeminde yazı beyaz olur
function koyuMu(renk) { const m = String(renk).match(/\d+/g); return !!m && m.length >= 3 && (.299 * m[0] + .587 * m[1] + .114 * m[2]) < 118; }
function labels() {
  gLbl.innerHTML = '';
  if (!S.names || S.game) return;
  const fs = fontSize();
  const fit = (x, txt, cls = '') => { const e = el('text', { x: x.l[0], y: x.l[1], class: cls, 'data-lw': x.lw, 'data-ld': x.ld }, txt); gLbl.appendChild(e); return e; };
  if (S.view === 'tr') {
    if (!S.all) ILS.forEach(x => { const e = fit(x, x.a); e.dataset.il = x.p; if (S.layer && koyuMu(ilPaths[x.p].style.fill)) e.classList.add('acik'); });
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
  const ad = [], su = [];
  gLbl.querySelectorAll('text').forEach(t => {
    if (t.dataset.k) { t.setAttribute('font-size', fs * t.dataset.k); su.push(t); return; }
    if (!t.dataset.lw) return;
    const base = t.classList.contains('small') ? fs * .9 : fs;
    const n = t.textContent.length, f = Math.min(base, +t.dataset.lw * .94 / (.6 * n), +t.dataset.ld * 1.9);
    const show = f >= base * .6 || t.dataset.sel;
    t.setAttribute('font-size', show ? Math.max(f, base * .6) : base);
    t.style.display = show ? '' : 'none';
    if (t.dataset.sel && S.view === 'ilce' && KOY[S.ilce] && KOY[S.ilce].durum === 'tamam') t.style.display = 'none'; // köyler görünürken ilçe adını gizle
    if (t.style.display !== 'none') { const f2 = +t.getAttribute('font-size'); ad.push([+t.getAttribute('x'), +t.getAttribute('y'), n * f2 * .29, f2 * .5]); }
  });
  // göl ve akarsu adı bir il ya da ilçe adının üstüne biniyorsa gizle (yakınlaşınca görünür)
  su.forEach(t => {
    const f = +t.getAttribute('font-size'), x = +t.getAttribute('x'), y = +t.getAttribute('y'), a = +((t.getAttribute('transform') || '').match(/rotate\(([-\d.]+)/) || [0, 0])[1] * Math.PI / 180, L = t.textContent.length * f * .27;
    t.style.display = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1].some(k => { const px = x + Math.cos(a) * L * k, py = y + Math.sin(a) * L * k; return ad.some(r => Math.abs(px - r[0]) < r[2] && Math.abs(py - r[1]) < r[3] + f * .4); }) ? 'none' : '';
  });
}
function fontSize() { // ekranda sabit piksel boyutu
  const w = svg.clientWidth || 800, h = svg.clientHeight || 400, k = Math.min(w / VB[2], h / VB[3]) || 1;
  const z = window.MOBIL_Z || 1, u = w / z; // telefonda yazılar arayüzle aynı oranda küçülür
  const px = z * (S.view === 'tr' ? Math.max(7.5, Math.min(12, u / 125)) : (u < 600 ? 11.5 : 14));
  return px / k;
}
function rescaleLabels() { fitLabels(fontSize()); koyBoyut(); noktaBoyut(); fizBoyut(); kesitBoyut(); komsuBoyut(); sunumBoyut(); krBoyut(); olcBoyut(); }

function legend() {
  const lg = $('#legend'); const L = S.view === 'tr' ? S.layer : null;
  if (S.game || YB) { lg.innerHTML = ''; return; }
  if (fizAktif()) { lg.innerHTML = fizLegend(); return; }
  if (!L) {
    if (S.view === 'tr') lg.innerHTML = S.all ? '<span class="muted">973 ilçe · kalın çizgiler il sınırlarıdır. Bir ilçeye tıklayarak sayfasını açabilirsiniz.</span>' : '<span class="muted hint">💡 Haritayı nüfusa, iklime ya da ürünlere göre renklendirmek için <a onclick="konuPanelAc()"><b>Konular</b></a> düğmesine dokunun.</span>';
    else if (S.view === 'ilce') lg.innerHTML = `<span><i style="background:#fffbeb;border:2px solid #dc2626"></i>Seçili ilçe</span>` + Object.entries(KRENK).slice(0, 2).map(([n, c]) => `<span><i style="background:${c};border-radius:50%"></i>${n}</span>`).join('');
    else lg.innerHTML = `<span><i style="background:#e8edf3"></i>Komşu iller</span>`;
    return;
  }
  lg.innerHTML = krAktif() ? '' : legendHTML(L); // karşılaştırmada her haritanın açıklaması kendi üstünde
}
function legendHTML(L) {
  if (L.tip === 'bolge') { return Object.entries(BOLGELER).map(([b, o]) => `<span><i style="background:${o.r}"></i>${b}</span>`).join(''); }
  if (L.tip === 'nokta') { return `<b>${L.ik} ${esc(L.ad)}</b>${noktaListesi(L).length ? `<span>${noktaListesi(L).length} nokta</span>` : ''}${L.yht ? '<span><i style="background:#dc2626;height:4px;border-radius:2px"></i>Hızlı tren</span>' : ''}${noktaListesi(L).length ? '<span><i style="background:#fde7cf"></i>1 kayıt</span><span><i style="background:#fbcf9f"></i>2</span><span><i style="background:#f6ad66"></i>3+ kayıt olan il</span>' : ''}`; }
  if (L.tip === 'urun') { return `<b>${L.ik} ${esc(L.ad)}</b><span><i style="background:#ea8a1f"></i>1. sıradaki il</span><span><i style="background:#f6b44a"></i>2–3.</span><span><i style="background:#fcdc9c"></i>Öne çıkan diğer iller</span>`; }
  const dv = Object.values(L.d).filter(v => v !== undefined && v !== null && !isNaN(v)), q = L._q || []; const ed = [Math.min(...dv), ...q, Math.max(...dv)];
  return `<b>${L.ik || '📊'} ${esc(L.ad)}${L.zaman ? ' · ' + NUFUS_TARIH.yil[NZ.i] : ''}</b>` + (L.pal || SEQ).map((c, i) => `<span><i style="background:${c}"></i>${L.esik ? (i === 0 ? '< ' + fmtShort(q[0]) : i === 4 ? '> ' + fmtShort(q[3]) : fmtShort(q[i - 1]) + '–' + fmtShort(q[i])) : fmtShort(ed[i]) + (ed[i] < 0 || ed[i + 1] < 0 ? ' … ' : '–') + fmtShort(ed[i + 1])}</span>`).join('') + (L.zaman ? '<span><i style="background:#e9edf3"></i>il değildi</span>' : '') + (L.birim ? `<span class="muted">(${esc(L.birim)})</span>` : '');
}
function fmtShort(v) { if (v === undefined) return ''; if (Math.abs(v) >= 1e6) return (v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' mn'; if (Math.abs(v) >= 1e4) return Math.round(v / 1e3).toLocaleString('tr-TR') + ' bin'; return (+v).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); }

/* ================= GÖRÜNÜM (viewBox) ================= */
function setVB(v) { if (AKIS) AKIS.dur(); VB = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' ')); rescaleLabels(); }
// sunumda bilgi kartının kapladığı genişlik (px): harita kalan alana sığdırılır
function sagBosluk() { if (typeof SN === 'undefined' || !SN.acik || !SN.panel || darMi()) return 0; const k = $('#snPanel'); return k ? Math.min(svg.clientWidth * .6, k.offsetWidth * (window.MOBIL_Z || 1) + 22) : 0; }
function fitBox(b, pad = .08) {
  let [x0, y0, x1, y1] = b; let w = x1 - x0, h = y1 - y0;
  x0 -= w * pad; y0 -= h * pad; w *= 1 + 2 * pad; h *= 1 + 2 * pad;
  const W = svg.clientWidth, ek = sagBosluk(), r = (W - ek) / Math.max(1, svg.clientHeight);
  if (w / h < r) { const nw = h * r; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / r; y0 -= (nh - h) / 2; h = nh; }
  return [x0, y0, ek ? w * W / (W - ek) : w, h];
}
/* Telefon ve tablette harita hareketi: her karede yeniden çizmek (özellikle iPhone'da) dokunmaları geciktirir.
   Hareket boyunca hazır görüntü ekran kartında kaydırılıp büyütülür, harita yalnız bir kez yeniden çizilir. */
const EKRANK = document.documentElement.classList.contains('mobil') || !!window.AtlasAndroid;
let AKIS = null; // süren hareket: { dur() }
const akisVar = () => EKRANK && !krAktif();
function kutuOlcu(v) { const W = svg.clientWidth || 1, H = svg.clientHeight || 1, k = Math.min(W / v[2], H / v[3]); return { k, ox: (W - v[2] * k) / 2, oy: (H - v[3] * k) / 2 }; }
function akisGit(t, ms) {
  if (AKIS) AKIS.dur();
  const a = [...VB], A = kutuOlcu(a), B = kutuOlcu(t), k = B.k / A.k, x = (a[0] - t[0]) * B.k + B.ox - k * A.ox, y = (a[1] - t[1]) * B.k + B.oy - k * A.oy;
  const yaz = (q, tx, ty) => `matrix(${q},0,0,${q},${tx},${ty})`, st = svg.style, buyu = k >= 1;
  if (!buyu) setVB(t); // uzaklaşırken yeni görünüm önce çizilir, sonra yerine oturur; kenarlar boş kalmaz
  st.transformOrigin = '0 0'; st.willChange = 'transform'; st.transition = 'none'; st.transform = buyu ? 'none' : yaz(1 / k, -x / k, -y / k);
  svg.getBoundingClientRect(); st.transition = `transform ${ms}ms cubic-bezier(.4,0,.2,1)`; st.transform = buyu ? yaz(k, x, y) : yaz(1, 0, 0);
  const bit = () => { clearTimeout(z); AKIS = null; st.transition = st.transform = st.willChange = ''; }, z = setTimeout(() => { bit(); if (buyu) setVB(t); }, ms);
  AKIS = { dur() { bit(); if (buyu) { VB = t; } } };
}
function animVB(t, ms = 450) {
  if (akisVar() && ms >= 60 && !HAFIF && t[2] > 0) { if (route.done && ms >= 200) { const k = t[2] / VB[2]; if (k < .72) SFX.zum(true); else if (k > 1.38) SFX.zum(false); } cancelAnimationFrame(animVB.r); akisGit(t, Math.min(ms, 420)); return; }
  const s = [...VB], t0 = performance.now();
  cancelAnimationFrame(animVB.r);
  if (HAFIF) ms = 1;
  else if (ms >= 200 && route.done && t[2] > 0) { const k = t[2] / VB[2]; if (k < .72) SFX.zum(true); else if (k > 1.38) SFX.zum(false); }
  const step = n => { const k = Math.max(0, Math.min(1, (n - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; setVB(s.map((v, i) => v + (t[i] - v) * e)); if (k < 1) animVB.r = requestAnimationFrame(step); };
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
/* harita kilidi (isteğe bağlı): parmakla / fareyle kaydırma ve yakınlaştırma kapanır, dokunma ve + − düğmeleri çalışır */
let KILIT = false; try { KILIT = localStorage.getItem('tatlas_kilit') === '1'; } catch (e) { }
const KILIT_SVG = a => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.2" ${a ? 'fill="currentColor"' : ''}/><path d="${a ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V7a4 4 0 0 1 7.6-1.7'}"/></svg>`;
const kilitYazi = () => KILIT ? 'Harita sabit' : 'Haritayı sabitle';
const kilitDugme = () => `<button class="btn alt kilitd genis${KILIT ? ' on' : ''}" onclick="kilitDegis()" aria-pressed="${KILIT}">${KILIT_SVG(KILIT)}<span>${kilitYazi()}</span></button>`;
function kilitYaz() {
  document.body.classList.toggle('kilitli', KILIT);
  document.querySelectorAll('.kilitd').forEach(b => { b.classList.toggle('on', KILIT); b.setAttribute('aria-pressed', KILIT); if (b.classList.contains('genis')) b.innerHTML = KILIT_SVG(KILIT) + `<span>${kilitYazi()}</span>`; else { b.innerHTML = KILIT_SVG(KILIT); b.title = KILIT ? 'Harita sabit: kilidi açmak için dokunun' : 'Haritayı sabitle: kaymasın, yakınlaşmasın'; b.setAttribute('aria-label', b.title); } });
}
function kilitDegis() {
  KILIT = !KILIT; try { localStorage.setItem('tatlas_kilit', KILIT ? '1' : '0'); } catch (e) { }
  drag = null; pinch = null; SFX.tik(); kilitYaz();
  toast(KILIT ? 'Harita sabitlendi. Yakınlaştırmak için + ve − düğmelerini kullanın.' : 'Kilit açıldı. Haritayı sürükleyip yakınlaştırabilirsiniz.');
}
/* Dokunma: parmak kalkar kalkmaz sayılır. Tarayıcının geç gelen ya da hiç gelmeyen "click" olayı beklenmez (iPhone, akıllı tahta).
   Parmak biraz kaysa da dokunuş sayılır; harita sabitken pay daha geniştir. */
let kDok = null, kSon = -1e9; const dokPay = () => (KILIT ? 32 : 13) * Math.max(1, window.MOBIL_Z || 1);
svg.addEventListener('click', e => { if (e.isTrusted && performance.now() - kSon < 700) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
svg.addEventListener('pointerdown', e => { if (AKIS) { const v = AKIS; v.dur(); setVB(VB); } kDok = e.pointerType === 'touch' && e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now(), h: e.target } : null; });
svg.addEventListener('pointerup', e => {
  const k = kDok; kDok = null; if (!k || e.pointerType !== 'touch' || ptrs.size > 1 || YB) return;
  const s = performance.now(); if (Math.hypot(e.clientX - k.x, e.clientY - k.y) > dokPay() || s - k.t > 900 || !k.h.isConnected) return;
  kSon = s; moved = false; k.h.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: k.x, clientY: k.y }));
});
svg.addEventListener('wheel', e => { e.preventDefault(); if (KILIT) return; zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { passive: false });
const ptrs = new Map(); let drag = null, moved = false, pinch = null;
svg.addEventListener('pointerdown', e => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
  if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, vb: [...VB], pay: e.pointerType === 'touch' ? dokPay() : 5 };
  else if (ptrs.size === 2) { hareketBitir(); kDok = null; const [a, b] = [...ptrs.values()], r = svg.getBoundingClientRect(); pinch = { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top, l: r.left, u: r.top }; drag = null; }
});
// parmak hareketi: telefonda hazır görüntü kaydırılır (HRK), parmak kalkınca harita bir kez çizilir
let HRK = null, hrkR = 0;
function hareketCiz() { if (hrkR) return; hrkR = requestAnimationFrame(() => { hrkR = 0; if (HRK) { svg.style.transformOrigin = '0 0'; svg.style.willChange = 'transform'; svg.style.transform = `matrix(${HRK.q},0,0,${HRK.q},${HRK.x},${HRK.y})`; } }); }
function hareketBitir() {
  const h = HRK; if (!h) return; HRK = null; cancelAnimationFrame(hrkR); hrkR = 0; svg.style.transform = svg.style.willChange = '';
  const A = kutuOlcu(VB), k = A.k * h.q; setVB([VB[0] - (h.q * A.ox + h.x - A.ox) / k, VB[1] - (h.q * A.oy + h.y - A.oy) / k, VB[2] / h.q, VB[3] / h.q]);
}
svg.addEventListener('pointermove', e => {
  if (KILIT || !ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); moved = true;
    if (akisVar()) { const q = Math.min(VB[2] / 3, Math.max(VB[2] / (FULL[2] * 1.6), d / pinch.d)), cx = (a.x + b.x) / 2 - pinch.l, cy = (a.y + b.y) / 2 - pinch.u; HRK = { q, x: cx - q * pinch.x, y: cy - q * pinch.y }; hareketCiz(); return; }
    zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.d / d); pinch.d = d; return;
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > drag.pay) moved = true; if (!moved) return; hideTip();
    if (akisVar()) { HRK = { q: 1, x: dx, y: dy }; hareketCiz(); return; }
    const m = svg.getScreenCTM(); setVB([drag.vb[0] - dx / m.a, drag.vb[1] - dy / m.d, VB[2], VB[3]]);
  }
});
const endPtr = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) { if (pinch || !ptrs.size) hareketBitir(); pinch = null; } if (!ptrs.size) drag = null; };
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
  if (YB) return;
  if (CN.rol === 'ogrenci') { if (t.classList.contains('il')) canliCevap(+t.dataset.p); return; }
  if (cnTahta() && ['soru', 'cevap'].includes(CN.veri.durum)) return; // yarışma sürerken tahtadaki haritaya dokunmak ekranı değiştirmesin
  if (KS.acik && fizAktif()) { kesitTik(e); return; }
  if (OLC.acik) { olcTik(e); return; }
  if (SN.dilsiz && !S.game && S.view === 'tr' && t.classList.contains('il')) { sunumIlGoster(+t.dataset.p); return; }
  if (S.game) { if (t.classList.contains('il')) gameClick(+t.dataset.p, t, e); return; }
  if (!fizAktif()) { const c = t.classList; if (c.contains('koy') || c.contains('koyl') || c.contains('kalan')) SFX.klik('koy'); else if (c.contains('ilce')) SFX.klik('ilce'); else if (c.contains('il')) SFX.klik('il'); }
  if (fizAktif()) { const f = t.closest && t.closest('#gFiz [data-f]'); if (f) { const [k, i] = f.dataset.f.split(':'); fizSec(k, +i); return; } if (t.classList.contains('il')) fizIlSec(+t.dataset.p); return; }
  if (t.dataset && t.dataset.n !== undefined && t.closest('#gNokta')) { if (krAktif()) { const q = NOKTA[+t.dataset.n].p; if (q) { SFX.klik('il'); selIl(q); } return; } noktaSec(+t.dataset.n); return; }
  if (t.classList.contains('koy') || t.classList.contains('koyl') || t.classList.contains('kalan')) { koySec(+t.dataset.k); return; }
  if (t.classList.contains('ilce')) { const x = ILCE[+t.dataset.i]; if (S.view === 'ilce' && x.i === S.ilce) { if (S.koy != null) koyGeri(); return; } go(`il/${x.p}/${encodeURIComponent(x.a)}`); return; }
  if (t.classList.contains('il')) { const p = +t.dataset.p; if (S.view === 'tr' && S.layer && (S.layerSel !== p || S.noktaSel != null)) { S.layerSel = p; if (S.ptab === 'konular') S.ptab = 'sira'; if (S.noktaSel != null) { S.noktaSel = null; noktaCiz(); } panel(); highlightSel(p); if (SN.acik) snIlSec(p); return; } go(`il/${p}`); }
});
/* klavye: Tab ile il/ilçe gez, Enter/Boşluk ile seç, oklarla yöndeki komşuya geç, +/− yakınlaştır */
function merkezOf(t) { if (t.classList.contains('il')) return IL[+t.dataset.p].l; const b = t.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }
function klavyeTik(t) {
  const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  moved = false; t.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: cx, clientY: cy }));
}
svg.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === '+' || e.key === '=') { e.preventDefault(); $('#zIn').click(); return; }
  if (e.key === '-' || e.key === '_') { e.preventDefault(); $('#zOut').click(); return; }
  if (!t.classList || !(t.classList.contains('il') || t.classList.contains('ilce'))) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); klavyeTik(t); return; }
  const yon = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!yon) return;
  e.preventDefault();
  const [x0, y0] = merkezOf(t), sec = t.classList.contains('il') ? '.il:not(.off)' : '.ilce';
  let en = null, ed = 1e9;
  svg.querySelectorAll(sec).forEach(o => {
    if (o === t) return; const [x, y] = merkezOf(o), dx = x - x0, dy = y - y0, ileri = dx * yon[0] + dy * yon[1];
    if (ileri <= 0) return; const yan = Math.abs(dx * yon[1] - dy * yon[0]), d = ileri + yan * 2.2;
    if (d < ed) { ed = d; en = o; }
  });
  if (en) { en.focus(); klavyeOdak(en); }
});
function klavyeOdak(t) {
  // odaklanan il/ilçe görünür alanın dışındaysa haritayı kaydır
  const [x, y] = merkezOf(t);
  if (x < VB[0] || x > VB[0] + VB[2] || y < VB[1] || y > VB[1] + VB[3]) animVB([x - VB[2] / 2, y - VB[3] / 2, VB[2], VB[3]], 250);
}
const odakYol = el('path', { class: 'odakyol', 'aria-hidden': 'true' }); $('#gNokta').parentNode.appendChild(odakYol);
svg.addEventListener('focusin', e => { const t = e.target; if (t.classList && (t.classList.contains('il') || t.classList.contains('ilce'))) { odakYol.setAttribute('d', t.getAttribute('d')); odakYol.style.display = ''; klavyeOdak(t); } });
svg.addEventListener('focusout', () => { odakYol.style.display = 'none'; });
const tip = $('#tip');
function hideTip() { tip.style.display = 'none'; }
svg.addEventListener('mousemove', e => {
  if (performance.now() - kSon < 1200) { hideTip(); return; } // dokunmada ipucu kutusu çıkmaz; iPhone'da ilk dokunuşu yutuyordu
  if (drag && moved) return;
  if (OLC.acik) return; // ölçerken ipucunu mesafe aracı yazar
  const t = e.target; let h = '';
  if (S.game || CN.rol === 'ogrenci' || cnTahta()) { hideTip(); return; } // oyunda ve canlı yarışmada il adı ipucu olarak çıkmaz
  if (fizAktif()) h = fizTip(e, t);
  else if ((t.classList.contains('koy') || t.classList.contains('koyl') || t.classList.contains('kalan')) && KOY[S.ilce] && KOY[S.ilce].liste) { const k = KOY[S.ilce].liste[+t.dataset.k]; h = `<b>${esc(k.ad)}</b><br><small>${k.tur}${k.nf ? ' · ' + nf(k.nf) + ' kişi' : ''}</small>`; }
  else if (t.dataset && t.dataset.n !== undefined && t.closest('#gNokta')) { const n = NOKTA[+t.dataset.n]; h = `<b>${noktaIk(n)} ${esc(n.ad)}</b><br><small>${esc(n.t)}${n.p ? ' · ' + IL[n.p].a : ''}</small>`; }
  else if (t.classList.contains('yht')) { h = `<b>🚄 ${esc(TEMA.yht[+t.dataset.h].ad)}</b><br><small>yaklaşık güzergâh</small>`; }
  else if (t.classList.contains('ilce')) { const x = ILCE[+t.dataset.i]; h = `<b>${esc(x.a)}</b><br><small>${IL[x.p].a} · ${nf(x.nf || 0)} kişi · ${nf(x.kc || 0)} köy</small>`; }
  else if (t.classList.contains('il')) {
    const x = IL[+t.dataset.p]; h = `<b>${x.a}</b> <small>· ${String(x.p).padStart(2, '0')}</small><br><small>${BOLGE_OF[x.p]} Bölgesi</small>`;
    const L = S.view === 'tr' ? S.layer : null; if (L && L.tip === 'sayi') h += `<br>${esc(L.ad)}: <b>${L.d[x.p] !== undefined ? fmtVal(L.d[x.p], L) : '—'}</b>`;
    if (L && L.tip === 'nokta') { const A = noktaListesi(L).filter(n => n.p === x.p); h += `<br>${L.ik} ${esc(L.ad)}: <b>${A.length || 'kayıt yok'}</b>` + (A.length ? '<br><small>' + A.slice(0, 4).map(n => esc(n.ad)).join(', ') + (A.length > 4 ? '…' : '') + '</small>' : ''); }
    if (L && L.tip === 'urun') { const r = L.il.indexOf(x.p); h += `<br>${L.ik} ${esc(L.ad)}: <b>${r < 0 ? 'öne çıkmıyor' : (r + 1) + '. sırada'}</b>`; }
  }
  if (h && t.classList.contains('il') && krAktif()) h += `<br>${esc(S.layer2.ad)}: <b>${esc(krDeger(S.layer2, +t.dataset.p))}</b>`;
  if (!h) { hideTip(); return; }
  tip.innerHTML = h; tip.style.display = 'block';
  const z = window.MOBIL_Z || 1; tip.style.left = Math.min(innerWidth / z - 270, (e.clientX + 14) / z) + 'px'; tip.style.top = (e.clientY + 14) / z + 'px';
});
function fmtVal(v, L) { return (+v).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + (L.birim ? ' ' + L.birim : ''); }
function highlightSel(p) { for (const k in ilPaths) ilPaths[k].classList.toggle('sel', +k === p); if (KR.acik) for (const k in KR.p) KR.p[k].classList.toggle('sel', +k === p); }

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
