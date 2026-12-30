/* Türkiye Atlası — köyler (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= KÖYLER (OpenStreetMap + çevrimdışı paket) ================= */
const KOY = {};
const KTUR = { village: 'Köy', hamlet: 'Mezra', neighbourhood: 'Mahalle', quarter: 'Mahalle', suburb: 'Mahalle', town: 'Belde', city: 'Şehir' };
const KRENK = { 'Köy': '#16a34a', 'Mahalle': '#2563eb', 'Mezra': '#a16207', 'Belde': '#9333ea', 'Şehir': '#dc2626' };
const KALAN_RENK = ['#e8f5e9', '#e3f2fd', '#fff3e0', '#f3e5f5', '#fffde7', '#e0f7fa'];
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://z.overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const K_ = Math.cos(39 * Math.PI / 180), S_ = 26;
const toLL = (x, y) => [x / (K_ * S_) + 25.6, 42.15 - y / S_];
const toXY = (lon, lat) => [(lon - 25.6) * K_ * S_, (42.15 - lat) * S_];


/* ---- resmî köy/mahalle listesi (TÜİK 2025, uygulamaya gömülü, internetsiz) ---- */
const ESL = new WeakSet();
/* köy/mahalle verisi ayrı dosyada (data/koy.js) — gerekince yüklenir */
let KV_DURUM = 0;
function koyVeriYukle() {
  if (GEO.resmi) return true;
  if (window.KOY_VERI) { GEO.resmi = window.KOY_VERI; return true; }
  if (KV_DURUM === 1) return false; KV_DURUM = 1;
  const s = document.createElement('script'); s.src = 'data/koy.js' + (window.SURUM ? '?v=' + SURUM['data/koy.js'] : '');
  s.onload = () => { GEO.resmi = window.KOY_VERI; KV_DURUM = 2; koyVeriHazir(); };
  s.onerror = () => { KV_DURUM = 0; const n = $('#kvNot'); if (n) n.textContent = 'Köy verisi (data/koy.js) yüklenemedi.'; };
  document.head.appendChild(s);
  return false;
}
function koyVeriHazir() {
  if (!GEO.resmi) return;
  for (const k in RESMI_C) delete RESMI_C[k]; RIDX = null;
  if (S.view === 'ilce' && S.ilce != null) { delete KOY[S.ilce]; koyYukle(S.ilce); }
  if (S.resmiHedef && S.view === 'ilce') resmiHedefUygula();
  if (S.view !== 'tr') panel();
  if (qIn.value.trim()) aramaYap();
}
function resmi(i) {
  if (RESMI_C[i]) return RESMI_C[i];
  if (!koyVeriYukle()) return [];
  const s = GEO.resmi[i];
  return RESMI_C[i] = s ? s.split('|').map((r, j) => { const [ad, nf_, t_, pk, x, y] = r.split(','); const o = { ad, nf: +nf_ || 0, tur: t_ === 'K' || t_ === 'Q' ? 'Köy' : 'Mahalle', pk, j, n: norm(ad), osm: t_ === 'Q' || t_ === 'P' }; if (x !== undefined) { o.x = +x; o.y = +y; } return o; }) : [];
}
function eslestir(i) { if (!KOY[i] || KOY[i].durum !== 'tamam') koyYukle(i); }
let RIDX = null;
function resmiAra(v) {
  if (!koyVeriYukle()) return [];
  if (!RIDX) { RIDX = []; for (const i in GEO.resmi) { const x = ILCE[i], il = IL[x.p], ia = x.a === 'Merkez' ? il.a + ' Merkez' : x.a; resmi(i).forEach(r => RIDX.push({ p: x.p, n: r.n, n2: r.n + ' ' + norm(ia) + ' ' + norm(il.a), t: r.ad, s: `${r.tur} · ${ia} / ${il.a}${r.nf ? ' · ' + nf(r.nf) + ' kişi' : ''}`, h: `il/${x.p}/${encodeURIComponent(x.a)}/r/${encodeURIComponent(r.ad)}` })); } }
  const tk = v.split(' ').filter(Boolean), out = [];
  for (const o of RIDX) { if (tk.every(k => o.n2.includes(k))) { out.push(o); if (out.length > 400) break; } }
  return out;
}
function resmiSec(j) { S.koy = null; S.resmi = j; S.ptab = null; koyCiz(); panel(); }
function resmiHedefUygula() {
  if (!koyVeriYukle()) return;
  const ad = S.resmiHedef; S.resmiHedef = null; const L = resmi(S.ilce); const r = L.find(z => z.ad === ad); if (!r) return;
  koyYukle(S.ilce);
  if (r.o !== undefined) koySec(r.o, true); else { S.resmi = r.j; S.koy = null; panel(); S.resmiBekle = r.j; }
}
function panelResmi() {
  const i = S.ilce, x = ILCE[i], il = IL[x.p], r = resmi(i)[S.resmi];
  const ayni = resmi(i).filter(z => z.tur === r.tur && !z.osm).sort((a, b) => b.nf - a.nf), sira = ayni.indexOf(r) + 1;
  const D = KOY[i], yuk = D && D.durum === 'yukleniyor';
  const body = `<div class="tiles" style="margin-bottom:12px">${tile('Yerleşim türü', r.tur)}${tile('Nüfus (2025)', nf(r.nf) + ' kişi', 'TÜİK ADNKS')}${tile(`İlçedeki ${r.tur.toLocaleLowerCase('tr')} sırası`, sira + '. / ' + ayni.length, 'nüfusa göre')}${tile('Posta kodu', r.pk || '—')}</div>
  <p>${esc(r.ad)}, ${il.a} iline bağlı ${esc(x.a)} ilçesinin ${r.tur === 'Köy' ? 'köylerinden' : 'mahallelerinden'} biridir. 2025 yılı nüfusu ${nf(r.nf)} kişidir ve ilçedeki ${ayni.length} ${r.tur.toLocaleLowerCase('tr')} arasında nüfusa göre ${sira}. sıradadır.</p>
  <div class="box"><b>📍 Haritadaki konumu</b><p class="muted" style="margin:6px 0 0">Bu ${r.tur.toLocaleLowerCase('tr')} OpenStreetMap kayıtlarında aynı adla bulunamadığı için haritada gösterilemiyor. Şehir içi mahallelerde bu sık görülür.</p></div>
  <div class="src">Nüfus ve posta kodu: TÜİK MEDAS / ADNKS 2025, PTT (turkiye-api derlemesi).</div>`;
  shell({ over: `<span class="pl">${r.tur}</span> ${esc(x.a)} · ${il.a}`, title: esc(r.ad), act: `<button class="tb" onclick="koyGeri()" title="${esc(x.a)} ilçesine dön">↩</button>`, body });
}

/* ---- geometri: yol çözümleme, nokta-içinde, Voronoi ---- */
const RNG = {};
function halkalar(d) {
  const tk = d.match(/[Mlz]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; const R = []; let cur = null, x = 0, y = 0, i = 0, cmd = 'l';
  while (i < tk.length) {
    const t = tk[i];
    if (t === 'M') { x = +tk[i + 1]; y = +tk[i + 2]; cur = [[x, y]]; R.push(cur); i += 3; cmd = 'l'; continue; }
    if (t === 'l') { cmd = 'l'; i++; continue; }
    if (t === 'z') { i++; continue; }
    x += +tk[i]; y += +tk[i + 1]; cur.push([x, y]); i += 2;
  }
  return R;
}
function ilceHalka(i) { if (!RNG[i]) { const R = halkalar(ILCE[i].d); let b = [1e9, 1e9, -1e9, -1e9]; R.forEach(r => r.forEach(([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; })); RNG[i] = { R, b }; } return RNG[i]; }
function pip(R, x, y) { let c = false; for (const r of R) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const [xa, ya] = r[a], [xb, yb] = r[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c; } return c; }
function ilceIcinde(i, x, y) { const H = ilceHalka(i); return x >= H.b[0] && x <= H.b[2] && y >= H.b[1] && y <= H.b[3] && pip(H.R, x, y); }
function ilceBul(x, y, iller) {
  for (const p of iller || Object.keys(IL)) { const b = IL[p].bb; if (x < b[0] - .5 || x > b[2] + .5 || y < b[1] - .5 || y > b[3] + .5) continue; for (const z of ILCELERI[p]) if (ilceIcinde(z.i, x, y)) return z.i; }
  return -1;
}
function ilceBB(i) { return ilceHalka(i).b; }
function yariDuzlem(P, mx, my, nx, ny, lab) {
  const ic = p => (p.x - mx) * nx + (p.y - my) * ny <= 0, out = [];
  for (let k = 0; k < P.length; k++) {
    const A = P[k], B = P[(k + 1) % P.length], ia = ic(A), ib = ic(B);
    const kes = () => { const da = (A.x - mx) * nx + (A.y - my) * ny, db = (B.x - mx) * nx + (B.y - my) * ny, t = da / (da - db); return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t }; };
    if (ia && ib) out.push(A);
    else if (ia && !ib) { out.push(A); out.push({ ...kes(), e: lab }); }
    else if (!ia && ib) out.push({ ...kes(), e: A.e });
  }
  return out;
}
function voronoi(S, b) {
  return S.map((s, i) => {
    let P = [{ x: b[0], y: b[1], e: -1 }, { x: b[2], y: b[1], e: -1 }, { x: b[2], y: b[3], e: -1 }, { x: b[0], y: b[3], e: -1 }];
    const R2 = () => Math.max(...P.map(p => (p.x - s.x) ** 2 + (p.y - s.y) ** 2));
    let r2 = R2();
    const O = S.map((o, j) => ({ j, d: (o.x - s.x) ** 2 + (o.y - s.y) ** 2 })).filter(q => q.j !== i && q.d > 1e-12).sort((a, c) => a.d - c.d);
    for (const q of O) {
      if (q.d > 4 * r2) break;
      const o = S[q.j]; P = yariDuzlem(P, (s.x + o.x) / 2, (s.y + o.y) / 2, o.x - s.x, o.y - s.y, q.j);
      if (P.length < 3) break; r2 = R2();
    }
    return { P, nb: [...new Set(P.map(p => p.e).filter(e => e >= 0))] };
  });
}
function konveksKes(sub, C, s) { // konkav konu halkasını konveks hücreyle kırp
  let out = sub.map(([x, y]) => ({ x, y }));
  for (let k = 0; k < C.length && out.length; k++) {
    const A = C[k], B = C[(k + 1) % C.length], nx = -(B.y - A.y), ny = B.x - A.x;
    const sg = Math.sign((s.x - A.x) * nx + (s.y - A.y) * ny) || 1;
    const ic = p => ((p.x - A.x) * nx + (p.y - A.y) * ny) * sg >= 0, src = out; out = [];
    for (let m = 0; m < src.length; m++) {
      const P = src[m], Q = src[(m + 1) % src.length], ip = ic(P), iq = ic(Q);
      const kes = () => { const dp = (P.x - A.x) * nx + (P.y - A.y) * ny, dq = (Q.x - A.x) * nx + (Q.y - A.y) * ny, t = dp / (dp - dq); return { x: P.x + (Q.x - P.x) * t, y: P.y + (Q.y - P.y) * t }; };
      if (ip && iq) out.push(Q); else if (ip && !iq) out.push(kes()); else if (!ip && iq) { out.push(kes()); out.push(Q); }
    }
  }
  return out;
}
const alanU = P => { let a = 0; for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length]; a += A.x * B.y - B.x * A.y; } return Math.abs(a / 2); };
function koyAlanlari(i, D) {
  if (D._v) return D._v;
  const idx = D.liste.map((k, j) => ({ k, j })).filter(o => o.k.tur !== 'Mezra');
  if (idx.length < 2) { D._v = { hucre: {} }; return D._v; }
  const b = ilceBB(i), pad = 1, H = ilceHalka(i);
  const V = voronoi(idx.map(o => ({ x: o.k.x, y: o.k.y })), [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]);
  const hucre = {};
  V.forEach((v, n) => {
    const k = idx[n].k, lat = k.ll[1];
    const kx = 111.32 * Math.cos(lat * Math.PI / 180) / (K_ * S_), ky = 110.57 / S_;
    let a = 0, en = null, enA = 0;
    H.R.forEach(r => { const pc = konveksKes(r, v.P, { x: k.x, y: k.y }), aa = alanU(pc); a += aa; if (aa > enA) { enA = aa; en = pc; } });
    const hc = { d: 'M' + v.P.map(p => p.x.toFixed(3) + ' ' + p.y.toFixed(3)).join('L') + 'z', nb: v.nb.map(m => idx[m].j), km: a * kx * ky };
    if (en && en.length > 2) { // adı alanın ortasına koy
      let cx = 0, cy = 0, A2 = 0;
      for (let q = 0; q < en.length; q++) { const P = en[q], Q = en[(q + 1) % en.length], c = P.x * Q.y - Q.x * P.y; A2 += c; cx += (P.x + Q.x) * c; cy += (P.y + Q.y) * c; }
      if (Math.abs(A2) > 1e-9) { cx /= 3 * A2; cy /= 3 * A2; } else { cx = k.x; cy = k.y; }
      if (!pip([en.map(p => [p.x, p.y])], cx, cy)) { cx = k.x; cy = k.y; }
      // ortadan geçen yatay genişlik
      let sol = -1e9, sag = 1e9;
      for (let q = 0; q < en.length; q++) { const P = en[q], Q = en[(q + 1) % en.length]; if ((P.y > cy) !== (Q.y > cy)) { const x = P.x + (cy - P.y) * (Q.x - P.x) / (Q.y - P.y); if (x <= cx) sol = Math.max(sol, x); else sag = Math.min(sag, x); } }
      hc.lx = cx; hc.ly = cy; hc.lw = Math.max(0, 2 * Math.min(cx - sol, sag - cx));
    }
    hucre[idx[n].j] = hc;
  });
  // açık renk ataması (komşular farklı)
  const renk = {}; Object.keys(hucre).map(Number).sort((a, c) => hucre[c].nb.length - hucre[a].nb.length).forEach(j => { const u = new Set(hucre[j].nb.map(n => renk[n])); let c = 0; while (u.has(c)) c++; renk[j] = c; });
  Object.keys(hucre).forEach(j => hucre[j].r = KALAN_RENK[renk[j] % KALAN_RENK.length]);
  D._v = { hucre }; return D._v;
}

/* ---- tarayıcı deposu (IndexedDB) ---- */
const DB = {
  p: null,
  ac() { if (!this.p) this.p = new Promise((ok, no) => { try { const r = indexedDB.open('turkiye_atlasi', 1); r.onupgradeneeded = () => r.result.createObjectStore('koy'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); return this.p; },
  async islem(mod, f) { const db = await this.ac(); return new Promise((ok, no) => { const tx = db.transaction('koy', mod), st = tx.objectStore('koy'), r = f(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error); }); },
  get(k) { return this.islem('readonly', s => s.get(k)).catch(() => null); },
  set(k, v) { return this.islem('readwrite', s => s.put(v, k)).catch(() => null); },
  async hepsi() { try { const db = await this.ac(); return await new Promise(ok => { const o = {}; const r = db.transaction('koy').objectStore('koy').openCursor(); r.onsuccess = () => { const c = r.result; if (c) { o[c.key] = c.value; c.continue(); } else ok(o); }; r.onerror = () => ok(o); }); } catch (e) { return {}; } },
  sil() { return this.islem('readwrite', s => s.clear()).catch(() => null); }
};
let KOYIDX = [];
function koyIndeksEkle(i, D) {
  const x = ILCE[i], il = IL[x.p];
  KOYIDX = KOYIDX.filter(e => e.i !== i);
  D.liste.forEach(k => { if (k.merkez) return; KOYIDX.push({ i, t: k.ad, s: `${k.tur} · ${x.a === 'Merkez' ? il.a + ' Merkez' : x.a} / ${il.a}`, h: `il/${x.p}/${encodeURIComponent(x.a)}/k/${k.id}`, n: norm(k.ad) }); });
}
async function koyDeposuYukle() {
  const H = await DB.hepsi(); let n = 0;
  for (const k in H) { if (H[k] && H[k].liste) { KOY[k] = KOY[k] || H[k]; koyIndeksEkle(+k, H[k]); n++; } }
  KOY_PAKET.ilce = n; KOY_PAKET.yer = KOYIDX.length;
  if (S.mode === 'ogretmen' && S.ogr === 'veri') panel();
}

/* ---- veri çekme ---- */
const OP_DURUM = { mesaj: '', iptal: false };
function opDurum(m) { OP_DURUM.mesaj = m; const e = $('#opDurum'); if (e) e.textContent = m; }
let OP_SIRA = 0, OP_KUYRUK = Promise.resolve();
async function overpassTek(q, sure) {
  let son = ''; OP_DURUM.iptal = false; const t0 = Date.now(), N = OVERPASS.length;
  for (let n = 0; n < N * 2; n++) {
    if (OP_DURUM.iptal) throw new Error('iptal edildi');
    if (Date.now() - t0 > 60000) break; // en fazla ~1 dakika
    const k = (OP_SIRA + n) % N, u = OVERPASS[k], ac = new AbortController(), zm = setTimeout(() => ac.abort(), sure); OP_DURUM.ac = ac;
    opDurum(`${n % N + 1}. sunucu deneniyor (${new URL(u).host})…`);
    try {
      const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ac.signal });
      clearTimeout(zm);
      if (r.ok) { OP_SIRA = k; opDurum(''); return await r.json(); }
      son = 'HTTP ' + r.status;
    } catch (e) {
      clearTimeout(zm);
      if (OP_DURUM.iptal) throw new Error('iptal edildi');
      son = e.name === 'AbortError' ? 'zaman aşımı' : (navigator.onLine === false ? 'internet yok' : 'sunucu isteği reddetti');
    }
    await new Promise(z => setTimeout(z, n === N - 1 ? 4000 : 1200)); // sunucuyu yormadan bekle
  }
  opDurum('');
  throw new Error(son || 'bağlanılamadı');
}
function overpass(q, sure = 15000) { // istekler sırayla gider, üst üste binmez
  const p = OP_KUYRUK.then(() => overpassTek(q, sure));
  OP_KUYRUK = p.catch(() => { });
  return p;
}
const yerSorgu = box => `[out:json][timeout:25];node["place"~"^(village|hamlet|neighbourhood|quarter|suburb|town|city)$"](${box});out body;`;
const sinirSorgu = box => `[out:json][timeout:25];relation["boundary"="administrative"]["admin_level"="8"](${box});out geom;`;
async function sinirEkle(ids, box) { // köy sınırları ayrı ve isteğe bağlı: gelmezse köyler yine görünür
  ids.forEach(i => { if (KOY[i]) KOY[i].sinirDurum = 'yukleniyor'; }); if (ids.includes(S.ilce)) panel();
  try {
    const v = await overpass(sinirSorgu(box), 20000);
    const G = veriAyikla(v.elements, ids);
    for (const i of ids) { if (!KOY[i] || KOY[i].durum !== 'tamam') continue; KOY[i].sinir = G[i].sinir; KOY[i].sinirTamam = true; await DB.set(i, KOY[i]); }
    if (ids.includes(S.ilce)) { koyCiz(); panel(); }
  } catch (e) { ids.forEach(i => { if (KOY[i]) KOY[i].sinirDurum = 'hata'; }); if (ids.includes(S.ilce)) { panel(); toast('Köy sınırları şu an alınamadı, biraz sonra tekrar deneyin.'); } }
  ids.forEach(i => { if (KOY[i] && KOY[i].sinirDurum === 'yukleniyor') KOY[i].sinirDurum = ''; });
}
function kutuLL(b, pad) { const [w, n] = toLL(b[0] - pad, b[1] - pad), [e, s] = toLL(b[2] + pad, b[3] + pad); return `${s.toFixed(4)},${w.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)}`; }
function veriAyikla(elements, ilceler) { // → {ilceIdx: D}
  const G = {}; ilceler.forEach(i => G[i] = { liste: [], sinir: [] });
  const set = new Set(ilceler), iller = [...new Set(ilceler.map(i => ILCE[i].p))];
  for (const el_ of elements) {
    const tg = el_.tags || {};
    if (el_.type === 'node') {
      const tur = KTUR[tg.place]; if (!tur || !tg.name) continue;
      const [x, y] = toXY(el_.lon, el_.lat); const i = ilceBul(x, y, iller); if (!set.has(i)) continue;
      const k = { id: el_.id, ad: tg['name:tr'] || tg.name, tur, ll: [+el_.lon.toFixed(5), +el_.lat.toFixed(5)], x: +x.toFixed(3), y: +y.toFixed(3), pl: tg.place };
      if (tg.population) { k.nf = parseInt(String(tg.population).replace(/\D/g, '')) || undefined; k.nfy = tg['population:date'] || tg['source:population'] || ''; }
      if (tg.ele) k.ele = parseFloat(tg.ele);
      if (tg.wikipedia) k.wiki = tg.wikipedia;
      if (tg.old_name) k.eski = tg.old_name;
      if (tg.postal_code) k.pk = tg.postal_code;
      G[i].liste.push(k);
    } else if (el_.type === 'relation' && el_.members) {
      let d = '', cx = 0, cy = 0, cn = 0;
      el_.members.forEach(m => { if (m.type === 'way' && m.geometry && m.role !== 'inner') m.geometry.forEach((g, j) => { const [x, y] = toXY(g.lon, g.lat); d += (j ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); cx += x; cy += y; cn++; }); });
      if (!cn) continue; const i = ilceBul(cx / cn, cy / cn, iller); if (set.has(i)) G[i].sinir.push(d);
    }
  }
  for (const i of ilceler) {
    const D = G[i], x0 = ILCE[i], ma = norm(x0.a === 'Merkez' ? IL[x0.p].a : x0.a);
    let m = D.liste.find(k => (k.pl === 'town' || k.pl === 'city') && norm(k.ad) === ma);
    if (m) m.merkez = true;
    D.liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    D.merkez = m ? { ad: m.ad, ll: m.ll, id: m.id } : { ad: x0.a, ll: x0.ll, sanal: true };
    D.durum = 'tamam'; D.t = Date.now();
  }
  return G;
}
function koyYukle(i) { // köy konumları data/koy.js içinde (OSM 2026-09, ODbL) — internet gerekmez
  if (!koyVeriYukle()) return;
  if (!(KOY[i] && KOY[i].durum === 'tamam')) {
    const R = resmi(i), liste = [];
    R.forEach(r => { if (r.x === undefined) return; r.o = liste.length; liste.push({ id: 'r' + r.j, ad: r.ad, tur: r.tur, x: r.x, y: r.y, ll: toLL(r.x, r.y).map(v => +v.toFixed(5)), r: r.osm ? undefined : r.j, osm: r.osm }); });
    const eski = KOY[i] || {};
    KOY[i] = { durum: 'tamam', liste, sinir: eski.sinir || [], sinirTamam: eski.sinirTamam, merkez: { ad: ILCE[i].a, ll: ILCE[i].ll } };
    if (S.ilce === i) { koyCiz(); panel(); }
  }
  hedefKoy(i);
}
function hedefKoy(i) {
  if (S.resmiBekle != null && S.ilce === i && KOY[i] && KOY[i].durum === 'tamam') { eslestir(i); const r = resmi(i)[S.resmiBekle]; S.resmiBekle = null; if (r && r.o !== undefined && S.resmi === r.j) { koySec(r.o, true); return; } }
  if (S.koyHedef == null || S.ilce !== i || !KOY[i] || KOY[i].durum !== 'tamam') return;
  const j = KOY[i].liste.findIndex(k => k.id === S.koyHedef); S.koyHedef = null;
  if (j >= 0) koySec(j, true);
}

/* ---- çevrimdışı paket ---- */
const KOY_PAKET = { ilce: 0, yer: 0, calisiyor: false, mesaj: '' };
async function ilPaketi(p) {
  const box = kutuLL(IL[p].bb, .2);
  const v = await overpass(yerSorgu(box), 30000);
  const ids = ILCELERI[p].map(z => z.i), G = veriAyikla(v.elements, ids);
  for (const i of ids) { KOY[i] = G[i]; await DB.set(i, G[i]); koyIndeksEkle(i, G[i]); }
  sinirEkle(ids, box);
  return ids.reduce((a, i) => a + G[i].liste.length, 0);
}
async function paketIndir(hepsi) {
  if (KOY_PAKET.calisiyor) return;
  const iller = hepsi ? ILS.map(x => x.p) : [+($('#pIl') || {}).value || 0].filter(Boolean);
  if (!iller.length) { toast('Bir il seçin.'); return; }
  KOY_PAKET.calisiyor = true; KOY_PAKET.dur = false; let top = 0, hata = 0;
  for (let n = 0; n < iller.length; n++) {
    if (KOY_PAKET.dur) break;
    KOY_PAKET.mesaj = `${IL[iller[n]].a} indiriliyor… (${n + 1}/${iller.length})`; KOY_PAKET.oran = n / iller.length; paketDurum();
    try { top += await ilPaketi(iller[n]); } catch (e) { hata++; }
    if (hepsi) await new Promise(r => setTimeout(r, 1500));
  }
  KOY_PAKET.calisiyor = false; KOY_PAKET.oran = 1;
  KOY_PAKET.mesaj = `${top.toLocaleString('tr-TR')} yerleşim kaydedildi${hata ? `, ${hata} il indirilemedi (tekrar deneyin)` : ''}.`;
  KOY_PAKET.ilce = Object.values(KOY).filter(d => d && d.durum === 'tamam').length; KOY_PAKET.yer = KOYIDX.length;
  if (S.mode === 'ogretmen' && S.ogr === 'veri') panel(); else toast(KOY_PAKET.mesaj);
}
function paketDurum() { const m = $('#pMsg'); if (m) m.innerHTML = `<div class="progress"><i style="width:${(KOY_PAKET.oran || 0) * 100}%"></i></div>${esc(KOY_PAKET.mesaj)}`; }
async function paketDisa() {
  const H = await DB.hepsi(); const o = {};
  for (const k in H) if (H[k] && H[k].liste) { const { _v, ...d } = H[k]; o[k] = d; }
  if (!Object.keys(o).length) { toast('Henüz kayıtlı köy verisi yok.'); return; }
  dlBlob(new Blob([JSON.stringify({ tur: 'turkiye-atlasi-koy', v: 1, tarih: new Date().toISOString(), ilce: o })], { type: 'application/json' }), 'koy_paketi.json');
}
function paketIce(inp) {
  const f = inp.files[0]; if (!f) return;
  f.text().then(async t => {
    try { const J = JSON.parse(t); let n = 0; for (const k in J.ilce) { await DB.set(+k, J.ilce[k]); KOY[k] = J.ilce[k]; koyIndeksEkle(+k, J.ilce[k]); n++; } KOY_PAKET.ilce = Object.keys(KOY).length; KOY_PAKET.yer = KOYIDX.length; toast(`${n} ilçenin köy verisi yüklendi.`); panel(); }
    catch (e) { toast('Dosya okunamadı.'); }
  });
}
async function paketSil() { if (!confirm('Kayıtlı tüm köy verileri bu tarayıcıdan silinsin mi?')) return; await DB.sil(); for (const k in KOY) delete KOY[k]; KOYIDX = []; KOY_PAKET.ilce = 0; KOY_PAKET.yer = 0; panel(); }
function paketHTML() {
  return `<h3 style="margin-top:24px">Çevrimdışı köy paketi</h3>
  <p>Köy ve mahalleler internetten (OpenStreetMap) yüklenir ve bu tarayıcıya kaydedilir. Bir kez indirdiğiniz iller internet olmadan da açılır, arama kutusunda da çıkar.</p>
  <div class="tiles" style="margin-bottom:10px">${tile('Kayıtlı ilçe', KOY_PAKET.ilce + ' / 973')}${tile('Kayıtlı yerleşim', KOY_PAKET.yer.toLocaleString('tr-TR'))}</div>
  <div class="row" style="flex-wrap:nowrap"><select id="pIl" style="flex:1"><option value="">İl seçin…</option>${[...ILS].sort((a, b) => a.a.localeCompare(b.a, 'tr')).map(x => `<option value="${x.p}">${x.a}</option>`).join('')}</select><button class="btn" onclick="paketIndir(false)">⬇️ İli indir</button></div>
  <div class="row" style="margin-top:8px"><button class="btn alt" onclick="paketIndir(true)">🗺️ Tüm Türkiye'yi indir</button>${KOY_PAKET.calisiyor ? '<button class="btn alt" onclick="KOY_PAKET.dur=true">Durdur</button>' : ''}</div>
  <div id="pMsg" class="muted" style="margin-top:8px">${KOY_PAKET.mesaj ? (KOY_PAKET.calisiyor ? `<div class="progress"><i style="width:${(KOY_PAKET.oran || 0) * 100}%"></i></div>` : '') + esc(KOY_PAKET.mesaj) : 'Tüm Türkiye yaklaşık 10–15 dakika sürer; bu sırada uygulamayı kullanmaya devam edebilirsiniz.'}</div>
  <div class="row" style="margin-top:10px"><button class="btn alt" onclick="paketDisa()">💾 Paketi dosyaya kaydet</button><label class="btn alt">📂 Paket dosyası yükle<input type="file" accept=".json" style="display:none" onchange="paketIce(this)"></label><button class="btn alt" onclick="paketSil()">🗑️</button></div>
  <p class="muted" style="margin-top:8px">Paketi dosyaya kaydedip okuldaki bilgisayara "Paket dosyası yükle" ile aktarabilirsiniz; orada internet gerekmez.</p>`;
}

/* ---- çevrimiçi köy araması ---- */
async function koyAraCevrimici(q) {
  const rx = q.replace(/[.*+?^${}()|[\]\\"]/g, '\\$&');
  const v = await overpass(`[out:json][timeout:25];node["place"~"^(village|hamlet|neighbourhood|quarter|suburb|town)$"]["name"~"^${rx}",i](35.8,25.6,42.2,44.9);out 40;`, 30000);
  return v.elements.map(e => { const [x, y] = toXY(e.lon, e.lat); const i = ilceBul(x, y); if (i < 0) return null; const z = ILCE[i], il = IL[z.p]; return { t: e.tags.name, s: `${KTUR[e.tags.place] || 'Yerleşim'} · ${z.a === 'Merkez' ? il.a + ' Merkez' : z.a} / ${il.a}`, h: `il/${z.p}/${encodeURIComponent(z.a)}/k/${e.id}` }; }).filter(Boolean);
}

/* ---- çizim ---- */
function koyCiz() {
  gKoy.innerHTML = '';
  const D = S.view === 'ilce' && KOY[S.ilce];
  if (!D || D.durum !== 'tamam' || S.game) return;
  const f = document.createDocumentFragment();
  if (S.koyAlan !== false) {
    const V = koyAlanlari(S.ilce, D);
    const cp = el('clipPath', { id: 'kclip' }); cp.appendChild(el('path', { d: ILCE[S.ilce].d })); f.appendChild(cp);
    const g = el('g', { 'clip-path': 'url(#kclip)' });
    for (const j in V.hucre) { const h = V.hucre[j]; const e = el('path', { d: h.d, class: 'kalan' + (S.koy === +j ? ' sel' : ''), 'data-k': j }); e.style.fill = S.koy === +j ? '#fecaca' : h.r; g.appendChild(e); }
    f.appendChild(g);
  }
  if (D.sinir.length) f.appendChild(el('path', { d: D.sinir.join(''), class: 'ksinir' }));
  f.appendChild(el('path', { d: ILCE[S.ilce].d, class: 'ilcekenar' }));
  D.liste.forEach((k, j) => { const c = el('circle', { cx: k.x, cy: k.y, r: 1, class: 'koy' + (S.koy === j ? ' sel' : '') + (k.merkez ? ' mrk' : ''), 'data-k': j }); c.style.fill = KRENK[k.tur]; f.appendChild(c); });
  const V2 = S.koyAlan !== false ? koyAlanlari(S.ilce, D).hucre : {};
  D.liste.forEach((k, j) => { const h = V2[j], c = h && h.lx !== undefined; f.appendChild(el('text', { x: c ? h.lx : k.x, y: c ? h.ly : k.y, 'data-c': c ? 1 : '', 'data-lw': c ? h.lw : '', class: 'koyl' + (S.koy === j ? ' sel' : '') + (k.merkez ? ' mrk' : '') + (k.tur === 'Mezra' ? ' mz' : ''), 'data-k': j }, k.ad)); });
  gKoy.appendChild(f);
  fitLabels(fontSize());
  koyBoyut();
}
function koyBoyut() {
  if (!gKoy.firstChild) return;
  const fs = fontSize() * .8, r = fs * .36;
  gKoy.querySelectorAll('circle').forEach(c => c.setAttribute('r', c.classList.contains('sel') || c.classList.contains('mrk') ? r * 1.6 : r));
  const ts = [...gKoy.querySelectorAll('text')].sort((a, b) => (b.classList.contains('sel') - a.classList.contains('sel')) || (b.classList.contains('mrk') - a.classList.contains('mrk')) || (a.classList.contains('mz') - b.classList.contains('mz')));
  const kut = [], [vx, vy, vw, vh] = VB;
  ts.forEach(t => {
    const x = +t.getAttribute('x'), y = +t.getAttribute('y'), c = !!t.dataset.c, n = t.textContent.length, sel = t.classList.contains('sel');
    let f = fs;
    if (c && t.dataset.lw) f = Math.min(fs * 1.15, +t.dataset.lw * .92 / (.56 * n)); // alanın içine sığdır
    const kucuk = c && f < fs * .55 && !sel;
    if (sel) f = Math.max(f, fs);
    const w = f * .56 * n, h = f * 1.1;
    const b = c ? [x - w / 2, y - h / 2, x + w / 2, y + h / 2] : [x - w / 2, y - r - h * 1.05, x + w / 2, y - r - h * .05];
    const gor = x > vx && x < vx + vw && y > vy && y < vy + vh;
    const ok = gor && !kucuk && (sel || !kut.some(k => !(b[2] < k[0] || b[0] > k[2] || b[3] < k[1] || b[1] > k[3])));
    t.setAttribute('font-size', f); t.setAttribute('dy', c ? 0 : -(r + h * .45));
    t.style.display = ok ? '' : 'none'; if (ok) kut.push(b);
  });
}
function koySec(j, yakinlas) {
  S.koy = j; S.resmi = null; S.ptab = null; koyCiz(); panel();
  const k = KOY[S.ilce].liste[j];
  if (yakinlas) { const w = Math.max(3, Math.min(VB[2], (ilceBB(S.ilce)[2] - ilceBB(S.ilce)[0]) * .6)); animVB(fitBox([k.x - w / 2, k.y - w / 3, k.x + w / 2, k.y + w / 3], 0)); }
}
function koyGeri() { S.koy = null; S.resmi = null; S.ptab = 'koyler'; koyCiz(); panel(); }
function koyAlanDegis() { S.koyAlan = S.koyAlan === false; koyCiz(); panel(); }

/* ---- panel parçaları ---- */
function koyListeHTML(i, f) {
  if (!koyVeriYukle()) return '<p class="muted" id="kvNot">⏳ Köy verisi yükleniyor…</p>';
  const D = KOY[i], v = norm(f || ''), R = resmi(i);
  if (D && D.durum === 'tamam') eslestir(i);
  const V = D && D.durum === 'tamam' ? koyAlanlari(i, D) : { hucre: {} };
  let L = R.filter(r => !r.osm && (!v || r.n.includes(v)));
  L = [...L].sort(S.ksir === 'nf' ? (a, b) => b.nf - a.nf : (a, b) => a.ad.localeCompare(b.ad, 'tr'));
  const satir = r => { const k = r.o !== undefined ? D.liste[r.o] : null, h = k ? V.hucre[r.o] : null, d = k ? km(D.merkez.ll, k.ll) : null;
    return `<button class="li" onclick="${k ? `koySec(${r.o},true)` : `resmiSec(${r.j})`}"><span class="no" style="background:${KRENK[r.tur]}22;color:${KRENK[r.tur]}">${r.tur[0]}</span><span class="nm">${esc(r.ad)}<small>${r.tur} · ${nf(r.nf)} kişi${h ? ' · ≈ ' + h.km.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km²' : ''}${k ? '' : D && D.durum === 'tamam' ? ' · haritada yok' : ''}</small></span><span class="vl">${k ? (k.merkez ? 'merkez' : '≈ ' + d.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km') : ''}</span></button>`; };
  let html = L.map(satir).join('');
  if (D && D.durum === 'tamam') {
    const ek = D.liste.map((k, o) => ({ k, o })).filter(z => z.k.r === undefined && (!v || norm(z.k.ad).includes(v)));
    if (ek.length) html += `<h3 style="margin-top:16px">Haritadaki diğer yerleşimler (${ek.length})</h3>` + ek.map(({ k, o }) => `<button class="li" onclick="koySec(${o},true)"><span class="no" style="background:${KRENK[k.tur]}22;color:${KRENK[k.tur]}">${k.tur[0]}</span><span class="nm">${esc(k.ad)}<small>${k.tur}${k.merkez ? ' · ilçe merkezi' : ''} · OSM</small></span><span class="vl">${k.merkez ? 'merkez' : '≈ ' + km(D.merkez.ll, k.ll).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km'}</span></button>`).join('');
  }
  return html || '<p class="muted">Sonuç yok.</p>';
}
function koySuz(v) { $('#koylist').innerHTML = koyListeHTML(S.ilce, v); }
function osmDurum(i) {
  const D = KOY[i]; if (!D || D.durum !== 'tamam') return '';
  const R = resmi(i).filter(r => !r.osm), yok = R.filter(r => r.x === undefined).length;
  return `<div class="osmd ok"><span>📍 ${nf(D.liste.length)} yerleşim haritada${yok ? ` · <small>${yok} yerleşimin konumu bilinmiyor</small>` : ''}</span>${D.sinirTamam ? '' : `<button class="tb" title="OSM'de çizilmiş gerçek köy/mahalle sınırlarını internetten getirir" onclick="sinirEkle([${i}], kutuLL(ilceBB(${i}), .4))" ${D.sinirDurum === 'yukleniyor' ? 'disabled' : ''}>${D.sinirDurum === 'yukleniyor' ? '⏳' : '🗺️'} Gerçek sınırlar</button>`}</div>
  <label class="tgl" style="margin:8px 0 4px"><input type="checkbox" ${S.koyAlan !== false ? 'checked' : ''} onchange="koyAlanDegis()"> Yaklaşık köy alanlarını göster</label>`;
}
function koyOzet(i) {
  const x = ILCE[i], R = resmi(i).filter(r => !r.osm), K = R.filter(r => r.tur === 'Köy'), M = R.filter(r => r.tur === 'Mahalle');
  const kn = K.reduce((a, r) => a + r.nf, 0), en = [...K].sort((a, b) => b.nf - a.nf)[0], ort = K.length ? kn / K.length : 0;
  return `<div class="tiles t3" style="margin-bottom:8px">${tile('Köy', nf(K.length))}${tile('Mahalle', nf(M.length))}${tile('Köy nüfusu', fmtShort(kn), x.nf ? '%' + (kn / x.nf * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' kırsal' : '')}</div>
  ${K.length ? `<div class="tiles" style="margin-bottom:10px">${tile('En kalabalık köy', esc(en.ad), nf(en.nf) + ' kişi')}${tile('Köy başına ortalama', nf(ort) + ' kişi', K.filter(r => r.nf < 100).length + ' köyde 100 kişiden az')}</div>` : `<p class="muted">${esc(x.a)} ilçesinde köy yok; 2012'deki büyükşehir düzenlemesiyle köyler mahalleye dönüşmüş olabilir.</p>`}
  ${osmDurum(i)}`;
}
function panelKoy() {
  const i = S.ilce, x = ILCE[i], il = IL[x.p], D = KOY[i], k = D.liste[S.koy];
  const V = koyAlanlari(i, D), h = V.hucre[S.koy];
  const d = km(D.merkez.ll, k.ll), yy = yon(D.merkez.ll, k.ll), dIl = km(ILCE[il.c].ll, k.ll);
  const yakin = D.liste.map((z, j) => ({ z, j, d: km(k.ll, z.ll) })).filter(o => o.j !== S.koy).sort((a, b) => a.d - b.d).slice(0, 6);
  const komsu = h ? h.nb.map(j => ({ z: D.liste[j], j, d: km(k.ll, D.liste[j].ll) })).sort((a, b) => a.d - b.d) : [];
  eslestir(i); const rr = k.r !== undefined ? resmi(i)[k.r] : null; if (rr) { k.nf = rr.nf; k.nfy = 'TÜİK ADNKS 2025'; if (rr.pk && !k.pk) k.pk = rr.pk; }
  const wiki = k.wiki ? k.wiki.split(':') : null;
  const satir = o => `<button class="li" onclick="koySec(${o.j},true)"><span class="no" style="background:${KRENK[o.z.tur]}22;color:${KRENK[o.z.tur]}">${o.z.tur[0]}</span><span class="nm">${esc(o.z.ad)}<small>${o.z.tur} · ${YON[yon(k.ll, o.z.ll)]}de</small></span><span class="vl">${o.d.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km</span></button>`;
  const body = `<div class="tiles" style="margin-bottom:12px">${tile('Yerleşim türü', k.tur, k.merkez ? 'ilçe merkezi' : '')}${tile('İlçe merkezine', k.merkez ? 'Merkez' : '≈ ' + d.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km', k.merkez ? '' : YON[yy] + ' yönünde')}${tile('Yaklaşık alan', h ? '≈ ' + h.km.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km²' : '—', h ? 'tahmini' : 'mezralar için hesaplanmaz')}${tile('Nüfus', k.nf ? nf(k.nf) : 'Kayıtlı değil', k.nf ? (k.nfy ? esc(k.nfy) : 'OSM kaydı') : 'resmî listede eşleşmedi')}</div>
  <table class="kv">
    <tr><td>Bağlı ilçe</td><td><a style="cursor:pointer" onclick="koyGeri()">${esc(x.a)}</a></td></tr>
    <tr><td>İl</td><td><a style="cursor:pointer" onclick="go('il/${il.p}')">${il.a}</a></td></tr>
    <tr><td>İl merkezine</td><td>≈ ${nf(dIl)} km</td></tr>
    <tr><td>Rakım</td><td>${k.ele === undefined || isNaN(k.ele) ? 'Kayıtlı değil' : nf(k.ele) + ' m'}</td></tr>
    <tr><td>Koordinat</td><td>${k.ll[1].toFixed(4)}, ${k.ll[0].toFixed(4)}</td></tr>
    ${k.eski ? `<tr><td>Eski adı</td><td>${esc(k.eski)}</td></tr>` : ''}
    ${k.pk ? `<tr><td>Posta kodu</td><td>${esc(k.pk)}</td></tr>` : ''}
    ${wiki ? `<tr><td>Vikipedi</td><td><a href="https://${wiki[0]}.wikipedia.org/wiki/${encodeURIComponent(wiki.slice(1).join(':'))}" target="_blank" rel="noopener">Maddeyi aç ↗</a></td></tr>` : ''}
  </table>
  <h3>${esc(k.ad)} nerede?</h3>
  <p>${esc(k.ad)}, ${il.a} iline bağlı ${esc(x.a)} ilçesinin ${k.tur.toLocaleLowerCase('tr')} yerleşimidir.${k.merkez ? ' İlçe merkezidir.' : ` İlçe merkezine kuş uçuşu yaklaşık ${d.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km uzaklıkta, merkezin ${YON_EK[yy]} yer alır.`}${komsu.length ? ` Yaklaşık sınır komşuları: ${komsu.length > 5 ? komsu.slice(0, 5).map(o => o.z.ad).join(', ') + ' ve diğerleri' : liste(komsu.map(o => o.z.ad))}.` : ''}</p>
  ${komsu.length ? `<h3>Komşu köyler <span class="muted" style="text-transform:none;letter-spacing:0">(yaklaşık)</span></h3><div class="list">${komsu.map(satir).join('')}</div>` : ''}
  <h3>En yakın yerleşimler</h3><div class="list">${yakin.map(satir).join('')}</div>
  <div class="src">Köy ve mahalle konumları: © OpenStreetMap katkıda bulunanlar (ODbL), 2026-09. Köy alanları ve komşuluklar, köy konumlarından hesaplanmış tahmini değerlerdir; resmî köy sınırı değildir. Nüfus ve rakım yalnızca OSM'de kayıtlıysa gösterilir.</div>`;
  shell({ over: `<span class="pl">${k.tur}</span> ${esc(x.a)} · ${il.a}`, title: esc(k.ad), act: `<button class="tb" onclick="koyGeri()" title="${esc(x.a)} ilçesine dön">↩</button>`, body });
}
