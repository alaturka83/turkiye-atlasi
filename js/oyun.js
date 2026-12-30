/* Türkiye Atlası — harita oyunları (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ---------- Oyunlar ---------- */
const SFX = {
  ctx: null, on: true,
  ac() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } } if (this.ctx && this.ctx.state !== 'running' && this.ctx.resume) { const r = this.ctx.resume(); if (r && r.catch) r.catch(() => { }); } return this.ctx; }
  // sesler js/efekt.js içinde eklenir (gerçek kayıtlar)
};
const hset = H => new Set(H.havuz.map(x => x.p));
const TARIH_T = ['UNESCO', 'Antik kent', 'Müze', 'Kale ve saray'], GEZI_T = ['Millî park', 'Kayak merkezi', 'Termal'];
function noktaSoru(H, f, baslik, pre) {
  const set = hset(H), A = NOKTA.filter(n => n.p && set.has(n.p) && f(n)), n = rnd(A);
  return { key: pre + n.j, etiket: noktaIk(n) + ' ' + n.ad, nokta: n, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${noktaIk(n)}</span>${esc(n.ad)}</div><div class="qsub">${esc(n.t)}</div>`, dogru: [n.p] };
}
const noktaAdet = f => set => NOKTA.filter(n => n.p && set.has(n.p) && f(n)).length;
const urunF = { tarim: u => !TARIM_DISI.includes(u.kat), sanayi: u => TARIM_DISI.includes(u.kat) };
function urunSoru(H, f, baslik, pre) {
  const set = hset(H), u = rnd(URUNLER.filter(u => f(u) && u.il.some(q => set.has(q))));
  return { key: pre + u.id, etiket: u.ik + ' ' + u.ad, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${u.ik}</span>${esc(u.ad)}</div><div class="qsub">${esc(u.kat)}</div>`, dogru: u.il.filter(q => set.has(q)) };
}
const REKOR = [
  ['En kalabalık il', '👥', x => x.nf, 1], ['Nüfusu en az olan il', '🏡', x => x.nf, -1],
  ['Yüzölçümü en büyük il', '📐', x => x.km, 1], ['Yüzölçümü en küçük il', '🔍', x => x.km, -1],
  ['İl merkezi en yüksekte olan il', '⛰️', x => x.alt, 1], ['İl merkezi en alçakta olan il', '🌊', x => x.alt, -1],
  ['En çok ilçesi olan il', '🧩', x => ILCELERI[x.p].length, 1], ['En çok köyü olan il', '🏘️', x => x.kc || 0, 1],
  ['Ortalama yükseltisi en fazla olan il', '⛰️', x => FIZ.il[x.p].ort, 1], ['Ortalama yükseltisi en az olan il', '🏖️', x => FIZ.il[x.p].ort, -1],
  ['Nüfus yoğunluğu en yüksek il', '🏙️', x => x.nf / x.km, 1], ['Nüfusu en seyrek il', '🌾', x => x.nf / x.km, -1]
];
const komsu = p => (IL[p].n || []).filter(q => IL[q]);
const OYUNLAR = {
  il: { grp: 'Temel', ad: 'İli Bul', e: '📍', bg: ['#fee2e2', '#fecaca'], ac: 'İl adını gör, haritada yerini bul.',
    soru: H => { const p = rnd(H.havuz).p; return { key: 'il' + p, etiket: IL[p].a, kart: `<div class="qk">Haritada bul</div><div class="qbig">${IL[p].a}</div>`, dogru: [p] }; } },
  plaka: { grp: 'Temel', ad: 'Plaka Avı', e: '🚗', bg: ['#dbeafe', '#bfdbfe'], ac: 'Plaka kodunu gör, ilini bul.',
    soru: H => { const p = rnd(H.havuz).p; return { key: 'pl' + p, etiket: 'Plaka ' + plk(p), kart: `<div class="qk">Bu plaka hangi ilin?</div><div class="plate"><span class="trs"><i>☆</i>TR</span><span class="num">${plk(p)}</span></div>`, dogru: [p] }; } },
  komsu: { grp: 'Temel', ad: 'Komşu Bul', e: '🤝', bg: ['#e0e7ff', '#c7d2fe'], ac: 'Verilen ilin komşularından birini bul.',
    adet: set => [...set].filter(p => komsu(p).some(q => set.has(q))).length,
    soru: H => { const set = hset(H), p = rnd([...set].filter(p => komsu(p).some(q => set.has(q)))); return { key: 'k' + p, etiket: IL[p].a + ' komşusu', kart: `<div class="qk">Bu ilin bir komşusunu bul</div><div class="qbig">${IL[p].a}</div><div class="qsub">${komsu(p).length} komşusu var</div>`, dogru: komsu(p).filter(q => set.has(q)) }; } },
  bolge: { grp: 'Temel', ad: 'Bölge Bul', e: '🧭', bg: ['#dcfce7', '#bbf7d0'], ac: 'Söylenen bölgeden bir il seç.', tumu: true,
    soru: () => { const b = rnd(Object.keys(BOLGELER)); return { key: 'b' + b + Math.random(), etiket: b + ' Bölgesi', kart: `<div class="qk">Bu bölgeden bir il bul</div><div class="qbig">${b} Bölgesi</div>`, dogru: BOLGELER[b].il }; } },
  rekor: { grp: 'Temel', ad: 'Rekor Avı', e: '🏆', bg: ['#fef9c3', '#fde68a'], ac: 'En kalabalık, en yüksek, en büyük il hangisi?',
    adet: set => set.size > 2 ? REKOR.length : 0,
    soru: H => { const r = rnd(REKOR), A = H.havuz.filter(x => r[2](x) !== undefined); const v = r[3] > 0 ? Math.max(...A.map(r[2])) : Math.min(...A.map(r[2])); return { key: 'r' + r[0], etiket: r[1] + ' ' + r[0], kart: `<div class="qk">${H.bolge ? H.bolge + ' Bölgesi içinde' : 'Türkiye genelinde'}</div><div class="qbig"><span class="qe">${r[1]}</span>${r[0]}</div>`, dogru: A.filter(x => r[2](x) === v).map(x => x.p) }; } },
  urun: { grp: 'Tarım ve ekonomi', ad: 'Tarım Avı', e: '🌾', bg: ['#fef3c7', '#fde68a'], ac: 'Meyve, sebze, tahıl… hangi ilde öne çıkıyor?',
    adet: set => URUNLER.filter(u => urunF.tarim(u) && u.il.some(q => set.has(q))).length,
    soru: H => urunSoru(H, urunF.tarim, 'Bu ürünle öne çıkan bir il bul', 'u') },
  sanayi: { grp: 'Tarım ve ekonomi', ad: 'Sanayi ve Zanaat', e: '🏭', bg: ['#e0e7ff', '#ddd6fe'], ac: 'Sanayi kolu veya el sanatı hangi ilde?',
    adet: set => URUNLER.filter(u => urunF.sanayi(u) && u.il.some(q => set.has(q))).length,
    soru: H => urunSoru(H, urunF.sanayi, 'Bununla öne çıkan bir il bul', 's') },
  maden: { grp: 'Tarım ve ekonomi', ad: 'Maden ve Enerji', e: '⛏️', bg: ['#fde68a', '#fcd34d'], ac: 'Maden, baraj, santral hangi ilde?',
    adet: noktaAdet(n => n.k === 'maden' || n.k === 'enerji'),
    soru: H => noktaSoru(H, n => n.k === 'maden' || n.k === 'enerji', 'Bu tesis hangi ilde?', 'm') },
  yemek: { grp: 'Kültür ve gezi', ad: 'Lezzet Haritası', e: '🍽️', bg: ['#ffedd5', '#fed7aa'], ac: 'Meşhur yemek hangi ilin?',
    adet: set => [...set].filter(p => ICERIK[p] && ICERIK[p].y.length).length,
    soru: H => { const c = H.havuz.filter(x => ICERIK[x.p].y.length); const p = rnd(c).p; const y = rnd(ICERIK[p].y); return { key: 'y' + y, etiket: '🍽️ ' + y, kart: `<div class="qk">Bu lezzet hangi ilin?</div><div class="qbig"><span class="qe">🍽️</span>${y}</div>`, dogru: ILS.filter(x => ICERIK[x.p].y.includes(y) && hset(H).has(x.p)).map(x => x.p) }; } },
  tarih: { grp: 'Kültür ve gezi', ad: 'Tarih Turu', e: '🏛️', bg: ['#fce7f3', '#fbcfe8'], ac: 'UNESCO alanı, antik kent, müze ve kaleler.',
    adet: noktaAdet(n => TARIH_T.includes(n.t)),
    soru: H => noktaSoru(H, n => TARIH_T.includes(n.t), 'Bu tarihî yer hangi ilde?', 't') },
  gezi: { grp: 'Kültür ve gezi', ad: 'Gezi Rehberi', e: '🧳', bg: ['#cffafe', '#a5f3fc'], ac: 'Görülecek yerler, millî parklar, kaplıcalar.',
    adet: set => [...set].reduce((a, p) => a + (ICERIK[p] ? ICERIK[p].g.length : 0), 0) + noktaAdet(n => GEZI_T.includes(n.t))(set),
    soru: H => { if (Math.random() < .35 && noktaAdet(n => GEZI_T.includes(n.t))(hset(H))) return noktaSoru(H, n => GEZI_T.includes(n.t), 'Burası hangi ilde?', 'g'); const c = H.havuz.filter(x => ICERIK[x.p] && ICERIK[x.p].g.length); const p = rnd(c).p; const g = rnd(ICERIK[p].g); return { key: 'gz' + g, etiket: '📍 ' + g, kart: `<div class="qk">Burası hangi ilde?</div><div class="qbig"><span class="qe">📍</span>${esc(g)}</div>`, dogru: [p] }; } },
  doga: { grp: 'Kültür ve gezi', ad: 'Doğa Kâşifi', e: '🏞️', bg: ['#dcfce7', '#86efac'], ac: 'Göl, mağara, şelale, dağ, ada… nerede?',
    adet: noktaAdet(n => n.k === 'doga'),
    soru: H => noktaSoru(H, n => n.k === 'doga', 'Bu doğal güzellik hangi ilde?', 'd') },
  ulasim: { grp: 'Kültür ve gezi', ad: 'Yolcu Rehberi', e: '✈️', bg: ['#e0f2fe', '#bae6fd'], ac: 'Havalimanı, liman, köprü ve tünel nerede?',
    adet: noktaAdet(n => n.k === 'ulasim'),
    soru: H => noktaSoru(H, n => n.k === 'ulasim', 'Bu ulaşım yapısı hangi ilde?', 'ul') },
  fdag: { grp: 'Fiziki coğrafya', ad: 'Dağ Avı', e: '🏔️', bg: ['#fde7d4', '#f5c6a0'], ac: 'Zirve ya da sıradağ hangi ilde?',
    adet: set => fizSay(['zirve', 'dag'], set), soru: H => fizSoru(H, ['zirve', 'dag'], 'Bu dağ hangi ilde?', 'fd') },
  fova: { grp: 'Fiziki coğrafya', ad: 'Ova ve Plato', e: '🌾', bg: ['#dcfce7', '#bbf7d0'], ac: 'Ova ya da plato nerede?',
    adet: set => fizSay(['ova', 'plato'], set), soru: H => fizSoru(H, ['ova', 'plato'], 'Bu yer şekli hangi ilde?', 'fo') },
  fgol: { grp: 'Fiziki coğrafya', ad: 'Göl Avı', e: '🌊', bg: ['#dbeafe', '#93c5fd'], ac: 'Göl hangi ilde? Oluşum türünü de öğren.',
    adet: set => fizSay(['gol'], set), soru: H => fizSoru(H, ['gol'], 'Bu göl hangi ilde?', 'fg') },
  fkiyi: { grp: 'Fiziki coğrafya', ad: 'Kıyı Avı', e: '🏖️', bg: ['#cffafe', '#a5f3fc'], ac: 'Körfez, yarımada, burun, boğaz, delta.',
    adet: set => fizSay(['kiyi'], set), soru: H => fizSoru(H, ['kiyi'], 'Bu kıyı şekli hangi ilde?', 'fk') },
  fiklim: { grp: 'Fiziki coğrafya', ad: 'İklim ve Bitki', e: '☀️', bg: ['#fef9c3', '#d9f99d'], ac: 'Bu iklim ya da bitki örtüsü hangi ilde görülür?',
    adet: set => set.size > 2 ? 9 : 0,
    soru: H => { const set = hset(H), A = []; FIZ.iklim.forEach((a, i) => A.push(['ik', i, a, '☀️', FZ_IKLIM[i][1]])); FIZ.bitki.forEach((a, i) => A.push(['bt', i, a, '🌳', FZ_BITKI[i][1]]));
      for (let d = 0; d < 20; d++) { const [k, i, a, ik, ac] = rnd(A); const dg = [...set].filter(p => FIZ.il[p][k][0] === i); if (dg.length) return { key: k + i, etiket: ik + ' ' + a, kart: `<div class="qk">${k === 'ik' ? 'Bu iklimin görüldüğü' : 'Bu bitki örtüsünün yaygın olduğu'} bir il bul</div><div class="qbig"><span class="qe">${ik}</span>${a}</div><div class="qsub">${ac}</div>`, dogru: dg }; }
      return { key: 'x', etiket: '', kart: '', dogru: [] }; } },
  siluet: { grp: 'Bulmaca', ad: 'Silüet Avı', e: '🧩', bg: ['#ede9fe', '#ddd6fe'], ac: 'Şekli verilen il haritada nerede?', canliYok: true,
    soru: H => { const p = rnd(H.havuz).p, b = IL[p].bb, g = Math.max(b[2] - b[0], b[3] - b[1]) * .05; return { key: 'si' + p, etiket: 'Silüet: ' + IL[p].a, kart: `<div class="qk">Bu şekil hangi il?</div><svg class="qsil" viewBox="${b[0] - g} ${b[1] - g} ${b[2] - b[0] + 2 * g} ${b[3] - b[1] + 2 * g}"><path d="${IL[p].d}"/></svg>`, dogru: [p] }; } },
  kimim: { grp: 'Bulmaca', ad: 'Ben Hangi İlim?', e: '❓', bg: ['#fef3c7', '#fde68a'], ac: 'İpuçlarını oku, ili bul.',
    soru: H => { kgBilgi(ILS.map(x => x.p)); const p = rnd(H.havuz).p, x = IL[p], A = kgKarisik([KGB.yemek[p] && 'Lezzetim: ' + esc(rnd(KGB.yemek[p])), KGB.yer[p] && KGB.yer[p].length && 'Bende: ' + esc(rnd(KGB.yer[p])), KGB.ilce[p] && 'İlçem: ' + esc(rnd(KGB.ilce[p]))].filter(Boolean)).slice(0, 2); return { key: 'km' + p, etiket: 'Ben hangi ilim? ' + x.a, kart: `<div class="qk">Ben hangi ilim?</div><div class="qip"><div>${BOLGE_OF[p]} Bölgesi'ndeyim</div><div>${IL[rnd(x.n)].a} ile komşuyum</div>${A.map(a => `<div>${a}</div>`).join('')}</div>`, dogru: [p] }; } },
  anagram: { grp: 'Bulmaca', ad: 'Karışık Harfler', e: '🔁', bg: ['#dcfce7', '#bbf7d0'], ac: 'Harfleri sırala, ili haritada bul.',
    soru: H => { const p = rnd(H.havuz).p, h = kgHarfler(IL[p].a); let k, t = 0; do k = kgKarisik(h); while (k.join('') === h.join('') && t++ < 20); return { key: 'an' + p, etiket: IL[p].a, kart: `<div class="qk">Harfleri sırala, ili bul</div><div class="qharf">${k.map(c => `<b>${c}</b>`).join('')}</div>`, dogru: [p] }; } },
  kopru: { grp: 'Bulmaca', ad: 'Köprü İl', e: '🌉', bg: ['#e0f2fe', '#bae6fd'], ac: 'İki ile birden komşu olan ili bul.',
    adet: set => [...set].filter(p => komsu(p).filter(q => set.has(q)).length > 1).length,
    soru: H => { const set = hset(H); for (let i = 0; i < 200; i++) { const m = rnd([...set]), N = kgKarisik(komsu(m)); if (N.length < 2) continue; const c = N.slice(1).find(q => !komsu(N[0]).includes(q)); if (!c) continue; const a = N[0], dg = komsu(a).filter(q => komsu(c).includes(q) && set.has(q)); if (dg.length) return { key: 'kp' + a + '-' + c, etiket: `${IL[a].a} ile ${IL[c].a} arası`, kart: `<div class="qk">İkisine de komşu olan ili bul</div><div class="qbig">${IL[a].a}<br><small>ve</small><br>${IL[c].a}</div>`, dogru: dg }; } return { key: 'x', kart: '', dogru: [] }; } },
  yon: { grp: 'Bulmaca', ad: 'Pusula', e: '🧭', bg: ['#fee2e2', '#fecaca'], ac: 'Bir ilin kuzeyindeki, doğusundaki komşusu hangisi?',
    adet: set => set.size < 10 ? 0 : set.size,
    soru: H => { const set = hset(H), Y = [['kuzeyinde', 0], ['doğusunda', 90], ['güneyinde', 180], ['batısında', 270]]; for (let i = 0; i < 300; i++) { const p = rnd([...set]), [ad, a] = rnd(Y), f = komsu(p).map(q => { const d = (Math.atan2(IL[q].l[0] - IL[p].l[0], IL[p].l[1] - IL[q].l[1]) * 180 / Math.PI + 360) % 360, u = Math.abs(d - a); return [q, Math.min(u, 360 - u)]; }), dg = f.filter(x => x[1] <= 50 && set.has(x[0])).map(x => x[0]); if (dg.length && f.some(x => x[1] <= 22 && set.has(x[0]))) return { key: 'yn' + p + ad, etiket: `${IL[p].a} ilinin ${ad}`, kart: `<div class="qk">Komşusu olan bir il bul</div><div class="qbig">${IL[p].a}</div><div class="qsub">ilinin <b>${ad}</b></div>`, dogru: dg }; } return { key: 'x', kart: '', dogru: [] }; } },
  ikili: { grp: 'Bulmaca', ad: 'Hangisi Daha…', e: '⚖️', bg: ['#cffafe', '#a5f3fc'], ac: 'İki ilden doğru olanı haritada göster.',
    adet: set => set.size > 3 ? set.size : 0,
    soru: H => { const K = [['daha kalabalık', x => x.nf, 1], ['nüfusu daha az', x => x.nf, -1], ['yüzölçümü daha büyük', x => x.km, 1], ['yüzölçümü daha küçük', x => x.km, -1], ['ilçesi daha çok', x => ILCELERI[x.p].length, 1]]; for (let i = 0; i < 200; i++) { const [a, b] = kgKarisik(H.havuz), k = rnd(K), u = k[1](a), v = k[1](b); if (Math.max(u, v) < Math.min(u, v) * 1.3) continue; const w = (u > v ? 1 : -1) === k[2] ? a : b; return { key: 'ik' + a.p + '-' + b.p + k[0], etiket: `${k[0]}: ${a.a} / ${b.a}`, kart: `<div class="qk">Hangisi ${k[0]}?</div><div class="qbig">${a.a}<br><small>ya da</small><br>${b.a}</div>`, dogru: [w.p] }; } return { key: 'x', kart: '', dogru: [] }; } },
  ilce: { grp: 'Bulmaca', ad: 'İlçe Avı', e: '🏘️', bg: ['#ffedd5', '#fed7aa'], ac: 'Bu ilçe hangi ilde?',
    adet: set => { kgBilgi([...set]); return [...set].filter(p => KGB.ilce[p]).length; },
    soru: H => { kgBilgi(ILS.map(x => x.p)); const p = rnd(H.havuz.filter(x => KGB.ilce[x.p])).p, a = rnd(KGB.ilce[p]); return { key: 'il' + a, etiket: '🏘️ ' + a, kart: `<div class="qk">Bu ilçe hangi ilde?</div><div class="qbig"><span class="qe">🏘️</span>${esc(a)}</div>`, dogru: [p] }; } }
};
function fizSay(K, set) { return K.reduce((a, k) => a + FIZ[k].filter(o => o.il.some(p => set.has(p))).length, 0); }
function fizSoru(H, K, baslik, pre) {
  const set = hset(H), A = K.flatMap(k => FIZ[k].map((o, i) => ({ k, o, i }))).filter(a => a.o.il.some(p => set.has(p))), { k, o, i } = rnd(A);
  const ik = fizIk(k, o), x = o.pt ? o.pt[Math.floor(o.pt.length / 2)] : [o.x, o.y];
  const alt = k === 'zirve' ? `${o.h.toLocaleString('tr-TR')} m${o.v ? ' · volkanik dağ' : ''}` : k === 'dag' ? 'Sıradağ' : k === 'gol' ? `${o.t} gölü` : k === 'kiyi' ? o.t : FZ_TUR[k][0] + (o.e ? ` · ≈ ${nf(o.e)} m` : '');
  return { key: pre + k + i, etiket: ik + ' ' + o.ad, nokta: { x: x[0], y: x[1], ik }, kart: `<div class="qk">${baslik}</div><div class="qbig"><span class="qe">${ik}</span>${esc(o.ad)}</div><div class="qsub">${esc(alt)}</div>`, dogru: o.il.filter(p => set.has(p)) };
}
const OY = { kisi: 1, sayi: 10, bolge: '', grp: '' };
/* takımlar ve sınıf skor tablosu */
const TAKIM = [['🔵', '#2563eb', 'Mavi'], ['🔴', '#dc2626', 'Kırmızı'], ['🟢', '#15803d', 'Yeşil'], ['🟣', '#9333ea', 'Mor']];
let TAKIM_AD = TAKIM.map(t => t[2]);
try { const a = JSON.parse(localStorage.getItem('tatlas_takim') || 'null'); if (Array.isArray(a)) TAKIM_AD = TAKIM.map((t, i) => (a[i] || '').trim() || t[2]); } catch (e) { }
const takimAdi = i => TAKIM[i][0] + ' ' + esc(TAKIM_AD[i]);
function takimAdYaz(i, v) { TAKIM_AD[i] = (v || '').trim().slice(0, 24) || TAKIM[i][2]; try { localStorage.setItem('tatlas_takim', JSON.stringify(TAKIM_AD)); } catch (e) { } panel(); }
function skorOku() { try { return JSON.parse(localStorage.getItem('tatlas_skor') || '{}') || {}; } catch (e) { return {}; } }
function skorYaz(G) {
  const T = skorOku(), en = Math.max(...G.puan);
  G.puan.forEach((v, i) => { const ad = TAKIM_AD[i], o = T[ad] || (T[ad] = { puan: 0, oyun: 0, gal: 0, dogru: 0 }); o.puan += v; o.oyun++; if (v === en && v > 0) o.gal++; o.dogru += G.takDogru[i]; });
  try { localStorage.setItem('tatlas_skor', JSON.stringify(T)); } catch (e) { }
}
function skorSifirla() { if (!confirm('Sınıf skor tablosu silinsin mi?')) return; try { localStorage.removeItem('tatlas_skor'); } catch (e) { } panel(); }
function skorTablosuHTML() {
  const L = Object.entries(skorOku()).sort((a, b) => b[1].gal - a[1].gal || b[1].puan - a[1].puan);
  if (!L.length) return OY.kisi > 1 ? '<div class="skor bos">🏆 Sınıf skor tablosu takım oyunlarından sonra burada birikir.</div>' : '';
  return `<div class="skor"><div class="skb"><b>🏆 Sınıf skor tablosu</b><button class="lnk" onclick="skorSifirla()">Sıfırla</button></div>
    <table><thead><tr><th>#</th><th>Takım</th><th title="Kazanılan oyun">Galibiyet</th><th>Oyun</th><th>Toplam puan</th></tr></thead><tbody>${L.map(([ad, o], i) => `<tr><td>${i + 1}</td><td>${esc(ad)}</td><td><b>${o.gal}</b></td><td>${o.oyun}</td><td>${o.puan}</td></tr>`).join('')}</tbody></table></div>`;
}
try { SFX.on = localStorage.getItem('tatlas_ses') !== '0'; } catch (e) { }
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function oyAyar(k, v) { OY[k] = v; SFX.tik(); panel(); }
function sesDegis() { SFX.on = !SFX.on; try { localStorage.setItem('tatlas_ses', SFX.on ? '1' : '0'); } catch (e) { } if (SFX.on) SFX.ok(); else SFX.sus(); const b = $('#bSes'); if (b) b.textContent = SFX.on ? '🔊' : '🔇'; }
function enIyi(k, b) { try { return +localStorage.getItem('tatlas_best_' + k + (b || '')) || 0; } catch (e) { return 0; } }
function enIyiYaz(k, b, v) { try { if (v > enIyi(k, b)) { localStorage.setItem('tatlas_best_' + k + (b || ''), v); return true; } } catch (e) { } return false; }
const sesBtn = () => `<button class="tb" id="bSes" onclick="sesDegis()" title="Ses efektleri">${SFX.on ? '🔊' : '🔇'}</button>`;

function panelOyun() {
  const G = S.game;
  if (!G) {
    const opt = (k, list) => `<div class="opt">${list.map(([v, a]) => `<button class="${OY[k] === v ? 'on' : ''}" onclick="oyAyar('${k}',${typeof v === 'string' ? `'${v}'` : v})">${a}</button>`).join('')}</div>`;
    const aset = new Set((OY.bolge ? BOLGELER[OY.bolge].il : ILS.map(x => x.p)));
    const gruplar = [...new Set(Object.values(OYUNLAR).map(o => o.grp))];
    if (!gruplar.includes(OY.grp)) OY.grp = gruplar[0];
    const gIk = { 'Temel': '🗺️', 'Tarım ve ekonomi': '🌾', 'Kültür ve gezi': '🧳', 'Fiziki coğrafya': '🏔️', 'Bulmaca': '🧩' };
    const seg = `<div class="kseg${gruplar.length === 3 ? ' g3' : gruplar.length === 5 ? ' g5' : ''}">${gruplar.map(g => `<button class="${g === OY.grp ? 'on' : ''}" onclick="OY.grp='${g}';SFX.tik();panel()"><span>${gIk[g] || '🎯'}</span>${g}<small>${Object.values(OYUNLAR).filter(o => o.grp === g).length} oyun</small></button>`).join('')}</div>`;
    const ybKart = OY.grp === 'Temel' ? [[0, '🧩 İl Yapbozu', 'İlleri sürükleyip haritadaki yerine bırak.'], [1, '🧩 Gizli Yapboz', 'İl adı yazmaz; şekline bakarak yerleştir.']].map(([i, ad, ac]) => { const b = ybEnIyi(OY.bolge, i); return `<button class="gt" style="--c1:#fef9c3;--c2:#fde68a" onclick="OY.isimsiz=${!!i};yapbozBasla()"><span class="e">${i ? '❓' : '🧩'}</span><span class="t"><b>${ad.slice(3)}</b><small>${ac}</small>${b ? `<em>⏱️ ${sureYaz(b)}</em>` : ''}</span><span class="go">▶</span></button>`; }).join('') : '';
    const kartlar = ybKart + Object.entries(OYUNLAR).filter(([, o]) => o.grp === OY.grp).map(([k, o]) => { const b = enIyi(k, o.tumu ? '' : OY.bolge); const yok = !o.tumu && o.adet && o.adet(aset) < 3;
      return `<button class="gt" ${yok ? 'disabled title="Bu bölgede yeterli soru yok"' : ''} style="--c1:${o.bg[0]};--c2:${o.bg[1]}" onclick="oyunBasla('${k}')"><span class="e">${o.e}</span><span class="t"><b>${o.ad}</b><small>${yok ? 'Bu bölgede soru yok' : o.ac}</small>${b ? `<em>🏆 ${b}</em>` : ''}</span><span class="go">▶</span></button>`; }).join('');
    const body = `<a class="cnkatk" href="?katil"><span>📱</span><b>Canlı yarışmaya katıl<small>Öğretmeninin verdiği 6 haneli kodla</small></b><i>›</i></a>
    <div class="gayar">
      <div class="ayar"><label>Oyuncu</label>${opt('kisi', [[1, '👤 Tek'], [2, '⚔️ 2 takım'], [3, '3 takım'], [4, '4 takım']])}</div>
      <div class="ayar"><label>Soru</label>${opt('sayi', [[10, '10'], [20, '20'], [30, '30']])}</div>
      <div class="ayar"><label for="oyAlan">Alan</label><select id="oyAlan" aria-label="Oyun alanı (bölge)" onchange="OY.bolge=this.value;panel()"><option value="">Tüm Türkiye</option>${Object.keys(BOLGELER).map(b => `<option ${OY.bolge === b ? 'selected' : ''} value="${b}">${b} Bölgesi</option>`).join('')}</select></div>
    </div>
    ${OY.kisi > 1 ? `<div class="takimlar">${TAKIM.slice(0, OY.kisi).map((t, i) => `<label style="--pc:${t[1]}"><span>${t[0]}</span><input value="${esc(TAKIM_AD[i])}" maxlength="24" aria-label="${i + 1}. takımın adı" onchange="takimAdYaz(${i},this.value)"></label>`).join('')}</div>` : ''}
    ${SES.var ? `<label class="kmac"><input type="checkbox" ${SES.oku ? 'checked' : ''} onchange="okumaDegis()"> 🗣️ Soruları sesli oku (tahtada dinleme çalışması)</label>` : ''}
    <div class="kural"><div class="kb">📋 Kurallar</div><div class="kgr">
      <div title="Her doğru cevap 10 puan"><span>✅</span><b>+10</b><small>doğru</small></div>
      <div title="Hızlı cevaplarsan 10 puana kadar bonus"><span>⚡</span><b>+10</b><small>hız bonusu</small></div>
      <div title="Art arda 3 doğruda seri bonusu"><span>🔥</span><b>+5</b><small>3'lü seri</small></div>
      <div title="İpucu kullanmak 5 puan götürür"><span>💡</span><b>−5</b><small>ipucu</small></div>
    </div><p>Cevabı haritada ile dokunarak ver. Takım oyunlarında takımlar sırayla oynar; sonuçlar sınıf skor tablosuna eklenir.</p></div>
    ${seg}<div class="gtlist">${kartlar}</div>${skorTablosuHTML()}`;
    shell({ over: 'Oyunlar', title: 'Harita oyunları', act: sesBtn(), sub: 'Ayarları seçin, sonra bir oyun başlatın.', body });
    return;
  }
  const oyuncular = G.kisi > 1 ? `<div class="score k${G.kisi}">${G.puan.map((v, i) => `<div class="p ${G.sira === i && !G.bitti ? 'on' : ''}" style="--pc:${TAKIM[i][1]}"><span>${takimAdi(i)}</span><b>${v}</b></div>`).join('')}</div>` : '';
  if (G.bitti) {
    const sure = Math.round((G.bitis - G.bas) / 1000);
    let sonuc = G.dogru >= G.toplam * .9 ? '🏆 Muhteşem!' : G.dogru >= G.toplam * .6 ? '👏 Çok iyi!' : '💪 Tekrar dene!';
    if (G.kisi > 1) { const en = Math.max(...G.puan), K = G.puan.map((v, i) => v === en ? i : -1).filter(i => i >= 0); sonuc = K.length > 1 ? '🤝 Berabere: ' + K.map(takimAdi).join(', ') : takimAdi(K[0]) + ' kazandı!'; }
    shell({ over: `${G.def.e} ${G.def.ad}`, title: 'Oyun bitti', act: sesBtn(), body: `<div class="final">${sonuc}</div>${G.rekor ? '<div class="rekor">🎉 Yeni rekor!</div>' : ''}${oyuncular}
      <div class="tiles" style="margin-bottom:14px">${G.kisi === 1 ? tile('Puan', G.toplamPuan) : ''}${tile('Doğru', G.dogru + ' / ' + G.toplam)}${tile('Süre', Math.floor(sure / 60) + ':' + String(sure % 60).padStart(2, '0'))}${tile('En uzun seri', '🔥 ' + G.enSeri)}</div>
      <button class="btn big" onclick="oyunBasla('${G.k}')">🔁 Yeniden oyna</button><div style="height:8px"></div><button class="btn alt big" onclick="oyunBitir()">Oyunlara dön</button>
      ${gecmisHTML(G, 30)}` });
    return;
  }
  const tek = G.kisi === 1 ? `<div class="hud"><div><span>Puan</span><b id="gPuan">${G.toplamPuan}</b></div><div><span>Seri</span><b>${G.seri ? '🔥 ' + G.seri : '–'}</b></div><div><span>Doğru</span><b style="color:#16a34a">${G.dogru}</b></div><div><span>Yanlış</span><b style="color:#dc2626">${G.yanlis}</b></div></div>` : '';
  const kim = G.kisi > 1 ? `<div class="sira" style="--pc:${TAKIM[G.sira][1]}">Sıra: ${takimAdi(G.sira)}</div>` : '';
  shell({
    over: `${G.def.e} ${G.def.ad}${G.bolge ? ' · ' + G.bolge : ''}`, title: `Soru ${G.n} / ${G.toplam}`, act: `<div class="row" style="flex-wrap:nowrap">${sesBtn()}<span class="pill" id="gTime">0:00</span></div>`,
    body: `<div class="progress"><i style="width:${(G.n - 1) / G.toplam * 100}%"></i></div>${tek}${oyuncular}${kim}
    <div class="qcard" id="qcard" style="--c1:${G.def.bg[0]};--c2:${G.def.bg[1]}">${G.q.kart}</div>
    <div class="fb" id="gFb"></div>
    <div class="gbtns"><button class="btn alt" onclick="ipucu()" ${G.q.ipucu ? 'disabled' : ''}>💡 İpucu <small>−5</small></button><button class="btn alt" onclick="oyunSonraki(true)">⏭ Pas</button><button class="btn alt" onclick="oyunBitir()">✕ Bitir</button></div>${kilitDugme()}
    ${gecmisHTML(G, 6)}`
  });
}
function gecmisHTML(G, n) {
  if (!G.gecmis.length) return '';
  return `<h3 style="margin-top:18px">Son cevaplar</h3><div class="gecmis">${G.gecmis.slice(0, n).map(h => `<div class="${h.ok ? 'ok' : 'no'}"><span>${h.ok ? '✔' : '✘'}</span><span class="nm">${h.metin}</span><b>${h.ok ? '+' + h.puan : h.pas ? 'pas' : '0'}</b></div>`).join('')}</div>`;
}
function oyunBasla(k) {
  if (window.klvKarsilandi && $('#klvHos')) klvKarsilandi(); // karşılama kartı haritayı kapatmasın
  const def = OYUNLAR[k];
  const bolge = def.tumu ? '' : OY.bolge;
  const havuz = bolge ? BOLGELER[bolge].il.map(p => IL[p]) : ILS;
  S.mode = 'oyun'; setTabs();
  S.game = { k, def, bolge, havuz, kisi: OY.kisi, sira: 0, puan: Array(OY.kisi).fill(0), takDogru: Array(OY.kisi).fill(0), toplamPuan: 0, seri: 0, enSeri: 0, n: 0, toplam: OY.sayi, dogru: 0, yanlis: 0, bas: Date.now(), kilit: false, sorulan: new Set(), gecmis: [] };
  S.view = 'tr'; S.il = null; S.layer = null; S.ptab = null;
  history.replaceState(null, '', location.pathname + location.search);
  document.body.dataset.v = 'tr';
  oyunSonraki(); paint(); crumb(); note();
  if (bolge) { const bb = havuz.reduce((a, x) => [Math.min(a[0], x.bb[0]), Math.min(a[1], x.bb[1]), Math.max(a[2], x.bb[2]), Math.max(a[3], x.bb[3])], [1e9, 1e9, -1e9, -1e9]); animVB(fitBox(bb, .06)); }
  else animVB(homeBox());
  SFX.basla();
  clearInterval(S.timer); S.timer = setInterval(() => { const t = $('#gTime'); if (t && S.game && !S.game.bitti) { const s = Math.round((Date.now() - S.game.bas) / 1000); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
}
function soruMetni(q) { if (q.etiket) return q.etiket; return q.kart.replace(/<div class="qk">.*?<\/div>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function oyunSonraki(pas) {
  const G = S.game; if (!G) return;
  if (pas && G.q) { G.yanlis++; G.seri = 0; G.gecmis.unshift({ ok: false, pas: true, metin: soruMetni(G.q) }); if (G.kisi > 1) G.sira = (G.sira + 1) % G.kisi; SFX.tik(); }
  if (G.n >= G.toplam) {
    G.bitti = true; G.bitis = Date.now();
    G.rekor = G.kisi === 1 && enIyiYaz(G.k, G.bolge, G.toplamPuan);
    if (G.kisi > 1) skorYaz(G);
    panel(); SFX.bitti(); if (G.kisi > 1 || G.dogru >= G.toplam * .6) konfeti();
    return;
  }
  let q, tries = 0; do { q = G.def.soru(G); tries++; } while ((G.sorulan.has(q.key) || !q.dogru.length) && tries < 60);
  G.sorulan.add(q.key); G.q = q; G.n++; G.kilit = false; G.qBas = Date.now(); panel();
  if (SES.oku) seslendir((q.kart.match(/<div class="qk">(.*?)<\/div>/) || [, ''])[1] + '. ' + soruMetni(q));
}
function ipucu() {
  const G = S.game; if (!G || G.kilit || G.q.ipucu) return;
  G.q.ipucu = true; SFX.ipucu();
  const d = G.q.dogru;
  let paths, msg;
  if (d.length === 1) { const b = BOLGE_OF[d[0]]; paths = BOLGELER[b].il; msg = `💡 Cevap <b>${b} Bölgesi</b>'nde.`; }
  else { const p = rnd(d); paths = [p]; msg = `💡 Doğru illerden biri parlıyor.`; }
  paths.forEach(p => ilPaths[p].classList.add('hintreg'));
  setTimeout(() => paths.forEach(p => ilPaths[p].classList.remove('hintreg')), 2600);
  $('#gFb').innerHTML = `<span style="color:#b45309">${msg}</span>`;
  const b = panelEl.querySelector('.gbtns button'); if (b) b.disabled = true;
}
function floatTxt(txt, x, y, c) {
  const d = document.createElement('div'); d.className = 'fx'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = c;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
}
function haritaYaz(p, cls) {
  const x = IL[p], fs = fontSize() * 1.25;
  const t = el('text', { x: x.l[0], y: x.l[1], 'font-size': fs, class: 'gl ' + cls }, x.a);
  gLbl.appendChild(t); setTimeout(() => t.remove(), 1500);
}
function gameClick(p, path, ev) {
  const G = S.game; if (!G || G.bitti) return;
  if (G.kilit) { if (G.gecer && performance.now() > G.gecer) oyunGec(); return; } // cevap görüldükten sonra haritaya dokunan beklemeden sıradaki soruya geçer
  if (G.bolge && !BOLGELER[G.bolge].il.includes(p)) return;
  G.kilit = true; const ok = G.q.dogru.includes(p); const fb = $('#gFb');
  if (G.q.nokta) { const n = G.q.nokta, t = ikonEl(n.ik || noktaIk(n), n.x, n.y, fontSize() * 2.6); t.classList.add('gpin'); gLbl.appendChild(t); setTimeout(() => t.remove(), ok ? 1100 : 2100); }
  const cx = ev ? ev.clientX : innerWidth / 2, cy = ev ? ev.clientY : innerHeight / 2;
  path.classList.add(ok ? 'flash-ok' : 'flash-bad', 'pop');
  haritaYaz(p, ok ? 'ok' : 'no');
  if (ok) {
    const sn = (Date.now() - G.qBas) / 1000;
    G.seri++; G.enSeri = Math.max(G.enSeri, G.seri);
    let kaz = 10 + Math.max(0, 10 - Math.floor(sn)) + (G.seri >= 3 ? 5 : 0) - (G.q.ipucu ? 5 : 0);
    kaz = Math.max(1, kaz);
    G.dogru++; G.toplamPuan += kaz; if (G.kisi > 1) { G.puan[G.sira] += kaz; G.takDogru[G.sira]++; }
    G.gecmis.unshift({ ok: true, puan: kaz, metin: IL[p].a });
    fb.innerHTML = `<span style="color:#16a34a">✔ Doğru! ${IL[p].a}${G.seri >= 3 ? ` · 🔥 ${G.seri} seri` : ''}</span>`;
    floatTxt('+' + kaz, cx, cy, '#16a34a');
    G.seri >= 3 && G.seri % 3 === 0 ? SFX.seri() : SFX.ok();
    const qc = $('#qcard'); if (qc) qc.classList.add('good');
  } else {
    G.yanlis++; G.seri = 0;
    G.gecmis.unshift({ ok: false, metin: `${soruMetni(G.q)} → ${IL[p].a}` });
    fb.innerHTML = `<span style="color:#dc2626">✘ Bu ${IL[p].a}. ${G.q.dogru.length === 1 ? 'Doğrusu: <b>' + IL[G.q.dogru[0]].a + '</b>' : 'Doğru iller yanıp sönüyor.'}</span>`;
    G.q.dogru.forEach(q => ilPaths[q].classList.add('hint-ok'));
    if (G.q.dogru.length === 1) setTimeout(() => haritaYaz(G.q.dogru[0], 'ok'), 250);
    floatTxt('✘', cx, cy, '#dc2626'); SFX.bad();
    const qc = $('#qcard'); if (qc) { qc.classList.remove('shake'); void qc.offsetWidth; qc.classList.add('shake'); }
  }
  if (G.kisi > 1) G.sira = (G.sira + 1) % G.kisi;
  clearTimeout(oyunGec.z); G.gecer = performance.now() + (ok ? 300 : 700); oyunGec.G = G; oyunGec.z = setTimeout(oyunGec, ok ? 750 : 1900);
}
function oyunGec() {
  clearTimeout(oyunGec.z); if (!S.game || S.game !== oyunGec.G) return; S.game.gecer = 0;
  document.querySelectorAll('.flash-ok,.flash-bad,.hint-ok,.pop').forEach(e => e.classList.remove('flash-ok', 'flash-bad', 'hint-ok', 'pop')); gLbl.querySelectorAll('.gl,.gpin').forEach(t => t.remove()); oyunSonraki();
}
function oyunBitir() { S.game = null; clearInterval(S.timer); S.mode = 'oyun'; render(); animVB(homeBox()); }
function konfeti() {
  const c = document.createElement('canvas'); c.className = 'konfeti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), R = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
  const P = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: rnd(R), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  const t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (t - t0 < 2600) requestAnimationFrame(f); else c.remove();
  })(t0);
}
