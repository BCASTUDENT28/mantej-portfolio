import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const pages = ['index.html', 'website-developer-india.html', 'web-design-punjab.html', 'ecommerce-store-punjab.html', 'meta-ads-seo-punjab.html', 'what-you-pay-for.html', 'old.html', 'admin.html', 'quote.html', 'calling-demo.html'];

const errors = [];
const warnings = [];
let scriptTotal = 0;
let assetTotal = 0;

for (const page of pages) {
const html = fs.readFileSync(path.join(root, page), 'utf8');

// 1. Validate all inline <script> blocks compile without JS syntax errors
const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let scriptIndex = 0;
let match;
while ((match = scriptRegex.exec(html)) !== null) {
  const attrs = match[1] || '';
  const body = match[2] || '';
  if (/\bsrc=/i.test(attrs) || /application\/ld\+json/i.test(attrs)) {
    if (/application\/ld\+json/i.test(attrs)) {
      try {
        JSON.parse(body);
      } catch (err) {
        errors.push(`${page}: invalid JSON-LD block: ${err.message}`);
      }
    }
    continue;
  }
  scriptIndex += 1;
  try {
    new vm.Script(body, { filename: `${page}#script-${scriptIndex}` });
  } catch (err) {
    errors.push(`${page}: syntax error in inline script #${scriptIndex}: ${err.message}`);
  }
}

// 2. Verify all local src/href/poster references exist on disk
const refRegex = /(?:src|href|poster)=["']([^"'#?]+)["']/gi;
const checked = new Set();
while ((match = refRegex.exec(html)) !== null) {
  const ref = match[1].trim();
  if (
    !ref ||
    ref.startsWith('http://') ||
    ref.startsWith('https://') ||
    ref.startsWith('mailto:') ||
    ref.startsWith('tel:') ||
    ref.startsWith('data:')
  ) {
    continue;
  }
  if (checked.has(ref)) continue;
  checked.add(ref);
  const resolved = path.resolve(root, ref.replace(/^\//, ''));
  if (!fs.existsSync(resolved)) {
    errors.push(`${page}: missing local asset ${ref}`);
  }
}

// 3. Verify all hash links point to existing IDs
const idSet = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const m of html.matchAll(/href="#([^"]+)"/g)) {
  if (!idSet.has(m[1])) {
    errors.push(`${page}: broken in-page anchor target #${m[1]}`);
  }
}

// 4. Verify single H1 & no duplicate IDs
const h1Count = (html.match(/<h1\b/gi) || []).length;
if (h1Count !== 1) {
  errors.push(`${page}: expected exactly 1 <h1> element, found ${h1Count}`);
}

const idCounts = new Map();
for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
  idCounts.set(m[1], (idCounts.get(m[1]) || 0) + 1);
}
for (const [id, count] of idCounts.entries()) {
  if (count > 1) errors.push(`${page}: duplicate DOM id "${id}" (${count} occurrences)`);
}

// 5. Security checks: no target="_blank" without rel="noopener", no unescaped dynamic innerHTML in booking
for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
  if (!/rel="[^"]*noopener[^"]*noreferrer/i.test(m[0])) {
    errors.push(`${page}: external link missing rel="noopener noreferrer": ${m[0].slice(0, 80)}`);
  }
}
if (/handleMeetingBooking/.test(html)) {
  errors.push(`${page}: orphaned handleMeetingBooking handler still present`);
}

// 6. Verify all <img> tags have alt text
for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
  if (!/\balt=/i.test(m[0])) {
    errors.push(`${page}: <img> missing alt attribute: ${m[0].slice(0, 80)}`);
  }
}

scriptTotal += scriptIndex;
assetTotal += checked.size;
}

// 7. Verify binary favicon.ico is not raw XML SVG
const icoPath = path.join(root, 'favicon.ico');
if (fs.existsSync(icoPath)) {
  const icoHeader = fs.readFileSync(icoPath).subarray(0, 4);
  if (!(icoHeader[0] === 0 && icoHeader[1] === 0 && icoHeader[2] === 1 && icoHeader[3] === 0)) {
    errors.push('favicon.ico does not have a valid ICO binary header');
  }
}

if (warnings.length) {
  console.warn('Warnings:\n - ' + warnings.join('\n - '));
}
if (errors.length) {
  console.error('Audit check failed:\n - ' + errors.join('\n - '));
  process.exit(1);
}

console.log(
  `Audit check passed (${pages.length} pages, ${scriptTotal} inline scripts compiled, ${assetTotal} local assets verified, 0 errors).`
);
