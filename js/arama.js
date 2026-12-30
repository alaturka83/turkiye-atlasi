/* Türkiye Atlası — arama (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= ARAMA ================= */
const ARAMA = ILS.map(x => ({ t: x.a, s: `İl · ${String(x.p).padStart(2, '0')}`, h: `il/${x.p}`, n: norm(x.a) }))
  .concat(ILCE.map(x => ({ t: x.a, s: `İlçe · ${IL[x.p].a}`, h: `il/${x.p}/${encodeURIComponent(x.a)}`, n: norm(x.a) + ' ' + norm(IL[x.p].a) })));
let ARAMA_EK = null;
function aramaVeri() {
  if (ARAMA_EK) return ARAMA_EK;
  allLayers();
  const E = [], fz = !!window.FIZ;
  LAYERS.forEach(l => E.push({ t: l.ad, s: 'Konu haritası · ' + l.kat, h: 'konu/' + l.id, n: norm(l.ad) + ' ' + norm(l.kat), ik: l.ik || '📊', r: 2 }));
  NOKTA.forEach(n => { if (n.p) E.push({ t: n.ad, s: `${n.t} · ${IL[n.p].a}`, h: `konu/n_${n.k}/n${n.j}`, n: norm(n.ad) + ' ' + norm(n.t), ik: noktaIk(n), r: 3 }); });
  if (fz) FZ_KAT.forEach(([kat, ad]) => fizListe(kat).forEach((o, i) => { const tur = kat === 'gol' ? o.t + ' gölü' : kat === 'kiyi' ? o.t : FZ_TUR[kat][0]; E.push({ t: o.ad, s: `Fiziki harita · ${tur}${o.il && o.il.length ? ' · ' + IL[o.il[0]].a : ''}`, h: `fiziki/${kat}/${i}`, n: norm(o.ad) + ' ' + norm(tur), ik: fizIk(kat, o), r: 3 }); }));
  if (fz) FIZ.iklim.forEach(a => E.push({ t: a, s: 'Fiziki harita · İklim tipleri', h: 'fiziki/iklim', n: norm(a) + ' iklim', ik: '☀️', r: 2 }));
  if (fz) FIZ.bitki.forEach(a => E.push({ t: a, s: 'Fiziki harita · Bitki örtüsü', h: 'fiziki/bitki', n: norm(a) + ' bitki ortusu', ik: '🌳', r: 2 }));
  Object.entries(OYUNLAR).forEach(([k, o]) => E.push({ t: o.ad, s: 'Oyun · ' + o.grp, h: 'oyun/' + k, n: norm(o.ad) + ' oyun', ik: o.e, r: 4 }));
  if (window.KILAVUZ) E.push({ t: 'Kullanım kılavuzu', s: 'Tüm bölümler · F1', h: '', klv: 'giris', n: 'kilavuz kullanim yardim nasil kullanilir', ik: '📖', r: 5 });
  if (window.KILAVUZ) KILAVUZ.bolumler.forEach(b => E.push({ t: b.ad, s: 'Kullanım kılavuzu', h: '', klv: b.k, n: norm(b.ad + ' ' + (b.ozet || '')) + ' kilavuz yardim nasil kullanilir', ik: '📖', r: 5 }));
  const T = ARAMA.concat(E); if (fz) ARAMA_EK = T; else fizYukle().then(() => { if (qIn.value.trim()) aramaYap(); }, () => { });
  return T;
}
function yukleniyor() { panelEl.innerHTML = '<div class="ph"><div class="ttl"><h2>Yükleniyor…</h2></div></div><div class="pb"><p class="sub">Fiziki harita verileri hazırlanıyor.</p></div>'; }
function yuklemeHata() { toast('Fiziki harita verisi (data/fiziki.js) yüklenemedi.'); S.mode = 'kesfet'; setTabs(); go(''); }
const qIn = $('#q'), sres = $('#sres'); let sIdx = 0, sList = [];
qIn.addEventListener('input', aramaYap);
qIn.addEventListener('focus', () => fizYukle().catch(() => { }), { once: true });
function aramaYap() {
  const ham = qIn.value.trim(), v = norm(ham), vk = ham.split(/\s+/).map(norm).filter(Boolean).join(' '); if (!v) { sres.style.display = 'none'; return; }
  const sir = (a, b) => (a.n.startsWith(v) ? 0 : 1) - (b.n.startsWith(v) ? 0 : 1);
  const rk = o => o.r !== undefined ? o.r : o.h.split('/').length === 2 ? 0 : 1;
  const A = aramaVeri().filter(o => o.n.includes(v)).sort((a, b) => sir(a, b) || rk(a) - rk(b) || a.t.localeCompare(b.t, 'tr')).slice(0, 10);
  const kv = vk.split(' ')[0], kayn = resmiAra(vk);
  const Kx = kayn.sort((a, b) => (a.n.startsWith(kv) ? 0 : 1) - (b.n.startsWith(kv) ? 0 : 1) || (a.p === S.il ? 0 : 1) - (b.p === S.il ? 0 : 1)).slice(0, 12 - A.length).map(o => ({ ...o, koy: true }));
  sList = A.concat(Kx);
  if (kayn.length > Kx.length) sList.push({ t: `… ${kayn.length > 400 ? '400+' : kayn.length - Kx.length} sonuç daha`, s: 'aramaya ilçe ya da il adını ekleyin (ör. “bağlıca boyabat”)', bilgi: true });
  if (ham.length >= 3 && !kayn.length) sList.push({ t: `🌐 “${ham}” yerleşimini internette ara (mezra vb.)`, s: 'internet', cev: ham });
  sIdx = 0;
  sres.innerHTML = sList.length ? sList.map((o, i) => `<div class="${i === 0 ? 'on' : ''}${o.cev ? ' cev' : ''}${o.bilgi ? ' bilgi' : ''}" data-n="${i}">${o.koy ? '🏡 ' : o.ik ? o.ik + ' ' : ''}${esc(o.t)} <small>${esc(o.s)}</small></div>`).join('') : '<div><small>Sonuç yok</small></div>';
  if (A.length + Kx.length === 0) sres.innerHTML = '<div><small>İl, ilçe, köy ya da mahalle bulunamadı</small></div>' + sres.innerHTML;
  sres.style.display = 'block';
}
async function cevrimiciAra(q) {
  sres.innerHTML = '<div><small>Köyler aranıyor…</small></div>'; sres.style.display = 'block';
  try {
    const R = await koyAraCevrimici(q);
    sList = R; sIdx = 0;
    sres.innerHTML = R.length ? R.map((o, i) => `<div class="${i === 0 ? 'on' : ''}" data-n="${i}">🏡 ${esc(o.t)} <small>${esc(o.s)}</small></div>`).join('') : '<div><small>Bu adla yerleşim bulunamadı</small></div>';
  } catch (e) { sres.innerHTML = '<div><small>İnternet bağlantısı yok; yalnızca kayıtlı köylerde arandı.</small></div>'; }
  qIn.focus();
}
function secim(o) { if (!o || o.bilgi) return; if (o.cev) { cevrimiciAra(o.cev); return; } if (o.klv) { sres.style.display = 'none'; qIn.value = ''; qIn.blur(); kilavuzAc(o.klv); return; } pick(o.h); }
qIn.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sIdx = (sIdx + (e.key === 'ArrowDown' ? 1 : -1) + sList.length) % sList.length; [...sres.children].forEach((c, i) => c.classList.toggle('on', i === sIdx)); }
  if (e.key === 'Enter' && sList[sIdx]) { secim(sList[sIdx]); }
  if (e.key === 'Escape') sres.style.display = 'none';
});
sres.addEventListener('mousedown', e => { const d = e.target.closest('[data-n]'); if (d) { e.preventDefault(); secim(sList[+d.dataset.n]); } });
qIn.addEventListener('blur', () => setTimeout(() => sres.style.display = 'none', 150));
function pick(h) { sres.style.display = 'none'; qIn.value = ''; qIn.blur(); if (/^(konu|fiziki|oyun|veri|ogretmen)/.test(h)) { go(h); return; } if (!h && (S.layer || S.konuAc)) { S.layer = null; S.layer2 = null; S.kSec = false; S.layerSel = null; S.noktaSel = null; S.konuAc = false; S.ptab = null; } if (S.mode !== 'kesfet') { S.mode = 'kesfet'; S.game = null; setTabs(); } go(h); }
