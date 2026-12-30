/* ================= SİTE AYARLARI =================
   Siteyi yayınlayan kişi yalnızca bu dosyayı düzenler. */
const AYAR = {
  // "Bu bilgi yanlış mı?" bildirimleri: e-posta adresi ya da bir Google Form bağlantısı (ikisi de boşsa düğme görünmez)
  hataEposta: 'emrahpeksen@gmail.com',
  hataForm: '',
  // Sitenin yayınlandığı adres (karekodlar bu adresle üretilir). Boşsa tarayıcıdaki adres kullanılır.
  siteAdresi: 'https://turkiye-atlasi-seven.vercel.app/',
  // Aynı atlasın ikinci adresi: ilki açılmazsa kullanılır (karekod sayfasında ve panelde yazar)
  yedekAdres: 'https://alaturka83.github.io/turkiye-atlasi/',
  // Canlı sınıf yarışması: Firebase projesinin web ayarı (gizli değildir; veriyi araclar/firebase/firestore.rules korur)
  firebase: {
    apiKey: 'AIzaSyAcOtVhbA7FILwjGwmB19JUa8-C3Ij4OnI',
    authDomain: 'turkiye-atlasi.firebaseapp.com',
    projectId: 'turkiye-atlasi',
    storageBucket: 'turkiye-atlasi.firebasestorage.app',
    messagingSenderId: '967928375456',
    appId: '1:967928375456:web:e92c685103b6bd249e41c5'
  }
};
/* hafif mod: akıllı tahta ve eski bilgisayarlar için animasyonsuz, köy verisi önceden yüklenmez */
const HAFIF = (() => { try { if (/[?&]hafif=1/.test(location.search)) return true; if (/[?&]hafif=0/.test(location.search)) return false; return localStorage.getItem('tatlas_hafif') === '1'; } catch (e) { return false; } })();
if (HAFIF) document.documentElement.classList.add('hafif');
// dar ekran düzeni (harita üstte, panel altta); css/atlas.css ile aynı koşul
const darMi = () => matchMedia('(max-width:860px) and (orientation:portrait),(max-width:860px) and (pointer:fine),(max-width:560px)').matches;
if (window.olcekKur) olcekKur(); // stiller yüklendi: ekran ölçeği uygulanır (js/yatay.js)
function siteAdresi() { const a = (AYAR.siteAdresi || '').trim(); if (a) return a.replace(/[?#].*$/, '').replace(/([^/])$/, '$1' + (/\.html?$/.test(a) ? '' : '/')); return location.href.replace(/[?#].*$/, ''); }
