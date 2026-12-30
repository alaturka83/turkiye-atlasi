/* ================= İL YAPBOZU: illeri sürükleyip yerine koyma ================= */
let YB = null;
function yapbozBasla() {
  const bolge = OY.bolge, havuz = (bolge ? BOLGELER[bolge].il : ILS.map(x => x.p));
  S.mode = 'oyun'; setTabs(); S.game = null; clearInterval(S.timer); S.view = 'tr'; S.il = null; S.layer = null;
  YB = { bolge, havuz, sira: kgKarisik(havuz), i: 0, yer: new Set(), hata: 0, bas: Date.now(), isimsiz: !!OY.isimsiz, eskiAd: S.names };
  S.names = false; history.replaceState(null, '', location.pathname + location.search);
  document.body.dataset.v = 'tr'; paint(); crumb(); note();
  animVB(bolge ? fitBox(dersBB(havuz), .25) : fitBox([-8, -4, 398, 172], .02));
  setTimeout(ybParca, 480); panel(); SFX.basla();
  clearInterval(YB.tm); YB.tm = setInterval(() => { const t = $('#ybSure'); if (t && YB && !YB.bitti) { const s = Math.round((Date.now() - YB.bas) / 1000); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
}
function yapbozBitir(geri) {
  if (!YB) return; clearInterval(YB.tm); S.names = YB.eskiAd; YB = null; const g = $('#gYapboz'); if (g) g.remove();
  if (geri !== false) { render(); animVB(homeBox()); }
}
const ybAktif = () => !!YB;
function ybRenk(p) { if (!YB) return null; return YB.yer.has(p) ? PAL[IL_COL[p] % PAL.length] : YB.havuz.includes(p) ? '#f8fafc' : '#e2e8f0'; }
function ybParca() {
  if (!YB) return; let g = $('#gYapboz'); if (g) g.remove();
  if (YB.i >= YB.sira.length) { YB.bitti = true; YB.bitis = Date.now(); const s = Math.round((YB.bitis - YB.bas) / 1000); YB.rekor = ybRekor(s); panel(); konfeti(); SFX.bitti(); return; }
  const p = YB.sira[YB.i], x = IL[p], [x0, y0, x1, y1] = x.bb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // tepsi: görünür alanın sol alt köşesi (denizin üstü)
  const tx = VB[0] + Math.min(VB[2] * .13, 60) , ty = VB[1] + VB[3] * .86;
  const ofs = [tx - cx, ty - cy];
  g = el('g', { id: 'gYapboz', class: 'ybp', transform: `translate(${ofs[0]} ${ofs[1]})`, tabindex: 0, role: 'button', 'aria-label': (YB.isimsiz ? 'Yapboz parçası' : x.a) + '. Sürükleyip yerine bırakın.' });
  g.appendChild(el('path', { d: x.d, class: 'ybgolge' })); g.appendChild(el('path', { d: x.d, class: 'ybpath', style: `fill:${PAL[IL_COL[p] % PAL.length]}` }));
  if (!YB.isimsiz) g.appendChild(el('text', { x: x.l[0], y: x.l[1], 'font-size': fontSize() * 1.1, class: 'ybad' }, x.a));
  $('#gNokta').parentNode.appendChild(g);
  YB.ofs = ofs; YB.tepsi = [...ofs]; YB.tol = Math.max(3.5, Math.min(11, .38 * Math.max(x1 - x0, y1 - y0)));
  let D = null;
  g.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); g.setPointerCapture(e.pointerId); const m = svg.getScreenCTM(); D = { x: e.clientX, y: e.clientY, o: [...YB.ofs], k: m.a }; g.classList.add('tut'); });
  g.addEventListener('pointermove', e => { if (!D) return; YB.ofs = [D.o[0] + (e.clientX - D.x) / D.k, D.o[1] + (e.clientY - D.y) / D.k]; g.setAttribute('transform', `translate(${YB.ofs[0]} ${YB.ofs[1]})`); });
  const birak = e => { if (!D) return; D = null; g.classList.remove('tut'); ybBirak(); };
  g.addEventListener('pointerup', birak); g.addEventListener('pointercancel', birak);
  panel(); if (SES.oku && !YB.isimsiz) seslendir(x.a);
}
function ybKay(a, b, ms, bitti) {
  const g = $('#gYapboz'), t0 = performance.now();
  const f = n => { const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3); const o = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; if (g) g.setAttribute('transform', `translate(${o[0]} ${o[1]})`); if (k < 1) requestAnimationFrame(f); else { YB && (YB.ofs = b); bitti && bitti(); } };
  requestAnimationFrame(f);
}
function ybBirak() {
  if (!YB) return; const p = YB.sira[YB.i], d = Math.hypot(YB.ofs[0], YB.ofs[1]);
  if (d <= YB.tol) {
    ybKay(YB.ofs, [0, 0], 160, () => { YB.yer.add(p); ilPaths[p].style.fill = ybRenk(p); ilPaths[p].classList.add('flash-ok', 'pop'); setTimeout(() => ilPaths[p] && ilPaths[p].classList.remove('flash-ok', 'pop'), 700); YB.i++; YB.ipucu = false; SFX.klak(); SFX.ok(); floatYaz('✔ ' + IL[p].a, '#16a34a'); ybParca(); });
  } else {
    YB.hata++; SFX.bad(); floatYaz(YB.isimsiz ? '✘ Yanlış yer' : `✘ ${IL[p].a} burada değil`, '#dc2626');
    ybKay(YB.ofs, YB.tepsi, 380); panel();
  }
}
function floatYaz(t, c) { const r = svg.getBoundingClientRect(); floatTxt(t, r.left + r.width / 2, r.top + r.height * .2, c); }
function ybIpucu() { if (!YB || YB.bitti) return; const p = YB.sira[YB.i]; YB.ipucu = true; ilPaths[p].classList.add('hintreg'); setTimeout(() => ilPaths[p] && ilPaths[p].classList.remove('hintreg'), 2600); SFX.ipucu(); }
function ybAtla() { if (!YB || YB.bitti) return; const p = YB.sira.splice(YB.i, 1)[0]; YB.sira.push(p); ybParca(); }
function ybRekor(s) { try { const k = 'tatlas_yb_' + (YB.bolge || 'tr') + (YB.isimsiz ? '_i' : ''), e = +localStorage.getItem(k) || 0; if (!e || s < e) { localStorage.setItem(k, s); return true; } } catch (e) { } return false; }
function ybEnIyi(b, i) { try { return +localStorage.getItem('tatlas_yb_' + (b || 'tr') + (i ? '_i' : '')) || 0; } catch (e) { return 0; } }
const sureYaz = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function panelYapboz() {
  const Y = YB, n = Y.sira.length, p = Y.sira[Y.i];
  if (Y.bitti) {
    const s = Math.round((Y.bitis - Y.bas) / 1000);
    shell({ over: '🧩 İl Yapbozu' + (Y.bolge ? ' · ' + Y.bolge : ''), title: 'Yapboz tamam!', body: `<div class="final">${Y.hata === 0 ? '🏆 Hatasız!' : Y.hata < n / 4 ? '👏 Çok iyi!' : '💪 Güzel çalışma!'}</div>${Y.rekor ? '<div class="rekor">🎉 En iyi süre!</div>' : ''}
      <div class="tiles" style="margin-bottom:14px">${tile('Süre', sureYaz(s))}${tile('Yerleştirilen il', n)}${tile('Yanlış deneme', Y.hata)}</div>
      <button class="btn big" onclick="yapbozBasla()">🔁 Yeniden oyna</button><div style="height:8px"></div><button class="btn alt big" onclick="yapbozBitir()">Oyunlara dön</button>` });
    return;
  }
  shell({
    over: '🧩 İl Yapbozu' + (Y.bolge ? ' · ' + Y.bolge : ''), title: `${Y.i + 1} / ${n}`, act: `<span class="pill" id="ybSure">0:00</span>`,
    body: `<div class="progress"><i style="width:${Y.i / n * 100}%"></i></div>
    <div class="qcard"><div class="qk">Parçayı sürükleyip yerine bırak</div><div class="qbig">${Y.isimsiz ? '❓' : IL[p].a}</div><div class="qsub">${Y.isimsiz ? 'İl adı gizli: şekline ve komşularına bak' : BOLGE_OF[p] + ' Bölgesi · plaka ' + plk(p)}</div></div>
    <div class="hud"><div><span>Yerleşen</span><b style="color:#16a34a">${Y.yer.size}</b></div><div><span>Kalan</span><b>${n - Y.yer.size}</b></div><div><span>Yanlış</span><b style="color:#dc2626">${Y.hata}</b></div></div>
    <div class="gbtns"><button class="btn alt" onclick="ybIpucu()">💡 İpucu</button><button class="btn alt" onclick="ybAtla()">⏭ Sonraya bırak</button><button class="btn alt" onclick="yapbozBitir()">✕ Bitir</button></div>${kilitDugme()}
    <p class="muted" style="margin-top:10px">Parça haritanın sol alt köşesinde durur. Doğru yere yaklaştırıp bıraktığında yerine oturur.</p>`
  });
}
