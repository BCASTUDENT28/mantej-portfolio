// Settings: business details, ready messages, alerts, login safety, backup and the bin
import { add, ago, api, ask, btn, change, chips, CURRENCIES, dayOf, empty, field, h, heard, icon, iconBtn, live, load, nameOf, on, pick, plural, S, saveFile, section, sheet, toast, when } from './core.js';
import { LANGS, READY, replies } from './replies.js';
import { qrSvg } from './qr.js';

const PARTS = [['business', 'Business and payments', 'Shown on your quotes', 'money'], ['messages', 'Ready messages', 'WhatsApp and email texts', 'note'], ['alerts', 'Alerts', 'Know the moment someone writes', 'bell'], ['safety', 'Login and safety', 'Password, phone code, devices', 'lock'], ['backup', 'Backup', 'Keep your own copy', 'get'], ['bin', 'Bin', 'Bring things back', 'bin'], ['log', 'Activity', 'Everything that happened', 'clock']];
const top = (title, note) => h('header', { class: 'top-line' }, iconBtn('back', 'Back to settings', () => { location.hash = 'settings'; }, { kind: 'back' }), h('div', { class: 'name' }, h('h2', { tabindex: -1 }, title), h('p', null, note)));
const list = id => h('ul', { class: 'lines setlist' }, PARTS.map(([k, t, note, ic]) => h('li', null, h('a', { class: 'line set', href: '#settings/' + k, 'aria-current': id === k ? 'true' : null }, icon(ic), h('span', { class: 'who' }, h('b', null, t), h('small', null, note))))));

/* ---------- business ---------- */
let wait = 0;
function saveBusiness(key, v) { S.business[key] = v; clearTimeout(wait); wait = setTimeout(async () => { try { const got = await api('business', { business: S.business }); if (got.business[key] !== v && String(got.business[key] ?? '') !== String(v ?? '')) toast(key === 'upi' ? 'That UPI ID does not look right. It should be like name@bank.' : 'Part of this could not be saved.', null, true); S.business = got.business; heard(got); on.draw(); toast('Saved'); } catch (e) { toast(e.message, null, true); } }, 250); }
function business() {
  const b = S.business, put = (k, o = {}) => h(o.rows ? 'textarea' : 'input', { type: o.rows ? null : o.type || 'text', rows: o.rows, value: b[k] ?? '', placeholder: o.placeholder, 'data-f': 'biz-' + k, inputmode: o.type === 'number' ? 'decimal' : null, onchange: e => saveBusiness(k, o.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value.trim()) });
  return [top('Business and payments', 'Clients see this on quotes and invoices'),
    section('You', h('div', { class: 'two' }, field('Business name', put('name', { placeholder: 'MantejTech' })), field('Your name', put('owner')), field('Tax number', put('taxId', { placeholder: 'GSTIN' }), 'Only if you have one.')), field('Address', put('address', { rows: 2 }))),
    section('How clients pay you', field('UPI ID', put('upi', { placeholder: 'name@bank' }), 'Indian clients get a QR code with the amount filled in. The money goes straight to you.'), field('Other ways', put('payOther', { rows: 4, placeholder: 'Bank name, account name, account number, IFSC\nWise or PayPal link for other countries' }), 'Only people with a quote link can read this, after they accept.')),
    section('Good to know', field('Usual terms', put('terms', { rows: 5, placeholder: 'Two rounds of changes are included.\nThe domain is in your name.' }), 'Added to every quote that has no words of its own.')),
    section('Monthly goal', h('div', { class: 'two' }, field('I want to receive', put('goal', { type: 'number' })), field('Money', pick(CURRENCIES.map(c => [c, c]), b.goalMoney || 'INR', v => saveBusiness('goalMoney', v)))))];
}

/* ---------- ready messages ---------- */
let lang = 'en';
function messages() {
  const own = live('replies'), edit = r => {
    const mine = own.find(o => o.name === r.name), first = READY.find(o => o.name === r.name), name = h('input', { type: 'text', value: r.name || '', disabled: !!first, maxlength: 60 }), box = Object.fromEntries(Object.keys(LANGS).map(l => [l, h('textarea', { rows: 5, lang: l, value: r[l] || '' })])), err = h('p', { class: 'err', role: 'alert', hidden: true });
    const d = sheet(r.name || 'New message', h('form', { class: 'form', novalidate: true, onsubmit: async e => { e.preventDefault(); const v = { name: name.value.trim(), ...Object.fromEntries(Object.entries(box).map(([l, n]) => [l, n.value])) }; if (!v.name || !v.en.trim()) { err.textContent = 'Write a name and the English message.'; err.hidden = false; return; } if (mine) await change('replies', mine.id, x => Object.assign(x, v)); else await add('replies', v).catch(x => toast(x.message, null, true)); d.close(); toast('Message saved'); on.draw(); } }, field('Name', name), Object.entries(LANGS).map(([l, n]) => field(n, box[l])), h('p', { class: 'soft' }, 'These are filled in for you: {name} {business} {need} {price} {link} {site}'), err,
      h('div', { class: 'row end' }, mine && btn(first ? 'Back to the first words' : 'Move to bin', () => { change('replies', mine.id, x => { x.trash = Date.now(); }); d.close(); }), h('button', { type: 'submit', class: 'btn hot' }, 'Save message'))));
  };
  return [top('Ready messages', 'One tap, in the client’s own language'), chips(Object.entries(LANGS), lang, v => { lang = v; on.draw(); }, 'Language'), h('ul', { class: 'says' }, replies().map(r => h('li', null, h('button', { type: 'button', onclick: () => edit(r) }, h('b', null, r.name), h('span', { lang }, r[lang] || r.en))))), btn('Write a new message', () => edit({}), { icon: 'plus' })];
}

/* ---------- alerts ---------- */
const canPush = 'serviceWorker' in navigator && 'PushManager' in window, apple = /iphone|ipad/i.test(navigator.userAgent), installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let here = null, asking = false, testing = false, tg = null, post = null;
// the same short name the server gives this browser's address
const idOf = async url => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
// "on" only when the server still has this device: an address that Google or Apple dropped would stay silent
async function look() { if (!canPush) return; const reg = await navigator.serviceWorker.getRegistration('/admin'), sub = await reg?.pushManager.getSubscription(), v = !!sub && Notification.permission === 'granted' && (S.alerts.ids || []).includes(await idOf(sub.endpoint)); if (v !== here) { here = v; on.draw(); } }
const deviceName = () => { const u = navigator.userAgent; return `${/edg/i.test(u) ? 'Edge' : /firefox/i.test(u) ? 'Firefox' : /chrome/i.test(u) ? 'Chrome' : 'Safari'} on ${/android/i.test(u) ? 'Android' : apple ? 'iPhone or iPad' : /windows/i.test(u) ? 'Windows' : /mac/i.test(u) ? 'Mac' : 'this device'}`; };
async function pushOn(e) {
  const b = e.currentTarget, say = t => { b.disabled = t !== 0; b.lastElementChild.textContent = t || 'Switch on alerts here'; };
  if (!canPush) { toast(apple ? 'First add this panel to your Home Screen, then open it from there.' : 'This browser cannot show alerts. Try Chrome.', null, true); return; }
  if (asking) { toast('Your browser is asking you a question. Tap Allow there first.'); return; }
  asking = true; say('Switching on…'); // before the browser's question, so tapping again cannot make a second address
  try {
    if ((await Notification.requestPermission()) !== 'granted') { say(0); toast('Alerts are blocked for this page. Allow notifications in the browser’s site settings, then try again.', null, true); return; }
    const reg = await navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }), { key } = await api('push-key'); await new Promise(ok => { const w = reg.installing || reg.waiting; if (reg.active || !w) ok(); else w.addEventListener('statechange', () => { if (w.state === 'activated') ok(); }); });
    await (await reg.pushManager.getSubscription())?.unsubscribe(); // the server does not have this one, so it may be dead: take a fresh address
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }), got = await api('push-on', { sub: sub.toJSON(), name: deviceName() }); S.alerts = got.alerts; here = true; on.draw(); toast('Alerts are on for this device', { label: 'Send a test', run: test });
  } catch (e) { say(0); toast(typeof e.code === 'string' ? e.message : 'The browser refused. Check that you are not in a private window.', null, true); } finally { asking = false; }
}
async function pushOff() { const reg = await navigator.serviceWorker.getRegistration('/admin'), sub = await reg?.pushManager.getSubscription(); if (sub) { const got = await api('push-off', { endpoint: sub.endpoint }).catch(() => null); if (got) S.alerts = got.alerts; await sub.unsubscribe(); } here = false; on.draw(); toast('Alerts are off for this device'); }
async function test() {
  if (testing) return; testing = true;
  try {
    const was = here, r = await api('push-test', {}), ways = [r.devices && plural(r.devices, 'device'), r.telegram && 'Telegram', r.mail && 'email'].filter(Boolean), sent = ways.length > 2 ? `${ways[0]}, ${ways[1]} and ${ways[2]}` : ways.join(' and '); S.alerts = r.alerts; if (r.check) tg = r.check; if (r.mailCheck) post = r.mailCheck; await look();
    const lost = was && !here, bad = [lost && 'This device no longer accepts alerts. Switch it on again.', (r.check || r.mailCheck) && `${[r.check && 'Telegram', r.mailCheck && 'Email'].filter(Boolean).join(' and ')} did not take it. The reason is on this page.`].filter(Boolean).join(' ');
    toast([sent && `Sent to ${sent}. It should arrive in a few seconds.`, bad].filter(Boolean).join(' ') || 'Nothing is set up to receive alerts yet.', null, !sent || !!bad); on.draw();
  } catch (e) { toast(e.message, null, true); } finally { testing = false; }
}
const WHY = {
  token: () => 'Telegram does not know this bot token. In Telegram open @BotFather, send /mybots, pick your bot and tap API Token. Copy the whole line into TELEGRAM_BOT_TOKEN in Vercel, then redeploy.',
  chat: c => `The token works${c.bot ? ` (@${c.bot})` : ''}, but the bot cannot find your chat. Open the bot in Telegram and press Start, then check again. If it still fails, TELEGRAM_CHAT_ID must be your number, not your @name.`,
  blocked: c => `The bot${c.bot ? ` @${c.bot}` : ''} is not allowed to write to you. Open it in Telegram and press Start.`,
  down: () => 'Telegram did not answer. Try again in a minute.',
};
async function checkTelegram() { if (tg?.wait) return; tg = { wait: true }; try { tg = (await api('telegram-check', {})).check; } catch (e) { tg = { ok: false, text: e.message }; } on.draw(); }
function telegramBox() {
  if (!S.alerts.telegramSet) return h('p', { class: 'soft' }, 'Optional. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel to get every enquiry there as well.');
  if (!tg) setTimeout(checkTelegram); if (!tg || tg.wait) return h('p', { class: 'soft' }, 'Asking Telegram…');
  if (tg.ok) return h('p', { class: 'ok' }, icon('check'), `Connected.${tg.bot ? ` @${tg.bot} writes to ${tg.to || 'you'}.` : ''}`);
  return [h('p', { class: 'warn' }, tg.text || (WHY[tg.why] || WHY.down)(tg)), btn('Check again', () => { checkTelegram(); on.draw(); })];
}
const MAIL_WHY = {
  key: 'Resend does not know this key. Open resend.com, go to API Keys and make a new one with sending access. Copy it into RESEND_API_KEY in Vercel, then redeploy.',
  to: 'The key is there, but ALERT_EMAIL is missing or is not an email address. Add it in Vercel, then redeploy.',
  own: 'Without your own domain, Resend only writes to the address you signed up with. Put that same address in ALERT_EMAIL in Vercel, then redeploy.',
  domain: 'Resend has not checked your domain yet. Open resend.com, go to Domains and finish the steps there. RESEND_FROM must be an address on that domain.',
  quota: 'Today’s free emails are used up. Resend starts counting again at 5:30 in the morning, India time.',
  down: 'Resend did not take it. Try again in a minute.',
};
async function checkMail() { if (post?.wait) return; post = { wait: true }; try { post = (await api('mail-check', {})).check; } catch (e) { post = { ok: false, text: e.message }; } on.draw(); }
function mailBox() {
  if (!S.alerts.mailSet) return h('p', { class: 'soft' }, 'Optional. Make a free account at resend.com, then add RESEND_API_KEY and ALERT_EMAIL in Vercel to get every enquiry in your inbox.');
  if (!post) setTimeout(checkMail); if (!post || post.wait) return h('p', { class: 'soft' }, 'Asking Resend…');
  if (!post.ok) return [h('p', { class: 'warn' }, post.text || MAIL_WHY[post.why] || MAIL_WHY.down), btn('Check again', () => { checkMail(); on.draw(); })];
  return [h('p', { class: 'ok' }, icon('check'), h('span', null, 'Set up for ', h('b', null, post.to), '. Send a test below to be sure.')),
    h('p', { class: 'soft' }, post.clients ? `Clients who leave an email also get “your message reached me” from ${post.from}, in their language.` : 'Clients do not get an email yet. For that you need your own domain in Resend, then an address on it as RESEND_FROM in Vercel.')];
}
function alerts() {
  look(); const a = S.alerts;
  return [top('Alerts', 'New enquiries, quotes opened and accepted, websites down'),
    section('This device', here ? [h('p', { class: 'ok' }, icon('check'), 'Alerts are on here.'), btn('Switch off here', pushOff)] : [h('p', null, 'You get a message on the screen for every new enquiry, even when this panel is closed.'), apple && !installed && h('p', { class: 'warn' }, 'On iPhone: tap Share, then “Add to Home Screen”. Open the panel from that icon and come back here.'), btn('Switch on alerts here', pushOn, { kind: 'hot', icon: 'bell' })], a.devices > 0 && h('p', { class: 'soft' }, `${plural(a.devices, 'device')} in total get alerts.`)),
    section('Telegram', telegramBox()),
    section('Email', mailBox()),
    section('Try it', btn('Send a test alert', test, { icon: 'play' }), h('p', { class: 'soft' }, 'Every enquiry is also saved in this panel, even when no alert reaches you.'))];
}

/* ---------- safety ---------- */
let sessions = null;
const secret = (label, auto) => h('input', { type: 'password', autocomplete: auto, 'aria-label': label });
function withPassword(title, text, yes, run) {
  const p = secret('Password', 'current-password'), err = h('p', { class: 'err', role: 'alert', hidden: true }), b = h('button', { type: 'submit', class: 'btn hot' }, yes), d = sheet(title, h('form', { class: 'form', onsubmit: async e => { e.preventDefault(); b.disabled = true; try { await run(p.value, d); d.close(); } catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; p.focus(); } } }, h('p', null, text), field('Your password', p), err, h('div', { class: 'row end' }, b)), { kind: 'small' }); p.focus();
}
function codeSheet({ secret: key, uri }) {
  const c = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7 }), err = h('p', { class: 'err', role: 'alert', hidden: true }), body = h('form', { class: 'form', onsubmit: async e => { e.preventDefault(); try { const r = await api('totp-on', { code: c.value }); S.totp = true; body.replaceChildren(h('p', { class: 'ok' }, icon('check'), 'Phone code is on.'), h('p', null, 'Keep these spare codes somewhere safe. Each one works once if you lose your phone.'), h('ul', { class: 'spares' }, r.spares.map(x => h('li', null, x))), h('div', { class: 'row end' }, btn('Download them', () => saveFile('mantejtech-spare-codes.txt', r.spares.join('\r\n')), { icon: 'get', kind: 'hot' }))); on.draw(); } catch (x) { err.textContent = x.message; err.hidden = false; c.select(); } } },
    h('p', null, 'Scan this with Google Authenticator or any code app.'), qrSvg(uri, 'QR code for your code app'), h('p', { class: 'soft' }, 'Or type this key: ', h('code', null, key.match(/.{4}/g).join(' '))), field('6 digit code from the app', c), err, h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'btn hot' }, 'Switch on'))); sheet('Add a phone code', body, { kind: 'small' });
}
function passwordSheet() {
  const a = secret('Password now', 'current-password'), b = secret('New password', 'new-password'), c = secret('New password again', 'new-password'), err = h('p', { class: 'err', role: 'alert', hidden: true }), say = t => { err.textContent = t; err.hidden = false; };
  const d = sheet('Change password', h('form', { class: 'form', onsubmit: async e => { e.preventDefault(); if (b.value.length < 12) return say('Use at least 12 characters.'); if (b.value !== c.value) return say('The two new passwords are not the same.'); try { const r = await api('password', { now: a.value, next: b.value }); d.close(); toast(`Password changed. ${r.ended ? 'Other devices were logged out.' : ''}`); } catch (x) { say(x.message); } } }, field('Password now', a), field('New password', b, 'At least 12 characters. Four random words are easy to remember.'), field('New password again', c), err, h('div', { class: 'row end' }, h('button', { type: 'submit', class: 'btn hot' }, 'Change password'))), { kind: 'small' }); a.focus();
}
const agent = u => `${/edg/i.test(u) ? 'Edge' : /firefox/i.test(u) ? 'Firefox' : /chrome|crios/i.test(u) ? 'Chrome' : /safari/i.test(u) ? 'Safari' : 'A browser'} on ${/android/i.test(u) ? 'Android' : /iphone|ipad/i.test(u) ? 'iPhone or iPad' : /windows/i.test(u) ? 'Windows' : /mac/i.test(u) ? 'Mac' : 'another device'}`;
function safety() {
  if (!sessions) { sessions = []; api('sessions').then(r => { sessions = r.sessions; on.draw(); }).catch(() => { sessions = null; }); }
  return [top('Login and safety', 'Your clients’ numbers live here, so keep it locked'),
    section('Password', btn('Change password', passwordSheet, { icon: 'lock' }), h('p', { class: 'soft' }, 'Forgot it one day? Change ADMIN_PASSWORD in Vercel and deploy again. That new password then works here.')),
    section('Phone code', S.totp ? [h('p', { class: 'ok' }, icon('check'), 'On. Logging in needs your password and a code from your phone.'), btn('Switch off', () => withPassword('Switch off the phone code?', 'Logging in will need only the password again.', 'Switch off', async p => { await api('totp-off', { now: p }); S.totp = false; on.draw(); toast('Phone code is off'); }))] : [h('p', null, 'Even if someone learns your password, they cannot get in without your phone.'), btn('Add a phone code', () => withPassword('Add a phone code', 'First, your password.', 'Continue', async p => { const r = await api('totp-start', { now: p }); setTimeout(() => codeSheet(r)); }), { icon: 'lock' })]),
    section('Devices that are logged in', h('ul', { class: 'links' }, sessions.map(s => h('li', null, h('span', null, h('b', null, agent(s.agent)), h('small', null, [s.id === S.me ? 'This device' : `Used ${ago(s.seen)}`, s.place].filter(Boolean).join(', '))), s.id !== S.me && btn('Log out', async () => { sessions = (await api('end-sessions', { id: s.id })).sessions; on.draw(); })))), sessions.length > 1 && btn('Log out all other devices', async () => { sessions = (await api('end-sessions', {})).sessions; on.draw(); toast('Other devices are logged out'); }))];
}

/* ---------- backup, bin, activity ---------- */
const SETS = ['leads', 'quotes', 'projects', 'sites', 'replies', 'links', 'costs', 'meets'], KIND = { meets: 'Meeting', leads: 'Enquiry', quotes: 'Quote', projects: 'Project', sites: 'Website', replies: 'Message', links: 'Link', costs: 'Cost' };
function backup() {
  const file = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Backup file' }), last = (() => { try { return +localStorage.getItem('mt.panel.backup'); } catch { return 0; } })();
  return [top('Backup', 'A copy on your own computer or phone'),
    section('Download', h('p', null, `${plural(S.leads.length, 'enquiry', 'enquiries')}, ${plural(S.quotes.length, 'quote')}, ${plural(S.projects.length, 'project')} and your settings, in one file.`), btn('Download a backup', () => { saveFile(`mantejtech-backup-${dayOf()}.json`, JSON.stringify({ app: 'mantejtech-panel', made: new Date().toISOString(), ...Object.fromEntries(SETS.map(k => [k, S[k]])), site: S.site, business: S.business }, null, 1), 'application/json'); try { localStorage.setItem('mt.panel.backup', Date.now()); } catch { /* private window */ } on.draw(); }, { kind: 'hot', icon: 'get' }), h('p', { class: 'soft' }, last ? `Last one from this device: ${ago(last)}.` : 'You have not made one on this device yet.', ' The file has your clients’ numbers in it, so keep it private.')),
    section('Put a backup back', h('p', null, 'Things in the file replace the same things here. Nothing else is removed.'), file, btn('Put it back', async () => { const f = file.files[0]; if (!f) { toast('Choose the backup file first.', null, true); return; } let data; try { data = JSON.parse(await f.text()); if (data.app !== 'mantejtech-panel') throw 0; } catch { toast('This is not a backup from this panel.', null, true); return; } withPassword('Put this backup back?', `The file was made on ${data.made ? when(Date.parse(data.made)) : 'an unknown day'}.`, 'Put it back', async p => { const r = await api('restore', { data, now: p }); await load(); on.draw(); toast(`${plural(r.n, 'record')} put back`); }); }, { icon: 'put' }))];
}
function bin() {
  const all = SETS.flatMap(set => S[set].filter(x => x.trash).map(x => ({ set, x }))).sort((a, b) => b.x.trash - a.x.trash), title = ({ set, x }) => (set === 'quotes' ? `${x.no}, ${nameOf(x)}` : set === 'projects' ? x.name : nameOf(x));
  const gone = async ({ set, x }) => { const got = await api('remove', { set, id: x.id }); S[set] = S[set].filter(y => y.id !== x.id); heard(got); };
  return [top('Bin', 'Nothing here is deleted until you say so'), all.length ? [h('ul', { class: 'links' }, all.map(t => h('li', null, h('span', null, h('b', null, title(t)), h('small', null, `${KIND[t.set]}, moved here ${ago(t.x.trash)}`)), btn('Bring back', () => { change(t.set, t.x.id, x => { x.trash = 0; }); toast(`${title(t)} is back`); }), iconBtn('bin', 'Delete for good', async () => { if (!(await ask('Delete for good?', `${title(t)} will be gone. This cannot be undone.`, 'Delete for good', { kind: 'bad' }))) return; try { await gone(t); on.draw(); toast('Deleted'); } catch (e) { toast(e.message, null, true); } })))), btn('Empty the bin', async () => { if (!(await ask('Empty the bin?', `${plural(all.length, 'thing')} will be gone for good. This cannot be undone.`, 'Delete all', { kind: 'bad' }))) return; try { for (const t of all) await gone(t); toast('The bin is empty'); } catch (e) { toast(e.message, null, true); } on.draw(); }, { icon: 'bin' })] : empty('The bin is empty', 'Things you remove wait here, so a wrong tap is never a disaster.')];
}
const log = () => [top('Activity', 'The last 150 things'), S.log.length ? h('ol', { class: 'log long' }, S.log.map(x => h('li', null, h('span', null, x.text), h('time', null, when(x.at))))) : empty('Nothing yet', 'Logins, changes and client actions show here.')];
const VIEW = { business, messages, alerts, safety, backup, bin, log };
export default { name: 'Settings', list, detail: id => (VIEW[id] ? VIEW[id]() : null), enter: () => { sessions = null; tg = null; post = null; }, next: () => PARTS.map(p => p[0]), sub: () => 'Your business, alerts and safety' };
