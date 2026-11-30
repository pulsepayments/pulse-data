// Pulse Data v2 behaviour: the frame wall (with labelling boxes) and the network globe.
// Shared behaviour (nav blur, reveal, label toggle, form) comes from main.js.
// No inline scripts or style attributes, so the CSP stays strict.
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
  // The sprite holds 8 variants of each frame, in this order (see tools/v2/gen-images.py).
  const TAGS = ['drill', 'casting', 'scaler', 'toothbrush', 'strap', 'carton', 'tape gun', 'scanner'];
  let gridKey = '';

  function buildMosaic() {
    if (!mosaic) return;
    const tile = parseFloat(getComputedStyle(document.body).getPropertyValue('--tile')) || 76;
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
    const tiles = [];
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
        tiles.push({ el, r, c, v, b });
      }
    }

    // Labelling boxes: a handful of well-spaced tiles in the upper part of the screen,
    // clear of the headline. l1 shows from step 2, the rest join at step 3.
    const picked = [];
    const far = (t) => picked.every((p) => Math.abs(p.r - t.r) > 2 || Math.abs(p.c - t.c) > 3);
    const pool = tiles.filter((t) => t.r >= 2 && t.r < visR * 0.55 && t.c < visC - 1).sort(() => Math.random() - 0.5);
    const want1 = W < 600 ? 2 : 4, want2 = W < 600 ? 3 : 7;
    for (const t of pool) {
      if (picked.length >= want1 + want2) break;
      const first = picked.filter((p) => p.l1).length < want1;
      if (first && (t.b !== 1 || t.c < visC * 0.45)) continue;
      if (!far(t)) continue;
      t.l1 = first;
      picked.push(t);
      t.el.classList.add('lbl');
      if (first) t.el.classList.add('l1');
      t.el.dataset.l = Math.random() < 0.3 ? 'hands' : TAGS[Math.floor(t.v / 8)];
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

  // ---------- Network: the globe turns to each region as you scroll ----------
  const net = document.getElementById('network');
  const regions = document.querySelectorAll('.region');
  const buttons = document.querySelectorAll('[data-go]');
  const canvas = document.getElementById('globe');
  const globe = canvas && typeof window.PulseGlobe === 'function' ? window.PulseGlobe(canvas, { reduce }) : null;
  let region = 0;

  function netSpan() {
    const rect = net.getBoundingClientRect();
    return { rect, span: Math.max(1, rect.height - window.innerHeight) };
  }
  function show(i) {
    if (i === region) return;
    region = i;
    regions.forEach((r, j) => r.classList.toggle('on', j === i));
    buttons.forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    if (globe) globe.go(i);
  }
  function netStep() {
    if (!net) return;
    const { rect, span } = netSpan();
    const p = Math.min(0.999, Math.max(0, -rect.top / span));
    show(Math.min(regions.length - 1, Math.floor(p * regions.length)));
  }
  buttons.forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.go);
    const { rect, span } = netSpan();
    const top = window.scrollY + rect.top + span * (i + 0.5) / regions.length;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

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
    rt = setTimeout(() => { buildMosaic(); heroStage(); netStep(); }, 150);
  });

  buildMosaic();
  heroStage();
  netStep();
})();
