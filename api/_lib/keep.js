// Saves an enquiry. Someone who writes again is added to their own open enquiry, never on top of it.
import crypto from 'node:crypto';
import { RECORDS } from './records.js';
import { items, note, one, pipe, tooOften } from './store.js';

export async function keep(raw, d, did) {
  if (await tooOften('lead:all', 200, 3600)) throw new Error('Too many enquiries in one hour');
  const now = Date.now(), detail = [d.need && `Needs: ${d.need}`, d.when && `${d.kind === 'meet' ? 'Meeting' : 'Best time'}: ${d.when}`, d.note].filter(Boolean).join('\n');
  const line = { at: now, text: did + (detail ? `\n${detail}` : '') };
  const fresh = RECORDS.leads({ ...d, country: raw.code, plan: raw.plan, zone: raw.zone, from: raw.from, stage: 'new', history: [line] });
  const old = items(await one('HGETALL', 'mt:leads')).filter(l => !l.trash && !['won', 'lost'].includes(l.stage) && ((d.phone && l.phone === d.phone) || (d.email && l.email.toLowerCase() === d.email.toLowerCase()))).sort((a, b) => b.at - a.at)[0];
  let lead;
  if (old) {
    const gaps = Object.fromEntries(Object.entries(fresh).filter(([k, v]) => v && ['name', 'business', 'city', 'country', 'need', 'plan', 'phone', 'email', 'when', 'zone', 'note'].includes(k) && (old[k] === '' || old[k] == null)));
    lead = { ...old, ...gaps, kind: d.kind === 'hello' || (d.kind === 'price' && old.kind !== 'hello') ? old.kind : d.kind, seen: false, rev: old.rev + 1, edited: now, history: [...old.history, line].slice(-300) };
    if (['order', 'price'].includes(d.kind) && fresh.need) Object.assign(lead, { need: fresh.need, plan: fresh.plan });
    if (d.kind === 'meet') lead.when = fresh.when;
  } else lead = { ...fresh, id: crypto.randomBytes(9).toString('base64url'), rev: 1, at: now, edited: now };
  await pipe([['HSET', 'mt:leads', lead.id, JSON.stringify(lead)], ...note(`${old ? 'Wrote again' : 'New enquiry'}: ${lead.business || lead.name || lead.phone || lead.email}`), ['INCR', 'mt:rev']]);
  return lead;
}

const recent = new Map();
// more than `max` messages from one address in ten minutes
export function tooMany(ip, max = 6) {
  const now = Date.now(), list = (recent.get(ip) || []).filter(t => now - t < 10 * 60e3);
  list.push(now); recent.set(ip, list);
  if (recent.size > 2000) recent.clear();
  return list.length > max;
}
