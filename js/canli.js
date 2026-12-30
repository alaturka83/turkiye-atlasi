/* ================= CANLI SINIF YARIŞMASI =================
   Öğretmen tahtada oda açar; öğrenciler telefonlarından ?katil=KOD bağlantısıyla katılır ve haritada ile dokunarak cevap verir.
   Veri Firebase Realtime Database üzerinden (REST + EventSource) taşınır; kütüphane gerekmez. Ayar: js/ayar.js > firebase.databaseURL */
const CN = { rol: null, kod: '', es: null, veri: {}, oyun: 'il', adet: 10, sure: 20, n: 0, dogru: [], t: null, id: '', ad: '', alindi: 0, cevaplandi: -1 };
const cnURL = () => (AYAR.firebase && AYAR.firebase.databaseURL || '').replace(/\/$/, '');
const cnYol = y => `${cnURL()}/odalar/${CN.kod}${y ? '/' + y : ''}.json`;
async function cnYaz(y, v, yontem = 'PUT') { const r = await fetch(cnYol(y), { method: yontem, body: JSON.stringify(v) }); if (!r.ok) throw new Error('Firebase yazma hatası ' + r.status); return r.json(); }
async function cnOku(y) { const r = await fetch(cnYol(y)); return r.json(); }
function cnUygula(yol, veri, yama) {
  const P = yol.split('/').filter(Boolean);
  if (yama) { for (const k in veri) cnUygula(yol.replace(/\/$/, '') + '/' + k, veri[k], false); return; }
  if (!P.length) { CN.veri = veri || {}; return; }
  let o = CN.veri = CN.veri || {}; for (let i = 0; i < P.length - 1; i++) { if (typeof o[P[i]] !== 'object' || o[P[i]] === null) o[P[i]] = {}; o = o[P[i]]; }
  const s = P[P.length - 1];
  if (veri === null) delete o[s]; else o[s] = veri;
}
function cnDinle() {
  if (CN.es) CN.es.close();
  CN.es = new EventSource(cnYol(''));
  const isle = yama => e => { try { const m = JSON.parse(e.data); cnUygula(m.path, m.data, yama); cnDegisti(); } catch (x) { } };
  CN.es.addEventListener('put', isle(false)); CN.es.addEventListener('patch', isle(true));
  CN.es.onerror = () => { const b = $('#cnBag'); if (b) b.textContent = '⚠️ Bağlantı yeniden kuruluyor…'; };
  CN.es.onopen = () => { const b = $('#cnBag'); if (b) b.textContent = ''; };
}
function cnDegisti() { if (CN.rol === 'ogretmen') { if (S.mode === 'ogretmen' && S.ogr === 'canli') cnOgretmenCiz(); if (CN.veri.durum === 'soru') cnTumuCevapladi(); } else if (CN.rol === 'ogrenci') cnOgrenciCiz(); }
/* ---------- öğretmen ---------- */
function canliPanel() {
  if (!cnURL()) return `<p>Canlı yarışmada öğrenciler kendi telefonlarından katılır; soru tahtada görünür, öğrenciler haritada ile dokunarak cevap verir, puan tablosu anında oluşur.</p>
    <div class="uyari">Bu özelliğin çalışması için ücretsiz bir <b>Firebase Realtime Database</b> gerekir (bir kez kurulur):<ol style="margin:6px 0 0;padding-left:18px">
    <li>console.firebase.google.com adresinde bir proje açın, <b>Realtime Database</b> oluşturun.</li>
    <li>Kurallar (Rules) sekmesine şunu yapıştırın:<pre>{ "rules": { "odalar": { "$kod": { ".read": true, ".write": true } } } }</pre></li>
    <li>Veritabanı adresini (https://…firebasedatabase.app) <code>js/ayar.js</code> içindeki <b>databaseURL</b> alanına yazın.</li></ol></div>
    <p class="muted">Öğrencilerden ad dışında bilgi alınmaz; takma ad kullanılması önerilir.</p>`;
  if (CN.rol === 'ogretmen' && CN.kod) return '<div id="cnOgr"></div>';
  const oy = Object.entries(OYUNLAR);
  return `<p class="sub" style="margin:0 0 10px">Oda açın; öğrenciler karekodu okutup adlarını yazarak katılsın.</p>
    <label class="f" for="cnO">Oyun</label><select id="cnO" onchange="CN.oyun=this.value">${oy.map(([k, o]) => `<option value="${k}" ${CN.oyun === k ? 'selected' : ''}>${o.e} ${esc(o.ad)} · ${esc(o.grp)}</option>`).join('')}</select>
    <div class="gayar" style="margin-top:10px"><div class="ayar"><label>Soru</label><div class="opt">${[5, 10, 15].map(v => `<button class="${CN.adet === v ? 'on' : ''}" onclick="CN.adet=${v};panel()">${v}</button>`).join('')}</div></div>
    <div class="ayar"><label>Süre</label><div class="opt">${[15, 20, 30].map(v => `<button class="${CN.sure === v ? 'on' : ''}" onclick="CN.sure=${v};panel()">${v} sn</button>`).join('')}</div></div></div>
    <button class="btn big" onclick="cnOdaAc()">📱 Oda aç</button>`;
}
async function cnOdaAc() {
  if (/^f/.test(OYUNLAR[CN.oyun].grp) || CN.oyun === 'rekor') { try { await fizYukle(); } catch (e) { } }
  CN.rol = 'ogretmen'; CN.kod = String(Math.floor(1000 + Math.random() * 9000)); CN.n = 0; CN.veri = {};
  try { await cnYaz('', { durum: 'bekle', olus: Date.now(), oyun: CN.oyun, oyunAd: OYUNLAR[CN.oyun].ad, adet: CN.adet, sure: CN.sure }); }
  catch (e) { toast('Firebase bağlantısı kurulamadı. Adresi ve kuralları kontrol edin.'); CN.rol = null; CN.kod = ''; return; }
  CN.H = { havuz: ILS, bolge: '', sorulan: new Set() }; cnDinle(); panel(); cnOgretmenCiz();
}
const cnKatilim = () => siteAdresi() + '?katil=' + CN.kod;
const cnOyuncular = () => Object.entries(CN.veri.oyuncular || {}).map(([id, o]) => ({ id, ...o })).sort((a, b) => (b.puan || 0) - (a.puan || 0));
function cnOgretmenCiz() {
  const k = $('#cnOgr'); if (!k) return;
  const V = CN.veri, O = cnOyuncular(), d = V.durum;
  const ust = `<div class="cnkod"><div>${qrSVG(cnKatilim(), 120)}</div><div><small>Katılım kodu</small><b>${CN.kod}</b><code>${esc(cnKatilim())}</code><span id="cnBag" class="muted"></span></div></div>`;
  const tablo = O.length ? `<div class="list">${O.map((o, i) => `<div class="li"><span class="no">${i + 1}</span><span class="nm">${esc(o.ad)}${d === 'soru' ? ` <small>${(V.cevaplar && V.cevaplar[CN.n] && V.cevaplar[CN.n][o.id]) ? '✔ cevapladı' : '…'}</small>` : ''}</span><span class="vl">${o.puan || 0}</span></div>`).join('')}</div>` : '<p class="muted">Henüz katılan yok. Öğrenciler karekodu okutsun.</p>';
  let ort = '';
  if (d === 'bekle') ort = `<button class="btn big" onclick="cnSoru()" ${O.length ? '' : 'disabled'}>▶ Yarışmayı başlat (${O.length} öğrenci)</button>`;
  else if (d === 'soru') { const c = V.cevaplar && V.cevaplar[CN.n] ? Object.keys(V.cevaplar[CN.n]).length : 0; ort = `<div class="qcard">${V.soru.kart}</div><div class="cnsay"><b id="cnSn">${Math.max(0, CN.sure - Math.floor((Date.now() - CN.bas) / 1000))}</b> sn · ${c}/${O.length} cevap</div><button class="btn alt" onclick="cnCevapla()">Cevabı göster</button>`; }
  else if (d === 'cevap') ort = `<div class="qcard">${V.soru.kart}</div><p class="cnsonuc">✅ Doğru cevap: <b>${(V.sonuc.dogru || []).map(p => IL[p].a).join(', ')}</b> · ${V.sonuc.dogruSayi}/${O.length} öğrenci bildi</p>${CN.n < CN.adet ? `<button class="btn big" onclick="cnSoru()">Sonraki soru (${CN.n + 1}/${CN.adet}) ›</button>` : `<button class="btn big" onclick="cnBitir()">🏆 Sonuçları göster</button>`}`;
  else if (d === 'bitti') ort = `<div class="podyum">${O.slice(0, 3).map((o, i) => `<div class="p${i + 1}"><span>${['🥇', '🥈', '🥉'][i]}</span><b>${esc(o.ad)}</b><small>${o.puan || 0} puan</small></div>`).join('')}</div><button class="btn alt" onclick="cnKapat()">Odayı kapat</button>`;
  k.innerHTML = ust + `<div class="cnort">${ort}</div><h3>Puan tablosu</h3>` + tablo + (d !== 'bitti' ? `<button class="lnk" onclick="cnKapat()">✕ Odayı kapat</button>` : '');
}
async function cnSoru() {
  const def = OYUNLAR[CN.oyun]; let q, tr = 0; do { q = def.soru(CN.H); tr++; } while ((CN.H.sorulan.has(q.key) || !q.dogru.length) && tr < 60);
  CN.H.sorulan.add(q.key); CN.n++; CN.dogru = q.dogru; CN.bas = Date.now();
  document.querySelectorAll('.hint-ok').forEach(e => e.classList.remove('hint-ok'));
  await cnYaz('', { soru: { n: CN.n, kart: q.kart, sure: CN.sure, toplam: CN.adet }, durum: 'soru', sonuc: null }, 'PATCH');
  if (SES.oku) seslendir(soruMetni(q));
  clearInterval(CN.t); CN.t = setInterval(() => { const s = $('#cnSn'); const k = CN.sure - Math.floor((Date.now() - CN.bas) / 1000); if (s) s.textContent = Math.max(0, k); if (k <= 0) cnCevapla(); }, 500);
}
function cnTumuCevapladi() { const O = cnOyuncular(), C = (CN.veri.cevaplar || {})[CN.n] || {}; if (O.length && O.every(o => C[o.id])) cnCevapla(); }
async function cnCevapla() {
  if (CN.veri.durum !== 'soru' || CN.cevapliyor) return; CN.cevapliyor = true; clearInterval(CN.t);
  try {
    const C = await cnOku('cevaplar/' + CN.n) || {}, O = await cnOku('oyuncular') || {}, yama = {}; let ds = 0;
    for (const id in C) { const c = C[id], ok = CN.dogru.includes(c.p); if (ok) ds++; const kaz = ok ? 10 + Math.max(0, 10 - Math.floor((c.t || 0) / 1000)) : 0; if (O[id]) yama[id + '/puan'] = (O[id].puan || 0) + kaz; yama[id + '/son'] = kaz; }
    for (const id in O) if (!C[id]) yama[id + '/son'] = 0;
    if (Object.keys(yama).length) await cnYaz('oyuncular', yama, 'PATCH');
    await cnYaz('', { durum: 'cevap', sonuc: { n: CN.n, dogru: CN.dogru, dogruSayi: ds } }, 'PATCH');
    CN.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('hint-ok'));
  } catch (e) { toast('Cevaplar alınamadı.'); }
  CN.cevapliyor = false;
}
async function cnBitir() { await cnYaz('durum', 'bitti'); konfeti(); SFX.bitti(); }
async function cnKapat() { clearInterval(CN.t); try { await fetch(cnYol(''), { method: 'DELETE' }); } catch (e) { } if (CN.es) CN.es.close(); CN.rol = null; CN.kod = ''; CN.veri = {}; panel(); }
/* ---------- öğrenci (?katil=KOD) ---------- */
function cnOgrenciBasla(kod) {
  CN.rol = 'ogrenci'; CN.kod = kod; document.documentElement.classList.add('ogrenci');
  try { CN.id = sessionStorage.getItem('tatlas_cn_' + kod) || ''; CN.ad = sessionStorage.getItem('tatlas_cn_ad') || ''; } catch (e) { }
  S.names = false; KM.acik = false; $('#bNames').classList.remove('on'); labels(); komsuGoster();
  cnOgrenciCiz();
  if (CN.id) cnDinle();
}
async function cnKatil() {
  const ad = ($('#cnAd').value || '').trim().slice(0, 20); if (!ad) { $('#cnAd').focus(); return; }
  if (!cnURL()) { toast('Yarışma sunucusu ayarlanmamış.'); return; }
  try { const oda = await cnOku(''); if (!oda) { toast('Bu kodla açık oda yok.'); return; } } catch (e) { toast('Bağlanılamadı. İnternet bağlantınızı kontrol edin.'); return; }
  CN.ad = ad; CN.id = 'o' + Math.random().toString(36).slice(2, 9);
  try { sessionStorage.setItem('tatlas_cn_' + CN.kod, CN.id); sessionStorage.setItem('tatlas_cn_ad', ad); } catch (e) { }
  await cnYaz('oyuncular/' + CN.id, { ad, puan: 0 }); cnDinle();
}
function cnOgrenciCiz() {
  const V = CN.veri || {}, d = V.durum, ben = (V.oyuncular || {})[CN.id];
  let h = '';
  if (!CN.id) h = `<h2>Yarışmaya katıl</h2><p>Oda kodu: <b>${esc(CN.kod)}</b></p><label class="f" for="cnAd">Adın (takma ad olabilir)</label><input id="cnAd" maxlength="20" value="${esc(CN.ad)}" autocomplete="off"><button class="btn big" style="margin-top:10px" onclick="cnKatil()">Katıl</button>`;
  else if (!d) h = '<p>Bağlanılıyor…</p>';
  else if (d === 'bekle') h = `<h2>👋 Hoş geldin ${esc(CN.ad)}</h2><p>Öğretmenin yarışmayı başlatmasını bekle.</p><p class="muted">${Object.keys(V.oyuncular || {}).length} kişi katıldı.</p>`;
  else if (d === 'soru') {
    if (CN.sonN !== V.soru.n) { CN.sonN = V.soru.n; CN.alindi = Date.now(); CN.secim = null; document.querySelectorAll('.cnsec').forEach(e => e.classList.remove('cnsec')); }
    const yollandi = V.cevaplar && V.cevaplar[V.soru.n] && V.cevaplar[V.soru.n][CN.id];
    h = `<div class="cnust">Soru ${V.soru.n}/${V.soru.toplam} · ${ben ? ben.puan || 0 : 0} puan</div><div class="qcard">${V.soru.kart}</div>${yollandi ? '<p class="cnok">✔ Cevabın gönderildi. Sonucu bekle.</p>' : '<p class="cnyon">👇 Haritada doğru ile dokun.</p>'}`;
  } else if (d === 'cevap') {
    const C = V.cevaplar && V.cevaplar[V.sonuc.n] && V.cevaplar[V.sonuc.n][CN.id], ok = C && V.sonuc.dogru.includes(C.p);
    const sira = cnOyuncular().findIndex(o => o.id === CN.id) + 1;
    h = `<div class="cnsn ${ok ? 'ok' : 'no'}">${ok ? '✅ Doğru!' : C ? '❌ Yanlış' : '⏱️ Süre doldu'}</div><p>Doğru cevap: <b>${V.sonuc.dogru.map(p => IL[p].a).join(', ')}</b></p><p>${ok && ben ? '+' + (ben.son || 0) + ' puan · ' : ''}Toplam <b>${ben ? ben.puan || 0 : 0}</b> puan · <b>${sira}.</b> sıradasın</p>`;
    document.querySelectorAll('.hint-ok').forEach(e => e.classList.remove('hint-ok')); V.sonuc.dogru.forEach(p => ilPaths[p] && ilPaths[p].classList.add('hint-ok'));
  } else if (d === 'bitti') { const sira = cnOyuncular().findIndex(o => o.id === CN.id) + 1; h = `<div class="cnsn ok">🏁 Yarışma bitti</div><p><b>${sira}.</b> oldun · ${ben ? ben.puan || 0 : 0} puan</p>${sira && sira <= 3 ? '<p style="font-size:40px;margin:0">' + ['🥇', '🥈', '🥉'][sira - 1] + '</p>' : ''}`; }
  panelEl.innerHTML = `<div class="ph"><div class="over">Canlı yarışma · Türkiye Atlası</div></div><div class="pb cnogr">${h}<span id="cnBag" class="muted"></span></div>`;
}
async function canliCevap(p) {
  const V = CN.veri; if (V.durum !== 'soru' || !CN.id) return;
  if (V.cevaplar && V.cevaplar[V.soru.n] && V.cevaplar[V.soru.n][CN.id]) return;
  document.querySelectorAll('.cnsec').forEach(e => e.classList.remove('cnsec')); ilPaths[p].classList.add('cnsec');
  try { await cnYaz(`cevaplar/${V.soru.n}/${CN.id}`, { p, t: Date.now() - CN.alindi }); SFX.tik(); } catch (e) { toast('Cevap gönderilemedi, tekrar dokun.'); ilPaths[p].classList.remove('cnsec'); }
}
(function () { const m = location.search.match(/[?&]katil=(\d{4})/); if (m) addEventListener('load', () => setTimeout(() => cnOgrenciBasla(m[1]), 50)); })();
