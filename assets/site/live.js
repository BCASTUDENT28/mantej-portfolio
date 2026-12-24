// The owner's settings from the panel (prices, words, offers, contact) and visit counting without cookies
import { usePrices } from './places.js';

const get = (box, k) => { try { return JSON.parse(box.getItem(k)); } catch { return null; } };
const set = (box, k, v) => { try { box.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
const params = new URLSearchParams(location.search), draft = params.has('preview') ? get(sessionStorage, 'mt.draft') : null; // the panel's own preview
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

// what was known last time is used at once, then the fresh copy replaces it
export let owner = {};
const take = v => { owner = v && typeof v === 'object' ? v : {}; usePrices(owner.prices); };
take(draft || get(localStorage, 'mt.site'));
async function refresh() {
  try {
    const r = await fetch('/api/site', { signal: AbortSignal.timeout(4000) }); if (!r.ok) return false;
    const v = await r.json(); if (JSON.stringify(v) === JSON.stringify(owner)) return false;
    take(v); set(localStorage, 'mt.site', v); return true;
  } catch { return false; }
}
export const settled = draft ? Promise.resolve(false) : refresh();

// Redraw a long page in small pieces, what is on screen first: a tap answers at once, and the place being read stays where it is.
// steps: [box, work] pairs. pressed: the button or list the visitor used.
let round = 0;
export async function gently(pressed, steps) {
  const mine = ++round, page = document.documentElement, hold = !pressed.closest('dialog, .top'), top = () => pressed.getBoundingClientRect().top;
  const seen = box => { const r = box?.getBoundingClientRect(); return !!r?.height && r.bottom > 0 && r.top < innerHeight; };
  await new Promise(ok => { requestAnimationFrame(() => setTimeout(ok)); setTimeout(ok, 120); });
  if (hold) page.style.overflowAnchor = 'none'; // the browser would correct the same shift a second time
  for (const [, work] of steps.map(([box, work]) => [seen(box), work]).sort((a, b) => b[0] - a[0])) {
    if (mine !== round) return; const was = hold && top(); work();
    if (hold) { const by = top() - was; if (Math.abs(by) > .5) scrollBy({ top: by, behavior: 'instant' }); }
    await new Promise(ok => setTimeout(ok));
  }
  if (mine === round) page.style.overflowAnchor = '';
}
// every text on the page, grouped by the part of the page it is in
export function textsIn(selector) {
  const all = new Map(); document.querySelectorAll(selector).forEach(n => { const box = n.closest('main > *') || n.closest('body > *'); all.set(box, [...(all.get(box) || []), n]); }); return [...all];
}

export const word = (key, lang) => owner.texts?.[lang]?.[key];
let tools = null;
const running = x => x?.on && (!x.until || x.until >= today());
const inLang = (x, lang) => x.text?.[lang] || x.text?.en || '';
export const phone = fallback => owner.whatsapp || fallback;
export const mail = fallback => owner.email || fallback;

// puts the owner's contact, offer and message on the page. Safe to call again.
export function dress(lang, was) {
  document.querySelectorAll('a[href^="https://wa.me/"]:not(.wa)').forEach(a => { a.href = `https://wa.me/${phone(was.phone)}`; });
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => { a.href = `mailto:${mail(was.mail)}`; if ('mail' in a.dataset) a.textContent = mail(was.mail); });
  for (const id of ['shops', 'try', 'world', 'know']) {
    const off = !!owner.hide?.includes(id), part = document.getElementById(id); if (part) part.hidden = off;
    document.querySelectorAll(`.top nav a[href$="#${id}"]`).forEach(a => { a.hidden = off; });
  }
  const offer = document.getElementById('offer'), text = running(owner.offer) ? inLang(owner.offer, lang) : '';
  if (offer) { offer.hidden = !text || get(sessionStorage, 'mt.offer') === text; offer.querySelector('a').textContent = text; offer.lang = lang; }
  const notice = document.getElementById('notice'), say = running(owner.notice) ? inLang(owner.notice, lang) : '';
  if (notice) { notice.hidden = !say; notice.textContent = say; notice.lang = lang; }
  if (!params.has('preview')) settled.then(() => { const list = owner.tags || {}; if (tools || Object.values(list).some(Boolean)) (tools ||= import('./tags.js')).then(m => m.tags(list, lang, [...sent])).catch(() => {}); }); // Clarity, Meta and Google, only if the owner uses them
}
document.querySelector('#offer button')?.addEventListener('click', e => { const o = e.currentTarget.parentElement; o.hidden = true; set(sessionStorage, 'mt.offer', o.querySelector('a').textContent); });
{ const bar = document.getElementById('offer'), look = () => bar.classList.toggle('away', scrollY > innerHeight * .7); if (bar) { addEventListener('scroll', look, { passive: true }); look(); } } // seen once, then out of the way

/* ---------- visits: which page, from where, how far. No name, no cookie, no tracking between days ---------- */
const SITES = { 'instagram.com': ['instagram.com'], 'facebook.com': ['facebook.com', 'fb.me'], 'youtube.com': ['youtube.com', 'youtu.be'], 'x.com': ['x.com', 'twitter.com', 't.co'], 'linkedin.com': ['linkedin.com', 'lnkd.in'], 'pinterest.com': ['pinterest.com', 'pin.it'], 'behance.net': ['behance.net'], whatsapp: ['whatsapp.com', 'wa.me'] };
function cameFrom() {
  const link = (params.get('from') || params.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9.-]+/g, '-').slice(0, 40);
  const ad = /^(google|meta)-ads$/.test(link) && /^[a-z]\d{1,3}$/i.exec(params.get('c') || ''); // an ad also says its campaign: ?from=google-ads&c=g1
  if (link) return ad ? `${link}-${ad[0].toLowerCase()}` : link;
  try {
    const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h === location.hostname) return 'direct';
    if (h.split('.').includes('google')) return 'google';
    return Object.keys(SITES).find(k => SITES[k].some(s => h === s || h.endsWith('.' + s))) || h;
  } catch { return 'direct'; }
}
const first = !get(sessionStorage, 'mt.from'); export const source = get(sessionStorage, 'mt.from') || cameFrom(); if (first) set(sessionStorage, 'mt.from', source);
const sent = new Set();
export function hit(e, more = {}) {
  if (params.has('preview') || sent.has(e)) return; sent.add(e); document.dispatchEvent(new CustomEvent('mt:hit', { detail: e }));
  fetch('/api/hit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e, ...more }) }).catch(() => {});
}
const device = () => (!matchMedia('(pointer: coarse)').matches ? 'computer' : Math.min(screen.width, screen.height) > 700 ? 'tablet' : 'phone');
hit('view', { p: location.pathname, first, s: source, d: device() });
document.addEventListener('click', e => { if (e.target.closest?.('a[href*="wa.me/"]')) hit('wa'); }, true);
// a link that carries what the visitor wrote: the address on the page stays plain, so no visitor tool can read it, and the full one opens on the tap
export function quiet(a, url) { a.href = url.split('?')[0]; a.onclick = e => { e.preventDefault(); const w = open(url, '_blank'); if (w) w.opener = null; else location.href = url; }; }
