// Text and data for what-you-pay-for.html. English page text sits in the HTML itself (data-t).

// What happens after one tap. Each row: part, plain words, what the code does, milliseconds, kind (wait, halt, later)
export const TAPS = [
  { rows: [
    ['Screen', 'The button locks, so a second tap can’t order twice', 'Idempotency-Key: 7f3c9a', 2],
    ['Network', 'A private, encrypted line opens', 'TLS 1.3 handshake', 46],
    ['Safety', 'Robots and endless clicks are turned away', 'rate limit per visitor', 3],
    ['Login', 'The server checks who is asking', 'session cookie → customer 1042', 7],
    ['API', 'Every box on the form is checked again', 'schema.parse(body)', 2],
    ['Database', 'The price is read fresh, never taken from the phone', 'SELECT price FROM products WHERE id = $1', 9],
    ['Database', 'One piece is put aside for this customer', 'UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0', 12],
    ['Payments', 'The payment company opens a payment', 'POST /v1/orders', 280],
    ['Payments', 'The customer approves it with their bank', 'UPI PIN or 3-D Secure', 1400, 'wait'],
    ['Payments', 'The payment company calls back, and its signature is checked', 'HMAC-SHA256 matches', 8],
    ['Database', 'The order is saved as paid, all of it or none of it', 'BEGIN … COMMIT', 11],
    ['Messages', 'The receipt and your alert join a queue', 'queue.add("order.paid")', 4, 'later'],
    ['Screen', '“Order placed” appears', '201 Created', 15],
  ] },
  { rows: [
    ['Screen', 'Two phones tap Pay at the same moment', 'POST /orders, twice', 2],
    ['API', 'Both requests are checked', 'schema.parse(body)', 3],
    ['Database', 'The first one takes the last piece', 'UPDATE … WHERE stock > 0 → 1 row', 9],
    ['Database', 'The second one finds nothing left', 'UPDATE … WHERE stock > 0 → 0 rows', 6, 'halt'],
    ['Payments', 'No payment is opened for the second customer', 'skipped', 1],
    ['Screen', 'They see “Just sold out” before paying anything', '409 Conflict', 12],
    ['Payments', 'The first customer pays as normal', 'payment captured', 1400, 'wait'],
    ['Database', 'Their order is saved', 'COMMIT', 11],
  ] },
  { rows: [
    ['Payments', 'The customer approves the payment', 'payment captured', 1400, 'wait'],
    ['Network', 'Their internet drops before the page can answer', 'ERR_INTERNET_DISCONNECTED', 60, 'halt'],
    ['Payments', 'The payment company tells your server directly', 'POST /webhooks/payment', 240],
    ['Safety', 'The call is proven to be genuine', 'HMAC-SHA256 matches', 8],
    ['Database', 'The order is marked as paid', 'UPDATE orders SET status = \'paid\'', 11],
    ['Messages', 'You and the customer are told', 'queue.add("order.paid")', 4, 'later'],
    ['Screen', 'The phone comes back online and asks again', 'same Idempotency-Key', 420, 'wait'],
    ['API', 'It gets the same order back, not a second one', '200 OK, order 5081', 9],
  ] },
  { rows: [
    ['Screen', 'Someone edits the page and changes {p} to 1', 'body.total = 1', 5],
    ['API', 'The request arrives looking normal', 'schema.parse(body)', 2],
    ['Database', 'The real price is read from the database', 'SELECT price FROM products WHERE id = $1', 9],
    ['Safety', 'The two totals don’t match', 'total !== price * qty', 1, 'halt'],
    ['API', 'The order is refused', '422 Unprocessable Content', 3],
    ['Safety', 'The attempt is written down', 'log.warn("price_mismatch")', 2],
    ['Payments', 'No payment is opened', 'skipped', 1],
  ] },
];

// The same job in every language: add up a cart
export const CODE = [
  ['javascript', 'JavaScript', 'Every website uses it.', 'const total = items =>\n  items.reduce((sum, i) => sum + i.price * i.qty, 0);'],
  ['typescript', 'TypeScript', 'JavaScript that points out mistakes before your customers do.', 'type Item = { price: number; qty: number };\n\nconst total = (items: Item[]): number =>\n  items.reduce((sum, i) => sum + i.price * i.qty, 0);'],
  ['python', 'Python', 'Behind most AI, reports and automation.', 'def total(items):\n    return sum(i["price"] * i["qty"] for i in items)'],
  ['postgresql', 'SQL', 'The language databases answer to.', 'SELECT SUM(price * qty) AS total\nFROM cart_items\nWHERE cart_id = 5081;'],
  ['php', 'PHP', 'WordPress is written in it.', 'function total(array $items): int {\n    return array_sum(array_map(\n        fn($i) => $i[\'price\'] * $i[\'qty\'], $items\n    ));\n}'],
  ['java', 'Java', 'Banks, airlines and large companies run on it.', 'record Item(int price, int qty) {}\n\nstatic int total(List<Item> items) {\n    return items.stream()\n        .mapToInt(i -> i.price() * i.qty())\n        .sum();\n}'],
  ['kotlin', 'Kotlin', 'The main language for Android apps.', 'data class Item(val price: Int, val qty: Int)\n\nfun total(items: List<Item>) =\n    items.sumOf { it.price * it.qty }'],
  ['swift', 'Swift', 'The main language for iPhone apps.', 'struct Item { let price, qty: Int }\n\nfunc total(_ items: [Item]) -> Int {\n    items.reduce(0) { $0 + $1.price * $1.qty }\n}'],
  ['dart', 'Dart', 'One app for Android and iPhone, through Flutter.', 'class Item {\n  final int price, qty;\n  const Item(this.price, this.qty);\n}\n\nint total(List<Item> items) =>\n    items.fold(0, (sum, i) => sum + i.price * i.qty);'],
  ['go', 'Go', 'Made at Google for servers with heavy traffic.', 'type Item struct{ Price, Qty int }\n\nfunc total(items []Item) int {\n    sum := 0\n    for _, i := range items {\n        sum += i.Price * i.Qty\n    }\n    return sum\n}'],
  ['rust', 'Rust', 'Very fast, and strict about safety.', 'struct Item { price: u32, qty: u32 }\n\nfn total(items: &[Item]) -> u32 {\n    items.iter().map(|i| i.price * i.qty).sum()\n}'],
  ['csharp', 'C#', 'Windows software and many games.', 'record Item(int Price, int Qty);\n\nstatic int Total(IEnumerable<Item> items) =>\n    items.Sum(i => i.Price * i.Qty);'],
  ['cplusplus', 'C++', 'Games, browsers and machines.', 'struct Item { int price, qty; };\n\nint total(const std::vector<Item>& items) {\n    int sum = 0;\n    for (const auto& i : items) sum += i.price * i.qty;\n    return sum;\n}'],
  ['c', 'C', 'The language underneath most others.', 'typedef struct { int price, qty; } Item;\n\nint total(const Item *items, int n) {\n    int sum = 0;\n    for (int i = 0; i < n; i++)\n        sum += items[i].price * items[i].qty;\n    return sum;\n}'],
  ['ruby', 'Ruby', 'Shopify was first built with it.', 'def total(items)\n  items.sum { |i| i[:price] * i[:qty] }\nend'],
  ['scala', 'Scala', 'Used for very large data.', 'case class Item(price: Int, qty: Int)\n\ndef total(items: List[Item]): Int =\n  items.map(i => i.price * i.qty).sum'],
  ['r', 'R', 'Made for statistics.', 'total <- function(items) {\n  sum(items$price * items$qty)\n}'],
  ['gnubash', 'Bash', 'Commands typed straight to a server.', 'total=0\nwhile read -r price qty; do\n  total=$((total + price * qty))\ndone < cart.txt\necho "$total"'],
  ['html5', 'HTML', 'Puts the answer on the page.', '<p>\n  Total: <output id="total">1,248</output>\n</p>'],
  ['css', 'CSS', 'Makes the answer look right.', '#total {\n  font-weight: 700;\n  font-variant-numeric: tabular-nums;\n}'],
];

// The bill. Plan number from words.js, then item keys in order.
export const BILL = {
  0: 'd1 d2 d3 p1 p5 l1 l3 l4 l6', 1: 'd1 d2 d3 p2 p5 p6 l1 l2 l3 l4 l6', 2: 'd1 d4 d2 d3 p2 p5 p6 b1 l1 l2 l3 l4 l6',
  3: 'd1 d2 d3 p3 p5 b2 b3 b4 b5 b6 l1 l3 l4 l5 l6', 4: 'd1 d2 d3 p4 b3 b7 b8 l1 l3 l4 l7 l6', 6: 'a1 a2 a3 a4 a5 a6', 10: 'h1 h2 h3 h4 h5',
};

export const PAY = {
  en: {
    count: '{n} jobs', once: 'From {p}, one time', month: 'From {p} a month', buy: 'Pay {p}', again: 'Tap again',
    uses: { w: 'A small website uses about {n} of these.', s: 'An online store can use about {n} of these.', b: 'A custom system can use about {n} of these.', a: 'An ads campaign uses about {n} of these.', h: 'An AI helper uses about {n} of these.', m: '{n} of these are in the sites I have built, including this one.' },
    ends: ['Order placed. You get an alert and the customer gets a receipt.', 'One piece, one order. Nobody pays for something you don’t have.', 'Paid once, ordered once, even on bad internet.', 'The real price wins. The browser is never trusted.'],
    d1: 'A layout drawn for your business', d2: 'Fits small phones, tablets and laptops', d3: 'Your photos cropped and made light', d4: 'Motion or 3D made for you',
    p1: 'One page with services, photos and map', p2: 'Up to 6 pages', p3: 'Product, cart and checkout pages', p4: 'Screens for customers and for staff', p5: 'Call and WhatsApp buttons', p6: 'Enquiry form that catches wrong numbers',
    b1: 'Change text and photos yourself', b2: 'Admin panel for products and orders', b3: 'Database with backups', b4: 'Online payments, including failed ones', b5: 'Delivery areas and charges', b6: 'An alert for every order', b7: 'Logins with separate roles', b8: 'Stock, bookings or both',
    l1: 'Domain connected and padlock switched on', l2: 'Basic setup so Google can find you', l3: 'Speed checked on a slow connection', l4: 'Every button and form tried before launch', l5: 'Automatic tests on the checkout', l6: 'Logins handed to you, with a short lesson', l7: 'Automatic tests on the main steps',
    a1: 'Up to 2 campaigns', a2: 'Fresh ad designs', a3: 'Audiences tested against each other', a4: 'Ads that waste money stopped', a5: 'Tracking checked, so the numbers are real', a6: 'A plain report each month',
    h1: 'Answers common questions on your site', h2: 'Uses only your own information', h3: 'Says when it doesn’t know, and gives your number', h4: 'Tried with real questions before launch', h5: 'Limits, so strangers can’t run up your cost',
  },
  hi: {
    count: '{n} काम', once: '{p} से शुरू, एक बार', month: '{p} से शुरू, हर महीने', buy: '{p} दें', again: 'फिर से दबाएँ',
    uses: { w: 'एक छोटी वेबसाइट में इनमें से करीब {n} लगते हैं।', s: 'ऑनलाइन दुकान में इनमें से करीब {n} लग सकते हैं।', b: 'कस्टम सिस्टम में इनमें से करीब {n} लग सकते हैं।', a: 'Ads के कैंपेन में इनमें से करीब {n} लगते हैं।', h: 'AI सहायक में इनमें से करीब {n} लगते हैं।', m: 'इनमें से {n} मेरी बनाई साइटों में लगे हैं, इस साइट में भी।' },
    ends: ['ऑर्डर हो गया। आपको सूचना और ग्राहक को रसीद मिलती है।', 'एक पीस, एक ऑर्डर। जो चीज़ है ही नहीं, उसके पैसे कोई नहीं देता।', 'एक बार पैसे, एक ही ऑर्डर, चाहे इंटरनेट खराब हो।', 'असली दाम ही चलता है। फोन से आए दाम पर भरोसा नहीं।'],
    d1: 'आपके बिज़नेस के लिए बना डिज़ाइन', d2: 'छोटे फोन, टैबलेट और लैपटॉप पर ठीक', d3: 'आपकी फोटो काटकर हल्की की हुई', d4: 'आपके लिए मोशन या 3D',
    p1: 'एक पेज: काम, फोटो और नक्शा', p2: '6 पेज तक', p3: 'सामान, कार्ट और पेमेंट के पेज', p4: 'ग्राहक और स्टाफ की अलग स्क्रीन', p5: 'कॉल और WhatsApp बटन', p6: 'पूछताछ का फॉर्म जो गलत नंबर पकड़े',
    b1: 'फोटो और लिखाई खुद बदलें', b2: 'सामान और ऑर्डर का पैनल', b3: 'डेटाबेस और बैकअप', b4: 'ऑनलाइन पेमेंट, फेल हुए पेमेंट भी संभले', b5: 'डिलीवरी के इलाके और खर्च', b6: 'हर ऑर्डर की सूचना', b7: 'अलग-अलग लॉगिन और अधिकार', b8: 'स्टॉक, बुकिंग या दोनों',
    l1: 'डोमेन जुड़ा और ताला (HTTPS) चालू', l2: 'Google पर मिलने की शुरुआती सेटिंग', l3: 'धीमे इंटरनेट पर स्पीड की जाँच', l4: 'चालू करने से पहले हर बटन और फॉर्म की जाँच', l5: 'पेमेंट की अपने आप जाँच', l6: 'सारे लॉगिन आपको, साथ में छोटा सा सिखाना', l7: 'मुख्य कामों की अपने आप जाँच',
    a1: '2 कैंपेन तक', a2: 'नए ad डिज़ाइन', a3: 'अलग-अलग ग्राहकों पर परख', a4: 'पैसा बर्बाद करने वाले ads बंद', a5: 'ट्रैकिंग की जाँच, ताकि नंबर असली हों', a6: 'हर महीने सीधी रिपोर्ट',
    h1: 'साइट पर आम सवालों के जवाब', h2: 'सिर्फ आपकी दी हुई जानकारी', h3: 'न पता हो तो साफ बोले और आपका नंबर दे', h4: 'चालू करने से पहले असली सवालों से जाँच', h5: 'सीमा तय, ताकि कोई आपका खर्च न बढ़ाए',
  },
  pa: {
    count: '{n} ਕੰਮ', once: '{p} ਤੋਂ ਸ਼ੁਰੂ, ਇੱਕ ਵਾਰ', month: '{p} ਤੋਂ ਸ਼ੁਰੂ, ਹਰ ਮਹੀਨੇ', buy: '{p} ਦਿਓ', again: 'ਫਿਰ ਦਬਾਓ',
    uses: { w: 'ਛੋਟੀ ਵੈੱਬਸਾਈਟ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਲਗਭਗ {n} ਲੱਗਦੇ ਹਨ।', s: 'ਆਨਲਾਈਨ ਦੁਕਾਨ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਲਗਭਗ {n} ਲੱਗ ਸਕਦੇ ਹਨ।', b: 'ਕਸਟਮ ਸਿਸਟਮ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਲਗਭਗ {n} ਲੱਗ ਸਕਦੇ ਹਨ।', a: 'Ads ਦੀ ਕੈਂਪੇਨ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਲਗਭਗ {n} ਲੱਗਦੇ ਹਨ।', h: 'AI ਸਹਾਇਕ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਲਗਭਗ {n} ਲੱਗਦੇ ਹਨ।', m: 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ {n} ਮੇਰੀਆਂ ਬਣਾਈਆਂ ਸਾਈਟਾਂ ਵਿੱਚ ਹਨ, ਇਸ ਸਾਈਟ ਵਿੱਚ ਵੀ।' },
    ends: ['ਆਰਡਰ ਹੋ ਗਿਆ। ਤੁਹਾਨੂੰ ਸੂਚਨਾ ਅਤੇ ਗਾਹਕ ਨੂੰ ਰਸੀਦ ਮਿਲਦੀ ਹੈ।', 'ਇੱਕ ਪੀਸ, ਇੱਕ ਆਰਡਰ। ਜੋ ਚੀਜ਼ ਹੈ ਹੀ ਨਹੀਂ, ਉਸ ਦੇ ਪੈਸੇ ਕੋਈ ਨਹੀਂ ਦਿੰਦਾ।', 'ਇੱਕ ਵਾਰ ਪੈਸੇ, ਇੱਕੋ ਆਰਡਰ, ਭਾਵੇਂ ਇੰਟਰਨੈੱਟ ਖਰਾਬ ਹੋਵੇ।', 'ਅਸਲੀ ਰੇਟ ਹੀ ਚੱਲਦਾ ਹੈ। ਫੋਨ ਤੋਂ ਆਏ ਰੇਟ ’ਤੇ ਭਰੋਸਾ ਨਹੀਂ।'],
    d1: 'ਤੁਹਾਡੇ ਬਿਜ਼ਨਸ ਲਈ ਬਣਿਆ ਡਿਜ਼ਾਈਨ', d2: 'ਛੋਟੇ ਫੋਨ, ਟੈਬਲੇਟ ਅਤੇ ਲੈਪਟਾਪ ’ਤੇ ਠੀਕ', d3: 'ਤੁਹਾਡੀਆਂ ਫੋਟੋਆਂ ਕੱਟ ਕੇ ਹਲਕੀਆਂ', d4: 'ਤੁਹਾਡੇ ਲਈ ਮੋਸ਼ਨ ਜਾਂ 3D',
    p1: 'ਇੱਕ ਪੇਜ: ਕੰਮ, ਫੋਟੋਆਂ ਅਤੇ ਨਕਸ਼ਾ', p2: '6 ਪੇਜ ਤੱਕ', p3: 'ਸਾਮਾਨ, ਕਾਰਟ ਅਤੇ ਪੇਮੈਂਟ ਦੇ ਪੇਜ', p4: 'ਗਾਹਕ ਅਤੇ ਸਟਾਫ ਦੀਆਂ ਵੱਖਰੀਆਂ ਸਕ੍ਰੀਨਾਂ', p5: 'ਕਾਲ ਅਤੇ WhatsApp ਬਟਨ', p6: 'ਪੁੱਛਗਿੱਛ ਦਾ ਫਾਰਮ ਜੋ ਗਲਤ ਨੰਬਰ ਫੜੇ',
    b1: 'ਫੋਟੋਆਂ ਅਤੇ ਲਿਖਤ ਆਪ ਬਦਲੋ', b2: 'ਸਾਮਾਨ ਅਤੇ ਆਰਡਰਾਂ ਦਾ ਪੈਨਲ', b3: 'ਡਾਟਾਬੇਸ ਅਤੇ ਬੈਕਅੱਪ', b4: 'ਆਨਲਾਈਨ ਪੇਮੈਂਟ, ਫੇਲ੍ਹ ਹੋਏ ਵੀ ਸੰਭਲਣ', b5: 'ਡਿਲੀਵਰੀ ਦੇ ਇਲਾਕੇ ਅਤੇ ਖਰਚਾ', b6: 'ਹਰ ਆਰਡਰ ਦੀ ਸੂਚਨਾ', b7: 'ਵੱਖਰੇ ਲਾਗਇਨ ਅਤੇ ਅਧਿਕਾਰ', b8: 'ਸਟਾਕ, ਬੁਕਿੰਗ ਜਾਂ ਦੋਵੇਂ',
    l1: 'ਡੋਮੇਨ ਜੁੜਿਆ ਅਤੇ ਤਾਲਾ (HTTPS) ਚਾਲੂ', l2: 'Google ’ਤੇ ਲੱਭਣ ਦੀ ਮੁੱਢਲੀ ਸੈਟਿੰਗ', l3: 'ਹੌਲੀ ਇੰਟਰਨੈੱਟ ’ਤੇ ਸਪੀਡ ਦੀ ਜਾਂਚ', l4: 'ਚਾਲੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਬਟਨ ਅਤੇ ਫਾਰਮ ਦੀ ਜਾਂਚ', l5: 'ਪੇਮੈਂਟ ਦੀ ਆਪਣੇ ਆਪ ਜਾਂਚ', l6: 'ਸਾਰੇ ਲਾਗਇਨ ਤੁਹਾਨੂੰ, ਨਾਲ ਛੋਟਾ ਜਿਹਾ ਸਿਖਾਉਣਾ', l7: 'ਮੁੱਖ ਕੰਮਾਂ ਦੀ ਆਪਣੇ ਆਪ ਜਾਂਚ',
    a1: '2 ਕੈਂਪੇਨ ਤੱਕ', a2: 'ਨਵੇਂ ad ਡਿਜ਼ਾਈਨ', a3: 'ਵੱਖ-ਵੱਖ ਗਾਹਕਾਂ ’ਤੇ ਪਰਖ', a4: 'ਪੈਸਾ ਖਰਾਬ ਕਰਨ ਵਾਲੇ ads ਬੰਦ', a5: 'ਟਰੈਕਿੰਗ ਦੀ ਜਾਂਚ, ਤਾਂ ਜੋ ਨੰਬਰ ਅਸਲੀ ਹੋਣ', a6: 'ਹਰ ਮਹੀਨੇ ਸਿੱਧੀ ਰਿਪੋਰਟ',
    h1: 'ਸਾਈਟ ’ਤੇ ਆਮ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ', h2: 'ਸਿਰਫ਼ ਤੁਹਾਡੀ ਦਿੱਤੀ ਜਾਣਕਾਰੀ', h3: 'ਨਾ ਪਤਾ ਹੋਵੇ ਤਾਂ ਸਾਫ਼ ਦੱਸੇ ਅਤੇ ਤੁਹਾਡਾ ਨੰਬਰ ਦੇਵੇ', h4: 'ਚਾਲੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਅਸਲੀ ਸਵਾਲਾਂ ਨਾਲ ਜਾਂਚ', h5: 'ਹੱਦ ਤੈਅ, ਤਾਂ ਜੋ ਕੋਈ ਤੁਹਾਡਾ ਖਰਚਾ ਨਾ ਵਧਾਏ',
  },
};

// Page text, matched by data-t
export const PAYPAGE = {
  hi: {
    h1b: 'छोटा सा शब्द है।', heroP: 'इसके नीचे नौ परतें काम करती हैं। देखिए आपके पैसे कहाँ लगते हैं, सीधी भाषा में।', toBill: 'बिल देखें',
    L1: 'डिज़ाइन', L1p: 'नज़र पहले कहाँ जाए और अंगूठा कहाँ दबाए।', L2: 'फ्रंटएंड', L2p: 'वेबसाइट का वह हिस्सा जो आप देखते और छूते हैं।', L3: 'API', L3p: 'वेटर की तरह। ऑर्डर रसोई तक ले जाता है और जवाब लाता है।',
    L4: 'लॉगिन और अधिकार', L4p: 'ताला। ग्राहक सिर्फ अपने ऑर्डर देखे, सबके ऑर्डर सिर्फ आप।', L5: 'डेटाबेस', L5p: 'याददाश्त। हर सामान, ग्राहक और ऑर्डर संभालकर।', L6: 'पेमेंट', L6p: 'गल्ला। पैसा ग्राहक के बैंक से आपके बैंक तक।',
    L7: 'मैसेज', L7p: 'वह सहायक जो हर ऑर्डर बताना कभी नहीं भूलता।', L8: 'जाँच और सुरक्षा', L8p: 'कोई और तोड़े, उससे पहले खुद तोड़कर देखना।', L9: 'होस्टिंग और लॉन्च', L9p: 'दुकान की जगह। रात भर खुली, हर देश में।',
    tapH: 'एक बार दबाया। अंदर कितना कुछ हुआ।', tapP: 'Pay दबाएँ और अंदर का काम धीमी रफ्तार में देखें।', t0: 'सब ठीक चले', t1: 'आखिरी पीस, दो ग्राहक', t2: 'पैसे देकर इंटरनेट बंद', t3: 'कोई दाम बदल दे', cart: 'आपका कार्ट', tapNote: 'समय उदाहरण के लिए है और धीमा करके दिखाया गया है।',
    codeH: 'एक ही हिसाब, 20 भाषाओं में', codeP: 'हर भाषा कार्ट का जोड़ अपने ढंग से करती है। किसी पर दबाएँ। ज़्यादातर वेबसाइट को इनमें से चार-पाँच ही चाहिए।',
    wallH: '130 औज़ार, और सही वाला चुनना', wallP: 'चुनें कि आपको क्या चाहिए और देखें कौन से जलते हैं।', jw: 'वेबसाइट', js: 'ऑनलाइन दुकान', jb: 'कस्टम सिस्टम', ja: 'Meta Ads', jh: 'AI सहायक', jm: 'मेरी बनाई साइटों में', wallNote: 'लोगो उनकी कंपनियों के हैं। MantejTech उनका हिस्सा नहीं है।',
    billH: 'बिल, एक-एक काम के साथ', othersH: 'ये पैसे दूसरों को जाते हैं, आपके नाम पर', o1: 'डोमेन का नाम, हर साल', o2: 'होस्टिंग, वेबसाइट कितनी बड़ी है उस पर', o3: 'पेमेंट कंपनी की हर बिक्री पर छोटी फीस', o4: 'Ad का बजट, सीधे Meta को', othersP: 'शुरू करने से पहले मैं हर एक का दाम बता दूँगा।', allRates: 'सारे दाम देखें',
    lastH: 'अब आपको पता है इस शब्द के पीछे क्या है।',
  },
  pa: {
    h1b: 'ਛੋਟਾ ਜਿਹਾ ਸ਼ਬਦ ਹੈ।', heroP: 'ਇਸ ਦੇ ਹੇਠਾਂ ਨੌਂ ਪਰਤਾਂ ਕੰਮ ਕਰਦੀਆਂ ਹਨ। ਦੇਖੋ ਤੁਹਾਡੇ ਪੈਸੇ ਕਿੱਥੇ ਲੱਗਦੇ ਹਨ, ਸਿੱਧੀ ਭਾਸ਼ਾ ਵਿੱਚ।', toBill: 'ਬਿੱਲ ਦੇਖੋ',
    L1: 'ਡਿਜ਼ਾਈਨ', L1p: 'ਨਜ਼ਰ ਪਹਿਲਾਂ ਕਿੱਥੇ ਜਾਵੇ ਅਤੇ ਅੰਗੂਠਾ ਕਿੱਥੇ ਦਬਾਵੇ।', L2: 'ਫਰੰਟਐਂਡ', L2p: 'ਵੈੱਬਸਾਈਟ ਦਾ ਉਹ ਹਿੱਸਾ ਜੋ ਤੁਸੀਂ ਦੇਖਦੇ ਅਤੇ ਛੂਹੰਦੇ ਹੋ।', L3: 'API', L3p: 'ਵੇਟਰ ਵਾਂਗ। ਆਰਡਰ ਰਸੋਈ ਤੱਕ ਲੈ ਜਾਂਦਾ ਹੈ ਅਤੇ ਜਵਾਬ ਲਿਆਉਂਦਾ ਹੈ।',
    L4: 'ਲਾਗਇਨ ਅਤੇ ਅਧਿਕਾਰ', L4p: 'ਤਾਲਾ। ਗਾਹਕ ਸਿਰਫ਼ ਆਪਣੇ ਆਰਡਰ ਦੇਖੇ, ਸਾਰਿਆਂ ਦੇ ਸਿਰਫ਼ ਤੁਸੀਂ।', L5: 'ਡਾਟਾਬੇਸ', L5p: 'ਯਾਦਦਾਸ਼ਤ। ਹਰ ਸਾਮਾਨ, ਗਾਹਕ ਅਤੇ ਆਰਡਰ ਸੰਭਾਲ ਕੇ।', L6: 'ਪੇਮੈਂਟ', L6p: 'ਗੱਲਾ। ਪੈਸਾ ਗਾਹਕ ਦੇ ਬੈਂਕ ਤੋਂ ਤੁਹਾਡੇ ਬੈਂਕ ਤੱਕ।',
    L7: 'ਮੈਸੇਜ', L7p: 'ਉਹ ਸਹਾਇਕ ਜੋ ਹਰ ਆਰਡਰ ਦੱਸਣਾ ਕਦੇ ਨਹੀਂ ਭੁੱਲਦਾ।', L8: 'ਜਾਂਚ ਅਤੇ ਸੁਰੱਖਿਆ', L8p: 'ਕੋਈ ਹੋਰ ਤੋੜੇ, ਉਸ ਤੋਂ ਪਹਿਲਾਂ ਆਪ ਤੋੜ ਕੇ ਦੇਖਣਾ।', L9: 'ਹੋਸਟਿੰਗ ਅਤੇ ਲਾਂਚ', L9p: 'ਦੁਕਾਨ ਦੀ ਥਾਂ। ਸਾਰੀ ਰਾਤ ਖੁੱਲ੍ਹੀ, ਹਰ ਦੇਸ਼ ਵਿੱਚ।',
    tapH: 'ਇੱਕ ਵਾਰ ਦਬਾਇਆ। ਅੰਦਰ ਕਿੰਨਾ ਕੁਝ ਹੋਇਆ।', tapP: 'Pay ਦਬਾਓ ਅਤੇ ਅੰਦਰ ਦਾ ਕੰਮ ਹੌਲੀ ਰਫ਼ਤਾਰ ਵਿੱਚ ਦੇਖੋ।', t0: 'ਸਭ ਠੀਕ ਚੱਲੇ', t1: 'ਆਖਰੀ ਪੀਸ, ਦੋ ਗਾਹਕ', t2: 'ਪੈਸੇ ਦੇ ਕੇ ਇੰਟਰਨੈੱਟ ਬੰਦ', t3: 'ਕੋਈ ਰੇਟ ਬਦਲ ਦੇਵੇ', cart: 'ਤੁਹਾਡਾ ਕਾਰਟ', tapNote: 'ਸਮਾਂ ਉਦਾਹਰਣ ਲਈ ਹੈ ਅਤੇ ਹੌਲੀ ਕਰਕੇ ਦਿਖਾਇਆ ਗਿਆ ਹੈ।',
    codeH: 'ਇੱਕੋ ਹਿਸਾਬ, 20 ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ', codeP: 'ਹਰ ਭਾਸ਼ਾ ਕਾਰਟ ਦਾ ਜੋੜ ਆਪਣੇ ਢੰਗ ਨਾਲ ਕਰਦੀ ਹੈ। ਕਿਸੇ ’ਤੇ ਦਬਾਓ। ਜ਼ਿਆਦਾਤਰ ਵੈੱਬਸਾਈਟਾਂ ਨੂੰ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਚਾਰ-ਪੰਜ ਹੀ ਚਾਹੀਦੀਆਂ ਹਨ।',
    wallH: '130 ਔਜ਼ਾਰ, ਅਤੇ ਸਹੀ ਵਾਲਾ ਚੁਣਨਾ', wallP: 'ਚੁਣੋ ਕਿ ਤੁਹਾਨੂੰ ਕੀ ਚਾਹੀਦਾ ਹੈ ਅਤੇ ਦੇਖੋ ਕਿਹੜੇ ਜਗਦੇ ਹਨ।', jw: 'ਵੈੱਬਸਾਈਟ', js: 'ਆਨਲਾਈਨ ਦੁਕਾਨ', jb: 'ਕਸਟਮ ਸਿਸਟਮ', ja: 'Meta Ads', jh: 'AI ਸਹਾਇਕ', jm: 'ਮੇਰੀਆਂ ਬਣਾਈਆਂ ਸਾਈਟਾਂ ਵਿੱਚ', wallNote: 'ਲੋਗੋ ਉਨ੍ਹਾਂ ਦੀਆਂ ਕੰਪਨੀਆਂ ਦੇ ਹਨ। MantejTech ਉਨ੍ਹਾਂ ਦਾ ਹਿੱਸਾ ਨਹੀਂ ਹੈ।',
    billH: 'ਬਿੱਲ, ਇੱਕ-ਇੱਕ ਕੰਮ ਦੇ ਨਾਲ', othersH: 'ਇਹ ਪੈਸੇ ਦੂਜਿਆਂ ਨੂੰ ਜਾਂਦੇ ਹਨ, ਤੁਹਾਡੇ ਨਾਂ ’ਤੇ', o1: 'ਡੋਮੇਨ ਦਾ ਨਾਂ, ਹਰ ਸਾਲ', o2: 'ਹੋਸਟਿੰਗ, ਵੈੱਬਸਾਈਟ ਕਿੰਨੀ ਵੱਡੀ ਹੈ ਉਸ ’ਤੇ', o3: 'ਪੇਮੈਂਟ ਕੰਪਨੀ ਦੀ ਹਰ ਵਿਕਰੀ ’ਤੇ ਛੋਟੀ ਫੀਸ', o4: 'Ad ਦਾ ਬਜਟ, ਸਿੱਧਾ Meta ਨੂੰ', othersP: 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਮੈਂ ਹਰ ਇੱਕ ਦਾ ਰੇਟ ਦੱਸ ਦੇਵਾਂਗਾ।', allRates: 'ਸਾਰੇ ਰੇਟ ਦੇਖੋ',
    lastH: 'ਹੁਣ ਤੁਹਾਨੂੰ ਪਤਾ ਹੈ ਇਸ ਸ਼ਬਦ ਦੇ ਪਿੱਛੇ ਕੀ ਹੈ।',
  },
};
