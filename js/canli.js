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
// kısa gecikmelerde uyarı gösterilmez
const cnBagYaz = kopuk => { clearTimeout(CN.bz); if (kopuk && !CN.kopuk) { CN.bz = setTimeout(() => cnBagGoster(true), 3000); return; } cnBagGoster(kopuk); };
const cnBagGoster = kopuk => { CN.kopuk = kopuk; document.querySelectorAll('#cnBag').forEach(b => { b.textContent = kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''; }); };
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
  const oy = Object.entries(OYUNLAR).filter(([, o]) => !o.canliYok), D = cnKayit();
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
    Object.assign(CN, { rol: 'ogretmen', kod, n: 0, lobi: true, veri: { durum: 'bekle' }, oyn: {}, cev: {}, puan: {}, dogru: [], H: { havuz: ILS, bolge: '', sorulan: new Set() } });
    cnKaydet(); cnOgrDinle();
  } catch (e) { toast(cnHata(e)); }
  CN.aciliyor = false; panel();
}
// yarışma boyunca tahtadaki haritada il adları gizlenir (cevap tahtadan okunmasın); oda kapanınca geri gelir
function cnAdlar(gizle) {
  if (gizle) { if (CN.eskiAd === undefined) CN.eskiAd = S.names; S.names = false; } else { if (CN.eskiAd === undefined) return; S.names = CN.eskiAd; CN.eskiAd = undefined; }
  $('#bNames').classList.toggle('on', S.names); hideTip(); labels();
}
// oda açıkken öğretmen başka sayfaya geçerse harita olağan haline döner; yarışmaya dönmek için düğme kalır
const cnTahta = () => CN.rol === 'ogretmen' && S.mode === 'ogretmen' && S.ogr === 'canli';
function cnYer() {
  if (CN.rol === 'ogrenci') return;
  const t = cnTahta(), acik = CN.rol === 'ogretmen'; let b = $('#cnDon');
  if (t !== (CN.eskiAd !== undefined)) cnAdlar(t);
  const y = t && CN.veri.durum === 'cevap' ? CN.dogru : []; for (const p in ilPaths) ilPaths[p].classList.toggle('cndogru', y.includes(+p));
  if (acik && !t) { if (!b) { b = document.createElement('button'); b.id = 'cnDon'; b.onclick = () => { S.ogr = 'canli'; if (S.mode === 'ogretmen') panel(); else go('ogretmen/canli'); }; document.body.appendChild(b); } b.textContent = `📱 Yarışma odası açık (${CN.kod}) · Geri dön`; } else if (b) b.remove();
  cnLobiCiz();
}
function cnOgrDinle() {
  cnAdlar(true); cnUyanik(true);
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
  if (CN.rol === 'ogretmen') { cnLobiCiz(); if (S.mode === 'ogretmen' && S.ogr === 'canli') cnOgretmenCiz(); if (CN.veri.durum === 'soru' && CN.veri.soru && CN.veri.soru.n === CN.n) cnTumuCevapladi(); if (CN.veri.durum === 'cevap' || CN.veri.durum === 'bitti') clearInterval(CN.t); }
  else if (CN.rol === 'ogrenci') cnOgrenciCiz();
}
const cnKatilim = () => siteAdresi() + '?katil=' + CN.kod;
const cnOyuncular = () => Object.entries(CN.oyn).map(([id, o]) => ({ id, ad: o.ad, puan: (CN.puan[id] || {}).puan || 0 })).sort((a, b) => b.puan - a.puan || cnAdSade(a.ad).localeCompare(cnAdSade(b.ad), 'tr'));
function cnOgretmenCiz() {
  const k = $('#cnOgr'); if (!k) return;
  const V = CN.veri, O = cnOyuncular(), d = V.durum;
  const ust = `<div class="cnkod"><div>${qrSVG(cnKatilim(), 120)}</div><div><small>Katılım kodu</small><b>${CN.kod}</b><code>${esc(cnKatilim())}</code><span id="cnBag" class="muted">${CN.kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''}</span></div></div>`;
  const tablo = O.length ? `<div class="list">${O.map((o, i) => `<div class="li"><span class="no">${i + 1}</span><span class="nm">${esc(o.ad)}${d === 'soru' ? ` <small>${CN.cev[o.id] ? '✔ cevapladı' : '…'}</small>` : ''}</span><span class="vl">${o.puan || 0}</span>${d !== 'bitti' ? `<button class="cncik" onclick="cnCikar('${esc(o.id)}')" title="Odadan çıkar" aria-label="${esc(o.ad)} odadan çıkar">✕</button>` : ''}</div>`).join('')}</div>` : '<p class="muted">Henüz katılan yok. Öğrenciler karekodu okutsun.</p>';
  let ort = '';
  if (d === 'bekle') ort = `<button class="btn big" onclick="cnSoru()" ${O.length ? '' : 'disabled'}>▶ Yarışmayı başlat (${O.length} öğrenci)</button><button class="btn alt cnbuy" onclick="cnLobi(true)">🔍 Karekodu büyüt</button>`;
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
  document.querySelectorAll('.cndogru').forEach(e => e.classList.remove('cndogru'));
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
    CN.puan = P; cnKaydet(); cnOgretmenCiz(); if (cnTahta()) CN.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('cndogru'));
  } catch (e) { toast(cnHata(e)); setTimeout(() => { if (CN.veri.durum === 'soru') cnSayac(); }, 3000); }
  CN.cevapliyor = false;
}
async function cnBitir() { try { await cnSureli(BULUT.odaYaz(CN.kod, { durum: 'bitti' })); konfeti(); SFX.bitti(); } catch (e) { toast(cnHata(e)); } }
async function cnKapat() {
  clearInterval(CN.t); const kod = CN.kod; cnBirak(); cnAdlar(false); cnUyanik(false); cnSakla('tatlas_cn_ogr', null); document.querySelectorAll('.cndogru').forEach(e => e.classList.remove('cndogru'));
  Object.assign(CN, { rol: null, kod: '', veri: {}, oyn: {}, cev: {}, puan: {}, n: 0 }); cnLobiCiz(); panel();
  try { await cnSureli(BULUT.odaSil(kod), 15000); } catch (e) { cnHata(e); }
}
/* ---------- tahtada büyük katılım ekranı ---------- */
function cnLobiCiz() {
  let k = $('#cnLobi'); const V = CN.veri, ac = CN.rol === 'ogretmen' && CN.lobi && V.durum === 'bekle' && S.mode === 'ogretmen' && S.ogr === 'canli';
  if (!ac) { if (k) k.remove(); return; }
  const O = cnOyuncular();
  if (!k) { // karekod yalnız bir kez çizilir, öğrenci katıldıkça yalnız liste yenilenir
    k = document.createElement('div'); k.id = 'cnLobi'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Katılım ekranı');
    k.innerHTML = `<div class="lbsol"><div class="lbqr">${qrSVG(cnKatilim(), 400)}</div><p>Karekodu telefonunun kamerasıyla okut</p></div>
      <div class="lbsag"><small>${esc(OYUNLAR[CN.oyun].e + ' ' + OYUNLAR[CN.oyun].ad)}</small><span class="lbk">Katılım kodu</span><b class="lbkod">${CN.kod.slice(0, 3)} ${CN.kod.slice(3)}</b>
      <p class="lbadr">Karekod okunmuyorsa: <b>${esc(siteAdresi().replace(/^https?:\/\//, '').replace(/index\.html$/, ''))}?katil</b></p><h3 id="lbS"></h3><div class="lbad" id="lbL"></div>
      <div class="row"><button class="btn big" id="lbB" onclick="cnSoru()"></button><button class="btn alt" onclick="cnLobi(false)">Küçült</button></div>${imzaHTML()}</div>`;
    document.body.appendChild(k);
  }
  $('#lbS').textContent = O.length ? O.length + ' öğrenci katıldı' : 'Öğrenciler bekleniyor…';
  $('#lbL').innerHTML = O.map(o => `<span>${esc(o.ad)}</span>`).join('');
  const b = $('#lbB'); b.disabled = !O.length; b.textContent = '▶ Başlat';
}
function cnLobi(ac) { CN.lobi = ac; cnLobiCiz(); }
// yarışma sürerken telefonun ve tahtanın ekranı kararmasın
let cnUyK = null;
async function cnUyanik(ac) {
  CN.uyanik = ac;
  try { if (ac && !cnUyK && navigator.wakeLock && document.visibilityState === 'visible') { cnUyK = await navigator.wakeLock.request('screen'); cnUyK.addEventListener('release', () => { cnUyK = null; }); } else if (!ac && cnUyK) { await cnUyK.release(); } } catch (e) { cnUyK = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') { CN.gizli = Date.now(); return; } if (CN.uyanik) cnUyanik(true); if (CN.gizli && Date.now() - CN.gizli > 3000) cnTazele(); });
addEventListener('online', () => cnTazele());
function cnTazele() { if (CN.rol && CN.ab.length && window.BULUT && BULUT.tazele) BULUT.tazele().catch(() => { }); }
/* ---------- öğrenci (?katil=KOD) ---------- */
// adın başına konan resim: hepsi uygulamanın kendi simgesi, her cihazda aynı görünür
const CN_RESIM = ['🐑', '🐔', '🐠', '🦇', '🐄', '🐐', '🌻', '🍉', '🍓', '🚗', '🚢', '⭐'];
const cnAdSade = ad => String(ad).replace(EMOJI_RE, '').trim();
async function cnOgrenciBasla(kod) {
  CN.rol = 'ogrenci'; CN.kod = kod || ''; document.documentElement.classList.add('ogrenci');
  CN.ad = cnAl('tatlas_cn_ad') || ''; CN.resim = cnAl('tatlas_cn_resim') || CN_RESIM[Math.floor(Math.random() * CN_RESIM.length)];
  try { CN.benim = JSON.parse(cnAl('tatlas_cn_cvp_' + kod)) || {}; } catch (e) { CN.benim = {}; }
  try { CN.gec = JSON.parse(cnAl('tatlas_cn_g_' + kod)) || []; } catch (e) { CN.gec = []; }
  S.names = false; KM.acik = false; $('#bNames').classList.remove('on'); labels(); komsuGoster(); cnOgrenciCiz();
  document.documentElement.classList.remove('katiliyor');
  if (kod && cnAl('tatlas_cn_' + kod)) { CN.katildi = true; cnOgrenciCiz(); try { await cnBaglan(); cnOgrenciDinle(); } catch (e) { CN.katildi = false; cnOgrenciCiz(); cnUyar(cnHata(e)); } }
}
const cnUyar = m => { const u = $('#cnUyari'); if (u) u.textContent = m; };
function cnResimSec(i) { CN.resim = CN_RESIM[i]; document.querySelectorAll('#cnGiris .cnres button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); }
function cnKodDegis() { CN.ad = ($('#cnAd') || {}).value || CN.ad; CN.kod = ''; CN.cikti = false; cnOgrenciCiz(); $('#cnKodY').focus(); }
async function cnKatil() {
  const kg = $('#cnKodY'), kod = kg ? kg.value.replace(/\D/g, '') : CN.kod, ad = cnAdSade($('#cnAd').value || '').slice(0, 15);
  if (kod.length !== 6) { cnUyar('Tahtadaki 6 haneli kodu yaz.'); if (kg) kg.focus(); return; }
  if (!ad) { cnUyar('Önce adını yaz.'); $('#cnAd').focus(); return; }
  if (!cnVar()) { cnUyar('Yarışma sunucusu ayarlanmamış.'); return; }
  const b = $('#cnKatilB'); if (b.disabled) return; b.disabled = true; b.textContent = '⏳ Bağlanılıyor…'; cnUyar(''); $('#cnAd').blur();
  const olmadi = m => { b.disabled = false; b.textContent = 'Yarışmaya katıl'; cnUyar(m); };
  try {
    await cnBaglan(); if (!await cnSureli(BULUT.odaVar(kod))) { olmadi('Bu kodla açık oda yok. Kodu tahtadan kontrol et.'); return; }
    await cnSureli(BULUT.katil(kod, CN.resim + ' ' + ad));
    if (kod !== CN.kod) { CN.kod = kod; CN.benim = {}; CN.gec = []; history.replaceState(null, '', location.pathname + '?katil=' + kod); }
    CN.ad = ad; CN.katildi = true; CN.cikti = false; CN.raporlu = false; cnSakla('tatlas_cn_' + kod, '1'); cnSakla('tatlas_cn_ad', ad); cnSakla('tatlas_cn_resim', CN.resim); cnOgrenciDinle(); cnOgrenciCiz(); cnUyanik(true);
  } catch (e) { olmadi(/permission-denied/.test(e.code || '') ? 'Bu yarışma bitmiş ya da kapatılmış.' : cnHata(e)); }
}
function cnOgrenciDinle() {
  cnBirak(); const h = e => { cnBagYaz(true); console.warn(e.code || e); };
  CN.ab.push(BULUT.odaDinle(CN.kod, (v, kopuk) => { if (!v && kopuk) { cnBagYaz(true); return; } CN.veri = v || { durum: 'kapali' }; cnDegisti(); cnBagYaz(kopuk); if (!v) cnAyril(); }, h));
  CN.ab.push(BULUT.benDinle(CN.kod, var_ => { if (!var_ && CN.katildi && CN.veri.durum !== 'kapali') setTimeout(() => { if (CN.veri.durum !== 'kapali' && CN.katildi) { CN.katildi = false; cnAyril(); CN.cikti = true; cnOgrenciCiz(); } }, 1200); }, () => { }));
}
function cnAyril() { cnBirak(); clearInterval(CN.ot); cnUyanik(false);['', 'cvp_', 't_', 'g_'].forEach(k => cnSakla('tatlas_cn_' + k + CN.kod, null)); CN.benim = {}; CN.sec = null; }
/* tam ekran karşılama: ad yazma, bekleme ve bitiş ekranları */
function cnTam(anahtar, h, ust) {
  let k = $('#cnGiris');
  if (!h) { if (k) k.remove(); return; }
  if (!k) {
    k = document.createElement('div'); k.id = 'cnGiris';
    const yol = [...document.querySelectorAll('#gIl path.il')].map((p, i) => `<path d="${p.getAttribute('d')}" fill="${['#7fb2dc', '#ffb75e', '#8fd6c1', '#ff8a7a', '#c3b8e0'][i % 5]}"/>`).join('');
    k.innerHTML = `<svg class="cnfon" viewBox="${FULL.join(' ')}" aria-hidden="true">${yol}</svg><div class="cnic"><div class="cnkart"></div>${imzaHTML()}</div>`; document.body.appendChild(k);
  }
  k.classList.toggle('ust', !!ust); // dik tutulurken de görünür (ad yazmak dikey tutuşta kolaydır)
  if (k.dataset.a === anahtar) return; k.dataset.a = anahtar; k.querySelector('.cnkart').innerHTML = h;
}
const cnBagS = () => `<span id="cnBag" class="muted">${CN.kopuk ? '⚠️ Bağlantı yeniden kuruluyor…' : ''}</span>`;
function cnOgrenciCiz() {
  const V = CN.veri || {}, d = V.durum, ben = (V.puan || {})[CN.uid], puan = ben ? +ben.puan || 0 : 0, sira = () => Object.entries(V.puan || {}).sort((a, b) => b[1].puan - a[1].puan).findIndex(x => x[0] === CN.uid) + 1;
  const il = p => IL[p] ? IL[p].a : '', kim = `<div class="cnbres">${CN.resim}</div>`;
  if (!CN.katildi) {
    if (d === 'kapali' && CN.raporlu) return; // oda kapansa da öğrenci kendi sonucunu görmeye devam eder
    if (d === 'kapali') { cnTam('kapali', `<div class="cnbres">👏</div><h1>Oda kapandı</h1><p>Katıldığın için teşekkürler!</p><button class="btn big" onclick="location.href=location.pathname">🗺️ Atlası aç</button>`, true); return; }
    cnTam('form' + CN.kod + !!CN.cikti, `<div class="cnbas"><span class="cnlogo">TR</span><span>Türkiye Atlası<b>Canlı yarışma</b></span></div>
      <h1>${CN.cikti ? 'Odadan çıkarıldın' : 'Yarışmaya katıl'}</h1>${CN.cikti ? '<p>Yeniden katılmak için uygun bir ad yaz.</p>' : ''}
      <div class="cniki${CN.kod ? '' : ' c2'}"><div>${CN.kod ? `<div class="cnkodk"><span>Oda kodu <b>${esc(CN.kod)}</b></span><button class="lnk" onclick="cnKodDegis()">Değiştir</button></div>` : `<label for="cnKodY">Tahtadaki kod</label><input id="cnKodY" class="kodg" inputmode="numeric" maxlength="7" placeholder="000000" autocomplete="off" oninput="cnUyar('');if(this.value.replace(/\\D/g,'').length===6)$('#cnAd').focus()">`}</div>
      <div><label for="cnAd">Adın</label><input id="cnAd" maxlength="15" value="${esc(CN.ad)}" placeholder="Adını yaz" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" oninput="cnUyar('')" onkeydown="if(event.key==='Enter')cnKatil()"></div></div>
      <span class="cnet" id="cnResT">Resmini seç</span><div class="cnres" role="group" aria-labelledby="cnResT">${CN_RESIM.map((e, i) => `<button type="button" class="${e === CN.resim ? 'on' : ''}" aria-pressed="${e === CN.resim}" aria-label="${i + 1}. resim" onclick="cnResimSec(${i})">${e}</button>`).join('')}</div>
      <p class="cnuyari" id="cnUyari" role="alert"></p><button class="btn big" id="cnKatilB" onclick="cnKatil()">Yarışmaya katıl</button><p class="cnnot">Soyadını yazma. Takma ad da olabilir.</p>`, true);
    return;
  }
  if (!d) { cnTam('bag', `${kim}<h1>Bağlanılıyor…</h1>${cnBagS()}`); return; }
  if (d === 'kapali') { CN.katildi = false; cnOgrenciCiz(); return; }
  if (d === 'bekle') { cnTam('bekle', `${kim}<h1>Hoş geldin ${esc(CN.ad)}!</h1><p>Öğretmenin yarışmayı başlatmasını bekle.</p><div class="cnnokta"><i></i><i></i><i></i></div>${cnBagS()}`); return; }
  if (d === 'bitti') {
    clearInterval(CN.ot); cnUyanik(false); if (CN.raporlu) return; CN.raporlu = true; const R = cnRapor(sira(), puan, Object.keys(V.puan || {}).length);
    cnTam('bitti', R.h, true); $('#cnGiris').classList.add('rapor'); if (R.iyi) konfeti(); return;
  }
  cnTam();
  const def = Object.prototype.hasOwnProperty.call(OYUNLAR, V.oyun) ? OYUNLAR[V.oyun] : OYUNLAR.il, D = CN.gec.filter(g => g.ok).length, n = d === 'soru' ? V.soru && +V.soru.n : V.sonuc && +V.sonuc.n;
  if (!n) return;
  let h = '';
  if (d === 'soru') {
    if (CN.sonN !== n) cnYeniSoru(n);
    h = `<div class="qcard" style="--c1:${def.bg[0]};--c2:${def.bg[1]}">${cnTemiz(V.soru.kart)}</div>${CN.benim[n] ? '<div class="cnbek"><i></i><b>Cevabın gönderildi</b><span>Sonuç birazdan açıklanacak.</span></div>'
      : CN.sec ? '<button class="btn big cngon" id="cnGonder" onclick="cnGonder()">Cevabı gönder</button><p class="cnnot">Turuncu ili seçtin. Değiştirmek için başka ile dokun.</p>' : '<p class="cnyon">👈 Haritada doğru ile dokun.</p>'}`;
  } else {
    clearInterval(CN.ot); CN.sec = null; cnSonucIsle(V, n, ben, sira()); h = cnDonut(V, n, ben, sira());
  }
  const hud = CN.gec.filter(g => g.ok).length, yan = CN.gec.length - hud;
  shell({ hata: false, over: `${def.e} ${esc(def.ad)} · ${CN.resim} ${esc(CN.ad)}`, title: `Soru ${n} / ${+((V.soru || {}).toplam || V.adet)}`, act: `<span class="pill cnsn2" id="cnKs">${d === 'soru' ? '' : '⏱️'}</span>`,
    body: `<div class="cnsure"><i id="cnSb"${d === 'soru' ? '' : ' style="width:0"'}></i></div><div class="hud"><div><span>Puan</span><b>${puan}</b></div><div><span>Sıra</span><b>${sira() ? sira() + '.' : '–'}</b></div><div><span>Doğru</span><b style="color:#16a34a">${hud}</b></div><div><span>Yanlış</span><b style="color:#dc2626">${yan}</b></div></div>${h}${kilitDugme()}${cnBagS()}` });
  panelEl.classList.add('cnogp'); cnSureCiz(); if (d === 'cevap') cnHaritaSonuc(V, n);
}
/* ---------- öğrenciye geri bildirim ---------- */
const cnSoruAd = kart => { const k = document.createElement('div'); k.innerHTML = cnTemiz(kart); const b = k.querySelector('.qk'); const t = b ? b.textContent.trim() : ''; if (b) b.remove(); return [t, k.textContent.replace(/\s+/g, ' ').trim()]; };
function cnSonucIsle(V, n, ben, sira) { // her soru bir kez işlenir; sayfa yenilense de geçmiş kalır
  if (CN.gec.some(g => g.n === n)) return;
  const c = CN.benim[n] || 0, ok = !!c && V.sonuc.dogru.includes(c), once = CN.gec.length ? CN.gec[CN.gec.length - 1].sira : 0;
  CN.gec.push({ n, c, ok, dogru: V.sonuc.dogru.slice(0, 81), kaz: ok && ben ? +ben.son || 0 : 0, soru: V.soru ? cnSoruAd(V.soru.kart) : ['', ''], sira, once });
  cnSakla('tatlas_cn_g_' + CN.kod, CN.gec); if (navigator.vibrate) try { navigator.vibrate(ok ? 60 : c ? [40, 70, 40] : 30); } catch (e) { }
}
// iki il arası kuş uçuşu uzaklık ve yön: "yaklaşık 390 km kuzeydoğusunda"
function cnYon(a, b) {
  const x = IL[b].l[0] - IL[a].l[0], y = IL[a].l[1] - IL[b].l[1], k = Math.round(((Math.atan2(x, y) * 180 / Math.PI + 360) % 360) / 45) % 8;
  return [Math.max(10, Math.round(ksKm(IL[a].l, IL[b].l) / 10) * 10), ['kuzeyinde', 'kuzeydoğusunda', 'doğusunda', 'güneydoğusunda', 'güneyinde', 'güneybatısında', 'batısında', 'kuzeybatısında'][k]];
}
const cnIlAd = L => L.slice(0, 5).map(p => IL[p] ? IL[p].a : '').filter(Boolean).join(', ') + (L.length > 5 ? ` ve ${L.length - 5} il daha` : '');
const CN_ISARET = { ok: '<path d="M15 27l8 8 15-17"/>', no: '<path d="M17 17l18 18M35 17L17 35"/>', bos: '<path d="M26 14v13l8 5"/>' };
function cnDonut(V, n, ben, sira) {
  const g = CN.gec.find(x => x.n === n), t = g.ok ? 'ok' : g.c ? 'no' : 'bos', top = Object.keys(V.puan || {}).length, tek = g.dogru.length === 1 ? IL[g.dogru[0]] : null, hiz = Math.max(0, g.kaz - 10);
  let seri = 0; for (let i = CN.gec.length - 1; i >= 0 && CN.gec[i].ok; i--) seri++;
  const bas = g.ok ? hiz >= 7 ? 'Doğru, çok hızlısın!' : 'Doğru cevap!' : g.c ? 'Bu kez olmadı' : 'Süre doldu', fark = g.once && sira ? g.once - sira : 0;
  const satir = g.ok ? `<div class="cnpy"><span><b>+10</b>doğru cevap</span><span><b>+${hiz}</b>hız</span><span class="t"><b>+${g.kaz}</b>puan</span></div>`
    : `<div class="cnkr">${g.c ? `<div class="no"><small>Senin cevabın</small><b>${esc(IL[g.c].a)}</b></div>` : ''}<div class="ok"><small>${tek || g.dogru.length === 1 ? 'Doğru cevap' : 'Doğru iller'}</small><b>${esc(cnIlAd(g.dogru))}</b></div></div>`;
  let bilgi = '';
  if (tek && g.c && !g.ok) { const [k, y] = cnYon(g.c, tek.p); bilgi = `<b>${esc(tek.a)}</b>, seçtiğin ilin yaklaşık ${k} km ${y}. ${esc(BOLGE_OF[tek.p])} Bölgesi'nde yer alır.`; }
  else if (tek) bilgi = `<b>${esc(tek.a)}</b> ${esc(BOLGE_OF[tek.p])} Bölgesi'ndedir. Plaka kodu ${plk(tek.p)}.`;
  else if (g.ok) bilgi = `<b>${esc(IL[g.c].a)}</b> doğru illerden biri. ${g.dogru.length > 1 ? `Diğerleri: ${esc(cnIlAd(g.dogru.filter(p => p !== g.c)))}.` : ''}`;
  return `<div class="cndon ${t}" role="status"><div class="cndb"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/>${CN_ISARET[t]}</svg><div><h3>${bas}</h3><p>${g.ok ? seri >= 3 ? `🔥 Üst üste ${seri} doğru!` : 'Böyle devam et.' : g.c ? 'Haritada doğru yerine bak, bir dahakine bilirsin.' : 'Emin olmasan da bir il seçip göndermeyi dene.'}</p></div></div>
    ${satir}${bilgi ? `<p class="cnbl">${bilgi}</p>` : ''}</div>
    <div class="cnalt"><span>👥 ${top > 1 ? `${+V.sonuc.dogruSayi} / ${top} öğrenci bildi` : 'Sonuç açıklandı'}</span>${sira ? `<span>${sira}. sıradasın${fark > 0 ? ` <b class="yk">▲ ${fark}</b>` : fark < 0 ? ` <b class="dk">▼ ${-fark}</b>` : ''}</span>` : ''}</div>`;
}
// haritada: doğru il yeşil ve adıyla, yanlış seçim kırmızı ve adıyla; ikisi birden görünecek kadar yakınlaşır
function cnHaritaSonuc(V, n) {
  const g = CN.gec.find(x => x.n === n), ilk = CN.sonH !== n; CN.sonH = n; cnTemizle();
  g.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('cndogru')); if (g.c && !g.ok) ilPaths[g.c].classList.add('cnyanlis');
  const L = [...(g.dogru.length <= 6 ? g.dogru : g.ok ? [g.c] : []).map(p => [p, 'ok']), ...(g.c && !g.ok ? [[g.c, 'no']] : [])];
  const yaz = () => { gLbl.querySelectorAll('.cnad').forEach(t => t.remove()); if (CN.veri.durum !== 'cevap') return; const f = fontSize() * 1.6; L.forEach(([p, c]) => gLbl.appendChild(el('text', { x: IL[p].l[0], y: IL[p].l[1], 'font-size': f, class: 'cnad ' + c }, IL[p].a))); };
  if (ilk && !g.ok && g.dogru.length === 1) {
    const bb = [...g.dogru, ...(g.c ? [g.c] : [])].map(p => IL[p].bb), b = [Math.min(...bb.map(q => q[0])), Math.min(...bb.map(q => q[1])), Math.max(...bb.map(q => q[2])), Math.max(...bb.map(q => q[3]))], ek = Math.max(0, FULL[2] * .34 - (b[2] - b[0])) / 2;
    animVB(fitBox([b[0] - ek, b[1], b[2] + ek, b[3]], .15), 700); setTimeout(yaz, HAFIF ? 30 : 760);
  } else yaz();
}
const cnTemizle = () => { document.querySelectorAll('.cnsec,.cndogru,.cnyanlis').forEach(e => e.classList.remove('cnsec', 'cndogru', 'cnyanlis')); gLbl.querySelectorAll('.cnad').forEach(t => t.remove()); };
function cnRapor(s, puan, top) {
  const D = CN.gec.filter(g => g.ok).length, T = Math.max(CN.gec.length, 1), y = Math.round(D / T * 100), iyi = (s && s <= 3 && puan > 0) || y >= 60, kac = CN.gec.filter(g => !g.ok);
  const soz = y >= 90 ? 'muhteşem bir sonuç!' : y >= 60 ? 'çok iyi iş çıkardın!' : y >= 30 ? 'iyi bir başlangıç yaptın.' : 'haritaya biraz daha bakarsan hızla ilerlersin.';
  return { iyi, h: `<div class="cnrp"><div class="cnrs"><div class="cnbres">${s && s <= 3 && puan > 0 ? ['🥇', '🥈', '🥉'][s - 1] : CN.resim}</div><h1>${s ? `${s}. oldun!` : 'Yarışma bitti'}</h1><p>${esc(CN.ad)}, ${soz}</p>
      <div class="cnrk"><div><b>${puan}</b><small>puan</small></div><div><b>${D}/${CN.gec.length}</b><small>doğru</small></div><div><b>%${y}</b><small>başarı</small></div></div><button class="btn big" onclick="location.href=location.pathname">🗺️ Atlası aç</button></div>
    <div class="cnrl"><h2>${kac.length ? 'Cevapların' : 'Hepsini bildin!'}</h2><div class="cnrg">${CN.gec.map(g => `<div class="${g.ok ? 'ok' : 'no'}"><i>${g.ok ? '✓' : '✕'}</i><span><small>${g.n}. ${esc(g.soru[0])}</small><b>${esc(g.soru[1] || cnIlAd(g.dogru))}</b>${g.ok ? '' : `<em>${g.c ? `Sen: ${esc(IL[g.c].a)} · ` : 'Boş · '}Doğrusu: ${esc(cnIlAd(g.dogru.slice(0, 3)))}</em>`}</span><u>${g.ok ? '+' + g.kaz : '0'}</u></div>`).join('')}</div></div></div>` };
}
function cnYeniSoru(n) {
  CN.sonN = n; CN.sec = null; cnTemizle();
  // sayfa yenilenirse süre baştan başlamasın
  let t = null; try { t = JSON.parse(cnAl('tatlas_cn_t_' + CN.kod)); } catch (e) { }
  CN.alindi = t && t.n === n ? t.t : Date.now(); cnSakla('tatlas_cn_t_' + CN.kod, { n, t: CN.alindi });
  if (CN.benim[n] && ilPaths[CN.benim[n]]) ilPaths[CN.benim[n]].classList.add('cnsec');
  if (S.view === 'tr') { if (CN.sonH) animVB(homeBox(), 350); else setVB(homeBox()); }
  clearInterval(CN.ot); CN.ot = setInterval(cnSureCiz, 250);
}
const cnKalan = () => (CN.veri.soru ? +CN.veri.soru.sure || 20 : 20) - (Date.now() - CN.alindi) / 1000;
function cnSureCiz() {
  if (CN.veri.durum !== 'soru') return; const b = $('#cnSb'), k = cnKalan(), y = $('#cnKs'); if (y) { y.textContent = '0:' + String(Math.max(0, Math.ceil(k))).padStart(2, '0'); y.classList.toggle('az', k < 6); }
  if (b) { b.style.width = Math.max(0, Math.min(100, k / (+CN.veri.soru.sure || 20) * 100)) + '%'; b.classList.toggle('az', k < 6); }
  if (k < 2 && CN.sec && !CN.gonderiyor) cnGonder(); // seçip göndermeyi unutanın cevabı süre bitmeden gider
}
// haritaya dokununca il seçilir; düğmeyle ya da aynı ile bir daha dokununca gönderilir
function canliCevap(p) {
  const V = CN.veri; if (!CN.katildi || V.durum !== 'soru' || !V.soru || CN.benim[V.soru.n] || CN.gonderiyor) return;
  if (CN.sec === p) { if (Date.now() - CN.secT > 450) cnGonder(); return; } // çift dokunuş onay sayılmaz
  CN.sec = p; CN.secT = Date.now(); document.querySelectorAll('.cnsec').forEach(e => e.classList.remove('cnsec')); ilPaths[p].classList.add('cnsec'); SFX.klik('il'); cnOgrenciCiz();
}
async function cnGonder() {
  const V = CN.veri, p = CN.sec; if (!p || !CN.katildi || V.durum !== 'soru' || CN.benim[V.soru.n] || CN.gonderiyor) return;
  const n = V.soru.n; CN.gonderiyor = true; CN.benim[n] = p; const b = $('#cnGonder'); if (b) { b.disabled = true; b.textContent = '⏳ Gönderiliyor…'; }
  try { await cnSureli(BULUT.cevap(CN.kod, n, p, Math.max(0, Math.min(120000, CN.secT - CN.alindi)))); cnSakla('tatlas_cn_cvp_' + CN.kod, CN.benim); }
  catch (e) { delete CN.benim[n]; if (CN.veri.durum === 'soru' && CN.veri.soru.n === n) { CN.sec = p; if (cnKalan() > 2) toast('Cevap gönderilemedi, tekrar dokun.'); } }
  CN.gonderiyor = false; if (CN.katildi) cnOgrenciCiz();
}
(function () { const m = location.search.match(/[?&]katil(?:=(\d{6}))?(?=&|$|=)/); if (m) addEventListener('load', () => setTimeout(() => cnOgrenciBasla(m[1]), 50)); })();
