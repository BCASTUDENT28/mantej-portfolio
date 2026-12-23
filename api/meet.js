// Booking a meeting on the website: GET gives the free times, POST books one and alerts the owner at once.
import crypto from 'node:crypto';
import { keep, tooMany } from './_lib/keep.js';
import { mailOwner, mailThanks } from './_lib/mail.js';
import { calendarFile, clock, dayName, far, freeTimes, googleLink, HOW, nearDay } from './_lib/meet.js';
import { pushAll, telegram } from './_lib/push.js';
import { cleanBusiness, RECORDS } from './_lib/records.js';
import { getJson, hasStore, items, note, one, pipe, tooOften } from './_lib/store.js';
import { answer, ipOf, readJson, sameSite, text } from './_lib/web.js';

const HOME = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'mantejtech.com'}`;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function book() {
  const [b, list] = await Promise.all([getJson('mt:business'), one('HGETALL', 'mt:meets')]);
  return { hours: cleanBusiness(b || {}).meet, booked: items(list) };
}
const zoneOk = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return !!z; } catch { return false; } };

export async function GET(request) {
  const file = +new URL(request.url).searchParams.get('file'), long = +new URL(request.url).searchParams.get('mins');
  if (file) { // the visitor's own calendar entry
    if (!(Math.abs(file - Date.now()) < 400 * 864e5)) return answer({ error: 'bad' }, 400);
    return new Response(calendarFile(file, [15, 30, 60].includes(long) ? long : 30), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="meeting.ics"', 'Cache-Control': 'no-store' } });
  }
  if (!hasStore()) return answer({ on: false });
  try {
    const { hours, booked } = await book();
    return answer({ on: hours.on, mins: hours.mins, times: freeTimes(hours, booked) }, 200, { 'Cache-Control': 'public, max-age=0, s-maxage=10' });
  } catch (e) { console.error('Meeting times:', e.message); return answer({ error: 'storage' }, 503); }
}

export async function POST(request) {
  if (!sameSite(request)) return answer({ ok: false, reason: 'origin' }, 403);
  const raw = await readJson(request, 6000); if (!raw) return answer({ ok: false, reason: 'json' }, 400);
  if (raw.website) return answer({ ok: true }); // hidden field that only robots fill in
  if (!hasStore()) return answer({ ok: false, reason: 'not-set-up' }, 503);
  const d = { kind: 'meet', lang: text(raw.lang, 5), name: text(raw.name, 80), city: text(raw.city, 80), phone: text(raw.phone, 24).replace(/[^\d+]/g, ''), email: text(raw.email, 120), note: text(raw.note, 800), country: text(raw.country, 60) };
  const phoneOk = /^\+?\d{7,16}$/.test(d.phone), emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email), start = Number(raw.start), ip = ipOf(request);
  if (!phoneOk && !emailOk) return answer({ ok: false, reason: 'contact' }, 422);
  if (!phoneOk) d.phone = ''; if (!emailOk) d.email = '';
  if (!Number.isSafeInteger(start)) return answer({ ok: false, reason: 'time' }, 422);
  const how = d.phone && Object.hasOwn(HOW, raw.how) ? raw.how : 'video', zone = zoneOk(text(raw.zone, 60)) ? text(raw.zone, 60) : ''; // without a number only a video link can reach them

  let lead, meet, hours, locked = false;
  try {
    if (tooMany(ip, 8) || await tooOften('meet:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 20), 12, 86400)) return answer({ ok: false, reason: 'slow-down' }, 429);
    // one booking at a time, so two people can never get the same half hour
    for (let i = 0; i < 24 && !locked; i++) { locked = !!(await one('SET', 'mt:booking', 1, 'EX', 10, 'NX')); if (!locked) await wait(150 + Math.random() * 150); }
    if (!locked) return answer({ ok: false, reason: 'busy' }, 503);
    const now = await book(), times = freeTimes(now.hours, now.booked); hours = now.hours;
    if (!times.includes(start)) return answer({ ok: false, reason: 'taken', times }, 409);
    const theirs = now.booked.filter(b => !b.trash && b.state === 'on' && b.start > Date.now() && ((d.phone && b.phone === d.phone) || (d.email && b.email.toLowerCase() === d.email.toLowerCase())));
    if (theirs.length >= 2) return answer({ ok: false, reason: 'many' }, 409);
    lead = await keep(raw, { ...d, when: `${dayName(start)}, ${clock(start)}` }, 'Booked a meeting');
    meet = { ...RECORDS.meets({ ...d, country: raw.code, zone, leadId: lead.id, start, mins: hours.mins, how, state: 'on' }), id: crypto.randomBytes(9).toString('base64url'), rev: 1, at: Date.now(), edited: Date.now() };
    await pipe([['HSET', 'mt:meets', meet.id, JSON.stringify(meet)], ...note(`Meeting booked: ${lead.business || lead.name || d.phone || d.email}, ${dayName(start)}, ${clock(start)}`), ['INCR', 'mt:rev']]);
  } catch (e) { console.error('Meeting not saved:', e.message); return answer({ ok: false, reason: 'storage' }, 502); }
  finally { if (locked) await one('DEL', 'mt:booking').catch(() => {}); }

  const who = lead.business || d.name || lead.name || d.phone || d.email, near = nearDay(start), title = `Meeting ${near}, ${clock(start)}: ${who}`;
  const body = [
    `When: ${near === dayName(start) ? near : `${near}, ${dayName(start)}`}, ${clock(start)} India time (in ${far(start)})`, `How: ${HOW[how]}, ${hours.mins} minutes`,
    zone && clock(start, zone) !== clock(start) && `Their time: ${dayName(start, zone)}, ${clock(start, zone)} (${zone})`,
    d.name && `Name: ${d.name}`, lead.business && `Business: ${lead.business}`, d.phone && `WhatsApp or phone: ${d.phone}`, d.email && `Email: ${d.email}`, d.country && `Country: ${d.country}`,
    { hi: 'Language: Hindi', pa: 'Language: Punjabi' }[d.lang], d.note && `Note: ${d.note}`, how === 'video' && !hours.link && 'They are waiting for a video link from you.',
  ].filter(Boolean).join('\n');
  const buttons = [d.phone && { text: 'Message on WhatsApp', url: `https://wa.me/${d.phone.replace('+', '')}` }, { text: 'Add to my calendar', url: googleLink(`Meeting: ${who}`, start, hours.mins, `${HOW[how]}\n${HOME}/admin#meets`) }].filter(Boolean);
  await Promise.all([
    pushAll({ title, body: body.split('\n').slice(0, 5).join('\n'), url: '/admin#meets', tag: meet.id }).catch(() => 0),
    telegram(`MEETING BOOKED\n${body}`, buttons),
    mailOwner(title, body, { path: '/admin#meets', button: buttons, reply: d.email, once: `meet-${meet.id}` }),
    d.email ? mailThanks(d.email, d.lang).catch(() => false) : false,
  ]);
  if (process.env.LEAD_LOG) console.log(`\nMEETING BOOKED\n${body}\n`);
  return answer({ ok: true, start, mins: hours.mins, how, link: how === 'video' ? hours.link : '' });
}
