/* ================= EKRAN ÖLÇEĞİ, TELEFON VE TABLET =================
   Ölçü: 1920×1080 ekrandaki görünüm. Daha küçük ya da büyük ekranda yazılar, düğmeler ve paneller aynı oranda küçülür, büyür (--z).
   Dokunmatik telefon ve tablette atlas yalnız yatay kullanılır. Dik tutulunca "yatay çevirin" ekranı çıkar;
   yan çevrilince arayüz Android uygulamasıyla aynı oranda çizilir ve ilk dokunuşta tam ekrana geçer.
   Android uygulaması kendi ölçüsünü kullanır. index.html içinde en başta yüklenir. */
(function () {
  const kok = document.documentElement;
  if (/[?&]katil\b/.test(location.search)) kok.classList.add('ogrenci', 'katiliyor'); // giriş ekranı gelene kadar harita görünmesin
  if (window.AtlasAndroid) return;
  const uzun = Math.max(screen.width, screen.height), kisa = Math.min(screen.width, screen.height);
  const mobil = !!window.matchMedia && matchMedia('(pointer:coarse)').matches && uzun <= 1400, telefon = mobil && kisa < 560; // 1400'den geniş dokunmatik ekran: akıllı tahta
  const dokun = !!window.matchMedia && matchMedia('(pointer:coarse)').matches;
  /* ---------- 1920×1080 ölçüsüne göre oran ---------- */
  function oran() {
    const e = /[?&]olcek=([\d.]+)/.exec(location.search); if (e) return Math.max(.5, Math.min(3, +e[1] || 1)); // elle ayar: ?olcek=1
    const w = innerWidth, h = innerHeight; if (w <= 860 || h < 300) return 1;
    let z = Math.min(w / 1920, h / 940); if (z > .95 && z < 1.05) z = 1;
    z = Math.max(dokun ? .82 : .78, Math.min(3, z));
    if (w / z < 1365 && w / 1365 >= .74) z = w / 1365; // eski 1024 ekranlar da geniş düzeni alsın
    return Math.round(z * 1000) / 1000;
  }
  // CSS'teki genişlik ve yükseklik eşikleri de aynı oranla taşınır; böylece küçük ekran büyük ekranın düzenini alır
  let E = null, eskiZ = 1;
  function esikler() {
    if (E) return true; E = [];
    try { for (const s of document.styleSheets) for (const k of s.cssRules) if (k.media && /(?:min|max)-(?:width|height)/.test(k.media.mediaText)) E.push([k, k.media.mediaText]); }
    catch (h) { E = null; return false; } // dosyadan (file://) açılınca okunamaz: ölçek 1 kalır
    return E.length > 0 || (E = null, false);
  }
  function olcekle() {
    let z = oran(); if (z !== 1 && !esikler()) z = 1;
    if (z !== eskiZ && esikler()) E.forEach(([k, m]) => { k.media.mediaText = z === 1 ? m : m.replace(/((?:min|max)-(?:width|height):\s*)([\d.]+)px/g, (t, a, n) => a + (n * z).toFixed(2) + 'px'); });
    eskiZ = z; window.MOBIL_Z = z; kok.style.setProperty('--z', z); kok.classList.toggle('olcek', z !== 1);
  }
  if (!telefon) { window.olcekKur = olcekle; addEventListener('resize', olcekle, true); }
  if (!mobil) return;
  kok.classList.add('mobil'); if (telefon) kok.classList.add('telefon', 'olcek');
  document.querySelector('meta[name=viewport]').setAttribute('content', 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no');
  // ekranın kendi yönü esas alınır: klavye açılınca pencere basıklaşsa da yön değişmiş sayılmaz
  const dik = () => screen.orientation && screen.orientation.type ? /^portrait/.test(screen.orientation.type) : matchMedia('(orientation:portrait)').matches;
  // uygulamadaki sayfa genişliği (android/ek/uygulama.js ile aynı hesap); oran CSS'te --z olarak kullanılır.
  // viewport genişliği değiştirilmez: Chrome tam ekranda onu yok sayıyor ve düzen bozuluyordu
  const G = Math.max(900, Math.round(uzun * 430 / kisa));
  function uygula() {
    const d = dik(); kok.classList.toggle('dikey', d);
    if (telefon) { const z = d ? 1 : Math.max(.6, Math.min(1, Math.round(innerWidth / G * 1000) / 1000)); window.MOBIL_Z = z; kok.style.setProperty('--z', z); kok.classList.toggle('alcak', !d && innerHeight / z < 400); }
    document.querySelectorAll('body>header,body>main').forEach(e => { e.inert = d; });
  }
  uygula();
  // dönüş bitene kadar ölçü birkaç kez değişebilir
  const sonra = () => { uygula(); [120, 350, 800].forEach(t => setTimeout(uygula, t)); };
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', sonra);
  // iPhone: dönünce ya da klavye kapanınca sayfa kaymış kalabiliyor, dokunulan yer şaşıyordu
  const basa = () => { if (scrollX || scrollY) scrollTo(0, 0); }; addEventListener('focusout', () => setTimeout(basa, 80));
  addEventListener('orientationchange', () => { sonra(); setTimeout(basa, 400); }); addEventListener('resize', uygula); document.addEventListener('fullscreenchange', sonra);
  // tam ekran ve yön kilidi: Android tarayıcılarında var, iPhone'da yok
  const tamVar = () => kok.requestFullscreen && document.fullscreenEnabled;
  async function tamEkran() {
    if (!document.fullscreenElement) await kok.requestFullscreen({ navigationUI: 'hide' });
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  }
  let denendi = false;
  addEventListener('click', e => {
    if (denendi || dik() || !tamVar() || document.fullscreenElement || (e.target.closest && e.target.closest('a[href],input,textarea,select,label'))) return;
    denendi = true; tamEkran().catch(() => { });
  }, true);
  addEventListener('DOMContentLoaded', () => {
    uygula();
    const b = document.getElementById('yatayB');
    if (!b || !tamVar() || !screen.orientation || !screen.orientation.lock) return;
    b.hidden = false;
    b.onclick = e => { e.stopPropagation(); denendi = true; tamEkran().catch(() => { b.hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }); };
  });
})();
