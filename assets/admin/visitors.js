// Visitors: how many, from where, how far they got, and which link or post brought them
import { add, adName, api, btn, chips, copy, dayOf, empty, field, h, HOME, iconBtn, landName, live, on, pick, s, section, sheet, shortDay, toast, toBin } from './core.js';
import { bars, chart, columns, line, tipped } from './charts.js';
import { boxOf, flat, loadShapes } from '../site/maps.js';
import { qrPng, qrSvg } from './qr.js';

let span = 30, data = {}, err = '', asked = '';
async function get(days) { const key = days + dayOf(); if (asked === key) return; asked = key; try { data[days] = (await api('stats&days=' + days * 2)).days; err = ''; } catch (e) { err = e.message; asked = ''; } on.draw(); }
const NAMES = { direct: 'Typed the address or unknown', google: 'Google', whatsapp: 'WhatsApp', 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube', 'x.com': 'X', 'linkedin.com': 'LinkedIn', 'pinterest.com': 'Pinterest', 'behance.net': 'Behance', share: 'Shared by a visitor', 'google-profile': 'Google profile', home: 'Home', 'what-you-pay-for': 'What you pay for', old: 'Old website', phone: 'Phone', computer: 'Computer', tablet: 'Tablet' };
const nameOf = k => live('links').find(l => l.from === k)?.name || NAMES[k] || adName(k) || k;
const total = (list, k) => list.reduce((t, d) => t + (d.n[k] || 0), 0);
const group = (list, p) => { const o = {}; for (const d of list) for (const k in d.n) if (k.startsWith(p)) o[k.slice(p.length)] = (o[k.slice(p.length)] || 0) + d.n[k]; return Object.entries(o).sort((a, b) => b[1] - a[1]); };

function map(rows) {
  const box = h('div', { class: 'worldmap' }), n = Object.fromEntries(rows), max = Math.max(1, ...rows.map(r => r[1]));
  loadShapes().then(sh => {
    const K = 160, P = 4, all = Object.keys(sh).map(boxOf), x0 = Math.min(...all.map(b => b[0])), x1 = Math.max(...all.map(b => b[2])), y0 = Math.min(...all.map(b => b[1])), y1 = Math.max(...all.map(b => b[3])), svg = s('svg', { viewBox: `0 0 ${((x1 - x0) * K + P * 2).toFixed(0)} ${((y1 - y0) * K + P * 2).toFixed(0)}`, role: 'img', 'aria-label': 'Visits by country' });
    for (const code in sh) {
      let d = ''; for (const ll of sh[code]) { let part = '', px = -99, py = -99, k = 0; for (let i = 0; i < ll.length; i += 2) { const [x, y] = flat(ll[i], ll[i + 1]), X = (x - x0) * K + P, Y = (y - y0) * K + P; if (Math.abs(X - px) + Math.abs(Y - py) < .7) continue; part += (k++ ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); px = X; py = Y; } if (k > 2) d += part + 'Z'; }
      const v = n[code] || 0, step = v ? 1 + Math.min(4, Math.floor(v / max * 4.999)) : 0; if (d) svg.append(s('path', { d, class: 'm' + step, ...tipped([landName(code) || code, v ? `${v.toLocaleString('en-IN')} visits` : 'No visits']) }));
    } box.replaceChildren(svg);
  }).catch(() => box.replaceChildren(h('p', { class: 'soft' }, 'The map could not load.')));
  return box;
}
function links() {
  const list = live('links');
  return section('Your links', h('p', { class: 'soft' }, 'Give each place its own link. Then you know if the visiting card, a reel or an ad brought the client.'), list.length > 0 && h('ul', { class: 'links' }, list.map(l => { const url = `${HOME}${l.page === '/' ? '/' : l.page}?from=${l.from}`; return h('li', null, h('span', null, h('b', null, l.name), h('small', null, url.replace(/^https?:\/\//, ''))), h('span', null, `${data[span] ? total(data[span].slice(-span), 's:' + l.from) : 0} visits`), iconBtn('copy', 'Copy link', () => copy(url, 'Link copied')), iconBtn('qr', 'QR code', () => sheet(l.name, h('div', { class: 'qr-box' }, qrSvg(url, `QR code for ${url}`), h('p', null, 'Scan it once with your phone before you print it.'), h('a', { class: 'btn hot', href: qrPng(url), download: `qr-${l.from}.png` }, 'Download picture')), { kind: 'small' })), iconBtn('bin', 'Move to bin', () => toBin('links', l.id, l.name))); })), btn('Make a link', linkSheet, { icon: 'plus' }));
}
function linkSheet() {
  const name = h('input', { type: 'text', placeholder: 'Visiting card' }), page = pick([['/', 'Home page'], ['/what-you-pay-for.html', 'What you pay for']], '/'), e1 = h('p', { class: 'err', role: 'alert', hidden: true });
  const d = sheet('Make a link', h('form', { class: 'form', novalidate: true, onsubmit: async e => { e.preventDefault(); const from = name.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); if (!from || live('links').some(l => l.from === from)) { e1.textContent = from ? 'You already have a link with this name.' : 'Write a name in English letters.'; e1.hidden = false; return; } try { await add('links', { name: name.value.trim(), from, page: page.value }); d.close(); toast('Link made'); } catch (x) { e1.textContent = x.message; e1.hidden = false; } } }, field('Where will you use it?', name), field('Opens', page), e1, h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'btn hot' }, 'Make link')))); name.focus();
}
function list() {
  get(span); const all = data[span], pickSpan = chips([[7, '7 days'], [30, '30 days'], [90, '90 days']], span, v => { span = v; on.draw(); }, 'Time');
  if (!all) return [pickSpan, err ? empty('Could not load', err, btn('Try again', () => get(span), { kind: 'hot' })) : h('p', { class: 'soft' }, 'Counting…'), links()];
  const now = all.slice(-span), was = all.slice(0, span), people = l => l.reduce((t, d) => t + d.people, 0), p = people(now), p0 = people(was), sent = l => total(l, 'e:sent') + total(l, 'e:call') + total(l, 'e:hello') + total(l, 'e:meet') + total(l, 'e:price');
  const tile = (label, v, a, b) => { const c = b ? Math.round((a - b) / b * 100) : null; return h('div', null, h('dt', null, label), h('dd', null, v, h('small', null, c === null ? 'No earlier numbers' : c === 0 ? `Same as the ${span} days before` : `${Math.abs(c)}% ${c > 0 ? 'more' : 'less'} than the ${span} days before`))); };
  const where = group(now, 'c:'), from = group(now, 's:'), visits = from.reduce((t, r) => t + r[1], 0), funnel = [['Opened the website', visits], ['Saw the prices', total(now, 'e:rates')], ['Reached the form', total(now, 'e:form')], ['Chose what they need', total(now, 'e:step2')], ['Wrote their business name', total(now, 'e:step3')], ['Sent the form', total(now, 'e:sent')]];
  const hours = Array.from({ length: 24 }, (_, i) => ({ i, v: total(now, 'h:' + String(i).padStart(2, '0')) })), hr = i => `${i % 12 || 12} ${i < 12 ? 'am' : 'pm'}`, table = (title, rows, note) => section(title, rows.length ? bars(rows.slice(0, 8).map(([k, v]) => ({ name: nameOf(k), value: v, note })), { total: rows.reduce((t, r) => t + r[1], 0) }) : h('p', { class: 'soft' }, 'Nothing yet.'));
  const start = Date.now() - span * 864e5, leads = live('leads').filter(l => l.at > start && l.kind !== 'manual' && l.from), by = {}; leads.forEach(l => { const o = by[l.from] ||= [0, 0]; o[0]++; if (l.stage === 'won') o[1]++; });
  return [pickSpan, h('dl', { class: 'tiles' }, tile('Visitors', p.toLocaleString('en-IN'), p, p0), tile('Pages opened', total(now, 'v').toLocaleString('en-IN'), total(now, 'v'), total(was, 'v')), tile('People who wrote to you', String(sent(now)), sent(now), sent(was)), tile('WhatsApp taps', String(total(now, 'e:wa')), total(now, 'e:wa'), total(was, 'e:wa'))),
    chart('Visitors each day', 'One person counts once a day. Your own visits are left out while you are logged in.', line(now.map(d => ({ label: shortDay(d.day), value: d.people, tip: [shortDay(d.day), `${d.people} visitors`, `${d.n.v || 0} pages opened`] })), { label: 'Visitors each day' }), ['Day', 'Visitors', 'Pages opened'], now.map(d => [shortDay(d.day), d.people, d.n.v || 0]).reverse()),
    h('div', { class: 'halves' }, section('How far they went', bars(funnel.map(([name, value], i) => ({ name, value, note: i && visits ? `${Math.round(value / visits * 100)}% of visits` : '' }))), h('p', { class: 'soft' }, visits && funnel[1][1] ? `${Math.round(funnel[5][1] / visits * 1000) / 10}% of visits end with a sent form.` : 'The steps fill up as people visit.')), table('Where they came from', from)),
    chart('Countries', 'The stronger the colour, the more visits. The country comes from the internet address, which is never saved.', h('div', { class: 'mapbox' }, map(where), bars(where.slice(0, 7).map(([k, v]) => ({ name: landName(k) || k, value: v })), { total: where.reduce((t, r) => t + r[1], 0) })), ['Country', 'Visits'], where.map(([k, v]) => [landName(k) || k, v])),
    chart('Time of day', 'India time. Post on Instagram just before the busy hours.', columns(hours.map(x => ({ label: hr(x.i), value: x.v, tip: [`${hr(x.i)} to ${hr((x.i + 1) % 24)}`, `${x.v} visits`] })), { label: 'Visits by hour, India time', height: 170 }), ['Hour', 'Visits'], hours.map(x => [hr(x.i), x.v])),
    section('What they pressed', bars([['Tried the example website', 'try'], ['WhatsApp', 'wa'], ['Send me this price', 'price'], ['Opened the meeting times', 'meetopen'], ['Asked for a call', 'call'], ['Shared a package', 'share']].map(([name, k]) => ({ name, value: total(now, 'e:' + k), note: 'times' })))),
    h('div', { class: 'halves' }, table('Pages', group(now, 'p:')), table('Phone or computer', group(now, 'd:'))),
    Object.keys(by).length > 0 && section('Which places bring clients', h('table', { class: 'plain' }, h('thead', null, h('tr', null, ['From', 'Enquiries', 'Won'].map(t => h('th', { scope: 'col' }, t)))), h('tbody', null, Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).map(([k, [a, b]]) => h('tr', null, h('th', { scope: 'row' }, nameOf(k)), h('td', null, String(a)), h('td', null, String(b))))))), links()];
}
export default { name: 'Visitors', full: true, list, enter: () => { asked = ''; }, add: linkSheet, addLabel: 'Make a link', sub: () => 'Counted without cookies or names' };
