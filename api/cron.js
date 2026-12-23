// Once each morning (Vercel starts it): looks at client websites and sends one message with today's work
import { mailOwner } from './_lib/mail.js';
import { clock, HOW } from './_lib/meet.js';
import { pushAll, telegram } from './_lib/push.js';
import { dayOf, hasStore, items, note, one, pairs, pipe } from './_lib/store.js';
import { answer } from './_lib/web.js';
import { look } from './_lib/watch.js';

export async function GET(request) {
  const secret = process.env.CRON_SECRET, hour = new Date().getUTCHours();
  if (secret ? request.headers.get('authorization') !== `Bearer ${secret}` : hour < 3 || hour > 4) return answer({ ok: false }, 401);
  if (!hasStore()) return answer({ ok: false }, 503);
  const today = dayOf(); if (!(await one('SET', `mt:morning:${today}`, 1, 'EX', 172800, 'NX'))) return answer({ ok: true, again: true }); // once a day, whoever asks
  const got = await pipe([['HGETALL', 'mt:leads'], ['HGETALL', 'mt:projects'], ['HGETALL', 'mt:sites'], ['HGETALL', 'mt:checks'], ['HGETALL', 'mt:meets']]);
  const [leads, projects, sites] = got.slice(0, 3).map(l => items(l).filter(x => !x.trash)), old = pairs(got[3]), lines = [], soon = dayOf(Date.now() + 14 * 864e5);
  const seen = await Promise.all(sites.filter(s => s.watch && s.url).slice(0, 25).map(async s => [s, await look(s.url)]));
  if (seen.length) await one('HSET', 'mt:checks', ...seen.flatMap(([s, c]) => { let had = []; try { had = JSON.parse(old[s.id] || '[]'); } catch { /* start again */ } return [s.id, JSON.stringify([c, ...had].slice(0, 40))]; }));
  const say = (n, one1, many) => { if (n) lines.push(n === 1 ? one1 : many.replace('#', n)); };
  for (const m of items(got[4]).filter(m => !m.trash && m.state === 'on' && dayOf(m.start) === today && m.start > Date.now()).sort((a, b) => a.start - b.start)) lines.push(`Meeting at ${clock(m.start)}: ${m.name || m.phone || m.email} (${HOW[m.how]})`);
  say(leads.filter(l => !l.seen).length, '1 enquiry is waiting', '# enquiries are waiting');
  say(leads.filter(l => l.follow && l.follow <= today && !['won', 'lost'].includes(l.stage)).length, '1 follow-up today', '# follow-ups today');
  say(projects.filter(p => p.due && p.due <= today && p.stage !== 'live').length, '1 project is due', '# projects are due');
  for (const [s, c] of seen) { if (!c.ok) lines.push(`${s.name || s.url}: ${c.why}`); else if (c.ends && c.ends <= soon) lines.push(`${s.name}: padlock ends ${c.ends}`); }
  for (const s of sites) for (const [k, w] of [['domainEnds', 'domain'], ['careEnds', 'care plan']]) if (s[k] && s[k] >= today && s[k] <= soon) lines.push(`${s.name}: ${w} ends ${s[k]}`);
  if (lines.length) await Promise.all([pushAll({ title: 'Today at MantejTech', body: lines.slice(0, 6).join('\n'), url: '/admin', tag: 'morning' }), telegram(['Today at MantejTech', ...lines].join('\n')), mailOwner('Today at MantejTech', lines.join('\n'), { once: `morning-${today}` })]);
  await pipe([...note(`Morning check: ${seen.length} websites looked at, ${seen.filter(x => !x[1].ok).length} with a problem`), ['INCR', 'mt:rev']]);
  return answer({ ok: true, sites: seen.length });
}
