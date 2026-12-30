/* ================= İKİ KONUYU KARŞILAŞTIRMA =================
   Siyasi haritada iki konu aynı anda, iki haritada gösterilir. Haritalar birlikte yakınlaşır ve kayar; bir ile
   dokununca ikisinde de seçilir. Bağlantı biçimi: #konu/ik_yagis+u_findik (sonuna /53 eklenirse Rize seçili açılır). */
const KR = { m: null, acik: false, duzen: 'oto', ozet: null };
const KR_HAZIR = [['ik_yagis', 'u_findik'], ['ik_yagis', 'u_cay'], ['rakim', 'ik_ocak'], ['ik_temmuz', 'u_pamuk'], ['nufus', 'u_otomotiv'], ['bolge', 'ik_yagis']];
const krAktif = () => !!(S.layer && S.layer2 && S.mode === 'kesfet' && S.view === 'tr' && !S.game && !YB);
const krBul = id => LAYERS.find(l => l.id === id);

/* ---- seçim ---- */
function krSecBasla() { S.kSec = true; if (GENIS.matches) S.konuAc = true; else S.ptab = 'konular'; panel(); }
function krVazgec() { S.kSec = false; S.kIlk = null; panel(); }
// konu listesindeki kart: olağan durumda konuyu açar, karşılaştırma seçiminde ilk / ikinci konu olur
function konuTik(id) {
  if (!S.kSec) { katmanAc(id); return; }
  if (!S.layer) { S.kSec = true; const k = S.kSec; katmanAc(id); S.kSec = k; if (!GENIS.matches) S.ptab = 'konular'; panel(); return; }
  if (S.layer.id === id) { toast('Karşılaştırmak için farklı bir konu seçin.'); return; }
  krAc(S.layer.id, id);
}
function krAc(a, b, p) {
  allLayers(); let A = krBul(a), B = krBul(b); if (!A || !B) return;
  if (B.zaman) [A, B] = [B, A]; // yıl kaydırıcısı hep ilk haritada
  if (NZ.t && !A.zaman) { clearInterval(NZ.t); NZ.t = null; }
  S.kSec = false; S.game = null; S.mode = 'kesfet'; setTabs(); S.layer = A; S.layer2 = B; S.noktaSel = null; S.layerSel = p || null; S.konuAc = false; S.ptab = null;
  if (S.view !== 'tr') { go(''); return; }
  render();
}
function krKapat() { S.layer2 = null; render(); }
function krDegistir() { if (S.layer.zaman) { toast('Yıl kaydırıcılı konu ilk haritada kalır.'); return; } [S.layer, S.layer2] = [S.layer2, S.layer]; render(); }
function krDuzen(d) { KR.duzen = d; krYerles(); setVB(homeBox()); panel(); }
function krSecimHTML(L) {
  if (!S.kSec) return `<button class="lnk krbas" onclick="krSecBasla()">⚖️ İki konuyu karşılaştır</button>`;
  const H = KR_HAZIR.filter(([a, b]) => krBul(a) && krBul(b));
  return `<div class="box krsec"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${L ? 'İkinci konuyu seçin' : 'İlk konuyu seçin'}</b><button class="tb" style="height:30px" onclick="krVazgec()">Vazgeç</button></div>
    ${L ? `<p class="muted" style="margin:6px 0 0">İlk konu: <b>${L.ik || '📊'} ${esc(L.ad)}</b></p>` : ''}<p class="muted" style="margin:8px 0 6px">Hazır karşılaştırmalar</p><div class="chips">${H.map(([a, b]) => `<button class="chip" onclick="krAc('${a}','${b}')">${krBul(a).ik} ${esc(krKisa(krBul(a)))} ↔ ${krBul(b).ik} ${esc(krKisa(krBul(b)))}</button>`).join('')}</div></div>`;
}
const KR_KISA = { ik_yagis: 'Yağış', ik_ocak: 'Ocak sıcaklığı', ik_temmuz: 'Temmuz sıcaklığı', rakim: 'Rakım', nufus: 'Nüfus', bolge: 'Bölgeler' };
const krKisa = L => KR_KISA[L.id] || L.ad;

/* ---- ikinci harita ---- */
function krKur() {
  if (KR.m) return;
  const m = el('svg', { id: 'map2', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'İkinci konu haritası' });
  KR.g = {}; ['k', 'il', 'su', 'n', 'l'].forEach(k => m.appendChild(KR.g[k] = el('g')));
  if (gKomsu) KR.g.k.appendChild(gKomsu.cloneNode(true)).removeAttribute('id');
  KR.p = {}; ILS.forEach(x => KR.g.il.appendChild(KR.p[x.p] = el('path', { d: x.d, class: 'il', 'data-p': x.p })));
  KR.g.su.appendChild(gSu.cloneNode(true)).removeAttribute('id');
  svg.after(m); KR.m = m;
  ['kr1', 'kr2'].forEach(id => { const d = document.createElement('div'); d.id = id; d.className = 'krac'; $('#mapbox').appendChild(d); });
  // hareketler ilk haritaya aktarılır: iki harita hep aynı yeri gösterir
  const kay = e => { const a = m.getBoundingClientRect(), b = svg.getBoundingClientRect(); return { clientX: e.clientX - a.left + b.left, clientY: e.clientY - a.top + b.top }; };
  ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave'].forEach(t => m.addEventListener(t, e => svg.dispatchEvent(new PointerEvent(t, { pointerId: e.pointerId, pointerType: e.pointerType, ...kay(e) }))));
  m.addEventListener('wheel', e => { e.preventDefault(); if (KILIT) return; const k = kay(e); zoomAt(k.clientX, k.clientY, e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { passive: false });
  const il = t => t.dataset && (t.dataset.p || (t.closest('[data-p]') || { dataset: {} }).dataset.p);
  m.addEventListener('click', e => { const p = il(e.target); if (p && !moved) ilPaths[p].dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: e.clientX, clientY: e.clientY })); });
  m.addEventListener('mousemove', e => { const p = il(e.target); if (p) ilPaths[p].dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: e.clientX, clientY: e.clientY })); else hideTip(); });
  new MutationObserver(() => { if (KR.acik) krEtiket(); }).observe(gLbl, { childList: true });
}
function krYerles() {
  if (!KR.acik) return;
  const b = $('#mapbox'), sunum = document.body.classList.contains('snbilgi');
  const yan = !sunum && innerWidth > 860 && (KR.duzen === 'yan' || (KR.duzen === 'oto' && b.clientWidth / Math.max(1, b.clientHeight) > 2));
  document.body.classList.toggle('kryan', yan);
}
addEventListener('resize', krYerles);
// her çizimden sonra çağrılır
function krPaint() {
  const a = krAktif();
  if (a) krKur();
  if (a !== KR.acik) { KR.acik = a; document.body.classList.toggle('kriki', a); if (!a) document.body.classList.remove('kryan'); setTimeout(() => dispatchEvent(new Event('resize')), 20); }
  if (!a) return;
  krYerles();
  const L = S.layer2, f = layerColorFn(L), n = KR.g.n; KR.f = f;
  for (const p in KR.p) KR.p[p].style.fill = f(+p);
  KR.g.su.style.display = S.su ? '' : 'none'; n.innerHTML = '';
  if (L.tip === 'nokta') {
    if (L.yht) (TEMA.yht || []).forEach(h => { n.appendChild(el('path', { d: h.d, class: 'yht-z' })); n.appendChild(el('path', { d: h.d, class: 'yht' })); });
    noktaListesi(L).forEach(o => { const g = el('g', { class: 'pin', ...(o.p ? { 'data-p': o.p } : {}) }), c = el('circle', { cx: o.x, cy: o.y, r: 1 }); c.style.stroke = TEMA_KAT[o.k].renk; g.appendChild(c); g.appendChild(ikonEl(noktaIk(o), o.x, o.y, 2)); n.appendChild(g); });
  }
  const ac = q => (q.tip === 'bolge' ? `<b>${q.ik} ${esc(q.ad)}</b>` : '') + legendHTML(q); $('#kr1').innerHTML = ac(S.layer); $('#kr2').innerHTML = ac(L);
  krEtiket(); krBoyut();
}
function krEtiket() {
  const g = KR.g.l; g.innerHTML = gLbl.innerHTML; const T = g.children, K = gLbl.children;
  for (let i = 0; i < T.length; i++) { const p = K[i].dataset.il; if (p) T[i].classList.toggle('acik', koyuMu(KR.f ? KR.p[p].style.fill : '')); }
}
function krBoyut() {
  if (!KR.acik) return; const vb = svg.getAttribute('viewBox'); if (vb) KR.m.setAttribute('viewBox', vb);
  const T = KR.g.l.children, K = gLbl.children;
  for (let i = 0; i < T.length && i < K.length; i++) { T[i].setAttribute('font-size', K[i].getAttribute('font-size')); T[i].style.display = K[i].style.display; }
  const fs = fontSize(), r = fs * .95; KR.g.n.querySelectorAll('.pin').forEach(q => { q.querySelector('circle').setAttribute('r', r); ikonBoy(q.querySelector('.pi,text'), r * 1.55); });
}

/* ---- değerler ve özet ---- */
const krKume = L => L.tip === 'urun' ? L.il : L.tip === 'nokta' ? [...new Set(noktaListesi(L).map(n => n.p).filter(Boolean))] : null;
const krSay = (L, p) => { const v = L.tip === 'sayi' ? L.d[p] : undefined; return v === undefined || v === null || isNaN(v) ? undefined : +v; };
function krDeger(L, p) {
  if (L.tip === 'sayi') { const v = krSay(L, p); return v === undefined ? '—' : fmtVal(v, L); }
  if (L.tip === 'bolge') return BOLGE_OF[p];
  if (L.tip === 'urun') { const r = L.il.indexOf(+p); return r < 0 ? 'öne çıkmıyor' : (r + 1) + '. sırada'; }
  const n = noktaListesi(L).filter(o => o.p === +p).length; return n ? n + ' kayıt' : 'kayıt yok';
}
const krOrt = A => A.length ? A.reduce((a, b) => a + b, 0) / A.length : 0;
function krSira(V) { const s = V.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = []; for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2; i = j + 1; } return r; }
function krIliski(X, Y) { const a = krSira(X), b = krSira(Y), ma = krOrt(a), mb = krOrt(b); let u = 0, v = 0, w = 0; a.forEach((x, i) => { u += (x - ma) * (b[i] - mb); v += (x - ma) ** 2; w += (b[i] - mb) ** 2; }); return v && w ? u / Math.sqrt(v * w) : 0; }
function krGrafik(A, B, P) {
  const W = 330, H = 230, l = 14, r = 10, t = 10, b = 22;
  const ek = L => { const V = P.map(p => krSay(L, p)), mn = Math.min(...V), mx = Math.max(...V), lg = mn > 0 && mx / mn > 30, f = v => lg ? Math.log(v) : v; return { lg, mn, mx, k: v => mx === mn ? .5 : (f(v) - f(mn)) / (f(mx) - f(mn)) }; };
  const a = ek(A), c = ek(B), X = p => l + 6 + a.k(krSay(A, p)) * (W - l - r - 12), Y = p => H - b - 6 - c.k(krSay(B, p)) * (H - t - b - 12);
  const ust = new Set([...P].sort((p, q) => krSay(A, q) - krSay(A, p)).slice(0, 2).concat([...P].sort((p, q) => krSay(B, q) - krSay(B, p)).slice(0, 1), S.layerSel ? [S.layerSel] : []));
  const nk = p => { const s = p === S.layerSel; return `<circle cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${s ? 6 : 3.8}" class="${s ? 'sec' : ''}" onclick="selIl(${p})"><title>${IL[p].a}: ${esc(krDeger(A, p))} · ${esc(krDeger(B, p))}</title></circle>`; };
  return `<svg viewBox="0 0 ${W} ${H}" class="krg" role="img" aria-label="${esc(krKisa(A))} ve ${esc(krKisa(B))} saçılım grafiği"><path d="M${l} ${t}V${H - b}H${W - r}" class="ek"/>${P.filter(p => p !== S.layerSel).map(nk).join('')}${S.layerSel && P.includes(S.layerSel) ? nk(S.layerSel) : ''}${[...ust].filter(p => P.includes(p)).map(p => { const x = X(p), sol = x > W * .6; return `<text x="${x + (sol ? -8 : 8)}" y="${Y(p) + 3.5}" text-anchor="${sol ? 'end' : 'start'}" class="${p === S.layerSel ? 'sec' : ''}">${IL[p].a}</text>`; }).join('')}<text x="${W - r}" y="${H - 6}" text-anchor="end" class="ad">${esc(krKisa(A))} →</text><text x="${l + 5}" y="${t + 6}" class="ad">↑ ${esc(krKisa(B))}</text></svg>${a.lg || c.lg ? '<p class="muted" style="margin:2px 0 0">İller arasındaki fark çok büyük olduğu için eksen katlanarak artar.</p>' : ''}`;
}
const krCub = (ad, v, mx, L, renk) => `<div class="krc"><span>${ad}</span><div><i style="width:${Math.max(3, v / mx * 100).toFixed(1)}%;background:${renk || '#36947a'}"></i></div><b>${esc(fmtShort(v))}${L.birim ? ' ' + esc(L.birim) : ''}</b></div>`;
// ortalamalar eksi olabilir (ör. ocak sıcaklığı): o zaman çubuk yerine yalnız değer yazılır
function krCubuklar(R, L) { const eksi = R.some(r => r[1] < 0), mx = Math.max(...R.map(r => r[1]), 1e-9); return `<div class="krcs">${R.map(r => eksi ? `<div class="krc"><span>${r[0]}</span><div class="bos"></div><b>${esc(fmtShort(r[1]))}${L.birim ? ' ' + esc(L.birim) : ''}</b></div>` : krCub(r[0], r[1], mx, L, r[2])).join('')}</div>`; }
function krOzet(A, B) {
  const hep = ILS.map(x => x.p), ds = L => esc(krKisa(L));
  if (A.tip === 'sayi' && B.tip === 'sayi') {
    const P = hep.filter(p => krSay(A, p) !== undefined && krSay(B, p) !== undefined); if (P.length < 5) return { h: '<p class="muted">Karşılaştırma için yeterli ortak il yok.</p>' };
    const r = krIliski(P.map(p => krSay(A, p)), P.map(p => krSay(B, p))), g = Math.abs(r), guc = g < .2 ? '' : g < .4 ? 'zayıf' : g < .7 ? 'orta düzeyde' : 'güçlü';
    return { h: `<p class="krson">${guc ? `<b>${ds(A)}</b> arttıkça <b>${ds(B)}</b> genellikle <b>${r > 0 ? 'artıyor ▲' : 'azalıyor ▼'}</b>. İlişki ${guc}.` : `<b>${ds(A)}</b> ile <b>${ds(B)}</b> arasında belirgin bir ilişki görünmüyor.`}</p>${krGrafik(A, B, P)}<p class="muted" style="margin:6px 0 0">Her nokta bir il. İki değerin birlikte değişmesi, birinin diğerine yol açtığını tek başına göstermez.</p>`, P: P.sort((p, q) => krSay(A, q) - krSay(A, p)) };
  }
  if (A.tip === 'bolge' || B.tip === 'bolge') {
    const L = A.tip === 'bolge' ? B : A, K = krKume(L);
    if (L.tip === 'sayi') { const R = Object.entries(BOLGELER).map(([b, o]) => [b, krOrt(o.il.map(p => krSay(L, p)).filter(v => v !== undefined)), o.r]).sort((x, y) => y[1] - x[1]); return { h: `<p class="krson">En yüksek ortalama <b>${R[0][0]}</b>, en düşük ortalama <b>${R[6][0]}</b> bölgesinde.</p>${krCubuklar(R, L)}<p class="muted" style="margin:6px 0 0">Bölgedeki illerin değerlerinin ortalaması.</p>`, P: hep.filter(p => krSay(L, p) !== undefined).sort((p, q) => krSay(L, q) - krSay(L, p)) }; }
    if (!K.length) return { h: '' };
    const R = Object.entries(BOLGELER).map(([b, o]) => [b, o.il.filter(p => K.includes(p)).length, o.r]).sort((x, y) => y[1] - x[1]); return { h: `<p class="krson">Bu konudaki ${K.length} ilin en çoğu <b>${R[0][0]}</b> bölgesinde (${R[0][1]} il).</p>${krCubuklar(R, { birim: 'il' })}`, P: K };
  }
  if (A.tip === 'sayi' || B.tip === 'sayi') {
    const L = A.tip === 'sayi' ? A : B, Q = A.tip === 'sayi' ? B : A, K = krKume(Q).filter(p => krSay(L, p) !== undefined); if (!K.length) return { h: '<p class="muted">Bu konuda il listesi yok; iki haritayı gözle karşılaştırın.</p>' };
    const D = hep.filter(p => !K.includes(p) && krSay(L, p) !== undefined), a = krOrt(K.map(p => krSay(L, p))), b = krOrt(D.map(p => krSay(L, p)));
    const mx = Math.max(Math.abs(a), Math.abs(b)), yakin = !mx || Math.abs(a - b) / mx < .1;
    return { h: `<p class="krson"><b>${ds(Q)}</b> ${Q.tip === 'nokta' ? 'kaydı bulunan' : 'konusunda öne çıkan'} illerde <b>${ds(L)}</b> ortalaması diğer illere ${yakin ? '<b>yakın</b>' : `göre <b>${a > b ? 'daha yüksek ▲' : 'daha düşük ▼'}</b>`}.</p>${krCubuklar([[`${Q.tip === 'nokta' ? 'Kaydı olan' : 'Öne çıkan'} ${K.length} il`, a, '#ea8a1f'], [`Diğer ${D.length} il`, b, '#94a3b8']], L)}<p class="muted" style="margin:6px 0 0">Bu yakınlık, birinin diğerine yol açtığını tek başına göstermez.</p>`, P: K };
  }
  const K = krKume(A), M = krKume(B), O = K.filter(p => M.includes(p));
  if (!K.length || !M.length) return { h: '<p class="muted">Bu konuda il listesi yok; iki haritayı gözle karşılaştırın.</p>' };
  return { h: `<p class="krson">${O.length ? `<b>${O.length} il</b> iki konuda da yer alıyor.` : 'İki konuda birden yer alan il yok.'}</p>${krCubuklar([[ds(A), K.length, '#ea8a1f'], [ds(B), M.length, '#2563eb'], ['Ortak', O.length, '#16a34a']], { birim: 'il' })}`, P: O };
}
function panelKr() {
  const A = S.layer, B = S.layer2, p = S.layerSel, O = krOzet(A, B), kt = L => `<div class="krk"><span>${L.ik || '📊'}</span><b>${esc(L.ad)}</b></div>`;
  const sec = p ? `<div class="box"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b style="font-size:17px">${IL[p].a}</b><button class="btn alt" style="height:32px" onclick="go('il/${p}')">İl sayfası ›</button></div><div class="tiles" style="margin-top:10px">${tile(esc(krKisa(A)), esc(krDeger(A, p)))}${tile(esc(krKisa(B)), esc(krDeger(B, p)))}</div></div>` : '';
  const liste = O.P && O.P.length ? `<h3>İller</h3><div class="list krl">${O.P.map((q, i) => `<button class="li${q === p ? ' on' : ''}" onclick="selIl(${q})"><span class="no">${i + 1}</span><span class="nm">${IL[q].a}</span><span class="vl"><small>${esc(krDeger(A, q))}</small><small>${esc(krDeger(B, q))}</small></span></button>`).join('')}</div>` : '';
  const kay = [...new Set([A.kaynak, B.kaynak].filter(Boolean))].map(k => `<div class="src">Kaynak: ${esc(k)}</div>`).join('');
  shell({ over: 'Karşılaştırma', title: `${esc(krKisa(A))} ↔ ${esc(krKisa(B))}`, act: `<button class="tb" onclick="krKapat()" title="Karşılaştırmayı kapat" aria-label="Karşılaştırmayı kapat">✕</button>`, sub: 'İki harita birlikte hareket eder. Bir ile dokunarak iki değerini de görün.',
    body: `<div class="krks">${kt(A)}<button class="tb" onclick="krDegistir()" title="Haritaların yerini değiştir" aria-label="Haritaların yerini değiştir">⇄</button>${kt(B)}</div>${A.zaman ? nzHTML() : ''}${sec}${O.h}
    ${innerWidth > 860 && !SN.acik ? `<div class="opt krd">${[['oto', 'Otomatik'], ['alt', 'Alt alta'], ['yan', 'Yan yana']].map(([k, a]) => `<button class="${KR.duzen === k ? 'on' : ''}" onclick="krDuzen('${k}')">${a}</button>`).join('')}</div>` : ''}<button class="lnk" onclick="krBaska()">⚖️ Başka bir konuyla karşılaştır</button>${liste}${kay}` });
}
function krBaska() { S.layer2 = null; S.kSec = true; if (GENIS.matches) S.konuAc = true; else S.ptab = 'konular'; render(); }
