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

  // One recording: each layer adds to the ones before it.
  const recV = $('recV'), recB = all('#recL button');
  let layer = 0, recOn = false, recHeld = false;
  const setLayer = (n) => {
    layer = n; recV.dataset.layer = String(n);
    all('[data-l]', recV).forEach((g) => g.classList.toggle('on', Number(g.dataset.l) <= n));
    recB.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  };
  recB.forEach((b, i) => b.addEventListener('click', () => { recHeld = true; setLayer(i); }));
  seen(recV, (v) => { recOn = v; }, '-20% 0px');
  if (!calm) setInterval(() => { if (recOn && !recHeld && !document.hidden) setLayer((layer + 1) % recB.length); }, 2800);

  // Fields: silhouettes draw when seen; one is lit at a time, or whichever is pointed at.
  const fgrid = $('fgrid'), cells = all('li', fgrid);
  let cell = 0, fOn = false, fHover = false;
  const light = (i) => { cell = i; cells.forEach((c, k) => c.classList.toggle('on', k === i)); };
  cells.forEach((c, i) => { seen(c, (v) => { if (v) c.classList.add('seen'); }, '0px 0px -12% 0px'); c.addEventListener('pointerenter', () => { fHover = true; light(i); }); });
  fgrid.addEventListener('pointerleave', () => { fHover = false; });
  seen(fgrid, (v) => { fOn = v; }); light(0);
  if (!calm) setInterval(() => { if (fOn && !fHover && !document.hidden) light((cell + 1) % cells.length); }, 1800);

  // Sample datasets: rows of frames drift behind the chosen one and part around it and the pointer.
  const sets = all('#wallTabs button'), feat = $('feat'), wall = $('wall'), wx = wall.getContext('2d');
  let pick = 0, wallOn = false, wallHeld = false, tiles = [], rows = [], WW = 0, WH = 0, hole = [0, 0, 0, 0], ptr = null, px = 0, py = 0, pw = 0, wraf = 0, wlast = 0;
  const choose = (i, byUser) => {
    if (byUser) wallHeld = true;
    if (i === pick) return;
    pick = i;
    sets.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const d = sets[i].dataset, bar = $('wallTabs');
    bar.scrollTo({ left: sets[i].offsetLeft - (bar.clientWidth - sets[i].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    feat.classList.add('swap');
    setTimeout(() => {
      if (pick !== i) return;
      $('featImg').src = 'assets/' + d.img + '.webp'; $('featName').textContent = sets[i].textContent;
      $('featText').textContent = d.text; $('featField').textContent = d.field; $('featLabels').textContent = d.labels;
      feat.classList.remove('swap');
    }, calm ? 0 : 220);
  };
  sets.forEach((b, i) => b.addEventListener('click', () => choose(i, true)));
  $('featAsk').addEventListener('click', () => { $('f-need').value = 'I’d like the sample: ' + sets[pick].textContent + '.'; });
  if (!calm) setInterval(() => { if (wallOn && !wallHeld && !document.hidden) choose((pick + 1) % sets.length); }, 5000);

  const CROPS = [[0, 0, 1], [0.1, 0.2, 0.62], [0.36, 0.12, 0.6], [0.2, 0.34, 0.56]];
  const loadTiles = () => sets.forEach((b, i) => {
    const im = new Image();
    im.onload = () => {
      CROPS.forEach((c, k) => {
        const cv = document.createElement('canvas'); cv.width = 400; cv.height = 225;
        cv.getContext('2d').drawImage(im, c[0] * im.width, c[1] * im.height, c[2] * im.width, c[2] * im.height, 0, 0, 400, 225);
        tiles[i + k * sets.length] = cv;
      });
      if (calm) paintWall(0);
    };
    im.src = 'assets/' + b.dataset.img + '.webp';
  });
  const sizeWall = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    WW = wall.clientWidth; WH = wall.clientHeight; wall.width = WW * d; wall.height = WH * d; wx.setTransform(d, 0, 0, d, 0, 0);
    const h = WW < 760 ? 78 : 112, gap = WW < 760 ? 8 : 12, n = Math.ceil(WH / (h + gap)) + 1;
    hole = [WW / 2, feat.offsetTop, feat.offsetWidth / 2 + 14, feat.offsetHeight / 2 + 14];
    rows = Array.from({ length: n }, (_, r) => {
      const t = []; let x = 0, k = r * 5;
      while (x < WW + 520 || t.length < 8) { const w = h * [1.78, 1.2, 1.55, 0.9, 1.78, 1.35][(k + r) % 6]; t.push({ x, w, i: (k * 7 + r * 3) % 32 }); x += w + gap; k++; }
      return { y: r * (h + gap) - h * 0.3, h, t, span: x, v: (r % 2 ? -1 : 1) * (9 + (r * 5) % 8), o: r * 137 };
    });
    if (calm) paintWall(0);
  };
  // Pushes a point out of a soft rounded box, so nearby frames bunch up around it.
  const part = (x, y, cx, cy, hw, hh, soft) => {
    const dx = (x - cx) / hw, dy = (y - cy) / hh, m = Math.pow(dx * dx * dx * dx + dy * dy * dy * dy, 0.25) || 0.001;
    if (m >= soft) return [0, 0];
    const to = 1 + (m / soft) * (soft - 1), k = to / m - 1;
    return [(x - cx) * k, (y - cy) * k];
  };
  const paintWall = (dt) => {
    wx.clearRect(0, 0, WW, WH);
    pw += ((ptr ? 1 : 0) - pw) * (1 - Math.exp(-dt * 6)); if (ptr) { const k = 1 - Math.exp(-dt * 9); px += (ptr[0] - px) * k; py += (ptr[1] - py) * k; }
    for (const r of rows) {
      r.o += r.v * dt;
      for (const t of r.t) {
        const x = ((t.x + r.o) % r.span + r.span) % r.span - 260;
        if (x > WW + 60) continue;
        let cx = x + t.w / 2, cy = r.y + r.h / 2;
        const a = part(cx, cy, hole[0], hole[1], hole[2] + t.w * 0.42, hole[3] + r.h * 0.42, 1.5);
        cx += a[0]; cy += a[1];
        let near = 0;
        if (pw > 0.01) { const dx = cx - px, dy = cy - py, dist = Math.hypot(dx, dy) || 1; near = Math.max(0, 1 - dist / 210) * pw; cx += dx / dist * near * 46; cy += dy / dist * near * 46; }
        const im = tiles[t.i]; if (!im) continue;
        const s = 1 + near * 0.1, w = t.w * s, h = r.h * s, sw = Math.min(400, 225 * t.w / r.h), sh = sw * r.h / t.w;
        t.bx = cx - w / 2; t.by = cy - h / 2; t.bw = w; t.bh = h;
        wx.save(); wx.translate(cx, cy); wx.rotate((a[0] + a[1]) * 0.00035);
        
        wx.beginPath(); if (wx.roundRect) wx.roundRect(-w / 2, -h / 2, w, h, 8); else wx.rect(-w / 2, -h / 2, w, h); wx.clip();
        wx.drawImage(im, (400 - sw) / 2, (225 - sh) / 2, sw, sh, -w / 2, -h / 2, w, h);
        wx.fillStyle = 'rgba(6,7,9,' + (0.38 * (1 - near)).toFixed(2) + ')'; wx.fillRect(-w / 2, -h / 2, w, h); wx.restore();
      }
    }
  };
  const runWall = (now) => { const dt = Math.min(0.05, (now - wlast) / 1000 || 0); wlast = now; paintWall(dt); wraf = wallOn ? requestAnimationFrame(runWall) : 0; };
  let wallReady = false;
  seen(wall, (v) => { if (v && !wallReady) { wallReady = true; loadTiles(); } }, '900px 0px');
  seen(wall, (v) => { wallOn = v; if (v && !wraf && !calm) { wlast = performance.now(); wraf = requestAnimationFrame(runWall); } });
  new ResizeObserver(sizeWall).observe(wall); new ResizeObserver(sizeWall).observe(feat);
  const at = (e) => { const b = wall.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  wall.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const p = at(e); if (!ptr && pw < 0.05) [px, py] = p; ptr = p; });
  wall.addEventListener('pointerleave', () => { ptr = null; });
  wall.addEventListener('click', (e) => {
    const [x, y] = at(e); let hit = -1;
    rows.forEach((r) => r.t.forEach((t) => { if (x > t.bx && x < t.bx + t.bw && y > t.by && y < t.by + t.bh) hit = t.i % sets.length; }));
    if (hit >= 0) choose(hit, true);
  });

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
