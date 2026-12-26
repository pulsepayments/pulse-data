// Two drawn figures: the labelling preview (#bench) and the research figure (#resC).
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
  // What can be pointed at right now, refilled on every draw.
  const hits = [], area = (name, x, y, w, h) => hits.push({ name, size: w * h, at: (a, b) => a >= x && a <= x + w && b >= y && b <= y + h });
  const probe = document.createElement('canvas').getContext('2d');
  const tag = (c, x, y, text, color) => {
    c.font = '500 14px "Geist Mono", ui-monospace, monospace';
    const w = c.measureText(text).width + 16; x = Math.max(8, Math.min(x, c.canvas.clientWidth - w - 8)); y = Math.max(32, y);
    c.fillStyle = color; c.beginPath(); if (c.roundRect) c.roundRect(x, y - 24, w, 24, 5); else c.rect(x, y - 24, w, 24); c.fill();
    c.fillStyle = '#0a0810'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(text, x + 8, y - 11.5);
  };

  // ---------- Video ----------
  const photo = new Image(); photo.src = 'assets/mine-drill.webp';
  const HANDS = [new Path2D('M570 505 735 485 740 610 690 640 650 690 530 645 540 560Z'), new Path2D('M1130 465 1230 470 1310 510 1350 590 1410 640 1290 700 1250 640 1160 610 1130 540Z')];
  const BONES = new Path2D('M590 660 610 590 640 540 700 500M610 590 680 560 725 545M610 590 690 590 730 590M1340 660 1270 570 1210 500 1150 478M1270 570 1200 560 1150 545M1270 570 1210 600 1165 590');
  const DRILL = new Path2D('M612 286 760 380 905 345 920 425 1035 482 1088 550 1080 650 975 662 870 580 800 590 765 470 735 405 606 300Z');
  const SHAPE = { rock_drill: [DRILL, A, 930, 340], right_hand: [HANDS[1], V, 1300, 500], left_hand: [HANDS[0], V, 530, 745] }, TOUCH = [[612, 292], [735, 545], [1140, 508]];
  const video = (c, W, H, t, on) => {
    if (!photo.complete || !photo.naturalWidth) return;
    const s = Math.max(W / 1672, H / 941), fx = W < 700 ? 0.56 : 0.5, ox = W / 2 - 1672 * s * fx, oy = (H - 941 * s) * 0.5, sx = Math.sin(t * 31) * 1.2, sy = Math.cos(t * 27) * 1.2;
    hits.length = 0;
    c.save(); c.translate(ox, oy); c.scale(s, s); c.translate(sx, sy); c.drawImage(photo, -4, -4, 1680, 949);
    if (on) {
      c.fillStyle = 'rgba(7,5,12,.3)'; c.fillRect(-20, -20, 1720, 990); c.lineJoin = 'round'; c.lineCap = 'round';
      Object.entries(SHAPE).forEach(([n, [p, k]]) => {
        hits.push({ name: n, size: n === 'rock_drill' ? 9e4 : 5e4, at: (x, y) => probe.isPointInPath(p, (x - ox) / s, (y - oy) / s) });
        c.fillStyle = k + (n === on ? '8c' : '1f'); c.fill(p); c.strokeStyle = k; c.lineWidth = n === on ? 5 : 2.5; c.stroke(p);
      });
      if (on.endsWith('hand')) { c.save(); c.clip(SHAPE[on][0]); c.strokeStyle = I; c.lineWidth = 3; c.stroke(BONES); c.restore(); }
      TOUCH.forEach(([x, y], i) => {
        const p = (t * 0.7 + i * 0.33) % 1; hits.push({ name: 'contact', size: 1e3, at: (a, b) => Math.hypot((a - ox) / s - x, (b - oy) / s - y) < 34 });
        c.beginPath(); c.arc(x, y, on === 'contact' ? 15 : 9, 0, 7); c.fillStyle = '#fff'; c.fill();
        if (on === 'contact') { c.beginPath(); c.arc(x, y, 18 + p * 40, 0, 7); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,' + (1 - p).toFixed(2) + ')'; c.stroke(); }
      });
    }
    c.restore();
    if (on) { const [, k, x, y] = SHAPE[on] || [0, '#ffffff', 640, 262]; tag(c, ox + x * s, oy + y * s, on, k); }
  };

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
    const tint = [[0, ca, 'finding'], [1, ct, 'fluid'], [2, cv, 'grey_matter']].reduce((all, [n, col, name]) => {
      const p = document.createElement('canvas'); p.width = p.height = N; const x = p.getContext('2d'), im = x.createImageData(N, N);
      for (let q = 0; q < N * N; q++) if (cls[q] === n + 1) { im.data[q * 4] = col[0]; im.data[q * 4 + 1] = col[1]; im.data[q * 4 + 2] = col[2]; im.data[q * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); all[name] = p; return all;
    }, {});
    return { raw, tint, cls, N };
  };
  const scan = (c, W, H, t, on) => {
    if (!scans.length) scans.push(makeScan(0), makeScan(1));
    c.fillStyle = '#07050c'; c.fillRect(0, 0, W, H); hits.length = 0;
    const two = W > 600, S = Math.min(H * 0.9, W * (two ? 0.47 : 0.92)), y = (H - S) / 2;
    (two ? [W * 0.27, W * 0.73] : [W / 2]).forEach((x, i) => {
      const s = scans[i]; c.drawImage(s.raw, x - S / 2, y, S, S); if (!on) return;
      Object.entries(s.tint).forEach(([n, p]) => { c.globalAlpha = n === on ? 0.72 : 0.13; c.drawImage(p, x - S / 2, y, S, S); }); c.globalAlpha = 1;
      const look = (a, b) => { const u = Math.floor((a - x + S / 2) / S * s.N), v = Math.floor((b - y) / S * s.N); return u >= 0 && v >= 0 && u < s.N && v < s.N ? s.cls[v * s.N + u] : 0; };
      ['finding', 'fluid', 'grey_matter'].forEach((n, q) => hits.push({ name: n, size: q + 1, at: (a, b) => look(a, b) === q + 1 }));
      const k = 1 - i * 0.12, at = (u, v) => [x + u * k * S / 2, y + S / 2 + v * k * S / 2];
      if (on === 'finding') {
        const [lx, ly] = at(0.36, -0.25), rr = (0.17 - i * 0.02) * k * S / 2;
        c.beginPath(); c.arc(lx, ly, rr + Math.sin(t * 2) * 2, 0, 7); c.strokeStyle = A; c.lineWidth = 2; c.stroke(); tag(c, lx + rr * 0.7, ly - rr, on, A);
      } else if (i === 0) { const [lx, ly] = on === 'fluid' ? at(0.12, -0.3) : at(-0.1, -0.86); tag(c, lx, ly, on, on === 'fluid' ? T : V); }
    });
  };

  // ---------- 3D space: a container yard as a point cloud ----------
  const B = [], P = [];
  const box = (k, name, x, z, y, w, d, h, n, show = true) => {
    B.push({ k, name, x, z, y, w, d, h, show });
    const top = w * d, f = w * h, s = d * h, sum = top + 2 * f + 2 * s;
    for (let i = 0; i < n; i++) {
      let u = rnd() * sum; const a = rnd() - 0.5, b = rnd(), e = rnd() - 0.5;
      let p;
      if ((u -= top) < 0) p = [x + a * w, y + h, z + e * d];
      else if ((u -= 2 * f) < 0) p = [x + a * w, y + b * h, z + (e < 0 ? -d : d) / 2];
      else p = [x + (e < 0 ? -w : w) / 2, y + b * h, z + a * d];
      P.push([p[0] + (rnd() - 0.5) * 0.04, p[1], p[2] + (rnd() - 0.5) * 0.04, k]);
    }
  };
  const makeYard = () => {
    for (let i = 0; i < 3400; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 11; P.push([Math.cos(a) * r, (rnd() - 0.5) * 0.05, Math.sin(a) * r, '']); }
    [[-5, -2.6, 3], [-5, 0.2, 2], [-5, 3, 1], [4.6, -3.4, 1], [4.6, -0.6, 2]].forEach(([x, z, n]) => { for (let l = 0; l < n; l++) box(V, 'container', x, z, l * 1.35, 4.6, 1.7, 1.25, 620); });
    [[-1.7, -4.6], [1.7, -4.6], [-1.7, 1.4], [1.7, 1.4]].forEach(([x, z]) => box(A, 'crane', x, z, 0, 0.3, 0.3, 6.4, 240, false));
    [-4.6, 1.4].forEach((z) => box(A, 'crane', 0, z, 6.2, 3.7, 0.35, 0.4, 260, false));
    [-1.7, 1.7].forEach((x) => box(A, 'crane', x, -1.6, 6.2, 0.35, 6.2, 0.4, 320, false));
    B.push({ k: A, name: 'crane', x: 0, z: -1.6, y: 0, w: 3.9, d: 6.5, h: 6.7, show: true });
    box(V, 'container', 0, -1.6, 3.2, 1.7, 4.4, 1.25, 560);
    box(T, 'truck', 0.2, 4.6, 0.3, 4.2, 1.6, 0.5, 420, false); box(T, 'truck', 2.7, 4.6, 0.3, 1.2, 1.7, 1.8, 420, false);
    B.push({ k: T, name: 'truck', x: 0.75, z: 4.6, y: 0, w: 5.3, d: 1.9, h: 2.2, show: true });
    [[-1.6, 3.3], [3.9, 2.2]].forEach(([x, z]) => box(R, 'person', x, z, 0, 0.5, 0.5, 1.5, 170));
  };
  const EDGE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const space = (c, W, H, t, on) => {
    if (!P.length) makeYard();
    c.fillStyle = '#07050c'; c.fillRect(0, 0, W, H);
    const a = 0.65 + Math.sin(t * 0.16) * 0.5, sa = Math.sin(a), ca = Math.cos(a), tilt = 0.42, st = Math.sin(tilt), ct = Math.cos(tilt), F = Math.min(H * 1.9, W * 1.5);
    const pr = (x, y, z) => { const X = x * ca - z * sa, Z = x * sa + z * ca, Y = y - 1.9, y2 = Y * ct - Z * st, z2 = Y * st + Z * ct + 0; const d = 19 - z2; return [W / 2 + X / d * F, H * 0.54 - y2 / d * F, d]; };
    const lit = on && { container: V, crane: A, truck: T, person: R }[on]; hits.length = 0;
    const px = W < 700 ? 1.3 : 1.7;
    for (const p of P) {
      const [x, y, d] = pr(p[0], p[1], p[2]), al = Math.min(1, Math.max(0.12, (30 - d) / 17));
      c.globalAlpha = al * (p[3] ? (on && p[3] !== lit ? 0.42 : 1) : 0.5);
      c.fillStyle = on && p[3] ? p[3] : p[3] ? 'hsl(186 14% ' + (52 + p[1] * 6).toFixed(0) + '%)' : '#5a5270';
      c.fillRect(x, y, px, px);
    }
    c.globalAlpha = 1; if (!on) return;
    const named = {};
    B.filter((b) => b.show).forEach((b) => {
      const q = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]].map(([i, j, k]) => pr(b.x + i * b.w / 2, b.y + j * b.h, b.z + k * b.d / 2));
      c.strokeStyle = b.k; c.lineWidth = b.name === on ? 2.2 : 1; c.globalAlpha = b.name === on ? 1 : 0.3;
      const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); area(b.name, x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0); c.beginPath();
      EDGE.forEach(([m, n]) => { c.moveTo(q[m][0], q[m][1]); c.lineTo(q[n][0], q[n][1]); }); c.stroke(); c.globalAlpha = 1;
      const top = q.reduce((m, p) => (p[1] < m[1] ? p : m)); if (!named[b.name] || (b.name === 'container' && top[1] < named[b.name][1])) named[b.name] = [top[0], top[1], b.k];
    });
    const [x, y, k] = named[on] || [0, 0, V]; tag(c, x, y - 4, on, k);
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
  const sound = (c, W, H, t, on) => {
    if (!spec) makeSpec();
    c.fillStyle = '#07050c'; c.fillRect(0, 0, W, H);
    const y0 = 40, h = H - y0 - 84, zoom = W < 700 ? 2.1 : 1, w = W * zoom, off = zoom > 1 ? -(w - W) * (0.5 - 0.5 * Math.cos(t * 0.18)) : 0;
    c.imageSmoothingEnabled = true; c.globalAlpha = on ? 0.62 : 1; hits.length = 0; c.drawImage(spec, off, y0, w, h); c.globalAlpha = 1;
    if (on) SEG.forEach(([n, k, a, b, lo, hi, say]) => {
      const x = off + a * w, y = y0 + (1 - hi) * h, bw = (b - a) * w, bh = (hi - lo) * h;
      const me = n === on; area(n, x, y, bw, bh);
      if (me) { c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip(); c.drawImage(spec, off, y0, w, h); c.restore(); }
      c.fillStyle = k + (me ? '30' : '0d'); c.fillRect(x, y, bw, bh); c.strokeStyle = me ? k : k + '80'; c.lineWidth = me ? 2.4 : 1.2; c.strokeRect(x + 1, y, bw - 2, bh);
      if (me) tag(c, n === 'generator' ? Math.max(x, W * 0.5 + 8) : x + 1, y, n, k);
      if (say && me) { c.font = 'italic 400 20px Newsreader, serif'; c.fillStyle = I; c.fillText(say, x + 12, y + 26); }
    });
    const px = off + ((t * 0.045) % 1) * w; c.fillStyle = I; c.fillRect(px, y0, 2, h);
  };

  // ---------- The tool: point at something and read its label ----------
  // Each item: name on the picture, plain name, colour, facts, what it is good for.
  const KINDS = [
    { ask: 'site video', draw: video, items: [
      ['rock_drill', 'Rock drill', A, [['Type', 'Hand-held, air powered'], ['Held by', 'Both hands'], ['Doing', 'Drilling']], 'Teaching a robot to control a tool that kicks back.'],
      ['right_hand', 'Right hand', V, [['Grip', 'Closed, full power'], ['Holding', 'Rear handle'], ['Wearing', 'Work glove']], 'Grasping when gloves hide the fingers.'],
      ['left_hand', 'Left hand', V, [['Grip', 'Steadying'], ['Holding', 'Front handle'], ['Wearing', 'Work glove']], 'Two-handed work, where each hand has its own job.'],
      ['contact', 'Point of contact', '#ffffff', [['Between', 'Drill bit and rock'], ['Timing', 'Marked to the frame'], ['Doing', 'Cutting']], 'Knowing the moment a tool starts to bite.']] },
    { ask: 'medical scans', draw: scan, items: [
      ['finding', 'Finding', A, [['Type', 'Unconfirmed'], ['Outlined', 'On every slice'], ['Status', 'Waiting for a clinician']], 'Spotting something small that needs a second look.'],
      ['fluid', 'Fluid', T, [['Includes', 'Ventricles and folds'], ['Outlined', 'On every slice'], ['Patient', 'Identity removed']], 'Measuring how a brain changes between scans.'],
      ['grey_matter', 'Grey matter', V, [['Includes', 'Cortex and deep nuclei'], ['Outlined', 'On every slice'], ['Patient', 'Identity removed']], 'Separating tissue types without tracing them by hand.']] },
    { ask: '3D site scans', draw: space, items: [
      ['container', 'Containers', V, [['Position', 'In three dimensions'], ['Stacked', 'Up to three high'], ['Moving', 'One, on the crane']], 'Planning a path through a yard that keeps changing.'],
      ['crane', 'Crane', A, [['Doing', 'Lifting a container'], ['Load', 'Above ground'], ['Clear below', 'Checked']], 'Predicting where a hanging load will go next.'],
      ['truck', 'Truck', T, [['Doing', 'Waiting to load'], ['Driver', 'In the cab'], ['Route', 'Tracked']], 'Coordinating vehicles without a fixed lane.'],
      ['person', 'People', R, [['Identity', 'Removed'], ['Near', 'Truck and crane'], ['Path', 'Tracked']], 'Keeping people safe around heavy machines.']] },
    { ask: 'sound recordings', draw: sound, items: [
      ['speech', 'Speech', V, [['Words', '“Quieter, and once more.”'], ['Tone', 'Instruction'], ['Speaker', 'Name removed']], 'Following spoken directions in a noisy room.'],
      ['footsteps', 'Footsteps', A, [['Surface', 'Wooden floor'], ['Pace', 'Walking'], ['Overlaps', 'Nothing']], 'Matching sound to movement on screen.'],
      ['music', 'Music', T, [['Source', 'Played back on set'], ['Overlaps', 'Speech'], ['Can be', 'Separated out']], 'Lifting a voice cleanly out of a scene.'],
      ['generator', 'Generator', R, [['Pattern', 'Constant hum'], ['Lasts', 'The whole take'], ['Can be', 'Removed']], 'Hearing the thing that matters over machines.']] },
  ];
  const cv = $('benchC'), tabs = all('#bench .bench__tabs button'), listed = $('benchO'), onOff = $('benchL');
  let kind = 0, item = 0, labels = true, used = false, fade = 1;
  const bench = stage(cv, (c, W, H, t) => {
    KINDS[kind].draw(c, W, H, t, labels ? KINDS[kind].items[item][0] : null);
    if (fade < 1) { fade = Math.min(1, fade + 0.07); c.fillStyle = 'rgba(7,5,12,' + (1 - fade).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
  });
  photo.onload = () => bench.paint();
  const pick = (n) => {
    item = n; const [, name, , facts, use] = KINDS[kind].items[n];
    all('button', listed).forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    $('benchH').textContent = name; $('benchU').textContent = use;
    $('benchD').replaceChildren(...facts.map(([k, v]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; d.append(a, b); return d; }));
    if (calm) bench.paint();
  };
  const show = (n) => {
    kind = n; fade = calm ? 1 : 0; hits.length = 0; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    listed.replaceChildren(...KINDS[n].items.map(([, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => { used = true; pick(i); }); return b; }));
    pick(0);
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => { used = true; show(i); }));
  onOff.addEventListener('click', () => { labels = !labels; onOff.setAttribute('aria-pressed', String(labels)); onOff.textContent = labels ? 'Labels on' : 'Labels off'; if (calm) bench.paint(); });
  // The smallest item under the pointer wins, so a person in front of a crane can still be picked.
  const point = (e) => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const h = hits.filter((k) => k.at(x, y)).sort((a, b) => a.size - b.size)[0]; if (!h) return;
    used = true; const i = KINDS[kind].items.findIndex((k) => k[0] === h.name); if (i >= 0 && i !== item) pick(i);
  };
  cv.addEventListener('pointermove', point); cv.addEventListener('pointerdown', point);
  $('benchA').addEventListener('click', () => { $('f-need').value = 'I’d like ' + KINDS[kind].ask + ' labelled like your preview, for: '; });
  show(0);
  if (!calm) setInterval(() => { if (!bench.visible() || used || document.hidden) return; if (item + 1 < KINDS[kind].items.length) pick(item + 1); else show((kind + 1) % KINDS.length); }, 3400);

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

  // Vision: lines of text, then a hand, then a sunrise over open ground.
  const VN = 3000, words = Array.from({ length: VN }, (_, i) => { const row = i % 22; let x; do { x = rnd() * 3.4 - 1.7; } while (Math.sin(x * 21 + row * 5.3) + Math.sin(x * 9.7 + row * 2.1) > 0.9); return [x, (row - 10.5) * 0.088 + (rnd() - 0.5) * 0.028, row % 7 === 3 ? 1 : 0]; });
  const vHand = handOf(VN), land = Array.from({ length: VN }, (_, i) => (i < 620 ? [rnd() * 6.283, Math.sqrt(rnd())] : [rnd() * 2 - 1, Math.pow(rnd(), 1.5)]));
  const vis = points('visC', VN, [
    (i, t) => { const p = words[i]; return [p[0] + Math.sin(t * 0.25 + (i % 22)) * 0.05, p[1], p[2]]; },
    vHand,
    (i, t) => {
      const p = land[i]; if (i < 620) return [Math.cos(p[0]) * p[1] * 0.4, -0.14 + Math.sin(p[0]) * p[1] * 0.4, 1];
      const z = p[1], y = 0.2 + z * z * 0.85, h = (Math.sin(p[0] * 7 + z * 5 + t * 0.35) + Math.sin(p[0] * 13 - z * 9)) * 0.045 * (0.25 + z); return [p[0] * (1.1 + z * 1.5), y - h, 0];
    },
  ], (c, W, H) => { c.clearRect(0, 0, W, H); return W < 760 ? { x: W / 2, y: H * 0.5, s: Math.min(W * 0.52, H * 0.4) } : { x: W * 0.74, y: H * 0.52, s: Math.min(W * 0.25, H * 0.42) }; });
  $('vision').addEventListener('beat', (e) => vis.set(e.detail));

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
