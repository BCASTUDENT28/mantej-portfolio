// Enquiries: everyone who wrote, called or was added by hand
import { add, addDays, adName, ago, ask, bound, btn, change, chips, clockAt, copy, csv, CURRENCIES, dayOf, empty, field, find, go, h, history, icon, iconBtn, landName, LANDS, live, menu, money, moneyOf, nameOf, nearDay, on, pick, pill, plural, saveFile, section, sheet, shortDay, STAGES, store, to, toast, toBin, when, zoneOf } from './core.js';
import { pricesFor } from '../site/places.js';
import { PLANS } from '../site/words.js';
import { loadShapes, outline } from '../site/maps.js';
import { fillIn, LANGS, replies, replySheet, told } from './replies.js';
import { sums } from '../quote/paper.js';

const V = { stage: 'open', q: '', mode: 'list', sort: 'new', ...store.get('leads'), q: '' };
const keep = () => store.set('leads', { ...V, q: '' });
const isOpen = l => l.stage !== 'won' && l.stage !== 'lost';
const KIND = { order: 'Order form', call: 'Asked for a call', hello: 'Welcome screen', meet: 'Booked a meeting', price: 'Asked for a price', manual: 'Added by you' };
export const guess = l => l.value || (l.plan != null ? +pricesFor(l.country || 'IN').show(l.plan).replace(/[^\d.]/g, '') : 0);
const hay = l => [l.name, l.business, l.city, landName(l.country), l.need, l.phone, l.email, l.tags?.join(' '), l.note, l.notes?.map(n => n.text).join(' ')].join(' ').toLowerCase();
export const waiting = () => live('leads').filter(l => !l.seen).length;

function shown() {
  const words = V.q.toLowerCase().split(/\s+/).filter(Boolean), list = live('leads').filter(l => (V.q || V.mode === 'board' || V.stage === 'all' || (V.stage === 'open' ? isOpen(l) : l.stage === V.stage)) && words.every(w => hay(l).includes(w)));
  const by = { new: (a, b) => (a.seen === b.seen ? b.at - a.at : a.seen ? 1 : -1), follow: (a, b) => (a.follow || '9') < (b.follow || '9') ? -1 : 1, value: (a, b) => guess(b) - guess(a), name: (a, b) => nameOf(a).localeCompare(nameOf(b)) }; return list.sort(by[V.sort]);
}
const late = l => l.follow && isOpen(l) && l.follow <= dayOf();
function row(l, id) {
  const c = clockAt(zoneOf(l));
  return h('li', null, h('a', { class: 'line lead', href: '#leads/' + l.id, 'aria-current': l.id === id ? 'true' : null },
    h('span', { class: 'who' }, !l.seen && h('i', { class: 'fresh', title: 'Not opened yet' }), h('b', null, nameOf(l)), h('small', null, [l.business && l.name, l.need || KIND[l.kind]].filter(Boolean).join(', '))),
    h('span', { class: 'where' }, [l.city, landName(l.country)].filter(Boolean).join(', '), c && h('small', { class: c.good ? 'good' : '' }, `${c.text} there`)),
    h('span', { class: 'next' }, l.follow && isOpen(l) ? h('em', { class: late(l) ? 'late' : '' }, `Follow up ${nearDay(l.follow)}`) : '', h('small', null, ago(l.at))), pill(l.stage, STAGES[l.stage])));
}
function board() {
  const all = shown(), name = { new: 'New', talking: 'Talking', priced: 'Price sent', won: 'Won', lost: 'Lost' };
  return h('div', { class: 'board' }, Object.keys(name).map(stage => {
    const list = all.filter(l => l.stage === stage), cols = list.slice(0, 40), sum = {}; list.forEach(l => { const v = guess(l); if (v) { const m = l.value ? l.money : moneyOf(l.country); sum[m] = (sum[m] || 0) + v; } });
    const col = h('section', { class: 'col s-' + stage, 'aria-label': name[stage] }, h('header', null, h('h3', null, name[stage]), h('span', null, String(list.length)), h('small', null, Object.entries(sum).slice(0, 2).map(([m, v]) => money(v, m)).join(' + '), Object.keys(sum).length > 2 ? ' + more' : '')),
      cols.map(l => h('a', { class: 'card', href: '#leads/' + l.id, draggable: 'true', ondragstart: e => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; } }, h('b', null, !l.seen && h('i', { class: 'fresh' }), nameOf(l)), h('small', null, l.need || KIND[l.kind]), h('small', null, landName(l.country), l.follow && isOpen(l) ? h('em', { class: late(l) ? 'late' : '' }, `, ${nearDay(l.follow)}`) : ''))),
      list.length > 40 && h('p', null, `${list.length - 40} more in the list view`));
    let deep = 0; col.addEventListener('dragenter', e => { e.preventDefault(); deep++; col.classList.add('over'); }); col.addEventListener('dragover', e => e.preventDefault()); col.addEventListener('dragleave', () => { if (--deep <= 0) { deep = 0; col.classList.remove('over'); } });
    col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); const l = find('leads', e.dataTransfer.getData('text/plain')); if (l) stageTo(l, stage); }); return col;
  }));
}
export function stageTo(l, stage) {
  if (l.stage === stage) return; const was = l.stage; change('leads', l.id, x => { x.stage = stage; x.seen = true; history(x, `Moved to ${STAGES[stage]}`); });
  toast(`${nameOf(l)}: ${STAGES[stage]}`, { label: 'Undo', run: () => change('leads', l.id, x => { x.stage = was; history(x, `Moved back to ${STAGES[was]}`); }) });
}

function list(id) {
  const n = s => live('leads').filter(l => (s === 'open' ? isOpen(l) : s === 'all' || l.stage === s)).length, rows = shown();
  const find1 = h('input', { type: 'search', placeholder: 'Search name, city, number, notes', 'aria-label': 'Search enquiries', value: V.q, 'data-f': 'leads-q', 'data-search': true, oninput: e => { V.q = e.target.value; on.draw('list'); } });
  return [h('div', { class: 'tools' }, find1, h('div', { class: 'seg', role: 'group', 'aria-label': 'View' }, iconBtn('list', 'List', () => { V.mode = 'list'; keep(); on.draw(); }, { on: V.mode === 'list' }), iconBtn('projects', 'Board', () => { V.mode = 'board'; keep(); on.draw(); }, { on: V.mode === 'board' })), iconBtn('more', 'More', e => menu(e.currentTarget, [...[['new', 'Newest first'], ['follow', 'Follow-up date first'], ['value', 'Biggest first'], ['name', 'Name A to Z']].map(([k, t]) => ({ label: (V.sort === k ? '✓ ' : '') + t, run: () => { V.sort = k; keep(); on.draw(); } })), { label: 'Download for Excel', icon: 'get', run: exportAll }]))),
    V.mode === 'board' && !id ? board() : [chips([['open', 'Open', n('open')], ['new', 'New', n('new')], ['talking', 'Talking', n('talking')], ['priced', 'Price sent', n('priced')], ['won', 'Won', n('won')], ['lost', 'Lost', n('lost')], ['all', 'All', n('all')]], V.q ? '' : V.stage, v => { V.stage = v; V.q = ''; keep(); on.draw('list'); }, 'Stage'),
      rows.length ? h('ul', { class: 'lines' }, rows.slice(0, 300).map(l => row(l, id))) : V.q ? empty('Nothing found', `No enquiry matches “${V.q}”.`) : live('leads').length ? empty('Nothing here', 'No enquiry is in this stage right now.') : empty('No enquiries yet', 'When someone fills a form on your website, they appear here at once. You can also add people who message you on Instagram or WhatsApp.', btn('Add an enquiry', () => addSheet(), { kind: 'hot', icon: 'plus' }))]];
}
function exportAll() {
  saveFile(`enquiries-${dayOf()}.csv`, csv([['Date', 'Name', 'Business', 'City', 'Country', 'Needs', 'Phone', 'Email', 'Stage', 'Value', 'Money', 'Follow up', 'Came from', 'Tags', 'Note'], ...live('leads').sort((a, b) => b.at - a.at).map(l => [dayOf(l.at), l.name, l.business, l.city, landName(l.country), l.need, l.phone, l.email, STAGES[l.stage], l.value ?? '', l.value ? l.money : '', l.follow, l.from, l.tags.join(', '), l.note])]), 'text/csv');
}

export function addSheet(start = {}) {
  const x = { country: 'IN', lang: 'en', plan: '', ...start }, f = {}, err = h('p', { class: 'err', role: 'alert', hidden: true });
  const input = (k, o = {}) => (f[k] = h(o.rows ? 'textarea' : 'input', { type: o.rows ? null : o.type || 'text', rows: o.rows, value: x[k] || '', placeholder: o.placeholder, autocomplete: 'off' }));
  f.country = pick(LANDS, x.country); f.plan = pick([['', 'Not sure yet'], ...PLANS.en.map((p, i) => [i, p[0]])], x.plan); f.lang = pick(Object.entries(LANGS), x.lang); f.from = pick([['instagram.com', 'Instagram'], ['whatsapp', 'WhatsApp'], ['phone-call', 'Phone call'], ['friend', 'A friend sent them'], ['in-person', 'Met in person'], ['other', 'Other']], 'instagram.com');
  const form = h('form', { class: 'form', novalidate: true, onsubmit: async e => {
    e.preventDefault(); const v = Object.fromEntries(Object.entries(f).map(([k, n]) => [k, n.value.trim()])); let phone = v.phone.replace(/[^\d+]/g, ''); if (phone && !phone.startsWith('+')) phone = '+' + (await import('../site/places.js')).COUNTRIES[v.country].dial + phone.replace(/^0+/, '');
    if (!v.name && !v.business) { err.textContent = 'Write a name or a business name.'; err.hidden = false; f.business.focus(); return; }
    save.disabled = true; try { const got = await add('leads', { ...v, phone, kind: 'manual', plan: v.plan === '' ? null : +v.plan, need: v.plan === '' ? '' : PLANS.en[v.plan][0], stage: 'new', seen: true, history: [{ at: Date.now(), text: 'Added by you' }] }); d.close(); to('leads/' + got.id); } catch (e2) { err.textContent = e2.message; err.hidden = false; save.disabled = false; }
  } }, h('div', { class: 'two' }, field('Business name', input('business')), field('Person', input('name')), field('WhatsApp or phone', input('phone', { type: 'tel' }), 'Country code is added for you.'), field('Email', input('email', { type: 'email' })), field('Country', f.country), field('City', input('city')), field('What they need', f.plan), field('Language', f.lang), field('How they found you', f.from)), field('Note', input('note', { rows: 3 })), err);
  const save = h('button', { type: 'submit', class: 'btn hot' }, 'Save enquiry'); form.append(h('div', { class: 'row end' }, save)); const d = sheet('Add an enquiry', form); f.business.focus();
}

function detail(id) {
  const l = find('leads', id); if (!l || l.trash) return null; if (!l.seen) queueMicrotask(() => change('leads', id, x => { x.seen = true; }, { quiet: true }));
  const zone = zoneOf(l), c = clockAt(zone), twins = live('leads').filter(x => x.id !== id && ((l.phone && x.phone === l.phone) || (l.email && x.email.toLowerCase() === l.email.toLowerCase()))), quotes = live('quotes').filter(q => q.leadId === id), projects = live('projects').filter(p => p.leadId === id);
  const land = h('div', { class: 'land-shape', 'aria-hidden': 'true' }); if (l.country) loadShapes().then(sh => { if (sh[l.country]) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 100 100'); p.setAttribute('d', outline(l.country)); s.append(p); land.replaceChildren(s); } }).catch(() => {});
  const noteBox = h('textarea', { rows: 2, placeholder: 'Write what you talked about', 'aria-label': 'New note', 'data-f': id + '.note-new' });
  const saveNote = () => { const t = noteBox.value.trim(); if (!t) { noteBox.focus(); return; } noteBox.value = ''; change('leads', id, x => { x.notes = [...x.notes, { at: Date.now(), text: t }]; }); };
  noteBox.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveNote(); });
  const talk = [...l.history.map(x => ({ ...x, k: 'did' })), ...l.notes.map((x, i) => ({ ...x, k: 'note', i }))].sort((a, b) => b.at - a.at);
  const follow = n => change('leads', id, x => { x.follow = n === null ? '' : addDays(n); });
  return [h('header', { class: 'top-line' }, iconBtn('back', 'Back to the list', () => to('leads'), { kind: 'back' }), h('div', { class: 'name' }, h('h2', { tabindex: -1 }, nameOf(l)), h('p', null, [l.business && l.name, l.city, landName(l.country)].filter(Boolean).join(', '))), land,
      iconBtn('more', 'More', e => menu(e.currentTarget, [{ label: 'Save to phone contacts', icon: 'person', run: () => saveFile(`${nameOf(l)}.vcf`, vcard(l), 'text/vcard') }, { label: 'Copy all details', icon: 'copy', run: () => copy([nameOf(l), l.name, l.phone, l.email, [l.city, landName(l.country)].join(' '), l.need, l.note].filter(Boolean).join('\n')) }, l.follow && { label: 'Put follow-up in my calendar', icon: 'cal', run: () => saveFile('follow-up.ics', ics(l), 'text/calendar') }, { label: 'Mark as not read', icon: 'eye', run: () => { to('leads'); change('leads', id, x => { x.seen = false; }); } }, { label: 'Move to bin', icon: 'bin', bad: true, run: () => { to('leads'); toBin('leads', id, nameOf(l)); } }]))),
    h('div', { class: 'row acts' }, (l.phone || l.email) && btn('Send a message', () => replySheet(l), { kind: 'hot', icon: l.phone ? 'wa' : 'mail' }), l.phone && go('Call', 'tel:' + l.phone, { icon: 'call', onclick: () => change('leads', id, x => { history(x, 'Called'); if (x.stage === 'new') x.stage = 'talking'; }) }), btn('Make a quote', () => to('quotes/new/' + id), { icon: 'quotes' })),
    c && h('p', { class: 'their-time ' + (c.good ? 'good' : '') }, icon('clock'), h('span', null, `It is ${c.text} there. ${c.good ? 'Good time to call.' : c.hour < 9 ? 'Early. Send a message instead.' : 'Late. Send a message instead.'}`, l.when && (l.kind === 'meet' ? ` Meeting: ${l.when} India time.` : ` They asked for: ${l.when.toLowerCase()}.`))),
    l.example && h('p', { class: 'warn' }, 'This is an example, not a real client.'),
    twins.length > 0 && h('p', { class: 'warn' }, 'Same number or email: ', twins.map(t => h('a', { href: '#leads/' + t.id }, `${nameOf(t)} (${STAGES[t.stage]})`))),
    section('Stage', chips(Object.entries(STAGES), l.stage, v => stageTo(l, v), 'Move to')),
    isOpen(l) && section('Follow up', h('div', { class: 'row' }, h('input', { type: 'date', value: l.follow, 'aria-label': 'Follow-up date', 'data-f': id + '.follow', onchange: e => change('leads', id, x => { x.follow = e.target.value; }) }), btn('Tomorrow', () => follow(1)), btn('In 3 days', () => follow(3)), btn('Next week', () => follow(7)), l.follow && btn('Clear', () => follow(null))), late(l) && h('p', { class: 'late' }, `This was due ${nearDay(l.follow)}.`)),
    section('Ready messages', h('div', { class: 'chips' }, replies().map(r => h('button', { type: 'button', onclick: () => replySheet(l, r) }, r.name)))),
    section('Notes and history', h('div', { class: 'add-note' }, noteBox, btn('Add note', saveNote)), h('ol', { class: 'talk' }, talk.map(t => h('li', { class: t.k }, h('time', null, when(t.at)), h('p', null, t.text), t.k === 'note' && iconBtn('x', 'Remove this note', async () => { if (await ask('Remove this note?', t.text, 'Remove', { kind: 'bad' })) change('leads', id, x => { x.notes = x.notes.filter(n => n.at !== t.at); }); }))))),
    (quotes.length > 0 || projects.length > 0) && section('Quotes and projects', h('ul', { class: 'links' }, quotes.map(q => h('li', null, h('a', { href: '#quotes/' + q.id }, icon('quotes'), `${q.no}, ${money(sums(q).total, q.money)}`), pill(q.status, q.status === 'accepted' ? 'Accepted' : q.status === 'sent' ? (q.opened ? 'Opened' : 'Sent') : q.status === 'draft' ? 'Draft' : 'Said no'))), projects.map(p => h('li', null, h('a', { href: '#projects/' + p.id }, icon('projects'), p.name), h('span', null, `${p.jobs.filter(j => j.done).length} of ${p.jobs.length} done`))))),
    section('Details', h('div', { class: 'two' }, field('Business', bound('leads', l, 'business', { loud: true })), field('Person', bound('leads', l, 'name', { loud: true })), field('Phone', bound('leads', l, 'phone', { type: 'tel', loud: true }), 'Start with + and the country code.'), field('Email', bound('leads', l, 'email', { type: 'email', loud: true })), field('City', bound('leads', l, 'city')), field('Country', bound('leads', l, 'country', { options: [['', 'Not known'], ...LANDS], loud: true, also: x => { x.zone = ''; if (!x.value) x.money = moneyOf(x.country); } })), field('Needs', bound('leads', l, 'need')), field('Language', bound('leads', l, 'lang', { options: Object.entries(LANGS) })),
      field('Deal value', h('div', { class: 'pair' }, bound('leads', l, 'value', { label: 'Deal value', type: 'number', placeholder: String(guess(l) || ''), also: (x, v) => { if (v && l.value == null) x.money = moneyOf(x.country); } }), bound('leads', l, 'money', { options: CURRENCIES.map(m => [m, m]), label: 'Money' }))), field('Tags', h('input', { value: l.tags.join(', '), placeholder: 'food, urgent', 'data-f': id + '.tags', onchange: e => change('leads', id, x => { x.tags = [...new Set(e.target.value.split(',').map(t => t.trim()).filter(Boolean))]; }, { quiet: true }) }), 'Put a comma between tags.')), field('What they wrote', bound('leads', l, 'note', { rows: 3 })),
      h('p', { class: 'soft' }, `${KIND[l.kind]}, ${when(l.at)}${l.from ? `. Came from ${adName(l.from) || l.from}` : ''}.`))];
}
const esc = t => String(t || '').replace(/([\\,;])/g, '\\$1').replace(/\n/g, '\\n');
const vcard = l => ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc([l.name || nameOf(l), l.name && l.business && `(${l.business})`].filter(Boolean).join(' '))}`, `N:${esc(l.name || nameOf(l))};;;;`, l.business && `ORG:${esc(l.business)}`, l.phone && `TEL;TYPE=CELL:${l.phone}`, l.email && `EMAIL:${l.email}`, `NOTE:${esc('MantejTech client. ' + l.need)}`, 'END:VCARD'].filter(Boolean).join('\r\n');
const ics = l => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MantejTech//Panel//EN', 'BEGIN:VEVENT', `UID:${l.id}-${l.follow}@mantejtech`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${l.follow.replaceAll('-', '')}`, `SUMMARY:${esc('Follow up: ' + nameOf(l))}`, `DESCRIPTION:${esc([l.phone, l.email, l.need].filter(Boolean).join('\n'))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Follow up', 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');

export default { name: 'Enquiries', list, detail, wide: () => V.mode === 'board', add: () => addSheet(), addLabel: 'Add enquiry', next: () => shown().map(l => l.id), sub: () => { const n = waiting(); return n ? `${plural(n, 'person is', 'people are')} waiting for your first reply` : `${plural(live('leads').filter(isOpen).length, 'open enquiry', 'open enquiries')}`; } };
export { fillIn, told, shortDay };
