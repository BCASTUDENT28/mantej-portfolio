// Makes a QR code on this device, so links and payment details are never sent to another website.
// Byte mode, medium error correction, versions 1 to 20 (ISO/IEC 18004).
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const spots = v => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6]; for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p); return out; };
const room = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return Math.floor(r / 8); };
const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a; } return z; };
function divisor(n) { const r = new Uint8Array(n); r[n - 1] = 1; let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
function rest(data, div) { const r = new Array(div.length).fill(0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((d, i) => { r[i] ^= mul(d, f); }); } return r; }
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];

export function qr(text) {
  const bytes = new TextEncoder().encode(text); let v = 1; const long = () => (v < 10 ? 8 : 16);
  while (v <= 20 && 4 + long() + bytes.length * 8 > (room(v) - ECC[v] * BLOCKS[v]) * 8) v++;
  if (v > 20) throw new Error('Too long for a QR code');
  const bits = [], put = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >>> i) & 1); }, cap = (room(v) - ECC[v] * BLOCKS[v]) * 8;
  put(4, 4); put(bytes.length, long()); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // split into blocks, add error correction, weave them together
  const nb = BLOCKS[v], ne = ECC[v], short = nb - room(v) % nb, len = Math.floor(room(v) / nb), div = divisor(ne), blocks = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k += len - ne + (i < short ? 0 : 1)), e = rest(d, div); if (i < short) d.push(null); blocks.push([...d, ...e]); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) for (const b of blocks) if (b[i] !== null) all.push(b[i]);

  const N = v * 4 + 17, m = Array.from({ length: N }, () => new Uint8Array(N)), fixed = Array.from({ length: N }, () => new Uint8Array(N));
  const set = (x, y, on) => { m[y][x] = on ? 1 : 0; fixed[y][x] = 1; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, d !== 2 && d !== 4); }
  const at = spots(v); at.forEach((x, i) => at.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === at.length - 1) || (i === at.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = mask => { // medium = 0
    let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((mask << 10) | r) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i)); set(8, N - 8, 1);
  };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const on = (b >>> i) & 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, on); set(c, a, on); } }
  let k = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let t = 0; t < N; t++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1) & 2 ? t : N - 1 - t; if (!fixed[y][x] && k < all.length * 8) { m[y][x] = (all[k >>> 3] >>> (7 - (k & 7))) & 1; k++; } } }

  const flip = mask => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fixed[y][x] && MASKS[mask](x, y) === 0) m[y][x] ^= 1; };
  const cost = () => {
    let c = 0, dark = 0;
    for (const read of [(a, b) => m[a][b], (a, b) => m[b][a]]) for (let a = 0; a < N; a++) {
      let run = 1, line = ''; for (let b = 0; b < N; b++) { line += read(a, b); if (b && read(a, b) === read(a, b - 1)) { run++; if (run === 5) c += 3; else if (run > 5) c++; } else run = 1; }
      for (const pat of ['10111010000', '00001011101']) for (let i = line.indexOf(pat); i >= 0; i = line.indexOf(pat, i + 1)) c += 40;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { dark += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) c += 3; }
    return c + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
  };
  let best = 0, low = Infinity; for (let i = 0; i < 8; i++) { flip(i); format(i); const c = cost(); if (c < low) { low = c; best = i; } flip(i); }
  flip(best); format(best); return m;
}

const NS = 'http://www.w3.org/2000/svg';
export function qrSvg(text, label = 'QR code') {
  const m = qr(text), N = m.length, svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'), r = document.createElementNS(NS, 'rect'); let d = '';
  m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  for (const [k, v] of Object.entries({ viewBox: `0 0 ${N + 8} ${N + 8}`, class: 'qr', role: 'img', 'aria-label': label, 'shape-rendering': 'crispEdges' })) svg.setAttribute(k, v);
  r.setAttribute('width', N + 8); r.setAttribute('height', N + 8); r.setAttribute('fill', '#fff'); p.setAttribute('d', d); p.setAttribute('fill', '#0a0f1a'); svg.append(r, p); return svg;
}
// a picture to print or post
export function qrPng(text, size = 1024) {
  const m = qr(text), N = m.length + 8, k = Math.floor(size / N), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = N * k; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#0a0f1a';
  m.forEach((row, y) => row.forEach((on, i) => { if (on) x.fillRect((i + 4) * k, (y + 4) * k, k, k); })); return c.toDataURL('image/png');
}
