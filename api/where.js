// Tells the page roughly where the visitor is, from the address headers Vercel adds. Nothing is stored.
export function GET(request) {
  const h = k => request.headers.get('x-vercel-ip-' + k);
  const num = v => (v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
  let city = h('city');
  try { city = city && decodeURIComponent(city); } catch { city = null; }
  return Response.json(
    { country: h('country'), region: h('country-region'), city, lat: num(h('latitude')), lon: num(h('longitude')) },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
