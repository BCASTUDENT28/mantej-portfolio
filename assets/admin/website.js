// My website: prices, offer, message, words and contact, changed here without touching code
import { api, ask, btn, chips, CURRENCIES, dayOf, field, go, h, heard, iconBtn, on, pick, S, section, sheet, shortDay, toast } from './core.js';
import { countryName, MONEY, PRICES, SIGN, withOwn } from '../site/places.js';
import { GROUPS, LANGS, MONTHLY, PAGE, PLANS } from '../site/words.js';
import { PAYPAGE } from '../site/pay-words.js';

const TABS = [['prices', 'Prices'], ['offer', 'Offer and message'], ['words', 'Words'], ['contact', 'Contact and sections']];
let tab = 'prices', code = 'INR', lang = 'en', q = '', mine = null, base = '';
const blank = v => ({ prices: {}, texts: { en: {}, hi: {}, pa: {} }, whatsapp: '', email: '', hide: [], hello: true, ...structuredClone(v), offer: { on: false, until: '', ...v.offer, text: { en: '', hi: '', pa: '', ...v.offer?.text } }, notice: { on: false, until: '', ...v.notice, text: { en: '', hi: '', pa: '', ...v.notice?.text } } });
const strip = v => { const { edited, ...rest } = v; return JSON.stringify(rest); };
const dirty = () => mine && strip(mine) !== base;
// takes the saved settings again unless you are in the middle of changing them
function sync() { if (!mine || !dirty()) { mine = blank(S.site); base = strip(mine); } }
export const unsaved = () => dirty();
let bar;
const touched = () => { bar.hidden = !dirty(); };
const put = fn => { fn(mine); touched(); };
async function save(e) {
  const b = e.currentTarget; b.disabled = true;
  try { const got = await api('site', { site: { ...mine, tags: S.site.tags } }); S.site = got.site; heard(got); mine = null; sync(); on.draw(); toast('Done. Visitors see it within a minute.', { label: 'Open website', run: () => open('/', '_blank', 'noopener') }); } catch (x) { b.disabled = false; toast(x.message, null, true); }
}
function preview() {
  try { sessionStorage.setItem('mt.draft', JSON.stringify(mine)); } catch { toast('This browser does not allow a preview here.', null, true); return; }
  const land = Object.keys(MONEY).find(c => MONEY[c] === code) || 'IN', spot = tab === 'prices' ? '#rates' : tab === 'contact' ? '#end' : '', src = `/?preview=1&country=${code === 'USD' ? 'US' : land}${spot}`, frame = h('iframe', { src, title: 'Your website with these changes' });
  const wrap = h('div', { class: 'frame phone' }, frame); sheet('Before it goes live', h('div', { class: 'stack' }, h('div', { class: 'row' }, btn('Phone', () => { wrap.className = 'frame phone'; }), btn('Computer', () => { wrap.className = 'frame'; }), h('span', { class: 'soft' }, 'Only you can see this.')), wrap), { kind: 'wide' });
}

const nice = n => (n >= 1000 ? Math.max(999, Math.round(n / 100) * 100 - 1) : n >= 100 ? Math.max(99, Math.round(n / 10) * 10 - 1) : Math.max(1, Math.round(n)));
const row = c => withOwn(mine.prices)[c];
function setPrice(c, i, v) { const next = [...row(c)]; next[i] = v; if (next.every((n, k) => n === PRICES[c][k])) delete mine.prices[c]; else mine.prices[c] = next; }
function prices() {
  const all = [...CURRENCIES, 'USD_LOW'], label = c => (c === 'USD_LOW' ? 'USD for all other countries' : `${c}, ${users(c)}`), sign = (SIGN[code.slice(0, 3)] || code + ' ').trim(), GROUP = { web: 'Websites', google: 'Google', ads: 'Meta Ads', social: 'Instagram, reels and design', auto: 'Care and automation' };
  return [h('div', { class: 'row' }, pick(all.map(c => [c, `${mine.prices[c] ? '● ' : ''}${label(c)}`]), code, v => { code = v; on.draw(); }, { label: 'Which prices', f: 'site-code' }), btn('Raise or lower all', bulk), mine.prices[code] && btn('Back to the first prices', () => { put(m => { delete m.prices[code]; }); on.draw(); })),
    Object.entries(GROUP).map(([g, title]) => section(title, h('ul', { class: 'rates' }, GROUPS[g].map(i => { const was = PRICES[code][i], note = h('small', null), say = v => { note.textContent = v === was ? '' : `Was ${sign} ${was.toLocaleString('en-IN')}`; }; say(row(code)[i]);
      return h('li', null, h('label', { for: 'rate' + i }, PLANS.en[i][0], MONTHLY.has(i) && h('i', null, ' a month'), note), h('span', { class: 'cash' }, h('i', null, sign), h('input', { id: 'rate' + i, type: 'number', min: 1, step: 'any', inputmode: 'decimal', value: row(code)[i], 'data-f': 'rate' + i, oninput: e => { const v = +e.target.value; if (v > 0) { put(() => setPrice(code, i, v)); say(v); } }, onblur: e => { if (!(+e.target.value > 0)) e.target.value = row(code)[i]; } }))); })))), h('p', { class: 'soft' }, 'The website shows these as starting prices. New quotes use them too.')];
}
const users = c => { const l = Object.keys(MONEY).filter(k => MONEY[k] === c); return l.length > 3 ? `${l.length} countries` : l.map(k => countryName(k)).join(', '); };
function bulk() {
  const by = h('input', { type: 'number', value: 10, step: 1, inputmode: 'numeric' }), dir = pick([['1', 'Raise'], ['-1', 'Lower']], '1'), where = pick([['one', `Only ${code.replace('_LOW', ' for other countries')}`], ['all', 'Every country']], 'one');
  const d = sheet('Raise or lower all prices', h('form', { class: 'form', onsubmit: e => { e.preventDefault(); const k = 1 + dir.value * Math.min(90, Math.abs(+by.value || 0)) / 100; put(() => { for (const c of where.value === 'one' ? [code] : [...CURRENCIES, 'USD_LOW']) row(c).map(n => nice(n * k)).forEach((v, i) => setPrice(c, i, v)); }); d.close(); on.draw(); } }, h('div', { class: 'two' }, field('Do', dir), field('Percent', by), field('Where', where)), h('p', { class: 'soft' }, 'Prices are rounded to easy numbers like 7,999. Nothing changes on the website until you save.'), h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'btn hot' }, 'Change prices'))), { kind: 'small' });
}
const three = (box, max, rows, hold) => Object.entries(LANGS).map(([l, n]) => field(n, h('textarea', { rows, maxlength: max, lang: l, value: box.text[l], placeholder: hold[l], 'data-f': `${box === mine.offer ? 'offer' : 'notice'}-${l}`, oninput: e => put(() => { box.text[l] = e.target.value; }) })));
const strip1 = (box, title, about, max, hold) => section(title, h('p', { class: 'soft' }, about), h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: box.on, onchange: e => put(() => { box.on = e.target.checked; }) }), h('span', null, h('b', null, 'Show it on the website'))), three(box, max, 2, hold), h('p', { class: 'soft' }, 'If Hindi or Punjabi is empty, the English line shows there too.'), field('Take it down after', h('input', { type: 'date', value: box.until, min: dayOf(), onchange: e => put(() => { box.until = e.target.value; }) }), box.until && box.until < dayOf() ? `This ended on ${shortDay(box.until)}, so it is not showing.` : 'Leave empty to keep it until you switch it off.'));
const offer = () => [strip1(mine.offer, 'Offer', 'A bright line at the top of the home page. Only promise what you will really do.', 160, { en: 'Free domain for one year with every website this month', hi: '', pa: '' }), strip1(mine.notice, 'Message above the form', 'For holidays or a full week, so people know when you will reply.', 300, { en: 'I am away until 5 January. Send your details and I will reply that day.', hi: '', pa: '' })];

let words = null;
async function loadWords() {
  words = []; const seen = new Set();
  for (const [page, url] of [['Home page', '/index.html'], ['What you pay for', '/what-you-pay-for.html']]) {
    const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
    doc.querySelectorAll('[data-t]').forEach(n => { const k = n.dataset.t, en = n.textContent.trim(); if (seen.has(k) || !en) return; seen.add(k); words.push({ k, page, en, hi: PAGE.hi[k] ?? PAYPAGE.hi[k] ?? '', pa: PAGE.pa[k] ?? PAYPAGE.pa[k] ?? '' }); });
  } on.draw();
}
function texts() {
  if (!words) { loadWords().catch(() => { words = null; toast('The words could not load.', null, true); }); return h('p', { class: 'soft' }, 'Reading your pages…'); }
  const box = h('div'), draw = () => {
    const f = q.toLowerCase(), own = mine.texts[lang], list = words.filter(w => (f ? (w.en + ' ' + w[lang] + ' ' + (own[w.k] || '')).toLowerCase().includes(f) : true)).sort((a, b) => !!own[b.k] - !!own[a.k]), few = f ? list : list.slice(0, 24); let page = '';
    box.replaceChildren(...few.flatMap(w => { const back = iconBtn('back', 'Back to the first words', () => { put(m => { delete m.texts[lang][w.k]; }); draw(); }); back.hidden = !own[w.k]; const area = h('textarea', { rows: Math.min(5, 1 + Math.floor((own[w.k] || w[lang] || w.en).length / 60)), lang, 'data-f': `t-${lang}-${w.k}`, 'aria-label': w.en.slice(0, 60), value: own[w.k] ?? w[lang] ?? '', oninput: e => { const v = e.target.value.trim(); put(m => { if (!v || v === w[lang]) delete m.texts[lang][w.k]; else m.texts[lang][w.k] = v; }); back.hidden = !mine.texts[lang][w.k]; } }); const head = page !== w.page && !f && !Object.keys(own).length ? h('h4', null, page = w.page) : null; return [head, h('div', { class: 'word' }, lang !== 'en' && h('small', null, w.en), h('div', { class: 'row' }, area, back))].filter(Boolean); }), ...(few.length ? [] : [h('p', { class: 'soft' }, 'No line has these words.')]), ...(list.length > few.length ? [h('p', { class: 'soft' }, `${list.length - few.length} more. Search to find a line.`)] : []));
  }; draw();
  return section('Words on the website', h('div', { class: 'tools' }, h('input', { type: 'search', placeholder: 'Search a line you see on the website', 'aria-label': 'Search words', value: q, 'data-f': 'word-q', oninput: e => { q = e.target.value; draw(); } })), chips(Object.entries(LANGS), lang, v => { lang = v; on.draw(); }, 'Language'), box);
}
const PARTS = [['shops', 'Shops film', 'The full-screen film that says who you build for'], ['try', 'Type your name', 'Where visitors see their own business as a website'], ['world', 'World map', 'The map with their country and your time'], ['know', 'Questions', 'Common questions and answers']];
const contact = () => [section('Contact', h('div', { class: 'two' }, field('WhatsApp number', h('input', { type: 'tel', value: mine.whatsapp, placeholder: '918054100076', 'data-f': 'site-wa', oninput: e => put(m => { m.whatsapp = e.target.value.replace(/\D/g, ''); }) }), 'With the country code, without +. Empty means the first number.'), field('Email', h('input', { type: 'email', value: mine.email, placeholder: 'hello@mantejtech.com', 'data-f': 'site-mail', oninput: e => put(m => { m.email = e.target.value.trim(); }) }), 'If you change it, the new address must confirm the form emails once.'))),
  section('Welcome screen', h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: mine.hello, onchange: e => put(m => { m.hello = e.target.checked; }) }), h('span', null, h('b', null, 'Greet first-time visitors'), h('small', null, 'It finds their country on the Earth and asks for a number or email.')))),
  section('Parts of the home page', PARTS.map(([k, t, about]) => h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: !mine.hide.includes(k), onchange: e => put(m => { m.hide = e.target.checked ? m.hide.filter(x => x !== k) : [...m.hide, k]; }) }), h('span', null, h('b', null, t), h('small', null, about)))))];

function list() {
  sync(); bar = h('div', { class: 'savebar', hidden: true }, h('p', null, 'These changes are not on your website yet.'), h('div', { class: 'row' }, btn('Undo all', async () => { if (await ask('Undo all changes?', 'Everything you changed here since the last save goes back.', 'Undo all')) { mine = null; sync(); on.draw(); } }), btn('See it first', preview, { icon: 'eye' }), btn('Put on website', save, { kind: 'hot', icon: 'check' })));
  const body = { prices, offer, words: texts, contact }[tab](); queueMicrotask(touched);
  return [chips(TABS, tab, v => { tab = v; on.draw(); }, 'Part'), h('div', { class: 'narrow' }, body), bar];
}
export default { name: 'My website', full: true, list, sub: () => (S.site.edited ? `Last changed ${shortDay(dayOf(S.site.edited))}` : 'Change it without touching code'), extra: () => go('Open', '/', { icon: 'out' }), more: () => [{ label: 'See it before saving', icon: 'eye', run: () => { sync(); preview(); } }] };
