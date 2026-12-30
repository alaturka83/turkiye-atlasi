/* ================= YÜKSELTİ KESİTİ (Fiziki harita) =================
   Haritada iki nokta seçilir ya da hazır bir kesit açılır; çizgi boyunca yükselti profili çizilir. */
const KS = { acik: false, a: null, b: null, P: null };
const KS_HAZIR = [
  ['Karadeniz → Akdeniz (Samsun – Mersin)', [41.29, 36.33], [36.80, 34.63]],
  ['Ege → Doğu Anadolu (İzmir – Van)', [38.42, 27.14], [38.50, 43.38]],
  ['Doğu Karadeniz → Hakkâri (Rize – Hakkâri)', [41.02, 40.52], [37.57, 43.74]],
  ['Ege kıyısı → İç Anadolu (Aydın – Ankara)', [37.85, 27.84], [39.93, 32.86]],
  ['Akdeniz → Erciyes (Antalya – Kayseri)', [36.89, 30.70], [38.72, 35.48]],
  ['Batı Karadeniz → Konya (Zonguldak – Konya)', [41.45, 31.79], [37.87, 32.48]],
  ['Marmara → Uludağ → Kütahya (İstanbul – Kütahya)', [41.01, 28.98], [39.42, 29.98]]
];
const ksXY = ([lat, lon]) => [(lon - 25.6) * Math.cos(39 * Math.PI / 180) * 26, (42.15 - lat) * 26];
const ksLL = ([x, y]) => [42.15 - y / 26, x / (Math.cos(39 * Math.PI / 180) * 26) + 25.6];
function ksKm(a, b) { // iki harita noktası arası (km), haversine
  const [la1, lo1] = ksLL(a), [la2, lo2] = ksLL(b), r = Math.PI / 180;
  const h = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
function ksYuk(x, y) { // çift doğrusal ara değer
  const [fx, fy] = FIZ.cerceve, gx = x - fx - .5, gy = y - fy - .5, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = gx - x0, ty = gy - y0;
  const v = (i, j) => { const z = fizYuk(fx + i + .5, fy + j + .5); return z === null ? 0 : z; };
  return v(x0, y0) * (1 - tx) * (1 - ty) + v(x0 + 1, y0) * tx * (1 - ty) + v(x0, y0 + 1) * (1 - tx) * ty + v(x0 + 1, y0 + 1) * tx * ty;
}
function ksIl(x, y, son) {
  const pt = new DOMPoint(x, y);
  if (son && ilPaths[son].isPointInFill(pt)) return son;
  for (const p in ilPaths) if (ilPaths[p].isPointInFill(pt)) return +p;
  return 0;
}
function kesitAc() {
  if (!fizAktif()) return;
  if (KS.acik && !KS.P) { kesitKapat(); return; }
  KS.acik = true; KS.a = KS.b = KS.P = null;
  $('#bKesit').classList.add('on'); svg.classList.add('kesitmod');
  ksCiz(); ksKart();
}
function kesitKapat() {
  ksDur();
  KS.acik = false; KS.a = KS.b = KS.P = null;
  const b = $('#bKesit'); if (b) b.classList.remove('on'); svg.classList.remove('kesitmod');
  const g = $('#gKesit'); if (g) g.remove();
  const k = $('#kesit'); if (k) k.remove();
}
function kesitHazir(i) {
  if (i === '') return; const [, a, b] = KS_HAZIR[+i];
  KS.acik = true; svg.classList.add('kesitmod'); $('#bKesit').classList.add('on');
  KS.a = ksXY(a); KS.b = ksXY(b); ksHesapla();
  const bb = [Math.min(KS.a[0], KS.b[0]), Math.min(KS.a[1], KS.b[1]), Math.max(KS.a[0], KS.b[0]), Math.max(KS.a[1], KS.b[1])];
  animVB(fitBox(bb, .25));
}
function kesitTik(e) {
  const p = svgPt(e.clientX, e.clientY), xy = [p.x, p.y];
  if (!KS.a || KS.P) { KS.a = xy; KS.b = null; KS.P = null; ksCiz(); ksKart(); return; }
  KS.b = xy; ksHesapla();
}
function ksHesapla() {
  const N = 260, P = [];
  let km = 0, son = 0, prev = KS.a;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = KS.a[0] + (KS.b[0] - KS.a[0]) * t, y = KS.a[1] + (KS.b[1] - KS.a[1]) * t;
    km += ksKm(prev, [x, y]); prev = [x, y];
    const il = ksIl(x, y, son); son = il || son;
    P.push({ x, y, km, h: il ? Math.max(0, Math.round(ksYuk(x, y))) : Math.round(ksYuk(x, y)), il });
  }
  KS.P = P; ksCiz(); ksKart();
}
function ksCiz() {
  let g = $('#gKesit'); if (!g) { g = el('g', { id: 'gKesit' }); $('#gNokta').parentNode.appendChild(g); }
  g.innerHTML = ''; const fs = fontSize();
  if (KS.a && KS.b) g.appendChild(el('line', { x1: KS.a[0], y1: KS.a[1], x2: KS.b[0], y2: KS.b[1], class: 'ksl', 'stroke-width': fs * .22 }));
  [[KS.a, 'A'], [KS.b, 'B']].forEach(([p, ad]) => { if (!p) return; g.appendChild(el('circle', { cx: p[0], cy: p[1], r: fs * .75, class: 'ksn' })); g.appendChild(el('text', { x: p[0], y: p[1], 'font-size': fs * .9, class: 'kst' }, ad)); });
  g.appendChild(el('circle', { id: 'ksImlec', r: fs * .5, class: 'ksi', style: 'display:none' }));
}
function ksKart() {
  let k = $('#kesit'); if (!k) { k = document.createElement('div'); k.id = 'kesit'; k.className = 'kesit'; $('#mapbox').appendChild(k); }
  const sec = `<select onchange="kesitHazir(this.value)" aria-label="Hazır kesitler"><option value="">Hazır kesitler…</option>${KS_HAZIR.map((h, i) => `<option value="${i}">${h[0]}</option>`).join('')}</select>`;
  const ust = `<div class="ksu"><b>📏 Yükselti kesiti</b>${sec}${KS.P ? `<button class="tb" id="ksOy" onclick="ksOyna()" title="A'dan B'ye yolculuğu sesli olarak canlandır">${KS.oyna ? '⏸ Durdur' : '▶ Yolculuk'}</button>` : ''}<button class="tb" onclick="kesitAc()" title="Yeni kesit çiz">✏️ Yeni</button><button class="tb" onclick="kesitKapat()" aria-label="Kesiti kapat">✕</button></div>`;
  if (!KS.P) { k.innerHTML = ust + `<p class="ksp">${KS.a ? 'Şimdi kesitin <b>bitiş noktasına (B)</b> dokunun.' : 'Haritada kesitin <b>başlangıç noktasına (A)</b> dokunun ya da hazır bir kesit seçin.'}</p>`; return; }
  const P = KS.P, W = 760, H = 196, ml = 44, mr = 10, mt = 18, mb = 38, gw = W - ml - mr, gh = H - mt - mb;
  const enY = Math.max(...P.map(p => p.h)), enA = Math.min(0, ...P.map(p => p.h)), top = Math.max(500, Math.ceil(enY / 500) * 500), alt = enA < 0 ? Math.floor(enA / 500) * 500 : 0;
  const km = P[P.length - 1].km, X = d => ml + d / km * gw, Y = h => mt + (top - h) / (top - alt) * gh;
  const yol = 'M' + P.map(p => `${X(p.km).toFixed(1)} ${Y(p.h).toFixed(1)}`).join(' L');
  // yükselti basamakları: her basamak kendi renginde, keskin geçişli
  const of = h => Math.max(0, Math.min(100, (top - h) / (top - alt) * 100)).toFixed(2), dur = [];
  FZ_YUK.forEach(([v, c], i) => { const ust = i ? FZ_YUK[i - 1][0] : 1e5; dur.push(`<stop offset="${of(ust)}%" stop-color="${c}"/><stop offset="${of(v)}%" stop-color="${c}"/>`); });
  let iz = '', ad = '', i0 = 0;
  const parca = [];
  for (let i = 1; i <= P.length; i++) if (i === P.length || P[i].il !== P[i0].il) { parca.push([i0, i - 1, P[i0].il]); i0 = i; }
  parca.forEach(([a, b, il], j) => {
    if (j) iz += `<line x1="${X(P[a].km)}" x2="${X(P[a].km)}" y1="${mt}" y2="${mt + gh}" class="ksay"/>`;
    const w = X(P[b].km) - X(P[a].km); if (il && w > 34) ad += `<text x="${(X(P[a].km) + X(P[b].km)) / 2}" y="${H - 6}" class="ksil">${IL[il].a}</text>`;
  });
  const yt = []; const adim = top - alt > 3000 ? 1000 : 500; for (let h = alt; h <= top; h += adim) yt.push(`<line x1="${ml}" x2="${W - mr}" y1="${Y(h)}" y2="${Y(h)}" class="ksg${h === 0 ? ' deniz' : ''}"/><text x="${ml - 5}" y="${Y(h) + 3}" class="ksy">${h.toLocaleString('tr-TR')}</text>`);
  const xadim = km > 600 ? 100 : km > 250 ? 50 : km > 100 ? 25 : 10, xt = []; for (let d = 0; d <= km; d += xadim) xt.push(`<text x="${X(d)}" y="${mt + gh + 13}" class="ksx">${d}</text>`);
  const tep = P.reduce((a, p) => p.h > a.h ? p : a, P[0]);
  const ilA = P[0].il ? IL[P[0].il].a : 'deniz', ilB = P[P.length - 1].il ? IL[P[P.length - 1].il].a : 'deniz';
  const iller = [...new Set(parca.map(p => p[2]).filter(Boolean))].length;
  k.innerHTML = ust + `<div class="ksbil"><span><b>A</b> ${ilA} → <b>B</b> ${ilB}</span><span>📐 ${Math.round(km).toLocaleString('tr-TR')} km</span><span>⛰️ En yüksek ${tep.h.toLocaleString('tr-TR')} m${tep.il ? ' (' + IL[tep.il].a + ')' : ''}</span><span>🗺️ ${iller} il</span></div>
    <svg viewBox="0 0 ${W} ${H}" class="ksg-svg" role="img" aria-label="Yükselti kesiti grafiği"><defs><linearGradient id="ksDol" x1="0" x2="0" y1="0" y2="1">${dur.join('')}</linearGradient></defs>
    ${yt.join('')}${iz}<path d="${yol} L${X(km)} ${Y(Math.max(alt, 0))} L${ml} ${Y(Math.max(alt, 0))} Z" fill="url(#ksDol)" opacity=".95"/><path d="${yol}" class="ksc"/>
    <circle cx="${X(tep.km)}" cy="${Y(tep.h)}" r="3.5" class="kstep"/>${xt.join('')}<text x="${W - mr}" y="${mt + gh + 13}" class="ksx son">km</text><text x="${ml - 5}" y="${mt - 8}" class="ksy">m</text>${ad}
    <text x="${ml + 2}" y="${mt + 10}" class="ksab">A</text><text x="${W - mr - 2}" y="${mt + 10}" class="ksab" text-anchor="end">B</text>
    <line id="ksDik" y1="${mt}" y2="${mt + gh}" class="ksdik" style="display:none"/><rect x="${ml}" y="${mt}" width="${gw}" height="${gh}" fill="transparent" id="ksAlan"/></svg><div class="ksip" id="ksIp"></div>`;
  const alan = $('#ksAlan'), ip = $('#ksIp'), dik = $('#ksDik'), im = $('#ksImlec'), ks = k.querySelector('svg');
  const enA2 = Math.min(...P.map(p => p.h));
  KS.gost = p => {
    dik.setAttribute('x1', X(p.km)); dik.setAttribute('x2', X(p.km)); dik.style.display = '';
    ip.style.display = 'block'; ip.style.left = (X(p.km) / W * 100) + '%';
    ip.innerHTML = `<b>${p.h.toLocaleString('tr-TR')} m</b> · ${Math.round(p.km)} km${p.il ? ' · ' + IL[p.il].a : ''}`;
    if (im) { im.setAttribute('cx', p.x); im.setAttribute('cy', p.y); im.style.display = ''; }
    SFX.tonAyar(p.h <= 0 ? 150 : 200 + (p.h - Math.max(0, enA2)) / Math.max(1, enY - Math.max(0, enA2)) * 700);
  };
  const goster = e => {
    if (KS.oyna) return;
    const r = ks.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * W, d = Math.max(0, Math.min(km, (vx - ml) / gw * km));
    const p = P.reduce((a, q) => Math.abs(q.km - d) < Math.abs(a.km - d) ? q : a, P[0]);
    dik.setAttribute('x1', X(p.km)); dik.setAttribute('x2', X(p.km)); dik.style.display = '';
    ip.style.display = 'block'; ip.style.left = (X(p.km) / W * 100) + '%';
    ip.innerHTML = `<b>${p.h.toLocaleString('tr-TR')} m</b> · ${Math.round(p.km)} km${p.il ? ' · ' + IL[p.il].a : ''}`;
    if (im) { im.setAttribute('cx', p.x); im.setAttribute('cy', p.y); im.style.display = ''; }
  };
  alan.addEventListener('pointermove', goster); alan.addEventListener('pointerdown', e => { SFX.tonBasla(); goster(e); });
  alan.addEventListener('pointerleave', () => { if (KS.oyna) return; SFX.tonBitir(); dik.style.display = 'none'; ip.style.display = 'none'; if (im) im.style.display = 'none'; });
}
/* yolculuk simülasyonu: işaretçi A'dan B'ye ilerler, ses yükseltiyle birlikte incelip kalınlaşır */
function ksOyna() {
  if (KS.oyna) { ksDur(); return; }
  if (!KS.P || !KS.gost) return;
  const P = KS.P, km = P[P.length - 1].km, sure = Math.max(4500, Math.min(10000, km * 9)), t0 = performance.now();
  KS.oyna = true; SFX.tonBasla(); const b = $('#ksOy'); if (b) b.textContent = '⏸ Durdur';
  const f = n => {
    if (!KS.oyna || !KS.P) return; const k = Math.min(1, (n - t0) / sure), d = k * km;
    const p = P.reduce((a, q) => Math.abs(q.km - d) < Math.abs(a.km - d) ? q : a, P[0]); KS.gost(p);
    if (k < 1) KS.raf = requestAnimationFrame(f); else { ksDur(); SFX.cinlama(); }
  };
  KS.raf = requestAnimationFrame(f);
}
function ksDur() { KS.oyna = false; cancelAnimationFrame(KS.raf); SFX.tonBitir(); const b = $('#ksOy'); if (b) b.textContent = '▶ Yolculuk'; }
function kesitBoyut() { if ($('#gKesit')) ksCiz(); }
