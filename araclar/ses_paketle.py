#!/usr/bin/env python3
"""araclar/sesler/ klasöründeki kayıtları data/ses.js dosyasına paketler.
Kullanım:  python3 araclar/ses_paketle.py   ardından   python3 araclar/surum.py
Bir sesi değiştirmek için aynı adla (.mp3 ya da .wav) yeni kaydı klasöre koyun.
Sonu rakamla biten adlar (il1, il2, il3) aynı sesin çeşitleridir; uygulama bunları sırayla çalar."""
import base64, json, os
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(K, 'araclar', 'sesler')
V = {os.path.splitext(f)[0]: base64.b64encode(open(os.path.join(D, f), 'rb').read()).decode() for f in sorted(os.listdir(D)) if f.endswith(('.mp3', '.wav'))}
p = os.path.join(K, 'data', 'ses.js')
open(p, 'w', encoding='utf8').write('/* Ses kayıtları. araclar/ses_paketle.py ile üretilir; kaynaklar: araclar/sesler/KAYNAKLAR.md */\nwindow.SES_VERI=' + json.dumps(V, separators=(',', ':')) + ';\n')
print(len(V), 'ses,', os.path.getsize(p) // 1024, 'KB')
