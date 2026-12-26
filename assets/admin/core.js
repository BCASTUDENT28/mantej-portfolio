// What every screen of the panel shares: building the page, talking to the server, saving, dates and money
import { clockOf, COUNTRIES, countryName, MONEY, PRICES, SIGN } from '../site/places.js';

/* ---------- page pieces. Text always goes in as text, so nothing a visitor types can run ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PROPS = new Set(['checked', 'disabled', 'hidden', 'selected', 'open']);
export function h(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false || k === 'value') continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [p, x] of Object.entries(v)) n.style.setProperty(p, x);
    else if (PROPS.has(k)) n[k] = !!v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(9).filter(k => k != null && k !== false && k !== ''));
  if (attrs?.value != null) n.value = attrs.value;
  return n;
}
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.flat(9).filter(k => k != null && k !== false)); return n;
}
const ICONS = {
  today: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  leads: 'M3 13h5l1.5 3h5L16 13h5M3 13 6 5h12l3 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z', quotes: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6',
  projects: 'M4 5h4v14H4ZM10 5h4v9h-4ZM16 5h4v6h-4Z', money: 'M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 7l11-3v3M16 13h2', visitors: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
  website: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', sites: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM19 12l2-1-1.6-3.4-2.2.6-1.6-1.4.2-2.3L12 4l-1 2-2 .3-1.8-1.5-2.7 2.7L6 9.3 5.3 11 3 12l1.4 3.6 2.3-.3 1.4 1.6-.4 2.3L11.300 20l1-2 2-.2 1.700 1.600 2.800-2.600-1.300-1.900Z',
  outbox: 'M21 3 3 10.500l7 3 3 7.500ZM21 3 10 13.500',
  marketing: 'M4 10v5h4l9 5V5l-9 5ZM8 15l1 6h3l-1-4M20.500 10.500v4',
  plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12.500l4.500 4.500L19 7.500', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6',
  call: 'M6 3h3l1.500 5-2 1.500a12 12 0 0 0 6 6l1.500-2 5 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z', mail: 'M3 6h18v12H3ZM3 7l9 6 9-6', copy: 'M9 9h11v11H9ZM5 15H4V4h11v1', bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  meets: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', cal: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2', get: 'M12 4v11M7 11l5 5 5-5M5 20h14', put: 'M12 16V5M7 9l5-5 5 5M5 20h14', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', more: 'M4.5 12h1M11.5 12h1M18.5 12h1', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4', lock: 'M6 11h12v9H6ZM9 11V8a3 3 0 0 1 6 0v3', leave: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9',
  moon: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10Z', print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7Z', warn: 'M12 4 2.500 20h19ZM12 10v4M12 17h.01', qr: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2h-2ZM18 18h2v2h-2ZM18 14h2M14 18v2', note: 'M5 4h14v11l-5 5H5ZM14 20v-5h5', person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-5 3-7 8-7s8 2 8 7', list: 'M4 6h16M4 12h16M4 18h16', play: 'M7 4l12 8-12 8Z', same: 'M8 8h12v12H8ZM4 16V4h12',
};
const WA = 'M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.3-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200c0 1.300.9 2.500 1.100 2.700.1.2 1.900 2.900 4.500 4 1.700.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z';
export const icon = name => (name === 'wa' ? s('svg', { viewBox: '0 0 24 24', class: 'ic solid', 'aria-hidden': 'true' }, s('path', { d: WA })) : s('svg', { viewBox: '0 0 24 24', class: 'ic', 'aria-hidden': 'true' }, s('path', { d: ICONS[name] })));
export const btn = (label, onclick, o = {}) => h('button', { type: 'button', class: `btn ${o.kind || ''}`, onclick, title: o.title, disabled: o.disabled, 'data-f': o.f, 'aria-pressed': o.on == null ? null : String(o.on) }, o.icon && icon(o.icon), label && h('span', null, label));
export const iconBtn = (name, label, onclick, o = {}) => h('button', { type: 'button', class: `btn only ${o.kind || ''}`, 'aria-label': label, title: label, onclick, 'data-f': o.f, 'aria-pressed': o.on == null ? null : String(o.on) }, icon(name));
export const go = (label, href, o = {}) => h('a', { class: `btn ${o.kind || ''} ${label ? '' : 'only'}`, href, title: o.title, 'aria-label': label ? null : o.title, target: /^https?:/.test(href) ? '_blank' : null, rel: /^https?:/.test(href) ? 'noopener noreferrer' : null, onclick: o.onclick }, o.icon && icon(o.icon), label && h('span', null, label));

/* ---------- dates, money, places ---------- */
const DAYF = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
export const dayOf = (t = Date.now()) => DAYF.format(t);
export const addDays = (n, from = dayOf()) => { const d = new Date(from + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const daysTo = day => Math.round((Date.parse(day) - Date.parse(dayOf())) / 864e5);
export const shortDay = day => { if (!day) return ''; const d = new Date(day + 'T12:00:00Z'); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: day.slice(0, 4) === dayOf().slice(0, 4) ? undefined : 'numeric', timeZone: 'UTC' }); };
export const nearDay = day => { const n = daysTo(day); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days ago` : n < 7 ? `in ${n} days` : shortDay(day); };
export const when = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
export function ago(t) {
  const m = Math.floor((Date.now() - t) / 60e3); if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`; if (m < 24 * 60) return `${Math.floor(m / 60)} h ago`;
  const d = Math.floor(m / 1440); return d === 1 ? '1 day ago' : d < 30 ? `${d} days ago` : shortDay(dayOf(t));
}
export const CURRENCIES = [...new Set(Object.keys(PRICES).filter(k => k.length === 3))];
export const money = (n, code = 'INR') => (SIGN[code] || code + ' ') + (Math.round((n || 0) * 100) / 100).toLocaleString(code === 'INR' || code === 'NPR' ? 'en-IN' : 'en-US');
export const moneyOf = country => MONEY[country] || (country ? 'USD' : 'INR');
export const LANDS = Object.keys(COUNTRIES).map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
export const landName = c => (COUNTRIES[c] ? countryName(c) : '');
export const zoneOf = x => { const z = x.zone || (COUNTRIES[x.country] ? clockOf(x.country) : ''); try { new Intl.DateTimeFormat('en', { timeZone: z || 'UTC' }); return z; } catch { return ''; } };
export function clockAt(zone) {
  if (!zone) return null; const p = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
  return { hour: p[0] + p[1] / 60, text: new Date().toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }), good: p[0] >= 9 && p[0] < 20 };
}
export const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;
export const HOME = location.hostname === 'mantej.vercel.app' ? 'https://mantejtech.com' : location.origin; // links for clients always carry the real address
export const nameOf = x => x.business || x.name || x.phone || x.email || 'No name yet';
// the ads, by the campaign number in their link
const ADS = { g1: 'Websites, Jalandhar and Phagwara', g2: 'Maps, WhatsApp and QR menu', g3: 'Online stores, India', g4: 'Ads and Google search work', g5: 'Worldwide, English', g6: 'Automation and AI, India', g7: 'Logo and Instagram page', g8: 'MantejTech name', g9: 'Websites, all of India', m1: 'Website, Jalandhar and Phagwara', m2: 'Google Maps and WhatsApp', m3: 'Cafes and restaurants', m4: 'Online stores, India', m5: 'Meet Mantej', m6: 'Worldwide, English', m7: 'Saini Medical Store', m8: 'People who came before', m9: 'START HERE, WhatsApp' };
export const adName = from => { const [, who, n] = /^(google|meta)-ads(?:-([a-z]\d{1,3}))?$/.exec(from || '') || []; return who && `${who === 'google' ? 'Google' : 'Meta'} ad${n ? ` ${n.toUpperCase()}${ADS[n] ? `: ${ADS[n]}` : ''}` : 's'}`; };
export const waLink = (phone, text = '') => `https://wa.me/${phone.replace(/\D/g, '')}${text ? '?text=' + encodeURIComponent(text) : ''}`;

export const STAGES = { new: 'New', talking: 'Talking', priced: 'Price sent', won: 'Won', lost: 'Lost' };
export const QUOTE = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Said no' };
export const WORK = { next: 'Not started', building: 'Building', review: 'With client', live: 'Live', paused: 'Paused' };
export const pill = (key, label) => h('span', { class: 'pill s-' + key }, label);

/* ---------- the server ---------- */
const SAY = { origin: 'This page was opened from another address. Open the panel again.', 'slow-down': 'Too many tries. Wait 15 minutes, then try again.', storage: 'The database did not answer. Try again in a minute.', 'no-store': 'The database is not connected yet.', wrong: 'That password is not right.', 'wrong-code': 'That code is not right, or it was already used.', short: 'Use at least 12 characters.', 'too-big': 'This is too long to save.', bad: 'Something in this form could not be read.', late: 'This took too long. Start again.', 'not-in-bin': 'Move it to the bin first.', 'mail-many': 'You sent 25 emails in one day. The rest of the free emails are kept for your alerts. Try again tomorrow.', 'mail-form': 'Check the address, the subject and the message.' };
export const on = {}; // the app fills these in: login, draw
export async function api(ask, body) {
  let r; try { r = await fetch('/api/admin?do=' + ask, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json', 'X-MT': '1' } : {}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(45000) }); } catch { throw Object.assign(new Error('No internet, or the server did not answer.'), { code: 'offline' }); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j;
  if (r.status === 401) on.login?.();
  throw Object.assign(new Error(SAY[j.error] || (r.status === 401 ? 'Please log in again.' : 'Something went wrong. Try again.')), { code: j.error, data: j });
}

/* ---------- everything the panel knows, and saving ---------- */
export const S = { leads: [], quotes: [], projects: [], sites: [], replies: [], links: [], costs: [], meets: [], letters: [], checks: {}, log: [], site: {}, business: {}, alerts: {}, outreach: {}, rev: 0 };
export async function load() { Object.assign(S, await api('all')); }
export const live = set => S[set].filter(x => !x.trash);
export const find = (set, id) => S[set].find(x => x.id === id);
const swap = (set, item) => { const i = S[set].findIndex(x => x.id === item.id); if (i < 0) S[set].push(item); else S[set][i] = item; };
// remembers how new our copy is. A gap means another device or a client changed something too.
export const heard = got => { if (got.was > S.rev) S.behind = true; S.rev = Math.max(S.rev, got.rev || 0); };
const lines = new Map(); let open = 0;
export const saving = () => open > 0;
addEventListener('beforeunload', e => { if (open) e.preventDefault(); });
const mark = n => { open += n; document.body.classList.toggle('saving', open > 0); };

// Shows the change at once, then saves it. If a client or another device changed the same record, the change is put on top of theirs.
export function change(set, id, fn, o = {}) {
  const before = find(set, id), shown = structuredClone(before); fn(shown); swap(set, shown); if (!o.quiet) on.draw?.(); else on.draw?.('list');
  const line = lines.get(id) || { base: before, wait: 0, last: Promise.resolve() }; lines.set(id, line); line.wait++; mark(1);
  const job = line.last.then(async () => {
    let base = line.base;
    for (let turn = 0; ; turn++) {
      const next = structuredClone(base); fn(next); next.rev = base.rev;
      try { const got = await api('save', { set, item: next }); line.base = got.item; heard(got); break; } catch (e) { if (e.code !== 'changed' || turn > 2) throw e; base = line.base = e.data.item; }
    }
    if (line.wait === 1) { const was = JSON.stringify(find(set, id)), now = line.base; swap(set, now); if (was !== JSON.stringify(now) && !o.quiet) on.draw?.(); }
    return line.base;
  }).catch(e => {
    if (line.base && line.wait === 1) api('all').then(a => { Object.assign(S, a); on.draw?.(); }).catch(() => {});
    if (e.code !== 'login') toast(`Not saved. ${e.message}`, { label: 'Try again', run: () => change(set, id, fn, o) }, true); return null;
  }).finally(() => { line.wait--; mark(-1); if (!line.wait) lines.delete(id); });
  line.last = job; return job;
}
export async function add(set, item) { mark(1); try { const got = await api('save', { set, item }); swap(set, got.item); heard(got); on.draw?.(); return got.item; } finally { mark(-1); } }
export const history = (x, text) => { x.history = [...(x.history || []), { at: Date.now(), text }]; };
export function toBin(set, id, name) { change(set, id, x => { x.trash = Date.now(); }); toast(`${name} moved to the bin`, { label: 'Undo', run: () => change(set, id, x => { x.trash = 0; }) }); }

/* ---------- small windows ---------- */
export function sheet(title, body, o = {}) {
  const d = h('dialog', { class: 'sheet ' + (o.kind || ''), 'aria-label': title }, h('header', null, h('h2', { tabindex: -1, autofocus: true }, title), iconBtn('x', 'Close', () => d.close())), h('div', { class: 'sheet-in' }, body));
  d.addEventListener('close', () => { d.remove(); o.closed?.(); }); d.addEventListener('mousedown', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
export const ask = (title, text, yes, o = {}) => new Promise(done => {
  let said = false; const d = sheet(title, [h('p', null, text), h('div', { class: 'row end' }, btn('Cancel', () => d.close()), btn(yes, () => { said = true; d.close(); }, { kind: o.kind || 'hot' }))], { kind: 'small', closed: () => done(said) });
});
let toasts;
export function toast(text, action, bad) {
  toasts ||= document.body.appendChild(h('div', { class: 'toasts', role: 'status', popover: 'manual' }));
  const t = h('p', { class: bad ? 'bad' : '' }, h('span', null, text), action && h('button', { type: 'button', onclick: () => { t.remove(); action.run(); } }, action.label), h('button', { type: 'button', class: 'shut', 'aria-label': 'Close', onclick: () => t.remove() }, icon('x')));
  toasts.append(t); while (toasts.childElementCount > 3) toasts.firstChild.remove(); try { toasts.hidePopover(); } catch { /* was closed */ } toasts.showPopover?.(); setTimeout(() => t.remove(), action ? 9000 : 4500); // on top of any open window
}
export function menu(from, items) {
  const m = h('div', { class: 'menu', popover: 'auto', role: 'menu' }, items.filter(Boolean).map(i => h(i.href ? 'a' : 'button', { role: 'menuitem', type: i.href ? null : 'button', href: i.href, target: i.href && /^https?:/.test(i.href) ? '_blank' : null, rel: i.href ? 'noopener noreferrer' : null, class: i.bad ? 'bad' : '', onclick: () => { m.hidePopover(); i.run?.(); } }, i.icon && icon(i.icon), i.label)));
  m.addEventListener('toggle', e => { if (e.newState === 'closed') m.remove(); });
  m.addEventListener('keydown', e => { const all = [...m.children], n = all.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(n + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus(); } });
  document.body.append(m); m.showPopover(); const r = from.getBoundingClientRect(), w = m.offsetWidth, t = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; m.style.top = (r.bottom + t + 12 > innerHeight ? Math.max(8, r.top - t - 6) : r.bottom + 6) + 'px'; m.firstElementChild.focus();
}
export async function copy(text, said = 'Copied') { try { await navigator.clipboard.writeText(text); toast(said); } catch { sheet('Copy this', h('textarea', { rows: 5, readonly: true, value: text }), { kind: 'small' }); } }
export function saveFile(name, text, type = 'text/plain') { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// a sheet for Excel. A leading = + - @ is made harmless, so a visitor cannot send a formula.
export const csv = rows => '\ufeff' + rows.map(r => r.map(v => { const t = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(t) && !/^[+-]?[\d\s.]+$/.test(t) ? "'" + t : t).replaceAll('"', '""')}"`; }).join(',')).join('\r\n');

/* ---------- form pieces ---------- */
let n = 0;
export function field(label, input, hint) { const id = input.id || (input.id = 'f' + ++n); return h('div', { class: 'field' }, h('label', { for: id }, label), input, hint && h('small', null, hint)); }
export const pick = (options, value, onchange, o = {}) => h('select', { value: value ?? '', onchange: e => onchange?.(e.target.value), 'data-f': o.f, 'aria-label': o.label }, options.map(([v, t]) => h('option', { value: v }, t)));
// an input that saves itself when you leave it
export function bound(set, x, key, o = {}) {
  const read = e => (o.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value);
  const put = e => { const v = read(e); if (v === find(set, x.id)?.[key]) return; change(set, x.id, y => { y[key] = v; o.also?.(y, v); }, { quiet: !o.loud }); };
  const f = `${x.id}.${key}`; if (o.options) return h('select', { value: x[key] ?? '', onchange: put, 'data-f': f, 'aria-label': o.label }, o.options.map(([v, t]) => h('option', { value: v }, t)));
  return h(o.rows ? 'textarea' : 'input', { type: o.rows ? null : o.type || 'text', rows: o.rows, value: x[key] ?? '', placeholder: o.placeholder, inputmode: o.type === 'number' ? 'decimal' : null, step: o.type === 'number' ? 'any' : null, min: o.type === 'number' ? 0 : null, onchange: put, 'data-f': f, 'aria-label': o.label });
}
export const chips = (options, value, onpick, label) => h('div', { class: 'chips', role: 'group', 'aria-label': label }, options.map(([v, t, count]) => h('button', { type: 'button', 'aria-pressed': String(v === value), 'data-f': `chip-${label}-${v}`, onclick: () => onpick(v) }, t, count != null && h('i', null, String(count)))));
export const empty = (title, text, ...more) => h('div', { class: 'empty' }, h('h3', null, title), h('p', null, text), more.length ? h('div', { class: 'row' }, more) : null);
export const section = (title, ...kids) => h('section', { class: 'box' }, title && h('h3', null, title), kids);
export const store = { get(k) { try { return JSON.parse(localStorage.getItem('mt.panel.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mt.panel.' + k, JSON.stringify(v)); } catch { /* private window */ } } };
export const to = path => { location.hash = path; };
