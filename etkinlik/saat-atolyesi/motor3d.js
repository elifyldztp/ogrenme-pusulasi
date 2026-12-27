/* Saat Atölyesi – 3B motor ve modeller (three.js r160 üzerine)
   Tek bir WebGL çizici vardır; her "görünüm" kendi 2B tuvaline kopyalanır.
   Böylece sayfada istediğimiz kadar 3B sahne olabilir. */
window.S3 = (() => {
'use strict';
const T = window.THREE;
if (!T) return null;
let R;
try { R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
R.setPixelRatio(1);
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFSoftShadowMap;
R.setClearColor(0, 0);
R.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
R.domElement.addEventListener('webglcontextrestored', () => views.forEach(v => v.dirty = true));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAIN = ['#ff6b6b','#ff9f43','#ffd43b','#a9e34b','#51cf66','#38d9a9','#3bc9db','#4dabf7','#748ffc','#9775fa','#da77f2','#f783ac'];
const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- gökyüzü ve ortam ışığı ---------- */
function skyMat(top, bot) {
  return new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(bot) } },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a;uniform vec3 b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.05,.45,h)),1.);\n#include <colorspace_fragment>\n}'
  });
}
const ENV = (() => {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), skyMat('#ffffff', '#ccd3ea')));
  const lamp = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.material.color.setScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(-5, 6, 5, 4, 3, 7); lamp(6, 3, 4, 1.5, 4, 4); lamp(0, 8, -2, 6, 2, 3);
  const p = new T.PMREMGenerator(R), t = p.fromScene(s, .03).texture;
  p.dispose();
  return t;
})();

/* ---------- görünümler ---------- */
const views = new Set();
let Q = 1, shadowsOn = true;
const ro = new ResizeObserver(es => es.forEach(e => { if (e.target._v) e.target._v.need = true; }));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.target._v) e.target._v.vis = e.isIntersecting; }), { rootMargin: '80px' });

function view(host, o = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'v3';
  cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv);
  const v = { host, cv, c2: cv.getContext('2d'), scene: new T.Scene(), cam: new T.PerspectiveCamera(o.fov || 30, 1, .1, 260),
    w: 0, h: 0, need: true, vis: true, dirty: true, always: !!o.always && !reduce, tweens: [], ticks: [], own: [], t: Math.random() * 5, layout: null };
  v.scene.environment = ENV;
  const key = v.key = new T.DirectionalLight('#fff6e6', o.key ?? 1.7), sz = o.shadow ?? 3;
  key.position.set(-.45 * sz * 2, 1.1 * sz * 2, 1.25 * sz * 2);
  if (sz) {
    key.castShadow = shadowsOn;
    const c = key.shadow.camera; c.left = c.bottom = -sz; c.right = c.top = sz; c.near = .1; c.far = sz * 8;
    key.shadow.mapSize.set(o.map || 1024, o.map || 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 4;
  }
  v.scene.add(key, key.target);
  v.add = (...m) => { v.scene.add(...m); v.dirty = true; return m[0]; };
  v.fit = (bw, bh, c = [0, 0, 0], dir = [0, .06, 1]) => {
    const t = Math.tan(v.cam.fov * PI / 360), a = v.cam.aspect;
    const d = Math.max(bh / 2 / t, bw / 2 / (t * a)) + .3;
    const u = new T.Vector3(...dir).normalize().multiplyScalar(d);
    v.cam.position.set(c[0] + u.x, c[1] + u.y, c[2] + u.z); v.cam.lookAt(...c); v.dirty = true;
  };
  v.tw = (ms, fn, done, ease = easeOut, wait = 0) => { const w = { t: -wait / 1000, d: Math.max(.001, reduce ? .001 : ms / 1000), fn, done, ease }; v.tweens.push(w); return w; };
  v.tick = f => { v.ticks.push(f); return f; };
  const rc = new T.Raycaster(), nd = new T.Vector2();
  v.ray = e => { const r = cv.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); v.cam.updateMatrixWorld(); rc.setFromCamera(nd, v.cam); return rc; };
  /* tıklanan nesnenin userData.id değeri (yoksa null) */
  v.pick = (e, objs) => { v.scene.updateMatrixWorld(); const h = v.ray(e).intersectObjects(objs, true)[0]; let x = h && h.object; while (x && x.userData.id == null) x = x.parent; return x ? x.userData.id : null; };
  v.onpick = (objs, fn) => {
    cv.addEventListener('click', e => { const id = v.pick(e, objs()); if (id != null) fn(id); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cv.style.cursor = v.pick(e, objs()) != null ? 'pointer' : ''; });
  };
  cv._v = v; host._v = v; ro.observe(host); io.observe(cv); views.add(v);
  return v;
}
function kill(v) {
  views.delete(v); ro.unobserve(v.host); io.unobserve(v.cv);
  v.own.forEach(x => x.dispose()); v.key.dispose();
}
function size(v) {
  v.need = false;
  const w = v.host.clientWidth, h = v.host.clientHeight;
  let d = Math.min(devicePixelRatio || 1, 2) * Q;
  if (w * h * d * d > 1.6e6) d = Math.sqrt(1.6e6 / (w * h));
  v.w = Math.round(w * d); v.h = Math.round(h * d);
  if (!v.w || !v.h) { v.w = 0; return; }
  v.cv.width = v.w; v.cv.height = v.h; v.cam.aspect = w / h;
  if (v.layout) v.layout(w / h);
  v.cam.updateProjectionMatrix(); v.dirty = true;
}
let BW = 0, BH = 0;
function render(v) {
  if (v.w > BW || v.h > BH) { BW = Math.max(BW, v.w); BH = Math.max(BH, v.h); R.setSize(BW, BH, false); }
  R.setViewport(0, 0, v.w, v.h); R.setScissor(0, 0, v.w, v.h); R.setScissorTest(true);
  R.render(v.scene, v.cam);
  v.c2.clearRect(0, 0, v.w, v.h);
  v.c2.drawImage(R.domElement, 0, BH - v.h, v.w, v.h, 0, 0, v.w, v.h);
}
function step(dt) {
  let drew = 0;
  for (const v of [...views]) {
    if (!v.cv.isConnected) { kill(v); continue; }
    if (v.need) size(v);
    if (!v.w || !v.vis) continue;
    v.t += dt;
    let act = v.always;
    if (v.tweens.length) {
      act = true;
      for (const w of [...v.tweens]) {
        w.t += dt; if (w.t < 0) continue;
        const k = Math.min(1, w.t / w.d); w.fn(w.ease(k), k);
        if (k >= 1) { v.tweens.splice(v.tweens.indexOf(w), 1); if (w.done) w.done(); }
      }
    }
    for (const f of v.ticks) if (f(dt, v.t)) act = true;
    if (act || v.dirty) { v.dirty = false; render(v); drew++; }
  }
  return drew;
}
/* yavaş bilgisayar ve akıllı tahtalarda kalite kendiliğinden düşer */
let last = 0, ema = 16, n = 0, before = 0, qLock = false;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = now - last; last = now;
  const drew = step(Math.min(.05, raw / 1000));
  if (!drew || raw > 400) return;
  ema += (raw - ema) * .04;
  if (++n < 90 || qLock) return;
  n = 0;
  if (before && ema > before * .88) { Q = 1; qLock = true; views.forEach(v => v.need = true); return; } /* düşürmek işe yaramadı: geri al */
  before = 0;
  if (ema < 42) return;
  before = ema;
  if (Q > .65) { Q -= .2; views.forEach(v => v.need = true); }
  else if (shadowsOn) { shadowsOn = false; before = 0; views.forEach(v => { v.key.castShadow = false; v.dirty = true; }); }
}
requestAnimationFrame(frame);

/* ---------- yardımcılar ---------- */
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const lin = k => k;
const back = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const MATS = {};
function mat(c, o = {}) {
  const k = c + JSON.stringify(o);
  return MATS[k] ||= new T.MeshStandardMaterial({ color: c, roughness: .38, metalness: 0, ...o });
}
const GOLD = () => mat('#ffbe1f', { roughness: .22, metalness: .55 });
const GEO = {};
const geo = (k, f) => GEO[k] ||= f();
const sph = (q = 28) => geo('s' + q, () => new T.SphereGeometry(1, q, Math.round(q * .7)));
function mesh(g, m, x = 0, y = 0, z = 0, s = 1) {
  const o = new T.Mesh(g, m); o.position.set(x, y, z);
  Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.castShadow = o.receiveShadow = true; return o;
}
const ball = (c, x, y, z, s) => mesh(sph(), typeof c === 'string' ? mat(c) : c, x, y, z, s);
const cyl = (r1, r2, h, q = 28) => geo(`c${r1},${r2},${h},${q}`, () => new T.CylinderGeometry(r1, r2, h, q));
const cap = (r, l) => geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 8, 16));
const tor = (r, t, a = PI * 2) => geo(`t${r},${t},${a}`, () => new T.TorusGeometry(r, t, 14, 56, a));
const grp = (...c) => { const g = new T.Group(); g.add(...c); return g; };
function rr(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const rbox = (w, h, d, r = .1) => geo(`b${w},${h},${d},${r}`, () => {
  const b = Math.min(r * .5, d * .3), g = new T.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -d / 2 + b); return g;
});
/* parçaları tek geometride birleştir: [geometri, matris, renk?] */
function merge(list) {
  const P = [], N = [], C = [], col = new T.Color(), nm = new T.Matrix3(), v = new T.Vector3(); let hasC = false;
  for (const [g0, m, c] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, q = g.attributes.normal;
    nm.getNormalMatrix(m); if (c) { col.set(c); hasC = true; }
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z);
      if (c) C.push(col.r, col.g, col.b);
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  if (hasC) o.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return o;
}
const M4 = (x, y, z, sx = 1, sy = sx, sz = sx, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, 0, rz)), new T.Vector3(sx, sy, sz));

/* ---------- şişme balon gibi 3B rakam ve harfler ---------- */
const el = (cx, cy, rx, ry, a = 0, b = 360, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const t = (a + (b - a) * i / k) * PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const GL = {
  0: [.6, ['O', el(.3, .5, .27, .47)]],
  1: [.42, ['L', [[.08, .76], [.32, 1], [.32, 0]]]],
  2: [.6, ['C', [[.05, .74], [.13, .93], [.3, 1], [.49, .93], [.55, .73], [.44, .47], [.24, .22], [.05, 0]]], ['L', [[.05, 0], [.57, 0]]]],
  3: [.6, ['C', [[.06, .88], [.27, 1], [.49, .92], [.53, .73], [.42, .57], [.24, .53]]], ['C', [[.24, .53], [.46, .48], [.57, .28], [.47, .07], [.25, 0], [.03, .12]]]],
  4: [.62, ['L', [[.43, 0], [.43, 1], [.02, .3], [.61, .3]]]],
  5: [.6, ['L', [[.53, 1], [.12, 1], [.08, .56]]], ['C', [[.08, .56], [.3, .64], [.51, .53], [.56, .31], [.45, .08], [.23, 0], [.03, .1]]]],
  6: [.6, ['O', el(.3, .29, .25, .29)], ['C', [[.47, 1], [.25, .82], [.1, .56], [.05, .3]]]],
  7: [.6, ['L', [[.03, 1], [.57, 1], [.22, 0]]]],
  8: [.6, ['O', el(.3, .77, .21, .23)], ['O', el(.3, .27, .27, .27)]],
  9: [.6, ['O', el(.3, .71, .25, .29)], ['C', [[.55, .7], [.5, .42], [.35, .17], [.14, 0]]]],
  ':': [.14, ['L', [[.07, .22], [.07, .23]]], ['L', [[.07, .74], [.07, .75]]]],
  '?': [.56, ['C', [[.04, .78], [.14, .95], [.3, 1], [.48, .92], [.52, .72], [.4, .54], [.29, .42], [.28, .3]]], ['L', [[.28, .02], [.28, .03]]]],
  '=': [.5, ['L', [[.02, .35], [.48, .35]]], ['L', [[.02, .65], [.48, .65]]]],
  I: [.26, ['L', [[.13, 0], [.13, 1]]], ['L', [[0, 0], [.26, 0]]], ['L', [[0, 1], [.26, 1]]]],
  V: [.66, ['L', [[0, 1], [.33, 0], [.66, 1]]]],
  X: [.62, ['L', [[0, 0], [.62, 1]]], ['L', [[0, 1], [.62, 0]]]],
  L: [.48, ['L', [[.04, 1], [.04, 0], [.48, 0]]]],
  C: [.62, ['C', el(.36, .5, .34, .5, 48, 312, 14)]],
  D: [.62, ['L', [[.04, 0], [.04, 1]]], ['C', [[.04, 1], [.34, .95], [.55, .74], [.6, .5], [.55, .26], [.34, .05], [.04, 0]]]],
  M: [.8, ['L', [[0, 0], [.07, 1], [.4, .28], [.73, 1], [.8, 0]]]]
};
function glyph(ch, r) {
  return geo(`g${ch}${r}`, () => {
    const L = [], S = new T.SphereGeometry(r, 12, 8), I = (x, y) => new T.Matrix4().makeTranslation(x, y, 0);
    for (const [k, pts] of GL[ch].slice(1)) {
      if (k === 'L') pts.forEach((p, i) => {
        L.push([S, I(p[0], p[1])]);
        const q = pts[i + 1]; if (!q) return;
        const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
        L.push([new T.CylinderGeometry(r, r, len, 12, 1, true), M4((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, 1, 1, 1, Math.atan2(dy, dx) - PI / 2)]);
      });
      else {
        const closed = k === 'O', P = (closed ? pts.slice(0, -1) : pts).map(p => new T.Vector3(p[0], p[1], 0));
        L.push([new T.TubeGeometry(new T.CatmullRomCurve3(P, closed), 36, r, 10, closed), I(0, 0)]);
        if (!closed) L.push([S, I(...pts[0])], [S, I(...pts[pts.length - 1])]);
      }
    }
    return merge(L);
  });
}
/* yazı geometrisi: yüksekliği 1, ortası (0,0). cols verilirse her harf ayrı renk olur */
function textGeo(s, { r = .12, gap = .26, cols = null } = {}) {
  s = String(s);
  const f = () => {
    const W = [...s].reduce((a, c) => a + GL[c][0] + gap, -gap); let x = -W / 2;
    const g = merge([...s].map((c, i) => { const m = [glyph(c, r), M4(x, -.5, 0), cols ? cols[i % cols.length] : null]; x += GL[c][0] + gap; return m; }));
    g.userData = { w: W + 2 * r }; return g;
  };
  return s.length < 3 ? geo('x' + s + r + gap + (cols || ''), f) : f();
}
const VC = () => mat('#ffffff', { vertexColors: true, roughness: .3 });

/* ---------- dokular ---------- */
const refont = [];
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.redraw = d => { if (d) draw = d; const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  t.redraw(); return t;
}
function fontTex(w, h, draw) { const t = canvasTex(w, h, draw); if (refont) refont.push(t); return t; }
if (document.fonts) Promise.all(['800 40px "Baloo 2"', '800 40px Nunito'].map(f => document.fonts.load(f, 'Şğ12'))).then(() => { refont.forEach(t => t.redraw()); views.forEach(v => v.dirty = true); }).catch(() => {});
function txt(x, s, cx, cy, maxW, px, fam = '"Baloo 2",Nunito,sans-serif', wt = 800) {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${wt} ${px}px ${fam}`;
  const w = x.measureText(s).width; if (w > maxW) x.font = `${wt} ${px * maxW / w}px ${fam}`;
  x.fillText(s, cx, cy);
}
/* yedi parçalı dijital rakamlar */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
function seg7(x, s, cx, cy, h, on, off) {
  const w = h * .52, t = h * .125, g = h * .2, cw = h * .16, W = [...s].reduce((a, c) => a + (c === ':' ? cw : w) + g, -g); let px = cx - W / 2; const y = cy - h / 2;
  const bar = (x0, y0, x1, y1) => { const e = t * .55, H = Math.abs(x1 - x0) > Math.abs(y1 - y0), d = t / 2; x.beginPath();
    if (H) { x.moveTo(x0 + e, y0); x.lineTo(x0 + e + d, y0 - d); x.lineTo(x1 - e - d, y0 - d); x.lineTo(x1 - e, y0); x.lineTo(x1 - e - d, y0 + d); x.lineTo(x0 + e + d, y0 + d); }
    else { x.moveTo(x0, y0 + e); x.lineTo(x0 + d, y0 + e + d); x.lineTo(x0 + d, y1 - e - d); x.lineTo(x0, y1 - e); x.lineTo(x0 - d, y1 - e - d); x.lineTo(x0 - d, y0 + e + d); } x.fill(); };
  for (const c of s) {
    if (c === ':') { x.fillStyle = on; for (const k of [.3, .7]) { x.beginPath(); x.arc(px + cw / 2, y + h * k, t * .62, 0, 7); x.fill(); } px += cw + g; continue; }
    const S = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] };
    for (const k in S) { const lit = (SEG[c] || '').includes(k); if (!lit && !off) continue; x.fillStyle = lit ? on : off; const q = S[k]; bar(px + q[0], y + q[1], px + q[2], y + q[3]); }
    px += w + g;
  }
}
const FACE = {};
function faceTex(rain, min) {
  return FACE[rain + '' + min] ||= fontTex(1024, 1024, (x, S) => {
    const c = S / 2, k = c / .95; x.fillStyle = '#fffdf8'; x.fillRect(0, 0, S, S);
    if (rain) for (let i = 0; i < 12; i++) {
      x.beginPath(); x.moveTo(c, c); x.arc(c, c, c * 1.02, (i * 30 - 105) * PI / 180, (i * 30 - 75) * PI / 180); x.closePath();
      x.globalAlpha = .4; x.fillStyle = RAIN[i]; x.fill(); x.globalAlpha = 1;
    }
    for (let i = 0; i < 60; i++) { const a = i * PI / 30, b = i % 5 === 0, r1 = b ? .85 : .885; x.strokeStyle = b ? '#1b1d33' : '#7d86ad'; x.lineWidth = b ? 11 : 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(c + Math.sin(a) * r1 * k, c - Math.cos(a) * r1 * k); x.lineTo(c + Math.sin(a) * .915 * k, c - Math.cos(a) * .915 * k); x.stroke(); }
    if (min) { x.fillStyle = '#d3220f'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; txt(x, String(i * 5).padStart(2, '0'), c + Math.sin(a) * .785 * k, c - Math.cos(a) * .785 * k + 3, 99, 46, 'Nunito,sans-serif'); } }
  });
}
const FM = {};
const faceMat = (r, m) => FM[r + '' + m] ||= new T.MeshStandardMaterial({ map: faceTex(r, m), roughness: .55 });

/* ---------- 3B analog saat (yarıçap 1) ---------- */
let RAINBOW = true;
const CLOCKS = new Set();
const ROMN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const numGeo = rom => geo('num' + rom, () => merge(Array.from({ length: 12 }, (_, i) => {
  const a = (i + 1) * PI / 6, s = rom ? .14 : .175, g = textGeo(rom ? ROMN[i + 1] : i + 1, { r: rom ? .12 : .125, gap: rom ? .3 : .24 });
  return [g, M4(Math.sin(a) * .56, Math.cos(a) * .56, 0, s, s, s * .8)];
})));
const handGeo = (len, w, hd) => geo(`h${len}${w}`, () => {
  const s = new T.Shape(); s.moveTo(-w / 2, -.13); s.lineTo(w / 2, -.13); s.lineTo(w / 2, len - hd); s.lineTo(w * 1.35, len - hd); s.lineTo(0, len); s.lineTo(-w * 1.35, len - hd); s.lineTo(-w / 2, len - hd); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .014, bevelThickness: .012, bevelSegments: 3 });
});
function clock(v, o = {}) {
  const col = o.color || '#ff7a2f', g = new T.Group(), body = new T.Group(); g.add(body);
  const bk = mesh(cyl(1.0, .92, .3, 56), mat(col), 0, 0, 0); bk.rotation.x = PI / 2; body.add(bk);
  body.add(mesh(tor(1.0, .1), mat(col, { roughness: .2 }), 0, 0, .15));
  body.add(mesh(tor(.915, .022), GOLD(), 0, 0, .19));
  const face = mesh(geo('face', () => new T.CircleGeometry(.93, 64)), faceMat(RAINBOW, !!o.min), 0, 0, .17); face.castShadow = false; body.add(face);
  const nums = mesh(numGeo(false), mat('#1b1d33', { roughness: .3 }), 0, 0, .19); body.add(nums);
  const hm = new T.MeshStandardMaterial({ color: '#1a46d8', roughness: .25 }), mm = new T.MeshStandardMaterial({ color: '#f0301c', roughness: .25 }); v.own.push(hm, mm);
  const hh = mesh(handGeo(.5, .1, .17), hm, 0, 0, .235), mh = mesh(handGeo(.83, .062, .15), mm, 0, 0, .285);
  body.add(hh, mh, ball(GOLD(), 0, 0, .31, [.085, .085, .06]));
  if (o.toy) {
    for (const s of [-1, 1]) {
      const b = grp(mesh(geo('bell', () => new T.SphereGeometry(.34, 28, 14, 0, PI * 2, 0, PI / 2)), GOLD()), mesh(tor(.33, .035), GOLD()), ball('#fff3c4', 0, .36, 0, .06)); b.children[1].rotation.x = PI / 2;
      b.position.set(s * .66, .96, 0); b.rotation.z = -s * .6; body.add(b);
      const l = mesh(cap(.075, .3), mat('#2a2f5c'), s * .62, -1.02, 0); l.rotation.z = s * .5; body.add(l, ball('#2a2f5c', s * .74, -1.22, .04, [.15, .1, .18]));
    }
    const hd = mesh(tor(.2, .04, PI), mat('#2a2f5c'), 0, 1.13, 0); body.add(hd);
  }
  if (o.scale) g.scale.setScalar(o.scale);
  const c = { g, body, h: 12, m: 0, step: o.step || 1, ah: 0, am: 0, th: 0, tm: 0, onchange: null, _min: !!o.min, _hl: '', drag: false };
  const put = () => { hh.rotation.z = -c.ah * PI / 180; mh.rotation.z = -c.am * PI / 180; v.dirty = true; };
  c.set = (h, m, now) => { c.h = ((h % 24) + 24) % 24; c.m = m; c.th = (c.h % 12) * 30 + m * .5; c.tm = m * 6; if (now || reduce) { c.ah = c.th; c.am = c.tm; put(); } v.dirty = true; };
  c.roman = b => { nums.geometry = numGeo(!!b); v.dirty = true; };
  c.paint = () => { face.material = faceMat(RAINBOW, c._min); v.dirty = true; };
  c.min = b => { c._min = !!b; c.paint(); };
  c.hl = w => { c._hl = w || ''; for (const [m, k] of [[hm, 'h'], [mm, 'm']]) { m.emissive.set(c._hl === k ? m.color : '#000'); m.emissiveIntensity = .7; } hh.scale.set(1, 1, 1); mh.scale.set(1, 1, 1); nums.scale.setScalar(1); v.dirty = true; };
  c.spin = () => v.tw(900, k => body.rotation.y = k * PI * 2, () => body.rotation.y = 0);
  c.ring = () => v.tw(900, (k, q) => body.rotation.z = Math.sin(q * 50) * .09 * (1 - q));
  const sd = (a, b) => ((b - a) % 360 + 540) % 360 - 180;
  v.tick((dt, t) => {
    let on = false; const k = 1 - Math.exp(-dt * (c.drag ? 40 : 11));
    const dh = sd(c.ah, c.th), dm = sd(c.am, c.tm);
    if (Math.abs(dh) + Math.abs(dm) > .05) { c.ah += dh * k; c.am += dm * k; on = true; }
    if (c._hl && !reduce) { const s = 1 + .5 * (.5 + .5 * Math.sin(t * 7)); if (c._hl === 'h') hh.scale.x = s; if (c._hl === 'm') mh.scale.x = s * 1.15; if (c._hl === 'n') nums.scale.setScalar(1 + (s - 1) * .12); on = true; }
    if (on) put(); return on;
  });
  put(); CLOCKS.add(c); v.own.push({ dispose: () => CLOCKS.delete(c) });
  /* akrep ve yelkovanı sürükleme */
  c.draggable = (tick) => {
    let which = null; const cv = v.cv, pl = new T.Plane(), nn = new T.Vector3(), pp = new T.Vector3();
    cv.style.touchAction = 'none';
    const ang = e => {
      v.scene.updateMatrixWorld(); nn.set(0, 0, 1).transformDirection(body.matrixWorld); pp.set(0, 0, .25).applyMatrix4(body.matrixWorld);
      pl.setFromNormalAndCoplanarPoint(nn, pp); const q = v.ray(e).ray.intersectPlane(pl, new T.Vector3()); if (!q) return null;
      body.worldToLocal(q); return { a: (Math.atan2(q.x, q.y) * 180 / PI + 360) % 360, d: Math.hypot(q.x, q.y) };
    };
    const mv = e => {
      const p = ang(e); if (!p) return;
      if (!which) { if (e.pointerType === 'mouse') cv.style.cursor = p.d < 1.1 ? 'grab' : ''; return; }
      let h = c.h, m = c.m;
      if (which === 'm') { m = Math.round(p.a / 6 / c.step) * c.step % 60; if (c.m >= 45 && m < 15) h++; else if (c.m < 15 && m >= 45) h--; }
      else h = Math.round((p.a - c.m * .5) / 30 + 12) % 12 + (c.h >= 12 ? 12 : 0);
      if (h !== c.h || m !== c.m) { c.set(h, m); if (tick) tick(); if (c.onchange) c.onchange(c.h, c.m); }
    };
    cv.addEventListener('pointerdown', e => {
      const p = ang(e); if (!p || p.d > 1.15 || c.locked) return;
      const dh = Math.abs(sd(p.a, c.th)), dm = Math.abs(sd(p.a, c.tm));
      which = dh < 25 && dm < 25 ? (p.d < .56 ? 'h' : 'm') : dh < dm ? 'h' : 'm';
      c.drag = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; mv(e);
    });
    cv.addEventListener('pointermove', mv);
    const up = () => { which = null; c.drag = false; cv.style.cursor = ''; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  };
  /* fare ile hafif dönme: derinlik hissi */
  c.sway = (k = .3) => {
    let tx = 0, ty = 0;
    v.host.addEventListener('pointermove', e => { if (c.drag || reduce) return; const r = v.cv.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * k * 2; ty = ((e.clientY - r.top) / r.height - .5) * k; });
    v.host.addEventListener('pointerleave', () => { tx = ty = 0; });
    v.tick(dt => { if (c.drag) return false; const a = tx - g.rotation.y, b = ty - g.rotation.x; if (Math.abs(a) + Math.abs(b) < .002) return false; g.rotation.y += a * dt * 5; g.rotation.x += b * dt * 5; return true; });
  };
  return c;
}
const setRainbow = b => { RAINBOW = !!b; CLOCKS.forEach(c => c.paint()); };

/* ---------- 3B dijital saat ---------- */
function digital(v, o = {}) {
  const W = 2.6, g = new T.Group();
  g.add(mesh(rbox(W, 1.35, .6, .28), mat(o.color || '#00a9d6', { roughness: .22 })));
  const tex = canvasTex(1024, 448, () => {}); v.own.push(tex);
  const sm = new T.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, roughness: .15 }); v.own.push(sm);
  g.add(mesh(rbox(2.24, 1.02, .1, .16), mat('#fffdf5'), 0, 0, .28), mesh(geo('dscr', () => new T.PlaneGeometry(2.1, .9)), sm, 0, 0, .345));
  for (const s of [-1, 1]) g.add(ball('#ffc531', s * .55, .72, 0, [.26, .14, .2]), ball('#2a2f5c', s * .85, -.7, .05, [.22, .12, .28]));
  if (o.scale) g.scale.setScalar(o.scale);
  const d = { g };
  d.set = (h, m, hl, tag) => { tex.redraw((x, w, H) => {
    x.fillStyle = '#0c1130'; x.fillRect(0, 0, w, H); const a = String(h).padStart(2, '0'), b = String(m).padStart(2, '0');
    const cx = tag ? w * .43 : w / 2, hh = tag ? 230 : 265, st = hh * (.16 + .4) / 2, off = '#18204a';
    const half = hh * .52 * 2 + hh * .2; /* iki basamağın genişliği */
    seg7(x, a, cx - st - half / 2, H / 2, hh, hl === 'h' ? '#ffd43b' : '#7dffb2', off);
    seg7(x, b, cx + st + half / 2, H / 2, hh, hl === 'm' ? '#ffd43b' : '#7dffb2', off);
    seg7(x, ':', cx, H / 2, hh, '#7dffb2'); if (tag) { x.fillStyle = '#ffd43b'; txt(x, tag, w * .9, H * .68, 170, 100, 'Nunito,sans-serif'); }
  }); v.dirty = true; };
  d.set(12, 0); return d;
}

/* ---------- maskot Tiktak ---------- */
const HATS = {
  parti(g) { const L = []; for (let i = 0; i < 6; i++) L.push([new T.CylinderGeometry(.36 - (i + 1) * .06 + .001, .36 - i * .06, .15, 24), M4(0, i * .15, 0), ['#ff3d8b', '#ffd43b', '#3bc9db'][i % 3]]); g.add(mesh(geo('party', () => merge(L)), VC(), 0, .1, 0), ball('#fff', 0, .98, 0, .13)); },
  gozluk(g) { for (const s of [-1, 1]) { g.add(mesh(tor(.23, .045), mat('#ff3d8b'), s * .28, -.72, .5)); const l = mesh(geo('lens', () => new T.CircleGeometry(.23, 28)), mat('#7b2ff7', { transparent: true, opacity: .45, roughness: .05 }), s * .28, -.72, .5); l.castShadow = false; g.add(l); } g.add(mesh(cap(.035, .06), mat('#ff3d8b'), 0, -.7, .52)); g.children[4].rotation.z = PI / 2; },
  tac(g) { g.add(mesh(cyl(.42, .38, .26, 28), GOLD(), 0, .12, 0)); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; g.add(mesh(cyl(0, .13, .3, 12), GOLD(), Math.sin(a) * .34, .38, Math.cos(a) * .34), ball(['#ff3d8b', '#3bc9db', '#51cf66'][i % 3], Math.sin(a) * .34, .55, Math.cos(a) * .34, .065)); } },
  sihir(g) { g.add(mesh(cyl(.66, .7, .06, 32), mat('#5b34d6'), 0, .04, 0), mesh(cyl(.02, .42, 1.1, 32), mat('#5b34d6'), 0, .6, 0), mesh(cyl(.41, .44, .14, 32), GOLD(), 0, .14, 0)); [[.1, .5, .3], [-.13, .75, .18], [.04, .92, .13]].forEach(p => g.add(star(.09, p[0], p[1], p[2]))); },
  pervane(g) { g.add(mesh(geo('cap', () => new T.SphereGeometry(.46, 28, 14, 0, PI * 2, 0, PI / 2)), mat('#2f6bff'), 0, .02, 0), mesh(cyl(.03, .03, .2), mat('#ffd43b'), 0, .54, 0)); const p = grp(mesh(cap(.07, .5), mat('#ff3d3d')), mesh(cap(.07, .5), mat('#ffd43b'))); p.children.forEach((c, i) => { c.rotation.set(PI / 2, 0, i * PI / 2); c.scale.z = .3; }); p.position.y = .66; g.add(p); g.userData.spin = p; },
  uzay(g) { const s = mesh(geo('helm', () => new T.SphereGeometry(1.22, 40, 28)), mat('#cfe9ff', { transparent: true, opacity: .22, roughness: .03, depthWrite: false }), 0, -.8, 0); s.castShadow = false; g.add(s, mesh(cyl(.03, .03, .3), mat('#e8ecff'), .5, .42, 0), ball('#ff3d3d', .5, .6, 0, .09)); const r = mesh(tor(.75, .1), mat('#e8ecff'), 0, -1.75, 0); r.rotation.x = PI / 2; g.add(r); }
};
let HAT = '';
const TIKS = new Set();
function tiktak(v, o = {}) {
  const g = new T.Group(), b = new T.Group(); g.add(b); if (o.scale) g.scale.setScalar(o.scale);
  const dk = mat('#23264a'), red = mat('#ff4a3a', { roughness: .22 });
  const bk = mesh(cyl(.82, .74, .5, 48), red); bk.rotation.x = PI / 2; b.add(bk, mesh(tor(.8, .11), red, 0, 0, .22));
  const f = mesh(geo('tface', () => new T.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2)), mat('#fffaf0', { roughness: .5 }), 0, 0, .2, [.76, .14, .76]); f.rotation.x = PI / 2; f.castShadow = false; b.add(f);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.add(ball(RAIN[i], Math.sin(a) * .64, Math.cos(a) * .64, .28, i % 3 ? .035 : .055)); }
  const eyes = [-1, 1].map(s => { const e = grp(ball(dk, 0, 0, 0, [.115, .15, .07]), ball('#fff', .035, .055, .055, .04), ball('#fff', -.035, -.05, .06, .02)); e.position.set(s * .26, .1, .34); b.add(e); return e; });
  const joy = [-1, 1].map(s => { const e = mesh(tor(.12, .034, PI), dk, s * .26, .06, .36); b.add(e); return e; });
  for (const s of [-1, 1]) b.add(ball('#ff9fb6', s * .45, -.13, .3, [.1, .07, .04]));
  const smile = mesh(tor(.17, .032, PI), dk, 0, -.12, .355); smile.rotation.z = PI;
  const sad = mesh(tor(.14, .032, PI), dk, 0, -.34, .345);
  const open = grp(mesh(geo('mouth', () => new T.CircleGeometry(.21, 28, PI, PI)), mat('#6b1025', { roughness: .8 })), mesh(geo('tong', () => new T.CircleGeometry(.12, 20)), mat('#ff6b8b'), 0, -.12, .004, [1, .6, 1])); open.position.set(0, -.12, .365); open.children.forEach(m => m.castShadow = false);
  b.add(smile, sad, open);
  for (const s of [-1, 1]) {
    const q = grp(mesh(geo('bell2', () => new T.SphereGeometry(.3, 28, 14, 0, PI * 2, 0, PI / 2)), GOLD()), ball('#fff3c4', 0, .31, 0, .055)); q.position.set(s * .56, .76, 0); q.rotation.z = -s * .62; b.add(q);
    const l = mesh(cap(.085, .22), dk, s * .34, -.98, 0); g.add(l, ball('#2f6bff', s * .36, -1.2, .1, [.2, .13, .28]));
  }
  const arms = [-1, 1].map(s => { const a = grp(mesh(cap(.075, .38), dk, 0, -.25, 0), ball('#fff', 0, -.56, 0, .15), ball('#fff', -s * .11, -.5, .06, .065)); a.position.set(s * .86, -.05, 0); b.add(a); return a; });
  const hat = new T.Group(); hat.position.y = .82; b.add(hat);
  const k = { g, mood: 'idle', talk: false, t0: 0 }; let blink = 2, t1 = 0;
  k.dress = id => { hat.clear(); hat.userData = {}; if (HATS[id]) HATS[id](hat); v.dirty = true; };
  k.set = m => { k.mood = m; k.t0 = 0; v.dirty = true; };
  v.tick((dt, t) => {
    if (reduce) dt = t = 0;
    k.t0 += dt; blink -= dt; if (blink < -.12) blink = rnd(2, 5);
    const H = k.mood === 'happy', S = k.mood === 'sad', hop = H && k.t0 < 1.6 ? Math.abs(Math.sin(k.t0 * PI / .53)) * (1.7 - k.t0) * .35 : 0;
    b.position.y = hop + Math.sin(t * 2.2) * .025; b.rotation.z = S ? Math.sin(k.t0 * 9) * Math.max(0, .14 - k.t0 * .1) : Math.sin(t * 1.4) * .03 + (H ? Math.sin(t * 5) * .04 : 0);
    b.rotation.x = S ? .16 : 0; b.scale.y = 1 + (k.talk ? Math.sin(t * 14) * .015 : 0);
    const happyEyes = H && !k.talk; eyes.forEach(e => { e.visible = !happyEyes; e.scale.y = blink < 0 ? .1 : 1; }); joy.forEach(e => e.visible = happyEyes);
    open.visible = k.talk || H; open.scale.y = k.talk ? .35 + .65 * Math.abs(Math.sin(t * 9)) : 1; smile.visible = !open.visible && !S; sad.visible = S && !k.talk;
    const w = Math.sin(t * 8) * .3;
    const R1 = H ? 2.6 + w : S ? .15 : k.talk ? 1.5 + w * .6 : o.wave ? 2.35 + w : .55, L1 = H ? 2.6 - w : S ? .15 : k.talk ? .9 - w * .4 : .55;
    t1 = 1 - Math.exp(-dt * 10); if (!dt) t1 = 1;
    arms[1].rotation.z += (R1 - arms[1].rotation.z) * t1; arms[0].rotation.z += (-L1 - arms[0].rotation.z) * t1;
    if (hat.userData.spin) hat.userData.spin.rotation.y = t * 9;
    return !reduce;
  });
  k.dress(HAT); TIKS.add(k); v.own.push({ dispose: () => TIKS.delete(k) });
  return k;
}
const setHat = id => { HAT = id; TIKS.forEach(k => k.dress(id)); };

/* ---------- tavşan ---------- */
function bunny(v) {
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const W = mat('#fffaf5', { roughness: .75 }), P = mat('#ff9db5', { roughness: .7 });
  b.add(ball(W, 0, .52, 0, [.4, .44, .38]), ball('#fff', 0, .42, .4, .15));
  const hd = new T.Group(); hd.position.set(0, 1.12, -.1); b.add(hd);
  hd.add(ball(W, 0, 0, 0, [.36, .33, .33]), ball(P, 0, -.05, -.34, .055));
  for (const s of [-1, 1]) hd.add(ball('#23264a', s * .15, .05, -.29, [.055, .075, .04]), ball('#fff', s * .165, .08, -.325, .02), ball('#ffc2d1', s * .24, -.08, -.24, [.07, .05, .04]));
  const ears = [-1, 1].map(s => { const e = grp(ball(W, 0, .38, 0, [.11, .4, .07]), ball(P, 0, .38, -.045, [.06, .3, .04])); e.position.set(s * .15, .24, 0); e.rotation.z = -s * .16; hd.add(e); return e; });
  const sc = mesh(tor(.26, .085), mat('#ff7a2f'), 0, .87, -.03); sc.rotation.x = PI / 2; b.add(sc);
  const tail = mesh(cap(.07, .28), mat('#ff7a2f'), .22, .74, .3); tail.rotation.x = -.9; b.add(tail);
  const feet = [-1, 1].map(s => { const f = ball(W, s * .2, .1, -.05, [.14, .1, .25]); g.add(f); return f; });
  const paws = [-1, 1].map(s => { const f = ball(W, s * .36, .62, -.18, [.1, .1, .16]); b.add(f); return f; });
  const k = { g, b, ph: 0, jump: 0, hit: 0, tail };
  k.run = (dt, sp) => {
    k.ph += dt * (5 + sp * .45); const s = Math.sin(k.ph), u = Math.abs(s);
    if (k.jump > 0) k.jump -= dt; if (k.hit > 0) k.hit -= dt;
    const J = k.jump > 0 ? Math.sin(k.jump / .8 * PI) * 1.5 : 0;
    b.position.y = u * .22 + J; b.rotation.x = -.12 + s * .06 - (J ? Math.sin(k.jump / .8 * PI) * .2 : 0); g.rotation.z = k.hit > 0 ? Math.sin(k.hit * 26) * .25 : 0; b.rotation.y = J ? (1 - k.jump / .8) * PI * 2 : 0;
    ears.forEach((e, i) => { e.rotation.x = .25 + u * .3; }); feet.forEach((f, i) => { const q = Math.sin(k.ph + (i ? PI : 0)); f.position.z = q * .3; f.position.y = .1 + Math.max(0, Math.cos(k.ph + (i ? PI : 0))) * .2 + J; }); paws.forEach((f, i) => f.position.z = -.18 - Math.sin(k.ph + (i ? 0 : PI)) * .18);
    tail.rotation.z = Math.sin(k.ph * 1.7) * .3;
  };
  return k;
}

/* ---------- eşyalar ---------- */
const starGeo = () => geo('star', () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 3 }); g.translate(0, 0, -.11); return g; });
const star = (s = 1, x = 0, y = 0, z = 0, c) => mesh(starGeo(), c ? mat(c) : GOLD(), x, y, z, s);
const puffs = (k, c, list, ro = .9) => mesh(geo(k, () => merge(list.map(p => [new T.SphereGeometry(1, 18, 12), M4(...p)]))), mat(c, { roughness: ro }));
const cloud = (x, y, z, s = 1) => { const c = puffs('cloud', '#ffffff', [[0, 0, 0, .6, .5, .5], [.6, -.08, 0, .45, .38, .4], [-.62, -.1, 0, .48, .36, .4], [.25, .25, 0, .42, .4, .4], [-.28, .2, .05, .4, .36, .4]]); c.position.set(x, y, z); c.scale.setScalar(s); c.castShadow = c.receiveShadow = false; return c; };
function tree(x, y, z, s = 1, c = '#3fbf5f') {
  const g = grp(mesh(cyl(.12, .17, .8, 14), mat('#a9693a', { roughness: .8 }), 0, .4, 0), puffs('tree', c, [[0, 1.25, 0, .62], [.35, 1, .1, .42], [-.36, 1.02, 0, .44], [0, 1.7, 0, .42]], .8));
  g.position.set(x, y, z); g.scale.setScalar(s); return g;
}
const pine = (x, y, z, s = 1) => { const g = grp(mesh(cyl(.11, .15, .5, 12), mat('#8d5a35', { roughness: .8 }), 0, .25, 0), ...[0, 1, 2].map(i => mesh(cyl(0, .62 - i * .14, .75, 20), mat(['#1fa866', '#27b874', '#35cb86'][i], { roughness: .7 }), 0, .75 + i * .42, 0))); g.position.set(x, y, z); g.scale.setScalar(s); return g; };
function flower(x, y, z, c, s = 1) {
  const g = grp(mesh(cyl(.02, .025, .3, 8), mat('#2e9e4c'), 0, .15, 0), mesh(geo('petal', () => merge(Array.from({ length: 6 }, (_, i) => [new T.SphereGeometry(1, 10, 8), M4(Math.cos(i * PI / 3) * .1, Math.sin(i * PI / 3) * .1, 0, .07, .07, .04)]))), mat(c), 0, .34, .02), ball('#ffd43b', 0, .34, .06, .055));
  g.position.set(x, y, z); g.scale.setScalar(s); return g;
}
function carrot() { const g = grp(mesh(cyl(.17, .02, .6, 18), mat('#ff7a1f')), ...[-1, 0, 1].map(i => { const l = mesh(cap(.04, .16), mat('#2fbf5b'), i * .07, .4, 0); l.rotation.z = -i * .5; return l; })); return g; }
const hill = (x, y, z, sx, sy, c) => { const h = ball(mat(c, { roughness: .95 }), x, y, z, [sx, sy, sx * .7]); h.castShadow = false; return h; };
function rocket() {
  const pts = [[.02, 1.5], [.2, 1.2], [.36, .75], [.42, .2], [.4, -.35], [.28, -.75], [0, -.75]].reverse().map(p => new T.Vector2(...p));
  const g = grp(mesh(geo('rkt', () => new T.LatheGeometry(new T.SplineCurve(pts.slice(1)).getPoints(30), 36)), mat('#fff', { roughness: .22, side: T.DoubleSide })), mesh(geo('nose', () => new T.LatheGeometry(new T.SplineCurve([[.375, .72], [.3, .98], [.17, 1.28], [.01, 1.53]].map(p => new T.Vector2(...p))).getPoints(16), 36)), mat('#ff3d5a', { roughness: .2 })));
  g.add(mesh(tor(.17, .045), mat('#ffc531'), 0, .35, .385), ball(mat('#4fc3ff', { roughness: .08 }), 0, .35, .37, [.16, .16, .06]), mesh(cyl(.26, .32, .16), mat('#3a4170'), 0, -.8, 0));
  for (let i = 0; i < 3; i++) { const p = new T.Group(), f = mesh(rbox(.42, .6, .09, .12), mat('#ff3d5a'), .5, -.6, 0); f.rotation.z = .3; p.add(f); p.rotation.y = i * PI * 2 / 3 + PI / 6 + PI; g.add(p); }
  const fl = grp(mesh(cyl(.2, 0, .8, 18), mat('#ff8a1f', { emissive: '#ff6a00', emissiveIntensity: 1.2 }), 0, -1.25, 0), mesh(cyl(.11, 0, .5, 18), mat('#fff3a0', { emissive: '#ffe066', emissiveIntensity: 1.5 }), 0, -1.1, .06)); fl.visible = false; g.add(fl); g.userData.flame = fl; return g;
}
function robot(v) {
  const g = new T.Group(), b = new T.Group(); g.add(b); const C = mat('#2fb8e8', { roughness: .22 }), D = mat('#2a2f5c'), Y = mat('#ffc531');
  const scr = digital(v, { color: '#2fb8e8' }); scr.g.scale.set(.72, .85, .9); scr.g.position.y = -.25;
  const hd = grp(mesh(rbox(1.15, .78, .6, .24), C), mesh(rbox(.92, .5, .08, .18), mat('#0c1130', { roughness: .15 }), 0, 0, .3), mesh(cyl(.03, .03, .25), D, 0, .5, 0), ball('#ff3d8b', 0, .67, 0, .1)); hd.position.y = .82;
  const E = mat('#7dffb2', { emissive: '#7dffb2', emissiveIntensity: .9 }); const ey = [-1, 1].map(s => { const e = ball(E, s * .22, .06, .345, [.085, .11, .02]); hd.add(e); return e; }); const mo = mesh(tor(.12, .022, PI), E, 0, -.05, .35); mo.rotation.z = PI; hd.add(mo);
  const ar = [-1, 1].map(s => { const a = grp(ball(Y, 0, 0, 0, .15), mesh(cap(.08, .36), D, 0, -.3, 0), ball(Y, 0, -.62, 0, .15)); a.position.set(s * 1.06, .1, 0); a.rotation.z = s * .3; b.add(a); return a; });
  for (const s of [-1, 1]) g.add(mesh(cap(.1, .16), D, s * .38, -.92, 0), ball(Y, s * .38, -1.13, .06, [.24, .14, .3]));
  b.add(scr.g, hd); const k = { g, scr, set: scr.set, t0: 9, ok: true };
  k.react = ok => { k.ok = ok; k.t0 = 0; };
  v.tick((dt, t) => { if (reduce) return false; k.t0 += dt; const d = k.ok && k.t0 < 2; b.position.y = d ? Math.abs(Math.sin(k.t0 * 9)) * .25 : Math.sin(t * 2) * .02; b.rotation.y = d ? Math.sin(k.t0 * 6) * .35 : 0; hd.rotation.z = !k.ok && k.t0 < 1.5 ? Math.sin(k.t0 * 12) * .15 : Math.sin(t * 1.3) * .05; ar.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (d ? 2.4 + Math.sin(k.t0 * 14) * .4 : .3 + Math.sin(t * 2) * .06); }); const bl = t % 3.4 < .12 ? .1 : 1; ey.forEach(e => e.scale.y = .11 * bl); return true; });
  return k;
}
function plate(v, w, h, bg, fg, fam) {
  const t = canvasTex(512, Math.round(512 * h / w), () => {}); const m = new T.MeshStandardMaterial({ map: t, roughness: .5, transparent: true }); v.own.push(t, m);
  const p = mesh(new T.PlaneGeometry(w, h), m); v.own.push(p.geometry); p.castShadow = false;
  p.userData.write = s => { t.redraw((x, W, H) => { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 50); x.fill(); x.fillStyle = fg; txt(x, s, W / 2, H * .54, W * .86, H * .78, fam); }); v.dirty = true; }; return p;
}
function chest(v, c) {
  const g = new T.Group(), M = mat(c, { roughness: .45 }), G = GOLD(), lid = new T.Group(); lid.position.set(0, .3, -.5); g.add(lid);
  g.add(mesh(rbox(1.7, .95, 1, .08), M, 0, -.2, 0), mesh(rbox(1.52, .05, .85, .02), mat('#3b2412'), 0, .27, 0));
  const top = mesh(geo('lid', () => { const q = new T.CylinderGeometry(.5, .5, 1.7, 28, 1, false, 0, PI); q.rotateZ(PI / 2); return q; }), mat(c, { roughness: .45, side: T.DoubleSide }), 0, 0, .5); top.scale.y = .8; lid.add(top); top.rotation.x = 0;
  for (const s of [-1, 1]) { const b = mesh(geo('lidb', () => new T.TorusGeometry(.5, .05, 10, 28, PI)), G, s * .7, 0, .5); b.rotation.y = PI / 2; b.scale.y = .8; lid.add(b); g.add(mesh(rbox(.12, .98, 1.06, .03), G, s * .7, -.2, 0)); }
  const p = plate(v, 1.24, .56, '#fff6dc', '#5a2d0c', 'Georgia,"Times New Roman",serif'); p.position.set(0, -.23, .515); g.add(p); lid.add(mesh(rbox(.24, .26, .1, .05), G, 0, -.02, 1.02));
  const coins = new T.Group(); for (let i = 0; i < 16; i++) { const k = mesh(cyl(.13, .13, .04, 18), G, rnd(-.6, .6), rnd(.22, .42), rnd(-.3, .3)); k.rotation.set(rnd(-.7, .7), 0, rnd(-.7, .7)); coins.add(k); } coins.visible = false; g.add(coins);
  return { g, lid, coins, write: p.userData.write };
}
const column = (x, y, z, s = 1) => { const m = mat('#fff3df', { roughness: .8 }); const g = grp(mesh(rbox(.9, .2, .9, .05), m, 0, .1, 0), mesh(geo('flute', () => merge([[new T.CylinderGeometry(.3, .33, 3, 24), M4(0, 1.7, 0)], ...Array.from({ length: 12 }, (_, i) => [new T.CylinderGeometry(.045, .05, 3, 8), M4(Math.sin(i * PI / 6) * .31, 1.7, Math.cos(i * PI / 6) * .31)])])), m), mesh(cyl(.45, .32, .2), m, 0, 3.28, 0), mesh(rbox(.98, .2, .98, .05), m, 0, 3.46, 0)); g.position.set(x, y, z); g.scale.setScalar(s); return g; };
function hotAir() {
  const L = []; for (let i = 0; i < 12; i++) L.push([new T.SphereGeometry(1.5, 5, 28, i * PI / 6, PI / 6, 0, PI * .82), M4(0, 0, 0, 1, 1.12, 1), RAIN[i]]);
  const g = grp(mesh(geo('hot', () => merge(L)), mat('#fff', { vertexColors: true, roughness: .35, side: T.DoubleSide }), 0, 0, 0)); return g;
}
function balloon(v, c, text) {
  const g = new T.Group(), M = mat(c, { roughness: .12 });
  g.add(mesh(geo('bln', () => { const s = new T.SphereGeometry(.7, 36, 28), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 + y * .28; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.18); } } s.computeVertexNormals(); return s; }), M), mesh(cyl(.02, .1, .14, 16), M, 0, -.88, 0));
  const st = mesh(geo('ip', () => new T.TubeGeometry(new T.CatmullRomCurve3([[0, -.9, 0], [.07, -1.2, 0], [-.06, -1.5, 0], [.04, -1.8, 0]].map(p => new T.Vector3(...p))), 20, .013, 6)), mat('#fff')); st.castShadow = false; g.add(st);
  const t = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(14, 22, w - 28, h - 44, 80); x.fill(); x.fillStyle = '#1b1d33'; txt(x, text, w / 2, h / 2 + 8, w * .8, 165); });
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .35 }); v.own.push(t, m);
  const d = mesh(geo('dec', () => new T.SphereGeometry(.712, 24, 14, PI / 2 - .8, 1.6, PI / 2 - .4, .8)), m); d.castShadow = false; g.add(d); return g;
}
/* yıldız ve top patlaması */
function burst(v, x, y, z, n = 22, s = 1) {
  if (reduce) return; const P = [];
  for (let i = 0; i < n; i++) { const m = i % 3 ? ball(RAIN[i % 12], x, y, z, .09 * s) : star(.13 * s, x, y, z); const a = rnd(0, 6.3), k = rnd(1.5, 4) * s; m.castShadow = false; m.userData.v = [Math.cos(a) * k, Math.sin(a) * k + 2 * s, rnd(0, 2.5) * s]; v.scene.add(m); P.push(m); }
  let q = 0; v.tw(1300, (k, r) => { const d = (r - q) * 1.3; q = r; for (const m of P) { const V = m.userData.v; V[1] -= 7 * s * d; m.position.x += V[0] * d; m.position.y += V[1] * d; m.position.z += V[2] * d; m.rotation.x += d * 6; m.rotation.y += d * 7; if (r > .7) m.scale.multiplyScalar(.93); } }, () => P.forEach(m => v.scene.remove(m)), lin);
}
/* çayır sahnesi; hour() verilince gece-gündüz değişir */
const DAY = [[0, '#0a1140', '#2b3a8f', .55], [4.5, '#1a2260', '#5a4aa0', .6], [6, '#5a7bd8', '#ffb199', 1.1], [8, '#4db2ff', '#d8f3ff', 1.7], [12, '#2f9bff', '#c9efff', 1.9], [16, '#4aa8ff', '#dff3ff', 1.7], [18.5, '#6a62c8', '#ffa25e', 1.2], [20, '#2b2f86', '#b0609e', .75], [21.5, '#0f1750', '#33409a', .55], [24, '#0a1140', '#2b3a8f', .55]];
function sky(v, a = '#3aa5ff', b = '#d4f1ff') { const m = skyMat(a, b), s = new T.Mesh(sph(24), m); s.scale.setScalar(120); s.renderOrder = -9; v.own.push(m); v.scene.add(s); return m; }
function meadow(v, o = {}) {
  const y = o.y ?? -1.32, sm = sky(v), k = {};
  v.add(hill(0, y - 6, -1, 15, 6, '#5fcf6e'), hill(-9, y - 2.6, -11, 8, 4.6, '#43b862'), hill(10, y - 2.6, -13, 10, 5.4, '#3bab63'));
  const w = o.w || 3; [[-1, 1.05, -2.4, 1.05], [1, 1.15, -2.8, 1.25], [-1, 1.75, -4, 1.3], [1, 1.9, -4.4, 1.2]].forEach((p, i) => v.add((i % 2 ? pine : tree)(p[0] * p[1] * w, y - .12 - i * .08, p[2], p[3])));
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; v.add(flower(s * rnd(.35, .95) * w, y - .1, rnd(-.2, 1), RAIN[(i * 5) % 12], rnd(.7, 1.05))); }
  const cl = [cloud(-w * 1.3, 2.1, -7, 1.1), cloud(w * 1.2, 2.9, -8, 1.3), cloud(w * .1, 3.6, -10, 1)]; v.add(...cl);
  const sun = grp(ball(mat('#ffd43b', { emissive: '#ffb700', emissiveIntensity: .7 }), 0, 0, 0, .8), mesh(geo('rays', () => merge(Array.from({ length: 12 }, (_, i) => [new T.ConeGeometry(.17, .42, 10), M4(-Math.sin(i * PI / 6) * 1.15, Math.cos(i * PI / 6) * 1.15, 0, 1, 1, 1, i * PI / 6)]))), mat('#ffc531', { emissive: '#ff9f00', emissiveIntensity: .7 })));
  for (const s of [-1, 1]) sun.add(ball('#7a3b00', s * .25, .1, .76, [.07, .1, .05])); const sl = mesh(tor(.22, .035, PI), mat('#7a3b00'), 0, -.1, .78); sl.rotation.z = PI; sun.add(sl);
  const moon = grp(ball(mat('#fff4c2', { emissive: '#ffe9a0', emissiveIntensity: .6 }), 0, 0, 0, .7), ball('#e8d694', .25, .2, .56, .13), ball('#e8d694', -.2, -.15, .6, .1), ball('#e8d694', .1, -.35, .55, .08));
  [sun, moon].forEach(m => m.traverse(q => q.castShadow = q.receiveShadow = false));
  const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 130; i++) sp.push(rnd(-28, 28), rnd(1, 20), -26); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const pm = new T.PointsMaterial({ color: '#fff', size: 3, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }); v.own.push(sg, pm); v.add(sun, moon, new T.Points(sg, pm));
  const ca = new T.Color(), cb = new T.Color(), warm = new T.Color('#fff4e0'), cool = new T.Color('#8fa4ff'); let cur = o.hour ?? 10, tg = cur;
  const put = h => {
    let i = 0; while (DAY[i + 1][0] < h) i++; const A = DAY[i], B = DAY[i + 1], q = (h - A[0]) / (B[0] - A[0]);
    sm.uniforms.a.value.lerpColors(ca.set(A[1]), cb.set(B[1]), q); sm.uniforms.b.value.lerpColors(ca.set(A[2]), cb.set(B[2]), q);
    const li = A[3] + (B[3] - A[3]) * q; v.key.intensity = li; v.key.color.lerpColors(cool, warm, Math.min(1, Math.max(0, (li - .55) / .8))); pm.opacity = Math.max(0, 1 - (li - .5) * 2.2);
    const W = (o.arc || w) * 1.05, sa = (h - 6) / 12 * PI, H = o.sunY || 3.1; sun.position.set(-Math.cos(sa) * W, y + Math.sin(sa) * H + .1, -6); moon.position.set(Math.cos(sa) * W, y - Math.sin(sa) * H + .1, -6); sun.visible = Math.sin(sa) > -.35; moon.visible = Math.sin(sa) < .35; v.dirty = true;
  };
  k.hour = (h, now) => { tg = h; if (now || reduce) { cur = h; put(h); } };
  v.tick((dt, t) => { if (reduce) return false; cl.forEach((c, i) => { c.position.x += dt * (.12 + i * .05); if (c.position.x > w * 3) c.position.x = -w * 3; }); sun.children[1].rotation.z = t * .3; let d = ((tg - cur) % 24 + 36) % 24 - 12; if (Math.abs(d) > .01) { cur = (cur + d * Math.min(1, dt * 5) + 24) % 24; put(cur); } return true; });
  put(cur); k.sky = sm; k.clouds = cl; return k;
}
return { T, view, views, step, reduce, clock, digital, tiktak, setHat, bunny, star, cloud, tree, pine, flower, carrot, rocket, robot, chest, column, hotAir, balloon, burst, meadow, sky, hill, textGeo, mesh, ball, mat, cyl, cap, rbox, tor, grp, canvasTex, txt, seg7, setRainbow, GOLD, VC, RAIN, ease: { out: easeOut, in: easeIn, lin, back } };
})();
