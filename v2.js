// Pulse Data v2 behaviour: frame-wall hero, industry tabs, process line, network globe and
// sidebar highlighting. No inline scripts or style attributes, so the CSP stays strict.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('v2js');

  // ---------- Hero: a wall of capture frames that lights up in three steps ----------
  const mosaic = document.getElementById('mosaic');
  const hero = document.getElementById('top');
  const heroSteps = document.querySelectorAll('#heroSteps li');
  const VARIANTS = 64;
  let gridKey = '';

  function buildMosaic() {
    if (!mosaic) return;
    const tile = parseFloat(getComputedStyle(root).getPropertyValue('--tile')) || 72;
    const W = mosaic.parentElement.clientWidth, H = mosaic.parentElement.clientHeight;
    const pitchX = tile + 1, pitchY = tile * 9 / 16 + 1;
    const cols = Math.floor((W + tile + 1) / pitchX);
    const rows = Math.ceil(H / pitchY) + 1;
    const key = cols + 'x' + rows;
    if (key === gridKey) return;
    gridKey = key;
    const visC = Math.ceil(W / pitchX), visR = Math.ceil(H / pitchY);
    const small = W < 600 ? 3 : 4;
    const frag = document.createDocumentFragment();
    const prevRow = [];
    for (let r = 0; r < rows; r++) {
      let left = -1;
      for (let c = 0; c < cols; c++) {
        let v;
        do { v = Math.floor(Math.random() * VARIANTS); } while (v === left || v === prevRow[c]);
        left = v; prevRow[c] = v;
        const b = (c >= visC - small && c < visC && r >= visR - small && r < visR) ? 0
          : (c >= Math.floor(visC * 0.2) && r >= Math.floor(visR * 0.28)) ? 1 : 2;
        const el = document.createElement('i');
        el.className = 't v' + v + ' b' + b;
        frag.appendChild(el);
      }
    }
    mosaic.replaceChildren(frag);
  }

  function heroStage() {
    if (!hero || !mosaic) return;
    const rect = hero.getBoundingClientRect();
    const span = Math.max(1, rect.height - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / span));
    const stage = p < 0.3 ? 0 : p < 0.64 ? 1 : 2;
    if (mosaic.dataset.stage !== String(stage)) {
      mosaic.dataset.stage = String(stage);
      heroSteps.forEach((li, i) => li.classList.toggle('on', i <= stage));
    }
  }

  // ---------- Industry tabs ----------
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const word = document.getElementById('setsWord');
  let wordTimer = 0;
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (word) {
      clearTimeout(wordTimer);
      if (reduce) { word.textContent = tab.dataset.word; return; }
      word.classList.add('swap');
      wordTimer = setTimeout(() => { word.textContent = tab.dataset.word; word.classList.remove('swap'); }, 200);
    }
  }
  tabs.forEach((t, i) => {
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    if (panel && i > 0) panel.hidden = true;
    t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') select(t, false); });
    t.addEventListener('keydown', (e) => {
      const k = e.key;
      let n = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = tabs.length - 1;
      if (n >= 0) { e.preventDefault(); select(tabs[n], true); }
    });
  });

  // ---------- Process: a thin line through the circle centres ----------
  const steps = document.getElementById('steps');
  const line = document.querySelector('#stepsLine polyline');
  function drawLine() {
    if (!steps || !line) return;
    const box = steps.getBoundingClientRect();
    const pts = Array.from(steps.querySelectorAll('.dot')).map((d) => {
      const r = d.getBoundingClientRect();
      return (r.left + r.width / 2 - box.left).toFixed(1) + ',' + (r.top + r.height / 2 - box.top).toFixed(1);
    });
    line.setAttribute('points', pts.join(' '));
  }

  // ---------- Network: the globe turns to each region as you scroll ----------
  const net = document.getElementById('network');
  const regions = document.querySelectorAll('.region');
  const num = document.getElementById('netNum');
  const canvas = document.getElementById('globe');
  const globe = canvas && typeof window.PulseGlobe === 'function' ? window.PulseGlobe(canvas, { reduce }) : null;
  let region = 0;
  function netStep() {
    if (!net) return;
    const rect = net.getBoundingClientRect();
    const span = Math.max(1, rect.height - window.innerHeight);
    const p = Math.min(0.999, Math.max(0, -rect.top / span));
    const i = Math.min(regions.length - 1, Math.floor(p * regions.length));
    if (i === region) return;
    region = i;
    regions.forEach((r, j) => r.classList.toggle('on', j === i));
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    if (globe) globe.go(i);
  }

  // ---------- Sidebar: mark the section in view ----------
  const spyLinks = document.querySelectorAll('[data-spy]');
  if ('IntersectionObserver' in window && spyLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        spyLinks.forEach((a) => a.classList.toggle('on', a.dataset.spy === e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyLinks.forEach((a) => { const s = document.getElementById(a.dataset.spy); if (s) spy.observe(s); });
  }

  // ---------- Wiring ----------
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { heroStage(); netStep(); ticking = false; });
  }, { passive: true });

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { buildMosaic(); drawLine(); heroStage(); netStep(); }, 150);
  });

  buildMosaic();
  heroStage();
  netStep();
  drawLine();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLine);
})();
