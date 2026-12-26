// The first screen: what needs you now, who you can call, and how the month is going
import { addDays, ago, api, btn, change, clockAt, dayOf, daysTo, find, go, h, history, icon, landName, live, money, nameOf, nearDay, on, plural, S, section, shortDay, toast, when, zoneOf } from './core.js';
import { sums } from '../quote/paper.js';
import { replies, replySheet } from './replies.js';
import { payDue, paySheet } from './quotes.js';
import { trouble } from './work.js';
import { spark } from './charts.js';
import { queue } from './outbox.js';
import { coming, HOW, soon, start, timeOf, unsure, who as metWho, outcome } from './meets.js';

const isOpen = l => l.stage !== 'won' && l.stage !== 'lost';
const reply = name => replies().find(r => r.name === name);

// every job in one list, most urgent first
export function jobs() {
  const out = [], today = dayOf(), push = (rank, tone, ic, title, note, href, act) => out.push({ rank, tone, ic, title, note, href, act });
  const met = coming(), booked = new Set(met.map(m => m.leadId));
  for (const m of met) if (m.start - Date.now() < 20 * 36e5) push(m.start - Date.now() < 36e5 ? -1 : .2, 'now', 'meets', `Meeting with ${metWho(m)} ${soon(m)}`, [timeOf(m.start), HOW[m.how], landName(m.country), m.note].filter(Boolean).join(', '), '#meets', start(m));
  for (const m of unsure()) push(2.2, '', 'meets', `Did you meet ${metWho(m)}?`, `${shortDay(dayOf(m.start))}, ${timeOf(m.start)}`, '#meets', [btn('Yes', () => outcome(m, 'done')), btn('No', () => outcome(m, 'missed'))]);
  const mails = queue(); if (mails.length) push(1.5, 'now', 'outbox', `${plural(mails.length, 'email waits', 'emails wait')} for your yes`, mails.slice(0, 3).map(nameOf).join(', ') + (mails.length > 3 ? ` and ${mails.length - 3} more` : ''), '#outbox', go('Read', '#outbox/' + mails[0].id));
  for (const l of live('leads')) {
    if (!l.seen && l.kind === 'meet' && booked.has(l.id)) push(.4, 'now', 'leads', `${nameOf(l)} booked a meeting`, [l.when && `${l.when} India time`, landName(l.country), ago(l.edited || l.at)].filter(Boolean).join(', '), '#leads/' + l.id, btn('Message', () => replySheet(l), { icon: l.phone ? 'wa' : 'mail' }));
    else if (!l.seen) push(l.kind === 'call' ? 0 : 1, 'now', l.kind === 'call' ? 'call' : 'leads', l.kind === 'call' ? `${nameOf(l)} asked for a call` : `${nameOf(l)} is waiting for a reply`, [l.need, l.when && `best time: ${l.when.toLowerCase()}`, landName(l.country), ago(l.edited || l.at)].filter(Boolean).join(', '), '#leads/' + l.id, btn('Message', () => replySheet(l), { icon: l.phone ? 'wa' : 'mail' }));
    else if (l.follow && l.follow <= today && isOpen(l)) push(l.follow < today ? 3 : 4, l.follow < today ? 'late' : '', 'clock', `Follow up with ${nameOf(l)}`, [`Due ${nearDay(l.follow)}`, l.need].filter(Boolean).join(', '), '#leads/' + l.id, [btn('Message', () => replySheet(l, l.stage === 'priced' ? reply('Gentle reminder') : undefined), { icon: l.phone ? 'wa' : 'mail' }), btn('Later', () => { change('leads', l.id, x => { x.follow = addDays(2); }); toast(`Moved to ${shortDay(addDays(2))}`); })]);
  }
  for (const q of live('quotes')) {
    const who = nameOf(q), lead = find('leads', q.leadId);
    if (q.status === 'sent' && q.until && daysTo(q.until) >= 0 && daysTo(q.until) <= 3) push(5, '', 'quotes', `Price for ${who} ends ${nearDay(q.until)}`, `${q.no}, ${money(sums(q).total, q.money)}${q.opened ? ', they opened it' : ', not opened yet'}`, '#quotes/' + q.id, lead && btn('Remind them', () => replySheet(lead, reply('Gentle reminder'))));
    else if (q.status === 'sent' && Date.now() - (q.sentAt || q.at) > 2 * 864e5 && !(lead?.follow >= today)) push(6, '', 'quotes', q.opened ? `${who} read the quote but has not answered` : `${who} has not opened the quote`, `${q.no}, sent ${ago(q.sentAt || q.at)}`, '#quotes/' + q.id, lead && btn('Remind them', () => replySheet(lead, reply('Gentle reminder'))));
    if (q.status === 'accepted' && !live('projects').some(p => p.quoteId === q.id)) push(2, 'good', 'projects', `${who} said yes. Start the project`, `${q.no}, ${money(sums(q).total, q.money)}`, '#quotes/' + q.id, go('Start', '#projects/new/' + q.id, { icon: 'plus' }));
    const due = payDue(q); if (due) push(3.5, '', 'money', `Collect ${money(due, q.money)} from ${who}`, `${q.no}${sums(q).nextName ? ', ' + sums(q).nextName.toLowerCase() : ''}`, '#quotes/' + q.id, [lead && btn('Ask', () => replySheet(lead, reply('Payment reminder'))), btn('Paid', () => paySheet(q))]);
  }
  for (const p of live('projects')) if (p.due && !['live', 'paused'].includes(p.stage) && daysTo(p.due) <= 3) push(daysTo(p.due) < 0 ? 2.5 : 4.5, daysTo(p.due) < 0 ? 'late' : '', 'projects', `${p.name} for ${p.client || 'your client'} is due ${nearDay(p.due)}`, `${p.jobs.filter(j => j.done).length} of ${p.jobs.length} jobs done`, '#projects/' + p.id);
  for (const w of live('sites')) for (const t of trouble(w)) push(t.bad ? .5 : 5.5, t.bad ? 'late' : '', 'sites', `${w.name || w.url}: ${t.text}`, t.note || '', '#sites/' + w.id);
  return out.sort((a, b) => a.rank - b.rank);
}

function setup() {
  const todo = [
    !S.alerts.devices && !S.alerts.telegram && !S.alerts.mail && ['Get an alert on your phone for every enquiry', '#settings/alerts'],
    !S.business.name && ['Add your business details for quotes', '#settings/business'],
    !S.business.upi && !S.business.payOther && !S.business.payLink && ['Add how clients can pay you', '#settings/business'],
    !live('sites').length && ['Add client websites, so you know when one goes down', '#sites'],
    !S.totp && !S.local && ['Add a phone code to your login', '#settings/safety'],
  ].filter(Boolean); if (!todo.length) return null;
  return section('Finish setting up', h('ul', { class: 'links' }, todo.map(([t, href]) => h('li', null, h('a', { href }, t, icon('next'))))));
}
// whose working hours cover this moment, drawn on your own day
function callNow() {
  const list = live('leads').filter(l => isOpen(l) && l.phone).map(l => ({ l, zone: zoneOf(l) })).filter(x => x.zone).map(x => ({ ...x, c: clockAt(x.zone) })).sort((a, b) => b.c.good - a.c.good || (a.l.follow || '9').localeCompare(b.l.follow || '9')).slice(0, 7); if (!list.length) return null;
  const me = clockAt('Asia/Kolkata').hour;
  return h('section', { class: 'box hours' }, h('header', null, h('div', null, h('h3', null, 'Who can you call now?'), h('p', null, 'Bars show 9 am to 8 pm for them, on your clock.'))), h('ul', { style: { '--now': (me / 24 * 100).toFixed(2) + '%' } }, list.map(({ l, c }) => {
    const shift = me - c.hour, a = ((9 + shift) % 24 + 24) % 24, b = a + 11, bars = b > 24 ? [[a, 24], [0, b - 24]] : [[a, b]];
    return h('li', { class: c.good ? 'good' : '' }, h('a', { href: '#leads/' + l.id }, h('b', null, nameOf(l)), h('small', null, `${c.text} in ${l.city || landName(l.country)}`)), h('span', { class: 'day', 'aria-hidden': 'true' }, bars.map(([x, y]) => h('i', { style: { '--a': (x / 24 * 100).toFixed(2) + '%', '--w': ((y - x) / 24 * 100).toFixed(2) + '%' } }))), h('a', { class: 'btn only', href: 'tel:' + l.phone, 'aria-label': `Call ${nameOf(l)}`, onclick: () => change('leads', l.id, x => history(x, 'Called')) }, icon('call')));
  })), h('p', { class: 'scale', 'aria-hidden': 'true' }, ['12 am', '6 am', '12 pm', '6 pm', '12 am'].map(t => h('span', null, t))));
}
export function received(from, until = '9999') { const sum = {}; for (const q of live('quotes')) for (const p of q.payments) if (p.at >= from && p.at <= until) sum[q.money] = (sum[q.money] || 0) + p.amount; return sum; }
const many = sum => Object.entries(sum).sort((a, b) => b[1] - a[1]);
let week = null, asked = 0;
function month() {
  const start = dayOf().slice(0, 8) + '01', got = many(received(start)), fresh = live('leads').filter(l => dayOf(l.at) >= start), won = live('leads').filter(l => l.stage === 'won' && l.history.some(x => dayOf(x.at) >= start && /^(Moved to Won|Accepted quote)/.test(x.text))), goal = S.business.goal, gm = S.business.goalMoney, have = received(start)[gm] || 0;
  if (Date.now() - asked > 5 * 60e3) { asked = Date.now(); api('stats&days=8').then(r => { week = r.days; on.draw(); }).catch(() => {}); }
  const name = new Date(dayOf() + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }), t = week?.at(-1), y = week?.at(-2);
  return h('section', { class: 'box month' }, h('h3', null, name), h('dl', null,
    h('div', null, h('dt', null, 'Received'), h('dd', null, got.length ? money(got[0][1], got[0][0]) : money(0, gm), got.length > 1 && h('small', null, got.slice(1).map(([m, v]) => money(v, m)).join(' and ')))),
    h('div', null, h('dt', null, 'New enquiries'), h('dd', null, String(fresh.length))), h('div', null, h('dt', null, 'Clients won'), h('dd', null, String(won.length))),
    h('div', null, h('dt', null, 'Visitors today'), h('dd', null, t ? String(t.people) : '…', t && h('small', null, `${y.people} yesterday`)), week && spark(week.map(d => d.people), 'Visitors in the last 8 days'))),
    goal > 0 && h('div', { class: 'goal' }, h('p', null, h('b', null, `${Math.min(999, Math.round(have / goal * 100))}%`), ` of your ${money(goal, gm)} goal`), h('div', { class: 'meter', role: 'progressbar', 'aria-valuenow': Math.min(100, Math.round(have / goal * 100)), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Goal for this month' }, h('i', { style: { width: Math.min(100, have / goal * 100) + '%' } }))));
}
let every = false;
function list() {
  const all = jobs(), few = every ? all : all.slice(0, 8), top = [all[0]?.act].flat().find(Boolean); top?.classList.add('hot');
  return h('div', { class: 'today' }, h('div', { class: 'main' }, all.length ? h('ol', { class: 'jobs' }, few.map(j => h('li', { class: j.tone }, icon(j.ic), h('a', { href: j.href }, h('b', null, j.title), h('small', null, j.note)), j.act && h('span', { class: 'row' }, j.act)))) : h('div', { class: 'clear' }, h('h3', null, 'You are all caught up'), h('p', null, 'New enquiries, follow-ups, payments and problems with client websites will show here.')),
    all.length > 8 && btn(every ? 'Show fewer' : `Show ${all.length - 8} more`, () => { every = !every; on.draw(); }), callNow()), h('div', { class: 'side' }, setup(), month(), S.log.length > 0 && section('What happened', h('ol', { class: 'log' }, S.log.slice(0, 8).map(x => h('li', null, h('span', null, x.text), h('time', { title: when(x.at) }, ago(x.at))))))));
}
export default { name: 'Today', full: true, list, title: () => { const n = jobs().length; return n ? `${plural(n, 'thing needs', 'things need')} you` : 'Nothing is waiting'; }, sub: () => new Date(dayOf() + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) };
