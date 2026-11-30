// Pulse Data v2: the rotating network globe. Bundled to assets/v2/globe.js with esbuild.
// Country shapes: Natural Earth via world-atlas (public domain), simplified.
import { geoOrthographic, geoPath, geoInterpolate, geoCentroid, geoDistance } from 'd3-geo';
import world from './world.js';

const STOPS = [
  { g: 'af', c: [18, 2] },
  { g: 'in', c: [80, 20] },
  { g: 'as', c: [108, 28] },
  { g: 'ru', c: [92, 56] },
];
// Dark theme to match the main site: violet for the active region, slate for the rest of the network.
const INK = [123, 92, 255], NET = [52, 54, 68], LAND = [27, 28, 33];
const feats = world.map((f) => ({ g: f.g, geo: { type: 'Feature', geometry: { type: f.t, coordinates: f.c } } }));
const centroid = {};
['af', 'in', 'as', 'ru'].forEach((g) => {
  centroid[g] = geoCentroid({ type: 'FeatureCollection', features: feats.filter((f) => f.g === g).map((f) => f.geo) });
});
const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

window.PulseGlobe = function (canvas, opts) {
  const ctx = canvas.getContext('2d');
  const proj = geoOrthographic().clipAngle(90).precision(0.4);
  const path = geoPath(proj, ctx);
  let cur = STOPS[0].c.slice(), active = 0, prev = 0, mixT = 1, raf = 0, W = 0, H = 0;
  const reduce = opts && opts.reduce;

  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const wide = W > H * 0.9;
    const R = wide ? Math.min(H * 0.5, W * 0.36) : Math.min(W * 0.58, H * 0.6);
    proj.scale(R).translate(wide ? [W - R * 0.95, H * 0.52] : [W * 0.5, H * 0.6]);
    draw();
  }

  function draw() {
    proj.rotate([-cur[0], -cur[1]]);
    ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), R = proj.scale();
    const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.22);
    halo.addColorStop(0, 'rgba(123,92,255,.28)'); halo.addColorStop(1, 'rgba(123,92,255,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2); ctx.fillStyle = halo; ctx.fill();
    const grad = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R);
    grad.addColorStop(0, '#17171F'); grad.addColorStop(1, '#0B0B0F');
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = grad; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(167,139,250,.35)'; ctx.stroke();
    const ga = STOPS[active].g, gp = STOPS[prev].g;
    for (const f of feats) {
      const base = f.g ? NET : LAND;
      let w = 0;
      if (f.g && f.g === ga) w = mixT;
      if (f.g && f.g === gp && gp !== ga) w = 1 - mixT;
      ctx.beginPath(); path(f.geo);
      ctx.fillStyle = mix(base, INK, w); ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = w > 0.5 ? 'rgba(196,181,253,.55)' : 'rgba(8,9,10,.9)'; ctx.stroke();
    }
    for (const s of STOPS) {
      const c = centroid[s.g];
      if (geoDistance(c, cur) > 1.45) continue;
      const [x, y] = proj(c), on = s.g === ga;
      ctx.beginPath(); ctx.arc(x, y, on ? 4.5 : 3.5, 0, Math.PI * 2);
      if (on) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 10 + 4 * mixT, 0, Math.PI * 2); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * mixT).toFixed(2) + ')'; ctx.stroke(); }
      else { ctx.fillStyle = '#0B0B0F'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#A78BFA'; ctx.stroke(); }
    }
  }

  function go(i) {
    if (i === active || !STOPS[i]) return;
    prev = active; active = i;
    const from = cur.slice(), to = STOPS[i].c, interp = geoInterpolate(from, to);
    cancelAnimationFrame(raf);
    if (reduce) { cur = to.slice(); mixT = 1; draw(); return; }
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      cur = interp(e); mixT = e; draw();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  size();
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 120); });
  return { go, jump(i) { if (STOPS[i]) { cancelAnimationFrame(raf); prev = active = i; cur = STOPS[i].c.slice(); mixT = 1; draw(); } } };
};
