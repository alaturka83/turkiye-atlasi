#!/usr/bin/env node
/* Veri doğrulama kontrol listesi üretir: araclar/dogrulama_listesi.html
   Kullanım: node araclar/kontrol_listesi.js   (sonra dosyayı tarayıcıda açıp yazdırın)
   Bir coğrafya öğretmeninin işaretleyip not alması için hazırlanmıştır. */
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..');
global.window = {};
const yukle = f => new Function('window', fs.readFileSync(path.join(K, f), 'utf8').replace(/^const (\w+)\s*=/gm, 'window.$1 =').replace(/^const (\w+)=/gm, 'window.$1='))(window);
['data/geo.js', 'data/icerik.js', 'data/tema.js', 'data/fiziki.js', 'data/zaman.js', 'data/komsu.js'].forEach(yukle);
const IL = {}; window.GEO.il.forEach(x => IL[x.p] = x.a);
const ad = L => (L || []).map(p => IL[p] || p).join(', ');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const URUN = window.URUNLER.concat(window.TEMA.urun || []);
const SUPHE = new Set(['marul', 'bamya', 'yulaf']);
const kutu = '<td class="k">☐ doğru<br>☐ yanlış</td><td class="n"></td>';
let h = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Türkiye Atlası — veri doğrulama kontrol listesi</title><style>
@page{size:A4;margin:12mm}body{font-family:Segoe UI,Arial,sans-serif;font-size:11px;color:#111}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px;border-bottom:2px solid #111;padding-bottom:3px;break-after:avoid}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #bbb;padding:3px 5px;vertical-align:top;text-align:left}th{background:#f1f5f9}tr{break-inside:avoid}td.k{width:62px;white-space:nowrap}td.n{width:28%}.s{background:#fff7ed}.u{color:#9a3412;font-weight:700}p{margin:2px 0 8px}
</style></head><body><h1>Türkiye Atlası — veri doğrulama kontrol listesi</h1>
<p>Bu liste haritadaki bilgilerin bir öğretmen ya da uzman tarafından kontrol edilmesi için hazırlanmıştır. Her satırı işaretleyin; yanlışsa doğrusunu ve kaynağını "Not" sütununa yazın. <span class="u">Turuncu satırlar</span> kaynakla doğrulanamamış ya da şüpheli verilerdir; önce onlara bakın.</p>
<p>Üretilme tarihi: ${new Date().toLocaleDateString('tr-TR')}</p>`;
h += `<h2>1. Tarım, sanayi ve el sanatları ürünleri (${URUN.length})</h2><p>"Öne çıkan iller" sırası: ilk il en çok üreten ildir (TÜİK Bitkisel/Hayvansal Üretim İstatistikleri ile karşılaştırın).</p><table><tr><th>Ürün</th><th>Kategori</th><th>Öne çıkan iller (sırasıyla)</th><th>Kontrol</th><th>Not</th></tr>`;
URUN.sort((a, b) => (SUPHE.has(b.id) - SUPHE.has(a.id)) || (TARIM(a) - TARIM(b)) || a.kat.localeCompare(b.kat, 'tr')).forEach(u => h += `<tr class="${SUPHE.has(u.id) || ['Sanayi', 'El sanatları'].includes(u.kat) ? 's' : ''}"><td><b>${esc(u.ad)}</b></td><td>${esc(u.kat)}</td><td>${esc(ad(u.il))}</td>${kutu}</tr>`);
function TARIM(u) { return ['Sanayi', 'El sanatları'].includes(u.kat) ? 1 : 0; }
h += '</table>';
const F = window.FIZ, GOLT = { tektonik: 'Tektonik', volkanik: 'Volkanik', karstik: 'Karstik', set: 'Set', baraj: 'Baraj', lagun: 'Lagün', 'alüvyal': 'Alüvyal set' };
h += `<h2>2. Yer şekilleri: konumu ve bulunduğu iller</h2><p>Her yer şeklinin haritadaki konumu ve bağlı olduğu iller genel bilgiye dayanır. Haritada yerini de kontrol edin (uygulamada Fiziki Harita › ilgili katman).</p><table><tr><th>Tür</th><th>Ad</th><th>İller</th><th>Ek bilgi</th><th>Kontrol</th><th>Not</th></tr>`;
[['dag', 'Sıradağ'], ['zirve', 'Zirve'], ['ova', 'Ova'], ['plato', 'Plato'], ['gol', 'Göl'], ['kiyi', 'Kıyı şekli'], ['fay', 'Fay hattı']].forEach(([k, t]) => (F[k] || []).forEach(o => h += `<tr class="${k === 'gol' ? 's' : ''}"><td>${t}</td><td><b>${esc(o.ad)}</b></td><td>${esc(ad(o.il))}</td><td>${o.h ? o.h.toLocaleString('tr-TR') + ' m' : ''}${k === 'gol' ? 'Oluşum: ' + esc(o.t) : k === 'kiyi' ? esc(o.t) : ''}</td>${kutu}</tr>`));
h += '</table>';
h += `<h2>3. İklim verileri (MGM, il merkezi istasyonları)</h2><p>Kaynak: MGM Resmî İklim İstatistikleri. Turuncu satırlar ölçüm dönemi kısa ya da değerleri beklenenden farklı olanlardır.</p><table><tr><th>İl</th><th>Ölçüm dönemi</th><th>Ocak °C</th><th>Temmuz °C</th><th>Yıllık yağış (mm)</th><th>Kontrol</th><th>Not</th></tr>`;
Object.entries(window.IKLIM).sort((a, b) => IL[a[0]].localeCompare(IL[b[0]], 'tr')).forEach(([p, o]) => { const bas = +o.d.slice(0, 4), sup = bas > 1995 || (IL[p] === 'Muğla'); h += `<tr class="${sup ? 's' : ''}"><td><b>${IL[p]}</b></td><td>${o.d}</td><td>${o.t[0]}</td><td>${o.t[6]}</td><td>${Math.round(o.y.reduce((a, b) => a + b, 0))}</td>${kutu}</tr>`; });
h += '</table>';
h += `<h2>4. Komşu ülkeler ve sınır uzunlukları</h2><p>Kaynaklara göre birkaç km fark olabilir; ders kitabında kullanılan değerle karşılaştırın.</p><table><tr><th>Ülke</th><th>Başkent</th><th>Sınır (km)</th><th>Sınır illeri</th><th>Kontrol</th><th>Not</th></tr>`;
window.KOMSU.sinir.forEach(s => h += `<tr class="${['İran', 'Ermenistan', 'Bulgaristan', 'Azerbaycan (Nahçıvan)'].includes(s[0]) ? 's' : ''}"><td><b>${s[0]}</b></td><td>${s[1]}</td><td>${s[2]}</td><td>${ad(s[4])}</td>${kutu}</tr>`);
h += '</table>';
const T = window.NUFUS_TARIH;
h += `<h2>5. Nüfus geçmişi</h2><p>${T.yil.join(', ')} yılları. 1945–2000 genel nüfus sayımları ve 2007 ADNKS (statoids.com derlemesi, TÜİK kaynaklı); 1965 değerleri yuvarlanmıştır. Türkiye toplamlarını TÜİK yayınlarıyla karşılaştırın.</p><table><tr><th>Yıl</th><th>Toplam (81 il)</th><th>Kontrol</th><th>Not</th></tr>`;
T.yil.forEach((y, i) => h += `<tr><td>${y}</td><td>${Object.values(T.il).reduce((a, d) => a + (d[i] || 0), 0).toLocaleString('tr-TR')}</td>${kutu}</tr>`);
h += '</table></body></html>';
fs.writeFileSync(path.join(__dirname, 'dogrulama_listesi.html'), h);
console.log('araclar/dogrulama_listesi.html yazıldı.');
