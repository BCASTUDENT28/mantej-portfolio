// Only for trying the panel on this computer. "node scripts/panel-example.mjs" fills it with made-up clients.
// The live panel never uses this file: its password comes from ADMIN_PASSWORD in Vercel.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LOCAL_PASSWORD = 'local-example-only';

async function fill() {
  process.env.MT_LOCAL_STORE ??= path.join(os.tmpdir(), 'mantejtech-panel', 'store.json');
  const { run, flush } = await import('../api/_lib/local-store.js');
  const { RECORDS, cleanBusiness } = await import('../api/_lib/records.js');
  const DAY = 864e5, now = Date.now(), dayOf = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(t), day = n => dayOf(now + n * DAY);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const put = (set, list) => { run([['DEL', `mt:${set}`]]); list.forEach((x, i) => { const id = x.id || `ex-${set}-${i}`, at = x.at || now - (i + 1) * DAY; run([['HSET', `mt:${set}`, id, JSON.stringify({ ...RECORDS[set]({ ...x, example: true }), id, rev: 1, at, edited: at, ...(x.keep || {}) })]]); }); };
  const lead = (id, name, business, city, country, need, plan, contact, stage, ago, more = {}) => ({
    id, kind: 'order', name, business, city, country, need, plan, ...(contact.includes('@') ? { email: contact } : { phone: contact }), stage, at: now - ago * DAY, seen: stage !== 'new',
    history: [{ at: now - ago * DAY, text: `Sent the order form\nNeeds: ${need}` }], ...more,
  });
  put('leads', [ // numbers use ranges kept free for examples where the country has one
    lead('ex-lead-a', 'Example Ravi', 'Example Fruit Shop', 'Ludhiana', 'IN', 'Online store (from ₹19,999)', 3, '+910000000001', 'new', .02, { lang: 'pa', zone: 'Asia/Kolkata', note: 'Customers should order fruit on WhatsApp before 8 in the evening.', from: 'instagram.com' }),
    lead('ex-lead-b', 'Example Sarah', 'Example Bakery', 'Manchester', 'GB', 'Business website (from £279)', 1, '+447700900123', 'new', .2, { kind: 'call', when: 'Evening', zone: 'Europe/London', from: 'google' }),
    lead('ex-lead-c', 'Example Omar', 'Example Car Rental', 'Dubai', 'AE', 'Premium website (from AED 2,399)', 2, 'omar@example.com', 'talking', 3, { follow: day(0), value: 2399, money: 'AED', tags: ['cars'], zone: 'Asia/Dubai', notes: [{ at: now - 2 * DAY, text: 'Wants English and Arabic. Has photos ready.' }], from: 'direct' }),
    lead('ex-lead-d', 'Example Emily', 'Example Yoga', 'Austin', 'US', 'Ads every month (from $199 a month)', 6, '+15125550123', 'priced', 6, { follow: day(-1), value: 199, money: 'USD', zone: 'America/Chicago', from: 'card' }),
    lead('ex-lead-e', 'Example Harpreet', 'Example Trucking', 'Brampton', 'CA', 'Custom platform (from C$2,490)', 4, '+16475550188', 'won', 16, { value: 2490, money: 'CAD', zone: 'America/Toronto', from: 'instagram.com' }),
    lead('ex-lead-f', 'Example Neha', 'Example Salon', 'Delhi', 'IN', 'One-page website (from ₹2,999)', 0, '+910000000002', 'won', 24, { lang: 'hi', value: 2999, money: 'INR', zone: 'Asia/Kolkata', from: 'google' }),
    lead('ex-lead-g', 'Example Lukas', 'Example Bikes', 'Berlin', 'DE', 'Online store (from €829)', 3, 'lukas@example.com', 'lost', 30, { value: 829, money: 'EUR', zone: 'Europe/Berlin' }),
    lead('ex-lead-h', '', '', 'Sydney', 'AU', '', null, 'visitor@example.com', 'talking', 1.2, { kind: 'hello', follow: day(2), zone: 'Australia/Sydney', history: [{ at: now - 1.2 * DAY, text: 'Left a contact on the welcome screen' }] }),
  ]);
  const half = [{ name: 'To start', pct: 50 }, { name: 'When it is live', pct: 50 }], token = n => `example-quote-link-${n}-0000`;
  const quotes = [
    { id: 'ex-quote-1', leadId: 'ex-lead-e', no: 'EX-001', status: 'accepted', money: 'CAD', name: 'Example Harpreet', business: 'Example Trucking', country: 'CA', phone: '+16475550188', title: 'Dispatch board for your trucks', items: [{ name: 'Custom platform', note: 'Logins and dashboards\nTruck and driver list', qty: 1, price: 2490 }], days: '6 weeks', parts: half, payments: [{ at: day(-9), amount: 1245, how: 'Bank transfer' }], sentAt: now - 14 * DAY, at: now - 14 * DAY, keep: { token: token(1), accepted: { name: 'Example Harpreet', at: now - 12 * DAY }, opened: now - 13 * DAY } },
    { id: 'ex-quote-2', leadId: 'ex-lead-f', no: 'EX-002', status: 'accepted', lang: 'hi', money: 'INR', name: 'Example Neha', business: 'Example Salon', country: 'IN', phone: '+910000000002', title: 'One-page website', items: [{ name: 'One-page website', note: 'Services, photos and map', qty: 1, price: 2999 }], days: '5 days', parts: half, payments: [{ at: day(-20), amount: 1500, how: 'UPI' }, { at: day(-6), amount: 1499, how: 'UPI' }], sentAt: now - 22 * DAY, at: now - 22 * DAY, keep: { token: token(2), accepted: { name: 'Example Neha', at: now - 21 * DAY }, opened: now - 22 * DAY } },
    { id: 'ex-quote-3', leadId: 'ex-lead-d', no: 'EX-003', status: 'sent', money: 'USD', name: 'Example Emily', business: 'Example Yoga', country: 'US', phone: '+15125550123', title: 'Ads for your January classes', items: [{ name: 'Ads every month', note: 'Up to 2 campaigns\nFresh ad designs', qty: 1, price: 199 }], days: 'Starts in 3 days', until: day(4), parts: [{ name: 'Each month', pct: 100 }], sentAt: now - 2 * DAY, at: now - 2 * DAY, keep: { token: token(3), opened: now - 1.5 * DAY } },
  ];
  [['Example Dental', 128, 7999], ['Example Tiffin', 97, 14999], ['Example Gym', 66, 19999], ['Example Boutique', 38, 11999]].forEach(([business, ago, price], i) => quotes.push({ id: 'ex-quote-old-' + i, no: 'EX-00' + (i + 4), status: 'accepted', money: 'INR', name: business + ' owner', business, country: 'IN', title: 'Business website', items: [{ name: 'Business website', note: '', qty: 1, price }], parts: half, payments: [{ at: day(-ago), amount: Math.round(price / 2), how: 'UPI' }, ...(i < 3 ? [{ at: day(-ago + 24), amount: price - Math.round(price / 2), how: 'UPI' }] : [])], sentAt: now - ago * DAY, at: now - ago * DAY, keep: { token: token(i + 4), accepted: { name: business, at: now - ago * DAY } } }));
  put('quotes', quotes); run([['DEL', 'mt:tokens'], ...quotes.map(q => ['HSET', 'mt:tokens', q.keep.token, q.id])]);
  put('projects', [
    { id: 'ex-project-1', leadId: 'ex-lead-e', quoteId: 'ex-quote-1', name: 'Dispatch board', client: 'Example Trucking', stage: 'building', due: day(24), share: true, jobs: ['Screens for customers and for staff', 'Database with backups', 'Logins with separate roles', 'Stock, bookings or both', 'Domain connected and padlock switched on', 'Every button and form tried before launch'].map((text, i) => ({ text, done: i < 2 })) },
    { id: 'ex-project-2', leadId: 'ex-lead-f', quoteId: 'ex-quote-2', name: 'One-page website', client: 'Example Salon', stage: 'live', due: day(-6), share: true, live: 'https://example.com/', jobs: ['One page with services, photos and map', 'Call and WhatsApp buttons', 'Logins handed to you, with a short lesson'].map(text => ({ text, done: true })) },
    ...quotes.filter(q => q.id.startsWith('ex-quote-old')).map((q, i) => ({ id: 'ex-project-old-' + i, quoteId: q.id, name: 'Business website', client: q.business, stage: 'live', due: q.payments[0].at, jobs: [] })),
  ]);
  put('sites', [{ id: 'ex-site-1', name: 'Example Salon', url: 'https://example.com/', watch: true, domainEnds: day(11), careEnds: day(160) }]);
  put('costs', [{ at: day(-8), name: 'Domain name', amount: 899, money: 'INR' }, { at: day(-3), name: 'Stock photos', amount: 650, money: 'INR' }]);
  const letter = (business, city, email, why, subject, ask) => ({ key: 'ex:' + email, business, city, email, why, source: 'https://example.com/', subject, body: `Hello,\n\n${why}\n\nI'm Mantej Singh, a full-stack developer and founder of MantejTech.\n\nOur starting rates:\n- Website: from ₹2,999\n- Online store: from ₹19,999\n\n${ask}\n\nIf this is not useful, reply "no" and we will not write again.\n\nMantej Singh\nFounder, MantejTech` });
  put('letters', [
    { ...letter('Example Gym', 'Gurugram', 'gym@example.com', 'The website on the map does not open any more.', 'Your website is not opening', 'Shall I make a small sample, free to look at?'), at: now - 9e5 },
    { ...letter('Example Cafe', 'Rishikesh', 'cafe@example.com', 'Travellers look for your menu online and find a dead link.', 'The link on your map entry is dead', 'Would you like to see a sample page first?'), at: now - 8e5 },
    { ...letter('Example Clinic', 'Panchkula', 'clinic@example.com', 'The contact form shows raw code to visitors.', 'A small fix on your contact page', 'Would a 30-minute chat be useful?'), at: now - 7e5 },
    { ...letter('Example Boutique', 'Ludhiana', 'boutique@example.com', 'The Shop Now button leaves your website.', 'Your Shop Now button', 'Can I send a short plan?'), status: 'sent', by: 'box', sentAt: now - DAY, at: now - 1.2 * DAY },
  ]);
  put('links', [{ name: 'Visiting card', from: 'card', page: '/' }, { name: 'Instagram bio', from: 'insta-bio', page: '/' }]); put('replies', []);
  run([['SET', 'mt:business', JSON.stringify(cleanBusiness({ name: 'MantejTech', owner: 'Mantej Singh', upi: 'example@upi', goal: 50000, goalMoney: 'INR' }))], ['DEL', 'mt:site'], ['DEL', 'mt:log'], ['DEL', 'mt:checks'], ['INCR', 'mt:rev']]);
  for (let i = 0; i < 95; i++) {
    const key = `mt:day:${day(-i)}`, people = Math.round((26 - i * .16) * (.65 + rnd() * .7)), n = f => String(Math.round(people * f * (.8 + rnd() * .4)));
    run([['DEL', key], ['DEL', `mt:uv:${day(-i)}`], ['HSET', key, 'v', n(1.7), 'p:home', n(1.3), 'p:what-you-pay-for', n(.4), 's:direct', n(.3), 's:instagram.com', n(.34), 's:google', n(.2), 's:card', n(.08), 'd:phone', n(.72), 'd:computer', n(.22), 'd:tablet', n(.04),
      'c:IN', n(.5), 'c:CA', n(.14), 'c:GB', n(.1), 'c:US', n(.1), 'c:AE', n(.06), 'c:AU', n(.04), 'c:DE', n(.03), 'e:rates', n(.55), 'e:form', n(.2), 'e:step2', n(.14), 'e:step3', n(.09), 'e:sent', n(.05), 'e:wa', n(.07), 'e:call', n(.03), 'e:try', n(.31), 'e:price', n(.05), 'e:meetopen', n(.06), 'e:share', n(.02),
      ...Array.from({ length: 24 }, (_, h) => ['h:' + String(h).padStart(2, '0'), n(.02 + .06 * Math.exp(-(((h - 20) / 4) ** 2)))]).flat()]]);
    for (let k = 0; k < people; k++) run([['PFADD', `mt:uv:${day(-i)}`, String(k)]]);
  }
  flush(); console.log('Example clients are ready. Start the website and open /admin.');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await fill();
