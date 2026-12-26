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

  const vis = $('vision'), beats = all('.beat', vis);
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

  // Access: one photo, four promises. The picture changes to show what each one means.
  const promB = all('#promL button'), prom = $('prom');
  let promN = 0, promOn = false, promHeld = false;
  const setProm = (n) => { promN = n; prom.dataset.step = String(n); promB.forEach((b, i) => b.setAttribute('aria-expanded', String(i === n))); };
  promB.forEach((b, i) => b.addEventListener('click', () => { promHeld = true; prom.classList.add('held'); setProm(i); }));
  seen(prom, (v) => { promOn = v; }, '-25% 0px');
  if (!calm) setInterval(() => { if (promOn && !promHeld && !document.hidden) setProm((promN + 1) % promB.length); }, 5000);

  // Samples: a still grid. Opening a tile grows it in place and the others make room.
  const bento = $('bento'), cells = all('li', bento), sets = all('.cell', bento);
  const openCell = (n) => {
    const from = cells.map((c) => c.getBoundingClientRect());
    sets.forEach((c, i) => { const on = i === n; c.classList.toggle('open', on); c.querySelector('button').setAttribute('aria-expanded', String(on)); });
    bento.style.setProperty('--c', n % 4 % 3 + 1 - (n % 4 === 3 ? -2 : 0)); bento.style.setProperty('--r', Math.min(1, Math.floor(n / 4)) + 1); bento.style.setProperty('--rm', Math.min(4, Math.floor(n / 2)) + 1);
    if (calm) return;
    cells.forEach((c, i) => {
      const a = from[i], b = c.getBoundingClientRect(); if (!a.width || (a.left === b.left && a.top === b.top && a.width === b.width)) return;
      c.animate([{ transformOrigin: '0 0', transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')' }, { transformOrigin: '0 0', transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.23,1,.32,1)' });
    });
  };
  sets.forEach((c, i) => {
    const im = c.querySelector('img');
    c.querySelector('button').addEventListener('click', () => { if (!c.classList.contains('open')) openCell(i); });
    // Moving the pointer looks around inside the frame.
    c.addEventListener('pointermove', (e) => { if (calm || e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(); im.style.setProperty('--x', ((0.5 - (e.clientX - r.left) / r.width) * 7).toFixed(2) + '%'); im.style.setProperty('--y', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + '%'); });
    c.addEventListener('pointerleave', () => { im.style.setProperty('--x', '0%'); im.style.setProperty('--y', '0%'); });
  });
  openCell(0);

  // Bespoke brief: the finished sentence is carried into the request form.
  const brief = $('brief'), picks = all('select', brief), briefText = () => 'We’re building ' + picks[0].value + '. It struggles with ' + picks[1].value + '. We’d like data from ' + picks[2].value + '.';
  const fitPick = (s) => { const m = document.createElement('span'); m.className = 'brief__m'; m.textContent = s.value; brief.append(m); s.style.width = Math.ceil(m.getBoundingClientRect().width) + 34 + 'px'; m.remove(); };
  picks.forEach((s) => s.addEventListener('change', () => fitPick(s))); const fitAll = () => picks.forEach(fitPick); fitAll(); addEventListener('resize', fitAll); if (document.fonts) document.fonts.ready.then(fitAll);
  $('briefA').addEventListener('click', () => { $('f-need').value = briefText(); });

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
