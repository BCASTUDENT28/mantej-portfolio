import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCAL_PASSWORD } from './scripts/panel-example.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const BLOCKED_PREFIXES = ['/scripts/', '/node_modules/', '/.'];
const BLOCKED_FILES = new Set(['/server.mjs', '/package.json', '/bun.lock', '/metadata.json']);

function safeResolvePath(rawUrlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawUrlPath.split('?')[0]);
  } catch {
    return null;
  }
  const normalized = decoded === '/' ? '/index.html' : decoded;
  if (BLOCKED_FILES.has(normalized) || BLOCKED_PREFIXES.some((p) => normalized.startsWith(p))) {
    return null;
  }
  const candidate = path.resolve(ROOT_DIR, '.' + normalized);
  if (candidate !== ROOT_DIR && !candidate.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }
  return candidate;
}

// Runs the files in api/ the way Vercel does. Enquiries are printed here, and saved in one file outside this folder.
process.env.LEAD_LOG ??= '1';
process.env.MT_LOCAL_STORE ??= path.join(os.tmpdir(), 'mantejtech-panel', 'store.json');
const OWN_PASSWORD = !!process.env.ADMIN_PASSWORD;
process.env.ADMIN_PASSWORD ||= LOCAL_PASSWORD;
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
const matches = (source, url) => new RegExp(`^${source}$`).test(url);
const extraHeaders = url => Object.fromEntries((vercel.headers || []).filter(h => matches(h.source, url)).flatMap(h => h.headers.map(x => [x.key, x.value])));
async function runApi(req, res) {
  const name = /^\/api\/([a-z]+)$/.exec(new URL(req.url, 'http://local').pathname)?.[1];
  let handler;
  try { handler = name && (await import(`./api/${name}.js`))[req.method]; } catch { /* no such file */ }
  if (!handler) { res.writeHead(404); res.end('Not Found'); return; }
  // the example password is public, so only this computer may use it
  if (name === 'admin' && !OWN_PASSWORD && !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)) { res.writeHead(403); res.end('Set ADMIN_PASSWORD to open the panel from another device.'); return; }
  const parts = [];
  for await (const part of req) parts.push(part);
  const reply = await handler(new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method, headers: { 'x-real-ip': req.socket.remoteAddress, ...req.headers }, body: parts.length ? Buffer.concat(parts) : undefined,
  }));
  res.writeHead(reply.status, Object.fromEntries(reply.headers));
  res.end(await reply.text());
}

const server = http.createServer((req, res) => {
  if (req.url?.startsWith('/api/')) {
    runApi(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const asked = (req.url || '/').split('?')[0];
  const filePath = safeResolvePath(vercel.rewrites?.find(r => matches(r.source, asked))?.destination || asked);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isMedia = ext === '.mp4' || ext === '.webm' || ext === '.webp' || ext === '.jpg' || ext === '.png';
    const baseHeaders = {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': isMedia ? 'public, max-age=86400' : 'no-cache',
      'Accept-Ranges': 'bytes',
      ...extraHeaders(asked),
    };

    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.webm')) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (!match) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), stats.size - 1) : stats.size - 1;
      if (start >= stats.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        ...baseHeaders,
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Content-Length': end - start + 1,
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, { ...baseHeaders, 'Content-Length': stats.size });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`MantejTech static server listening on http://0.0.0.0:${PORT}`);
});
