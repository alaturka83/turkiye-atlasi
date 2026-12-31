#!/usr/bin/env python3
"""Kullanım kılavuzunun ekran görüntülerini ve data/kilavuz.js dosyasını üretir.
Kullanım:  python3 araclar/kilavuz_resim.py              (bütün bölümler)
           python3 araclar/kilavuz_resim.py mesafe basla  (yalnız bu bölümler; ötekilerin görüntüsü değişmez)
Gerekenler: pip install playwright pillow  ve  python3 -m playwright install chromium
- araclar/kilavuz_icerik.json dosyasındaki her bölümü gerçek uygulamada açar,
- ekran görüntüsünü img/kilavuz/<bölüm>.webp olarak kaydeder,
- her adımın ekrandaki yerini (yüzde olarak) ölçer ve data/kilavuz.js dosyasına yazar.
Arayüz değiştiğinde bu betiği çalıştırın, ardından: python3 araclar/surum.py"""
import functools, hashlib, http.server, io, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
from PIL import Image

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1400, 860
icerik = json.load(open(os.path.join(K, 'araclar', 'kilavuz_icerik.json'), encoding='utf8'))
os.makedirs(os.path.join(K, 'img', 'kilavuz'), exist_ok=True)

class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sunucu = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=K))
threading.Thread(target=sunucu.serve_forever, daemon=True).start()
ADRES = 'http://127.0.0.1:%d/index.html' % sunucu.server_address[1]

OLC = """(adimlar) => adimlar.map(a => {
  const S = Array.isArray(a.s) ? a.s : (a.s ? [a.s] : []); let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, var_ = false;
  S.forEach(s => { let E = [...document.querySelectorAll(s)]; if (a.m) E = E.filter(e => e.textContent.includes(a.m)); const e = E.find(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }); if (!e) return;
    let r = e.getBoundingClientRect(); r = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    for (let u = e.parentElement; u && u !== document.body; u = u.parentElement) { const o = getComputedStyle(u).overflowY; if (/auto|scroll|hidden/.test(o)) { const q = u.getBoundingClientRect(); r.left = Math.max(r.left, q.left); r.top = Math.max(r.top, q.top); r.right = Math.min(r.right, q.right); r.bottom = Math.min(r.bottom, q.bottom); } }
    if (r.right - r.left < 2 || r.bottom - r.top < 2) return; x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom); var_ = true; });
  if (!var_) return null;
  const vw = innerWidth, vh = innerHeight; x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(vw, x2); y2 = Math.min(vh, y2);
  if (x2 - x1 < 2 || y2 - y1 < 2) return null;
  const y = v => Math.round(v * 10000) / 100;
  return [y(x1 / vw), y(y1 / vh), y((x2 - x1) / vw), y((y2 - y1) / vh)];
})"""

secili, hatalar = set(sys.argv[1:]), []
_e = open(os.path.join(K, 'data', 'kilavuz.js'), encoding='utf8').read()
ESKI = {b['k']: b for b in json.loads(_e[_e.index('{'):_e.rindex('}') + 1])['bolumler']}
with sync_playwright() as p:
    br = p.chromium.launch()
    for b in icerik['bolumler']:
        if b.get('ozel'): continue
        if secili and b['k'] not in secili and 'resim' in ESKI.get(b['k'], {}):
            e = ESKI[b['k']]; b['boy'], b['resim'] = e['boy'], e['resim']
            for a, x in zip(b['adim'], e['adim']): a['kutu'] = x.get('kutu')
            continue
        bw, bh = b.get('boy', [W, H])
        pg = br.new_page(viewport={'width': bw, 'height': bh}, device_scale_factor=1.5)
        pg.add_init_script("try{localStorage.setItem('tatlas_hafif_sor','1');localStorage.setItem('tatlas_kilavuz_gordu','1')}catch(e){}")
        pg.on('pageerror', lambda e, k=b['k']: hatalar.append(k + ': ' + str(e)))
        pg.goto(ADRES + ('#' + b['h'] if b.get('h') else ''))
        pg.wait_for_timeout(b.get('bekle', 2200))
        pg.mouse.move(bw - 2, bh - 2)
        if b.get('kur'): pg.evaluate(b['kur']); pg.wait_for_timeout(1200)
        kutu = pg.evaluate(OLC, b['adim'])
        for a, k in zip(b['adim'], kutu):
            a['kutu'] = k
            if k is None: print('  ! bulunamadı:', b['k'], '→', a['b'])
        png = pg.screenshot()
        dosya = os.path.join(K, 'img', 'kilavuz', b['k'] + '.webp')
        Image.open(io.BytesIO(png)).convert('RGB').save(dosya, 'WEBP', quality=74, method=6)
        b['boy'] = [bw, bh]
        b['resim'] = 'img/kilavuz/%s.webp?v=%s' % (b['k'], hashlib.md5(open(dosya, 'rb').read()).hexdigest()[:8])
        print('✓', b['k'], os.path.getsize(dosya) // 1024, 'KB')
        pg.close()
    br.close()
sunucu.shutdown()

veri = {'boyut': [W, H], 'bolumler': icerik['bolumler']}
with open(os.path.join(K, 'data', 'kilavuz.js'), 'w', encoding='utf8') as f:
    f.write('/* Kullanım kılavuzu verisi. Bu dosya araclar/kilavuz_resim.py ile üretilir; metni araclar/kilavuz_icerik.json dosyasında değiştirin. */\n')
    f.write('window.KILAVUZ=' + json.dumps(veri, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('data/kilavuz.js yazıldı.', ('Sayfa hataları: ' + '; '.join(hatalar)) if hatalar else '')
