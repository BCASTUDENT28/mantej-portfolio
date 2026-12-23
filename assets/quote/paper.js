// The quote as the client sees it. The panel uses the same file for its preview, so both always match.
import { SIGN } from '../site/places.js';

export const LANGS = { en: 'English', hi: 'हिंदी', pa: 'ਪੰਜਾਬੀ' };
export const WORDS = {
  en: { card: 'Card or net banking', cardP: 'Write {m} on the next page, and {n} as the note.', cardGo: 'Pay online', how: 'I’ll message you how to pay.', quote: 'Quote', invoice: 'Invoice', receipt: 'Receipt', to: 'For', date: 'Date', until: 'Price held until', ready: 'Ready in', what: 'What you get', sub: 'Subtotal', off: 'Discount', total: 'Total', parts: 'How you pay', got: 'Paid', left: 'Left to pay', all: 'Paid in full. Thank you.', terms: 'Good to know', yes: 'Happy with this?', yesLead: 'Write your name and press the button. Then I start.', name: 'Your full name', accept: 'Yes, start my work', needName: 'Please write your name.', signed: 'Accepted by {n} on {d}.', thanks: 'Thank you. I’ll message you soon.', ask: 'Ask a question', question: 'Your question', send: 'Send', asked: 'Your question reached me. I’ll reply soon.', pay: 'Pay {m} now', upi: 'Scan this with any UPI app', upiGo: 'Open my UPI app', note: 'After paying, send me a screenshot so I can mark it as paid.', other: 'Other ways to pay', over: 'This price ended on {d}. Message me and I’ll send a new one.', no: 'This quote is closed. Message me if you want a new one.', work: 'Your work so far', done: '{a} of {b} done', due: 'Planned for {d}', see: 'See it so far', open: 'Open your website', print: 'Save as PDF', missing: 'This link does not work', missingP: 'Ask me for a new one.', wait: 'Opening your quote…', fail: 'That did not work. Check your internet and try again.', wa: 'WhatsApp', example: 'Example, not a real client' },
  hi: { card: 'कार्ड या नेट बैंकिंग', cardP: 'अगले पेज पर {m} लिखें, और नोट में {n} लिखें।', cardGo: 'ऑनलाइन पैसे दें', how: 'पैसे कैसे देने हैं, यह मैं मैसेज में बताऊँगा।', quote: 'कोटेशन', invoice: 'बिल', receipt: 'रसीद', to: 'किसके लिए', date: 'तारीख', until: 'यह दाम कब तक', ready: 'कितने समय में तैयार', what: 'आपको क्या मिलेगा', sub: 'जोड़', off: 'छूट', total: 'कुल', parts: 'पैसे कैसे देने हैं', got: 'मिल गए', left: 'बाकी', all: 'पूरे पैसे मिल गए। धन्यवाद।', terms: 'ध्यान देने की बातें', yes: 'सब ठीक लगा?', yesLead: 'अपना नाम लिखें और बटन दबाएँ। फिर मैं काम शुरू करूँगा।', name: 'आपका पूरा नाम', accept: 'हाँ, काम शुरू करो', needName: 'कृपया अपना नाम लिखें।', signed: '{n} ने {d} को हाँ कहा।', thanks: 'धन्यवाद। मैं जल्द मैसेज करूँगा।', ask: 'कुछ पूछना है', question: 'आपका सवाल', send: 'भेजें', asked: 'आपका सवाल मिल गया। जल्द जवाब दूँगा।', pay: 'अभी {m} दें', upi: 'किसी भी UPI ऐप से स्कैन करें', upiGo: 'UPI ऐप खोलें', note: 'पैसे देने के बाद मुझे screenshot भेजें, ताकि मैं इसे दर्ज कर सकूँ।', other: 'पैसे देने के और तरीके', over: 'यह दाम {d} तक था। मुझे मैसेज करें, मैं नया भेजूँगा।', no: 'यह कोटेशन बंद है। नया चाहिए तो मैसेज करें।', work: 'अब तक का काम', done: '{b} में से {a} पूरे', due: '{d} तक तैयार', see: 'अब तक का काम देखें', open: 'अपनी वेबसाइट खोलें', print: 'PDF में रखें', missing: 'यह लिंक नहीं चल रहा', missingP: 'मुझसे नया लिंक माँगें।', wait: 'आपका कोटेशन खुल रहा है…', fail: 'नहीं हो पाया। इंटरनेट देखकर फिर कोशिश करें।', wa: 'WhatsApp', example: 'उदाहरण, असली ग्राहक नहीं' },
  pa: { card: 'ਕਾਰਡ ਜਾਂ ਨੈੱਟ ਬੈਂਕਿੰਗ', cardP: 'ਅਗਲੇ ਪੇਜ ’ਤੇ {m} ਲਿਖੋ, ਅਤੇ ਨੋਟ ਵਿੱਚ {n} ਲਿਖੋ।', cardGo: 'ਆਨਲਾਈਨ ਪੈਸੇ ਦਿਓ', how: 'ਪੈਸੇ ਕਿਵੇਂ ਦੇਣੇ ਹਨ, ਇਹ ਮੈਂ ਮੈਸੇਜ ਵਿੱਚ ਦੱਸਾਂਗਾ।', quote: 'ਕੋਟੇਸ਼ਨ', invoice: 'ਬਿੱਲ', receipt: 'ਰਸੀਦ', to: 'ਕਿਸ ਲਈ', date: 'ਤਾਰੀਖ', until: 'ਇਹ ਰੇਟ ਕਦੋਂ ਤੱਕ', ready: 'ਕਿੰਨੇ ਸਮੇਂ ਵਿੱਚ ਤਿਆਰ', what: 'ਤੁਹਾਨੂੰ ਕੀ ਮਿਲੇਗਾ', sub: 'ਜੋੜ', off: 'ਛੋਟ', total: 'ਕੁੱਲ', parts: 'ਪੈਸੇ ਕਿਵੇਂ ਦੇਣੇ ਹਨ', got: 'ਮਿਲ ਗਏ', left: 'ਬਾਕੀ', all: 'ਪੂਰੇ ਪੈਸੇ ਮਿਲ ਗਏ। ਧੰਨਵਾਦ।', terms: 'ਧਿਆਨ ਦੇਣ ਵਾਲੀਆਂ ਗੱਲਾਂ', yes: 'ਸਭ ਠੀਕ ਲੱਗਾ?', yesLead: 'ਆਪਣਾ ਨਾਮ ਲਿਖੋ ਅਤੇ ਬਟਨ ਦਬਾਓ। ਫਿਰ ਮੈਂ ਕੰਮ ਸ਼ੁਰੂ ਕਰਾਂਗਾ।', name: 'ਤੁਹਾਡਾ ਪੂਰਾ ਨਾਮ', accept: 'ਹਾਂ, ਕੰਮ ਸ਼ੁਰੂ ਕਰੋ', needName: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਲਿਖੋ।', signed: '{n} ਨੇ {d} ਨੂੰ ਹਾਂ ਕਹੀ।', thanks: 'ਧੰਨਵਾਦ। ਮੈਂ ਜਲਦੀ ਮੈਸੇਜ ਕਰਾਂਗਾ।', ask: 'ਕੁਝ ਪੁੱਛਣਾ ਹੈ', question: 'ਤੁਹਾਡਾ ਸਵਾਲ', send: 'ਭੇਜੋ', asked: 'ਤੁਹਾਡਾ ਸਵਾਲ ਮਿਲ ਗਿਆ। ਜਲਦੀ ਜਵਾਬ ਦੇਵਾਂਗਾ।', pay: 'ਹੁਣੇ {m} ਦਿਓ', upi: 'ਕਿਸੇ ਵੀ UPI ਐਪ ਨਾਲ ਸਕੈਨ ਕਰੋ', upiGo: 'UPI ਐਪ ਖੋਲ੍ਹੋ', note: 'ਪੈਸੇ ਦੇਣ ਤੋਂ ਬਾਅਦ ਮੈਨੂੰ screenshot ਭੇਜੋ, ਤਾਂ ਜੋ ਮੈਂ ਇਸਨੂੰ ਦਰਜ ਕਰ ਸਕਾਂ।', other: 'ਪੈਸੇ ਦੇਣ ਦੇ ਹੋਰ ਤਰੀਕੇ', over: 'ਇਹ ਰੇਟ {d} ਤੱਕ ਸੀ। ਮੈਨੂੰ ਮੈਸੇਜ ਕਰੋ, ਮੈਂ ਨਵਾਂ ਭੇਜਾਂਗਾ।', no: 'ਇਹ ਕੋਟੇਸ਼ਨ ਬੰਦ ਹੈ। ਨਵਾਂ ਚਾਹੀਦਾ ਹੈ ਤਾਂ ਮੈਸੇਜ ਕਰੋ।', work: 'ਹੁਣ ਤੱਕ ਦਾ ਕੰਮ', done: '{b} ਵਿੱਚੋਂ {a} ਪੂਰੇ', due: '{d} ਤੱਕ ਤਿਆਰ', see: 'ਹੁਣ ਤੱਕ ਦਾ ਕੰਮ ਦੇਖੋ', open: 'ਆਪਣੀ ਵੈੱਬਸਾਈਟ ਖੋਲ੍ਹੋ', print: 'PDF ਵਿੱਚ ਰੱਖੋ', missing: 'ਇਹ ਲਿੰਕ ਨਹੀਂ ਚੱਲ ਰਿਹਾ', missingP: 'ਮੈਥੋਂ ਨਵਾਂ ਲਿੰਕ ਮੰਗੋ।', wait: 'ਤੁਹਾਡਾ ਕੋਟੇਸ਼ਨ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…', fail: 'ਨਹੀਂ ਹੋ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਦੇਖ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', wa: 'WhatsApp', example: 'ਉਦਾਹਰਣ, ਅਸਲੀ ਗਾਹਕ ਨਹੀਂ' },
};
export const say = (lang, k, v = {}) => (WORDS[lang]?.[k] ?? WORDS.en[k]).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
export const cash = (n, code) => (SIGN[code] || code + ' ') + (Math.round((n || 0) * 100) / 100).toLocaleString(code === 'INR' || code === 'NPR' ? 'en-IN' : 'en-US');
const cents = n => Math.round(n * 100) / 100;
// month names are written here because many browsers do not know them in Punjabi
const MONTHS = { hi: 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर', pa: 'ਜਨਵਰੀ ਫ਼ਰਵਰੀ ਮਾਰਚ ਅਪ੍ਰੈਲ ਮਈ ਜੂਨ ਜੁਲਾਈ ਅਗਸਤ ਸਤੰਬਰ ਅਕਤੂਬਰ ਨਵੰਬਰ ਦਸੰਬਰ' };
export const longDay = (day, lang) => {
  if (!day) return ''; const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(typeof day === 'number' ? day : day + 'T12:00:00Z')).split('-').map(Number);
  return `${d} ${MONTHS[lang]?.split(' ')[m - 1] || new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })} ${y}`;
};

// every sum in one place
export function sums(q) {
  const sub = cents((q.items || []).reduce((t, i) => t + (i.qty || 0) * (i.price || 0), 0)), off = Math.min(sub, q.off || 0), tax = cents((sub - off) * (q.tax || 0) / 100), total = cents(sub - off + tax);
  const paid = cents((q.payments || []).reduce((t, p) => t + (p.amount || 0), 0)), parts = []; let used = 0;
  (q.parts || []).filter(p => p.pct > 0).forEach((p, i, all) => { const last = i === all.length - 1 && all.reduce((t, x) => t + x.pct, 0) >= 99.9, share = total * p.pct / 100, amount = last ? cents(total - used) : total >= 50 && total % 1 === 0 ? Math.ceil(share - .001) : cents(share); // whole amounts, so nobody pays 3,999.5
    used = cents(used + amount); parts.push({ name: p.name, pct: p.pct, amount, upto: used, done: paid + .009 >= used && total > 0 }); });
  const next = parts.find(p => !p.done), left = Math.max(0, cents(total - paid));
  return { sub, off, tax, total, paid, left, parts, next: left ? Math.min(left, next ? cents(next.upto - paid) : left) : 0, nextName: next?.name || '' };
}
export const upiLink = (id, name, amount, no) => `upi://pay?pa=${encodeURIComponent(id).replace('%40', '@')}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(no)}`;

export const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.flat(5).filter(k => k != null && k !== false && k !== '' && k !== 0)); return n; };
export function paper(q, from = {}, lang = q.lang || 'en', head = 'h1') {
  const t = sums(q), w = (k, v) => say(lang, k, v), m = n => cash(n, q.money), kind = q.status === 'accepted' ? (t.total && !t.left ? 'receipt' : 'invoice') : 'quote';
  const fact = (k, v) => v && el('div', '', el('dt', '', w(k)), el('dd', '', v));
  const sum = (label, v, cls) => el('div', cls || '', el('dt', '', label), el('dd', '', v));
  const box = el('article', 'paper-q',
    el('header', '', el('p', 'pq-mark', from.name || 'MantejTech', from.name && from.name !== 'MantejTech' ? '' : el('sup', '', '™')), el('p', 'pq-no', w(kind), ' ', el('b', '', q.no || ''))),
    q.example && el('p', 'pq-example', w('example')),
    el(head, 'pq-title', q.title || w('quote')),
    q.intro && el('p', 'pq-intro', q.intro),
    el('dl', 'pq-facts', fact('to', [q.business, q.name].filter(Boolean).join(', ')), fact('date', longDay(q.at || Date.now(), lang)), q.status !== 'accepted' && fact('until', longDay(q.until, lang)), fact('ready', q.days)),
    el('h2', '', w('what')),
    el('ul', 'pq-items', (q.items || []).map(i => el('li', '', el('div', '', el('b', '', i.name || '…', i.qty !== 1 ? el('i', '', ` × ${i.qty}`) : ''), String(i.note || '').split('\n').filter(x => x.trim()).map(x => el('span', '', x))), el('strong', '', m(i.qty * i.price))))),
    el('dl', 'pq-sums', (t.off || t.tax) && sum(w('sub'), m(t.sub)), t.off && sum(w('off'), '− ' + m(t.off)), t.tax && sum(`${q.taxName || 'Tax'} ${q.tax}%`, m(t.tax)), sum(w('total'), m(t.total), 'pq-total'), t.paid && sum(w('got'), m(t.paid)), t.paid && t.left && sum(w('left'), m(t.left), 'pq-left')),
    t.total && !t.left && el('p', 'pq-all', w('all')),
    t.parts.length > 0 && t.left > 0 && [el('h2', '', w('parts')), el('ol', 'pq-parts', t.parts.map(p => el('li', p.done ? 'done' : '', el('span', '', p.name || `${p.pct}%`), el('i', '', `${p.pct}%`), el('b', '', m(p.amount)))))],
    (q.terms || from.terms) && [el('h2', '', w('terms')), el('p', 'pq-terms', q.terms || from.terms)],
    (from.address || from.taxId || from.owner) && el('footer', '', [from.owner, from.address, from.taxId].filter(Boolean).join('\n')));
  box.lang = lang; return box;
}
