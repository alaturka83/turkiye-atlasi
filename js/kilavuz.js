/* ================= KULLANIM KILAVUZU =================
   Resimli ve animasyonlu kılavuz (❓ Kılavuz düğmesi, F1), uygulama içinde spot ışıklı tanıtım turu ve ilk ziyarette karşılama kartı.
   İçerik: data/kilavuz.js (araclar/kilavuz_icerik.json + araclar/kilavuz_resim.py ile üretilir). */
const KLV = { bolum: null, adim: 0, oyna: true, yakin: true, zaman: null, slayt: null, ara: '' };
const klvSure = a => Math.max(4500, Math.min(12000, 2000 + (a.b + a.t).length * 55)); // uzun metin ekranda daha uzun kalır
// bölümün ekranları: kısa tanıtım, numaralı adımlar, varsa ipucu
const klvAdimlar = b => [{ n: 'i', b: b.ozet ? 'Bu bölümde' : b.ad, t: b.giris }, ...b.adim.map((a, j) => ({ ...a, n: j + 1 })), ...(b.ipucu ? [{ n: '💡', b: 'İpucu', t: b.ipucu }] : [])];
const klvVeri = () => (window.KILAVUZ && KILAVUZ.bolumler) || [];
const klvBul = k => klvVeri().find(b => b.k === k);
const klvAzHareket = () => document.documentElement.classList.contains('hafif') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function klvGorulen() { try { return new Set(JSON.parse(localStorage.getItem('tatlas_klv_gor') || '[]')); } catch (e) { return new Set(); } }
function klvGorulduYaz(k) { const g = klvGorulen(); g.add(k); try { localStorage.setItem('tatlas_klv_gor', JSON.stringify([...g])); } catch (e) { } }
function klvKarsilandi() { try { localStorage.setItem('tatlas_kilavuz_gordu', '1'); } catch (e) { } const h = $('#klvHos'); if (h) { h.classList.add('kapan'); setTimeout(() => h.remove(), 300); } }

/* ---------- pencere ---------- */
function kilavuzAc(k) {
  klvKarsilandi(); klvTurKapat();
  if (!window.KILAVUZ) { toast('Kılavuz verisi (data/kilavuz.js) yüklenemedi.'); return; }
  let o = $('#kilavuz');
  if (!o) {
    o = document.createElement('div'); o.id = 'kilavuz'; o.className = 'klv'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Kullanım kılavuzu');
    o.innerHTML = `<div class="klvpen"><aside class="klvyan"><div class="klvlogo"><div class="dot">TR</div><div><b>Kullanım Kılavuzu</b><small>Türkiye Atlası</small></div></div>
      <div class="klvara"><input id="klvAra" placeholder="Kılavuzda ara…" aria-label="Kılavuzda ara" autocomplete="off"></div>
      <nav class="klvnav" id="klvNav"></nav>
      <div class="klvyanalt"><button class="klvbtn tam" onclick="klvTur('basla')">▶ Tanıtım turu</button><button class="klvbtn ince tam" onclick="klvYazdir()">🖨️ Yazdır / PDF</button></div></aside>
      <section class="klvana" id="klvAna" tabindex="-1"></section>
      <button class="klvkapat" onclick="kilavuzKapat()" title="Kapat (Esc)" aria-label="Kılavuzu kapat">✕</button></div>`;
    document.body.appendChild(o);
    o.addEventListener('mousedown', e => { if (e.target === o) kilavuzKapat(); });
    $('#klvAra').addEventListener('input', e => { KLV.ara = e.target.value; klvNavCiz(); });
    let x0 = null, y0 = 0; const ana = $('#klvAna');
    ana.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    ana.addEventListener('touchend', e => { if (x0 === null || !KLV.bolum || klvBul(KLV.bolum).ozel) return; const t = e.changedTouches[0], dx = t.clientX - x0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(t.clientY - y0)) klvIlerle(dx < 0 ? 1 : -1); }, { passive: true });
    addEventListener('resize', klvSigdir);
  }
  document.body.classList.add('klvacik');
  requestAnimationFrame(() => o.classList.add('acik'));
  klvGit(k && klvBul(k) ? k : null);
}
function kilavuzKapat() {
  const o = $('#kilavuz'); if (!o) return;
  klvDur(); clearInterval(KLV.slayt); removeEventListener('resize', klvSigdir); o.classList.remove('acik'); document.body.classList.remove('klvacik');
  setTimeout(() => { if (!o.classList.contains('acik')) o.remove(); }, 260);
}
function klvGit(k) {
  klvDur(); clearInterval(KLV.slayt);
  KLV.bolum = k; KLV.adim = 0;
  const a = $('#klvAna'); a.scrollTop = 0;
  if (!k) a.innerHTML = klvAnaHTML(); else { const b = klvBul(k); a.innerHTML = b.ozel === 'klavye' ? klvKlavyeHTML(b) : b.ozel === 'sss' ? klvSssHTML(b) : klvBolumHTML(b); klvGorulduYaz(k); }
  a.innerHTML = `<div class="ktek ${k ? (klvBul(k).ozel || 'bolum') : 'giris'}" id="klvTek">${a.innerHTML}</div>`;
  klvSigdir(); a.classList.remove('gir'); void a.offsetWidth; a.classList.add('gir');
  klvNavCiz();
  if (!k) klvSlaytBasla();
  else if (!klvBul(k).ozel) { const img = a.querySelector('.kvp img'); const bas = () => klvAdim(0, true); if (img.complete) bas(); else img.onload = bas; }
  { const n = $('#klvNav .on'), N = $('#klvNav'); if (n && N) { if (n.offsetTop < N.scrollTop + N.offsetTop || n.offsetTop + n.offsetHeight > N.scrollTop + N.offsetTop + N.clientHeight) N.scrollTop = n.offsetTop - N.offsetTop - N.clientHeight / 2; } }
}
// her ekran kaydırmadan sığar: sahne kalan alana göre boyutlanır, gerekirse yazılar biraz küçülür
function klvSigdir() {
  const o = $('#kilavuz'), pen = o && o.querySelector('.klvpen'), a = $('#klvAna'), t = $('#klvTek'); if (!t) return;
  pen.classList.toggle('kucuk', pen.clientHeight < 560 || pen.clientWidth < 900); pen.classList.toggle('dik', pen.clientWidth < 620);
  const kap = t.querySelector('.ksahnekap'), sah = $('#klvSahne'), met = t.querySelector('.kmet'), b = KLV.bolum && klvBul(KLV.bolum);
  const st = getComputedStyle(a), W = a.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), H = a.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
  for (let z = 1; z >= .6; z -= .05) {
    t.style.zoom = z; t.style.width = W / z + 'px'; t.style.height = H / z + 'px';
    if (sah) sah.style.width = sah.style.height = '0px';
    if (met) { // en uzun adımın metni de sığmalı
      met.style.minHeight = ''; const onceki = met.innerHTML; let en = 0; klvAdimlar(b).forEach(x => { met.innerHTML = klvMetin(x); en = Math.max(en, met.scrollHeight); }); met.innerHTML = onceki; met.style.minHeight = en + 'px';
    }
    const tas = [t, ...t.querySelectorAll('.kyanm,.kcevap,.ksoru,.ktuslar')].some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
    if (!tas) break;
  }
  if (sah) { const [bw, bh] = b.boy || KILAVUZ.boyut, c = 24, w = Math.min(kap.clientWidth, (kap.clientHeight - c) * bw / bh); sah.style.width = Math.floor(w) + 'px'; sah.style.height = Math.floor(w * bh / bw + c) + 'px'; }
}
function klvNavCiz() {
  const g = klvGorulen(), q = norm(KLV.ara || ''), V = klvVeri();
  const uy = b => !q || norm(b.ad + ' ' + (b.ozet || '') + ' ' + (b.giris || '') + ' ' + (b.adim || []).map(a => a.b + ' ' + a.t).join(' ')).includes(q);
  let grp = '', h = `<button class="${!KLV.bolum ? 'on' : ''}" onclick="klvGit(null)"><span class="ni">🏠</span><span class="nt">Giriş</span></button>`;
  V.filter(uy).forEach(b => {
    if (b.grup !== grp) { grp = b.grup; h += `<div class="ng">${esc(grp)}</div>`; }
    h += `<button class="${KLV.bolum === b.k ? 'on' : ''}" onclick="klvGit('${b.k}')"><span class="ni">${b.ik}</span><span class="nt">${esc(b.ad)}</span>${g.has(b.k) ? '<span class="nok" title="Okundu">✓</span>' : ''}</button>`;
  });
  if (q && !V.some(uy)) h += '<p class="nbos">Sonuç yok</p>';
  $('#klvNav').innerHTML = h;
}

/* ---------- giriş sayfası ---------- */
function klvSayilar() {
  const s = [];
  try { s.push([ILS.length, 'il']); s.push([ILCE.length, 'ilçe']); } catch (e) { }
  try { allLayers(); s.push([LAYERS.length, 'harita konusu']); } catch (e) { }
  try { s.push([Object.keys(OYUNLAR).length, 'oyun']); } catch (e) { }
  return s;
}
function klvAnaHTML() { return klvAnaIc() + imzaHTML(); }
function klvAnaIc() {
  const V = klvVeri(), res = ['basla', 'fiziki', 'konu', 'oyunda', 'sunum', 'kesit'].map(klvBul).filter(b => b && b.resim), g = klvGorulen();
  return `<div class="khero">
    <div class="khmetin"><div class="kover">Kullanım kılavuzu</div>
      <h1>Türkiye Atlası'nı <em>adım adım</em> keşfedin</h1>
      <p>Bir konu seçin; her adım resmiyle tek ekranda anlatılır. <b>“Uygulamada göster”</b> aynı adımları doğrudan atlasın üzerinde gösterir.</p>
      <div class="khbtn"><button class="klvbtn" onclick="klvTur('basla')">▶ 1 dakikalık tanıtım turu</button><button class="klvbtn ince" onclick="klvGit('basla')">📖 Baştan başla</button><button class="klvbtn ince kyz" onclick="klvYazdir()">🖨️ Yazdır</button></div>
      <div class="ksayac">${klvSayilar().map((x, i) => `<div style="--g:${i * 120}ms"><b data-say="${x[0]}">${x[0].toLocaleString('tr-TR')}</b><span>${x[1]}</span></div>`).join('')}</div>
    </div>
    <div class="khcihaz"><div class="kcer"><i></i><i></i><i></i><span>Türkiye Atlası</span></div><div class="kslayt">${res.map((b, i) => `<img src="${b.resim}" alt="${esc(b.ad)}" class="${i === 0 ? 'on' : ''}" data-ad="${esc(b.ad)}">`).join('')}<div class="kslad" id="klvSlAd">${res[0] ? esc(res[0].ad) : ''}</div></div></div>
  </div>
  <div class="kkartlar">${V.map((b, i) => `<button class="kkart" style="--g:${i * 25}ms" onclick="klvGit('${b.k}')" title="${esc(b.ozet || '')}"><span class="kki">${b.ik}</span><b>${esc(b.ad)}</b>${g.has(b.k) ? '<i title="Okundu">✓</i>' : ''}</button>`).join('')}</div>`;
}
function klvSlaytBasla() {
  // sayaç animasyonu
  if (!klvAzHareket()) document.querySelectorAll('#klvAna [data-say]').forEach(e => { const n = +e.dataset.say, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1100), v = Math.round(n * (1 - Math.pow(1 - p, 3))); e.textContent = v.toLocaleString('tr-TR'); if (p < 1 && document.contains(e)) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  let i = 0; KLV.slayt = setInterval(() => {
    const I = [...document.querySelectorAll('#klvAna .kslayt img')]; if (!I.length) { clearInterval(KLV.slayt); return; }
    I[i].classList.remove('on'); i = (i + 1) % I.length; I[i].classList.add('on'); const a = $('#klvSlAd'); if (a) { a.classList.remove('gir'); void a.offsetWidth; a.textContent = I[i].dataset.ad; a.classList.add('gir'); }
  }, 3600);
}

/* ---------- bölüm sayfası: animasyonlu sahne ---------- */
function klvBas(b, dugme) {
  const V = klvVeri(), i = V.indexOf(b);
  return `<div class="kvbas"><button class="kev" onclick="klvGit(null)" title="Kılavuz girişi" aria-label="Kılavuz girişi">🏠</button><span class="kbik">${b.ik}</span><div class="kbad"><div class="kover">Bölüm ${i + 1} / ${V.length} · ${esc(b.grup)}</div><h2>${esc(b.ad)}</h2></div>${dugme || ''}</div>`;
}
function klvMetin(a) { return `<div class="kmbas"><span class="kano">${a.n}</span><b>${esc(a.b)}</b></div><p>${esc(a.t)}</p>`; }
function klvBolumHTML(b) {
  const A = klvAdimlar(b), i = klvVeri().indexOf(b), V = klvVeri();
  return `${klvBas(b, `<div class="kbbtn"><button class="klvbtn" onclick="klvTur('${b.k}')" title="Kılavuzu kapatıp bu adımları atlasın üzerinde gösterir">✨ Uygulamada göster</button><button class="klvbtn ince ${KLV.yakin ? 'on' : ''}" id="klvYakin" onclick="klvYakinDegis()" title="Anlatılan yeri büyüt">🔍 Yakın plan</button></div>`)}
    <div class="kgovde"><div class="ksahnekap"><div class="ksahne" id="klvSahne">
      <div class="kcer"><i></i><i></i><i></i><span>Türkiye Atlası${b.h ? ' · #' + esc(b.h) : ''}</span></div>
      <div class="kvp">
        <div class="kzoom" id="klvZoom"><img src="${b.resim}" alt="${esc(b.ad)} ekran görüntüsü" draggable="false"><div class="kvurgu" id="klvVurgu"></div></div>
        <div class="kisaret">${A.map((a, j) => a.kutu ? `<button class="kis" data-j="${j}" onclick="klvAdim(${j})" aria-label="${a.n}. adım: ${esc(a.b)}">${a.n}</button>` : '').join('')}</div>
        <div class="kimlec" id="klvImlec"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 2.5l15 11.2-6.6 1.1 3.9 7.3-3.2 1.6-3.8-7.4-5.3 4.4z" fill="#fff" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="kdalga"></span></div>
      </div></div></div>
      <div class="kyanm"><div class="kmkart"><div class="kmet" id="klvMetin" aria-live="polite">${klvMetin(A[0])}</div><i class="kaserit" id="klvSerit"></i></div>
        <div class="kakont"><button onclick="klvIlerle(-1)" aria-label="Önceki adım">‹</button><button id="klvOy" onclick="klvOynaDegis()"></button><button class="ile" id="klvIle" onclick="klvIlerle(1)">İleri ›</button></div>
        <ol class="kadimlar">${A.map((a, j) => `<li data-j="${j}" onclick="klvAdim(${j})" title="${esc(a.b)}"><span class="kno">${a.n}</span><b>${esc(a.b)}</b></li>`).join('')}</ol></div></div>
    ${klvAltGezinti(V[i - 1], V[i + 1])}`;
}
function klvAltGezinti(o, s) {
  return `<div class="kgez">${o ? `<button onclick="klvGit('${o.k}')">← ${o.ik} <b>${esc(o.ad)}</b></button>` : '<span></span>'}${imzaHTML()}${s ? `<button class="sag" onclick="klvGit('${s.k}')"><b>${esc(s.ad)}</b> ${s.ik} →</button>` : `<button class="sag" onclick="klvGit(null)"><b>Kılavuz girişi</b> 🏠</button>`}</div>`;
}
function klvIlerle(d) {
  const b = klvBul(KLV.bolum); if (!b || b.ozel) return; const V = klvVeri(), i = V.indexOf(b), n = klvAdimlar(b).length, j = KLV.adim + d;
  if (j >= n) klvGit(V[i + 1] ? V[i + 1].k : null); else if (j < 0) { if (i) klvGit(V[i - 1].k); } else klvAdim(j);
}
function klvAdim(j, ilk) {
  const b = klvBul(KLV.bolum); if (!b || b.ozel) return;
  const A = klvAdimlar(b), n = A.length; j = Math.max(0, Math.min(n - 1, j)); KLV.adim = j;
  const a = A[j], k = a.kutu, Z = $('#klvZoom'), Vu = $('#klvVurgu'), Im = $('#klvImlec'), M = $('#klvMetin'), sure = klvSure(a), son = j === n - 1;
  if (!Z) return;
  // yakın plan: anlatılan alanı sahnenin ortasına getir
  let s = 1, tx = 0, ty = 0;
  if (k) {
    const w = k[2] / 100, h = k[3] / 100, cx = (k[0] + k[2] / 2) / 100, cy = (k[1] + k[3] / 2) / 100;
    if (KLV.yakin) s = Math.max(1, Math.min(2.2, .62 / Math.max(w, h)));
    tx = Math.min(0, Math.max(1 - s, .5 - cx * s)); ty = Math.min(0, Math.max(1 - s, .5 - cy * s));
    Vu.style.cssText = `left:${k[0]}%;top:${k[1]}%;width:${k[2]}%;height:${k[3]}%;opacity:1;--s:${s}`;
    Im.style.left = Math.min(96, (tx + cx * s) * 100) + '%'; Im.style.top = Math.min(94, (ty + cy * s) * 100) + '%'; Im.style.opacity = 1;
  } else { Vu.style.opacity = 0; Im.style.opacity = 0; }
  Z.style.transform = `translate(${tx * 100}%,${ty * 100}%) scale(${s})`;
  document.querySelectorAll('#klvSahne .kis').forEach(e => {
    const q = A[+e.dataset.j].kutu; e.classList.toggle('on', +e.dataset.j === j);
    e.style.left = Math.max(2.5, (tx + (q[0] / 100) * s) * 100) + '%'; e.style.top = Math.max(3.5, (ty + (q[1] / 100) * s) * 100) + '%';
    e.style.visibility = !k || +e.dataset.j === j || !KLV.yakin ? '' : 'hidden'; // yakın planda yalnız anlatılan işaret kalır
  });
  Im.classList.remove('tik'); clearTimeout(klvAdim.t); if (k) klvAdim.t = setTimeout(() => Im.classList.add('tik'), ilk ? 300 : 950);
  M.innerHTML = klvMetin(a); M.classList.remove('gir'); void M.offsetWidth; M.classList.add('gir');
  const S = $('#klvSerit'); S.style.animation = 'none'; void S.offsetWidth; S.style.animation = KLV.oyna && !son ? `klvSerit ${sure}ms linear both` : 'none';
  const oy = $('#klvOy'); oy.textContent = KLV.oyna ? '❚❚' : '▶'; oy.setAttribute('aria-label', KLV.oyna ? 'Duraklat' : 'Oynat');
  $('#klvIle').textContent = son ? 'Sonraki bölüm ›' : 'İleri ›';
  document.querySelectorAll('.kadimlar li').forEach(e => { e.classList.toggle('on', +e.dataset.j === j); e.classList.toggle('gec', +e.dataset.j < j); });
  klvDur(1); if (KLV.oyna && !son) KLV.zaman = setTimeout(() => { if (KLV.oyna && $('#klvZoom')) klvAdim(KLV.adim + 1); }, sure);
}
function klvDur(imlecKalsin) { clearTimeout(KLV.zaman); if (!imlecKalsin) clearTimeout(klvAdim.t); }
function klvOynaDegis() { KLV.oyna = !KLV.oyna; const b = klvBul(KLV.bolum); klvAdim(KLV.oyna && b && KLV.adim === klvAdimlar(b).length - 1 ? 0 : KLV.adim); }
function klvYakinDegis() { KLV.yakin = !KLV.yakin; const y = $('#klvYakin'); if (y) y.classList.toggle('on', KLV.yakin); klvAdim(KLV.adim); }

/* ---------- özel bölümler ---------- */
const KLV_TUS = [ // [tuşlar, ayraç, başlık, açıklama]
  [['Tab'], '', 'İller arasında gezin', 'Haritaya odaklanıp Tab ile bir ilden diğerine geçin (Shift + Tab geri gider).'],
  [['Enter', 'Boşluk'], 'ya da', 'Seçili ili açın', 'Üzerinde bulunduğunuz il ya da ilçenin sayfası açılır.'],
  [['←', '↑', '→', '↓'], '', 'Komşuya geçin', 'Ok tuşları o yöndeki komşu il ya da ilçeye gider.'],
  [['+', '−'], '', 'Yakınlaşın', 'Haritayı büyütür ya da küçültür.'],
  [['↑', '↓', 'Enter'], '', 'Arama sonuçları', 'Arama kutusunda sonuçlar arasında gezinip seçin.'],
  [['Esc'], '', 'Kapatın', 'Sunum modundan, arama listesinden ve bu kılavuzdan çıkar.'],
  [['F1'], '', 'Kılavuz', 'Bu kılavuzu açar. Arama kutusu dışındayken ? tuşu da çalışır.']
];
function klvKlavyeHTML(b) {
  const i = klvVeri().indexOf(b), kart = (kap, bs, t, j) => `<div class="ktus" style="--g:${j * 60}ms"><div class="kkap">${kap}</div><div><b>${bs}</b><p>${t}</p></div></div>`;
  return `${klvBas(b)}<div class="ktuslar">${KLV_TUS.map((t, j) => kart(t[0].map((x, n) => `<kbd style="--d:${(j * 0.35 + n * 0.22).toFixed(2)}s">${x}</kbd>`).join(t[1] ? `<span>${t[1]}</span>` : ''), t[2], t[3], j)).join('')}${kart('<span class="kfi">👆</span>', 'Fare ve dokunma', 'Tekerlek ya da iki parmak yakınlaştırır; sürükleyince harita kayar. Bir ile dokunmak onu seçer.', 7)}</div>
    ${klvAltGezinti(klvVeri()[i - 1], klvVeri()[i + 1])}`;
}
const KLV_SSS = [
  ['İnternet gerekir mi?', 'Harita, konular, oyunlar ve çalışma kâğıtları internetsiz çalışır. Android uygulaması ilk kurulumdan sonra, site ise bir kez açıldıktan sonra internetsiz de kullanılabilir. <b>Canlı yarışma</b> ve köy aramasındaki “internette ara” seçeneği internet ister.'],
  ['Telefonda nasıl kullanırım?', 'Android telefon ve tablette <b>Türkiye Atlası uygulamasını</b> kurabilir ya da siteyi tarayıcıda açabilirsiniz. iPhone ve iPad’de Safari ile siteyi açın. Atlas telefonda <b>yatay</b> çalışır.'],
  ['Güncel sürüm bende mi?', '<b>Öğretmen › Ayarlar › Sürüm</b> bölümünde tarih ve saat yazar. Site kendiliğinden yenilenir. Android uygulaması internete bağlanınca yeni sürümü indirir ve “Şimdi aç” düğmesini gösterir.'],
  ['Akıllı tahtada yavaş çalışıyor.', '<b>Öğretmen › Ayarlar</b> bölümünden <b>Hafif mod</b>u açın. Animasyonlar kapanır, harita daha hızlı çizilir.'],
  ['Harita parmakla kayıyor.', 'Haritanın köşesindeki <b>🔒 kilit</b> düğmesine dokunun. Harita sabitlenir; + ve − düğmeleri çalışmayı sürdürür. Yeniden dokununca kilit açılır.'],
  ['Haritayı nasıl yazdırırım?', 'Araç çubuğundaki <b>⬇️ İndir</b> düğmesinden renkli, isimli, dilsiz ya da sınır haritasını indirin veya <b>Yazdır</b>ı seçin. Harita sayfaya kendiliğinden sığar.'],
  ['Öğrencilerle nasıl paylaşırım?', '<b>🔗 Bağlantı</b> düğmesi açık görünümün adresini kopyalar. <b>Öğretmen › Karekod</b> aynı adresi karekoda çevirir; öğrenci telefonuyla okutunca aynı harita açılır.'],
  ['Canlı yarışma açılmıyor.', 'Tahtanın ve telefonların internete bağlı olduğundan emin olun. Okul ağı izin vermiyorsa tahtayı telefonunuzun internetine bağlayıp yeniden deneyin.'],
  ['İngilizce kullanabilir miyim?', 'Evet. <b>Öğretmen › Ayarlar › Dil</b> bölümünden English seçin. Yer adları Türkçe kalır.'],
  ['Veriler nereden geliyor?', 'Sınırlar ve nüfus: TÜİK, HGM · iklim: MGM · tarım: TÜİK · yükselti: SRTM/GMTED · köyler: OpenStreetMap · komşu ülkeler: Natural Earth.']
];
function klvSssHTML(b) {
  return `${klvBas(b)}<div class="ksss"><div class="ksoru">${KLV_SSS.map((s, j) => `<button class="${j ? '' : 'on'}" onclick="klvSoru(${j})">${s[0]}</button>`).join('')}</div>
    <div class="kcevap" id="klvCevap" aria-live="polite"><h3>${KLV_SSS[0][0]}</h3><p>${KLV_SSS[0][1]}</p></div></div>${klvAltGezinti(klvVeri()[klvVeri().indexOf(b) - 1], null)}`;
}
function klvSoru(j) {
  document.querySelectorAll('.ksoru button').forEach((e, i) => e.classList.toggle('on', i === j));
  const c = $('#klvCevap'); c.innerHTML = `<h3>${KLV_SSS[j][0]}</h3><p>${KLV_SSS[j][1]}</p>`; c.classList.remove('gir'); void c.offsetWidth; c.classList.add('gir');
}

/* ---------- uygulamada göster: spot ışıklı tur ---------- */
const TUR = { b: null, A: [], i: 0, iz: null, no: 0 };
const klvIkiPanel = () => { const k = $('#kpanel'); return !!k && k.offsetWidth > 2; }; // telefonda katman ve konu listesi sağdaki panelin içindedir
function klvOge(a) {
  const S = Array.isArray(a.s) ? a.s : [a.s]; const E = [];
  const tek = !klvIkiPanel();
  S.forEach(s => { if (tek) s = s.replace('#kpanel', '#panel'); let L = [...document.querySelectorAll(s)]; if (a.m) L = L.filter(e => e.textContent.includes(a.m)); const e = L.find(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }); if (e) E.push(e); });
  return E;
}
function klvTur(k) {
  const b = klvBul(k); if (!b || b.ozel) return;
  kilavuzKapat(); klvKarsilandi(); klvTurKapat();
  if (SN.acik && k !== 'sunum') sunumKapat();
  if (b.k === 'sunum' && SN.acik) sunumKapat();
  const hedef = b.h || '', simdi = decodeURIComponent(location.hash.slice(1));
  if (hedef !== simdi) go(hedef);
  const no = ++TUR.no, t0 = Date.now(), ilk = b.adim.find(a => !/sunumBar|#sres|#kesit|#ksOy|\.dd/.test([].concat(a.s).join(' ')));
  const bekle = () => {
    if (no !== TUR.no) return;
    if (ilk && !klvOge(ilk).length && Date.now() - t0 < 7000) { setTimeout(bekle, 150); return; }
    setTimeout(() => {
      if (no !== TUR.no) return;
      try { if (b.kur) new Function(b.kur)(); } catch (e) { }
      setTimeout(() => {
        if (no !== TUR.no) return;
        TUR.b = b; TUR.A = b.adim.filter(a => klvOge(a).length || (a.tel && !klvIkiPanel())); TUR.i = 0;
        if (!TUR.A.length) { TUR.b = null; kilavuzAc(b.k); toast('Bu ekran boyutunda resimli anlatım gösteriliyor.'); return; }
        klvTurCiz();
      }, b.kur ? 700 : 250);
    }, 350);
  };
  bekle();
}
function klvTurCiz() {
  let o = $('#klvTur');
  if (!o) {
    o = document.createElement('div'); o.id = 'klvTur'; o.className = 'ktur';
    o.innerHTML = '<div class="ktperde"></div><div class="ktisik" id="ktIsik"></div><div class="ktkart" id="ktKart" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(o);
    o.addEventListener('click', e => e.stopPropagation());
    o.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); }); // odak uygulamada kalsın (ör. arama listesi kapanmasın)
    o.addEventListener('pointerdown', e => e.stopPropagation());
    addEventListener('resize', klvTurYer);
    TUR.iz = setInterval(klvTurYer, 350);
    requestAnimationFrame(() => o.classList.add('acik'));
  }
  const a = TUR.A[TUR.i], n = TUR.A.length, son = TUR.i === n - 1;
  if (a.tel && !klvIkiPanel() && S.ptab !== a.tel) { S.ptab = a.tel; panel(); }
  klvOge(a).forEach((e, j) => { if (!j) try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) { } });
  $('#ktKart').innerHTML = `<div class="ktust"><span class="ktno">${TUR.b.ik} ${esc(TUR.b.ad)}</span><button class="ktx" onclick="klvTurKapat()" aria-label="Turu kapat">✕</button></div>
    <div class="ktbas"><span>${TUR.i + 1}</span><b>${esc(a.b)}</b></div><p>${esc(a.t)}</p>
    <div class="ktalt"><div class="ktnok">${TUR.A.map((x, j) => `<i class="${j === TUR.i ? 'on' : j < TUR.i ? 'gec' : ''}"></i>`).join('')}</div>
      ${TUR.i ? '<button class="klvbtn ince kk" onclick="klvTurGit(-1)">Geri</button>' : ''}<button class="klvbtn kk" onclick="${son ? 'klvTurKapat(true)' : 'klvTurGit(1)'}">${son ? 'Bitir ✓' : 'İleri →'}</button></div>
    ${son ? `<button class="ktkil" onclick="klvTurKapat();kilavuzAc('${TUR.b.k}')">📖 Bu konuyu kılavuzda resimli oku</button>` : ''}`;
  const k = $('#ktKart'); k.classList.remove('gir'); void k.offsetWidth; k.classList.add('gir');
  klvTurYer();
}
// eski Chrome, küçültülmüş (zoom) kapların içindeki öğenin yerini kabın kendi ölçüsüyle verir; ekrandaki gerçek yere çevrilir
function gercekKutu(e) {
  const r = e.getBoundingClientRect(); if (gercekKutu.yeni === undefined) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:10px;zoom:.5'; document.body.appendChild(d); gercekKutu.yeni = d.getBoundingClientRect().width < 75; d.remove(); }
  if (gercekKutu.yeni) return r; let z = 1; for (let u = e; u && u !== document.documentElement; u = u.parentElement) z *= +getComputedStyle(u).zoom || 1;
  return { left: r.left * z, top: r.top * z, right: r.right * z, bottom: r.bottom * z };
}
function klvTurYer() {
  if (!TUR.b || !$('#klvTur')) return;
  const E = klvOge(TUR.A[TUR.i]); if (!E.length) return;
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  E.forEach(e => { const r = gercekKutu(e); x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom); });
  const p = 6, vw = innerWidth, vh = innerHeight;
  x1 = Math.max(4, x1 - p); y1 = Math.max(4, y1 - p); x2 = Math.min(vw - 4, x2 + p); y2 = Math.min(vh - 4, y2 + p);
  const I = $('#ktIsik'); I.style.cssText = `left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${y2 - y1}px`;
  const K = $('#ktKart'), kw = K.offsetWidth, kh = K.offsetHeight, g = 14;
  let l, t;
  if (vh - y2 > kh + g * 2) { t = y2 + g; l = (x1 + x2) / 2 - kw / 2; K.dataset.ok = 'ust'; }
  else if (y1 > kh + g * 2) { t = y1 - kh - g; l = (x1 + x2) / 2 - kw / 2; K.dataset.ok = 'alt'; }
  else if (vw - x2 > kw + g * 2) { l = x2 + g; t = (y1 + y2) / 2 - kh / 2; K.dataset.ok = 'sol'; }
  else if (x1 > kw + g * 2) { l = x1 - kw - g; t = (y1 + y2) / 2 - kh / 2; K.dataset.ok = 'sag'; }
  else { l = vw / 2 - kw / 2; t = vh - kh - 16; K.dataset.ok = ''; }
  l = Math.max(10, Math.min(vw - kw - 10, l)); t = Math.max(10, Math.min(vh - kh - 10, t));
  K.style.left = l + 'px'; K.style.top = t + 'px';
  K.style.setProperty('--ok', Math.max(18, Math.min(kw - 18, (x1 + x2) / 2 - l)) + 'px');
  K.style.setProperty('--oky', Math.max(18, Math.min(kh - 18, (y1 + y2) / 2 - t)) + 'px');
}
function klvTurGit(d) { TUR.i = Math.max(0, Math.min(TUR.A.length - 1, TUR.i + d)); klvTurCiz(); }
function klvTurKapat(bitti) {
  if (!bitti) TUR.no++;
  const o = $('#klvTur'); clearInterval(TUR.iz); removeEventListener('resize', klvTurYer);
  if (o) { o.classList.remove('acik'); setTimeout(() => o.remove(), 250); }
  if (bitti && TUR.b) { klvGorulduYaz(TUR.b.k); toast(TUR.b.k === 'basla' ? 'Tur bitti! Diğer konular için ❓ Kılavuz düğmesine basın.' : 'Tur bitti.'); }
  if (TUR.b) { // turun açtığı arama, menü ve odak geride kalmasın
    if (TUR.b.k === 'arama') { const q = $('#q'), r = $('#sres'); q.value = ''; if (r) r.style.display = 'none'; }
    if (TUR.b.k === 'mesafe' && OLC.acik) olcKapat();
    $('#dlMenu').classList.remove('open'); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }
  TUR.b = null;
}

/* ---------- yazdırılabilir kılavuz ---------- */
function klvYazdir() {
  const taban = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  const V = klvVeri();
  const bol = V.map((b, i) => {
    if (b.ozel === 'klavye') return `<section><h2>${b.ik} ${i + 1}. ${esc(b.ad)}</h2><table>${KLV_TUS.map(t => `<tr><td>${t[0].map(x => `<kbd>${x}</kbd>`).join(t[1] ? ' ' + t[1] + ' ' : ' ')}</td><td><b>${t[2]}</b> — ${t[3]}</td></tr>`).join('')}</table></section>`;
    if (b.ozel === 'sss') return `<section><h2>${b.ik} ${i + 1}. ${esc(b.ad)}</h2>${KLV_SSS.map(s => `<h4>${s[0]}</h4><p>${s[1]}</p>`).join('')}</section>`;
    return `<section><h2>${b.ik} ${i + 1}. ${esc(b.ad)}</h2><p class="g">${esc(b.giris)}</p>
      <div class="res"><img src="${taban + b.resim}">${b.adim.map((a, j) => a.kutu ? `<i style="left:${a.kutu[0]}%;top:${a.kutu[1]}%;width:${a.kutu[2]}%;height:${a.kutu[3]}%"></i><span style="left:${a.kutu[0]}%;top:${a.kutu[1]}%">${j + 1}</span>` : '').join('')}</div>
      <ol>${b.adim.map(a => `<li><b>${esc(a.b)}:</b> ${esc(a.t)}</li>`).join('')}</ol>${b.ipucu ? `<p class="ip">💡 ${esc(b.ipucu)}</p>` : ''}</section>`;
  }).join('');
  sayfaAc(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Türkiye Atlası — Kullanım Kılavuzu</title><style>
    @page{size:A4;margin:14mm}body{font-family:"Segoe UI",system-ui,Arial,sans-serif;color:#0f172a;font-size:11pt;line-height:1.45;margin:0 auto;max-width:180mm}
    .kap{text-align:center;padding:40mm 0 20mm;page-break-after:always}.kap .d{width:22mm;height:22mm;border-radius:6mm;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-weight:800;font-size:24pt;display:grid;place-items:center;margin:0 auto 8mm}
    .kap h1{font-size:30pt;margin:0}.kap p{color:#5b6779;font-size:13pt}.ic li{margin:2mm 0}
    section{page-break-before:always}h2{font-size:18pt;border-bottom:2px solid #c62828;padding-bottom:2mm}.g{color:#334155}
    .res{position:relative;border:1px solid #cbd5e1;border-radius:3mm;overflow:hidden;margin:4mm 0}.res img{display:block;width:100%}
    .res i{position:absolute;border:2.5px solid #f59e0b;border-radius:6px;box-shadow:0 0 0 2px rgba(255,255,255,.7)}
    .res span{position:absolute;transform:translate(-45%,-45%);width:20px;height:20px;border-radius:50%;background:#c62828;color:#fff;font-weight:800;font-size:10pt;display:grid;place-items:center;border:2px solid #fff}
    ol li{margin:1.5mm 0}.ip{background:#fffbeb;border:1px solid #fde68a;border-radius:3mm;padding:3mm}
    kbd{border:1px solid #94a3b8;border-bottom-width:3px;border-radius:5px;padding:1px 6px;font-family:inherit;background:#f8fafc}table td{padding:2mm;vertical-align:top;border-bottom:1px solid #e2e8f0}h4{margin:5mm 0 1mm}
    *{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>
    <div class="kap"><div class="d">TR</div><h1>Türkiye Atlası</h1><p>Kullanım Kılavuzu</p><p style="margin-top:8mm"><img src="${taban}img/imza.webp" alt="İsa Yalçın" style="height:30mm"><br><b>İsa YALÇIN</b> tarafından hazırlanmıştır</p><ol class="ic" style="text-align:left;display:inline-block;margin-top:14mm">${V.map(b => `<li>${b.ik} ${esc(b.ad)}</li>`).join('')}</ol></div>${bol}
    <script>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(()=>print(),300))<\/script></body></html>`, 'Kullanım kılavuzu');
}

/* ---------- ilk ziyaret karşılama kartı ---------- */
function klvKarsila() {
  try { if (localStorage.getItem('tatlas_kilavuz_gordu')) return; } catch (e) { return; }
  if (document.documentElement.classList.contains('ogrenci') || /[?&](katil|kilavuz)=/.test(location.search) || !window.KILAVUZ) return;
  const d = document.createElement('div'); d.id = 'klvHos'; d.className = 'klvhos'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Hoş geldiniz');
  d.innerHTML = `<button class="ktx" onclick="klvKarsilandi()" aria-label="Kapat">✕</button><div class="khel">👋</div><b>Türkiye Atlası'na hoş geldiniz!</b><p>Ekranı bir dakikada tanıtalım mı? Resimli kılavuza da istediğiniz an <b>❓ Kılavuz</b> düğmesinden ulaşabilirsiniz.</p>
    <div class="khb"><button class="klvbtn" onclick="klvTur('basla')">▶ Tanıtım turu</button><button class="klvbtn ince" onclick="kilavuzAc()">📖 Kılavuz</button><button class="klvbtn bos" onclick="klvKarsilandi()">Daha sonra</button></div>`;
  document.body.appendChild(d); $('#map').addEventListener('pointerdown', () => { if ($('#klvHos')) klvKarsilandi(); }, { once: true });
  if (document.documentElement.classList.contains('telefon')) setTimeout(() => { const h = $('#klvHos'); if (h && !document.documentElement.classList.contains('dikey')) h.remove(); }, 9000); // küçük ekranda haritayı kapatmasın
}

/* ---------- klavye ---------- */
document.addEventListener('keydown', e => {
  const yaz = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.nodeName || '')) || e.target.isContentEditable;
  if ($('#klvTur')) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); klvTurKapat(); }
    else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !/BUTTON/.test(e.target.nodeName))) { e.preventDefault(); TUR.i < TUR.A.length - 1 ? klvTurGit(1) : klvTurKapat(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); klvTurGit(-1); }
    return;
  }
  if ($('#kilavuz.acik')) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kilavuzKapat(); return; }
    if (yaz) return;
    if (KLV.bolum && !klvBul(KLV.bolum).ozel && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); klvIlerle(e.key === 'ArrowRight' ? 1 : -1); }
    if (e.key === ' ' && KLV.bolum && !klvBul(KLV.bolum).ozel && !/BUTTON|SUMMARY/.test(e.target.nodeName)) { e.preventDefault(); klvOynaDegis(); }
    return;
  }
  if (e.key === 'F1' || (e.key === '?' && !yaz)) { e.preventDefault(); kilavuzAc(); }
}, true);

/* açılış: ?kilavuz=1 / ?kilavuz=bolum ya da #kilavuz/bolum adresi kılavuzu açar */
(() => {
  const q = location.search.match(/[?&]kilavuz=([\w-]*)/), h = location.hash.match(/^#kilavuz\/?([\w-]*)/);
  if (q || h) { const k = (q && q[1]) || (h && h[1]); if (h) history.replaceState(null, '', location.pathname + location.search); setTimeout(() => kilavuzAc(k && k !== '1' ? k : null), 400); }
  else setTimeout(klvKarsila, 1600);
})();
