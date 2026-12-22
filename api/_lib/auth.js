// The owner's login: password, optional phone code, and sessions that can be ended from the panel.
import crypto from 'node:crypto';
import { getJson, items, one, pipe, setJson, tooOften } from './store.js';
import { ipOf, text } from './web.js';

const DAY = 86400, IDLE = 7 * DAY, LONGEST = 30 * DAY * 1000, MIN = 12;
const sha = v => crypto.createHash('sha256').update(v).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest());
const secure = () => !!process.env.VERCEL;
const COOKIE = () => (secure() ? '__Host-mt' : 'mt_admin');

/* ---------- password ---------- */
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 200 * 1024 * 1024 };
const stretch = (password, salt) => new Promise((ok, no) => crypto.scrypt(password.normalize('NFKC'), Buffer.from(salt, 'hex'), 32, COST, (e, k) => (e ? no(e) : ok(k.toString('hex')))));
const envPassword = () => (process.env.ADMIN_PASSWORD || '').trim();
export const envReady = () => envPassword().length >= MIN;
// A password changed in the panel wins, until ADMIN_PASSWORD is changed in Vercel. That is the way back in if it is forgotten.
const envMark = () => sha('mark:' + envPassword());
export async function passwordOk(password, auth) {
  if (typeof password !== 'string' || !password || password.length > 200) return false;
  if (auth?.hash && auth.mark === envMark()) return same(await stretch(password, auth.salt), auth.hash);
  await stretch(password, '00'.repeat(16)); // the same wait either way
  return envReady() && same(password, envPassword());
}
export async function setPassword(password) {
  if (typeof password !== 'string' || password.length < MIN || password.length > 200) return false;
  const salt = crypto.randomBytes(16).toString('hex'), auth = (await getJson('mt:auth')) || {};
  await setJson('mt:auth', { ...auth, salt, hash: await stretch(password, salt), mark: envMark() }); return true;
}

/* ---------- phone codes (TOTP, RFC 6238) ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const newSecret = () => [...crypto.randomBytes(32)].map(b => B32[b & 31]).join('');
function bytesOf(secret) { let bits = ''; for (const c of secret) bits += B32.indexOf(c).toString(2).padStart(5, '0'); return Buffer.from(bits.match(/.{8}/g).map(b => parseInt(b, 2))); }
export function codeAt(secret, step) {
  const n = Buffer.alloc(8); n.writeBigUInt64BE(BigInt(step)); const h = crypto.createHmac('sha1', bytesOf(secret)).update(n).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
// gives the time step that matched, or 0. Each code works once.
export function codeOk(secret, code, last = 0) {
  const c = text(code, 12).replace(/\D/g, ''), now = Math.floor(Date.now() / 30000); if (c.length !== 6) return 0;
  for (const step of [now, now - 1, now + 1]) if (step > last && same(codeAt(secret, step), c)) return step;
  return 0;
}
export const newSpares = () => Array.from({ length: 8 }, () => crypto.randomBytes(5).toString('hex').replace(/(.{5})/, '$1-'));
export const hashSpare = code => sha('spare:' + text(code, 20).toLowerCase().replace(/[^0-9a-f]/g, ''));

/* ---------- sessions ---------- */
const cookieOf = request => (request.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE() + '='))?.slice(COOKIE().length + 1) || '';
const cookie = (value, age) => `${COOKIE()}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure() ? '; Secure' : ''}`;
export const noCookie = () => cookie('', 0);

export async function startSession(request) {
  const token = crypto.randomBytes(32).toString('base64url'), id = sha(token).slice(0, 40), now = Date.now();
  const city = (() => { try { return decodeURIComponent(request.headers.get('x-vercel-ip-city') || ''); } catch { return ''; } })();
  const s = { id, at: now, seen: now, agent: text(request.headers.get('user-agent'), 200), place: [city, request.headers.get('x-vercel-ip-country')].filter(Boolean).join(', ') };
  await one('HSET', 'mt:sessions', id, JSON.stringify(s)); return cookie(token, 30 * DAY);
}
export async function sessionOf(request) {
  const token = cookieOf(request); if (!/^[\w-]{43}$/.test(token)) return null;
  const id = sha(token).slice(0, 40), raw = await one('HGET', 'mt:sessions', id); if (!raw) return null;
  const s = JSON.parse(raw), now = Date.now();
  if (now - s.seen > IDLE * 1000 || now - s.at > LONGEST) { await one('HDEL', 'mt:sessions', id); return null; }
  if (now - s.seen > 10 * 60e3) { s.seen = now; await one('HSET', 'mt:sessions', id, JSON.stringify(s)); }
  return s;
}
export async function listSessions() { const now = Date.now(); return items(await one('HGETALL', 'mt:sessions')).filter(s => now - s.seen < IDLE * 1000 && now - s.at < LONGEST).sort((a, b) => b.seen - a.seen); }
export async function endSessions(keep) { const old = (await listSessions()).filter(s => s.id !== keep).map(s => s.id); if (keep ? old.length : true) await pipe(keep ? [['HDEL', 'mt:sessions', ...old]] : [['DEL', 'mt:sessions']]); return old.length; }

/* ---------- guessing is slowed down: a few tries per address, and a limit for everyone together ---------- */
export async function guessLimit(request) {
  const who = sha('ip:' + ipOf(request)).slice(0, 16);
  return (await tooOften('login:' + who, 8, 900)) || (await tooOften('login:all', 400, 900));
}
export const guessClear = request => one('DEL', 'mt:rl:login:' + sha('ip:' + ipOf(request)).slice(0, 16));
