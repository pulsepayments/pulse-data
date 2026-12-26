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

  // Fields: silhouettes draw when seen; one is lit at a time, or whichever is pointed at.
  const fgrid = $('fgrid'), cells = all('li', fgrid);
  let cell = 0, fOn = false, fHover = false;
  const light = (i) => { cell = i; cells.forEach((c, k) => c.classList.toggle('on', k === i)); };
  cells.forEach((c, i) => { seen(c, (v) => { if (v) c.classList.add('seen'); }, '0px 0px -12% 0px'); c.addEventListener('pointerenter', () => { fHover = true; light(i); }); });
  fgrid.addEventListener('pointerleave', () => { fHover = false; });
  seen(fgrid, (v) => { fOn = v; }); light(0);
  if (!calm) setInterval(() => { if (fOn && !fHover && !document.hidden) light((cell + 1) % cells.length); }, 1800);

  // One day: frames sit behind each other in time order; the clock position decides which is in front.
  const dayF = all('#dayS img'), dayA = all('#dayI article'), dayB = all('#dayT button'), dayT = $('dayT'), dayK = $('dayK');
  const T0 = Number(dayB[0].dataset.t), T1 = Number(dayB[dayB.length - 1].dataset.t);
  const spot = dayB.map((b) => (Number(b.dataset.t) - T0) / (T1 - T0));
  let dayN = 0, dayPos = 0, dayOn = false, dayHeld = false, dayRaf = 0, dayLast = 0;
  dayB.forEach((b, i) => { b.style.left = spot[i] * 100 + '%'; });
  const drawDay = () => {
    dayF.forEach((f, i) => {
      const d = i - dayPos, back = Math.max(0, d), gone = Math.max(0, -d);
      f.style.transform = 'translateY(' + (-back * 7.6 + gone * 5).toFixed(2) + '%) scale(' + (1 - back * 0.075 + gone * 0.09).toFixed(4) + ')';
      f.style.opacity = clamp(gone ? 1 - gone * 1.5 : 4 - back).toFixed(3);
      f.style.filter = 'brightness(' + (1 - Math.min(back, 3) * 0.24).toFixed(3) + ')';
      f.style.zIndex = String(dayF.length - i);
      f.style.visibility = gone > 0.7 || back > 4 ? 'hidden' : 'visible';
    });
    const lo = Math.floor(dayPos), hi = Math.min(spot.length - 1, lo + 1);
    dayK.style.left = (spot[lo] + (spot[hi] - spot[lo]) * (dayPos - lo)) * 100 + '%';
  };
  const stepDay = (now) => {
    const dt = Math.min(0.05, (now - dayLast) / 1000 || 0.016); dayLast = now;
    dayPos += (dayN - dayPos) * (1 - Math.exp(-dt * 6));
    if (Math.abs(dayN - dayPos) < 0.002) dayPos = dayN;
    drawDay(); dayRaf = dayPos === dayN ? 0 : requestAnimationFrame(stepDay);
  };
  const goDay = (n) => {
    dayN = Math.max(0, Math.min(dayF.length - 1, n));
    dayB.forEach((b, i) => b.setAttribute('aria-pressed', String(i === dayN)));
    dayA.forEach((a, i) => a.classList.toggle('on', i === dayN));
    $('dayP').disabled = dayN === 0; $('dayN').disabled = dayN === dayF.length - 1;
    if (calm) { dayPos = dayN; drawDay(); } else if (!dayRaf) { dayLast = performance.now(); dayRaf = requestAnimationFrame(stepDay); }
  };
  const pickDay = (n) => { dayHeld = true; goDay(n); };
  dayB.forEach((b, i) => b.addEventListener('click', () => pickDay(i)));
  $('dayP').addEventListener('click', () => pickDay(dayN - 1)); $('dayN').addEventListener('click', () => pickDay(dayN + 1));
  $('dayS').addEventListener('click', () => pickDay((dayN + 1) % dayF.length));
  const nearDay = (e) => {
    const r = dayT.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width);
    pickDay(spot.reduce((m, s, i) => (Math.abs(s - x) < Math.abs(spot[m] - x) ? i : m), 0));
  };
  let dayDrag = false;
  dayT.addEventListener('pointerdown', (e) => { dayDrag = true; nearDay(e); });
  addEventListener('pointermove', (e) => { if (dayDrag) nearDay(e); });
  ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { dayDrag = false; }));
  all('#dayI a').forEach((a) => a.addEventListener('click', () => { $('f-need').value = 'I’d like the sample: ' + a.dataset.need + '.'; }));
  seen($('dayS'), (v) => { dayOn = v; }, '-30% 0px');
  goDay(0); drawDay();
  if (!calm) setInterval(() => { if (dayOn && !dayHeld && !document.hidden) goDay((dayN + 1) % dayF.length); }, 4200);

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
