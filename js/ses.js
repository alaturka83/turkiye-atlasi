/* ================= SESLİ OKUMA (tarayıcının kendi sesi, internet gerekmez) ================= */
const SES = { var: 'speechSynthesis' in window, oku: false, ses: null };
try { SES.oku = localStorage.getItem('tatlas_oku') === '1'; } catch (e) { }
function sesSec() {
  if (!SES.var) return null;
  const dil = (DIL.kod === "en") ? 'en' : 'tr';
  const V = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(dil));
  // en doğal ses önce: çevrimiçi/sinirsel sesler, sonra Apple'ın geliştirilmiş sesleri, sonra Google, en son diğerleri
  const puan = v => /natural|neural/i.test(v.name) ? 5 : /premium|enhanced|geliştirilmiş/i.test(v.name) ? 4 : /google/i.test(v.name) ? 3 : /siri|yelda|emel|ahmet/i.test(v.name) ? 2 : 1;
  return V.sort((a, b) => puan(b) - puan(a))[0] || null;
}
if (SES.var) speechSynthesis.onvoiceschanged = () => { SES.ses = sesSec(); };
function seslendir(metin) {
  if (!SES.var || !metin) return false;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(metin).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    const v = SES.ses || (SES.ses = sesSec()); if (v) u.voice = v;
    u.lang = (DIL.kod === "en") ? 'en-US' : 'tr-TR'; u.rate = .92;
    speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
}
function sesYok() { return !SES.var || !speechSynthesis.getVoices().some(v => v.lang && v.lang.toLowerCase().startsWith((DIL.kod === "en") ? 'en' : 'tr')); }
const sesDugme = (metin, ad) => SES.var ? `<button class="tb sesd" onclick="seslendir(${esc(JSON.stringify(metin))})" title="Sesli oku" aria-label="${esc(ad || 'Sesli oku')}">🔊</button>` : '';
function okumaDegis() { SES.oku = !SES.oku; try { localStorage.setItem('tatlas_oku', SES.oku ? '1' : '0'); } catch (e) { } if (SES.oku) { if (sesYok()) toast('Bu cihazda Türkçe ses bulunamadı; okuma yapılamayabilir.'); else seslendir('Sesli okuma açık'); } panel(); }
