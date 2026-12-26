// The panel: login, the frame around every screen, moving between them, search and keyboard shortcuts
import { $, $$, api, btn, dayOf, go, h, icon, iconBtn, landName, live, load, menu, nameOf, on, S, saving, sheet, STAGES, store, to, toast } from './core.js';
import today, { jobs } from './today.js';
import leads, { waiting } from './leads.js';
import quotes, { newQuote } from './quotes.js';
import { projects, sites, trouble } from './work.js';
import meets, { coming } from './meets.js';
import moneyView from './money.js';
import visitors from './visitors.js';
import marketing from './marketing.js';
import outbox, { queue } from './outbox.js';
import website, { unsaved } from './website.js';
import settings from './settings.js';
import { canMail, mailSheet } from './mail.js';
import { hideTip } from './charts.js';

quotes.make = async a => 'quotes/' + (await newQuote(a)).id;
const VIEWS = { today, leads, outbox, meets, quotes, projects, money: moneyView, marketing, visitors, website, sites, settings }, KEYS = { today: 't', leads: 'e', outbox: 'o', meets: 'b', quotes: 'q', projects: 'p', money: 'm', marketing: 'r', visitors: 'v', website: 'w', sites: 'c', settings: 's' };
const root = $('#app'), touch = matchMedia('(pointer: coarse)').matches;
const theme = v => { if (v) store.set('theme', v); const t = v || store.get('theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
theme();

/* ---------- before you are in ---------- */
function gate(state) {
  document.title = 'Log in | MantejTech'; stop(); const brand = h('p', { class: 'mark' }, 'MantejTech', h('sup', null, '™'));
  if (!state.store || !state.password) {
    const step = (ok, title, text) => h('li', { class: ok ? 'ok' : '' }, h('b', null, title), h('p', null, text));
    root.replaceChildren(h('main', { class: 'gate setup' }, brand, h('h1', null, 'Three steps to switch it on'), h('p', null, 'Do this once in Vercel. Your website keeps working while you do it.'), h('ol', null,
      step(state.store, 'Connect the database', 'Open your project in Vercel. Go to Storage, choose MongoDB Atlas, pick the free plan and connect it to this project.'),
      step(state.password, 'Choose your password', 'In the same project go to Settings, then Environment Variables. Add ADMIN_PASSWORD with at least 12 characters. Do not send it to anyone.'),
      step(false, 'Deploy again', 'Go to Deployments, open the menu on the newest one and choose Redeploy. Then come back here.')), h('div', { class: 'row' }, btn('Check again', () => location.reload(), { kind: 'hot' }), go('Open Vercel', 'https://vercel.com/dashboard', { icon: 'out' })))); return;
  }
  const pass = h('input', { id: 'pass', type: 'password', autocomplete: 'current-password', required: true }), code = h('input', { id: 'code', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 12 }), codeBox = h('div', { class: 'field', hidden: true }, h('label', { for: 'code' }, 'Code from your phone'), code, h('small', null, 'Lost your phone? Use one of your spare codes.')), err = h('p', { class: 'err', role: 'alert', hidden: true }), b = h('button', { type: 'submit', class: 'btn hot' }, 'Log in');
  const see = h('button', { type: 'button', class: 'btn only', 'aria-label': 'Show password', 'aria-pressed': 'false', onclick: () => { const v = pass.type === 'password'; pass.type = v ? 'text' : 'password'; see.setAttribute('aria-pressed', v); } }, icon('eye'));
  root.replaceChildren(h('main', { class: 'gate' }, brand, h('h1', null, 'Your panel'), h('form', { class: 'form', onsubmit: async e => {
    e.preventDefault(); b.disabled = true; b.textContent = 'Checking…'; err.hidden = true;
    try { await api('login', { password: pass.value, code: code.value }); await start(); return; } catch (x) { if (x.code === 'code') { codeBox.hidden = false; code.focus(); } else { err.textContent = x.message; err.hidden = false; (codeBox.hidden ? pass : code).select(); } } b.disabled = false; b.textContent = 'Log in';
  } }, h('input', { type: 'text', autocomplete: 'username', value: 'mantej', hidden: true, 'aria-hidden': 'true', tabindex: -1 }), h('div', { class: 'field' }, h('label', { for: 'pass' }, 'Password'), h('div', { class: 'pair eye' }, pass, see)), codeBox, err, b), h('a', { class: 'quiet', href: '/' }, 'Go to the website'))); pass.focus();
}
on.login = async () => { if ($('.gate')) return; $$('dialog').forEach(d => d.close()); gate(await api('state').catch(() => ({ store: true, password: true }))); };

/* ---------- the frame ---------- */
let body, listBox, detailBox, titleBox, where = { view: 'today', id: '' };
const link = (k, label) => h('a', { href: '#' + k, 'data-nav': k }, icon(k), h('span', null, label || VIEWS[k].name), h('i', { class: 'count', hidden: true }));
function frame() {
  const side = h('nav', { class: 'side-nav', 'aria-label': 'Panel' }, h('a', { class: 'mark', href: '#today' }, 'MantejTech', h('sup', null, '™')), h('button', { type: 'button', class: 'find', onclick: palette }, icon('search'), h('span', null, 'Search or do'), h('kbd', null, navigator.platform.startsWith('Mac') ? '⌘K' : 'Ctrl K')),
    ['today', 'leads', 'outbox', 'meets', 'quotes', 'projects', 'money'].map(k => link(k)), h('hr'), ['marketing', 'visitors', 'website', 'sites'].map(k => link(k)), h('span', { class: 'grow' }), link('settings'), h('button', { type: 'button', class: 'me', onclick: e => menu(e.currentTarget, own()) }, icon('person'), h('span', null, 'Mantej'), icon('more')));
  const low = h('nav', { class: 'low-nav', 'aria-label': 'Panel' }, link('today'), link('leads'), link('quotes'), link('projects'), h('button', { type: 'button', 'data-nav': 'more', onclick: e => menu(e.currentTarget, [...['outbox', 'meets', 'money', 'marketing', 'visitors', 'website', 'sites', 'settings'].map(k => ({ label: VIEWS[k].name, icon: k, run: () => to(k) })), ...own()]) }, icon('more'), h('span', null, 'More'), h('i', { class: 'count', hidden: true })));
  titleBox = h('header', { class: 'head' }); listBox = h('div', { class: 'pane list' }); detailBox = h('div', { class: 'pane detail', hidden: true }); body = h('div', { class: 'panes' }, listBox, detailBox);
  root.replaceChildren(h('a', { class: 'skip', href: '#main', onclick: e => { e.preventDefault(); $('#main').focus(); } }, 'Skip to the page'), side, h('main', { id: 'main', tabindex: -1 }, S.local && h('p', { class: 'local' }, 'Practice copy on this computer, with made-up clients. Your real panel starts empty.'), titleBox, body), low);
}
const own = () => [canMail() && { label: 'Write an email', icon: 'mail', run: () => mailSheet() }, { label: 'Light', icon: 'today', run: () => theme('light') }, { label: 'Dark', icon: 'moon', run: () => theme('dark') }, { label: 'Same as my device', icon: 'settings', run: () => theme('auto') }, { label: 'Open my website', icon: 'out', href: '/' }, !touch && { label: 'Keyboard shortcuts', icon: 'list', run: help }, { label: 'Log out', icon: 'leave', run: async () => { await api('logout', {}).catch(() => {}); location.reload(); } }];

/* ---------- drawing. Keeps your place, your cursor and half-typed words ---------- */
let late = false;
const fill = (box, kids) => box.replaceChildren(...[kids].flat(9).filter(k => k != null && k !== false && k !== ''));
function hold(run) {
  const a = document.activeElement, f = a?.dataset?.f, typed = f && 'value' in a && a.type !== 'checkbox' ? { v: a.value, s: a.selectionStart, e: a.selectionEnd } : null, y = [scrollY, listBox?.scrollTop, detailBox?.scrollTop]; run(); hideTip();
  if (listBox) { listBox.scrollTop = y[1]; detailBox.scrollTop = y[2]; } if (Math.abs(scrollY - y[0]) > 1) scrollTo(0, y[0]);
  if (f && !a.isConnected) { const n = $(`[data-f="${CSS.escape(f)}"]`); if (n) { n.focus({ preventScroll: true }); if (typed && 'value' in n && n.tagName !== 'SELECT') { if (n.dataset.f.endsWith('-new') || n.type === 'search') n.value = n.value || typed.v; try { n.setSelectionRange(typed.s, typed.e); } catch { /* not a text box */ } } } }
}
function draw(only) {
  if (!body) return; const v = VIEWS[where.view];
  hold(() => {
    let d = null; if (where.id && v.detail) { d = v.detail(where.id, where.arg); if (!d) { queueMicrotask(() => to(where.view)); return; } }
    if (only !== 'list' || !detailBox.childElementCount) if (d) fill(detailBox, d); else detailBox.replaceChildren();
    detailBox.hidden = !d; body.className = `panes ${d ? 'open' : ''} ${v.solo ? 'solo' : ''} ${v.full ? 'full' : ''} v-${where.view}`; root.classList.toggle('reading', !!d); fill(listBox, v.list(where.id));
    const n = (v.title || (() => v.name))(), more = v.more?.();
    fill(titleBox, [h('div', null, h('h1', null, n), h('p', null, v.sub?.())), h('div', { class: 'row' }, v.extra?.(), v.add && btn(v.addLabel, v.add, { icon: 'plus' }), more && iconBtn('more', 'More', e => menu(e.currentTarget, more)), iconBtn('search', 'Search', palette, { kind: 'only-small' }))]);
  }); marks();
}
function marks() {
  const n = { today: jobs().length, leads: waiting(), outbox: queue().length, meets: coming().length, sites: live('sites').filter(s => trouble(s).some(t => t.bad)).length }; n.more = n.sites + n.meets + n.outbox;
  $$('[data-nav]').forEach(a => { const k = a.dataset.nav, c = $('.count', a), cur = k === where.view || (k === 'more' && ['outbox', 'meets', 'money', 'marketing', 'visitors', 'website', 'sites', 'settings'].includes(where.view)); if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); c.hidden = !n[k]; c.textContent = n[k] || ''; });
  document.title = `${n.leads ? `(${n.leads}) ` : ''}${VIEWS[where.view].name} | MantejTech`; try { n.leads ? navigator.setAppBadge?.(n.leads) : navigator.clearAppBadge?.(); } catch { /* not installed */ }
}
on.draw = draw;
async function route() {
  const [view, id = '', arg = ''] = decodeURIComponent(location.hash.slice(1)).split('/'), v = VIEWS[view] ? view : 'today', was = where;
  if (id === 'new' && VIEWS[v].make) { try { location.replace('#' + await VIEWS[v].make(arg)); } catch (e) { toast(e.message, null, true); location.replace('#' + v); } return; }
  where = { view: v, id, arg }; if (was.view !== v) VIEWS[v].enter?.(); if (was.id !== id) detailBox.replaceChildren(); draw();
  if (was.view !== v || (!!was.id !== !!id && innerWidth < 1000)) scrollTo(0, 0); detailBox.scrollTop = 0;
  if (id && was.id !== id && !$('dialog[open]')) $('h2', detailBox)?.focus({ preventScroll: true });
}

/* ---------- search and shortcuts ---------- */
function palette() {
  if ($('.palette')) return; const box = h('input', { type: 'search', placeholder: 'A name, number, city, or what you want to do', 'aria-label': 'Search or do', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'found' }), out = h('div', { id: 'found', role: 'listbox' }); let at = 0, rows = [];
  const acts = [['Add an enquiry', 'plus', () => leads.add()], ['Write a quote', 'plus', () => quotes.add()], ...(canMail() ? [['Write an email', 'mail', () => mailSheet()]] : []), ['Read the emails that wait for your yes', 'outbox', () => to('outbox')], ['Start a project', 'plus', () => projects.add()], ['Add a cost', 'plus', () => moneyView.add()], ['Make a tracked link or QR code', 'qr', () => { to('visitors'); visitors.add(); }], ['Share a ready post', 'marketing', () => to('marketing')], ['Change when people can book', 'meets', () => to('meets')], ['Change my prices', 'website', () => to('website')], ['Send a test alert', 'bell', () => to('settings/alerts')], ['Download a backup', 'get', () => to('settings/backup')], ['Open my website', 'out', () => open('/', '_blank', 'noopener')], ...Object.keys(VIEWS).map(k => [VIEWS[k].name, k, () => to(k)])];
  const search = () => {
    const w = box.value.toLowerCase().split(/\s+/).filter(Boolean), ok = t => w.every(x => t.toLowerCase().includes(x)), num = box.value.replace(/\D/g, ''), hit = [];
    if (w.length) {
      live('leads').filter(l => ok([l.name, l.business, l.city, landName(l.country), l.email, l.phone, l.need, ...l.tags].join(' ')) || (num.length > 3 && l.phone.includes(num))).sort((a, b) => b.at - a.at).slice(0, 7).forEach(l => hit.push(['leads', nameOf(l), `${STAGES[l.stage]}, ${l.city || landName(l.country)}`, () => to('leads/' + l.id)]));
      live('quotes').filter(q => ok([q.no, q.title, q.name, q.business].join(' '))).slice(0, 5).forEach(q => hit.push(['quotes', `${q.no}, ${nameOf(q)}`, q.title, () => to('quotes/' + q.id)]));
      live('projects').filter(p => ok(p.name + ' ' + p.client)).slice(0, 5).forEach(p => hit.push(['projects', p.name, p.client, () => to('projects/' + p.id)])); live('sites').filter(s => ok(s.name + ' ' + s.url)).slice(0, 5).forEach(s => hit.push(['sites', s.name, s.url, () => to('sites/' + s.id)]));
    } else live('leads').sort((a, b) => b.edited - a.edited).slice(0, 4).forEach(l => hit.push(['leads', nameOf(l), STAGES[l.stage], () => to('leads/' + l.id)]));
    acts.filter(a => ok(a[0])).slice(0, w.length ? 8 : 9).forEach(a => hit.push([a[1], a[0], '', a[2]]));
    rows = hit.map((r, i) => h('div', { role: 'option', id: 'opt' + i, onclick: () => pick(i), onpointermove: () => { if (at !== i) { at = i; light(); } } }, icon(r[0]), h('b', null, r[1]), h('small', null, r[2]))); rows.run = hit.map(r => r[3]); at = 0; fill(out, rows.length ? rows : h('p', { class: 'soft' }, 'Nothing found.')); light();
  };
  const light = () => { rows.forEach((r, i) => r.setAttribute('aria-selected', i === at)); rows[at]?.scrollIntoView({ block: 'nearest' }); box.setAttribute('aria-activedescendant', 'opt' + at); }, pick = i => { const run = rows.run[i]; d.close(); run?.(); };
  box.addEventListener('input', search); box.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % Math.max(1, rows.length); light(); } else if (e.key === 'Enter') { e.preventDefault(); pick(at); } });
  const d = h('dialog', { class: 'palette', 'aria-label': 'Search' }, box, out); d.addEventListener('close', () => d.remove()); d.addEventListener('mousedown', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); search(); box.focus();
}
const help = () => sheet('Keyboard shortcuts', h('dl', { class: 'facts keys' }, [['Ctrl K', 'Search anything or do anything'], ['/', 'Search this list'], ['N', 'Add an enquiry'], ['J and K', 'Next and previous in the list'], ['Esc', 'Back to the list'], ...Object.entries(KEYS).map(([k, c]) => [`G then ${c.toUpperCase()}`, VIEWS[k].name])].map(([k, t]) => h('div', null, h('dt', null, h('kbd', null, k)), h('dd', null, t)))), { kind: 'small' });
let g = 0;
addEventListener('keydown', e => {
  if (!body || $('.gate')) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === 'Escape' && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.target.blur(); return; }
  const k = e.key.toLowerCase(); if (Date.now() - g < 1200) { g = 0; const v = Object.keys(KEYS).find(x => KEYS[x] === k); if (v) { to(v); return; } }
  if (k === 'g') g = Date.now(); else if (k === '/') { e.preventDefault(); const s = $('[data-search]'); s ? s.focus() : palette(); } else if (k === 'n') { e.preventDefault(); leads.add(); } else if (k === '?') help(); else if (k === 'escape' && where.id) to(where.view);
  else if ((k === 'j' || k === 'k') && VIEWS[where.view].next) { const ids = VIEWS[where.view].next(), i = ids.indexOf(where.id), n = ids[i < 0 ? 0 : Math.max(0, Math.min(ids.length - 1, i + (k === 'j' ? 1 : -1)))]; if (n) to(`${where.view}/${n}`); }
});
addEventListener('beforeunload', e => { if (unsaved()) e.preventDefault(); });

/* ---------- staying up to date: looks every 30 seconds while the panel is on screen ---------- */
let timer = 0; const stop = () => { clearInterval(timer); body = null; };
async function pulse(force) {
  if (!body || document.hidden || saving()) return;
  try {
    const { rev } = await api('rev'); if (rev === S.rev && !S.behind && !force && !late) return;
    const a = document.activeElement, busy = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'search' && a.value !== a.defaultValue; if (busy || $('dialog[open]')) { late = true; return; }
    const before = new Set(live('leads').filter(l => !l.seen).map(l => l.id)); await load(); S.behind = false; late = false; draw();
    const fresh = live('leads').filter(l => !l.seen && !before.has(l.id)); if (fresh.length) toast(fresh.length > 1 ? `${fresh.length} people wrote to you` : `${nameOf(fresh[0])}: ${(fresh[0].history.at(-1)?.text || 'New').split('\n')[0]}`, { label: 'Open', run: () => to('leads/' + fresh[0].id) });
  } catch { /* tries again next time */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pulse(); });
async function start() {
  await load(); S.behind = false; frame(); await route(); clearInterval(timer); timer = setInterval(pulse, 30000);
  let day = dayOf(); setInterval(() => { if (body && dayOf() !== day) { day = dayOf(); draw(); } }, 60000);
}
addEventListener('hashchange', () => { if (body) route(); });
navigator.serviceWorker?.addEventListener('message', e => { if (typeof e.data?.open === 'string') { location.hash = e.data.open; pulse(true); } });

try { const state = await api('state'); if (state.in) await start(); else gate(state); } catch (e) { root.replaceChildren(h('main', { class: 'gate' }, h('h1', null, 'The panel could not open'), h('p', null, e.message), btn('Try again', () => location.reload(), { kind: 'hot' }))); }
