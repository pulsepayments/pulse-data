// Pulse Data network globe. Bundled to assets/globe.js with esbuild (see README.md here).
// Country shapes: Natural Earth via world-atlas (public domain), simplified.
import { geoOrthographic, geoPath, geoCentroid, geoDistance } from 'd3-geo';
import world from './world.js';

const STOPS = [
  { g: 'af', c: [18, 2] },
  { g: 'in', c: [80, 20] },
  { g: 'as', c: [108, 28] },
  { g: 'ru', c: [92, 56] },
];
const feats = world.map((f) => ({ g: f.g, geo: { type: 'Feature', geometry: { type: f.t, coordinates: f.c } } }));
// Colours per theme: active region, partner regions, other land, borders, sea (centre, edge), rim, halo.
const THEMES = {
  dark: { on: [123, 92, 255], net: [52, 54, 68], land: [27, 28, 33], edge: 'rgba(8,9,10,.9)', hot: 'rgba(196,181,253,.55)', sea: ['#17171F', '#0B0B0F'], rim: 'rgba(167,139,250,.35)', halo: '123,92,255,.28' },
  light: { on: [106, 53, 242], net: [186, 190, 210], land: [224, 227, 237], edge: '#FFFFFF', hot: 'rgba(255,255,255,.7)', sea: ['#FFFFFF', '#ECEEF6'], rim: 'rgba(106,53,242,.28)', halo: '106,53,242,.16' },
};
const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
const pins = STOPS.map((s) => geoCentroid({ type: 'FeatureCollection', features: feats.filter((f) => f.g === s.g).map((f) => f.geo) }));

// The view chases its target with damping, so changing region mid-turn never snaps or restarts.
window.PulseGlobe = function (canvas, reduce, theme) {
  let C = THEMES[theme] || THEMES.dark;
  const ctx = canvas.getContext('2d');
  const proj = geoOrthographic().clipAngle(90).precision(0.5);
  const path = geoPath(proj, ctx);
  const view = STOPS[0].c.slice(), spin = [0, 0], w = STOPS.map((_, i) => (i ? 0 : 1));
  let active = 0, W = 0, H = 0, raf = 0, last = 0, drag = null;

  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const wide = W > H * 0.9;
    const R = wide ? Math.min(H * 0.5, W * 0.36) : Math.min(W * 0.58, H * 0.6);
    proj.scale(R).translate(wide ? [W - R * 0.95, H * 0.52] : [W * 0.5, H * 0.6]);
    draw();
  }
  function draw() {
    proj.rotate([-view[0] - spin[0], -view[1] - spin[1]]);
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
    pins.forEach((c, i) => {
      if (geoDistance(c, eye) > 1.45) return;
      const [x, y] = proj(c), t = w[i];
      ctx.beginPath(); ctx.arc(x, y, 3.5 + t, 0, Math.PI * 2); ctx.fillStyle = t > 0.5 ? '#FFFFFF' : C.sea[1]; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = t > 0.5 ? '#FFFFFF' : mix(C.on, C.on, 0); ctx.stroke();
      if (t > 0.05) { ctx.beginPath(); ctx.arc(x, y, 6 + 8 * t, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * t).toFixed(2) + ')'; ctx.stroke(); }
    });
  }
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4.6), to = STOPS[active].c;
    let left = 0;
    for (let i = 0; i < 2; i++) {
      left += Math.abs(to[i] - view[i]); view[i] += (to[i] - view[i]) * k;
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
