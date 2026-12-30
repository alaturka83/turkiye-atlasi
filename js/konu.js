/* Türkiye Atlası — konu haritaları (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ---------- Konular: siyasi haritanın renk ve simge katmanları ---------- */
const KONU_ONE = ['nufus', 'bolge', 'ik_yagis', 'rakim', 'u_findik', 'n_t_unesco'];
// konu listesini aç: geniş ekranda soldaki sütun, dar ekranda paneldeki "Konular" sekmesi
function konuPanelAc() {
  S.game = null; if (S.mode !== 'kesfet') { S.mode = 'kesfet'; setTabs(); }
  if (GENIS.matches) S.konuAc = true;
  S.ptab = S.layer && GENIS.matches ? 'sira' : 'konular'; // go() il görünümünden dönerken sekmeyi sıfırlar, bu yüzden sonra da yazılır
  if (S.view !== 'tr') { addEventListener('hashchange', () => setTimeout(() => { S.ptab = 'konular'; panel(); }, 0), { once: true }); go(''); } else render();
}
function konuPanelKapat() { S.konuAc = false; S.kSec = false; if (S.ptab === 'konular') S.ptab = null; render(); }
function konuDegis() { if (S.view === 'tr' && S.mode === 'kesfet' && (GENIS.matches ? S.konuAc : S.ptab === 'konular')) { if (S.layer && !GENIS.matches) { S.ptab = 'sira'; panel(); } else konuPanelKapat(); } else konuPanelAc(); }
function konuKapat() { S.layer = null; S.layer2 = null; S.kSec = false; S.layerSel = null; S.noktaSel = null; S.ptab = null; render(); }
function katmanAc(id) { S.noktaSel = null; S.layer2 = null; S.kSec = false; S.game = null; S.mode = 'kesfet'; if (GENIS.matches) S.konuAc = true; setTabs(); S.layer = LAYERS.find(l => l.id === id); if (S.layer) { S.kacik = S.layer.kat; S.kgrp = grupOf(S.kacik); } S.layerSel = null; S.ptab = 'sira'; if (S.view !== 'tr') { go(''); return; } render(); }
const KONU_SIRA = ['İstatistik', 'İklim', 'Meyve', 'Sebze', 'Tahıl', 'Baklagil', 'Endüstri bitkisi', 'Süs ve tıbbi bitki', 'Hayvancılık', 'Sanayi', 'El sanatları', 'Maden', 'Enerji', 'Ulaşım', 'Turizm', 'Doğa'];
const KISA = { 'Endüstri bitkisi': 'Endüstri', 'Süs ve tıbbi bitki': 'Süs/tıbbi' };
const KAT_IK = { 'İstatistik': '📊', 'İklim': '🌡️', 'Meyve': '🍎', 'Sebze': '🍅', 'Tahıl': '🌾', 'Baklagil': '🌱', 'Endüstri bitkisi': '🌻', 'Süs ve tıbbi bitki': '🌹', 'Hayvancılık': '🐄', 'Maden': '⛏️', 'Enerji': '⚡', 'Ulaşım': '🚆', 'Turizm': '🏖️', 'Sanayi': '🏭', 'El sanatları': '🧶', 'Doğa': '🏞️' };
const KGRUP = [
  ['Genel', '📊', ['İstatistik', 'İklim']],
  ['Tarım', '🌾', ['Meyve', 'Sebze', 'Tahıl', 'Baklagil', 'Endüstri bitkisi', 'Süs ve tıbbi bitki', 'Hayvancılık']],
  ['Ekonomi', '🏭', ['Sanayi', 'El sanatları', 'Maden', 'Enerji']],
  ['Gezi ve doğa', '🧭', ['Turizm', 'Doğa', 'Ulaşım']]
];
const grupOf = k => (KGRUP.find(g => g[2].includes(k)) || KGRUP[0])[0];
function konuListe(L) {
  if (!S.kacik) S.kacik = L ? L.kat : 'İstatistik';
  if (!S.kgrp) S.kgrp = grupOf(S.kacik);
  return (S.kSec ? krSecimHTML(L) : '') + `<input type="text" id="kAra" placeholder="Konu ara… (ör. fındık, mağara, nüfus)" oninput="konuAra()" autocomplete="off" style="margin-bottom:10px" value="${esc(S.kq || '')}"><div id="kList">${konuGovde(L, S.kq || '')}</div>
  ${S.kSec ? '' : krSecimHTML(L)}`;
}
const KAT_RENK = { 'İstatistik': '#2563eb', 'İklim': '#0891b2', 'Meyve': '#dc2626', 'Sebze': '#ea580c', 'Tahıl': '#ca8a04', 'Baklagil': '#65a30d', 'Endüstri bitkisi': '#d97706', 'Süs ve tıbbi bitki': '#db2777', 'Hayvancılık': '#a16207', 'Sanayi': '#4f46e5', 'El sanatları': '#c026d3', 'Maden': '#78350f', 'Enerji': '#b45309', 'Ulaşım': '#1d4ed8', 'Turizm': '#be185d', 'Doğa': '#15803d' };
function konuMeta(l) {
  if (l.tip === 'urun') return l.il.length + ' öne çıkan il';
  if (l.tip === 'nokta') { const n = noktaListesi(l).length; return n ? n + ' yer · harita noktası' : 'Hat haritası'; }
  if (l.tip === 'bolge') return '7 bölge';
  if (l.zaman) return '81 il · ' + NUFUS_TARIH.yil[0] + '–' + NUFUS_TARIH.yil[NUFUS_TARIH.yil.length - 1] + ' kaydırıcı';
  return '81 il · ' + (l.birim || 'değer');
}
function konuKart(l, L) { return `<button class="kt ${L && L.id === l.id ? 'on' : ''}" style="--kc:${KAT_RENK[l.kat] || '#64748b'}" onclick="konuTik('${l.id}')" title="${esc(l.ad)}"><span class="ki">${l.ik || '📊'}</span><span class="kx"><b>${esc(l.ad)}</b><small>${konuMeta(l)}</small></span><span class="kch">›</span></button>`; }
function konuSec(g, k) { if (g) { S.kgrp = g; const G = KGRUP.find(x => x[0] === g); S.kacik = G[2].find(c => LAYERS.some(l => l.kat === c)) || G[2][0]; } if (k) S.kacik = k; konuAra(); konuGoster(); }
// alçak ekranda (yan tutulan telefon) seçilen grubun konuları görünür yere gelsin
function konuGoster() { const g = $('#kList .kgrid'), k = g && g.closest('.pb'); if (!k) return; const a = g.getBoundingClientRect(), b = k.getBoundingClientRect(); if (a.top + 110 > b.bottom) k.scrollBy({ top: a.top + 118 - b.bottom, behavior: HAFIF ? 'auto' : 'smooth' }); }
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
  if (krAktif()) return panelKr();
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
      list = `<div class="list">${L.il.map((k, i) => liRow(i + 1, IL[k].a, BOLGE_OF[k] + ' Bölgesi', '', `selIl(${k})`)).join('')}</div><p class="muted" style="margin-top:10px">Bu liste öne çıkan illeri gösteren genel bir bilgidir.</p>`;
    } else {
      list = `<div class="list">${Object.entries(BOLGELER).map(([b, o]) => `<button class="li" onclick="selIl(${o.il[0]})"><span class="no" style="background:${o.r}"></span><span class="nm">${b}<small>${o.il.length} il</small></span><span class="vl">${fmtShort(o.il.reduce((a, q) => a + IL[q].nf, 0))}</span></button>`).join('')}</div>`;
    }
    body = (L.zaman ? nzHTML() : '') + sel + list + (L.kaynak ? `<div class="src">Kaynak: ${esc(L.kaynak)}</div>` : '');
  }
  shell({ over: esc(L.kat), title: `${L.ik || '📊'} ${esc(L.ad)}`, act: `<button class="tb" onclick="konuKapat()" title="Konuyu kaldır, siyasi haritaya dön" aria-label="Konuyu kaldır">✕</button>`, sub: L.tip === 'nokta' ? 'Simgelere dokunarak ayrıntıları görün. Bir ile dokunursanız o ildeki kayıtlar listelenir, tekrar dokunursanız il sayfası açılır.' : L.tip === 'bolge' ? 'Bir ile dokunarak bölgesini görün, tekrar dokunarak il sayfasını açın.' : 'Bir ile dokunarak değerini ve sırasını görün, tekrar dokunarak il sayfasını açın.', tabs, cur, body: cur === 'konular' ? body : `<button class="btn alt krbtn" onclick="krSecBasla()">⚖️ Başka bir konuyla karşılaştır</button>` + body });
}
function selIl(p) { S.layerSel = +p; S.ptab = 'sira'; panel(); highlightSel(+p); }

