/* ================= DERS MODU: adım adım hazır anlatım akışları ================= */
const dersBB = L => L.reduce((a, p) => { const b = IL[p].bb; return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }, [1e9, 1e9, -1e9, -1e9]);
const dersOdak = (L, pad = .12) => setTimeout(() => animVB(fitBox(dersBB(L), pad)), 250);
const dersMod = m => { if (S.layer && m === 'kesfet') { S.layer = null; S.layer2 = null; S.layerSel = null; S.noktaSel = null; S.ptab = null; if (S.view === 'tr') render(); } if (S.mode !== m || S.view !== 'tr') { S.ptab = null; if (m === 'kesfet') go(''); else setMode(m); } };
const dersVurgula = L => setTimeout(() => { L.forEach(p => ilPaths[p].classList.add('hintreg')); setTimeout(() => L.forEach(p => ilPaths[p].classList.remove('hintreg')), 2600); }, 450);
const enIl = (f, yon = 1) => ILS.filter(x => f(x) !== undefined).sort((a, b) => (f(b) - f(a)) * yon)[0];
const BOLGE_BILGI = {
  'Marmara': 'Nüfusun en kalabalık olduğu bölgemizdir; sanayi ve ticaret çok gelişmiştir. Boğazlar Asya ile Avrupa\'yı ayırır.',
  'Ege': 'Dağlar kıyıya dik uzanır, bu yüzden deniz etkisi iç kesimlere kadar sokulur. Zeytin, incir, üzüm ve pamuk yetişir.',
  'Akdeniz': 'Toros Dağları kıyıya paralel uzanır. Yazları sıcak ve kurak, kışları ılık ve yağışlıdır; turunçgiller ve seracılık önemlidir.',
  'İç Anadolu': 'Yükseltisi fazla, yağışı az bir bölgedir; karasal iklim görülür. Tahıl tarımı ve büyükbaş hayvancılık yaygındır.',
  'Karadeniz': 'En çok yağış alan bölgemizdir; her mevsim yağışlıdır. Fındık ve çay bu bölgede yetişir; dağlar kıyıya paraleldir.',
  'Doğu Anadolu': 'Yüzölçümü en büyük, ortalama yükseltisi en fazla bölgemizdir. Kışları çok soğuk ve uzun geçer; hayvancılık önemlidir.',
  'Güneydoğu Anadolu': 'Yüzölçümü en küçük bölgemizdir. Yazları çok sıcak ve kurak geçer; GAP ile pamuk ve Antep fıstığı öne çıkar.'
};
const DERSLER = [
  { k: 'komsu', ad: 'Komşularımız ve denizlerimiz', ik: '🌍', sinif: '4–6. sınıf', adimlar: [
    { t: 'Türkiye ve komşuları', a: 'Türkiye\'nin 8 kara komşusu vardır. Üç tarafı denizlerle çevrili olduğu için bir yarımada ülkesidir.', f: () => { dersMod('kesfet'); KM.acik = true; setTimeout(() => { komsuGoster(); animVB(homeBox()); }, 300); } },
    { t: 'Batı komşularımız', a: 'Batıda Yunanistan ve Bulgaristan vardır. Sınır illerimiz Edirne ve Kırklareli\'dir.', f: () => { dersMod('kesfet'); dersOdak([22, 39, 59, 17], .5); dersVurgula([22, 39]); } },
    { t: 'Doğu komşularımız', a: 'Doğuda kuzeyden güneye Gürcistan, Ermenistan, Azerbaycan\'a bağlı Nahçıvan ve İran vardır.', f: () => { dersMod('kesfet'); dersOdak([8, 75, 36, 76, 4, 65, 30], .35); dersVurgula([8, 75, 36, 76, 4, 65, 30]); } },
    { t: 'Güney komşularımız', a: 'Güneyde Irak ve Suriye vardır. En uzun kara sınırımız Suriye iledir.', f: () => { dersMod('kesfet'); dersOdak([30, 73, 47, 63, 27, 79, 31], .3); dersVurgula([73, 47, 63, 27, 79, 31, 30]); } },
    { t: 'Denizlerimiz', a: 'Kuzeyde Karadeniz, batıda Ege Denizi, güneyde Akdeniz vardır. Marmara Denizi bir iç denizdir; İstanbul ve Çanakkale boğazlarıyla diğer denizlere bağlanır.', f: () => { dersMod('kesfet'); setTimeout(() => animVB(homeBox()), 250); } },
    { t: 'Soru', s: 'En uzun kara sınırımız hangi ülkeyledir?', c: 'Suriye (yaklaşık 911 km)', f: () => { dersMod('kesfet'); setTimeout(() => animVB(homeBox()), 250); }, cf: () => komsuVurgula(0) }
  ] },
  { k: 'bolge', ad: 'Coğrafi bölgelerimiz', ik: '🧭', sinif: '4–6. sınıf', adimlar: [
    { t: '7 coğrafi bölge', a: 'Türkiye iklim, yer şekilleri ve ekonomik etkinlikler göz önüne alınarak 7 coğrafi bölgeye ayrılmıştır.', f: () => katmanAc('bolge') },
    ...['Marmara', 'Ege', 'Akdeniz', 'İç Anadolu', 'Karadeniz', 'Doğu Anadolu', 'Güneydoğu Anadolu'].map(b => ({ t: b + ' Bölgesi', a: () => `${BOLGELER[b].il.length} il vardır. ${BOLGE_BILGI[b]}`, f: () => { bolgeGoster(b); dersOdak(BOLGELER[b].il, .15); } })),
    { t: 'Soru', s: 'Yüzölçümü en büyük bölgemiz hangisidir?', c: 'Doğu Anadolu Bölgesi', f: () => { katmanAc('bolge'); setTimeout(() => animVB(homeBox()), 250); }, cf: () => bolgeGoster('Doğu Anadolu') }
  ] },
  { k: 'yer', ad: 'Yer şekillerimiz', ik: '⛰️', sinif: '5–6. sınıf', adimlar: [
    { t: 'Fiziki harita', a: 'Renkler yükseltiyi gösterir: yeşiller alçak, sarı ve kahverengiler yüksek yerlerdir. Yükselti genel olarak batıdan doğuya doğru artar.', f: () => go('fiziki') },
    { t: 'Dağlarımız', a: 'Kuzeyde Kuzey Anadolu Dağları, güneyde Toros Dağları kıyıya paralel uzanır. Ege\'de dağlar kıyıya diktir.', f: () => go('fiziki/dag') },
    { t: 'Ovalarımız', a: 'Ovalar akarsuların taşıdığı verimli topraklarla kaplı düzlüklerdir. Çukurova, Konya ve Bafra ovaları önemli ovalarımızdır.', f: () => go('fiziki/ova') },
    { t: 'Platolarımız', a: 'Platolar akarsularla derince yarılmış, yüksekte kalan düzlüklerdir. Haymana, Cihanbeyli ve Obruk platoları İç Anadolu\'dadır.', f: () => go('fiziki/plato') },
    { t: 'Yükselti kesiti: Samsun – Mersin', a: 'Karadeniz kıyısından başlayıp Kuzey Anadolu Dağları\'nı, İç Anadolu\'yu ve Toroslar\'ı aşarak Akdeniz\'e ineriz. Grafiğin üzerinde gezinerek yükseltiyi inceleyin.', f: () => { go('fiziki'); setTimeout(() => kesitHazir(0), 700); } },
    { t: 'Göllerimiz', a: 'En büyük gölümüz Van Gölü, en tuzlu gölümüz Tuz Gölü\'dür. Göller oluşumlarına göre gruplanır: tektonik, volkanik, karstik, set ve baraj gölleri.', f: () => { kesitKapat(); go('fiziki/gol'); } },
    { t: 'Soru', s: 'Türkiye\'nin en yüksek dağı hangisidir?', c: 'Ağrı Dağı (5.137 m)', f: () => { kesitKapat(); go('fiziki/zirve'); }, cf: () => { const i = FIZ.zirve.findIndex(o => /^Ağrı/.test(o.ad)); if (i >= 0) fizSec('zirve', i, true); } }
  ] },
  { k: 'iklim', ad: 'İklim ve bitki örtüsü', ik: '🌦️', sinif: '5–6. sınıf', adimlar: [
    { t: 'İklim tipleri', a: 'Türkiye\'de Akdeniz, Karadeniz ve karasal iklim görülür. Kıyılarda deniz etkisiyle kışlar ılık geçer.', f: () => go('fiziki/iklim') },
    { t: 'Bitki örtüsü', a: 'Akdeniz ikliminde maki, Karadeniz ikliminde orman, karasal iklimde bozkır (step) görülür.', f: () => go('fiziki/bitki') },
    { t: 'Yağış haritası', a: () => { const m = enIl(x => IKLIM[x.p] && ikTop(IKLIM[x.p].y)), n = enIl(x => IKLIM[x.p] && ikTop(IKLIM[x.p].y), -1); return `En çok yağış alan il merkezi ${m.a} (${ikTop(IKLIM[m.p].y).toLocaleString('tr-TR')} mm), en az yağış alan ${n.a} (${ikTop(IKLIM[n.p].y).toLocaleString('tr-TR')} mm).`; }, f: () => katmanAc('ik_yagis') },
    { t: 'Ocak ayı sıcaklıkları', a: () => { const m = enIl(x => IKLIM[x.p] && IKLIM[x.p].t[0], -1); return `Kışın en soğuk il merkezi ${m.a} (${IKLIM[m.p].t[0].toLocaleString('tr-TR')} °C). Doğu Anadolu\'da kışlar çok soğuk, kıyılarda ılıktır.`; }, f: () => katmanAc('ik_ocak') },
    { t: 'İklim grafiği: Rize ve Konya', a: 'Rize her ay yağış alır; Konya\'da yazlar kurak geçer. Grafikte sütunlar yağışı, çizgi sıcaklığı gösterir.', f: () => { S.ikKars = 42; go('il/53'); setTimeout(() => { S.ptab = 'iklim'; panel(); }, 600); } },
    { t: 'Soru', s: 'Yazları sıcak ve kurak, kışları ılık ve yağışlı geçen iklim hangisidir?', c: 'Akdeniz iklimi', f: () => go('fiziki/iklim') }
  ] },
  { k: 'nufus', ad: 'Nüfusumuz', ik: '👥', sinif: '4–6. sınıf', adimlar: [
    { t: 'İllerin nüfusu', a: () => `Türkiye\'nin nüfusu yaklaşık ${fmtShort(TOPLAM_NUF)}. En kalabalık il İstanbul\'dur.`, f: () => katmanAc('nufus') },
    { t: 'Nüfus yoğunluğu', a: 'Kilometrekareye düşen kişi sayısıdır. Sanayinin geliştiği, iş olanaklarının çok olduğu yerlerde yoğunluk fazladır.', f: () => katmanAc('yogunluk') },
    { t: 'Nüfus nasıl değişti?', a: 'Oynat düğmesiyle 1945\'ten bugüne illerin nüfusunun nasıl arttığını izleyin. Büyük şehirlerin nüfusu çok hızlı artmıştır.', f: () => { NZ.i = 0; katmanAc('nufus_tarih'); setTimeout(() => { if (!NZ.t) nzOyna(); }, 600); } },
    { t: 'Soru', s: 'Nüfusu en az olan ilimiz hangisidir?', c: () => enIl(x => x.nf, -1).a, f: () => katmanAc('nufus') }
  ] },
  { k: 'tarim', ad: 'Tarım ürünlerimiz', ik: '🌾', sinif: '4–6. sınıf', adimlar: [
    { t: 'Fındık', a: 'Fındık Karadeniz kıyılarında yetişir. Ordu, Giresun ve Samsun öne çıkar.', f: () => katmanAc('u_findik') },
    { t: 'Çay', a: 'Çay bol yağış ister; Rize ve çevresinde yetişir.', f: () => katmanAc('u_cay') },
    { t: 'Pamuk', a: 'Pamuk sıcak ve sulanan ovalarda yetişir: Şanlıurfa (Harran Ovası), Aydın, Hatay.', f: () => katmanAc('u_pamuk') },
    { t: 'Buğday', a: 'Buğday en çok İç Anadolu\'da, Konya ve Ankara\'da üretilir.', f: () => katmanAc('u_bugday') },
    { t: 'Soru', s: 'Çay en çok hangi ilimizde üretilir?', c: 'Rize', f: () => katmanAc('u_cay') }
  ] }
];
const DS = { d: null, i: 0, cevap: false };
function dersBasla(k) { DS.d = DERSLER.find(d => d.k === k); DS.i = 0; if (!DS.d) return; if (S.mode === 'ogretmen') setMode('kesfet'); setTimeout(() => dersGit(0), 120); }
function dersGit(i) {
  if (!DS.d) return; SFX.sayfa(); DS.i = Math.max(0, Math.min(DS.d.adimlar.length - 1, i)); DS.cevap = false;
  const A = DS.d.adimlar[DS.i];
  const calis = () => { try { A.f && A.f(); } catch (e) { console.warn(e); } setTimeout(dersKartCiz, 350); };
  if (/fiziki|kesit|zirve/.test(String(A.f)) && !window.FIZ) fizYukle().then(calis, () => toast('Fiziki harita verisi yüklenemedi.')); else calis();
  dersKartCiz();
}
function dersCevap() { DS.cevap = true; SFX.ok(); const A = DS.d.adimlar[DS.i]; try { A.cf && A.cf(); } catch (e) { } dersKartCiz(); if (SES.oku) seslendir(typeof A.c === 'function' ? A.c() : A.c); }
function dersKapat() { DS.d = null; const k = $('#dersKart'); if (k) k.remove(); if (NZ.t) nzOyna(); }
function dersKartCiz() {
  if (!DS.d) return;
  let k = $('#dersKart'); if (!k) { k = document.createElement('div'); k.id = 'dersKart'; k.className = 'derskart'; k.setAttribute('role', 'region'); k.setAttribute('aria-label', 'Ders'); $('#mapbox').appendChild(k); }
  const D = DS.d, A = D.adimlar[DS.i], n = D.adimlar.length, val = x => typeof x === 'function' ? x() : x;
  k.innerHTML = `<div class="dku"><span class="dke">${D.ik}</span><b>${esc(D.ad)}</b><span class="dkn">${DS.i + 1} / ${n}</span><button class="tb" onclick="dersKapat()" aria-label="Dersi kapat">✕</button></div>
    <div class="dkb"><h4>${esc(A.t)}</h4>${A.s ? `<p class="dks">❓ ${esc(A.s)}</p>${DS.cevap ? `<p class="dkc">✅ ${esc(val(A.c))}</p>` : `<button class="btn" onclick="dersCevap()">Cevabı göster</button>`}` : `<p>${esc(val(A.a))}</p>`}</div>
    <div class="dka"><button class="btn alt" onclick="dersGit(${DS.i - 1})" ${DS.i ? '' : 'disabled'}>‹ Önceki</button><div class="dkd">${D.adimlar.map((_, j) => `<i class="${j === DS.i ? 'on' : j < DS.i ? 'ok' : ''}" onclick="dersGit(${j})"></i>`).join('')}</div>${DS.i < n - 1 ? `<button class="btn" onclick="dersGit(${DS.i + 1})">Sonraki ›</button>` : `<button class="btn" onclick="dersKapat()">Bitir ✓</button>`}</div>
    ${SES.var ? `<button class="lnk dko" onclick="seslendir(${esc(JSON.stringify(A.t + '. ' + (A.s || val(A.a))))})">🔊 Sesli oku</button>` : ''}`;
}
