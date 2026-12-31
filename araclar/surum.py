#!/usr/bin/env python3
"""Sürüm numaralarını otomatik günceller.
Kullanım:  python3 araclar/surum.py   (proje klasöründe ya da herhangi bir yerden)
- index.html'deki her css/js bağlantısına dosya içeriğinin kısa özetini (?v=…) yazar,
- gerektiğinde yüklenen dosyaların sürümlerini window.SURUM içine koyar,
- sw.js (çevrimdışı önbellek) listesini ve sürümünü yeniler.
Bir dosyayı değiştirdikten sonra bu betiği çalıştırmak yeterlidir; tarayıcılar yeni dosyayı alır."""
import hashlib, json, os, re
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
oz = lambda f: hashlib.md5(open(os.path.join(K, f), 'rb').read()).hexdigest()[:8]
p = os.path.join(K, 'index.html'); s = open(p, encoding='utf8').read()
bag = re.findall(r'(?:src|href)="((?:css|js|data)/[^"?]+)\?v=[^"]*"', s)
for f in bag: s = re.sub(r'((?:src|href)="' + re.escape(f) + r')\?v=[^"]*"', r'\1?v=' + oz(f) + '"', s)
TEMBEL = ['js/lib/bulut.js', 'data/ses.js', 'data/fiziki.js', 'data/fiziki_resim.js', 'data/koy.js', 'data/fiziki_renk.webp', 'data/fiziki_gri.webp']
SUR = {f: oz(f) for f in TEMBEL if os.path.exists(os.path.join(K, f))}
s = re.sub(r'<script>window\.SURUM=.*?;</script>', '<script>window.SURUM=' + json.dumps(SUR, separators=(',', ':')) + ';</script>', s)
open(p, 'w', encoding='utf8').write(s)
# çevrimdışı önbellek: açılışta gerekenler + sesler + fiziki harita (köy verisi ve baskı görseli kullanılınca eklenir)
on = [f + '?v=' + oz(f) for f in bag] + [f + '?v=' + SUR[f] for f in ['data/ses.js', 'data/fiziki.js', 'data/fiziki_renk.webp', 'data/fiziki_gri.webp'] if f in SUR]
on += [f for f in ['img/ikon.svg', 'img/ikon-192.png', 'img/ikon-512.png'] if os.path.exists(os.path.join(K, f))]
genel = hashlib.md5(''.join(sorted(on)).encode() + open(p, 'rb').read()).hexdigest()[:10]
sw = open(os.path.join(K, 'araclar', 'sw.sablon.js'), encoding='utf8').read()
sw = sw.replace("'SURUM_YER'", repr(genel)).replace(' /*LISTE*/', ''.join(", '" + f + "'" for f in on))
sw = sw.replace('Bu dosya araclar/surum.py ile güncellenir.', 'Bu dosya araclar/surum.py ile üretilir; elle değiştirmeyin (şablon: araclar/sw.sablon.js).')
open(os.path.join(K, 'sw.js'), 'w', encoding='utf8').write(sw)
print('güncellendi:', len(bag), 'bağlantı, önbellek', genel)
