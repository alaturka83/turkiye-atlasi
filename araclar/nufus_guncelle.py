#!/usr/bin/env python3
"""TÜİK nüfus verisiyle haritayı tek komutla günceller.

Kullanım:
    python3 araclar/nufus_guncelle.py TUIK_DOSYASI.xlsx --yil 2026
    python3 araclar/nufus_guncelle.py TUIK_DOSYASI.csv  --yil 2026 --dene   (yalnızca dener, dosyaya yazmaz)

Dosya biçimi (TÜİK'ten indirilen tablo ya da elle hazırlanmış tablo):
  - İl düzeyi:   İl adı | Nüfus           (ör. "Adana | 2.270.298")
  - İlçe düzeyi: İl adı | İlçe adı | Nüfus (ör. "Adana | Seyhan | 790.000")
  Başlık satırları, boş satırlar ve "Toplam / Türkiye" satırları kendiliğinden atlanır.
  Sayılar 2.270.298, 2270298 ya da 2 270 298 biçiminde olabilir. CSV'de ayırıcı ; , ya da sekme olabilir.

Ne yapar:
  1. data/geo.js içindeki il (ve varsa ilçe) nüfuslarını yeniler,
  2. data/zaman.js içindeki "Nüfusun değişimi" serisine yeni yılı ekler (aynı yıl varsa üzerine yazar),
  3. bulunamayan il/ilçe adlarını listeler,
  4. araclar/surum.py'yi çalıştırarak sürüm numaralarını günceller.
  5. ekranda görünen nüfus yılını (ör. "Nüfus (2025)") yeni yıl yapar.
Köy ve mahalle nüfusları (data/koy.js) bu betikle değişmez.
"""
import argparse, csv, io, json, os, re, subprocess, sys

K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = str.maketrans('çğıöşüâîûÇĞİÖŞÜÂÎÛ', 'cgiosuaiuCGIOSUAIU')
def norm(s): return re.sub(r'[^a-z0-9]', '', str(s).replace('İ', 'i').replace('I', 'ı').lower().translate(TR))
ESDEGER = {'afyon': 'afyonkarahisar', 'icel': 'mersin', 'kmaras': 'kahramanmaras', 'maras': 'kahramanmaras', 'urfa': 'sanliurfa', 'antep': 'gaziantep', 'hakkari': 'hakkari'}

def sayi(s):
    s = str(s).strip().replace(' ', '').replace(' ', '')
    if not s: return None
    if re.fullmatch(r'\d{1,3}([.,]\d{3})+', s): s = re.sub(r'[.,]', '', s)
    try: return int(float(s.replace(',', '.')))
    except ValueError: return None

def satirlar(yol):
    if yol.lower().endswith(('.xlsx', '.xlsm')):
        import openpyxl
        wb = openpyxl.load_workbook(yol, read_only=True, data_only=True)
        for ws in wb.worksheets:
            for r in ws.iter_rows(values_only=True):
                yield [('' if v is None else str(v)) for v in r]
        return
    ham = open(yol, 'rb').read()
    for kod in ('utf-8-sig', 'cp1254', 'latin-1'):
        try: metin = ham.decode(kod); break
        except UnicodeDecodeError: continue
    ayr = max([';', '\t', ',', '|'], key=lambda a: metin.count(a))
    yield from csv.reader(io.StringIO(metin), delimiter=ayr)

def js_oku(yol, ad):
    s = open(yol, encoding='utf8').read()
    m = re.search(r'window\.' + ad + r'=(\{.*?\});\n', s, re.S)
    return s, m, json.loads(m.group(1))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('dosya'); ap.add_argument('--yil', type=int, required=True); ap.add_argument('--dene', action='store_true')
    a = ap.parse_args()
    gs, gm, G = js_oku(os.path.join(K, 'data', 'geo.js'), 'GEO')
    IL = {norm(x['a']): x for x in G['il']}
    ILCE = {(x['p'], norm(x['a'])): x for x in G['ilce']}
    il_yeni, ilce_yeni, bulunamayan = {}, {}, []
    for r in satirlar(a.dosya):
        h = [c.strip() for c in r if str(c).strip()]
        if len(h) < 2: continue
        n = sayi(h[-1])
        if n is None or n < 100: continue
        adlar = [x for x in h[:-1] if sayi(x) is None]
        if not adlar or norm(adlar[0]) in ('toplam', 'turkiye', 'total'): continue
        k = norm(adlar[0]); k = ESDEGER.get(k, k)
        il = IL.get(k)
        if not il: bulunamayan.append(' / '.join(adlar)); continue
        if len(adlar) >= 2 and norm(adlar[1]) not in ('merkez', 'toplam', 'iltoplami'):
            z = ILCE.get((il['p'], norm(adlar[1])))
            if z: ilce_yeni[(il['p'], z['a'])] = n
            else: bulunamayan.append(' / '.join(adlar))
        elif len(adlar) == 1 or norm(adlar[1]) in ('toplam', 'iltoplami'):
            il_yeni[il['p']] = n
    # ilçe verisi varsa il toplamlarını ilçelerden hesapla (il satırı yoksa)
    if ilce_yeni:
        for p in {p for p, _ in ilce_yeni}:
            if p not in il_yeni:
                il_yeni[p] = sum(ilce_yeni.get((p, z['a']), z.get('nf') or 0) for z in G['ilce'] if z['p'] == p)
    print(f'{len(il_yeni)} il, {len(ilce_yeni)} ilçe nüfusu okundu.')
    if bulunamayan: print('Eşleşmeyen satırlar (adları kontrol edin):\n  - ' + '\n  - '.join(bulunamayan[:40]))
    if len(il_yeni) < 81: print(f'UYARI: 81 ilin {81 - len(il_yeni)} tanesi dosyada yok; onların nüfusu değişmeyecek.')
    toplam = sum(il_yeni.values())
    print(f'Okunan illerin toplam nüfusu: {toplam:,}'.replace(',', '.'))
    if a.dene: print('Deneme bitti, dosyalar değiştirilmedi.'); return
    for x in G['il']:
        if x['p'] in il_yeni: x['nf'] = il_yeni[x['p']]
    for x in G['ilce']:
        if (x['p'], x['a']) in ilce_yeni: x['nf'] = ilce_yeni[(x['p'], x['a'])]
    open(os.path.join(K, 'data', 'geo.js'), 'w', encoding='utf8').write(gs[:gm.start(1)] + json.dumps(G, ensure_ascii=False, separators=(',', ':')) + gs[gm.end(1):])
    zs, zm, Z = js_oku(os.path.join(K, 'data', 'zaman.js'), 'NUFUS_TARIH')
    if a.yil in Z['yil']: j = Z['yil'].index(a.yil)
    else:
        Z['yil'].append(a.yil); j = len(Z['yil']) - 1
        for p in Z['il']: Z['il'][p].append(None)
    for x in G['il']: Z['il'][str(x['p'])][j] = x['nf']
    yeni = zs[:zm.start(1)] + json.dumps(Z, ensure_ascii=False, separators=(',', ':')) + zs[zm.end(1):]
    if max(Z['yil']) == a.yil: yeni = re.sub(r'window\.NUFUS_YIL=\d+;', f'window.NUFUS_YIL={a.yil};', yeni)
    open(os.path.join(K, 'data', 'zaman.js'), 'w', encoding='utf8').write(yeni)
    print('data/geo.js ve data/zaman.js güncellendi; ekrandaki nüfus yılı da ' + str(max(Z['yil'])) + ' oldu.')
    subprocess.run([sys.executable, os.path.join(K, 'araclar', 'surum.py')])

if __name__ == '__main__': main()
