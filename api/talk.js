// The talking agent on /calling-demo. The browser speaks to the AI directly; this file only gives it a pass
// that works once and for a short time. The project's own Vercel identity pays, so there is no key to keep.
import { gateway } from '@ai-sdk/gateway';
import { tooMany } from './_lib/keep.js';
import { hasStore, tooOften } from './_lib/store.js';
import { answer, ipOf, sameSite } from './_lib/web.js';

const MODELS = ['google/gemini-3.8-live', 'openai/gpt-realtime-mini'];

export async function POST(request) {
  if (!sameSite(request, true)) return answer({ ok: false, why: 'origin' }, 403);
  const n = Number(new URL(request.url).searchParams.get('m')) || 0, model = MODELS[n];
  if (!model) return answer({ ok: false, why: 'model' }, 400);
  if (tooMany('talk:' + ipOf(request), 12)) return answer({ ok: false, why: 'slow-down' }, 429);
  try { if (hasStore() && await tooOften('talk:' + new Date().toISOString().slice(0, 10), 150, 90000)) return answer({ ok: false, why: 'today' }, 429); } catch (e) { console.error('Talk count:', e.message); }
  try {
    const { token, url } = await gateway.experimental_realtime.getToken({ model });
    return answer({ ok: true, token, url, model });
  } catch (e) {
    console.error('Talk:', e.statusCode || '', e.type || e.name, e.message);
    const m = String(e.message), why = /card|payment method|verif/i.test(m) ? 'card' : /free tier|free-tier/i.test(m) ? 'free-tier' : /credit|balance|quota/i.test(m) ? 'credit' : /restrict|allowlist|not allowed/i.test(m) ? 'team' : 'ai';
    return answer({ ok: false, why, code: e.statusCode || 0 }, 503);
  }
}

// Says in plain words whether the AI side works. No key, no address and no id leaves this function.
export async function GET(request) {
  if (tooMany('talk-check:' + ipOf(request), 6)) return answer({ ok: false }, 429);
  const tidy = m => String(m).replace(/https?:\/\/\S+/g, '(link)').replace(/\b(team|prj|user|vcst|vck)_\w+/g, '(id)').slice(0, 220), out = {}, pass = request.headers.get('x-vercel-oidc-token'), base = 'https://ai-gateway.vercel.sh/v1';
  out.pass = !!pass;
  await Promise.all(MODELS.map(model => gateway.experimental_realtime.getToken({ model }).then(() => { out[model] = 'works'; }, e => { out[model] = `${e.statusCode || ''} ${tidy(e.message)}`; })));
  for (const [k, path, body] of [['text', '/chat/completions', { model: 'google/gemini-2.5-flash-lite', max_tokens: 5, messages: [{ role: 'user', content: 'Say hi' }] }]]) {
    try { const r = await fetch(base + path, { method: 'POST', headers: { authorization: `Bearer ${pass}`, 'content-type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); out[k] = `${r.status} ${r.ok ? 'works' : `${j.error?.type || ''} ${tidy(j.error?.message || '')}`}`; } catch (e) { out[k] = tidy(e.message); }
  }
  return answer(out);
}
