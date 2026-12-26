// The way in (#access): a rock tunnel lit by a headlamp. Scrolling walks you through
// three rings of light, one per promise, and out into a real frame from underground.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('access'), cv = $('wayC'), pic = $('wayI'), steps = [...sec.querySelectorAll('.step')], N = steps.length;
  const LEN = 13, END = LEN * 0.86, GATES = [0.385, 0.575, 0.765].map((p) => p * LEN), FOCAL = 1.15;
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  let set = null;
  if (gl) {
    const FRAG = `precision highp float;
uniform vec2 res, look; uniform float z; uniform vec3 gates;
float hash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float map(vec3 p){
  float wall = 1.12 - length(p.xy * vec2(.84, 1.)), ground = p.y + .72, h = clamp(.5 + .5 * (ground - wall) / .16, 0., 1.);
  float d = mix(ground, wall, h) - .16 * h * (1. - h), n = noise(p * 2.1 + 40.);
  return d - (n - .3) * .34 * mix(.35, 1., h) - (1. - abs(noise(p * 5.3 + 70.) * 2. - 1.)) * .075;
}
float fine(vec3 p){ return map(p) - noise(p * 15. + 20.) * .03 - noise(p * 38.) * .010; }
void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - res) / res.y;
  vec3 eye = vec3(look * .1, z), dir = normalize(vec3(uv - look * .12, ${FOCAL}));
  float t = .3; for (int i = 0; i < 44; i++) { float d = map(eye + dir * t); if (d < .004 * t || t > 15.) break; t += d * .8; }
  vec3 p = eye + dir * t, c = vec3(0.);
  vec2 e = vec2(.006 + .002 * t, 0.); float m = fine(p);
  vec3 n = normalize(vec3(fine(p + e.xyy), fine(p + e.yxy), fine(p + e.yyx)) - m);
  vec3 lamp = eye + vec3(.12, .3, .1) - p; float ld = length(lamp); lamp /= ld;
  vec3 rock = mix(vec3(.30, .27, .31), vec3(.62, .52, .47), noise(p * 3.3)) * (.55 + .6 * noise(p * 21.));
  float beam = exp(-dot(uv, uv) * .55), dif = max(dot(n, lamp), 0.);
  c += rock * vec3(1., .88, .74) * dif * beam * 2.7 / (1. + ld * ld * .42);
  c += vec3(1., .92, .84) * pow(max(dot(reflect(-lamp, n), -dir), 0.), 26.) * beam * .5 / (1. + ld * ld * .5);
  for (int i = 0; i < 3; i++) {
    float g = i == 0 ? gates.x : i == 1 ? gates.y : gates.z, dz = p.z - g, near = exp(-max(g - z, 0.) * .2);
    vec3 to = normalize(vec3(p.xy * .35, g) - p);
    c += rock * vec3(.56, .38, 1.) * (max(dot(n, to), 0.) * .8 + .2) * exp(-abs(dz) * 1.9) * 3.2 * near;
    c += mix(vec3(.55, .38, 1.), vec3(1.), .55) * smoothstep(.034, .008, abs(dz + (noise(p * 5.) - .5) * .05)) * 1.5 * near;
  }
  float out_ = ${END.toFixed(2)};
  c += rock * vec3(1., .8, .6) * max(dot(n, vec3(0., 0., 1.)) * -1. + .5, 0.) * exp(-abs(out_ - p.z) * 1.1) * 1.6;
  c *= exp(-t * .10);
  c = c / (1. + c * .55); c = pow(c, vec3(.86));
  c += (hash(vec3(gl_FragCoord.xy, z * 60.)) - .5) * .022;
  gl_FragColor = vec4(mix(vec3(.039, .031, .063), c, .965), 1.);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      const u = (n) => gl.getUniformLocation(pr, n), ur = u('res'), ul = u('look'), uz = u('z'); gl.uniform3f(u('gates'), ...GATES);
      set = (z, x, y) => { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(ur, cv.width, cv.height); gl.uniform2f(ul, x, y); gl.uniform1f(uz, z); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    }
  }

  let W = 1, H = 1, p = 0, want = 0, lx = 0, ly = 0, mx = 0, my = 0, step = 0, on = false, raf = 0, dirty = true, last = 0;
  const paint = () => {
    const z = p * LEN; if (set && p < 0.9) set(z, lx, ly);
    // The picture sits at the end of the tunnel and grows until you are standing in it.
    const gap = Math.max(0.02, END - z), r = 0.5 * FOCAL / gap * H / 2 + (set ? 0 : 1e4), full = Math.hypot(W, H) * 0.75, s = set ? 0.34 + 0.72 * ease(0.45, 0.88, p) : 1.06;
    pic.style.transform = 'translate(' + (lx * -12).toFixed(1) + 'px,' + (ly * 12).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    pic.style.setProperty('--r', (Math.min(r, full * 1.4) / s).toFixed(1) + 'px'); pic.style.opacity = (0.45 + 0.55 * ease(0.2, 0.7, p)).toFixed(3);
  };
  const loop = () => {
    raf = 0; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000), k = calm ? 1 : 1 - Math.exp(-dt * 8.5); last = now;
    p += (want - p) * k; lx += (mx - lx) * 0.07; ly += (my - ly) * 0.07;
    if (Math.abs(want - p) + Math.abs(mx - lx) * 0.05 + Math.abs(my - ly) * 0.05 > 0.0004) dirty = true; else p = want;
    if (dirty) { dirty = false; paint(); if (on) raf = requestAnimationFrame(loop); }
  };
  const wake = () => { dirty = true; if (!raf && on) raf = requestAnimationFrame(loop); };
  const read = () => {
    const b = sec.getBoundingClientRect(), q = clamp(-b.top / (b.height - innerHeight)), n = Math.min(N - 1, Math.floor(q * N));
    if (n !== step) { step = n; steps.forEach((e, i) => { e.classList.toggle('on', i === n); e.classList.toggle('was', i < n); }); sec.classList.toggle('out', n === N - 1); }
    want = calm ? (n + 0.55) / N : q; wake();
  };
  new ResizeObserver(() => {
    W = cv.clientWidth; H = cv.clientHeight; const k = Math.min(1, 620 / H, 1000 / W) * (W < 760 ? 0.8 : 1);
    cv.width = Math.max(2, Math.round(W * k)); cv.height = Math.max(2, Math.round(H * k)); read();
  }).observe(cv);
  new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) read(); }).observe(sec);
  addEventListener('scroll', () => { if (on) read(); }, { passive: true });
  if (!calm) sec.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; wake(); });
})();
