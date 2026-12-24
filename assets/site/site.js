import { createEarth } from './earth.js';
import { CITIES } from './cities.js';
import { dress, gently, hit, mail, owner, phone, quiet, settled, source, textsIn, word } from './live.js';
import { createMeet } from './meet.js';
import { createBorders, createWorld, loadShapes, outline } from './maps.js';
import { clockOf, COUNTRIES, countryName, greeting, locate, pricesFor, readContact, zone } from './places.js';
import { packOf, packSay } from './packs.js';
import { GROUPS, LANGS, MONTHLY, PAGE, PLANS, SAY, TRADES } from './words.js';

// Prices live in places.js, plan names and translations in words.js.
const WHATSAPP = '918054100076';
const EMAIL = 'hello@mantejtech.com';
const SPARE = 'hustlesmith.co@gmail.com'; // where the form goes when our own server is down: FormSubmit already knows this inbox

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = { get(k) { try { return localStorage.getItem('mt.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mt.' + k, v); } catch { /* private window */ } } };
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 900px)');
root.classList.add('js');

/* ---------- language ---------- */
let meeting = null, lang = LANGS[store.get('lang')] ? store.get('lang') : 'en';
const fill = (s, v = {}) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');
const say = (k, v) => fill(SAY[lang][k] ?? SAY.en[k], v);
const say2 = k => SAY[lang][k] ?? SAY.en[k]; // lists
const put = (n, text) => { n.textContent = text; n.lang = lang; return n; };
const plan = i => PLANS[lang][i], needIndex = v => (v ? GROUPS[v.split(':')[0]][+v.split(':')[1]] : null);
const FONTS = { hi: 'Baloo+2:wght@700;800&family=Mukta:wght@400;600', pa: 'Baloo+Paaji+2:wght@700;800&family=Mukta+Mahee:wght@400;600' };
$$('[data-t]').forEach(n => { n.en = n.textContent; });

/* ---------- where the visitor is, and prices there ---------- */
let place = { code: 'IN', ...COUNTRIES.IN, guess: true }, prices = pricesFor('IN'), city = null, need = '', tab = 'web', tier = 1, tierMax = 1;
const cost = i => say(MONTHLY.has(i) ? 'month' : 'once', { p: prices.show(i) });
const moneyName = () => { if (lang === 'pa') return prices.money === 'INR' ? 'ਰੁਪਏ' : prices.sign; try { return new Intl.NumberFormat([lang, 'en'], { style: 'currency', currency: prices.money, currencyDisplay: 'name' }).formatToParts(2).find(x => x.type === 'currency').value; } catch { return prices.money; } };
const THE = new Set(['US', 'GB', 'AE', 'PH', 'NL', 'BS', 'GM', 'MV', 'CF', 'DO', 'KM', 'SC']);
const inLand = () => (lang === 'en' && THE.has(place.code) ? 'the ' : '') + countryName(place.code, lang);
const lands = $$('[data-land]'), SHORT = { US: 'USA', GB: 'UK', AE: 'UAE' };
lands.forEach(s => s.addEventListener('change', () => { store.set('land', s.value); setPlace({ code: s.value }, s); }));

function fillLands(some = lands) {
  const order = new Intl.Collator(lang), list = Object.keys(COUNTRIES).map(c => [c, countryName(c, lang)]).sort((a, b) => order.compare(a[1], b[1]));
  some.forEach(s => {
    const signs = !!s.closest('.land');
    s.replaceChildren(...list.map(([c, n]) => el('option', { value: c, textContent: signs ? `${pricesFor(c).sign} ${SHORT[c] || n}` : n })));
    s.value = place.code; s.lang = lang;
  });
}
function setPlace(p, pressed) {
  const old = place.city; place = { ...COUNTRIES[p.code], ...p };
  if (place.lat == null || place.lon == null) { place.lat = COUNTRIES[p.code].lat; place.lon = COUNTRIES[p.code].lon; }
  prices = pricesFor(place.code);
  if (!fCity.value || fCity.value === old) fCity.value = place.city || '';
  drawn = 0; plotFlight(); lands.forEach(s => { s.value = place.code; });
  if (pressed) gently(pressed, [...rewrite(), [null, findCity], [$('#world'), showLand]]); else { words(); findCity(); showLand(); }
}
const TEXTS = textsIn('[data-t], [data-say], [data-price]');
const write = n => { const { t, say: s, price } = n.dataset; put(n, t ? word(t, lang) ?? PAGE[lang]?.[t] ?? n.en : s ? say(s) : say(MONTHLY.has(+price) ? 'month' : 'from', { p: prices.show(+price) })); };
const rewrite = () => [...TEXTS.map(([box, list]) => [box, () => list.forEach(write)]), [$('#fly'), odds], [$('#rates'), () => drawRates(tab, tier, true)], [$('#order'), () => { showNeed(); label(); }], [$('#try'), tryOut], [$('#world'), clocks], [$('#talk'), () => meeting?.draw()]];
const words = () => rewrite().forEach(([, work]) => work());
function odds() {
  dress(lang, { phone: WHATSAPP, mail: EMAIL });
  put($('#heroRate'), say('from', { p: prices.show(0) }));
  $$('.dial').forEach(n => { n.textContent = '+' + place.dial; });
  $$('.contact').forEach(c => hint(c)); requestAnimationFrame(fitHero);
  $$('.langs button').forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
  put($('#helloHi'), greeting(place)); $('#helloHi').lang = 'en';
  put($('#helloSpot'), say('spot', { c: [place.city, inLand()].filter(Boolean).join(', '), m: moneyName() }));
  put($('#loadSay'), say('finding')); put($('b', helloPin), place.city ? say('here') : countryName(place.code, lang));
  put($('b', here), place.city ? say('here') : countryName(place.code, lang));
  put($('#films'), say(filmsOff ? 'play' : 'pause'));
  $('#sName').placeholder = say('bizHold'); hook(0, true);
}
function setLang(l, pressed) {
  lang = l; store.set('lang', l);
  if (FONTS[l] && !$(`#font-${l}`)) document.head.append(el('link', { id: 'font-' + l, rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${FONTS[l]}&display=swap` }));
  if (!pressed) { fillLands(); words(); return; }
  $$('.langs button').forEach(b => b.setAttribute('aria-pressed', b.lang === l)); gently(pressed, [...rewrite(), [$('#world'), strip], ...lands.map(s => [s, () => fillLands([s])])]);
}
$$('.langs').forEach(g => g.append(...Object.entries(LANGS).map(([l, n]) => { const b = el('button', { type: 'button', textContent: n, lang: l }); b.addEventListener('click', () => setLang(l, b)); return b; })));

/* ---------- stars ---------- */
const stars = $('#stars');
function drawStars() {
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(stars.clientHeight * d), c = stars.getContext('2d');
  if (stars.width === w && stars.height === h) return; // a phone hiding its address bar is not a new size
  stars.width = w; stars.height = h;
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
if (!earth) root.classList.add('no-earth');
const borders = earth && createBorders($('#borders'), earth); loadShapes().catch(e => console.warn('Maps could not load', e));
let drawn = 0, gleam = [0, 0, 0];
// country borders on the Earth fade towards these strengths: every country, the visitor's, India
function glow(world, mine, india) {
  if (!borders) return;
  const a = earth.cur.alpha * earth.ready; [world, mine, india].forEach((v, i) => { gleam[i] += (v - gleam[i]) * (reduce ? 1 : .07); });
  if (gleam[1] > .1 && drawn < 1) drawn = reduce ? 1 : Math.min(1, drawn + .011);
  borders.draw(gleam[0] * a, [[place.code, gleam[1] * a, 1 - (1 - drawn) ** 2], ...(place.code === 'IN' ? [] : [['IN', gleam[2] * a, 1]])]);
}
const ready = earth ? Promise.race([new Promise(r => earth.onReady(r)), wait(3500)]) : wait(300);

// Above the visitor first, down to them, then over to Punjab. "sun" is how far east of the camera the sun stands.
let FLIGHT = [], heroPitch = 27.7;
function plotFlight() {
  const lat = clamp(place.lat, -46, 60), lon = place.lon, to = lon + ((75.6 - lon + 540) % 360 - 180);
  const near = { lat, lon, d: 1.36, pitch: 4, fov: 40, sun: 116, sunLat: 0, cloud: .55 };
  const punjab = { lat: 28.6, lon: to, d: 1.105, pitch: 32, fov: 42, sun: 146, sunLat: -8, cloud: 0 };
  const far = Math.abs(to - lon) > 35 || Math.abs(lat - 28.6) > 30;
  FLIGHT = [
    { at: 0, lat: lat - 19, lon, d: 2.08, pitch: heroPitch, fov: 34, sun: 95, sunLat: 6, cloud: 1 },
    { at: .27, lat: lat - 8, lon, d: 1.55, pitch: 10, fov: 40, sun: 105, sunLat: 4, cloud: .9 },
    { at: .42, ...near }, { at: .53, ...near, d: 1.34 },
    ...(far ? [{ at: .66, lat: (lat + 28.6) / 2, lon: (lon + to) / 2, d: 1.8, pitch: 8, fov: 40, sun: 128, sunLat: -3, cloud: .9 }] : []),
    { at: .82, ...punjab }, { at: 1, ...punjab, lat: 29, d: 1.092, sun: 148 },
  ];
}
function flight(p) {
  let i = 0; while (i < FLIGHT.length - 2 && p > FLIGHT[i + 1].at) i++;
  const a = FLIGHT[i], b = FLIGHT[i + 1], t = smooth(a.at, b.at, p), o = {};
  for (const k in a) if (k !== 'at') o[k] = k === 'd' ? 1 + Math.exp(Math.log(a.d - 1) * (1 - t) + Math.log(b.d - 1) * t) : a[k] + (b[k] - a[k]) * t;
  o.sunLon = o.lon + o.sun; delete o.sun; return o;
}
const land = $('#land');
// sit the horizon behind the headline on any screen shape
function fitHero() {
  const t = $('.t-big'), H = $('#earth').clientHeight, W = innerWidth, s = small.matches, d = 2.08 + (s ? .25 : 0);
  const y = t.offsetTop + t.offsetHeight * (s ? .93 : .73), ty = Math.tan(17 * Math.PI / 180) * (W >= H ? 1 : Math.min(1.75, H / W * .8));
  heroPitch = (Math.asin(1 / d) - Math.atan((1 - 2 * y / H) * ty)) * 180 / Math.PI; plotFlight();
  const last = $('span:last-of-type', t) || t; land.style.setProperty('--at', Math.min(t.offsetTop + last.offsetTop + last.offsetHeight * .5, $('#intro').offsetTop - land.offsetHeight / 2 - 8).toFixed(0) + 'px'); // on phones the kilometres sit beside the last word
}
fitHero(); addEventListener('resize', fitHero); document.fonts?.ready.then(fitHero); addEventListener('load', fitHero);
// the real sun, right now
function sunNow() {
  const d = new Date(), day = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
  return { sunLon: 180 - (day % 1) * 360, sunLat: 23.44 * Math.sin(2 * Math.PI * (day - 80) / 365) };
}

const secs = { fly: $('#top'), rates: $('#rates'), order: $('#order') };
const title = $('#title'), intro = $('#intro'), lineA = $('#lineA'), found = $('#found'), pins = $('#pins'), pinSvg = $('svg', pins);
const pinList = $$('a', pins).map(a => ({ a, at: a.dataset.at.split(',').map(Number), to: a.dataset.to.split(',').map(Number), m: a.dataset.m.split(',').map(Number) }));
const altB = $('#alt'), altHint = $('#altHint'), look = { x: 0, y: 0 }; let lastKm = 0;
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { look.x = e.clientX / innerWidth * 2 - 1; look.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
const drop = $('#drop'), here = $('#here'), helloPin = $('#helloPin'), shops = $('#shops'), shopsFilm = $('#shopsFilm'), shopWord = $('#shopWord');
const WORDS = ['fruit', 'haircuts', 'flowers', 'clothes', 'in bulk'];
// The opening: fall towards the Earth, then keep coming down slowly for as long as nobody scrolls
let fell = 0, from = 6.5; // Earth widths above the ground at the start
function fall(now, aim, p) {
  if (reduce) return; if (scene === 'hello') from = 0; if (!fell && root.classList.contains('lit')) fell = now; // after the welcome screen the camera is already close
  const base = aim.d, t = fell ? clamp((now - fell) / 3600) : 0, k = 1 - (1 - t) ** 3, still = 1 - smooth(0, .2, p);
  if (from && t < 1) aim.d = 1 + Math.exp(Math.log(from) * (1 - k) + Math.log(base - 1) * k);
  if (fell) aim.d -= .4 * (1 - Math.exp(-Math.max(0, now - fell - (from ? 2400 : 1500)) / 26000)); aim.d = base + (aim.d - base) * still;
  aim.pitch += (Math.asin(1 / aim.d) - Math.asin(1 / base)) * 180 / Math.PI * still; // the horizon stays behind the headline
}
// one tap flies all the way down; any touch, wheel or key gives the page back
let landing = 0;
land.addEventListener('click', () => {
  const a = scrollY, b = secs.fly.offsetTop + (secs.fly.offsetHeight - innerHeight) * .93; if (reduce) return scrollTo({ top: b, behavior: 'instant' });
  const go = landing = performance.now(), T = 9500 * Math.max(.35, (b - a) / b), stop = () => { landing = 0; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, stop, { once: true, passive: true }));
  const step = now => { if (landing !== go) return; const t = clamp((now - go) / T); scrollTo({ top: a + (b - a) * (t < .12 ? t * t / .24 / .88 : t > .88 ? 1 - (1 - t) ** 2 / .24 / .88 : (t - .06) / .88), behavior: 'instant' }); if (t < 1) requestAnimationFrame(step); else landing = 0; };
  requestAnimationFrame(step);
});

let scene = '', ordering = false, greet = 0, gentle = 0, wordAt = 0;

function show(node, v) { node.style.opacity = v.toFixed(3); node.style.visibility = v > .02 ? 'visible' : 'hidden'; }
// a pin lands only once the Earth has arrived under it
function plant(node, lat, lon, d, top = 0, ok = true) {
  const s = ok && earth && earth.project(lat, lon);
  const off = earth ? Math.abs((earth.cur.lon - lon + 540) % 360 - 180) + Math.abs(earth.cur.lat - lat) + Math.abs(earth.cur.d - d) * 8 : 99;
  if (s && s.seen && (off < 7 || !node.hidden)) { node.hidden = false; node.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y - top).toFixed(1)}px)`; } else node.hidden = true;
}
function placePins(v) {
  show(pins, v);
  if (v < .02 || !earth) return;
  let svg = ''; const floor = small.matches ? found.offsetTop + found.firstElementChild.offsetTop - 38 : Infinity; // on phones the names stay above the heading
  pinList.forEach(p => {
    const s = earth.project(...p.at); if (!s) return;
    const [ox, oy] = small.matches ? p.m : p.to, g = smooth(.1, 1, v), w = p.a.offsetWidth;
    const x = clamp(s.x + ox * g, 12 + w / 2, innerWidth - 12 - w / 2), y = Math.min(s.y + oy * g, floor - Math.max(0, -oy - 70));
    p.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    svg += `<path d="M${s.x.toFixed(1)} ${s.y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="6"/>`;
  });
  pinSvg.innerHTML = svg;
}
function tick(now) {
  const H = innerHeight, s = small.matches, vis = {};
  if (greet) {
    if (!earth) return;
    const aim = greet === 1
      ? { lat: 14, lon: reduce ? 78 : 78 - now / 45 % 360, d: 2.7, y: s ? -.3 : -.62, x: 0, cloud: 1 }
      : { lat: place.lat, lon: place.lon, d: 1.72, y: s ? .56 : 0, x: s ? 0 : .52, cloud: .45 };
    earth.set({ ...aim, pitch: 0, fov: 36, alpha: 1, ...sunNow() }, reduce || !scene); scene = 'hello'; earth.pace(greet === 1 ? 4 : 1.9);
    plant(helloPin, place.lat, place.lon, 1.72, 0, greet === 2); glow(greet === 1 ? .42 : .2, greet === 2 ? 1 : 0, 0);
    return;
  }
  let best = '', most = 0;
  for (const k in secs) {
    const r = secs[k].getBoundingClientRect(), v = Math.min(H, r.bottom) - Math.max(0, r.top);
    vis[k] = r; if (v > most) { most = v; best = k; }
  }
  const sr = shops.getBoundingClientRect();
  if (sr.top < H && sr.bottom > 0) {
    const k = reduce ? 1 : smooth(H * .85, 0, sr.top);
    shops.firstElementChild.style.clipPath = k > .995 ? 'none' : `inset(${((1 - k) * 16).toFixed(2)}% ${((1 - k) * 12).toFixed(2)}% round ${((1 - k) * 60).toFixed(0)}px)`;
    const w = Math.min(4, Math.floor(shopsFilm.currentTime / 2.6));
    if (w !== wordAt) { wordAt = w; shopWord.textContent = WORDS[w]; if (!reduce) shopWord.animate([{ opacity: 0, transform: 'translateY(.35em)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); }
  }
  const busy = best === 'order' && most > H * .3; if (busy !== ordering) root.classList.toggle('ordering', ordering = busy);
  const p = clamp(-vis.fly.top / Math.max(1, vis.fly.height - H));
  if (best === 'fly') {
    root.classList.toggle('flying', p > .004);
    const out = 1 - smooth(.015, .12, p);
    title.style.opacity = out; title.style.transform = `translateY(${(-p * 90).toFixed(2)}vh)`;
    title.style.visibility = out > .01 ? '' : 'hidden';
    if (p > .004 && !(p < .1 && intro.contains(document.activeElement))) show(intro, 1 - smooth(.01, .08, p)); else intro.removeAttribute('style'); // stays while someone is typing in it
    show(lineA, smooth(.24, .32, p) * (1 - smooth(.52, .58, p)));
    show(found, smooth(.82, .88, p)); placePins(smooth(.79, .89, p));
  } else { title.style.visibility = 'hidden'; }
  if (!earth) return;
  let aim = null;
  if (best === 'fly') {
    aim = flight(reduce ? (p < .16 ? 0 : p < .66 ? .47 : 1) : p); aim.x = s ? 0 : .34 * smooth(.3, .4, p) * (1 - smooth(.52, .62, p)); aim.y = s ? .16 * smooth(.62, .85, p) : 0;
    if (s) aim.d += .25 * (1 - smooth(0, .3, p)); fall(now, aim, p);
    if (!reduce) { const w = 1 - smooth(0, .4, p); aim.lon += (Math.sin(now / 9000) * 1.6 - look.x * 3) * w; aim.lat += look.y * 1.6 * w; }
    const km = Math.round((earth.cur.d - 1) * 637.1) * 10; if (scene && km !== lastKm) { lastKm = km; altB.textContent = km.toLocaleString('en-US'); }
    altHint.style.opacity = 1 - smooth(.55, .7, p); land.disabled = p > .6;
    if (s) { land.classList.toggle('low', p > .1); land.style.opacity = p > .1 ? smooth(.1, .15, p) * (1 - smooth(.7, .78, p)) : 1 - smooth(.03, .09, p); } else land.style.opacity = '';
    aim.alpha = 1; earth.pace(now < gentle ? 1.7 : 5);
  } else if (best === 'rates') {
    const k = tierMax ? tier / tierMax : 0;
    aim = { lat: 16 - k * 10, lon: place.lon - 12 + k * 14 + (reduce ? 0 : Math.sin(now / 12000) * 2), d: 1 + .13 * Math.pow(17, k), pitch: 58 * (1 - k) ** 1.1, fov: 44, sunLat: 20, cloud: .25 + k * .75, alpha: s ? .55 : .92, x: s ? 0 : .30 * k, y: s ? -.1 : -.22 * k };
    aim.lat += clamp(place.lat, -46, 56) - 22; aim.sunLon = aim.lon + 130 - k * 20; earth.pace(1.9);
  } else if (best === 'order') {
    aim = city ? { lat: city[1] - (s ? 0 : 1.5), lon: city[2], d: s ? 1.62 : 1.5, pitch: 3, fov: 38, cloud: .3 } : { lat: clamp(place.lat, -40, 50) - 6, lon: place.lon + (reduce ? 0 : Math.sin(now / 11000) * 12), d: 2.3, pitch: 0, fov: 42, cloud: .9 };
    aim.sunLat = 12; aim.sunLon = aim.lon + (city ? 112 : 104); aim.alpha = 1; aim.x = s ? 0 : .56; aim.y = s ? .66 : .02;
    if (s && vis.order.top < 0) earth.cur.y = aim.y -= vis.order.top / H * 2; // on phones the Earth scrolls away with the form
    earth.pace(city ? 2.8 : 1.7);
  }
  if (aim) { earth.set(aim, reduce || !scene || (scene !== best && scene !== 'hello' && !s && most < H * .25)); scene = best; } else { scene = ''; earth.goal.alpha = 0; }
  plant(here, place.lat, place.lon, 1.36, 0, best === 'fly' && p > .34 && p < .57);
  plant(drop, city?.[1], city?.[2], 1.5, vis.order.top, best === 'order' && !!city && step > 1);
  const home = place.code === 'IN';
  if (best === 'fly') glow(.13 * smooth(.2, .4, p) * (1 - smooth(.66, .8, p)), home ? .5 + .5 * smooth(.2, .36, p) * (1 - smooth(.6, .85, p)) : .5 + .5 * smooth(.2, .36, p) - smooth(.6, .76, p), smooth(.68, .84, p) * .7);
  else glow(best === 'order' ? .12 : 0, best === 'rates' ? .8 : best === 'order' ? .7 : 0, 0);
}

/* ---------- background films: load when near, play in view, lighter files on phones ---------- */
const films = $$('.film'), calm = reduce || navigator.connection?.saveData; let filmsOff = false;
const playFilm = v => { if (v.src && !filmsOff) v.play().catch(() => {}); };
films.forEach(v => { v.muted = true; });
const near = new IntersectionObserver((es, o) => es.forEach(({ target: v, isIntersecting }) => {
  if (!isIntersecting) return; o.unobserve(v);
  const file = `assets/film/${v.dataset.film}${small.matches ? '-m' : ''}`;
  v.poster = file + '.webp'; if (!calm) { v.src = file + '.mp4'; if (v.inView) playFilm(v); }
}), { rootMargin: '80% 0px' });
const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { v.inView = isIntersecting; isIntersecting ? playFilm(v) : v.pause(); }), { threshold: .02 });
films.forEach(v => { near.observe(v); seen.observe(v); });
$('#films').addEventListener('click', e => {
  filmsOff = !filmsOff; films.forEach(v => { if (filmsOff) v.pause(); else if (v.inView) playFilm(v); });
  document.documentElement.classList.toggle('held', filmsOff); e.currentTarget.setAttribute('aria-pressed', filmsOff); put(e.currentTarget, say(filmsOff ? 'play' : 'pause'));
});
if (calm) $('#films').hidden = true;

/* ---------- services: the panel you point at opens up ---------- */
const panels = $$('.panel');
const openPanel = p => panels.forEach(q => q.classList.toggle('on', q === p));
panels.forEach(p => { p.addEventListener('pointerenter', () => openPanel(p)); p.addEventListener('focus', () => openPanel(p)); });
openPanel(panels[0]);
// the smaller jobs under it: each one opens its own bill
$$('[data-pack]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const [g, i] = a.dataset.pack.split(':'); drawRates(g, +i, true); (small.matches ? $('.pk[aria-pressed=true]') : $('#rates')).scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }));
new IntersectionObserver(([e]) => e.target.classList.toggle('go', e.isIntersecting), { threshold: .15 }).observe($('.town')); // the little town on the Google Maps panel moves only while it is on screen

/* ---------- client screens: play in view, turn to face you as they arrive ---------- */
const watch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause();
}), { threshold: .25 });
$$('.screen video').forEach(v => { if (reduce) v.controls = true; watch.observe(v); });
// phones: a video far off the screen gives its memory back, and shows its picture until it is near again
if (small.matches) {
  const far = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting || !v.src || v.controls) return;
    v.removeAttribute('src'); v.load(); if (v.dataset.film) near.observe(v);
  }), { rootMargin: '220% 0px' });
  [...films, ...$$('.screen video')].forEach(v => far.observe(v));
}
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

/* ---------- type your name, see your website ---------- */
const trySec = $('#try'), tName = $('#tName'), tBuy = $('#tBuy'), ding = $('#ding');
function tryOut() {
  const t = TRADES[lang][trySec.dataset.trade], city = place.city || inLand(), name = tName.value.trim();
  $$('[data-biz]').forEach(n => { put(n, name || say('yours')); if (name) n.lang = ''; });
  put($('#tLine'), t[1]); put(tBuy, t[2]); put($('#inBuy'), t[2]); put($('#tCity'), say('at', { c: city }));
  $$('.trades button', trySec).forEach(b => put($('span', b), TRADES[lang][b.dataset.trade][0]));
}
$$('.trades button', trySec).forEach(b => b.addEventListener('click', () => {
  const k = trySec.dataset.trade = b.dataset.trade, pic = $('#tPic');
  $$('.trades button', trySec).forEach(x => x.setAttribute('aria-pressed', x === b));
  pic.hidden = k === 'other'; if (k !== 'other') pic.src = `assets/site/trade/${k}.webp`; tryOut();
}));
tName.addEventListener('input', () => { tryOut(); trySec.classList.toggle('typed', !!tName.value.trim()); hit('try'); });
tBuy.addEventListener('click', () => {
  ding.replaceChildren(put(el('b'), say('ding', { o: TRADES[lang][trySec.dataset.trade][3], b: tName.value.trim() || say('yours') })), put(el('span'), say('now')));
  if (!reduce) ding.animate([{ transform: 'translateY(-60px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
  ding.classList.add('on'); clearTimeout(ding.t); ding.t = setTimeout(() => ding.classList.remove('on'), 5200);
});
$('#tGo').addEventListener('click', () => { if (tName.value.trim()) fBiz.value = tName.value.trim(); want(trySec.dataset.trade === 'fruit' || trySec.dataset.trade === 'clothes' ? 'web:3' : 'web:0'); label(); });

/* ---------- the first screen: a changing word, and a name box that opens the example ---------- */
let hooked = 0;
function hook(i, still) {
  const b = $('#hookWord'), list = say2('hooks'); hooked = i % list.length; put(b, list[hooked]);
  if (!still) b.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
}
if (!reduce) setInterval(() => { if (!document.hidden && !greet && scrollY < innerHeight / 3) hook(hooked + 1); }, 2300);
let show1 = false;
$('#start').addEventListener('submit', e => {
  e.preventDefault(); const box = $('#sName'), v = box.value.trim(); box.blur();
  if (trySec.hidden) { if (v) fBiz.value = v; label(); $('#order').scrollIntoView(); return; } // the owner can switch the example off
  if (v) { tName.value = v; tName.dispatchEvent(new Event('input')); show1 = true; }
  trySec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); if (!v) tName.focus({ preventScroll: true });
});
new IntersectionObserver(([e]) => { if (e.isIntersecting && show1) { show1 = false; setTimeout(() => tBuy.click(), 1300); } }, { threshold: .6 }).observe($('.phone', trySec)); // their first example order

/* ---------- the nine jobs under a website light up one by one ---------- */
const inside = $('#inside'), bands = $$('.band', inside); let lit = 0, held = reduce, turning = 0;
const light = i => { lit = i; bands.forEach((b, k) => b.classList.toggle('on', reduce || k === i)); };
bands.forEach((b, i) => { b.addEventListener('click', () => { held = true; light(i); }); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; light(i); } }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { held = true; light(i); } }); });
$('.bands').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') held = reduce; });
new IntersectionObserver(([e]) => { clearInterval(turning); if (!e.isIntersecting) return; inside.classList.add('in'); turning = setInterval(() => { if (!held && !document.hidden) light((lit + 1) % bands.length); }, 2400); }, { threshold: .12 }).observe($('.bands'));
light(0);

/* ---------- the world map ---------- */
const PUNJAB = [31.224, 75.77], atlas = $('#atlas'), maps = $('#maps'), wMe = $('#wMe'), wTip = $('#wTip'), wWhole = $('#wWhole');
const SHOWN = ['IN', 'US', 'GB', 'CA', 'AU', 'AE', 'DE', 'FR', 'IT', 'NZ', 'SG', 'SA', 'ZA', 'NG', 'KE', 'PK', 'BD', 'NP', 'JP', 'BR'];
const choose1 = code => { if (!COUNTRIES[code]) return; store.set('land', code); atlasView.whole(false); wWhole.setAttribute('aria-pressed', false); setPlace({ code }, maps); };
const atlasView = createWorld(atlas, {
  home: PUNJAB, calm: reduce, onPick: choose1,
  onHover(code, e) { wTip.hidden = !COUNTRIES[code]; if (!wTip.hidden) { const r = atlas.getBoundingClientRect(); put(wTip, countryName(code, lang)); wTip.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; } },
});
wTip.hidden = true;
atlas.free = (W, H) => { if (small.matches) return [12, 12, W - 24, H - 24]; const h = $('.world-head').getBoundingClientRect(), a = atlas.getBoundingClientRect(), l = h.right - a.left + 40; return [l, 96, W - l - 40, maps.getBoundingClientRect().top - a.top - 120]; };
atlas.pins = me => { wMe.style.transform = `translate(${me[0].toFixed(1)}px,${me[1].toFixed(1)}px)`; };
wWhole.addEventListener('click', () => { atlasView.whole(!atlasView.wide); wWhole.setAttribute('aria-pressed', atlasView.wide); });
function clocks() {
  const f = z => new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang + '-IN', { hour: 'numeric', minute: '2-digit', hour12: lang === 'en', timeZone: z }).format(new Date());
  const t = f(clockOf(place.code)), m = f('Asia/Kolkata'); put($('#wTime'), t === m ? say('same', { t }) : say('clock', { t, m }));
  put($('#wName'), countryName(place.code, lang));
}
setInterval(clocks, 15000);
function showLand() {
  atlasView.pick(place.code, place.city ? [place.lat, place.lon] : [COUNTRIES[place.code].lat, COUNTRIES[place.code].lon]); strip();
}
function strip() { // the row of country maps
  loadShapes().then(sh => {
    const code = place.code; if (sh[code]) $('#tMap path').setAttribute('d', outline(code));
    const list = SHOWN.includes(code) || !sh[code] ? SHOWN : [code, ...SHOWN];
    if (maps.dataset.is !== list.join() + lang) {
      maps.dataset.is = list.join() + lang;
      maps.replaceChildren(...list.map(k => {
        const b = el('button', { type: 'button' }); b.dataset.code = k;
        b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${outline(k)}"/></svg>`; b.append(put(el('span'), lang === 'en' && SHORT[k] || countryName(k, lang)));
        b.addEventListener('click', () => choose1(k)); return b;
      }));
    }
    $$('button', maps).forEach(b => { const on = b.dataset.code === code; b.setAttribute('aria-pressed', on); if (on) maps.scrollTo({ left: b.offsetLeft - maps.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); });
  }).catch(() => { maps.hidden = true; });
}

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

/* ---------- packages: pick one and its whole bill prints ---------- */
const packList = $('#packList'), pack = $('#pack'), packBody = $('#packBody'), foot = $('#packFoot'), askForm = $('#askForm'), askDone = $('#askDone'), voices = window.speechSynthesis;
const pk = (k, v) => packSay(lang, k, v), icon = i => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + i); s.append(u); return s; };
let packed = -1, counting = 0;
function drawRates(t, first, still) {
  const list = GROUPS[t]; tab = t; tierMax = list.length - 1;
  $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t));
  packList.replaceChildren(...list.map((n, i) => {
    const p = packOf(n, lang, prices), b = el('button', { type: 'button', className: 'pk', lang }, el('span', {}, el('b', { textContent: p.name }), el('small', { textContent: p.who }), ...(p.first ? [el('i', { textContent: pk('tag') })] : [])), el('strong', { textContent: prices.show(n) + (MONTHLY.has(n) ? say('mo') : '') }));
    b.addEventListener('click', () => choose(i)); return b;
  }));
  choose(first, still);
}
function choose(i, still) {
  const n = GROUPS[tab][i], p = packOf(n, lang, prices), rows = $$('.pk', packList), row = rows[i], was = still ? 0 : row.getBoundingClientRect().top, link = `${tab}:${i}`; tier = i;
  rows.forEach(b => b.setAttribute('aria-pressed', b === row));
  if (n !== packed) { packed = n; askForm.hidden = askDone.hidden = true; }
  voices?.cancel(); let d = 0; const late = x => { x.style.setProperty('--d', (d += 45) + 'ms'); return x; };
  const lines = (kind, title, list) => el('section', { className: 'due ' + kind }, late(el('h4', { textContent: title })), el('dl', {}, ...list.map(([k, v]) => late(el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))))));
  const split = el('div', { className: 'split' }, el('i'), el('i')); split.style.setProperty('--a', (p.share * 100).toFixed(1) + '%'); split.ariaHidden = 'true';
  const go = el('a', { className: 'btn hot big', href: '#order', textContent: say('choose') }), send = el('button', { type: 'button', className: 'btn outline big', textContent: pk('send') });
  go.addEventListener('click', () => want(link));
  send.addEventListener('click', () => { askForm.hidden = false; askDone.hidden = true; if (!contactReady()) $('input', askForm).focus(); else $('[type=submit]', askForm).focus(); });
  packBody.lang = lang;
  packBody.replaceChildren(
    el('div', { className: 'pack-top' }, el('h3', { id: 'packName', textContent: p.name }), el('p', { textContent: cost(n) })),
    el('h4', { textContent: pk('get') }), el('ul', { className: 'gets' }, ...p.gets.map(g => late(el('li', { textContent: g })))),
    lines('mine', pk('me'), p.mine), lines('theirs', pk('them'), p.theirs), ...(p.share < 1 ? [split] : []),
    el('p', { className: 'pack-sum' }, el('span', { textContent: pk('start') }), el('b', { textContent: p.start })),
    ...(p.later ? [el('p', { className: 'pack-later', textContent: `${pk('later')}: ${p.later}` })] : []),
    el('div', { className: 'row' }, go, send));
  const hear = el('button', { type: 'button', id: 'hear' }, icon('i-say'), el('span', { textContent: pk('listen') })), tellOn = el('button', { type: 'button' }, icon('i-share'), el('span', { textContent: pk('share') }));
  hear.hidden = !voiceFor(); hear.addEventListener('click', () => readOut(p, hear)); tellOn.addEventListener('click', () => share(p, link, $('span', tellOn)));
  const full = [0, 1, 2, 3, 4, 6, 10, 11, 12, 13, 14, 15, 16, 17, 18].includes(n); foot.lang = lang;
  foot.replaceChildren(el('div', {}, hear, tellOn, ...(full ? [el('a', { href: `what-you-pay-for.html?plan=${n}#bill`, textContent: pk('jobs') })] : [])), el('p', { textContent: pk('note') }));
  if (small.matches) row.after(pack); else $('#packSlot').append(pack); // on phones the bill opens right under the package you tapped
  if (still) return;
  if (small.matches) scrollBy({ top: row.getBoundingClientRect().top - was, behavior: 'instant' });
  print(p);
}
// the bill prints line by line and the total counts up
function print(p) {
  if (reduce) return;
  pack.classList.remove('run'); void pack.offsetWidth; pack.classList.add('run');
  const b = $('.pack-sum b', packBody), found = p.start.match(/\d[\d,]*/); if (!found) return;
  const all = +found[0].replace(/,/g, ''), t0 = performance.now(), me = ++counting, like = found[0].match(/,\d\d,/) || ['INR', 'NPR'].includes(prices.money) ? 'en-IN' : 'en-US';
  const step1 = now => { if (me !== counting || !b.isConnected) return; const k = 1 - (1 - clamp((now - t0 - 260) / 900)) ** 3; b.textContent = k < 1 ? p.start.replace(found[0], Math.round(all * k).toLocaleString(like)) : p.start; if (k < 1) requestAnimationFrame(step1); };
  requestAnimationFrame(step1);
}
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); print(packOf(GROUPS[tab][tier], lang, prices)); } }, { rootMargin: '0px 0px -25% 0px' }).observe(pack);
small.addEventListener('change', () => drawRates(tab, tier, true));
$$('.tabs button').forEach(b => b.addEventListener('click', () => drawRates(b.dataset.tab, b.dataset.tab === 'web' ? 1 : 0)));
// reads the bill aloud, for owners who would rather listen. Shown only when the phone has a voice for the language.
function voiceFor() { const all = voices?.getVoices() || [], tag = v => v.lang.replace('_', '-').toLowerCase(); return all.find(v => tag(v) === `${lang}-${place.code}`.toLowerCase()) || all.find(v => tag(v).startsWith(lang + '-')); }
voices?.addEventListener?.('voiceschanged', () => { const b = $('#hear'); if (b) b.hidden = !voiceFor(); });
function readOut(p, b) {
  const text = $('span', b); if (voices.speaking) { voices.cancel(); return; }
  const said = [p.name, p.who, pk('get'), ...p.gets, pk('me'), ...p.mine.map(x => x.join(', ')), pk('them'), ...p.theirs.map(x => x.filter(Boolean).join(', ')), `${pk('start')}, ${p.start}`, p.later && `${pk('later')}, ${p.later}`].filter(Boolean);
  text.textContent = pk('stop'); const end = () => { text.textContent = pk('listen'); };
  said.forEach((s, i) => { const u = new SpeechSynthesisUtterance(s); u.voice = voiceFor(); u.lang = u.voice.lang; u.rate = .95; if (i === said.length - 1) u.onend = end; u.onerror = end; voices.speak(u); });
}
async function share(p, link, text) {
  const url = `${location.origin}/?from=share&pack=${link}#rates`, words = `MantejTech: ${p.name}. ${pk('start')}: ${p.start}.`; hit('share');
  try { if (navigator.share) return await navigator.share({ title: 'MantejTech', text: words, url }); await navigator.clipboard.writeText(`${words} ${url}`); text.textContent = pk('copied'); setTimeout(() => { text.textContent = pk('share'); }, 2500); } catch { /* they closed it */ }
}
askForm.addEventListener('submit', async e => {
  e.preventDefault(); const who = contactOf($('#ac')); if (!who) return;
  await sendFrom(askForm, askDone, { kind: 'price', city: place.city || '', need: needText(packed), plan: packed, ...who });
  askForm.hidden = true; askDone.hidden = false; $('h2', askDone).focus({ preventScroll: true });
});
const needText = n => (n === null ? 'Help choosing' : `${PLANS.en[n][0]} (from ${prices.show(n)}${MONTHLY.has(n) ? ' a month' : ''})`);

/* ---------- one box for a WhatsApp number or an email ---------- */
let me = null; try { me = JSON.parse(store.get('me')); } catch { /* nothing kept */ }
const contactReady = () => !!(me?.phone || me?.email);
const mineFor = asMail => { const v = me?.[asMail ? 'email' : 'phone'] || ''; return !asMail && v.startsWith('+' + place.dial) ? v.slice(place.dial.length + 1) : v; };
// typed once, filled in everywhere after that. It stays on this device.
function remember(d) {
  me = { phone: d.phone || me?.phone, email: d.email || me?.email, name: d.name || me?.name, business: d.business || me?.business }; store.set('me', JSON.stringify(me)); knowMe();
}
function knowMe() {
  if (!me) return; const asMail = !me.phone && !!me.email;
  $$('.contact').forEach(c => { if (!$('input', c).value && asMail) { c.dataset.mode = 'email'; $$('[data-kind]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === 'email')); } hint(c); });
  if (!fName.value) fName.value = me.name || ''; if (!fBiz.value) { fBiz.value = me.business || ''; label(); }
}
function hint(c) {
  const mail = c.dataset.mode === 'email', i = $('input', c);
  if (me && (!i.value || i.value === c.mine) && document.activeElement !== i) i.value = c.mine = mineFor(mail);
  $('.dial', c).hidden = mail; i.type = mail ? 'email' : 'tel'; i.inputMode = mail ? 'email' : 'tel';
  i.autocomplete = mail ? 'email' : 'tel-national'; i.placeholder = mail ? 'name@example.com' : place.code === 'IN' ? '98765 43210' : '';
}
$$('.contact').forEach(c => {
  const i = $('input', c), err = $('.err', c);
  $$('[data-kind]', c).forEach(b => b.addEventListener('click', () => {
    if (c.dataset.mode !== b.dataset.kind) { c.dataset.mode = b.dataset.kind; i.value = ''; }
    $$('[data-kind]', c).forEach(x => x.setAttribute('aria-pressed', x === b)); err.hidden = true; i.removeAttribute('aria-invalid'); hint(c); i.focus();
  }));
  i.addEventListener('input', () => { if (!err.hidden && readContact(i.value, place.dial)) { err.hidden = true; i.removeAttribute('aria-invalid'); } });
});
function contactOf(c) {
  const i = $('input', c), got = readContact(i.value, place.dial), err = $('.err', c);
  err.hidden = !!got; i.toggleAttribute('aria-invalid', !got);
  if (!got) { i.setAttribute('aria-invalid', 'true'); put(err, say(c.dataset.mode === 'email' ? 'needMail' : 'needPhone')); i.focus(); }
  return got;
}

/* ---------- sending: my phone first, then email, then WhatsApp, so nothing gets lost ---------- */
const about = () => ({ lang, from: source, code: place.code, zone: zone(), country: countryName(place.code) });
async function deliver(d) {
  const body = { ...d, ...about(), clock: `${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} ${zone()}` };
  const post = (url, b) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(10000) });
  hit(d.kind === 'order' ? 'sent' : d.kind); let saved = false;
  try { const r = await post('/api/lead', body), j = await r.json(); saved = r.ok && j.ok; if (saved && j.alerted !== false) return true; } catch { /* next way */ }
  if (/^(www\.)?mantejtech\.com$|^mantej\.vercel\.app$/.test(location.hostname)) { // also when it was saved but no alert reached the phone
    try { const r = await post(`https://formsubmit.co/ajax/${mail(SPARE)}`, { ...body, _subject: `Website: ${d.kind === 'call' ? 'call me back' : d.business || 'new message'}`, _template: 'table', _captcha: 'false' }); if (r.ok && String((await r.json()).success) === 'true') return true; } catch { /* next way */ }
  }
  return saved;
}
const wa = text => `https://wa.me/${phone(WHATSAPP)}?text=${encodeURIComponent(text)}`;
function letter(d) {
  const lines = [d.name ? `Hi Mantej, I'm ${d.name}.` : 'Hi Mantej.'];
  if (d.business) lines.push(`My business: ${[d.business, d.city].filter(Boolean).join(', ')}`);
  if (d.need) lines.push(`I need: ${d.need}`);
  if (d.kind === 'call') lines.push(`Please call me back. Best time: ${d.when}.`);
  lines.push(`My contact: ${d.phone || d.email}`); if (d.note) lines.push('', d.note);
  return lines.join('\n');
}
async function sendFrom(form, box, d) {
  const b = $('[type=submit]:not([hidden])', form.querySelector('.step:not([hidden])') || form), was = b.textContent;
  b.disabled = true; put(b, say('sending'));
  const ok = await deliver(d); b.disabled = false; b.textContent = was; if (ok) remember(d);
  const [h, p, link] = [$('h2', box), $('.lead', box), $('.wa', box)];
  put(h, say(ok ? (d.kind === 'call' ? 'sentCall' : 'sent') : 'tap')); put(p, ok ? say('sentBody', { n: d.phone || d.email }) : say('tapBody'));
  put(link, say(ok ? 'voice' : 'openWa')); link.hidden = ok && d.kind !== 'order';
  quiet(link, wa(ok ? `Hi Mantej${d.name ? `, ${d.name} here` : ''}${d.name && d.business ? ' from ' + d.business : ''}. I just filled your form.` : letter(d)));
  return ok;
}

/* ---------- order form: one question at a time ---------- */
const form = $('#orderForm'), fBiz = $('#fBiz'), fCity = $('#fCity'), fName = $('#fName'), fNote = $('#fNote'), bizErr = $('#bizErr'), dots = $('#dots');
let step = 1;
$('#cities').append(...CITIES.map(c => el('option', { value: c[0] })));
function label() { put($('b', drop), fBiz.value.trim() || say('yours')); if (fBiz.value.trim()) $('b', drop).lang = ''; }
function findCity() {
  const q = fCity.value.trim().toLowerCase(), was = city;
  city = !q ? null : q === place.city?.toLowerCase() ? [place.city, place.lat, place.lon] : CITIES.find(c => c[0].toLowerCase() === q || (c[3] || []).includes(q)) || null;
  if (city?.[0] !== was?.[0]) drop.hidden = true; label();
}
fCity.addEventListener('input', findCity);
fBiz.addEventListener('input', () => { label(); if (fBiz.value.trim()) { bizErr.hidden = true; fBiz.removeAttribute('aria-invalid'); } });
function showNeed() {
  const n = needIndex(need);
  $$('.tile[data-need]').forEach(t => t.setAttribute('aria-pressed', !!need && t.dataset.need === need));
  put($('#picked'), n === null ? say('helpme') : say('chosen', { b: plan(n)[0], p: prices.show(n) + (MONTHLY.has(n) ? say('mo') : '') }));
}
function go(n, focus = true) {
  step = n; if (n > 1) hit('step' + n); $$('.step', form).forEach(s => { s.hidden = s.dataset.step !== String(n); });
  $$('i', dots).forEach((d, i) => d.classList.toggle('on', i < n)); dots.setAttribute('aria-label', `Step ${n} of 3`);
  if (!focus) return;
  const h = $('.step:not([hidden]) h2', form); h.focus({ preventScroll: true });
  if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start' });
}
function want(v, focus = false) { need = v; showNeed(); go(2, focus); }
$$('.tile[data-need]').forEach(t => t.addEventListener('click', () => want(t.dataset.need, true)));
panels.forEach(p => p.addEventListener('click', () => want(p.dataset.need)));
$$('[data-back]').forEach(b => b.addEventListener('click', () => go(step - 1)));
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (step === 2) {
    if (!fBiz.value.trim()) { put(bizErr, say('needBiz')); bizErr.hidden = false; fBiz.setAttribute('aria-invalid', 'true'); fBiz.focus(); return; }
    return go(3);
  }
  const who = step === 3 && contactOf($('#fc')); if (!who) return;
  const n = needIndex(need);
  await sendFrom(form, $('#orderDone'), { kind: 'order', name: fName.value.trim(), business: fBiz.value.trim(), city: fCity.value.trim(), need: needText(n), note: fNote.value.trim(), website: $('#fSite').value, plan: n, ...who });
  $$('.step', form).forEach(s => { s.hidden = s.id !== 'orderDone'; }); dots.hidden = $('#orCall').hidden = true; $('h2', $('#orderDone')).focus({ preventScroll: true });
});

/* ---------- call me back ---------- */
const call = $('#call'), callForm = $('#callForm'), callDone = $('#callDone');
$$('[data-call]').forEach(b => b.addEventListener('click', () => { callForm.hidden = false; callDone.hidden = true; call.showModal(); }));
$$('[data-shut]', call).forEach(b => b.addEventListener('click', () => call.close()));
call.addEventListener('click', e => { if (e.target === call) call.close(); });
callForm.addEventListener('submit', async e => {
  e.preventDefault(); const who = contactOf($('#cc')); if (!who) return;
  await sendFrom(callForm, callDone, { kind: 'call', name: $('#cName').value.trim(), when: callForm.elements.when.value, city: place.city || '', ...who });
  callForm.hidden = true; callDone.hidden = false; $('h2', callDone).focus();
});

/* ---------- book a meeting ---------- */
meeting = createMeet({ $, $$, el, put, say, contactOf, wa, quiet, hit, calm: reduce, lang: () => lang, place: () => place, body: about });

/* ---------- welcome, first visit only ---------- */
const hello = $('#hello'), helloForm = $('#helloForm'), helloDone = $('#helloDone');
let asked = '';
$('#helloSkip').addEventListener('click', () => hello.close());
const helloStep = two => { $('#helloA').hidden = two; $('#helloB').hidden = !two; helloForm.classList.toggle('asking', two); };
$$('[data-ask]', hello).forEach(b => b.addEventListener('click', () => {
  asked = b.dataset.ask; want(asked); put($('#helloAsk'), asked ? say('helloAsk', { b: $('b', b).textContent }) : say('helloAsk0')); helloStep(true); hello.scrollTop = 0; (small.matches ? $('h3', helloForm) : $('#hcIn')).focus();
}));
$('#helloBack').addEventListener('click', () => { helloStep(false); $(`[data-ask="${asked}"]`, hello).focus(); });
$('[data-shut]', hello).addEventListener('click', () => hello.close());
hello.addEventListener('close', () => {
  store.set('hello', '1'); greet = 0; helloPin.hidden = true; gentle = performance.now() + 2600; root.classList.remove('greet', 'met'); root.classList.add('lit');
});
helloForm.addEventListener('submit', async e => {
  e.preventDefault(); const who = contactOf($('#hc')); if (!who) return;
  await sendFrom(helloForm, helloDone, { kind: 'hello', city: place.city || '', need: needText(needIndex(asked)), plan: needIndex(asked), ...who });
  helloForm.hidden = true; helloDone.hidden = false; $('h2', helloDone).focus();
});
const saved = COUNTRIES[store.get('land')] ? store.get('land') : null;
const located = locate().then(p => (saved && p.code !== saved && !new URLSearchParams(location.search).has('country') ? { code: saved } : p));
async function welcome() {
  greet = 1; root.classList.add('greet'); hello.showModal();
  await Promise.all([ready, located, wait(reduce ? 0 : 1900)]);
  if (!hello.open) return;
  greet = 2; root.classList.add('met'); $('#helloHi').focus({ preventScroll: true });
}
if (FONTS[lang]) setLang(lang); else fillLands();
knowMe(); setPlace(saved ? { code: saved } : place);
const [shT, shN] = (new URLSearchParams(location.search).get('pack') || '').split(':'), shared = GROUPS[shT]?.[shN] != null; // a shared package opens on its own bill
if (shared) drawRates(shT, +shN, true);
const spot = !shared && performance.getEntriesByType('navigation')[0]?.type === 'navigate' && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (shared || spot) { // a link to one part of the page: hold that place for a moment while the page is still settling, until the visitor moves
  let moved = false; const keep = (n = 0) => { if (moved) return; (spot || (small.matches ? $('.pk[aria-pressed=true]') : $('#rates'))).scrollIntoView({ behavior: 'instant', block: 'start' }); if (n < 25) setTimeout(keep, 100, n + 1); };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { moved = true; }, { once: true, passive: true }));
  Promise.all([new Promise(ok => { if (document.readyState === 'complete') ok(); else addEventListener('load', ok, { once: true }); }), located]).then(() => keep());
}
located.then(setPlace);
go(1, false);
settled.then(changed => { if (changed) words(); });
async function begin() {
  if (!store.get('hello') && !shared && !location.hash && !new URLSearchParams(location.search).has('preview')) { await Promise.race([settled, wait(700)]); if (owner.hello !== false) return welcome(); }
  ready.then(() => root.classList.add('lit'));
}
begin();

/* ---------- menu: mark the current section ---------- */
const links = $$('.top nav a[href^="#"]:not(.btn)');
if (new URLSearchParams(location.search).has('call')) $('[data-call]').click();
if (new URLSearchParams(location.search).has('meet')) meeting.open();
if (new URLSearchParams(location.search).get('need')) { const n = new URLSearchParams(location.search).get('need'); const [g, x] = n.split(':'); if (Object.hasOwn(GROUPS, g) && GROUPS[g][x] != null) want(n); }
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['top', 'services', 'work', 'shops', 'try', 'about', 'world', 'rates', 'know', 'order', 'end'].forEach(id => spy.observe($('#' + id)));
const reach = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { hit(e.target.id === 'rates' ? 'rates' : 'form'); reach.unobserve(e.target); } }), { rootMargin: '0px 0px -35% 0px' });
reach.observe($('#rates')); reach.observe($('#order'));

if (earth) { earth.onFrame(tick); earth.start(); document.addEventListener('visibilitychange', () => document.hidden ? earth.stop() : earth.start()); }
else { const loop = t => { tick(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
