/* ================= ANDROID KÖPRÜSÜ =================
   Yalnızca Android uygulamasında yüklenir; sitede durur ki uygulama yenisini alabilsin. Android WebView'da bulunmayan tarayıcı özelliklerini
   (sesli okuma, dosya indirme, yazdırma, yeni pencere, pano) uygulamanın yerel karşılıklarına bağlar. */
(function () {
  const K = window.AtlasAndroid; if (!K) return;
  const kok = document.documentElement; kok.classList.add('apk', 'mobil');
  // telefon: ekran alçaksa sayfa biraz daha geniş çizilir; harita ve panel yan yana sığar.
  // Ölçek, görünümün gerçek genişliğine göre açıkça yazılır: gezinme çubuğu gizlenip ekran genişleyince sağda boşluk kalmaz.
  const gorunum = () => {
    let W = Math.max(screen.width, screen.height), H = Math.min(screen.width, screen.height), kesin = false;
    try { const o = K.boyut && K.boyut().split(','); if (o && +o[0] > 200 && +o[1] > 150 && +o[0] > +o[1]) { W = +o[0]; H = +o[1]; kesin = true; } } catch (e) { }
    if (kesin) gorunum.tam = Math.max(gorunum.tam || 0, H); // klavye açılınca yükseklik azalır; ölçek değişmesin
    const h = kesin ? gorunum.tam : H, g = h < 560 ? Math.max(900, Math.round(W * 430 / h)) : W < 900 ? 900 : 0, o = kesin ? (g ? W / g : 1).toFixed(5) : 0;
    const m = document.querySelector('meta[name=viewport]'), y = (g ? 'width=' + g : 'width=device-width') + (o ? `,initial-scale=${o},minimum-scale=${o},maximum-scale=${o}` : g ? '' : ',initial-scale=1') + ',user-scalable=no';
    if (m.getAttribute('content') !== y) m.setAttribute('content', y);
  };
  gorunum(); window.atlasBoyut = gorunum;
  const tanim = (o, ad, deger) => { try { Object.defineProperty(o, ad, { value: deger, configurable: true, writable: true }); } catch (e) { } };
  // sesli okuma: Android'in metin okuma motoru
  const SS = { onvoiceschanged: null, speaking: false, pending: false, paused: false,
    getVoices() { try { return JSON.parse(K.sesler()); } catch (e) { return []; } },
    speak(u) { K.soyle(String(u.text), u.lang || 'tr-TR', +u.rate || 1); }, cancel() { K.sus(); }, pause() { K.sus(); }, resume() { }, addEventListener() { }, removeEventListener() { } };
  tanim(window, 'speechSynthesis', SS);
  tanim(window, 'SpeechSynthesisUtterance', function (t) { this.text = t || ''; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; });
  // indirme: blob bağlantıları İndirilenler klasörüne yazılır
  const tikla = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download || !/^(blob|data):/.test(this.href)) return tikla.call(this);
    const ad = this.download;
    fetch(this.href).then(r => r.blob()).then(b => { const f = new FileReader(); f.onload = () => K.kaydet(ad, b.type || 'application/octet-stream', String(f.result).split(',')[1] || ''); f.readAsDataURL(b); }).catch(() => K.mesaj('Dosya kaydedilemedi.'));
  };
  // yazdırma ve yeni pencereler (çalışma kâğıdı, karekod sayfası, kılavuz)
  window.print = () => { dispatchEvent(new Event('beforeprint')); setTimeout(() => K.yazdir(document.title), 120); };
  window.open = function (u) {
    if (u) { K.disari(new URL(u, location.href).href); return null; }
    let h = ''; const w = { closed: false, focus() { }, print() { }, close() { }, document: { open() { h = ''; }, write(x) { h += x; }, close() {
      const ek = '<meta name="viewport" content="width=820"><script>window.print=function(){AtlasAndroid.yazdirSayfa(document.title)}<\/script>';
      K.sayfa(/<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + ek) : ek + h);
    } } };
    return w;
  };
  tanim(navigator, 'clipboard', { writeText: t => { K.kopyala(String(t)); return Promise.resolve(); } });
  // uygulama zaten tam ekran çalışır
  tanim(Element.prototype, 'requestFullscreen', () => Promise.resolve());
  addEventListener('DOMContentLoaded', () => {
    // site adresi ayarlanmadıysa bağlantı ve karekodlar uygulama içi adresi göstermesin
    const yayinda = !!(AYAR.siteAdresi || '').trim();
    if (!yayinda) window.siteAdresi = () => 'file:///turkiye-atlasi/';
    window.baglantiKopyala = () => { if (!yayinda) { toast('Atlas internette yayınlandığında bu düğme görünümün bağlantısını kopyalar.'); return; } kopyala(tamAdres(gecerliGorunum())); };
    const v = +(navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1];
    if (v && v < 88) setTimeout(() => toast("Haritanın düzgün görünmesi için Play Store'dan “Android System WebView” uygulamasını güncelleyin."), 2500);
    setTimeout(() => K.hazir(), 60);
  });
  // açılış sağlamsa bildirilir; bozuk bir sürüm gelirse uygulama kendi içindekine döner
  addEventListener('load', () => setTimeout(() => { try { if (typeof go === 'function' && document.querySelectorAll('#map path').length > 60 && K.saglam) K.saglam(); } catch (e) { } }, 2500));
  // yerel taraftan çağrılanlar
  window.atlasGuncel = () => {
    if (document.querySelector('#guncelBar')) return;
    const d = document.createElement('div'); d.id = 'guncelBar'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>🔄 Atlasın yeni sürümü indi</span><button class="btn">Şimdi aç</button><button class="btn alt" aria-label="Kapat">Sonra</button>';
    const [a, k] = d.querySelectorAll('button'); a.onclick = () => K.yenile(); k.onclick = () => d.remove(); document.body.appendChild(d);
  };
  window.atlasSesHazir = () => { if (SS.onvoiceschanged) SS.onvoiceschanged(); };
  window.atlasUyku = u => { try { if (u) { SS.cancel(); SFX.sus(); if (SFX.ctx) SFX.ctx.suspend(); } else if (SFX.ctx) SFX.ctx.resume(); } catch (e) { } };
  // geri tuşu: önce açık pencere, sonra bir üst görünüm; ana haritadaysa 'cik' döner
  window.atlasGeri = () => {
    try {
      if (document.querySelector('#klvTur')) { klvTurKapat(); return 'tamam'; }
      if (document.querySelector('#kilavuz.acik')) { kilavuzKapat(); return 'tamam'; }
      const dl = document.querySelector('#dlMenu.open'); if (dl) { dl.classList.remove('open'); return 'tamam'; }
      if (KS.acik) { kesitKapat(); return 'tamam'; }
      if (OLC.acik) { olcKapat(); return 'tamam'; }
      if (S.view === 'ilce') { go('il/' + S.il); return 'tamam'; }
      if (S.view === 'il') { go(''); return 'tamam'; }
      if (SN.acik) { sunumKapat(); return 'tamam'; }
      if (DS.d) { dersKapat(); return 'tamam'; }
      if (YB) { yapbozBitir(true); return 'tamam'; }
      if (S.game) { oyunBitir(); return 'tamam'; }
      if (S.kSec) { krVazgec(); return 'tamam'; }
      if (krAktif()) { krKapat(); return 'tamam'; }
      if (S.mode === 'kesfet' && !S.layer && S.ptab === 'konular') { konuPanelKapat(); return 'tamam'; }
      if (S.mode !== 'kesfet' || S.layer || S.konuAc) { pick(''); return 'tamam'; }
    } catch (e) { }
    return 'cik';
  };
})();
