// Where everything is kept: MongoDB on Vercel, or one file on this computer while testing.
const env = process.env, remote = () => env.MONGODB_URI || '';
export const isLocal = () => !remote() && !!env.MT_LOCAL_STORE && !env.VERCEL;
export const hasStore = () => !!remote() || isLocal();

// Runs a list of short commands and gives back their answers in the same order
export async function pipe(commands) {
  if (!commands.length) return [];
  if (remote()) return (await import('./mongo-store.js')).run(remote(), commands);
  if (!isLocal()) throw new Error('no-store');
  return (await import('./local-store.js')).run(commands);
}
export const one = async (...command) => (await pipe([command]))[0];

const parse = v => { try { return v == null ? null : JSON.parse(v); } catch { return null; } };
export const getJson = async key => parse(await one('GET', key));
export const setJson = (key, value) => one('SET', key, JSON.stringify(value));
// HGETALL answers as [field, value, field, value]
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
