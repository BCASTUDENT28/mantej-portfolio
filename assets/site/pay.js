// what-you-pay-for.html: the layers, one tap in slow motion, languages, tools and the bill
import { dress, gently, hit, settled, textsIn, word } from './live.js';
import { COUNTRIES, countryName, locate, pricesFor } from './places.js';
import { packOf, packSay } from './packs.js';
import { LANGS, linkOf, MONTHLY, PAGE, PLANS } from './words.js';
import { BILL, CODE, PAY, PAYPAGE, TAPS } from './pay-words.js';
import { TOOLS } from './tools.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = { get(k) { try { return localStorage.getItem('mt.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mt.' + k, v); } catch { /* private window */ } } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)');
const FONTS = { hi: 'Baloo+2:wght@700;800&family=Mukta:wght@400;600', pa: 'Baloo+Paaji+2:wght@700;800&family=Mukta+Mahee:wght@400;600' };
const SHORT = { US: 'USA', GB: 'UK', AE: 'UAE' };
document.documentElement.classList.add('js');

let lang = LANGS[store.get('lang')] ? store.get('lang') : 'en', land = COUNTRIES[store.get('land')] ? store.get('land') : 'IN', prices = pricesFor(land);
const fill = (s, v = {}) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');
const say = (k, v) => fill(PAY[lang][k] ?? PAY.en[k], v);
const put = (n, text) => { n.textContent = text; n.lang = lang; return n; };
const price = i => say(MONTHLY.has(i) ? 'month' : 'once', { p: prices.show(i) });
const pressed = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

/* ---------- logos ---------- */
let LOGOS = {};
const logo = slug => {
  const [hex, d, box = 24] = LOGOS[slug] || ['', ''];
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${box} ${box}`); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'logo');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); if (hex) s.style.setProperty('--logo', '#' + hex); return s;
};

/* ---------- the stack: nine layers pull apart as you read ---------- */
const stack = $('#stack'), plates = $$('.plate', stack), stage = $('.layers'), parts = $$('.layer');
function openAt(n) { // n: which layer is being read, -1 for a closed stack
  stage.style.setProperty('--tone', n < 0 ? '' : parts[n].dataset.tone); stage.dataset.at = n;
  const mid = (plates.length - 1) / 2, gap = n < 0 ? 5 : 27;
  plates.forEach((p, i) => {
    let z = (mid - i) * gap; if (n >= 0) z += i < n ? 58 : i > n ? -34 : 0;
    p.style.transform = `translateZ(${z}px)` + (i === n ? ' translate(-16%,74%)' : ''); p.classList.toggle('on', i === n);
  });
}
openAt(-1);
const reader = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) openAt(parts.indexOf(e.target)); }), { rootMargin: '-50% 0px -49% 0px' });
parts.forEach(p => reader.observe(p));

/* ---------- one tap, slowed down ---------- */
const rows = $('#rows'), clock = $('#clock'), pay = $('#pay'), endLine = $('#tapEnd'), taps = $$('#taps button'); let scene = 0, run = 0, played = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function play(n) {
  const me = ++run, list = TAPS[n].rows, total = list.reduce((s, r) => s + r[3], 0); let at = 0;
  scene = n; pressed(taps, taps[n]); played = true; rows.replaceChildren(); endLine.classList.remove('on'); endLine.ariaHidden = 'true'; clock.textContent = '0'; pay.disabled = true;
  for (const [part, plain, code, ms, kind] of list) {
    const bar = el('i'); bar.style.setProperty('--a', (at / total * 100).toFixed(2) + '%'); bar.style.setProperty('--w', Math.max(.6, ms / total * 100).toFixed(2) + '%');
    const hold = reduce ? 0 : 330 + Math.min(1400, ms) * .55; bar.style.setProperty('--t', hold + 'ms');
    rows.append(el('li', { className: `p-${part.toLowerCase()} ${kind || ''}` }, el('b', { textContent: part }), el('p', {}, fill(plain, { p: prices.show(8) }), el('code', { textContent: code })), el('span', { textContent: `${ms.toLocaleString('en-US')} ms` }), bar));
    endLine.textContent = `${rows.children.length} / ${list.length}`;
    const from = at, t0 = performance.now(); at += ms;
    if (!reduce) while (performance.now() - t0 < hold) { await sleep(33); if (run !== me) return; clock.textContent = Math.round(from + ms * Math.min(1, (performance.now() - t0) / hold)).toLocaleString('en-US'); }
    clock.textContent = at.toLocaleString('en-US');
  }
  endLine.ariaHidden = null; endLine.classList.add('on'); put(endLine, PAY[lang].ends[n]); pay.disabled = false; put(pay, say('again'));
}
taps.forEach((b, i) => b.addEventListener('click', () => play(i)));
pay.addEventListener('click', () => play(scene));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!played) play(0); } }, { rootMargin: '0px 0px -30% 0px', threshold: 1 }).observe($('.time'));

/* ---------- one sum, twenty languages ---------- */
const WORDS = /(\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|\b(const|let|var|type|def|return|for|in|of|function|fn|func|fun|static|int|record|struct|class|final|data|val|case|while|do|done|read|echo|end|range|typedef|number|array|SELECT|SUM|AS|FROM|WHERE|Int|List|u32|auto|std|IEnumerable)\b|\b(\d[\d,]*)\b/g;
const codeBox = $('#code'), codeName = $('#codeName'), codeWhy = $('#codeWhy'), picker = $('#picker');
function paint(text) {
  const out = []; let last = 0;
  for (const m of text.matchAll(WORDS)) { out.push(text.slice(last, m.index), el('span', { className: m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'c', textContent: m[0] })); last = m.index + m[0].length; }
  out.push(text.slice(last)); return out;
}
let typing = 0;
function showCode(i, still) {
  const [, name, why, text] = CODE[i], me = ++typing; pressed($$('button', picker), picker.children[i]);
  codeName.textContent = name; codeWhy.textContent = why; codeBox.replaceChildren(...paint(text));
  if (still || reduce) return;
  let n = 0; const go = () => { if (me !== typing) return; n += Math.max(3, text.length / 26); codeBox.replaceChildren(...paint(text.slice(0, n))); if (n < text.length) requestAnimationFrame(go); }; go();
}

/* ---------- tools ---------- */
const wall = $('#wall'), tell = $('#tell'), tellName = $('#tellName'), tellWhat = $('#tellWhat'), jobs = $$('#jobs button'), uses = $('#uses'); let job = 's';
function lightUp(k) {
  job = k; pressed(jobs, jobs.find(b => b.dataset.job === k)); let n = 0; const on = [], off = [];
  $$('button', wall).forEach(b => { const lit = b.dataset.jobs.includes(k); b.classList.toggle('lit', lit); b.style.setProperty('--d', lit ? Math.min(900, n++ * 18) + 'ms' : '0ms'); (lit ? on : off).push(b); });
  put(uses, fill(PAY[lang].uses[k], { n }));
  if (small.matches) { wall.append(...on, ...off); wall.scrollTo({ left: 0 }); }
}
jobs.forEach(b => b.addEventListener('click', () => lightUp(b.dataset.job)));
const about = t => { tellName.textContent = t[1]; tellWhat.textContent = t[2]; tell.replaceChild(logo(t[0]), tell.firstElementChild); };

/* ---------- the bill ---------- */
const bill = $('#bill'), list = $('#billList'), plansBox = $('#plans'), asked = Number(new URLSearchParams(location.search).get('plan') ?? 1); let plan = BILL[asked] ? asked : 1;
function print(i, still) {
  plan = i; const keys = BILL[i].split(' ');
  const mine = $(`[data-plan="${i}"]`, plansBox); pressed($$('button', plansBox), mine); plansBox.scrollBy({ left: mine.getBoundingClientRect().left - plansBox.getBoundingClientRect().left - 40, behavior: still || reduce ? 'instant' : 'smooth' });
  put($('#billName'), PLANS[lang][i][0]); put($('#billCount'), say('count', { n: keys.length })); put($('#billPrice'), price(i));
  list.replaceChildren(...keys.map((k, n) => { const li = put(el('li'), say(k)); li.style.setProperty('--d', n * 55 + 'ms'); return li; }));
  const p = packOf(i, lang, prices);
  $('#others').replaceChildren(...p.theirs.map(([k, v]) => put(el('li'), k)).map((li, n) => { li.append(el('b', { textContent: p.theirs[n][1] })); return li; }));
  put($('#startSay'), packSay(lang, 'start')); put($('#startSum'), p.start); put($('#laterSum'), p.later ? `${packSay(lang, 'later')}: ${p.later}` : ''); put($('#othersNote'), packSay(lang, 'note'));
  const need = linkOf(i); $$('[data-order]').forEach(a => { a.href = `./?need=${need}#order`; });
  if (!still && !reduce) { const p = $('.paper'); p.classList.remove('run'); void p.offsetWidth; p.classList.add('run'); }
}
Object.keys(BILL).map(Number).forEach(i => { const b = el('button', { type: 'button' }); b.dataset.plan = i; b.addEventListener('click', () => print(i)); plansBox.append(b); });

/* ---------- country and language ---------- */
const lands = $$('[data-land]');
$$('[data-t]').forEach(n => { n.en = n.textContent; });
const TEXTS = textsIn('[data-t]');
const rewrite = () => [...TEXTS.map(([box, list]) => [box, () => list.forEach(n => put(n, word(n.dataset.t, lang) ?? PAYPAGE[lang]?.[n.dataset.t] ?? PAGE[lang]?.[n.dataset.t] ?? n.en))]), [bill, odds], ...lands.map(s => [s, () => fillLands([s])])];
const words = () => rewrite().forEach(([, work]) => work());
function fillLands(some) {
  const order = new Intl.Collator(lang), names = Object.keys(COUNTRIES).map(c => [c, countryName(c, lang)]).sort((a, b) => order.compare(a[1], b[1]));
  some.forEach(s => { s.replaceChildren(...names.map(([c, n]) => el('option', { value: c, textContent: `${pricesFor(c).sign} ${SHORT[c] || n}` }))); s.value = land; });
}
function odds() {
  dress(lang, { phone: '918054100076', mail: 'hello@mantejtech.com' });
  $$('.langs button').forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
  $$('button', plansBox).forEach(b => put(b, PLANS[lang][b.dataset.plan][0]));
  $('#total').textContent = prices.show(8); if (!pay.disabled) put(pay, say('buy', { p: prices.show(8) })); if (endLine.classList.contains('on')) put(endLine, PAY[lang].ends[scene]);
  print(plan, true); put(uses, fill(PAY[lang].uses[job], { n: TOOLS.filter(t => t[4].includes(job)).length }));
}
function setLang(l, pressed) {
  lang = l; store.set('lang', l);
  if (FONTS[l] && !$(`#font-${l}`)) document.head.append(el('link', { id: 'font-' + l, rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${FONTS[l]}&display=swap` }));
  if (!pressed) return words();
  $$('.langs button').forEach(b => b.setAttribute('aria-pressed', b.lang === l)); gently(pressed, rewrite());
}
$$('.langs').forEach(g => g.append(...Object.entries(LANGS).map(([l, n]) => { const b = el('button', { type: 'button', textContent: n, lang: l }); b.addEventListener('click', () => setLang(l, b)); return b; })));
const setLand = (c, pressed) => { land = c; prices = pricesFor(c); if (pressed) gently(pressed, rewrite()); else words(); };
lands.forEach(s => s.addEventListener('change', () => { store.set('land', s.value); setLand(s.value, s); }));

setLang(lang);
settled.then(changed => { if (changed) setLand(land); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); hit('bill'); } }, { rootMargin: '0px 0px -35% 0px' }).observe(bill);
if (!store.get('land') || new URLSearchParams(location.search).has('country')) locate().then(p => setLand(p.code));
fetch(new URL('logos.json', import.meta.url)).then(r => r.json()).then(j => { LOGOS = j; }).catch(e => console.warn('Logos could not load', e)).then(() => {
  const named = Object.fromEntries(TOOLS.map(t => [t[0], t[1]]));
  $$('[data-logos]').forEach(u => u.append(...u.dataset.logos.split(' ').map(s => el('li', {}, logo(s), named[s] || s))));
  picker.append(...CODE.map(([s, name], i) => { const b = el('button', { type: 'button' }, logo(s), el('span', { textContent: name })); b.addEventListener('click', () => showCode(i)); return b; })); showCode(0, true);
  wall.append(...TOOLS.map(t => {
    const b = el('button', { type: 'button' }, logo(t[0]), el('span', { textContent: t[1] })); b.dataset.jobs = t[4]; b.setAttribute('aria-label', `${t[1]}: ${t[2]}`);
    ['pointerenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => about(t))); return b;
  }));
  about(TOOLS.find(t => t[0] === 'postgresql')); lightUp('s');
});
