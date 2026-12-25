// Pulse Data network globe. Bundled to assets/globe.js with esbuild (see README.md here).
// Country shapes: Natural Earth via world-atlas (public domain), simplified.
import { geoOrthographic, geoPath, geoDistance } from 'd3-geo';
import world from './world.js';

// g: country group, c: view centre, z: zoom, p: marked places [name, lon, lat, label side].
const STOPS = [
  { g: 'af', c: [18, 2], z: 1, p: [] },
  { g: 'us', c: [-98, 40], z: 1.08, p: [] },
  { g: 'la', c: [-68, -12], z: 1, p: [] },
  { g: 'as', c: [96, 18], z: 1.2, p: [['India', 78.6, 22.6, -1], ['Bangladesh', 90.3, 23.8, 1], ['Thailand', 101, 15.4, 1], ['Singapore', 103.8, 1.35, 1]] },
  { g: 'me', c: [47, 24], z: 1.9, p: [['Qatar', 51.2, 25.3, -1], ['UAE', 54.4, 24, 1]] },
  { g: 'eu', c: [9, 51], z: 1.75, p: [['United Kingdom', -1.6, 52.8, -1]] },
];
const feats = world.map((f) => ({ g: f.g, geo: { type: 'Feature', geometry: { type: f.t, coordinates: f.c } } }));
// Colours per theme: active region, partner regions, other land, borders, sea (centre, edge), rim, halo.
const THEMES = {
  dark: { on: [130, 98, 255], net: [54, 86, 138], land: [35, 66, 114], edge: 'rgba(12,32,66,.9)', hot: 'rgba(226,218,255,.45)', sea: ['#1B3F76', '#0B2148'], rim: 'rgba(200,212,245,.4)', halo: '140,124,230,.30', text: '#FFFFFF', tag: 'rgba(7,24,51,.82)' },
  light: { on: [106, 53, 242], net: [186, 190, 210], land: [224, 227, 237], edge: '#FFFFFF', hot: 'rgba(255,255,255,.7)', sea: ['#FFFFFF', '#ECEEF6'], rim: 'rgba(106,53,242,.28)', halo: '106,53,242,.16', text: '#FFFFFF', tag: 'rgba(14,21,38,.86)' },
};
const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';

// The view chases its target with damping, so changing region mid-turn never snaps or restarts.
window.PulseGlobe = function (canvas, reduce, theme) {
  let C = THEMES[theme] || THEMES.dark;
  const ctx = canvas.getContext('2d');
  const proj = geoOrthographic().clipAngle(90).precision(0.5);
  const path = geoPath(proj, ctx);
  const view = STOPS[0].c.slice(), spin = [0, 0], w = STOPS.map((_, i) => (i ? 0 : 1));
  let zoom = 1, R0 = 1, active = 0, W = 0, H = 0, raf = 0, last = 0, drag = null;

  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const wide = W > H * 0.9;
    const R = wide ? Math.min(H * 0.5, W * 0.36) : Math.min(W * 0.58, H * 0.6);
    R0 = R;
    proj.translate(wide ? [W - R * 0.95, H * 0.52] : [W * 0.5, H * 0.6]);
    draw();
  }
  function draw() {
    proj.scale(R0 * zoom).rotate([-view[0] - spin[0], -view[1] - spin[1]]);
    ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), R = proj.scale();
    const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.22);
    halo.addColorStop(0, 'rgba(' + C.halo + ')'); halo.addColorStop(1, 'rgba(' + C.halo.replace(/[^,]+$/, '0') + ')');
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2); ctx.fillStyle = halo; ctx.fill();
    const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R);
    sea.addColorStop(0, C.sea[0]); sea.addColorStop(1, C.sea[1]);
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = sea; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = C.rim; ctx.stroke();
    ctx.lineWidth = 0.6;
    for (const f of feats) {
      const i = STOPS.findIndex((s) => s.g === f.g);
      ctx.beginPath(); path(f.geo);
      ctx.fillStyle = i < 0 ? mix(C.land, C.land, 0) : mix(C.net, C.on, w[i]); ctx.fill();
      ctx.strokeStyle = i >= 0 && w[i] > 0.5 ? C.hot : C.edge; ctx.stroke();
    }
    const eye = [view[0] + spin[0], view[1] + spin[1]];
    ctx.font = '500 15px Geist, system-ui, sans-serif'; ctx.textBaseline = 'middle';
    STOPS.forEach((s, i) => s.p.forEach(([name, lon, lat, side]) => {
      if (geoDistance([lon, lat], eye) > 1.45) return;
      const [x, y] = proj([lon, lat]), t = w[i];
      ctx.beginPath(); ctx.arc(x, y, 2.5 + 2.5 * t, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = mix(C.on, C.on, 0); ctx.stroke();
      if (t < 0.05) return;
      ctx.globalAlpha = t;
      ctx.beginPath(); ctx.arc(x, y, 5 + 7 * t, 0, Math.PI * 2); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke();
      const tw = ctx.measureText(name).width + 20, bx = side > 0 ? x + 19 : x - 19 - tw;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, y - 15, tw, 30, 15); else ctx.rect(bx, y - 15, tw, 30);
      ctx.fillStyle = C.tag; ctx.fill(); ctx.fillStyle = C.text; ctx.fillText(name, bx + 10, y + 1);
      ctx.globalAlpha = 1;
    }));
  }
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4.6), to = STOPS[active].c;
    let left = Math.abs(STOPS[active].z - zoom) * 10; zoom += (STOPS[active].z - zoom) * k;
    for (let i = 0; i < 2; i++) {
      const gap = i ? to[1] - view[1] : ((to[0] - view[0] + 540) % 360) - 180;
      left += Math.abs(gap); view[i] += gap * k;
      if (!drag) { left += Math.abs(spin[i]); spin[i] -= spin[i] * k * 0.6; }
    }
    w.forEach((v, i) => { const t = i === active ? 1 : 0; left += Math.abs(t - v); w[i] = v + (t - v) * k; });
    draw();
    raf = left > 0.02 || drag ? requestAnimationFrame(step) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };

  canvas.addEventListener('pointerdown', (e) => { if (drag) return; drag = [e.clientX, e.clientY, spin[0], spin[1]]; canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    spin[0] = drag[2] - (e.clientX - drag[0]) * 0.28;
    spin[1] = Math.max(-45, Math.min(45, drag[3] + (e.clientY - drag[1]) * 0.22));
  });
  const drop = () => { drag = null; };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  new ResizeObserver(size).observe(canvas);
  return { theme(t) { C = THEMES[t] || THEMES.dark; draw(); }, go(i) { if (i !== active && STOPS[i]) { active = i; wake(); } } };
};
