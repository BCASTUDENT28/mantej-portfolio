// A very small stand-in for the database, used only by server.mjs on this computer. Never used on Vercel.
import fs from 'node:fs';
import path from 'node:path';

const file = process.env.MT_LOCAL_STORE;
let data = {};
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* first run */ }
let timer = 0;
export function flush() { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data)); }
const save = () => { clearTimeout(timer); timer = setTimeout(flush, 60); };

const look = k => { const e = data[k]; if (e && e.x && e.x < Date.now()) { delete data[k]; return undefined; } return e; };
const need = (k, start) => (look(k) || (data[k] = { v: start }));
const DO = {
  GET: k => look(k)?.v ?? null,
  SET(k, v, ...o) { if (o.includes('NX') && look(k)) return null; data[k] = { v }; const i = o.indexOf('EX'); if (i >= 0) data[k].x = Date.now() + o[i + 1] * 1000; return 'OK'; },
  DEL: (...ks) => ks.reduce((n, k) => n + (look(k) ? (delete data[k], 1) : 0), 0),
  INCR(k) { const e = need(k, '0'); e.v = String(+e.v + 1); return +e.v; },
  EXPIRE(k, s, nx) { const e = look(k); if (!e || (nx === 'NX' && e.x)) return 0; e.x = Date.now() + s * 1000; return 1; },
  HGET: (k, f) => look(k)?.v[f] ?? null,
  HSET(k, ...fv) { const e = need(k, {}); for (let i = 0; i < fv.length; i += 2) e.v[fv[i]] = fv[i + 1]; return fv.length / 2; },
  HDEL(k, ...fs) { const e = look(k); let n = 0; for (const f of fs) if (e && f in e.v) { delete e.v[f]; n++; } return n; },
  HGETALL: k => Object.entries(look(k)?.v || {}).flat(),
  HLEN: k => Object.keys(look(k)?.v || {}).length,
  HINCRBY(k, f, n) { const e = need(k, {}); e.v[f] = String(+(e.v[f] || 0) + +n); return +e.v[f]; },
  LPUSH(k, v) { const e = need(k, []); e.v.unshift(v); return e.v.length; },
  LTRIM(k, a, b) { const e = look(k); if (e) e.v = e.v.slice(a, +b + 1); return 'OK'; },
  LRANGE: (k, a, b) => (look(k)?.v || []).slice(a, b < 0 ? undefined : +b + 1),
  PFADD(k, v) { const e = need(k, {}); const fresh = !(v in e.v); e.v[v] = 1; return +fresh; },
  PFCOUNT: k => { const v = look(k)?.v; return v ? v.n ?? Object.keys(v).length : 0; },
};
export function run(commands) {
  const out = commands.map(([name, ...args]) => { if (!DO[name]) throw new Error(`Local store does not know ${name}`); return DO[name](...args.map(String)); });
  save(); return out;
}
