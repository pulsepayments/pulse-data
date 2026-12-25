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

  // Statement: words light up with scroll, then the key phrase gets labelled.
  const say = $('say'), box = say.querySelector('.ann'), words = [];
  [...say.childNodes].forEach((n) => {
    if (n.nodeType !== 3) { words.push(n); return; }
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((w) => {
      if (!w.trim()) { f.append(w); return; }
      const s = document.createElement('span'); s.textContent = w; words.push(s); f.append(s);
    });
    n.replaceWith(f);
  });

  // Network: the page scroll picks the region; the globe glides to it.
  const net = $('network'), regs = all('#regs button');
  const globe = window.PulseGlobe ? window.PulseGlobe($('globe'), calm) : null;
  let region = 0;
  regs.forEach((b, i) => b.addEventListener('click', () => {
    scrollTo({ top: net.offsetTop + (net.offsetHeight - innerHeight) * (i + 0.5) / regs.length, behavior: calm ? 'auto' : 'smooth' });
  }));

  const nav = $('nav');
  let lastY = scrollY, queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    if (Math.abs(y - lastY) > 6 || y < 40) { nav.classList.toggle('hide', y > 40 && y > lastY); lastY = y; }
    nav.classList.toggle('lite', y > hero.offsetHeight - 60);

    const r = say.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.2)), n = words.length, at = words.indexOf(box);
      if (!calm) words.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * clamp((p * (n + 4) - i) / 4)).toFixed(3); });
      box.classList.toggle('on', p * (n + 4) > at + 2);
    }
    const q = net.getBoundingClientRect();
    if (q.top < vh && q.bottom > 0) {
      const i = Math.min(regs.length - 1, Math.floor(clamp(-q.top / (q.height - vh)) * regs.length));
      if (i !== region) { region = i; regs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); if (globe) globe.go(i); }
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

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

  // Fields: the label moves down the list on its own, or follows the pointer.
  const fcols = $('fcols'), items = all('li', fcols);
  let cur = 0, fOn = false, hover = false;
  const mark = (i) => { cur = i; items.forEach((li, j) => li.querySelector('.ann').classList.toggle('on', j === i)); };
  mark(0);
  seen(fcols, (v) => { fOn = v; });
  items.forEach((li, i) => li.addEventListener('pointerenter', () => { hover = true; mark(i); }));
  fcols.addEventListener('pointerleave', () => { hover = false; });
  if (!calm) setInterval(() => { if (fOn && !hover && !document.hidden) mark((cur + 1) % items.length); }, 1900);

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
