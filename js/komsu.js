/* ================= KOMŞU ÜLKELER · DENİZLER · BAŞKENTLER (Siyasi harita) ================= */
const KM = { acik: true };
try { KM.acik = localStorage.getItem('tatlas_komsu') !== '0'; } catch (e) { }
const kmXY = (lat, lon) => [(lon - 25.6) * Math.cos(39 * Math.PI / 180) * 26, (42.15 - lat) * 26];
let gKomsu = null, gKomsuL = null;
function komsuKur() {
  if (gKomsu || !window.KOMSU) return;
  gKomsu = el('g', { id: 'gKomsu', 'aria-hidden': 'true' }); svg.insertBefore(gKomsu, svg.firstChild);
  KOMSU.ulke.forEach(u => gKomsu.appendChild(el('path', { d: u.d, class: 'komsu' + (KOMSU.sinir.some(s => s[0].startsWith(u.a)) ? ' kara' : '') })));
  gKomsuL = el('g', { id: 'gKomsuL', 'aria-hidden': 'true' }); $('#gFiz').parentNode.insertBefore(gKomsuL, $('#gFiz'));
  KOMSU.deniz.forEach(([ad, la, lo]) => { const [x, y] = kmXY(la, lo); gKomsuL.appendChild(el('text', { x, y, class: 'kmdeniz' + (ad === ad.toUpperCase() ? '' : ' kucuk'), 'data-k': ad === ad.toUpperCase() ? 1.5 : .8, ...(ad.startsWith('EGE') ? { 'data-dik': 1 } : {}) }, ad)); });
  KOMSU.etiket.forEach(([ad, la, lo, kara]) => { const [x, y] = kmXY(la, lo); gKomsuL.appendChild(el('text', { x, y, class: 'kmulke' + (kara ? ' kara' : ''), 'data-k': kara ? 1.2 : .95 }, ad.toLocaleUpperCase('tr-TR'))); });
  KOMSU.baskent.forEach(([ad, ulke, la, lo]) => {
    const [x, y] = kmXY(la, lo), g = el('g', { class: 'kmbas', 'data-x': x, 'data-y': y, 'data-ad': ad });
    g.appendChild(el('rect', { class: 'kmy' })); g.appendChild(el('text', { class: 'kmb' }, ad)); gKomsuL.appendChild(g);
  });
}
function komsuGoster() {
  komsuKur(); if (!gKomsu) return;
  gKomsu.style.display = fizAktif() ? 'none' : '';
  gKomsuL.style.display = S.mode === 'kesfet' && S.view === 'tr' && KM.acik && !S.game && !krAktif() ? '' : 'none';
  const b = $('#bKomsu'); if (b) b.classList.toggle('on', KM.acik);
  komsuBoyut();
}
function komsuBoyut() {
  if (!gKomsuL || gKomsuL.style.display === 'none') { komsuKenarCiz(null); return; }
  const fs = fontSize(), [vx, vy, vw0, vh] = VB, vw = vw0 * (1 - sagBosluk() / (svg.clientWidth || 1)), m = fs * 1.2, kenar = [];
  gKomsuL.querySelectorAll('text.kmdeniz,text.kmulke').forEach(t => {
    t.setAttribute('font-size', fs * +t.dataset.k); t.setAttribute('x', t.dataset.x0 || (t.dataset.x0 = t.getAttribute('x'))); t.style.display = '';
    if (t.dataset.dik) { t.setAttribute('transform', `rotate(-90 ${t.dataset.x0} ${t.getAttribute('y')})`); }
    // harita kenarından taşan adı içeri kaydır; çok taşıyorsa gizle
    let bb; try { bb = t.getBBox(); } catch (e) { return; }
    if (t.dataset.dik) { const h = bb.width, y = +t.getAttribute('y'); if (y - h / 2 < vy || y + h / 2 > vy + vh || +t.dataset.x0 < vx || +t.dataset.x0 > vx + vw) t.style.display = 'none'; return; }
    const sol = vx + fs * .4 - bb.x, sag = bb.x + bb.width - (vx + vw - fs * 3.2);
    if (bb.y < vy || bb.y + bb.height > vy + vh) { t.style.display = 'none'; return; }
    const kay = sol > 0 ? sol : sag > 0 ? -sag : 0;
    if (Math.abs(kay) > bb.width * .45) t.style.display = 'none'; else if (kay) t.setAttribute('x', +t.dataset.x0 + kay);
  });
  gKomsuL.querySelectorAll('g.kmbas').forEach(g => {
    const x = +g.dataset.x, y = +g.dataset.y, ic = x > vx + m && x < vx + vw - m && y > vy + m && y < vy + vh - m;
    const t = g.querySelector('text'), r = g.querySelector('rect'), ad = g.dataset.ad;
    const s = fs * .95; t.setAttribute('font-size', s);
    if (ic) {
      t.textContent = ad; t.setAttribute('x', x + s * .7); t.setAttribute('y', y); t.style.textAnchor = 'start';
      r.setAttribute('x', x - s * .32); r.setAttribute('y', y - s * .32); r.setAttribute('width', s * .64); r.setAttribute('height', s * .64); r.style.display = '';
      g.classList.remove('kenar'); return;
    }
    // görünür alanın dışında: haritanın kenarında yön gösteren etiket (HTML), haritadaki yazı gizlenir
    r.style.display = 'none'; t.textContent = ''; g.classList.add('kenar'); kenar.push({ ad, x: +x, y: +y });
  });
  komsuKenarCiz(kenar);
}
const ANKARA = [39.93, 32.86];
function kmUzak(la, lo) { const r = Math.PI / 180, [a1, o1] = ANKARA, h = Math.sin((la - a1) * r / 2) ** 2 + Math.cos(a1 * r) * Math.cos(la * r) * Math.sin((lo - o1) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10; }
function komsuKenarCiz(L) {
  let k = $('#kmKenar'); if (!k) { k = document.createElement('div'); k.id = 'kmKenar'; k.className = 'kmkenar'; $('#mapbox').appendChild(k); }
  if (!L || !L.length || gKomsuL.style.display === 'none') { k.innerHTML = ''; return; }
  const W0 = svg.clientWidth, H = svg.clientHeight, [vx, vy, vw, vh] = VB, ek = sagBosluk(), W = W0 - ek;
  // haritadaki yazıların ekrandaki yerleri: etiket bir il ya da deniz adının üstüne gelmesin
  const Z = window.MOBIL_Z || 1, or = Math.min(W0 / vw, H / vh), ox = (W0 - vw * or) / 2, oy = (H - vh * or) / 2, dolu = [], kut = svg.getBoundingClientRect(), gen = 128 * Z, yuk = 13 * Z;
  gLbl.querySelectorAll('text[data-il]').forEach(t => { if (t.style.display === 'none') return; const f = +t.getAttribute('font-size') * or, x = (+t.getAttribute('x') - vx) * or + ox, y = (+t.getAttribute('y') - vy) * or + oy, w = t.textContent.length * f * .31; dolu.push([x - w, y - f * .55, x + w, y + f * .55]); });
  gKomsuL.querySelectorAll('text').forEach(t => { const r = t.getBoundingClientRect(); if (r.width) dolu.push([r.left - kut.left, r.top - kut.top, r.right - kut.left, r.bottom - kut.top]); });
  // sağ üstte yakınlaştırma düğmelerine yer bırakılır; aranan yer etiketin o yükseklikteki gerçek konumudur
  const sagP = y => ek ? ek : y < 230 * Z ? 60 * Z : 8, bosY = (sol, y) => {
    for (let i = 0; i < 26; i++) { const q = y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 12 * Z; if (q < 16 || q > H - 16) continue; const x0 = sol ? 8 : W0 - sagP(q) - gen, x1 = x0 + gen; if (!dolu.some(r => r[0] < x1 && r[2] > x0 && r[1] < q + yuk && r[3] > q - yuk)) { dolu.push([x0, q - yuk, x1, q + yuk]); return q; } }
    return y; };
  k.innerHTML = L.map(c => {
    const sx = (c.x - vx) / vw * W0, sy = (c.y - vy) / vh * H, sol = sx < 0, sag = sx > W, ust = sy < 0, alt = sy > H;
    const aci = sol && ust ? 225 : sol && alt ? 135 : sag && ust ? 315 : sag && alt ? 45 : sol ? 180 : sag ? 0 : ust ? 270 : 90, ok = `<i class="kmok" style="transform:rotate(${aci}deg)">→</i>`;
    const B = KOMSU.baskent.find(b => b[0] === c.ad), km = B ? kmUzak(B[2], B[3]) : 0;
    let st;
    if (sol || sag) { const y0 = Math.max(16, Math.min(H - 16, sy)), y = bosY(sol, y0); st = (sol ? 'left:8px;' : `right:${sagP(y)}px;`) + `top:${y}px`; }
    else { const x = Math.max(60, Math.min(W - 120, sx)); st = `left:${x}px;` + (ust ? 'top:8px' : 'bottom:8px'); }
    return `<button class="kmc ${sol ? 'sol' : sag ? 'sag' : ''}" style="${st}" onclick="komsuGit(${c.x},${c.y})" title="${esc(c.ad)} (${esc(B ? B[1] : '')} başkenti) · Ankara'ya kuş uçuşu ≈ ${km} km">${sag ? '' : ok + ' '}<b>${esc(c.ad)}</b><small>${km} km</small>${sag ? ' ' + ok : ''}</button>`;
  }).join('');
}
function komsuGit(x, y) { x = +x; y = +y; const [vx, vy, vw, vh] = VB; animVB(fitBox([Math.min(vx, x - 20), Math.min(vy, y - 15), Math.max(vx + vw, x + 20), Math.max(vy + vh, y + 15)], .02)); SFX.pop(); }
function komsuDegis() { KM.acik = !KM.acik; try { localStorage.setItem('tatlas_komsu', KM.acik ? '1' : '0'); } catch (e) { } komsuGoster(); if (S.mode === 'kesfet' && S.view === 'tr' && S.ptab === 'komsu') panel(); }
function komsuVurgula(i) {
  SFX.cinlama(); const L = KOMSU.sinir[i][4]; L.forEach(p => ilPaths[p].classList.add('hintreg'));
  setTimeout(() => L.forEach(p => ilPaths[p].classList.remove('hintreg')), 2600);
}
function komsuPanelHTML() {
  const S0 = KOMSU.sinir, top = S0.reduce((a, s) => a + s[2], 0), mx = S0[0][2];
  return `<p class="sub" style="margin:0 0 10px">Türkiye'nin <b>8</b> kara komşusu vardır. Toplam kara sınırı yaklaşık <b>${top.toLocaleString('tr-TR')} km</b>.</p>
    <label class="kmac"><input type="checkbox" ${KM.acik ? 'checked' : ''} onchange="komsuDegis()"> Haritada komşu ülke, deniz ve başkent adlarını göster</label>
    <div class="list">${S0.map((s, i) => `<button class="li" onclick="komsuVurgula(${i})"><span class="no">${i + 1}</span><span class="nm">${s[0]}<small>Başkent: ${s[1]} · ${s[3]} komşumuz · Sınır illeri: ${s[4].map(p => IL[p].a).join(', ')}</small><div class="bar-in"><i style="width:${Math.max(3, s[2] / mx * 100)}%"></i></div></span><span class="vl">${s[2]} km</span></button>`).join('')}</div>
    <p class="src">Bir satıra dokunduğunuzda sınır illeri haritada parlar. Sınır uzunlukları yaklaşık değerlerdir; kaynaklara göre birkaç km fark olabilir. Ülke sınırları: Natural Earth.</p>
    <h3>Denizlerimiz</h3><div class="tiles">${tile('Kuzeyde', 'Karadeniz')}${tile('Batıda', 'Ege Denizi')}${tile('Güneyde', 'Akdeniz')}${tile('İç deniz', 'Marmara Denizi')}</div>`;
}
