// Ready messages in three languages. {name} {business} {need} {price} {link} {site} are filled in for each client.
import { h, btn, find, history, live, money, sheet, S, chips, change, toast, addDays, waLink, copy, nameOf, moneyOf, to } from './core.js';
import { pricesFor } from '../site/places.js';
import { sums } from '../quote/paper.js';
import { canMail, mailSheet, noted, signed, subjectFor } from './mail.js';

export const LANGS = { en: 'English', hi: 'Hindi', pa: 'Punjabi' };
export const READY = [
  { name: 'First message', en: 'Hi {name}, this is Mantej from MantejTech. Thank you for your message about {need}. Can you tell me a little about {business}, and when you want it ready? A voice note is fine too.', hi: 'नमस्ते {name}, मैं MantejTech से मनतेज हूँ। {need} के बारे में आपका मैसेज मिला, धन्यवाद। {business} के बारे में थोड़ा बता दीजिए, और यह कब तक चाहिए? आप voice note भी भेज सकते हैं।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਮੈਂ MantejTech ਤੋਂ ਮਨਤੇਜ ਹਾਂ। {need} ਬਾਰੇ ਤੁਹਾਡਾ ਮੈਸੇਜ ਮਿਲਿਆ, ਧੰਨਵਾਦ। {business} ਬਾਰੇ ਥੋੜ੍ਹਾ ਦੱਸ ਦਿਓ, ਅਤੇ ਇਹ ਕਦੋਂ ਤੱਕ ਚਾਹੀਦਾ ਹੈ? ਤੁਸੀਂ voice note ਵੀ ਭੇਜ ਸਕਦੇ ਹੋ।' },
  { name: 'Ask for a call', en: 'Hi {name}, a 10 minute call will make this easy. What time suits you today or tomorrow?', hi: 'नमस्ते {name}, 10 मिनट की कॉल से सब आसान हो जाएगा। आज या कल आपको कौन सा समय ठीक रहेगा?', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, 10 ਮਿੰਟ ਦੀ ਕਾਲ ਨਾਲ ਸਭ ਸੌਖਾ ਹੋ ਜਾਵੇਗਾ। ਅੱਜ ਜਾਂ ਕੱਲ੍ਹ ਤੁਹਾਨੂੰ ਕਿਹੜਾ ਸਮਾਂ ਠੀਕ ਰਹੇਗਾ?' },
  { name: 'Ask for photos and details', en: 'Hi {name}, to start on {business} I need: your logo, 5 to 10 photos, your address and timings, and your prices if you want them shown. You can send them here one by one.', hi: 'नमस्ते {name}, {business} का काम शुरू करने के लिए मुझे चाहिए: आपका logo, 5 से 10 फोटो, पता और समय, और दाम अगर दिखाने हैं। आप यहीं एक-एक करके भेज सकते हैं।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, {business} ਦਾ ਕੰਮ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਮੈਨੂੰ ਚਾਹੀਦਾ ਹੈ: ਤੁਹਾਡਾ logo, 5 ਤੋਂ 10 ਫੋਟੋਆਂ, ਪਤਾ ਅਤੇ ਸਮਾਂ, ਅਤੇ ਰੇਟ ਜੇ ਦਿਖਾਉਣੇ ਹਨ। ਤੁਸੀਂ ਇੱਥੇ ਹੀ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਭੇਜ ਸਕਦੇ ਹੋ।' },
  { name: 'Send the quote', en: 'Hi {name}, here is your full price in writing: {link}\nOpen it, read what you get, and press yes if you are happy. Ask me anything here.', hi: 'नमस्ते {name}, आपका पूरा दाम लिखकर भेज रहा हूँ: {link}\nइसे खोलकर देखिए कि क्या-क्या मिलेगा। ठीक लगे तो हाँ दबाइए। कुछ भी पूछना हो तो यहीं पूछिए।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਤੁਹਾਡਾ ਪੂਰਾ ਰੇਟ ਲਿਖ ਕੇ ਭੇਜ ਰਿਹਾ ਹਾਂ: {link}\nਇਸਨੂੰ ਖੋਲ੍ਹ ਕੇ ਦੇਖੋ ਕਿ ਕੀ-ਕੀ ਮਿਲੇਗਾ। ਠੀਕ ਲੱਗੇ ਤਾਂ ਹਾਂ ਦਬਾਓ। ਕੁਝ ਵੀ ਪੁੱਛਣਾ ਹੋਵੇ ਤਾਂ ਇੱਥੇ ਹੀ ਪੁੱਛੋ।' },
  { name: 'Gentle reminder', en: 'Hi {name}, did you get time to look at the price for {business}? If something does not fit, tell me and we can make it smaller.', hi: 'नमस्ते {name}, क्या आप {business} का दाम देख पाए? अगर कुछ ठीक नहीं बैठ रहा तो बताइए, हम काम छोटा कर सकते हैं।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਕੀ ਤੁਸੀਂ {business} ਦਾ ਰੇਟ ਦੇਖ ਸਕੇ? ਜੇ ਕੁਝ ਠੀਕ ਨਹੀਂ ਬੈਠ ਰਿਹਾ ਤਾਂ ਦੱਸੋ, ਅਸੀਂ ਕੰਮ ਛੋਟਾ ਕਰ ਸਕਦੇ ਹਾਂ।' },
  { name: 'Payment reminder', en: 'Hi {name}, a small reminder: {price} is due for {business}. You can pay from this page: {link}\nSend me a screenshot after paying. Thank you.', hi: 'नमस्ते {name}, एक छोटी सी याद: {business} के {price} बाकी हैं। आप इस पेज से दे सकते हैं: {link}\nदेने के बाद screenshot भेज दीजिए। धन्यवाद।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਇੱਕ ਛੋਟੀ ਜਿਹੀ ਯਾਦ: {business} ਦੇ {price} ਬਾਕੀ ਹਨ। ਤੁਸੀਂ ਇਸ ਪੇਜ ਤੋਂ ਦੇ ਸਕਦੇ ਹੋ: {link}\nਦੇਣ ਤੋਂ ਬਾਅਦ screenshot ਭੇਜ ਦਿਓ। ਧੰਨਵਾਦ।' },
  { name: 'Your website is live', en: 'Hi {name}, {business} is live: {site}\nOpen it on your phone and try every button. If anything looks wrong, tell me here.', hi: 'नमस्ते {name}, {business} की वेबसाइट चालू हो गई: {site}\nअपने फोन पर खोलकर हर बटन दबाकर देखिए। कुछ गलत लगे तो यहीं बताइए।', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, {business} ਦੀ ਵੈੱਬਸਾਈਟ ਚਾਲੂ ਹੋ ਗਈ: {site}\nਆਪਣੇ ਫੋਨ ਤੇ ਖੋਲ੍ਹ ਕੇ ਹਰ ਬਟਨ ਦਬਾ ਕੇ ਦੇਖੋ। ਕੁਝ ਗਲਤ ਲੱਗੇ ਤਾਂ ਇੱਥੇ ਹੀ ਦੱਸੋ।' },
  { name: 'Ask for a review', en: 'Hi {name}, I hope {business} is getting good use from the website. Could you write me two honest lines about working together? May I show them on my site with your name?', hi: 'नमस्ते {name}, उम्मीद है वेबसाइट {business} के काम आ रही है। क्या आप मेरे साथ काम करने के बारे में दो सच्ची लाइनें लिख देंगे? क्या मैं उन्हें आपके नाम के साथ अपनी साइट पर दिखा सकता हूँ?', pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, ਉਮੀਦ ਹੈ ਵੈੱਬਸਾਈਟ {business} ਦੇ ਕੰਮ ਆ ਰਹੀ ਹੈ। ਕੀ ਤੁਸੀਂ ਮੇਰੇ ਨਾਲ ਕੰਮ ਕਰਨ ਬਾਰੇ ਦੋ ਸੱਚੀਆਂ ਲਾਈਨਾਂ ਲਿਖ ਦਿਓਗੇ? ਕੀ ਮੈਂ ਉਹਨਾਂ ਨੂੰ ਤੁਹਾਡੇ ਨਾਮ ਨਾਲ ਆਪਣੀ ਸਾਈਟ ਤੇ ਦਿਖਾ ਸਕਦਾ ਹਾਂ?' },
];
// the owner's own version replaces a ready message with the same name
export const replies = () => { const own = live('replies'); return [...READY.map(r => own.find(o => o.name === r.name) || r), ...own.filter(o => !READY.some(r => r.name === o.name))]; };

const PLAIN = { en: { need: 'your website', business: 'your business' }, hi: { need: 'आपकी वेबसाइट', business: 'आपके बिज़नेस' }, pa: { need: 'ਤੁਹਾਡੀ ਵੈੱਬਸਾਈਟ', business: 'ਤੁਹਾਡੇ ਬਿਜ਼ਨੈਸ' } };
export const quoteUrl = q => `${location.origin}/q?q=${q.token}`;
export function fillIn(text, x, lang) {
  const quotes = live('quotes').filter(q => q.leadId === x.id).sort((a, b) => b.at - a.at), q = quotes.find(q => q.status !== 'declined'), site = live('projects').find(p => p.leadId === x.id && p.live)?.live, due = q && sums(q).next;
  const v = { name: x.name, business: x.business || PLAIN[lang].business, need: (x.need || '').replace(/\s*\(.*\)$/, '').replace(/^Help choosing$/, '') || PLAIN[lang].need, price: due ? money(due, q.money) : x.value ? money(x.value, x.money) : x.plan != null ? pricesFor(x.country || 'IN').show(x.plan) : '', link: q ? quoteUrl(q) : '', site: site || '' };
  const missing = [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(k => k in v && !v[k] && k !== 'name');
  return { text: text.replace(/\{(\w+)\}/g, (all, k) => (k in v ? v[k] : all)).replace(/ +([,.!?।])/g, '$1').replace(/ {2,}/g, ' '), missing };
}
// after a message goes out: note it, move a new enquiry along, offer a reminder
export function told(lead, what) {
  const fresh = lead.stage === 'new'; change('leads', lead.id, x => { history(x, what); if (x.stage === 'new') x.stage = 'talking'; x.seen = true; });
  toast(fresh ? 'Moved to Talking' : 'Noted', lead.follow > addDays(0) ? null : { label: 'Remind me in 2 days', run: () => { change('leads', lead.id, x => { x.follow = addDays(2); }); toast('Reminder set'); } });
}
export function replySheet(lead, first) {
  let lang = LANGS[lead.lang] ? lead.lang : 'en', pick = first || replies()[0]; const box = h('div', { class: 'reply' }), d = sheet(`Message ${nameOf(lead)}`, box);
  const WANT = { link: 'There is no quote for this client yet, so the link is empty.', price: 'There is no price yet, so it is empty.', site: 'There is no live website link yet, so it is empty.', business: '', need: '' };
  const draw = () => {
    const got = fillIn(pick[lang] || pick.en || '', lead, lang), area = h('textarea', { rows: 8, 'aria-label': 'Message', lang, value: got.text }), warn = got.missing.map(m => WANT[m]).filter(Boolean);
    box.replaceChildren(h('div', { class: 'reply-pick' }, chips(replies().map(r => [r.name, r.name]), pick.name, v => { pick = replies().find(r => r.name === v); draw(); }, 'Message')), chips(Object.entries(LANGS), lang, v => { lang = v; draw(); }, 'Language'), area, warn.map(t => h('p', { class: 'warn' }, t, ' ', t.includes('quote') && btn('Make a quote', () => { d.close(); to('quotes/new/' + lead.id); }))),
      h('div', { class: 'row' }, lead.phone && btn('Open WhatsApp', () => { open(waLink(lead.phone, area.value), '_blank', 'noopener'); told(lead, `WhatsApp: ${pick.name}`); d.close(); }, { kind: 'hot', icon: 'wa' }), lead.email && btn(canMail() ? 'Email' : 'Open email', () => { if (canMail()) { d.close(); mailSheet({ to: lead.email, subject: subjectFor(pick.name, lang), text: signed(area.value, lang), lang, sent: mail => told(lead, noted(mail)) }); return; } location.href = `mailto:${lead.email}?subject=${encodeURIComponent('MantejTech')}&body=${encodeURIComponent(area.value)}`; told(lead, `Email: ${pick.name}`); d.close(); }, { kind: lead.phone ? '' : 'hot', icon: 'mail' }), btn('Copy', () => copy(area.value), { icon: 'copy' })));
  };
  draw();
}
export { find, moneyOf, S };
