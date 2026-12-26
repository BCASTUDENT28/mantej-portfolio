// First emails to businesses that have not written yet. The AI company writes them, and each one waits here for the owner's yes
import { add, ago, api, ask, bound, btn, change, chips, copy, empty, field, find, go, h, heard, history, iconBtn, live, load, menu, nameOf, on, pill, plural, S, saving, section, sheet, to, toast, when } from './core.js';

const NAME = { draft: 'Waiting', sent: 'Sent', no: 'Skipped', unsure: 'Not sure' }, DOT = { draft: 'priced', sent: 'won', no: 'lost', unsure: 'bad' };
const WHY = {
  none: 'Your mailbox is not connected yet.', login: 'Gmail did not accept the login. Make a new app password and put it in OUTREACH_PASSWORD in Vercel, then redeploy.', down: 'The mail server did not answer. Try again in a minute.', refused: 'The mail server refused this email. Nothing was sent.',
  to: 'This address was not accepted. Check it for a typing mistake.', many: 'That is 20 emails today. The rest can go tomorrow, so your mailbox is not marked as spam.', twice: 'This address already got an email from you. A first email goes out only once.', stop: 'They asked not to be written to.',
  empty: 'Write a subject and a message first.', gap: 'Something in brackets is not filled in yet. Fill it in first.', 'way-out': 'Keep the line that lets them say no, near the end.', busy: 'This one is already on its way.',
};
let show = 'draft'; const handed = new Set(), O = () => S.outreach || {};
const byNew = (a, b) => (b.sentAt || b.at) - (a.sentAt || a.at), group = l => (l.status === 'unsure' ? 'sent' : l.status);
export const queue = () => live('letters').filter(l => l.status === 'draft').sort((a, b) => a.at - b.at);
const put = item => { const i = S.letters.findIndex(l => l.id === item.id); if (i < 0) S.letters.push(item); else S.letters[i] = item; };
const after = id => { const ids = queue().map(l => l.id), i = ids.indexOf(id); return ids[i + 1] || ids[i - 1] || ''; };
const move = next => { if (next && innerWidth >= 1000) to('outbox/' + next); else to('outbox'); };
const gmail = l => `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to: l.email, su: l.subject, body: l.body })}`;

// says yes to exactly the words on the screen
async function send(l, hand = false) {
  const next = after(l.id), got = await api('letter-send', { id: l.id, rev: l.rev, hand }).catch(e => { if (e.data?.item) put(e.data.item); throw e; });
  heard(got); put(got.item); if (got.sent != null) S.outreach.sent = got.sent; return { next, item: got.item };
}
const said = e => (e.code === 'letter' ? WHY[e.data.why] || WHY.down : e.code === 'letter-changed' ? 'The words changed on another device. Read it again, then approve.' : e.code === 'letter-done' ? 'This one was already answered.' : e.message);
async function yes(id, hand, b) {
  if (b) { b.disabled = true; b.lastChild.textContent = hand ? 'Noting…' : 'Sending…'; }
  const val = k => document.querySelector(`[data-f="${id}.${k}"]`)?.value ?? find('letters', id)[k];
  const l = await change('letters', id, x => { for (const k of ['email', 'subject', 'body']) x[k] = val(k).trim(); }, { quiet: true }); if (!l) { on.draw(); return; }
  try { const { next, item } = await send(l, hand); toast(item.status === 'sent' ? `${hand ? 'Noted as sent' : 'Sent'} to ${nameOf(item)}` : `Not sure it reached ${nameOf(item)}. Look in the Sent folder.`, null, item.status !== 'sent'); move(next); } catch (e) { toast(said(e), null, true); }
  on.draw();
}
async function no(l, stop) {
  if (stop && !(await ask('Never write to them?', `${nameOf(l)} (${l.email}) will not get an email from you again. Your AI company is told too.`, 'Never write', { kind: 'bad' }))) return;
  const next = after(l.id); try { const got = await api('letter-no', { id: l.id, stop: !!stop }); heard(got); put(got.item); move(next); on.draw(); toast(stop ? 'You will not write to them again' : `Skipped ${nameOf(l)}`, l.status === 'draft' && { label: 'Undo', run: () => back(l.id) }); } catch (e) { toast(said(e), null, true); }
}
async function back(id) { try { const got = await api('letter-back', { id }); heard(got); put(got.item); on.draw(); } catch (e) { toast(said(e), null, true); } }
async function all() {
  const list = queue(), room = Math.max(0, O().limit - O().sent), go = list.slice(0, room); if (!go.length) { toast(WHY.many, null, true); return; }
  const ok = await ask(`Send ${plural(go.length, 'email')} now?`, `To ${go.map(nameOf).join(', ')}.${list.length > go.length ? ` The other ${list.length - go.length} wait for tomorrow.` : ''} You cannot take them back.`, `Yes, send ${go.length}`); if (!ok) return;
  let n = 0, stop = false; const line = h('p', { role: 'status' }), d = sheet('Sending', [line, h('div', { class: 'row end' }, btn('Stop', () => { stop = true; d.close(); }))], { kind: 'small', closed: () => { stop = true; } }), bad = [];
  for (const { id } of go) {
    const l = find('letters', id); if (stop) break; if (l?.status !== 'draft') continue; line.textContent = `${n + bad.length + 1} of ${go.length}: ${nameOf(l)}`;
    try { const { item } = await send(l); if (item.status === 'sent') n++; else bad.push(nameOf(l)); } catch (e) { bad.push(nameOf(l)); if (['none', 'login', 'down', 'many'].includes(e.data?.why) || e.code !== 'letter') { toast(said(e), null, true); break; } }
  }
  d.close(); on.draw(); toast(`${plural(n, 'email')} sent${bad.length ? `. Look at: ${bad.join(', ')}` : ''}`, null, !!bad.length);
}
async function replied(l) {
  const old = live('leads').find(x => x.email.toLowerCase() === l.email.toLowerCase()); if (old) { to('leads/' + old.id); return; }
  try { const lead = await add('leads', { kind: 'manual', business: l.business, city: l.city, email: l.email, need: '', from: 'email', stage: 'talking', seen: true, history: [{ at: l.sentAt, text: `Email sent: ${l.subject}\n${l.body}`.slice(0, 1400) }, { at: Date.now(), text: 'Answered the email' }] }); to('leads/' + lead.id); toast('Now under Enquiries'); } catch (e) { toast(e.message, null, true); }
}

/* ---------- connecting ---------- */
function boxSteps() {
  const out = h('p', { role: 'status' }), li = (t, ...more) => h('li', null, h('b', null, t), h('p', null, more));
  sheet('Connect your mailbox', [h('p', null, 'Do this once. After that, one tap here sends the email, and your computer can be off.'), h('ol', { class: 'steps' },
    li('Make an app password', 'Open ', h('a', { href: 'https://myaccount.google.com/apppasswords', target: '_blank', rel: 'noopener noreferrer' }, 'Google app passwords'), ' in the Gmail that gets your hello@ mail. Name it MantejTech. Google shows 16 letters.'),
    li('Let Gmail send as hello@mantejtech.com', 'In Gmail: Settings, Accounts, "Send mail as", add hello@mantejtech.com. Server smtp.gmail.com, port 587, your Gmail address, and the 16 letters.'),
    li('Put three values in Vercel', 'Settings, then Environment Variables. OUTREACH_USER is your Gmail address, OUTREACH_PASSWORD is the 16 letters, OUTREACH_FROM is hello@mantejtech.com. Then redeploy. Do not send the password to anyone.')),
    h('div', { class: 'row' }, btn('Check the connection', async e => { const b = e.currentTarget; b.disabled = true; out.textContent = 'Checking…'; out.className = 'soft'; try { const { check } = await api('box-check', {}); out.className = check.ok ? 'ok' : 'warn bad'; out.textContent = check.ok ? `Connected. Emails go out from ${check.from}.` : { none: 'The three values are not in Vercel yet, or it was not redeployed.', user: 'OUTREACH_USER is missing or is not an email address.', password: 'OUTREACH_PASSWORD is missing.' }[check.why] || WHY[check.why] || WHY.down; } catch (x) { out.className = 'warn bad'; out.textContent = x.message; } b.disabled = false; }, { kind: 'hot' }), go('Open Vercel', 'https://vercel.com/dashboard', { icon: 'out' })), out]);
}
const door = async (what, body = {}) => { try { S.outreach = (await api(what, body)).outreach; on.draw(); return true; } catch (e) { toast(e.code === 'late' ? 'The ten minutes are over. Press Connect again.' : e.message, null, true); return false; } };
let watch = 0; // while the door is open, looks every five seconds for the computer
function lookout() { clearInterval(watch); let n = 0; watch = setInterval(async () => { if (++n > 125 || O().company || !O().open) { clearInterval(watch); return; } if (document.hidden || saving() || O().asks?.length) return; await load().catch(() => {}); on.draw(); }, 5000); }
function setup() {
  const o = O(), out = [];
  if (!o.company) out.push(section('Connect your AI company', o.asks?.length ? o.asks.map(a => h('div', { class: 'knock' }, h('p', null, h('b', null, a.name || 'A computer'), ' wants to put emails here. Its window must show the same number:'), h('p', { class: 'six' }, a.code), h('div', { class: 'row' }, btn('Same number, allow', async () => { if (await door('company-yes', { id: a.id })) toast('Connected. Emails will appear here by themselves.'); }, { kind: 'hot', icon: 'check' }), btn('Not mine', () => door('company-off')))))
    : o.open ? h('p', { role: 'status' }, 'Waiting for your computer. Keep the MantejTech window (START) open there. It finds this page by itself in under a minute.') : [h('p', null, 'Your AI company runs on your computer. Connect it once, and its emails appear here on their own.'), btn('Connect', async () => { if (await door('company-open')) lookout(); }, { kind: 'hot', icon: 'link' })]));
  if (!o.ready) out.push(section('Connect your mailbox', h('p', null, 'Until then you can still send: open an email here and press "Open in Gmail". It is filled in, and you press Send there.'), btn('Show me how', boxSteps, { icon: 'mail' })));
  return out;
}

/* ---------- the screen ---------- */
const row = (l, id) => h('li', null, h('a', { class: 'line', href: '#outbox/' + l.id, 'aria-current': l.id === id ? 'true' : null }, h('span', { class: 'who' }, h('b', null, nameOf(l)), h('small', null, [l.city, l.subject].filter(Boolean).join(': '))), show === 'draft' ? h('small', null, ago(l.at)) : pill(DOT[l.status], NAME[l.status])));
function list(id) {
  const all = live('letters'), n = k => all.filter(l => group(l) === k).length, mine = show === 'draft' ? queue() : all.filter(l => group(l) === show).sort(byNew);
  return [...setup(), chips([['draft', 'Waiting', n('draft')], ['sent', 'Sent', n('sent')], ['no', 'Skipped', n('no')]], show, v => { show = v; on.draw(); }, 'Emails'),
    mine.length ? h('ul', { class: 'lines' }, mine.map(l => row(l, id))) : show === 'draft' ? empty('No emails are waiting', 'When your AI company finds a business and writes to it, the email comes here first. You get an alert, read it, and say yes or no.') : empty(show === 'sent' ? 'Nothing sent yet' : 'Nothing skipped', show === 'sent' ? 'Emails you approve will be listed here.' : 'Emails you skip will be listed here.')];
}
function detail(id) {
  const l = find('letters', id); if (!l || l.trash) return null; const o = O(), draft = l.status === 'draft';
  const head = h('div', { class: 'top-line' }, iconBtn('back', 'Back to the list', () => to('outbox'), { kind: 'back' }), h('div', { class: 'name' }, h('h2', { tabindex: -1 }, nameOf(l)), h('p', null, [l.city, draft ? `written ${ago(l.at)}` : `${NAME[l.status].toLowerCase()} ${ago(l.sentAt || l.edited)}`].filter(Boolean).join(', '))),
    iconBtn('more', 'More', e => menu(e.currentTarget, [{ label: 'Copy the email', icon: 'copy', run: () => copy(`${l.subject}\n\n${l.body}`) }, draft && o.ready && { label: 'Open in Gmail', icon: 'out', href: gmail(l) }, { label: 'Never write to them', icon: 'x', bad: true, run: () => no(l, true) }])));
  const about = (l.why || l.source) && section('Why them', l.why && h('p', { class: 'why' }, l.why), l.source && h('p', null, h('a', { href: l.source, target: '_blank', rel: 'noopener noreferrer' }, 'Where the address was found')));
  if (!draft) return [head, l.status === 'unsure' && h('p', { class: 'warn bad' }, 'The connection broke while sending. Look in the Sent folder of your mailbox before you write to them again.'), section(l.subject, h('p', { class: 'soft' }, `To ${l.email}`, l.sentAt ? `, ${when(l.sentAt)}` : '', l.by === 'hand' ? ', sent by you in Gmail' : ''), h('p', { class: 'letter' }, l.body)), about,
    h('div', { class: 'row' }, l.status === 'no' ? btn('Bring it back', () => back(l.id), { icon: 'back' }) : btn('They answered', () => replied(l), { kind: 'hot', icon: 'leads' }))];
  return [head, section('The email', field('To', bound('letters', l, 'email', { type: 'email' })), field('Subject', bound('letters', l, 'subject')), field('Message', bound('letters', l, 'body', { rows: 14 }))),
    h('div', { class: 'row decide' }, o.ready ? btn('Approve and send', e => yes(l.id, false, e.currentTarget), { kind: 'hot', icon: 'check', f: 'yes' }) : handed.has(l.id) ? btn('I sent it', e => yes(l.id, true, e.currentTarget), { kind: 'hot', icon: 'check' }) : go('Open in Gmail', gmail(l), { kind: 'hot', icon: 'out', onclick: () => { handed.add(l.id); setTimeout(() => on.draw(), 400); } }), btn('Skip', () => no(l), { icon: 'x' }), o.ready && h('span', { class: 'soft' }, `From ${o.from}. ${o.sent} of ${o.limit} sent today.`)), about];
}
export default {
  name: 'Emails', list, detail, title: () => { const n = queue().length; return n ? `${plural(n, 'email')} ${n === 1 ? 'waits' : 'wait'} for your yes` : 'Emails'; }, sub: () => 'To businesses that have not written yet. Nothing goes out without you.',
  extra: () => O().ready && queue().length > 1 && btn('Approve all', all, { icon: 'check', kind: 'hot' }), more: () => [{ label: 'Mailbox', icon: 'mail', run: boxSteps }, O().company && { label: `Disconnect ${O().company.name || 'the AI company'}`, icon: 'x', bad: true, run: async () => { if (await ask('Disconnect the AI company?', 'It cannot add emails here until you connect it again.', 'Disconnect', { kind: 'bad' })) door('company-off'); } }].filter(Boolean),
  next: () => (show === 'draft' ? queue() : live('letters').filter(l => group(l) === show).sort(byNew)).map(l => l.id), enter: () => { if (O().open && !O().company) lookout(); },
};
