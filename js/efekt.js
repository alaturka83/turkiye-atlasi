/* ================= SES EFEKTLERİ VE SİMÜLASYONLAR =================
   Gerçek kayıtlar data/ses.js içindedir (kaynaklar: araclar/sesler/KAYNAKLAR.md) ve açılıştan hemen sonra yüklenir.
   Yalnızca yakınlaştırma hışırtısı tarayıcıda üretilir. Öğretmen › Ayarlar'dan kapatılabilir, düzeyi ayarlanabilir. */
Object.assign(SFX, {
  duzey: 1, buf: {}, say: {}, _yuk: null, _doga: null, _ana: null,
  yukle() {
    if (this._yuk) return this._yuk;
    const coz = async () => {
      // OfflineAudioContext: kullanıcı dokunmadan da ses çözebilir, ilk dokunuşta ses hazır olur
      const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O || !window.SES_VERI) return;
      const c = new O(1, 1, 44100);
      await Promise.all(Object.entries(SES_VERI).map(([ad, b]) => new Promise(bit => {
        const h = atob(b), u = new Uint8Array(h.length); for (let i = 0; i < h.length; i++) u[i] = h.charCodeAt(i);
        try { const v = c.decodeAudioData(u.buffer, x => { this.buf[ad] = x; bit(); }, () => bit()); if (v && v.catch) v.catch(() => bit()); } catch (e) { bit(); }
      })));
      window.SES_VERI = null; // çözülen kayıtlar bellekte; metin hâline gerek yok
    };
    this._yuk = new Promise((ok, hata) => { const s = document.createElement('script'); s.src = fizSurum('data/ses.js'); s.onload = ok; s.onerror = hata; document.head.appendChild(s); }).then(coz).catch(() => { this._yuk = null; });
    return this._yuk;
  },
  ana() { const c = this.ac(); if (!c) return null; if (!this._ana) { const g = c.createGain(), k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 4; k.attack.value = .004; k.release.value = .2; g.connect(k); k.connect(c.destination); this._ana = g; } this._ana.gain.value = this.duzey; return this._ana; },
  // kayıt çal: v ses düzeyi, w gecikme (sn), r hız/perde, doga: önceki doğa sesi yumuşakça kesilir
  cal(ad, o = {}) {
    if (!this.on) return;
    const n = performance.now();
    if (!this.buf[ad] && !this.buf[ad + 1]) { this.yukle().then(() => { if ((this.buf[ad] || this.buf[ad + 1]) && performance.now() - n < 600) this.cal(ad, o); }); return; }
    let b = this.buf[ad];
    if (!b) { const k = this.say[ad] = (this.say[ad] || 0) + 1; b = this.buf[ad + ((k - 1) % (this.buf[ad + 3] ? 3 : 2) + 1)]; } // çeşitler sırayla: hep aynı ses çıkmaz
    const a = this.ana(), c = this.ctx; if (!a || !b) return;
    const s = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime + (o.w || 0);
    s.buffer = b; s.playbackRate.value = o.r || 1; g.gain.value = o.v === undefined ? 1 : o.v; s.connect(g); g.connect(a); s.start(t0);
    if (o.doga) { this.dogaKes(); this._doga = { s, g }; s.onended = () => { if (this._doga && this._doga.s === s) this._doga = null; }; }
  },
  dogaKes() { const d = this._doga; if (!d) return; this._doga = null; const t = this.ctx.currentTime; d.g.gain.setTargetAtTime(0, t, .08); d.s.stop(t + .45); },
  sus() { if (this.ctx) this.dogaKes(); if (this._ton) this.tonBitir(); },
  // oyun ve arayüz
  ok() { this.cal('ok'); }, seri() { this.cal('seri'); }, bad() { this.cal('bad'); }, tik() { this.cal('tik'); },
  ipucu() { this.cal('ipucu'); }, bitti() { this.cal('bitti'); }, basla() { this.cal('basla'); },
  klak() { this.cal('klak'); }, sayfa() { this.cal('sayfa'); }, pop() { this.cal('pop'); }, cinlama() { this.cal('cinlama'); },
  // haritada il / ilçe / köy seçimi: masaya konan ahşap parça (il tok, köy küçük ve hafif)
  klik(tur) { this.cal(tur === 'il' || tur === 'koy' ? tur : 'ilce', { r: .97 + Math.random() * .06 }); },
  // doğa
  ruzgar() { this.cal('ruzgar', { doga: 1 }); }, damla() { this.cal('damla', { doga: 1 }); }, akarsu() { this.cal('akarsu', { doga: 1 }); }, dalga() { this.cal('dalga', { doga: 1 }); },
  ova() { this.cal('ova', { doga: 1 }); }, plato() { this.cal('plato', { doga: 1 }); }, deprem() { this.cal('deprem', { doga: 1 }); },
  // yakınlaşma / uzaklaşma: süzgeçli hışırtı (vuuş)
  _gb: null,
  gurultuBuf() { const c = this.ac(); if (!c) return null; if (!this._gb) { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this._gb = b; } return this._gb; },
  g(d, o = {}) {
    if (!this.on) return; const c = this.ac(), b = this.gurultuBuf(); if (!c || !b) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + (o.w || 0);
    s.buffer = b; s.loop = true; f.type = o.tip || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f1 || 800, t0); if (o.fm) f.frequency.linearRampToValueAtTime(o.fm, t0 + d * .5); f.frequency.linearRampToValueAtTime(o.f2 || o.f1 || 800, t0 + d);
    const v = o.v || .1, a = o.a || .05; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.linearRampToValueAtTime(v * .8, t0 + d * .7); g.gain.exponentialRampToValueAtTime(.0005, t0 + d);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0); s.stop(t0 + d + .05);
  },
  _zt: 0,
  zum(icer) { if (!this.duzey) return; const n = performance.now(); if (n - this._zt < 350) return; this._zt = n; this.g(.45, { tip: 'lowpass', f1: icer ? 300 : 1200, f2: icer ? 1200 : 300, q: .7, v: .035 * this.duzey, a: .15 }); },
  // yükselti kesiti: yükseldikçe incelen arp telleri (beş sesli dizi)
  _ton: null,
  tonBasla() { if (this.on && !this._ton) this._ton = { n: -1, t: 0 }; },
  tonAyar(f) {
    const T = this._ton; if (!T) return;
    const D = [0, 2, 4, 7, 9], k = Math.max(0, Math.min(14, Math.round((f - 150) / 750 * 14))), n = performance.now();
    if (k === T.n || n - T.t < 85) return; T.n = k; T.t = n;
    const m = 55 + 12 * Math.floor(k / 5) + D[k % 5], [ad, m0] = m < 60 ? ['arp_g3', 55] : m < 69 ? ['arp_e4', 64] : ['arp_c5', 72];
    this.cal(ad, { r: Math.pow(2, (m - m0) / 12), v: .85 });
  },
  tonBitir() { this._ton = null; }
});
try { const d = parseFloat(localStorage.getItem('tatlas_duzey')); if (d >= 0 && d <= 1) SFX.duzey = d; } catch (e) { }
function sesDuzey(v, dene) { SFX.duzey = Math.max(0, Math.min(1, +v / 100)); try { localStorage.setItem('tatlas_duzey', SFX.duzey); } catch (e) { } if (dene) SFX.klik('il'); }
setTimeout(() => { if (SFX.on) SFX.yukle(); }, 400);
const az = () => HAFIF || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function sarsinti(ms = 1400) { if (az()) return; const m = $('#mapbox'); m.classList.remove('sars'); void m.offsetWidth; m.style.setProperty('--sure', ms + 'ms'); m.classList.add('sars'); setTimeout(() => m.classList.remove('sars'), ms); }
/* fiziki haritada yer şekline dokununca türüne göre ses (fay hattında deprem simülasyonu) */
function fizSes(kat) {
  if (!SFX.on) return;
  ({ dag: () => SFX.ruzgar(), zirve: () => SFX.ruzgar(), gol: () => SFX.damla(), nehir: () => SFX.akarsu(), kiyi: () => SFX.dalga(), ova: () => SFX.ova(), plato: () => SFX.plato(), fay: () => { SFX.deprem(); sarsinti(); toast('🌍 Deprem simülasyonu: fay hattı boyunca biriken enerji aniden boşalınca yer sarsılır.'); } }[kat] || (() => { }))();
}
function sesAyarDegis() { sesDegis(); panel(); if (typeof SN !== "undefined" && SN.acik) sunumBarCiz(); }
