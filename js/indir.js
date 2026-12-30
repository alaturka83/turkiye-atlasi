/* Türkiye Atlası — indirme ve yazdırma (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
/* ================= İNDİRME ================= */
function dlBlob(b, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function baslik() { if (fizAktif()) return fizBaslik(); if (S.view === 'tr') return S.layer ? `Türkiye ${S.layer.ad} Haritası` : 'Türkiye Haritası'; if (S.view === 'il') return `${IL[S.il].a} İlçe Haritası`; return `${ilceAdi(ILCE[S.ilce])} İlçesi Haritası (${IL[S.il].a})`; }
function dosyaAdi(tur) { return (norm(baslik()).slice(0, 60) || 'harita') + '_' + tur; }
// imza logosu indirilen haritaya gömülür (dosyadan açılınca yalnız yazı kalır)
let IMZA_VERI = '';
setTimeout(() => fetch('img/imza.webp').then(r => r.blob()).then(b => { const f = new FileReader(); f.onload = () => IMZA_VERI = f.result; f.readAsDataURL(b); }).catch(() => { }), 2500);
function exportSVG(tur, R) {
  const FZX = fizAktif() && tur !== 'kontur';
  // aktif çerçeve: il görünümünde ilin kutusu, Türkiye'de tümü
  let box = S.view === 'tr' ? [FULL[0], FULL[1], FULL[0] + FULL[2], FULL[1] + FULL[3]] : S.view === 'ilce' ? ilceBB(S.ilce) : IL[S.il].bb;
  const pad = .05, w0 = box[2] - box[0], h0 = box[3] - box[1];
  const vb = [box[0] - w0 * pad, box[1] - h0 * pad, w0 * (1 + 2 * pad), h0 * (1 + 2 * pad)];
  const head = vb[3] * .13, foot = vb[3] * (FZX && tur !== 'dilsiz' ? .16 : .05);
  const W = 3200, H = Math.round(W * (vb[3] + head + foot) / vb[2]);
  const ns = 'http://www.w3.org/2000/svg';
  const out = document.createElementNS(ns, 'svg');
  out.setAttribute('xmlns', ns); out.setAttribute('width', W); out.setAttribute('height', H);
  out.setAttribute('viewBox', `${vb[0]} ${vb[1] - head} ${vb[2]} ${vb[3] + head + foot}`);
  const k = vb[2] / 390;
  out.appendChild(Object.assign(el('rect', { x: vb[0], y: vb[1] - head, width: vb[2], height: vb[3] + head + foot, fill: '#fff' })));
  const T = el('text', { x: vb[0] + vb[2] / 2, y: vb[1] - head * .5, 'font-size': head * .38, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'Segoe UI,Arial,sans-serif', fill: '#1d2433' }, baslik() + (tur === 'dilsiz' ? ' · Dilsiz' : tur === 'kontur' ? ' · Sınır' : ''));
  out.appendChild(T);
  const sw = vb[2] / 900;
  const add = (d, fill, stroke, swk) => out.appendChild(el('path', { d, fill, stroke, 'stroke-width': sw * swk, 'stroke-linejoin': 'round' }));
  const renkli = tur === 'renkli' || tur === 'isimli' || tur === 'svg';
  const yaz = (x, txt, base, fill = '#1d2433') => { const f = Math.min(base, x.lw * .94 / (.6 * txt.length), x.ld * 1.9); if (f < base * .4) return; out.appendChild(el('text', { x: x.l[0], y: x.l[1], 'font-size': Math.max(f, base * .4), 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Segoe UI,Arial,sans-serif', fill }, txt)); };
  const su = (clip) => {
    if (!S.su || tur === 'kontur') return;
    const g = el('g', clip ? { 'clip-path': 'url(#ilclip)' } : {});
    if (renkli || tur === 'dilsiz') GEO.su.forEach(r => g.appendChild(el('path', { d: r.d, fill: 'none', stroke: renkli ? '#4f9bd9' : '#64748b', 'stroke-width': sw * (r.L >= 3 ? 1.5 : r.a ? 1.1 : .7), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })));
    GEO.gol.forEach(l => g.appendChild(el('path', { d: l.d, fill: renkli ? '#a9d2f3' : '#e2e8f0', stroke: renkli ? '#6aaee0' : '#64748b', 'stroke-width': sw * .6 })));
    out.appendChild(g);
  };
  if (FZX) {
    fizExport(out, vb, k, tur, sw, R);
    if (tur === 'isimli' || tur === 'svg') ILS.forEach(x => yaz(x, x.a, 2.2 * k, 'rgba(30,41,59,.6)'));
    if (tur !== 'dilsiz') { fizExportEtiket(out, k, sw); fizExportLejant(out, vb, vb[1] + vb[3] + foot * .12, foot * .42); }
  } else if (S.view === 'tr') {
    if (tur === 'kontur') add(GEO.tr, '#fff', '#1d2433', 1.8);
    else ILS.forEach(x => add(x.d, renkli ? ilPaths[x.p].style.fill : '#fff', renkli ? (S.layer ? '#7c8aa0' : '#fff') : '#1d2433', renkli ? 1 : 1.1));
    if (S.all && renkli) ILCE.forEach(x => add(x.d, 'none', 'rgba(255,255,255,.7)', .4));
    su(false);
    if (tur === 'isimli' || tur === 'svg') ILS.forEach(x => yaz(x, x.a, 2.6 * k));
    if (S.layer && S.layer.tip === 'nokta' && tur !== 'kontur') {
      if (S.layer.yht) TEMA.yht.forEach(h => out.appendChild(el('path', { d: h.d, fill: 'none', stroke: '#dc2626', 'stroke-width': sw * 2.4, 'stroke-linejoin': 'round', 'stroke-dasharray': `${sw * 8} ${sw * 5}` })));
      noktaListesi(S.layer).forEach(n => { out.appendChild(el('circle', { cx: n.x, cy: n.y, r: 2.1 * k, fill: '#fff', stroke: TEMA_KAT[n.k].renk, 'stroke-width': sw * 1.6 })); out.appendChild(ikonEl(noktaIk(n), n.x, n.y, 2.8 * k)); });
    }
  } else if (S.view === 'ilce') { // yalnızca seçili ilçe ve köyleri
    const x = ILCE[S.ilce], D = KOY[S.ilce], ok = D && D.durum === 'tamam';
    const cp = el('clipPath', { id: 'ilclip' }); cp.appendChild(el('path', { d: x.d })); out.appendChild(cp);
    const V = ok && S.koyAlan !== false ? koyAlanlari(S.ilce, D) : { hucre: {} };
    if (tur === 'kontur') add(x.d, '#fff', '#1d2433', 2.2);
    else {
      add(x.d, renkli ? '#fffbeb' : '#fff', 'none', 0);
      const g = el('g', { 'clip-path': 'url(#ilclip)' });
      for (const j in V.hucre) g.appendChild(el('path', { d: V.hucre[j].d, fill: renkli ? V.hucre[j].r : '#fff', stroke: renkli ? '#fff' : '#94a3b8', 'stroke-width': sw * (renkli ? 1.2 : .8) }));
      out.appendChild(g);
      su(true);
      if (ok && D.sinir.length) out.appendChild(el('path', { d: D.sinir.join(''), fill: 'none', stroke: '#64748b', 'stroke-width': sw * .7, 'stroke-dasharray': `${sw * 4} ${sw * 3}`, 'clip-path': 'url(#ilclip)' }));
      add(x.d, 'none', renkli ? '#dc2626' : '#1d2433', 2.4);
      if (ok && tur !== 'dilsiz') { const r = vb[2] / 300; D.liste.forEach(k => out.appendChild(el('circle', { cx: k.x, cy: k.y, r: k.merkez ? r * 1.7 : r, fill: KRENK[k.tur], stroke: '#fff', 'stroke-width': r * .4 }))); }
      if (ok && (tur === 'isimli' || tur === 'svg')) {
        const base = vb[2] / 42, kut = [], ff = 'Segoe UI,Arial,sans-serif';
        const sira = D.liste.map((k, j) => ({ k, j })).sort((a, b) => (b.k.merkez ? 1 : 0) - (a.k.merkez ? 1 : 0) || (a.k.tur === 'Mezra') - (b.k.tur === 'Mezra'));
        sira.forEach(({ k, j }) => {
          const h = V.hucre[j], c = h && h.lx !== undefined, n = k.ad.length;
          let f = c ? Math.min(base * 1.1, h.lw * .92 / (.56 * n)) : base * .7;
          if (f < base * .4) return;
          const X = c ? h.lx : k.x, Y = c ? h.ly : k.y - f * .9, w = f * .56 * n, hh = f * 1.1, b = [X - w / 2, Y - hh / 2, X + w / 2, Y + hh / 2];
          if (kut.some(q => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) return;
          kut.push(b);
          out.appendChild(el('text', { x: X, y: Y, 'font-size': f, 'font-weight': k.merkez ? 800 : 600, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': ff, fill: k.tur === 'Mezra' ? '#78716c' : '#1d2433' }, k.ad));
        });
      }
      if (!ok && (tur === 'isimli' || tur === 'svg')) yaz(x, ilceAdi(x), vb[2] / 10);
    }
  } else {
    const ilc = ILCELERI[S.il];
    const cp = el('clipPath', { id: 'ilclip' }); cp.appendChild(el('path', { d: IL[S.il].d })); out.appendChild(cp);
    if (tur !== 'kontur') ilc.forEach(x => add(x.d, renkli ? (S.view === 'ilce' && x.i === S.ilce ? '#dc2626' : PAL[ILCE_COL[x.i] % PAL.length]) : '#fff', renkli ? '#fff' : '#1d2433', renkli ? 1.2 : 1));
    su(true);
    add(IL[S.il].d, 'none', '#1d2433', 2);
    if (tur === 'isimli' || tur === 'svg') { const fs = vb[2] / 58; ilc.forEach(x => yaz(x, x.a === 'Merkez' ? IL[x.p].a : x.a, fs)); }
  }
  const fo = vb[3] * .05; out.appendChild(el('text', { x: vb[0] + vb[2] / 2, y: vb[1] + vb[3] + foot - fo * .45, 'font-size': fo * .45, 'text-anchor': 'middle', 'font-family': 'Segoe UI,Arial,sans-serif', fill: '#64748b' }, 'Türkiye Atlası · İsa YALÇIN tarafından hazırlanmıştır'));
  if (IMZA_VERI) { const h = head * .92, g = el('image', { x: vb[0] + vb[2] - h * .9, y: vb[1] - head * .97, width: h * .79, height: h }); g.setAttribute('href', IMZA_VERI); g.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', IMZA_VERI); out.appendChild(g); }
  return { svg: new XMLSerializer().serializeToString(out), W, H };
}
function indir(tur) {
  $('#dlMenu').classList.remove('open');
  if (tur === 'yazdir') { window.print(); return; }
  if (fizAktif() && tur !== 'kontur' && !window.FIZ_RESIM) {
    toast('Fiziki harita hazırlanıyor…');
    const sc = document.createElement('script'); sc.src = 'data/fiziki_resim.js' + (window.SURUM ? '?v=' + SURUM['data/fiziki_resim.js'] : ''); sc.onload = () => indir(tur); sc.onerror = () => toast('Fiziki harita görseli (data/fiziki_resim.js) yüklenemedi.'); document.head.appendChild(sc); return;
  }
  const { svg: s, W, H } = exportSVG(tur, window.FIZ_RESIM);
  if (tur === 'svg') { dlBlob(new Blob([s], { type: 'image/svg+xml' }), dosyaAdi('vektor') + '.svg'); return; }
  const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H); c.toBlob(b => { dlBlob(b, dosyaAdi(tur) + '.png'); toast('Harita indirildi.'); }, 'image/png'); };
  img.onerror = () => toast('Görsel oluşturulamadı.');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}
$('#bDl').onclick = e => { e.stopPropagation(); $('#dlMenu').classList.toggle('open'); };
document.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => indir(b.dataset.dl));
document.addEventListener('click', () => $('#dlMenu').classList.remove('open'));
