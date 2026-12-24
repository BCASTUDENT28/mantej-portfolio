// What each package costs in full: my work, and what other companies charge. Plan order is the one in words.js.
import { MONTHLY, PLANS } from './words.js';

export const PACK = {
  en: {
    who: ['People see your work and call you', 'People read about you and send an enquiry', 'For a business that wants to stand out', 'People pick, pay and order online', 'Bookings, stock and staff in one place', 'Your first ad, set up properly', 'We run your ads every month', 'We make the videos and run the ads', 'We keep your website fresh and safe', 'Every enquiry gets an instant reply', 'Your website answers questions day and night', 'People nearby find you, call you and get the way', 'Be there when someone is looking to buy', 'More people find you on Google, without ads', 'Your page stays busy while you run the shop', 'People stop scrolling and look at your work', 'People remember your shop', 'Customers get an answer even when you are busy', 'People scan and see what you sell'],
    tag: 'A good first choice', get: 'You get', me: 'You pay us', them: 'You pay other companies, in your name',
    online: 'Put online for you, with the safety lock', logins: 'All the logins, and a short lesson',
    site: 'Our work: design, building and testing', ads: 'Our work: setting up your ads', monthly: 'Our work, every month', setup: 'Our work: setup and testing',
    launch: 'Putting it online and teaching you', teach: 'Showing you how it works', inc: 'Included',
    domain: 'Your web address, like yourname.com', year: 'about {p} a year', host: 'Hosting, the place your website lives', free: 'Free to start',
    store: 'Online store software, like Shopify', server: 'Hosting and database', mon: 'about {p} a month',
    cut: 'Payment company', cutP: 'about {p} of each sale', courier: 'Courier', courierP: 'For each parcel', budget: 'Ad money, straight to Meta', budgetP: 'You decide', gads: 'Ad money, straight to Google', gadsP: 'You decide', maps: 'Google', mapsP: 'Free', make: 'Our work, with 2 rounds of changes', wab: 'WhatsApp Business app', wabP: 'Free', fair: 'No false promise of first place, because nobody can promise that',
    tools: 'Email and sheet tools', wa: 'WhatsApp messages, if you want them', waP: 'For each message', ai: 'AI company', aiP: 'By use, up to your limit', none: 'Nothing else to pay',
    start: 'To start', about: 'about {p}', month: '{p} a month', plus: '{p} + ad money', later: 'After that', laterY: 'about {y} a year', laterM: 'about {m} a month and {y} a year', laterUse: 'only what you use',
    note: 'These are starting prices. If you need more, the price goes up, and you see it in writing first. Other companies’ prices were checked in December 2026 and can change.',
    jobs: 'See every job in our work', send: 'Send me this price', listen: 'Listen', stop: 'Stop', share: 'Share', copied: 'Link copied',
  },
  hi: {
    who: ['लोग आपका काम देखें और कॉल करें', 'लोग आपके बारे में पढ़ें और पूछताछ भेजें', 'जिस बिज़नेस को सबसे अलग दिखना है', 'लोग सामान चुनें, पैसे दें और ऑर्डर करें', 'बुकिंग, स्टॉक और स्टाफ एक जगह', 'आपका पहला ad, सही तरीके से', 'हर महीने आपके ads हम चलाएँगे', 'वीडियो भी हम बनाएँगे, ads भी हम चलाएँगे', 'आपकी वेबसाइट नई और सुरक्षित रहे', 'हर पूछताछ को तुरंत जवाब मिले', 'वेबसाइट दिन-रात सवालों के जवाब दे', 'पास के लोग आपको खोजें, कॉल करें और रास्ता पाएँ', 'जब कोई खरीदने के लिए खोजे, तब आप दिखें', 'बिना ads के ज़्यादा लोग आपको Google पर पाएँ', 'आप दुकान संभालें, पेज हम चलाएँगे', 'लोग रुककर आपका काम देखें', 'लोगों को आपकी दुकान याद रहे', 'आप व्यस्त हों तब भी ग्राहक को जवाब मिले', 'लोग स्कैन करें और आपका सामान देखें'],
    tag: 'शुरू करने के लिए अच्छी', get: 'आपको मिलेगा', me: 'हमारे काम के पैसे', them: 'दूसरी कंपनियों के पैसे, आपके नाम पर',
    online: 'वेबसाइट चालू करके देंगे, सुरक्षा वाले ताले के साथ', logins: 'सारे लॉगिन, और चलाना सिखाऊँगा',
    site: 'हमारा काम: डिज़ाइन, बनाना और जाँच', ads: 'हमारा काम: ads की पूरी सेटिंग', monthly: 'हमारा काम, हर महीने', setup: 'हमारा काम: सेटिंग और जाँच',
    launch: 'वेबसाइट चालू करना और आपको सिखाना', teach: 'आपको चलाना सिखाना', inc: 'इसी में शामिल',
    domain: 'आपका वेब पता, जैसे yourname.com', year: 'करीब {p} साल का', host: 'होस्टिंग, जहाँ वेबसाइट रहती है', free: 'शुरू में मुफ़्त',
    store: 'ऑनलाइन दुकान का सॉफ्टवेयर, जैसे Shopify', server: 'होस्टिंग और डेटाबेस', mon: 'करीब {p} महीना',
    cut: 'पेमेंट कंपनी', cutP: 'हर बिक्री का करीब {p}', courier: 'कूरियर', courierP: 'हर पार्सल पर', budget: 'Ad का पैसा, सीधे Meta को', budgetP: 'आप तय करें', gads: 'Ad का पैसा, सीधे Google को', gadsP: 'आप तय करें', maps: 'Google', mapsP: 'मुफ़्त', make: 'हमारा काम, 2 बार बदलाव के साथ', wab: 'WhatsApp Business ऐप', wabP: 'मुफ़्त', fair: 'पहले नंबर का झूठा वादा नहीं, क्योंकि यह वादा कोई नहीं कर सकता',
    tools: 'ईमेल और शीट के टूल', wa: 'WhatsApp मैसेज, अगर चाहिए', waP: 'हर मैसेज पर', ai: 'AI कंपनी', aiP: 'जितना चले, आपकी सीमा तक', none: 'और कोई खर्च नहीं',
    start: 'शुरू करने में', about: 'करीब {p}', month: '{p} महीना', plus: '{p} + ad का पैसा', later: 'उसके बाद', laterY: 'करीब {y} साल का', laterM: 'करीब {m} महीना और {y} साल का', laterUse: 'जितना चले, बस उतना',
    note: 'ये शुरुआती दाम हैं। ज़्यादा काम चाहिए तो दाम बढ़ेगा, और पहले लिखकर मिलेगा। दूसरी कंपनियों के दाम दिसंबर 2026 में देखे गए हैं और बदल सकते हैं।',
    jobs: 'हमारे काम की पूरी लिस्ट देखें', send: 'यह दाम मुझे भेजें', listen: 'सुनें', stop: 'रोकें', share: 'शेयर करें', copied: 'लिंक कॉपी हो गया',
  },
  pa: {
    who: ['ਲੋਕ ਤੁਹਾਡਾ ਕੰਮ ਦੇਖਣ ਅਤੇ ਕਾਲ ਕਰਨ', 'ਲੋਕ ਤੁਹਾਡੇ ਬਾਰੇ ਪੜ੍ਹਨ ਅਤੇ ਪੁੱਛਗਿੱਛ ਭੇਜਣ', 'ਜਿਸ ਬਿਜ਼ਨਸ ਨੇ ਸਭ ਤੋਂ ਵੱਖਰਾ ਦਿਸਣਾ ਹੈ', 'ਲੋਕ ਸਾਮਾਨ ਚੁਣਨ, ਪੈਸੇ ਦੇਣ ਅਤੇ ਆਰਡਰ ਕਰਨ', 'ਬੁਕਿੰਗ, ਸਟਾਕ ਅਤੇ ਸਟਾਫ ਇੱਕੋ ਥਾਂ', 'ਤੁਹਾਡਾ ਪਹਿਲਾ ad, ਸਹੀ ਤਰੀਕੇ ਨਾਲ', 'ਹਰ ਮਹੀਨੇ ਤੁਹਾਡੇ ads ਅਸੀਂ ਚਲਾਵਾਂਗੇ', 'ਵੀਡੀਓ ਵੀ ਅਸੀਂ ਬਣਾਵਾਂਗੇ, ads ਵੀ ਅਸੀਂ ਚਲਾਵਾਂਗੇ', 'ਤੁਹਾਡੀ ਵੈੱਬਸਾਈਟ ਨਵੀਂ ਅਤੇ ਸੁਰੱਖਿਅਤ ਰਹੇ', 'ਹਰ ਪੁੱਛਗਿੱਛ ਨੂੰ ਤੁਰੰਤ ਜਵਾਬ ਮਿਲੇ', 'ਵੈੱਬਸਾਈਟ ਦਿਨ-ਰਾਤ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦੇਵੇ', 'ਨੇੜੇ ਦੇ ਲੋਕ ਤੁਹਾਨੂੰ ਲੱਭਣ, ਕਾਲ ਕਰਨ ਅਤੇ ਰਸਤਾ ਪਾਉਣ', 'ਜਦੋਂ ਕੋਈ ਖਰੀਦਣ ਲਈ ਲੱਭੇ, ਤਾਂ ਤੁਸੀਂ ਦਿਸੋ', 'ਬਿਨਾਂ ads ਦੇ ਵੱਧ ਲੋਕ ਤੁਹਾਨੂੰ Google ’ਤੇ ਲੱਭਣ', 'ਤੁਸੀਂ ਦੁਕਾਨ ਸੰਭਾਲੋ, ਪੇਜ ਅਸੀਂ ਚਲਾਵਾਂਗੇ', 'ਲੋਕ ਰੁਕ ਕੇ ਤੁਹਾਡਾ ਕੰਮ ਦੇਖਣ', 'ਲੋਕਾਂ ਨੂੰ ਤੁਹਾਡੀ ਦੁਕਾਨ ਯਾਦ ਰਹੇ', 'ਤੁਸੀਂ ਰੁੱਝੇ ਹੋਵੋ ਤਾਂ ਵੀ ਗਾਹਕ ਨੂੰ ਜਵਾਬ ਮਿਲੇ', 'ਲੋਕ ਸਕੈਨ ਕਰਨ ਅਤੇ ਤੁਹਾਡਾ ਸਾਮਾਨ ਦੇਖਣ'],
    tag: 'ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਵਧੀਆ', get: 'ਤੁਹਾਨੂੰ ਮਿਲੇਗਾ', me: 'ਸਾਡੇ ਕੰਮ ਦੇ ਪੈਸੇ', them: 'ਦੂਜੀਆਂ ਕੰਪਨੀਆਂ ਦੇ ਪੈਸੇ, ਤੁਹਾਡੇ ਨਾਂ ’ਤੇ',
    online: 'ਵੈੱਬਸਾਈਟ ਚਾਲੂ ਕਰਕੇ ਦੇਵਾਂਗੇ, ਸੁਰੱਖਿਆ ਵਾਲੇ ਤਾਲੇ ਨਾਲ', logins: 'ਸਾਰੇ ਲਾਗਇਨ, ਅਤੇ ਚਲਾਉਣਾ ਸਿਖਾਵਾਂਗੇ',
    site: 'ਸਾਡਾ ਕੰਮ: ਡਿਜ਼ਾਈਨ, ਬਣਾਉਣਾ ਅਤੇ ਜਾਂਚ', ads: 'ਸਾਡਾ ਕੰਮ: ads ਦੀ ਪੂਰੀ ਸੈਟਿੰਗ', monthly: 'ਸਾਡਾ ਕੰਮ, ਹਰ ਮਹੀਨੇ', setup: 'ਸਾਡਾ ਕੰਮ: ਸੈਟਿੰਗ ਅਤੇ ਜਾਂਚ',
    launch: 'ਵੈੱਬਸਾਈਟ ਚਾਲੂ ਕਰਨਾ ਅਤੇ ਤੁਹਾਨੂੰ ਸਿਖਾਉਣਾ', teach: 'ਤੁਹਾਨੂੰ ਚਲਾਉਣਾ ਸਿਖਾਉਣਾ', inc: 'ਇਸੇ ਵਿੱਚ ਸ਼ਾਮਲ',
    domain: 'ਤੁਹਾਡਾ ਵੈੱਬ ਪਤਾ, ਜਿਵੇਂ yourname.com', year: 'ਲਗਭਗ {p} ਸਾਲ ਦਾ', host: 'ਹੋਸਟਿੰਗ, ਜਿੱਥੇ ਵੈੱਬਸਾਈਟ ਰਹਿੰਦੀ ਹੈ', free: 'ਸ਼ੁਰੂ ਵਿੱਚ ਮੁਫ਼ਤ',
    store: 'ਆਨਲਾਈਨ ਦੁਕਾਨ ਦਾ ਸਾਫਟਵੇਅਰ, ਜਿਵੇਂ Shopify', server: 'ਹੋਸਟਿੰਗ ਅਤੇ ਡਾਟਾਬੇਸ', mon: 'ਲਗਭਗ {p} ਮਹੀਨਾ',
    cut: 'ਪੇਮੈਂਟ ਕੰਪਨੀ', cutP: 'ਹਰ ਵਿਕਰੀ ਦਾ ਲਗਭਗ {p}', courier: 'ਕੋਰੀਅਰ', courierP: 'ਹਰ ਪਾਰਸਲ ’ਤੇ', budget: 'Ad ਦਾ ਪੈਸਾ, ਸਿੱਧਾ Meta ਨੂੰ', budgetP: 'ਤੁਸੀਂ ਤੈਅ ਕਰੋ', gads: 'Ad ਦਾ ਪੈਸਾ, ਸਿੱਧਾ Google ਨੂੰ', gadsP: 'ਤੁਸੀਂ ਤੈਅ ਕਰੋ', maps: 'Google', mapsP: 'ਮੁਫ਼ਤ', make: 'ਸਾਡਾ ਕੰਮ, 2 ਵਾਰ ਬਦਲਾਅ ਨਾਲ', wab: 'WhatsApp Business ਐਪ', wabP: 'ਮੁਫ਼ਤ', fair: 'ਪਹਿਲੇ ਨੰਬਰ ਦਾ ਝੂਠਾ ਵਾਅਦਾ ਨਹੀਂ, ਕਿਉਂਕਿ ਇਹ ਵਾਅਦਾ ਕੋਈ ਨਹੀਂ ਕਰ ਸਕਦਾ',
    tools: 'ਈਮੇਲ ਅਤੇ ਸ਼ੀਟ ਦੇ ਟੂਲ', wa: 'WhatsApp ਮੈਸੇਜ, ਜੇ ਚਾਹੀਦੇ ਹੋਣ', waP: 'ਹਰ ਮੈਸੇਜ ’ਤੇ', ai: 'AI ਕੰਪਨੀ', aiP: 'ਜਿੰਨਾ ਚੱਲੇ, ਤੁਹਾਡੀ ਹੱਦ ਤੱਕ', none: 'ਹੋਰ ਕੋਈ ਖਰਚਾ ਨਹੀਂ',
    start: 'ਸ਼ੁਰੂ ਕਰਨ ਵਿੱਚ', about: 'ਲਗਭਗ {p}', month: '{p} ਮਹੀਨਾ', plus: '{p} + ad ਦਾ ਪੈਸਾ', later: 'ਉਸ ਤੋਂ ਬਾਅਦ', laterY: 'ਲਗਭਗ {y} ਸਾਲ ਦਾ', laterM: 'ਲਗਭਗ {m} ਮਹੀਨਾ ਅਤੇ {y} ਸਾਲ ਦਾ', laterUse: 'ਜਿੰਨਾ ਚੱਲੇ, ਬੱਸ ਓਨਾ',
    note: 'ਇਹ ਸ਼ੁਰੂਆਤੀ ਰੇਟ ਹਨ। ਵੱਧ ਕੰਮ ਚਾਹੀਦਾ ਹੈ ਤਾਂ ਰੇਟ ਵਧੇਗਾ, ਅਤੇ ਪਹਿਲਾਂ ਲਿਖ ਕੇ ਮਿਲੇਗਾ। ਦੂਜੀਆਂ ਕੰਪਨੀਆਂ ਦੇ ਰੇਟ ਦਸੰਬਰ 2026 ਵਿੱਚ ਦੇਖੇ ਗਏ ਹਨ ਅਤੇ ਬਦਲ ਸਕਦੇ ਹਨ।',
    jobs: 'ਸਾਡੇ ਕੰਮ ਦੀ ਪੂਰੀ ਲਿਸਟ ਦੇਖੋ', send: 'ਇਹ ਰੇਟ ਮੈਨੂੰ ਭੇਜੋ', listen: 'ਸੁਣੋ', stop: 'ਰੋਕੋ', share: 'ਸ਼ੇਅਰ ਕਰੋ', copied: 'ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ',
  },
};

// My lines and other companies' lines, for each plan
const MINE = i => (i < 5 ? ['site', 'launch'] : i === 5 ? ['ads', 'teach'] : i === 15 || i === 16 ? ['make'] : MONTHLY.has(i) ? ['monthly'] : ['setup', 'teach']);
const THEIRS = [['domain', 'host'], ['domain', 'host'], ['domain', 'host'], ['domain', 'store', 'cut', 'courier'], ['domain', 'server'], ['budget'], ['budget'], ['budget'], [], ['tools', 'wa'], ['ai'], ['maps'], ['gads'], ['maps'], [], [], [], ['wab'], ['host']];

export const packSay = (lang, k, v = {}) => (PACK[lang]?.[k] ?? PACK.en[k]).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');

// Everything one bill needs, in the visitor's language and money
export function packOf(i, lang, prices) {
  const t = (k, v) => packSay(lang, k, v), { cash, other } = prices, my = prices.num(i), monthly = MONTHLY.has(i), rows = THEIRS[i];
  const month = rows.includes('store') ? other('store') : rows.includes('server') ? other('server') : 0, year = rows.includes('domain') ? other('domain') : 0;
  const price = { domain: () => t('year', { p: cash(year) }), host: () => t('free'), tools: () => t('free'), store: () => t('mon', { p: cash(month) }), server: () => t('mon', { p: cash(month) }), cut: () => t('cutP', { p: prices.cut }) };
  const p = monthly ? t('month', { p: cash(my) }) : cash(my), ads = rows.includes('budget') || rows.includes('gads');
  return {
    name: PLANS[lang][i][0], who: PACK[lang].who[i], price: p, first: i === 1, share: year ? my / (my + year + month) : 1,
    gets: [...PLANS[lang][i].slice(1), ...(i < 5 ? [t('online'), t('logins')] : i === 13 ? [t('fair')] : [])],
    mine: MINE(i).map((k, n) => [t(k), n ? t('inc') : p]),
    theirs: rows.length ? rows.map(k => [t(k), (price[k] || (() => t(k + 'P')))()]) : [[t('none'), '']],
    start: ads ? t('plus', { p }) : year ? t('about', { p: cash(my + year + month) }) : p,
    later: month ? t('laterM', { m: cash(month), y: cash(year) }) : year ? t('laterY', { y: cash(year) }) : i === 9 || i === 10 ? t('laterUse') : '',
  };
}
