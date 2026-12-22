// Sends every form, call request and welcome message to Mantej on Telegram.
// Needs two settings in Vercel: TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.
const TITLES = { order: 'NEW ORDER', call: 'CALL ME BACK', hello: 'NEW VISITOR LEFT A CONTACT' };
const LANGS = { en: 'English', hi: 'Hindi', pa: 'Punjabi' };
const recent = new Map();

const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
const answer = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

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

export async function POST(request) {
  const from = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  try { if (from && host && new URL(from).host !== host) return answer({ ok: false, reason: 'origin' }, 403); } catch { return answer({ ok: false, reason: 'origin' }, 403); }
  let raw;
  try { const body = await request.text(); if (body.length > 6000) return answer({ ok: false, reason: 'too-big' }, 413); raw = JSON.parse(body); } catch { return answer({ ok: false, reason: 'json' }, 400); }
  if (!raw || typeof raw !== 'object') return answer({ ok: false, reason: 'json' }, 400);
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

  if (tooMany((request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim())) return answer({ ok: false, reason: 'slow-down' }, 429);

  let city = request.headers.get('x-vercel-ip-city') || '';
  try { city = decodeURIComponent(city); } catch { city = ''; }
  const message = compose(d, [city, request.headers.get('x-vercel-ip-country')].filter(Boolean).join(', '));

  if (process.env.LEAD_LOG) { console.log(`\n${message}\n`); return answer({ ok: true, via: 'log' }); }
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) return answer({ ok: false, reason: 'not-set-up' }, 503);
  try {
    const buttons = d.phone ? { reply_markup: { inline_keyboard: [[{ text: 'Reply on WhatsApp', url: `https://wa.me/${d.phone.replace('+', '')}` }]] } } : {};
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ chat_id: chat, text: message, ...buttons }),
    });
    if (!r.ok) throw new Error(`Telegram answered ${r.status}`);
    return answer({ ok: true, via: 'telegram' });
  } catch (e) {
    console.error('Lead alert failed:', e.message.replace(token, '***'));
    return answer({ ok: false, reason: 'send' }, 502);
  }
}
