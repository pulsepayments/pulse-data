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
  let edge = 0; // where the raw/labelled line is; a tag crossing it slides clear
  const tag = (c, x, y, text, color) => {
    c.font = '500 14px "Geist Mono", ui-monospace, monospace';
    const w = c.measureText(text).width + 16; if (x < edge + 8 && x + w > edge) x = edge + 8;
    c.fillStyle = color; c.beginPath(); if (c.roundRect) c.roundRect(x, y - 24, w, 24, 5); else c.rect(x, y - 24, w, 24); c.fill();
    c.fillStyle = '#0f292d'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(text, x + 8, y - 11.5);
  };

  // ---------- Video ----------
  const photo = new Image(); photo.src = 'assets/mine-drill.webp';
  const HANDS = [new Path2D('M570 505 735 485 740 610 690 640 650 690 530 645 540 560Z'), new Path2D('M1130 465 1230 470 1310 510 1350 590 1410 640 1290 700 1250 640 1160 610 1130 540Z')];
  const BONES = new Path2D('M590 660 610 590 640 540 700 500M610 590 680 560 725 545M610 590 690 590 730 590M1340 660 1270 570 1210 500 1150 478M1270 570 1200 560 1150 545M1270 570 1210 600 1165 590');
  const DRILL = new Path2D('M612 286 760 380 905 345 920 425 1035 482 1088 550 1080 650 975 662 870 580 800 590 765 470 735 405 606 300Z');
  const video = (c, W, H, t, lab) => {
    if (!photo.complete || !photo.naturalWidth) return;
    const s = Math.max(W / 1672, H / 941), fx = W < 700 ? 0.53 : 0.5;
    c.save(); c.translate(W / 2 - 1672 * s * fx, (H - 941 * s) * 0.5); c.scale(s, s);
    const shake = Math.sin(t * 31) * 1.2; c.translate(shake, Math.cos(t * 27) * 1.2);
    c.drawImage(photo, -4, -4, 1680, 949);
    if (lab) {
      c.fillStyle = 'rgba(7,24,27,.42)'; c.fillRect(-20, -20, 1720, 990); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3.5;
      HANDS.forEach((p) => { c.fillStyle = V + '80'; c.fill(p); c.strokeStyle = '#d6caff'; c.stroke(p); });
      c.fillStyle = A + '66'; c.fill(DRILL); c.strokeStyle = A; c.stroke(DRILL);
      c.strokeStyle = I; c.lineWidth = 3; c.stroke(BONES);
      [[612, 292], [735, 545], [1140, 508]].forEach(([x, y], i) => {
        const p = (t * 0.7 + i * 0.33) % 1;
        c.beginPath(); c.arc(x, y, 11, 0, 7); c.fillStyle = '#fff'; c.fill();
        c.beginPath(); c.arc(x, y, 14 + p * 34, 0, 7); c.strokeStyle = 'rgba(255,255,255,' + (1 - p).toFixed(2) + ')'; c.stroke();
      });
    }
    c.restore();
    if (lab) {
      const at = (x, y) => [W / 2 + (x - 1672 * fx) * s, (H - 941 * s) * 0.5 + y * s];
      let p = at(930, 340); tag(c, p[0], p[1], 'rock_drill', A); p = at(1300, 500); tag(c, p[0], p[1], 'right_hand', V);
      p = at(530, 745); tag(c, p[0], p[1], 'left_hand', V); p = at(640, 262); tag(c, p[0], p[1], 'contact', '#ffffff');
    }
  };

  // ---------- Medical scan: a made-up brain, built from distance fields and noise ----------
  const scans = [];
  const makeScan = (z) => {
    const N = 400, raw = document.createElement('canvas'), lab = document.createElement('canvas');
    raw.width = raw.height = lab.width = lab.height = N;
    const rc = raw.getContext('2d'), lc = lab.getContext('2d'), ri = rc.createImageData(N, N), li = lc.createImageData(N, N);
    const cv = rgb(V), ct = rgb(T), ca = rgb(A), k = 1 - z * 0.12;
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
      const o = m === ca ? 0.72 : 0.5;
      for (let n = 0; n < 3; n++) li.data[q + n] = m ? g * (1 - o) * 0.8 + m[n] * o : g * 0.62;
      li.data[q + 3] = r < 1 ? 255 : 0;
    }
    rc.putImageData(ri, 0, 0); lc.putImageData(li, 0, 0); return { raw, lab };
  };
  const scan = (c, W, H, t, lab) => {
    if (!scans.length) scans.push(makeScan(0), makeScan(1));
    c.fillStyle = '#07181b'; c.fillRect(0, 0, W, H);
    const two = W > 700, S = Math.min(H * 0.8, W * (two ? 0.46 : 0.92)), y = (H - S) / 2 + 22;
    (two ? [W * 0.28, W * 0.72] : [W / 2]).forEach((x, i) => {
      c.drawImage(lab ? scans[i].lab : scans[i].raw, x - S / 2, y, S, S);
      if (!lab) return;
      const k = 1 - i * 0.12, lx = x + 0.36 * k * S / 2, ly = y + S / 2 - 0.25 * k * S / 2, rr = (0.17 - i * 0.02) * k * S / 2;
      c.beginPath(); c.arc(lx, ly, rr + Math.sin(t * 2) * 2, 0, 7); c.strokeStyle = A; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(lx + rr * 0.7, ly - rr * 0.7); c.lineTo(lx + rr + 14, ly - rr - 14); c.stroke();
      tag(c, Math.min(lx + rr + 14, W - 90), ly - rr - 8, 'finding', A);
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
  const space = (c, W, H, t, lab) => {
    if (!P.length) makeYard();
    c.fillStyle = '#07181b'; c.fillRect(0, 0, W, H);
    const a = 0.65 + Math.sin(t * 0.16) * 0.5, sa = Math.sin(a), ca = Math.cos(a), tilt = 0.42, st = Math.sin(tilt), ct = Math.cos(tilt), F = Math.min(H * 1.75, W * 1.35);
    const pr = (x, y, z) => { const X = x * ca - z * sa, Z = x * sa + z * ca, Y = y - 1.9, y2 = Y * ct - Z * st, z2 = Y * st + Z * ct + 0; const d = 19 - z2; return [W / 2 + X / d * F, H * 0.54 - y2 / d * F, d]; };
    const px = W < 700 ? 1.3 : 1.7;
    for (const p of P) {
      const [x, y, d] = pr(p[0], p[1], p[2]), al = Math.min(1, Math.max(0.12, (30 - d) / 17));
      c.globalAlpha = al * (p[3] ? 1 : 0.5);
      c.fillStyle = lab && p[3] ? p[3] : p[3] ? 'hsl(186 14% ' + (52 + p[1] * 6).toFixed(0) + '%)' : '#5d7577';
      c.fillRect(x, y, px, px);
    }
    c.globalAlpha = 1; if (!lab) return;
    const named = {};
    B.filter((b) => b.show).forEach((b) => {
      const q = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]].map(([i, j, k]) => pr(b.x + i * b.w / 2, b.y + j * b.h, b.z + k * b.d / 2));
      c.strokeStyle = b.k; c.lineWidth = 1.4; c.globalAlpha = b.name === 'container' ? 0.75 : 1; c.beginPath();
      EDGE.forEach(([m, n]) => { c.moveTo(q[m][0], q[m][1]); c.lineTo(q[n][0], q[n][1]); }); c.stroke(); c.globalAlpha = 1;
      const top = q.reduce((m, p) => (p[1] < m[1] ? p : m)); if (!named[b.name] || (b.name === 'container' && top[1] < named[b.name][1])) named[b.name] = [top[0], top[1], b.k];
    });
    Object.entries(named).forEach(([n, [x, y, k]]) => tag(c, x, Math.max(y - 4, 96), n, k));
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
        im.data[q] = 9 + v * 241; im.data[q + 1] = 24 + v * v * 218; im.data[q + 2] = 28 + Math.sin(v * 2.1) * 130 + v * v * 90; im.data[q + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
  };
  const sound = (c, W, H, t, lab) => {
    if (!spec) makeSpec();
    c.fillStyle = '#07181b'; c.fillRect(0, 0, W, H);
    const y0 = 88, h = H - y0 - 64, zoom = W < 700 ? 2.1 : 1, w = W * zoom, off = zoom > 1 ? -(w - W) * (0.5 - 0.5 * Math.cos(t * 0.18)) : 0;
    c.imageSmoothingEnabled = true; c.globalAlpha = lab ? 0.6 : 1; c.drawImage(spec, off, y0, w, h); c.globalAlpha = 1;
    if (lab) SEG.forEach(([n, k, a, b, lo, hi, say]) => {
      const x = off + a * w, y = y0 + (1 - hi) * h, bw = (b - a) * w, bh = (hi - lo) * h;
      c.fillStyle = k + '26'; c.fillRect(x, y, bw, bh); c.strokeStyle = k; c.lineWidth = 1.8; c.strokeRect(x + 1, y, bw - 2, bh);
      tag(c, n === 'generator' ? Math.max(x, W * 0.5 + 8) : x + 1, y, n, k);
      if (say) { c.font = 'italic 400 20px Newsreader, serif'; c.fillStyle = I; c.fillText(say, x + 12, y + 26); }
    });
    const px = off + ((t * 0.045) % 1) * w; c.fillStyle = I; c.fillRect(px, y0, 2, h);
  };

  // ---------- The tool ----------
  const cv = $('benchC'), range = $('benchR'), tabs = all('#bench .bench__tabs button'), info = all('#bench .bench__t'), SC = [video, scan, space, sound];
  let kind = 0, split = 0.46, held = false, fade = 1, drag = false;
  const bench = stage(cv, (c, W, H, t) => {
    if (!held && !calm) { split = 0.46 + Math.sin(t * 0.55) * 0.2; range.value = String(Math.round(split * 100)); }
    const x = split * W; edge = x;
    c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); SC[kind](c, W, H, t, false); c.restore();
    c.save(); c.beginPath(); c.rect(x, 0, W - x, H); c.clip(); SC[kind](c, W, H, t, true); c.restore();
    c.fillStyle = I; c.fillRect(x - 1, 0, 2, H);
    c.beginPath(); c.arc(x, H / 2, 23, 0, 7); c.fill();
    c.strokeStyle = '#0f292d'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    [-1, 1].forEach((s) => { c.moveTo(x + s * 6, H / 2 - 6); c.lineTo(x + s * 12, H / 2); c.lineTo(x + s * 6, H / 2 + 6); }); c.stroke();
    if (fade < 1) { fade = Math.min(1, fade + 0.07); c.fillStyle = 'rgba(7,24,27,' + (1 - fade).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
  });
  photo.onload = () => bench.paint();
  const setSplit = (v) => { held = true; split = Math.min(1, Math.max(0, v)); range.value = String(Math.round(split * 100)); if (calm) bench.paint(); };
  const pull = (e) => { const r = cv.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); };
  cv.addEventListener('pointerdown', (e) => { drag = true; cv.setPointerCapture(e.pointerId); pull(e); });
  cv.addEventListener('pointermove', (e) => { if (drag) pull(e); });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => { drag = false; }));
  range.addEventListener('input', () => setSplit(range.value / 100));
  const show = (n) => { kind = n; fade = calm ? 1 : 0; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); info.forEach((d, i) => d.classList.toggle('on', i === n)); if (calm) bench.paint(); };
  let chosen = false;
  tabs.forEach((b, i) => b.addEventListener('click', () => { chosen = true; show(i); }));
  if (!calm) setInterval(() => { if (bench.visible() && !chosen && !held && !document.hidden) show((kind + 1) % SC.length); }, 9000);

  // ---------- Research figure: one set of points, four arrangements ----------
  const N = 1700, cur = [], figs = [];
  const seg = (a, b, wd) => { const u = rnd(), n = (rnd() + rnd() - 1) * wd; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - dy / l * n, a[1] + dy * u + dx / l * n]; };
  const FING = [[[-0.2, 0.62], [-0.5, 0.3], [-0.68, 0.02]], [[-0.2, 0.14], [-0.28, -0.3], [-0.33, -0.72]], [[0.02, 0.08], [0.02, -0.42], [0.02, -0.9]], [[0.22, 0.13], [0.29, -0.32], [0.33, -0.74]], [[0.38, 0.3], [0.53, -0.04], [0.62, -0.36]]];
  const hand = Array.from({ length: N }, (_, i) => {
    const f = FING[i % 5], k = i % 11;
    if (k === 0) { const j = f[i % 3]; const a = rnd() * 7, r = Math.sqrt(rnd()) * 0.035; return [j[0] + Math.cos(a) * r, j[1] + Math.sin(a) * r, 1]; }
    if (k < 4) { const p = seg([0.06, 0.95], f[0], 0.13); return [p[0], p[1], 0]; }
    const p = k < 8 ? seg(f[0], f[1], 0.085) : seg(f[1], f[2], 0.07); return [p[0], p[1], 0];
  });
  const cols = 50, rowsN = N / cols;
  figs[0] = (i, t) => { const p = hand[i]; return [p[0] + Math.sin(t * 0.8 + p[1] * 3) * 0.018 * (1 - p[1]), p[1], p[2]]; };
  figs[1] = (i, t) => { const u = (i % cols) / (cols - 1) * 2 - 1, v = Math.floor(i / cols) / rowsN, z = 1.1 + v * 2.2, r = Math.hypot(u * 1.6, (v - 0.35) * 2.6), y = Math.sin(r * 8 - t * 2.2) * 0.16 * Math.exp(-r * 0.7); return [u * 2.5 / z, (0.92 - y * 3.2) / z - 0.12, y > 0.055 ? 1 : 0]; };
  figs[2] = (i, t) => { const ring = i % 26, a = i * 2.39996, d = ((ring / 26 - t * 0.045) % 1 + 1) % 1, z = 0.16 + d * 1.5, rr = 0.24 / z * (1 + Math.sin(a * 3 + ring) * 0.07), x = Math.cos(a) * rr * 1.25, y = Math.sin(a) * rr; const beam = Math.cos(a + 0.9) > 0.72; return [x, y, beam ? 1 : 0]; };
  const cloud = Array.from({ length: N }, () => { const a = rnd() * 6.283, r = 0.62 + Math.pow(rnd(), 0.7) * 0.75; return [Math.cos(a) * r * 1.15, Math.sin(a) * r]; });
  figs[3] = (i, t) => { if (i < 324) { const x = i % 18, y = Math.floor(i / 18); return [(x - 8.5) * 0.047, (y - 8.5) * 0.047, 1]; } const p = cloud[i], a = t * 0.03; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), 0]; };
  for (let i = 0; i < N; i++) { const p = figs[0](i, 0); cur.push([p[0], p[1], p[2]]); }
  let fig = 0, since = 9;
  const res = stage($('resC'), (c, W, H, t) => {
    const g = c.createRadialGradient(W * 0.35, H * 0.25, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    g.addColorStop(0, '#43357a'); g.addColorStop(0.55, '#2a2246'); g.addColorStop(1, '#1c1829'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    since += 1 / 60; const S = Math.min(W * 0.5, H * 0.46), f = figs[fig], k = calm ? 1 : Math.min(1, 0.045 + since * 0.05), d = W < 500 ? 1.7 : 2.3;
    for (let i = 0; i < N; i++) {
      const p = cur[i], q = f(i, t);
      // Points that jump (the tunnel wrapping round) snap instead of streaking across.
      const far = since > 2 && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.4, m = far ? 1 : k;
      p[0] += (q[0] - p[0]) * m; p[1] += (q[1] - p[1]) * m; p[2] += (q[2] - p[2]) * k;
      const hot = p[2] > 0.5, s = hot ? d * 1.5 : d;
      c.fillStyle = hot ? A : 'rgba(226,216,255,.72)'; c.fillRect(W / 2 + p[0] * S - s / 2, H / 2 + p[1] * S - s / 2, s, s);
    }
  });
  const rb = all('#resL button'); let rHeld = false;
  const setFig = (n) => { fig = n; since = 0; rb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); if (calm) res.paint(); };
  rb.forEach((b, i) => { b.addEventListener('click', () => { rHeld = true; setFig(i); }); });
  if (!calm) setInterval(() => { if (res.visible() && !rHeld && !document.hidden) setFig((fig + 1) % 4); }, 6500);
})();
