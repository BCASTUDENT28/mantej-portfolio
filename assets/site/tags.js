// Clarity, Meta Pixel and Google, when the owner has switched them on in the panel.
// Nothing here loads before the visitor says yes. The answer is remembered, and can be changed at the foot of the page.
const SAY = {
  en: { ask: 'Can we use cookies to see which pages and ads work?', more: 'Your visit is then shared with {who}. The website works the same if you say no.', yes: 'Yes, you can', no: 'No', title: 'Cookies', line: 'If you say yes to cookies, your visit is also shared with {who}. What you write in the forms is not.', choice: 'Change my cookie choice' },
  hi: { ask: 'क्या हम cookies से देख सकते हैं कि कौन से पेज और ads काम कर रहे हैं?', more: 'तब आपकी विज़िट की जानकारी {who} को भी जाती है। मना करने पर भी वेबसाइट वैसे ही चलेगी।', yes: 'हाँ, ठीक है', no: 'नहीं', title: 'Cookies', line: 'अगर आप cookies को हाँ कहते हैं, तो आपकी विज़िट की जानकारी {who} को भी जाती है। फॉर्म में लिखी बातें नहीं जातीं।', choice: 'Cookies की पसंद बदलें' },
  pa: { ask: 'ਕੀ ਅਸੀਂ cookies ਨਾਲ ਦੇਖ ਸਕਦੇ ਹਾਂ ਕਿ ਕਿਹੜੇ ਪੇਜ ਅਤੇ ads ਕੰਮ ਕਰ ਰਹੇ ਹਨ?', more: 'ਫਿਰ ਤੁਹਾਡੀ ਵਿਜ਼ਿਟ ਦੀ ਜਾਣਕਾਰੀ {who} ਨੂੰ ਵੀ ਜਾਂਦੀ ਹੈ। ਨਾਂਹ ਕਰਨ ’ਤੇ ਵੀ ਵੈੱਬਸਾਈਟ ਉਵੇਂ ਹੀ ਚੱਲੇਗੀ।', yes: 'ਹਾਂ, ਠੀਕ ਹੈ', no: 'ਨਹੀਂ', title: 'Cookies', line: 'ਜੇ ਤੁਸੀਂ cookies ਨੂੰ ਹਾਂ ਕਹਿੰਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਵਿਜ਼ਿਟ ਦੀ ਜਾਣਕਾਰੀ {who} ਨੂੰ ਵੀ ਜਾਂਦੀ ਹੈ। ਫਾਰਮ ਵਿੱਚ ਲਿਖੀਆਂ ਗੱਲਾਂ ਨਹੀਂ ਜਾਂਦੀਆਂ।', choice: 'Cookies ਦੀ ਚੋਣ ਬਦਲੋ' },
};
const AND = { en: 'and', hi: 'और', pa: 'ਅਤੇ' };
const WHO = { clarity: 'Microsoft', pixel: 'Meta', google: 'Google' };
// what the visitor did, in the words of Meta and Google
const EVENTS = { sent: ['Lead', 'generate_lead'], price: ['Lead', 'generate_lead'], hello: ['Lead', 'generate_lead'], meet: ['Schedule', 'book_meeting'], call: ['Contact', 'contact'], wa: ['Contact', 'contact'], rates: ['ViewContent', 'view_prices'] };
const COOKIES = /^(_ga|_gid|_gcl|_gat|_fbp|_fbc|_clck|_clsk)/;

const root = document.documentElement, make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const read = () => { try { return JSON.parse(localStorage.getItem('mt.cookies')) || {}; } catch { return {}; } };
const write = v => { try { localStorage.setItem('mt.cookies', JSON.stringify(v)); } catch { /* private window: asks again next time */ } };
let ids = {}, on = false, bar = null, foot = null, timer = 0, asked = false;
const names = () => Object.keys(WHO).filter(k => ids[k]), key = () => names().join();
const covers = a => names().every(k => (a.for || '').split(',').includes(k)); // a tool added later needs a new yes

function script(src) { const s = make('script'); s.async = true; s.src = src; document.head.append(s); }
function send(e) {
  const [meta, google] = EVENTS[e] || []; if (!on || !meta) return;
  if (ids.clarity) window.clarity('event', google); if (ids.pixel) window.fbq('trackSingle', ids.pixel, meta); if (ids.google) window.gtag('event', google);
}
function start(before = []) {
  if (on) return; on = true;
  document.querySelectorAll('form,dialog,.done,.ask,.drop,[data-biz]').forEach(n => n.setAttribute('data-clarity-mask', 'true')); // names and numbers stay out of the recordings
  if (ids.clarity) {
    window.clarity ||= function () { (window.clarity.q ||= []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }); script('https://www.clarity.ms/tag/' + ids.clarity);
  }
  if (ids.pixel) {
    if (!window.fbq) { const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; window._fbq ||= n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; script('https://connect.facebook.net/en_US/fbevents.js'); }
    window.fbq('set', 'autoConfig', false, ids.pixel); // it may not read buttons or forms by itself
    window.fbq('init', ids.pixel); window.fbq('track', 'PageView');
  }
  if (ids.google) { window.dataLayer ||= []; window.gtag ||= function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); script('https://www.googletagmanager.com/gtm.js?id=' + ids.google); }
  before.forEach(send);
}
function stop() {
  if (window.clarity) window.clarity('consent', false); if (window.fbq) window.fbq('consent', 'revoke');
  const hosts = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
  document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(c => COOKIES.test(c)).forEach(c => hosts.forEach(h => { document.cookie = `${c}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${h ? ';domain=' + h : ''}`; }));
  if (on) location.reload(); // the only sure way to end scripts that already run
}
function answer(yes) { write({ v: yes ? 'yes' : 'no', for: key() }); show(false); if (yes) start(); else stop(); }
function show(v, focus) {
  clearTimeout(timer); if (!bar) return; bar.hidden = !v; if (!v) return;
  if (focus) bar.querySelector('button').focus(); else timer = setTimeout(leave, 20000);
}
function leave() { if (bar.matches(':hover,:focus-within')) timer = setTimeout(leave, 5000); else bar.hidden = true; } // no answer means no. It asks again on the next page
function draw(lang) {
  const t = SAY[lang] || SAY.en, all = names().map(k => WHO[k]), who = all.length > 1 ? `${all.slice(0, -1).join(', ')} ${AND[lang] || AND.en} ${all.at(-1)}` : all[0], fill = s => s.replace('{who}', who);
  if (!bar) {
    bar = make('section', 'cookie'); bar.hidden = true; const row = make('div', 'row'), yes = make('button', 'btn dark'), no = make('button', 'btn dark'); yes.type = no.type = 'button';
    yes.addEventListener('click', () => answer(true)); no.addEventListener('click', () => answer(false)); row.append(yes, no); bar.append(make('p'), row); document.body.append(bar);
    foot = make('p', 'fine privacy'); const b = make('button'); b.type = 'button'; b.addEventListener('click', () => show(true, true)); foot.append(make('span'), b); document.querySelector('.fine.privacy')?.after(foot);
  }
  bar.lang = foot.lang = lang; bar.setAttribute('aria-label', t.title); const [p, row] = bar.children; p.replaceChildren(make('b', '', t.ask), ' ' + fill(t.more)); row.children[0].textContent = t.yes; row.children[1].textContent = t.no;
  foot.children[0].textContent = fill(t.line); foot.children[1].textContent = t.choice;
}
// the first screens stay clear: it asks once the visitor has reached the work, or a little earlier when an ad brought them
function wait() {
  if (asked) return; asked = true; const paid = /[?&](fbclid|gclid|gbraid|wbraid)=/.test(location.search), work = document.getElementById('work');
  const look = () => {
    if (root.matches('.greet,.first:not(.lit),.ordering') || document.querySelector('dialog[open]')) return;
    if (!paid && work ? work.getBoundingClientRect().top > innerHeight * .5 : scrollY < innerHeight * (paid ? .1 : .8)) return;
    removeEventListener('scroll', look); if (!read().v || !covers(read())) show(true);
  };
  addEventListener('scroll', look, { passive: true }); look();
}
export function tags(list, lang, seen) {
  ids = list; if (!names().length || navigator.globalPrivacyControl) { bar?.remove(); foot?.remove(); bar = foot = null; return; } // some browsers say no for the visitor
  draw(lang); const a = read(); if (a.v === 'yes' && covers(a)) start(seen); else if (!a.v || (a.v === 'yes' && !covers(a))) wait();
}
document.addEventListener('mt:hit', e => send(e.detail));
