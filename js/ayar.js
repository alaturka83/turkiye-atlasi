/* ================= SİTE AYARLARI =================
   Siteyi yayınlayan kişi yalnızca bu dosyayı düzenler. */
const AYAR = {
  // "Bu bilgi yanlış mı?" bildirimleri: e-posta adresi ya da bir Google Form bağlantısı (ikisi de boşsa düğme görünmez)
  hataEposta: 'emrahpeksen@gmail.com',
  hataForm: '',
  // Sitenin yayınlandığı adres (karekod ve gömme kodları bu adresle üretilir). Boşsa tarayıcıdaki adres kullanılır.
  siteAdresi: '',
  // Canlı sınıf yarışması için Firebase Realtime Database ayarı (Firebase konsolu > Proje ayarları > Web uygulaması).
  // Boşsa yarışma düğmesi kurulum açıklamasını gösterir.
  firebase: {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: ''
  }
};
/* hafif mod: akıllı tahta ve eski bilgisayarlar için animasyonsuz, köy verisi önceden yüklenmez */
const HAFIF = (() => { try { if (/[?&]hafif=1/.test(location.search)) return true; if (/[?&]hafif=0/.test(location.search)) return false; return localStorage.getItem('tatlas_hafif') === '1'; } catch (e) { return false; } })();
if (HAFIF) document.documentElement.classList.add('hafif');
/* gömme: ?gom=1 ile menüsüz, yalnızca harita (ilkokul1.com sayfalarına iframe ile eklemek için) */
const GOMME = /[?&]gom=1/.test(location.search);
if (GOMME) document.documentElement.classList.add('gomme');
const GOMME_PANEL = /[?&]panel=1/.test(location.search);
if (GOMME && GOMME_PANEL) document.documentElement.classList.add('gommepanel');
function siteAdresi() { const a = (AYAR.siteAdresi || '').trim(); if (a) return a.replace(/[?#].*$/, '').replace(/([^/])$/, '$1' + (/\.html?$/.test(a) ? '' : '/')); return location.href.replace(/[?#].*$/, ''); }
