
// =====================================================================
//  MUNDO: zonas, céu, água, colisão, construção da fase e cenário
// =====================================================================
const solids = [], hazards = [], triggers = [], breakables = [], emitters = [], gates = [], animated = [], checkpoints = [], crumbles = [], staticCoins = [];
let world = new THREE.Group(); scene.add(world);

const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.3); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xffffff, 2.2);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
Object.assign(sunL.shadow.camera, { left: -34, right: 34, top: 22, bottom: -22, near: 1, far: 100 });
sunL.shadow.bias = -0.0008; sunL.shadow.normalBias = 0.04;
scene.add(sunL); scene.add(sunL.target);
scene.fog = new THREE.Fog(0x000000, 30, 160);

// ---------------------------------------------------------------- paletas por zona
const ZONES = [
  { x: -999, a: 'Capítulo I', name: 'Porto em Chamas', skyTop: '#2a0818', skyMid: '#a02a2a', skyHor: '#ffa050', c1: '#4a0e1c', c2: '#b83a2c', sun: '#ffe6a0', sunAmt: 1, sunX: 0.6, sunY: 0.32, fog: '#b04838', fogN: 40, fogF: 190, hs: '#ffb898', hg: '#3a1838', hi: 1.25, dl: '#ffd4a8', di: 2.5, ink: '#160610', amb: 0 },
  { x: 206, a: 'Capítulo II', name: 'Muralhas de Arenito', skyTop: '#3a1a10', skyMid: '#b86a32', skyHor: '#ffd08a', c1: '#7a3418', c2: '#e0904a', sun: '#fff0c0', sunAmt: 0, sunX: 0.4, sunY: 0.6, fog: '#c88a50', fogN: 30, fogF: 160, hs: '#ffe4b8', hg: '#5a2a30', hi: 1.35, dl: '#fff0d0', di: 2.2, ink: '#1a0a08', amb: 1 },
  { x: 407, a: 'Refúgio', name: 'Bazar do Crepúsculo', skyTop: '#1a2410', skyMid: '#7a8a28', skyHor: '#f0e080', c1: '#2a3a12', c2: '#9aa838', sun: '#fffad0', sunAmt: 0.8, sunX: 0.72, sunY: 0.44, fog: '#8a9a48', fogN: 30, fogF: 160, hs: '#f4f4b0', hg: '#2a3a28', hi: 1.3, dl: '#fff8c8', di: 2.0, ink: '#0e1206', amb: 2 },
  { x: 482, a: 'Capítulo III', name: 'Cisterna Sombria', skyTop: '#06061a', skyMid: '#24246a', skyHor: '#6a68c0', c1: '#14143a', c2: '#3c3c8a', sun: '#c0d0ff', sunAmt: 0, sunX: 0.5, sunY: 0.6, fog: '#34327a', fogN: 26, fogF: 130, hs: '#a4a8ff', hg: '#1a0c30', hi: 1.45, dl: '#c8d0ff', di: 1.7, ink: '#06041a', amb: 3 },
  { x: 660, a: 'Capítulo IV', name: 'Pátio do General', skyTop: '#160208', skyMid: '#8a1018', skyHor: '#e03a2a', c1: '#3a0410', c2: '#a8182a', sun: '#ffd0b0', sunAmt: 0.45, sunX: 0.28, sunY: 0.58, fog: '#6a2050', fogN: 34, fogF: 170, hs: '#ffb8c8', hg: '#2a0830', hi: 1.3, dl: '#ffd6c8', di: 2.1, ink: '#14020a', amb: 0 },
];
const ZKC = ['skyTop', 'skyMid', 'skyHor', 'c1', 'c2', 'sun', 'fog', 'hs', 'hg', 'dl', 'ink'];
const ZKN = ['sunAmt', 'sunX', 'sunY', 'fogN', 'fogF', 'hi', 'di'];
function setZones(list) { ZONES.length = 0; for (const z of list) { ZKC.forEach((k) => (z['_' + k] = new THREE.Color(z[k]))); if (z.ambC) z._ambC = new THREE.Color(z.ambC); ZONES.push(z); } }
setZones(ZONES.slice());
const ZC = {}; ZKC.forEach((k) => (ZC[k] = new THREE.Color()));
function blendZones(x) {
  ZKC.forEach((k) => ZC[k].copy(ZONES[0]['_' + k])); ZKN.forEach((k) => (ZC[k] = ZONES[0][k]));
  for (let i = 1; i < ZONES.length; i++) {
    const z = ZONES[i], t = sstep(z.x - 14, z.x + 6, x); if (t <= 0) break;
    ZKC.forEach((k) => ZC[k].lerp(z['_' + k], t)); ZKN.forEach((k) => (ZC[k] = lerp(ZC[k], z[k], t)));
  }
}
function zoneIndex(x) { let i = 0; for (let k = 1; k < ZONES.length; k++) if (x >= ZONES[k].x) i = k; return i; }

// ---------------------------------------------------------------- céu em cel-shading
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunAmt: { value: 1 }, sunPos: { value: new THREE.Vector2(0.6, 0.3) }, time: { value: 0 }, camx: { value: 0 }, camy: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform vec3 top,mid,hor,c1,c2,sunCol; uniform float sunAmt,time,camx,camy; uniform vec2 sunPos; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
    void main(){
      vec2 uv=vUv; float y=uv.y;
      vec3 col=mix(hor, mid, smoothstep(0.18,0.52,y)); col=mix(col, top, smoothstep(0.52,0.95,y));
      vec2 sp=(uv-sunPos)*vec2(1.9,1.); float sd=length(sp);
      col += sunCol*sunAmt*0.5*exp(-sd*4.5);
      col = mix(col, sunCol, sunAmt*(1.-smoothstep(0.055,0.06,sd)));
      vec2 cp=vec2(uv.x*3.0 + camx*0.003 + time*0.006, y*5.0 - camy*0.004);
      float n=fbm(cp) + (0.42-abs(y-0.6))*0.5;
      float w=fwidth(n)*1.2+0.002;
      float a1=smoothstep(0.55-w,0.55+w,n), a2=smoothstep(0.64-w,0.64+w,n), a3=smoothstep(0.74-w,0.74+w,n);
      vec3 cc=mix(c2, mix(c2,c1,0.6), a2); cc=mix(cc, c1, a3);
      float rim = a1 - smoothstep(0.565-w,0.565+w,n);
      col=mix(col, cc, a1);
      col=mix(col, c1*0.35, rim*0.85);
      float far=fbm(vec2(uv.x*7.+camx*0.0012+time*0.003, y*16.));
      col=mix(col, mix(hor,c2,0.5), smoothstep(0.62,0.64,far)*smoothstep(0.42,0.2,y)*0.6);
      gl_FragColor=vec4(col,1.);
    }`,
  depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.PlaneGeometry(620, 330), skyMat);
sky.layers.set(LAYER_BG); sky.renderOrder = -100; sky.frustumCulled = false; scene.add(sky);

function applyZone(px, t) {
  blendZones(px);
  const u = skyMat.uniforms;
  u.top.value.copy(ZC.skyTop); u.mid.value.copy(ZC.skyMid); u.hor.value.copy(ZC.skyHor); u.c1.value.copy(ZC.c1); u.c2.value.copy(ZC.c2);
  u.sunCol.value.copy(ZC.sun); u.sunAmt.value = ZC.sunAmt; u.sunPos.value.set(ZC.sunX, ZC.sunY); u.time.value = t;
  u.camx.value = camera.position.x; u.camy.value = camera.position.y;
  sky.position.set(camera.position.x, camera.position.y + 10, -280);
  scene.fog.color.copy(ZC.fog); scene.fog.near = ZC.fogN; scene.fog.far = ZC.fogF;
  hemi.color.copy(ZC.hs); hemi.groundColor.copy(ZC.hg); hemi.intensity = ZC.hi;
  sunL.color.copy(ZC.dl); sunL.intensity = ZC.di;
  postMat.uniforms.ink.value.copy(ZC.ink);
}

// ---------------------------------------------------------------- água tóxica (porto)
const WATER_NOISE = `
  float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }`;
const waterMat = (c = {}) => new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, camX: { value: 0 }, hi: { value: new THREE.Color(c.hi || '#f0d0ff') }, mid: { value: new THREE.Color(c.mid || '#8a44c8') }, deep: { value: new THREE.Color(c.deep || '#1c0838') }, sky: { value: new THREE.Color(c.sky || '#ff9a5a') }, glint: { value: c.glint ?? 1 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `
    uniform float time, camX, glint; uniform vec3 hi, mid, deep, sky; varying vec3 vW;
    ${WATER_NOISE}
    void main(){
      // 0 = perto da câmera, 1 = fundo
      float z = clamp((16.-vW.z)/72., 0., 1.);
      vec2 p = vW.xz;
      // deformação orgânica (nada de faixas retas)
      vec2 q = p*vec2(0.16, 0.3) + vec2(time*0.04, -time*0.1);
      float n = wn(q*2.) * 0.6 + wn(q*5.3 + 7.) * 0.4;
      vec3 col = mix(mix(mid, deep, 0.5), mix(mid, deep, 0.25), smoothstep(0.02, 0.4, z));
      // ondas em sequência vindo do fundo para a frente
      float wob = sin(vW.x*0.45 + time*0.6)*1.1 + sin(vW.x*1.3 - time*0.9)*0.35 + n*2.6;
      float ph = vW.z*0.55 - time*1.7 + wob;
      float band = sin(ph);
      float w = fwidth(ph)*0.9 + 0.02;
      float brk = smoothstep(0.32, 0.62, wn(p*vec2(0.35, 0.9) + vec2(time*0.15, 0.)));   // cristas quebradas
      float crest = smoothstep(0.82-w, 0.86+w, band) * brk;
      float trough = smoothstep(-0.7+w, -0.75-w, band);
      col = mix(col, mix(mid, deep, 0.62), trough*0.5);
      col = mix(col, hi, crest*0.62);
      float foam = (smoothstep(0.55-w, 0.6, sin(ph+0.9)) - smoothstep(0.6, 0.66+w, sin(ph+0.9))) * brk;
      col = mix(col, hi, foam*0.32);
      // rede de cáusticas suave perto da câmera
      float cn = wn(p*1.7 + vec2(time*0.35, time*0.2)) + wn(p*1.7*1.37 - vec2(time*0.27, time*0.31));
      float caus = smoothstep(0.94, 0.99, 1. - abs(cn - 1.)) * (1. - z) * 0.07;
      col += hi * caus;
      // reflexo do céu ao longe e brilho do pôr do sol na direção da câmera
      col = mix(col, mix(col, sky, 0.55), smoothstep(0.25, 1., z) * 0.55);
      float col0 = exp(-pow((vW.x - camX - 6.) / (2.5 + z*14.), 2.));
      float sp = wn(vec2(vW.x*2.2, vW.z*5.5 - time*2.4)) * wn(vec2(vW.x*4.1 + time, vW.z*9.));
      col = mix(col, vec3(1., .93, .8), smoothstep(0.6, 0.66, sp) * col0 * glint * 0.8);
      col += sky * col0 * glint * 0.08;
      gl_FragColor = vec4(col, 1.);
    }`,
});
// espuma: anéis em volta de estacas e faixas junto às paredes
const foamMat = (strip) => new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, col: { value: new THREE.Color('#f4e2ff') } }, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float time; uniform vec3 col; varying vec2 vU; varying vec3 vW; ${WATER_NOISE}
    void main(){
      float d = ${strip ? 'vU.y' : 'length(vU-0.5)*2.'};
      float n = wn(vW.xz*3.2 + vec2(time*0.6, -time*0.4)) * 0.65 + wn(vW.xz*7.5 - time*0.8) * 0.35;
      float pulse = 0.5 + 0.5*sin(time*2.2 - d*6. + vW.x);
      float edge = ${strip ? '1. - smoothstep(0.0, 1., d)' : 'smoothstep(0.22, 0.34, d) * (1. - smoothstep(0.55 + pulse*0.25, 0.95, d))'};
      float a = edge * smoothstep(0.38, 0.62, n + pulse*0.18);
      gl_FragColor = vec4(col, a * 0.6);
    }`,
});
const foamMats = [];
function foamRing(x, z, y, r = 0.7) {
  const m = foamMat(false); foamMats.push(m);
  const f = new THREE.Mesh(GEO.plane, m); f.rotation.x = -Math.PI / 2; f.scale.set(r * 2, r * 2, 1); f.position.set(x, y + 0.02, z); f.layers.set(LAYER_FX); world.add(f); return f;
}
function foamStrip(x0, x1, z, y, wd = 0.9) {
  const m = foamMat(true); foamMats.push(m);
  const geo = new THREE.PlaneGeometry(x1 - x0, wd); const f = new THREE.Mesh(geo, m); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y + 0.02, z + wd / 2); f.layers.set(LAYER_FX); world.add(f);
  // uv.y = 0 junto à parede → 1 longe dela (PlaneGeometry: v cresce para +y local = -z mundo após rotação)
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); uv.needsUpdate = true; return f;
}
const waterMats = [];
function addWater(x0, x1, y, c, zNear = 16, depth = 74) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const m = waterMat(c); waterMats.push(m);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(w, depth, 1, 1), m); t.rotation.x = -Math.PI / 2; t.position.set(cx, y, zNear - depth / 2); t.layers.set(LAYER_BG); t.layers.enable(LAYER_SOLID); world.add(t); // também no passe de normais: esconde o contorno do que está submerso
  return t;
}

// ---------------------------------------------------------------- colisão
function moveBody(b, dt) {
  b.hitWall = 0; b.onGround = false; b.ground = null; b.bonk = false;
  const px = b.x; b.x += b.vx * dt;
  const ya = b.y + 0.03, yb = b.y + b.h - 0.03, hw = b.w / 2;
  for (const s of solids) {
    if (!s.active || s.oneway) continue;
    if (yb <= s.y0 || ya >= s.y1) continue;
    if (b.x + hw <= s.x0 || b.x - hw >= s.x1) continue;
    let left;
    if (px + hw <= s.x0 + 0.02) left = true; else if (px - hw >= s.x1 - 0.02) left = false; else left = b.x < (s.x0 + s.x1) / 2;
    if (left) { b.x = s.x0 - hw - 0.001; b.hitWall = 1; if (b.vx > 0) b.vxHit = b.vx, b.vx = 0; }
    else { b.x = s.x1 + hw + 0.001; b.hitWall = -1; if (b.vx < 0) b.vxHit = b.vx, b.vx = 0; }
  }
  const py = b.y; b.y += b.vy * dt;
  const l = b.x - hw + 0.03, r = b.x + hw - 0.03;
  for (const s of solids) {
    if (!s.active) continue;
    if (r <= s.x0 || l >= s.x1) continue;
    if (b.vy <= 0) {
      if (py >= s.y1 - 0.06 && b.y < s.y1) {
        if (s.oneway && (b.dropT > 0)) continue;
        b.y = s.y1; b.vy = 0; b.onGround = true; b.ground = s;
      } else if (!s.oneway && b.y < s.y1 && b.y + b.h > s.y0 && py < s.y1 - 0.06) {
        // dentro (ex.: plataforma reapareceu) — empurra para cima se raso
        if (s.y1 - b.y < 0.5) { b.y = s.y1; b.vy = 0; b.onGround = true; b.ground = s; }
      }
    } else if (!s.oneway) {
      if (py + b.h <= s.y0 + 0.06 && b.y + b.h > s.y0) { b.y = s.y0 - b.h; b.vy = 0; b.bonk = true; }
    }
  }
}
// bordas de plataformas vizinhas na mesma altura não podem se sobrepor (evita piscar)
function trimCaps() {
  const cs = solids.filter((q) => q.cap);
  for (const a of cs) for (const b of cs) if (a !== b && Math.abs(a.x1 - b.x0) < 0.02 && Math.abs(a.y1 - b.y1) < 0.05) { a.trimR = true; b.trimL = true; }
  for (const a of cs) {
    if (!a.trimL && !a.trimR) continue;
    const eL = a.trimL ? 0 : 0.15, eR = a.trimR ? 0 : 0.15, w = a.x1 - a.x0 + eL + eR;
    a.cap.geometry.dispose(); a.cap.geometry = boxGeoUV(w, 0.34, a.capD + 0.35, 2.2);
    a.cap.position.x = (a.x0 - eL + a.x1 + eR) / 2 - (a.cap.parent ? a.cap.parent.position.x : 0); a.cap.position.y = a.y1 - 0.17;
  }
}
function hasGround(x, y) {
  for (const s of solids) if (s.active && x > s.x0 + 0.05 && x < s.x1 - 0.05 && y <= s.y1 + 0.1 && y >= s.y1 - 0.6) return true;
  return false;
}
function wallAt(b, dir) {
  const x = dir > 0 ? b.x + b.w / 2 + 0.08 : b.x - b.w / 2 - 0.08;
  for (const s of solids) if (s.active && !s.oneway && x > s.x0 && x < s.x1 && b.y + 0.5 < s.y1 && b.y + b.h - 0.4 > s.y0) return s;
  return null;
}
function ledgeAt(b, dir) {
  const x = dir > 0 ? b.x + b.w / 2 + 0.12 : b.x - b.w / 2 - 0.12;
  for (const s of solids) {
    if (!s.active || s.oneway || s.temp || s.mover || !(x > s.x0 - 0.3 && x < s.x1 + 0.3)) continue;
    const face = dir > 0 ? s.x0 : s.x1; if (Math.abs(face - x) > 0.45) continue;
    if (s.y1 < b.y + 0.9 || s.y1 > b.y + 2.75) continue;
    const tx = face + dir * 0.55, ty = s.y1;
    if (solids.some((o) => o !== s && o.active && !o.oneway && tx + 0.33 > o.x0 && tx - 0.33 < o.x1 && ty + 1.7 > o.y0 && ty + 0.05 < o.y1)) continue;
    return { s, face, tx, ty };
  }
  return null;
}
function rectHit(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }
function bodyRect(b) { return { x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y, y1: b.y + b.h }; }
function insideSolid(x, y) { for (const s of solids) if (s.active && !s.oneway && x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) return true; return false; }

// ---------------------------------------------------------------- materiais da fase
const MAT = {};
function initMaterials() {
  const T = {
    quay: texBricks({ base: '#8c7898', line: '#1e0e1c', rows: 4, cols: 2, seed: 11 }),
    sand: texBricks({ base: '#d89858', line: '#45200e', rows: 5, cols: 3, seed: 22 }),
    sandC: texBricks({ base: '#d49460', line: '#45200e', rows: 3, cols: 2, seed: 23, cracks: 1 }),
    bazar: texBricks({ base: '#c8a468', line: '#3a2410', rows: 6, cols: 3, seed: 24 }),
    dark: texBricks({ base: '#4c4a8c', line: '#0a0820', rows: 4, cols: 2, seed: 33 }),
    purple: texBricks({ base: '#8464b4', line: '#1a0c2a', rows: 4, cols: 2, seed: 44 }),
    wave: texWave('#d49a5c', '#4a220e', 55), waveDark: texWave('#3a3872', '#0a0820', 56), wavePurple: texWave('#7a5aa8', '#1a0c2a', 57),
    crate: texCrate(),
    hull: canvasTex(256, 256, (g, W, H) => { const rnd = mulberry(5); g.fillStyle = '#5a3448'; g.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { g.fillStyle = shade('#5a3448', (rnd() - 0.5) * 0.08); g.fillRect(0, i * 32 + 2, W, 28); } g.strokeStyle = '#1a0812'; for (let i = 0; i <= 8; i++) inkStroke(g, [[0, i * 32], [W, i * 32]], 3, rnd); for (let i = 0; i < 12; i++) { const x = rnd() * W, y = Math.floor(rnd() * 8) * 32; inkStroke(g, [[x, y], [x, y + 32]], 2.5, rnd); } }),
  };
  T.hull.repeat.set(1 / 6, 1 / 6);
  MAT.quay = toon('#ffffff', { map: T.quay }); MAT.quayTop = toon('#c4b0c8');
  MAT.sand = toon('#ffffff', { map: T.sand }); MAT.sandTop = toon('#f6cc94'); MAT.sandC = toon('#ffffff', { map: T.sandC });
  MAT.bazar = toon('#ffffff', { map: T.bazar }); MAT.bazarTop = toon('#ecd096');
  MAT.dark = toon('#ffffff', { map: T.dark }); MAT.darkTop = toon('#7c7ac4');
  MAT.purple = toon('#ffffff', { map: T.purple }); MAT.purpleTop = toon('#b49cdc');
  MAT.quayCap = toon('#f4e8f6', { map: T.quay }); MAT.sandCap = toon('#fff0d8', { map: T.sand }); MAT.bazarCap = toon('#fff4dc', { map: T.bazar }); MAT.darkCap = toon('#c8c8ff', { map: T.dark }); MAT.purpleCap = toon('#f0e4ff', { map: T.purple });
  MAT.wave = toon('#ffffff', { map: T.wave }); MAT.waveDark = toon('#ffffff', { map: T.waveDark }); MAT.wavePurple = toon('#ffffff', { map: T.wavePurple });
  MAT.crate = toon('#ffffff', { map: T.crate });
  MAT.inst = toon('#ffffff'); MAT.instFar = toon('#ffffff');
  MAT.wood = toon('#6a3a26'); MAT.woodDark = toon('#3a2018'); MAT.rope = toon('#caa472'); MAT.metal = toon('#8a8a9a'); MAT.iron = toon('#3a3442');
  MAT.gold = toon('#f0b838', { emissive: '#4a2a00' }); MAT.bone = toon('#efe6d6'); MAT.teal = toon('#5ab8c8');
  MAT.hull = toon('#ffffff', { map: T.hull }); MAT.hullTrim = toon('#9a6a7a'); MAT.hullDark = toon('#2e1626');
  MAT.sail = toon('#7a2430', { side: THREE.DoubleSide });
  MAT.clothR = toon('#ffffff', { map: texCloth('#b8282a', '#e8c050', '#3a1a5a', 1), side: THREE.DoubleSide });
  MAT.clothB = toon('#ffffff', { map: texCloth('#2a4a8a', '#e0d0a0', '#c03030', 2), side: THREE.DoubleSide });
  MAT.clothG = toon('#ffffff', { map: texCloth('#3a6a3a', '#e8d080', '#8a2020', 3), side: THREE.DoubleSide });
  MAT.clothP = toon('#ffffff', { map: texCloth('#5a2a7a', '#e0b050', '#2a8a8a', 4), side: THREE.DoubleSide });
  MAT.spike = toon('#ffffff', { vertexColors: true });
  MAT.statue = toon('#a890d4'); MAT.statueD = toon('#7a62a8');
  MAT.window = new THREE.MeshBasicMaterial({ color: '#ffd890', fog: true });
  MAT.windowG = new THREE.MeshBasicMaterial({ color: '#f4f0a0', fog: true });
  MAT.shaft = new THREE.MeshBasicMaterial({ map: TX.shaft, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  MAT.fg = toon('#1a0c16');
}

// ---------------------------------------------------------------- sólidos
const BOXSTY = { quay: 1, sand: 1, sandC: 1, bazar: 1, dark: 1, purple: 1 };
// plataformas de madeira: depois que a fase inteira foi montada, cada uma ganha estacas finas até o chão logo abaixo
let LEDGE_Q = [];
function finalizeLedges() {
  for (const L of LEDGE_Q) {
    const { x0, x1, y1 } = L, cx = (x0 + x1) / 2;
    for (const bx of [x0 + 0.55, x1 - 0.55]) {
      let fy = -40; for (const q of solids) if (q !== L && q.active !== false && !q.temp && q.style !== 'none' && q.x0 <= bx && q.x1 >= bx && q.y1 <= y1 - 0.5) fy = Math.max(fy, q.y1);
      if (fy < y1 - 40) fy = y1 - 40;
      const top = y1 - 0.3, inw = bx < cx ? 1 : -1;
      for (const bz of [-1.35]) {
        beam(world, [bx, top, bz], [bx, fy, bz], 0.08, MAT.woodDark);                                   // estaca fina
        beam(world, [bx, top - Math.min(1.4, (top - fy) * 0.5), bz], [bx + inw * 0.9, top, bz], 0.05, MAT.woodDark);   // mão-francesa
        if (fy > -40) { const f = part(world, GEO.box, MAT.woodDark, [bx, fy + 0.08, bz], [0.32, 0.16, 0.32]); f.castShadow = false; }
      }
      beam(world, [bx, top, -1.35], [bx, top, 0.6], 0.06, MAT.woodDark);   // travessa sob as tábuas
    }
  }
  LEDGE_Q = [];
}
// constrói um trecho deslocado em x: tudo que for adicionado ao "world" vai para um grupo com offset,
// e as listas de jogo (sólidos, perigos, potes, moedas...) recebem o mesmo deslocamento
function withOffset(dx, fn, dz = 0) {
  flushInstances(world);
  const real = world, g = new THREE.Group(); g.position.set(dx, 0, dz); real.add(g); world = g;
  const L = [solids, hazards, breakables, emitters, gates, checkpoints, staticCoins, triggers, BANNER_Q].map((a) => a.length);
  let out; try { out = fn(); } finally { flushInstances(g); world = real; }
  const sh = (a, n, f) => { for (let i = n; i < a.length; i++) f(a[i]); };
  sh(solids, L[0], (q) => { q.x0 += dx; q.x1 += dx; });
  sh(hazards, L[1], (h) => { h.x0 += dx; h.x1 += dx; if (h.cx !== undefined) h.cx += dx; });
  sh(breakables, L[2], (b) => { b.x += dx; });
  sh(emitters, L[3], (e) => { e.x += dx; if (e.z !== undefined) e.z += dz; });
  sh(gates, L[4], (q) => { q.x += dx; });
  sh(checkpoints, L[5], (c) => { c.x += dx; });
  sh(staticCoins, L[6], (c) => { c.x += dx; });
  sh(triggers, L[7], (t) => { if (t.x0 !== undefined) { t.x0 += dx; t.x1 += dx; } if (t.x !== undefined) t.x += dx; });
  sh(BANNER_Q, L[8], (b) => { b.x += dx; });
  return out;
}
function addSolid(x0, y0, x1, y1, style, opt = {}) {
  const s = { x0, y0, x1, y1, oneway: !!opt.oneway, active: true, style, mesh: null };
  solids.push(s);
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = opt.depth || 5;
  if (BOXSTY[style]) {
    const m = new THREE.Mesh(boxGeoUV(w, h - 0.06, d, 4), MAT[style]); m.position.set(cx, cy - 0.03, 0); m.receiveShadow = true; m.castShadow = true; world.add(m); s.mesh = m;
    const topM = MAT[style + 'Top'] || MAT.sandTop;
    const cap = new THREE.Mesh(boxGeoUV(w + 0.3, 0.34, d + 0.35, 2.2), MAT[style + 'Cap'] || topM); cap.position.set(cx, y1 - 0.17 - (solids.length % 3) * 0.008, 0); s.cap = cap; s.capD = d; s.capMat = MAT[style + 'Cap'] || topM; cap.castShadow = cap.receiveShadow = true; world.add(cap);
    // lascas/pedrinhas quebrando a silhueta
    const nR = Math.floor(w / 2.2);
    for (let i = 0; i < nR; i++) {
      const rx = x0 + rr(0.3, w - 0.3), sc = rr(0.12, 0.32);
      inst('rubble_' + style, GEO.rock, MAT.inst, [rx, y1 + sc * 0.4, rr(-2.4, -1.2)], [rr(0, 3), rr(0, 3), rr(0, 3)], [sc * 1.3, sc, sc], shade(topM.color.getHexString ? '#' + topM.color.getHexString() : '#999', -0.05));
    }
    if (h > 3 && opt.chips !== false) for (let i = 0; i < Math.floor(w / 3); i++) {
      inst('chip_' + style, GEO.box, MAT.inst, [x0 + rr(0.5, w - 0.5), y1 - rr(0.5, 1.6), d / 2 + 0.05], [0, 0, rr(-0.3, 0.3)], [rr(0.4, 1.1), rr(0.2, 0.5), 0.2], '#' + (MAT[style].map ? topM.color.clone().lerp(new THREE.Color('#ffffff'), 0.15) : MAT[style].color.clone()).multiplyScalar(0.72).getHexString());
    }
  } else if (style === 'dock' || style === 'bridge') buildPlanks(s, style === 'bridge');
  else if (style === 'ledge') {
    const b = new THREE.Mesh(GEO.box, MAT.wood); b.scale.set(w, 0.28, 2.4); b.position.set(cx, y1 - 0.18, -0.4); b.castShadow = b.receiveShadow = true; world.add(b);
    for (let i = 0; i <= Math.floor(w / 0.42); i++) inst('ledgeplank', GEO.box, MAT.inst, [x0 + 0.21 + i * 0.42, y1 - 0.05, -0.4], [0, 0, rr(-0.03, 0.03)], [0.38, 0.1, 2.5], rpick(['#8a4a2c', '#7a3e24', '#9a5634']));
    if (opt.posts !== undefined) {
      // sem parede atrás: estacas descendo até o chão, com travessas em X
      for (const bx of [x0 + 0.45, x1 - 0.45]) for (const bz of [-1.3, 0.5]) beam(world, [bx, y1 - 0.25, bz], [bx + (bx < cx ? -0.15 : 0.15), opt.posts, bz], 0.13, MAT.woodDark);
      for (const bz of [-1.3, 0.5]) { beam(world, [x0 + 0.45, y1 - 0.4, bz], [x1 - 0.45, Math.max(opt.posts, y1 - 2.6), bz], 0.07, MAT.woodDark); beam(world, [x1 - 0.45, y1 - 0.4, bz], [x0 + 0.45, Math.max(opt.posts, y1 - 2.6), bz], 0.07, MAT.woodDark); }
    } else LEDGE_Q.push(s);   // suportes até o chão são montados no fim da fase (finalizeLedges)
  } else if (style === 'block' || style === 'crumble') {
    const g = new THREE.Group(); g.position.set(cx, cy, 0); world.add(g); s.mesh = g;
    const m = new THREE.Mesh(boxGeoUV(w, h - 0.3, 3.6, 2), style === 'crumble' ? MAT.sandC : MAT.sand); m.position.y = -0.15; m.castShadow = m.receiveShadow = true; g.add(m);
    const n = Math.max(2, Math.round(w / 1.1));
    for (let i = 0; i < n; i++) { const sw = w / n; const sl = new THREE.Mesh(GEO.box, MAT.sandTop); sl.scale.set(sw - 0.04, 0.32 + rr(0, 0.12), 3.8 + rr(-0.2, 0.2)); sl.position.set(-w / 2 + sw * (i + 0.5), h / 2 - sl.scale.y / 2 - rr(0, 0.03), rr(-0.1, 0.1)); sl.rotation.z = rr(-0.04, 0.04); sl.castShadow = sl.receiveShadow = true; g.add(sl); }
    if (style === 'crumble') { s.crumble = { state: 'idle', t: 0, vy: 0, base: g.position.clone() }; crumbles.push(s); }
  } else if (style === 'slab') {
    // laje de pedra encaixada (blocos irregulares no topo, juntas na frente, base quebrada), com correntes
    const g = new THREE.Group(); g.position.set(cx, cy, 0); world.add(g); s.mesh = g; const D = 3.0;
    const face = toonC(opt.c1 || '#8a7a68'), dk = toonC(opt.c3 || '#4a3e34');
    const base = new THREE.Mesh(GEO.box, face); base.scale.set(w - 0.1, h - 0.25, D); base.position.y = -0.12; base.castShadow = base.receiveShadow = true; g.add(base);
    let x = -w / 2;
    while (x < w / 2 - 0.05) {
      const tw = Math.min(w / 2 - x, rr(0.7, 1.5)), th = rr(0.36, 0.62), lift = rr(-0.05, 0.16);
      const t = new THREE.Mesh(GEO.box, toonC(shade(opt.c2 || '#c8b8a0', rr(-0.06, 0.05)))); t.scale.set(tw - 0.05, th, D + rr(-0.1, 0.35)); t.position.set(x + tw / 2, h / 2 - th / 2 + lift, rr(-0.05, 0.3)); t.rotation.z = rr(-0.025, 0.025); t.castShadow = t.receiveShadow = true; g.add(t);
      if (R() < 0.45) { const c = new THREE.Mesh(GEO.box, toonC(shade(opt.c2 || '#c8b8a0', -0.1))); c.scale.set(tw * rr(0.3, 0.55), th * 0.5, D * 0.4); c.position.set(x + tw * rr(0.3, 0.7), h / 2 + lift + th * 0.1, rr(-0.8, 0.8)); g.add(c); }
      const seam = new THREE.Mesh(GEO.box, dk); seam.scale.set(0.05, h - 0.5, 0.03); seam.position.set(x + tw, -0.25, D / 2 + 0.01); if (x + tw < w / 2 - 0.1) g.add(seam);
      x += tw;
    }
    for (let k = 0; k < Math.round(w / 1.2); k++) { const bw = rr(0.5, 1.2), bh = rr(0.15, 0.45), b = new THREE.Mesh(GEO.box, dk); b.scale.set(bw, bh, D * rr(0.5, 0.9)); b.position.set(-w / 2 + rr(0.3, w - 0.3), -h / 2 - bh / 2 + 0.08, rr(-0.4, 0.4)); g.add(b); }
    const rune = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#6af0ff', fog: false })); rune.scale.set(w * 0.7, 0.05, 0.02); rune.position.set(0, -0.12, D / 2 + 0.02); rune.layers.set(LAYER_FX); g.add(rune);
    if (opt.chains) for (const ex of [x0 + 0.5, x1 - 0.5]) for (let yy = y1 - 0.1, i = 0; yy < opt.chains; yy += 0.34, i++) inst('slabChain', GEO.chain, MAT.inst, [ex, yy, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.16, '#2a2440');
  } else if (style === 'crate') {
    const m = new THREE.Mesh(boxGeoUV(w, h, 1.5, 1.4), MAT.crate); m.position.set(cx, cy, 0); m.rotation.y = rr(-0.08, 0.08); m.castShadow = m.receiveShadow = true; world.add(m); s.mesh = m;
  }
  return s;
}
function buildPlanks(s, bridge) {
  const { x0, x1, y1 } = s; const depth = bridge ? 2.6 : 4.6; const step = bridge ? 0.42 : 0.36;
  const cols = bridge ? ['#7a4a2e', '#6a3e26', '#8a5634', '#5e3420'] : ['#8a3226', '#9c4030', '#7a2a22', '#a84a36', '#6e2820', '#93402a'];
  for (let x = x0 + step / 2; x < x1; x += step) {
    inst(bridge ? 'bplank' : 'dplank', GEO.box, MAT.inst, [x, y1 - 0.1 + rr(-0.03, 0.01), rr(-0.12, 0.12)], [rr(-0.03, 0.03), rr(-0.06, 0.06), rr(-0.05, 0.05)], [step * (bridge ? 0.78 : 0.9), 0.17, depth + rr(-0.3, 0.2)], rpick(cols));
  }
  if (!bridge) {
    for (const z of [-2.0, 2.0]) inst('stringer', GEO.box, MAT.inst, [(x0 + x1) / 2, y1 - 0.32, z], null, [x1 - x0, 0.28, 0.3], '#3a1e16');
    const nP = Math.max(1, Math.ceil((x1 - x0 - 0.8) / 3.2)), postXs = []; for (let i = 0; i <= nP; i++) postXs.push(x0 + 0.4 + i * (x1 - x0 - 0.8) / nP);   // estacas nas duas pontas, sempre
    for (const x of postXs) for (const z of [-2.1, 2.1]) {
      const pl = y1 + 2.05; inst('post', GEO.cyl6, MAT.inst, [x, y1 - pl / 2, z], [rr(-0.03, 0.03), 0, rr(-0.03, 0.03)], [0.17, pl, 0.17], '#4a2a1e');
      inst('postWet', GEO.cyl6, MAT.inst, [x, -1.62, z], null, [0.185, 0.5, 0.185], '#24301e');
      if (z > 0) foamRing(x, z, -1.9, 0.55);
      inst('postTie', GEO.tie, MAT.inst, [x, y1 - 0.6, z], [Math.PI / 2, 0, 0], [0.22, 0.22, 0.22], '#caa472');
    }
    for (let i = 0; i < postXs.length - 1; i++) { const x = postXs[i], gap = postXs[i + 1] - x; inst('brace', GEO.box, MAT.inst, [x + gap / 2, y1 - 1.0, 2.15], [0, 0, 0.36], [gap + 0.15, 0.16, 0.14], '#3a1e16'); }
    if (0) inst('brace', GEO.box, MAT.inst, [x + 1.6, y1 - 1.0, 2.15], [0, 0, 0.36], [3.35, 0.16, 0.14], '#3a1e16');
  } else {
    const n = Math.ceil((x1 - x0) / 0.8);
    for (const z of [-1.35, 1.35]) {
      const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + t * (x1 - x0), y1 + 1.05 - Math.sin(t * Math.PI) * 0.45, z]); }
      for (let i = 0; i < n; i++) beam(world, pts[i], pts[i + 1], 0.04, MAT.rope);
      for (let i = 0; i <= n; i += 2) beam(world, pts[i], [pts[i][0], y1, z], 0.025, MAT.rope);
      for (const e of [0, n]) beam(world, [pts[e][0], y1 - 0.4, z], [pts[e][0], y1 + 1.5, z], 0.12, MAT.woodDark);
    }
    for (const z of [-1.3, 1.3]) inst('bstring', GEO.box, MAT.inst, [(x0 + x1) / 2, y1 - 0.25, z], null, [x1 - x0, 0.12, 0.12], '#3a2418');
  }
}

// ---------------------------------------------------------------- espinhos
const _spikeGeos = {};
function getSpikeGeo(kind = 'spike') {
  if (_spikeGeos[kind]) return _spikeGeos[kind];
  const g = new THREE.ConeGeometry(0.26, 1.5, 6, 6); g.translate(0, 0.75, 0);
  const pos = g.attributes.position, col = [];
  const thorn = kind === 'thorn';
  const white = new THREE.Color(thorn ? '#3a6a2a' : '#ece6e2'), red = new THREE.Color(thorn ? '#24461c' : '#c8242a'), blood = new THREE.Color(thorn ? '#d83a5a' : '#7a0e14');
  for (let i = 0; i < pos.count; i++) { const t = pos.getY(i) / 1.5; const c = t > 0.72 ? blood : (t > 0.32 && t < 0.48) ? red : (t > 0.12 && t < 0.18) ? red : white; col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); _spikeGeos[kind] = g; return g;
}
function addSpikes(x0, x1, y, kind = 'spike') {
  const geo = getSpikeGeo(kind);
  for (let z = -2.2; z <= 2.4; z += 0.62) for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.46) {
    const s = rr(0.8, 1.35);
    inst('spike' + kind, geo, MAT.spike, [x + rr(-0.12, 0.12), y - 0.05, z + rr(-0.15, 0.15)], [rr(-0.15, 0.15), rr(0, 3), rr(-0.15, 0.15)], [1, s, 1], null);
  }
  if (kind === 'spike') for (let i = 0; i < (x1 - x0) / 3; i++) inst('bones', GEO.sphLo, MAT.inst, [rr(x0, x1), y + 0.1, rr(-1.5, 2)], null, [0.16, 0.14, 0.15], '#e8e0d0');
  hazards.push({ x0, y0: y - 3, x1, y1: y + 1.05, kind: 'spike', dmg: 20 });
}

// ---------------------------------------------------------------- plataformas móveis
const movers = [];
const ZIPS = [];
function addMover(x, y, w, dx, dy, period, phase = 0, look = 'wood') {
  const s = addSolid(x - w / 2, y - 0.5, x + w / 2, y, 'none'); s.temp = true;
  s.mover = { bx: x, by: y, dx, dy, period, phase, w };
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g); s.g = g;
  if (look === 'wood') {
    for (let i = 0; i < Math.round(w / 0.4); i++) part(g, GEO.box, toonC(rpick(['#8a4a2c', '#7a3e24', '#9a5634'])), [-w / 2 + 0.2 + i * 0.4, -0.12, 0], [0.37, 0.24, 2.6], [0, rr(-0.05, 0.05), rr(-0.03, 0.03)]);
    for (const z of [-1.1, 1.1]) part(g, GEO.box, MAT.woodDark, [0, -0.36, z], [w, 0.18, 0.2]);
    for (const sx of [-1, 1]) for (const z of [-1.1, 1.1]) beam(g, [sx * (w / 2 - 0.2), 0, z], [sx * 0.3, 16, z * 0.3], 0.035, MAT.iron);
  } else {
    part(g, GEO.box, MAT.purpleTop || MAT.metal, [0, -0.25, 0], [w, 0.5, 3.2]);
    part(g, GEO.box, MAT.iron, [0, -0.6, 0], [w * 0.8, 0.3, 2.6]);
    const rune = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#6af0ff' })); rune.scale.set(w * 0.6, 0.06, 0.05); rune.position.set(0, -0.25, 1.62); g.add(rune);
    const gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: '#6af0ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); gs.scale.set(3, 1.5, 1); gs.position.set(0, -0.6, 1); gs.layers.set(LAYER_FX); g.add(gs);
  }
  movers.push(s); return s;
}
function updateMovers(t, riders) {
  for (const s of movers) {
    const m = s.mover; const k = (1 - Math.cos((t / m.period + m.phase) * TAU)) / 2;
    const nx = m.bx + m.dx * k, ny = m.by + m.dy * k;
    const ddx = nx - (s.x0 + s.x1) / 2, ddy = ny - s.y1;
    s.x0 += ddx; s.x1 += ddx; s.y0 += ddy; s.y1 += ddy; s.g.position.set(nx, ny, 0);
    for (const r of riders) if (r && !r.dead && r.onGround && r.ground === s) { r.x += ddx; r.y = s.y1; }
  }
}

// ---------------------------------------------------------------- portões (pilares de pedra que sobem)
function addGate(x, y0, h, matKey) {
  const s = addSolid(x - 0.55, y0, x + 0.55, y0 + h, 'none'); s.active = false;
  const g = new THREE.Group(); world.add(g);
  const m = new THREE.Mesh(boxGeoUV(1.1, h, 4.2, 3), MAT[matKey]); m.position.y = h / 2; m.castShadow = true; g.add(m);
  const glowM = new THREE.MeshBasicMaterial({ color: '#ff3a2a', fog: false });
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(GEO.box, glowM); r.scale.set(0.5, 0.5, 0.06); r.rotation.z = Math.PI / 4; r.position.set(0, 1.5 + i * 2.4, 2.13); g.add(r); }
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(GEO.cone, MAT.iron); sp.scale.set(0.18, 0.7, 0.18); sp.position.set(0, h + 0.3, -1.8 + i * 0.9); g.add(sp); }
  g.position.set(x, y0 - h - 0.2, 0);
  const hz = { x0: x - 0.45, x1: x + 0.45, y0: y0 - 0.2, y1: y0 + 0.4, kind: 'spike', dmg: 5, noRespawn: true, cx: x, playerOnly: true, active: true }; hazards.push(hz);
  const gate = { s, g, x, y0, h, closed: false, cur: 0, hz };
  gates.push(gate); return gate;
}
function setGate(gate, closed) { if (gate.closed === closed) return; gate.closed = closed; gate.s.active = closed; SFX.gate(); shake(0.35); }

// ---------------------------------------------------------------- cenário: utilitários
function glowSprite(x, y, z, color, size, opacity = 0.8) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.scale.set(size, size, 1); m.layers.set(LAYER_FX); world.add(m); return m;
}
function lightShaft(x, y, z, w, h, rot, color = '#fff2d0', op = 0.16) {
  const mat = MAT.shaft.clone(); mat.color.set(color); mat.opacity = op;
  const m = new THREE.Mesh(GEO.plane, mat); m.scale.set(w, h, 1); m.position.set(x, y - h / 2, z); m.rotation.z = rot; m.layers.set(LAYER_FX); world.add(m);
  animated.push((t) => { mat.opacity = op * (0.75 + Math.sin(t * 0.7 + x) * 0.25); });
}
function crateDecor(x, y, z, s = 1.2, rot = 0) { inst('crateD', GEO.box, MAT.crate, [x, y + s / 2, z], [0, rot, 0], s); }
function barrel(x, y, z, s = 1) {
  inst('barrel', GEO.cyl, MAT.inst, [x, y + 0.6 * s, z], null, [0.45 * s, 1.2 * s, 0.45 * s], rpick(['#7a4428', '#6a3a22', '#8a4e2e']));
  for (const by of [0.25, 0.95]) inst('barrelBand', GEO.cyl, MAT.inst, [x, y + by * s, z], null, [0.47 * s, 0.1 * s, 0.47 * s], '#2a2028');
}
function pole(x, y, z, h, mat = MAT.woodDark, r = 0.1) { const p = part(world, GEO.cyl6, mat, [x, y + h / 2, z], [r, h, r]); return p; }
// estandartes: no fim da fase cada um que não está preso a um mastro ganha cordas até o teto logo acima
// ou, sem teto, um mastro que nasce do chão (nenhum fica flutuando)
let BANNER_Q = [];
function finalizeBanners() {
  for (const B of BANNER_Q) {
    const { x, y, w, g } = B; let z = B.z;
    let ceil = Infinity; for (const q of solids) if (q.active !== false && !q.temp && q.x0 <= x && q.x1 >= x && q.y0 >= y + 0.1) ceil = Math.min(ceil, q.y0);
    if (ceil - y < 14) { for (const sx of [-w / 2 - 0.1, w / 2 + 0.1]) beam(world, [x + sx, y, z], [x + sx * 0.6, ceil, z - 0.05], 0.025, MAT.rope); part(world, GEO.box, MAT.iron, [x, ceil - 0.08, z], [w * 0.7, 0.16, 0.2]); continue; }
    let fy = -40; for (const q of solids) if (q.active !== false && !q.temp && !q.oneway && q.style !== 'ledge' && q.style !== 'none' && q.x0 <= x && q.x1 >= x && q.y1 <= y) fy = Math.max(fy, q.y1);   // só o piso de verdade (plataformas de madeira são rasas)
    if (fy < y - 40) fy = y - 40;
    // o pé do mastro precisa ficar em cima do piso (que vai até z -2.5): estandartes mais ao fundo vêm para a frente
    if (z - 0.3 < -2.4) { z = -2.1; g.position.z = z; }
    const pz = z - 0.3;   // mastro atrás do pano
    beam(world, [x, fy, pz], [x, y + 0.45, pz], 0.075, MAT.woodDark); beam(world, [x, y, pz], [x, y, z - 0.02], 0.05, MAT.woodDark);
    part(world, GEO.cone, MAT.gold, [x, y + 0.62, pz], [0.12, 0.34, 0.12]);
    if (fy > -40) { part(world, GEO.box, MAT.woodDark, [x, fy + 0.15, pz], [0.5, 0.3, 0.5]); for (const a of [0.5, 2.6, 4.7]) beam(world, [x, fy + 1.1, pz], [x + Math.cos(a) * 0.55, fy + 0.02, pz + Math.sin(a) * 0.25], 0.04, MAT.woodDark); }
  }
  BANNER_Q = [];
}
function banner(x, y, z, w, h, mat, sway = 1, held = false) {
  // preso a um mastro no mesmo ponto: o pano fica um pouco à frente dele (nunca atravessa)
  const g = new THREE.Group(); g.position.set(x, y, held ? z + 0.25 : z); world.add(g);
  if (!held) BANNER_Q.push({ x, y, z, w, g });
  beam(g, [-w / 2 - 0.2, 0, 0], [w / 2 + 0.2, 0, 0], 0.07, MAT.woodDark);
  const geo = new THREE.PlaneGeometry(w, h, 4, 6); geo.translate(0, -h / 2, 0);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < -h + 0.01) { const xx = p.getX(i); p.setY(i, -h + (Math.abs(Math.sin(xx * 9)) * 0.35)); } }
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
  const ph = R() * 6;
  animated.push((t) => { m.rotation.x = -(Math.sin(t * 1.3 + ph) * 0.5 + 0.5) * 0.08 * sway; m.rotation.y = Math.sin(t * 0.9 + ph) * 0.04 * sway; });   // o pano só balança para a frente: nunca entra no mastro atrás
  return g;
}
function crescentStaff(x, y, z, h = 4.5) {
  pole(x, y, z, h, MAT.gold, 0.06);
  const c = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 6, 16, Math.PI * 1.4), MAT.gold); c.position.set(x, y + h + 0.3, z); c.rotation.z = Math.PI * 1.3; world.add(c);
}
function lampPost(x, y, z) {
  pole(x, y, z, 3.4, MAT.woodDark, 0.12);
  beam(world, [x, y + 3.3, z], [x + 0.7, y + 3.3, z], 0.06, MAT.woodDark);
  const l = part(world, GEO.box, MAT.iron, [x + 0.7, y + 2.85, z], [0.32, 0.45, 0.32]);
  const glass = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#ffcf70' })); glass.scale.set(0.24, 0.34, 0.34); glass.position.copy(l.position); world.add(glass);
  const gs = glowSprite(x + 0.7, y + 2.85, z + 0.3, '#ffa040', 2.6, 0.7);
  animated.push((t) => { gs.material.opacity = 0.6 + Math.sin(t * 9 + x) * 0.08 + Math.sin(t * 23 + x) * 0.05; });
}
function brazier(x, y, z, kind = 'fire', s = 1) {
  const pts = [[0, 0], [0.18, 0], [0.12, 0.25], [0.12, 0.7], [0.4, 0.82], [0.48, 1.0], [0.42, 1.04]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), MAT.iron); m.position.set(x, y, z); m.castShadow = true; world.add(m);
  const em = { x, y: y + 1.0 * s, z: z + 0.1, kind, rate: 22 * s, acc: 0, on: kind !== 'off', size: s };
  emitters.push(em);
  em.glow = glowSprite(x, y + 1.3 * s, z + 0.2, kind === 'green' ? '#40ff80' : kind === 'blue' ? '#4a8aff' : '#ff8a30', 4 * s, kind === 'off' ? 0 : 0.6);
  return em;
}
function pot(x, y, z = -0.9) {   // atrás da linha do jogador: ele passa na frente, não atravessa
  const pts = [[0, 0], [0.18, 0.02], [0.28, 0.16], [0.31, 0.36], [0.24, 0.58], [0.13, 0.68], [0.14, 0.8], [0.19, 0.84]].map(([a, b]) => new THREE.Vector2(a, b));
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  const col = rpick(['#c8703e', '#b85a34', '#d4884a']);
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), toonC(col)); m.castShadow = true; g.add(m);
  const band = new THREE.Mesh(GEO.cyl, toonC('#3a1a2a')); band.scale.set(0.315, 0.06, 0.315); band.position.y = 0.36; g.add(band);
  const b = { kind: 'pot', x, y, w: 0.6, h: 0.85, g, hp: 1, dead: false, col };
  breakables.push(b); return b;
}
function chest(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, -0.4); world.add(g);
  part(g, GEO.box, MAT.wood, [0, 0.4, 0], [1.4, 0.8, 0.9]);
  const lid = new THREE.Group(); lid.position.set(0, 0.8, -0.45); g.add(lid);
  part(lid, GEO.box, MAT.wood, [0, 0.12, 0.45], [1.42, 0.26, 0.92]);
  part(lid, GEO.box, MAT.gold, [0, 0.12, 0.45], [1.46, 0.08, 0.96]);
  for (const bx of [-0.5, 0.5]) part(g, GEO.box, MAT.gold, [bx, 0.4, 0], [0.12, 0.84, 0.94]);
  part(g, GEO.box, MAT.gold, [0, 0.62, 0.47], [0.22, 0.26, 0.06]);
  const gs = glowSprite(x, y + 1, 0.6, '#ffd060', 3, 0.35);
  const b = { kind: 'chest', x, y, w: 1.4, h: 1, g, lid, hp: 1, dead: false, glow: gs };
  breakables.push(b); return b;
}
function checkpoint(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, -1.2); world.add(g);
  part(g, GEO.cyl6, MAT.iron, [0, 0.9, 0], [0.09, 1.8, 0.09]);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; beam(g, [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0, 0.6, 0], 0.05, MAT.iron); }
  const em = brazier(x, y + 1.6, -1.2, 'off', 0.8);
  const c = { x, y, on: false, em, g };
  checkpoints.push(c); return c;
}
function staticCoin(x, y) { staticCoins.push({ x, y }); }
function coinArc(x0, x1, y, h, n) { for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); staticCoin(lerp(x0, x1, t), y + Math.sin(t * Math.PI) * h); } }

// humanoide-estátua (relevo do pátio)
function statueFigure(x, y, z, s, pose, mat) {
  const rig = buildHumanoid({ skin: '#a890d4', top: '#a890d4', pants: '#a890d4', boots: '#a890d4', cloth: '#a890d4', wrap: '#a890d4', shared: mat });
  rig.root.position.set(x, y, z); rig.root.scale.setScalar(s); rig.body.rotation.y = pose.ry || 0;
  const P = basePose(); Object.assign(P, pose.p || {}); applyPose(rig, P, 1); world.add(rig.root);
  if (pose.robe) part(rig.hips, GEO.cone, mat, [0, -0.45, 0], [0.32, 0.95, 0.3]);
  if (pose.shield || pose.spear) {
    // escudo e lança posicionados no mundo (a orientação da mão deixava o escudo deitado como um chapéu)
    world.updateMatrixWorld(true); const v = new THREE.Vector3();
    if (pose.shield) {
      rig.handL.getWorldPosition(v); world.worldToLocal(v); const dir = Math.sign(-(pose.ry || 0)) || 1;
      const sh = new THREE.Group(); sh.position.set(v.x - dir * 0.12, v.y - 0.05, v.z + 0.22); world.add(sh);
      sh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dir * 0.55, 0, 0.83).normalize());
      part(sh, GEO.cyl, mat, [0, 0, 0], [0.48 * s / 1.7, 0.07, 0.48 * s / 1.7]); part(sh, GEO.tie, mat, [0, 0.04, 0], [0.42 * s / 1.7, 0.42 * s / 1.7, 0.42 * s / 1.7], [Math.PI / 2, 0, 0]);
      part(sh, GEO.sph, mat, [0, 0.06, 0], [0.11, 0.07, 0.11]);
    }
    if (pose.spear) {
      rig.handR.getWorldPosition(v); world.worldToLocal(v);   // coordenadas locais do grupo (fases montadas com deslocamento)
      beam(world, [v.x + 0.05, y + 0.05, v.z + 0.05], [v.x - 0.05, v.y + 2.2 * s / 1.7, v.z + 0.05], 0.045, mat);
      part(world, GEO.cone, mat, [v.x - 0.055, v.y + 2.2 * s / 1.7 + 0.22, v.z + 0.05], [0.1, 0.45, 0.06]);
    }
  }
  if (pose.bowl) part(rig.handR, GEO.sph, mat, [0, 0.05, 0.12], [0.16, 0.08, 0.16]);
  if (pose.hat) part(rig.head, GEO.cone, mat, [0, 0.16, 0], [0.16, 0.28, 0.16]);
  return rig;
}

// estátua equestre: cavalo empinando a pata dianteira, cavaleiro erguendo um orbe
const _taperC = new Map();
function limbT(g, a, b, ra, rb, mat) {
  const k = ra + '_' + rb; if (!_taperC.has(k)) _taperC.set(k, new THREE.CylinderGeometry(rb, ra, 1, 14, 1));
  const m = beam(g, a, b, 1, mat, _taperC.get(k)); m.scale.set(1, m.scale.y, 1);
  part(g, GEO.sph, mat, a, [ra, ra, ra]); part(g, GEO.sph, mat, b, [rb, rb, rb]);
  return m;
}
function equestrianStatue(x, y, z, M) {
  const hg = new THREE.Group(); hg.position.set(x, y, z); world.add(hg);
  // pedestal
  part(hg, GEO.box, M, [0.1, 0.2, 0], [5.4, 0.4, 1.9]); part(hg, GEO.box, M, [0.1, 0.47, 0], [5.0, 0.14, 1.7]);
  const Y = 0.54;
  // tronco: peito, barril, garupa
  part(hg, GEO.sph, M, [-1.1, Y + 2.45, 0], [0.82, 0.88, 0.62]);
  part(hg, GEO.sph, M, [0.05, Y + 2.35, 0], [1.45, 0.76, 0.6]);
  part(hg, GEO.sph, M, [1.15, Y + 2.48, 0], [0.86, 0.86, 0.64]);
  part(hg, GEO.sph, M, [0.05, Y + 2.05, 0], [1.05, 0.5, 0.5]); // ventre
  // pescoço arqueado + crina
  limbT(hg, [-1.35, Y + 2.85, 0], [-1.85, Y + 3.75, 0], 0.5, 0.36, M);
  limbT(hg, [-1.85, Y + 3.75, 0], [-2.05, Y + 4.35, 0], 0.36, 0.3, M);
  for (let i = 0; i < 7; i++) { const t = i / 6; part(hg, GEO.box, M, [-1.22 - t * 0.78, Y + 3.25 + t * 1.25, 0], [0.22, 0.42, 0.16], [0, 0, 0.55 - t * 0.45]); }
  part(hg, GEO.box, M, [-2.2, Y + 4.55, 0], [0.18, 0.3, 0.2], [0, 0, 0.6]); // topete
  // cabeça (inclinada para baixo, focinho à frente)
  part(hg, GEO.sph, M, [-2.2, Y + 4.25, 0], [0.34, 0.3, 0.26]);
  limbT(hg, [-2.25, Y + 4.2, 0], [-2.78, Y + 3.62, 0], 0.27, 0.17, M);
  part(hg, GEO.sph, M, [-2.82, Y + 3.58, 0], [0.2, 0.18, 0.18]);
  for (const zz of [-0.09, 0.09]) { part(hg, GEO.cone, M, [-2.05, Y + 4.6, zz], [0.07, 0.32, 0.06], [0, 0, 0.35]); part(hg, GEO.sph, M, [-2.9, Y + 3.62, zz * 1.4], [0.045, 0.045, 0.045]); }
  // pernas (osso fino, articulações marcadas, cascos)
  const hoof = (p) => part(hg, GEO.cyl, M, [p[0] - 0.03, p[1] - 0.12, p[2]], [0.17, 0.24, 0.17]);
  const leg = (pts, r) => { for (let i = 0; i < pts.length - 1; i++) limbT(hg, pts[i], pts[i + 1], r[i], r[i + 1], M); hoof(pts[pts.length - 1]); };
  // dianteira esquerda erguida (passo de desfile)
  leg([[-1.2, Y + 2.15, 0.3], [-1.55, Y + 1.55, 0.3], [-1.95, Y + 1.25, 0.3], [-1.8, Y + 0.85, 0.3]], [0.26, 0.15, 0.11, 0.12]);
  // dianteira direita apoiada
  leg([[-1.05, Y + 2.1, -0.3], [-1.15, Y + 1.15, -0.3], [-1.12, Y + 0.45, -0.3], [-1.2, Y + 0.24, -0.3]], [0.27, 0.15, 0.11, 0.12]);
  // traseiras: coxa forte, jarrete para trás
  leg([[1.3, Y + 2.25, 0.32], [1.15, Y + 1.45, 0.32], [1.55, Y + 0.95, 0.32], [1.45, Y + 0.38, 0.32], [1.5, Y + 0.24, 0.32]], [0.38, 0.2, 0.13, 0.11, 0.12]);
  leg([[1.35, Y + 2.25, -0.32], [1.4, Y + 1.4, -0.32], [1.9, Y + 0.95, -0.32], [1.95, Y + 0.38, -0.32], [2.0, Y + 0.24, -0.32]], [0.38, 0.2, 0.13, 0.11, 0.12]);
  // cauda em arco
  limbT(hg, [1.9, Y + 2.85, 0], [2.3, Y + 2.55, 0], 0.17, 0.2, M);
  limbT(hg, [2.3, Y + 2.55, 0], [2.48, Y + 1.85, 0], 0.2, 0.15, M);
  limbT(hg, [2.48, Y + 1.85, 0], [2.4, Y + 1.25, 0], 0.15, 0.06, M);
  // manta e sela
  part(hg, GEO.cyl, M, [0.05, Y + 2.5, 0], [0.66, 1.05, 0.64], [Math.PI / 2, 0, 0]);
  part(hg, GEO.box, M, [0.1, Y + 3.12, 0], [0.95, 0.16, 0.86]);
  part(hg, GEO.box, M, [-0.38, Y + 3.3, 0], [0.12, 0.3, 0.5]); part(hg, GEO.box, M, [0.55, Y + 3.25, 0], [0.12, 0.24, 0.6]);
  // cavaleiro: sentado, olhando à frente, orbe erguido
  const rider = statueFigure(x + 0.05, y + 3.0, z, 1.75, { ry: -Math.PI / 2 + 0.2, p: { hipL: [-1.25, 0, 0.55], hipR: [-1.25, 0, -0.55], knL: 1.3, knR: 1.3, shR: [-0.3, 0, -0.2], elR: -0.4, shL: [-0.75, 0, 0.35], elL: -1.05, spine: [-0.05, 0, 0] }, hat: true }, M);
  world.updateMatrixWorld(true);
  const hp = new THREE.Vector3(); rider.hips.getWorldPosition(hp); world.worldToLocal(hp); rider.root.position.y += (y + Y + 3.28) - hp.y; rider.root.position.x += (x + 0.08) - hp.x;
  part(rider.spine, GEO.cone, M, [0, 0.12, -0.17], [0.34, 0.8, 0.12], [-0.22, 0, 0]); // manto
  world.updateMatrixWorld(true);
  const hl = new THREE.Vector3(); rider.handL.getWorldPosition(hl); hg.worldToLocal(hl);
  // braço direito erguido segurando o orbe (montado à mão: fica sempre visível no relevo)
  rider.shR.visible = false;
  const sh = new THREE.Vector3(); rider.shR.getWorldPosition(sh); hg.worldToLocal(sh);
  const el = [sh.x - 0.45, sh.y + 0.5, sh.z + 0.2], hd = [sh.x - 0.75, sh.y + 1.12, sh.z + 0.3];
  limbT(hg, [sh.x, sh.y, sh.z], el, 0.13, 0.1, M); limbT(hg, el, hd, 0.1, 0.085, M);
  part(hg, GEO.sph, M, [hd[0], hd[1] + 0.12, hd[2]], [0.11, 0.13, 0.11]);
  part(hg, GEO.sph, M, [hd[0] - 0.02, hd[1] + 0.42, hd[2]], [0.3, 0.3, 0.3]);
  part(hg, GEO.cyl, M, [hd[0] - 0.02, hd[1] + 0.42, hd[2]], [0.34, 0.05, 0.34]);
  for (const zz of [-0.17, 0.17]) beam(hg, [hl.x, hl.y, hl.z], [-2.6, Y + 3.72, zz], 0.025, M); // rédeas
  return hg;
}

// ---------------------------------------------------------------- cenários por zona
function buildCity(x0, x1, z, yb, color, seed, hMin, hMax, lit = 0) {
  const rnd = mulberry(seed); let x = x0; const mat = MAT.instFar; const key = 'city' + z;
  // base contínua: os prédios nascem de um chão, nada fica flutuando
  inst(key + 'g', GEO.box, mat, [(x0 + x1) / 2 + 4, yb - 20 + 1.2, z + 2], null, [x1 - x0 + 16, 40, 6], shade(color, -0.03), { cast: false });
  while (x < x1) {
    const w = 2.5 + rnd() * 5, h = hMin + rnd() * (hMax - hMin), c = shade(color, (rnd() - 0.5) * 0.06), bz = z + rnd() * 4;
    inst(key, GEO.box, mat, [x + w / 2, yb + h / 2, bz], null, [w, h, 4], c, { cast: false });
    if (lit) for (let wx = x + 0.9; wx < x + w - 0.6; wx += 1.3) for (let wy = yb + 1.5; wy < yb + h - 1; wy += 2.2) if (rnd() < lit) inst('cityLit' + z, GEO.box, MAT.lit, [wx, wy, bz + 2.06], null, [0.5, 0.8, 0.1], null, { cast: false });
    if (rnd() < 0.4) inst(key + 'd', GEO.sph, mat, [x + w / 2, yb + h, z + 2], null, [w * 0.42, w * 0.5, w * 0.42], c, { cast: false });
    if (rnd() < 0.25) { const mh = h + 6 + rnd() * 8; inst(key + 'm', GEO.cyl6, mat, [x + w * 0.2, yb + mh / 2, z + 1], null, [0.5, mh, 0.5], c, { cast: false }); inst(key + 'mc', GEO.cone, mat, [x + w * 0.2, yb + mh + 0.8, z + 1], null, [0.7, 1.8, 0.7], c, { cast: false }); }
    if (rnd() < 0.3) for (let i = 0; i < 3; i++) inst(key + 'b', GEO.box, mat, [x + w * (0.2 + i * 0.3), yb + h + 0.35, z + 2], null, [0.4, 0.7, 4.2], c, { cast: false });
    x += w + rnd() * 1.5;
  }
}
function buildShip(cx, cz) {
  const g = new THREE.Group(); g.position.set(cx, -6.5, cz); world.add(g);
  const s = new THREE.Shape();
  s.moveTo(-26, 9); s.lineTo(24, 9); s.quadraticCurveTo(31, 9.5, 33, 14); s.lineTo(35.5, 14.2);
  s.quadraticCurveTo(34, 4, 26, -2); s.quadraticCurveTo(0, -5.5, -24, -2); s.quadraticCurveTo(-31, 2, -33, 10);
  s.quadraticCurveTo(-34.5, 14, -32, 17.5); s.lineTo(-29.6, 16.6); s.quadraticCurveTo(-29.5, 11, -26, 9);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 11, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 1, curveSegments: 18 }); geo.translate(0, 0, -5.5);
  const hull = new THREE.Mesh(geo, MAT.hull); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  // amurada decorada
  for (let x = -25; x < 24; x += 3.1) {
    part(g, GEO.box, MAT.hullTrim, [x + 1.5, 10.0, 5.6], [3.0, 1.9, 0.3]);
    part(g, GEO.box, MAT.hullDark, [x + 1.5, 10.0, 5.78], [0.7, 0.7, 0.08], [0, 0, Math.PI / 4]);
  }
  part(g, GEO.box, MAT.hullDark, [-1, 11.1, 5.6], [52, 0.35, 0.5]);
  part(g, GEO.box, MAT.hullDark, [-1, 5.2, 5.86], [56, 0.6, 0.24]); // frente em 5,98: fora do casco (antes coincidia com a face e piscava)
  // mastros, vergas, cordas, velas rasgadas
  for (const [mx, mh] of [[-12, 30], [6, 34], [21, 26]]) {
    part(g, GEO.cyl6, MAT.hullDark, [mx, 9 + mh / 2, 0], [0.55, mh, 0.55]);
    part(g, GEO.cyl6, MAT.hullDark, [mx, 9 + mh * 0.78, 0], [0.3, 16, 0.3], [0, 0, Math.PI / 2]);
    beam(g, [mx, 9 + mh, 0], [-30, 11, 4], 0.12, MAT.hullDark); beam(g, [mx, 9 + mh, 0], [30, 11, 4], 0.12, MAT.hullDark);
    beam(g, [mx, 9 + mh * 0.9, 0], [mx - 9, 10, 5], 0.08, MAT.hullDark);
    const sh = new THREE.Shape(); sh.moveTo(-7, 0); sh.lineTo(7, 0); sh.lineTo(6, -6); sh.lineTo(4, -4.5); sh.lineTo(2.5, -8); sh.lineTo(0, -5.5); sh.lineTo(-2, -9); sh.lineTo(-4, -6); sh.lineTo(-6.5, -7);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sh), MAT.sail); sail.position.set(mx, 9 + mh * 0.78 - 0.2, 0.4); sail.rotation.y = 0.1; sail.castShadow = true; g.add(sail);
    animated.push((t) => { sail.rotation.x = Math.sin(t * 0.8 + mx) * 0.05; });
  }
  // destroços no convés
  const wheel = new THREE.Group(); wheel.position.set(10, 12.5, 2); wheel.rotation.set(0.3, 0.2, 0.5); g.add(wheel);
  part(wheel, new THREE.TorusGeometry(3, 0.35, 6, 18), MAT.gold, [0, 0, 0]);
  for (let i = 0; i < 6; i++) part(wheel, GEO.cyl6, MAT.gold, [0, 0, 0], [0.15, 6, 0.15], [0, 0, i * Math.PI / 6]);
  statueFigure(cx - 14, 2.6, cz + 1, 2.2, { p: { shL: [-0.4, 0, 0.3], shR: [-2.6, 0, -0.3], elR: -0.4 }, robe: true, hat: true }, MAT.hullTrim);
  for (let i = 0; i < 8; i++) inst('swordsDeck', GEO.box, MAT.inst, [cx + rr(-20, 18), 3.2 + rr(0, 1), cz + rr(2, 5)], [0, 0, rr(-0.5, 0.5)], [0.12, 2.2, 0.12], '#4a4050');
}

// porto: estacas de amarração, barco a remo, boias com lanterna, destroços flutuando, espuma junto ao cais
function mooringPile(x, z, top, lean = 0) {
  const g = new THREE.Group(); g.position.set(x, -1.9, z); g.rotation.z = lean; world.add(g);
  const h = top + 1.9, wood = toonC('#5a3424'), dark = toonC('#2e1a12');
  const pts = [[0.27, -0.1], [0.25, h * 0.4], [0.22, h - 0.12], [0.16, h], [0, h + 0.02]].map(([a, b]) => new THREE.Vector2(a, b));
  pts.unshift(new THREE.Vector2(0, -0.1));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 9), wood); m.castShadow = true; g.add(m);
  part(g, GEO.cyl6, toonC('#22301c'), [0, 0.28, 0], [0.285, 0.56, 0.285]);           // lodo na linha d'água
  part(g, GEO.cyl6, toonC('#3a4a2a'), [0, 0.62, 0], [0.275, 0.14, 0.275]);
  part(g, GEO.cyl, MAT.iron, [0, h * 0.72, 0], [0.24, 0.1, 0.24]);                        // cinta de ferro
  for (let i = 0; i < 4; i++) part(g, GEO.tie, MAT.rope, [0, h * 0.5 + i * 0.09, 0], [0.24, 0.24, 0.24], [Math.PI / 2, 0, i * 0.4]); // corda enrolada
  part(g, GEO.cyl6, dark, [0, h + 0.03, 0], [0.17, 0.05, 0.17]);
  foamRing(x, z, -1.9, 0.75);
  return g;
}
function bobbing(obj, amp = 0.08, rot = 0.06, sp = 1) {
  const y0 = obj.position.y, ph = R() * 6;
  animated.push((t) => { obj.position.y = y0 + Math.sin(t * 1.4 * sp + ph) * amp; obj.rotation.z = Math.sin(t * 1.1 * sp + ph) * rot; obj.rotation.x = Math.sin(t * 0.9 * sp + ph * 2) * rot * 0.6; });
}
function rowboat(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, -1.86, z); g.rotation.y = ry; world.add(g);
  const sh = new THREE.Shape(); sh.moveTo(-1.6, 0.35); sh.quadraticCurveTo(-1.5, -0.35, -0.6, -0.42); sh.lineTo(0.8, -0.42); sh.quadraticCurveTo(1.6, -0.3, 1.9, 0.42); sh.lineTo(-1.6, 0.35);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false, curveSegments: 8 }); geo.translate(0, 0, -0.55);
  const hull = new THREE.Mesh(geo, toonC('#6a3a22')); hull.castShadow = true; g.add(hull);
  part(g, GEO.box, toonC('#3a2014'), [0.15, 0.3, 0], [3.2, 0.12, 0.95]);   // interior escuro
  part(g, GEO.box, toonC('#8a5030'), [0.1, 0.42, 0], [0.22, 0.08, 1.02]); part(g, GEO.box, toonC('#8a5030'), [-0.9, 0.42, 0], [0.22, 0.08, 1.02]);
  part(g, GEO.box, toonC('#b0302a'), [0.2, 0.36, 0.56], [3.4, 0.08, 0.04]); part(g, GEO.box, toonC('#b0302a'), [0.2, 0.36, -0.56], [3.4, 0.08, 0.04]);
  const oar = beam(g, [-0.3, 0.45, 0.4], [0.9, -0.1, 1.5], 0.04, toonC('#9a6a3a')); part(g, GEO.box, toonC('#9a6a3a'), [1.0, -0.14, 1.6], [0.5, 0.04, 0.2], [0, 0.9, -0.4]);
  bobbing(g, 0.06, 0.04, 0.8); foamRing(x, z, -1.9, 1.9);
  return g;
}
function buoy(x, z) {
  const g = new THREE.Group(); g.position.set(x, -1.9, z); world.add(g);
  part(g, GEO.sph, toonC('#c8302a'), [0, 0.05, 0], [0.42, 0.34, 0.42]); part(g, GEO.cyl, toonC('#f0e6d4'), [0, 0.2, 0], [0.36, 0.12, 0.36]);
  part(g, GEO.cyl6, MAT.iron, [0, 0.65, 0], [0.04, 0.8, 0.04]); const l = part(g, GEO.box, MAT.iron, [0, 1.1, 0], [0.18, 0.24, 0.18]);
  const glass = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#ffd080' })); glass.scale.set(0.13, 0.18, 0.2); glass.position.set(0, 1.1, 0); g.add(glass);
  const gs = glowSprite(x, -0.8, z + 0.2, '#ffa040', 1.8, 0.55);
  bobbing(g, 0.1, 0.12, 1.2); animated.push((t) => { gs.position.y = g.position.y + 1.1; gs.material.opacity = 0.45 + Math.sin(t * 7 + x) * 0.1; });
  foamRing(x, z, -1.9, 0.8);
}
function flotsam(x, z, kind) {
  const g = new THREE.Group(); g.position.set(x, -1.95, z); g.rotation.y = R() * 6; world.add(g);
  if (kind === 'crate') { const c = part(g, GEO.box, MAT.crate, [0, 0.12, 0], [0.9, 0.9, 0.9]); c.rotation.set(0.25, 0, 0.18); }
  else if (kind === 'barrel') { part(g, GEO.cyl, toonC('#7a4428'), [0, 0.15, 0], [0.4, 1.1, 0.4], [Math.PI / 2, 0, 0.2]); for (const dz of [-0.32, 0.32]) part(g, GEO.cyl, toonC('#2a2028'), [0, 0.15, dz], [0.42, 0.08, 0.42], [Math.PI / 2, 0, 0.2]); }
  else for (let i = 0; i < 3; i++) part(g, GEO.box, toonC(['#7a3a26', '#5a2a1c', '#8a4a30'][i]), [i * 0.3 - 0.3, 0.05, (i - 1) * 0.5], [1.6 - i * 0.3, 0.1, 0.32], [0, i * 0.5, 0]);
  bobbing(g, 0.05, 0.08, 0.7); foamRing(x, z, -1.9, kind === 'planks' ? 1.0 : 0.7);
}
function harborWater() {
  // estacas de amarração: soltas, em pares e em trios amarrados
  for (const [x, z, n] of [[-9, 6.0, 1], [3.5, 7.2, 2], [15, 5.6, 1], [27.5, 6.8, 3], [41.5, 5.2, 1], [52, 7.0, 2], [63.5, 5.8, 1], [75, 6.6, 2], [90, 6.2, 1]]) {
    for (let k = 0; k < n; k++) mooringPile(x + k * 0.48, z + (k % 2) * 0.35, rr(0.2, 1.4) + (n > 1 ? 0.5 - k * 0.3 : 0), rr(-0.07, 0.07) + (n > 1 ? (k - (n - 1) / 2) * -0.08 : 0));
    if (n > 1) for (const yy of [-0.2, 0.25]) beam(world, [x - 0.05, yy, z + 0.15], [x + (n - 1) * 0.48 + 0.05, yy, z + 0.2], 0.05, MAT.rope);
  }
  rowboat(7.5, 4.6, 0.25); rowboat(58.5, 9.5, -0.35);
  buoy(-4.5, 9.5); buoy(33, 11); buoy(80.5, 8.6);
  flotsam(20.5, 9.8, 'crate'); flotsam(45.5, 8.4, 'barrel'); flotsam(70, 10.5, 'planks'); flotsam(-1, 12, 'planks'); flotsam(86, 11.5, 'crate');
  // espuma ao pé das muralhas do cais e linha de umidade nas pedras
  for (const [a, b] of [[-14, 10], [68, 100]]) { foamStrip(a, b, 2.68, -1.9, 1.1); inst('wetline', GEO.box, MAT.inst, [(a + b) / 2, -1.72, 2.69], null, [b - a, 0.36, 0.04], '#3a2830', { cast: false }); for (let x = a + 0.3; x < b; x += rr(0.5, 1.4)) inst('algae', GEO.box, MAT.inst, [x, -1.52 - rr(0, 0.08), 2.7], [0, 0, rr(-0.1, 0.1)], [rr(0.3, 0.9), rr(0.06, 0.14), 0.04], rpick(['#3a4a2a', '#2e3e24', '#4a5a30']), { cast: false }); }
}
// margem distante: cais de pedra, luzes, barcos ao longe e névoa sobre a água
function farShore1() {
  const Z = -70.4;
  inst('fshore', GEO.box, MAT.instFar, [99, -1.0, Z], null, [283, 1.9, 1.2], '#4e1820', { cast: false });
  inst('fshoreCap', GEO.box, MAT.instFar, [99, -0.02, Z + 0.1], null, [283, 0.22, 1.5], '#7a2c2e', { cast: false });
  for (let x = -40; x < 238; x += rr(2.2, 4.5)) inst('fshoreJ', GEO.box, MAT.instFar, [x, -1.0, Z + 0.62], null, [0.12, 1.7, 0.04], '#3a1018', { cast: false });
  // escadarias e pilares do cais
  for (let x = -30; x < 232; x += rr(14, 22)) { inst('fstair', GEO.box, MAT.instFar, [x, -0.9, Z + 1.0], null, [2.4, 1.8, 1.0], '#5a2026', { cast: false }); inst('fpil', GEO.box, MAT.instFar, [x + 1.6, 0.9, Z + 0.4], null, [0.5, 1.8, 0.5], '#5e2228', { cast: false }); inst('fpil', GEO.box, MAT.instFar, [x - 1.6, 0.9, Z + 0.4], null, [0.5, 1.8, 0.5], '#5e2228', { cast: false });
    for (const dx of [-1.6, 1.6]) { inst('flamp', GEO.box, MAT.lit, [x + dx, 2.0, Z + 0.4], null, [0.32, 0.42, 0.32], null, { cast: false }); glowSprite(x + dx, 2.0, Z + 0.8, '#ffb060', 3.2, 0.5); glowSprite(x + dx, -1.7, Z + 2.5, '#ffb060', 2.2, 0.35); } }
  // barcos ancorados ao longe: dhows com casco curvo, popa alta e vela latina
  const hs = new THREE.Shape(); hs.moveTo(-3.2, 0.9); hs.quadraticCurveTo(-3.3, 1.9, -2.6, 2.1); hs.lineTo(-2.3, 1.2); hs.lineTo(2.2, 1.0); hs.quadraticCurveTo(3.2, 1.2, 3.8, 1.9); hs.lineTo(3.6, 1.0); hs.quadraticCurveTo(2.6, -0.1, 1.2, -0.25); hs.lineTo(-1.8, -0.25); hs.quadraticCurveTo(-3.0, 0, -3.2, 0.9);
  const hullGeo = new THREE.ExtrudeGeometry(hs, { depth: 1.4, bevelEnabled: false, curveSegments: 10 }); hullGeo.translate(0, 0, -0.7);
  const ss = new THREE.Shape(); ss.moveTo(-2.45, 1.8); ss.lineTo(2.8, 6.3); ss.quadraticCurveTo(2.6, 3.4, 1.7, 1.45); ss.quadraticCurveTo(-0.3, 1.2, -2.45, 1.8); const sailGeo = new THREE.ShapeGeometry(ss, 10); // vela latina cheia, presa na verga
  const hullM = toonC('#46161e'), trimM = toonC('#7a3a2a'), sailM = toonC('#c8704e'); sailM.side = THREE.DoubleSide;
  for (const [x, z, sc, fl] of [[-18, -63, 1, 1], [14, -65, 1.25, -1], [38, -61, 0.9, 1], [76, -64, 1.35, -1], [104, -62, 1.05, 1], [132, -64, 1.2, -1], [158, -61, 0.95, 1], [186, -65, 1.3, -1]]) {
    const g = new THREE.Group(); g.position.set(x, -2.05, z); g.scale.set(sc * fl, sc, sc); world.add(g);
    const h = new THREE.Mesh(hullGeo, hullM); g.add(h);
    part(g, GEO.box, trimM, [0.1, 1.08, 0.72], [5.4, 0.14, 0.04]);
    part(g, GEO.cyl6, hullM, [0.3, 3.6, 0], [0.07, 5.4, 0.07]);
    part(g, GEO.box, toonC('#b0302a'), [0.55, 6.35, 0], [0.5, 0.26, 0.02]); // bandeirola
    part(g, GEO.box, MAT.lit, [-2.7, 2.25, 0.1], [0.18, 0.24, 0.18]); glowSprite(x - 2.7 * sc * fl, -2.05 + 2.25 * sc, z + 0.6, '#ffb060', 1.6, 0.45);
    bobbing(g, 0.05, 0.02, 0.6);
    foamRing(x, z, -1.9, 3.2 * sc);
  }
  // névoa quente sobre a margem: funde água, cais e cidade
  const tex = canvasTex(4, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,140,90,0)'); gr.addColorStop(0.55, 'rgba(255,130,80,.35)'); gr.addColorStop(0.85, 'rgba(255,150,100,.6)'); gr.addColorStop(1, 'rgba(255,150,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, { repeat: false });
  for (const [z, h, y, op] of [[-67.5, 7, 0.4, 0.9], [-58, 4, -0.6, 0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(300, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, fog: false })); m.position.set(99, y, z); m.layers.set(LAYER_BG); world.add(m); }
}
function decorZone1() {
  buildCity(-60, 140, -120, -4, '#5a1a2a', 1, 6, 22);
  buildCity(-40, 120, -75, -3, '#6a2430', 2, 4, 14);
  buildShip(52, -24);
  // água vai até a margem da cidade (antes terminava numa borda reta e os prédios pareciam flutuar)
  addWater(-40, 205, -1.9, { sky: '#ff7a4a' }, 16, 87.5);
  // quebra-mar de arenito: fecha o porto onde começa a muralha amarela (antes o mar terminava solto atrás dela)
  { const z0 = -70.6, z1 = -3.2, cz = (z0 + z1) / 2, L = z1 - z0;
    inst('brk', GEO.box, MAT.instFar, [205.2, 0.2, cz], null, [2.6, 4.4, L], '#b07a3a', { cast: false });
    inst('brkCap', GEO.box, MAT.instFar, [205.2, 2.52, cz], null, [3.0, 0.3, L], '#d8a85a', { cast: false });
    for (let z = z0 + 1; z < z1 - 1; z += 2.2) inst('brkMerlon', GEO.box, MAT.instFar, [204.3, 3.05, z], null, [0.8, 0.8, 1.1], '#c8944a', { cast: false });
    for (let z = z0 + 0.5; z < z1; z += rr(1.6, 3.2)) inst('brkJ', GEO.box, MAT.instFar, [203.88, 0.2, z], null, [0.04, 4.0, 0.08], '#7a4a1e', { cast: false });
    inst('brkWet', GEO.box, MAT.instFar, [203.88, -1.62, cz], null, [0.05, 0.6, L], '#5a3a1e', { cast: false });
    for (let z = z0 + 6; z < z1 - 3; z += 12) { inst('brkLamp', GEO.box, MAT.lit, [204.0, 3.9, z], null, [0.3, 0.4, 0.3], null, { cast: false }); glowSprite(203.6, 3.9, z, '#ffb060', 2.6, 0.5); }
    for (let z = z0 + 2; z < z1; z += 3.5) foamRing(203.7, z, -1.9, 1.4);
    // farol na ponta do quebra-mar
    inst('brkTower', GEO.cyl6, MAT.instFar, [205.2, 5.2, -66], null, [1.6, 9, 1.6], '#c8944a', { cast: false });
    inst('brkTowerTop', GEO.cone, MAT.instFar, [205.2, 10.9, -66], null, [2.0, 2.4, 2.0], '#8a3a2a', { cast: false });
    inst('brkTowerLit', GEO.box, MAT.lit, [205.2, 9.2, -65.2], null, [0.7, 0.9, 0.2], null, { cast: false }); glowSprite(205.2, 9.2, -64.6, '#ffc070', 7, 0.55); }
  farShore1();
  // cais de fundo
  for (let x = -10; x < 96; x += 0.5) inst('bgdock', GEO.box, MAT.inst, [x, -0.6, -9], [0, 0, rr(-0.05, 0.05)], [0.45, 0.16, 3.4], rpick(['#6a2a22', '#7a3226', '#5a2420']), { cast: false });
  for (let x = -10; x < 96; x += 3) { inst('bgpost', GEO.cyl6, MAT.inst, [x, -1.25, -7.4], null, [0.16, 1.4, 0.16], '#3a1e16', { cast: false }); foamRing(x, -7.4, -1.9, 0.45); }
  for (let i = 0; i < 22; i++) crateDecor(rr(-8, 94), -0.5, rr(-10, -8), rr(0.9, 1.6), rr(0, 1));
  harborWater();
  // adereços no cais
  for (const x of [13, 34, 58]) lampPost(x, 0, -1.8);
  lampPost(-6, 0, -1.8); lampPost(84, 2.5, -1.8);
  for (const [x, y] of [[-8, 0], [21, 0], [22, 0], [52, 0], [71, 2.5], [93, 2.5]]) barrel(x, y, rr(-2.2, -1.4), rr(0.85, 1));
  for (const [x, y] of [[-3, 0], [37, 0], [46, 0], [80, 2.5]]) crateDecor(x, y, -1.9, rr(1, 1.3), rr(-0.3, 0.3));
  for (const x of [26, 49]) { const c = part(world, new THREE.TorusGeometry(0.4, 0.13, 6, 14), MAT.rope, [x, 0.13, -1.5], [1, 1, 1], [Math.PI / 2, 0, 0]); c.scale.set(1, 1, 0.6); }
  // cais elevado (68-96): bandeiras e estandartes
  banner(74, 7.5, -2.4, 1.4, 3.6, MAT.clothR, 1, true); banner(88, 7.5, -2.4, 1.4, 3.6, MAT.clothP, 1, true);
  pole(74, 2.5, -2.4, 5); pole(88, 2.5, -2.4, 5);
  for (let x = 69; x < 96; x += 2.2) inst('merlon1', GEO.box, MAT.inst, [x, 3.0, -2.2], null, [1.1, 1.0, 0.6], '#a08aa8');
  // corvos/silhuetas? — fumaça subindo do navio
  for (const [x, y, z] of [[35, 6, -18], [70, 5, -20]]) emitters.push({ x, y, z, kind: 'smoke', rate: 3, acc: 0, on: true, size: 3 });
  for (const [x, y] of [[30, 14], [62, 12], [78, 9]]) emitters.push({ x, y, z: -22, kind: 'fire', rate: 18, acc: 0, on: true, size: 2.2 });
}

function decorZone2() {
  // paredão de fundo com painéis ondulados (como na 4ª captura)
  const back = new THREE.Mesh(boxGeoUV(104, 50, 2, 4), MAT.sand); back.position.set(147, 11, -7.2); back.receiveShadow = true; world.add(back);
  const wave = new THREE.Mesh(boxGeoUV(46, 16, 0.4, 8), MAT.wave); wave.position.set(140, 4, -6.1); wave.receiveShadow = true; world.add(wave);
  const wave2 = new THREE.Mesh(boxGeoUV(16, 12, 0.4, 8), MAT.wave); wave2.position.set(105, 8, -6.1); world.add(wave2);
  for (const [x0, x1, y] of [[96, 198, 12.2], [96, 198, 21], [116, 164, -1.2]]) {
    part(world, GEO.box, MAT.sandTop, [(x0 + x1) / 2, y, -5.6], [x1 - x0, 0.9, 1.4]);
    part(world, GEO.box, MAT.sand, [(x0 + x1) / 2, y - 0.75, -5.8], [x1 - x0, 0.6, 1.0]);
  }
  // colunas
  for (let x = 100; x < 198; x += 13) {
    const yb = x > 118 && x < 162 ? -3 : x >= 175 ? 10 : 2.5;
    part(world, GEO.cyl, MAT.sandTop, [x, (yb + 12) / 2, -5.2], [0.75, 12 - yb, 0.75]);
    part(world, GEO.box, MAT.sand, [x, yb + 0.3, -5.2], [2, 0.6, 2]); part(world, GEO.box, MAT.sand, [x, 11.3, -5.2], [2, 0.6, 2]);
  }
  // janelas em arco com luz quente
  for (const x of [108, 127, 153, 186]) {
    const wy = 16.5;
    part(world, GEO.box, MAT.sandTop, [x, wy, -6.05], [3.6, 5.6, 0.3]);
    const win = new THREE.Mesh(GEO.box, MAT.window); win.scale.set(2.6, 4.2, 0.1); win.position.set(x, wy - 0.3, -5.85); world.add(win);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(1.3, 16, 0, Math.PI), MAT.window); arch.position.set(x, wy + 1.8, -5.79); world.add(arch);
    lightShaft(x + 3, wy + 1, -3, 3.2, 20, -0.35);
  }
  // canos azuis pendurados
  for (const x of [118, 133, 147, 158]) {
    part(world, GEO.cyl6, MAT.teal, [x, 10, -4.4], [0.16, 4.5, 0.16]);
    part(world, GEO.cyl6, MAT.gold, [x, 12.1, -4.4], [0.24, 0.3, 0.24]); part(world, GEO.cyl6, MAT.teal, [x, 7.6, -4.4], [0.22, 0.3, 0.22]);
  }
  // pilares escuros de primeiro plano
  // topo da muralha (175-197)
  for (let x = 176; x < 197; x += 2.3) inst('merlon2', GEO.box, MAT.inst, [x, 10.6, -2.3], null, [1.2, 1.3, 0.7], '#e0aa70');
  banner(184, 15.5, -2.6, 1.5, 4.2, MAT.clothR);
  pole(184, 10, -2.6, 5.5);
  for (const [x, y] of [[100, 2.5], [161, 2.5], [173, 2.5]]) brazier(x, y, -2.2, 'fire');
  for (const [x, y] of [[103, 2.5], [117, 2.5], [189, 10]]) barrel(x, y, -1.9);
  // correntes penduradas sobre o fosso
  for (const x of [128, 140, 152]) for (let i = 0; i < 12; i++) inst('chain', GEO.chain, MAT.inst, [x, 16 - i * 0.32, -1], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.15, '#3a3440');
}

function bazarHouses(x0, x1, seed) {
  let x = x0; const rnd = mulberry(seed);
  while (x < x1) {
    const w = 5 + rnd() * 4, h = 7 + rnd() * 7;
    const hm = new THREE.Mesh(boxGeoUV(w, h, 5, 4), MAT.bazar); hm.position.set(x + w / 2, 4 + h / 2 - 0.5, -14); hm.receiveShadow = true; world.add(hm);
    part(world, GEO.box, MAT.bazarTop, [x + w / 2, 4 + h - 0.4, -14], [w + 0.4, 0.5, 5.4]);
    if (rnd() < 0.5) { const dm = rnd() < 0.5 ? MAT.teal : MAT.bazarTop, r = Math.min(w * 0.36, 2.3); part(world, GEO.cyl, MAT.bazarTop, [x + w / 2, 4 + h, -14], [r * 1.03, 0.5, r * 1.03]); part(world, GEO.hemi, dm, [x + w / 2, 4 + h + 0.24, -14], [r, w * 0.4, r]); }
    for (let i = 0; i < 2; i++) { const wn = new THREE.Mesh(GEO.box, rnd() < 0.6 ? MAT.windowG : MAT.iron); wn.scale.set(0.9, 1.4, 0.1); wn.position.set(x + w * (0.3 + i * 0.4), 4 + h * 0.6, -11.45); world.add(wn); }
    const aw = new THREE.Mesh(GEO.plane, rpick([MAT.clothR, MAT.clothB, MAT.clothG, MAT.clothP])); aw.scale.set(w * 0.8, 2.2, 1); aw.position.set(x + w / 2, 4 + h * 0.35, -10.6); aw.rotation.x = -0.9; world.add(aw);
    x += w + 0.4;
  }
}
function decorZone3() {
  buildCity(180, 260, -70, 0, '#3a4a20', 3, 6, 18);
  bazarHouses(194, 236, 31);
  // arcos do altar de medalhões (3ª captura)
  for (const ax of [207, 211, 215]) {
    part(world, GEO.box, MAT.bazar, [ax - 1.55, 7, -2.6], [0.7, 6, 1.6]); part(world, GEO.box, MAT.bazar, [ax + 1.55, 7, -2.6], [0.7, 6, 1.6]);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.35, 6, 18, Math.PI), MAT.bazarTop); arc.position.set(ax, 10, -2.6); arc.scale.z = 2.2; world.add(arc);
    part(world, GEO.box, MAT.iron, [ax, 7, -3.28], [2.3, 5.9, 0.12]);
  }
  part(world, GEO.box, MAT.bazarTop, [211, 12.2, -2.6], [10.6, 0.9, 1.8]);
  for (const sx of [203.5, 218.5]) { crescentStaff(sx, 4, -1.8, 5); banner(sx + (sx < 210 ? -0.9 : 0.9), 8.4, -1.9, 1.2, 3.4, sx < 210 ? MAT.clothB : MAT.clothR, 1, true); }
  // barraca + panos
  for (const [sx, mat] of [[200, MAT.clothG], [229, MAT.clothP]]) {
    for (const dx of [-1.5, 1.5]) pole(sx + dx, 4, -2.8, 3.6);
    const c = new THREE.Mesh(GEO.plane, mat); c.scale.set(3.6, 2.6, 1); c.position.set(sx, 7.4, -2.0); c.rotation.x = -1.0; c.castShadow = true; world.add(c);
    for (let i = 0; i < 3; i++) pot(sx - 1 + i, 4, -3.2);
  }
  brazier(199, 4, -2, 'green'); brazier(232, 4, -2, 'fire');
  // fonte de cura (recuada: o jogador passa na frente)
  part(world, GEO.cyl, MAT.bazarTop, [225, 4.35, -2.3], [1.4, 0.7, 1.4]);
  const wt = new THREE.Mesh(GEO.cyl, new THREE.MeshBasicMaterial({ color: '#7af0ff' })); wt.scale.set(1.15, 0.1, 1.15); wt.position.set(225, 4.72, -2.3); world.add(wt);
  part(world, GEO.cyl6, MAT.bazar, [225, 5.6, -2.3], [0.2, 1.8, 0.2]); part(world, GEO.sph, MAT.teal, [225, 6.6, -2.3], [0.35, 0.3, 0.35]);
  glowSprite(225, 5.2, -1.7, '#60e0ff', 4, 0.45);
  emitters.push({ x: 225, y: 6.7, z: -2.3, kind: 'water', rate: 30, acc: 0, on: true, size: 1 });
}

function decorZone4() {
  const back = new THREE.Mesh(boxGeoUV(96, 70, 2, 5), MAT.dark); back.position.set(280, 12, -10); back.receiveShadow = true; world.add(back);
  for (const [cx, w] of [[252, 20], [300, 30]]) { const wv = new THREE.Mesh(boxGeoUV(w, 14, 0.4, 8), MAT.waveDark); wv.position.set(cx, 8, -8.9); world.add(wv); }
  // andaimes
  for (let x = 236; x < 322; x += 6) {
    inst('scafV', GEO.box, MAT.inst, [x, 7, -4.2], null, [0.32, 26, 0.32], '#4a3028');
    for (const y of [9, 15.5]) inst('scafH', GEO.box, MAT.inst, [x + 3, y, -4.2], null, [6.1, 0.3, 0.3], '#3e2820');
    inst('scafD', GEO.box, MAT.inst, [x + 3, 12.2, -4.3], [0, 0, 0.83], [8.4, 0.2, 0.2], '#3e2820');
    for (let i = 0; i < 14; i++) inst('scafP', GEO.box, MAT.inst, [x + 0.22 + i * 0.42, 15.8, -4.2], null, [0.38, 0.12, 1.6], rpick(['#5a3a2a', '#4a3020', '#6a4430']));
  }
  // caixas penduradas (1ª captura): atrás do andaime, entre os postes, presas num trilho que sai do andaime
  inst('scafRail', GEO.box, MAT.inst, [279, 20, -6.3], null, [86, 0.32, 0.32], '#3e2820');
  for (let x = 236; x < 322; x += 6) inst('scafRailC', GEO.box, MAT.inst, [x, 20, -5.25], null, [0.26, 0.26, 2.1], '#3e2820');
  for (const [hx, hy, s] of [[239, 11, 1.5], [251, 13, 1.3], [263, 10.5, 1.6], [275, 14, 1.4], [287, 12, 1.5], [299, 11.5, 1.4], [317, 13, 1.3]]) {
    const hz = -6.3, g = new THREE.Group(); g.position.set(hx, 20, hz); world.add(g);
    part(g, GEO.box, MAT.iron, [0, -0.25, 0], [0.18, 0.3, 0.42]);
    beam(g, [0, -0.3, 0], [0, -(20 - hy) + s * 1.2, 0], 0.04, MAT.rope);
    const c = part(g, GEO.box, MAT.crate, [0, -(20 - hy), 0], [s, s, s]); c.rotation.y = 0.3;
    beam(g, [-s / 2, -(20 - hy) + s / 2, 0], [0, -(20 - hy) + s * 1.2, 0], 0.03, MAT.rope); beam(g, [s / 2, -(20 - hy) + s / 2, 0], [0, -(20 - hy) + s * 1.2, 0], 0.03, MAT.rope);
    const ph = hx; animated.push((t) => { g.rotation.z = Math.sin(t * 0.7 + ph) * 0.035; });
  }
  // fachos de luz
  for (const x of [244, 268, 296, 314]) lightShaft(x, 24, -2, 4, 26, 0.25, '#b8c8ff', 0.13);
  // primeiro plano
  for (const x of [237, 283, 319]) brazier(x, 4, -2, 'blue');
  banner(300, 13.5, -3.2, 2, 5, MAT.clothP); banner(310, 13.5, -3.2, 2, 5, MAT.clothR);
}

// ================================================================ FASE I — trechos novos (fase com o dobro do tamanho)
// Porto estendido (96–204): cais dos mercadores, segundo navio, docas sobre a água
function decorHarborExt() {
  buildCity(140, 260, -120, -4, '#5a1a2a', 41, 6, 22);
  buildCity(120, 232, -75, -3, '#6a2430', 42, 4, 14);
  buildShip(160, -26);
  for (let x = 96; x < 204; x += 0.5) inst('bgdock', GEO.box, MAT.inst, [x, -0.6, -9], [0, 0, rr(-0.05, 0.05)], [0.45, 0.16, 3.4], rpick(['#6a2a22', '#7a3226', '#5a2420']), { cast: false });
  for (let x = 98; x < 204; x += 3) { inst('bgpost', GEO.cyl6, MAT.inst, [x, -1.25, -7.4], null, [0.16, 1.4, 0.16], '#3a1e16', { cast: false }); foamRing(x, -7.4, -1.9, 0.45); }
  for (let i = 0; i < 22; i++) crateDecor(rr(98, 202), -0.5, rr(-10, -8), rr(0.9, 1.6), rr(0, 1));
  // estacas, barcos e destroços na água da frente
  for (const [x, z, n] of [[114, 6.4, 2], [129.5, 5.4, 1], [142, 7.0, 3], [153, 5.6, 1], [158, 6.8, 2], [171, 5.8, 1], [181, 6.6, 2], [189, 5.6, 1]]) {
    for (let k = 0; k < n; k++) mooringPile(x + k * 0.48, z + (k % 2) * 0.35, rr(0.2, 1.4) + (n > 1 ? 0.5 - k * 0.3 : 0), rr(-0.07, 0.07));
    if (n > 1) for (const yy of [-0.2, 0.25]) beam(world, [x - 0.05, yy, z + 0.15], [x + (n - 1) * 0.48 + 0.05, yy, z + 0.2], 0.05, MAT.rope);
  }
  rowboat(121, 9.5, 0.3); rowboat(163, 4.8, -0.25); buoy(136, 10); buoy(178, 9);
  flotsam(126, 11, 'barrel'); flotsam(147, 9.6, 'planks'); flotsam(168, 11.5, 'crate');
  for (const [a, b] of [[96, 110], [192, 204]]) { foamStrip(a, b, 2.68, -1.9, 1.1); inst('wetline', GEO.box, MAT.inst, [(a + b) / 2, -1.72, 2.69], null, [b - a, 0.36, 0.04], '#3a2830', { cast: false }); }
  // adereços
  for (const x of [118, 141, 166]) lampPost(x, 0, -1.8);
  lampPost(102, 2.5, -1.8); lampPost(182, 0, -1.8); lampPost(198, 2.5, -1.8);
  for (const [x, y] of [[112, 0], [125, 0], [134, 0], [147, 0], [162, 0], [178, 0], [189, 0], [200, 2.5]]) barrel(x, y, rr(-2.2, -1.4), rr(0.85, 1));
  for (const [x, y] of [[121, 0], [137, 0], [176, 0], [184, 0], [195, 2.5]]) crateDecor(x, y, -1.9, rr(1, 1.3), rr(-0.3, 0.3));
  for (const [x0, x1] of [[96, 110], [192, 204]]) for (let x = x0 + 1; x < x1; x += 2.2) inst('merlon1', GEO.box, MAT.inst, [x, 3.0, -2.2], null, [1.1, 1.0, 0.6], '#a08aa8');
  banner(194, 7.5, -2.4, 1.4, 3.6, MAT.clothP, 1, true); pole(194, 2.5, -2.4, 5);
  banner(202, 7.5, -2.4, 1.4, 3.6, MAT.clothR, 1, true); pole(202, 2.5, -2.4, 5);
  for (const [x, y, z] of [[150, 6, -18], [185, 5, -20]]) emitters.push({ x, y, z, kind: 'smoke', rate: 3, acc: 0, on: true, size: 3 });
  for (const [x, y] of [[140, 13], [172, 11]]) emitters.push({ x, y, z: -22, kind: 'fire', rate: 18, acc: 0, on: true, size: 2.2 });
}
// Rua do bazar (406–443): casas, barracas e lanternas antes do refúgio
function decorBazarStreet() {
  buildCity(398, 446, -72, 0, '#3a4a20', 43, 6, 18);
  bazarHouses(404, 440, 77);
  for (const [sx, mat] of [[414, MAT.clothR], [432, MAT.clothB]]) {
    for (const dx of [-1.5, 1.5]) pole(sx + dx, 4, -2.8, 3.6);
    const c = new THREE.Mesh(GEO.plane, mat); c.scale.set(3.6, 2.6, 1); c.position.set(sx, 7.4, -2.0); c.rotation.x = -1.0; c.castShadow = true; world.add(c);
    for (let i = 0; i < 3; i++) crateDecor(sx - 1 + i, 4, -3.2, 0.7, rr(-0.3, 0.3));
  }
  for (const x of [409, 423, 438]) lampPost(x, 4, -1.8);
  brazier(407, 4, -2, 'fire'); brazier(427, 4, -2, 'green');
  for (const [x, y] of [[411, 4], [420, 4], [435, 4]]) barrel(x, y, rr(-2.2, -1.6), rr(0.85, 1));
}
// Pátio estendido (656–696): muro roxo, torres em ruínas e sentinelas de pedra
function decorCourtyardExt() {
  buildCity(640, 702, -42, 0, '#3a0a1e', 44, 10, 26);
  const wall = new THREE.Mesh(boxGeoUV(48.5, 10, 2, 4), MAT.purple); wall.position.set(680.2, 9, -7.45); wall.receiveShadow = true; world.add(wall);
  part(world, GEO.box, MAT.purpleTop, [680, 14.1, -6.62], [48, 0.5, 0.6]); part(world, GEO.box, MAT.purpleTop, [680, 4.3, -6.22], [48, 0.6, 1.2]);
  for (const [tx, th] of [[662, 20], [684, 14]]) { part(world, GEO.box, toonC('#4a1428'), [tx, th / 2, -20], [5, th, 5]); for (let i = 0; i < 3; i++) part(world, GEO.box, toonC('#4a1428'), [tx - 1.8 + i * 1.8, th + 0.6, -20], [1, 1.2, 5]); }
  for (const sx of [666, 670, 686]) statueFigure(sx, 4.6, -6, 1.7, { ry: -Math.PI / 2 + 0.35, p: { shL: [-0.7, 0, 0.25], elL: -1.3, shR: [-0.55, 0, -0.15], elR: -1.1 }, shield: true, spear: true }, MAT.statue);
  brazier(660, 4, -2, 'fire'); brazier(680, 4, -2, 'fire'); brazier(694, 4, -2, 'fire');
}

function decorZone5() {
  buildCity(300, 430, -40, 0, '#3a0a1e', 7, 10, 26);
  // muro em relevo (5ª captura)
  const wall = new THREE.Mesh(boxGeoUV(56, 10, 2, 4), MAT.purple); wall.position.set(358, 9, -7.4); wall.receiveShadow = true; world.add(wall);
  const top = new THREE.Mesh(boxGeoUV(26, 4, 1.9, 4), MAT.purple); top.position.set(357, 15.5, -7.45); world.add(top);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 2, 24, 1, false, -Math.PI / 2, Math.PI), MAT.purple); dome.rotation.x = Math.PI / 2; dome.rotation.z = Math.PI / 2; dome.position.set(357, 17.4, -7.4); dome.scale.set(1, 1, 0.5); world.add(dome);
  part(world, GEO.box, MAT.purpleTop, [358, 14.1, -6.6], [56.4, 0.5, 0.6]);
  part(world, GEO.box, MAT.purpleTop, [358, 4.3, -6.2], [56.4, 0.6, 1.2]);
  // procissão de estátuas
  const M = MAT.statue;
  statueFigure(340, 4.6, -6, 1.7, { ry: Math.PI / 2 - 0.3, p: { shR: [-1.1, 0, -0.2], elR: -0.8, shL: [-0.6, 0, 0.2], elL: -0.6, spine: [0.15, 0, 0] }, robe: true, hat: true, bowl: true }, M);
  statueFigure(343.5, 4.6, -6, 1.7, { ry: Math.PI / 2 - 0.3, p: { shR: [-1.3, 0, -0.2], elR: -1.0, spine: [0.2, 0, 0] }, robe: true, hat: true, bowl: true }, M);
  statueFigure(347, 4.6, -6, 1.7, { ry: Math.PI / 2 - 0.3, p: { shR: [-1.8, 0, -0.3], elR: -0.3, shL: [-1.8, 0, 0.3], elL: -0.3, spine: [0.5, 0, 0], hy: -0.25, knL: 1.2, hipL: [-1.0, 0, 0], knR: 1.6, hipR: [-0.2, 0, 0] }, robe: true }, M);
  // cavalo + cavaleiro com orbe (estátua equestre)
  equestrianStatue(356, 4.6, -6.2, M);
  // mastro e estandarte de pedra afastados da parede (antes o estandarte ficava colado nela e piscava)
  part(world, GEO.cyl6, M, [360.5, 9.45, -6.0], [0.07, 9, 0.07]); part(world, GEO.cone, M, [360.5, 14.15, -6.0], [0.14, 0.4, 0.14]); part(world, GEO.box, M, [360.5, 4.72, -6.0], [0.7, 0.24, 0.7]); part(world, GEO.box, M, [360.5, 4.92, -6.0], [0.42, 0.18, 0.42]); part(world, GEO.sph, M, [360.5, 5.06, -6.0], [0.15, 0.1, 0.15]); // base apoiada no parapeito
  { const fg = new THREE.PlaneGeometry(2.3, 1.3, 12, 4), pos = fg.attributes.position;
    for (let i = 0; i < pos.count; i++) { const u = (pos.getX(i) + 1.15) / 2.3; pos.setZ(i, Math.sin(u * 5.2) * 0.16 * u); pos.setY(i, pos.getY(i) - u * u * 0.18); }
    fg.computeVertexNormals(); const flag = new THREE.Mesh(fg, M.clone()); flag.material.side = THREE.DoubleSide; flag.position.set(361.68, 13.15, -5.95); flag.castShadow = true; world.add(flag); }
  for (const sx of [366, 369.5, 373]) statueFigure(sx, 4.6, -6, 1.7, { ry: -Math.PI / 2 + 0.35, p: { shL: [-0.7, 0, 0.25], elL: -1.3, shR: [-0.55, 0, -0.15], elR: -1.1 }, shield: true, spear: true, hat: sx === 369.5 }, M);
  // torres em ruínas
  for (const [tx, th] of [[326, 22], [338, 16], [388, 24], [400, 18]]) {
    part(world, GEO.box, toonC('#4a1428'), [tx, th / 2, -20], [5, th, 5]);
    for (let i = 0; i < 3; i++) part(world, GEO.box, toonC('#4a1428'), [tx - 1.8 + i * 1.8, th + 0.6, -20], [1, 1.2, 5]);
  }
  // pilares do portão
  for (const x of [337.5, 377.5]) { part(world, GEO.box, MAT.purpleTop, [x, 21, 0], [1.8, 2, 5.5]); }
  brazier(330, 4, -2, 'fire'); brazier(384, 4, -2, 'fire');
  // portal de saída
  const pg = new THREE.Group(); pg.position.set(392, 4, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.purple, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.purple, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.purpleTop); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}
