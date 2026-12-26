// The AI company on the owner's computer puts its letters here, to wait for the owner's yes.
// Its key can add drafts and read what became of them. It cannot send, approve, or see enquiries.
import crypto from 'node:crypto';
import { pushAll, telegram } from './_lib/push.js';
import { codeOf, mark } from './_lib/post.js';
import { RECORDS } from './_lib/records.js';
import { getJson, hasStore, items, note, one, pipe, tooOften } from './_lib/store.js';
import { answer, readJson, text } from './_lib/web.js';

const HOME = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'mantejtech.com'}`, WAITING = 60;
const keyOf = request => { const k = /^Bearer ([\w-]{43})$/.exec(request.headers.get('authorization') || '')?.[1]; return k ? crypto.createHash('sha256').update('company:' + k).digest('hex') : ''; };
const known = async id => { const c = await getJson('mt:company'); return c?.id === id ? c : null; };

export async function GET(request) {
  if (!hasStore()) return answer({ error: 'no-store' }, 503);
  try {
    const id = keyOf(request); if (!id || !(await known(id))) return answer({ error: 'who' }, 401);
    const c = await known(id); if (Date.now() - (c.seen || 0) > 5 * 60e3) await one('SET', 'mt:company', JSON.stringify({ ...c, seen: Date.now() }));
    const letters = items(await one('HGETALL', 'mt:letters')).filter(l => l.key).map(l => ({ key: l.key, status: l.trash ? 'no' : l.status, sentAt: l.sentAt || 0, to: l.email, subject: l.subject }));
    const stop = items(await one('HGETALL', 'mt:stop')).map(s => s.email);
    return answer({ letters, stop });
  } catch (e) { console.error('Company:', e.message); return answer({ error: 'storage' }, 502); }
}

export async function POST(request) {
  if (!hasStore()) return answer({ error: 'no-store' }, 503);
  const id = keyOf(request), ask = new URL(request.url).searchParams.get('do'); if (!id) return answer({ error: 'who' }, 401);
  const body = await readJson(request, 200000); if (!body) return answer({ error: 'bad' }, 400);
  try {
    const me = await known(id);
    if (ask === 'hello') {
      if (me) return answer({ ok: true });
      if (!(await one('GET', 'mt:company:open'))) return answer({ error: 'closed' }, 403); // the owner opens the door in the panel, for ten minutes
      if (await tooOften('hello', 60, 600)) return answer({ error: 'slow-down' }, 429);
      const asks = items(await one('HGETALL', 'mt:company:asks'));
      if (!asks.some(a => a.id === id)) { if (asks.length >= 5) return answer({ error: 'slow-down' }, 429); await pipe([['HSET', 'mt:company:asks', id, JSON.stringify({ id, name: text(body.name, 60), code: codeOf(id), at: Date.now() })], ['EXPIRE', 'mt:company:asks', 600, 'NX'], ['INCR', 'mt:rev']]); }
      return answer({ wait: true, code: codeOf(id) }, 202);
    }
    if (!me) return answer({ error: 'who' }, 401);
    if (ask !== 'letters') return answer({ error: 'unknown' }, 404);
    if (await tooOften('letters-in', 120, 3600)) return answer({ error: 'slow-down' }, 429);
    const had = items(await one('HGETALL', 'mt:letters')), keys = new Set(had.map(l => l.key)), people = new Set(had.filter(l => !l.trash).map(l => l.email.toLowerCase())), todo = [], said = {};
    let room = WAITING - had.filter(l => !l.trash && l.status === 'draft').length;
    for (const raw of Array.isArray(body.letters) ? body.letters.slice(0, 20) : []) {
      const l = RECORDS.letters(raw), who = l.email.toLowerCase(); if (!l.key) continue;
      if (keys.has(l.key)) { said[l.key] = 'here'; continue; }
      if (!l.email || /[,;<>"]/.test(l.email) || !l.subject || !l.body) { said[l.key] = 'bad'; continue; }
      if (people.has(who) || await one('GET', `mt:wrote:${mark(who)}`)) { said[l.key] = 'twice'; continue; }
      if (await one('HGET', 'mt:stop', mark(who))) { said[l.key] = 'stop'; continue; }
      if (room-- <= 0) { said[l.key] = 'full'; continue; }
      const now = Date.now(), rec = { ...l, id: crypto.randomBytes(9).toString('base64url'), status: 'draft', fault: '', by: '', sentAt: 0, trash: 0, example: false, rev: 1, at: now, edited: now };
      keys.add(l.key); people.add(who); said[l.key] = 'ok'; todo.push(rec);
    }
    if (todo.length) {
      const names = todo.map(l => l.business || l.email), say = todo.length === 1 ? `Email for ${names[0]}` : `${todo.length} emails`;
      await pipe([...todo.map(l => ['HSET', 'mt:letters', l.id, JSON.stringify(l)]), ...note(`${say} waiting for your yes`), ['INCR', 'mt:rev']]);
      const line = names.slice(0, 5).join(', ') + (names.length > 5 ? ` and ${names.length - 5} more` : '');
      await Promise.all([pushAll({ title: `${say} waiting for your yes`, body: line, url: '/admin#outbox', tag: 'outbox' }), telegram(`${say} waiting for your yes\n${line}`, { text: 'Read and approve', url: `${HOME}/admin#outbox` })]);
    }
    await one('SET', 'mt:company', JSON.stringify({ ...me, seen: Date.now() }));
    return answer({ said });
  } catch (e) { console.error('Company:', e.message); return answer({ error: 'storage' }, 502); }
}
