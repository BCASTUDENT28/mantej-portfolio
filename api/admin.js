// The owner's panel. Everything here needs a login except "state" and "login".
import crypto from 'node:crypto';
import * as auth from './_lib/auth.js';
import { mailCheck, mailClient, mailKeys, mailOwner } from './_lib/mail.js';
import { boxCheck, boxKeys, codeOf, faults, LIMIT, mark, post, sentToday } from './_lib/post.js';
import { endpointOk, idOf, pushAll, telegram, telegramCheck, telegramKeys, vapid } from './_lib/push.js';
import { cleanBusiness, cleanSite, RECORDS } from './_lib/records.js';
import { dayOf, getJson, hasStore, isLocal, items, note, one, pairs, pipe, setJson, tooOften } from './_lib/store.js';
import { answer, block, readJson, sameSite, text } from './_lib/web.js';
import { look } from './_lib/watch.js';

const SETS = Object.keys(RECORDS), LABEL = { leads: 'enquiry', quotes: 'quote', projects: 'project', sites: 'website', replies: 'quick reply', links: 'link', costs: 'cost', meets: 'meeting', letters: 'email' };
const bump = () => ['INCR', 'mt:rev'];
const alerts = async () => { const ids = items(await one('HGETALL', 'mt:push')).map(s => s.id), t = telegramKeys(), m = mailKeys(); return { devices: ids.length, ids, telegram: !!(t.bot && t.chat), telegramSet: t.any, mail: !!(m.key && m.to), mailSet: m.any, from: m.key ? m.from : '' }; };
const outreach = async () => { const [asks, open, c, sent] = await Promise.all([one('HGETALL', 'mt:company:asks'), one('GET', 'mt:company:open'), getJson('mt:company'), sentToday()]), k = boxKeys(); return { ready: k.ready, set: k.any, from: k.ready ? k.from : '', user: k.user, sent, limit: LIMIT, open: !!open, asks: items(asks).map(a => ({ ...a, code: codeOf(a.id) })), company: c && { name: c.name, at: c.at, seen: c.seen } }; };

async function everything(session) {
  const got = await pipe([...SETS.map(s => ['HGETALL', `mt:${s}`]), ['HGETALL', 'mt:checks'], ['GET', 'mt:site'], ['GET', 'mt:business'], ['LRANGE', 'mt:log', 0, 149], ['GET', 'mt:rev'], ['GET', 'mt:auth']]);
  const out = {}; SETS.forEach((s, i) => { out[s] = items(got[i]); }); const rest = got.slice(SETS.length), read = v => { try { return JSON.parse(v); } catch { return null; } };
  const checks = pairs(rest[0]); for (const k in checks) checks[k] = read(checks[k]) || [];
  return { ...out, checks, site: read(rest[1]) || cleanSite({}), business: cleanBusiness(read(rest[2]) || {}), log: rest[3].map(read).filter(Boolean), rev: +rest[4] || 0, totp: !!read(rest[5])?.totp, alerts: await alerts(), outreach: await outreach(), me: session.id, local: isLocal(), today: dayOf() };
}
async function stats(days) {
  const list = Array.from({ length: days }, (_, i) => dayOf(Date.now() - (days - 1 - i) * 864e5));
  const got = await pipe(list.flatMap(d => [['HGETALL', `mt:day:${d}`], ['PFCOUNT', `mt:uv:${d}`]]));
  return list.map((day, i) => ({ day, people: +got[i * 2 + 1] || 0, n: Object.fromEntries(Object.entries(pairs(got[i * 2])).map(([k, v]) => [k, +v])) }));
}

export async function GET(request) {
  const q = new URL(request.url).searchParams, ask = q.get('do');
  if (!hasStore()) return answer({ in: false, store: false, password: auth.envReady() });
  try {
    const session = await auth.sessionOf(request);
    if (ask === 'state') return answer({ in: !!session, store: true, password: auth.envReady() || !!(await getJson('mt:auth'))?.hash });
    if (!session) return answer({ error: 'login' }, 401);
    if (ask === 'all') return answer(await everything(session));
    if (ask === 'rev') return answer({ rev: +(await one('GET', 'mt:rev')) || 0 });
    if (ask === 'stats') return answer({ days: await stats(Math.min(365, Math.max(1, +q.get('days') || 30))) });
    if (ask === 'sessions') return answer({ sessions: await auth.listSessions(), me: session.id });
    if (ask === 'push-key') return answer({ key: (await vapid()).pub });
    return answer({ error: 'unknown' }, 404);
  } catch (e) { console.error('Panel:', e.message); return answer({ error: 'storage' }, 502); }
}

const WORK = {
  async save({ set, item }) {
    if (!SETS.includes(set) || !item || typeof item !== 'object') return answer({ error: 'bad' }, 400);
    const id = typeof item.id === 'string' && /^[\w-]{4,40}$/.test(item.id) ? item.id : crypto.randomBytes(9).toString('base64url'), key = `mt:${set}`, now = Date.now();
    const old = JSON.parse((await one('HGET', key, id)) || 'null');
    if (old && item.rev !== old.rev) return answer({ error: 'changed', item: old }, 409); // someone else saved in between
    const clean = { ...RECORDS[set](item), id, rev: (old?.rev || 0) + 1, at: old?.at || now, edited: now }, more = [];
    if (set === 'letters') { // what happened to a letter is decided by the server alone, and a letter that went out keeps its words
      if (!old) Object.assign(clean, { key: '', status: 'draft', fault: '', by: '', sentAt: 0 }); else { for (const k of ['key', 'status', 'fault', 'by', 'sentAt']) clean[k] = old[k]; if (old.status !== 'draft') for (const k of ['email', 'subject', 'body']) clean[k] = old[k]; }
    }
    if (set === 'quotes') {
      clean.token = old?.token || crypto.randomBytes(18).toString('base64url'); if (old?.accepted) clean.accepted = old.accepted; if (old?.opened) clean.opened = old.opened;
      clean.no = old?.no || `MT-${dayOf().slice(0, 4)}-${String(await one('INCR', 'mt:no:quotes')).padStart(3, '0')}`; more.push(['HSET', 'mt:tokens', clean.token, id]);
    }
    const raw = JSON.stringify(clean); if (raw.length > 120000) return answer({ error: 'too-big' }, 413);
    const name = clean.business || clean.name || clean.title || clean.no || '', did = !old ? 'Added' : clean.trash && !old.trash ? 'Moved to bin:' : !clean.trash && old.trash ? 'Brought back:' : '';
    const [, was, rev] = await pipe([['HSET', key, id, raw], ['GET', 'mt:rev'], bump(), ...more, ...(did ? note(`${did} ${LABEL[set]} ${name}`) : [])]);
    return answer({ item: clean, rev, was: +was || 0 });
  },
  // for good: only things already in the bin
  async remove({ set, id }) {
    if (!SETS.includes(set)) return answer({ error: 'bad' }, 400);
    const old = JSON.parse((await one('HGET', `mt:${set}`, text(id, 40))) || 'null'); if (!old) return answer({ ok: true });
    if (!old.trash) return answer({ error: 'not-in-bin' }, 409);
    const got = await pipe([['HDEL', `mt:${set}`, old.id], ...(old.token ? [['HDEL', 'mt:tokens', old.token]] : []), ...(set === 'sites' ? [['HDEL', 'mt:checks', old.id]] : []), ...note(`Deleted for good: ${LABEL[set]} ${old.business || old.name || ''}`), bump()]);
    return answer({ ok: true, rev: got.at(-1) });
  },
  async site({ site }) { const clean = { ...cleanSite(site), edited: Date.now() }; const got = await pipe([['SET', 'mt:site', JSON.stringify(clean)], ...note('Changed the website settings'), bump()]); return answer({ site: clean, rev: got.at(-1) }); },
  async business({ business }) { const clean = cleanBusiness(business); const got = await pipe([['SET', 'mt:business', JSON.stringify(clean)], ...note('Changed business details'), bump()]); return answer({ business: clean, rev: got.at(-1) }); },
  async check({ id }) {
    const site = JSON.parse((await one('HGET', 'mt:sites', text(id, 40))) || 'null'); if (!site?.url) return answer({ error: 'bad' }, 400);
    if (await tooOften('check', 60, 600)) return answer({ error: 'slow-down' }, 429);
    const seen = await look(site.url), list = [seen, ...(JSON.parse((await one('HGET', 'mt:checks', site.id)) || '[]'))].slice(0, 40);
    await one('HSET', 'mt:checks', site.id, JSON.stringify(list)); return answer({ checks: list });
  },
  async 'push-on'({ sub, name }) {
    if (!endpointOk(sub?.endpoint) || !/^[\w-]{80,100}=*$/.test(sub.keys?.p256dh) || !/^[\w-]{20,30}=*$/.test(sub.keys?.auth)) return answer({ error: 'bad' }, 400);
    const id = idOf(sub.endpoint), s = { id, at: Date.now(), name: text(name, 80), sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } } };
    await pipe([['HSET', 'mt:push', id, JSON.stringify(s)], ...note(`Alerts switched on for ${s.name || 'a device'}`)]); return answer({ ok: true, alerts: await alerts() });
  },
  async 'push-off'({ endpoint }) { await one('HDEL', 'mt:push', idOf(text(endpoint, 1000))); return answer({ ok: true, alerts: await alerts() }); },
  async 'push-test'() {
    if (await tooOften('test', 10, 600)) return answer({ error: 'slow-down' }, 429);
    const [devices, tg, m] = await Promise.all([pushAll({ title: 'Test alert', body: 'This is how a new enquiry will reach you.', url: '/admin' }), telegram('Test alert from your MantejTech panel.'), mailOwner('Test alert', 'This is how a new enquiry will reach you.')]);
    const check = !tg && telegramKeys().any ? await telegramCheck() : null; // says what to fix, not only that it failed
    return answer({ devices, telegram: tg, mail: m.ok, mailCheck: !m.ok && mailKeys().any ? (m.why === 'none' ? await mailCheck() : m) : null, check: check?.ok ? { ...check, ok: false, why: 'blocked' } : check, alerts: await alerts() });
  },
  async 'telegram-check'() { if (await tooOften('telegram', 40, 600)) return answer({ error: 'slow-down' }, 429); return answer({ check: await telegramCheck() }); },
  async 'tag-check'() { // Clarity answers with an empty page when it does not know the ID. Meta and Google do not tell
    if (await tooOften('tag-check', 40, 600)) return answer({ error: 'slow-down' }, 429); const id = (await getJson('mt:site'))?.tags?.clarity; let clarity = null;
    if (id) try { const r = await fetch('https://www.clarity.ms/tag/' + encodeURIComponent(id), { signal: AbortSignal.timeout(6000) }); clarity = r.status === 200 ? true : r.status === 204 || r.status === 404 ? false : null; } catch { /* no answer, so nothing to say */ }
    return answer({ check: { clarity } });
  },
  async 'mail-check'() { if (await tooOften('mail-check', 40, 600)) return answer({ error: 'slow-down' }, 429); return answer({ check: await mailCheck() }); },
  // an email the owner wrote in the panel, to one person
  async mail({ to, subject, text: words, once }) {
    const mail = { to: RECORDS.leads({ email: to }).email, subject: text(subject, 150), body: block(words, 6000), once: text(once, 40) }; if (!mail.to || /[,;<>"]/.test(mail.to) || !mail.subject || !mail.body) return answer({ error: 'mail-form' }, 400);
    if (await tooOften(`letters:${dayOf()}`, 25, 90000)) return answer({ error: 'mail-many' }, 429); // each one also sends a copy, and the free plan has 100 a day
    const got = await mailClient(mail); if (!got.ok) return answer({ error: 'mail', why: got.why }, 502);
    await pipe(note(`Email to ${mail.to}: ${mail.subject}`)); return answer({ ok: true });
  },
  // the owner's yes to one first letter. "rev" is the version on the screen: other words need another yes
  async 'letter-send'({ id, rev, hand }) {
    const l = JSON.parse((await one('HGET', 'mt:letters', text(id, 40))) || 'null'); if (!l || l.trash || l.status !== 'draft') return answer({ error: 'letter-done', item: l }, 409);
    if (l.rev !== rev) return answer({ error: 'letter-changed', item: l }, 409);
    const fault = l.email ? faults(l) : 'to'; if (fault) return answer({ error: 'letter', why: fault }, 422);
    const m = mark(l.email); let got;
    if (hand === true) { // sent from the owner's own Gmail: only written down here
      if (await one('HGET', 'mt:stop', m)) got = { ok: false, why: 'stop' }; else got = (await one('SET', `mt:wrote:${m}`, Date.now(), 'NX')) ? { ok: true } : { ok: false, why: 'twice' };
    } else { if (!(await one('SET', `mt:sending:${l.id}`, 1, 'EX', 60, 'NX'))) return answer({ error: 'letter', why: 'busy' }, 409); got = await post({ to: l.email, subject: l.subject, body: l.body }); if (!got.ok) await one('DEL', `mt:sending:${l.id}`); }
    if (!got.ok && got.why !== 'unsure') return answer({ error: 'letter', why: got.why }, got.why === 'many' ? 429 : 502);
    const now = Date.now(), item = { ...l, status: got.ok ? 'sent' : 'unsure', fault: got.why || '', by: hand === true ? 'hand' : 'box', sentAt: now, rev: l.rev + 1, edited: now };
    const [, was, r] = await pipe([['HSET', 'mt:letters', l.id, JSON.stringify(item)], ['GET', 'mt:rev'], bump(), ...note(`${got.ok ? 'Email to' : 'Not sure about the email to'} ${l.business || l.email}: ${l.subject}`)]);
    return answer({ item, rev: r, was: +was || 0, sent: await sentToday() });
  },
  // the owner's no. With "stop" this address is never written to again
  async 'letter-no'({ id, stop }) {
    const l = JSON.parse((await one('HGET', 'mt:letters', text(id, 40))) || 'null'); if (!l) return answer({ error: 'bad' }, 400);
    const now = Date.now(), item = { ...l, status: l.status === 'draft' ? 'no' : l.status, rev: l.rev + 1, edited: now };
    const [, was, rev] = await pipe([['HSET', 'mt:letters', l.id, JSON.stringify(item)], ['GET', 'mt:rev'], bump(), ...(stop === true && l.email ? [['HSET', 'mt:stop', mark(l.email), JSON.stringify({ email: l.email.toLowerCase(), at: now })]] : []), ...note(`${stop === true ? 'Never write to' : 'Skipped the email to'} ${l.business || l.email}`)]);
    return answer({ item, rev, was: +was || 0 });
  },
  async 'letter-back'({ id }) {
    const l = JSON.parse((await one('HGET', 'mt:letters', text(id, 40))) || 'null'); if (l?.status !== 'no') return answer({ error: 'letter-done', item: l }, 409);
    const item = { ...l, status: 'draft', rev: l.rev + 1, edited: Date.now() }, [, , was, rev] = await pipe([['HSET', 'mt:letters', l.id, JSON.stringify(item)], ['HDEL', 'mt:stop', mark(l.email)], ['GET', 'mt:rev'], bump()]); return answer({ item, rev, was: +was || 0 });
  },
  async 'box-check'() { if (await tooOften('box-check', 20, 600)) return answer({ error: 'slow-down' }, 429); return answer({ check: await boxCheck() }); },
  // lets the AI company on the owner's computer in: the door is open for ten minutes, and the owner compares the six numbers
  async 'company-open'() { await pipe([['DEL', 'mt:company:asks'], ['SET', 'mt:company:open', 1, 'EX', 600], bump()]); return answer({ outreach: await outreach() }); },
  async 'company-yes'({ id }) {
    const a = JSON.parse((await one('HGET', 'mt:company:asks', text(id, 64))) || 'null'); if (!a || !(await one('GET', 'mt:company:open'))) return answer({ error: 'late' }, 410);
    await pipe([['SET', 'mt:company', JSON.stringify({ id: a.id, name: a.name, at: Date.now(), seen: 0 })], ['DEL', 'mt:company:asks', 'mt:company:open'], ...note(`AI company connected: ${a.name}`), bump()]); return answer({ outreach: await outreach() });
  },
  async 'company-off'() { await pipe([['DEL', 'mt:company', 'mt:company:asks', 'mt:company:open'], ...note('AI company disconnected'), bump()]); return answer({ outreach: await outreach() }); },
  async password({ now, next }, request, session) {
    if (await auth.guessLimit(request)) return answer({ error: 'slow-down' }, 429);
    if (!(await auth.passwordOk(now, await getJson('mt:auth')))) return answer({ error: 'wrong' }, 403);
    if (!(await auth.setPassword(next))) return answer({ error: 'short' }, 422);
    await auth.guessClear(request); const ended = await auth.endSessions(session.id); await pipe(note('Password changed')); return answer({ ok: true, ended });
  },
  async 'totp-start'({ now }, request) {
    if (await auth.guessLimit(request)) return answer({ error: 'slow-down' }, 429);
    if (!(await auth.passwordOk(now, await getJson('mt:auth')))) return answer({ error: 'wrong' }, 403);
    const secret = auth.newSecret(); await one('SET', 'mt:totp-new', secret, 'EX', 900);
    return answer({ secret, uri: `otpauth://totp/MantejTech:admin?secret=${secret}&issuer=MantejTech` });
  },
  async 'totp-on'({ code }) {
    const secret = await one('GET', 'mt:totp-new'); if (!secret) return answer({ error: 'late' }, 410);
    const step = auth.codeOk(secret, code); if (!step) return answer({ error: 'wrong' }, 403);
    const spares = auth.newSpares(); await setJson('mt:auth', { ...((await getJson('mt:auth')) || {}), totp: secret, last: step, spares: spares.map(auth.hashSpare) });
    await pipe([['DEL', 'mt:totp-new'], ...note('Phone code switched on')]); return answer({ ok: true, spares });
  },
  async 'totp-off'({ now }, request) {
    if (await auth.guessLimit(request)) return answer({ error: 'slow-down' }, 429);
    const a = await getJson('mt:auth'); if (!(await auth.passwordOk(now, a))) return answer({ error: 'wrong' }, 403);
    const { totp, last, spares, ...rest } = a || {}; await setJson('mt:auth', rest); await pipe(note('Phone code switched off')); return answer({ ok: true, was: !!(totp && last && spares) });
  },
  async 'end-sessions'({ id }, request, session) {
    if (id) await one('HDEL', 'mt:sessions', text(id, 40)); else await auth.endSessions(session.id);
    return answer({ sessions: await auth.listSessions(), me: session.id });
  },
  // puts a downloaded backup back. Records with the same id are replaced, nothing else is removed.
  async restore({ data, now }, request) {
    if (await auth.guessLimit(request)) return answer({ error: 'slow-down' }, 429);
    if (!(await auth.passwordOk(now, await getJson('mt:auth')))) return answer({ error: 'wrong' }, 403);
    if (!data || data.app !== 'mantejtech-panel') return answer({ error: 'bad' }, 400);
    const todo = []; let n = 0;
    for (const set of SETS) for (const item of Array.isArray(data[set]) ? data[set].slice(0, 5000) : []) {
      if (typeof item?.id !== 'string' || !/^[\w-]{4,40}$/.test(item.id)) continue;
      const clean = { ...RECORDS[set](item), id: item.id, rev: (+item.rev || 0) + 1, at: +item.at || Date.now(), edited: Date.now() };
      if (set === 'quotes') { clean.token = /^[\w-]{20,40}$/.test(item.token) ? item.token : crypto.randomBytes(18).toString('base64url'); if (item.accepted) clean.accepted = { name: text(item.accepted.name, 80), at: +item.accepted.at || 0 }; todo.push(['HSET', 'mt:tokens', clean.token, item.id]); }
      todo.push(['HSET', `mt:${set}`, item.id, JSON.stringify(clean)]); n++;
    }
    if (data.site) todo.push(['SET', 'mt:site', JSON.stringify(cleanSite(data.site))]); if (data.business) todo.push(['SET', 'mt:business', JSON.stringify(cleanBusiness(data.business))]);
    for (let i = 0; i < todo.length; i += 200) await pipe(todo.slice(i, i + 200));
    await pipe([...note(`Backup put back: ${n} records`), bump()]); return answer({ ok: true, n });
  },
};

export async function POST(request) {
  if (!sameSite(request, true) || request.headers.get('x-mt') !== '1') return answer({ error: 'origin' }, 403);
  if (!hasStore()) return answer({ error: 'no-store' }, 503);
  const ask = new URL(request.url).searchParams.get('do'), body = await readJson(request, ask === 'restore' ? 4e6 : 160000);
  if (!body) return answer({ error: 'bad' }, 400);
  try {
    if (ask === 'login') {
      if (await auth.guessLimit(request)) return answer({ error: 'slow-down' }, 429);
      const a = await getJson('mt:auth'); if (!(await auth.passwordOk(body.password, a))) return answer({ error: 'wrong' }, 403);
      if (a?.totp) {
        if (!body.code) return answer({ error: 'code' }, 403);
        const step = auth.codeOk(a.totp, body.code, a.last), spare = step ? -1 : (a.spares || []).indexOf(auth.hashSpare(body.code));
        if (!step && spare < 0) return answer({ error: 'wrong-code' }, 403);
        await setJson('mt:auth', { ...a, last: step || a.last, spares: a.spares.filter((_, i) => i !== spare) });
      }
      const cookie = await auth.startSession(request); await auth.guessClear(request); await pipe(note('Logged in')); return answer({ ok: true }, 200, { 'Set-Cookie': cookie });
    }
    const session = await auth.sessionOf(request);
    if (ask === 'logout') { if (session) await one('HDEL', 'mt:sessions', session.id); return answer({ ok: true }, 200, { 'Set-Cookie': auth.noCookie() }); }
    if (!session) return answer({ error: 'login' }, 401);
    return Object.hasOwn(WORK, ask) ? await WORK[ask](body, request, session) : answer({ error: 'unknown' }, 404);
  } catch (e) { console.error('Panel:', e.message); return answer({ error: 'storage' }, 502); }
}
