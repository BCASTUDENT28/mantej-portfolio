// What a client sees behind their private quote link, and what happens when they say yes
import { sessionOf } from './_lib/auth.js';
import { mailOwner } from './_lib/mail.js';
import { pushAll, telegram } from './_lib/push.js';
import { dayOf, getJson, hasStore, items as list, note, one, pipe, tooOften } from './_lib/store.js';
import { answer, block, ipOf, readJson, sameSite, text } from './_lib/web.js';

const read = v => { try { return JSON.parse(v); } catch { return null; } };
async function find(token) {
  if (!/^[\w-]{20,40}$/.test(token)) return null;
  const id = await one('HGET', 'mt:tokens', token); return id ? read(await one('HGET', 'mt:quotes', id)) : null;
}
const nameOf = q => q.business || q.name || q.no;
const tell = (title, body, id) => Promise.all([pushAll({ title, body, url: '/admin#quotes/' + id, tag: id }), telegram(`${title}\n${body}`), mailOwner(title, body, { path: '/admin#quotes/' + id })]);
async function onLead(q, line, change = {}) {
  const lead = q.leadId && read(await one('HGET', 'mt:leads', q.leadId)); if (!lead) return;
  Object.assign(lead, change, { rev: lead.rev + 1, edited: Date.now(), history: [...lead.history, { at: Date.now(), text: line }].slice(-300) });
  await one('HSET', 'mt:leads', lead.id, JSON.stringify(lead));
}

const pay = b => ({ upi: b?.upi, payOther: b?.payOther, payLink: b?.payLink }); // sent only after they say yes
export async function GET(request) {
  if (!hasStore()) return answer({ error: 'missing' }, 404);
  try {
    if (await tooOften('q:' + ipOf(request), 120, 600)) return answer({ error: 'slow-down' }, 429);
    const q = await find(new URL(request.url).searchParams.get('q') || ''), owner = q && !!(await sessionOf(request));
    if (!q || q.trash || (q.status === 'draft' && !owner)) return answer({ error: 'missing' }, 404);
    if (!owner && !q.opened) {
      q.opened = Date.now(); q.rev++;
      await pipe([['HSET', 'mt:quotes', q.id, JSON.stringify(q)], ...note(`${nameOf(q)} opened quote ${q.no}`), ['INCR', 'mt:rev']]); await onLead(q, `Opened quote ${q.no}`); await tell(`${nameOf(q)} opened your quote`, `${q.no} is being read right now.`, q.id);
    }
    const [business, projects] = await Promise.all([getJson('mt:business'), one('HGETALL', 'mt:projects')]);
    const job = list(projects).find(x => x?.quoteId === q.id && !x.trash), p = job?.share ? job : null;
    const { no, status, lang, money, name, business: firm, title, intro, items, off, taxName, tax, days, until, parts, terms, payments, accepted, at, sentAt, example } = q, b = business || {};
    return answer({
      quote: { no, status, lang, money, name, business: firm, title, intro, items, off, taxName, tax, days, until, parts, terms, payments, accepted, at: sentAt || at, example }, today: dayOf(), owner,
      from: { name: b.name, owner: b.owner, address: b.address, taxId: b.taxId, terms: b.terms, ...(status === 'accepted' ? pay(b) : {}) }, done: job?.stage === 'live',
      project: p && { stage: p.stage, due: p.due, jobs: p.jobs, live: p.live, draft: p.draft },
    });
  } catch (e) { console.error('Quote:', e.message); return answer({ error: 'storage' }, 502); }
}

export async function POST(request) {
  if (!sameSite(request, true)) return answer({ error: 'origin' }, 403);
  const b = await readJson(request, 4000); if (!b || !hasStore()) return answer({ error: 'bad' }, 400);
  try {
    if (await tooOften('qa:' + ipOf(request), 12, 600)) return answer({ error: 'slow-down' }, 429);
    const q = await find(String(b.q || '')); if (!q || q.trash || q.status === 'draft') return answer({ error: 'missing' }, 404);
    if (await sessionOf(request)) return answer({ error: 'owner' }, 403); // the owner can look, not accept
    if (b.do === 'ask') {
      const words = block(b.text, 1000); if (!words) return answer({ error: 'empty' }, 422);
      await onLead(q, `Asked about quote ${q.no}: ${words}`, { seen: false }); await pipe([...note(`${nameOf(q)} asked about quote ${q.no}`), ['INCR', 'mt:rev']]); await tell(`${nameOf(q)} has a question`, words.slice(0, 180), q.id); return answer({ ok: true });
    }
    if (b.do !== 'accept') return answer({ error: 'bad' }, 400);
    const name = text(b.name, 80); if (name.length < 2) return answer({ error: 'name' }, 422);
    if (q.status === 'accepted') return answer({ ok: true, accepted: q.accepted, pay: pay(await getJson('mt:business')) });
    if (q.status !== 'sent' || (q.until && q.until < dayOf())) return answer({ error: 'over' }, 410);
    Object.assign(q, { status: 'accepted', accepted: { name, at: Date.now() }, rev: q.rev + 1, edited: Date.now() });
    await pipe([['HSET', 'mt:quotes', q.id, JSON.stringify(q)], ...note(`${nameOf(q)} accepted quote ${q.no}`), ['INCR', 'mt:rev']]);
    await onLead(q, `Accepted quote ${q.no}, signed as ${name}`, { stage: 'won', seen: false }); await tell(`${nameOf(q)} said yes`, `Quote ${q.no} accepted by ${name}.`, q.id); return answer({ ok: true, accepted: q.accepted, pay: pay(await getJson('mt:business')) });
  } catch (e) { console.error('Quote:', e.message); return answer({ error: 'storage' }, 502); }
}
