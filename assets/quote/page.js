// The client's private quote page: read it, say yes, ask a question, pay, and follow the work
import { qrSvg } from '../admin/qr.js';
import { cash, el, LANGS, longDay, paper, say, sums, upiLink } from './paper.js';

const FONTS = { hi: 'Baloo+2:wght@700;800&family=Mukta:wght@400;600;700', pa: 'Baloo+Paaji+2:wght@700;800&family=Mukta+Mahee:wght@400;600;700' };
const token = new URLSearchParams(location.search).get('q') || '', main = document.querySelector('main'); let data = null, lang = 'en', asked = false, phone = '918054100076';
const saved = (() => { try { return localStorage.getItem('mt.lang'); } catch { return null; } })(); if (LANGS[saved]) lang = saved;
const w = (k, v) => say(lang, k, v);
const button = (text, run, cls = '') => { const b = el('button', 'b ' + cls, text); b.type = 'button'; b.addEventListener('click', run); return b; };
const link = (text, href, cls = '') => { const a = el('a', 'b ' + cls, text); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
function setLang(l) {
  lang = l; document.documentElement.lang = l;
  if (FONTS[l] && !document.getElementById('font-' + l)) { const f = el('link'); f.id = 'font-' + l; f.rel = 'stylesheet'; f.href = `https://fonts.googleapis.com/css2?family=${FONTS[l]}&display=swap`; document.head.append(f); }
}
async function send(body) {
  try { const r = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: token, ...body }), signal: AbortSignal.timeout(15000) }); return { ok: r.ok, ...(await r.json()) }; } catch { return { ok: false }; }
}
function draw() {
  const { quote: q, from, project: p } = data, t = sums(q), over = q.status === 'sent' && q.until && q.until < data.today, side = [];
  document.title = `${w('quote')} ${q.no} | ${from.name || 'MantejTech'}`;
  if (q.status === 'sent' && !over && !data.owner) side.push(form());
  if (over) side.push(el('section', 'card', el('p', 'big', w('over', { d: longDay(q.until, lang) }))));
  if (q.status === 'declined') side.push(el('section', 'card', el('p', 'big', w('no'))));
  if (q.status === 'accepted') {
    side.push(el('section', 'card yes', el('p', 'big', w('signed', { n: q.accepted?.name || q.name, d: longDay(q.accepted?.at, lang) })), el('p', '', w('thanks'))));
    if (t.next && (!t.paid || t.parts.length < 2 || data.done)) side.push(payBox(q, from, t)); // later parts are asked for when the work is live
  }
  if (p) side.push(work(p));
  if (!data.owner && q.status !== 'declined') side.push(question());
  const langs = el('div', 'langs', Object.entries(LANGS).map(([l, n]) => { const b = button(n, () => { setLang(l); draw(); }); b.lang = l; b.setAttribute('aria-pressed', l === lang); return b; })); langs.role = 'group'; langs.ariaLabel = 'Language';
  main.replaceChildren(el('div', 'bar', langs, el('div', 'tools', link(w('wa'), `https://wa.me/${phone}?text=${encodeURIComponent(q.no)}`), button(w('print'), () => print()))), el('div', 'sheets', paper(q, from, lang), side.length > 0 && el('aside', '', side)));
}
function form() {
  const input = el('input'), err = el('p', 'err'), f = el('form', 'card go', el('h2', '', w('yes')), el('p', '', w('yesLead'))); input.id = 'who'; input.maxLength = 80; input.autocomplete = 'name'; err.role = 'alert'; err.hidden = true; err.id = 'whoErr'; input.setAttribute('aria-describedby', 'whoErr');
  const l = el('label', '', w('name')); l.htmlFor = 'who'; const b = el('button', 'b hot', w('accept')); f.append(l, input, err, b); f.noValidate = true;
  f.addEventListener('submit', async e => {
    e.preventDefault(); const name = input.value.trim(); if (name.length < 2) { err.textContent = w('needName'); err.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    b.disabled = true; const r = await send({ do: 'accept', name }); b.disabled = false;
    if (!r.ok) { err.textContent = w('fail'); err.hidden = false; return; }
    data.quote.status = 'accepted'; data.quote.accepted = r.accepted; Object.assign(data.from, r.pay); draw(); const c = document.querySelector('.yes'); c.tabIndex = -1; c.focus();
  });
  return f;
}
function payBox(q, from, t) {
  const box = el('section', 'card', el('h2', '', w('pay', { m: cash(t.next, q.money) }))), upi = from.upi && q.money === 'INR';
  if (upi) { const u = upiLink(from.upi, from.name || 'MantejTech', t.next, q.no); box.append(el('p', '', w('upi')), qrSvg(u, w('upi')), el('p', 'id', from.upi), link(w('upiGo'), u, 'hot upi')); }
  if (from.payLink) box.append(...(upi ? [el('h3', '', w('card'))] : []), el('p', '', w('cardP', { m: cash(t.next, q.money), n: q.no })), link(w('cardGo'), from.payLink, upi ? '' : 'hot'));
  if (from.payOther) box.append(el('h3', '', w('other')), el('p', 'lines', from.payOther));
  box.append(el('p', 'soft', w(upi || from.payOther || from.payLink ? 'note' : 'how'))); return box;
}
function work(p) {
  const n = p.jobs.filter(j => j.done).length, bar = el('div', 'meter', el('i')); bar.firstChild.style.width = (p.jobs.length ? n / p.jobs.length * 100 : 0) + '%';
  return el('section', 'card', el('h2', '', w('work')), p.jobs.length > 0 && [bar, el('p', 'soft', w('done', { a: n, b: p.jobs.length }), p.due && p.stage !== 'live' ? '. ' + w('due', { d: longDay(p.due, lang) }) : ''), el('ul', 'jobs', p.jobs.map(j => el('li', j.done ? 'done' : '', j.text)))], p.stage === 'live' && p.live ? link(w('open'), p.live, 'hot') : p.draft && link(w('see'), p.draft, 'hot'));
}
function question() {
  if (asked) return el('section', 'card', el('p', 'big', w('asked')));
  const d = el('details', 'card', el('summary', '', w('ask'))), a = el('textarea'), l = el('label', '', w('question')), err = el('p', 'err'); a.id = 'q'; a.rows = 3; a.maxLength = 1000; l.htmlFor = 'q'; err.hidden = true; err.role = 'alert';
  const b = button(w('send'), async () => { if (!a.value.trim()) { a.focus(); return; } b.disabled = true; const r = await send({ do: 'ask', text: a.value }); b.disabled = false; if (r.ok) { asked = true; draw(); } else { err.textContent = w('fail'); err.hidden = false; } }); d.append(l, a, err, b); return d;
}
setLang(lang); main.replaceChildren(el('p', 'wait', w('wait')));
fetch('/api/site').then(r => r.json()).then(s => { if (s.whatsapp) { phone = s.whatsapp; if (data) draw(); } }).catch(() => {});
try {
  const r = await fetch('/api/quote?q=' + encodeURIComponent(token)); if (!r.ok) throw new Error();
  data = await r.json(); setLang(LANGS[data.quote.lang] ? data.quote.lang : 'en'); draw();
} catch { main.replaceChildren(el('div', 'wait', el('h1', '', w('missing')), el('p', '', w('missingP')), link(w('wa'), `https://wa.me/${phone}`, 'hot'))); }
