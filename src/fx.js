
// =====================================================================
//  EFEITOS: tinta, faíscas, arcos de corte, números, moedas, projéteis
// =====================================================================
const G = { time: 0, hitstop: 0, timeScale: 1, slowT: 0, slowS: 0.3, trauma: 0, flash: 0, hurtV: 0, shakeX: 0, shakeY: 0 };
function shake(v) { G.trauma = Math.min(1, G.trauma + v); }
function hitstop(t) { G.hitstop = Math.max(G.hitstop, t); }
function slowmo(t, s = 0.3) { G.slowT = Math.max(G.slowT, t); G.slowS = s; }
function screenFlash(v) { G.flash = Math.max(G.flash, v); }

// ---------------------------------------------------------------- partículas
const PARTS = [], PPOOL = [];
const partGeo = new THREE.PlaneGeometry(1, 1);
function spawnP(o) {
  let m = PPOOL.pop();
  if (!m) { m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ map: TX.dot, transparent: true, depthWrite: false, fog: false })); m.layers.set(LAYER_FX); m.frustumCulled = false; }
  const mt = m.material; mt.map = o.tex || TX.dot; mt.color.set(o.color || '#ffffff');
  mt.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; mt.depthTest = !o.noDepth;
  const z = o.z ?? 0.7;
  m.position.set(o.x, o.y, z); m.rotation.set(0, 0, o.rot ?? 0); m.renderOrder = o.order || 5;
  const p = { m, x: o.x, y: o.y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, grav: o.grav || 0, drag: o.drag || 0, life: o.life || 0.5, t: 0, s0: o.size ?? 0.3, s1: o.size2 ?? (o.size ?? 0.3), a: o.alpha ?? 1, vr: o.vr || 0, stretch: o.stretch || 0, fadeIn: o.fadeIn || 0, sx: o.sx || 1, wob: o.wob || 0, fadeAt: o.fadeAt ?? 0.55, ph: Math.random() * 10 };
  scene.add(m); PARTS.push(p); return p;
}
function updateParticles(dt) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const p = PARTS[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { scene.remove(p.m); PPOOL.push(p.m); PARTS[i] = PARTS[PARTS.length - 1]; PARTS.pop(); continue; }
    const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; p.vy -= p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.wob) p.x += Math.sin(G.time * 7 + p.ph) * p.wob * dt;
    const e = 1 - Math.pow(1 - k, 2.4), s = lerp(p.s0, p.s1, e);
    p.m.position.set(p.x, p.y, p.z);
    if (p.stretch) { const sp = Math.hypot(p.vx, p.vy); p.m.scale.set(s * (1 + sp * p.stretch), s, 1); p.m.rotation.z = Math.atan2(p.vy, p.vx); }
    else { p.m.scale.set(s * p.sx, s, 1); p.m.rotation.z += p.vr * dt; }
    let a = p.a * (1 - sstep(p.fadeAt, 1, k)); if (p.fadeIn) a *= sstep(0, p.fadeIn, k);
    p.m.material.opacity = a;
  }
}
const INK = { red: ['#e0362c', '#ff6a4c', '#b01e1e', '#ff8a5a'], dark: '#14060c' };
function inkSplash(x, y, dir, power = 1, palette = INK.red) {
  spawnP({ tex: TX.splat, color: palette[0], x: x + dir * 0.3, y, z: 0.35, size: 0.6 * power, size2: 2.6 * power, life: 0.5, rot: rand(0, TAU), vr: dir * 2, fadeAt: 0.4 });
  spawnP({ tex: TX.splat, color: palette[1], x: x + dir * 0.9, y: y + rand(-0.3, 0.3), z: 0.45, size: 0.3 * power, size2: 1.5 * power, life: 0.4, rot: rand(0, TAU), vr: -dir * 3, fadeAt: 0.4 });
  const n = Math.round(9 * power);
  for (let i = 0; i < n; i++) spawnP({ tex: pick(TX.blobs), color: pick(palette), x, y: y + rand(-0.2, 0.3), z: rand(0.3, 1.0), vx: dir * rand(3, 11) + rand(-2, 2), vy: rand(-2, 7), grav: 16, drag: 2.5, size: rand(0.2, 0.55) * Math.sqrt(power), size2: rand(0.05, 0.18), life: rand(0.35, 0.75), rot: rand(0, TAU), vr: rand(-8, 8) });
  for (let i = 0; i < 5; i++) spawnP({ tex: TX.dot, color: INK.dark, x: x + rand(-0.4, 0.4), y: y + rand(-0.3, 0.5), z: 0.9, vx: dir * rand(1, 6), vy: rand(0, 5), grav: 12, drag: 1.5, size: rand(0.08, 0.2), size2: 0.04, life: rand(0.4, 0.8) });
  for (let i = 0; i < 6; i++) spawnP({ tex: TX.shard, color: '#ffffff', x, y: y + rand(0, 0.5), z: 1.0, vx: dir * rand(8, 16) + rand(-3, 3), vy: rand(-4, 7), drag: 4, size: rand(0.25, 0.5), size2: 0.05, life: rand(0.18, 0.3), stretch: 0.02 });
}
function sparks(x, y, dir, n = 8, color = '#ffe080') {
  for (let i = 0; i < n; i++) spawnP({ tex: TX.dot, color, add: true, x, y, z: 1.1, vx: dir * rand(3, 12) + rand(-4, 4), vy: rand(-3, 8), grav: 18, drag: 1.5, size: rand(0.06, 0.12), size2: 0.03, life: rand(0.2, 0.45), stretch: 0.06 });
  spawnP({ tex: TX.star, color: '#ffffff', add: true, x, y, z: 1.2, size: 0.4, size2: 1.6, life: 0.14, rot: rand(0, 1) });
  spawnP({ tex: TX.glow, color, add: true, x, y, z: 1.1, size: 2.2, size2: 0.4, life: 0.18 });
}
function dust(x, y, n = 4, dir = 0, big = 1) {
  for (let i = 0; i < n; i++) spawnP({ tex: TX.puff, color: '#f4ece4', x: x + rand(-0.3, 0.3), y: y + rand(0, 0.2), z: rand(0.2, 1.2), vx: (dir ? -dir * rand(1, 4) : rand(-2.5, 2.5)) * big, vy: rand(0.4, 1.8), drag: 3, size: rand(0.25, 0.45) * big, size2: rand(0.05, 0.15) * big, life: rand(0.35, 0.6), rot: rand(0, TAU) });
}
function glowFlash(x, y, size, color, life = 0.2, z = 1.0) { spawnP({ tex: TX.glow, color, add: true, x, y, z, size, size2: size * 0.3, life }); }
function ringFX(x, y, size, color, life = 0.4, z = 0.8) { spawnP({ tex: TX.ring, color, add: true, x, y, z, size: size * 0.2, size2: size, life, fadeAt: 0.2 }); }
function starText(x, y) { for (let i = 0; i < 3; i++) spawnP({ tex: TX.star, color: '#fff3a0', add: true, x: x + rand(-0.4, 0.4), y: y + rand(-0.2, 0.2), z: 1.2, size: 0.3, size2: 0.05, life: 0.6, vr: 6, vy: 1 }); }
function dashStreak(x, y, dir) {
  spawnP({ tex: TX.streak, color: '#ffe68a', add: true, x: x - dir * 1.6, y: y + 0.6, z: 0.3, size: 0.9, size2: 0.4, sx: dir * 4.2, life: 0.28, fadeAt: 0.1 });
  spawnP({ tex: TX.streak, color: '#ffffff', add: true, x: x - dir * 1.3, y: y + 0.6, z: 0.35, size: 0.35, size2: 0.1, sx: dir * 5, life: 0.2, fadeAt: 0.1 });
}
const ARCANE = ['#b05aff', '#6af0ff', '#e0b0ff', '#3a1a8a'];
function deathInk(x, y, s = 1, pal) {
  const P = pal || [INK.dark, '#3a0a14', '#d8342a', '#5a0a14'];
  for (let i = 0; i < 3; i++) spawnP({ tex: TX.splat, color: pick([P[0], P[1], P[2]]), x: x + rand(-0.6, 0.6) * s, y: y + rand(0.3, 1.5) * s, z: 0.3 + i * 0.1, size: 0.5 * s, size2: rand(2.2, 3.2) * s, life: rand(0.5, 0.8), rot: rand(0, TAU), vr: rand(-2, 2) });
  for (let i = 0; i < 18 * s; i++) spawnP({ tex: pick(TX.blobs), color: pick([P[0], P[2], P[3]]), x: x + rand(-0.4, 0.4) * s, y: y + rand(0.3, 1.6) * s, z: rand(0.3, 1.1), vx: rand(-9, 9), vy: rand(-1, 10), grav: 18, drag: 1.8, size: rand(0.2, 0.6), size2: 0.05, life: rand(0.5, 1.0), rot: rand(0, TAU), vr: rand(-6, 6) });
}

// ---------------------------------------------------------------- arcos de corte (shader)
const ARCDEF = {
  a1: { a0: 2.3, a1: -0.95, r0: 0.35, r1: 2.25, dur: 0.17 },
  a2: { a0: -1.3, a1: 2.0, r0: 0.35, r1: 2.15, dur: 0.17 },
  a3: { a0: 2.8, a1: -1.6, r0: 0.4, r1: 2.75, dur: 0.22 },
  air: { a0: 2.0, a1: -1.6, r0: 0.3, r1: 2.0, dur: 0.16 },
  kick: { a0: -0.7, a1: 0.5, r0: 0.3, r1: 1.4, dur: 0.12 },
  spin: { a0: 0, a1: TAU, r0: 0.6, r1: 2.9, dur: 0.24 },
  boss: { a0: 2.2, a1: -1.0, r0: 0.6, r1: 3.6, dur: 0.2 },
  enemy: { a0: 2.2, a1: -0.9, r0: 0.3, r1: 1.9, dur: 0.18 },
};
function arcGeo(d, seg = 36) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = lerp(d.a0, d.a1, t); for (const j of [0, 1]) { const r = j ? d.r1 : d.r0; pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); uv.push(t, j); } }
  for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
for (const k in ARCDEF) ARCDEF[k].geo = arcGeo(ARCDEF[k], k === 'spin' ? 64 : 36);
const ARCS = [];
function makeArcMesh() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { prog: { value: 0 }, fade: { value: 1 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color('#1a0408') }, tailLen: { value: 0.75 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      uniform float prog, fade, tailLen; uniform vec3 c1,c2,c3; varying vec2 vUv;
      float h(float x){ return fract(sin(x*91.7)*43758.5); }
      void main(){
        float head=prog, tail=prog-tailLen;
        if(vUv.x>head || vUv.x<tail) discard;
        float w=clamp((vUv.x-tail)/(head-tail),0.,1.); w=pow(w,0.75);
        float rag = h(floor(vUv.x*40.))*0.12*(1.-w);
        float cut=1.-w*0.95+rag;
        if(vUv.y<cut) discard;
        float rel=(vUv.y-cut)/(1.-cut+1e-3);
        vec3 col=mix(c1, c2, smoothstep(0.7,0.9,rel));
        col=mix(c3, col, smoothstep(0.0,0.14,rel));
        gl_FragColor=vec4(col, fade);
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(ARCDEF.a1.geo, mat); m.layers.set(LAYER_FX); m.renderOrder = 8; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { m, mat, t: 0, dur: 0.2, on: false, owner: null, ox: 0, oy: 0 };
}
for (let i = 0; i < 8; i++) ARCS.push(makeArcMesh());
function slashArc(kind, owner, dir, oy, c1 = '#e8302a', c2 = '#fff4d0', scale = 1, z = 0.8) {
  const d = ARCDEF[kind]; const a = ARCS.find((q) => !q.on) || ARCS[0];
  a.on = true; a.t = 0; a.dur = d.dur; a.owner = owner; a.oy = oy; a.z = z;
  a.m.geometry = d.geo; a.m.visible = true; a.m.scale.set(dir * scale, scale, 1);
  a.mat.uniforms.c1.value.set(c1); a.mat.uniforms.c2.value.set(c2); a.mat.uniforms.tailLen.value = kind === 'spin' ? 0.55 : 0.75;
  a.mat.uniforms.prog.value = 0; a.mat.uniforms.fade.value = 1;
  a.m.position.set(owner.x, owner.y + oy, z);
}
function updateArcs(dt) {
  for (const a of ARCS) {
    if (!a.on) continue; a.t += dt; const k = a.t / a.dur;
    a.mat.uniforms.prog.value = k * 1.0; a.mat.uniforms.fade.value = 1 - sstep(1.2, 1.75, k);
    if (a.owner) a.m.position.set(a.owner.x, a.owner.y + a.oy, a.z);
    if (k > 1.75) { a.on = false; a.m.visible = false; }
  }
}

// ---------------------------------------------------------------- números de dano (DOM)
const dmgLayer = $('dmgLayer'); const NUMS = []; const _pv = new THREE.Vector3();
function worldToScreen(x, y, z = 0) { _pv.set(x, y, z).project(camera); return [(_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight, _pv.z]; }
function popText(x, y, text, kind = '') {
  const el = document.createElement('div'); el.className = 'dn ' + kind; el.textContent = text; dmgLayer.appendChild(el);
  NUMS.push({ el, x: x + rand(-0.3, 0.3), y, vx: rand(-0.8, 0.8), vy: kind === 'word' ? 1.6 : 3.6, t: 0, life: kind === 'word' ? 1.1 : 0.85, kind });
}
function updateNums(dt) {
  for (let i = NUMS.length - 1; i >= 0; i--) {
    const n = NUMS[i]; n.t += dt; if (n.t > n.life) { n.el.remove(); NUMS.splice(i, 1); continue; }
    n.vy -= (n.kind === 'word' ? 1 : 7) * dt; n.x += n.vx * dt; n.y += n.vy * dt;
    const [sx, sy] = worldToScreen(n.x, n.y, 0.5);
    const k = n.t / n.life; const sc = n.t < 0.08 ? lerp(1.8, 1, n.t / 0.08) : 1;
    n.el.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%) scale(${sc}) rotate(${n.kind === 'word' ? -4 : 0}deg)`;
    n.el.style.opacity = 1 - sstep(0.65, 1, k);
  }
}

// ---------------------------------------------------------------- moedas
const COINS = [];
const coinGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.07, 16);
const coinMat = toon('#ffc830', { emissive: '#6a3a00' });
const coinRim = toon('#c07a10');
function makeCoinMesh() {
  const g = new THREE.Group(); const m = new THREE.Mesh(coinGeo, coinMat); m.rotation.x = Math.PI / 2; g.add(m);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 6, 16), coinRim); g.add(r);
  scene.add(g); return g;
}
function spawnCoin(x, y, value, staticC = false, vx = 0, vy = 0) {
  const c = { x, y, vx, vy, w: 0.3, h: 0.3, value, t: 0, static: staticC, m: makeCoinMesh(), dropT: 0 };
  c.m.position.set(x, y, 0.2); COINS.push(c); return c;
}
function dropCoins(x, y, total) {
  let left = total;
  while (left > 0) { const v = left >= 10 && Math.random() < 0.4 ? 10 : 5; left -= v; spawnCoin(x, y + 0.6, Math.max(1, v + Math.min(0, left)), false, rand(-5, 5), rand(5, 11)); }
}
function updateCoins(dt, player) {
  for (let i = COINS.length - 1; i >= 0; i--) {
    const c = COINS[i]; c.t += dt;
    const px = player.x, py = player.y + 0.9, dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy);
    if (c.static) {
      c.m.rotation.y += dt * 3; c.m.position.set(c.x, c.y + Math.sin(c.t * 3 + c.x) * 0.1, 0);
      if (d < 0.85 && !player.dead) { collectCoin(c); COINS.splice(i, 1); }
      continue;
    }
    if (c.t > 0.45 && d < (player.relics.has('ima') ? 8 : 4.2) && !player.dead) {
      const sp = 22 * (1 - d / 5) + 6; c.vx = damp(c.vx, dx / d * sp, 10, dt); c.vy = damp(c.vy, dy / d * sp, 10, dt);
      c.x += c.vx * dt; c.y += c.vy * dt;
    } else {
      c.vy -= 30 * dt; const pvy = c.vy; moveBody(c, dt);
      if (c.onGround) { c.vy = Math.abs(pvy) > 3 ? -pvy * 0.45 : 0; c.vx *= 0.85; }
      if (c.y < -30) { COINS.splice(i, 1); scene.remove(c.m); continue; }
    }
    c.m.rotation.y += dt * 8; c.m.position.set(c.x, c.y + (c.onGround ? 0.32 : 0.2), 0.3); // raio da moeda ~0.25: centro acima do chão para não afundar
    if (d < 0.7 && c.t > 0.3 && !player.dead) { collectCoin(c); COINS.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- emissores (fogo, fumaça, água) + partículas ambientes
const FLAMEC = { fire: ['#fff0a0', '#ffb030', '#ff6a20'], green: ['#d8ffd0', '#50ff90', '#18c060'], blue: ['#e0f0ff', '#6aa0ff', '#2a50ff'], gold: ['#fff8d0', '#ffd860', '#ff9a20'] };
function updateEmitters(dt, cx) {
  for (const e of emitters) {
    if (!e.on || Math.abs(e.x - cx) > 46) continue;
    e.acc += e.rate * dt;
    while (e.acc >= 1) {
      e.acc -= 1; const s = e.size || 1;
      if (e.kind === 'smoke') spawnP({ tex: TX.dot, color: '#2a1018', x: e.x + rand(-1, 1) * s, y: e.y, z: e.z, vx: rand(0.2, 1), vy: rand(1.5, 2.5), size: 1.5 * s, size2: 5 * s, life: 5, alpha: 0.35, fadeIn: 0.1, fadeAt: 0.4 });
      else if (e.kind === 'water') spawnP({ tex: TX.dot, color: '#a0f8ff', add: true, x: e.x, y: e.y, z: e.z + 0.5, vx: rand(-0.9, 0.9), vy: rand(2, 3.5), grav: 9, size: 0.14, size2: 0.06, life: 0.7 });
      else { const c = FLAMEC[e.kind] || FLAMEC.fire; spawnP({ tex: TX.flame, color: pick(c), add: true, x: e.x + rand(-0.25, 0.25) * s, y: e.y + rand(0, 0.2), z: e.z + rand(-0.2, 0.2), vx: rand(-0.3, 0.3), vy: rand(1.4, 3) * s, size: rand(0.45, 0.75) * s, size2: 0.08, life: rand(0.4, 0.75), wob: 1.2, rot: rand(-0.2, 0.2) }); }
    }
    if (e.glow) e.glow.material.opacity = e.on ? 0.5 + Math.sin(G.time * 11 + e.x) * 0.08 + Math.sin(G.time * 27 + e.x) * 0.05 : 0;
  }
}
const AMB_N = 240; const ambPos = new Float32Array(AMB_N * 3); const ambPh = new Float32Array(AMB_N);
for (let i = 0; i < AMB_N; i++) { ambPos[i * 3] = rand(-25, 25); ambPos[i * 3 + 1] = rand(-12, 14); ambPos[i * 3 + 2] = rand(-6, 7); ambPh[i] = rand(0, 100); }
const ambGeo = new THREE.BufferGeometry(); ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
const ambMat = new THREE.PointsMaterial({ size: 0.2, map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ff9a40', fog: false });
const ambPts = new THREE.Points(ambGeo, ambMat); ambPts.layers.set(LAYER_FX); ambPts.frustumCulled = false; scene.add(ambPts);
const AMBC = [new THREE.Color('#ff8a3a'), new THREE.Color('#ffe0a0'), new THREE.Color('#d8ff70'), new THREE.Color('#a0c0ff'), new THREE.Color('#ff5a3a')];
function updateAmbient(dt, cx, cy, zi, zx) {
  const type = ZONES[zi].amb; ambMat.color.lerp(ZONES[zi]._ambC || AMBC[zi] || AMBC[0], 1 - Math.exp(-dt * 2)); ambMat.size = type === 2 ? 0.26 : type === 4 ? 0.3 : 0.18; ambMat.blending = type === 4 ? THREE.NormalBlending : THREE.AdditiveBlending;
  for (let i = 0; i < AMB_N; i++) {
    const k = i * 3; let x = ambPos[k], y = ambPos[k + 1]; const ph = ambPh[i];
    if (type === 0) { y += (1.2 + (ph % 1)) * dt; x += Math.sin(G.time * 1.3 + ph) * 0.6 * dt + 0.4 * dt; }
    else if (type === 1) { y += Math.sin(G.time * 0.5 + ph) * 0.15 * dt; x += 0.25 * dt; }
    else if (type === 2) { x += Math.sin(G.time * 0.9 + ph) * 0.8 * dt; y += Math.cos(G.time * 0.7 + ph * 1.3) * 0.6 * dt; }
    else if (type === 4) { y -= (2.2 + (ph % 1) * 1.5) * dt; x += (Math.sin(G.time * 0.8 + ph) * 0.8 - 0.6) * dt; }
    else { y -= 0.35 * dt; x += Math.sin(G.time * 0.4 + ph) * 0.2 * dt; }
    if (x < cx - 26) x += 52; if (x > cx + 26) x -= 52; if (y < cy - 12) y += 26; if (y > cy + 14) y -= 26;
    ambPos[k] = x; ambPos[k + 1] = y;
  }
  ambGeo.attributes.position.needsUpdate = true;
}

// ---------------------------------------------------------------- projéteis
const PROJ = [];
function arrowMesh(color = '#6a4a2a') {
  const g = new THREE.Group();
  part(g, GEO.cyl6, toonC(color), [0, 0, 0], [0.03, 1.0, 0.03], [0, 0, Math.PI / 2]);
  part(g, GEO.cone, toonC('#b0b0c0'), [0.55, 0, 0], [0.07, 0.22, 0.07], [0, 0, -Math.PI / 2]);
  part(g, GEO.box, toonC('#c02828'), [-0.45, 0, 0], [0.2, 0.14, 0.02]);
  scene.add(g); return g;
}
function daggerMesh() {
  const g = new THREE.Group();
  part(g, GEO.box, toonC('#e8eef8', { emissive: '#ff6a20', emissiveIntensity: 0.6 }), [0.15, 0, 0], [0.55, 0.1, 0.03]);
  part(g, GEO.cone, toonC('#e8eef8'), [0.48, 0, 0], [0.05, 0.14, 0.02], [0, 0, -Math.PI / 2]);
  part(g, GEO.box, MAT.gold, [-0.12, 0, 0], [0.05, 0.24, 0.06]); part(g, GEO.box, toonC('#3a1a10'), [-0.25, 0, 0], [0.2, 0.06, 0.06]);
  scene.add(g); return g;
}
function spawnArrow(x, y, vx, vy) { const p = { kind: 'arrow', x, y, vx, vy, w: 0.5, h: 0.2, life: 3, dmg: 12, friendly: false, m: arrowMesh(), stuck: 0 }; PROJ.push(p); return p; }
function spawnDagger(x, y, vx, vy) { const p = { kind: 'dagger', x, y, vx, vy, w: 0.5, h: 0.3, life: 1.2, dmg: 14, friendly: true, m: daggerMesh(), hit: new Set() }; PROJ.push(p); SFX.fire(); return p; }
const _crystalGeo = (() => { const g = new THREE.ConeGeometry(1, 1, 4, 1); g.translate(0, 0.5, 0); return g; })();
const _arcMat = { body: null, core: null };
function spawnShock(x, y, dir, speed, dmg = 16, h = 1.3, theme) {
  const g = new THREE.Group(); scene.add(g);
  if (theme === 'arcane') {
    // onda de cristais roxos com núcleo ciano: mais espinhos, maiores, crescendo e pulsando
    if (!_arcMat.body) { _arcMat.body = toon('#8a4ae8', { emissive: '#3a0a7a', emissiveIntensity: 0.9 }); _arcMat.core = new THREE.MeshBasicMaterial({ color: '#7af8ff', fog: false }); }
    const kids = [];
    for (let i = 0; i < 11; i++) {
      const hh = h * 1.7 * (1 - i * 0.065) * rand(0.75, 1.1), c = new THREE.Group();
      c.position.set(-i * 0.3 * dir + rand(-0.1, 0.1), 0, rand(-1.3, 1.3)); c.rotation.set(rand(-0.25, 0.25), rand(0, TAU), -dir * rand(0.15, 0.45));
      const b = new THREE.Mesh(_crystalGeo, _arcMat.body); b.scale.set(0.32, hh, 0.32); b.castShadow = true; c.add(b);
      const k = new THREE.Mesh(_crystalGeo, _arcMat.core); k.scale.set(0.2, hh * 1.18, 0.2); k.position.x = 0.06; c.add(k);
      c.userData = { ph: rand(0, 6), d: i * 0.025 }; g.add(c); kids.push(c);
    }
    const glow = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: TX.glow, color: '#9a5aff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.set(4.2, 2.4, 1); glow.position.set(-dir * 1.2, 0.8, 0.6); glow.layers.set(LAYER_FX); g.add(glow);
    const p = { kind: 'shock', arcane: true, x, y, vx: dir * speed, vy: 0, w: 1.3, h: h * 1.4, life: 2.2, dmg, friendly: false, m: g, kids, t: 0 };
    ringFX(x, y + 0.3, 4, '#6af0ff', 0.3); PROJ.push(p); return p;
  }
  for (let i = 0; i < 5; i++) part(g, GEO.cone, toonC(i % 2 ? '#ffb24a' : '#ff6a2a', { emissive: '#6a1a00' }), [-i * 0.35 * dir, 0, rand(-1, 1)], [0.3, h * (1 - i * 0.15) * 1.2, 0.3], [0, 0, -dir * 0.3]);
  const p = { kind: 'shock', x, y, vx: dir * speed, vy: 0, w: 0.9, h, life: 2.2, dmg, friendly: false, m: g };
  PROJ.push(p); return p;
}
function spawnWind(x, y, dir) {
  const p = { kind: 'wind', x, y, vx: dir * 4, vy: 0, w: 3.2, h: 1.6, life: 0.35, dmg: 15, friendly: true, m: new THREE.Group(), hit: new Set() };
  scene.add(p.m); PROJ.push(p);
  for (let i = 0; i < 6; i++) spawnP({ tex: TX.streak, color: '#c8ffe8', add: true, x: x + rand(-1.4, 1.4), y: y + rand(0.2, 1.4), z: 0.9, size: 0.25, size2: 0.05, sx: dir * 6, vx: dir * 6, life: 0.3 });
  return p;
}
function spawnOrb(x, y, vx, vy, dmg = 14, theme) {
  const g = new THREE.Group(); scene.add(g);
  if (theme === 'arcane') {
    // orbe arcana: núcleo branco-ciano, casca roxa, halo aditivo e anel girando
    const add = (map, color, s, op) => { const m = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.set(s, s, 1); m.layers.set(LAYER_FX); g.add(m); return m; };
    add(TX.glow, '#8a4aff', 3.4, 0.9); const ring = add(TX.ring, '#6af0ff', 1.6, 0.9);
    const shell = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: '#a060ff', transparent: true, opacity: 0.85 })); shell.scale.setScalar(0.42); g.add(shell);
    const core = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: '#e8ffff' })); core.scale.setScalar(0.24); g.add(core);
    add(TX.glow, '#c8ffff', 1.3, 1);
    const p = { kind: 'orb', arcane: true, x, y, vx, vy, w: 0.7, h: 0.7, life: 4, dmg, friendly: false, m: g, shell, ring }; PROJ.push(p);
    glowFlash(x, y, 3.5, '#9a5aff', 0.25); return p;
  }
  const core = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: '#fff0c0' })); core.scale.setScalar(0.22); g.add(core);
  const shell = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0.7 })); shell.scale.setScalar(0.36); g.add(shell);
  const p = { kind: 'orb', x, y, vx, vy, w: 0.6, h: 0.6, life: 4, dmg, friendly: false, m: g }; PROJ.push(p); return p;
}
function removeProj(i) { const p = PROJ[i]; scene.remove(p.m); PROJ.splice(i, 1); }
