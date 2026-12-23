// Email through Resend, when it is set up in Vercel.
// RESEND_API_KEY and ALERT_EMAIL: every enquiry reaches the owner's inbox.
// RESEND_FROM, an address on a domain checked by Resend: people who left an email also get "your message reached me".
import crypto from 'node:crypto';
import { getJson, one, tooOften } from './store.js';

const HOME = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'mantejtech.com'}`;
const ADDRESS = /[^\s@<>"',;:=]+@[^\s@<>"',;:=]+\.[a-z]{2,}/i;
// the values are found with spaces, quotes or "NAME=" around them
export function mailKeys({ RESEND_API_KEY: k = '', ALERT_EMAIL: t = '', RESEND_FROM: f = '' } = process.env) {
  const first = (v, find) => v.match(find)?.[0] || '';
  return { key: first(k, /\bre_\w{16,}/), to: first(t, ADDRESS), from: first(f, ADDRESS), any: !!(k.trim() || t.trim()) };
}

const safe = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const page = (title, body, buttons, lang = 'en') => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#eef1f7;font-family:Arial,Helvetica,sans-serif;color:#0c1119"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:26px 24px"><p style="margin:0 0 14px;font-size:14px;font-weight:bold;color:#4a5568">MantejTech</p><h1 style="margin:0 0 14px;font-size:22px;line-height:1.3">${safe(title)}</h1><p style="margin:0 0 20px;font-size:16px;line-height:1.6">${safe(body).replace(/\n/g, '<br>')}</p>${buttons.map(([label, url], i) => `<a href="${safe(url)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:8px;font-size:15px;font-weight:bold;text-decoration:none;color:#0c1119;background:${i ? '#e3e8f2' : '#ffc061'}">${safe(label)}</a>`).join('')}</div></body></html>`;

// what went wrong, in one word the panel can explain
const reason = (status, j) => {
  const m = String(j?.message || '');
  if (/only send testing emails/i.test(m)) return 'own';
  if (/not verified|verify your domain/i.test(m)) return 'domain';
  if (status === 401 || /api key/i.test(m)) return 'key';
  if (/quota/i.test(`${j?.name} ${m}`)) return 'quota';
  return /`to`/.test(m) ? 'to' : 'down';
};
async function resend(path, body, once) {
  const { key } = mailKeys();
  const r = await fetch('https://api.resend.com/' + path, {
    method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(8000), body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${key}`, 'User-Agent': 'website-panel/1.0', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(once ? { 'Idempotency-Key': once } : {}) },
  });
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => null) };
}
async function send(mail, once) {
  try {
    const r = await resend('emails', mail, once); if (r.ok) return { ok: true };
    const why = reason(r.status, r.j); console.error(`Email not sent: Resend answered ${r.status} (${why})`); return { ok: false, why }; // its message can hold an address, so it is not logged
  } catch { console.error('Email not sent: Resend did not answer'); return { ok: false, why: 'down' }; }
}

// An alert to the owner. Pressing "reply" in the inbox writes to the client.
export async function mailOwner(title, body, { path = '/admin', button = null, reply = '', once = crypto.randomUUID() } = {}) {
  const { key, to, from } = mailKeys(); if (!key || !to) return { ok: false, why: 'none' };
  const buttons = [...[button].flat().map(b => b && [b.text, b.url]), ['Open in the panel', HOME + path]].filter(Boolean);
  return send({
    from: `MantejTech <${from || 'onboarding@resend.dev'}>`, to: [to], subject: title.replace(/\s+/g, ' ').slice(0, 150), html: page(title, body, buttons),
    text: [title, body, ...buttons.map(([label, url]) => `${label}: ${url}`)].join('\n\n'), ...(ADDRESS.test(reply) ? { reply_to: reply } : {}),
  }, once);
}

const THANKS = {
  en: ['Your message reached me', 'Hello,\nThank you for writing. Your message reached me, and I will answer you myself.\n\nMantej Singh\nMantejTech\n\nDid you not write to me? Then someone typed your address by mistake, and you can ignore this email.', 'See the website'],
  hi: ['आपका संदेश मुझे मिल गया है', 'नमस्ते,\nसंदेश भेजने के लिए धन्यवाद। आपका संदेश मुझे मिल गया है, मैं खुद आपको जवाब दूँगा।\n\nमनतेज सिंह\nMantejTech\n\nआपने मुझे नहीं लिखा? तो किसी ने गलती से आपका ईमेल लिख दिया है, इसे छोड़ दें।', 'वेबसाइट देखें'],
  pa: ['ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਮੈਨੂੰ ਮਿਲ ਗਿਆ ਹੈ', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ,\nਸੁਨੇਹਾ ਭੇਜਣ ਲਈ ਧੰਨਵਾਦ। ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਮੈਨੂੰ ਮਿਲ ਗਿਆ ਹੈ, ਮੈਂ ਖੁਦ ਤੁਹਾਨੂੰ ਜਵਾਬ ਦੇਵਾਂਗਾ।\n\nਮਨਤੇਜ ਸਿੰਘ\nMantejTech\n\nਤੁਸੀਂ ਮੈਨੂੰ ਨਹੀਂ ਲਿਖਿਆ? ਤਾਂ ਕਿਸੇ ਨੇ ਗਲਤੀ ਨਾਲ ਤੁਹਾਡਾ ਈਮੇਲ ਲਿਖ ਦਿੱਤਾ ਹੈ, ਇਸਨੂੰ ਛੱਡ ਦਿਓ।', 'ਵੈੱਬਸਾਈਟ ਵੇਖੋ'],
};
// To the person who wrote. Anyone can type anyone's address into the form, so it holds none of their words,
// one address gets it once a day, and at most 40 go out a day: the owner's alerts always keep room in the free plan.
export async function mailThanks(to, lang) {
  const { key, from } = mailKeys(); if (!key || !from || !to) return false;
  const mark = crypto.createHash('sha256').update(to.toLowerCase()).digest('hex').slice(0, 24);
  if (!(await one('SET', `mt:thanks:${mark}`, 1, 'EX', 86400, 'NX')) || await tooOften('thanks', 40, 86400)) return false;
  const l = Object.hasOwn(THANKS, lang) ? lang : 'en', [title, body, label] = THANKS[l], reply = (await getJson('mt:site'))?.email; // the public address from the panel
  return (await send({ from: `MantejTech <${from}>`, to: [to], subject: title, html: page(title, body, [[label, HOME]], l), text: `${body}\n\n${HOME}`, ...(reply ? { reply_to: reply } : {}) }, `thanks-${mark}-${new Date().toISOString().slice(0, 10)}`)).ok;
}

// A letter the owner wrote in the panel. It looks like any ordinary email, and a hidden copy goes to the owner's inbox.
export async function mailClient({ to, subject, body, once }) {
  const { key, to: me, from } = mailKeys(); if (!key || !from) return { ok: false, why: key ? 'domain' : 'key' };
  const words = body.split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,!?;:)\]।])/).map((t, i) => (i % 2 ? `<a href="${safe(t)}">${safe(t)}</a>` : safe(t).replace(/\n/g, '<br>'))).join('');
  const mark = crypto.createHash('sha256').update([to, subject, body].join('\n')).digest('hex').slice(0, 24); // pressing Send again after a lost connection does not send it twice
  return send({ from: `MantejTech <${from}>`, to: [to], subject, text: body, html: `<!doctype html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#0c1119">${words}</body></html>`, ...(me && me.toLowerCase() !== to.toLowerCase() ? { bcc: [me] } : {}) }, `letter-${once}-${mark}`);
}

// Asks Resend about the key and the domain. Sends no email.
export async function mailCheck() {
  const { key, to, from, any } = mailKeys(), clients = !!from; if (!any) return { ok: false, why: 'none' }; if (!key) return { ok: false, why: 'key' }; if (!to) return { ok: false, why: 'to' };
  try {
    const r = await resend('domains');
    if (r.status === 401 && r.j?.name === 'restricted_api_key') return { ok: true, to, from, clients }; // a key that may only send: the safest kind
    if (!r.ok) return { ok: false, why: reason(r.status, r.j) };
    const home = from.split('@')[1]?.toLowerCase(), found = (r.j?.data || []).find(d => d.name === home);
    return from && found?.status !== 'verified' ? { ok: false, why: 'domain', from } : { ok: true, to, from, clients };
  } catch { return { ok: false, why: 'down' }; }
}
