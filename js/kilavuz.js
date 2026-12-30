/* ================= KULLANIM KILAVUZU =================
   Resimli ve animasyonlu kılavuz (❓ Kılavuz düğmesi, F1), uygulama içinde spot ışıklı tanıtım turu ve ilk ziyarette karşılama kartı.
   İçerik: data/kilavuz.js (araclar/kilavuz_icerik.json + araclar/kilavuz_resim.py ile üretilir). */
const KLV = { bolum: null, adim: 0, oyna: true, yakin: true, zaman: null, slayt: null, ara: '' };
const KLV_SURE = 4600;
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
  }
  document.body.classList.add('klvacik');
  requestAnimationFrame(() => o.classList.add('acik'));
  klvGit(k && klvBul(k) ? k : null);
}
function kilavuzKapat() {
  const o = $('#kilavuz'); if (!o) return;
  klvDur(); clearInterval(KLV.slayt); o.classList.remove('acik'); document.body.classList.remove('klvacik');
  setTimeout(() => { if (!o.classList.contains('acik')) o.remove(); }, 260);
}
function klvGit(k) {
  klvDur(); clearInterval(KLV.slayt);
  KLV.bolum = k; KLV.adim = 0;
  const a = $('#klvAna'); a.scrollTop = 0;
  if (!k) a.innerHTML = klvAnaHTML(); else { const b = klvBul(k); a.innerHTML = b.ozel === 'klavye' ? klvKlavyeHTML(b) : b.ozel === 'sss' ? klvSssHTML(b) : klvBolumHTML(b); klvGorulduYaz(k); }
  a.classList.remove('gir'); void a.offsetWidth; a.classList.add('gir');
  klvNavCiz();
  if (!k) klvSlaytBasla();
  else if (!klvBul(k).ozel) { const img = a.querySelector('.kvp img'); const bas = () => { klvAdim(0, true); if (KLV.oyna) klvOyna(); }; if (img.complete) bas(); else img.onload = bas; }
  if (darMi()) { const n = $('#klvNav .on'); if (n) n.scrollIntoView({ inline: 'center', block: 'nearest' }); }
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
  const V = klvVeri(), res = ['basla', 'fiziki', 'konu', 'oyunda', 'sunum', 'kesit'].map(klvBul).filter(b => b && b.resim);
  const sy = klvSayilar();
  const gruplar = [...new Set(V.map(b => b.grup))];
  return `<div class="khero">
    <div class="khmetin">
      <div class="kover">Kullanım kılavuzu</div>
      <h1>Türkiye Atlası'nı<br><em>adım adım</em> keşfedin</h1>
      <p>Haritada gezinmeyi, siyasi ve fiziki haritayı, konuları, sınıf oyunlarını ve öğretmen araçlarını resimli, hareketli anlatımlarla öğrenin. Her bölümden <b>“Uygulamada göster”</b> ile doğrudan ekranın üzerinde tura çıkabilirsiniz.</p>
      <div class="khbtn"><button class="klvbtn" onclick="klvTur('basla')">▶ 1 dakikalık tanıtım turu</button><button class="klvbtn ince" onclick="klvGit('basla')">📖 Kılavuzu okumaya başla</button></div>
      <div class="ksayac">${sy.map((x, i) => `<div style="--g:${i * 120}ms"><b data-say="${x[0]}">${x[0].toLocaleString('tr-TR')}</b><span>${x[1]}</span></div>`).join('')}</div>
    </div>
    <div class="khcihaz"><div class="kcer"><i></i><i></i><i></i><span>Türkiye Atlası</span></div><div class="kslayt">${res.map((b, i) => `<img src="${b.resim}" alt="${esc(b.ad)}" class="${i === 0 ? 'on' : ''}" data-ad="${esc(b.ad)}">`).join('')}<div class="kslad" id="klvSlAd">${res[0] ? esc(res[0].ad) : ''}</div></div>
      <div class="kyuz y1">🗺️ Siyasi</div><div class="kyuz y2">⛰️ Fiziki</div><div class="kyuz y3">🎯 Oyun</div></div>
  </div>
  ${gruplar.map(g => `<h3 class="kgbas">${esc(g)}</h3><div class="kkartlar">${V.filter(b => b.grup === g).map((b, i) => `<button class="kkart" style="--g:${i * 60}ms" onclick="klvGit('${b.k}')"><span class="kki">${b.ik}</span><b>${esc(b.ad)}</b><small>${esc(b.ozet || '')}</small><span class="kkok">→</span></button>`).join('')}</div>`).join('')}
  <div class="kalt">Kılavuzu istediğiniz an sağ üstteki <b>❓ Kılavuz</b> düğmesiyle ya da <kbd>F1</kbd> tuşuyla açabilirsiniz.</div>`;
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
function klvBolumHTML(b) {
  const V = klvVeri().filter(x => !x.ozel), i = klvVeri().indexOf(b), N = klvVeri().length;
  const onceki = klvVeri()[i - 1], sonraki = klvVeri()[i + 1];
  const [bw, bh] = b.boy || KILAVUZ.boyut;
  return `<div class="kbolbas"><div class="kover">Bölüm ${i + 1} / ${N} · ${esc(b.grup)}</div><h2><span>${b.ik}</span>${esc(b.ad)}</h2><p>${esc(b.giris)}</p>
      <div class="kbbtn"><button class="klvbtn" onclick="klvTur('${b.k}')" title="Kılavuzu kapatıp bu adımları ekranın üzerinde gösterir">✨ Uygulamada göster</button>
      <button class="klvbtn ince ${KLV.yakin ? 'on' : ''}" id="klvYakin" onclick="klvYakinDegis()" title="Anlatılan yeri büyüt">🔍 Yakın plan</button></div></div>
    <div class="ksahne" id="klvSahne">
      <div class="kcer"><i></i><i></i><i></i><span>Türkiye Atlası${b.h ? ' · #' + esc(b.h) : ''}</span></div>
      <div class="kvp" style="aspect-ratio:${bw}/${bh};max-width:calc(64vh * ${(bw / bh).toFixed(4)})">
        <div class="kzoom" id="klvZoom"><img src="${b.resim}" alt="${esc(b.ad)} ekran görüntüsü" draggable="false"><div class="kvurgu" id="klvVurgu"></div></div>
        <div class="kisaret">${b.adim.map((a, j) => a.kutu ? `<button class="kis" data-j="${j}" onclick="klvAdim(${j})" aria-label="${j + 1}. adım: ${esc(a.b)}">${j + 1}</button>` : '').join('')}</div>
        <div class="kimlec" id="klvImlec"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 2.5l15 11.2-6.6 1.1 3.9 7.3-3.2 1.6-3.8-7.4-5.3 4.4z" fill="#fff" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="kdalga"></span></div>
      </div>
      <div class="kaltyazi" id="klvAlt"></div>
    </div>
    <ol class="kadimlar">${b.adim.map((a, j) => `<li data-j="${j}" onclick="klvAdim(${j})"><span class="kno">${j + 1}</span><div><b>${esc(a.b)}</b><p>${esc(a.t)}</p></div><i class="kilerle"></i></li>`).join('')}</ol>
    ${b.ipucu ? `<div class="kipucu"><span>💡</span><p>${esc(b.ipucu)}</p></div>` : ''}
    ${klvAltGezinti(onceki, sonraki)}`;
}
function klvAltGezinti(o, s) {
  return `<div class="kgez">${o ? `<button onclick="klvGit('${o.k}')"><small>← Önceki</small><b>${o.ik} ${esc(o.ad)}</b></button>` : '<span></span>'}${s ? `<button class="sag" onclick="klvGit('${s.k}')"><small>Sonraki →</small><b>${s.ik} ${esc(s.ad)}</b></button>` : `<button class="sag" onclick="klvGit(null)"><small>Bitti 🎉</small><b>🏠 Kılavuz girişine dön</b></button>`}</div>`;
}
function klvAdim(j, ilk) {
  const b = klvBul(KLV.bolum); if (!b || b.ozel) return;
  const n = b.adim.length; j = (j + n) % n; KLV.adim = j;
  const a = b.adim[j], k = a.kutu, Z = $('#klvZoom'), Vu = $('#klvVurgu'), Im = $('#klvImlec'), Al = $('#klvAlt');
  if (!Z) return;
  // yakın plan: anlatılan alanı sahnenin ortasına getir
  let s = 1, tx = 0, ty = 0;
  if (k) {
    const w = k[2] / 100, h = k[3] / 100, cx = (k[0] + k[2] / 2) / 100, cy = (k[1] + k[3] / 2) / 100;
    if (KLV.yakin) s = Math.max(1, Math.min(2.1, .55 / Math.max(w, h * 1.1)));
    tx = Math.min(0, Math.max(1 - s, .5 - cx * s)); ty = Math.min(0, Math.max(1 - s, .5 - cy * s));
    Vu.style.cssText = `left:${k[0]}%;top:${k[1]}%;width:${k[2]}%;height:${k[3]}%;opacity:1;--s:${s}`;
    const ex = (tx + cx * s) * 100, ey = (ty + cy * s) * 100;
    Im.style.left = Math.min(96, ex) + '%'; Im.style.top = Math.min(94, ey) + '%'; Im.style.opacity = 1;
    Al.classList.toggle('ust', ey > 58);
  } else { Vu.style.opacity = 0; Im.style.opacity = 0; Al.classList.remove('ust'); }
  Z.style.transform = `translate(${tx * 100}%,${ty * 100}%) scale(${s})`;
  document.querySelectorAll('#klvSahne .kis').forEach(e => {
    const q = b.adim[+e.dataset.j].kutu; e.classList.toggle('on', +e.dataset.j === j);
    e.style.left = (tx + (q[0] / 100) * s) * 100 + '%'; e.style.top = (ty + (q[1] / 100) * s) * 100 + '%';
  });
  Im.classList.remove('tik'); clearTimeout(klvAdim.t); if (k) klvAdim.t = setTimeout(() => Im.classList.add('tik'), ilk ? 300 : 950);
  Al.innerHTML = `<span class="kano">${j + 1}</span><div class="kametin"><b>${esc(a.b)}</b><p>${esc(a.t)}</p></div>
    <div class="kakont"><button onclick="klvAdim(KLV.adim-1)" aria-label="Önceki adım">‹</button><button onclick="klvOynaDegis()" aria-label="${KLV.oyna ? 'Duraklat' : 'Oynat'}">${KLV.oyna ? '❚❚' : '▶'}</button><button onclick="klvAdim(KLV.adim+1)" aria-label="Sonraki adım">›</button></div>
    <i class="kaserit" style="animation-duration:${KLV_SURE}ms;${KLV.oyna ? '' : 'animation-play-state:paused'}"></i>`;
  Al.classList.remove('gir'); void Al.offsetWidth; Al.classList.add('gir');
  document.querySelectorAll('.kadimlar li').forEach(e => { const on = +e.dataset.j === j; e.classList.toggle('on', on); const i = e.querySelector('.kilerle'); i.style.animationDuration = KLV_SURE + 'ms'; i.style.animationPlayState = KLV.oyna ? 'running' : 'paused'; });
  if (KLV.oyna) klvOyna();
}
function klvOyna() { clearTimeout(KLV.zaman); KLV.zaman = setTimeout(() => { if (KLV.oyna && $('#klvZoom')) klvAdim(KLV.adim + 1); }, KLV_SURE); }
function klvDur() { clearTimeout(KLV.zaman); clearTimeout(klvAdim.t); }
function klvOynaDegis() { KLV.oyna = !KLV.oyna; if (!KLV.oyna) klvDur(); klvAdim(KLV.adim); }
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
  const i = klvVeri().indexOf(b);
  return `<div class="kbolbas"><div class="kover">Bölüm ${i + 1} / ${klvVeri().length} · ${esc(b.grup)}</div><h2><span>${b.ik}</span>${esc(b.ad)}</h2><p>${esc(b.giris)} Akıllı tahtada ve erişilebilirlik açısından da kullanışlıdır.</p></div>
    <div class="ktuslar">${KLV_TUS.map((t, j) => `<div class="ktus" style="--g:${j * 90}ms"><div class="kkap">${t[0].map((x, n) => `<kbd style="--d:${(j * 0.35 + n * 0.22).toFixed(2)}s">${x}</kbd>`).join(t[1] ? `<span>${t[1]}</span>` : '')}</div><div><b>${t[2]}</b><p>${t[3]}</p></div></div>`).join('')}</div>
    <div class="kfare"><div class="kfi">🖱️</div><div><b>Fare ve dokunmatik ekran</b><p>Tekerlek yakınlaştırır, sürüklemek haritayı kaydırır. Dokunmatik ekranda iki parmakla büyütüp tek parmakla kaydırın; bir ile dokunmak onu seçer.</p></div></div>
    ${klvAltGezinti(klvVeri()[i - 1], klvVeri()[i + 1])}`;
}
const KLV_SSS = [
  ['İnternet bağlantısı gerekir mi?', 'Hayır. Bilgisayarda <b>index.html</b> dosyasını çift tıklayarak açtığınızda internetsiz çalışır. Yalnızca köy aramasındaki “internette ara” seçeneği ve canlı yarışma internet ister. Siteden açtığınızda ise bir kez yüklendikten sonra internet kesilse de çalışmaya devam eder.'],
  ['Telefona ya da bilgisayara uygulama olarak ekleyebilir miyim?', 'Evet. Atlası web sitesinden açın; tarayıcının menüsündeki <b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b> seçeneğini kullanın. Simgesiyle ayrı bir uygulama gibi açılır.'],
  ['Akıllı tahtada yavaş çalışıyor, ne yapabilirim?', '<b>Öğretmen › Ayarlar</b> bölümünden <b>Hafif mod</b>u açın. Animasyonlar kapanır, köy verisi önceden yüklenmez. Adresin sonuna <code>?hafif=1</code> ekleyerek de açabilirsiniz.'],
  ['Haritayı nasıl yazdırırım ya da indiririm?', 'Araç çubuğundaki <b>⬇️ İndir</b> düğmesinden renkli, isimli, dilsiz ya da sınır haritasını PNG, büyütülebilir SVG olarak indirin veya <b>Yazdır</b>ı seçin. Yazdırırken Türkiye (ya da seçili il) sayfaya sığdırılır.'],
  ['Açtığım görünümü öğrencilerle nasıl paylaşırım?', '<b>🔗 Bağlantı</b> düğmesi açık görünümün adresini kopyalar. <b>Öğretmen › Karekod</b> aynı adresi karekoda çevirir; kitaplara ve panolara basabilirsiniz.'],
  ['Canlı yarışma açılmıyor.', 'Canlı yarışma internet ister. Okul ağında ana adresi (vercel.app) kullanın; olmazsa tahtayı telefonun internetine bağlayıp deneyin. Atlasın geri kalanı internetsiz de çalışır.'],
  ['Bir bilgi yanlış görünüyor.', 'Bilgi panelinin en altındaki <b>🚩 Bu sayfada yanlış bir bilgi mi var?</b> bağlantısıyla bildirebilirsiniz.'],
  ['Arayüzü İngilizce kullanabilir miyim?', 'Evet. <b>Öğretmen › Ayarlar › Dil</b> bölümünden English seçin ya da adrese <code>?dil=en</code> ekleyin. Yer adları Türkçe kalır.'],
  ['Veriler nereden geliyor?', 'İl/ilçe sınırları ve nüfus: TÜİK, HGM · iklim: MGM · tarım: TÜİK · yükselti: SRTM/GMTED · köyler: OpenStreetMap · komşu ülkeler: Natural Earth. Kaynaklar her sayfanın altında da yazar.']
];
function klvSssHTML(b) {
  const i = klvVeri().indexOf(b);
  return `<div class="kbolbas"><div class="kover">Bölüm ${i + 1} / ${klvVeri().length} · ${esc(b.grup)}</div><h2><span>${b.ik}</span>${esc(b.ad)}</h2><p>${esc(b.giris)}</p></div>
    <div class="ksss">${KLV_SSS.map((s, j) => `<details style="--g:${j * 50}ms"${j === 0 ? ' open' : ''}><summary>${s[0]}</summary><p>${s[1]}</p></details>`).join('')}</div>
    <div class="kipucu"><span>📬</span><p>Cevabını bulamadığınız bir soru mu var? ${AYAR.hataEposta ? `<a href="mailto:${esc(AYAR.hataEposta)}?subject=T%C3%BCrkiye%20Atlas%C4%B1">${esc(AYAR.hataEposta)}</a> adresine yazabilirsiniz.` : 'Öğretmeninize ya da atlası size ulaştıran kişiye sorabilirsiniz.'}</p></div>
    ${klvAltGezinti(klvVeri()[i - 1], null)}`;
}

/* ---------- uygulamada göster: spot ışıklı tur ---------- */
const TUR = { b: null, A: [], i: 0, iz: null, no: 0 };
function klvOge(a) {
  const S = Array.isArray(a.s) ? a.s : [a.s]; const E = [];
  S.forEach(s => { let L = [...document.querySelectorAll(s)]; if (a.m) L = L.filter(e => e.textContent.includes(a.m)); const e = L.find(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }); if (e) E.push(e); });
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
        TUR.b = b; TUR.A = b.adim.filter(a => klvOge(a).length); TUR.i = 0;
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
    if (KLV.bolum && !klvBul(KLV.bolum).ozel && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); klvAdim(KLV.adim + (e.key === 'ArrowRight' ? 1 : -1)); }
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
