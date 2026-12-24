// Every form, call request and welcome message: saved in the panel first, then an alert to the owner's phone.
import { keep, tooMany } from './_lib/keep.js';
import { mailOwner, mailThanks } from './_lib/mail.js';
import { pushAll, telegram } from './_lib/push.js';
import { hasStore } from './_lib/store.js';
import { answer, ipOf, readJson, sameSite, text } from './_lib/web.js';

const TITLES = { order: 'NEW ORDER', call: 'CALL ME BACK', hello: 'NEW VISITOR LEFT A CONTACT', price: 'SEND ME THE PRICE' };
const DID = { order: 'Sent the order form', call: 'Asked for a call', hello: 'Left a contact on the welcome screen', price: 'Asked you to send a price' };
const LANGS = { en: 'English', hi: 'Hindi', pa: 'Punjabi' };

// The first reply, already written in the client's language. The owner reads it and presses send.
const FIRST = {
  en: 'Hi{name}, this is Mantej from MantejTech. {need}: the full price is here {link}\nTell me about your business. A voice note is fine.',
  hi: 'नमस्ते{name}, मैं MantejTech से मनतेज। {need} का पूरा दाम: {link}\nअपने बिज़नेस के बारे में बताइए।',
  pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ{name}, ਮੈਂ MantejTech ਤੋਂ ਮਨਤੇਜ। {need} ਦਾ ਪੂਰਾ ਰੇਟ: {link}\nਆਪਣੇ ਬਿਜ਼ਨਸ ਬਾਰੇ ਦੱਸੋ।',
};
export function firstReply(d, plan) {
  const need = d.need.replace(/\s*\(.*$/, ''); if (!need || !Number.isInteger(plan) || plan < 0 || plan > 18) return '';
  const link = `https://mantejtech.com/?pack=${plan < 5 ? 'web:' + plan : plan < 8 ? 'ads:' + (plan - 5) : plan < 11 ? 'auto:' + (plan - 8) : plan < 14 ? 'google:' + (plan - 11) : 'social:' + (plan - 14)}`;
  return (FIRST[d.lang] || FIRST.en).replace(/\{(\w+)\}/g, (_, k) => ({ name: d.name && ' ' + d.name.split(' ')[0].slice(0, 20), need, link })[k]);
}

export function compose(d, seenAt = '') {
  const lines = [TITLES[d.kind]];
  const add = (label, value) => { if (value) lines.push(`${label}: ${value}`); };
  add('Name', d.name); add('Business', [d.business, d.city].filter(Boolean).join(', ')); add('Needs', d.need);
  add('WhatsApp or phone', d.phone); add('Email', d.email); add('Best time to call', d.when); add('Their clock', d.clock);
  add('Country', d.country + (seenAt ? ` (address says ${seenAt})` : '')); add('Language', LANGS[d.lang]); add('Note', d.note);
  return lines.join('\n');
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
  if (hasStore()) try { lead = await keep(raw, d, DID[d.kind]); } catch (e) { console.error('Enquiry not saved:', e.message); }
  const chat = `https://wa.me/${d.phone.replace('+', '')}`, words = firstReply(d, raw.plan);
  const button = d.phone ? { text: 'Reply on WhatsApp', url: chat + (words && '?text=' + encodeURIComponent(words)), plain: chat } : null;
  const title = { order: 'New order', call: 'Call me back', hello: 'New contact', price: 'Send me the price' }[d.kind] + (d.business || d.name ? `: ${d.business || d.name}` : '');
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
