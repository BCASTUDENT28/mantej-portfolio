// Charts: one colour for one thing, a tip on hover or keyboard focus, and the same numbers as a table
import { h, s } from './core.js';

let tip;
function show(e, lines) {
  tip ||= document.body.appendChild(h('div', { class: 'tip', 'aria-hidden': 'true' }));
  tip.replaceChildren(...lines.map((l, i) => h(i ? 'span' : 'b', null, l))); tip.hidden = false;
  const r = e.type === 'focus' ? e.target.getBoundingClientRect() : { left: e.clientX, top: e.clientY, width: 0 }, w = tip.offsetWidth, x = r.left + r.width / 2;
  tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 12) + 'px';
}
export const hideTip = () => { if (tip) tip.hidden = true; };
export const tipped = lines => ({ onpointermove: e => show(e, lines), onpointerenter: e => show(e, lines), onpointerleave: hideTip, onfocus: e => show(e, lines), onblur: hideTip });

const compact = n => (n >= 1e7 ? +(n / 1e7).toFixed(1) + ' Cr' : n >= 1e5 ? +(n / 1e5).toFixed(1) + ' L' : n.toLocaleString('en-IN'));
function ticks(max) { const raw = Math.max(1, max) / 3, p = 10 ** Math.floor(Math.log10(raw)), step = Math.max(1, [1, 2, 2.5, 5, 10].find(k => k * p >= raw) * p), out = []; for (let v = 0; v < max + step; v += step) out.push(v); return out; }
// draws again when its box changes size
function fluid(height, draw) {
  const box = h('div', { class: 'plot', style: { height: height + 'px' } }); let was = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w && w !== was) { was = w; box.replaceChildren(draw(w, height)); } }).observe(box); return box;
}
const PAD = { l: 44, r: 12, t: 14, b: 26 };
function frame(w, height, max, label, fmt) {
  const t = ticks(max), top = t.at(-1), y = v => PAD.t + (height - PAD.t - PAD.b) * (1 - v / top), svg = s('svg', { viewBox: `0 0 ${w} ${height}`, width: w, height, role: 'img', 'aria-label': label });
  t.forEach(v => svg.append(s('line', { class: v ? 'grid' : 'base', x1: PAD.l, x2: w - PAD.r, y1: y(v), y2: y(v) }), s('text', { class: 'ax', x: PAD.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, fmt(v)))); return { svg, y };
}
// rows: [{ label, tip: [..], value }]
export function line(rows, { label, height = 220, fmt = compact }) {
  return fluid(height, (w, H) => {
    const { svg, y } = frame(w, H, Math.max(...rows.map(r => r.value)), label, fmt), x = i => PAD.l + 6 + (w - PAD.l - PAD.r - 12) * (rows.length > 1 ? i / (rows.length - 1) : .5), pts = rows.map((r, i) => `${x(i).toFixed(1)} ${y(r.value).toFixed(1)}`);
    svg.append(s('path', { class: 'wash', d: `M${x(0)} ${y(0)}L${pts.join('L')}L${x(rows.length - 1)} ${y(0)}Z` }), s('path', { class: 'line', d: 'M' + pts.join('L') }));
    const every = Math.ceil(rows.length / Math.max(2, Math.floor(w / 90))); rows.forEach((r, i) => { if ((rows.length - 1 - i) % every === 0) svg.append(s('text', { class: 'ax', x: x(i), y: H - 6, 'text-anchor': i === rows.length - 1 && rows.length > 1 ? 'end' : 'middle' }, r.label)); });
    const cross = s('line', { class: 'cross', y1: PAD.t, y2: H - PAD.b, visibility: 'hidden' }), dot = s('circle', { class: 'dot', r: 5, cx: x(rows.length - 1), cy: y(rows.at(-1).value) }); let at = rows.length - 1;
    const look = (i, e) => { at = i; cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible'); dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(rows[i].value)); const r = svg.getBoundingClientRect(); show({ clientX: r.left + x(i), clientY: r.top + y(rows[i].value) }, rows[i].tip); };
    const off = () => { cross.setAttribute('visibility', 'hidden'); at = rows.length - 1; dot.setAttribute('cx', x(at)); dot.setAttribute('cy', y(rows[at].value)); hideTip(); };
    svg.append(cross, dot, s('rect', { class: 'hit', x: PAD.l, y: 0, width: w - PAD.l, height: H, tabindex: 0, 'aria-label': label + '. Use the left and right arrow keys.', onpointermove: e => { const r = svg.getBoundingClientRect(); look(Math.max(0, Math.min(rows.length - 1, Math.round((e.clientX - r.left - x(0)) / Math.max(1, x(1) - x(0) || 1)))), e); }, onpointerleave: off, onblur: off, onfocus: () => look(at), onkeydown: e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowLeft' ? -1 : 1)))); } } }));
    return svg;
  });
}
export function columns(rows, { label, height = 200, fmt = compact, show: named = 0 }) {
  return fluid(height, (w, H) => {
    const max = Math.max(...rows.map(r => r.value)), { svg, y } = frame(w, H, max, label, fmt), band = (w - PAD.l - PAD.r) / rows.length, bw = Math.min(24, Math.max(2, band - 2)), every = Math.ceil(rows.length / Math.max(2, Math.floor(w / 62)));
    rows.forEach((r, i) => {
      const cx = PAD.l + band * (i + .5), top = y(r.value), hgt = y(0) - top, k = Math.min(4, bw / 2, hgt);
      const g = s('g', { class: 'col', tabindex: 0, role: 'img', 'aria-label': r.tip.join(', '), ...tipped(r.tip) }, s('rect', { class: 'hit', x: cx - band / 2, y: PAD.t, width: band, height: y(0) - PAD.t }));
      if (hgt > .4) g.append(s('path', { class: 'bar', d: `M${cx - bw / 2} ${y(0)}V${top + k}q0 ${-k} ${k} ${-k}h${bw - 2 * k}q${k} 0 ${k} ${k}V${y(0)}Z` }));
      if (named && r.value === max && max) g.append(s('text', { class: 'val', x: cx, y: top - 5, 'text-anchor': 'middle' }, fmt(r.value)));
      svg.append(g); if (i % every === 0) svg.append(s('text', { class: 'ax', x: cx, y: H - 6, 'text-anchor': 'middle' }, r.label));
    }); return svg;
  });
}
// a ranked list with bars. rows: [{ name, value, note }]
export function bars(rows, { fmt = compact, total } = {}) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return h('ul', { class: 'bars' }, rows.map(r => h('li', { tabindex: 0, ...tipped([r.name, `${fmt(r.value)}${total ? ` (${Math.round(r.value / total * 100)}%)` : ''}`, r.note].filter(Boolean)) }, h('span', null, r.name), h('b', null, fmt(r.value)), h('i', { style: { '--w': (r.value / max * 100).toFixed(1) + '%' } }))));
}
export const spark = (values, label) => { const max = Math.max(1, ...values), W = 96, H = 26, x = i => (values.length > 1 ? 3 + (W - 6) * i / (values.length - 1) : W / 2); return s('svg', { class: 'spark', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': label }, s('path', { class: 'line', d: 'M' + values.map((v, i) => `${x(i).toFixed(1)} ${(H - 3 - (H - 6) * v / max).toFixed(1)}`).join('L') })); };
// the chart with a switch to its table
export function chart(title, note, plot, head, rows) {
  const wrap = h('div', { class: 'plot-table', hidden: true, tabindex: 0, role: 'region', 'aria-label': title }, h('table', null, h('thead', null, h('tr', null, head.map(t => h('th', { scope: 'col' }, t)))), h('tbody', null, rows.map(r => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', i ? null : { scope: 'row' }, String(c))))))));
  const swap = h('button', { type: 'button', class: 'as-table', 'aria-pressed': 'false', onclick: () => { const t = wrap.hidden; wrap.hidden = !t; plot.hidden = t; swap.setAttribute('aria-pressed', t); swap.textContent = t ? 'Chart' : 'Table'; } }, 'Table');
  return h('section', { class: 'box chart' }, h('header', null, h('div', null, h('h3', null, title), note && h('p', null, note)), rows.length ? swap : null), plot, wrap);
}
