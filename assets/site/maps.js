// Country shapes: glowing borders on the Earth, the flat world map and small country outlines.
// Data: Natural Earth (public domain), with borders as India's official maps show them.
const RAD = Math.PI / 180;
let shapes = null, asked = null;

export const loadShapes = () => (asked ||= fetch(new URL('shapes.json', import.meta.url)).then(r => r.json()).then(raw => {
  shapes = {};
  for (const code in raw) {
    const step = raw[code][0] === '!' ? 500 : 50; // tiny islands carry finer detail
    shapes[code] = raw[code].split(' ').map(part => {
      const d = part.match(/-?\d+/g), ll = new Float32Array(d.length); let x = 0, y = 0;
      for (let i = 0; i < d.length; i += 2) { x += +d[i]; y += +d[i + 1]; ll[i] = x / step; ll[i + 1] = y / step; }
      return ll;
    });
  }
  return shapes;
}));

/* ---------- borders on the Earth ---------- */
const toSpace = ll => {
  const v = new Float32Array(ll.length / 2 * 3);
  for (let i = 0, j = 0; i < ll.length; i += 2, j += 3) { const a = ll[i + 1] * RAD, b = ll[i] * RAD, c = Math.cos(a); v[j] = c * Math.cos(b); v[j + 1] = c * Math.sin(b); v[j + 2] = Math.sin(a); }
  return v;
};
function thin(ll) { // fewer points for the "all countries" view
  const out = [ll[0], ll[1]]; let x = ll[0], y = ll[1];
  for (let i = 2; i < ll.length; i += 2) if (Math.abs(ll[i] - x) + Math.abs(ll[i + 1] - y) > .4) { x = ll[i]; y = ll[i + 1]; out.push(x, y); }
  return out.length > 7 ? new Float32Array(out) : null;
}

const LINE_V = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in float t;
uniform vec3 C, F, R, U; uniform vec2 tan2, shift, size; uniform float reach, part; out float across; out float seen;
vec3 at(vec3 p) { vec3 e = p - C; float z = dot(e, F); return vec3((vec2(dot(e, R), dot(e, U)) / z / tan2 + shift) * .5 * size, z); }
void main() {
  vec3 m = at(a), n = at(b); seen = min(dot(a, C), dot(b, C)) - 1.; across = q.y * reach;
  if (m.z < .001 || n.z < .001 || seen < 0. || t > part) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 d = n.xy - m.xy; float l = length(d); d = l > .0001 ? d / l : vec2(1., 0.);
  gl_Position = vec4((mix(m.xy, n.xy, q.x) + d * (q.x * 2. - 1.) * .6 + vec2(-d.y, d.x) * across) / size * 2., 0., 1.);
}`;
const LINE_F = `#version 300 es
precision highp float; in float across; in float seen; uniform vec4 core, halo; uniform float width; out vec4 o;
void main() { float d = abs(across), k = min(1., seen * 260.); vec4 c = core * (1. - smoothstep(width - .6, width + .6, d)), h = halo * exp(-d * d / 26.); o = max(c, h) * k; }`;

// lines on the globe, drawn by the graphics card
export function createBorders(canvas, earth) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false }); if (!gl) return null;
  let u, quad, W = 0, H = 0, shown = false, made = {}, lost = false;
  function boot() {
    const prog = gl.createProgram();
    for (const [kind, src] of [[gl.VERTEX_SHADER, LINE_V], [gl.FRAGMENT_SHADER, LINE_F]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Borders could not start', gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquation(gl.MAX);
    u = Object.fromEntries(['C', 'F', 'R', 'U', 'tan2', 'shift', 'size', 'reach', 'part', 'core', 'halo', 'width'].map(n => [n, gl.getUniformLocation(prog, n)]));
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    made = {}; return true;
  }
  if (!boot()) return null;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round((W = canvas.clientWidth) * d), h = Math.round((H = canvas.clientHeight) * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } // a phone hiding its address bar is not a new size
    gl.viewport(0, 0, w, h);
  };
  addEventListener('resize', size); size();
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = !boot(); size(); });
  function lines(rings) { // one short piece per pair of points: from, to, how far along the ring
    const all = rings.reduce((s, r) => s + r.length / 3, 0), f = new Float32Array(all * 7); let o = 0;
    for (const r of rings) for (let i = 0, n = r.length / 3; i < n; i++) { const j = (i + 1) % n; f.set([r[i * 3], r[i * 3 + 1], r[i * 3 + 2], r[j * 3], r[j * 3 + 1], r[j * 3 + 2], i / n], o); o += 7; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
    [[1, 3, 0], [2, 3, 12], [3, 1, 24]].forEach(([k, n, at]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, at); gl.vertexAttribDivisor(k, 1); });
    return [vao, all];
  }
  function stroke([vao, n], part, width, reach, core, halo) {
    gl.uniform1f(u.part, part); gl.uniform1f(u.width, width); gl.uniform1f(u.reach, reach); gl.uniform4fv(u.core, core); gl.uniform4fv(u.halo, halo);
    gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  const ink = (r, g, b, a) => [r * a, g * a, b * a, a];
  return {
    // world: brightness of every border. list: [code, brightness, how much of the line is drawn]
    draw(world, list) {
      const v = !lost && shapes && (world > .01 || list.some(l => l[1] > .01)) && earth.view();
      if (!v) { if (shown) { shown = false; canvas.style.visibility = 'hidden'; } return; }
      if (!shown) { shown = true; canvas.style.visibility = ''; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      for (const k of 'CFRU') gl.uniform3fv(u[k], v[k]);
      gl.uniform2f(u.tan2, v.tx, v.ty); gl.uniform2f(u.shift, v.x, v.y); gl.uniform2f(u.size, W, H);
      if (world > .01) stroke(made.all ||= lines(Object.values(shapes).flat().map(thin).filter(Boolean).map(toSpace)), 2, .5, 1.6, ink(.62, .77, 1, world), [0, 0, 0, 0]);
      for (const [code, power, part] of list) if (power > .01 && shapes[code]) stroke(made[code] ||= lines(shapes[code].map(toSpace)), part >= 1 ? 2 : part, .9, 13, ink(1, .86, .65, power * .95), ink(1, .69, .29, power * .42));
    },
  };
}

/* ---------- flat maps (Equal Earth projection, true land sizes) ---------- */
const M = Math.sqrt(3) / 2;
export function flat(lon, lat) {
  const t = Math.asin(M * Math.sin(lat * RAD)), t2 = t * t, t6 = t2 * t2 * t2;
  return [lon * RAD * Math.cos(t) / (M * (1.340264 + 3 * -.081106 * t2 + t6 * (7 * .000893 + 9 * .003796 * t2))), -t * (1.340264 - .081106 * t2 + t6 * (.000893 + .003796 * t2))];
}
const boxes = {};
// the box around a country's main land, without far islands
export function boxOf(code) {
  if (boxes[code]) return boxes[code];
  const parts = shapes[code].map(ll => { let a = 9, b = 9, c = -9, d = -9; for (let i = 0; i < ll.length; i += 2) { const [x, y] = flat(ll[i], ll[i + 1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; });
  if (code === 'US') return (boxes[code] = parts[0]);
  const main = parts[0], w = main[2] - main[0], h = main[3] - main[1], box = [...main];
  parts.slice(1).forEach(p => {
    const big = (p[2] - p[0]) * (p[3] - p[1]) > w * h * .06, near = p[2] > main[0] - w * .6 && p[0] < main[2] + w * .6 && p[3] > main[1] - h * .6 && p[1] < main[3] + h * .6;
    if (big && near) { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[2]); box[3] = Math.max(box[3], p[3]); }
  });
  return (boxes[code] = box);
}
// a small outline as an SVG path that fits a square
export function outline(code, size = 100, pad = 6) {
  const [a, b, c, d] = boxOf(code), k = (size - pad * 2) / Math.max(c - a, d - b), ox = (size - (c - a) * k) / 2, oy = (size - (d - b) * k) / 2; let path = '';
  for (const ll of code === 'US' ? shapes[code].slice(0, 1) : shapes[code]) {
    let part = '', px = -99, py = -99, sx = 0, sy = 0, n = 0; const all = ll.length / 2;
    for (let i = 0; i < ll.length; i += 2) {
      const [x, y] = flat(ll[i], ll[i + 1]), X = (x - a) * k + ox, Y = (y - b) * k + oy;
      sx += X / all; sy += Y / all;
      if (Math.abs(X - px) + Math.abs(Y - py) < size / 130) continue;
      part += (n++ ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); px = X; py = Y;
    }
    if (n > 2 && sx > -2 && sx < size + 2 && sy > -2 && sy < size + 2) path += part + 'Z';
  }
  return path;
}

const sunAt = d => { const day = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5; return { lon: 180 - (day % 1) * 360, lat: 23.44 * Math.sin(2 * Math.PI * (day - 80) / 365) }; };

// The world map: tap a country, the view travels there. Night is where it really is night.
export function createWorld(canvas, { home, onPick, onHover, calm }) {
  const c = canvas.getContext('2d'), K = 1000; // paths are built once at this size
  let W = 0, H = 0, dpr = 1, paths = null, code = '', hover = '', raf = 0, live = false, view = null, goal = null, route = null, since = 0, night = null, nightAt = 0, wide = false, target = null, boxed = {}, plain = null, lit = null, key = '', still = 0;
  const build = () => {
    paths = {};
    for (const k in shapes) { const p = new Path2D(), b = boxed[k] = [9e9, 9e9, -9e9, -9e9]; for (const ll of shapes[k]) { for (let i = 0; i < ll.length; i += 2) { const [x, y] = flat(ll[i], ll[i + 1]); i ? p.lineTo(x * K, y * K) : p.moveTo(x * K, y * K); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } p.closePath(); } paths[k] = p; }
  };
  const free = () => canvas.free?.(W, H) || [0, 0, W, H]; // the part of the canvas no text covers
  function frameFor() {
    const [l, t, w, h] = free();
    let [a, b, d, e] = wide || !shapes[code] ? [-2.55, -1.25, 2.7, 1.02] : boxOf(code);
    if (!wide) { const grow = Math.max(.1 - (d - a), .07 - (e - b), 0) / 2, m = Math.max(d - a, e - b) * .16; a -= grow + m; d += grow + m; b -= grow + m; e += grow + m; }
    const k = Math.min(w / (d - a), h / (e - b));
    return { k, x: l + w / 2 - (a + d) / 2 * k, y: t + h / 2 - (b + e) / 2 * k };
  }
  function makeNight() {
    const s = sunAt(new Date()), p = new Path2D(), d = Math.abs(s.lat) < .4 ? .4 : s.lat, pole = d > 0 ? -90 : 90, pts = [];
    const edge = lon => Math.atan(-Math.cos((lon - s.lon) * RAD) / Math.tan(d * RAD)) / RAD; // where the sun sits on the horizon
    for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, edge(lon)]);
    for (let i = 0; i <= 30; i++) pts.push([180, edge(180) + (pole - edge(180)) * i / 30]);
    for (let i = 0; i <= 30; i++) pts.push([-180, pole + (edge(-180) - pole) * i / 30]);
    pts.forEach(([lon, lat], i) => { const [x, y] = flat(lon, lat); i ? p.lineTo(x * K, y * K) : p.moveTo(x * K, y * K); }); p.closePath();
    night = p; nightAt = Date.now();
  }
  function makeRoute() {
    route = null; if (!target || code === 'IN') return; // already home
    const v = ([la, lo]) => { const a = la * RAD, b = lo * RAD; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
    const A = v(home), B = v(target), w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])); if (w < .004) return;
    route = Array.from({ length: 61 }, (_, i) => { const t = i / 60, s = Math.sin(w), a = Math.sin((1 - t) * w) / s, b = Math.sin(t * w) / s, p = [0, 1, 2].map(n => a * A[n] + b * B[n]); return flat(Math.atan2(p[1], p[0]) / RAD, Math.asin(p[2] / Math.hypot(...p)) / RAD); });
  }
  const at = ([la, lo]) => { const [x, y] = flat(lo, la); return [x * view.k + view.x, y * view.k + view.y]; };
  function dot([x, y], r, now) {
    c.fillStyle = '#ffc061'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (!calm) { const t = now / 1800 % 1; c.globalAlpha = 1 - t; c.strokeStyle = '#ffc061'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + t * 24, 0, 7); c.stroke(); c.globalAlpha = 1; }
  }
  const onScreen = k => { const b = boxed[k]; return b[2] * view.k + view.x > 0 && b[0] * view.k + view.x < W && b[3] * view.k + view.y > 0 && b[1] * view.k + view.y < H; };
  function land(c, glow) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const s = view.k / K, px = 1 / s;
    c.save(); c.translate(view.x, view.y); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = '#f2ead8'; c.strokeStyle = '#0c4a63'; c.lineWidth = .8 * px;
    for (const k in paths) if (k !== code && onScreen(k)) { c.fill(paths[k]); c.stroke(paths[k]); }
    c.fillStyle = '#04263a'; c.globalAlpha = .5; c.globalCompositeOperation = 'source-atop'; c.fill(night); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; // land only
    if (paths[code]) { c.save(); if (glow) { c.shadowColor = '#ffb04a'; c.shadowBlur = 34 * dpr; } c.fillStyle = '#ffc061'; c.fill(paths[code]); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 2 * px; c.stroke(paths[code]); }
    c.restore();
  }
  const copy = glow => { const k = document.createElement('canvas'); k.width = canvas.width; k.height = canvas.height; land(k.getContext('2d'), glow); return k; };
  function draw(now) {
    if (!paths || !W) return;
    if (!night || Date.now() - nightAt > 6e4) makeNight();
    const is = [view.k, view.x, view.y, W, H, code].join();
    if (is !== key) { key = is; lit = null; still = 0; }
    if (lit ? lit.night !== nightAt : ++still > 2) { const from = lit ? 0 : now; plain = copy(false); lit = copy(true); lit.night = nightAt; plain.at = from; }
    if (lit) {
      const t = calm ? 1 : Math.min(1, (now - plain.at) / 450);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); if (t < 1) c.drawImage(plain, 0, 0); c.globalAlpha = t; c.drawImage(lit, 0, 0); c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else land(c, false);
    if (hover && hover !== code) { c.save(); c.translate(view.x, view.y); c.scale(view.k / K, view.k / K); c.fillStyle = '#ffdf9f'; c.fill(paths[hover]); c.restore(); }
    if (route) {
      const n = calm ? 61 : Math.max(2, Math.round(Math.min(1, (now - since) / 1500) * 61));
      c.beginPath(); let last = null;
      for (let i = 0; i < n; i++) { const [x, y] = route[i], X = x * view.k + view.x, Y = y * view.k + view.y; last !== null && Math.abs(x - last) < 2 ? c.lineTo(X, Y) : c.moveTo(X, Y); last = x; }
      c.lineWidth = 7; c.strokeStyle = '#04263a'; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; c.lineWidth = 3; c.strokeStyle = '#fff'; c.setLineDash([2, 9]); c.lineCap = 'round'; c.lineDashOffset = calm ? 0 : -now / 45; c.stroke(); c.setLineDash([]);
    }
    dot(at(home), 6, now); if (target && route) dot(at(target), 8, now + 900);
    canvas.pins?.(at(home), target && route ? at(target) : null);
  }
  function loop(now) {
    if (!live) return;
    const g = goal, k = calm ? 1 : .075;
    view.k = Math.exp(Math.log(view.k) + (Math.log(g.k) - Math.log(view.k)) * k); view.x += (g.x - view.x) * k; view.y += (g.y - view.y) * k;
    if (Math.abs(view.k / g.k - 1) < .001 && Math.abs(view.x - g.x) + Math.abs(view.y - g.y) < .6) Object.assign(view, g); // arrived
    draw(now); raf = requestAnimationFrame(loop);
  }
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; if (shapes) { goal = frameFor(); view = { ...goal }; } };
  const hit = e => { if (!paths) return ''; const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - view.x) / view.k * K, y = (e.clientY - r.top - view.y) / view.k * K; c.setTransform(1, 0, 0, 1, 0, 0); for (const k in paths) if (c.isPointInPath(paths[k], x, y)) return k; return ''; };
  canvas.addEventListener('click', e => { const k = hit(e); if (k) onPick(k); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const k = hit(e); if (k !== hover) { hover = k; canvas.style.cursor = k ? 'pointer' : ''; } onHover?.(k, e); });
  canvas.addEventListener('pointerleave', () => { hover = ''; onHover?.(''); });
  addEventListener('resize', size);
  loadShapes().then(() => { build(); size(); makeRoute(); });
  new IntersectionObserver(([e]) => { live = e.isIntersecting; cancelAnimationFrame(raf); if (live) loadShapes().then(() => { if (!live) return; if (!view) size(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }); }, { rootMargin: '120px' }).observe(canvas);
  return {
    pick(k, where) { code = k; target = where; since = performance.now(); if (!shapes) return; makeRoute(); goal = frameFor(); },
    whole(on) { wide = on; if (shapes) goal = frameFor(); },
    get wide() { return wide; },
  };
}
