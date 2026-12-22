// Looks at a client's website: does it answer, how fast, and when does its padlock run out
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

// addresses inside a private network are never opened
function inside(ip) {
  if (net.isIPv6(ip)) { const v = ip.toLowerCase(), four = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(v); return four ? inside(four[1]) : v === '::' || v === '::1' || /^f[cd]|^fe[89ab]|^::ffff:|^64:ff9b|^ff/.test(v); }
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
}
async function publicHost(url) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Only web addresses');
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('Only normal web ports');
  const host = url.hostname.replace(/^\[|\]$/g, ''), found = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!found.length || found.some(f => inside(f.address))) throw new Error('This address is not public');
}
const padlock = host => new Promise(done => {
  const s = tls.connect({ host, port: 443, servername: host, timeout: 6000, rejectUnauthorized: false }, () => { const c = s.getPeerCertificate(); done({ ok: s.authorized, ends: c?.valid_to ? new Date(c.valid_to).toISOString().slice(0, 10) : '' }); s.destroy(); });
  s.on('error', () => done({ ok: false, ends: '' })); s.on('timeout', () => { s.destroy(); done({ ok: false, ends: '' }); });
});

export async function look(address) {
  const began = Date.now(), out = { at: began, ok: false, status: 0, ms: 0, why: '', ends: '', lock: false };
  try {
    let url = new URL(address), r;
    for (let i = 0; i < 5; i++) {
      await publicHost(url);
      r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'MantejTech site check' } });
      const next = r.status >= 300 && r.status < 400 && r.headers.get('location'); r.body?.cancel().catch(() => {});
      if (!next) break; url = new URL(next, url);
    }
    out.status = r.status; out.ms = Date.now() - began; out.ok = r.status < 400; if (!out.ok) out.why = `Answers with error ${r.status}`;
    if (url.protocol === 'https:') { const p = await padlock(url.hostname); out.ends = p.ends; out.lock = p.ok; if (out.ok && !p.ok) { out.ok = false; out.why = 'The padlock (HTTPS) has a problem'; } } else if (out.ok) out.why = 'No padlock (HTTPS)';
  } catch (e) { out.ms = Date.now() - began; out.why = e.name === 'TimeoutError' ? 'No answer in 12 seconds' : e.message === 'fetch failed' ? 'Could not connect' : String(e.message).slice(0, 80); }
  return out;
}
