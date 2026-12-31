/* ================= DİL (Türkçe / English) =================
   İngilizce görünüm: ekrana yazılan metinler sözlük ve kalıplarla çevrilir. Yer adları (il, ilçe, köy, dağ adı) Türkçe kalır. */
const DIL = { kod: 'tr' };
try { const q = location.search.match(/[?&]dil=(tr|en)/); DIL.kod = q ? q[1] : (localStorage.getItem('tatlas_dil') || 'tr'); } catch (e) { }
function dilSec(k) { try { localStorage.setItem('tatlas_dil', k); } catch (e) { } const y = location.href.replace(/([?&])dil=(tr|en)&?/, '$1').replace(/[?&](?=#|$)/, ''); try { history.replaceState(null, '', y); location.reload(); } catch (e) { location.href = y; } }
const EN = {
  'kişi': 'people', 'kişi/km²': 'people/km²', 'köy': 'villages', 'mahalle': 'neighbourhoods', 'belediye': 'municipalities', 'ilçe': 'districts', 'değer': 'value', 'Köyler': 'Villages', 'İlçeler': 'Districts', 'Mahalleler': 'Neighbourhoods', 'Köy nüfusu': 'Village population',
  '81 il · 973 ilçe · etkileşimli harita': '81 provinces · 973 districts · interactive map', 'Kılavuz': 'Guide (TR)', 'Kullanım kılavuzu (F1)': 'User guide in Turkish (F1)', 'Kullanım kılavuzu': 'User guide (Turkish)', 'Her doğru cevap 10 puan': 'Each correct answer: 10 points', 'Hızlı cevaplarsan 10 puana kadar bonus': 'Up to 10 bonus points for fast answers', 'Art arda 3 doğruda seri bonusu': 'Streak bonus for 3 in a row', 'İpucu kullanmak 5 puan götürür': 'Using a hint costs 5 points',
  'Haritada göster': 'Show on map', 'Haritada gizle': 'Hide on map', '4000 m üstü': 'Above 4000 m', '1 kayıt': '1 record', '3+ kayıt olan il': 'Province with 3+ records', '%0 kırsal': '0% rural', 'Haritadaki simgelere dokunarak ayrıntıları görün; bir ile dokunursanız o ildeki kayıtlar listelenir.': 'Tap the icons for details; tap a province to list its records.',
  'Canlı yarışmada öğrenciler kendi telefonlarından katılır; soru tahtada görünür, öğrenciler haritada ile dokunarak cevap verir, puan tablosu anında oluşur.': 'In a live quiz students join from their phones: the question appears on the board, students answer by tapping the map and the leaderboard updates instantly.',
  'Bu özelliğin çalışması için ücretsiz bir': 'This feature needs a free', 'gerekir (bir kez kurulur):': '(one-time setup):', 'Kurallar (Rules) sekmesine şunu yapıştırın:': 'Paste this into the Rules tab:', 'Öğrencilerden ad dışında bilgi alınmaz; takma ad kullanılması önerilir.': 'Students only enter a name; nicknames are recommended.',
  'Akdeniz ikliminde kısa boylu, her mevsim yeşil çalılar (zeytin, defne, mersin).': 'Short evergreen shrubs of the Mediterranean climate (olive, bay, myrtle).', 'Bol yağış alan yerlerde görülen ağaç toplulukları.': 'Woodland found where rainfall is plentiful.', 'Yazın kuruyan otlardan oluşan, ağaçsız geniş alanlar.': 'Wide treeless grassland whose grass dries out in summer.',
  'Yüksek dağlarda yazın yeşeren gür otlaklar (dağ çayırı).': 'Lush high-mountain pastures that turn green in summer.', 'Orman ve makinin bir arada görüldüğü geçiş alanları.': 'Transition areas where forest and maquis mix.', 'Karadeniz, Akdeniz ve karasal iklim arasında geçiş özelliği gösterir.': 'A transition between the Black Sea, Mediterranean and continental climates.',
  'Yer kabuğu hareketleriyle oluşan çukurlara suların dolmasıyla oluşur.': "Forms when water fills hollows created by movements of the Earth's crust.", 'Lav akıntılarının bir vadinin önünü kapatmasıyla oluşur.': 'Forms when lava flows block a valley.', 'Sönmüş yanardağların ağzında (krater) suların birikmesiyle oluşur.': 'Forms when water collects in the crater of an extinct volcano.',
  'Kalkerli kayaçların suda erimesiyle oluşan çukurlarda oluşur.': 'Forms in hollows where limestone has dissolved in water.', 'Toprak kaymasının bir akarsu vadisinin önünü kapatmasıyla oluşur.': 'Forms when a landslide blocks a river valley.', 'Akarsuların taşıdığı alüvyonların bir vadinin önünü kapatmasıyla oluşur.': 'Forms when river sediment blocks a valley.',
  'Kıyıda biriken kum ve çakılların bir koyun önünü kapatmasıyla oluşur (lagün).': 'Forms when sand and gravel close off a bay (lagoon).', 'Akarsuların önüne baraj yapılarak oluşturulan yapay göllerdir.': 'Artificial lakes made by damming rivers.',
  'Haritadaki diğer yerleşimler': 'Other settlements on the map', 'Yaklaşık köy alanlarını göster': 'Show approximate village areas', '🗺️ Gerçek sınırlar': '🗺️ Real boundaries', 'OSM\'de çizilmiş gerçek köy/mahalle sınırlarını internetten getirir': 'Fetches real village/neighbourhood boundaries drawn in OSM from the internet',
  'büyükşehir: köyler mahalle oldu': 'metropolitan: villages became neighbourhoods', 'Tohumlar': 'Seeds', 'Sağlık': 'Health', 'Yükselti genel olarak batıdan doğuya doğru artar.': 'Elevation generally increases from west to east.',
  '81 il': '81 provinces', 'Belediye': 'Municipalities', 'Köy sayısı ': 'Villages', 'haritada yok': 'not on map', 'il adı': 'province name', '(kişi)': '(people)', '(veya plaka) ve': '(or plate) and', 'Nüfus, bölgeler ve 26 tarım ürünü': 'Population, regions and 26 crops', 'İli bul, plaka avı, iki kişilik düello': 'Find the province, plate hunt, two-player duel',
  'Ortalama yükseltisi en az olan iller': 'Provinces with the lowest mean elevation', 'Ortalama yükseltisi en fazla olan iller': 'Provinces with the highest mean elevation', "Türkiye'nin ortalama yükseltisi yaklaşık": 'Mean elevation of Türkiye: about',
  'Renkler yükseltiyi gösterir: yeşiller alçak, sarı ve kahverengiler yüksek yerlerdir. Yükselti genel olarak batıdan doğuya doğru artar.': 'Colours show elevation: greens are low, yellows and browns are high. Elevation generally increases from west to east.',
  '. Yükselti genel olarak batıdan doğuya doğru artar. En yüksek nokta Ağrı Dağı (5.137 m), en alçak yerler kıyı ovalarıdır.': '. Elevation generally rises from west to east. The highest point is Mount Ağrı (Ararat, 5,137 m); the lowest areas are coastal plains.',
  '. Yağış en çok ilkbahar ve kış aylarında düşer.': '. Most rain falls in spring and winter.', "Büyük Menderes Grabeni'nde çöküntü ovası.": 'A rift plain in the Büyük Menderes graben.', "Delta ovası; Türkiye'nin en verimli ovalarından.": "A delta plain; one of Türkiye's most fertile.", 'GAP ile sulanan geniş ova.': 'A wide plain irrigated by the GAP project.',
  "Gediz Grabeni'nde, verimli çöküntü ovası.": 'A fertile rift plain in the Gediz graben.', "Kızılırmak'ın oluşturduğu delta ovası.": 'Delta plain built by the Kızılırmak.', "Yeşilırmak'ın oluşturduğu delta ovası.": 'Delta plain built by the Yeşilırmak.', 'Tektonik ova; tahıl ambarı olarak bilinir.': 'A tectonic plain known as a granary.',
  "Trakya'nın tahıl ve ayçiçeği ovası.": "Thrace's plain of cereals and sunflowers.", 'Traverten taraçalarından oluşan kıyı ovası.': 'Coastal plain of travertine terraces.', 'Yüksek ve soğuk bir ova.': 'A high, cold plain.', 'Aras Nehri boyunca, ılıman iklimli ova.': 'A mild plain along the Aras River.', 'Asi Nehri çevresindeki ova.': 'The plain around the Asi (Orontes) River.',
  'Uludağ eteklerinde verimli ova.': 'A fertile plain at the foot of Uludağ.', "Sakarya Nehri'nin alüvyonlarıyla oluşmuş ova.": 'A plain formed by Sakarya River sediment.', 'Porsuk Çayı boyunca uzanan ova.': 'A plain along the Porsuk stream.', "Elazığ'da tektonik ova.": 'A tectonic plain in Elazığ.', "Doğu Anadolu'nun geniş ovalarından.": 'One of the wide plains of Eastern Anatolia.', 'Kayısı bahçeleriyle bilinir.': 'Known for its apricot orchards.',
  'Tarım ürünleri TÜİK verileri ve resmî kaynaklarla karşılaştırılmıştır. Sanayi, el sanatları ve noktalar genel derlemedir.': 'Crops are checked against TurkStat data and official sources. Industry, crafts and map points are general compilations.',
  'Tarım, sanayi ve el sanatları listeleri öne çıkan illeri gösteren genel bilgilerdir. Maden, enerji, ulaşım, turizm ve doğa noktaları genel derlemedir; tam liste değildir.': 'Crop, industry and craft lists show leading provinces in general terms. Mining, energy, transport, tourism and nature points are general compilations, not complete lists.',
  "TÜİK'ten ya da Excel'den aldığınız bir il tablosunu yapıştırın; uygulama onu renkli bir konu haritasına çevirir. Her satıra bir il yazın:": 'Paste a province table from TurkStat or Excel; the app turns it into a coloured thematic map. One province per line:',
  'WordPress\'te yazıya "Özel HTML" bloğu ekleyip kodu yapıştırın. Kodun çalışması için site internete yüklenmeli ve js/ayar.js içindeki siteAdresi doldurulmalı.': 'In WordPress, add a "Custom HTML" block and paste the code. For it to work the site must be online and siteAdresi set in js/ayar.js.',
  
  'aramaya ilçe ya da il adını ekleyin (ör. “bağlıca boyabat”)': 'add a district or province name to your search (e.g. “bağlıca boyabat”)', 'console.firebase.google.com adresinde bir proje açın,': 'open a project at console.firebase.google.com,',
  '⚠️ Atlas şu an internetten değil, bu cihazdaki dosyalardan açık. Karekodların telefonda açılması için site internete yüklenmeli ve': '⚠️ The app is open from a file on this computer. For QR codes to open on phones, the site must be online and',
  // üst menü, araçlar
  'Türkiye Atlası': 'Türkiye Atlas', 'Siyasi Harita': 'Political Map', 'Fiziki Harita': 'Physical Map', 'Konu Haritaları': 'Thematic Maps', 'Oyunlar': 'Games', 'Öğretmen': 'Teacher', 'Veri Ekle': 'Add Data',
  'İl, ilçe, köy, konu veya yer şekli ara…': 'Search a province, district, village, topic or landform…', 'Ara': 'Search',
  'İsimler': 'Names', 'Su': 'Water', 'Tüm ilçeler': 'All districts', 'Komşular': 'Neighbours', 'Kesit': 'Profile', 'Sunum': 'Present', 'Bağlantı': 'Link', 'İndir': 'Download',
  'İsimleri göster/gizle': 'Show/hide names', 'Göller ve akarsular': 'Lakes and rivers', '973 ilçeyi tek haritada göster': 'Show all 973 districts', 'Komşu ülkeler, denizler ve başkentler': 'Neighbouring countries, seas and capitals',
  'Yükselti kesiti: haritada iki nokta seçin': 'Elevation profile: pick two points on the map', 'Sunum modu: tam ekran, dilsiz harita ve kalem': 'Presentation mode: full screen, blank map and pen',
  'Bu görünümün bağlantısını kopyala': 'Copy a link to this view', 'Bağlantıyı kopyala': 'Copy link', 'Yakınlaştır': 'Zoom in', 'Uzaklaştır': 'Zoom out', 'Sığdır (orijinal görünüm)': 'Fit (original view)', "Türkiye'ye dön": 'Back to Türkiye',
  'Renkli harita (PNG)': 'Coloured map (PNG)', 'İsimli harita (PNG)': 'Labelled map (PNG)', 'Dilsiz harita (PNG)': 'Blank map (PNG)', 'Sınır haritası (PNG)': 'Outline map (PNG)', 'Vektör (SVG)': 'Vector (SVG)', 'Yazdır': 'Print',
  'Türkiye Haritası': 'Map of Türkiye', 'Türkiye Fiziki Haritası': 'Physical Map of Türkiye', 'Türkiye': 'Türkiye', 'Türkiye Cumhuriyeti': 'Republic of Türkiye',
  // genel panel
  'Özet': 'Summary', 'İller (81)': 'Provinces (81)', 'Bölgeler': 'Regions', 'Genel': 'General', 'Meşhurları': 'Famous for', 'Ekonomi': 'Economy', 'İklim': 'Climate', 'Kültür': 'Culture', 'Liste': 'List', 'Sıralama': 'Ranking', 'Tüm konular': 'All topics',
  'Bir ile dokunarak ilçelerini, meşhur yemeklerini, ürünlerini ve görülecek yerlerini inceleyin.': 'Tap a province to explore its districts, famous dishes, products and sights.',
  'En kalabalık il': 'Most populous province', 'En az nüfuslu il': 'Least populous province', 'Yüzölçümü en büyük il': 'Largest province by area', 'Yüzölçümü en küçük il': 'Smallest province by area', 'İl / ilçe': 'Provinces / districts',
  'En kalabalık 10 il': '10 most populous provinces', 'Keşfetmeye başlayın': 'Start exploring', 'Komşu iller': 'Neighbouring provinces', 'Plaka kodu': 'Licence plate code', 'Bölge': 'Region', 'İlçe sayısı': 'Number of districts', 'Büyükşehir': 'Metropolitan',
  'Evet': 'Yes', 'Hayır': 'No', 'Var': 'Yes', 'Yok': 'No', 'Denize kıyısı': 'Coastline', 'İl merkezinin rakımı': 'Elevation of the provincial centre', 'Telefon alan kodu': 'Telephone area code', 'En kalabalık ilçe': 'Most populous district',
  'Yüzölçümü en büyük ilçe': 'Largest district by area', 'Koordinat (orta nokta)': 'Coordinates (centre)', 'Yüzölçümü': 'Area', 'Yoğunluk': 'Density', 'Nüfus': 'Population', 'Seçili ilçe': 'Selected district',
  'Meşhur yemekleri': 'Famous dishes', 'Meşhur ürünleri': 'Famous products', 'Görülecek yerler': 'Places to visit', 'Tarım ve hayvancılık': 'Agriculture and livestock', 'Öne çıktığı tarım ve hayvancılık ürünleri': 'Main agricultural and livestock products',
  'Bu ilde öne çıkan kayıt yok.': 'No highlighted records in this province.', 'Henüz eklenmedi.': 'Not added yet.', 'Köy': 'Village', 'Mahalle': 'Neighbourhood', 'Köy veya mahalle ara…': 'Search a village or neighbourhood…', 'İl süz… (ad veya plaka)': 'Filter provinces… (name or plate)',
  'Haritada bir ile tıklayarak ilçelerini görebilirsiniz. Fare tekerleği ile yakınlaşıp sürükleyerek gezinebilirsiniz.': 'Click a province to see its districts. Zoom with the mouse wheel and drag to move around.',
  'Haritada bir ilçeye tıklayarak o ilçenin sayfasına gidebilirsiniz. Gri iller komşu illerdir.': 'Click a district to open its page. Grey provinces are neighbours.', 'Başka bir ilçeye tıklayarak geçiş yapabilirsiniz.': 'Click another district to switch to it.',
  'Bölgeleri, nüfusu ve ürünleri görmek için üstteki': 'To see regions, population and products, open the', 'sekmesini açın.': 'tab above.', 'Bir ile tıklayarak değerini ve sırasını görebilirsiniz.': 'Click a province to see its value and rank.',
  '🚩 Bu sayfada yanlış bir bilgi mi var? Bize bildirin': '🚩 Spotted a mistake on this page? Tell us',
  // iklim
  'Sıcaklık (°C)': 'Temperature (°C)', 'Yağış (mm)': 'Precipitation (mm)', 'En sıcak ay': 'Warmest month', 'En soğuk ay': 'Coldest month', 'En yağışlı ay': 'Wettest month', 'Başka bir ille karşılaştır': 'Compare with another province', '— il seçin —': '— choose a province —', 'Aylık değerler tablosu': 'Monthly values',
  'Ocak': 'January', 'Şubat': 'February', 'Mart': 'March', 'Nisan': 'April', 'Mayıs': 'May', 'Haziran': 'June', 'Temmuz': 'July', 'Ağustos': 'August', 'Eylül': 'September', 'Ekim': 'October', 'Kasım': 'November', 'Aralık': 'December',
  'Oca': 'Jan', 'Şub': 'Feb', 'Mar': 'Mar', 'Nis': 'Apr', 'May': 'May', 'Haz': 'Jun', 'Tem': 'Jul', 'Ağu': 'Aug', 'Eyl': 'Sep', 'Eki': 'Oct', 'Kas': 'Nov', 'Ara': 'Dec',
  'Yazları çok az yağış alır, yağışın çoğu kış aylarındadır.': 'Summers are very dry; most rain falls in winter.', 'Her mevsim yağış alır; yaz ayları da yağışlıdır.': 'It rains in every season, summer included.', 'Yağış en çok ilkbahar ve kış aylarında düşer.': 'Most rain falls in spring and winter.',
  'Nüfusun yıllara göre değişimi': 'Population over the years', 'il değildi': 'not yet a province', 'Yıl seçin': 'Choose a year', 'Oynat': 'Play', 'Durdur': 'Pause',
  // konu haritaları
  'Konu haritaları': 'Thematic maps', 'Konular': 'Topics', 'Bir konu seçin': 'Choose a topic', '⭐ Öne çıkanlar': '⭐ Highlights', 'Konu ara… (ör. fındık, mağara, nüfus)': 'Search topics… (e.g. hazelnut, cave, population)',
  'Soldaki listeden bir konu seçin. Harita o konuya göre renklenir; ayrıntılar bu panelde açılır.': 'Pick a topic from the list on the left. The map is coloured by that topic and details open here.',
  'Her harita 81 ili tek bir konuya göre renklendirir. Konu seçtikten sonra haritada bir ile dokunun.': 'Each map colours the 81 provinces by one topic. After choosing, tap a province.',
  'Bir ile dokunarak değerini, sırasını ve ortalamaya göre durumunu görün.': 'Tap a province to see its value, rank and comparison with the average.', 'Bir ile dokunarak bölgesini görün.': 'Tap a province to see its region.',
  'Öne çıkan iller': 'Leading provinces', 'Öne çıkan diğer iller': 'Other leading provinces', '1. sıradaki il': 'Leading province', '➕ Kendi verinle yeni konu haritası oluştur': '➕ Create a thematic map from your own data', 'Simgelere tıklayarak ayrıntıyı görebilirsiniz.': 'Click the icons for details.',
  'Tarım': 'Agriculture', 'Gezi ve doğa': 'Travel and nature', 'İstatistik': 'Statistics', 'Meyve': 'Fruit', 'Sebze': 'Vegetables', 'Tahıl': 'Cereals', 'Baklagil': 'Pulses', 'Endüstri bitkisi': 'Industrial crops', 'Endüstri': 'Industrial', 'Süs ve tıbbi bitki': 'Ornamental and medicinal plants', 'Süs/tıbbi': 'Ornamental/medicinal',
  'Hayvancılık': 'Livestock', 'Sanayi': 'Industry', 'El sanatları': 'Handicrafts', 'Maden': 'Mining', 'Enerji': 'Energy', 'Ulaşım': 'Transport', 'Turizm': 'Tourism', 'Doğa': 'Nature', 'Benim katmanlarım': 'My layers', 'Benim': 'Mine',
  'Coğrafi bölgeler': 'Geographical regions', 'Nüfus yoğunluğu': 'Population density', 'Köy sayısı': 'Number of villages', 'Mahalle sayısı': 'Number of neighbourhoods', 'Belediye sayısı': 'Number of municipalities', 'Köylerde yaşayan nüfus oranı': 'Share of population living in villages',
  'Ortalama ilçe nüfusu': 'Average district population', 'Ortalama ilçe yüzölçümü': 'Average district area', 'Ortalama köy nüfusu': 'Average village population', 'En kalabalık ilçenin il nüfusundaki payı': "Largest district's share of the province", 'Yıllık ortalama sıcaklık': 'Mean annual temperature',
  'Ocak ayı ortalama sıcaklığı': 'Mean January temperature', 'Temmuz ayı ortalama sıcaklığı': 'Mean July temperature', 'Yıllık sıcaklık farkı (en sıcak − en soğuk ay)': 'Annual temperature range (warmest − coldest month)', 'Yıllık toplam yağış': 'Total annual precipitation', 'Yaz yağışı (Haziran–Ağustos)': 'Summer precipitation (June–August)',
  'Tüm madenler': 'All mines', 'Tüm enerji tesisleri': 'All energy facilities', 'Tüm ulaşım': 'All transport', 'Havalimanları': 'Airports', 'Limanlar': 'Ports', 'Hızlı tren hatları': 'High-speed rail lines', 'Köprüler ve tüneller': 'Bridges and tunnels', 'Tüm turizm noktaları': 'All tourist sites',
  'UNESCO Dünya Mirası (22)': 'UNESCO World Heritage (22)', 'Millî parklar (seçilmiş)': 'National parks (selected)', 'Kayak merkezleri': 'Ski resorts', 'Antik kentler': 'Ancient cities', 'Önemli müzeler': 'Major museums', 'Kaleler ve saraylar': 'Castles and palaces', 'Kaplıca ve termal merkezler': 'Spas and thermal springs', 'Mağaralar': 'Caves',
  'Göller': 'Lakes', 'Şelaleler': 'Waterfalls', 'Kanyonlar': 'Canyons', 'Yaylalar': 'Highland pastures', 'Barajlar ve HES': 'Dams and hydropower', 'Termik santraller': 'Thermal power plants', 'Nükleer santral': 'Nuclear power plant', 'Rüzgâr, güneş, jeotermal': 'Wind, solar, geothermal', 'Rafineri ve doğalgaz depolama': 'Refineries and gas storage',
  'Altın ve gümüş': 'Gold and silver', 'Kömür (taşkömürü, linyit)': 'Coal (hard coal, lignite)', 'Endüstriyel mineraller': 'Industrial minerals', 'Bor': 'Boron', 'Bakır': 'Copper', 'Krom': 'Chromium', 'Demir': 'Iron', 'Kurşun-Çinko': 'Lead-zinc', 'Mermer': 'Marble', 'Tuz': 'Salt', 'Petrol-Doğalgaz': 'Oil and gas',
  'Bu liste öne çıkan illeri gösteren genel bir bilgidir. Kesin miktarlar için TÜİK tablosunu "Veri Ekle" bölümünden yükleyebilirsiniz.': 'This list shows the leading provinces in general terms. For exact figures, load a TurkStat table under "Add Data".',
  // fiziki
  'Türkiye fiziki haritası': 'Physical map of Türkiye', 'Zemin ve katman seçin; bilgiler yandaki sütunda açılır.': 'Choose a base and layers; details open in the next column.', 'Zemin': 'Base', 'Katmanlar': 'Layers', 'Hepsi': 'All', 'Hiçbiri': 'None', 'Yükselti': 'Elevation', 'Bitki örtüsü': 'Vegetation', 'Deniz derinliği': 'Sea depth',
  'Sıradağlar': 'Mountain ranges', 'Zirveler': 'Peaks', 'Ovalar': 'Plains', 'Platolar': 'Plateaus', 'Akarsular': 'Rivers', 'Kıyı şekilleri': 'Coastal features', 'Fay hatları': 'Fault lines', 'İklim tipleri': 'Climate types', 'Bu listede ara…': 'Search this list…',
  'Kutucuk katmanı haritada açıp kapatır. Katmanın adına dokununca listesi ve bilgileri yandaki sütunda açılır.': 'The checkbox shows or hides a layer. Tap its name to open the list and details in the next column.',
  'Bir satıra dokunun; harita oraya yakınlaşır. Haritada bir ile dokunursanız ilin özeti üstte açılır.': 'Tap a row to zoom there. Tap a province on the map to see its summary at the top.',
  'Bir yer şekline ya da ile dokunun. İmlecin altındaki yükselti ipucu kutusunda görünür.': 'Tap a landform or province. The elevation under the cursor appears in the tooltip.',
  'Sıradağ': 'Mountain range', 'Zirve': 'Peak', 'Ova': 'Plain', 'Plato': 'Plateau', 'Akarsu': 'River', 'Fay hattı': 'Fault line', 'Körfez': 'Gulf', 'Yarımada': 'Peninsula', 'Burun': 'Cape', 'Boğaz': 'Strait', 'Delta': 'Delta',
  'Aynı yönde uzanan dağların oluşturduğu dağ sırasıdır.': 'A chain of mountains running in the same direction.', 'Bir dağın en yüksek noktasıdır.': 'The highest point of a mountain.', 'Çevresine göre alçakta kalan, geniş ve düz yer şeklidir.': 'A wide, flat landform lower than its surroundings.',
  'Akarsularla derin yarılmış, yüksekte kalan geniş düzlüktür.': 'A wide, high flatland deeply cut by rivers.', 'Kaynağından denize ya da bir göle doğru akan sudur.': 'Water flowing from its source to a sea or lake.', 'Yer kabuğundaki kırık hatlarıdır. Depremler çoğunlukla bu hatlar boyunca olur.': "Breaks in the Earth's crust. Most earthquakes happen along them.",
  'Denizin karaya doğru sokulduğu geniş girintidir.': 'A wide inlet of the sea into the land.', 'Üç tarafı denizle çevrili kara parçasıdır.': 'Land surrounded by sea on three sides.', 'Karanın denize doğru sivri biçimde uzandığı yerdir.': 'A pointed piece of land reaching into the sea.', 'İki denizi birbirine bağlayan dar su yoludur.': 'A narrow waterway connecting two seas.',
  'Akarsuyun denize döküldüğü yerde biriktirdiği alüvyonlarla oluşan üçgen biçimli ovadır.': 'A triangular plain built from river sediment where a river meets the sea.', 'Denizle karanın birleştiği yerde oluşan yer şekilleri.': 'Landforms where the sea meets the land.',
  'Göl; karalar üzerindeki çukurlarda biriken durgun su kütlesidir. Oluşumlarına göre gruplandırılmıştır.': 'A lake is still water collected in a hollow on land. Lakes are grouped by how they formed.',
  'Tektonik gölleri': 'Tectonic lakes', 'Volkanik set gölleri': 'Volcanic dam lakes', 'Krater gölleri': 'Crater lakes', 'Karstik gölleri': 'Karst lakes', 'Kıyı set gölleri': 'Coastal (lagoon) lakes', 'Alüvyal set gölleri': 'Alluvial dam lakes', 'Heyelan set gölleri': 'Landslide dam lakes', 'Baraj gölleri': 'Reservoirs',
  'Akdeniz iklimi': 'Mediterranean climate', 'Karadeniz iklimi': 'Black Sea (oceanic) climate', 'Karasal iklim': 'Continental climate', 'Marmara (geçiş) iklimi': 'Marmara (transitional) climate', 'Maki': 'Maquis', 'Orman': 'Forest', 'Bozkır (step)': 'Steppe', 'Alpin çayır': 'Alpine meadow', 'Orman ve maki (karışık)': 'Forest and maquis (mixed)',
  'Yazlar sıcak ve kurak, kışlar ılık ve yağışlı geçer.': 'Hot, dry summers and mild, wet winters.', 'Yazlar sıcak ve kurak, kışlar soğuk ve kar yağışlı geçer.': 'Hot, dry summers and cold, snowy winters.', 'Her mevsim yağışlı; yazlar serin, kışlar ılık geçer.': 'Rain in every season; cool summers and mild winters.',
  'Yükselti kesiti': 'Elevation profile', 'Hazır kesitler…': 'Ready-made profiles…', 'Hazır kesitler': 'Ready-made profiles', 'Yeni': 'New', 'Yeni kesit çiz': 'Draw a new profile', 'Kesiti kapat': 'Close profile', 'Yükselti kesiti grafiği': 'Elevation profile chart',
  'Karadeniz → Akdeniz (Samsun – Mersin)': 'Black Sea → Mediterranean (Samsun – Mersin)', 'Ege → Doğu Anadolu (İzmir – Van)': 'Aegean → Eastern Anatolia (İzmir – Van)', 'Doğu Karadeniz → Hakkâri (Rize – Hakkâri)': 'Eastern Black Sea → Hakkâri (Rize – Hakkâri)', 'Ege kıyısı → İç Anadolu (Aydın – Ankara)': 'Aegean coast → Central Anatolia (Aydın – Ankara)',
  'Akdeniz → Erciyes (Antalya – Kayseri)': 'Mediterranean → Erciyes (Antalya – Kayseri)', 'Batı Karadeniz → Konya (Zonguldak – Konya)': 'Western Black Sea → Konya (Zonguldak – Konya)', 'Marmara → Uludağ → Kütahya (İstanbul – Kütahya)': 'Marmara → Uludağ → Kütahya (İstanbul – Kütahya)',
  'Basitleştirilmiş harita: ilçeler yükselti ve denize uzaklığa göre sınıflandırılmıştır. İl adlarına dokunarak ayrıntıyı görebilirsiniz.': 'Simplified map: districts are classified by elevation and distance to the sea. Tap province names for details.',
  // bölgeler, denizler, komşular
  'Marmara Bölgesi': 'Marmara Region', 'Ege Bölgesi': 'Aegean Region', 'Akdeniz Bölgesi': 'Mediterranean Region', 'İç Anadolu Bölgesi': 'Central Anatolia Region', 'Karadeniz Bölgesi': 'Black Sea Region', 'Doğu Anadolu Bölgesi': 'Eastern Anatolia Region', 'Güneydoğu Anadolu Bölgesi': 'Southeastern Anatolia Region',
  'Marmara': 'Marmara', 'Ege': 'Aegean', 'Akdeniz': 'Mediterranean', 'İç Anadolu': 'Central Anatolia', 'Karadeniz': 'Black Sea', 'Doğu Anadolu': 'Eastern Anatolia', 'Güneydoğu Anadolu': 'Southeastern Anatolia',
  'KARADENİZ': 'BLACK SEA', 'AKDENİZ': 'MEDITERRANEAN SEA', 'EGE DENİZİ': 'AEGEAN SEA', 'Marmara Denizi': 'Sea of Marmara', 'Ege Denizi': 'Aegean Sea', 'Denizlerimiz': 'Our seas', 'Kuzeyde': 'North', 'Batıda': 'West', 'Güneyde': 'South', 'İç deniz': 'Inland sea',
  'YUNANİSTAN': 'GREECE', 'BULGARİSTAN': 'BULGARIA', 'GÜRCİSTAN': 'GEORGIA', 'ERMENİSTAN': 'ARMENIA', 'NAHÇIVAN (AZERBAYCAN)': 'NAKHCHIVAN (AZERBAIJAN)', 'AZERBAYCAN': 'AZERBAIJAN', 'İRAN': 'IRAN', 'IRAK': 'IRAQ', 'SURİYE': 'SYRIA', 'KIBRIS': 'CYPRUS', 'ROMANYA': 'ROMANIA', 'RUSYA': 'RUSSIA', 'LÜBNAN': 'LEBANON',
  'Yunanistan': 'Greece', 'Bulgaristan': 'Bulgaria', 'Gürcistan': 'Georgia', 'Ermenistan': 'Armenia', 'Azerbaycan (Nahçıvan)': 'Azerbaijan (Nakhchivan)', 'İran': 'Iran', 'Irak': 'Iraq', 'Suriye': 'Syria',
  'Atina': 'Athens', 'Sofya': 'Sofia', 'Tiflis': 'Tbilisi', 'Erivan': 'Yerevan', 'Bakü': 'Baku', 'Tahran': 'Tehran', 'Bağdat': 'Baghdad', 'Şam': 'Damascus', 'Lefkoşa': 'Nicosia',
  'Haritada komşu ülke, deniz ve başkent adlarını göster': 'Show neighbouring countries, seas and capitals on the map',
  'Bir satıra dokunduğunuzda sınır illeri haritada parlar. Sınır uzunlukları yaklaşık değerlerdir; kaynaklara göre birkaç km fark olabilir. Ülke sınırları: Natural Earth.': 'Tap a row to highlight the border provinces. Border lengths are approximate and vary by a few km between sources. Country borders: Natural Earth.',
  // oyunlar
  'Harita oyunları': 'Map games', 'Ayarları seçin, sonra bir oyun başlatın.': 'Choose the settings, then start a game.', 'Oyuncu': 'Players', 'Soru': 'Question', 'Alan': 'Area', 'Tüm Türkiye': 'All of Türkiye', 'Oyun alanı (bölge)': 'Game area (region)', '👤 Tek': '👤 Solo', '⚔️ 2 takım': '⚔️ 2 teams', '3 takım': '3 teams', '4 takım': '4 teams',
  '📋 Kurallar': '📋 Rules', 'doğru': 'correct', 'hız bonusu': 'speed bonus', "3'lü seri": '3 in a row', 'ipucu': 'hint', 'Cevabı haritada ile dokunarak ver. Takım oyunlarında takımlar sırayla oynar; sonuçlar sınıf skor tablosuna eklenir.': 'Answer by tapping a province on the map. In team games, teams take turns; results go to the class scoreboard.',
  'Temel': 'Basics', 'Tarım ve ekonomi': 'Agriculture and economy', 'Kültür ve gezi': 'Culture and travel', 'Fiziki coğrafya': 'Physical geography', 'İli Bul': 'Find the Province', 'Plaka Avı': 'Plate Hunt', 'Komşu Bul': 'Find a Neighbour', 'Bölge Bul': 'Find the Region', 'Rekor Avı': 'Record Hunt',
  'İl adını gör, haritada yerini bul.': 'See the name, find it on the map.', 'Plaka kodunu gör, ilini bul.': 'See the plate code, find the province.', 'Verilen ilin komşularından birini bul.': "Find one of the given province's neighbours.", 'Söylenen bölgeden bir il seç.': 'Pick a province in the named region.', 'En kalabalık, en yüksek, en büyük il hangisi?': 'Which province is the most populous, highest, largest?',
  'Tarım Avı': 'Farm Hunt', 'Meyve, sebze, tahıl… hangi ilde öne çıkıyor?': 'Fruit, vegetables, cereals… which province leads?', 'Sanayi ve Zanaat': 'Industry and Crafts', 'Sanayi kolu veya el sanatı hangi ilde?': 'Which province is known for this industry or craft?', 'Maden ve Enerji': 'Mining and Energy', 'Maden, baraj, santral hangi ilde?': 'Which province has this mine, dam or power plant?',
  'Lezzet Haritası': 'Taste Map', 'Meşhur yemek hangi ilin?': 'Which province is this dish from?', 'Tarih Turu': 'History Tour', 'UNESCO alanı, antik kent, müze ve kaleler.': 'UNESCO sites, ancient cities, museums and castles.', 'Gezi Rehberi': 'Travel Guide', 'Görülecek yerler, millî parklar, kaplıcalar.': 'Sights, national parks, spas.',
  'Doğa Kâşifi': 'Nature Explorer', 'Göl, mağara, şelale, dağ, ada… nerede?': 'Lake, cave, waterfall, mountain, island… where?', 'Yolcu Rehberi': 'Traveller Guide', 'Havalimanı, liman, köprü ve tünel nerede?': 'Where are the airports, ports, bridges and tunnels?',
  'Dağ Avı': 'Mountain Hunt', 'Zirve ya da sıradağ hangi ilde?': 'Which province has this peak or range?', 'Ova ve Plato': 'Plains and Plateaus', 'Ova ya da plato nerede?': 'Where is this plain or plateau?', 'Göl Avı': 'Lake Hunt', 'Göl hangi ilde? Oluşum türünü de öğren.': 'Which province is the lake in? Learn how it formed.',
  'Kıyı Avı': 'Coast Hunt', 'Körfez, yarımada, burun, boğaz, delta.': 'Gulf, peninsula, cape, strait, delta.', 'İklim ve Bitki': 'Climate and Vegetation', 'Bu iklim ya da bitki örtüsü hangi ilde görülür?': 'Where is this climate or vegetation found?',
  'Haritada bul': 'Find on the map', 'Bu plaka hangi ilin?': 'Which province has this plate?', 'Bu ilin bir komşusunu bul': 'Find a neighbour of this province', 'Bu dağ hangi ilde?': 'Which province is this mountain in?', 'Bu yer şekli hangi ilde?': 'Which province has this landform?', 'Bu göl hangi ilde?': 'Which province is this lake in?', 'Bu kıyı şekli hangi ilde?': 'Which province has this coastal feature?',
  'Bu ürünle öne çıkan bir il bul': 'Find a province known for this product', 'Nerede?': 'Where?', 'Puan': 'Score', 'Seri': 'Streak', 'Doğru': 'Correct', 'Yanlış': 'Wrong', '💡 İpucu': '💡 Hint', '⏭ Pas': '⏭ Skip', '✕ Bitir': '✕ Finish', 'Son cevaplar': 'Recent answers', 'Oyun bitti': 'Game over',
  '🔁 Yeniden oyna': '🔁 Play again', 'Oyunlara dön': 'Back to games', 'Süre': 'Time', 'En uzun seri': 'Longest streak', '🏆 Muhteşem!': '🏆 Excellent!', '👏 Çok iyi!': '👏 Very good!', '💪 Tekrar dene!': '💪 Try again!', '🎉 Yeni rekor!': '🎉 New record!',
  'Soruyu okuyun ve haritada doğru ile dokunun. Yakınlaştırmak için + düğmesini kullanabilirsiniz.': 'Read the question and tap the correct province. Use + to zoom in.', 'Ses efektleri': 'Sound effects',
  '🗣️ Soruları sesli oku (tahtada dinleme çalışması)': '🗣️ Read questions aloud (listening practice)', '🏆 Sınıf skor tablosu': '🏆 Class scoreboard', 'Sıfırla': 'Reset', 'Takım': 'Team', 'Galibiyet': 'Wins', 'Oyun': 'Games', 'Toplam puan': 'Total score', 'Kazanılan oyun': 'Games won',
  '🏆 Sınıf skor tablosu takım oyunlarından sonra burada birikir.': '🏆 The class scoreboard fills up here after team games.', 'Mavi': 'Blue', 'Kırmızı': 'Red', 'Yeşil': 'Green', 'Mor': 'Purple',
  '🧩 İl Yapbozu': '🧩 Province Puzzle', 'İl Yapbozu': 'Province Puzzle', 'Gizli Yapboz': 'Hidden Puzzle', 'İlleri sürükleyip haritadaki yerine bırak.': 'Drag each province into its place on the map.', 'İl adı yazmaz; şekline bakarak yerleştir.': 'No names shown; place them by their shape.',
  'Parçayı sürükleyip yerine bırak': 'Drag the piece into place', 'Yerleşen': 'Placed', 'Kalan': 'Left', 'Sonraya bırak': 'Leave for later', 'İpucu': 'Hint', 'Sol alttaki parçayı sürükleyip haritadaki yerine bırakın.': 'Drag the piece at the bottom left into its place on the map.',
  'Parça haritanın sol alt köşesinde durur. Doğru yere yaklaştırıp bıraktığında yerine oturur.': 'The piece waits at the bottom left. Drop it near the right place and it snaps in.', 'Yapboz tamam!': 'Puzzle complete!', 'Yerleştirilen il': 'Provinces placed', 'Yanlış deneme': 'Wrong tries', '🏆 Hatasız!': '🏆 No mistakes!', '💪 Güzel çalışma!': '💪 Nice work!', '🎉 En iyi süre!': '🎉 Best time!',
  // öğretmen
  'Öğretmen araçları': 'Teacher tools', 'Derste ve sınıf dışında kullanabileceğiniz hazır araçlar.': 'Ready-made tools for class and beyond.', 'Ders modu': 'Lesson mode', 'Adım adım hazır anlatımlar': 'Step-by-step lessons', 'Çalışma kâğıdı': 'Worksheet', 'A4, cevap anahtarlı': 'A4 with answer key',
  'Canlı yarışma': 'Live quiz', 'Öğrenciler telefondan katılır': 'Students join by phone', 'Karekod': 'QR codes', 'Kitaplar ve panolar için': 'For books and boards', 'Siteye ekle': 'Embed', 'Menüsüz harita kodu': 'Map-only embed code', 'Ayarlar': 'Settings', 'Hafif mod, ses, dil, tahta testi': 'Light mode, sound, language, board test',
  'Ders seçin; harita her adımda kendiliğinden doğru yere gider. Akıllı tahtada': 'Pick a lesson; the map moves to the right place at each step. On a smartboard use it with', 'ile birlikte kullanın.': '.', 'Sunum modu': 'Presentation mode', '📽️ Sunum modunu aç': '📽️ Open presentation mode',
  'Komşularımız ve denizlerimiz': 'Our neighbours and seas', 'Coğrafi bölgelerimiz': 'Our geographical regions', 'Yer şekillerimiz': 'Our landforms', 'İklim ve bitki örtüsü': 'Climate and vegetation', 'Nüfusumuz': 'Our population', 'Tarım ürünlerimiz': 'Our crops',
  '‹ Önceki': '‹ Previous', 'Sonraki ›': 'Next ›', 'Bitir ✓': 'Finish ✓', 'Cevabı göster': 'Show answer', '🔊 Sesli oku': '🔊 Read aloud', 'Dersi kapat': 'Close lesson', 'Ders': 'Lesson',
  'Bir etkinlik türü seçin; her basışta sorular yeniden karışır. Sayfa A4 olarak açılır, yazdırabilir ya da PDF olarak kaydedebilirsiniz.': 'Pick an activity type; questions are reshuffled each time. The page opens as A4 for printing or saving as PDF.',
  'İl adları': 'Province names', 'Numaralı illerin adlarını yazma': 'Write the names of numbered provinces', 'İl adı ve plaka': 'Name and plate', 'Numaralı illerin adını ve plaka kodunu yazma': 'Write names and plate codes', 'Bölge adlarını yazma ve boyama': 'Write and colour the regions',
  'Yer şekilleri': 'Landforms', 'Dağ, ova, plato ve gölleri bulma': 'Find mountains, plains, plateaus and lakes', 'Komşular ve denizler': 'Neighbours and seas', 'Komşu ülke ve deniz adlarını yazma': 'Write neighbouring countries and seas', 'Ürün eşleştirme': 'Product matching',
  'Ürünleri en çok üretildiği ille eşleştirme': 'Match products to their leading province', 'Dilsiz harita': 'Blank map', 'Boş il sınırları (serbest etkinlik için)': 'Empty province outlines (free activity)', 'İsimli harita': 'Labelled map', 'İl adlarıyla birlikte harita': 'Map with province names',
  'Kapsam': 'Scope', 'Soru sayısı': 'Number of questions', 'Başlık (isteğe bağlı)': 'Title (optional)', 'Sınıf / ders (isteğe bağlı)': 'Class / subject (optional)', 'Ad, sınıf ve numara satırı': 'Name, class and number line', 'Cevap anahtarını ikinci sayfaya ekle': 'Add the answer key on page 2', '📝 Çalışma kâğıdını oluştur': '📝 Create worksheet',
  'ör. Karadeniz Bölgesi illeri': 'e.g. Black Sea provinces', 'ör. 4-A · Sosyal Bilgiler': 'e.g. 4-A · Social Studies', 'Son açtığınız görünüm': 'Your last view', 'Son açtığım görünüm': 'My last view', '⬇️ PNG indir': '⬇️ Download PNG', '🔗 Bağlantıyı kopyala': '🔗 Copy link',
  'Haritada istediğiniz konuyu açıp bu sekmeye dönün; karekod o görünümü açar.': 'Open any view on the map and come back; the QR code opens that view.', 'Karekod sayfası (A4)': 'QR code sheet (A4)', 'Kitaba ya da panoya basmak için birkaç görünüm seçin.': 'Choose some views to print for a book or board.', '🔳 Karekod sayfasını oluştur': '🔳 Create QR sheet',
  'Siyasi harita': 'Political map', 'Fiziki harita': 'Physical map', 'Dağlar': 'Mountains', 'Nüfusun değişimi': 'Population change', 'Yıllık yağış': 'Annual precipitation', 'Ocak sıcaklığı': 'January temperature', 'Fındık': 'Hazelnut', 'Çay': 'Tea', 'UNESCO Dünya Mirası': 'UNESCO World Heritage', 'İli Bul oyunu': 'Find the Province game', 'Plaka Avı oyunu': 'Plate Hunt game', 'Dağ oyunu': 'Mountain game',
  'Açılacak görünüm': 'View to open', 'Yan panel': 'Side panel', 'Yalnız harita': 'Map only', 'Panelli': 'With panel', 'Yükseklik': 'Height', 'Sayfaya eklenecek kod': 'Code to paste', '📋 Kodu kopyala': '📋 Copy code', '👁️ Önizle': '👁️ Preview',
  'Görünüm': 'Display', '🐢 Hafif mod (akıllı tahta ve eski bilgisayarlar için: animasyonlar kapanır, köy verisi önceden yüklenmez)': '🐢 Light mode (for smartboards and older computers: no animations, village data not preloaded)', '🗣️ Oyun sorularını ve ders adımlarını sesli oku': '🗣️ Read game questions and lesson steps aloud',
  'Tahta testi': 'Board test', 'Bu bilgisayarın / tahtanın özellikleri:': 'This computer / board:', 'Ekran': 'Screen', 'Dokunmatik': 'Touch', 'İşlemci / bellek': 'CPU / memory', 'Tarayıcı': 'Browser', 'Türkçe ses': 'Voice', 'Öneri': 'Advice', 'Hafif modu açın.': 'Turn on light mode.', 'Normal mod uygun.': 'Normal mode is fine.', 'Bulunamadı': 'Not found', 'Desteklenmiyor': 'Not supported',
  '🔊 Ses dene': '🔊 Test sound', '📽️ Sunum modunu dene': '📽️ Try presentation mode', 'Veri': 'Data', 'Skor tablosu, takım adları ve kendi katmanlarınız bu tarayıcıda saklanır.': 'The scoreboard, team names and your layers are stored in this browser.', '🏆 Skor tablosunu sıfırla': '🏆 Reset scoreboard',
  'Oda aç': 'Open a room', '📱 Oda aç': '📱 Open a room', 'Oyun': 'Game', 'Katılım kodu': 'Join code', 'Puan tablosu': 'Leaderboard', 'Henüz katılan yok. Öğrenciler karekodu okutsun.': 'Nobody has joined yet. Students can scan the QR code.', 'Cevabı göster ': 'Show answer', '🏆 Sonuçları göster': '🏆 Show results', 'Odayı kapat': 'Close room', '✕ Odayı kapat': '✕ Close room',
  'Yarışmaya katıl': 'Join the quiz', 'Adın (takma ad olabilir)': 'Your name (a nickname is fine)', 'Katıl': 'Join', 'Öğretmeninin yarışmayı başlatmasını bekle.': 'Wait for your teacher to start the quiz.', '👇 Haritada doğru ile dokun.': '👇 Tap the right province on the map.', '✔ Cevabın gönderildi. Sonucu bekle.': '✔ Answer sent. Wait for the result.',
  '✅ Doğru!': '✅ Correct!', '❌ Yanlış': '❌ Wrong', '⏱️ Süre doldu': "⏱️ Time's up", '🏁 Yarışma bitti': '🏁 Quiz over', 'Canlı yarışma · Türkiye Atlası': 'Live quiz · Türkiye Atlas',
  // sunum, veri ekle, indirme
  'Sunum araçları': 'Presentation tools', '🗺️ Siyasi': '🗺️ Political', '⛰️ Fiziki': '⛰️ Physical', '🏷️ İsimler': '🏷️ Names', '❓ Dilsiz': '❓ Blank', '✕ Çık': '✕ Exit', 'Çizimleri sil': 'Clear drawings', 'Sunumdan çık (Esc)': 'Exit presentation (Esc)', "Türkiye'yi sığdır": 'Fit Türkiye',
  'Dilsiz harita: ile dokununca adı görünür': 'Blank map: tap a province to reveal its name', 'İl adlarını göster / gizle': 'Show / hide province names', 'Kalem: Kırmızı': 'Pen: red', 'Kalem: Mavi': 'Pen: blue', 'Kalem: Fosforlu sarı': 'Pen: highlighter',
  'Veri ekle': 'Add data', 'Kendi haritanı oluştur': 'Create your own map', 'Harita başlığı': 'Map title', 'Birim': 'Unit', 'Kaynak': 'Source', 'Veriler': 'Data', 'Haritayı oluştur': 'Create map', 'Örnek doldur': 'Fill example', 'Kayıtlı katmanlarım': 'My saved layers', 'Henüz katman eklemediniz.': "You haven't added any layers yet.",
  '⬆️ Katman dosyası yükle': '⬆️ Load a layer file', 'Katman dosyası yükle': 'Load a layer file', '⬇️ Dışa aktar': '⬇️ Export', 'ör. ton': 'e.g. tonnes', 'ör. TÜİK': 'e.g. TurkStat', 'ör. Fındık üretimi 2025': 'e.g. Hazelnut production 2025',
  'Katmanlar bu tarayıcıda saklanır. Başka bir bilgisayara taşımak için dışa aktarabilirsiniz.': 'Layers are stored in this browser. Export them to move to another computer.',
  'Bağlantı kopyalandı. Bu görünümü paylaşabilirsiniz.': 'Link copied. You can share this view.', 'Kopyalandı.': 'Copied.', 'Fiziki harita hazırlanıyor…': 'Preparing the physical map…', 'Yükleniyor…': 'Loading…', 'Fiziki harita verileri hazırlanıyor.': 'Preparing physical map data.',
  'Dilsiz harita: bir ile dokunun, adı görünsün. Tekrar dokunursanız gizlenir.': 'Blank map: tap a province to show its name; tap again to hide it.', 'İsimler açık.': 'Names on.',
  'Bu cihaz yavaş görünüyor. Öğretmen › Ayarlar bölümünden hafif modu açabilirsiniz.': 'This device looks slow. You can turn on light mode under Teacher › Settings.',
  // ürünler
  'Antep fıstığı': 'Pistachio', 'Kayısı': 'Apricot', 'Zeytin': 'Olive', 'Üzüm': 'Grape', 'İncir': 'Fig', 'Kiraz': 'Cherry', 'Elma': 'Apple', 'Narenciye': 'Citrus', 'Muz': 'Banana', 'Domates': 'Tomato', 'Patates': 'Potato', 'Pamuk': 'Cotton', 'Buğday': 'Wheat', 'Mısır': 'Maize', 'Çeltik (pirinç)': 'Paddy rice',
  'Şeker pancarı': 'Sugar beet', 'Ayçiçeği': 'Sunflower', 'Kırmızı mercimek': 'Red lentil', 'Haşhaş': 'Poppy', 'Yağ gülü': 'Oil rose', 'Tütün': 'Tobacco', 'Bal': 'Honey', 'Büyükbaş hayvancılık': 'Cattle farming', 'Küçükbaş hayvancılık': 'Sheep and goat farming', 'Karpuz': 'Watermelon', 'Biber': 'Pepper', 'Salatalık': 'Cucumber',
  'Kuru soğan': 'Onion', 'Sarımsak': 'Garlic', 'Patlıcan': 'Aubergine', 'Çilek': 'Strawberry', 'Nar': 'Pomegranate', 'Şeftali': 'Peach', 'Kestane': 'Chestnut', 'Kivi': 'Kiwi', 'Avokado': 'Avocado', 'Arpa': 'Barley', 'Nohut': 'Chickpea', 'Kuru fasulye': 'Dry bean', 'Yeşil mercimek': 'Green lentil', 'Lavanta': 'Lavender', 'Safran': 'Saffron', 'Anason': 'Anise',
  'İsot / pul biber': 'Isot / chilli flakes', 'Tavukçuluk ve yumurta': 'Poultry and eggs', 'Su ürünleri (balıkçılık)': 'Fisheries', 'Badem': 'Almond', 'Ceviz': 'Walnut', 'Armut': 'Pear', 'Ayva': 'Quince', 'Vişne': 'Sour cherry', 'Limon': 'Lemon', 'Mandalina': 'Mandarin', 'Greyfurt': 'Grapefruit', 'Kavun': 'Melon', 'Havuç': 'Carrot', 'Ispanak': 'Spinach',
  'Lahana': 'Cabbage', 'Marul': 'Lettuce', 'Enginar': 'Artichoke', 'Bamya': 'Okra', 'Pırasa': 'Leek', 'Çavdar': 'Rye', 'Yulaf': 'Oats', 'Bakla': 'Broad bean', 'Bezelye': 'Pea', 'Kanola (kolza)': 'Canola (rapeseed)', 'Soya fasulyesi': 'Soybean', 'Yer fıstığı': 'Peanut', 'Susam': 'Sesame', 'Şerbetçiotu': 'Hops', 'Kesme çiçek': 'Cut flowers',
  'Kekik': 'Thyme', 'Kimyon': 'Cumin', 'Defne yaprağı': 'Bay leaf', 'Manda': 'Water buffalo', 'Kıl keçisi': 'Hair goat', 'İpekböceği': 'Silkworm', 'Çipura-levrek yetiştiriciliği': 'Sea bream and sea bass farming', 'Alabalık yetiştiriciliği': 'Trout farming', 'Otomotiv': 'Automotive', 'Demir-çelik': 'Iron and steel', 'Tekstil ve hazır giyim': 'Textiles and clothing',
  'Beyaz eşya': 'Home appliances', 'Elektronik': 'Electronics', 'Mobilya': 'Furniture', 'Gemi inşa': 'Shipbuilding', 'Savunma ve havacılık': 'Defence and aerospace', 'Raylı sistem araçları': 'Rail vehicles', 'Seramik ve karo': 'Ceramics and tiles', 'Cam': 'Glass', 'Lastik': 'Tyres', 'Makine halısı': 'Machine-made carpets', 'Petrokimya': 'Petrochemicals',
  'Halı ve kilim': 'Carpets and kilims', 'Çini': 'Tiles (çini)', 'Çömlekçilik': 'Pottery', 'Bakırcılık': 'Coppersmithing', 'Telkari (gümüş işçiliği)': 'Filigree (silverwork)', 'Sedef kakma': 'Mother-of-pearl inlay', 'Bıçakçılık': 'Knife making', 'Oltu taşı ve lüle taşı': 'Oltu stone and meerschaum', 'El dokumacılığı': 'Hand weaving', 'Yemenicilik': 'Yemeni shoemaking',
  'Keçecilik': 'Felt making', 'Cam işçiliği ve nazar boncuğu': 'Glasswork and evil-eye beads', 'Aspir': 'Safflower', 'Çerezlik kabak (kabak çekirdeği)': 'Pumpkin seeds', 'Çerezlik ayçiçeği': 'Snack sunflower seeds', 'Kişniş': 'Coriander', 'Keçiboynuzu': 'Carob', 'Mavi yemiş (yaban mersini)': 'Blueberry', 'Çarkıfelek (passion fruit)': 'Passion fruit', 'Çekirdeksiz kuru üzüm': 'Seedless raisins',
  // nokta türleri
  'Altın': 'Gold', 'Kömür': 'Coal', 'Endüstriyel': 'Industrial', 'Baraj / HES': 'Dam / hydropower', 'Termik': 'Thermal', 'Nükleer': 'Nuclear', 'Yenilenebilir': 'Renewable', 'Rafineri / Depolama': 'Refinery / storage', 'Liman': 'Port', 'Köprü / Tünel': 'Bridge / tunnel', 'Millî park': 'National park', 'Kayak merkezi': 'Ski resort', 'Havalimanı': 'Airport',
  'Göl': 'Lake', 'Mağara': 'Cave', 'Şelale': 'Waterfall', 'Kanyon': 'Canyon', 'Yayla': 'Highland pasture', 'Antik kent': 'Ancient city', 'Müze': 'Museum', 'Termal': 'Thermal spa', 'Dağ': 'Mountain', 'Ada': 'Island', 'Kale ve saray': 'Castle and palace'
};
const EN_RX = [
  [/^en yüksek ≈ (.+)$/, 'highest ≈ $1'], [/^(.+) ilçesinde köy yok; 2012'deki büyükşehir düzenlemesiyle köyler mahalleye dönüşmüş olabilir\.$/, "$1 district has no villages; they probably became neighbourhoods under the 2012 metropolitan law."],
  [/^📍 (\d+) yerleşim haritada ·$/, '📍 $1 settlements on the map ·'], [/^Kaynak: MGM Resmî İklim İstatistikleri, (.+) il merkezi istasyonu, ölçüm dönemi (.+)\. İl merkezinin değerleridir; ilin dağlık ve kıyı kesimleri farklı olabilir\.$/, 'Source: Turkish State Meteorological Service (MGM), $1 provincial centre station, $2. Values are for the provincial centre; mountain and coastal parts may differ.'],
  [/^81 il · (\d{4})–(\d{4}) kaydırıcı$/, '81 provinces · $1–$2 slider'], [/^(\d+) il · Türkiye (.+)$/, m => m[1] + ' provinces · Türkiye ' + cevirParca(m[2])],
  [/^(.+) \((\d+)\)$/, m => EN[m[1]] ? EN[m[1]] + ' (' + m[2] + ')' : m[0]], [/^(Mahalle|Köy) · (.+) kişi · ≈ (.+) km²$/, m => (EN[m[1]]) + ' · ' + m[2] + ' people · ≈ ' + m[3] + ' km²'],
  [/^(.+) · volkanik$/, '$1 · volcanic'], [/^(.+)\. Sürükleyip yerine bırakın\.$/, '$1. Drag it into place.'], [/^(.+) iklim grafiği: aylık sıcaklık ve yağış$/, '$1 climate chart: monthly temperature and precipitation'], [/^(.+) nüfusunun yıllara göre değişimi$/, '$1 population over the years'],
  [/^(\d+)\. takımın adı$/, 'Team $1 name'], [/^Ölçüm dönemi (.+)$/, 'Measurement period $1'],

  [/^(.+), (.+) Bölgesi'nde yer alan ve plaka kodu (\d+) olan ildir\. (\d+) ilçesi vardır; yüzölçümü bakımından en büyük ilçesi (.+) ilçesidir\. (\d{4}) yılı nüfusu ([\d.,]+) kişidir ve nüfusa göre Türkiye'de (\d+)\. sıradadır\.$/,
    m => `${m[1]} is a province in the ${EN[m[2]] || m[2]} Region with licence plate code ${m[3]}. It has ${m[4]} districts; the largest by area is ${m[5]}. Its population in ${m[6]} was ${m[7]}, ranking ${m[8]} in Türkiye.`],
  [/^(\d+) il$/, '$1 provinces'], [/^1 il$/, '1 province'], [/^(\d+) ilçe$/, '$1 districts'], [/^(\d+) oyun$/, '$1 games'], [/^(\d+) adım$/, '$1 steps'], [/^(\d+) bölge$/, '$1 regions'], [/^(\d+) öne çıkan il$/, '$1 leading provinces'], [/^(\d+) yer · harita noktası$/, '$1 places · map points'], [/^(\d+) nokta$/, '$1 points'],
  [/^(\d+)–(\d+)\. sınıf · (\d+) adım$/, 'Grades $1–$2 · $3 steps'], [/^(\d+) harita · seçtiğiniz konu yandaki panelde açılır$/, '$1 maps · the topic you choose opens in the next panel'], [/^81 il · (.+)$/, m => '81 provinces · ' + cevirParca(m[1])], [/^(\d+)\. sıra$/, 'rank $1'],
  [/^Soru (\d+) \/ (\d+)$/, 'Question $1 / $2'], [/^Soru (\d+)\/(\d+) · (\d+) puan$/, 'Question $1/$2 · $3 points'], [/^Sıra: (.+)$/, m => 'Turn: ' + cevirParca(m[1])], [/^(.+) kazandı!$/, m => cevirParca(m[1]) + ' wins!'], [/^🤝 Berabere: (.+)$/, m => '🤝 Draw: ' + m[1]],
  [/^(.+) Bölgesi$/, m => (EN[m[1]] || m[1]) + ' Region'], [/^(.+) Bölgesi'nde$/, m => 'in the ' + (EN[m[1]] || m[1]) + ' Region'], [/^Plaka (\d+)$/, 'Plate $1'], [/^(.+) ilçesi$/, '$1 district'], [/^(.+) haritasına dön$/, 'Back to $1 map'], [/^(.+) adını sesli oku$/, 'Read $1 aloud'],
  [/^(.+) Haritası$/, m => 'Map: ' + cevirParca(m[1])], [/^Nüfus \((\d{4})\)$/, 'Population ($1)'], [/^Nüfus (\d{4})$/, 'Population $1'], [/^Toplam nüfus \((\d{4})\)$/, 'Total population ($1)'], [/^Nüfusun değişimi \((\d{4})–(\d{4})\)$/, 'Population change ($1–$2)'],
  [/^(.+) Dağları$/i, m => m[1] + ' Mountains'], [/^(.+) DAĞLARI$/, '$1 MOUNTAINS'], [/^ORTA TOROSLAR$/, 'CENTRAL TAURUS'], [/^BATI TOROSLAR$/, 'WESTERN TAURUS'], [/^GÜNEYDOĞU TOROSLAR$/, 'SOUTHEASTERN TAURUS'], [/^(.+) Dağı$/, 'Mount $1'], [/^(.+) Ovası$/, '$1 Plain'], [/^(.+) Platosu$/, '$1 Plateau'],
  [/^(.+) Baraj Gölü$/, '$1 Reservoir'], [/^(.+) Gölü$/, 'Lake $1'], [/^(.+) Körfezi$/, 'Gulf of $1'], [/^(.+) Yarımadası$/, '$1 Peninsula'], [/^(.+) Burnu$/, 'Cape $1'], [/^(.+) Boğazı$/, '$1 Strait'], [/^(.+) Deltası$/, '$1 Delta'], [/^(.+) Fay Hattı$/, '$1 Fault'],
  [/^(.+) gölü$/, m => ({ 'Tektonik': 'Tectonic', 'Volkanik set': 'Volcanic dam', 'Krater': 'Crater', 'Karstik': 'Karst', 'Heyelan set': 'Landslide dam', 'Alüvyal set': 'Alluvial dam', 'Kıyı set': 'Coastal (lagoon)', 'Baraj': 'Reservoir' })[m[1]] ? ({ 'Tektonik': 'Tectonic', 'Volkanik set': 'Volcanic dam', 'Krater': 'Crater', 'Karstik': 'Karst', 'Heyelan set': 'Landslide dam', 'Alüvyal set': 'Alluvial dam', 'Kıyı set': 'Coastal (lagoon)', 'Baraj': 'Reservoir' })[m[1]] + ' lake' : m[0]], [/^≈ ([\d.,]+) m$/, '≈ $1 m'], [/^En yüksek (.+)$/, 'Highest $1'], [/^A (.+) → B (.+)$/, 'A $1 → B $2'],
  [/^Başkent: (.+) · (.+) komşumuz · Sınır illeri: (.+)$/, m => `Capital: ${EN[m[1]] || m[1]} · ${({ 'Batı': 'western', 'Doğu': 'eastern', 'Güney': 'southern', 'Güneydoğu': 'southeastern', 'Kuzeybatı': 'northwestern', 'Kuzeydoğu': 'northeastern' })[m[2]] || m[2]} neighbour · Border provinces: ${m[3]}`],
  [/^(.+) (→|↓|↑|←|↗|↘|↙|↖)$/, m => (EN[m[1]] || m[1]) + ' ' + m[2]], [/^(←|↓|↑|→|↗|↘|↙|↖) (.+)$/, m => m[1] + ' ' + (EN[m[2]] || m[2])],
  [/^(.+): ([\d.,-]+) °C$/, m => (EN[m[1]] || m[1]) + ': ' + m[2] + ' °C'], [/^(.+): ([\d.,]+) mm$/, m => (EN[m[1]] || m[1]) + ': ' + m[2] + ' mm'],
  [/^(\d[\d.,]*) kişi$/, '$1 people'], [/^(\d[\d.,]*) mn$/, '$1 M'], [/^(\d[\d.,]*) bin$/, '$1 K'], [/^(.+)–(.+) mn$/, '$1–$2 M'], [/^< (.+) bin$/, '< $1 K'], [/^> (.+) mn$/, '> $1 M'], [/(\d) mn\b/g, '$1 M'], [/(\d) bin\b/g, '$1 K'],
  [/^Yükleniyor…$/, 'Loading…'], [/^(\d+) çekirdek · (.+)$/, '$1 cores · $2'], [/^Evet \((\d+) nokta(.*)\)$/, 'Yes ($1 points)'],
  [/^(.+) il merkezinde yıllık ortalama sıcaklık$/, '$1 provincial centre: mean annual temperature'], [/^, yıllık toplam yağış$/, ', total annual precipitation'], [/^Haritadaki iklim tipi:$/, 'Climate type on the map:'],
  [/^Kaynak: (.+)$/, m => 'Source: ' + m[1]], [/^(\d+) kara komşusu vardır\. Toplam kara sınırı yaklaşık$/, '$1 land neighbours. Total land border about'],
  [/^Türkiye'nin$/, "Türkiye has"], [/^kara komşusu vardır\. Toplam kara sınırı yaklaşık$/, 'land neighbours. Total land border about'],
  [/^Fiziki harita · (.+)$/, m => 'Physical map · ' + cevirParca(m[1])], [/^Konu haritası · (.+)$/, m => 'Thematic map · ' + cevirParca(m[1])], [/^Oyun · (.+)$/, m => 'Game · ' + cevirParca(m[1])], [/^İl · (\d+)$/, 'Province · $1'], [/^İlçe · (.+)$/, 'District · $1'],
  [/^(.+) Bölgesi · plaka (\d+)$/, m => (EN[m[1]] || m[1]) + ' Region · plate ' + m[2]], [/^(\d+) il · (.+) kişi · ≈ (.+) km²$/, '$1 provinces · $2 people · ≈ $3 km²'], [/^(.+) km² · (\d+) köy · (\d+) mahalle$/, '$1 km² · $2 villages · $3 neighbourhoods'],
  [/^(.+?) ([\d.,]+)$/, m => { const c = cevirParca(m[1]); return c !== m[1] ? c + ' ' + m[2] : m[0]; }],
  [/^(.+) · (.+)$/, m => { const P = m[0].split(' · '), Q = P.map(x => EN[x] || cevirParca(x)); return Q.join(' · ') !== m[0] ? Q.join(' · ') : m[0]; }],
];
Object.assign(EN, {
  "Konular: haritayı nüfus, iklim, tarım, turizm gibi konulara göre renklendir": "Topics: colour the map by population, climate, farming, tourism and more",
  "Haritayı nüfusa, iklime ya da ürünlere göre renklendirmek için": "To colour the map by population, climate or crops, tap",
  "düğmesine dokunun.": "above.",
  "Haritayı renklendir": "Colour the map",
  "İller": "Provinces",
  "Dağlar, ovalar, akarsular ve yükselti kesiti": "Mountains, plains, rivers and elevation profile",
  "➕ Kendi verinizle yeni konu ekleyin": "➕ Add a topic from your own data",
  "Bir ile tıklayınca değeri görünür, tekrar tıklayınca il sayfası açılır.": "Click a province for its value; click again to open its page.",
  "Bir ile dokunarak değerini ve sırasını görün, tekrar dokunarak il sayfasını açın.": "Tap a province for its value and rank; tap again to open its page.",
  "Bir ile dokunarak bölgesini görün, tekrar dokunarak il sayfasını açın.": "Tap a province for its region; tap again to open its page.",
  "Simgelere dokunarak ayrıntıları görün. Bir ile dokunursanız o ildeki kayıtlar listelenir, tekrar dokunursanız il sayfası açılır.": "Tap the icons for details. Tap a province to list its records; tap again to open its page.",
  "Konuyu kaldır, siyasi haritaya dön": "Remove the topic and return to the political map",
  "Konuyu kaldır": "Remove the topic",
  "Konu listesini kapat": "Close the topic list",
  "İl sayfası ›": "Province page ›",
  "Değer": "Value",
  "Türkiye sırası": "Rank in Türkiye",
  "Ortalamaya göre": "Versus average",
  "Kayıt": "Records",
  "İl sayısı": "Provinces",
  "Tür": "Types",
  "Ses efektleri (dokunma, doğa ve oyun sesleri)": "Sound effects (tap, nature and game sounds)",
  "Ses düzeyi": "Volume",
  "Sesli oku": "Read aloud",
  "Öne çıkan kayıt yok.": "No highlighted records.",
  "Öne çıkan üretici iller (genel bilgi)": "Leading producer provinces (general information)",
  "Yükselti, yer şekilleri, iklim ve bitki örtüsü.": "Elevation, landforms, climate and vegetation.",
  "Kutucuk katmanı haritada açıp kapatır. Katmanın adına dokununca listesi ve bilgileri Liste sekmesinde açılır.": "The checkbox shows or hides a layer. Tap a layer's name to open its list.",
  "TÜİK'ten ya da Excel'den aldığınız bir il tablosunu yapıştırın; uygulama siyasi haritayı bu verilere göre renklendirir. Her satıra bir il yazın:": "Paste a province table from TurkStat or Excel; the app colours the political map with it. One province per line:",
  ". Excel'den kopyaladığınız iki sütun doğrudan çalışır.": ". Two columns copied from Excel work directly.",
  "Son açtığım görünüm (Siyasi harita)": "My last view (political map)"
});
EN_RX.unshift([/^Tüm konular \((\d+)\) ›$/, 'All topics ($1) ›'], [/^(\d+) il içinde$/, 'of $1 provinces'], [/^(\d+)\. sırada$/, 'rank $1'], [/^Türkiye'de (\d+)\. sırada$/, 'Rank $1 in Türkiye'], [/^ort\. (.+)$/, m => 'avg. ' + cevirParca(m[1])], [/^(.+) kat$/, '$1×'],
  [/^(.+), (.+) denince akla gelen iller arasında$/, m => m[1] + ' ranks among the leading provinces for this topic:'], [/^([\d.,]+) bin–([\d.,]+) mn$/, '$1 K–$2 M'], [/^(.+) \((.+) başkenti\) · Ankara'ya kuş uçuşu ≈ (.+) km$/, m => `${EN[m[1]] || m[1]} (capital of ${EN[m[2]] || m[2]}) · ≈ ${m[3]} km from Ankara`]);
Object.assign(EN, {
  "⚖️ İki konuyu karşılaştır": "⚖️ Compare two topics",
  "⚖️ Başka bir konuyla karşılaştır": "⚖️ Compare with another topic",
  "İlk konuyu seçin": "Choose the first topic",
  "İkinci konuyu seçin": "Choose the second topic",
  "İlk konu:": "First topic:",
  "Vazgeç": "Cancel",
  "Hazır karşılaştırmalar": "Ready-made comparisons",
  "Karşılaştırma": "Comparison",
  "Karşılaştırmayı kapat": "Close comparison",
  "Haritaların yerini değiştir": "Swap the maps",
  "İki harita birlikte hareket eder. Bir ile dokunarak iki değerini de görün.": "The two maps move together. Tap a province to see both values.",
  "İki harita birlikte hareket eder. Bir ile tıklayınca iki değeri de görünür, tekrar tıklayınca il sayfası açılır.": "The two maps move together. Click a province for both values; click again to open its page.",
  "Otomatik": "Automatic",
  "Alt alta": "Stacked",
  "Yan yana": "Side by side",
  "Ortak": "In both",
  "arttıkça": "rises,",
  "genellikle": "generally",
  "artıyor ▲": "rises ▲",
  "azalıyor ▼": "falls ▼",
  ". İlişki güçlü.": ". Strong relationship.",
  ". İlişki orta düzeyde.": ". Moderate relationship.",
  ". İlişki zayıf.": ". Weak relationship.",
  "arasında belirgin bir ilişki görünmüyor.": "show no clear relationship.",
  "konusunda öne çıkan illerde": "leading provinces:",
  "kaydı bulunan illerde": "provinces with records:",
  "ortalaması diğer illere göre": "average, compared with the others, is",
  "ortalaması diğer illere": "average, compared with the others, is",
  "daha yüksek ▲": "higher ▲",
  "daha düşük ▼": "lower ▼",
  "yakın": "similar",
  "iki konuda da yer alıyor.": "appear in both topics.",
  "İki konuda birden yer alan il yok.": "No province appears in both topics.",
  "Bölgedeki illerin değerlerinin ortalaması.": "Average of the provinces in each region.",
  "Bu yakınlık, birinin diğerine yol açtığını tek başına göstermez.": "This alone does not show that one causes the other.",
  "Her nokta bir il. İki değerin birlikte değişmesi, birinin diğerine yol açtığını tek başına göstermez.": "Each dot is a province. Two values changing together does not by itself show that one causes the other.",
  "İller arasındaki fark çok büyük olduğu için eksen katlanarak artar.": "The axis is logarithmic because the provinces differ so much.",
  "Karşılaştırmak için farklı bir konu seçin.": "Choose a different topic to compare.",
  "Yağış": "Precipitation",
  "Ocak sıcaklığı": "January temperature",
  "Temmuz sıcaklığı": "July temperature",
  "Rakım": "Elevation",
  "Bölgeler": "Regions",
  "öne çıkmıyor": "not leading",
  "kayıt yok": "no records",
  "Kendi konunuzu oluşturun": "Create your own topic"
});
EN_RX.unshift([/^(.+) ↔ (.+)$/, m => cevirAd(m[1]) + ' ↔ ' + cevirAd(m[2])], [/^(\d+) kayıt$/, '$1 records'], [/^Öne çıkan (\d+) il$/, '$1 leading provinces'], [/^Kaydı olan (\d+) il$/, '$1 provinces with records'], [/^Diğer (\d+) il$/, 'Other $1 provinces'], [/^([\d.,]+) il$/, '$1 provinces']);
Object.assign(EN, {
  "Haritayı sabitle": "Lock the map",
  "Harita sabit": "Map locked",
  "Haritayı sabitle: kaymasın, yakınlaşmasın": "Lock the map so it doesn't move or zoom",
  "Harita sabit: kilidi açmak için dokunun": "Map locked: tap to unlock",
  "Harita sabitlendi. Yakınlaştırmak için + ve − düğmelerini kullanın.": "Map locked. Use the + and − buttons to zoom.",
  "Kilit açıldı. Haritayı sürükleyip yakınlaştırabilirsiniz.": "Unlocked. You can drag and zoom the map."
});
Object.assign(EN, {"Canlı yarışma bulut bağlantısı kurulunca açılacak. Şimdilik":"The live contest will open once the cloud connection is ready. For now, use the team contest in","bölümündeki takım yarışmasını kullanabilirsiniz.":"."});
Object.assign(EN, {"Açılmazsa yedek adres:":"If it does not open, use:"});
Object.assign(EN, {"Öğrenci misin?": "Are you a student?", "Yarışmaya katıl": "Join the contest", "6 haneli kod": "6-digit code", "Devam eden yarışma": "Ongoing contest", "▶ Devam et": "▶ Resume", "Odadan çıkar": "Remove from room", "Öğretmenin yarışmayı başlatmasını bekle.": "Wait for your teacher to start.", "Oda kapandı": "Room closed", "Katıldığın için teşekkürler!": "Thanks for joining!", "🗺️ Atlası aç": "🗺️ Open the atlas", "Öğrencilerden ad dışında bilgi alınmaz; takma ad kullanılması önerilir. Oda kapatılınca adlar ve cevaplar buluttan silinir.": "Only a name is collected; nicknames are recommended. Names and answers are deleted from the cloud when the room is closed."});
Object.assign(EN, {"Cihazınızı yatay çevirin": "Turn your device sideways", "Türkiye Atlası yatay ekranda çalışır. Çevirdiğinizde harita kendiliğinden açılır.": "Türkiye Atlas works in landscape. The map opens as soon as you turn your device.", "Ekranı yataya al": "Switch to landscape", "Ekran dönmüyorsa telefonunuzun ekran döndürme kilidini kapatın.": "If the screen does not turn, switch off your phone's rotation lock.",
  "Adın": "Your name", "Adını yaz": "Type your name", "Resmini seç": "Pick a picture", "Tahtadaki kod": "Code on the board", "Oda kodu": "Room code", "Değiştir": "Change", "Soyadını yazma. Takma ad da olabilir.": "Don't type your surname. A nickname is fine.", "Önce adını yaz.": "Type your name first.", "Tahtadaki 6 haneli kodu yaz.": "Type the 6-digit code on the board.", "Bu kodla açık oda yok. Kodu tahtadan kontrol et.": "No open room with this code. Check the code on the board.", "Cevabı gönder": "Send answer", "Gönderiliyor…": "Sending…",
  "Turuncu ili seçtin. Değiştirmek için başka ile dokun.": "You picked the orange province. Tap another one to change it.", "Haritada doğru ile dokun.": "Tap the correct province on the map.", "İller küçük geliyorsa iki parmağınla ya da + ile yakınlaştır.": "If provinces look small, zoom with two fingers or +.", "Senin cevabın:": "Your answer:", "Canlı yarışmaya katıl": "Join a live quiz", "Öğretmeninin verdiği 6 haneli kodla": "With the 6-digit code from your teacher", "Karekodu telefonunun kamerasıyla okut": "Scan the QR code with your phone camera", "Karekod okunmuyorsa:": "If the QR code does not scan:", "Öğrenciler bekleniyor…": "Waiting for students…", "Küçült": "Minimise", "Karekodu büyüt": "Enlarge the QR code", "Başlat": "Start"});
Object.assign(EN, {"Skorlar": "Scores", "Skor tablosu ve takım adları yalnızca bu tarayıcıda saklanır.": "The scoreboard and team names are kept only in this browser.", "Bu ayarlar yalnızca bu cihazdaki tarayıcıyı etkiler; başka öğretmenlerin ekranını değiştirmez.": "These settings affect only the browser on this device; they never change another teacher's screen.",
  "Haritada açtığınız sayfayı öğrencinin telefonunda açar. Karekodu tahtaya yansıtın, çalışma kâğıdına ya da panoya koyun; öğrenci kamerasıyla okutunca aynı harita karşısına gelir.": "Opens the map page you are viewing on a student's phone. Show the QR code on the board, or put it on a worksheet or a notice board; students scan it and see the same map."});
Object.assign(EN, {"Bu liste öne çıkan illeri gösteren genel bir bilgidir.": "This list shows the leading provinces as general information."});
Object.assign(EN, {"Sıra": "Rank", "Cevabın gönderildi": "Answer sent", "Sonuç birazdan açıklanacak.": "The result is coming up.", "Doğru cevap!": "Correct!", "Doğru, çok hızlısın!": "Correct, and so fast!", "Bu kez olmadı": "Not this time", "Süre doldu": "Time's up", "Böyle devam et.": "Keep it up.", "Haritada doğru yerine bak, bir dahakine bilirsin.": "Look at the right place on the map; you'll get it next time.", "Emin olmasan da bir il seçip göndermeyi dene.": "Even if unsure, pick a province and send it.",
  "doğru cevap": "correct answer", "hız": "speed", "puan": "points", "Senin cevabın": "Your answer", "Doğru cevap": "Correct answer", "Doğru iller": "Correct provinces", "doğru": "correct", "başarı": "success", "Cevapların": "Your answers", "Hepsini bildin!": "All correct!"});
Object.assign(EN, {"‹ Atlasa dön": "‹ Back to the atlas", "Yazdır / PDF": "Print / PDF", "Bir etkinlik türü seçin; her basışta sorular yeniden karışır.": "Pick an activity type; questions are reshuffled each time.", "Karekod sayfası": "QR code page"});
EN_RX.push([/^📱 Yarışma odası açık \((\d+)\) · Geri dön$/, m => `📱 Contest room open (${m[1]}) · Go back`]);
Object.assign(EN, {"tarafından hazırlanmıştır": "prepared this atlas", "Bulmaca": "Puzzles", "Silüet Avı": "Silhouette Hunt", "Ben Hangi İlim?": "Which Province Am I?", "Karışık Harfler": "Scrambled Letters", "Köprü İl": "Bridge Province", "Pusula": "Compass", "Hangisi Daha…": "Which Is More…", "İlçe Avı": "District Hunt",
  "Kaç farklı kâğıt?": "How many versions?", "Yeni sorular": "New questions", "Bu etkinlikte sabit": "Fixed for this activity", "Cevap anahtarı ekle": "Add answer key", "Sorular": "Questions", "Eşleştir ve oyna": "Match and play", "Kart sayısı": "Cards", "Çift sayısı": "Pairs",
  "Bir ilin ilçeleri": "Districts of a province", "Komşu iller": "Neighbouring provinces", "İl silüetleri": "Province silhouettes", "Yönergeli boyama": "Colour by instructions", "Yolculuk rotası": "Travel route", "Kelime avı": "Word search", "Kare bulmaca": "Crossword", "Şifre çözme": "Code breaking", "Labirent": "Maze", "Ürün sudokusu": "Product sudoku", "Çoktan seçmeli test": "Multiple choice", "Doğru – yanlış": "True or false", "Boşluk doldurma": "Fill in the blanks", "Sıralama": "Ordering", "Farklı olanı bul": "Odd one out", "Yön bulma": "Directions", "Grafik okuma": "Reading charts", "Lezzet eşleştirme": "Match the food", "Gezilecek yerler": "Places to visit", "Ülke ve başkent": "Countries and capitals", "Plaka tombalası": "Plate bingo", "Hafıza kartları": "Memory cards", "Sürpriz kitapçık": "Surprise booklet"});
function cevirAd(t) { const m = t.trim().match(EN_ON); return m ? m[1] + cevirParca(m[2]) : cevirParca(t.trim()); }
function cevirParca(t) { if (EN[t]) return EN[t]; for (const [r, y] of EN_RX) { if (!r.source.startsWith('^')) continue; const m = t.match(r); if (!m) continue; const s = typeof y === 'function' ? y(m) : t.replace(r, y); if (s !== t) return s; } return t; }
const EN_ON = /^((?:[\p{Extended_Pictographic}\u20E3]\uFE0F?\u200D?)+\s+)(.+)$/u;
function cevir(v) {
  const t = v.replace(/\s+/g, ' ').trim(); if (!t || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t)) return v;
  let r = EN[t];
  if (r === undefined) { const m = t.match(EN_ON); if (m && EN[m[2]]) r = m[1] + EN[m[2]]; else if (m) { const c = cevirParca(m[2]); if (c !== m[2]) r = m[1] + c; } }
  if (r === undefined) { const c = cevirParca(t); if (c !== t) r = c; }
  if (r === undefined) { let x = t; for (const [re, y] of EN_RX) if (!re.source.startsWith('^')) x = x.replace(re, y); if (x !== t) r = x; }
  if (r === undefined) return v;
  const bas = v.match(/^\s*/)[0], son = v.match(/\s*$/)[0]; return bas + r + son;
}
const EN_GORULDU = new WeakMap();
const EN_ATLA = '#kilavuz,#klvTur,#klvHos'; // kullanım kılavuzu Türkçe kalır
function cevirDugum(n) {
  if (n.nodeType === 3) { const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest(EN_ATLA))) return; const v = n.nodeValue; if (EN_GORULDU.get(n) === v) return; const y = cevir(v); if (y !== v) n.nodeValue = y; EN_GORULDU.set(n, n.nodeValue); return; }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName) || (n.closest && n.closest(EN_ATLA))) return;
  ['placeholder', 'title', 'aria-label'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v) { const y = cevir(v); if (y !== v) n.setAttribute(a, y); } });
  if (n.id === 'gIl' || n.id === 'gIlce' || n.id === 'gKoy') return;
  for (let c = n.firstChild; c; c = c.nextSibling) cevirDugum(c);
}
if (DIL.kod === 'en') {
  document.documentElement.lang = 'en';
  const tl = Number.prototype.toLocaleString; Number.prototype.toLocaleString = function (l, o) { return tl.call(this, l === 'tr-TR' ? 'en-US' : l, o); };
  const basla = () => {
    cevirDugum(document.body); document.title = 'Türkiye Atlas — Interactive Province and District Map';
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') cevirDugum(m.target); else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const y = cevir(v); if (y !== v) m.target.setAttribute(m.attributeName, y); } } else m.addedNodes.forEach(cevirDugum); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  };
  if (document.body) basla(); else document.addEventListener('DOMContentLoaded', basla);
}
Object.assign(EN, {"Sürüm": "Version", "🔄 Güncellemeyi denetle": "🔄 Check for updates", "🔄 Atlasın yeni sürümü indi": "🔄 A new version is ready", "Şimdi aç": "Open now", "Sonra": "Later"});
Object.assign(EN, {"Bulunduğu iller": "Provinces", "Bulunduğu il": "Province", "Başlıca il": "Main province", "Başlıca iller": "Main provinces", "Bir yer şekline dokunun; harita oraya yakınlaşır.": "Tap a landform; the map zooms to it.", "🇹🇷 Türkiye geneline dön ›": "🇹🇷 Back to all of Türkiye ›", "iline dön": "– back to province"});
Object.assign(EN, {"Mesafe": "Distance", "Mesafe ölç": "Measure distance", "Mesafe ölçme": "Measure distance", "Mesafe ölç: haritada iki ya da daha çok noktaya dokunun": "Measure distance: tap two or more points on the map", "Geri al": "Undo", "Son noktayı geri al": "Undo the last point", "Temizle": "Clear", "Bütün noktaları sil": "Remove all points", "Mesafe ölçmeyi kapat": "Close distance tool", "Haritada ilk noktaya dokunun. Küçük mavi noktalar şehir merkezleridir.": "Tap the first point on the map. The small blue dots are city centres.", "Şimdi ikinci noktaya dokunun.": "Now tap the second point.", "kuş uçuşu": "straight line", "toplam kuş uçuşu": "total straight line", "içinde bir nokta": "(a point inside)", "Türkiye dışında bir nokta": "A point outside Türkiye", "Yolu uzatmak için yeni noktalara dokunabilirsiniz.": "Tap more points to extend the route."});
Object.assign(EN, {"karayolu": "by road", "Karayolu uzaklığı yalnız il merkezleri arasında gösterilir.": "Road distance is shown only between province centres.", "Mavi sayılar karayolu uzaklığıdır.": "Blue numbers are road distances.", "Karayolları Genel Müdürlüğü il mesafe cetveli, 3 Mart 2026": "General Directorate of Highways distance table, 3 March 2026"});
EN_RX.push([/^karayolu ([\d.,]+ km)$/, 'by road $1']);
