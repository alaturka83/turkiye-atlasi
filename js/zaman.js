/* ================= İKLİM GRAFİKLERİ VE NÜFUS ZAMAN KAYDIRICISI ================= */
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const NZ = { i: (window.NUFUS_TARIH ? NUFUS_TARIH.yil.length - 1 : 0), t: null };
const PAL_SICAK = ['#2563eb', '#7dd3fc', '#fde68a', '#fb923c', '#dc2626'];
const PAL_YAGIS = ['#eff6ff', '#bfdbfe', '#60a5fa', '#2563eb', '#1e3a8a'];
const NZ_ESIK = [250000, 500000, 1000000, 2000000];
const NZ_PAL = ['#e6f4ef', '#bfe5d6', '#8fd0b9', '#3a9a7e', '#1f6f58'];
const ikOrt = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10;
const ikTop = a => Math.round(a.reduce((x, y) => x + y, 0));
function zamanKatmanlari(L, v) {
  if (window.NUFUS_TARIH) {
    const Y = NUFUS_TARIH.yil, i = NZ.i;
    L.push({ id: 'nufus_tarih', ad: 'Nüfusun değişimi (' + Y[0] + '–' + Y[Y.length - 1] + ')', ik: '⏳', kat: 'İstatistik', tip: 'sayi', birim: 'kişi', zaman: true, esik: NZ_ESIK, pal: NZ_PAL,
      kaynak: 'Genel nüfus sayımları 1945–2000 ve ADNKS 2007: TÜİK (statoids.com derlemesi; 1965 değerleri yuvarlanmış), 2025: TÜİK ADNKS. Gri iller o yıl henüz il değildi.',
      d: v(x => { const a = NUFUS_TARIH.il[x.p]; return a && a[i] !== null ? a[i] : undefined; }) });
  }
  if (!window.IKLIM) return;
  const k = 'MGM Resmî İklim İstatistikleri, il merkezi istasyonu uzun yıllar ortalamaları (ölçüm dönemleri il sayfasında).';
  L.push({ id: 'ik_yillik', ad: 'Yıllık ortalama sıcaklık', ik: '🌡️', kat: 'İklim', tip: 'sayi', birim: '°C', pal: PAL_SICAK, kaynak: k, d: v(x => IKLIM[x.p] ? ikOrt(IKLIM[x.p].t) : undefined) });
  L.push({ id: 'ik_ocak', ad: 'Ocak ayı ortalama sıcaklığı', ik: '❄️', kat: 'İklim', tip: 'sayi', birim: '°C', pal: PAL_SICAK, kaynak: k, d: v(x => IKLIM[x.p] ? IKLIM[x.p].t[0] : undefined) });
  L.push({ id: 'ik_temmuz', ad: 'Temmuz ayı ortalama sıcaklığı', ik: '☀️', kat: 'İklim', tip: 'sayi', birim: '°C', pal: PAL_SICAK, kaynak: k, d: v(x => IKLIM[x.p] ? IKLIM[x.p].t[6] : undefined) });
  L.push({ id: 'ik_fark', ad: 'Yıllık sıcaklık farkı (en sıcak − en soğuk ay)', ik: '↕️', kat: 'İklim', tip: 'sayi', birim: '°C', pal: PAL_SICAK, kaynak: k, d: v(x => IKLIM[x.p] ? Math.round((Math.max(...IKLIM[x.p].t) - Math.min(...IKLIM[x.p].t)) * 10) / 10 : undefined) });
  L.push({ id: 'ik_yagis', ad: 'Yıllık toplam yağış', ik: '🌧️', kat: 'İklim', tip: 'sayi', birim: 'mm', pal: PAL_YAGIS, kaynak: k, d: v(x => IKLIM[x.p] ? ikTop(IKLIM[x.p].y) : undefined) });
  L.push({ id: 'ik_yazyagis', ad: 'Yaz yağışı (Haziran–Ağustos)', ik: '⛱️', kat: 'İklim', tip: 'sayi', birim: 'mm', pal: PAL_YAGIS, kaynak: k, d: v(x => IKLIM[x.p] ? ikTop(IKLIM[x.p].y.slice(5, 8)) : undefined) });
}
/* ---- nüfus kaydırıcısı (Konu haritası panelinde) ---- */
function nzHTML() {
  const Y = NUFUS_TARIH.yil, top = ILS.reduce((a, x) => { const v = (NUFUS_TARIH.il[x.p] || [])[NZ.i]; return a + (v || 0); }, 0), il = ILS.filter(x => (NUFUS_TARIH.il[x.p] || [])[NZ.i]).length;
  return `<div class="nz"><div class="nzu"><button class="tb" id="nzOyna" onclick="nzOyna()" aria-label="${NZ.t ? 'Durdur' : 'Oynat'}">${NZ.t ? '⏸️' : '▶️'}</button><b class="nzy">${Y[NZ.i]}</b><span class="muted">${il} il · Türkiye ${fmtShort(top)}</span></div>
    <input type="range" min="0" max="${Y.length - 1}" step="1" value="${NZ.i}" aria-label="Yıl seçin" oninput="nzYil(+this.value)" list="nzL"><div class="nzt">${Y.map((y, i) => `<span class="${i === NZ.i ? 'on' : ''}" onclick="nzYil(${i})" title="${y}">'${String(y).slice(2)}</span>`).join('')}</div></div>`;
}
function nzYil(i) {
  NZ.i = i; if (NZ.t) SFX.tik(); allLayers(); S.layer = LAYERS.find(l => l.id === 'nufus_tarih'); if (S.layer2) S.layer2 = LAYERS.find(l => l.id === S.layer2.id); paint();
  const k = panelEl.querySelector('.nz'); if (k) { k.outerHTML = nzHTML(); } else panel();
  if (S.layerSel) highlightSel(S.layerSel);
  // sıralama listesini de yenile (kaydırıcı odağını koruyarak)
  if (!NZ.t) { const pb = panelEl.querySelector('.pb'), sc = pb ? pb.scrollTop : 0; panel(); const pb2 = panelEl.querySelector('.pb'); if (pb2) pb2.scrollTop = sc; const r = panelEl.querySelector('.nz input'); if (r) r.focus(); }
}
function nzOyna() {
  if (NZ.t) { clearInterval(NZ.t); NZ.t = null; panel(); return; }
  if (NZ.i >= NUFUS_TARIH.yil.length - 1) NZ.i = -1;
  const adim = () => { if (!S.layer || S.layer.id !== 'nufus_tarih' || S.view !== 'tr' || NZ.i >= NUFUS_TARIH.yil.length - 1) { clearInterval(NZ.t); NZ.t = null; panel(); return; } nzYil(NZ.i + 1); };
  NZ.t = setInterval(adim, HAFIF ? 1600 : 1100); adim();
}
/* ---- il paneli: iklim grafiği ---- */
function iklimGrafik(p, q) {
  const A = IKLIM[p], B = q ? IKLIM[q] : null; if (!A) return '';
  const W = 520, H = 230, ml = 40, mr = 40, mt = 16, mb = 30, gw = W - ml - mr, gh = H - mt - mb;
  const tAll = A.t.concat(B ? B.t : []), yAll = A.y.concat(B ? B.y : []);
  const tmin = Math.min(0, Math.floor(Math.min(...tAll) / 5) * 5), tmax = Math.max(30, Math.ceil(Math.max(...tAll) / 5) * 5), ymax = Math.max(100, Math.ceil(Math.max(...yAll) / 50) * 50);
  const bw = gw / 12, X = i => ml + bw * i + bw / 2, Yt = v => mt + (tmax - v) / (tmax - tmin) * gh, Yy = v => mt + gh - v / ymax * gh;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="ikg" role="img" aria-label="${IL[p].a} iklim grafiği: aylık sıcaklık ve yağış">`;
  for (let v = tmin; v <= tmax; v += 5) s += `<line x1="${ml}" x2="${W - mr}" y1="${Yt(v)}" y2="${Yt(v)}" class="g${v === 0 ? ' sifir' : ''}"/><text x="${W - mr + 5}" y="${Yt(v) + 3}" class="ts">${v}°</text>`;
  [0, ymax / 2, ymax].forEach(v => s += `<text x="${ml - 5}" y="${Yy(v) + 3}" class="ys">${v}</text>`);
  const cub = (D, k, cls) => D.y.forEach((v, i) => s += `<rect x="${ml + bw * i + (B ? (k ? bw * .5 : bw * .1) : bw * .15)}" y="${Yy(v)}" width="${B ? bw * .4 : bw * .7}" height="${mt + gh - Yy(v)}" class="${cls}"><title>${AYLAR[i]}: ${v.toLocaleString('tr-TR')} mm</title></rect>`);
  cub(A, 0, 'yb'); if (B) cub(B, 1, 'yb2');
  const cizgi = (D, cls) => { s += `<polyline points="${D.t.map((v, i) => X(i) + ',' + Yt(v)).join(' ')}" class="${cls}"/>`; D.t.forEach((v, i) => s += `<circle cx="${X(i)}" cy="${Yt(v)}" r="3.2" class="${cls}n"><title>${AYLAR[i]}: ${v.toLocaleString('tr-TR')} °C</title></circle>`); };
  cizgi(A, 'tl'); if (B) cizgi(B, 'tl2');
  AYLAR.forEach((a, i) => s += `<text x="${X(i)}" y="${H - 12}" class="ay">${a.slice(0, 3)}</text>`);
  s += `<text x="${ml - 5}" y="${mt - 5}" class="ys b">mm</text><text x="${W - mr + 5}" y="${mt - 5}" class="ts b">°C</text></svg>`;
  return s;
}
function iklimPanel(p) {
  const A = IKLIM[p]; if (!A) return '<p class="muted">Bu il için iklim verisi yok.</p>';
  const q = S.ikKars && S.ikKars !== p && IKLIM[S.ikKars] ? S.ikKars : null;
  const mxT = A.t.indexOf(Math.max(...A.t)), mnT = A.t.indexOf(Math.min(...A.t)), mxY = A.y.indexOf(Math.max(...A.y));
  const tip = window.FIZ && FIZ.il[p] && FIZ.il[p].ik && FIZ.il[p].ik.length ? FZ_IKLIM[FIZ.il[p].ik[0]][1] : '';
  const yaz = ikTop(A.y.slice(5, 8)), kis = ikTop([A.y[11], A.y[0], A.y[1]]);
  const yorum = yaz < kis / 4 ? 'Yazları çok az yağış alır, yağışın çoğu kış aylarındadır.' : yaz > kis * .7 ? 'Her mevsim yağış alır; yaz ayları da yağışlıdır.' : 'Yağış en çok ilkbahar ve kış aylarında düşer.';
  return `<p>${IL[p].a} il merkezinde yıllık ortalama sıcaklık <b>${ikOrt(A.t).toLocaleString('tr-TR')} °C</b>, yıllık toplam yağış <b>${ikTop(A.y).toLocaleString('tr-TR')} mm</b>. ${yorum}${tip ? ` Haritadaki iklim tipi: <b>${tip}</b>.` : ''}</p>
    <div class="ikl"><span><i class="tl"></i>Sıcaklık (°C)</span><span><i class="yb"></i>Yağış (mm)</span>${q ? `<span><i class="tl2"></i><i class="yb2"></i>${IL[q].a}</span>` : ''}</div>
    ${iklimGrafik(p, q)}
    <div class="tiles t3" style="margin:10px 0">${tile('En sıcak ay', AYLAR[mxT], A.t[mxT].toLocaleString('tr-TR') + ' °C')}${tile('En soğuk ay', AYLAR[mnT], A.t[mnT].toLocaleString('tr-TR') + ' °C')}${tile('En yağışlı ay', AYLAR[mxY], A.y[mxY].toLocaleString('tr-TR') + ' mm')}</div>
    <label class="f" for="ikKars">Başka bir ille karşılaştır</label><select id="ikKars" onchange="S.ikKars=+this.value||null;panel()"><option value="">— il seçin —</option>${[...ILS].sort((a, b) => a.a.localeCompare(b.a, 'tr')).filter(x => x.p !== p).map(x => `<option value="${x.p}" ${q === x.p ? 'selected' : ''}>${x.a}</option>`).join('')}</select>
    <details class="ikt"><summary>Aylık değerler tablosu</summary><table class="kv"><tr><td></td><td><b>°C</b></td><td><b>mm</b></td></tr>${AYLAR.map((a, i) => `<tr><td>${a}</td><td>${A.t[i].toLocaleString('tr-TR')}</td><td>${A.y[i].toLocaleString('tr-TR')}</td></tr>`).join('')}</table></details>
    <div class="src">Kaynak: MGM Resmî İklim İstatistikleri, ${IL[p].a} il merkezi istasyonu, ölçüm dönemi ${A.d}. İl merkezinin değerleridir; ilin dağlık ve kıyı kesimleri farklı olabilir.</div>`;
}
/* ---- il paneli: nüfus geçmişi ---- */
function nufusGecmisHTML(p) {
  if (!window.NUFUS_TARIH || !NUFUS_TARIH.il[p]) return '';
  const Y = NUFUS_TARIH.yil, D = NUFUS_TARIH.il[p], mx = Math.max(...D.filter(v => v));
  const ilk = D.findIndex(v => v !== null);
  return `<h3>Nüfusun yıllara göre değişimi</h3><div class="nzg" role="img" aria-label="${IL[p].a} nüfusunun yıllara göre değişimi">${Y.map((y, i) => `<div class="c"><i style="height:${D[i] ? Math.max(2, D[i] / mx * 100) : 0}%" title="${y}: ${D[i] ? nf(D[i]) : 'il değildi'}"></i><small>${String(y).slice(2)}</small></div>`).join('')}</div>
    <p class="muted" style="margin:4px 0 0">${ilk > 0 ? `${IL[p].a} ${Y[ilk]} sayımında il olarak yer alır. ` : ''}${Y[ilk]}: ${fmtShort(D[ilk])} → ${Y[Y.length - 1]}: ${fmtShort(D[D.length - 1])} (${D[D.length - 1] >= D[ilk] ? '▲' : '▼'} %${Math.abs(Math.round((D[D.length - 1] / D[ilk] - 1) * 100))})</p>`;
}
