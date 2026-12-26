// Copies the static site into ./public so Vercel has an output directory to serve.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public');
const include = ['index.html', 'website-developer-india.html', 'web-design-punjab.html', 'ecommerce-store-punjab.html', 'meta-ads-seo-punjab.html', 'what-you-pay-for.html', 'old.html', 'admin.html', 'admin-sw.js', 'quote.html', 'calling-demo.html', 'robots.txt', 'sitemap.xml', 'favicon.ico', 'favicon.svg', 'brand-logo.jpg', 'assets', 'images', 'img'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const item of include) {
  const src = path.join(root, item);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, item), { recursive: true });
}
console.log(`Static build ready in public/ (${include.filter((i) => fs.existsSync(path.join(root, i))).length} items).`);
