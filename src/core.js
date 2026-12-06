import * as THREE from 'three';

// =====================================================================
//  LÂMINA DAS AREIAS — Fase 1  ·  core: utilidades, render, texturas, áudio, input
// =====================================================================
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
function mulberry(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(20261204);
const rr = (a, b) => a + R() * (b - a);
const rpick = (arr) => arr[Math.floor(R() * arr.length)];

// ---------------------------------------------------------------- renderer
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 1, 700);
const LAYER_SOLID = 0, LAYER_FX = 1, LAYER_BG = 2;

const rtMain = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
rtMain.depthTexture = new THREE.DepthTexture(4, 4);
rtMain.depthTexture.type = THREE.UnsignedIntType;
const rtNorm = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType });
const normMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
const normClear = new THREE.Color().setRGB(0.5, 0.5, 1.0, THREE.LinearSRGBColorSpace);
const blackClear = new THREE.Color(0, 0, 0);

const postMat = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: rtMain.texture }, tDepth: { value: rtMain.depthTexture }, tNormal: { value: rtNorm.texture },
    res: { value: new THREE.Vector2(1, 1) }, near: { value: camera.near }, far: { value: camera.far },
    time: { value: 0 }, flash: { value: 0 }, hurt: { value: 0 }, slowmo: { value: 0 }, lineW: { value: 1 },
    ink: { value: new THREE.Color('#12060e') }, tint: { value: new THREE.Color(1, 1, 1) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tColor, tDepth, tNormal; uniform vec2 res; uniform float near, far, time, flash, hurt, slowmo, lineW;
    uniform vec3 ink, tint; varying vec2 vUv;
    float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    vec3 toSRGB(vec3 c){ c=max(c,0.); return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-0.055, step(0.0031308,c)); }
    vec3 nrm(vec2 uv){ return texture2D(tNormal,uv).xyz*2.-1.; }
    void main(){
      vec2 px = lineW/res;
      float d  = lin(texture2D(tDepth,vUv).r);
      float dl = lin(texture2D(tDepth,vUv-vec2(px.x,0.)).r), dr = lin(texture2D(tDepth,vUv+vec2(px.x,0.)).r);
      float dd = lin(texture2D(tDepth,vUv-vec2(0.,px.y)).r), du = lin(texture2D(tDepth,vUv+vec2(0.,px.y)).r);
      float lap = max(abs(dl+dr-2.*d), abs(dd+du-2.*d)) / d;
      float eD = smoothstep(0.018, 0.05, lap);
      vec3 n = nrm(vUv);
      float nd = max(max(1.-dot(n,nrm(vUv-vec2(px.x,0.))), 1.-dot(n,nrm(vUv+vec2(px.x,0.)))),
                     max(1.-dot(n,nrm(vUv-vec2(0.,px.y))), 1.-dot(n,nrm(vUv+vec2(0.,px.y)))));
      float eN = smoothstep(0.22, 0.45, nd);
      float fade = 1. - smoothstep(40., 150., d)*0.8;
      float e = clamp(max(eD, eN*step(d,120.)) * fade, 0., 1.);
      vec3 col = texture2D(tColor, vUv).rgb;
      col = mix(col, ink, e*0.94);
      float l = dot(col, vec3(.299,.587,.114));
      col = mix(vec3(l), col, 1.15) * tint;
      col = mix(col, vec3(l)*vec3(0.85,0.95,1.25), slowmo*0.55);
      vec2 q = vUv-.5; q.x *= res.x/res.y*0.6;
      col *= 1. - dot(q,q)*0.9;
      col = mix(col, vec3(0.5,0.0,0.03), clamp(hurt,0.,1.)*0.75*smoothstep(0.32,0.78,length(q)));
      vec3 o = toSRGB(col) + flash;
      o += (hash(floor(vUv*res/1.5)+fract(time*7.)*91.)-.5)*0.04;
      gl_FragColor = vec4(o,1.);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
postQuad.frustumCulled = false;
postScene.add(postQuad);

function resize() {
  const w = innerWidth, h = innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (w * h * dpr * dpr > 4.2e6) dpr = Math.sqrt(4.2e6 / (w * h));
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  const W = Math.floor(w * dpr), H = Math.floor(h * dpr);
  rtMain.setSize(W, H); rtNorm.setSize(W, H);
  postMat.uniforms.res.value.set(W, H);
  postMat.uniforms.lineW.value = Math.max(1, dpr * 0.95);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

function renderFrame() {
  // 1) normais (só geometria sólida) para as linhas de tinta internas
  camera.layers.set(LAYER_SOLID);
  scene.overrideMaterial = normMat;
  const fog = scene.fog; scene.fog = null;
  renderer.setRenderTarget(rtNorm); renderer.setClearColor(normClear, 1); renderer.clear();
  renderer.render(scene, camera);
  scene.overrideMaterial = null; scene.fog = fog;
  // 2) cor + profundidade
  camera.layers.set(LAYER_SOLID); camera.layers.enable(LAYER_FX); camera.layers.enable(LAYER_BG);
  renderer.shadowMap.needsUpdate = true;
  renderer.setRenderTarget(rtMain); renderer.setClearColor(blackClear, 1); renderer.clear();
  renderer.render(scene, camera);
  // 3) composição: contornos de tinta + gradação
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

// ---------------------------------------------------------------- materiais toon
const gradTex = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
})();
function toon(color, opt = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...opt }); }
const _mc = new Map();
function toonC(color, opt) { const k = color + JSON.stringify(opt || {}); if (!_mc.has(k)) _mc.set(k, toon(color, opt)); return _mc.get(k); }
function shade(hex, amt) { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, h.s, clamp(h.l + amt, 0, 1)); return '#' + c.getHexString(); }

// ---------------------------------------------------------------- texturas procedurais (canvas)
function canvasTex(w, h, draw, { repeat = true, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; return t;
}
function inkStroke(g, pts, w, rnd) {
  g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  const j = () => (rnd() - 0.5) * w * 0.7;
  g.moveTo(pts[0][0] + j(), pts[0][1] + j());
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    g.quadraticCurveTo((x0 + x1) / 2 + j() * 2, (y0 + y1) / 2 + j() * 2, x1 + j(), y1 + j());
  }
  g.stroke();
}
function texBricks({ base, line = '#22101a', rows = 4, cols = 2, seed = 1, cracks = 0.4, size = 512 }) {
  const rnd = mulberry(seed);
  return canvasTex(size, size, (g, W, H) => {
    g.fillStyle = shade(base, -0.12); g.fillRect(0, 0, W, H);
    const bh = H / rows, bricks = [];
    for (let r = 0; r < rows; r++) {
      const bw = W / cols, off = (r % 2) * bw * 0.5;
      for (let c = 0; c < cols; c++) {
        bricks.push({ x: c * bw + off, y: r * bh, w: bw, h: bh, col: shade(base, (rnd() - 0.5) * 0.09), crack: rnd() < cracks, seed: rnd() * 1e6, hatch: rnd() < 0.6 });
      }
    }
    for (const b of bricks) for (const dx of [0, -W, W]) {
      const rb = mulberry(b.seed | 0);
      const x = b.x + dx, y = b.y, w = b.w, h = b.h, p = 3;
      g.fillStyle = b.col; g.fillRect(x + p, y + p, w - 2 * p, h - 2 * p);
      g.fillStyle = shade(b.col, 0.08); g.fillRect(x + p + 2, y + p + 2, w - 2 * p - 4, h * 0.16);
      g.fillStyle = shade(b.col, -0.11); g.fillRect(x + p + 2, y + h * 0.74, w - 2 * p - 4, h * 0.22);
      g.strokeStyle = line;
      inkStroke(g, [[x + p, y + p], [x + w - p, y + p], [x + w - p, y + h - p], [x + p, y + h - p], [x + p, y + p]], 4.5, rb);
      if (b.crack) {
        const cx = x + w * (0.25 + rb() * 0.5), cy = y + h * 0.2;
        inkStroke(g, [[cx, cy], [cx + (rb() - 0.5) * 30, cy + h * 0.25], [cx + (rb() - 0.5) * 40, cy + h * 0.5]], 2.5, rb);
      }
      if (b.hatch) {
        g.lineWidth = 2; g.globalAlpha = 0.55;
        for (let i = 0; i < 3; i++) { g.beginPath(); const hx = x + w - 18 - i * 9; g.moveTo(hx, y + h - 8); g.lineTo(hx + 12, y + h - 26); g.stroke(); }
        g.globalAlpha = 1;
      }
    }
  });
}
function texWave(base, line, seed) {
  const rnd = mulberry(seed);
  return canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * W / n, amp = 18 + rnd() * 10;
      for (const side of [-1, 1]) {
        g.fillStyle = shade(base, side < 0 ? -0.08 : -0.15);
        g.beginPath();
        for (let y = 0; y <= H; y += 8) { const x = cx + side * (30 + Math.sin(y / H * TAU * 2 + i) * amp); y === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        for (let y = H; y >= 0; y -= 8) { const x = cx + side * (6 + Math.sin(y / H * TAU * 2 + i + 1) * amp * 0.4); g.lineTo(x, y); }
        g.closePath(); g.fill();
        g.strokeStyle = line; const pts = [];
        for (let y = 0; y <= H; y += 32) pts.push([cx + side * (30 + Math.sin(y / H * TAU * 2 + i) * amp), y]);
        inkStroke(g, pts, 3.5, rnd);
      }
    }
    g.strokeStyle = line; g.globalAlpha = 0.5;
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H; inkStroke(g, [[x, y], [x + (rnd() - .5) * 40, y + 20 + rnd() * 30]], 2, rnd); }
    g.globalAlpha = 1;
  });
}
function texCrate() {
  const rnd = mulberry(77);
  return canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#9a6034'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { g.fillStyle = shade('#9a6034', (rnd() - 0.5) * 0.12); g.fillRect(0, i * 64, W, 64); }
    g.strokeStyle = '#2a140a';
    for (let i = 1; i < 4; i++) inkStroke(g, [[0, i * 64], [W, i * 64]], 3, rnd);
    g.globalAlpha = 0.35; for (let i = 0; i < 16; i++) { const y = rnd() * H; inkStroke(g, [[rnd() * 60, y], [60 + rnd() * 140, y + (rnd() - .5) * 6]], 1.5, rnd); } g.globalAlpha = 1;
    g.fillStyle = '#5e3418'; g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26); g.fillRect(0, 0, 26, H); g.fillRect(W - 26, 0, 26, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.PI / 4); g.fillRect(-170, -13, 340, 26); g.restore();
    g.strokeStyle = '#1a0a06'; inkStroke(g, [[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 6, rnd);
    inkStroke(g, [[26, 26], [W - 26, 26], [W - 26, H - 26], [26, H - 26], [26, 26]], 3, rnd);
    g.fillStyle = '#c8c0b0'; for (const [x, y] of [[13, 13], [W - 13, 13], [13, H - 13], [W - 13, H - 13]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
  });
}
function texCloth(c1, c2, c3, seed = 5) {
  const rnd = mulberry(seed);
  return canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = c1; g.fillRect(0, 0, W, H);
    g.fillStyle = c2; for (let i = 0; i < 4; i++) g.fillRect(0, 20 + i * 64, W, 18);
    g.fillStyle = c3; for (let y = 48; y < H; y += 64) for (let x = 16; x < W; x += 32) { g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y); g.lineTo(x, y + 10); g.lineTo(x - 8, y); g.fill(); }
    g.strokeStyle = 'rgba(20,6,12,.6)'; for (let i = 0; i < 10; i++) { const x = rnd() * W; inkStroke(g, [[x, 0], [x + (rnd() - .5) * 30, H]], 1.5, rnd); }
  });
}
function texSkyCity() { return null; }

// sprites de efeitos (alpha)
function spriteTex(draw, s = 128) { return canvasTex(s, s, draw, { repeat: false }); }
const TX = {};
TX.glow = spriteTex((g, W) => { const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); });
TX.dot = spriteTex((g, W) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.42, 0, TAU); g.fill(); }, 64);
TX.puff = spriteTex((g, W) => {
  g.fillStyle = '#1a0c14'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.46, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.4, 0, TAU); g.fill();
  g.fillStyle = '#d8d0e0'; g.beginPath(); g.arc(W * 0.56, W * 0.58, W * 0.28, 0, TAU); g.fill();
});
TX.shard = spriteTex((g, W) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W * 0.05, W * 0.5); g.lineTo(W * 0.95, W * 0.38); g.lineTo(W * 0.7, W * 0.62); g.closePath(); g.fill(); }, 64);
TX.star = spriteTex((g, W) => {
  const c = W / 2; g.fillStyle = '#fff'; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? W * 0.1 : W * 0.48; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
  g.closePath(); g.fill();
});
TX.flame = spriteTex((g, W) => {
  const r = g.createRadialGradient(W / 2, W * 0.62, 0, W / 2, W * 0.62, W * 0.4); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.beginPath(); g.moveTo(W / 2, W * 0.05); g.quadraticCurveTo(W * 0.9, W * 0.6, W / 2, W * 0.95); g.quadraticCurveTo(W * 0.1, W * 0.6, W / 2, W * 0.05); g.fill();
});
TX.streak = spriteTex((g, W) => { const r = g.createLinearGradient(0, 0, W, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.8, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.beginPath(); g.moveTo(0, W * 0.5); g.lineTo(W, W * 0.2); g.lineTo(W, W * 0.8); g.closePath(); g.fill(); });
TX.ring = spriteTex((g, W) => { g.strokeStyle = '#fff'; g.lineWidth = W * 0.08; g.beginPath(); g.arc(W / 2, W / 2, W * 0.42, 0, TAU); g.stroke(); }, 256);
TX.shaft = canvasTex(64, 256, (g, W, H) => { const r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); const s = g.createLinearGradient(0, 0, W, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, W, H); }, { repeat: false });
TX.blobs = [0, 1, 2].map((k) => spriteTex((g, W) => {
  const rnd = mulberry(100 + k); g.fillStyle = '#fff'; const c = W / 2;
  g.beginPath(); g.arc(c, c, W * 0.2, 0, TAU); g.fill();
  for (let i = 0; i < 7; i++) { const a = rnd() * TAU, d = W * (0.12 + rnd() * 0.16), r = W * (0.06 + rnd() * 0.1); g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, r, 0, TAU); g.fill(); }
  for (let i = 0; i < 5; i++) { const a = rnd() * TAU, d = W * (0.34 + rnd() * 0.1); g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, W * 0.03, 0, TAU); g.fill(); }
}));
TX.splat = spriteTex((g, W) => {
  // "flor" de tinta com caracóis, como nos golpes das capturas
  const rnd = mulberry(909); const c = W / 2; g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  g.beginPath(); g.arc(c, c, W * 0.17, 0, TAU); g.fill();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd() * 0.4, d = W * (0.2 + rnd() * 0.06), r = W * (0.09 + rnd() * 0.04);
    const x = c + Math.cos(a) * d, y = c + Math.sin(a) * d;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.lineWidth = W * 0.035; g.lineCap = 'round'; g.beginPath();
    for (let t = 0; t < 1; t += 0.05) { const aa = a + t * 3.2, rr2 = r * (1.6 - t * 1.2); const px = x + Math.cos(a) * r * 1.2 + Math.cos(aa) * rr2 * 0.6, py = y + Math.sin(a) * r * 1.2 + Math.sin(aa) * rr2 * 0.6; t === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
    g.stroke();
  }
  for (let i = 0; i < 10; i++) { const a = rnd() * TAU, d = W * (0.36 + rnd() * 0.1); g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, W * (0.012 + rnd() * 0.02), 0, TAU); g.fill(); }
}, 256);

// ---------------------------------------------------------------- geometria util
function boxGeoUV(w, h, d, s = 4) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const ox = Math.random() * 3, oy = Math.random() * 3;
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / s + ox, uv.getY(k) * dims[f][1] / s + oy); }
  return g;
}
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 18, 14), sphLo: new THREE.SphereGeometry(1, 10, 8), hemi: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14), cyl6: new THREE.CylinderGeometry(1, 1, 1, 7), cone: new THREE.ConeGeometry(1, 1, 12),
  plane: new THREE.PlaneGeometry(1, 1), chain: new THREE.TorusGeometry(1, 0.3, 5, 8), tie: new THREE.TorusGeometry(1, 0.25, 6, 10), rock: new THREE.DodecahedronGeometry(1, 0), ico: new THREE.IcosahedronGeometry(1, 0),
};
const _capC = new Map();
function capsule(r, l) { const k = r + '_' + l; if (!_capC.has(k)) _capC.set(k, new THREE.CapsuleGeometry(r, l, 5, 12)); return _capC.get(k); }
function part(parent, geo, mat, pos, scl, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (scl) m.scale.set(scl[0], scl[1], scl[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
function beam(parent, a, b, r, mat, geo = GEO.cyl6) {
  const m = new THREE.Mesh(geo, mat);
  _v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _v1.length();
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(_up, _v1.normalize()); m.scale.set(r, len, r);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

// instanciamento em lote (milhares de tábuas, pedras, espinhos…)
const _batches = new Map(); const _dummy = new THREE.Object3D(); const _col = new THREE.Color();
function inst(key, geo, mat, p, r, s, color, opt = {}) {
  let b = _batches.get(key);
  if (!b) { b = { geo, mat, items: [], cast: opt.cast !== false, layer: opt.layer || 0 }; _batches.set(key, b); }
  _dummy.position.set(p[0], p[1], p[2]); _dummy.rotation.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0);
  if (typeof s === 'number') _dummy.scale.setScalar(s); else _dummy.scale.set(s[0], s[1], s[2]);
  _dummy.updateMatrix();
  b.items.push({ m: _dummy.matrix.clone(), c: color || '#ffffff' });
}
function flushInstances(parent) {
  for (const [, b] of _batches) {
    const im = new THREE.InstancedMesh(b.geo, b.mat, b.items.length);
    b.items.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, _col.set(it.c)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = b.cast; im.receiveShadow = true; im.layers.set(b.layer);
    im.computeBoundingSphere(); parent.add(im);
  }
  _batches.clear();
}

// ---------------------------------------------------------------- áudio procedural
const AU = { ac: null, master: null, sfx: null, mus: null, rev: null, noise: null, last: {} };
function audioInit() {
  if (AU.ac) { if (AU.ac.state === 'suspended') AU.ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ac = new AC(); AU.ac = ac;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 5; comp.connect(ac.destination);
  AU.master = ac.createGain(); AU.master.gain.value = 0.85; AU.master.connect(comp);
  AU.sfx = ac.createGain(); AU.sfx.gain.value = 0.75; AU.sfx.connect(AU.master);
  AU.mus = ac.createGain(); AU.mus.gain.value = 0.3; AU.mus.connect(AU.master);
  const len = ac.sampleRate * 2.2, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  AU.rev = ac.createConvolver(); AU.rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.32; AU.rev.connect(rg); rg.connect(AU.master);
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; AU.noise = nb;
  Music.start();
}
function envG(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone({ f = 440, f2 = 0, type = 'sine', dur = 0.2, vol = 0.3, a = 0.004, delay = 0, dest = null, rev = 0, lp = 0 }) {
  const ac = AU.ac; if (!ac) return; const t = ac.currentTime + delay;
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dur);
  const g = ac.createGain(); envG(g, t, a, vol, dur);
  let node = o; if (lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
  node.connect(g); g.connect(dest || AU.sfx);
  if (rev) { const s = ac.createGain(); s.gain.value = rev; g.connect(s); s.connect(AU.rev); }
  o.start(t); o.stop(t + a + dur + 0.05);
}
function noiseS({ dur = 0.2, vol = 0.3, type = 'bandpass', f = 1000, f2 = 0, q = 1, a = 0.004, delay = 0, dest = null, rev = 0 }) {
  const ac = AU.ac; if (!ac) return; const t = ac.currentTime + delay;
  const s = ac.createBufferSource(); s.buffer = AU.noise;
  const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + dur);
  const g = ac.createGain(); envG(g, t, a, vol, dur);
  s.connect(fl); fl.connect(g); g.connect(dest || AU.sfx);
  if (rev) { const sg = ac.createGain(); sg.gain.value = rev; g.connect(sg); sg.connect(AU.rev); }
  s.start(t, Math.random() * 1.5); s.stop(t + a + dur + 0.05);
}
function throttle(name, ms) { const n = performance.now(); if (AU.last[name] && n - AU.last[name] < ms) return false; AU.last[name] = n; return true; }
const SFX = {
  swing(p = 1) { noiseS({ dur: 0.15, vol: 0.26, f: 500 * p, f2: 3400 * p, q: 1.4 }); tone({ f: 220 * p, f2: 120, type: 'triangle', dur: 0.08, vol: 0.05 }); },
  hit(big) { noiseS({ dur: big ? 0.16 : 0.09, vol: 0.5, type: 'lowpass', f: 3500, f2: 500 }); tone({ f: big ? 140 : 190, f2: 40, dur: big ? 0.3 : 0.17, vol: 0.7 }); noiseS({ dur: 0.05, vol: 0.25, type: 'highpass', f: 5000, delay: 0.005 }); noiseS({ dur: 0.12, vol: 0.18, f: 900, q: 3, delay: 0.02 }); },
  clang() { [1720, 2590, 3810, 5220].forEach((f, i) => tone({ f, type: i % 2 ? 'square' : 'triangle', dur: 0.35 - i * 0.05, vol: 0.09, rev: 0.4 })); noiseS({ dur: 0.06, vol: 0.4, type: 'highpass', f: 3000 }); },
  jump() { noiseS({ dur: 0.08, vol: 0.1, f: 900, f2: 2000 }); tone({ f: 260, f2: 420, type: 'triangle', dur: 0.08, vol: 0.06 }); },
  land() { noiseS({ dur: 0.1, vol: 0.22, type: 'lowpass', f: 600, f2: 120 }); },
  step() { if (throttle('step', 90)) noiseS({ dur: 0.04, vol: 0.06, type: 'lowpass', f: 900 }); },
  dash() { noiseS({ dur: 0.25, vol: 0.3, f: 300, f2: 2600, q: 0.8 }); tone({ f: 600, f2: 1400, type: 'sine', dur: 0.15, vol: 0.05 }); },
  coin() { if (!throttle('coin', 40)) return; const p = 1 + Math.random() * 0.1; tone({ f: 1318 * p, type: 'square', dur: 0.05, vol: 0.05, lp: 4000 }); tone({ f: 1975 * p, type: 'square', dur: 0.12, vol: 0.05, delay: 0.05, lp: 4000 }); },
  hurt() { tone({ f: 220, f2: 70, type: 'sawtooth', dur: 0.3, vol: 0.25, lp: 1200 }); noiseS({ dur: 0.2, vol: 0.35, type: 'lowpass', f: 1500 }); },
  enemyHurt() { tone({ f: 160 + Math.random() * 60, f2: 90, type: 'sawtooth', dur: 0.12, vol: 0.08, lp: 900 }); },
  enemyDie() { noiseS({ dur: 0.5, vol: 0.4, type: 'lowpass', f: 1200, f2: 100, rev: 0.3 }); tone({ f: 120, f2: 30, dur: 0.5, vol: 0.5 }); },
  arrow() { noiseS({ dur: 0.18, vol: 0.18, type: 'bandpass', f: 2600, f2: 900, q: 4 }); },
  bow() { tone({ f: 110, f2: 70, type: 'triangle', dur: 0.15, vol: 0.15 }); },
  shock() { tone({ f: 70, f2: 28, dur: 0.7, vol: 0.9 }); noiseS({ dur: 0.6, vol: 0.5, type: 'lowpass', f: 900, f2: 80, rev: 0.4 }); },
  roar() { tone({ f: 95, f2: 60, type: 'sawtooth', dur: 1.3, vol: 0.35, lp: 700, rev: 0.6 }); tone({ f: 142, f2: 88, type: 'sawtooth', dur: 1.2, vol: 0.2, lp: 900 }); noiseS({ dur: 1.2, vol: 0.4, f: 400, f2: 200, q: 0.7, rev: 0.5 }); },
  buy() { [523, 659, 784, 1047, 1318].forEach((f, i) => tone({ f, type: 'triangle', dur: 0.4, vol: 0.12, delay: i * 0.06, rev: 0.6 })); },
  deny() { tone({ f: 160, type: 'square', dur: 0.12, vol: 0.08, lp: 900 }); tone({ f: 120, type: 'square', dur: 0.18, vol: 0.08, delay: 0.1, lp: 900 }); },
  crumble() { noiseS({ dur: 0.5, vol: 0.3, type: 'lowpass', f: 700, f2: 150 }); },
  checkpoint() { [392, 494, 587, 784].forEach((f, i) => tone({ f, type: 'sine', dur: 0.9, vol: 0.1, delay: i * 0.08, rev: 0.8 })); noiseS({ dur: 0.4, vol: 0.15, type: 'highpass', f: 5000, rev: 0.5 }); },
  kick() { tone({ f: 120, f2: 50, dur: 0.18, vol: 0.7 }); noiseS({ dur: 0.08, vol: 0.4, type: 'lowpass', f: 2000 }); },
  impact() { tone({ f: 90, f2: 25, dur: 0.45, vol: 1.0 }); noiseS({ dur: 0.35, vol: 0.6, type: 'lowpass', f: 2500, f2: 120, rev: 0.4 }); },
  breakPot() { noiseS({ dur: 0.2, vol: 0.35, f: 1800, q: 1.5 }); [900, 1300, 1700].forEach((f, i) => tone({ f: f + Math.random() * 200, type: 'triangle', dur: 0.08, vol: 0.06, delay: i * 0.03 })); },
  special() { noiseS({ dur: 0.6, vol: 0.4, f: 400, f2: 4000, q: 1, rev: 0.3 }); tone({ f: 330, f2: 990, type: 'sawtooth', dur: 0.4, vol: 0.08, lp: 3000, rev: 0.5 }); },
  fire() { noiseS({ dur: 0.3, vol: 0.18, type: 'lowpass', f: 1800, f2: 400 }); },
  perfect() { tone({ f: 1567, type: 'sine', dur: 0.6, vol: 0.14, rev: 0.9 }); tone({ f: 2349, type: 'sine', dur: 0.6, vol: 0.1, delay: 0.05, rev: 0.9 }); },
  gate() { noiseS({ dur: 0.9, vol: 0.35, type: 'lowpass', f: 400, f2: 120, rev: 0.3 }); tone({ f: 55, f2: 45, type: 'sawtooth', dur: 0.9, vol: 0.12, lp: 300 }); },
  heal() { [523, 784, 1047].forEach((f, i) => tone({ f, type: 'sine', dur: 0.5, vol: 0.12, delay: i * 0.08, rev: 0.7 })); },
  wall() { noiseS({ dur: 0.06, vol: 0.12, type: 'lowpass', f: 1400 }); },
  victory() { [[392, 0], [523, 0.18], [659, 0.36], [784, 0.54], [1047, 0.8]].forEach(([f, d]) => { tone({ f, type: 'triangle', dur: 1.0, vol: 0.14, delay: d, rev: 0.8 }); tone({ f: f / 2, type: 'sawtooth', dur: 1.0, vol: 0.04, delay: d, lp: 1200 }); }); },
};

// música procedural — escala "dupla harmônica" (sabor persa), percussão maqsum
const Music = {
  step: 0, next: 0, tempo: 96, mode: 'explore', timer: null, motif: null, vol: 0.3,
  scale: [0, 1, 4, 5, 7, 8, 11],
  start() {
    if (this.timer) return;
    const rnd = mulberry(4242); this.motif = [];
    let d = 4;
    for (let i = 0; i < 32; i++) {
      const play = [1, 0, 1, 1, 0, 1, 1, 0][i % 8] && rnd() < 0.82;
      d = clamp(d + Math.round((rnd() - 0.5) * 3.2), 0, 9);
      this.motif.push(play ? d : null);
    }
    this.next = AU.ac.currentTime + 0.15;
    this.timer = setInterval(() => this.sched(), 30);
  },
  setMode(m) { this.mode = m; this.tempo = m === 'boss' ? 128 : m === 'boss2' ? 140 : 96; },
  deg(d, base = 62) { const o = Math.floor(d / 7), s = this.scale[((d % 7) + 7) % 7]; return base + o * 12 + s; },
  hz(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  sched() {
    const ac = AU.ac; if (!ac || ac.state !== 'running') return;
    while (this.next < ac.currentTime + 0.15) { this.play(this.step, this.next); this.next += 60 / this.tempo / 2; this.step++; }
  },
  pluck(f, t, vol, dur = 0.45, bright = 2600) {
    const ac = AU.ac; const o1 = ac.createOscillator(), o2 = ac.createOscillator(); o1.type = 'sawtooth'; o2.type = 'triangle';
    o1.frequency.value = f; o2.frequency.value = f * 1.003;
    const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(bright, t); fl.frequency.exponentialRampToValueAtTime(300, t + dur);
    const g = ac.createGain(); envG(g, t, 0.003, vol, dur);
    o1.connect(fl); o2.connect(fl); fl.connect(g); g.connect(AU.mus); const s = ac.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(AU.rev);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  },
  drum(kind, t, v = 1) {
    const ac = AU.ac;
    if (kind === 'dum') { const o = ac.createOscillator(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); const g = ac.createGain(); envG(g, t, 0.002, 0.55 * v, 0.28); o.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + 0.35); }
    else { const s = ac.createBufferSource(); s.buffer = AU.noise; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = kind === 'tak' ? 2200 : 6500; const g = ac.createGain(); envG(g, t, 0.001, (kind === 'tak' ? 0.22 : 0.06) * v, kind === 'tak' ? 0.06 : 0.03); s.connect(f); f.connect(g); g.connect(AU.mus); s.start(t, Math.random()); s.stop(t + 0.1); }
  },
  play(s, t) {
    const m = this.mode; if (m === 'silent') return;
    const i8 = s % 8, bar = Math.floor(s / 8), boss = m.startsWith('boss');
    if (m !== 'victory') {
      if (i8 === 0 || i8 === 4 || (boss && i8 === 5)) this.drum('dum', t);
      if (i8 === 1 || i8 === 3 || i8 === 6 || (boss && i8 === 7)) this.drum('tak', t, i8 === 3 ? 0.7 : 1);
      this.drum('riq', t, 0.8); if (boss) this.drum('riq', t + 60 / this.tempo / 4, 0.5);
    }
    if (i8 === 0 && bar % 2 === 0) { this.pluck(this.hz(38), t, 0.22, 1.6, 600); this.pluck(this.hz(45), t, 0.1, 1.6, 500); }
    if (boss && i8 % 2 === 0) this.pluck(this.hz(this.deg([0, 0, 1, 0][(s >> 1) % 4], 38)), t, 0.16, 0.3, 900);
    const mi = s % 32, phrase = Math.floor(s / 32) % 4;
    const d = this.motif[mi];
    if (d !== null && (phrase !== 3 || mi < 16)) {
      const shift = [0, 0, 2, -1][phrase];
      this.pluck(this.hz(this.deg(d + shift, boss ? 62 : 62)), t, boss ? 0.11 : 0.09, 0.5, boss ? 3600 : 2600);
      if (boss && mi % 4 === 0) this.pluck(this.hz(this.deg(d + shift + 2, 74)), t, 0.04, 0.3, 4000);
    }
  },
};

// ---------------------------------------------------------------- input
const Keys = {}; const Pressed = {};
for (const ev of ['keydown', 'mousedown', 'touchstart']) addEventListener(ev, () => { if (AU.ac && AU.ac.state === 'suspended') AU.ac.resume(); });
addEventListener('keydown', (e) => {
  if (!Keys[e.code]) Pressed[e.code] = true; Keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => { Keys[e.code] = false; });
addEventListener('blur', () => { for (const k in Keys) Keys[k] = false; });
addEventListener('mousedown', (e) => { Pressed['Mouse' + e.button] = true; Keys['Mouse' + e.button] = true; });
addEventListener('mouseup', (e) => { Keys['Mouse' + e.button] = false; });
addEventListener('contextmenu', (e) => e.preventDefault());
const Mouse = { nx: 0, ny: 0, sx: -99, sy: -99, t: -1e9 };
function _mouseMv(e) { Mouse.sx = e.clientX; Mouse.sy = e.clientY; Mouse.nx = e.clientX / innerWidth * 2 - 1; Mouse.ny = -(e.clientY / innerHeight) * 2 + 1; Mouse.t = performance.now(); Mouse.moved = true; }
addEventListener('mousemove', _mouseMv); addEventListener('mousedown', _mouseMv);
const _mRay = new THREE.Raycaster(), _mV = new THREE.Vector2();
function mouseWorld(z = 0) { _mV.set(Mouse.nx, Mouse.ny); _mRay.setFromCamera(_mV, camera); const o = _mRay.ray.origin, d = _mRay.ray.direction; const t = (z - o.z) / (Math.abs(d.z) < 1e-4 ? -1e-4 : d.z); return { x: o.x + d.x * t, y: o.y + d.y * t }; }
function mouseAiming() { return !!Mouse.moved && (performance.now() - Mouse.t < 4000 || !!Keys.Mouse0); }
const Input = { mx: 0, up: false, down: false, jumpHeld: false, jumpP: false, atkP: false, atkHeld: false, swapP: false, kickP: false, dashP: false, specP: false, interP: false, pauseP: false, startP: false };
let _padPrev = [];
function pollInput() {
  const k = (...c) => c.some((x) => Keys[x]); const p = (...c) => c.some((x) => Pressed[x]);
  let mx = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0);
  Input.up = k('KeyW', 'ArrowUp'); Input.down = k('ArrowDown');
  Input.jumpHeld = k('Space', 'KeyW', 'ArrowUp'); Input.jumpP = p('Space', 'KeyW', 'ArrowUp');
  Input.atkP = p('KeyJ', 'Mouse0'); Input.atkHeld = k('KeyJ', 'Mouse0'); Input.swapP = p('KeyR', 'Tab'); Input.kickP = p('KeyK', 'Mouse2'); Input.dashP = p('KeyS');
  Input.specP = p('KeyQ', 'KeyL'); Input.interP = p('KeyE'); Input.pauseP = p('Escape', 'KeyP'); Input.startP = p('Enter', 'NumpadEnter', 'Mouse0', 'Space');
  Input.mUp = p('ArrowUp', 'KeyW'); Input.mDown = p('ArrowDown', 'KeyS'); Input.mOk = p('Enter', 'NumpadEnter', 'Space', 'KeyJ'); Input.mBack = p('Escape', 'Backspace', 'KeyP'); Input.buildP = p('KeyB', 'KeyI');
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads && pads[0];
  if (gp) {
    const b = (i) => gp.buttons[i] && gp.buttons[i].pressed, bp = (i) => b(i) && !_padPrev[i];
    const ax = gp.axes[0] || 0; if (Math.abs(ax) > 0.3) mx = Math.sign(ax); if (b(14)) mx = -1; if (b(15)) mx = 1;
    if (b(0)) Input.jumpHeld = true; if (bp(0)) { Input.jumpP = true; Input.startP = true; }
    if (bp(2)) Input.atkP = true; if (b(2)) Input.atkHeld = true; if (bp(13)) Input.swapP = true; if (bp(3)) Input.kickP = true; if (bp(1) || bp(5)) Input.dashP = true;
    if (bp(4) || bp(7)) Input.specP = true; if (bp(9)) Input.pauseP = true; if (bp(8)) Input.buildP = true; if (bp(12) || bp(3)) Input.interP = Input.interP || bp(12);
    if (bp(12)) Input.mUp = true; if (bp(13)) Input.mDown = true; if (bp(0)) Input.mOk = true; if (bp(1) || bp(9)) Input.mBack = true;
    const ay = gp.axes[1] || 0; if (Math.abs(ay) > 0.6 && !_padPrev.stick) { if (ay < 0) Input.mUp = true; else Input.mDown = true; }
    _padPrev = gp.buttons.map((x) => x.pressed); _padPrev.stick = Math.abs(ay) > 0.6;
  }
  Input.mx = mx;
}
function clearPressed() { for (const k in Pressed) delete Pressed[k]; }
