// What each kind of record may contain. Anything else sent by a browser is dropped.
import { block, text } from './web.js';

const str = max => v => text(v, max), long = max => v => block(v, max);
const num = (min, max, d = null) => v => { const n = Number(v); return v === '' || v == null || !Number.isFinite(n) ? d : Math.min(max, Math.max(min, Math.round(n * 1000) / 1000)); };
const int = (min, max, d = null) => v => { const n = num(min, max, d)(v); return n === null ? d : Math.round(n); };
const yes = v => v === true;
const pick = (list, d = list[0]) => v => (list.includes(v) ? v : d);
const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : '');
const time = int(0, 9e15, 0);
const many = (of, max) => v => (Array.isArray(v) ? v.slice(0, max).map(of) : []);
const shape = fields => v => { const o = {}, s = v && typeof v === 'object' ? v : {}; for (const k in fields) o[k] = fields[k](s[k]); return o; };
const code = v => (/^[A-Z]{2}$/.test(v) ? v : ''), money = v => (/^[A-Z]{3}$/.test(v) ? v : 'INR');
const phone = v => { const p = text(v, 30).replace(/[^\d+]/g, ''); return /^\+?\d{7,16}$/.test(p) ? p : ''; };
const email = v => { const e = text(v, 120); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : ''; };
const link = max => v => { const u = text(v, max); try { return ['https:', 'http:'].includes(new URL(u).protocol) ? u : ''; } catch { return ''; } };
const id = v => (typeof v === 'string' && /^[\w-]{4,40}$/.test(v) ? v : ''), lang = pick(['en', 'hi', 'pa']);
const line = shape({ at: time, text: long(1500) });

export const STAGES = ['new', 'talking', 'priced', 'won', 'lost'];
export const LETTER = ['draft', 'sent', 'no', 'unsure'];
export const RECORDS = {
  leads: shape({ kind: pick(['order', 'call', 'hello', 'manual', 'meet', 'price'], 'manual'), name: str(80), business: str(100), city: str(80), country: code, need: str(160), plan: int(0, 18), phone, email, when: str(40), zone: str(60), lang, note: long(2000), from: str(40), stage: pick(STAGES), value: num(0, 1e9), money, follow: day, tags: many(str(24), 12), notes: many(line, 200), history: many(line, 300), seen: yes, trash: time, example: yes }),
  quotes: shape({ leadId: id, no: str(30), status: pick(['draft', 'sent', 'accepted', 'declined']), lang, money, name: str(80), business: str(100), phone, email, country: code, title: str(120), intro: long(1200), items: many(shape({ name: str(120), note: long(1200), qty: num(0, 9999, 1), price: num(0, 1e9, 0) }), 40), off: num(0, 1e9, 0), taxName: str(20), tax: num(0, 100, 0), days: str(40), until: day, parts: many(shape({ name: str(60), pct: num(0, 100, 0) }), 8), terms: long(3000), payments: many(shape({ at: day, amount: num(0, 1e9, 0), how: str(40), note: str(120) }), 60), sentAt: time, trash: time, example: yes }),
  projects: shape({ leadId: id, quoteId: id, name: str(120), client: str(100), stage: pick(['next', 'building', 'review', 'live', 'paused']), due: day, share: yes, live: link(300), draft: link(300), note: long(4000), jobs: many(shape({ text: str(160), done: yes }), 80), trash: time, example: yes }),
  sites: shape({ name: str(100), url: link(300), watch: yes, domainEnds: day, careEnds: day, note: long(1000), leadId: id, trash: time, example: yes }),
  replies: shape({ name: str(60), en: long(1500), hi: long(1500), pa: long(1500), order: int(0, 999, 0), trash: time }),
  links: shape({ name: str(60), from: v => text(v, 40).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, ''), page: pick(['/', '/what-you-pay-for.html']), trash: time }),
  meets: shape({ leadId: id, start: time, mins: int(5, 240, 30), how: pick(['wa', 'phone', 'video']), state: pick(['on', 'done', 'missed', 'off']), name: str(80), phone, email, country: code, zone: str(60), lang, note: long(1000), trash: time, example: yes }),
  // a first letter to a business that has not written yet. It waits as a draft until the owner says yes
  letters: shape({ key: str(80), email, business: str(100), city: str(80), why: long(600), source: link(300), subject: str(150), body: long(6000), status: pick(LETTER), fault: str(20), by: pick(['', 'box', 'hand']), sentAt: time, trash: time, example: yes }),
  costs: shape({ at: day, name: str(100), amount: num(0, 1e9, 0), money, trash: time, example: yes }),
};

const three = max => shape({ en: long(max), hi: long(max), pa: long(max) });
const texts = v => { const o = {}; for (const l of ['en', 'hi', 'pa']) { o[l] = {}; for (const [k, t] of Object.entries(v?.[l] || {}).slice(0, 300)) if (/^\w{1,30}$/.test(k) && typeof t === 'string' && t.trim()) o[l][k] = block(t, 1200); } return o; };
const prices = v => { const o = {}; for (const [k, list] of Object.entries(v || {}).slice(0, 60)) if (/^[A-Z]{3}(_LOW)?$/.test(k) && Array.isArray(list) && list.length >= 11 && list.length <= 19) { const row = list.map(num(0, 1e9)); if (row.every(n => n !== null && n > 0)) o[k] = row; } return o; };
// public ids of the marketing tools. They are not secrets, every website that uses these tools shows its own.
const like = re => v => { const t = text(v, 40); return re.test(t) ? t : ''; };
export const cleanTags = shape({ clarity: like(/^[a-z0-9]{6,20}$/), pixel: like(/^\d{10,20}$/), google: like(/^(G|GT|AW|GTM)-[A-Z0-9]{4,20}$/) });
export const SECTIONS = ['shops', 'try', 'world', 'know'];
// Shown to everyone on the website
export const cleanSite = shape({
  prices, texts, offer: shape({ on: yes, text: three(160), until: day }), notice: shape({ on: yes, text: three(300), until: day }),
  whatsapp: v => { const p = text(v, 20).replace(/\D/g, ''); return p.length >= 8 && p.length <= 15 ? p : ''; }, email, hide: v => (Array.isArray(v) ? SECTIONS.filter(s => v.includes(s)) : []), hello: v => v !== false, tags: cleanTags,
});
// When people can book a meeting, in India time. "from" and "to" are minutes after midnight, "notice" is the shortest warning.
export const cleanMeet = shape({
  on: v => v !== false, days: v => (Array.isArray(v) ? [0, 1, 2, 3, 4, 5, 6].filter(d => v.includes(d)) : [0, 1, 2, 3, 4, 5, 6]), from: int(0, 1425, 600), to: int(15, 1440, 1320),
  mins: v => ([15, 30, 60].includes(v) ? v : 30), notice: int(0, 10080, 30), ahead: int(1, 60, 14), link: link(300), off: v => (Array.isArray(v) ? [...new Set(v.map(day).filter(Boolean))].sort().slice(-60) : []),
});
// Used on quotes and in the panel
export const cleanBusiness = shape({ name: str(80), owner: str(80), address: long(400), taxId: str(40), upi: v => (/^[\w.-]{2,64}@[a-zA-Z][\w.-]{1,40}$/.test(text(v, 110)) ? text(v, 110) : ''), payOther: long(1200), payLink: v => { const u = link(300)(v); return u.startsWith('https://') ? u : ''; }, terms: long(3000), goal: num(0, 1e9), goalMoney: money, meet: cleanMeet });
