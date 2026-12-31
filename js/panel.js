/* Türkiye Atlası — yan panel: Türkiye, il, ilçe (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= PANEL ================= */
const panelEl = $('#panel');
const KAYNAK = 'Nüfus, köy ve mahalle sayıları: TÜİK MEDAS / ADNKS 2025 (turkiye-api derlemesi, MIT). Yüzölçümü: MSB Harita Genel Müdürlüğü. Sınırlar: geoBoundaries (CC BY 4.0). İl ve ilçe merkezleri: GeoNames (CC BY 4.0). Karayolu uzaklıkları: Karayolları Genel Müdürlüğü il mesafe cetveli, 3 Mart 2026 (turkpidya.com derlemesi, CC BY 4.0). Koordinat ve uzaklıklar harita geometrisinden hesaplanmış yaklaşık değerlerdir. Ürün haritaları öne çıkan üretici illeri gösteren genel bilgilerdir. Fiziki harita yükseltisi: AWS Terrain Tiles (SRTM, GMTED, ETOPO1; Mapzen/AWS Open Data). İkonlar: Microsoft Fluent Emoji (MIT lisansı).';
function ptab(t) { S.ptab = t; panel(); const b = panelEl.querySelector('.pb'); if (b) b.scrollTop = 0; }
function shell(o) {
  const tabs = o.tabs ? `<div class="seg">${o.tabs.map(([k, ad]) => `<button class="${k === o.cur ? 'on' : ''}" onclick="ptab('${k}')">${ad}</button>`).join('')}</div>` : '<div style="height:14px"></div>';
  clearTimeout(hashYaz.z); hashYaz.z = setTimeout(hashYaz, 0);
  if (o.hata !== false && !S.game && !['oyun', 'ogretmen'].includes(S.mode) && (AYAR.hataEposta || AYAR.hataForm)) o.body += hataHTML(o.title);
  panelEl.innerHTML = `<div class="handle"></div><div class="ph"><div class="over">${o.over || ''}</div><div class="ttl"><h2>${o.title}</h2>${o.act || ''}</div>${o.sub ? `<p class="sub">${o.sub}</p>` : ''}${tabs}</div><div class="pb">${o.body}${imzaHTML()}</div>`;
}
function hataHTML(konu) {
  const yer = String(konu || '').replace(/<[^>]+>/g, '').trim(), adr = location.href;
  const href = AYAR.hataForm ? AYAR.hataForm : `mailto:${AYAR.hataEposta}?subject=${encodeURIComponent('Türkiye Atlası hata bildirimi: ' + yer)}&body=${encodeURIComponent('Sayfa: ' + yer + '\nBağlantı: ' + adr + '\n\nHangi bilgi yanlış? Doğrusu nedir? (Kaynak varsa ekleyin)\n\n')}`;
  return `<div class="hata"><a href="${esc(href)}" target="_blank" rel="noopener">🚩 Bu sayfada yanlış bir bilgi mi var? Bize bildirin</a></div>`;
}
const curTab = (list, def) => list.some(t => t[0] === S.ptab) ? S.ptab : def;
const plk = p => String(p).padStart(2, '0');
const tile = (lbl, val, small = '') => `<div class="tile"><span>${lbl}</span><b title="${String(val).replace(/<[^>]+>/g, '')}">${val}</b>${small ? `<small>${small}</small>` : ''}</div>`;
const liRow = (no, nm, sub, vl, on, bar) => `<button class="li" onclick="${on}"><span class="no">${no}</span><span class="nm">${nm}${sub ? `<small>${sub}</small>` : ''}${bar !== undefined ? `<div class="bar-in"><i style="width:${Math.max(2, bar)}%"></i></div>` : ''}</span><span class="vl">${vl}</span></button>`;

// üç sütunlu geniş düzen; eşik ekran ölçeğine göre hesaplanır (js/yatay.js)
const GENIS = { get matches() { return innerWidth / (window.MOBIL_Z || 1) >= 1360; } }; let genisti = GENIS.matches;
addEventListener('resize', () => { if (GENIS.matches !== genisti) { genisti = GENIS.matches; render(); } });
function ikiSutun() { return (S.mode === 'fiziki' || (S.mode === 'kesfet' && S.konuAc)) && S.view === 'tr' && !S.game && GENIS.matches; }
function kpanelCiz() {
  const k = $('#kpanel'), eski = k.querySelector('.kpb'), sc = eski ? eski.scrollTop : 0;
  k.innerHTML = `<div class="kph"><div class="over">Konu haritaları</div><div class="kpt"><h2>Konular</h2><button class="tb" onclick="konuPanelKapat()" title="Konu listesini kapat" aria-label="Konu listesini kapat">✕</button></div><p class="sub">${LAYERS.length} harita · seçtiğiniz konu yandaki panelde açılır</p></div><div class="kpb">${konuListe(S.layer)}</div>`;
  k.querySelector('.kpb').scrollTop = sc;
}
function panel() {
  panelCiz(); cnYer();
  if (SN.acik) { clearTimeout(panel.sn); panel.sn = setTimeout(snGuncelle, 0); }
}
function panelCiz() {
  const iki = ikiSutun(), kb = $('#bKonu'); if (kb) kb.classList.toggle('on', !!(S.layer || (S.konuAc && GENIS.matches) || (S.mode === 'kesfet' && S.ptab === 'konular')));
  if (document.body.classList.contains('konu2') !== iki) { document.body.classList.toggle('konu2', iki); setTimeout(() => dispatchEvent(new Event('resize')), 30); }
  document.body.classList.toggle('fizmod', iki && S.mode === 'fiziki');
  if (iki) { if (S.mode === 'fiziki') fizSolCiz(); else { allLayers(); kpanelCiz(); } }
  if (CN.rol === 'ogrenci') return cnOgrenciCiz();
  if (YB) return panelYapboz();
  if (S.mode === 'ogretmen') return panelOgretmen();
  if (S.mode === 'oyun') return panelOyun();
  if (S.mode === 'fiziki' && S.view === 'tr') return panelFiz();
  if (S.mode === 'kesfet' && S.view === 'tr' && S.layer) return panelKonu();
  if (S.view === 'tr') return panelTR();
  if (S.view === 'il') return panelIl(S.il);
  if (S.koy != null && KOY[S.ilce] && KOY[S.ilce].durum === 'tamam' && KOY[S.ilce].liste[S.koy]) return panelKoy();
  if (S.resmi != null && resmi(S.ilce)[S.resmi]) return panelResmi();
  return panelIlce(S.ilce);
}
function crumb() {
  const c = $('#crumb');
  if (YB) { c.innerHTML = '<b>🧩 İl Yapbozu</b>'; return; }
  if (S.game) { c.innerHTML = `<b>${S.game.def.e} ${esc(S.game.def.ad)}</b>`; return; }
  if (S.view === 'tr' && S.mode === 'fiziki') { c.innerHTML = '<b>Türkiye Fiziki Haritası</b>'; return; }
  if (S.view === 'tr') { c.innerHTML = `<b>${krAktif() ? esc(krKisa(S.layer)) + ' ↔ ' + esc(krKisa(S.layer2)) : S.layer ? esc(S.layer.ad) + ' Haritası' : 'Türkiye Haritası'}</b>${S.layer ? '<button class="kkapat" onclick="konuKapat()" title="Konuyu kaldır, siyasi haritaya dön" aria-label="Konuyu kaldır">✕</button>' : ''}`; return; }
  const il = IL[S.il];
  let h = `<a onclick="go('')">Türkiye</a> ›`;
  if (S.view === 'il') h += ` <b>${il.a}</b>`;
  else h += ` <a onclick="go('il/${il.p}')">${il.a}</a> › <b>${esc(ILCE[S.ilce].a)}</b>`;
  c.innerHTML = h;
}

/* ---------- Türkiye ---------- */
function panelTR() {
  const tabs = [['ozet', 'Özet'], ['konular', 'Konular'], ['iller', 'İller'], ['bolgeler', 'Bölgeler'], ['komsu', 'Komşular']];
  if (ikiSutun()) tabs.splice(1, 1); // geniş ekranda konu listesi soldaki sütunda
  const cur = curTab(tabs, 'ozet');
  const byN = [...ILS].sort((a, b) => b.nf - a.nf), byK = [...ILS].sort((a, b) => b.km - a.km);
  let body = '';
  if (cur === 'konular') { allLayers(); body = konuListe(null); }
  else if (cur === 'ozet') {
    const mx = byN[0].nf;
    body = `<div class="tiles">${tile(`Toplam nüfus (${NUFUS_YIL})`, nf(TOPLAM_NUF))}${tile('İl / ilçe', '81 / 973')}${tile('En kalabalık il', byN[0].a, nf(byN[0].nf) + ' kişi')}${tile('Yüzölçümü en büyük il', byK[0].a, '≈ ' + nf(byK[0].km) + ' km²')}${tile('En az nüfuslu il', byN[80].a, nf(byN[80].nf) + ' kişi')}${tile('Yüzölçümü en küçük il', byK[80].a, '≈ ' + nf(byK[80].km) + ' km²')}</div>
    <h3>Haritayı renklendir</h3><div class="chips">${KONU_ONE.map(id => LAYERS.find(l => l.id === id)).filter(Boolean).map(l => `<button class="chip" onclick="katmanAc('${l.id}')">${l.ik} ${esc(l.ad)}</button>`).join('')}<button class="chip tum" onclick="konuPanelAc()">Tüm konular (${LAYERS.length}) ›</button></div>
    <h3>En kalabalık 10 il</h3><div class="list">${byN.slice(0, 10).map((x, i) => liRow(i + 1, x.a, '', fmtShort(x.nf), `go('il/${x.p}')`, x.nf / mx * 100)).join('')}</div>
    <h3>Keşfetmeye başlayın</h3>
    <div class="gcards">
      <button class="gcard" onclick="setMode('fiziki')"><span class="e" style="background:#ecfdf5">⛰️</span><span class="t"><b>Fiziki harita</b><span>Dağlar, ovalar, akarsular ve yükselti kesiti</span></span><span class="go">›</span></button>
      <button class="gcard" onclick="setMode('oyun')"><span class="e" style="background:#fef2f2">🎯</span><span class="t"><b>Harita oyunları</b><span>İli bul, plaka avı, iki kişilik düello</span></span><span class="go">›</span></button>
    </div><div class="src">${KAYNAK}</div>`;
  } else if (cur === 'komsu') {
    body = komsuPanelHTML();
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
function bolgeGoster(b) { S.mode = 'kesfet'; S.layer2 = null; setTabs(); S.layer = LAYERS.find(l => l.id === 'bolge'); S.layerSel = BOLGELER[b].il[0]; S.ptab = 'sira'; render(); }

/* ---------- İl ---------- */
function panelIl(p) {
  const x = IL[p], ilc = ILCELERI[p], b = BOLGE_OF[p];
  const enBuyuk = [...ilc].sort((a, c) => c.km - a.km)[0];
  const ic = ICERIK[p] || { y: [], u: [], g: [] };
  const urunH = URUNLER.filter(u => u.il.includes(p)).map(u => ({ u, r: u.il.indexOf(p) + 1 })).sort((a, c) => a.r - c.r);
  const urun = urunH.filter(o => !TARIM_DISI.includes(o.u.kat)), elS = urunH.filter(o => o.u.kat === 'El sanatları');
  const tabs = [['genel', 'Genel'], ['kultur', 'Meşhurları'], ['ekonomi', 'Ekonomi'], ['iklim', 'İklim'], ['ilceler', `İlçeler (${ilc.length})`]];
  const cur = curTab(tabs, 'genel');
  const tags = (a, c) => a.length ? `<div class="tags">${a.map(t => `<span class="tag ${c}">${esc(t)}</span>`).join('')}</div>` : '<p class="muted">Henüz eklenmedi.</p>';
  let body = '';
  if (cur === 'genel') {
    body = `<p>${x.a}, ${b} Bölgesi'nde yer alan ve plaka kodu ${plk(p)} olan ildir. ${ilc.length} ilçesi vardır; yüzölçümü bakımından en büyük ilçesi ${ilceAdi(enBuyuk)} ilçesidir. ${NUFUS_YIL} yılı nüfusu ${nf(x.nf)} kişidir ve nüfusa göre Türkiye'de ${R_NUF[p]}. sıradadır.</p>
    <div class="tiles t3" style="margin:12px 0">${tile('Nüfus ' + NUFUS_YIL, fmtShort(x.nf), R_NUF[p] + '. sıra')}${tile('Yüzölçümü', nf(x.km) + ' km²', R_KM[p] + '. sıra')}${tile('Yoğunluk', nf(x.nf / x.km) + '/km²', R_YOG[p] + '. sıra')}${tile('Köy sayısı', nf(x.kc || 0), x.kc ? R_KOY[p] + '. sıra' : 'büyükşehir: köyler mahalle oldu')}${tile('Mahalle sayısı', nf(x.mc || 0))}${tile('Belediye', nf(x.bc || 0))}</div>
    <table class="kv">
      <tr><td>Plaka kodu</td><td>${plk(p)}</td></tr>
      <tr><td>Bölge</td><td>${b}</td></tr>
      <tr><td>Nüfus (${NUFUS_YIL})</td><td>${nf(x.nf)} kişi</td></tr>
      <tr><td>İlçe sayısı</td><td>${ilc.length}</td></tr>
      <tr><td>Büyükşehir</td><td>${x.bs ? 'Evet' : 'Hayır'}</td></tr>
      <tr><td>Denize kıyısı</td><td>${x.kiyi ? 'Var' : 'Yok'}</td></tr>
      ${x.alt !== undefined ? `<tr><td>İl merkezinin rakımı</td><td>${nf(x.alt)} m</td></tr>` : ''}
      ${x.tel ? `<tr><td>Telefon alan kodu</td><td>${x.tel.map(c => '0' + c).join(', ')}</td></tr>` : ''}
      <tr><td>En kalabalık ilçe</td><td>${esc(ilceAdi([...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0))[0]))}</td></tr>
      <tr><td>Yüzölçümü en büyük ilçe</td><td>${esc(ilceAdi(enBuyuk))}</td></tr>
      <tr><td>Koordinat (orta nokta)</td><td>${x.ll[1].toFixed(4)}, ${x.ll[0].toFixed(4)}</td></tr>
    </table>
    ${nufusGecmisHTML(p)}
    <h3>Komşu iller (${x.n.length})</h3>
    <div class="chips">${x.n.map(q => `<button class="chip" onclick="go('il/${q}')">${IL[q].a}</button>`).join('')}</div>
    <div class="src">${KAYNAK}</div>`;
  } else if (cur === 'iklim') {
    body = iklimPanel(p);
  } else if (cur === 'ekonomi') {
    body = ilEkonomi(p);
  } else if (cur === 'kultur') {
    body = `<div class="sec"><div class="hd"><span class="e" style="background:#fff4e5">🍽️</span>Meşhur yemekleri</div>${tags(ic.y, 'y')}</div>
    <div class="sec"><div class="hd"><span class="e" style="background:#eaf7ee">⭐</span>Meşhur ürünleri</div>${tags(ic.u, 'u')}</div>
    <div class="sec"><div class="hd"><span class="e" style="background:#eaf2ff">📍</span>Görülecek yerler</div>${tags(ic.g, 'g')}</div>
    ${urun.length ? `<div class="sec"><div class="hd"><span class="e" style="background:#fef3c7">🌾</span>Öne çıktığı tarım ve hayvancılık ürünleri</div><div class="chips">${urun.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad} <b class="rk${o.r === 1 ? ' r1' : ''}" title="Türkiye'de ${o.r}. sırada">${o.r}.</b></button>`).join('')}</div></div>` : ''}
    ${elS.length ? `<div class="sec"><div class="hd"><span class="e" style="background:#fce7f3">🧶</span>El sanatları</div><div class="chips">${elS.map(o => `<button class="chip" onclick="katmanAc('u_${o.u.id}')">${o.u.ik} ${o.u.ad}</button>`).join('')}</div></div>` : ''}`;
  } else {
    const mx = Math.max(...ilc.map(i => i.km));
    const mxn = Math.max(...ilc.map(i => i.nf || 0));
    body = `<div class="list">${[...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).map((i, k) => liRow(k + 1, esc(ilceAdi(i)), `${nf(i.km)} km² · ${nf(i.kc || 0)} köy · ${nf(i.mc || 0)} mahalle`, fmtShort(i.nf || 0), `go('il/${p}/${encodeURIComponent(i.a)}')`, (i.nf || 0) / mxn * 100)).join('')}</div><p class="muted" style="margin-top:8px">İlçeler 2025 nüfusuna göre sıralanmıştır.</p>`;
  }
  shell({ over: `<span class="pl">Plaka ${plk(p)}</span> ${b} Bölgesi`, title: x.a, act: `<div class="row" style="flex-wrap:nowrap">${sesDugme(x.a, x.a + ' adını sesli oku')}<button class="tb" onclick="go('')" title="Türkiye'ye dön">✕</button></div>`, tabs, cur, body });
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
  const uz = km(x.ll, il.mll), yy = yon(il.mll, x.ll);
  const KD = KOY[i];
  const tabs = [['kunye', 'Künye'], ['koyler', `Köyler${KD && KD.durum === 'tamam' ? ' (' + KD.liste.length + ')' : ''}`], ['konum', 'Nerede?'], ['komsu', `Komşular (${x.n.length})`]];
  const cur = curTab(tabs, 'kunye');
  let body = '';
  if (cur === 'kunye') {
    const nsIl = [...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).findIndex(z => z.i === i) + 1;
    body = `<div class="tiles t3" style="margin-bottom:8px">${tile('Nüfus ' + NUFUS_YIL, nf(x.nf || 0), `ilde ${nsIl}. · Türkiye ${R_ILCE_NF[i]}.`)}${tile('Yüzölçümü', nf(x.km) + ' km²', `ilde ${sira}. · ilin %${pay.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}'i`)}${tile('Yoğunluk', nf((x.nf || 0) / x.km) + '/km²')}</div>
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
    ${x.nf ? `<p>${NUFUS_YIL} yılı itibarıyla ${esc(x.a)} ilçesinin nüfusu ${nf(x.nf)} kişi olup ${gen(il.a)} ${ilc.length} ilçesi içinde ${[...ilc].sort((a, c) => (c.nf || 0) - (a.nf || 0)).findIndex(z => z.i === i) + 1}. sırada, Türkiye'deki 973 ilçe arasında ise ${R_ILCE_NF[i]}. sırada yer alır. Kilometrekareye yaklaşık ${nf(x.nf / x.km)} kişi düşer. İlçede ${nf(x.kc || 0)} köy ve ${nf(x.mc || 0)} mahalle bulunur.</p>` : ''}
    <p>${nf(x.km)} km²'lik alanıyla ${gen(il.a)} ${ilc.length} ilçesi arasında yüzölçümü bakımından ${sira}. sırada yer alır ve il yüzölçümünün %${pay.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} kadarını kaplar.</p>`;
  } else {
    body = `<div class="list">${x.n.map(j => { const z = ILCE[j]; const d = yon(x.ll, z.ll); return liRow(z.p === x.p ? '•' : plk(z.p), esc(z.a), (z.p !== x.p ? IL[z.p].a + ' · ' : '') + YON[d] + 'de', nf(z.km) + ' km²', `go('il/${z.p}/${encodeURIComponent(z.a)}')`); }).join('')}</div>`;
  }
  shell({ over: `<span class="pl">${plk(il.p)}</span> ${il.a} ilçesi`, title: esc(x.a), act: `<div class="row" style="flex-wrap:nowrap">${sesDugme(x.a + ', ' + il.a, x.a + ' adını sesli oku')}<button class="tb" onclick="go('il/${il.p}')" title="${il.a} haritasına dön">↩</button></div>`, tabs, cur, body });
}
