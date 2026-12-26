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
  const globe = window.PulseGlobe ? window.PulseGlobe($('globe'), calm, 'dark') : null;
  let region = 0;
  regs.forEach((b, i) => b.addEventListener('click', () => {
    scrollTo({ top: net.offsetTop + (net.offsetHeight - innerHeight) * (i + 0.5) / regs.length, behavior: calm ? 'auto' : 'smooth' });
  }));

  const showTheme = () => {
    const light = theme() === 'light';
    themeBtn.classList.toggle('is-light', light);
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  };
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = theme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('pulse-theme', root.dataset.theme); } catch (e) { /* not saved */ }
    showTheme();
  });
  lightMq.addEventListener('change', showTheme); showTheme();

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

  const vis = $('vision'), beats = all('.beat', vis), bays = all('.bay', $('bays'));
  let beat = 0;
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
    // Vision: scrolling moves through three beats; lab.js redraws the points for each.
    const v = vis.getBoundingClientRect();
    if (v.top < vh && v.bottom > 0) {
      const b = Math.min(beats.length - 1, Math.floor(clamp(-v.top / (v.height - vh)) * beats.length));
      if (b !== beat) { beat = b; beats.forEach((e, k) => e.classList.toggle('on', k === b)); vis.dispatchEvent(new CustomEvent('beat', { detail: b })); }
    }
    // Access: each shutter rolls up a little after the last.
    const r = bays[0].parentNode.getBoundingClientRect();
    if (!calm && r.top < vh && r.bottom > 0) bays.forEach((e, k) => {
      const top = e.getBoundingClientRect().top, own = narrow.matches ? 0 : k * 0.09, p = clamp((vh * 0.86 - top) / (vh * 0.42) - own);
      e.style.setProperty('--open', (1 - Math.pow(1 - p, 3)).toFixed(3));
    });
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

  // Samples: five straight rows cut from the eight real frames. Tiles from the open set stay bright.
  const FR = ['mine-drill', 'oil-gas-securing', 'foundry-casting', 'manufacturing-inspection', 'foundry-descaling', 'warehouse-scanning', 'packaging-line', 'packaging-sealing'];
  const CUT = [[1, 0.5, 0.5, 1.78], [2.1, 0.3, 0.55, 1.1], [1.7, 0.75, 0.5, 1.4], [2.4, 0.5, 0.35, 0.95], [1.35, 0.5, 0.7, 1.6]];
  const wallR = $('wallR'), wallM = wallR.parentNode, sets = all('#wallF article'), wallB = all('#wallT button'), tiles = [];
  for (let r = 0; r < 5; r++) {
    const line = document.createElement('div'); line.className = 'row'; line.style.setProperty('--t', 130 + r * 17 + 's');
    for (let k = 0; k < 20; k++) {
      const n = k % 10, f = (n * 3 + r * 5 + (n > 7 ? 2 : 0)) % 8, [z, x, y, ar] = CUT[(n + r * 2) % 5], t = document.createElement('span');
      t.className = 'tile'; t.style.aspectRatio = String(ar); t.style.backgroundImage = 'url(assets/' + FR[f] + '.webp)';
      t.style.backgroundSize = 'auto ' + z * 100 + '%'; t.style.backgroundPosition = x * 100 + '% ' + y * 100 + '%';
      t.addEventListener('click', () => pickSet(f)); tiles.push([t, f]); line.append(t);
    }
    wallR.append(line);
  }
  let set = 0, setOn = false, setHeld = false;
  const openSet = (n) => {
    set = n; sets.forEach((a, i) => a.classList.toggle('on', i === n)); wallB.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    tiles.forEach(([t, f]) => t.classList.toggle('on', f === n));
  };
  function pickSet(n) { setHeld = true; openSet(n); }
  wallB.forEach((b, i) => b.addEventListener('click', () => pickSet(i)));
  seen(wallM, (v) => { setOn = v; wallM.classList.toggle('play-on', v && !calm); });
  openSet(0);
  if (!calm) setInterval(() => { if (setOn && !setHeld && !document.hidden) openSet((set + 1) % sets.length); }, 5000);

  // Links that carry a starting line for the form.
  all('a[data-need]').forEach((a) => a.addEventListener('click', () => { $('f-need').value = a.dataset.need; }));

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
