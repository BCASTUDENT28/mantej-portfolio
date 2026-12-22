// Where everything is kept: Upstash Redis on Vercel, or one file on this computer while testing.
const env = process.env;
const remote = () => { const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN; return url && token ? { url, token } : null; };
export const isLocal = () => !remote() && !!env.MT_LOCAL_STORE && !env.VERCEL;
export const hasStore = () => !!remote() || isLocal();

// Runs a list of Redis commands in one trip and gives back their answers in the same order
export async function pipe(commands) {
  if (!commands.length) return [];
  const r = remote();
  if (!r) { if (!isLocal()) throw new Error('no-store'); return (await import('./local-store.js')).run(commands); }
  const reply = await fetch(`${r.url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST', headers: { Authorization: `Bearer ${r.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands.map(c => c.map(String))), signal: AbortSignal.timeout(8000), cache: 'no-store',
  });
  if (!reply.ok) throw new Error(`Storage answered ${reply.status}`);
  return (await reply.json()).map(x => { if (x.error) throw new Error(`Storage: ${x.error}`); return x.result; });
}
export const one = async (...command) => (await pipe([command]))[0];

const parse = v => { try { return v == null ? null : JSON.parse(v); } catch { return null; } };
export const getJson = async key => parse(await one('GET', key));
export const setJson = (key, value) => one('SET', key, JSON.stringify(value));
// Upstash answers HGETALL as [field, value, field, value]
export const pairs = list => { const o = {}; for (let i = 0; i < (list?.length || 0); i += 2) o[list[i]] = list[i + 1]; return o; };
export const items = list => Object.values(pairs(list)).map(parse).filter(Boolean);

// The owner's day, so "today" means today in India
export const dayOf = (time = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(time);
export const note = text => [['LPUSH', 'mt:log', JSON.stringify({ at: Date.now(), text })], ['LTRIM', 'mt:log', 0, 299]];

// true when this happened more than `max` times in `seconds`
export async function tooOften(name, max, seconds) {
  const [n] = await pipe([['INCR', `mt:rl:${name}`], ['EXPIRE', `mt:rl:${name}`, seconds, 'NX']]);
  return n > max;
}
