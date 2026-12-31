/* ================= SUNUM (ÖĞRETMEN) MODU =================
   Tam ekran harita, gizlenen menüler, dilsiz harita (dokununca il adı), akıllı tahtada kalemle çizim. */
const SN = { acik: false, dilsiz: false, kalem: null, acilan: new Set(), eskiAd: true };
function sunumAc() {
  if (SN.acik) { sunumKapat(); return; }
  SN.acik = true; SN.eskiAd = S.names; document.body.classList.add('sunum');
  if (S.game) oyunBitir();
  let b = $('#sunumBar');
  if (!b) {
    b = document.createElement('div'); b.id = 'sunumBar'; b.className = 'sunumbar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Sunum araçları');
    $('#mapbox').appendChild(b);
    const c = document.createElement('canvas'); c.id = 'kalemTuval'; c.className = 'kalemtuval'; $('#mapbox').appendChild(c); kalemKur(c);
  }
  document.body.classList.toggle('snbilgi', SN.panel); snGuncelle();
  sunumBarCiz();
  try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); } catch (e) { }
  setTimeout(() => dispatchEvent(new Event('resize')), 80);
}
function sunumKapat() {
  SN.acik = false; SN.dilsiz = false; SN.kalem = null; SN.acilan.clear(); SN.il = null; SN.nokta = null; const sp = $('#snPanel'); if (sp) sp.remove(); document.body.classList.remove('snbilgi'); highlightSel(0);
  document.body.classList.remove('sunum', 'kalemde'); S.names = SN.eskiAd; $('#bNames').classList.toggle('on', S.names);
  ['#sunumBar', '#kalemTuval'].forEach(q => { const e = $(q); if (e) e.remove(); });
  gLbl.querySelectorAll('.snad').forEach(t => t.remove());
  try { if (document.fullscreenElement && !document.documentElement.classList.contains('mobil')) document.exitFullscreen(); } catch (e) { }
  labels(); setTimeout(() => dispatchEvent(new Event('resize')), 80);
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && SN.acik) sunumKapat(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && SN.acik && !document.fullscreenElement) sunumKapat(); });
function sunumBarCiz() {
  const b = $('#sunumBar'); if (!b) return;
  const md = S.mode === 'fiziki' ? 'fiziki' : 'kesfet', k = SN.kalem;
  b.innerHTML = `<div class="sg"><button class="${md === 'kesfet' ? 'on' : ''}" onclick="sunumMod('kesfet')">🗺️ Siyasi</button><button class="${md === 'fiziki' ? 'on' : ''}" onclick="sunumMod('fiziki')">⛰️ Fiziki</button></div>
    <button class="${S.names && !SN.dilsiz ? 'on' : ''}" onclick="sunumAd()" title="İl adlarını göster / gizle">🏷️ İsimler</button>
    <button class="${SN.dilsiz ? 'on' : ''}" onclick="sunumDilsiz()" title="Dilsiz harita: ile dokununca adı görünür">❓ Dilsiz</button>
    ${olcUygun() ? `<button class="${OLC.acik ? 'on' : ''}" onclick="olcAc()" title="Mesafe ölç: haritada iki ya da daha çok noktaya dokunun" aria-label="Mesafe ölç">📏</button>` : ''}
    <span class="ay"></span>
    ${[['#dc2626', 'Kırmızı'], ['#2563eb', 'Mavi'], ['#facc15', 'Fosforlu sarı']].map(([c, a]) => `<button class="kr ${k === c ? 'on' : ''}" style="--kc:${c}" onclick="kalemSec('${c}')" title="Kalem: ${a}" aria-label="Kalem: ${a}">✏️</button>`).join('')}
    <button onclick="kalemTemizle()" title="Çizimleri sil">🧽</button>
    <span class="ay"></span>
    <button class="${SN.panel ? 'on' : ''}" onclick="snPanelAc()" title="Bilgi panelini aç / kapat">ℹ️ Bilgi</button>
    <button onclick="sesAyarDegis()" title="Ses efektleri" aria-label="Ses efektleri">${SFX.on ? '🔊' : '🔇'}</button>
    <button onclick="animVB(homeBox())" title="Türkiye'yi sığdır">⤢</button>
    <button class="cik" onclick="sunumKapat()" title="Sunumdan çık (Esc)">✕ Çık</button>`;
}
function sunumMod(m) { SN.il = null; SN.nokta = null; if (S.mode !== m || S.layer) setMode(m); setTimeout(() => { sunumBarCiz(); snGuncelle(); }, 80); }
function sunumAd() { SN.dilsiz = false; SN.acilan.clear(); gLbl.querySelectorAll('.snad').forEach(t => t.remove()); S.names = !S.names; $('#bNames').classList.toggle('on', S.names); labels(); sunumBarCiz(); }
function sunumDilsiz() {
  SN.dilsiz = !SN.dilsiz; SN.acilan.clear(); gLbl.querySelectorAll('.snad').forEach(t => t.remove());
  S.names = !SN.dilsiz; $('#bNames').classList.toggle('on', S.names); labels(); sunumBarCiz();
  toast(SN.dilsiz ? 'Dilsiz harita: bir ile dokunun, adı görünsün. Tekrar dokunursanız gizlenir.' : 'İsimler açık.');
}
function sunumIlGoster(p) {
  const var_ = gLbl.querySelector(`.snad[data-p="${p}"]`);
  if (var_) { var_.remove(); SN.acilan.delete(p); return; }
  const x = IL[p], t = el('text', { x: x.l[0], y: x.l[1], 'font-size': fontSize() * 1.15, class: 'snad', 'data-p': p }, x.a);
  gLbl.appendChild(t); SN.acilan.add(p); if (!seslendir(x.a)) SFX.pop(); SN.il = p; SN.nokta = null; highlightSel(p); snGuncelle();
}
function sunumBoyut() { gLbl.querySelectorAll('.snad').forEach(t => t.setAttribute('font-size', fontSize() * 1.15)); }
/* kalem: tuval haritanın üstünde, kalem seçiliyken çizer; harita kaydırılınca çizim ekranda kalır */
function kalemKur(c) {
  const x = c.getContext('2d'); let ciz = null;
  const boy = () => { const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; if (c.width !== Math.round(r.width * d)) { const eski = c.width ? x.getImageData(0, 0, c.width, c.height) : null; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); if (eski) x.putImageData(eski, 0, 0); } };
  new ResizeObserver(boy).observe(c); boy();
  c.addEventListener('pointerdown', e => {
    if (!SN.kalem) return; boy(); c.setPointerCapture(e.pointerId);
    const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; ciz = [(e.clientX - r.left) * d, (e.clientY - r.top) * d];
    const sari = SN.kalem === '#facc15';
    x.strokeStyle = SN.kalem; x.lineWidth = (sari ? 18 : 5) * d; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = sari ? .45 : 1; x.globalCompositeOperation = sari ? 'multiply' : 'source-over';
  });
  c.addEventListener('pointermove', e => {
    if (!ciz) return; const r = c.getBoundingClientRect(), d = devicePixelRatio || 1, p = [(e.clientX - r.left) * d, (e.clientY - r.top) * d];
    x.beginPath(); x.moveTo(ciz[0], ciz[1]); x.lineTo(p[0], p[1]); x.stroke(); ciz = p;
  });
  const bit = () => { ciz = null; }; c.addEventListener('pointerup', bit); c.addEventListener('pointercancel', bit);
}
function kalemSec(c) { SN.kalem = SN.kalem === c ? null : c; document.body.classList.toggle('kalemde', !!SN.kalem); sunumBarCiz(); }
function kalemTemizle() { const c = $('#kalemTuval'); if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); }
/* ================= SUNUM BİLGİ PANELİ =================
   Haritada neye dokunulduysa (il, ilçe, köy, yer şekli, nokta) onun bilgi kartı sağda açılır.
   Kart her zaman tek ekrana sığdırılır: önce aralıklar sıkışır, sonra uzun listeler "+N" ile kısalır. */
SN.panel = true; SN.il = null; SN.nokta = null; SN.gor = '';
function snPanelAc(ac) { SN.panel = ac === undefined ? !SN.panel : ac; document.body.classList.toggle('snbilgi', SN.acik && SN.panel); snGuncelle(); sunumBarCiz(); setTimeout(() => dispatchEvent(new Event('resize')), 60); }
function snIlSec(p) { SN.il = p; SN.nokta = null; highlightSel(p); if (!SN.panel) snPanelAc(true); else snGuncelle(); }
function snNokta(j) { SN.nokta = j; SN.il = NOKTA[j] && NOKTA[j].p; if (!SN.panel) snPanelAc(true); else snGuncelle(); }

const snKpi = a => `<div class="snkpi">${a.filter(Boolean).map(([l, v, k]) => `<div><span>${l}</span><b>${v}</b>${k ? `<small>${k}</small>` : '<small>&nbsp;</small>'}</div>`).join('')}</div>`;
const snSat = (ik, l, ic, cls = '') => ic ? `<div class="snsat ${cls}"><div class="snl"><i>${ik}</i>${l}</div><div class="snc">${ic}</div></div>` : '';
const snBas = (renk, ust, ad, ses, yol) => `<div class="snbas" style="--rc:${renk}"><div class="snust">${ust}</div><h2>${ad}</h2>${yol ? `<div class="snyol">${yol}</div>` : ''}${ses ? sesDugme(ses, ses + ' adını sesli oku') : ''}</div>`;
const snChip = (t, on, cls = '') => on ? `<button class="${cls}" onclick="${on}">${t}</button>` : `<span class="${cls}">${t}</span>`;

/* küçük iklim şeridi: aylık yağış çubukları + sıcaklık çizgisi + özet sayılar */
function snIklim(p) {
  const A = window.IKLIM && IKLIM[p]; if (!A) return '';
  const W = 360, H = 64, bw = W / 12, tmin = Math.min(...A.t, 0), tmax = Math.max(...A.t, 25), ymax = Math.max(...A.y, 60);
  const Y = v => 6 + (tmax - v) / (tmax - tmin) * (H - 12), ay = 'OŞMNMHTAEEKA';
  let sv = `<svg viewBox="0 0 ${W} ${H + 12}" class="snikg" role="img" aria-label="${IL[p].a} aylık sıcaklık ve yağış">`;
  A.y.forEach((v, i) => { const h = v / ymax * (H - 6); sv += `<rect x="${i * bw + 4}" y="${H - h}" width="${bw - 8}" height="${h}" rx="2" class="yb"/><text x="${i * bw + bw / 2}" y="${H + 10}" class="ay">${ay[i]}</text>`; });
  sv += `<polyline points="${A.t.map((v, i) => (i * bw + bw / 2).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}" class="tl"/>` + A.t.map((v, i) => `<circle cx="${(i * bw + bw / 2).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.2" class="tln"/>`).join('') + '</svg>';
  const sic = A.t.indexOf(Math.max(...A.t)), sog = A.t.indexOf(Math.min(...A.t)), f = v => v.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  return `<div class="snik"><div class="snikb"><span><i class="kr"></i>Sıcaklık</span><span><i class="mv"></i>Yağış</span></div>${sv}
    <div class="snikn"><div><b>${f(ikOrt(A.t))} °C</b><small>yıllık ort.</small></div><div><b>${f(A.t[sic])} °C</b><small>${AYLAR[sic]}</small></div><div><b>${f(A.t[sog])} °C</b><small>${AYLAR[sog]}</small></div><div><b>${nf(ikTop(A.y))} mm</b><small>yıllık yağış</small></div></div></div>`;
}
function snKonu(p) {
  if (krAktif()) return [S.layer, S.layer2].map(L => `<div class="snkonu"><span>${L.ik || '📊'} ${esc(L.ad)}</span><b>${esc(krDeger(L, p))}</b></div>`).join('');
  const L = S.layer; if (!L) return '';
  if (L.tip === 'sayi' && L.d[p] !== undefined) { const v = Object.entries(L.d).filter(([, x]) => x != null && !isNaN(x)).sort((a, c) => c[1] - a[1]), rk = v.findIndex(([k]) => +k === p) + 1; return `<div class="snkonu"><span>${L.ik || '📊'} ${esc(L.ad)}</span><b>${fmtVal(L.d[p], L)}</b><em>${rk}. / ${v.length}</em></div>`; }
  if (L.tip === 'urun') { const r = L.il.indexOf(p); return `<div class="snkonu"><span>${L.ik} ${esc(L.ad)}</span><b>${r < 0 ? 'Öne çıkan iller arasında değil' : 'Türkiye\'de ' + (r + 1) + '. sırada'}</b></div>`; }
  return '';
}
function snIlHTML(p) {
  const x = IL[p], b = BOLGE_OF[p], ic = ICERIK[p] || { y: [], u: [], g: [] };
  const urun = URUNLER.filter(u => u.il.includes(p) && !TARIM_DISI.includes(u.kat)).map(u => ({ u, r: u.il.indexOf(p) + 1 })).sort((a, c) => a.r - c.r);
  return snBas(BOLGELER[b].r, `<span class="snpl">${plk(p)}</span>${b} Bölgesi`, x.a, x.a)
    + snKonu(p)
    + snKpi([['Nüfus', fmtShort(x.nf), R_NUF[p] + '. sıra'], ['Yüzölçümü', nf(x.km) + ' km²', R_KM[p] + '. sıra'], ['Yoğunluk', nf(Math.round(x.nf / x.km)) + '/km²', R_YOG[p] + '. sıra'], ['İlçe', ILCELERI[p].length, x.alt !== undefined ? nf(x.alt) + ' m rakım' : '']])
    + snIklim(p)
    + `<div class="snliste">`
    + snSat('🍽️', 'Yemekler', ic.y.map(t => snChip(esc(t), '', 'y')).join(''))
    + snSat('🌾', 'Ürünler', urun.map(o => snChip(`${o.u.ik} ${esc(o.u.ad)}<b class="rk${o.r === 1 ? ' r1' : ''}">${o.r}</b>`, '')).join(''))
    + snSat('📍', 'Gezilecek', ic.g.map(t => snChip(esc(t), '', 'g')).join(''))
    + snSat('🤝', 'Komşular', x.n.map(q => snChip(IL[q].a, `snIlSec(${q})`)).join(''), 'kom')
    + `</div>`;
}
function snIlceHTML(i) {
  const x = ILCE[i], il = IL[x.p], merk = ILCE[il.c], ilc = ILCELERI[x.p], mz = x.i === merk.i;
  const nsIl = [...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).findIndex(z => z.i === i) + 1, ksIl = [...ilc].sort((a, c) => c.km - a.km).findIndex(z => z.i === i) + 1;
  const ic = x.n.filter(j => ILCE[j].p === x.p), dis = x.n.filter(j => ILCE[j].p !== x.p), uz = km(x.ll, IL[x.p].mll);
  const D = KOY[i], koyl = D && D.durum === 'tamam' ? D.liste.filter(k => !k.merkez) : [];
  return snBas(BOLGELER[BOLGE_OF[il.p]].r, `<span class="snpl">${plk(il.p)}</span>${il.a} ilçesi`, esc(x.a), x.a, `<a onclick="go('il/${il.p}')">${il.a}</a> › ${esc(x.a)}`)
    + snKpi([['Nüfus', fmtShort(x.nf || 0), `ilde ${nsIl}. · TR ${R_ILCE_NF[i]}.`], ['Yüzölçümü', nf(x.km) + ' km²', `ilde ${ksIl}.`], ['Yoğunluk', nf((x.nf || 0) / x.km) + '/km²', ''], ['Köy · Mah.', `${nf(x.kc || 0)} · ${nf(x.mc || 0)}`, '']])
    + `<div class="snkv"><div><span>İl merkezine</span><b>${mz ? 'Merkez ilçe' : '≈ ' + nf(uz) + ' km'}</b><small>${mz ? '' : YON[yon(IL[x.p].mll, x.ll)] + ' yönünde'}</small></div><div><span>İl içindeki konumu</span><b>${konumIc(x).replace(/(inde|sında)$/, '').replace(/^./, c => c.toLocaleUpperCase('tr'))}</b></div><div><span>Belediye</span><b>${nf(x.bc || 0)}</b></div><div><span>Bölge</span><b>${BOLGE_OF[il.p]}</b></div></div>`
    + `<div class="snliste">`
    + snSat('🤝', 'Komşu ilçeler', ic.map(j => snChip(esc(ILCE[j].a), `go('il/${x.p}/${encodeURIComponent(ILCE[j].a)}')`)).join(''), 'kom')
    + snSat('🧭', 'Başka ildeki komşular', dis.map(j => snChip(`${esc(ILCE[j].a)} <small>${IL[ILCE[j].p].a}</small>`, `go('il/${ILCE[j].p}/${encodeURIComponent(ILCE[j].a)}')`)).join(''), 'kom')
    + snSat('🏡', 'Köyleri', koyl.map(k => snChip(esc(k.ad), `koySec(${D.liste.indexOf(k)},true)`)).join(''), 'kom')
    + `</div>`;
}
function snKoyHTML() {
  const i = S.ilce, x = ILCE[i], il = IL[x.p], D = KOY[i], k = D.liste[S.koy];
  const V = koyAlanlari(i, D), h = V.hucre[S.koy], d = km(D.merkez.ll, k.ll), dIl = km(il.mll, k.ll);
  const komsu = h ? h.nb.map(j => ({ z: D.liste[j], j, d: km(k.ll, D.liste[j].ll) })).sort((a, c) => a.d - c.d) : [];
  const yakin = D.liste.map((z, j) => ({ z, j, d: km(k.ll, z.ll) })).filter(o => o.j !== S.koy && !komsu.some(c => c.j === o.j)).sort((a, c) => a.d - c.d).slice(0, 8);
  const f1 = v => v.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const ch = o => snChip(`${esc(o.z.ad)} <small>${f1(o.d)} km</small>`, `koySec(${o.j},true)`);
  return snBas(KRENK[k.tur] || '#16a34a', `<span class="snpl">${plk(il.p)}</span>${k.tur}`, esc(k.ad), k.ad, `<a onclick="go('il/${il.p}')">${il.a}</a> › <a onclick="koyGeri()">${esc(x.a)}</a> › ${esc(k.ad)}`)
    + snKpi([['Nüfus', k.nf ? nf(k.nf) : '—', k.nf ? (k.nfy ? 'TÜİK 2025' : 'OSM') : 'kayıt yok'], ['Rakım', k.ele === undefined || isNaN(k.ele) ? '—' : nf(k.ele) + ' m', ''], ['İlçe merkezine', k.merkez ? 'Merkez' : '≈ ' + f1(d) + ' km', k.merkez ? '' : YON[yon(D.merkez.ll, k.ll)] + 'de'], ['Alan', h ? '≈ ' + f1(h.km) + ' km²' : '—', h ? 'tahmini' : '']])
    + `<div class="snkv"><div><span>Bağlı ilçe</span><b>${esc(x.a)}</b></div><div><span>İl merkezine</span><b>≈ ${nf(dIl)} km</b></div>${k.pk ? `<div><span>Posta kodu</span><b>${esc(k.pk)}</b></div>` : ''}${k.eski ? `<div><span>Eski adı</span><b>${esc(k.eski)}</b></div>` : ''}<div><span>Koordinat</span><b>${k.ll[1].toFixed(3)}, ${k.ll[0].toFixed(3)}</b></div></div>`
    + `<div class="snliste">`
    + snSat('🤝', 'Komşu köyler', komsu.map(ch).join(''), 'kom')
    + snSat('📍', 'En yakın yerler', yakin.map(ch).join(''), 'kom')
    + `</div>`;
}
function snNoktaHTML(j) {
  const n = NOKTA[j], r = (TEMA_KAT[n.k] || {}).renk || '#64748b';
  return snBas(r, `${noktaIk(n)} ${esc(n.t)}`, esc(n.ad), n.ad, n.p ? `<a onclick="snIlSec(${n.p})">${IL[n.p].a}</a>` : '')
    + (n.b ? `<p class="snacik">${esc(n.b)}</p>` : '')
    + (n.p ? `<div class="snliste">${snSat('📍', 'Bulunduğu il', snChip(IL[n.p].a, `snIlSec(${n.p})`), 'kom')}</div>` : '');
}
function snBos() {
  const m = fizAktif() ? 'Bir dağa, ovaya, göle, akarsuya ya da bir ile dokunun.' : SN.dilsiz ? 'Dilsiz harita açık: dokunduğunuz ilin adı haritada ve burada belirir.' : 'Bir ile, ilçeye ya da köye dokunun; nüfus, iklim, ürünler ve komşular burada görünür.';
  return `<div class="snbos"><div class="snbi">👆</div><b>Haritada bir yere dokunun</b><p>${m}</p><div class="snbip"><span>🗺️ İl</span><span>🏘️ İlçe</span><span>🏡 Köy</span><span>⛰️ Yer şekli</span></div></div>`;
}
function snIcerik() {
  if (fizAktif()) return FZ.sel || FZ.il ? `<div class="snfiz">${fizKart()}</div>` : snBos();
  if (SN.nokta != null && NOKTA[SN.nokta]) return snNoktaHTML(SN.nokta);
  if (S.view === 'ilce') { const D = KOY[S.ilce]; if (S.koy != null && D && D.durum === 'tamam' && D.liste[S.koy]) return snKoyHTML(); return snIlceHTML(S.ilce); }
  if (SN.il) return snIlHTML(SN.il);
  if (S.view === 'il') return snIlHTML(S.il);
  return snBos();
}
function snGuncelle() {
  if (!SN.acik) return;
  let k = $('#snPanel');
  if (!SN.panel) { if (k) k.remove(); return; }
  // görünüm değişince (ile/ilçeye girilince) eski il seçimi bırakılır
  const gor = S.mode + '|' + S.view + '|' + S.il + '|' + S.ilce; if (SN.gor && SN.gor !== gor) { SN.il = null; SN.nokta = null; } SN.gor = gor;
  if (!k) { k = document.createElement('aside'); k.id = 'snPanel'; k.className = 'snpanel'; k.setAttribute('aria-label', 'Bilgi paneli'); $('#mapbox').appendChild(k); }
  k.innerHTML = `<div class="snh"><span>Bilgi kartı</span><button onclick="snPanelAc(false)" aria-label="Bilgi panelini kapat" title="Paneli kapat">✕</button></div><div class="snbd">${snIcerik()}</div>`;
  snSigdir(k.querySelector('.snbd'));
}
/* kartı panele sığdır: önce sıkıştır, sonra en uzun listeyi kısalt (+N), olmadı iklim şeridini gizle */
function snSigdir(bd) {
  if (!bd) return; bd.classList.remove('sik', 'sik2');
  const tas = () => bd.scrollHeight > bd.clientHeight + 1;
  if (!tas()) return; bd.classList.add('sik'); if (!tas()) return; bd.classList.add('sik2');
  for (let n = 0; n < 300 && tas(); n++) {
    const L = [...bd.querySelectorAll('.snsat .snc')].map(c => ({ c, el: [...c.children].filter(e => !e.classList.contains('arti')) })).filter(o => o.el.length > 2).sort((a, b) => b.el.length - a.el.length)[0];
    if (!L) { const ik = bd.querySelector('.snik'); if (ik && ik.style.display !== 'none') { ik.style.display = 'none'; continue; } break; }
    L.el[L.el.length - 1].remove();
    let a = L.c.querySelector('.arti'); if (!a) { a = document.createElement('span'); a.className = 'arti'; a.dataset.n = 0; L.c.appendChild(a); }
    a.dataset.n = +a.dataset.n + 1; a.textContent = '+' + a.dataset.n; a.title = a.dataset.n + ' tane daha';
  }
}
addEventListener('resize', () => { if (SN.acik && SN.panel) { clearTimeout(snSigdir.t); snSigdir.t = setTimeout(snGuncelle, 150); } });
