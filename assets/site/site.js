import { createEarth } from './earth.js';
import { CITIES } from './cities.js';

const WHATSAPP = '918054100076';
const EMAIL = 'hustlesmith.co@gmail.com';

// Rates: change prices and text here only. Lowest first in every group.
const RATES = {
  web: [
    { name: 'One-page website', price: 4999, gets: ['Your services, photos and map', 'Call and WhatsApp buttons', 'Works well on every phone'] },
    { name: 'Business website', price: 12999, gets: ['Up to 6 pages', 'Enquiry form', 'Basic setup so Google can find you'] },
    { name: 'Premium website', price: 24999, gets: ['Custom design with motion or 3D', 'Change text and photos yourself', 'Everything in Business'] },
    { name: 'Online store', price: 34999, gets: ['Products, cart and online payments', 'Delivery setup', 'Admin panel for your orders'] },
    { name: 'Custom platform', price: 69999, gets: ['Logins and dashboards', 'Stock, bookings or both', 'Built around how you work'] },
  ],
  ads: [
    { name: 'Ads setup', price: 2999, gets: ['Ad account and tracking', 'Audience picked with you', 'First campaign ready to run'] },
    { name: 'Ads every month', price: 6999, per: 'month', gets: ['Up to 2 campaigns', 'Fresh ad designs', 'A plain report each month'] },
    { name: 'Ads, videos and page', price: 14999, per: 'month', gets: ['Everything in the monthly plan', 'Ad videos', 'A page built for the campaign'] },
  ],
  auto: [
    { name: 'Website care', price: 999, per: 'month', gets: ['Updates and backups', 'Small text and photo changes'] },
    { name: 'Enquiry automation', price: 7999, gets: ['Enquiries go to a sheet and your email', 'Customers get an instant reply'] },
    { name: 'AI assistant', price: 14999, gets: ['Answers common questions on your site', 'Uses only your own information'] },
  ],
};
const GROUPS = { web: 'Websites', ads: 'Meta Ads', auto: 'Care and AI' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rupees = n => '₹' + n.toLocaleString('en-IN');
const cost = r => `From ${rupees(r.price)}${r.per ? ' a month' : ', one time'}`;
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 900px)');
root.classList.add('js');

/* ---------- stars ---------- */
const stars = $('#stars');
function drawStars() {
  const d = Math.min(devicePixelRatio || 1, 2), w = stars.width = innerWidth * d, h = stars.height = stars.clientHeight * d, c = stars.getContext('2d');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < w * h / (d * d) / 1500; i++) {
    const m = rnd() ** 5;
    c.globalAlpha = .18 + rnd() * .35 + m * .5;
    c.fillStyle = ['#ffffff', '#cfe0ff', '#ffe6c4'][i % 3];
    c.beginPath(); c.arc(rnd() * w, rnd() * h, (.35 + m * 1.1) * d, 0, 7); c.fill();
  }
}
drawStars(); addEventListener('resize', drawStars);

/* ---------- Earth and the flight ---------- */
let earth = null;
try { earth = createEarth($('#earth'), 'assets/earth/'); } catch (e) { console.warn(e); }
const light = () => root.classList.add('lit');
if (earth) { earth.onReady(light); setTimeout(light, 3500); } else { root.classList.add('no-earth'); light(); }

const FLIGHT = [
  { at: 0, lat: 3, lon: 78, d: 2.08, pitch: 27.7, fov: 34, sunLon: 173, sunLat: 6, cloud: 1 },
  { at: .30, lat: 15, lon: 79, d: 1.55, pitch: 10, fov: 40, sunLon: 184, sunLat: 4, cloud: .9 },
  { at: .48, lat: 20, lon: 78.4, d: 1.40, pitch: 6, fov: 40, sunLon: 194, sunLat: 0, cloud: .7 },
  { at: .74, lat: 28.6, lon: 75.6, d: 1.105, pitch: 32, fov: 42, sunLon: 222, sunLat: -8, cloud: 0 },
  { at: 1, lat: 29.0, lon: 75.6, d: 1.092, pitch: 32, fov: 42, sunLon: 224, sunLat: -8, cloud: 0 },
];
function flight(p) {
  let i = 0; while (i < FLIGHT.length - 2 && p > FLIGHT[i + 1].at) i++;
  const a = FLIGHT[i], b = FLIGHT[i + 1], t = smooth(a.at, b.at, p), o = {};
  for (const k in a) if (k !== 'at') o[k] = k === 'd' ? 1 + Math.exp(Math.log(a.d - 1) * (1 - t) + Math.log(b.d - 1) * t) : a[k] + (b[k] - a[k]) * t;
  return o;
}
// sit the horizon behind the headline on any screen shape
function fitHero() {
  const t = $('.t-big'), H = $('#earth').clientHeight, W = innerWidth, s = small.matches, d = 2.08 + (s ? .25 : 0);
  const y = t.offsetTop + t.offsetHeight * (s ? .93 : .73), ty = Math.tan(17 * Math.PI / 180) * (W >= H ? 1 : Math.min(1.75, H / W * .8));
  FLIGHT[0].pitch = (Math.asin(1 / d) - Math.atan((1 - 2 * y / H) * ty)) * 180 / Math.PI;
}
fitHero(); addEventListener('resize', fitHero); document.fonts?.ready.then(fitHero); addEventListener('load', fitHero);
const secs = { fly: $('#top'), rates: $('#rates'), order: $('#order') };
const title = $('#title'), intro = $('#intro'), lineA = $('#lineA'), found = $('#found'), pins = $('#pins'), pinSvg = $('svg', pins);
const pinList = $$('a', pins).map(a => ({ a, at: a.dataset.at.split(',').map(Number), to: a.dataset.to.split(',').map(Number), m: a.dataset.m.split(',').map(Number) }));
const altB = $('#alt'), altHint = $('#altHint'), look = { x: 0, y: 0 }; let lastKm = 0;
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { look.x = e.clientX / innerWidth * 2 - 1; look.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
let scene = '', tier = 0, tierMax = 1, city = null;

function show(node, v) { node.style.opacity = v.toFixed(3); node.style.visibility = v > .02 ? 'visible' : 'hidden'; }
function placePins(v) {
  show(pins, v);
  if (v < .02 || !earth) return;
  let svg = '';
  pinList.forEach(p => {
    const s = earth.project(...p.at); if (!s) return;
    const [ox, oy] = small.matches ? p.m : p.to, g = smooth(.1, 1, v), w = p.a.offsetWidth;
    const x = clamp(s.x + ox * g, 12 + w / 2, innerWidth - 12 - w / 2), y = s.y + oy * g;
    p.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    svg += `<path d="M${s.x.toFixed(1)} ${s.y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="6"/>`;
  });
  pinSvg.innerHTML = svg;
}
const drop = $('#drop');
function tick(now) {
  const H = innerHeight, vis = {};
  let best = '', most = 0;
  for (const k in secs) {
    const r = secs[k].getBoundingClientRect(), v = Math.min(H, r.bottom) - Math.max(0, r.top);
    vis[k] = r; if (v > most) { most = v; best = k; }
  }
  const p = clamp(-vis.fly.top / Math.max(1, vis.fly.height - H));
  if (best === 'fly') {
    root.classList.toggle('flying', p > .004);
    const out = 1 - smooth(.015, .13, p);
    title.style.opacity = out; title.style.transform = `translateY(${(-p * 90).toFixed(2)}vh)`;
    title.style.visibility = out > .01 ? '' : 'hidden';
    if (p > .004) show(intro, 1 - smooth(.01, .09, p)); else intro.removeAttribute('style');
    show(lineA, smooth(.20, .29, p) * (1 - smooth(.44, .53, p)));
    show(found, smooth(.72, .80, p)); placePins(smooth(.70, .82, p));
  } else { title.style.visibility = 'hidden'; }
  if (!earth) return;
  let aim = null;
  if (best === 'fly') {
    aim = flight(reduce ? (p < .16 ? 0 : p < .62 ? .48 : 1) : p); aim.x = 0; aim.y = small.matches ? .16 * smooth(.55, .8, p) : 0;
    if (small.matches) aim.d += .25 * (1 - smooth(0, .3, p));
    if (!reduce) { const w = 1 - smooth(0, .5, p); aim.lon += (Math.sin(now / 9000) * 1.6 - look.x * 3) * w; aim.lat += look.y * 1.6 * w; }
    const km = Math.round((earth.cur.d - 1) * 637.1) * 10; if (km !== lastKm) { lastKm = km; altB.textContent = km.toLocaleString('en-IN'); }
    altHint.style.opacity = 1 - smooth(.55, .7, p);
    aim.alpha = 1; earth.pace(5);
  } else if (best === 'rates') {
    const k = tierMax ? tier / tierMax : 0, s = small.matches;
    aim = { lat: 16 - k * 10, lon: 66 + k * 14 + (reduce ? 0 : Math.sin(now / 12000) * 2), d: 1 + .13 * Math.pow(17, k), pitch: 58 * (1 - k) ** 1.1, fov: 44, sunLat: 20, sunLon: 196 - k * 6, cloud: .25 + k * .75, alpha: s ? .55 : .92, x: s ? 0 : .30 * k, y: s ? -.1 : -.22 * k };
    earth.pace(1.9);
  } else if (best === 'order') {
    const s = small.matches;
    aim = city ? { lat: city[1] - (s ? 0 : 1.5), lon: city[2], d: 1.5, pitch: 3, fov: 38, cloud: .3 } : { lat: 12, lon: 78 + (reduce ? 0 : Math.sin(now / 11000) * 16), d: 2.5, pitch: 0, fov: 42, cloud: .9 };
    aim.sunLat = 12; aim.sunLon = aim.lon + (city ? 112 : 104); aim.alpha = 1; aim.x = s ? 0 : .56; aim.y = s ? .46 : .02;
    if (s && vis.order.top < 0) earth.cur.y = aim.y -= vis.order.top / H * 2; // on phones the Earth scrolls away with the form
    earth.pace(city ? 2.8 : 1.7);
  }
  if (aim) { earth.set(aim, reduce || !scene || (scene !== best && !small.matches && most < H * .25)); scene = best; } else { scene = ''; earth.goal.alpha = 0; }
  if (best === 'order' && city) {
    const s = earth.project(city[1], city[2]), r = vis.order;
    // the pin lands once the Earth has arrived
    const off = Math.abs((earth.cur.lon - city[2] + 540) % 360 - 180) + Math.abs(earth.cur.lat - city[1]) + (earth.cur.d - 1.5) * 8;
    if (s && s.seen && (off < 5 || !drop.hidden)) { drop.hidden = false; drop.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y - r.top).toFixed(1)}px)`; } else drop.hidden = true;
  }
}
if (earth) { earth.onFrame(tick); earth.start(); document.addEventListener('visibilitychange', () => document.hidden ? earth.stop() : earth.start()); }
else { const loop = t => { tick(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

/* ---------- client screens: play in view, turn to face you as they arrive ---------- */
const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause();
}), { threshold: .25 });
$$('.screen video').forEach(v => { if (reduce) v.controls = true; watch.observe(v); });
const screens = $$('.screen');
if (!reduce) {
  const turn = () => screens.forEach(s => {
    const r = s.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 300) return;
    const t = 1 - clamp((innerHeight - r.top) / (innerHeight * (small.matches ? .7 : .95)));
    const c = s.firstElementChild.style;
    c.setProperty('--ry', (-5 - t * 34).toFixed(2) + 'deg'); c.setProperty('--rx', (t * 20).toFixed(2) + 'deg'); c.setProperty('--sc', (1 - t * .16).toFixed(3));
  });
  addEventListener('scroll', turn, { passive: true }); addEventListener('resize', turn); turn();
}

/* ---------- menu: mark the current section ---------- */
const links = $$('.dock nav a');
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['top', 'work', 'about', 'rates', 'know', 'order'].forEach(id => spy.observe($('#' + id)));

/* ---------- reels ring ---------- */
function reels() {
  const ring = $('#ring'), dlg = $('#reel'), all = (window.IG_POSTS || []).filter(p => p.reel).slice(0, 14);
  if (!all.length) { ring.remove(); return; }
  const n = all.length, step = 360 / n; let ang = 0, goal = 0, vel = 0, drag = null, moved = 0, live = false, playing = null;
  const cards = all.map((p, i) => {
    const b = el('button', { type: 'button' }, el('img', { src: `assets/instagram/t/${p.media[0][0]}.webp`, alt: '', loading: 'lazy', decoding: 'async' }), el('span', { textContent: p.title }));
    b.setAttribute('aria-label', `Play reel: ${p.title}`);
    b.addEventListener('click', () => { if (moved > 8) return; open(p); });
    b.addEventListener('focus', () => { goal = -i * step + Math.round((ang + i * step) / 360) * 360; });
    ring.append(b); return b;
  });
  const file = p => `assets/instagram/${p.media[0][0]}.mp4`;
  function open(p) {
    const v = $('video', dlg); v.src = file(p); $('p', dlg).textContent = p.title; $('a', dlg).href = p.url;
    dlg.showModal(); v.play().catch(() => {});
  }
  const close = () => dlg.close();
  $('button', dlg).addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { const v = $('video', dlg); v.pause(); v.removeAttribute('src'); v.load(); });
  $('#ringPrev').addEventListener('click', () => { goal = (Math.round(goal / step) + 1) * step; });
  $('#ringNext').addEventListener('click', () => { goal = (Math.round(goal / step) - 1) * step; });
  ring.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; });
  addEventListener('pointermove', e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); goal += dx * .16; });
  const drop = () => { if (drag !== null) { drag = null; if (moved > 8) goal = Math.round(goal / step) * step; } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  function front() {
    const i = ((Math.round(-ang / step) % n) + n) % n; if (playing === i) return;
    if (playing !== null) $('video', cards[playing])?.remove();
    playing = i; if (reduce || !live) return;
    const v = el('video', { muted: true, loop: true, playsInline: true, src: file(all[i]) });
    cards[i].insertBefore(v, cards[i].lastChild); v.play().catch(() => {});
  }
  function spin() {
    if (!live) return;
    ang += (goal - ang) * .09;
    const w = cards[0].offsetWidth, R = Math.max(w * 1.12 / 2 / Math.tan(Math.PI / n), w * 2.2);
    cards.forEach((c, i) => {
      let a = ((ang + i * step + 540) % 360 + 360) % 360 - 180;
      c.style.transform = `translateZ(${-R}px) rotateY(${a.toFixed(2)}deg) translateZ(${R}px)`;
      c.style.zIndex = Math.round(100 - Math.abs(a)); c.style.visibility = Math.abs(a) > 88 ? 'hidden' : '';
      c.style.filter = `brightness(${(1 - Math.abs(a) / 140).toFixed(3)})`;
    });
    if (Math.abs(goal - ang) < step * .4 && drag === null) front();
    requestAnimationFrame(spin);
  }
  new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { playing = null; requestAnimationFrame(spin); } else if (!live) { $$('video', ring).forEach(v => v.remove()); playing = null; } }, { rootMargin: '100px' }).observe(ring);
}
document.readyState === 'complete' ? reels() : addEventListener('load', reels);

/* ---------- rates ---------- */
const climb = $('#climb'), pick = $('#pick'), need = $('#fNeed');
const curve = t => [3 + t * 91, 91 - 74 * Math.pow(t, 1.35)];
let along = 0;
function drawPath() {
  const w = climb.clientWidth / 100, h = climb.clientHeight / 100, p = $('.p1', climb);
  const d = 'M' + Array.from({ length: 41 }, (_, i) => curve(i / 40)).map(([x, y]) => (x * w).toFixed(1) + ' ' + (y * h).toFixed(1)).join('L');
  $$('path', climb).forEach(q => q.setAttribute('d', d));
  const len = p.getTotalLength(), x = curve(along)[0] * w;
  let a = 0, b = len;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (p.getPointAtLength(m).x < x) a = m; else b = m; }
  p.style.strokeDasharray = len; p.style.strokeDashoffset = len - a;
}
addEventListener('resize', drawPath);
function drawRates(tab, first) {
  const list = RATES[tab]; tierMax = list.length - 1;
  $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  climb.innerHTML = `<svg aria-hidden="true"><path class="p0"/><path class="p1"/></svg>`;
  along = 0; drawPath();
  list.forEach((r, i) => {
    const [x, y] = curve(tierMax ? i / tierMax : 0);
    const b = el('button', { type: 'button', className: 'stop' }, el('i'), el('span', {}, r.name, el('b', { textContent: rupees(r.price) + (r.per ? '/mo' : '') })));
    b.style.left = x + '%'; b.style.top = y + '%';
    b.addEventListener('click', () => choose(tab, i)); climb.append(b);
  });
  requestAnimationFrame(() => choose(tab, first));
}
function choose(tab, i) {
  const r = RATES[tab][i]; tier = i;
  $$('.stop', climb).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  along = tierMax ? i / tierMax : 0; drawPath();
  const go = el('a', { className: 'btn hot big', href: '#order', textContent: 'Choose this' });
  go.addEventListener('click', () => { need.value = `${tab}:${i}`; });
  pick.replaceChildren(el('h3', { textContent: r.name }), el('p', { className: 'cost', textContent: cost(r) }), el('ul', {}, ...r.gets.map(g => el('li', { textContent: g }))), go);
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => drawRates(b.dataset.tab, 0)));
drawRates('web', 1);
need.append(el('option', { value: '', textContent: 'help choosing' }));
for (const g in RATES) need.append(Object.assign(el('optgroup', {}, ...RATES[g].map((r, i) => el('option', { value: `${g}:${i}`, textContent: `${r.name} (from ${rupees(r.price)}${r.per ? '/month' : ''})` }))), { label: GROUPS[g] }));

/* ---------- order ---------- */
const form = $('#orderForm'), fName = $('#fName'), fBiz = $('#fBiz'), fCity = $('#fCity'), fMore = $('#fMore'), err = $('#err');
$('#cities').append(...CITIES.map(c => el('option', { value: c[0] })));
const label = () => { $('b', drop).textContent = fBiz.value.trim() || 'Your business'; };
const findCity = () => {
  const was = city;
  const q = fCity.value.trim().toLowerCase();
  city = q ? CITIES.find(c => c[0].toLowerCase() === q || (c[3] || []).includes(q)) || null : null;
  if (city !== was) drop.hidden = true; label();
};
fCity.addEventListener('input', findCity); fBiz.addEventListener('input', label);
form.addEventListener('submit', e => {
  e.preventDefault();
  const miss = [[fName, 'your name'], [fBiz, 'your business name']].filter(([f]) => { const bad = !f.value.trim(); f.setAttribute('aria-invalid', bad); return bad; });
  err.hidden = !miss.length;
  if (miss.length) { err.textContent = `Please add ${miss.map(m => m[1]).join(' and ')}.`; miss[0][0].focus(); return; }
  const [g, i] = need.value.split(':'), r = g && RATES[g][i];
  const text = [
    `Hi Mantej, I'm ${fName.value.trim()} and I run ${fBiz.value.trim()}${fCity.value.trim() ? ' in ' + fCity.value.trim() : ''}.`,
    r ? `I need: ${r.name} (${cost(r).replace('From', 'from')}).` : 'I need help choosing what to build.',
    ...(fMore.value.trim() ? ['', fMore.value.trim()] : []),
  ].join('\n');
  if (e.submitter?.dataset.via === 'mail') location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('New project: ' + fBiz.value.trim())}&body=${encodeURIComponent(text)}`;
  else window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
[fName, fBiz].forEach(f => f.addEventListener('input', () => { if (f.value.trim()) { f.removeAttribute('aria-invalid'); if (!$('[aria-invalid=true]', form)) err.hidden = true; } }));
