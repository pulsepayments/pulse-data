// Pulse Data network globe. Bundled to assets/globe.js with esbuild (see README.md here).
// Country shapes: Natural Earth via world-atlas (public domain), simplified.
import { geoOrthographic, geoPath } from 'd3-geo';
import world from './world.js';

const STOPS = [
  { g: 'af', c: [18, 2] },
  { g: 'in', c: [80, 20] },
  { g: 'as', c: [108, 28] },
  { g: 'ru', c: [92, 56] },
];
const ON = [106, 53, 242], NET = [190, 196, 214], LAND = [226, 229, 238];
const feats = world.map((f) => ({ g: f.g, geo: { type: 'Feature', geometry: { type: f.t, coordinates: f.c } } }));
const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';

// The view chases its target with damping, so changing region mid-turn never snaps or restarts.
window.PulseGlobe = function (canvas, reduce) {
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
    proj.scale(Math.min(W, H) * 0.485).translate([W / 2, H / 2]);
    draw();
  }
  function draw() {
    proj.rotate([-view[0] - spin[0], -view[1] - spin[1]]);
    ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), R = proj.scale();
    const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    sea.addColorStop(0, '#FFFFFF'); sea.addColorStop(1, '#EDEFF6');
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = sea; ctx.fill();
    ctx.lineWidth = 0.7; ctx.strokeStyle = '#FFFFFF';
    for (const f of feats) {
      const i = STOPS.findIndex((s) => s.g === f.g);
      ctx.beginPath(); path(f.geo);
      ctx.fillStyle = i < 0 ? mix(LAND, LAND, 0) : mix(NET, ON, w[i]);
      ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.lineWidth = 1; ctx.strokeStyle = '#D9DDE9'; ctx.stroke();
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
  return { go(i) { if (i !== active && STOPS[i]) { active = i; wake(); } } };
};
