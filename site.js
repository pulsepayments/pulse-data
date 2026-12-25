// Pulse Data landing page. No inline scripts or style attributes, so the CSP stays strict.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const seen = (el, fn, margin) => new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: margin || '0px' }).observe(el);

  // Hero: two scenes take turns. A scene's labels redraw each time it returns.
  const hero = $('top'), scenes = all('.scene'), pause = $('pause');
  let scene = 0, paused = false, heroOn = true, held = 0;
  if (!calm) setInterval(() => {
    if (paused || !heroOn || document.hidden || ++held < 10) return;
    held = 0;
    const from = scenes[scene]; scene = (scene + 1) % scenes.length;
    from.classList.add('was'); from.classList.remove('on'); scenes[scene].classList.add('on');
    setTimeout(() => from.classList.remove('was'), 1900);
  }, 1000);
  seen(hero, (v) => { heroOn = v; hero.classList.toggle('still', paused || !v); });
  pause.addEventListener('click', () => {
    paused = !paused; hero.classList.toggle('still', paused);
    pause.setAttribute('aria-pressed', String(paused)); pause.textContent = paused ? 'Play motion' : 'Pause motion';
  });

  // Lab names: a second copy makes the loop seamless.
  const row = $('labRow');
  if (!calm) all('li', row).forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); row.append(c); });

  // Theme: the device decides until the visitor chooses. theme.js applies a saved choice before paint.
  const root = document.documentElement, themeBtn = $('theme'), lightMq = matchMedia('(prefers-color-scheme: light)');
  const theme = () => root.dataset.theme || (lightMq.matches ? 'light' : 'dark');

  // Network: the page scroll picks the region; the globe glides to it.
  const net = $('network'), regs = all('#regs button'), panels = all('.region');
  const globe = window.PulseGlobe ? window.PulseGlobe($('globe'), calm, theme()) : null;
  let region = 0;
  regs.forEach((b, i) => b.addEventListener('click', () => {
    scrollTo({ top: net.offsetTop + (net.offsetHeight - innerHeight) * (i + 0.5) / regs.length, behavior: calm ? 'auto' : 'smooth' });
  }));

  const showTheme = () => {
    const light = theme() === 'light';
    themeBtn.classList.toggle('is-light', light);
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    if (globe) globe.theme(theme());
  };
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = theme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('pulse-theme', root.dataset.theme); } catch (e) { /* not saved */ }
    showTheme();
  });
  lightMq.addEventListener('change', showTheme); showTheme();

  // Statement: the highlight wipes in once the line is on screen.
  seen($('sayHl'), (v) => { if (v) $('sayHl').classList.add('on'); }, '0px 0px -28% 0px');

  // Tool cards: when three don't fit side by side, scrolling down moves them across.
  const deck = $('deck'), cards = $('cards'), narrow = matchMedia('(max-width: 1100px)');
  let slide = 0, pinH = 0;
  const fitDeck = () => {
    const on = narrow.matches && !calm;
    deck.classList.toggle('deck--on', on);
    const pin = deck.querySelector('.deck__pin');
    slide = on ? Math.max(0, cards.offsetWidth - pin.offsetWidth) : 0; pinH = pin.offsetHeight;
    deck.style.height = on ? pinH + slide * 1.25 + 'px' : '';
    if (!on) cards.style.transform = '';
  };
  fitDeck();

  const nav = $('nav');
  let lastY = scrollY, queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    if (Math.abs(y - lastY) > 6 || y < 40) { nav.classList.toggle('hide', y > 40 && y > lastY); lastY = y; }
    nav.classList.toggle('lite', y > hero.offsetHeight - 60);

    if (slide) {
      const d = deck.getBoundingClientRect();
      cards.style.transform = 'translate3d(' + (-slide * clamp(((vh - pinH) / 2 - d.top) / (d.height - pinH))).toFixed(1) + 'px,0,0)';
    }
    const q = net.getBoundingClientRect();
    if (q.top < vh && q.bottom > 0) {
      const i = Math.min(regs.length - 1, Math.floor(clamp(-q.top / (q.height - vh)) * regs.length));
      if (i !== region) { region = i; regs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); panels.forEach((p, j) => p.classList.toggle('on', j === i)); if (globe) globe.go(i); }
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { fitDeck(); onScroll(); }); addEventListener('load', () => { fitDeck(); onScroll(); }); onScroll();

  // Tool previews (example data)
  const heat = $('heat'), cols = ['Grasp', 'Carry', 'Climb', 'Fasten'];
  [['Day', 3, 3, 2, 3], ['Night', 2, 1, 1, 0], ['Rain', 1, 2, 0, 1], ['Crowds', 2, 0, 1, 2]].reduce((f, r) => {
    r.forEach((v, i) => { const e = document.createElement(i ? 'i' : 'span'); if (i) e.className = 'l' + v; else e.textContent = v; f.append(e); });
    return f;
  }, (() => { heat.append(document.createElement('span'), ...cols.map((c) => { const e = document.createElement('span'); e.className = 'c'; e.textContent = c; return e; })); return heat; })());

  const type = $('type'), text = type.textContent;
  if (!calm) {
    type.textContent = '';
    const parts = text.split(/(?<=\s)/).map((w) => { const i = document.createElement('i'); i.textContent = w; type.append(i); return i; });
    let begun = false;
    seen($('chat'), (v) => { if (!v || begun) return; begun = true; parts.forEach((p, i) => setTimeout(() => p.classList.add('in'), 500 + i * 85)); }, '0px 0px -20% 0px');
  }

  // Platform preview: three screens that take turns until the visitor uses one.
  const app = $('app'), tabs = all('.app__nav button', app), views = all('.view', app);
  let view = 0, appOn = false, appHeld = false;
  const showView = (n) => { view = n; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); views.forEach((v, i) => v.classList.toggle('on', i === n)); };
  tabs.forEach((b, i) => b.addEventListener('click', () => showView(i)));
  ['pointerdown', 'keydown', 'focusin'].forEach((e) => app.addEventListener(e, () => { appHeld = true; }));
  seen(app, (v) => { appOn = v; }, '-25% 0px');
  if (!calm) setInterval(() => { if (appOn && !appHeld && !document.hidden) showView((view + 1) % views.length); }, 6000);
  all('.lay button', app).forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true', k = b.dataset.k;
    b.setAttribute('aria-pressed', String(on));
    all('[data-l="' + k + '"], .trk[data-k="' + k + '"]', app).forEach((g) => g.classList.toggle('off', !on));
  }));
  const ok = $('okBtn');
  ok.addEventListener('click', () => { const on = ok.getAttribute('aria-pressed') !== 'true'; ok.setAttribute('aria-pressed', String(on)); ok.textContent = on ? 'Approved' : 'Approve clip'; });

  // Fields: silhouettes draw when seen; one is lit at a time, or whichever is pointed at.
  const fgrid = $('fgrid'), cells = all('li', fgrid);
  let cell = 0, fOn = false, fHover = false;
  const light = (i) => { cell = i; cells.forEach((c, k) => c.classList.toggle('on', k === i)); };
  cells.forEach((c, i) => { seen(c, (v) => { if (v) c.classList.add('seen'); }, '0px 0px -12% 0px'); c.addEventListener('pointerenter', () => { fHover = true; light(i); }); });
  fgrid.addEventListener('pointerleave', () => { fHover = false; });
  seen(fgrid, (v) => { fOn = v; }); light(0);
  if (!calm) setInterval(() => { if (fOn && !fHover && !document.hidden) light((cell + 1) % cells.length); }, 1800);

  // Sample datasets: opening one frame closes the last.
  const slices = all('#slices .slice');
  let slice = 0, slOn = false, slHeld = false;
  const open = (n) => { slice = n; slices.forEach((s, i) => { s.classList.toggle('on', i === n); s.querySelector('button').setAttribute('aria-expanded', String(i === n)); }); };
  slices.forEach((s, i) => {
    s.querySelector('button').addEventListener('click', () => { slHeld = true; open(i); });
    s.querySelector('a').addEventListener('click', (e) => { slHeld = true; $('f-need').value = 'I’d like the sample: ' + e.currentTarget.dataset.need + '.'; });
  });
  seen($('slices'), (v) => { slOn = v; }, '-30% 0px');
  // Auto-advance only on wide screens: stacked rows would shift the page under the reader.
  if (!calm) setInterval(() => { if (slOn && !slHeld && !narrow.matches && !document.hidden) open((slice + 1) % slices.length); }, 5000);

  // Request form. Set FORM_ENDPOINT to your HTTPS form backend and add its origin to
  // connect-src in index.html and _headers. Until then the form says it is not live.
  const FORM_ENDPOINT = '';
  const form = $('requestForm'), msg = $('formMsg'), EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const tell = (t, k) => { msg.textContent = t; msg.className = 'msg full ' + (k || ''); };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (String(data.get('website') || '').trim()) return; // honeypot
    const bad = all('[required]', form).filter((el) => {
      const v = el.value.trim(), no = !v || (el.type === 'email' && !EMAIL.test(v));
      el.setAttribute('aria-invalid', String(no)); return no;
    });
    if (bad.length) { tell('Add your name, a valid work email, your company and your field.', 'err'); bad[0].focus(); return; }
    if (!FORM_ENDPOINT) { tell('This form isn’t live yet, so nothing was sent. Please check back soon.', 'err'); return; }
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true; tell('Sending…');
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: data });
      if (!res.ok) throw new Error(String(res.status));
      form.reset(); tell('Thanks. We’ll reply with a sample.');
    } catch (err) { tell('That didn’t send. Check your connection and try again.', 'err'); }
    btn.disabled = false;
  });
  $('year').textContent = String(new Date().getFullYear());
})();
