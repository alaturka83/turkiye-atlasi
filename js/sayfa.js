/* ================= YAZDIRILACAK SAYFALAR (çalışma kâğıdı, karekod sayfası, kılavuz) =================
   Sayfa sitenin içinde açılır; açılır pencere kullanılmaz, bu yüzden tarayıcı engeline takılmaz. */
function sayfaAc(html, ad, yeni) { // yeni: aynı sayfayı başka sorularla yeniden üreten işlev
  if (window.AtlasAndroid) { const w = window.open('', '_blank'); w.document.open(); w.document.write(html); w.document.close(); return; } // uygulamanın kendi sayfa ekranı
  sayfaKapat();
  const D = new DOMParser().parseFromString(html, 'text/html'); D.querySelectorAll('script,.bar').forEach(e => e.remove());
  let css = [...D.querySelectorAll('style')].map(s => s.textContent).join('\n'); const kagit = (css.match(/@page\s*\{[^}]*\}/) || ['@page{size:A4;margin:12mm}'])[0];
  css = css.replace(/@page\s*\{[^}]*\}/g, '').replace(/(^|[\s,{}])body(?=\s*\{)/g, '$1.govde');
  const k = document.createElement('div'); k.id = 'sayfa'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', ad);
  k.innerHTML = `<style>${kagit}</style><div class="syust"><button class="btn alt" id="syK" onclick="sayfaKapat()">‹ Atlasa dön</button><b>${esc(ad)}</b>${yeni ? '<button class="btn alt" id="syY">🔁 Yeni sorular</button>' : ''}<button class="btn red" onclick="sayfaYazdir()">🖨️ Yazdır / PDF</button></div><div class="syic"><div class="syk"></div></div>`;
  document.body.appendChild(k); document.body.classList.add('sayfali'); document.documentElement.classList.add('sayfali');
  const g = k.querySelector('.syk').attachShadow({ mode: 'open' });
  g.innerHTML = `<style>${css}\n@media screen{.govde{min-height:100%;padding:1px 0 20px}}</style><div class="govde">${D.body.innerHTML}</div>`;
  // Safari (iPhone, iPad) yazdırırken "columns" düzenini tek sütuna indirir; aynı görünüm ızgarayla kurulur
  if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent)) g.querySelectorAll('ol,ul,div').forEach(e => {
    const c = parseInt(getComputedStyle(e).columnCount), n = e.children.length; if (!(c > 1) || n < 2) return;
    const ara = getComputedStyle(e).columnGap; e.style.cssText += `;columns:auto;display:grid;grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${Math.ceil(n / c)},auto);grid-auto-flow:column;column-gap:${ara};align-items:start`;
  });
  if (yeni) k.querySelector('#syY').onclick = yeni;
  sayfaAc.ad = D.title || ad; sayfaBoy(); k.querySelector('#syK').focus();
}
// dar ekranda A4 sayfa ekrana sığacak kadar küçülür; yazdırmayı etkilemez
function sayfaBoy() { const k = $('#sayfa .syk'); if (k) k.style.setProperty('--sz', Math.min(1, (k.parentNode.clientWidth - 8) / 822)); }
function sayfaKapat() { const k = $('#sayfa'); if (k) k.remove(); document.body.classList.remove('sayfali'); document.documentElement.classList.remove('sayfali'); }
async function sayfaYazdir() {
  const k = $('#sayfa .syk'); if (!k) return; const R = [...k.shadowRoot.querySelectorAll('img')];
  await Promise.race([Promise.all(R.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 6000))]);
  const t = document.title; document.title = sayfaAc.ad; const don = () => { document.title = t; removeEventListener('afterprint', don); }; addEventListener('afterprint', don); window.print();
}
addEventListener('resize', sayfaBoy);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#sayfa')) { e.stopImmediatePropagation(); sayfaKapat(); } }, true);
