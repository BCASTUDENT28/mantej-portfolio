// Counts visits without cookies. The address is mixed with a secret that is thrown away, so nobody can be followed from one day to the next.
import crypto from 'node:crypto';
import { dayOf, hasStore, one, pipe } from './_lib/store.js';
import { ipOf, readJson, sameSite, text } from './_lib/web.js';

const EVENTS = new Set(['view', 'rates', 'bill', 'try', 'form', 'step2', 'step3', 'sent', 'call', 'wa', 'hello', 'meet', 'meetopen', 'price', 'share']);
const PAGES = { '/': 'home', '/index.html': 'home', '/what-you-pay-for.html': 'what-you-pay-for', '/old.html': 'old' };
const ROBOT = /bot|crawl|spider|slurp|headless|preview|lighthouse|monitor|curl|wget|python|site check/i;
const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
const recent = new Map(); let salt = { day: '' };

export async function POST(request) {
  if (!hasStore() || !sameSite(request, true)) return done();
  if (/(?:^|;\s*)(?:__Host-mt|mt_admin)=/.test(request.headers.get('cookie') || '')) return done(); // the owner's own visits
  const agent = request.headers.get('user-agent') || '', ip = ipOf(request); if (!agent || (ROBOT.test(agent) && !process.env.MT_COUNT_ROBOTS)) return done();
  const now = Date.now(), seen = (recent.get(ip) || []).filter(t => now - t < 60e3); if (seen.length > 40) return done(); seen.push(now); recent.set(ip, seen); if (recent.size > 3000) recent.clear();
  const b = await readJson(request, 600).catch(() => null); if (!b || !EVENTS.has(b.e)) return done();
  try {
    const day = dayOf(), key = `mt:day:${day}`, add = f => ['HINCRBY', key, f, 1];
    if (b.e !== 'view') { await pipe([add('e:' + b.e)]); return done(); }
    if (salt.day !== day) { await one('SET', `mt:salt:${day}`, crypto.randomBytes(24).toString('hex'), 'EX', 129600, 'NX'); salt = { day, v: await one('GET', `mt:salt:${day}`) }; }
    const who = crypto.createHmac('sha256', salt.v).update(ip + '|' + agent).digest('hex').slice(0, 24), country = request.headers.get('x-vercel-ip-country') || '';
    const list = [add('v'), add('p:' + (PAGES[b.p] || 'other')), ['PFADD', `mt:uv:${day}`, who]];
    if (b.first === true) { // the first page of a visit says where the visitor came from
      const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(now);
      list.push(add('s:' + (text(b.s, 40).toLowerCase().replace(/[^a-z0-9.-]+/g, '-') || 'direct')), add('d:' + (['phone', 'tablet', 'computer'].includes(b.d) ? b.d : 'computer')), add('h:' + hour), ['EXPIRE', key, 34560000, 'NX'], ['EXPIRE', `mt:uv:${day}`, 34560000, 'NX']);
      if (/^[A-Z]{2}$/.test(country)) list.push(add('c:' + country));
    }
    await pipe(list);
  } catch (e) { console.error('Visit not counted:', e.message); }
  return done();
}
