# Türkiye Atlası

Etkileşimli Türkiye haritası: Siyasi Harita (komşu ülkeler, denizler, başkentler ve 170'ten fazla konu: nüfus, iklim, tarım, sanayi, turizm…), Fiziki Harita (yükselti, iklim, bitki örtüsü, yer şekilleri, yükselti kesiti), Oyunlar (tek kişi ve 2–4 takım, sınıf skor tablosu, il yapbozu), Öğretmen araçları, Sunum modu, İngilizce görünüm.

## Çalıştırma
- **Bilgisayarda:** `index.html` dosyasını çift tıklayarak açın. İnternet gerekmez (yalnızca köy aramasındaki "internette ara" seçeneği internet ister).
- **Web sitesinde:** Klasörün tamamını sunucuya yükleyin. `.htaccess` dosyası Apache sunucularda sıkıştırmayı ve önbelleği açar. Siteden açıldığında uygulama telefona/bilgisayara "uygulama olarak" eklenebilir ve internet kesilince de çalışır.

## Dosya düzeni
- `index.html` — sayfa
- `css/atlas.css` — görünüm
- `js/` — kod (index.html'deki sırayla yüklenir): `ayar` · `dil` · `fiziki` · `kesit` · `komsu` · `sunum` · `zaman` · `ses` · `ders` · `kagit` · `ogretmen` · `yapboz` · `canli` · `ikon` · `temel` · `harita` · `panel` · `konu` · `karsilastir` · `oyun` · `koy` · `indir` · `arama` · `baslat` · `kilavuz`; `js/lib/qrcode.js` karekod kütüphanesi
- `css/kilavuz.css`, `data/kilavuz.js`, `img/kilavuz/` — kullanım kılavuzu (görünüm, içerik, ekran görüntüleri)
- `data/` — veriler (il/ilçe sınırları, içerik, konu verisi, ikonlar, komşu ülkeler, fiziki harita, köyler). `fiziki.js`, `koy.js`, `fiziki_resim.js` ve `ses.js` sonradan yüklenir.
- `sw.js`, `manifest.webmanifest`, `img/` — çevrimdışı kullanım ve uygulama simgeleri
- `araclar/surum.py` — sürüm numaralarını günceller

## Konular
Konular siyasi haritanın katmanıdır; haritanın üstündeki **Konular** düğmesiyle açılır. `#konu/<ad>` bağlantıları (basılmış karekodlar dâhil) çalışmayı sürdürür.

**Karşılaştırma:** iki konu iki haritada birlikte açılır (`#konu/ik_yagis+u_findik`). Hazır örnekler `js/karsilastir.js` içindeki `KR_HAZIR` listesindedir.

**Veri Ekle** aracı Öğretmen bölümündedir; eski `#veri` bağlantısı çalışır.

## Sesler
Dokunma, doğa ve oyun sesleri gerçek kayıtlardır (`araclar/sesler/`, hepsi CC0; ayrıntı `araclar/sesler/KAYNAKLAR.md`). Bir sesi değiştirmek için aynı adla yeni kaydı bu klasöre koyup çalıştırın:
```
python3 araclar/ses_paketle.py && python3 araclar/surum.py
```

## Kullanım kılavuzu
- Sağ üstteki **❓ Kılavuz** düğmesi ya da **F1** tuşu resimli, animasyonlu kılavuzu açar (19 bölüm). Her bölümde ekran görüntüsü üzerinde hareket eden imleç, vurgulanan alan ve yakın plan ile adımlar tek tek anlatılır.
- **✨ Uygulamada göster:** kılavuzu kapatır, ilgili ekranı açar ve adımları gerçek arayüzün üzerinde spot ışığıyla gösterir (ok tuşları / Esc).
- İlk ziyarette köşede bir karşılama kartı tanıtım turunu önerir (bir kez görünür; gömme ve öğrenci katılım ekranlarında görünmez).
- **Yazdır / PDF:** kılavuzun tamamı numaralı ekran görüntüleriyle A4 olarak yazdırılabilir.
- Doğrudan açmak için: `?kilavuz=1` ya da belirli bölüm için `?kilavuz=oyun`, `#kilavuz/sunum`. Aramaya "kılavuz" yazınca bölümler de listelenir.
- **İçeriği değiştirmek:** metinler `araclar/kilavuz_icerik.json` dosyasındadır. Arayüz değiştiğinde ekran görüntülerini yenilemek için:
  ```
  pip install playwright pillow && python3 -m playwright install chromium   # bir kez
  python3 araclar/kilavuz_resim.py    # ekran görüntüleri + data/kilavuz.js
  python3 araclar/surum.py
  ```

## Öğretmen sekmesi
- **Ders modu:** 6 hazır ders (komşular, bölgeler, yer şekilleri, iklim, nüfus, tarım); harita her adımda kendiliğinden doğru yere gider.
- **Çalışma kâğıdı:** 8 etkinlik türü, A4, isteğe bağlı cevap anahtarı; yazdırılabilir ya da PDF olarak kaydedilebilir.
- **Karekod:** Her görünümün bağlantısı karekoda dönüşür; A4 karekod sayfası basılabilir. `js/ayar.js` içindeki `siteAdresi` doldurulmalıdır.
- **Siteye ekle:** `?gom=1` ile menüsüz harita (`&panel=1` ile yan panelli). Araç, WordPress'e yapıştırılacak iframe kodunu üretir.
- **Canlı yarışma:** Öğrenciler `?katil=KOD` bağlantısıyla telefondan katılır. Bir kez kurulum gerekir:
  1. console.firebase.google.com'da proje açın, Realtime Database oluşturun.
  2. Kurallar: `{ "rules": { "odalar": { "$kod": { ".read": true, ".write": true } } } }`
  3. Veritabanı adresini `js/ayar.js` içindeki `firebase.databaseURL` alanına yazın.
- **Ayarlar:** hafif mod (`?hafif=1`), sesli okuma, dil (`?dil=en` İngilizce), tahta testi.

## Ayar dosyası
`js/ayar.js`: hata bildirimi e-postası ya da Google Form adresi, sitenin internet adresi, Firebase adresi.

## Yıllık nüfus güncellemesi
TÜİK'ten il (ya da ilçe) nüfus tablosunu indirip:
```
python3 araclar/nufus_guncelle.py TUIK.xlsx --yil 2026 --dene   # önce dener
python3 araclar/nufus_guncelle.py TUIK.xlsx --yil 2026          # sonra yazar
```
Betik il/ilçe nüfuslarını, "Nüfusun değişimi" serisini ve ekrandaki nüfus yılını günceller, sürüm numaralarını yeniler.

## Veri doğrulama
`node araclar/kontrol_listesi.js` komutu `araclar/dogrulama_listesi.html` dosyasını üretir (yazdırılabilir kontrol listesi).

## Bir dosyayı değiştirdikten sonra
```
python3 araclar/surum.py
```
Bu komut her dosyanın sürüm numarasını (?v=…) içeriğe göre yeniler; ziyaretçilerin tarayıcısı eski dosyada takılı kalmaz.

## Klavye
F1 kılavuzu açar. Tab ile illere geçin, Enter/Boşluk ile seçin, ok tuşlarıyla o yöndeki komşu ile gidin, + / − ile yakınlaşın.

## Kaynaklar
İl/ilçe sınırları ve nüfus: TÜİK, HGM; nüfus geçmişi: TÜİK sayımları (statoids.com derlemesi); iklim: MGM Resmî İklim İstatistikleri; karekod: qrcode-generator (MIT, Kazuhiko Arase); tarım verileri: TÜİK Bitkisel/Hayvansal Üretim İstatistikleri; yükselti: AWS Terrain Tiles (SRTM/GMTED); komşu ülke sınırları: Natural Earth (kamu malı); köyler: OpenStreetMap (ODbL); ikonlar: Microsoft Fluent Emoji (MIT); sesler: Kenney, VCSL, Freesound ve OpenGameArt (CC0).
