// Every form, call request and welcome message: saved in the panel first, then an alert to the owner's phone.
import crypto from 'node:crypto';
import { mailOwner, mailThanks } from './_lib/mail.js';
import { pushAll, telegram } from './_lib/push.js';
import { RECORDS } from './_lib/records.js';
import { hasStore, items, note, one, pipe, tooOften } from './_lib/store.js';
import { answer, ipOf, readJson, sameSite, text } from './_lib/web.js';

const TITLES = { order: 'NEW ORDER', call: 'CALL ME BACK', hello: 'NEW VISITOR LEFT A CONTACT' };
const DID = { order: 'Sent the order form', call: 'Asked for a call', hello: 'Left a contact on the welcome screen' };
const LANGS = { en: 'English', hi: 'Hindi', pa: 'Punjabi' };
const recent = new Map();

function tooMany(ip) {
  const now = Date.now(), list = (recent.get(ip) || []).filter(t => now - t < 10 * 60e3);
  list.push(now); recent.set(ip, list);
  if (recent.size > 2000) recent.clear();
  return list.length > 6;
}

export function compose(d, seenAt = '') {
  const lines = [TITLES[d.kind]];
  const add = (label, value) => { if (value) lines.push(`${label}: ${value}`); };
  add('Name', d.name); add('Business', [d.business, d.city].filter(Boolean).join(', ')); add('Needs', d.need);
  add('WhatsApp or phone', d.phone); add('Email', d.email); add('Best time to call', d.when); add('Their clock', d.clock);
  add('Country', d.country + (seenAt ? ` (address says ${seenAt})` : '')); add('Language', LANGS[d.lang]); add('Note', d.note);
  return lines.join('\n');
}

// Saves the enquiry. Someone who writes again is added to their own open enquiry, never on top of it.
async function keep(raw, d) {
  if (await tooOften('lead:all', 200, 3600)) throw new Error('Too many enquiries in one hour');
  const now = Date.now(), detail = [d.need && `Needs: ${d.need}`, d.when && `Best time: ${d.when}`, d.note].filter(Boolean).join('\n');
  const line = { at: now, text: DID[d.kind] + (detail ? `\n${detail}` : '') };
  const fresh = RECORDS.leads({ ...d, country: raw.code, plan: raw.plan, zone: raw.zone, from: raw.from, stage: 'new', history: [line] });
  const old = items(await one('HGETALL', 'mt:leads')).filter(l => !l.trash && !['won', 'lost'].includes(l.stage) && ((d.phone && l.phone === d.phone) || (d.email && l.email.toLowerCase() === d.email.toLowerCase()))).sort((a, b) => b.at - a.at)[0];
  let lead;
  if (old) {
    const gaps = Object.fromEntries(Object.entries(fresh).filter(([k, v]) => v && ['name', 'business', 'city', 'country', 'need', 'plan', 'phone', 'email', 'when', 'zone', 'note'].includes(k) && (old[k] === '' || old[k] == null)));
    lead = { ...old, ...gaps, kind: d.kind === 'hello' ? old.kind : d.kind, seen: false, rev: old.rev + 1, edited: now, history: [...old.history, line].slice(-300) };
    if (d.kind === 'order' && fresh.need) Object.assign(lead, { need: fresh.need, plan: fresh.plan });
  } else lead = { ...fresh, id: crypto.randomBytes(9).toString('base64url'), rev: 1, at: now, edited: now };
  await pipe([['HSET', 'mt:leads', lead.id, JSON.stringify(lead)], ...note(`${old ? 'Wrote again' : 'New enquiry'}: ${lead.business || lead.name || lead.phone || lead.email}`), ['INCR', 'mt:rev']]);
  return lead;
}

export async function POST(request) {
  if (!sameSite(request)) return answer({ ok: false, reason: 'origin' }, 403);
  const raw = await readJson(request, 6000);
  if (!raw) return answer({ ok: false, reason: 'json' }, 400);
  if (raw.website) return answer({ ok: true }); // hidden field that only robots fill in

  const d = {
    kind: Object.hasOwn(TITLES, raw.kind) ? raw.kind : null, lang: text(raw.lang, 5),
    name: text(raw.name, 80), business: text(raw.business, 100), city: text(raw.city, 80), need: text(raw.need, 120),
    phone: text(raw.phone, 24).replace(/[^\d+]/g, ''), email: text(raw.email, 120), when: text(raw.when, 40),
    clock: text(raw.clock, 80), country: text(raw.country, 60), note: text(raw.note, 800),
  };
  const phoneOk = /^\+?\d{7,16}$/.test(d.phone), emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email);
  if (!d.kind || (!phoneOk && !emailOk)) return answer({ ok: false, reason: 'contact' }, 422);
  if (!phoneOk) d.phone = ''; if (!emailOk) d.email = '';
  if (tooMany(ipOf(request))) return answer({ ok: false, reason: 'slow-down' }, 429);

  let city = request.headers.get('x-vercel-ip-city') || '';
  try { city = decodeURIComponent(city); } catch { city = ''; }
  const message = compose(d, [city, request.headers.get('x-vercel-ip-country')].filter(Boolean).join(', '));
  if (process.env.LEAD_LOG) console.log(`\n${message}\n`);

  let lead = null;
  if (hasStore()) try { lead = await keep(raw, d); } catch (e) { console.error('Enquiry not saved:', e.message); }
  const button = d.phone ? { text: 'Reply on WhatsApp', url: `https://wa.me/${d.phone.replace('+', '')}` } : null;
  const title = { order: 'New order', call: 'Call me back', hello: 'New contact' }[d.kind] + (d.business || d.name ? `: ${d.business || d.name}` : '');
  const [devices, tg, email] = await Promise.all([
    lead ? pushAll({ title, body: [d.need, d.city || d.country, d.when && `Best time: ${d.when}`, d.phone || d.email].filter(Boolean).join('\n'), url: '/admin#leads/' + lead.id, tag: lead.id }).catch(() => 0) : 0,
    telegram(message, button),
    mailOwner(title, message.split('\n').slice(1).join('\n'), { path: lead ? '/admin#leads/' + lead.id : '/admin', button, reply: d.email, ...(lead ? { once: `lead-${lead.id}-${lead.rev}` } : {}) }),
    lead && d.email ? mailThanks(d.email, d.lang).catch(() => false) : false,
  ]);
  const alerted = !!(devices || tg || email.ok || process.env.LEAD_LOG);
  if (!lead && !alerted) return answer({ ok: false, reason: hasStore() ? 'send' : 'not-set-up' }, hasStore() ? 502 : 503);
  return answer({ ok: true, alerted }); // "alerted: false" makes the website send an email as well
}
