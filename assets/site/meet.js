// Booking a meeting: the nearest free times on the page, and the window where one is picked. Times are always the visitor's own.
export function createMeet({ $, $$, el, put, say, lang, place, contactOf, body, wa, quiet, hit, calm }) {
  const box = $('#meet'), form = $('#meetForm'), done = $('#meetDone'), days = $('#mDays'), hours = $('#mTimes'), one = $('#mOne'), two = $('#mTwo'), err = $('#mErr'), none = $('#mNone'), quick = $('#mQuick'), contact = $('#mc');
  let times = null, mins = 30, day = '', start = 0, got = 0, asking = null;
  const locale = () => (lang() === 'en' ? 'en-GB' : lang() + '-IN'), at = t => new Intl.DateTimeFormat(lang() === 'en' ? 'en-US' : lang() + '-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).format(t);
  // most browsers do not know Punjabi months and days
  const PA = { m: ['ਜਨ', 'ਫ਼ਰ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾ', 'ਅਗ', 'ਸਤੰ', 'ਅਕਤੂ', 'ਨਵੰ', 'ਦਸੰ'], d: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ'] };
  const keys = new Intl.DateTimeFormat('en-CA'), keyOf = t => keys.format(t), date = t => lang() === 'pa' ? `${new Date(t).getDate()} ${PA.m[new Date(t).getMonth()]}` : new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(t);
  const near = t => (keyOf(t) === keyOf(Date.now()) ? say('today') : keyOf(t) === keyOf(Date.now() + 864e5) ? say('tomorrow') : lang() === 'pa' ? PA.d[new Date(t).getDay()] : new Intl.DateTimeFormat(locale(), { weekday: 'short' }).format(t));
  const full = t => `${near(t)}, ${date(t)}, ${at(t)}`;

  function load(force) {
    if (!force && Date.now() - got < 60e3) return Promise.resolve();
    return asking ||= fetch('/api/meet', { signal: AbortSignal.timeout(9000) }).then(async r => {
      const j = await r.json(); if (!r.ok) throw new Error('times');
      document.documentElement.classList.toggle('no-meet', !j.on); times = j.times || []; mins = j.mins || 30; got = Date.now(); draw();
    }).catch(() => { times ||= null; draw(true); }).finally(() => { asking = null; });
  }
  const fresh = () => (times || []).filter(t => t > Date.now() + 5 * 60e3);
  function draw(failed) {
    const list = fresh();
    put($('#nextFree'), list.length ? say('nextFree', { t: `${near(list[0])}, ${at(list[0])}` }) : say('pickAny'));
    quick.replaceChildren(...list.slice(0, 5).map((t, i) => { const b = el('button', { type: 'button', className: i ? '' : 'soon' }, put(el('small'), near(t)), put(el('b'), at(t))); b.addEventListener('click', () => open(t)); return b; }));
    if (!box.open && !start) return; // the window draws the rest when it opens
    if (!times) { days.replaceChildren(); hours.replaceChildren(); none.hidden = false; put(none, say(failed ? 'timesFail' : 'timesLoad')); return; }
    const groups = new Map(); list.forEach(t => { const k = keyOf(t); groups.set(k, [...(groups.get(k) || []), t]); });
    if (!groups.has(day)) day = groups.keys().next().value || '';
    none.hidden = !!list.length; if (!list.length) put(none, say('noTimes'));
    days.replaceChildren(...[...groups].map(([k, ts]) => { const b = el('button', { type: 'button' }, put(el('b'), near(ts[0])), put(el('small'), date(ts[0]))); b.setAttribute('aria-pressed', k === day); b.dataset.day = k; b.addEventListener('click', () => { day = k; draw(); $(`[data-day="${k}"]`, days).focus({ preventScroll: true }); }); return b; }));
    hours.replaceChildren(...(groups.get(day) || []).map(t => { const b = put(el('button', { type: 'button' }), at(t)); b.addEventListener('click', () => choose(t)); return b; }));
    const on = $('[aria-pressed=true]', days); if (on && box.open) days.scrollTo({ left: on.offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' });
    if (start) put($('#mPicked'), full(start));
    let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ').replace('Calcutta', 'Kolkata'); } catch { /* unknown */ } put($('#mZone'), say('yourClock', { z }));
  }
  function choose(t) { start = t; put($('#mPicked'), full(t)); err.hidden = true; one.hidden = true; two.hidden = false; box.scrollTop = 0; $('h2', two).focus({ preventScroll: true }); }
  function back(focus = true) { start = 0; two.hidden = true; one.hidden = false; if (focus) $('h2', one).focus({ preventScroll: true }); }
  function open(t = 0) {
    form.hidden = false; done.hidden = true; err.hidden = true; if (t) choose(t); else back(false); if (!box.open) box.showModal(); draw(); hit('meetopen');
    if (!t) { $('h2', one).focus({ preventScroll: true }); load(); }
  }
  $$('[data-meet]').forEach(b => b.addEventListener('click', () => open()));
  $$('[data-shut]', box).forEach(b => b.addEventListener('click', () => box.close())); box.addEventListener('click', e => { if (e.target === box) box.close(); });
  $('#mBack').addEventListener('click', () => back()); $('#mCall').addEventListener('click', () => { box.close(); $('[data-call]').click(); });
  // someone who leaves only an email can be met only through a video link
  const ways = $$('[name=how]', form); $$('[data-kind]', contact).forEach(b => b.addEventListener('click', () => { const mail = b.dataset.kind === 'email'; ways.forEach(w => { w.disabled = mail && w.value !== 'video'; }); if (mail) ways.find(w => w.value === 'video').checked = true; }));
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!start) return; const who = contactOf(contact); if (!who) return;
    const b = $('[type=submit]', form), was = b.textContent, how = form.elements.how.value, name = $('#mName').value.trim(), when = full(start); b.disabled = true; put(b, say('sending')); err.hidden = true; let r = null;
    try { const q = await fetch('/api/meet', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body(), start, how, name, note: $('#mNote').value.trim(), website: $('#mSite').value, city: place().city || '', ...who }), signal: AbortSignal.timeout(20000) }); r = await q.json(); } catch { /* handled below */ }
    b.disabled = false; put(b, was); const fail = k => { put(err, say(k)); err.hidden = false; };
    if (r?.reason === 'taken') { times = r.times; got = Date.now(); back(); draw(); none.hidden = false; put(none, say('taken')); return; }
    if (['many', 'contact', 'slow-down'].includes(r?.reason)) { fail(r.reason === 'many' ? 'meetMany' : r.reason === 'contact' ? 'needPhone' : 'meetSlow'); return; }
    const ok = !!r?.ok, link = $('.wa', done), join = $('#mJoin'), cal = $('#mCal'), n = who.phone || who.email; if (ok) hit('meet');
    put($('h2', done), say(ok ? 'booked' : 'tap')); put($('#mWhen'), when); put($('.lead', done), ok ? say(how === 'video' ? (r.link ? 'bookedJoin' : 'bookedVideo') : how === 'phone' ? 'bookedPhone' : 'bookedWa', { n }) : say('tapBody'));
    put(link, say(ok ? 'waBefore' : 'openWa')); const mine = new Date(start).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
    quiet(link, wa(ok ? `Hi Mantej, ${name ? `I'm ${name}. ` : ''}I booked a meeting for ${mine} (India time).` : `Hi Mantej, ${name ? `I'm ${name}. ` : ''}I want a meeting on ${mine} (India time). My contact: ${n}`));
    join.hidden = !(ok && r.link); if (ok && r.link) join.href = r.link; cal.hidden = !ok; cal.href = `/api/meet?file=${start}&mins=${mins}`;
    form.hidden = true; done.hidden = false; box.scrollTop = 0; $('h2', done).focus({ preventScroll: true }); start = 0; got = 0; load(true);
  });
  load(); setInterval(() => { if (!document.hidden) (Date.now() - got > 5 * 60e3 ? load(true) : box.open || draw()); }, 60e3);
  return { open, draw };
}
