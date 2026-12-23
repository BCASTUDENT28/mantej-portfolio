// Meetings booked on the website, and the hours in which people can book one
import { api, ask, btn, change, clockAt, dayOf, empty, field, find, go, h, heard, history, iconBtn, landName, live, menu, nearDay, on, pick, S, section, shortDay, toast, waLink, zoneOf } from './core.js';
import { replySheet } from './replies.js';

export const HOW = { wa: 'WhatsApp call', phone: 'Phone call', video: 'Video call' };
const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
export const timeOf = (t, zone = 'Asia/Kolkata') => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: zone }).toLowerCase();
export const who = m => { const l = find('leads', m.leadId); return l?.business || m.name || l?.name || m.phone || m.email; };
const endOf = m => m.start + m.mins * 60e3, up = first => (a, b) => (a.start - b.start) * first;
export const coming = () => live('meets').filter(m => m.state === 'on' && endOf(m) > Date.now()).sort(up(1));
export const unsure = () => live('meets').filter(m => m.state === 'on' && endOf(m) <= Date.now()).sort(up(-1));
export const dayText = m => { const t = nearDay(dayOf(m.start)); return t[0].toUpperCase() + t.slice(1); };
export function soon(m) { const n = Math.round((m.start - Date.now()) / 60e3); return n < 0 ? 'now' : n < 100 ? `in ${n} min` : `${nearDay(dayOf(m.start))}, ${timeOf(m.start)}`; }

const leadOf = m => find('leads', m.leadId) || { ...m, id: m.leadId };
export function outcome(m, state) {
  const was = m.state; change('meets', m.id, x => { x.state = state; }); const l = find('leads', m.leadId);
  if (l && state !== 'on') change('leads', l.id, x => { history(x, { done: 'Meeting done', missed: 'Did not come to the meeting', off: 'Meeting cancelled' }[state]); if (state === 'done' && x.stage === 'new') x.stage = 'talking'; x.seen = true; });
  toast({ done: 'Marked as done', missed: 'Marked as missed', off: 'Cancelled. This time is free again.', on: 'Back on the list' }[state], state === 'off' ? null : { label: 'Undo', run: () => change('meets', m.id, x => { x.state = was; }) });
}
async function cancel(m) {
  if (!(await ask(`Cancel the meeting with ${who(m)}?`, 'The time becomes free again. They are not told on their own, so the next window has a message for them.', 'Cancel meeting', { kind: 'bad' }))) return;
  outcome(m, 'off'); const l = find('leads', m.leadId); if (l) replySheet(l, { name: 'Change the meeting', en: `Hi {name}, sorry, I cannot make our meeting on ${shortDay(dayOf(m.start))} at ${timeOf(m.start)} (India time). Please pick another time here: ${location.origin}/?meet=1`, hi: `नमस्ते {name}, माफ़ कीजिए, ${shortDay(dayOf(m.start))} को ${timeOf(m.start)} (भारत का समय) वाली मीटिंग मैं नहीं कर पाऊँगा। कृपया यहाँ दूसरा समय चुन लें: ${location.origin}/?meet=1`, pa: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਮਾਫ਼ ਕਰਨਾ, ${shortDay(dayOf(m.start))} ਨੂੰ ${timeOf(m.start)} (ਭਾਰਤ ਦਾ ਸਮਾਂ) ਵਾਲੀ ਮੀਟਿੰਗ ਮੈਂ ਨਹੀਂ ਕਰ ਸਕਾਂਗਾ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਥੇ ਹੋਰ ਸਮਾਂ ਚੁਣ ਲਓ: ${location.origin}/?meet=1` });
}
const linkText = m => ({ name: 'Send the video link', en: `Hi {name}, here is the link for our meeting at ${timeOf(m.start)} (India time): ${S.business.meet?.link || ''}`, hi: `नमस्ते {name}, ${timeOf(m.start)} (भारत का समय) की मीटिंग का लिंक: ${S.business.meet?.link || ''}`, pa: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ${timeOf(m.start)} (ਭਾਰਤ ਦਾ ਸਮਾਂ) ਦੀ ਮੀਟਿੰਗ ਦਾ ਲਿੰਕ: ${S.business.meet?.link || ''}` });
// the one button that starts this meeting
export const start = (m, o = {}) => (m.how === 'video' ? btn('Send link', () => replySheet(leadOf(m), linkText(m)), { ...o, icon: m.phone ? 'wa' : 'mail' }) : m.how === 'phone' ? go('Call', 'tel:' + m.phone, { ...o, icon: 'call' }) : go('WhatsApp', waLink(m.phone), { ...o, icon: 'wa' }));

function row(m, past) {
  const zone = zoneOf(m), theirs = zone && clockAt(zone) && timeOf(m.start, zone) !== timeOf(m.start) ? `${timeOf(m.start, zone)} for them` : '', open = m.state === 'on';
  return h('li', { class: 'meet' }, h('div', { class: 'at' }, h('b', null, timeOf(m.start)), h('small', null, past ? shortDay(dayOf(m.start)) : `${m.mins} min`)),
    h('div', { class: 'who' }, find('leads', m.leadId) ? h('a', { href: '#leads/' + m.leadId }, who(m)) : h('b', null, who(m)), h('small', null, [HOW[m.how], landName(m.country), theirs].filter(Boolean).join(', ')), m.note && h('p', null, m.note)),
    h('div', { class: 'row' }, !open ? h('span', { class: 'pill' }, { done: 'Done', missed: 'Did not come', off: 'Cancelled' }[m.state]) : past ? [btn('Done', () => outcome(m, 'done'), { icon: 'check' }), btn('Did not come', () => outcome(m, 'missed'))] : start(m),
      open && !past ? iconBtn('more', 'More', e => menu(e.currentTarget, [{ label: 'Mark as done', icon: 'check', run: () => outcome(m, 'done') }, { label: 'Cancel meeting', icon: 'x', bad: true, run: () => cancel(m) }])) : m.state === 'done' || m.state === 'missed' ? iconBtn('back', 'Put back', () => outcome(m, 'on')) : null));
}

/* ---------- when people can book ---------- */
const base = () => ({ on: true, days: [0, 1, 2, 3, 4, 5, 6], from: 600, to: 1320, mins: 30, notice: 30, ahead: 14, link: '', off: [], ...S.business.meet });
const halves = (a, b) => Array.from({ length: (b - a) / 30 + 1 }, (_, i) => a + i * 30).map(t => [t, t === 1440 ? '12:00 am (midnight)' : timeOf(Date.parse('2026-01-01T00:00:00+05:30') + t * 60e3)]);
let line = Promise.resolve();
function save(put) { // one after another, so quick taps never undo each other
  S.business.meet = { ...base(), ...put }; on.draw();
  line = line.then(async () => { const got = await api('business', { business: S.business }); heard(got); if (put.link && !got.business.meet.link) toast('That link does not look right. It should start with https://', null, true); else toast('Saved. The website uses it at once.'); S.business.meet = got.business.meet; on.draw(); }).catch(e => toast(e.message, null, true));
}
function hours() {
  const b = base(), day = h('input', { type: 'date', min: dayOf(), 'aria-label': 'Day off' });
  return section('When people can book', h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: b.on, onchange: e => save({ on: e.target.checked }) }), h('span', null, h('b', null, 'Take bookings on the website'), h('small', null, 'Switch off when you are too busy. The buttons then say “Call me back”.'))),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Days' }, DAYS.map(([d, t]) => h('button', { type: 'button', 'aria-pressed': String(b.days.includes(d)), 'data-f': 'day' + d, onclick: () => save({ days: b.days.includes(d) ? b.days.filter(x => x !== d) : [...b.days, d] }) }, t))),
    h('div', { class: 'two' }, field('From', pick(halves(0, 1410), b.from, v => (+v < b.to ? save({ from: +v }) : (toast('Start before the end time.', null, true), on.draw())), { f: 'meet-from' })), field('Until', pick(halves(30, 1440), b.to, v => (+v > b.from ? save({ to: +v }) : (toast('End after the start time.', null, true), on.draw())), { f: 'meet-to' })),
      field('Shortest warning', pick([[15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [720, '12 hours'], [1440, '1 day']], b.notice, v => save({ notice: +v }), { f: 'meet-notice' }), 'How soon someone can book from now.'), field('Bookings open for', pick([[3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '1 month']], b.ahead, v => save({ ahead: +v }), { f: 'meet-ahead' }))),
    field('Your video link', h('input', { type: 'url', value: b.link, placeholder: 'https://meet.google.com/...', 'data-f': 'meet-link', onchange: e => save({ link: e.target.value.trim() }) }), 'People who choose a video call see this after they book. Leave it empty to send a link yourself.'),
    h('div', { class: 'field' }, h('label', null, 'Days off'), h('div', { class: 'row' }, day, btn('Add day', () => { if (!day.value) { day.focus(); return; } save({ off: [...new Set([...b.off, day.value])] }); })), h('div', { class: 'chips' }, b.off.filter(d => d >= dayOf()).map(d => h('button', { type: 'button', 'aria-label': `Remove ${shortDay(d)}`, onclick: () => save({ off: b.off.filter(x => x !== d) }) }, `${shortDay(d)} ×`)))),
    h('p', { class: 'soft' }, 'All times here are India time. Each visitor sees them on their own clock.'));
}

let old = false;
function list() {
  const next = coming(), ask1 = unsure(), past = live('meets').filter(m => m.state !== 'on').sort(up(-1)), days = [...new Set(next.map(m => dayOf(m.start)))];
  return h('div', { class: 'today' }, h('div', { class: 'main' },
    ask1.length > 0 && section('Did these happen?', h('ul', { class: 'meets' }, ask1.map(m => row(m, true)))),
    next.length ? days.map(d => { const l = next.filter(m => dayOf(m.start) === d); return section(`${dayText(l[0])}${/^\d/.test(dayText(l[0])) ? '' : `, ${shortDay(d)}`}`, h('ul', { class: 'meets' }, l.map(m => row(m)))); }) : empty('No meetings booked', 'When someone books a time on your website, it shows here and you get an alert at once.', go('See the booking window', '/?meet=1', { icon: 'eye' })),
    past.length > 0 && section('Earlier', h('ul', { class: 'meets' }, past.slice(0, old ? 200 : 5).map(m => row(m, true))), past.length > 5 && btn(old ? 'Show fewer' : 'Show all', () => { old = !old; on.draw(); }))), h('div', { class: 'side' }, hours()));
}
export default { name: 'Meetings', full: true, list, sub: () => { const n = coming()[0]; return n ? `Next: ${who(n)}, ${soon(n)}` : 'Booked on your website'; } };

