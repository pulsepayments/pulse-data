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
const INK = [26, 25, 23], NET = [196, 191, 179], LAND = [222, 218, 207];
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
    const R = wide ? Math.min(H * 0.54, W * 0.42) : Math.min(W * 0.6, H * 0.62);
    proj.scale(R).translate(wide ? [W - R * 0.62, H * 0.55] : [W * 0.5, H * 0.6]);
    draw();
  }

  function draw() {
    proj.rotate([-cur[0], -cur[1]]);
    ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), R = proj.scale();
    const grad = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    grad.addColorStop(0, '#F1EFE9'); grad.addColorStop(1, '#E7E4DC');
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = grad; ctx.fill();
    const ga = STOPS[active].g, gp = STOPS[prev].g;
    for (const f of feats) {
      const base = f.g ? NET : LAND;
      let w = 0;
      if (f.g && f.g === ga) w = mixT;
      if (f.g && f.g === gp && gp !== ga) w = 1 - mixT;
      ctx.beginPath(); path(f.geo);
      ctx.fillStyle = mix(base, INK, w); ctx.fill();
      ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(247,246,242,.9)'; ctx.stroke();
    }
    for (const s of STOPS) {
      const c = centroid[s.g];
      if (geoDistance(c, cur) > 1.45) continue;
      const [x, y] = proj(c), on = s.g === ga;
      ctx.beginPath(); ctx.arc(x, y, on ? 4.5 : 3.5, 0, Math.PI * 2);
      if (on) { ctx.fillStyle = mixT > 0.5 ? '#F7F6F2' : '#1A1917'; ctx.fill(); }
      else { ctx.fillStyle = '#F7F6F2'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#1A1917'; ctx.stroke(); }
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
  return { go };
};
