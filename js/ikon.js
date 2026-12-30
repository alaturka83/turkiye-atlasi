/* Türkiye Atlası — ikon sistemi (klasik betik; tüm dosyalar ortak küresel kapsamı paylaşır, index.html sırasıyla yüklenir) */
const GEO = window.GEO;
/* ================= İKON SİSTEMİ (Fluent Emoji Flat, SVG) ================= */
const IKON = window.IKON || {};
const EMOJI_RE = /\p{RI}\p{RI}|(?:\p{Extended_Pictographic}|[#*0-9]\uFE0F\u20E3)(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const ikKey = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
const ikVar = e => !!IKON[ikKey(e)];
function ikonEl(e, cx, cy, sz) {
  const b = IKON[ikKey(e)], NS = 'http://www.w3.org/2000/svg';
  if (!b) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', cx); t.setAttribute('y', cy); t.setAttribute('font-size', sz); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.textContent = e; return t; }
  const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 32 32'); v.setAttribute('class', 'pi'); v.dataset.cx = cx; v.dataset.cy = cy;
  v.innerHTML = b; ikonBoy(v, sz); return v;
}
function ikonBoy(v, sz) { if (v.tagName === 'text') { v.setAttribute('font-size', sz); return; } v.setAttribute('width', sz); v.setAttribute('height', sz); v.setAttribute('x', v.dataset.cx - sz / 2); v.setAttribute('y', v.dataset.cy - sz / 2); }
const IK_ATLA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'svg', 'SVG', 'CANVAS']);
function ikonla(kok) {
  if (!kok || (kok.nodeType === 1 && (IK_ATLA.has(kok.tagName) || kok.closest('svg,select,textarea')))) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 ? (IK_ATLA.has(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT });
  const L = []; let n; while ((n = w.nextNode())) { EMOJI_RE.lastIndex = 0; if (EMOJI_RE.test(n.nodeValue)) L.push(n); }
  L.forEach(t => {
    const s = t.nodeValue, f = document.createDocumentFragment(); let son = 0, deg = false; EMOJI_RE.lastIndex = 0; // matchAll kaldığı yerden başlamasın
    for (const m of s.matchAll(EMOJI_RE)) {
      const b = IKON[ikKey(m[0])]; if (!b) continue;
      if (m.index > son) f.appendChild(document.createTextNode(s.slice(son, m.index)));
      const sp = document.createElement('span'); sp.className = 'ei'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = `<svg viewBox="0 0 32 32">${b}</svg>`; f.appendChild(sp);
      son = m.index + m[0].length; deg = true;
    }
    if (!deg) return;
    if (son < s.length) f.appendChild(document.createTextNode(s.slice(son).replace(/^\uFE0F/, '')));
    t.parentNode.replaceChild(f, t);
  });
}
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') ikonla(m.target.parentNode); else m.addedNodes.forEach(x => ikonla(x.nodeType === 3 ? x.parentNode : x)); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
document.addEventListener('DOMContentLoaded', () => ikonla(document.body));
ikonla(document.body);
