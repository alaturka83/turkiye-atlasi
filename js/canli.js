/* ================= CANLI SINIF YARIŞMASI =================
   Öğretmen tahtada oda açar; öğrenciler telefonlarından ?katil=KOD bağlantısıyla katılır ve haritada ile dokunarak cevap verir.
   Veri Firebase Firestore'da durur (js/lib/bulut.js, yalnız yarışma açılınca yüklenir). Kurallar: araclar/firebase/firestore.rules
   Öğrenci yalnız oda belgesini okur (soru, sonuç, puan); adları ve cevapları yalnız odayı açan öğretmen görür. */
const CN = { rol: null, kod: '', ab: [], cb: null, veri: {}, oyn: {}, cev: {}, puan: {}, oyun: 'il', adet: 10, sure: 20, n: 0, dogru: [], t: null, uid: '', ad: '', alindi: 0, katildi: false, benim: {} };
const cnVar = () => !!(AYAR.firebase && AYAR.firebase.projectId && AYAR.firebase.apiKey);
const cnSakla = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { } };
const cnAl = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
let cnYukP = null;
async function cnBaglan() {
  if (!window.BULUT) { cnYukP = cnYukP || new Promise((ok, no) => { const s = document.createElement('script'); s.src = fizSurum('js/lib/bulut.js'); s.onload = ok; s.onerror = () => { cnYukP = null; no(new Error('yukleme')); }; document.head.appendChild(s); }); await cnYukP; }
  CN.uid = await cnSureli(BULUT.giris(AYAR.firebase), 15000); return CN.uid;
}
// ağ kesikse Firestore yazımı sonsuza dek bekler; süre dolunca haber ver
function cnSureli(p, ms = 9000) { let z; return Promise.race([p, new Promise((_, no) => { z = setTimeout(() => no(Object.assign(new Error('sure'), { code: 'sure' })), ms); })]).finally(() => clearTimeout(z)); }
function cnHata(e) {
  const k = String(e && (e.code || e.message) || ''); console.warn('canlı yarışma:', k);
  return /permission-denied/.test(k) ? 'Bulut izin vermedi. Firebase güvenlik kuralları yayınlanmamış olabilir.' : /operation-not-allowed|admin-restricted/.test(k) ? "Firebase'de adsız (Anonymous) giriş kapalı." : /resource-exhausted|quota/.test(k) ? 'Bugünkü ücretsiz bulut sınırı doldu. Yarın yeniden deneyin.' : /too-many/.test(k) ? 'Çok fazla deneme yapıldı. Biraz sonra yeniden deneyin.' : 'Buluta bağlanılamadı. İnternet bağlantısını kontrol edin.';
}
const cnBirak = () => { CN.ab.forEach(f => f()); CN.ab = []; if (CN.cb) CN.cb(); CN.cb = null; };
const cnBagYaz = kopuk => { CN.kopuk = kopuk; document.querySelectorAll('#cnBag').forEach(b => { b.textContent = kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''; }); };
// başkasının odasından gelen soru metni: yalnız düz etiketler ve sınıf adları kalır
function cnTemiz(h) {
  const d = new DOMParser().parseFromString('<body>' + String(h || '').slice(0, 3000), 'text/html');
  const g = n => [...n.childNodes].map(c => c.nodeType === 3 ? esc(c.textContent) : c.nodeType === 1 && /^(DIV|SPAN|B|I|SMALL|BR)$/.test(c.tagName) ? `<${c.tagName.toLowerCase()}${c.className ? ` class="${esc(String(c.className).replace(/[^\w -]/g, ''))}"` : ''}>${c.tagName === 'BR' ? '' : g(c) + `</${c.tagName.toLowerCase()}>`}` : '').join('');
  return g(d.body);
}
/* ---------- öğretmen ---------- */
function canliPanel() {
  if (!cnVar()) return `<p>Canlı yarışmada öğrenciler kendi telefonlarından katılır; soru tahtada görünür, öğrenciler haritada ile dokunarak cevap verir, puan tablosu anında oluşur.</p>
    <div class="uyari">Canlı yarışma bulut bağlantısı kurulunca açılacak. Şimdilik <b>Oyunlar</b> bölümündeki takım yarışmasını kullanabilirsiniz.</div>`;
  if (CN.rol === 'ogretmen' && CN.kod) return '<div id="cnOgr"></div>';
  const oy = Object.entries(OYUNLAR), D = cnKayit();
  return `${D ? `<div class="box cndevam"><b>Yarım kalan yarışma: ${D.kod}</b><div class="row" style="margin-top:8px"><button class="btn" onclick="cnDevam()">▶ Devam et</button><button class="btn alt" onclick="cnEskiKapat()">Kapat</button></div></div>` : ''}<p class="sub" style="margin:0 0 10px">Oda açın; öğrenciler karekodu okutup adlarını yazarak katılsın.</p>
    <label class="f" for="cnO">Oyun</label><select id="cnO" onchange="CN.oyun=this.value">${oy.map(([k, o]) => `<option value="${k}" ${CN.oyun === k ? 'selected' : ''}>${o.e} ${esc(o.ad)} · ${esc(o.grp)}</option>`).join('')}</select>
    <div class="gayar" style="margin-top:10px"><div class="ayar"><label>Soru</label><div class="opt">${[5, 10, 15].map(v => `<button class="${CN.adet === v ? 'on' : ''}" onclick="CN.adet=${v};panel()">${v}</button>`).join('')}</div></div>
    <div class="ayar"><label>Süre</label><div class="opt">${[15, 20, 30].map(v => `<button class="${CN.sure === v ? 'on' : ''}" onclick="CN.sure=${v};panel()">${v} sn</button>`).join('')}</div></div></div>
    <button class="btn big" id="cnAc" onclick="cnOdaAc()">📱 Oda aç</button>
    <h3>Öğrenci misin?</h3><div class="cngir"><input id="cnKodGir" inputmode="numeric" maxlength="6" placeholder="6 haneli kod" aria-label="Katılım kodu" autocomplete="off" onkeydown="if(event.key==='Enter')cnKodla()"><button class="btn alt" onclick="cnKodla()">Yarışmaya katıl</button></div>
    <p class="muted" style="margin-top:10px">Öğrencilerden ad dışında bilgi alınmaz; takma ad kullanılması önerilir. Oda kapatılınca adlar ve cevaplar buluttan silinir.</p>`;
}
function cnKodla() { const k = ($('#cnKodGir').value || '').replace(/\D/g, ''); if (k.length !== 6) { toast('6 haneli katılım kodunu yazın.'); return; } location.href = location.pathname + '?katil=' + k; }
const cnKayit = () => { try { return JSON.parse(cnAl('tatlas_cn_ogr')); } catch (e) { return null; } };
const cnKaydet = () => cnSakla('tatlas_cn_ogr', { kod: CN.kod, n: CN.n, dogru: CN.dogru, bas: CN.bas, oyun: CN.oyun, adet: CN.adet, sure: CN.sure, puan: CN.puan, sor: [...(CN.H ? CN.H.sorulan : [])] });
const cnFizGerek = () => /^f/i.test(OYUNLAR[CN.oyun].grp) || CN.oyun === 'rekor';
async function cnOdaAc() {
  if (CN.aciliyor) return; CN.aciliyor = true; const b = $('#cnAc'); if (b) { b.disabled = true; b.textContent = '⏳ Oda açılıyor…'; }
  try {
    try { await fizYukle(); } catch (e) { if (cnFizGerek()) throw e; }
    await cnBaglan(); await cnSureli(BULUT.eskileriSil(), 12000).catch(() => { });
    let kod; for (let i = 0; i < 6; i++) { kod = String(100000 + Math.floor(Math.random() * 900000)); if (!await cnSureli(BULUT.odaVar(kod))) break; }
    await cnSureli(BULUT.odaAc(kod, { durum: 'bekle', oyun: CN.oyun, oyunAd: OYUNLAR[CN.oyun].ad, adet: CN.adet, sure: CN.sure, soru: null, sonuc: null, puan: {} }));
    Object.assign(CN, { rol: 'ogretmen', kod, n: 0, veri: { durum: 'bekle' }, oyn: {}, cev: {}, puan: {}, dogru: [], H: { havuz: ILS, bolge: '', sorulan: new Set() } });
    cnKaydet(); cnOgrDinle();
  } catch (e) { toast(cnHata(e)); }
  CN.aciliyor = false; panel();
}
function cnOgrDinle() {
  cnBirak(); const h = e => { cnBagYaz(true); console.warn(e.code || e); };
  CN.ab.push(BULUT.odaDinle(CN.kod, (v, kopuk) => { if (v) CN.veri = v; cnBagYaz(kopuk); cnDegisti(); }, h));
  CN.ab.push(BULUT.oyuncuDinle(CN.kod, m => { CN.oyn = m; cnDegisti(); }, h));
}
function cnCevapDinle() { if (CN.cb) CN.cb(); CN.cev = {}; CN.cb = BULUT.cevapDinle(CN.kod, CN.n, m => { CN.cev = m; cnDegisti(); }, () => cnBagYaz(true)); }
function cnSayac() { clearInterval(CN.t); CN.t = setInterval(() => { const s = $('#cnSn'), k = CN.sure - Math.floor((Date.now() - CN.bas) / 1000); if (s) s.textContent = Math.max(0, k); if (k <= 0) cnCevapla(); }, 500); }
async function cnDevam() {
  const D = cnKayit(); if (!D) return;
  try {
    CN.oyun = D.oyun; try { await fizYukle(); } catch (e) { }
    await cnBaglan(); if (!await cnSureli(BULUT.odaVar(D.kod))) { cnSakla('tatlas_cn_ogr', null); toast('Bu oda kapanmış.'); panel(); return; }
    Object.assign(CN, D, { rol: 'ogretmen', veri: {}, oyn: {}, cev: {}, H: { havuz: ILS, bolge: '', sorulan: new Set(D.sor) } }); cnOgrDinle(); if (CN.n) cnCevapDinle(); panel(); if (CN.n) cnSayac();
  } catch (e) { toast(cnHata(e)); }
}
async function cnEskiKapat() { const D = cnKayit(); cnSakla('tatlas_cn_ogr', null); panel(); try { await cnBaglan(); await BULUT.odaSil(D.kod); } catch (e) { } }
function cnDegisti() {
  if (CN.rol === 'ogretmen') { if (S.mode === 'ogretmen' && S.ogr === 'canli') cnOgretmenCiz(); if (CN.veri.durum === 'soru' && CN.veri.soru && CN.veri.soru.n === CN.n) cnTumuCevapladi(); if (CN.veri.durum === 'cevap' || CN.veri.durum === 'bitti') clearInterval(CN.t); }
  else if (CN.rol === 'ogrenci') cnOgrenciCiz();
}
const cnKatilim = () => siteAdresi() + '?katil=' + CN.kod;
const cnOyuncular = () => Object.entries(CN.oyn).map(([id, o]) => ({ id, ad: o.ad, puan: (CN.puan[id] || {}).puan || 0 })).sort((a, b) => b.puan - a.puan || a.ad.localeCompare(b.ad, 'tr'));
function cnOgretmenCiz() {
  const k = $('#cnOgr'); if (!k) return;
  const V = CN.veri, O = cnOyuncular(), d = V.durum;
  const ust = `<div class="cnkod"><div>${qrSVG(cnKatilim(), 120)}</div><div><small>Katılım kodu</small><b>${CN.kod}</b><code>${esc(cnKatilim())}</code><span id="cnBag" class="muted">${CN.kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''}</span></div></div>`;
  const tablo = O.length ? `<div class="list">${O.map((o, i) => `<div class="li"><span class="no">${i + 1}</span><span class="nm">${esc(o.ad)}${d === 'soru' ? ` <small>${CN.cev[o.id] ? '✔ cevapladı' : '…'}</small>` : ''}</span><span class="vl">${o.puan || 0}</span>${d !== 'bitti' ? `<button class="cncik" onclick="cnCikar('${esc(o.id)}')" title="Odadan çıkar" aria-label="${esc(o.ad)} odadan çıkar">✕</button>` : ''}</div>`).join('')}</div>` : '<p class="muted">Henüz katılan yok. Öğrenciler karekodu okutsun.</p>';
  let ort = '';
  if (d === 'bekle') ort = `<button class="btn big" onclick="cnSoru()" ${O.length ? '' : 'disabled'}>▶ Yarışmayı başlat (${O.length} öğrenci)</button>`;
  else if (d === 'soru') { const c = O.filter(o => CN.cev[o.id]).length; ort = `<div class="qcard">${V.soru.kart}</div><div class="cnsay"><b id="cnSn">${Math.max(0, CN.sure - Math.floor((Date.now() - CN.bas) / 1000))}</b> sn · ${c}/${O.length} cevap</div><button class="btn alt" onclick="cnCevapla()">Cevabı göster</button>`; }
  else if (d === 'cevap') ort = `<div class="qcard">${V.soru.kart}</div><p class="cnsonuc">✅ Doğru cevap: <b>${(V.sonuc.dogru || []).map(p => IL[p].a).join(', ')}</b> · ${V.sonuc.dogruSayi}/${O.length} öğrenci bildi</p>${CN.n < CN.adet ? `<button class="btn big" onclick="cnSoru()">Sonraki soru (${CN.n + 1}/${CN.adet}) ›</button>` : `<button class="btn big" onclick="cnBitir()">🏆 Sonuçları göster</button>`}`;
  else if (d === 'bitti') ort = `<div class="podyum">${O.slice(0, 3).map((o, i) => `<div class="p${i + 1}"><span>${['🥇', '🥈', '🥉'][i]}</span><b>${esc(o.ad)}</b><small>${o.puan || 0} puan</small></div>`).join('')}</div><button class="btn alt" onclick="cnKapat()">Odayı kapat</button>`;
  k.innerHTML = ust + `<div class="cnort">${ort}</div><h3>Puan tablosu</h3>` + tablo + (d !== 'bitti' ? `<button class="lnk" onclick="cnKapat()">✕ Odayı kapat</button>` : '');
}
async function cnCikar(id) { try { await cnSureli(BULUT.cikar(CN.kod, id)); delete CN.puan[id]; } catch (e) { toast(cnHata(e)); } }
async function cnSoru() {
  if (CN.soruluyor) return; CN.soruluyor = true;
  const def = OYUNLAR[CN.oyun]; let q, tr = 0; do { q = def.soru(CN.H); tr++; } while ((CN.H.sorulan.has(q.key) || !q.dogru.length) && tr < 60);
  const once = [CN.n, CN.dogru, CN.bas];
  CN.n++; CN.dogru = q.dogru; CN.bas = Date.now(); cnCevapDinle();
  document.querySelectorAll('.hint-ok').forEach(e => e.classList.remove('hint-ok'));
  try {
    await cnSureli(BULUT.odaYaz(CN.kod, { soru: { n: CN.n, kart: q.kart, sure: CN.sure, toplam: CN.adet }, durum: 'soru', sonuc: null }));
    CN.H.sorulan.add(q.key); CN.bas = Date.now(); cnKaydet(); if (SES.oku) seslendir(soruMetni(q)); cnSayac();
  } catch (e) { [CN.n, CN.dogru, CN.bas] = once; toast(cnHata(e)); }
  CN.soruluyor = false;
}
function cnTumuCevapladi() { const O = cnOyuncular(); if (O.length && O.every(o => CN.cev[o.id])) cnCevapla(); }
async function cnCevapla() {
  if (CN.veri.durum !== 'soru' || CN.cevapliyor) return; CN.cevapliyor = true; clearInterval(CN.t);
  const P = {}; let ds = 0;
  cnOyuncular().forEach(o => { const c = CN.cev[o.id], ok = !!c && CN.dogru.includes(c.p), kaz = ok ? 10 + Math.max(0, 10 - Math.floor((c.t || 0) / 1000)) : 0; if (ok) ds++; P[o.id] = { ad: o.ad, puan: o.puan + kaz, son: kaz }; });
  try {
    await cnSureli(BULUT.odaYaz(CN.kod, { durum: 'cevap', sonuc: { n: CN.n, dogru: CN.dogru, dogruSayi: ds }, puan: P }));
    CN.puan = P; cnKaydet(); cnOgretmenCiz(); CN.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('hint-ok'));
  } catch (e) { toast(cnHata(e)); setTimeout(() => { if (CN.veri.durum === 'soru') cnSayac(); }, 3000); }
  CN.cevapliyor = false;
}
async function cnBitir() { try { await cnSureli(BULUT.odaYaz(CN.kod, { durum: 'bitti' })); konfeti(); SFX.bitti(); } catch (e) { toast(cnHata(e)); } }
async function cnKapat() {
  clearInterval(CN.t); const kod = CN.kod; cnBirak(); cnSakla('tatlas_cn_ogr', null); document.querySelectorAll('.hint-ok').forEach(e => e.classList.remove('hint-ok'));
  Object.assign(CN, { rol: null, kod: '', veri: {}, oyn: {}, cev: {}, puan: {}, n: 0 }); panel();
  try { await cnSureli(BULUT.odaSil(kod), 15000); } catch (e) { cnHata(e); }
}
/* ---------- öğrenci (?katil=KOD) ---------- */
async function cnOgrenciBasla(kod) {
  CN.rol = 'ogrenci'; CN.kod = kod; document.documentElement.classList.add('ogrenci');
  CN.ad = cnAl('tatlas_cn_ad') || ''; try { CN.benim = JSON.parse(cnAl('tatlas_cn_cvp_' + kod)) || {}; } catch (e) { CN.benim = {}; }
  S.names = false; KM.acik = false; $('#bNames').classList.remove('on'); labels(); komsuGoster(); cnOgrenciCiz();
  if (cnAl('tatlas_cn_' + kod)) { CN.katildi = true; cnOgrenciCiz(); try { await cnBaglan(); cnOgrenciDinle(); } catch (e) { toast(cnHata(e)); CN.katildi = false; cnOgrenciCiz(); } }
}
async function cnKatil() {
  const ad = ($('#cnAd').value || '').trim().slice(0, 20); if (!ad) { $('#cnAd').focus(); return; }
  if (!cnVar()) { toast('Yarışma sunucusu ayarlanmamış.'); return; }
  const b = $('#cnKatilB'); b.disabled = true; b.textContent = '⏳ Bağlanılıyor…';
  try {
    await cnBaglan(); if (!await cnSureli(BULUT.odaVar(CN.kod))) { toast('Bu kodla açık oda yok.'); cnOgrenciCiz(); return; }
    await cnSureli(BULUT.katil(CN.kod, ad)); CN.ad = ad; CN.katildi = true; cnSakla('tatlas_cn_' + CN.kod, '1'); cnSakla('tatlas_cn_ad', ad); cnOgrenciDinle(); cnOgrenciCiz();
  } catch (e) { toast(/permission-denied/.test(e.code || '') ? 'Bu yarışma bitmiş ya da kapatılmış.' : cnHata(e)); CN.ad = ad; cnOgrenciCiz(); }
}
function cnOgrenciDinle() {
  cnBirak(); const h = e => { cnBagYaz(true); console.warn(e.code || e); };
  CN.ab.push(BULUT.odaDinle(CN.kod, (v, kopuk) => { if (!v && kopuk) { cnBagYaz(true); return; } CN.veri = v || { durum: 'kapali' }; cnDegisti(); cnBagYaz(kopuk); if (!v) cnAyril(); }, h));
  CN.ab.push(BULUT.benDinle(CN.kod, var_ => { if (!var_ && CN.katildi && CN.veri.durum !== 'kapali') setTimeout(() => { if (CN.veri.durum !== 'kapali' && CN.katildi) { CN.katildi = false; cnAyril(); CN.cikti = true; cnOgrenciCiz(); } }, 1200); }, () => { }));
}
function cnAyril() { cnBirak(); cnSakla('tatlas_cn_' + CN.kod, null); cnSakla('tatlas_cn_cvp_' + CN.kod, null); CN.benim = {}; }
function cnOgrenciCiz() {
  const V = CN.veri || {}, d = V.durum, ben = (V.puan || {})[CN.uid], sira = () => Object.entries(V.puan || {}).sort((a, b) => b[1].puan - a[1].puan).findIndex(x => x[0] === CN.uid) + 1;
  const il = p => IL[p] ? IL[p].a : '';
  let h = '';
  if (!CN.katildi) h = `<h2>${CN.cikti ? 'Odadan çıkarıldın' : 'Yarışmaya katıl'}</h2>${CN.cikti ? '<p>Yeniden katılmak için uygun bir ad yaz.</p>' : ''}<p>Oda kodu: <b>${esc(CN.kod)}</b></p><label class="f" for="cnAd">Adın (takma ad olabilir)</label><input id="cnAd" maxlength="20" value="${esc(CN.ad)}" autocomplete="off" onkeydown="if(event.key==='Enter')cnKatil()"><button class="btn big" id="cnKatilB" style="margin-top:10px" onclick="cnKatil()">Katıl</button>`;
  else if (!d) h = '<p>Bağlanılıyor…</p>';
  else if (d === 'kapali') h = `<div class="cnsn ok">Oda kapandı</div><p>Katıldığın için teşekkürler!</p><button class="btn big" onclick="location.href=location.pathname">🗺️ Atlası aç</button>`;
  else if (d === 'bekle') h = `<h2>👋 Hoş geldin ${esc(CN.ad)}</h2><p>Öğretmenin yarışmayı başlatmasını bekle.</p>`;
  else if (d === 'soru' && V.soru) {
    if (CN.sonN !== V.soru.n) { CN.sonN = V.soru.n; CN.alindi = Date.now(); document.querySelectorAll('.cnsec,.hint-ok').forEach(e => e.classList.remove('cnsec', 'hint-ok')); }
    h = `<div class="cnust">Soru ${+V.soru.n}/${+V.soru.toplam} · ${ben ? ben.puan || 0 : 0} puan</div><div class="qcard">${cnTemiz(V.soru.kart)}</div>${CN.benim[V.soru.n] ? '<p class="cnok">✔ Cevabın gönderildi. Sonucu bekle.</p>' : '<p class="cnyon">👇 Haritada doğru ile dokun.</p>'}`;
  } else if (d === 'cevap' && V.sonuc) {
    const c = CN.benim[V.sonuc.n], ok = c && V.sonuc.dogru.includes(c);
    h = `<div class="cnsn ${ok ? 'ok' : 'no'}">${ok ? '✅ Doğru!' : c ? '❌ Yanlış' : '⏱️ Süre doldu'}</div><p>Doğru cevap: <b>${V.sonuc.dogru.map(il).join(', ')}</b></p><p>${ok && ben ? '+' + (+ben.son || 0) + ' puan · ' : ''}Toplam <b>${ben ? +ben.puan || 0 : 0}</b> puan${sira() ? ` · <b>${sira()}.</b> sıradasın` : ''}</p>`;
    document.querySelectorAll('.hint-ok').forEach(e => e.classList.remove('hint-ok')); V.sonuc.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('hint-ok'));
  } else if (d === 'bitti') { const s = sira(); h = `<div class="cnsn ok">🏁 Yarışma bitti</div><p>${s ? `<b>${s}.</b> oldun · ` : ''}${ben ? +ben.puan || 0 : 0} puan</p>${s && s <= 3 ? '<p style="font-size:40px;margin:0">' + ['🥇', '🥈', '🥉'][s - 1] + '</p>' : ''}`; }
  const ac = document.activeElement && document.activeElement.id === 'cnAd'; if (ac && !CN.katildi && $('#cnAd') && !$('#cnKatilB').disabled) return; // ad yazılırken yeniden çizme
  panelEl.innerHTML = `<div class="ph"><div class="over">Canlı yarışma · Türkiye Atlası</div></div><div class="pb cnogr">${h}<span id="cnBag" class="muted">${CN.kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''}</span></div>`;
}
async function canliCevap(p) {
  const V = CN.veri; if (!CN.katildi || V.durum !== 'soru' || !V.soru || CN.benim[V.soru.n]) return;
  const n = V.soru.n; CN.benim[n] = p; // çift dokunuş ikinci kez göndermesin
  document.querySelectorAll('.cnsec').forEach(e => e.classList.remove('cnsec')); ilPaths[p].classList.add('cnsec'); SFX.klik('il');
  try { await cnSureli(BULUT.cevap(CN.kod, n, p, Math.min(120000, Date.now() - CN.alindi))); cnSakla('tatlas_cn_cvp_' + CN.kod, CN.benim); cnOgrenciCiz(); }
  catch (e) { if (CN.veri.durum === 'soru' && CN.veri.soru.n === n) { delete CN.benim[n]; toast('Cevap gönderilemedi, tekrar dokun.'); } else { delete CN.benim[n]; cnOgrenciCiz(); } ilPaths[p].classList.remove('cnsec'); }
}
(function () { const m = location.search.match(/[?&]katil=(\d{6})/); if (m) addEventListener('load', () => setTimeout(() => cnOgrenciBasla(m[1]), 50)); })();
