// Countries: code, phone code, rough centre (latitude, longitude)
const LIST = 'AF93,34,66 AL355,41,20 DZ213,28,3 AD376,42.5,1.5 AO244,-12,18 AG1,17,-62 AR54,-34,-64 AM374,40,45 AU61,-28,140 AT43,47.5,14 AZ994,40.5,47.5 BS1,25,-77 BH973,26,50.5 BD880,24,90 BB1,13,-59.5 BY375,53,28 BE32,50.8,4.5 BZ501,17,-88.5 BJ229,9.5,2.3 BT975,27.5,90.5 BO591,-17,-65 BA387,44,18 BW267,-22,24 BR55,-14,-51 BN673,4.5,114.7 BG359,43,25 BF226,12.5,-1.7 BI257,-3.4,30 KH855,12.5,105 CM237,5.7,12.7 CA1,47,-85 CV238,15,-23.6 CF236,7,21 TD235,15,19 CL56,-33,-71 CN86,34,108 CO57,4.6,-74 KM269,-12,44 CG242,-1,15.5 CD243,-3,23 CR506,10,-84 CI225,7.5,-5.5 HR385,45,16 CU53,21.5,-79 CY357,35,33 CZ420,50,15 DK45,56,10 DJ253,11.6,42.6 DM1,15.4,-61.4 DO1,19,-70.5 EC593,-1.5,-78.5 EG20,28,31 SV503,13.8,-89 GQ240,1.7,10.4 ER291,15,39 EE372,58.7,25.5 SZ268,-26.5,31.5 ET251,9,39.5 FJ679,-17.8,178 FI358,62,26 FR33,46.5,2.5 GA241,-0.8,11.7 GM220,13.4,-15.5 GE995,42,43.5 DE49,51,10 GH233,7.9,-1 GR30,39,22.5 GD1,12,-61.7 GT502,15.5,-90.3 GN224,10,-10.9 GW245,12,-15 GY592,5,-59 HT509,19,-72.4 HN504,14.8,-86.6 HK852,22.3,114.2 HU36,47,19.5 IS354,65,-18.5 IN91,22,78.5 ID62,-5,112 IR98,32.5,54 IQ964,33,44 IE353,53.3,-8 IL972,31.5,35 IT39,42.5,12.5 JM1,18,-77.3 JP81,36,138 JO962,31.3,36.5 KZ7,48,67 KE254,0.5,37.5 XK383,42.6,20.9 KW965,29.3,47.7 KG996,41.5,74.7 LA856,18,103 LV371,57,25 LB961,33.9,35.8 LS266,-29.5,28.2 LR231,6.4,-9.4 LY218,27,17 LI423,47.2,9.5 LT370,55.3,24 LU352,49.8,6.1 MO853,22.2,113.5 MG261,-19,46.7 MW265,-13.5,34 MY60,4,102 MV960,3.2,73.2 ML223,17,-4 MT356,35.9,14.4 MR222,20,-10.5 MU230,-20.3,57.6 MX52,23,-102 MD373,47.2,28.5 MC377,43.7,7.4 MN976,46.8,103 ME382,42.8,19.3 MA212,32,-6 MZ258,-18,35.5 MM95,21,96 NA264,-22,17 NP977,28.3,84 NL31,52.2,5.3 NZ64,-41,173 NI505,12.8,-85 NE227,17,9 NG234,9,8 MK389,41.6,21.7 NO47,61,9 OM968,21,57 PK92,30.5,70 PS970,31.9,35.2 PA507,8.6,-80 PG675,-6.5,145 PY595,-23.3,-58 PE51,-10,-76 PH63,12.5,122 PL48,52,19.4 PT351,39.6,-8 PR1,18.2,-66.4 QA974,25.3,51.2 RO40,46,25 RU7,56,50 RW250,-2,30 SA966,24,45 SN221,14.4,-14.5 RS381,44,20.8 SC248,-4.6,55.5 SL232,8.5,-11.8 SG65,1.35,103.8 SK421,48.7,19.5 SI386,46.1,14.8 SO252,5,46 ZA27,-29,25 KR82,36.4,128 SS211,7.3,30 ES34,40,-3.7 LK94,7.7,80.7 SD249,15.5,30 SR597,4,-56 SE46,60,15.5 CH41,46.8,8.2 SY963,35,38.5 TW886,23.7,121 TJ992,38.8,71 TZ255,-6.4,35 TH66,15,101 TL670,-8.8,125.8 TG228,8.6,1 TT1,10.5,-61.3 TN216,34,9.5 TR90,39,35 TM993,39,59.5 UG256,1.3,32.4 UA380,49,31.5 AE971,24.3,54.5 GB44,53.5,-1.8 US1,39,-92 UY598,-33,-56 UZ998,41.5,64 VE58,7,-66 VN84,16,107.8 YE967,15.5,47.5 ZM260,-13.5,28 ZW263,-19,29.8';
export const COUNTRIES = {};
for (const item of LIST.split(' ')) { const [a, lat, lon] = item.split(','); COUNTRIES[a.slice(0, 2)] = { code: a.slice(0, 2), dial: a.slice(2), lat: +lat, lon: +lon }; }

const names = {};
// Browsers rarely know country names in Punjabi, so the common ones are written here
const PA = { IN: 'ਭਾਰਤ', PK: 'ਪਾਕਿਸਤਾਨ', CA: 'ਕੈਨੇਡਾ', GB: 'ਯੂ.ਕੇ.', US: 'ਅਮਰੀਕਾ', AU: 'ਆਸਟ੍ਰੇਲੀਆ', NZ: 'ਨਿਊਜ਼ੀਲੈਂਡ', IT: 'ਇਟਲੀ', DE: 'ਜਰਮਨੀ', FR: 'ਫਰਾਂਸ', AE: 'ਯੂ.ਏ.ਈ.' };
export const countryName = (code, lang = 'en') => {
  if (lang === 'pa' && PA[code]) return PA[code];
  try { return (names[lang] ||= new Intl.DisplayNames([lang, 'en'], { type: 'region' })).of(code); } catch { return code; }
};

// The clock most people in each country use
const CLOCKS = 'AFAsia/Kabul ALEurope/Tirane DZAfrica/Algiers ADEurope/Andorra AOAfrica/Luanda AGAmerica/Antigua ARAmerica/Argentina/Buenos_Aires AMAsia/Yerevan AUAustralia/Sydney ATEurope/Vienna AZAsia/Baku BSAmerica/Nassau BHAsia/Bahrain BDAsia/Dhaka BBAmerica/Barbados BYEurope/Minsk BEEurope/Brussels BZAmerica/Belize BJAfrica/Porto-Novo BTAsia/Thimphu BOAmerica/La_Paz BAEurope/Sarajevo BWAfrica/Gaborone BRAmerica/Sao_Paulo BNAsia/Brunei BGEurope/Sofia BFAfrica/Ouagadougou BIAfrica/Bujumbura KHAsia/Phnom_Penh CMAfrica/Douala CAAmerica/Toronto CVAtlantic/Cape_Verde CFAfrica/Bangui TDAfrica/Ndjamena CLAmerica/Santiago CNAsia/Shanghai COAmerica/Bogota KMIndian/Comoro CGAfrica/Brazzaville CDAfrica/Kinshasa CRAmerica/Costa_Rica CIAfrica/Abidjan HREurope/Zagreb CUAmerica/Havana CYAsia/Nicosia CZEurope/Prague DKEurope/Copenhagen DJAfrica/Djibouti DMAmerica/Dominica DOAmerica/Santo_Domingo ECAmerica/Guayaquil EGAfrica/Cairo SVAmerica/El_Salvador GQAfrica/Malabo ERAfrica/Asmara EEEurope/Tallinn SZAfrica/Mbabane ETAfrica/Addis_Ababa FJPacific/Fiji FIEurope/Helsinki FREurope/Paris GAAfrica/Libreville GMAfrica/Banjul GEAsia/Tbilisi DEEurope/Berlin GHAfrica/Accra GREurope/Athens GDAmerica/Grenada GTAmerica/Guatemala GNAfrica/Conakry GWAfrica/Bissau GYAmerica/Guyana HTAmerica/Port-au-Prince HNAmerica/Tegucigalpa HKAsia/Hong_Kong HUEurope/Budapest ISAtlantic/Reykjavik INAsia/Kolkata IDAsia/Jakarta IRAsia/Tehran IQAsia/Baghdad IEEurope/Dublin ILAsia/Jerusalem ITEurope/Rome JMAmerica/Jamaica JPAsia/Tokyo JOAsia/Amman KZAsia/Almaty KEAfrica/Nairobi XKEurope/Belgrade KWAsia/Kuwait KGAsia/Bishkek LAAsia/Vientiane LVEurope/Riga LBAsia/Beirut LSAfrica/Maseru LRAfrica/Monrovia LYAfrica/Tripoli LIEurope/Vaduz LTEurope/Vilnius LUEurope/Luxembourg MOAsia/Macau MGIndian/Antananarivo MWAfrica/Blantyre MYAsia/Kuala_Lumpur MVIndian/Maldives MLAfrica/Bamako MTEurope/Malta MRAfrica/Nouakchott MUIndian/Mauritius MXAmerica/Mexico_City MDEurope/Chisinau MCEurope/Monaco MNAsia/Ulaanbaatar MEEurope/Podgorica MAAfrica/Casablanca MZAfrica/Maputo MMAsia/Yangon NAAfrica/Windhoek NPAsia/Kathmandu NLEurope/Amsterdam NZPacific/Auckland NIAmerica/Managua NEAfrica/Niamey NGAfrica/Lagos MKEurope/Skopje NOEurope/Oslo OMAsia/Muscat PKAsia/Karachi PSAsia/Gaza PAAmerica/Panama PGPacific/Port_Moresby PYAmerica/Asuncion PEAmerica/Lima PHAsia/Manila PLEurope/Warsaw PTEurope/Lisbon PRAmerica/Puerto_Rico QAAsia/Qatar ROEurope/Bucharest RUEurope/Moscow RWAfrica/Kigali SAAsia/Riyadh SNAfrica/Dakar RSEurope/Belgrade SCIndian/Mahe SLAfrica/Freetown SGAsia/Singapore SKEurope/Bratislava SIEurope/Ljubljana SOAfrica/Mogadishu ZAAfrica/Johannesburg KRAsia/Seoul SSAfrica/Juba ESEurope/Madrid LKAsia/Colombo SDAfrica/Khartoum SRAmerica/Paramaribo SEEurope/Stockholm CHEurope/Zurich SYAsia/Damascus TWAsia/Taipei TJAsia/Dushanbe TZAfrica/Dar_es_Salaam THAsia/Bangkok TLAsia/Dili TGAfrica/Lome TTAmerica/Port_of_Spain TNAfrica/Tunis TREurope/Istanbul TMAsia/Ashgabat UGAfrica/Kampala UAEurope/Kyiv AEAsia/Dubai GBEurope/London USAmerica/New_York UYAmerica/Montevideo UZAsia/Tashkent VEAmerica/Caracas VNAsia/Ho_Chi_Minh YEAsia/Aden ZMAfrica/Lusaka ZWAfrica/Harare';
export const clockOf = code => CLOCKS.match(new RegExp(`(?:^| )${code}([^ ]+)`))?.[1] || 'UTC';

// Used only when the address lookup is not available
const ZONES = { 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Kathmandu': 'NP', 'Asia/Katmandu': 'NP', 'Asia/Colombo': 'LK', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Manila': 'PH', 'Asia/Jakarta': 'ID', 'Asia/Bangkok': 'TH', 'Asia/Hong_Kong': 'HK', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Shanghai': 'CN', 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI', 'Europe/Warsaw': 'PL', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR', 'Europe/Moscow': 'RU', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/Regina': 'CA', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Detroit': 'US', 'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Argentina/Buenos_Aires': 'AR', 'America/Bogota': 'CO', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Africa/Cairo': 'EG', 'Africa/Accra': 'GH', 'Pacific/Auckland': 'NZ', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU' };
export const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };

export async function locate() {
  const asked = new URLSearchParams(location.search).get('country')?.toUpperCase();
  if (COUNTRIES[asked]) return { code: asked };
  try {
    const r = await fetch('/api/where', { signal: AbortSignal.timeout(2200) }), w = r.ok ? await r.json() : {};
    if (COUNTRIES[w.country]) return { code: w.country, region: w.region, city: w.city, lat: w.lat, lon: w.lon };
  } catch { /* fall through to the clock */ }
  const lang = (navigator.language || '').split('-')[1]?.toUpperCase();
  return { code: ZONES[zone()] || (COUNTRIES[lang] ? lang : 'IN'), guess: true };
}

const HELLO = { IN: 'Namaste', NP: 'Namaste', PK: 'Salaam', BD: 'Salaam', LK: 'Ayubowan', AE: 'Marhaba', SA: 'Marhaba', QA: 'Marhaba', KW: 'Marhaba', BH: 'Marhaba', OM: 'Marhaba', EG: 'Marhaba', JO: 'Marhaba', TR: 'Merhaba', ES: 'Hola', MX: 'Hola', AR: 'Hola', CO: 'Hola', PE: 'Hola', CL: 'Hola', FR: 'Bonjour', BE: 'Bonjour', DE: 'Hallo', AT: 'Hallo', NL: 'Hallo', IT: 'Ciao', PT: 'Olá', BR: 'Olá', SE: 'Hej', DK: 'Hej', NO: 'Hei', FI: 'Hei', JP: 'Konnichiwa', KE: 'Jambo', TZ: 'Jambo', ID: 'Halo', MY: 'Hai', PH: 'Kumusta', TH: 'Sawasdee', GR: 'Yassou', PL: 'Cześć', NZ: 'Kia ora', AU: "G'day" };
export const greeting = p => (p.code === 'IN' && p.region === 'PB' ? 'Sat Sri Akal' : HELLO[p.code] || 'Hello');

// Starting prices. Order: one-page, business, premium, store, custom | ads setup, ads monthly, ads + videos | care, automation, AI assistant | Google Maps profile, Google Ads monthly, SEO monthly | Instagram page monthly, 4 reels, logo, WhatsApp Business, QR menu
const PRICES = {
  INR: [2999, 7999, 14999, 19999, 99999, 1499, 9999, 14999, 899, 3999, 7999, 1699, 3999, 4999, 3499, 1999, 1499, 4999, 1299],
  USD: [149, 349, 699, 899, 1899, 79, 199, 399, 29, 199, 349, 49, 199, 249, 179, 99, 79, 39, 59],
  USD_LOW: [89, 199, 399, 549, 1199, 45, 119, 249, 19, 119, 219, 29, 119, 149, 109, 59, 45, 25, 39],
  GBP: [119, 279, 549, 699, 1490, 59, 159, 319, 25, 159, 279, 39, 159, 199, 139, 79, 59, 29, 45],
  EUR: [139, 319, 649, 829, 1750, 69, 179, 369, 27, 179, 319, 45, 179, 229, 159, 89, 69, 35, 55],
  CAD: [199, 469, 949, 1190, 2490, 99, 269, 539, 39, 269, 469, 69, 269, 339, 239, 129, 99, 55, 79],
  AUD: [219, 519, 1040, 1340, 2790, 119, 299, 599, 45, 299, 519, 79, 299, 379, 269, 149, 119, 59, 89],
  NZD: [239, 569, 1140, 1460, 3090, 129, 329, 649, 49, 329, 569, 89, 329, 409, 289, 159, 129, 69, 99],
  SGD: [189, 449, 899, 1150, 2450, 99, 259, 519, 39, 259, 449, 69, 259, 329, 229, 129, 99, 55, 79],
  AED: [499, 1199, 2399, 2999, 6490, 249, 699, 1399, 99, 699, 1199, 169, 699, 869, 599, 349, 259, 139, 219],
  KWD: [42, 98, 195, 250, 530, 22, 56, 115, 8, 56, 98, 14, 56, 70, 49, 28, 21, 11, 18],
  BHD: [52, 120, 240, 310, 660, 27, 69, 139, 10, 69, 120, 18, 69, 86, 60, 35, 26, 14, 22],
  MYR: [349, 799, 1599, 2190, 4790, 179, 449, 949, 69, 449, 849, 119, 449, 559, 399, 229, 179, 95, 149],
  ZAR: [1299, 2999, 5999, 7999, 17900, 649, 1699, 3499, 249, 1699, 3299, 429, 1699, 2099, 1499, 849, 649, 349, 549],
  NGN: [39000, 89000, 169000, 229000, 479000, 19000, 49000, 99000, 7000, 49000, 95000, 12900, 49000, 61000, 43000, 24900, 18900, 10500, 16500],
  KES: [3900, 9900, 18900, 25900, 52900, 1900, 5200, 11500, 690, 5200, 10500, 1290, 5200, 6500, 4500, 2600, 1950, 1050, 1690],
  PKR: [8900, 22900, 42900, 56900, 114000, 4300, 11500, 25900, 1400, 11500, 22900, 2900, 11500, 14500, 9900, 5800, 4300, 2300, 3700],
  BDT: [3500, 9500, 17900, 23900, 47900, 1800, 4800, 10900, 600, 4800, 9500, 1200, 4800, 5900, 4200, 2400, 1800, 950, 1550],
  NPR: [4799, 12799, 23999, 31999, 63999, 2399, 6399, 14399, 799, 6399, 12799, 1599, 6399, 7999, 5599, 3199, 2399, 1299, 2099],
  LKR: [9900, 26900, 49900, 66900, 134000, 4900, 13400, 29900, 1700, 13400, 26900, 3300, 13400, 16700, 11700, 6700, 5000, 2700, 4300],
  PHP: [2490, 5990, 10990, 14990, 29990, 1190, 2990, 6490, 390, 2990, 5990, 790, 2990, 3690, 2690, 1490, 1150, 590, 990],
};
PRICES.SAR = PRICES.QAR = PRICES.AED; PRICES.OMR = PRICES.BHD;
export { PRICES };
let now = PRICES;
// the owner's own prices from the panel
export const withOwn = own => Object.fromEntries(Object.entries({ ...PRICES, ...own }).map(([k, v]) => [k, [...v, ...(PRICES[k] || []).slice(v.length)]])); // a list saved before a package was added still gets that package’s price
export const usePrices = own => { now = withOwn(own); };
export const MONEY = { IN: 'INR', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', SG: 'SGD', AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', MY: 'MYR', ZA: 'ZAR', NG: 'NGN', KE: 'KES', PK: 'PKR', BD: 'BDT', NP: 'NPR', LK: 'LKR', PH: 'PHP' };
for (const c of 'AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES MC AD ME XK BG'.split(' ')) MONEY[c] = 'EUR';
for (const c of 'US PR CH LI NO SE DK IS JP KR HK MO TW IL BN BS BB'.split(' ')) MONEY[c] = 'USD';
export const SIGN = { INR: '₹', USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', NZD: 'NZ$', SGD: 'S$', MYR: 'RM ', ZAR: 'R', NGN: '₦', KES: 'KSh ', PKR: 'Rs ', NPR: 'Rs ', LKR: 'Rs ', BDT: '৳', PHP: '₱' };

// What other companies charge, roughly, in US dollars. Checked on 24 December 2026: a .com address for a year,
// online store software for a month (Shopify Basic) and a small paid server for a month. India has its own prices.
const OTHERS = { domain: 12, store: 39, server: 20 }, RUPEES = { domain: 1200, store: 2000, server: 2000 };
const PER_DOLLAR = { USD: 1, GBP: .782, EUR: .934, CAD: 1.435, AUD: 1.538, NZD: 1.857, SGD: 1.301, AED: 3.673, SAR: 3.75, QAR: 3.64, KWD: .312, BHD: .376, OMR: .384, MYR: 4.176, ZAR: 17.81, NGN: 1398, KES: 130.3, PKR: 276.5, BDT: 125.1, NPR: 148.5, LKR: 333.2, PHP: 64.27 };
const easy = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / p) * p; }; // 1,502 becomes 1,600

export function pricesFor(code) {
  const money = MONEY[code] || 'USD', key = MONEY[code] ? money : 'USD_LOW', sign = SIGN[money] || money + ' ';
  const cash = n => sign + n.toLocaleString(money === 'INR' || money === 'NPR' ? 'en-IN' : 'en-US');
  return {
    money, sign: sign.trim(), cash, num: i => now[key][i], show: i => cash(now[key][i]),
    other: k => (money === 'INR' ? RUPEES[k] : easy(OTHERS[k] * PER_DOLLAR[money])), cut: ['INR', 'GBP', 'EUR', 'AUD'].includes(money) ? '2%' : '3%',
  };
}

// Accepts a phone number or an email in one box
export function readContact(value, dial) {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { email: v };
  if (/[a-z@]/i.test(v)) return null;
  let d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('00')) d = '+' + d.slice(2);
  if (!d.startsWith('+')) d = '+' + (d.startsWith(dial) && d.length > 10 ? d : dial + d.replace(/^0+/, ''));
  const exact = { 91: 13, 1: 12 }[dial]; // India and North America have one fixed length
  if (exact && d.startsWith('+' + dial) && d.length !== exact) return null;
  return /^\+\d{8,15}$/.test(d) ? { phone: d } : null;
}
