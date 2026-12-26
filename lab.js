// Drawn figures: the vision, the film, the research figure and the field outlines.
// Everything except the drilling frame is simulated here, and the page says so.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const V = '#9d85ff', A = '#ffb866', T = '#5fd3c4', R = '#ff8fa3', I = '#f5f2ec';
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Smooth value noise, used for tissue and sound.
  const grid = Array.from({ length: 4096 }, rnd);
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = smooth(0, 1, x - xi), v = smooth(0, 1, y - yi);
    const g = (i, j) => grid[(((i & 63) + ((j & 63) << 6)) + 4096) % 4096];
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
  };
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 5) * 0.15;

  // A canvas that stays sharp, redraws on resize and only runs while on screen.
  const stage = (cv, draw) => {
    const c = cv.getContext('2d');
    let W = 0, H = 0, raf = 0, on = false, t = 0, last = 0;
    const paint = () => { if (W) draw(c, W, H, t); };
    const loop = (now) => { t += Math.min(0.05, (now - last) / 1000 || 0); last = now; paint(); raf = on ? requestAnimationFrame(loop) : 0; };
    new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); paint();
    }).observe(cv);
    new IntersectionObserver((es) => { on = es[0].isIntersecting && !calm; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(cv);
    return { paint, visible: () => on };
  };
  const tag = (c, x, y, text, color) => {
    c.font = '500 14px "Geist Mono", ui-monospace, monospace';
    const w = c.measureText(text).width + 16; x = Math.max(8, Math.min(x, c.canvas.clientWidth - w - 8)); y = Math.max(32, y);
    c.fillStyle = color; c.beginPath(); if (c.roundRect) c.roundRect(x, y - 24, w, 24, 5); else c.rect(x, y - 24, w, 24); c.fill();
    c.fillStyle = '#0a0810'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(text, x + 8, y - 11.5);
  };

  // ---------- The drilling frame, and where its parts are ----------
  const photo = new Image(); photo.src = 'assets/mine-drill.webp';
  const HANDS = [new Path2D('M570 505 735 485 740 610 690 640 650 690 530 645 540 560Z'), new Path2D('M1130 465 1230 470 1310 510 1350 590 1410 640 1290 700 1250 640 1160 610 1130 540Z')];
  const DRILL = new Path2D('M612 286 760 380 905 345 920 425 1035 482 1088 550 1080 650 975 662 870 580 800 590 765 470 735 405 606 300Z');
  const probe = document.createElement('canvas').getContext('2d');

  // ---------- Medical scan: a made-up brain, built from distance fields and noise ----------
  const scans = [];
  const makeScan = (z) => {
    const N = 400, raw = document.createElement('canvas');
    raw.width = raw.height = N;
    const rc = raw.getContext('2d'), ri = rc.createImageData(N, N);
    const cv = rgb(V), ct = rgb(T), ca = rgb(A), k = 1 - z * 0.12, cls = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i / N * 2 - 1) / k, y = (j / N * 2 - 1) / k, q = (j * N + i) * 4;
      const ax = Math.abs(x), r = Math.hypot(x / 0.79, (y + 0.02) / 0.94) + (fbm(x * 2 + 20, y * 2) - 0.5) * 0.02;
      let g = 0, m = null;
      if (r < 1) {
        if (r > 0.955) g = 205; else if (r > 0.9) g = 34;
        else {
          const e = 0.885 - r, wx = x * 5.2 + fbm(x * 3, y * 3 + z * 7) * 2.6 + (x < 0 ? 11 : 0), wy = y * 5.2 + fbm(x * 3 + 8, y * 3) * 2.6 + z * 5;
          const fold = Math.abs(noise(wx, wy) - 0.5) * 2, line = 1 - smooth(0.02, 0.13, fold), reach = 1 - smooth(0.16, 0.36, e);
          const sulcus = line * reach, mid = 1 - smooth(0.006, 0.022, ax), csf = Math.max(sulcus * 1.05, e < 0.018 ? 1 : 0, mid * (Math.abs(y) > 0.34 ? 1 : 0.35));
          const ribbon = Math.max(1 - smooth(0.05, 0.085, e), (1 - smooth(0.12, 0.42, fold)) * reach, (1 - smooth(0.03, 0.06, ax)) * (Math.abs(y) > 0.3 ? 1 : 0));
          g = 196 - ribbon * 74; if (ribbon > 0.45) m = cv;
          // deep nuclei and ventricles
          const nuc = Math.hypot((ax - 0.2) / 0.105, (y - 0.03) / 0.17); if (nuc < 1) { g = 142; m = cv; }
          const bend = 0.055 + (y + 0.02) * (y + 0.02) * 1.5, vent = Math.hypot((ax - bend - z * 0.02) / (0.036 + z * 0.02), (y + 0.02) / 0.27);
          g *= 1 - csf * 0.78; if (csf > 0.6) m = ct;
          if (vent < 1) { g = 30; m = ct; }
          const les = Math.hypot(x - 0.36, (y + 0.23) * 0.9) + (noise(x * 14, y * 14) - 0.5) * 0.05, size = 0.1 - z * 0.02;
          if (les < size) { g = 232; m = ca; } else if (les < size + 0.05) g = g * 0.6 + 82;
        }
        g += (rnd() - 0.5) * 16;
      }
      ri.data[q] = g; ri.data[q + 1] = g; ri.data[q + 2] = g * 1.03; ri.data[q + 3] = r < 1 ? 255 : 0;
      cls[j * N + i] = r < 1 ? (m === ca ? 1 : m === ct ? 2 : m === cv ? 3 : 0) : 0;
    }
    rc.putImageData(ri, 0, 0);
    return { raw, cls, N };
  };
  // ---------- Sound: a drawn spectrogram ----------
  let spec = null;
  const SEG = [['speech', V, 0.05, 0.3, 0.12, 0.74, '“Hold it there.”'], ['speech', V, 0.55, 0.83, 0.12, 0.74, '“Quieter, and once more.”'], ['footsteps', A, 0.33, 0.52, 0.2, 0.95, ''], ['music', T, 0.6, 0.98, 0.76, 0.93, ''], ['generator', R, 0, 1, 0.01, 0.1, '']];
  const makeSpec = () => {
    const w = 900, h = 260; spec = document.createElement('canvas'); spec.width = w; spec.height = h;
    const c = spec.getContext('2d'), im = c.createImageData(w, h);
    for (let i = 0; i < w; i++) {
      const x = i / w, sp = x > 0.05 && x < 0.3 ? (x - 0.05) / 0.25 : x > 0.55 && x < 0.83 ? (x - 0.55) / 0.28 : -1;
      const env = sp < 0 ? 0 : smooth(0.18, 0.5, Math.abs(Math.sin(sp * Math.PI * (x < 0.4 ? 3 : 6)))) * smooth(0, 0.05, sp) * (1 - smooth(0.94, 1, sp)), pitch = 0.052 + Math.sin(x * 46) * 0.006 + Math.sin(x * 17) * 0.005;
      for (let j = 0; j < h; j++) {
        const f = 1 - j / h, q = (j * w + i) * 4;
        let e = fbm(x * 60, f * 26) * 0.2 * (1.1 - f);
        if (env) { const har = Math.abs(((f / pitch) % 1) - 0.5) * 2; e += env * smooth(0.45, 0.95, har) * (0.35 + 0.75 * Math.exp(-(((f - 0.2 - Math.sin(x * 31) * 0.05) / 0.09) ** 2)) + 0.5 * Math.exp(-(((f - 0.46 + Math.sin(x * 23) * 0.06) / 0.08) ** 2))) * (f < 0.74 ? 1 : 0.15); }
        if (x > 0.33 && x < 0.52) { const s = ((x - 0.33) / 0.19 * 5) % 1; e += Math.exp(-s * 9) * (0.95 - f * 0.55) * (0.6 + noise(i, j * 0.4) * 0.5); }
        if (x > 0.6 && x < 0.98) [0.79, 0.84, 0.9].forEach((n, k) => { const on = noise(Math.floor(x * 34) + k * 9, 3) > 0.42 ? 1 : 0.12; e += on * Math.exp(-(((f - n - Math.floor(noise(Math.floor(x * 34), k) * 3) * 0.012) / 0.007) ** 2)) * 0.8; });
        e += Math.exp(-(((f - 0.045) / 0.02) ** 2)) * (0.6 + noise(i * 0.3, 2) * 0.25) + Math.exp(-(((f - 0.085) / 0.009) ** 2)) * 0.35;
        const v = Math.min(1, e);
        im.data[q] = 10 + v * 240; im.data[q + 1] = 7 + v * v * 235; im.data[q + 2] = 16 + Math.sin(v * 2.1) * 130 + v * v * 90; im.data[q + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
  };
  // ---------- The film: raw data becomes something a model can learn from ----------
  // The picture is sampled into points; one clock (f, 0 to 5) moves them through five chapters.
  const PARTS = [[DRILL, 1], [HANDS[0], 2], [HANDS[1], 3]];
  const KINDS = [
    { file: 'Underground drilling', aspect: 1672 / 941, cover: true, img: () => (photo.complete && photo.naturalWidth ? photo : null),
      part: (u, v) => { for (const [p, n] of PARTS) if (probe.isPointInPath(p, u * 1672, v * 941)) return n; return 0; },
      depth: (u, v, n, b) => (n === 1 ? 0.34 : n ? 0.42 : 0.3 * (1 - u) * (1 - v * 0.4) + b * 0.1 - 0.12), cols: [null, A, V, V],
      push: [[0, 0], [0, -0.05], [-0.13, 0.03], [0.13, 0.03]], tags: [['drill', 1, 0.55, 0.36], ['left hand', 2, 0.33, 0.8], ['right hand', 3, 0.79, 0.52]],
      lanes: [['Grip', V], ['Vibration', A], ['Sound', T]], steps: ['Set the bit', 'Lean in', 'Hold steady', 'Ease off'],
      say: ['A dark tunnel, a helmet camera and someone who knows the job.', 'We rebuild the scene in depth, so a model learns space and not just pictures.', 'Then we take it apart. Hands, tool and rock, each followed on its own.', 'We add what the camera can’t see: how hard, how long, and why it was done that way.', 'What’s left is a set of small, clear lessons a model can learn from.'] },
    { file: 'Brain scan, simulated', aspect: 1, img: () => (scans.length ? scans : (scans.push(makeScan(0)), scans))[0].raw,
      part: (u, v) => { const s = scans[0]; return s.cls[Math.floor(v * s.N) * s.N + Math.floor(u * s.N)]; },
      depth: (u, v, n, b) => b * 0.3 + (n === 1 ? 0.2 : 0) - 0.1, cols: [null, A, T, V],
      push: [[0, 0], [0.2, -0.08], [0, 0], [0, 0]], tags: [['finding', 1, 0.68, 0.36], ['fluid', 2, 0.42, 0.5], ['grey matter', 3, 0.16, 0.24]],
      lanes: [['Grey matter', V], ['Fluid', T], ['Finding', A]], steps: ['Find the edges', 'Separate tissue', 'Flag the unusual', 'Ask a clinician'],
      say: ['A scan holds far more than a quick look can take in.', 'We give it depth, so its shape matters as much as its shade.', 'Tissue, fluid and anything unusual come apart cleanly.', 'Clinical judgement goes in too: what stands out, and what needs a second look.', 'The result teaches a model to notice what matters, with no patient named.'] },
    { file: 'Film set, simulated', aspect: 900 / 260, img: () => { if (!spec) makeSpec(); return spec; },
      part: (u, v) => { for (let i = 0; i < SEG.length; i++) { const g = SEG[i]; if (u > g[2] && u < g[3] && 1 - v > g[4] && 1 - v < g[5]) return { speech: 1, footsteps: 2, music: 3, generator: 4 }[g[0]]; } return 0; },
      depth: (u, v, n, b) => b * 0.42 - 0.1, cols: [null, V, A, T, R], tilt: 0.75,
      push: [[0, 0], [0, 0], [0, 0.12], [0, -0.16], [0, 0.1]], tags: [['voice', 1, 0.12, 0.3], ['footsteps', 2, 0.42, 0.1], ['music', 3, 0.85, 0.02], ['generator', 4, 0.55, 1.05]],
      lanes: [['Voice', V], ['Footsteps', A], ['Music', T]], steps: ['Listen', 'Split the sources', 'Write the words', 'Match the picture'],
      say: ['One microphone, and everything on set talking over everything else.', 'We lay the sound out like a landscape, so every layer has a place.', 'Voices, footsteps, music and a humming generator come apart.', 'Each sound is tied to who made it, when, and what was happening.', 'Now a model can learn to listen the way a crew does.'] },
  ];
  const cv = $('benchC'), chap = all('#filmC button'), srcB = all('#filmT button'), sub = $('filmS'), playB = $('filmP'), CH = 5.6;
  let kind = 0, f = 0, playing = !calm, cloud = null, mx = 0, my = 0, yaw = 0, pitch = 0, was = 0, shown = -1;
  const mix = (a, b, k) => a + (b - a) * k;
  const makeCloud = (k, few) => {
    const img = k.img(); if (!img) return null;
    const total = few ? 5200 : 11000, gx = Math.round(Math.sqrt(total * k.aspect)), gy = Math.round(gx / k.aspect), o = document.createElement('canvas'); o.width = gx; o.height = gy;
    const x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, gx, gy); const d = x.getImageData(0, 0, gx, gy).data, pts = [];
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
      const q = (j * gx + i) * 4; if (d[q + 3] < 90) continue;
      const u = (i + 0.5) / gx, v = (j + 0.5) / gy, b = (d[q] + d[q + 1] + d[q + 2]) / 765, n = k.part(u, v), up = (z) => Math.min(255, Math.round(z * 1.28 + 12));
      pts.push({ u, v, n, z: k.depth(u, v, n, b), c: 'rgb(' + up(d[q]) + ',' + up(d[q + 1]) + ',' + up(d[q + 2]) + ')', r: rnd() });
    }
    return { pts, img, gx, few };
  };
  const wave = (n, x) => (n === 0 ? smooth(0.12, 0.3, x) * (1 - smooth(0.78, 0.92, x)) * (0.75 + noise(x * 14, 3) * 0.25) : n === 1 ? smooth(0.28, 0.36, x) * (1 - smooth(0.74, 0.8, x)) * Math.abs(Math.sin(x * 260)) * (0.5 + noise(x * 40, 8) * 0.5) : noise(x * 34, 20 + n) * (0.35 + smooth(0.28, 0.4, x) * 0.6));
  const film = stage(cv, (c, W, H, t) => {
    const k = KINDS[kind], few = W < 700, dt = Math.min(0.05, t - was); was = t;
    if (playing) f = (f + dt / CH) % 5;
    if (!cloud || cloud.few !== few) cloud = makeCloud(k, few);
    c.globalAlpha = 1; c.fillStyle = '#07050c'; c.fillRect(0, 0, W, H); if (!cloud) return;
    const ch = Math.floor(f); if (ch !== shown) { shown = ch; chap.forEach((b, i) => b.setAttribute('aria-pressed', String(i === ch))); sub.classList.remove('in'); setTimeout(() => { sub.textContent = KINDS[kind].say[shown]; sub.classList.add('in'); }, calm ? 0 : 220); }
    chap.forEach((b, i) => b.style.setProperty('--p', (i < ch ? 1 : i > ch ? 0 : f - ch).toFixed(3)));
    const a = k.aspect, ease = 1 - Math.exp(-dt * 4); yaw += (mx - yaw) * ease; pitch += (my - pitch) * ease;
    const e = smooth(1, 1.5, f) * (1 - smooth(3.95, 4.25, f)), lab = smooth(2, 2.6, f) * 1.05, sep = smooth(2.35, 2.95, f) * (1 - smooth(3.95, 4.25, f)), quiet = smooth(2.2, 2.8, f) * (1 - smooth(3.95, 4.4, f)), notes = smooth(2.95, 3.25, f) * (1 - smooth(3.9, 4.05, f)), cut = smooth(4.42, 4.75, f), end = smooth(4.93, 5, f), begin = smooth(0, 0.06, f);
    const full = k.cover ? Math.max(W / a, H) : Math.min(H * 0.86, W * 0.9 / a), fit = Math.min(W * 0.86 / a, H * 0.72), s = mix(full * (1 + f * 0.04), fit, smooth(0.95, 1.5, f)) * mix(1, 0.66, notes), cx = W / 2, cy = H * mix(0.5, 0.45, smooth(1, 1.5, f)) - H * 0.13 * notes;
    // The untouched picture
    const pic = (1 - smooth(1.02, 1.3, f)) * begin;
    if (pic > 0) { const j = k.cover && !calm ? 1.2 : 0; c.globalAlpha = pic; c.drawImage(cloud.img, cx - a * s / 2 + Math.sin(t * 31) * j, cy - s / 2 + Math.cos(t * 27) * j, a * s, s); }
    const ya = e * (Math.sin(t * 0.45) * 0.34 + yaw * 0.5), pa = e * ((k.tilt || 0.1) * (1 - lab * 0.35) + pitch * 0.25), sy = Math.sin(ya), cyw = Math.cos(ya), sp = Math.sin(pa), cp = Math.cos(pa);
    const PC = few ? 8 : 12, PR = Math.max(2, Math.round(PC / a)), gap = 0.028 * a;
    const place = (u, v, z, n) => {
      const g = k.push[n]; let x = (u - 0.5) * a + g[0] * sep, y = v - 0.5 + g[1] * sep; z = (z + (n ? 0.1 * sep : 0)) * e;
      const X = x * cyw + z * sy, Z = z * cyw - x * sy, Y = y * cp - Z * sp, Q = y * sp + Z * cp, w = 1 / (1 - Q * 0.42);
      return [cx + X * w * s, cy + Y * w * s, w];
    };
    const alpha = smooth(0.98, 1.2, f) * (1 - smooth(4.32, 4.44, f));
    if (alpha > 0) {
      const base = a * s / cloud.gx * 1.02, mini = mix(base + 0.4, Math.max(1.4, base * 0.62), Math.max(e, cut));
      for (const p of cloud.pts) {
        const [x, y, w] = place(p.u, p.v, p.z, p.n), on = p.n && p.u + p.r * 0.05 < lab;
        c.globalAlpha = alpha * (p.n && lab > 0.02 ? 1 : mix(1, 0.2, quiet)); c.fillStyle = on && f < 4.15 ? k.cols[p.n] : p.c;
        const d = mini * w; c.fillRect(x - d / 2, y - d / 2, d, d);
      }
      if (lab > 0.01 && lab < 1.04 && f < 2.62) { const u = Math.min(1, lab), [x0, y0] = place(u, 0, 0, 0), [x1, y1] = place(u, 1, 0, 0); c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
      const named = smooth(2.55, 2.75, f) * (1 - smooth(2.95, 3.1, f)); c.globalAlpha = named; if (named > 0) k.tags.forEach(([n, i, u, v]) => { const [x, y] = place(u, v, 0.3, i); tag(c, x, y, n, k.cols[i]); });
    }
    // What the camera can't see
    if (notes > 0) {
      const x0 = W * (few ? 0.06 : 0.17), w = W * (few ? 0.88 : 0.66), y0 = H * (few ? 0.53 : 0.6), lh = H * (few ? 0.068 : 0.075), p = Math.min(1, (f - 3.08) / 0.72), head = few ? 0 : 104;
      c.font = '400 15px Geist, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
      k.lanes.forEach(([n, col], i) => {
        const y = y0 + i * lh; c.globalAlpha = notes; c.fillStyle = '#c3bbd6'; if (!few) c.fillText(n, x0, y);
        c.strokeStyle = '#ffffff1f'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + head, y + lh * 0.32); c.lineTo(x0 + w, y + lh * 0.32); c.stroke();
        c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath();
        for (let q = 0; q <= 220 * p; q++) { const r = q / 220, xx = x0 + head + r * (w - head), yy = y + lh * 0.32 - wave(i, r) * lh * 0.66; if (q) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke();
      });
      const px = x0 + head + p * (w - head); c.globalAlpha = notes; c.fillStyle = '#fff'; c.fillRect(px - 0.75, y0 - lh * 0.5, 1.5, lh * 3.1);
      c.font = 'italic 400 ' + (few ? 15 : 21) + 'px Newsreader, serif'; k.steps.forEach((n, i) => { const at = (i + 0.12) / 4; if (few && Math.floor(p * 4 - 0.001) !== i) return; c.globalAlpha = notes * smooth(at, at + 0.06, p); c.fillStyle = '#fff'; c.fillText(n, few ? x0 : x0 + head + at * (w - head), y0 - lh * 0.72); });
    }
    // Cut into the small pieces a model reads one at a time
    const tiles = smooth(4.26, 4.38, f) * (1 - end);
    if (tiles > 0) {
      const sh = s * mix(1, 0.9, cut), pw = a / PC, ph = 1 / PR, iw = cloud.img.naturalWidth || cloud.img.width, ih = cloud.img.naturalHeight || cloud.img.height, lit = (f - 4.5) / 0.4 * (PC * PR + 10);
      for (let r = 0; r < PR; r++) for (let q = 0; q < PC; q++) {
        const i = r * PC + q, x = cx + ((q - PC / 2) * pw + (q - (PC - 1) / 2) * gap * cut) * sh, y = cy + ((r - PR / 2) * ph + (r - (PR - 1) / 2) * gap * cut) * sh, near = Math.max(0, 1 - Math.abs(lit - i) / 7);
        c.globalAlpha = tiles * (i < lit ? 1 : 0.42); c.drawImage(cloud.img, q * iw / PC, r * ih / PR, iw / PC, ih / PR, x, y - near * 7, pw * sh, ph * sh);
        if (i < lit) { c.globalAlpha = tiles * (0.45 + near * 0.55); c.strokeStyle = near > 0.1 ? '#fff' : V; c.lineWidth = 1 + near * 1.5; c.strokeRect(x, y - near * 7, pw * sh, ph * sh); }
      }
    }
    c.globalAlpha = 1;
  });
  photo.onload = () => { if (kind === 0) cloud = null; film.paint(); };
  const setPlay = (v) => { playing = v && !calm; playB.setAttribute('aria-label', playing ? 'Pause the film' : 'Play the film'); playB.classList.toggle('is-on', playing); };
  const jump = (n) => { f = n + (calm ? 0.8 : 0.001); if (calm && n === 0) f = 0.5; film.paint(); };
  chap.forEach((b, i) => b.addEventListener('click', () => jump(i)));
  srcB.forEach((b, i) => b.addEventListener('click', () => { kind = i; cloud = null; shown = -1; srcB.forEach((o, n) => o.setAttribute('aria-pressed', String(n === i))); $('filmN').textContent = KINDS[i].file; jump(0); }));
  playB.addEventListener('click', () => setPlay(!playing)); setPlay(true); if (calm) { playB.hidden = true; f = 0.5; }
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  cv.addEventListener('pointerleave', () => { mx = my = 0; });

  // ---------- Point figures: one set of points, rearranged ----------
  const seg = (a, b, wd) => { const u = rnd(), n = (rnd() + rnd() - 1) * wd; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - dy / l * n, a[1] + dy * u + dx / l * n]; };
  const FING = [[[-0.2, 0.62], [-0.5, 0.3], [-0.68, 0.02]], [[-0.2, 0.14], [-0.28, -0.3], [-0.33, -0.72]], [[0.02, 0.08], [0.02, -0.42], [0.02, -0.9]], [[0.22, 0.13], [0.29, -0.32], [0.33, -0.74]], [[0.38, 0.3], [0.53, -0.04], [0.62, -0.36]]];
  const handOf = (N) => {
    const pts = Array.from({ length: N }, (_, i) => {
      const f = FING[i % 5], k = i % 11;
      if (k === 0) { const j = f[(i / 11 | 0) % 3], a = rnd() * 7, r = Math.sqrt(rnd()) * 0.035; return [j[0] + Math.cos(a) * r, j[1] + Math.sin(a) * r, 1]; }
      if (k < 4) { const p = seg([0.06, 0.95], f[0], 0.13); return [p[0], p[1], 0]; }
      const p = k < 8 ? seg(f[0], f[1], 0.085) : seg(f[1], f[2], 0.07); return [p[0], p[1], 0];
    });
    return (i, t) => { const p = pts[i]; return [p[0] + Math.sin(t * 0.8 + p[1] * 3) * 0.018 * (1 - p[1]), p[1], p[2]]; };
  };
  const points = (id, N, figs, look) => {
    const el = $(id), cur = Array.from({ length: N }, (_, i) => figs[0](i, 0, 1.4).slice()); let fig = 0, since = 9, was = 0, ink = '#ab93ff', n = 0;
    const st = stage(el, (c, W, H, t) => {
      if (n++ % 30 === 0) ink = getComputedStyle(el).color;
      const o = look(c, W, H); const dt = Math.min(0.05, t - was); was = t; since += dt;
      const k = calm ? 1 : 1 - Math.exp(-dt * Math.min(60, 2.6 + since * 5)), d = W < 500 ? 1.7 : 2.3;
      for (let i = 0; i < N; i++) {
        const p = cur[i], q = figs[fig](i, t, W / H), far = since > 3 && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.4, m = far ? 1 : k;
        p[0] += (q[0] - p[0]) * m; p[1] += (q[1] - p[1]) * m; p[2] += (q[2] - p[2]) * k;
        const hot = p[2] > 0.5, s = hot ? d * 1.6 : d;
        c.globalAlpha = hot ? 1 : 0.62; c.fillStyle = hot ? o.hot || ink : ink; c.fillRect(o.x + p[0] * o.s - s / 2, o.y + p[1] * o.s - s / 2, s, s);
      }
      c.globalAlpha = 1;
    });
    return { visible: st.visible, set: (v) => { fig = v; since = 0; if (calm) st.paint(); } };
  };

  // Vision: a bottleneck, a world of trapped data, a bridge, a sunrise.
  const VN = 3200, vr = Array.from({ length: VN }, () => [rnd(), rnd(), rnd()]);
  const land = Array.from({ length: VN }, (_, i) => (i < 660 ? [rnd() * 6.283, Math.sqrt(rnd())] : [rnd() * 2 - 1, Math.pow(rnd(), 1.5)]));
  const SITES = Array.from({ length: 17 }, () => [rnd() * 6.283, Math.asin(rnd() * 1.7 - 0.85)]);
  const vis = points('visC', VN, [
    (i, t) => { const [a, b, r] = vr[i], stuck = i % 9 !== 0; let y = stuck ? -0.98 + Math.pow(a, 0.75) * 0.86 : ((a + t * 0.07) % 1) * 1.14 - 0.14; if (stuck) y += Math.sin(t * 0.6 + r * 9) * 0.012; const w = 0.022 + 0.72 * Math.pow(Math.abs(y), 1.35); return [(b * 2 - 1) * w, y, Math.abs(y) < 0.2 ? 1 : 0]; },
    (i, t) => {
      const site = i % 5 === 0 ? SITES[(i / 5 | 0) % 17] : null, [a, b, r] = vr[i]; let lon, lat;
      if (site) { lon = site[0] + (a - 0.5) * 0.16 / Math.cos(site[1]); lat = site[1] + (b - 0.5) * 0.16; } else { const n = (i + 0.5) / VN; lat = Math.asin(1 - 2 * n); lon = i * 2.39996; }
      lon += t * 0.12; const x = Math.cos(lat) * Math.sin(lon), z = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat); if (z < 0) { const k = 1 / Math.max(0.2, Math.hypot(x, y)); return [x * k * 0.9, y * k * 0.9, 0]; }
      return [x * 0.9, y * 0.9, site ? 1 : 0]; },
    (i, t) => {
      const [a, b, r] = vr[i], k = i % 10, j = (r - 0.5) * 0.014, sag = (x) => (Math.abs(x) < 0.62 ? 0.12 - 0.72 * Math.pow(x / 0.62, 2) : -0.6 + 0.86 * Math.min(1, (Math.abs(x) - 0.62) / 0.72));
      if (k < 2) { const x = ((a + t * 0.035) % 1) * 2.7 - 1.12; return [x, 0.26 + j, 1]; }
      if (k === 2) return [a * 2.7 - 1.12, 0.3 + j, 0];
      if (k < 5) { const side = i & 1 ? 0.62 : -0.62; return [side + (b < 0.5 ? -0.022 : 0.022) + j * 0.6, -0.62 + a * 1.2, 0]; }
      if (k === 5) { const x = a * 2.4 - 1.06; return [x, sag(x) + j, 0]; }
      if (k === 6) { const n = Math.round(a * 34) / 34 * 2.4 - 1.06, top = sag(n); return [n + j * 0.3, top + b * Math.max(0, 0.26 - top), 0]; }
      const z = Math.pow(b, 1.4); return [(a * 2 - 1) * 1.6, 0.56 + z * 0.42 + Math.sin(a * 22 + z * 9 + t * 0.7) * 0.014, 0]; },
    (i, t) => {
      const p = land[i]; if (i < 660) return [Math.cos(p[0]) * p[1] * 0.42, -0.16 + Math.sin(p[0]) * p[1] * 0.42, 1];
      const z = p[1], y = 0.2 + z * z * 0.85, h = (Math.sin(p[0] * 7 + z * 5 + t * 0.35) + Math.sin(p[0] * 13 - z * 9)) * 0.045 * (0.25 + z); return [p[0] * (1.1 + z * 1.5), y - h, 0];
    },
  ], (c, W, H) => { c.clearRect(0, 0, W, H); return W < 760 ? { x: W / 2, y: H * 0.47, s: Math.min(W * 0.46, H * 0.38) } : { x: W * 0.74, y: H * 0.52, s: Math.min(W * 0.24, H * 0.42) }; });
  $('vision').addEventListener('beat', (e) => vis.set(e.detail));

  // Fields: the same points draw the outline of each kind of work.
  const FN = 1500, outline = (svg) => {
    let pts = null;
    return (i, t) => {
      if (!pts) {
        const ps = all('path', svg), ls = ps.map((p) => p.getTotalLength()), sum = ls.reduce((a, b) => a + b, 0); pts = [];
        for (let n = 0; n < FN; n++) { let d = n / FN * sum, q = 0; while (q < ps.length - 1 && d > ls[q]) { d -= ls[q]; q++; } const p = ps[q].getPointAtLength(d); pts.push([(p.x - 61) / 54 + (rnd() - 0.5) * 0.022, (p.y - 58) / 54 + (rnd() - 0.5) * 0.022]); }
      }
      const p = pts[i], g = ((i / FN - t * 0.09) % 1 + 1) % 1; return [p[0], p[1], g < 0.07 ? 1 : 0];
    };
  };
  const fb = all('#fieldL button'), fig = points('fieldC', FN, all('#fieldS svg').map(outline), (c, W, H) => { c.clearRect(0, 0, W, H); return { x: W / 2, y: H / 2, s: Math.min(W, H) * 0.42 }; });
  let fNow = 0, fHeld = false;
  const setField = (n) => { if (n === fNow) return; fNow = n; fig.set(n); fb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); $('fieldP').textContent = fb[n].dataset.say; };
  fb.forEach((b, i) => { b.addEventListener('click', () => { fHeld = true; setField(i); }); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { fHeld = true; setField(i); } }); });
  if (!calm) setInterval(() => { if (fig.visible() && !fHeld && !document.hidden) setField((fNow + 1) % fb.length); }, 3200);

  // Research: a gap in the data, an experiment, a hand, the gap filled.
  const RN = 1764, G = 42, cell = (i) => [((i % G) - 20.5) * 0.041, (Math.floor(i / G) - 20.5) * 0.041], hole = (x, y) => Math.hypot(x - 0.2, y + 0.12) + Math.sin(Math.atan2(y + 0.12, x - 0.2) * 3) * 0.05;
  const rHand = handOf(RN);
  const res = points('resC', RN, [
    (i, t) => { const [x, y] = cell(i), h = hole(x, y); if (h > 0.36) return [x, y, 0]; const a = i * 2.39996 + t * 0.12, r = 0.37 - Math.sin(a * 3) * 0.05 + (i % 5) * 0.008; return [0.2 + Math.cos(a) * r, -0.12 + Math.sin(a) * r, 1]; },
    (i, t) => { const u = (i % G) / (G - 1) * 2 - 1, v = Math.floor(i / G) / G, z = 1.1 + v * 2.2, r = Math.hypot(u * 1.6, (v - 0.35) * 2.6), y = Math.sin(r * 8 - t * 2.2) * 0.16 * Math.exp(-r * 0.7); return [u * 2.5 / z, (0.92 - y * 3.2) / z - 0.12, y > 0.055 ? 1 : 0]; },
    rHand,
    (i, t) => { const [x, y] = cell(i), h = hole(x, y); return [x, y, h < 0.36 ? 1 : 0]; },
  ], (c, W, H) => {
    const g = c.createRadialGradient(W * 0.35, H * 0.25, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.8); g.addColorStop(0, '#3a2482'); g.addColorStop(0.55, '#1d1240'); g.addColorStop(1, '#0d0818'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    return { x: W / 2, y: H / 2, s: Math.min(W * 0.5, H * 0.46), hot: '#ffffff' };
  });
  const rb = all('#resL button'); let rNow = 0, rHeld = false;
  const setFig = (n) => { rNow = n; res.set(n); rb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); };
  rb.forEach((b, i) => { b.addEventListener('click', () => { rHeld = true; setFig(i); }); });
  if (!calm) setInterval(() => { if (res.visible() && !rHeld && !document.hidden) setFig((rNow + 1) % 4); }, 6000);
})();
