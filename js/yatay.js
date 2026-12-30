/* ================= TELEFON VE TABLET: ANDROID UYGULAMASIYLA AYNI GÖRÜNÜM =================
   Dokunmatik telefon ve tablette atlas yalnız yatay kullanılır. Dik tutulunca "yatay çevirin" ekranı çıkar;
   yan çevrilince arayüz Android uygulamasıyla aynı oranda çizilir ve ilk dokunuşta tam ekrana geçer.
   Bilgisayar, akıllı tahta ve Android uygulaması etkilenmez. index.html içinde en başta yüklenir. */
(function () {
  const kok = document.documentElement;
  if (/[?&]katil\b/.test(location.search)) kok.classList.add('ogrenci', 'katiliyor'); // giriş ekranı gelene kadar harita görünmesin
  const uzun = Math.max(screen.width, screen.height), kisa = Math.min(screen.width, screen.height);
  const dokun = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  if (window.AtlasAndroid || !dokun || uzun > 1400) return; // 1400'den geniş dokunmatik ekran: akıllı tahta
  kok.classList.add('mobil');
  document.querySelector('meta[name=viewport]').setAttribute('content', 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no');
  // ekranın kendi yönü esas alınır: klavye açılınca pencere basıklaşsa da yön değişmiş sayılmaz
  const dik = () => screen.orientation && screen.orientation.type ? /^portrait/.test(screen.orientation.type) : matchMedia('(orientation:portrait)').matches;
  // uygulamadaki sayfa genişliği (android/ek/uygulama.js ile aynı hesap); oran CSS'te --z olarak kullanılır.
  // viewport genişliği değiştirilmez: Chrome tam ekranda onu yok sayıyor ve düzen bozuluyordu
  const G = kisa < 560 ? Math.max(900, Math.round(uzun * 430 / kisa)) : uzun < 900 ? 900 : 0;
  function uygula() {
    const d = dik(), z = !d && G ? Math.max(.6, Math.min(1, Math.round(innerWidth / G * 1000) / 1000)) : 1;
    window.MOBIL_Z = z; kok.style.setProperty('--z', z);
    kok.classList.toggle('dikey', d); kok.classList.toggle('alcak', !d && innerHeight / z < 400);
    document.querySelectorAll('body>header,body>main').forEach(e => { e.inert = d; });
  }
  uygula();
  // dönüş bitene kadar ölçü birkaç kez değişebilir
  const sonra = () => { uygula(); [120, 350, 800].forEach(t => setTimeout(uygula, t)); };
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', sonra);
  addEventListener('orientationchange', sonra); addEventListener('resize', uygula); document.addEventListener('fullscreenchange', sonra);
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
