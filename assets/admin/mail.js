// Writing an email here in the panel. It goes out from the business address, never from a private inbox.
import { api, btn, field, h, live, nameOf, S, sheet, toast } from './core.js';
import { told } from './replies.js';

export const canMail = () => !!S.alerts.from; // the address clients see, when Resend and the domain are set up
export const MAIL_WHY = {
  key: 'Resend does not know this key. Open resend.com, go to API Keys and make a new one with sending access. Copy it into RESEND_API_KEY in Vercel, then redeploy.',
  to: 'The key is there, but ALERT_EMAIL is missing or is not an email address. Add it in Vercel, then redeploy.',
  own: 'Without your own domain, Resend only writes to the address you signed up with. Put that same address in ALERT_EMAIL in Vercel, then redeploy.',
  domain: 'Resend has not checked your domain yet. Open resend.com, go to Domains and finish the steps there. RESEND_FROM must be an address on that domain.',
  quota: 'Today’s free emails are used up. Resend starts counting again at 5:30 in the morning, India time.',
  down: 'Resend did not take it. Try again in a minute.',
};
const NAME = { en: 'Mantej Singh', hi: 'मनतेज सिंह', pa: 'ਮਨਤੇਜ ਸਿੰਘ' };
export const signed = (text, lang = 'en') => `${text.trim()}\n\n${NAME[lang] || NAME.en}\nMantejTech\nhttps://mantejtech.com`;
// the subject line for each ready message. In Hindi and Punjabi one line fits them all.
const ABOUT = { 'First message': 'Your message to MantejTech', 'Ask for a call': 'A short call about your website', 'Ask for photos and details': 'What I need to start your website', 'Send the quote': 'Your quote from MantejTech', 'Gentle reminder': 'Your quote from MantejTech', 'Payment reminder': 'Payment for your website', 'Your website is live': 'Your website is live', 'Ask for a review': 'How is your website doing?', 'Change the meeting': 'Our meeting', 'Send the video link': 'The link for our meeting' };
export const subjectFor = (name, lang) => ({ hi: 'आपकी वेबसाइट के बारे में', pa: 'ਤੁਹਾਡੀ ਵੈੱਬਸਾਈਟ ਬਾਰੇ' })[lang] || ABOUT[name] || 'A message from MantejTech';

// `sent` runs after the email is gone. Without it, the email is noted on the enquiry with the same address.
export function mailSheet({ to = '', subject = '', text = signed(''), lang = 'en', once = crypto.randomUUID(), sent } = {}) {
  let done = false, busy = false; const first = [to, subject, text].join('\n');
  const known = live('leads').filter(l => l.email), list = h('datalist', { id: 'mail-known' }, known.map(l => h('option', { value: l.email }, nameOf(l))));
  const who = h('input', { type: 'email', value: to, list: 'mail-known', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', placeholder: 'name@example.com' }), about = h('input', { type: 'text', value: subject, maxlength: 150, lang }), words = h('textarea', { rows: 10, lang, value: text, maxlength: 6000 }), err = h('p', { class: 'err', role: 'alert', hidden: true }), go = h('button', { type: 'submit', class: 'btn hot' }, 'Send email');
  const say = (t, at) => { err.textContent = t; err.hidden = !t; if (t) (at || err).focus?.(); };
  const send = async e => {
    e.preventDefault(); if (busy) return; const mail = { to: who.value.trim(), subject: about.value.trim(), text: words.value.trim() };
    if (!mail.to || !who.checkValidity()) return say('Write one email address.', who); if (!mail.subject) return say('Write a subject, so they know what it is about.', about); if (!mail.text || mail.text === signed('').trim()) return say('The message is empty.', words);
    say(''); busy = true; go.disabled = true; go.textContent = 'Sending…';
    try {
      await api('mail', { ...mail, once }); done = true; d.close(); toast(`Email sent to ${mail.to}`);
      const lead = known.find(l => l.email.toLowerCase() === mail.to.toLowerCase()); if (sent) sent(mail); else if (lead) told(lead, noted(mail));
    } catch (e) { say(e.code !== 'mail' ? e.message : e.data.why === 'to' ? 'This address was not accepted. Check it for a typing mistake.' : MAIL_WHY[e.data.why] || MAIL_WHY.down); } finally { busy = false; go.disabled = false; go.textContent = 'Send email'; }
  };
  const d = sheet('Write an email', h('form', { class: 'form', novalidate: true, onsubmit: send }, field('To', who), list, field('Subject', about), field('Message', words), h('p', { class: 'soft' }, 'It goes out from ', h('b', null, S.alerts.from), '. Answers come to your inbox, and so does a copy of this email.'), err, h('div', { class: 'row end' }, go)), {
    // closed by mistake: the words are not lost
    closed: () => { const now = [who.value, about.value, words.value].join('\n'); if (!done && now !== first) toast('The email was not sent', { label: 'Open it again', run: () => mailSheet({ to: who.value, subject: about.value, text: words.value, lang, once, sent }) }); },
  });
  if (!to) who.focus(); else { words.focus(); words.setSelectionRange(0, 0); words.scrollTop = 0; }
}
export const noted = mail => `Email sent: ${mail.subject}\n${mail.text}`.slice(0, 1400);
