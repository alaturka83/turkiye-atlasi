/* ================= TELEFON VE TABLET: YATAY EKRAN =================
   Dokunmatik telefon ve tablette atlas yalnız yatay kullanılır (Android uygulamasındaki gibi).
   Dik tutulunca "yatay çevirin" ekranı çıkar; yan çevrilince harita ve panel yan yana sığacak genişlikte çizilir.
   Bilgisayar, akıllı tahta, gömme (iframe) ve Android uygulaması etkilenmez. index.html içinde en başta yüklenir. */
(function () {
  const kok = document.documentElement, ara = location.search;
  if (/[?&]katil\b/.test(ara)) kok.classList.add('ogrenci', 'katiliyor'); // giriş ekranı gelene kadar harita görünmesin
  if (window.AtlasAndroid || /[?&]gom=1/.test(ara) || !window.matchMedia || !matchMedia('(pointer:coarse)').matches) return;
  const V = document.querySelector('meta[name=viewport]'), uzun = Math.max(screen.width, screen.height), kisa = Math.min(screen.width, screen.height);
  // ekranın kendi yönü esas alınır: klavye açılınca pencere basıklaşsa da yön değişmiş sayılmaz
  const dik = () => screen.orientation && screen.orientation.type ? /^portrait/.test(screen.orientation.type) : matchMedia('(orientation:portrait)').matches;
  let eski = '';
  function uygula() {
    const d = dik(); let g = 0;
    if (!d && kisa < 560) g = Math.round(Math.min(1040, Math.max(900, uzun * 400 / kisa))); else if (!d && uzun < 900) g = 900;
    const y = (g ? 'width=' + g : 'width=device-width,initial-scale=1') + ',maximum-scale=' + (g ? 5 : 1) + ',user-scalable=no,viewport-fit=cover';
    if (y !== eski) { eski = y; V.setAttribute('content', y); }
    kok.classList.toggle('dikey', d);
    document.querySelectorAll('body>header,body>main').forEach(e => { e.inert = d; });
  }
  uygula();
  const sonra = () => { uygula(); setTimeout(uygula, 250); };
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', sonra);
  addEventListener('orientationchange', sonra); addEventListener('resize', uygula);
  addEventListener('DOMContentLoaded', () => {
    uygula();
    const b = document.getElementById('yatayB'), e = kok;
    // tam ekran ve yön kilidi: Android tarayıcılarında var, iPhone'da yok
    if (!b || !e.requestFullscreen || !document.fullscreenEnabled || !screen.orientation || !screen.orientation.lock) return;
    b.hidden = false;
    b.onclick = async () => {
      try { if (!document.fullscreenElement) await e.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); }
      catch (h) { b.hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }
    };
  });
})();
