/* Instagram posts & reels gallery: filters, "show more" and a full-screen viewer */
(function () {
  const posts = window.IG_POSTS || [];
  const grid = document.getElementById('igGrid');
  const bar = document.getElementById('igFilters');
  const more = document.getElementById('igMore');
  const view = document.getElementById('igView');
  if (!grid || !bar || !view || !posts.length) return;

  const BASE = 'assets/instagram/';
  const STEP = 12;
  const FILTERS = [
    ['all', 'All', () => true],
    ['reels', 'Reels', p => p.reel],
    ['brand', 'HustleSmith', p => p.cat === 'brand'],
    ['campus', 'Campus', p => p.cat === 'campus'],
    ['wins', 'Wins & events', p => p.cat === 'wins'],
    ['tech', 'AI & tech', p => p.cat === 'tech'],
    ['travel', 'Travel', p => p.cat === 'travel']
  ];
  let list = posts, shown = STEP, at = 0, slide = 0;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const day = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  function draw() {
    grid.textContent = '';
    list.slice(0, shown).forEach((p, i) => {
      const b = el('button', 'ig-tile');
      b.type = 'button';
      const img = el('img');
      img.src = BASE + 't/' + p.media[0][0] + '.webp';
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      b.append(img);
      const kind = p.reel ? 'Reel' : p.media.length > 1 ? p.media.length + ' slides' : '';
      if (kind) b.append(el('span', 'ig-kind', kind));
      b.append(el('span', 'ig-name', p.title));
      b.addEventListener('click', () => open(i));
      grid.append(b);
    });
    more.hidden = shown >= list.length;
    more.textContent = 'Show more (' + (list.length - shown) + ')';
  }

  FILTERS.forEach(([key, label, test]) => {
    const found = posts.filter(test);
    if (!found.length) return;
    const b = el('button', 'ig-filter', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(key === 'all'));
    b.addEventListener('click', () => {
      bar.querySelectorAll('.ig-filter').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      list = found;
      shown = STEP;
      draw();
    });
    bar.insertBefore(b, bar.querySelector('.ig-follow'));
  });

  more.addEventListener('click', () => {
    const first = shown;
    shown += STEP;
    draw();
    grid.children[first]?.focus({ preventScroll: true });
  });

  /* ---- viewer ---- */
  const holder = view.querySelector('.ig-media');
  const prev = view.querySelector('.ig-prev');
  const next = view.querySelector('.ig-next');

  function show() {
    const p = list[at];
    const [id, isVideo, w, h] = p.media[slide];
    holder.querySelector('video')?.pause();
    holder.textContent = '';
    let m;
    if (isVideo) {
      m = el('video');
      m.controls = true;
      m.playsInline = true;
      m.loop = true;
      m.poster = BASE + id + '.webp';
      m.src = BASE + id + '.mp4';
      m.setAttribute('aria-label', p.title);
    } else {
      m = el('img');
      m.alt = p.title + (p.media.length > 1 ? ', slide ' + (slide + 1) : '');
      m.src = BASE + id + '.webp';
    }
    m.width = w;
    m.height = h;
    holder.append(m);
    if (isVideo) m.play().catch(() => {});
    view.querySelector('.ig-title').textContent = p.title;
    view.querySelector('.ig-text').textContent = [p.text, day(p.date), p.media.length > 1 ? (slide + 1) + ' of ' + p.media.length : ''].filter(Boolean).join('  ·  ');
    view.querySelector('.ig-link').href = p.url;
    prev.hidden = at === 0 && slide === 0;
    next.hidden = at === list.length - 1 && slide === p.media.length - 1;
  }

  function move(step) {
    const p = list[at];
    if (slide + step >= 0 && slide + step < p.media.length) slide += step;
    else if (list[at + step]) {
      at += step;
      slide = step > 0 ? 0 : list[at].media.length - 1;
    } else return;
    show();
  }

  function open(i) {
    at = i;
    slide = 0;
    view.showModal();
    document.documentElement.style.overflow = 'hidden';
    show();
  }

  view.addEventListener('close', () => {
    holder.querySelector('video')?.pause();
    holder.textContent = '';
    document.documentElement.style.overflow = '';
  });
  view.querySelector('.ig-close').addEventListener('click', () => view.close());
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  view.addEventListener('click', e => { if (e.target.classList.contains('ig-stage')) view.close(); });
  view.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  });
  let x0 = null, y0 = 0;
  view.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    x0 = null;
  });

  draw();
})();
