// The owner's changes to prices, words, offers and contact details, for the public pages
import { getJson, hasStore } from './_lib/store.js';

export async function GET() {
  let site = {};
  try { if (hasStore()) site = (await getJson('mt:site')) || {}; } catch (e) { console.error('Website settings:', e.message); return Response.json({}, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
  return Response.json(site, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=40' } });
}
