// Alerts on the owner's phone and computer: Web Push (RFC 8291 and 8292), written with Node's own crypto.
import crypto from 'node:crypto';
import { getJson, items, one, pipe } from './store.js';

const b64 = b => Buffer.from(b).toString('base64url'), raw = s => Buffer.from(s, 'base64url');
const HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;
export const endpointOk = url => { try { const u = new URL(url); return u.protocol === 'https:' && HOSTS.test(u.hostname); } catch { return false; } };
export const idOf = endpoint => crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 24);

export async function vapid() {
  const had = await getJson('mt:vapid'); if (had) return had;
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }), jwk = privateKey.export({ format: 'jwk' });
  const made = { jwk, pub: b64(Buffer.concat([Buffer.from([4]), raw(jwk.x), raw(jwk.y)])) };
  await one('SET', 'mt:vapid', JSON.stringify(made), 'NX'); return getJson('mt:vapid');
}
export function encrypt(message, sub, salt = crypto.randomBytes(16), own = null) {
  const me = crypto.createECDH('prime256v1'); if (own) me.setPrivateKey(own); else me.generateKeys();
  const them = raw(sub.keys.p256dh), mine = me.getPublicKey(), cut = (key, s, info, n) => Buffer.from(crypto.hkdfSync('sha256', key, s, info, n));
  const key = cut(me.computeSecret(them), raw(sub.keys.auth), Buffer.concat([Buffer.from('WebPush: info\0'), them, mine]), 32);
  const c = crypto.createCipheriv('aes-128-gcm', cut(key, salt, 'Content-Encoding: aes128gcm\0', 16), cut(key, salt, 'Content-Encoding: nonce\0', 12));
  const size = Buffer.alloc(4); size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([mine.length]), mine, c.update(Buffer.concat([Buffer.from(message), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
export function token(endpoint, keys, contact) {
  const head = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })), body = b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact }));
  const key = crypto.createPrivateKey({ key: keys.jwk, format: 'jwk' });
  return `${head}.${body}.${b64(crypto.sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' }))}`;
}
// sends to every device; devices that said goodbye are forgotten. Gives the number reached.
export async function pushAll(message) {
  const subs = items(await one('HGETALL', 'mt:push')); if (!subs.length) return 0;
  const keys = await vapid(), gone = [];
  const sent = await Promise.all(subs.map(async s => {
    try {
      const r = await fetch(s.sub.endpoint, {
        method: 'POST', signal: AbortSignal.timeout(6000), body: encrypt(JSON.stringify(message), s.sub),
        headers: { TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: `vapid t=${token(s.sub.endpoint, keys, 'https://mantejtech.com')}, k=${keys.pub}` },
      });
      if (r.status === 404 || r.status === 410) gone.push(s.id); return r.ok;
    } catch { return false; }
  }));
  if (gone.length) await pipe([['HDEL', 'mt:push', ...gone]]);
  return sent.filter(Boolean).length;
}

// Telegram, when it is set up in Vercel. The two values are found however they were pasted:
// with spaces, with "bot" in front, inside the whole BotFather message, or in each other's place.
export function telegramKeys({ TELEGRAM_BOT_TOKEN: a = '', TELEGRAM_CHAT_ID: b = '' } = process.env) {
  const token = /\d{6,12}:[\w-]{30,}/, bot = (a.match(token) || b.match(token) || [''])[0];
  const chat = [b, a].map(v => v.replace(token, '').match(/-?\d{5,}|@\w{5,}/)?.[0]).find(Boolean) || '';
  return { bot, chat, any: !!(a.trim() || b.trim()) };
}
// asks Telegram who the bot is and whether it can reach the chat. Sends no message.
export async function telegramCheck() {
  const { bot, chat, any } = telegramKeys(); if (!any) return { ok: false, why: 'none' }; if (!bot) return { ok: false, why: 'token' };
  const ask = async what => { const r = await fetch(`https://api.telegram.org/bot${bot}/${what}`, { signal: AbortSignal.timeout(8000) }); return { status: r.status, got: (await r.json().catch(() => null))?.result }; };
  try {
    const me = await ask('getMe'); if ([401, 404].includes(me.status)) return { ok: false, why: 'token' }; if (!me.got) return { ok: false, why: 'down' };
    const name = me.got.username || ''; if (!chat) return { ok: false, why: 'chat', bot: name };
    const c = await ask('getChat?chat_id=' + encodeURIComponent(chat)); if (c.status >= 500 || c.status === 429) return { ok: false, why: 'down', bot: name };
    return c.got ? { ok: true, bot: name, to: c.got.title || c.got.first_name || '' } : { ok: false, why: 'chat', bot: name };
  } catch { return { ok: false, why: 'down' }; } // the reason is not logged: the address holds the token
}
export async function telegram(text, buttons, again = false) {
  const { bot, chat } = telegramKeys(); if (!bot || !chat) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ chat_id: chat, text, ...(buttons ? { reply_markup: { inline_keyboard: [buttons].flat().map(({ text, url }) => [{ text, url }]) } } : {}) }),
    });
    if (r.status === 400 && buttons && !again) return telegram(text, [buttons].flat().map(b => ({ text: b.text, url: b.plain || b.url })), true); // a button it did not like must not cost us the alert
    if (!r.ok) throw new Error(`Telegram answered ${r.status}`); return true;
  } catch (e) { console.error('Telegram alert failed:', String(e.message).replaceAll(bot, '***')); return false; }
}
