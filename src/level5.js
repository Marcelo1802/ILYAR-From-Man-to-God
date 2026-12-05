// =====================================================================
//  FASE V — O PALÁCIO DA AMPULHETA
//  portão de ishtar → salão das engrenagens → câmara do relojoeiro → ampulheta partida → trono do tempo
// =====================================================================
const ZONES5 = [
  { x: -999, a: 'Fase V · Capítulo I', name: 'Portão de Ishtar', skyTop: '#22306a', skyMid: '#d8804a', skyHor: '#ffd88a', c1: '#5a3a6a', c2: '#f0a868', sun: '#fff0c0', sunAmt: 1.0, sunX: 0.7, sunY: 0.38, fog: '#e0a070', fogN: 34, fogF: 170, hs: '#ffe0b0', hg: '#3a2448', hi: 1.35, dl: '#fff0d0', di: 2.2, ink: '#120818', amb: 2, ambC: '#ffe8a0' },
  { x: 236, a: 'Capítulo II', name: 'A Torre das Engrenagens', skyTop: '#140a04', skyMid: '#4a2a10', skyHor: '#b8742a', c1: '#24140a', c2: '#8a5a26', sun: '#ffd890', sunAmt: 0.3, sunX: 0.5, sunY: 0.6, fog: '#6a4220', fogN: 30, fogF: 140, hs: '#ffd8a0', hg: '#1a0c04', hi: 1.4, dl: '#ffe8c0', di: 1.9, ink: '#100804', amb: 1, ambC: '#ffc870' },
  { x: 441, a: 'Refúgio', name: 'Câmara do Relojoeiro', skyTop: '#10080a', skyMid: '#4a2a2a', skyHor: '#d0905a', c1: '#1a0e0c', c2: '#8a5a3a', sun: '#fff0c0', sunAmt: 0.4, sunX: 0.6, sunY: 0.5, fog: '#7a5038', fogN: 30, fogF: 150, hs: '#ffe0b0', hg: '#1a0c08', hi: 1.35, dl: '#fff0d0', di: 2.0, ink: '#120806', amb: 2, ambC: '#ffd080' },
  { x: 459, a: 'Capítulo III', name: 'A Ampulheta Partida', skyTop: '#0a0420', skyMid: '#4a2a6a', skyHor: '#e8a860', c1: '#1a0a30', c2: '#a0608a', sun: '#ffe8b0', sunAmt: 0.6, sunX: 0.45, sunY: 0.55, fog: '#6a4a7a', fogN: 30, fogF: 150, hs: '#ffe0c0', hg: '#140828', hi: 1.4, dl: '#fff0d8', di: 2.0, ink: '#0a0414', amb: 0, ambC: '#ffd890' },
  { x: 609, a: 'Capítulo IV', name: 'O Trono do Tempo', skyTop: '#06020e', skyMid: '#2a1438', skyHor: '#c88a3a', c1: '#100818', c2: '#6a3a4a', sun: '#ffd890', sunAmt: 0.5, sunX: 0.5, sunY: 0.75, fog: '#4a2a3a', fogN: 34, fogF: 170, hs: '#ffe0a0', hg: '#100610', hi: 1.4, dl: '#fff0d0', di: 2.0, ink: '#06020a', amb: 0, ambC: '#ffcf70' },
];
const RELICS5 = [
  { id: 'ampulheta', name: 'Ampulheta Partida', rar: 'Lendário', desc: 'Quando sua vida cai abaixo de <em>30%</em>, o tempo dos inimigos <em>desacelera</em> por 4 segundos. Recarrega em 30 s.', price: 200, color: '#ffd060', x: 445, y: 33 },
  { id: 'eco', name: 'Eco do Tempo', rar: 'Raro', desc: 'Cada inimigo derrotado libera um <em>eco</em> que corta quem estiver por perto (20 de dano).', price: 160, color: '#80e8ff', x: 449, y: 33 },
  { id: 'relogio', name: 'Relógio do Sultão', rar: 'Incomum', desc: 'Sua <em>energia especial</em> se recarrega sozinha com o tempo.', price: 120, color: '#e8a040', x: 453, y: 33 },
];
const PROMPTS5 = [
  { x0: -12, x1: 14, html: 'Fase V — as <em>cascatas de areia</em> pulsam: elas te jogam para baixo. Espere secar!' },
  { x0: 124, x1: 132, html: 'Lá no alto das muralhas há um <em>jardim escondido</em>…' },
  { x0: 236, x1: 246, html: 'A <em>Torre das Engrenagens</em>: suba de engrenagem em engrenagem — pule quando a plataforma estiver do seu lado' },
  { x0: 441, x1: 457, html: 'Câmara do relojoeiro · <b>E</b> para comprar · a fonte cura' },
  { x0: 459, x1: 467, html: 'Plataformas do <em>passado</em> e do <em>presente</em> se alternam — o fantasma mostra onde vai surgir' },
  { x0: 491, x1: 503, html: 'As plataformas sobem… algo brilha no <em>balcão lá em cima</em>' },
  { x0: 503, x1: 515, html: '<em>Sentinelas da Ampulheta</em> criam bolhas de <em>tempo lento</em> — saia delas!' },
  { x0: 669, x1: 683, html: 'O tempo voltou a correr. Siga em frente, príncipe.', exitOnly: true },
];
const FX5 = { falls: [], gears: [], tplats: [], bubbles: [], spikes: [], ghosts: [], clocks: [], rubble: [], stopT: 0 };

function initMaterials5() {
  Object.assign(BOXSTY, { lapis: 1, brass: 1, marble: 1, throne: 1 });
  const T = {
    lapis: texBricks({ base: '#2a58b0', line: '#0a1838', rows: 4, cols: 2, seed: 501, cracks: 0.25 }),
    lapisCap: texBricks({ base: '#d8aa58', line: '#5a3a10', rows: 4, cols: 4, seed: 502, cracks: 0 }),
    brass: texBricks({ base: '#9a6a34', line: '#2a1606', rows: 3, cols: 2, seed: 503, cracks: 0.3 }),
    brassCap: texBricks({ base: '#4a3a34', line: '#120a06', rows: 4, cols: 4, seed: 504, cracks: 0 }),
    marble: texBricks({ base: '#e8e0d4', line: '#6a5a4a', rows: 3, cols: 2, seed: 505, cracks: 0.6 }),
    marbleCap: texBricks({ base: '#d8b060', line: '#4a3010', rows: 5, cols: 5, seed: 506, cracks: 0 }),
    throne: texBricks({ base: '#3a2a44', line: '#0a0610', rows: 4, cols: 2, seed: 507, cracks: 0.4 }),
    throneCap: texBricks({ base: '#e0b050', line: '#4a2a08', rows: 4, cols: 4, seed: 508, cracks: 0 }),
  };
  MAT.lapis = toon('#ffffff', { map: T.lapis }); MAT.lapisTop = toon('#d8a850'); MAT.lapisCap = toon('#ffffff', { map: T.lapisCap });
  MAT.brass = toon('#ffffff', { map: T.brass }); MAT.brassTop = toon('#4a3a34'); MAT.brassCap = toon('#ffffff', { map: T.brassCap });
  MAT.marble = toon('#ffffff', { map: T.marble }); MAT.marbleTop = toon('#d8b060'); MAT.marbleCap = toon('#ffffff', { map: T.marbleCap });
  MAT.throne = toon('#ffffff', { map: T.throne }); MAT.throneTop = toon('#e0b050'); MAT.throneCap = toon('#ffffff', { map: T.throneCap });
  MAT.bronze = toon('#b07a38'); MAT.bronzeD = toon('#6a4218'); MAT.glass = toon('#c8f0ff', { transparent: true, opacity: 0.32, emissive: '#204860', emissiveIntensity: 0.4 });
  MAT.sandG = toon('#f0c060', { emissive: '#6a4010', emissiveIntensity: 0.4 }); MAT.leaf = toon('#3a7a3a'); MAT.leafD = toon('#24562a');
  MAT.lapisD = toon('#1a3a80'); MAT.goldGlow = toon('#ffd060', { emissive: '#a06010', emissiveIntensity: 0.6 });
}

// ---------------------------------------------------------------- textura de areia caindo
const sandFallTex = canvasTex(64, 256, (g, W, H) => {
  const rnd = mulberry(55); g.clearRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = rnd() * W, w = 1 + rnd() * 4; const gr = g.createLinearGradient(0, 0, 0, H); const a = 0.25 + rnd() * 0.5; gr.addColorStop(0, `rgba(255,214,120,${a})`); gr.addColorStop(0.5, `rgba(230,170,70,${a * 0.8})`); gr.addColorStop(1, `rgba(255,214,120,${a})`); g.fillStyle = gr; g.fillRect(x, 0, w, H); }
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,240,190,${0.4 + rnd() * 0.5})`; g.fillRect(rnd() * W, rnd() * H, 1.5, 3 + rnd() * 6); }
});
sandFallTex.wrapS = sandFallTex.wrapT = THREE.RepeatWrapping;

// ---------------------------------------------------------------- mecânicas
// CASCATA DE AREIA: pulsa (seca → aviso → cai). Quando cai, empurra o príncipe para baixo.
function addSandFall(x, w, yTop, yBot, period = 4.2, offset = 0) {
  const h = yTop - yBot, mats = [];
  const mk = (z, op) => { const m = new THREE.MeshBasicMaterial({ map: sandFallTex.clone(), transparent: true, opacity: op, depthWrite: false, color: '#ffd890' }); m.map.needsUpdate = true; m.map.repeat.set(w / 1.5, h / 6); mats.push(m); const p = new THREE.Mesh(GEO.plane, m); p.scale.set(w, h, 1); p.position.set(x, yBot + h / 2, z); p.layers.set(LAYER_FX); world.add(p); return p; };
  const back = mk(-0.8, 0.9), front = mk(1.1, 0.55);
  // bocal de bronze no alto
  part(world, GEO.box, MAT.bronze, [x, yTop + 0.3, 0], [w + 0.8, 0.6, 2.4]); part(world, GEO.box, MAT.bronzeD, [x, yTop - 0.05, 0], [w + 0.3, 0.2, 2]);
  for (const sx of [-1, 1]) part(world, GEO.cone, MAT.gold, [x + sx * (w / 2 + 0.4), yTop + 0.75, 0], [0.18, 0.5, 0.18]);
  FX5.falls.push({ x, w, yTop, yBot, period, offset, back, front, mats, on: false, k: 0 });
}
// PLATAFORMA DE ENGRENAGEM: gira num círculo junto com uma engrenagem gigante ao fundo
function gearMesh(r, teeth, mat, thick = 0.5) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 6, 32), mat); ring.scale.z = thick * 3; g.add(ring);
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * TAU; const t = new THREE.Mesh(GEO.box, mat); t.position.set(Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13, 0); t.rotation.z = a; t.scale.set(r * 0.22, r * 0.2, thick); g.add(t); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const s = new THREE.Mesh(GEO.box, mat); s.position.set(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0); s.rotation.z = a; s.scale.set(r, r * 0.09, thick * 0.6); g.add(s); }
  const hub = new THREE.Mesh(GEO.cyl, MAT.gold); hub.rotation.x = Math.PI / 2; hub.scale.set(r * 0.2, thick * 1.4, r * 0.2); g.add(hub);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function addGearPlat(cx, cy, r, period, phase, w = 2.6) {
  const gear = gearMesh(r + 0.4, 16, MAT.bronze, 0.45); gear.position.set(cx, cy, -1.9); world.add(gear);
  const s = addSolid(cx - w / 2, cy + r - 0.5, cx + w / 2, cy + r, 'none'); s.temp = true;
  const g = new THREE.Group(); world.add(g);
  part(g, GEO.box, MAT.brassCap, [0, -0.22, 0], [w, 0.44, 2.6]); part(g, GEO.box, MAT.gold, [0, -0.02, 1.32], [w, 0.08, 0.06]);
  for (const sx of [-1, 1]) part(g, GEO.cyl, MAT.gold, [sx * (w / 2 - 0.25), -0.22, 1.33], [0.12, 0.06, 0.12], [Math.PI / 2, 0, 0]);
  const arm = new THREE.Group(); world.add(arm); arm.position.set(cx, cy, -1.2); part(arm, GEO.box, MAT.bronzeD, [0, r / 2, 0], [0.35, r, 0.3]);
  FX5.gears.push({ s, g, gear, arm, cx, cy, r, period, phase, w });
}
// PLATAFORMAS DO PASSADO/PRESENTE: dois grupos que se alternam; o fantasma mostra onde a outra vai surgir
function addTimePlat(x0, x1, y, group) {
  const s = addSolid(x0, y - 0.5, x1, y, 'none'); s.temp = true; s.active = group === 0;
  const w = x1 - x0, g = new THREE.Group(); g.position.set((x0 + x1) / 2, y, 0); world.add(g);
  const mA = toon(group === 0 ? '#e8d8b8' : '#c8b8e8', { transparent: true }), mB = toon('#e0b050', { transparent: true, emissive: '#6a4010', emissiveIntensity: 0.3 });
  part(g, GEO.box, mA, [0, -0.25, 0], [w, 0.5, 2.6]); part(g, GEO.box, mB, [0, -0.02, 0], [w + 0.15, 0.1, 2.7]);
  part(g, GEO.cone, mB, [0, -0.85, 0], [0.5, 0.8, 0.5], [Math.PI, 0, 0]);
  const glyph = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: group === 0 ? '#ffd890' : '#c8a0ff', transparent: true })); glyph.scale.set(w * 0.55, 0.07, 0.05); glyph.position.set(0, -0.25, 1.32); g.add(glyph);
  FX5.tplats.push({ s, g, mats: [mA, mB, glyph.material], group, x: (x0 + x1) / 2, y, was: group === 0 });
}
// BOLHA DE TEMPO LENTO (arma da Sentinela)
function spawnTimeBubble(x, y, dur = 3.6) {
  const g = new THREE.Group(); g.position.set(x, y, 0); scene.add(g);
  const sph = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), new THREE.MeshBasicMaterial({ color: '#ffd070', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); sph.layers.set(LAYER_FX); g.add(sph);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 4, 48), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); ring.layers.set(LAYER_FX); g.add(ring);
  const hand = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); hand.layers.set(LAYER_FX); hand.scale.set(0.04, 0.8, 0.02); hand.geometry = GEO.box; const hp = new THREE.Group(); hp.add(hand); hand.position.y = 0.4; g.add(hp);
  FX5.bubbles.push({ x, y: y + 1, r: 3.2, t: 0, dur, g, sph, ring, hp });
  SFX.special(); tone({ f: 600, f2: 200, type: 'sine', dur: 0.9, vol: 0.1, rev: 0.7 }); ringFX(x, y + 1, 4, '#ffd070', 0.35);
}
// ESTACA DE AREIA (poder do Zurvan)
function spawnSandSpike(x, y, delay, dmg = 16) {
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.ring, color: '#ffc050', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); mark.layers.set(LAYER_FX); mark.position.set(x, y + 0.08, 1); mark.scale.set(1.6, 0.55, 1); scene.add(mark);
  const g = new THREE.Group(); g.position.set(x, y, 0); g.visible = false; scene.add(g);
  part(g, GEO.cone, MAT.sandG, [0, 1.2, 0], [0.5, 2.4, 0.5]); part(g, GEO.cone, MAT.sandG, [0.35, 0.7, 0.3], [0.3, 1.4, 0.3], [0, 0, -0.3]); part(g, GEO.cone, MAT.sandG, [-0.3, 0.6, -0.3], [0.28, 1.2, 0.28], [0, 0, 0.35]);
  FX5.spikes.push({ x, y, delay, t: 0, state: 'warn', mark, g, dmg, hit: false });
}

function updateLevel5(dt) {
  const t = G.time, P = player;
  P.extVx = 0;
  // cascatas
  P.timeK = 1;
  for (const f of FX5.falls) {
    const k = ((t + f.offset) % f.period) / f.period; // 0..0.35 seco · 0.35..0.5 aviso · 0.5..1 caindo
    const on = k > 0.58, warn = k > 0.42 && k <= 0.58;
    f.k = damp(f.k, on ? 1 : warn ? 0.18 : 0, on ? 10 : 6, dt);
    for (const m of f.mats) { m.map.offset.y -= dt * 2.6; }
    f.back.scale.x = f.w * Math.max(0.08, f.k); f.front.scale.x = f.w * Math.max(0.08, f.k); f.mats[0].opacity = 0.9 * Math.min(1, f.k * 3); f.mats[1].opacity = 0.5 * Math.min(1, f.k * 3);
    if (on && !f.on && Math.abs(f.x - CAM.x) < 26) noiseS({ dur: 0.9, vol: 0.12, type: 'lowpass', f: 900, f2: 300 });
    f.on = on;
    if (f.k > 0.1 && Math.random() < dt * 30 * f.k) spawnP({ tex: TX.puff, color: '#f0c878', x: f.x + rand(-f.w / 2, f.w / 2), y: f.yBot + 0.2, z: rand(-0.6, 1.2), vx: rand(-2, 2), vy: rand(1, 3), drag: 3, size: rand(0.3, 0.6), size2: 0.1, life: 0.6, rot: rand(0, 6) });
    if (on && !P.dead && Math.abs(P.x - f.x) < f.w / 2 + 0.3 && P.y < f.yTop && P.y + 1.8 > f.yBot && P.state !== 'climb') {
      if (!P.onGround) P.vy = Math.min(P.vy, -11); else P.timeK = Math.min(P.timeK, 0.6);
      if (Math.random() < dt * 20) spawnP({ tex: TX.puff, color: '#f0c878', x: P.x, y: P.y + 1.6, z: 0.8, vx: rand(-2, 2), vy: -2, drag: 3, size: 0.4, size2: 0.1, life: 0.4 });
    }
    for (const e of ENEMIES) if (on && !e.dead && !e.onGround && Math.abs(e.x - f.x) < f.w / 2 + 0.3 && e.y < f.yTop) e.vy = Math.min(e.vy, -11);
  }
  // engrenagens
  const riders = [P, ...ENEMIES];
  for (const gp of FX5.gears) {
    const a = (t / gp.period + gp.phase) * TAU;
    const nx = gp.cx + Math.sin(a) * gp.r, ny = gp.cy + Math.cos(a) * gp.r;
    const s = gp.s, ddx = nx - (s.x0 + s.x1) / 2, ddy = ny - s.y1;
    s.x0 += ddx; s.x1 += ddx; s.y0 += ddy; s.y1 += ddy;
    gp.g.position.set(nx, ny, 0); gp.gear.rotation.z = -a; gp.arm.rotation.z = -a;
    for (const r of riders) if (r && !r.dead && r.onGround && r.ground === s) { r.x += ddx; r.y = s.y1; }
  }
  // passado / presente
  const half = 2.7, cyc = ((t % (half * 2)) / half), cur = cyc < 1 ? 0 : 1, kin = cyc % 1;
  for (const tp of FX5.tplats) {
    const on = tp.group === cur, blink = on && kin > 0.78;
    tp.s.active = on;
    const vis = on ? (blink && Math.floor(t * 16) % 2 === 0 ? 0.35 : 1) : 0.16 + (kin > 0.78 ? 0.25 : 0);
    for (const m of tp.mats) m.opacity = damp(m.opacity, vis, 20, dt);
    tp.g.position.y = tp.y + (on ? 0 : Math.sin(t * 2 + tp.x) * 0.05);
    if (on && !tp.was && Math.abs(tp.x - CAM.x) < 30) { glowFlash(tp.x, tp.y, 2.5, tp.group ? '#c8a0ff' : '#ffd890', 0.25); tone({ f: tp.group ? 700 : 1000, f2: tp.group ? 500 : 1400, type: 'sine', dur: 0.15, vol: 0.05 }); }
    if (!on && tp.was && Math.abs(tp.x - CAM.x) < 30) for (let i = 0; i < 6; i++) spawnP({ tex: TX.dot, color: '#ffe0a0', add: true, x: tp.x + rand(-1.2, 1.2), y: tp.y - 0.2, z: 0.6, vx: rand(-2, 2), vy: rand(0, 2), size: 0.2, size2: 0.02, life: 0.5 });
    tp.was = on;
  }
  // bolhas de tempo lento
  for (let i = FX5.bubbles.length - 1; i >= 0; i--) {
    const b = FX5.bubbles[i]; b.t += dt;
    const grow = sstep(0, 0.3, b.t), fade = 1 - sstep(b.dur - 0.5, b.dur, b.t), r = b.r * grow;
    b.g.scale.setScalar(Math.max(0.01, r)); b.sph.material.opacity = 0.16 * fade; b.ring.material.opacity = 0.8 * fade; b.hp.children[0].material.opacity = 0.8 * fade;
    b.ring.rotation.y = t * 0.8; b.hp.rotation.z = -t * 3; b.g.position.y = b.y - 1 + 1;
    if (!P.dead && Math.hypot(P.x - b.x, P.y + 1 - b.y) < r) { P.timeK = Math.min(P.timeK, 0.42); if (Math.random() < dt * 14) spawnP({ tex: TX.dot, color: '#ffe0a0', add: true, x: P.x + rand(-0.4, 0.4), y: P.y + rand(0.2, 1.8), z: 0.8, vy: 0.5, size: 0.15, size2: 0.02, life: 0.6 }); }
    if (Math.random() < dt * 20 * fade) { const a = rand(0, TAU); spawnP({ tex: TX.dot, color: '#ffd070', add: true, x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r, z: 0.5, vx: -Math.sin(a) * 1.5, vy: Math.cos(a) * 1.5, size: 0.14, size2: 0.02, life: 0.5 }); }
    if (b.t >= b.dur) { scene.remove(b.g); FX5.bubbles.splice(i, 1); }
  }
  if (P.timeK < 1 && !P._slowTick) { P._slowTick = true; tone({ f: 300, f2: 180, type: 'sine', dur: 0.4, vol: 0.06 }); } else if (P.timeK >= 1) P._slowTick = false;
  // estacas de areia
  for (let i = FX5.spikes.length - 1; i >= 0; i--) {
    const sp = FX5.spikes[i]; sp.t += dt;
    if (sp.state === 'warn') {
      sp.mark.material.opacity = sp.t > sp.delay - 0.45 ? 0.5 + Math.sin(t * 30) * 0.35 : 0;
      if (sp.t > sp.delay) {
        sp.state = 'up'; sp.t = 0; scene.remove(sp.mark); sp.g.visible = true; SFX.clang(); dust(sp.x, sp.y, 4, 0, 0.9);
        for (let k = 0; k < 6; k++) spawnP({ tex: TX.puff, color: '#f0c878', x: sp.x, y: sp.y + 0.4, z: 0.8, vx: rand(-4, 4), vy: rand(3, 8), grav: 14, size: 0.4, size2: 0.1, life: 0.5 });
      }
    } else {
      sp.g.scale.y = Math.min(1, sp.t / 0.08) * (1 - sstep(0.7, 1.0, sp.t));
      if (!sp.hit && sp.t < 0.3 && !P.dead && Math.abs(P.x - sp.x) < 0.8 && P.y < sp.y + 2.4 && P.y > sp.y - 0.5) { sp.hit = true; if (P.hurt(sp.dmg, sp.x)) P.vy = 13; }
      if (sp.t > 1.0) { scene.remove(sp.g); FX5.spikes.splice(i, 1); }
    }
  }
  // rastros fantasmas (afterimages) e ecos
  for (let i = FX5.ghosts.length - 1; i >= 0; i--) { const gh = FX5.ghosts[i]; gh.t += dt; gh.mat.opacity = gh.op * (1 - gh.t / gh.life); if (gh.t > gh.life) { scene.remove(gh.m); FX5.ghosts.splice(i, 1); } }
  // relógios do cenário giram ao contrário, destroços flutuam
  for (const c of FX5.clocks) { c.h1.rotation.z = -t * c.sp; c.h2.rotation.z = -t * c.sp / 12; }
  for (const r of FX5.rubble) { r.m.position.y = r.y + Math.sin(t * r.sp + r.ph) * r.a; r.m.rotation.x += dt * r.sp * 0.3; r.m.rotation.y += dt * r.sp * 0.2; }
  // tempo parado (filtro sépia)
  if (FX5.stopT > 0) { FX5.stopT -= dt; renderer.domElement.style.filter = 'sepia(0.75) saturate(0.75) contrast(1.08)'; if (FX5.stopT <= 0) renderer.domElement.style.filter = ''; }
}
function resetLevel5Boss() {
  FX5.stopT = 0; renderer.domElement.style.filter = '';
  for (const sp of FX5.spikes) { scene.remove(sp.g); scene.remove(sp.mark); } FX5.spikes.length = 0;
  for (const b of FX5.bubbles) scene.remove(b.g); FX5.bubbles.length = 0;
  for (let i = PROJ.length - 1; i >= 0; i--) if (PROJ[i].kind === 'tdagger' || PROJ[i].kind === 'echo') { scene.remove(PROJ[i].m); PROJ.splice(i, 1); }
}
// cópia fantasma de um rig (rastro do tempo)
const _ghostMats = {};
function ghostOf(rig, color = '#ffd070', life = 0.45, op = 0.45) {
  const m = rig.root.clone(true);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
  m.traverse((o) => { if (o.isMesh) { o.material = mat; o.layers.set(LAYER_FX); o.castShadow = false; } else if (o.isSprite) o.visible = false; });
  scene.add(m); FX5.ghosts.push({ m, mat, t: 0, life, op }); return m;
}

// ---------------------------------------------------------------- inimigo novo: Sentinela da Ampulheta
// habilidades: AMPULHETA — arremessa uma ampulheta que se parte e cria uma BOLHA DE TEMPO LENTO;
// REBOBINAR — na primeira vez que fica abaixo de metade da vida, volta 2 segundos no tempo (posição e um pouco de vida).
function buildHourSentinel() {
  const rig = buildHumanoid({ skin: '#b07a50', top: '#2a58b0', pants: '#e8dcc0', boots: '#5a3a1a', cloth: '#e8b850', wrap: '#e8b850', bulk: 1.1 });
  const M = rig.M; const gold = M('#f0c050'), blue = M('#1a3a80'), white = M('#f4ecd8'), sand = M('#f0c060'); sand.emissive.set('#6a4010');
  // elmo alto dourado com penacho azul
  part(rig.head, GEO.sph, gold, [0, 0.06, -0.01], [0.155, 0.13, 0.16]);
  part(rig.head, GEO.cone, gold, [0, 0.27, -0.02], [0.12, 0.34, 0.12]);
  part(rig.head, GEO.box, gold, [0, -0.01, 0.13], [0.04, 0.12, 0.03]);
  for (let i = 0; i < 4; i++) part(rig.head, GEO.cone, blue, [0, 0.38 - i * 0.04, -0.08 - i * 0.06], [0.05, 0.28, 0.05], [-0.9 - i * 0.2, 0, 0]);
  part(rig.head, GEO.box, M('#2a1a10'), [0, -0.12, 0.1], [0.14, 0.12, 0.06]);
  for (let i = 0; i < 3; i++) part(rig.head, GEO.box, M('#1a0e08'), [-0.04 + i * 0.04, -0.2, 0.1], [0.03, 0.06, 0.04]);
  // couraça de escamas e saiote
  part(rig.spine, GEO.box, gold, [0, 0.3, 0.12], [0.34, 0.3, 0.05]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) part(rig.spine, GEO.box, r % 2 ? blue : gold, [-0.12 + c * 0.08, 0.38 - r * 0.07, 0.15], [0.06, 0.05, 0.015]);
  for (const sh of [rig.shL, rig.shR]) part(sh, GEO.sph, gold, [0, 0.04, 0], [0.12, 0.08, 0.12]);
  part(rig.hips, GEO.cone, white, [0, -0.28, 0], [0.26, 0.55, 0.22]);
  for (let i = 0; i < 5; i++) part(rig.hips, GEO.box, blue, [-0.12 + i * 0.06, -0.3, 0.17], [0.03, 0.45, 0.01]);
  // ampulheta no cinto
  const hg = new THREE.Group(); hg.position.set(0.17, -0.05, 0.08); rig.hips.add(hg);
  part(hg, GEO.cone, MAT.glass, [0, 0.07, 0], [0.06, 0.12, 0.06], [Math.PI, 0, 0]); part(hg, GEO.cone, MAT.glass, [0, -0.07, 0], [0.06, 0.12, 0.06]);
  part(hg, GEO.cone, sand, [0, -0.09, 0], [0.04, 0.07, 0.04]); part(hg, GEO.box, gold, [0, 0.14, 0], [0.13, 0.02, 0.13]); part(hg, GEO.box, gold, [0, -0.14, 0], [0.13, 0.02, 0.13]);
  rig.hourglass = hg;
  // glaive com lâmina crescente
  const gl = new THREE.Group(); rig.handR.add(gl); gl.rotation.x = -1.45;
  part(gl, GEO.cyl6, M('#4a2a14'), [0, 0.3, 0], [0.028, 2.1, 0.028]);
  part(gl, GEO.box, gold, [0, 1.28, 0], [0.09, 0.08, 0.09]);
  part(gl, new THREE.TorusGeometry(0.26, 0.045, 4, 14, Math.PI * 1.1), M('#dfe6ee'), [0.12, 1.5, 0], [1, 1.3, 0.5], [0, 0, -0.5]);
  part(gl, GEO.cone, M('#dfe6ee'), [0, 1.62, 0], [0.04, 0.3, 0.03]);
  rig.glaive = gl;
  return rig;
}
ETYPES.tempo = { hp: 55, w: 0.8, h: 1.95, speed: 3.6, scale: 1.08, coins: 22, dmg: 15, sight: 14, build: buildHourSentinel };
class TimeSentinel extends Enemy {
  constructor(x, y, o = {}) {
    super('tempo', x, y, o); this.throwCd = rand(0.5, 1.5); this.hist = []; this.histT = 0; this.rewound = false;
    this.poseHook = (P, s) => {
      if (s === 'throwW') { Object.assign(P, { shL: [-2.7, 0, 0.4], elL: -1.2, shR: [-0.6, 0, -0.4], elR: -0.6, spine: [-0.2, -0.3, 0], neck: [-0.15, 0.2, 0] }); return true; }
      if (s === 'throw') { Object.assign(P, { shL: [-1.3, 0, 0.2], elL: -0.1, shR: [-0.4, 0, -0.4], elR: -0.5, spine: [0.3, 0.3, 0] }); return true; }
      if (s === 'rewind') { Object.assign(P, { shL: [-2.9, 0, 0.6], elL: -0.2, shR: [-2.9, 0, -0.6], elR: -0.2, spine: [-0.3, 0, 0], neck: [-0.4, 0, 0] }); return true; }
      return false;
    };
  }
  damage(dmg, dir, o = {}) {
    const r = super.damage(dmg, dir, o);
    if (!this.dead && !this.rewound && this.hp < this.maxHp * 0.5 && this.hist.length > 5) { this.rewound = true; this.setState('rewind'); this.vx = 0; }
    return r;
  }
  aiMelee(dt, P, dx, adx, dy, dirP, sees) {
    this.throwCd -= dt; this.histT += dt;
    if (this.histT > 0.1 && this.onGround) { this.histT = 0; this.hist.push([this.x, this.y]); if (this.hist.length > 22) this.hist.shift(); }
    switch (this.state) {
      case 'throwW': this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; this.face(dirP); if (this.st > 0.6) { this.setState('throw'); this.lob(P); } return;
      case 'throw': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.45) { this.setState('chase'); this.cd = rand(0.4, 0.9); } return;
      case 'rewind': {
        this.vx = 0; this.telegraph = 1;
        if (Math.random() < 0.7) spawnP({ tex: TX.dot, color: '#ffd070', add: true, x: this.x + rand(-0.6, 0.6), y: this.y + rand(0.2, 2.2), z: 0.8, vy: rand(1, 3), size: 0.18, size2: 0.02, life: 0.5 });
        if (this.st > 0.55 && !this.didRw) {
          this.didRw = true; const [hx, hy] = this.hist[0]; ghostOf(this.rig, '#ffd070', 0.6, 0.5);
          tone({ f: 1600, f2: 300, type: 'sine', dur: 0.6, vol: 0.1, rev: 0.6 }); ringFX(this.x, this.y + 1, 3, '#ffd070', 0.3);
          this.x = hx; this.y = hy; this.vy = 0; this.hp = Math.min(this.maxHp, this.hp + 14); popText(this.x, this.y + 2.6, 'REBOBINOU!', 'word'); ringFX(this.x, this.y + 1, 3, '#ffd070', 0.3);
        }
        if (this.st > 0.9) { this.didRw = false; this.setState('chase'); this.throwCd = Math.min(this.throwCd, 0.6); }
        return;
      }
    }
    if (this.state === 'chase' && this.throwCd <= 0 && adx > 3.5 && adx < 12 && Math.abs(dy) < 4 && !P.dead && sees !== false) { this.setState('throwW'); this.throwCd = rand(4.5, 6); return; }
    super.aiMelee(dt, P, dx, adx, dy, dirP, sees);
  }
  lob(P) {
    SFX.swing(0.7);
    const ox = this.x + this.facing * 0.5, oy = this.y + 2.1, tx = P.x + P.vx * 0.3, T = 0.75;
    const vx = (tx - ox) / T, vy = (P.y + 0.6 - oy) / T + 0.5 * 22 * T;
    const g = new THREE.Group(); scene.add(g);
    part(g, GEO.cone, MAT.glass, [0, 0.14, 0], [0.12, 0.24, 0.12], [Math.PI, 0, 0]); part(g, GEO.cone, MAT.glass, [0, -0.14, 0], [0.12, 0.24, 0.12]);
    part(g, GEO.cone, MAT.sandG, [0, -0.18, 0], [0.08, 0.14, 0.08]); part(g, GEO.box, MAT.gold, [0, 0.28, 0], [0.26, 0.04, 0.26]); part(g, GEO.box, MAT.gold, [0, -0.28, 0], [0.26, 0.04, 0.26]);
    PROJ.push({ kind: 'hourglass', x: ox, y: oy, vx, vy, w: 0.4, h: 0.5, life: 3, m: g, update: (p, dt) => {
      p.vy -= 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.4); p.m.rotation.z += dt * 9;
      if (Math.random() < 0.5) spawnP({ tex: TX.dot, color: '#ffd070', add: true, x: p.x, y: p.y, z: 0.4, size: 0.12, size2: 0.02, life: 0.3 });
      const hitP = !player.dead && rectHit({ x0: p.x - 0.3, x1: p.x + 0.3, y0: p.y - 0.3, y1: p.y + 0.3 }, bodyRect(player));
      if (hitP || insideSolid(p.x, p.y - 0.2)) {
        SFX.breakPot(); for (let i = 0; i < 10; i++) spawnP({ tex: TX.shard, color: pick(['#c8f0ff', '#ffffff', '#f0c060']), x: p.x, y: p.y, z: 0.6, vx: rand(-5, 5), vy: rand(1, 6), grav: 16, size: 0.25, size2: 0.05, life: 0.6, vr: 9 });
        let gy = p.y; for (const s of solids) if (s.active && p.x > s.x0 && p.x < s.x1 && s.y1 <= p.y + 0.6 && s.y1 > gy - 3) gy = Math.min(gy, s.y1); spawnTimeBubble(p.x, Math.max(gy, p.y - 1.2));
        return false;
      }
      return true;
    } });
  }
}
const _makeEnemy4 = makeEnemy;
makeEnemy = function (type, x, y, o) { return type === 'tempo' ? new TimeSentinel(x, y, o) : _makeEnemy4(type, x, y, o); };

// ---------------------------------------------------------------- chefe: Zurvan, o Senhor do Tempo
function buildTimeLord() {
  const rig = buildHumanoid({ skin: '#7a6070', top: '#2a1a4a', pants: '#1a1030', boots: '#1a1020', cloth: '#e0b040', wrap: '#e0b040', bulk: 1.25 });
  const M = rig.M; const gold = M('#f0c050'), goldD = M('#a87420'), purple = M('#3a1a5a'), dark = M('#140a20'), robe = M('#2a1440');
  const eye = M('#ffffff'); eye.emissive.set('#60f0ff'); const sand = M('#f0c060'); sand.emissive.set('#8a5010');
  // máscara dourada
  part(rig.head, GEO.sph, gold, [0, 0.0, 0.03], [0.145, 0.165, 0.14]);
  part(rig.head, GEO.box, eye, [-0.05, 0.03, 0.15], [0.05, 0.016, 0.01]); part(rig.head, GEO.box, eye, [0.05, 0.03, 0.15], [0.05, 0.016, 0.01]);
  part(rig.head, GEO.box, goldD, [0, -0.07, 0.15], [0.06, 0.02, 0.01]);
  part(rig.head, GEO.box, goldD, [0, -0.16, 0.08], [0.1, 0.16, 0.08], [0.2, 0, 0]);
  // capuz e coroa de ampulheta
  part(rig.head, GEO.sph, purple, [0, 0.04, -0.04], [0.18, 0.19, 0.18]);
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; part(rig.head, GEO.cone, gold, [Math.sin(a) * 0.15, 0.2, Math.cos(a) * 0.1 - 0.02], [0.03, 0.18 + (i === 3 ? 0.1 : 0), 0.03]); }
  const crown = new THREE.Group(); crown.position.set(0, 0.42, -0.02); rig.head.add(crown);
  part(crown, GEO.cone, MAT.glass, [0, 0.07, 0], [0.06, 0.12, 0.06], [Math.PI, 0, 0]); part(crown, GEO.cone, MAT.glass, [0, -0.07, 0], [0.06, 0.12, 0.06]);
  part(crown, GEO.cone, sand, [0, -0.09, 0], [0.04, 0.07, 0.04]); part(crown, GEO.box, gold, [0, 0.14, 0], [0.12, 0.02, 0.12]); part(crown, GEO.box, gold, [0, -0.14, 0], [0.12, 0.02, 0.12]);
  // peitoral, gola alta, ombreiras com pontas
  part(rig.spine, GEO.box, gold, [0, 0.3, 0.12], [0.36, 0.32, 0.06]);
  part(rig.spine, GEO.ico, eye, [0, 0.33, 0.16], [0.05, 0.07, 0.03]);
  part(rig.spine, GEO.cyl, gold, [0, 0.5, -0.02], [0.2, 0.12, 0.16]);
  for (const sh of [rig.shL, rig.shR]) { part(sh, GEO.hemi, gold, [0, 0.02, 0], [0.15, 0.12, 0.15]); for (let i = 0; i < 3; i++) part(sh, GEO.cone, goldD, [-0.06 + i * 0.06, 0.15, 0], [0.025, 0.14, 0.025]); }
  for (const el of [rig.elL, rig.elR]) part(el, GEO.cyl, gold, [0, -0.13, 0], [0.065, 0.16, 0.065]);
  // manto longo
  part(rig.hips, GEO.cone, robe, [0, -0.5, 0], [0.42, 1.1, 0.36]);
  part(rig.hips, GEO.tie, gold, [0, -1.0, 0], [0.42, 0.42, 0.42], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) part(rig.hips, GEO.box, gold, [-0.15 + i * 0.06, -0.55, 0.21 - Math.abs(i - 2.5) * 0.012], [0.02, 0.85, 0.01]);
  part(rig.spine, GEO.cone, dark, [0, 0.1, -0.18], [0.36, 1.5, 0.1], [0.12, 0, 0]);
  // ampulheta gigante flutuando nas costas
  const big = new THREE.Group(); big.position.set(0, 0.45, -0.5); rig.spine.add(big);
  part(big, GEO.cone, MAT.glass, [0, 0.22, 0], [0.2, 0.42, 0.2], [Math.PI, 0, 0]); part(big, GEO.cone, MAT.glass, [0, -0.22, 0], [0.2, 0.42, 0.2]);
  const sandTop = part(big, GEO.cone, sand, [0, 0.16, 0], [0.13, 0.2, 0.13], [Math.PI, 0, 0]); const sandBot = part(big, GEO.cone, sand, [0, -0.32, 0], [0.15, 0.2, 0.15]);
  for (const y of [0.45, -0.45]) part(big, GEO.cyl, gold, [0, y, 0], [0.26, 0.05, 0.26]);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; part(big, GEO.cyl6, goldD, [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24], [0.02, 0.9, 0.02]); }
  rig.big = big; rig.sandTop = sandTop; rig.sandBot = sandBot;
  // foice do tempo
  const sc = new THREE.Group(); rig.handR.add(sc); sc.rotation.x = -1.4;
  part(sc, GEO.cyl6, dark, [0, 0.35, 0], [0.032, 2.6, 0.032]);
  for (const y of [-0.5, 0.4, 1.3]) part(sc, GEO.cyl, gold, [0, y, 0], [0.05, 0.06, 0.05]);
  const blade = part(sc, new THREE.TorusGeometry(0.62, 0.06, 4, 18, Math.PI * 0.85), M('#e8eef8'), [-0.6, 1.6, 0], [1, 1, 0.45], [0, 0, 0.2]);
  part(sc, new THREE.TorusGeometry(0.62, 0.02, 4, 18, Math.PI * 0.85), eye, [-0.6, 1.6, 0.03], [1, 1, 0.5], [0, 0, 0.2]);
  part(sc, GEO.ico, gold, [0, 1.62, 0], [0.09, 0.09, 0.09]);
  rig.scythe = sc; rig.blade = blade;
  // orbe na mão esquerda
  const orb = part(rig.handL, GEO.sph, eye, [0, -0.06, 0.02], [0.07, 0.07, 0.07]); rig.orb = orb;
  rig.eye = eye;
  return rig;
}
class Zurvan {
  constructor(x, y, arena) {
    Object.assign(this, { x, y, vx: 0, vy: 0, w: 1.5, h: 4.1, facing: -1, maxHp: 1250, hp: 1250, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: true, remove: false, isBoss: true, arena, floorY: y, runPh: 0, stopCd: 0 });
    this.rig = buildTimeLord(); this.scale = 2.15; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale }; this.introDy = 1.6; this.introZ = 24;
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  face(d) { this.facing = d; }
  damage(dmg, dir, o = {}) {
    if (this.dead || ['dormant', 'intro', 'roar'].includes(this.state)) return false;
    if (this.state === 'stunned') { dmg = Math.round(dmg * 1.6); if (Math.random() < 0.3) popText(this.x, this.y + 5, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08; STATS.bossDmg += dmg;
    popText(this.x + rand(-0.5, 0.5), this.y + 3.6 + rand(0, 0.8), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.5, this.y + rand(1.4, 3.4), dir, o.heavy ? 1.3 : 1, ['#3a1a5a', '#f0c050', '#140a20', '#60f0ff']);
    for (let i = 0; i < 3; i++) spawnP({ tex: TX.dot, color: '#ffd070', add: true, x: this.x, y: this.y + rand(1, 4), z: 1, vx: rand(-4, 4), vy: rand(1, 5), size: 0.2, size2: 0.02, life: 0.6 });
    SFX.enemyHurt();
    if (o.kick && this.state === 'stunned') this.vx = dir * 5;
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); this.vx = 0; }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 2; this.vy = 5;
    resetLevel5Boss(); slowmo(2.0, 0.15); screenFlash(0.7); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1, 1), this.y + rand(0, 3), 2);
    for (const e of ENEMIES) if (e.summon && !e.dead) e.die(1);
    onBossKilled(this);
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  frontRect(x0, x1, y0, y1) { return this.facing > 0 ? { x0: this.x + x0, x1: this.x + x1, y0: this.y + y0, y1: this.y + y1 } : { x0: this.x - x1, x1: this.x - x0, y0: this.y + y0, y1: this.y + y1 }; }
  chime(hi = 1) { tone({ f: 1320 * hi, type: 'triangle', dur: 0.5, vol: 0.09, rev: 0.7 }); tone({ f: 1980 * hi, type: 'sine', dur: 0.7, vol: 0.05, rev: 0.8, delay: 0.05 }); }
  pick(P) {
    const adx = Math.abs(P.x - this.x), r = Math.random(); let a;
    if (adx < 4.2) a = r < 0.5 ? 'slash' : r < 0.75 ? 'dash' : 'sands';
    else a = r < 0.4 ? 'dash' : r < 0.72 ? 'sands' : 'stop';
    if (a === 'stop' && this.stopCd > 0) a = 'dash';
    if (a === this.last) { this.streak++; if (this.streak >= 1 && a !== 'slash') a = a === 'dash' ? 'sands' : 'dash'; } else this.streak = 0;
    this.last = a; return a;
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0; this.stopCd -= dt;
    const sp = this.phase === 2 ? 1.25 : 1, dx = P.x - this.x, dirP = Math.sign(dx) || 1;
    let grav = true;
    switch (this.state) {
      case 'dormant': this.face(dirP); break;
      case 'intro': this.face(dirP); if (!this.did) { this.did = true; this.chime(0.75); } break;
      case 'idle': this.vx = approach(this.vx, 0, 30 * dt); this.face(dirP); if (this.st > (this.phase === 2 ? 0.45 : 0.85) && !P.dead) { const a = this.pick(P); this.setState(a + 'W'); } break;
      case 'slashW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (this.st > 0.55 / sp) { this.setState('slash'); SFX.swing(0.5); slashArc('boss', this, this.facing, 2.6, '#ffd070', '#fff8e0', 1.1); } break;
      case 'slash': this.vx = this.st < 0.14 ? this.facing * 10 : approach(this.vx, 0, 40 * dt); if (this.st > 0.04 && this.st < 0.22) this.hitP(P, this.frontRect(-0.4, 4.0, 0, 3.6), 18); if (this.st > 0.32) this.setState('slash2W'); break;
      case 'slash2W': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (this.st > 0.3 / sp) { this.setState('slash2'); SFX.swing(0.55); slashArc('boss', this, this.facing, 2.3, '#60f0ff', '#ffffff', -1.1); } break;
      case 'slash2': this.vx = this.st < 0.14 ? this.facing * 11 : approach(this.vx, 0, 40 * dt); if (this.st > 0.04 && this.st < 0.22) this.hitP(P, this.frontRect(-0.4, 4.2, 0, 3.2), 18); if (this.st > 0.3) this.setState('recover'); break;
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.8 / sp) this.setState('idle'); break;
      case 'dashW':
        this.face(dirP); this.vx = approach(this.vx, -this.facing * 1.2, 20 * dt); this.telegraph = 1;
        if (!this.did) { this.did = true; this.chime(1); }
        if (Math.random() < dt * 30) spawnP({ tex: TX.dot, color: '#ffd070', add: true, x: this.x + rand(-1, 1), y: this.y + rand(0.3, 4), z: 0.8, vx: -this.facing * rand(2, 5), size: 0.18, size2: 0.02, life: 0.4 });
        if (this.st > 0.7 / sp) { this.setState('dash'); this.dashFrom = this.x; this.ghostT = 0; SFX.dash(); tone({ f: 200, f2: 900, type: 'sawtooth', dur: 0.3, vol: 0.08, lp: 2000 }); }
        break;
      case 'dash': {
        this.vx = this.facing * 24 * sp; this.ghostT -= dt;
        if (this.ghostT <= 0) { this.ghostT = 0.05; ghostOf(this.rig, this.phase === 2 ? '#60f0ff' : '#ffd070', 0.4, 0.4); }
        if (Math.random() < dt * 40) spawnP({ tex: TX.streak, color: '#ffe0a0', add: true, x: this.x - this.facing * 1.5, y: this.y + rand(0.5, 3.5), z: 0.5, size: 0.4, size2: 0.1, sx: -this.facing * 5, life: 0.25 });
        this.hitP(P, this.frontRect(-1.0, 1.8, 0, 3.8), 22);
        const wallX = this.facing > 0 ? this.arena[1] - 1.6 : this.arena[0] + 1.6;
        if ((this.facing > 0 && this.x >= wallX) || (this.facing < 0 && this.x <= wallX) || this.st > 2.2) {
          this.x = wallX; this.vx = -this.facing * 4; this.vy = 6; SFX.impact(); shake(0.9); hitstop(0.12); STATS.impacts++;
          dust(this.x + this.facing * 1.2, this.y + 2, 10, -this.facing, 2); popText(this.x, this.y + 5.2, 'ATORDOADO!', 'word');
          for (let i = 0; i < 8; i++) spawnP({ tex: TX.puff, color: '#e8c070', x: this.x + rand(-4, 4), y: this.y + 12, z: rand(-1, 1), vy: -rand(4, 8), grav: 20, size: rand(0.3, 0.6), size2: 0.2, life: 1.2, rot: rand(0, 6) });
          if (this.phase === 2) this.spawnEcho(this.dashFrom, this.x, this.facing);
          this.setState('stunned');
        }
        break;
      }
      case 'stunned': this.vx = approach(this.vx, 0, 15 * dt); if (Math.random() < dt * 6) starText(this.x, this.y + 4.6); if (this.st > 2.0) this.setState('idle'); break;
      case 'sandsW':
        this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1;
        if (!this.did) { this.did = true; noiseS({ dur: 0.8, vol: 0.15, type: 'lowpass', f: 600, f2: 200 }); }
        if (Math.random() < dt * 25) spawnP({ tex: TX.puff, color: '#f0c878', x: this.x + rand(-2, 2), y: this.y + 0.2, z: rand(-1, 1.5), vy: rand(1, 3), drag: 2, size: 0.5, size2: 0.1, life: 0.6 });
        if (this.st > 0.75 / sp) {
          this.setState('sands'); SFX.shock(); shake(0.5); ringFX(this.x, this.y + 0.3, 6, '#ffc050', 0.35);
          const dirs = this.phase === 2 ? [this.facing, -this.facing] : [this.facing];
          for (const d of dirs) for (let i = 1; i <= 12; i++) { const sx = this.x + d * (1.4 + i * 1.6); if (sx < this.arena[0] + 0.8 || sx > this.arena[1] - 0.8) break; spawnSandSpike(sx, this.floorY, 0.45 + i * 0.085); }
        }
        break;
      case 'sands': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 1.3 / sp) this.setState('idle'); break;
      case 'stopW':
        this.vx = approach(this.vx, 0, 30 * dt); this.face(dirP); this.telegraph = 1;
        if (!this.did) { this.did = true; this.chime(0.5); setTimeout(() => this.chime(0.5), 220); toast('O TEMPO PAROU!', 1.4); }
        if (this.st > 0.55) { this.setState('stop'); FX5.stopT = 1.9; SFX.special(); screenFlash(0.3); ringFX(P.x, P.y + 1, 9, '#ffe0a0', 0.6); this.daggers(P); this.stopCd = 7; }
        break;
      case 'stop': this.vx = 0; if (this.st > 1.8) this.setState('idle'); break;
      case 'roar':
        this.vx = 0;
        if (!this.did) {
          this.did = true; SFX.roar(); shake(1); ringFX(this.x, this.y + 2, 20, '#ffd070', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 5.5, 'O TEMPO SE PARTE!', 'word'); this.chime(0.6);
          if (Math.abs(P.x - this.x) < 7) { P.vx = Math.sign(P.x - this.x) * 14; P.vy = 8; }
          for (const dxs of [-7, 7]) { const ex = clamp(this.x + dxs, this.arena[0] + 2, this.arena[1] - 2); const e = makeEnemy('tempo', ex, this.floorY, { spawnFx: true, patrol: this.arena }); e.alerted = true; e.state = 'chase'; e.summon = true; }
        }
        if (this.st > 1.6) this.setState('idle');
        break;
      case 'dead': this.deadT += dt; this.vx = damp(this.vx, 0, 2, dt); if (this.deadT > 1.8 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 5; i++) deathInk(this.x + rand(-1.5, 1.5), this.y + rand(0, 4), 2.2); for (let i = 0; i < 50; i++) spawnP({ tex: TX.dot, color: pick(['#ffd070', '#60f0ff', '#ffffff']), add: true, x: this.x + rand(-1.5, 1.5), y: this.y + rand(0, 4), z: 1, vx: rand(-6, 6), vy: rand(2, 10), grav: 4, drag: 1, size: 0.3, size2: 0.02, life: 2.2 }); shake(0.8); SFX.impact(); this.chime(0.5); } break;
    }
    if (grav) this.vy = Math.max(this.vy - 50 * dt, -26);
    moveBody(this, dt); this.x = clamp(this.x, this.arena[0] + 1.2, this.arena[1] - 1.2);
    this.animate(dt);
  }
  spawnEcho(x0, x1, dir) {
    const g = ghostOf(this.rig, '#60f0ff', 3.2, 0.0); const st = { x: x0 };
    PROJ.push({ kind: 'echo', x: x0, y: this.floorY, vx: 0, vy: 0, w: 1, h: 4, life: 3.2, m: g, delay: 0.9, hit: false, update: (p, dt) => {
      p.delay -= dt;
      const gh = FX5.ghosts.find((q) => q.m === p.m); if (gh) { gh.op = p.delay > 0 ? 0.25 + Math.sin(G.time * 30) * 0.15 : 0.55; gh.t = 0; }
      if (p.delay > 0) { p.m.position.x = x0; return true; }
      p.x += dir * 26 * dt; p.m.position.x = p.x;
      if (Math.random() < 0.8) spawnP({ tex: TX.streak, color: '#a0f8ff', add: true, x: p.x - dir * 1.2, y: p.y + rand(0.5, 3.5), z: 0.5, size: 0.35, size2: 0.08, sx: -dir * 5, life: 0.2 });
      if (!p.hit && !player.dead && Math.abs(player.x - p.x) < 1.3 && player.y < p.y + 3.6) { p.hit = true; player.hurt(16, p.x - dir); }
      if ((dir > 0 && p.x >= x1) || (dir < 0 && p.x <= x1)) { const gh2 = FX5.ghosts.find((q) => q.m === p.m); if (gh2) { gh2.life = 0.2; gh2.t = 0; } return false; }
      return true;
    } });
    tone({ f: 900, f2: 1500, type: 'sine', dur: 0.5, vol: 0.07, rev: 0.6 });
  }
  daggers(P) {
    const n = this.phase === 2 ? 10 : 8, cx = P.x, cy = P.y + 1.1, R0 = 4.6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(-0.1, 0.1), x = cx + Math.cos(a) * R0, y = cy + Math.sin(a) * R0 * 0.85;
      const g = new THREE.Group(); scene.add(g);
      part(g, GEO.cone, toonC('#e8eef8', { emissive: '#406080' }), [0.25, 0, 0], [0.09, 0.6, 0.04], [0, 0, -Math.PI / 2]);
      part(g, GEO.box, MAT.gold, [-0.08, 0, 0], [0.05, 0.28, 0.06]); part(g, GEO.box, toonC('#3a1a5a'), [-0.28, 0, 0], [0.34, 0.06, 0.06]);
      const line = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ color: '#ffd070', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); line.layers.set(LAYER_FX); scene.add(line);
      const ang = Math.atan2(cy - y, cx - x), len = Math.hypot(cx - x, cy - y) * 2;
      line.position.set(x + Math.cos(ang) * len / 2, y + Math.sin(ang) * len / 2, 0.3); line.rotation.z = ang; line.scale.set(len, 0.05, 1);
      g.position.set(x, y, 0.5); g.rotation.z = ang; g.scale.setScalar(0.01);
      PROJ.push({ kind: 'tdagger', x, y, vx: Math.cos(ang) * 25, vy: Math.sin(ang) * 25, w: 0.4, h: 0.3, life: 3.5, m: g, line, wait: 1.05 + i * 0.03, hit: false, update: (p, dt) => {
        if (p.wait > 0) { p.wait -= dt; p.m.scale.setScalar(Math.min(1.6, p.m.scale.x + dt * 6)); p.line.material.opacity = 0.15 + Math.sin(G.time * 24) * 0.1; p.m.position.y = p.y + Math.sin(G.time * 6 + i) * 0.06; if (p.wait <= 0) { scene.remove(p.line); SFX.swing(0.9); } return true; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.5);
        if (Math.random() < 0.6) spawnP({ tex: TX.dot, color: '#ffe0a0', add: true, x: p.x, y: p.y, z: 0.5, size: 0.12, size2: 0.02, life: 0.2 });
        if (!p.hit && !player.dead && rectHit({ x0: p.x - 0.3, x1: p.x + 0.3, y0: p.y - 0.2, y1: p.y + 0.2 }, bodyRect(player))) { p.hit = true; if (player.hurt(12, p.x - p.vx)) { scene.remove(p.line); return false; } }
        if (insideSolid(p.x, p.y)) { sparks(p.x, p.y, -Math.sign(p.vx), 4, '#ffe0a0'); return false; }
        return true;
      } });
    }
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 14; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, s === 'dash' ? -0.5 : 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.3, 5, dt); rate = 5; }
    else if (s === 'stunned') { Poses.stun(P, G.time); Object.assign(P, { shR: [-0.4, 0, -0.3], elR: -0.4 }); }
    else if (s === 'slashW') { Poses.idle(P, G.time); Object.assign(P, { shR: [-2.8, 0, -0.5], elR: -0.6, spine: [-0.2, -0.6, 0], shL: [-1.0, 0, 0.6], elL: -0.6, hy: -0.12 }); rate = 16; }
    else if (s === 'slash') { Poses.idle(P, G.time); Object.assign(P, { shR: [-0.5, 0, -0.2], elR: -0.1, spine: [0.45, 0.6, 0], shL: [0.3, 0, 0.5], hy: -0.2, hipL: [-0.9, 0, 0.1], knL: 1.0, hipR: [0.4, 0, -0.1], knR: 0.4 }); rate = 40; }
    else if (s === 'slash2W') { Poses.idle(P, G.time); Object.assign(P, { shR: [-0.2, 0, -1.2], elR: -0.3, spine: [0.3, 0.7, 0], hy: -0.15 }); rate = 18; }
    else if (s === 'slash2') { Poses.idle(P, G.time); Object.assign(P, { shR: [-2.4, 0, 0.6], elR: -0.2, spine: [0.1, -0.5, 0], hy: -0.15, hipL: [-0.7, 0, 0.1], knL: 0.8 }); rate = 40; }
    else if (s === 'dashW') { Object.assign(P, { hy: -0.4, spine: [0.6, 0, 0], neck: [-0.3, 0, 0], shR: [0.6, 0, -0.4], elR: -0.3, shL: [-1.2, 0, 0.5], elL: -0.4, hipL: [-1.4, 0, 0.1], knL: 1.8, hipR: [0.4, 0, -0.1], knR: 1.2 }); rate = 16; }
    else if (s === 'dash') { Object.assign(P, { hy: -0.3, spine: [0.75, 0, 0], shR: [0.9, 0, -0.3], elR: -0.1, shL: [0.6, 0, 0.4], elL: -0.2, hipL: [-1.2, 0, 0.1], knL: 1.6, hipR: [0.6, 0, -0.1], knR: 0.6 }); rate = 30; }
    else if (s === 'sandsW') { Object.assign(P, { shR: [-3.0, 0, -0.2], elR: -0.1, shL: [-3.0, 0, 0.4], elL: -0.2, spine: [-0.3, 0, 0], neck: [-0.4, 0, 0], hy: 0.05 }); rate = 12; }
    else if (s === 'sands') { Object.assign(P, { shR: [-1.0, 0, -0.2], elR: 0, shL: [-0.9, 0, 0.3], elL: 0, spine: [0.6, 0, 0], hy: -0.45, hipL: [-1.3, 0, 0.1], knL: 1.9, hipR: [-0.4, 0, -0.1], knR: 1.6 }); rate = 30; }
    else if (s === 'stopW' || s === 'stop' || s === 'intro' || s === 'roar') { Object.assign(P, { shL: [-2.6, 0, 0.8], elL: -0.1, shR: [-0.5, 0, -0.4], elR: -0.4, spine: [-0.25, 0, 0], neck: [-0.3, 0, 0] }); if (s === 'roar') P.shR = [-2.7, 0, -0.8]; rate = 12; }
    else if (Math.abs(this.vx) > 0.5) { this.runPh += dt * Math.abs(this.vx) * 1.4 / this.scale; Poses.run(P, this.runPh, clamp(Math.abs(this.vx) / 6, 0.3, 0.8)); }
    else { Poses.idle(P, G.time); Object.assign(P, { shR: [-0.7, 0, -0.35], elR: -0.8, shL: [-0.5, 0, 0.5], elL: -1.2 }); }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    rig.big.rotation.y += dt * (this.phase === 2 ? 2.4 : 0.8); rig.big.position.y = 0.45 + Math.sin(G.time * 2) * 0.04;
    rig.orb.scale.setScalar(0.07 * (1 + Math.sin(G.time * 6) * 0.2) * (s === 'stopW' || s === 'stop' ? 1.8 : 1));
    this.sx = damp(this.sx, this.facing, 10, dt);
    rig.root.scale.set(this.sx * this.scale, this.scale, this.scale); rig.root.position.set(this.x, this.y, 0);
    if (s !== 'dash' && s !== 'dead') groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.2 + Math.sin(G.time * 36) * 0.12 : 0, rg = this.phase === 2 ? 0.12 + Math.sin(G.time * 5) * 0.06 : 0;
    for (const m of rig.mats) if (m !== rig.eye) m.emissive.setRGB(fl + tg + rg * 0.6, fl + tg * 0.75 + rg * 0.5, fl + tg * 0.2 + rg);
    if (!this.dead && Math.random() < dt * (this.phase === 2 ? 14 : 6)) spawnP({ tex: TX.dot, color: this.phase === 2 ? '#80f0ff' : '#ffd070', add: true, x: this.x + rand(-1, 1), y: this.y + rand(0.3, 4.2), z: 0.9, vy: rand(0.5, 2), size: 0.14, size2: 0.02, life: 0.7 });
  }
}

// ---------------------------------------------------------------- construção
// ---------------------------------------------------------------- construção
function buildLevel5() {
  initMaterials(); initMaterials2(); initMaterials3(); initMaterials4(); initMaterials5();
  // ===== A — Portão de Ishtar (chão) + rota alta secreta pelas muralhas
  addSolid(-40, -22, -12, 30, 'lapis');
  addSolid(-12, -22, 20, 2, 'lapis');
  addSandFall(23, 2.2, 15, -6, 4.2, 0);
  addSolid(26, -22, 44, 3, 'lapis');
  addSolid(44, -22, 52, 6, 'lapis');
  addSandFall(55, 2.0, 16, -6, 4.2, 1.6);
  addSolid(58, -22, 74, 6, 'marble');
  addMover(80, 7.5, 3.2, 8, 0, 4.6);
  addSolid(92, -22, 112, 5, 'lapis');
  addSolid(100, 8.6, 106, 9, 'ledge');
  addSolid(112, -22, 124, 5, 'lapis');
  addSolid(124, -22, 130, 9, 'lapis');
  addSolid(130, -22, 150, 5, 'lapis');
  // rota alta (opcional): tábuas penduradas → jardim escondido com baú
  addSolid(131, 12.6, 137, 13, 'ledge'); addSolid(140, 15.4, 146, 15.8, 'ledge'); addSolid(150, 17.4, 155, 17.8, 'ledge');
  addSolid(158, 18, 170, 19, 'lapis');
  // corredor das cascatas (embaixo)
  addSandFall(152.5, 2.2, 16, -6, 3.8, 0.4);
  addSolid(155, -22, 160, 5, 'lapis');
  addSandFall(162.5, 2.2, 16, -6, 3.8, 2.3);
  addSolid(165, -22, 176, 5, 'lapis');
  addSolid(176, -22, 188, 8, 'lapis');
  addMover(193, 9, 3, 0, 3.2, 4.2); addMover(200.5, 10.5, 3, 4, 0, 4.4, 0.5);
  addSolid(207, -22, 224, 7, 'marble');
  addSolid(212, 11.6, 218, 12, 'ledge');
  addSolid(224, -22, 244, 7, 'lapis');
  // ===== B — A Torre das Engrenagens: 8 engrenagens em ziguezague subindo
  addSolid(244, -22, 274, 1.5, 'brass'); addSolid(280, -22, 300, 1.5, 'brass');
  addSpikes(262, 270, 1.5);
  // último trecho: 8 engrenagens seguidas sobre o abismo — caiu, morreu
  addSolid(307, -22, 381, -9, 'brass'); addSpikes(307, 381, -9);
  const GP = [[250, 6, 0], [259, 9.5, 0.5], [268, 13, 0], [286, 17.5, 0.5], [295, 21, 0],
    [313, 24.5, 0.5], [322, 27.5, 0], [331, 25.5, 0.5], [340, 28.5, 0], [349, 26.5, 0.5], [358, 29.5, 0], [367, 28, 0.5], [376, 31, 0]];
  for (const [cx, cy, ph] of GP) addGearPlat(cx, cy, 3, 6.6, ph, 3);
  addSolid(274, -22, 280, 16, 'brass');
  addSolid(300, -22, 307, 23.5, 'brass');
  addSolid(381, -22, 397, 33, 'brass');
  addSolid(397, -22, 403, 29, 'brass'); addSpikes(397, 403, 29);
  addSolid(403, -22, 425, 33, 'brass');
  addSandFall(414, 2.0, 46, 33, 3.8, 0.8);
  addSolid(411, 37.6, 417, 38, 'ledge');
  addSolid(425, -22, 441, 33, 'brass');
  // ===== Câmara do Relojoeiro
  addSolid(441, -22, 459, 33, 'marble');
  // ===== C — A Ampulheta Partida
  addSolid(459, -22, 465, 33, 'marble');
  addTimePlat(467, 470, 34, 0); addTimePlat(472, 475, 35.4, 1); addTimePlat(477, 480, 36.4, 0); addTimePlat(482, 485, 35.2, 1); addTimePlat(487, 490, 34, 0);
  addSolid(491, -22, 515, 33, 'marble');
  // subida secreta até o balcão
  addTimePlat(492.5, 495.5, 36.8, 1); addTimePlat(498, 501, 40.2, 0); addTimePlat(493, 496, 43.6, 1);
  addSolid(485.5, 43.6, 491.5, 44.2, 'marble');
  addSolid(515, -22, 533, 33, 'marble');
  addSandFall(520, 2.0, 46, 33, 4.0, 0.3); addSandFall(527, 2.0, 46, 33, 4.0, 2.3);
  addTimePlat(535, 538, 34.4, 0); addTimePlat(540, 543, 36, 1); addTimePlat(545, 548, 37.4, 0); addTimePlat(550, 553, 35.8, 1); addTimePlat(554.6, 556.6, 34.2, 0);
  addSolid(557, -22, 569, 33, 'marble');
  addSolid(569, -22, 607, 33, 'marble');
  addSolid(579, 36.6, 585, 37, 'ledge'); addSolid(591, 36.6, 597, 37, 'ledge');
  ARENA.gates = [addGate(570.2, 33, 16, 'marble'), addGate(605.8, 33, 16, 'marble')];
  // ===== D — Trono do Tempo
  addSolid(607, -22, 667, 33, 'throne');
  bossGate = addGate(619.5, 33, 22, 'throne'); exitGate = addGate(666.5, 33, 22, 'throne'); setGateSilent(exitGate, true);
  addSolid(667, -22, 685, 33, 'throne');
  addSolid(685, -22, 709, 64, 'throne');

  decorL5A(); decorL5B(); decorL5C(); exitDoor = decorL5D();

  for (const [x, y] of [[8, 2], [32, 3], [48, 6], [64, 6], [98, 5], [108, 5], [118, 5], [136, 5], [168, 5], [182, 8], [216, 7], [230, 7], [254, 1.5], [284, 1.5], [292, 1.5], [387, 33], [407, 33], [421, 33], [435, 33], [461, 33], [507, 33], [523, 33], [561, 33], [573, 33], [603, 33]]) pot(x, y);
  for (const [x, y] of [[166, 19], [283, 1.5], [439, 33], [489.5, 44.2], [563, 33]]) chest(x, y);
  coinArc(20, 26, 4.5, 1.6, 4); coinArc(52, 58, 8.4, 1.4, 4); coinArc(76, 90, 10, 0.8, 7); coinArc(131, 170, 21, 1.2, 14);
  coinArc(150, 165, 8, 0.6, 6); coinArc(188, 206, 13.5, 0.8, 8); coinArc(244, 299, 4.5, 0.2, 12);
  coinArc(248, 270, 15, 2.5, 7); coinArc(282, 298, 24, 2.5, 6); coinArc(309, 380, 34.5, 1.6, 18); coinArc(397, 403, 37, 1, 4);
  coinArc(465, 491, 39, 1.4, 10); coinArc(494, 504, 47, 1, 6); coinArc(533, 557, 41, 1.2, 10);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  for (const [x, y] of [[2, 2], [46, 6], [95, 5], [133, 5], [178, 8], [210, 7], [240, 7], [276, 16], [303, 23.5], [384, 33], [429, 33], [446, 33], [494, 33], [560, 33], [610, 33]]) checkpoint(x, y);
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}
function hangingGarden(x, y, z, w) {
  part(world, GEO.box, MAT.lapisD, [x, y, z], [w, 1.2, 4]);
  part(world, GEO.box, MAT.gold, [x, y + 0.65, z + 2.01], [w, 0.12, 0.05]);
  for (let i = 0; i < w / 1.2; i++) inst('bush5', GEO.sphLo, MAT.leaf, [x - w / 2 + 0.6 + i * 1.2 + rr(-0.2, 0.2), y + 0.8 + rr(0, 0.3), z + rr(-1, 1.4)], null, [rr(0.6, 1.0), rr(0.5, 0.8), rr(0.6, 0.9)]);
  for (let i = 0; i < w / 1.5; i++) { const vx = x - w / 2 + 0.5 + i * 1.5 + rr(-0.3, 0.3), vl = rr(1.5, 4.5); inst('vine5', GEO.cyl6, MAT.leafD, [vx, y - 0.6 - vl / 2, z + 2.05], null, [0.05, vl, 0.05]); for (let k = 0; k < vl / 0.6; k++) inst('vleaf5', GEO.sphLo, MAT.leaf, [vx + rr(-0.12, 0.12), y - 0.8 - k * 0.6, z + 2.1], null, [0.16, 0.12, 0.08]); }
}
function portal5(x, y, z, mat = MAT.lapis, cap = MAT.lapisCap) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  part(g, GEO.box, mat, [-2.4, 3.5, 0], [1.1, 7, 1.2]); part(g, GEO.box, mat, [2.4, 3.5, 0], [1.1, 7, 1.2]);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.55, 6, 20, Math.PI), cap); arc.position.y = 7; arc.scale.z = 1.6; g.add(arc);
  for (const sx of [-2.4, 2.4]) part(g, GEO.box, MAT.gold, [sx, 7.1, 0], [1.4, 0.3, 1.4]);
}
function decorL5A() {
  const zig = new THREE.Group(); zig.position.set(110, -6, -150); world.add(zig);
  for (let i = 0; i < 6; i++) { const w = 70 - i * 11; const m = part(zig, GEO.box, toonC(shade('#c88a5a', -i * 0.03)), [0, 4 + i * 8, 0], [w, 8, w * 0.5]); m.castShadow = false; }
  part(zig, GEO.box, toonC('#e8b860'), [0, 52, 0], [8, 6, 5]).castShadow = false;
  buildCity(-40, 250, -70, -6, '#a86a50', 51, 4, 12);
  buildCity(-40, 250, -48, -6, '#8a5040', 52, 3, 9);
  // muralha de ishtar ao fundo
  const lapisBg = toon('#8090c0', { map: MAT.lapis.map });
  const wall = new THREE.Mesh(boxGeoUV(290, 22, 2, 4), lapisBg); wall.position.set(102, -1, -15); wall.receiveShadow = true; world.add(wall);
  part(world, GEO.box, MAT.gold, [102, 10.2, -13.9], [290, 0.4, 0.3]);
  for (let x = -30; x < 246; x += 3) part(world, GEO.box, toonC('#c89a48'), [x, 10.9, -14.5], [1.4, 1.2, 1.4]);
  for (let i = 0; i < 18; i++) for (let k = 0; k < 2; k++) inst('rosette', GEO.cyl, MAT.goldGlow, [-28 + i * 15 + k * 7.5, 8.2, -13.9], [Math.PI / 2, 0, 0], [0.35, 0.06, 0.35]);
  for (const [x, w] of [[0, 12], [36, 10], [68, 14], [100, 10], [196, 12], [232, 10]]) hangingGarden(x, 10.9, -14.6, w);
  // muralhas altas da rota secreta (perto das tábuas) e o jardim escondido
  const hw = new THREE.Mesh(boxGeoUV(44, 34, 2, 4), toon('#90a0d0', { map: MAT.lapis.map })); hw.position.set(150, 2, -6.5); hw.receiveShadow = true; world.add(hw);
  part(world, GEO.box, MAT.gold, [150, 19.1, -5.4], [44, 0.3, 0.3]);
  for (let x = 129; x < 172; x += 2.6) part(world, GEO.box, toonC('#c89a48'), [x, 19.7, -6], [1.2, 1.0, 1.2]);
  for (let i = 0; i < 9; i++) inst('bush5', GEO.sphLo, MAT.leaf, [159 + i * 1.3, 19.4 + rr(0, 0.3), rr(-2, -0.6)], null, [rr(0.6, 0.9), rr(0.5, 0.8), rr(0.6, 0.9)]);
  palm(160, 19, -1.8, 4.5, 0.9); palm(169, 19, -1.6, 4, 0.85);
  for (const cx of [159.5, 164, 168.5]) { part(world, GEO.cone, MAT.lapisD, [cx, 16.6, 0], [0.9, 2.6, 1.0], [Math.PI, 0, 0]); part(world, GEO.box, MAT.gold, [cx, 17.85, 1.02], [1.6, 0.2, 0.1]); }
  for (let i = 0; i < 4; i++) { const vx = 158.6 + i * 3.6; inst('vine5', GEO.cyl6, MAT.leafD, [vx, 16, 0.4], null, [0.05, 5.5, 0.05]); }
  for (const [x, y] of [[-6, 2], [14, 2], [30, 3], [62, 6], [70, 6], [96, 5], [110, 5], [140, 5], [170, 5], [186, 8], [214, 7], [228, 7]]) palm(x, y, -2.4, rr(4.5, 6));
  for (const [x, y] of [[4, 2], [66, 6], [102, 5], [136, 5], [218, 7]]) portal5(x, y, -3.2);
  addWater(-12, 20, 1.95, { hi: '#e0f0ff', mid: '#3a8ad0', deep: '#0a2a5a' }, -1.4, 3);
  for (const [bx, by] of [[-10, 2], [18, 2], [42, 3], [90, 5], [111, 5], [128, 9], [174, 5], [186, 8], [208, 7], [236, 7]]) brazier(bx, by, -2, 'fire');
  banner(48, 14, -3.4, 2, 5, MAT.clothB); banner(98, 14, -3.4, 2, 5, MAT.clothB); banner(182, 16, -3.4, 2, 5, MAT.clothB); banner(220, 16, -3.4, 2, 5, MAT.clothB);
}
function decorL5B() {
  const back = new THREE.Mesh(boxGeoUV(215, 64, 2, 4), MAT.brass); back.position.set(342, 22, -12); back.receiveShadow = true; world.add(back);
  const ceil = new THREE.Mesh(boxGeoUV(215, 3, 12, 4), MAT.brassCap); ceil.position.set(342, 54, -4); world.add(ceil);
  for (const [x, y, r, sp] of [[240, 18, 6, 0.25], [256, 28, 4, -0.4], [272, 6, 5, 0.3], [282, 34, 7, 0.2], [300, 12, 5, -0.3], [316, 40, 6, 0.28], [328, 16, 4, -0.5], [389, 44, 6, 0.22], [407, 22, 5, -0.3], [423, 46, 4, 0.4], [435, 24, 6, -0.25]]) {
    const g = gearMesh(r, 14 + Math.round(r * 2), r > 5 ? MAT.bronzeD : MAT.bronze, 0.6); g.position.set(x, y, -10.5); world.add(g); animated.push((tt) => { g.rotation.z = tt * sp; });
  }
  for (let x = 246; x < 441; x += 9) { part(world, GEO.cyl, MAT.bronzeD, [x, 26, -8], [0.35, 56, 0.35]); const pis = part(world, GEO.cyl, MAT.gold, [x + 1.2, 18 + (x % 3) * 8, -8], [0.5, 2.4, 0.5]); const ph = x, by = pis.position.y; animated.push((tt) => { pis.position.y = by + Math.sin(tt * 1.5 + ph) * 1.5; }); }
  for (let y = 5; y < 52; y += 7) beam(world, [244, y, -9], [441, y + 0.5, -9], 0.2, MAT.bronzeD);
  clockFace(304, 38, -10.6, 6, 0.6);
  for (const [x, y] of [[241, 7], [277, 16], [303, 23.5], [384, 33], [404, 33], [440, 33]]) brazier(x, y, -2, 'fire');
  // câmara do relojoeiro
  const cb = new THREE.Mesh(boxGeoUV(20, 18, 1, 4), MAT.marble); cb.position.set(450, 42, -6); world.add(cb);
  for (let i = 0; i < 4; i++) { part(world, GEO.box, MAT.woodDark, [450, 36 + i * 2.6, -5.3], [16, 0.25, 1.2]); for (let k = 0; k < 6; k++) { const cx = 443.5 + k * 2.6 + rr(-0.3, 0.3); part(world, GEO.cyl, MAT.gold, [cx, 36.6 + i * 2.6, -5.2], [0.4, 0.2, 0.4], [Math.PI / 2, 0, 0]); part(world, GEO.cyl, toonC('#f4ecd8'), [cx, 36.6 + i * 2.6, -5.08], [0.32, 0.05, 0.32], [Math.PI / 2, 0, 0]); } }
  for (const bx of [442, 458]) brazier(bx, 33, -2, 'fire');
  buildFountain(457, 33);
}
function clockFace(x, y, z, r, sp) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  part(g, GEO.cyl, toonC('#f0e4c8'), [0, 0, 0], [r, 0.3, r], [Math.PI / 2, 0, 0]);
  part(g, new THREE.TorusGeometry(r, 0.35, 6, 40), MAT.gold, [0, 0, 0.2]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; part(g, GEO.box, toonC('#3a2410'), [Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.2], [i % 3 ? 0.15 : 0.3, r * 0.14, 0.05], [0, 0, -a]); }
  const h1 = new THREE.Group(), h2 = new THREE.Group(); h1.position.z = 0.25; h2.position.z = 0.3; g.add(h1, h2);
  part(h1, GEO.box, toonC('#2a1a0a'), [0, r * 0.38, 0], [0.18, r * 0.76, 0.05]); part(h2, GEO.box, toonC('#2a1a0a'), [0, r * 0.25, 0], [0.3, r * 0.5, 0.05]);
  part(g, GEO.cyl, MAT.gold, [0, 0, 0.35], [0.3, 0.1, 0.3], [Math.PI / 2, 0, 0]);
  FX5.clocks.push({ h1, h2, sp });
  return g;
}
function decorL5C() {
  const Y = 27;
  const marbleBg = toon('#9a88a8', { map: MAT.marble.map }), colBg = toon('#b8a8c0', { map: MAT.marble.map });
  const back = new THREE.Mesh(boxGeoUV(152, 50, 2, 4), marbleBg); back.position.set(533, 14 + Y, -13); back.receiveShadow = true; world.add(back);
  for (let x = 463; x < 609; x += 8) { part(world, GEO.cyl, colBg, [x, 14 + Y, -8], [0.8, 22, 0.8]); part(world, GEO.box, MAT.marbleCap, [x, 25.2 + Y, -8], [2.2, 0.6, 2.2]); part(world, GEO.box, MAT.marbleCap, [x, 6.3 + Y, -8], [2.2, 0.6, 2.2]); }
  const H = new THREE.Group(); H.position.set(477, 22 + Y, -11.5); world.add(H);
  part(H, GEO.cone, MAT.glass, [0, 4.5, 0], [4, 9, 4], [Math.PI, 0, 0]); part(H, GEO.cone, MAT.glass, [0, -4.5, 0], [4, 9, 4]);
  part(H, GEO.cone, MAT.sandG, [0, -6.3, 0], [3.2, 5.4, 3.2]); part(H, GEO.cone, MAT.sandG, [0, 3.2, 0], [1.6, 3, 1.6], [Math.PI, 0, 0]);
  for (const y of [9, -9]) part(H, GEO.cyl, MAT.gold, [0, y, 0], [5, 0.7, 5]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; part(H, GEO.cyl6, MAT.bronzeD, [Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6], [0.25, 18, 0.25]); }
  for (let i = 0; i < 14; i++) { const sh = part(H, GEO.box, MAT.glass, [rr(-4, 4), rr(-9, 9), rr(2, 5)], [rr(0.4, 1.2), rr(0.6, 1.8), 0.05], [rr(0, 3), rr(0, 3), rr(0, 3)]); FX5.rubble.push({ m: sh, y: sh.position.y, sp: rr(0.4, 1.0), ph: rr(0, 6), a: rr(0.2, 0.6) }); }
  animated.push(() => { if (Math.abs(CAM.x - 477) < 40 && Math.random() < 0.5) spawnP({ tex: TX.dot, color: pick(['#ffd070', '#f0c060', '#fff0c0']), add: true, x: 477 + rand(-0.6, 0.6), y: 13.5 + Y, z: -11, vx: rand(-0.3, 0.3), vy: rand(2.5, 4), size: 0.18, size2: 0.04, life: 4 }); });
  for (let i = 0; i < 34; i++) { const x = rr(463, 607), y = rr(10, 24) + Y, z = rr(-7, -3.5); const m = part(world, GEO.rock, MAT.marble, [x, y, z], [rr(0.4, 1.2), rr(0.3, 0.9), rr(0.4, 1.0)], [rr(0, 3), rr(0, 3), rr(0, 3)]); FX5.rubble.push({ m, y, sp: rr(0.3, 0.9), ph: rr(0, 6), a: rr(0.2, 0.7) }); }
  for (let i = 0; i < 30; i++) glowSprite(rr(463, 607), rr(4, 22) + Y, rr(-8, -3), pick(['#ffd070', '#c8a0ff']), rr(1.5, 3), 0.3);
  for (const bx of [460, 492, 514, 532, 558, 572, 604]) brazier(bx, 33, -2, 'fire');
  // balcão secreto: corrimão e estátua
  for (let k = 0; k < 6; k++) part(world, GEO.cyl6, MAT.marble, [486.1 + k * 1.1, 45, 1.1], [0.12, 1.4, 0.12]);
  part(world, GEO.box, MAT.marbleCap, [488.8, 45.8, 1.1], [6.6, 0.25, 0.4]);
  banner(582, 42, -3.6, 2, 5, MAT.clothP); banner(594, 42, -3.6, 2, 5, MAT.clothP);
  clockFace(588, 45, -12, 4, -0.9); clockFace(545, 50, -12, 3, 1.3);
}
function decorL5D() {
  const DX = 289, Y = 27;
  const back = new THREE.Mesh(boxGeoUV(80, 44, 2, 4), MAT.throne); back.position.set(356 + DX, 22 + Y, -12); back.receiveShadow = true; world.add(back);
  for (let cx = 320 + DX; cx < 396 + DX; cx += 8) { part(world, GEO.cyl, MAT.throne, [cx, 17 + Y, -6.6], [0.8, 22, 0.8]); part(world, GEO.box, MAT.throneCap, [cx, 28.2 + Y, -6.6], [2.2, 0.6, 2.2]); part(world, GEO.box, MAT.throneCap, [cx, 6.3 + Y, -6.6], [2.2, 0.6, 2.2]); }
  clockFace(356 + DX, 22 + Y, -10.8, 9, 1.6);
  const T = new THREE.Group(); T.position.set(356 + DX, 6 + Y, -9); world.add(T);
  part(T, GEO.box, MAT.throneCap, [0, 0.5, 0], [8, 1, 3]); part(T, GEO.box, MAT.throneCap, [0, 1.3, 0], [6, 0.6, 2.4]);
  part(T, GEO.box, MAT.throne, [0, 3.5, -0.6], [3.2, 5, 0.6]); part(T, GEO.box, MAT.gold, [0, 6.2, -0.6], [3.6, 0.5, 0.8]);
  for (const sx of [-1.7, 1.7]) { part(T, GEO.box, MAT.throne, [sx, 2.4, 0], [0.5, 1.6, 1.6]); part(T, GEO.sph, MAT.gold, [sx, 3.3, 0.4], [0.3, 0.3, 0.3]); }
  for (const bx of [324 + DX, 386 + DX]) brazier(bx, 6 + Y, -2, 'blue');
  banner(342 + DX, 22 + Y, -3.6, 2, 7, MAT.clothP); banner(370 + DX, 22 + Y, -3.6, 2, 7, MAT.clothP);
  for (let i = 0; i < 12; i++) { const x = rr(334, 378) + DX, y = rr(14, 26) + Y, z = rr(-8, -4); const m = part(world, GEO.rock, MAT.throne, [x, y, z], [rr(0.4, 1), rr(0.3, 0.8), rr(0.4, 0.9)], [rr(0, 3), rr(0, 3), rr(0, 3)]); FX5.rubble.push({ m, y, sp: rr(0.3, 0.8), ph: rr(0, 6), a: rr(0.3, 0.8) }); }
  const pg = new THREE.Group(); pg.position.set(389 + DX, 6 + Y, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.throne, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.throne, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.throneCap); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}
function camFloor5(x) {
  if (x < 26) return 3.6; if (x < 44) return 4.6; if (x < 124) return 7.4; if (x < 176) return 7.4; if (x < 207) return 9.6; if (x < 244) return 9.0;
  if (x < 381) return 4.2; if (x < 459) return 35.4; if (x < 491) return 36; if (x < 533) return 35.4; if (x < 557) return 36.4; return 35.2;
}
const LV5 = {
  build: buildLevel5, camMaxX: 679, zones: ZONES5, relics: RELICS5, prompts: PROMPTS5, start: [-4, 2], fountainX: 457, exitX: 678, exitY: 33, next: 6, camFloor: camFloor5, update: updateLevel5, onBossReset: resetLevel5Boss,
  enemies: [['grunt', 34, 3, [27, 42]], ['archer', 48, 6], ['tempo', 66, 6, [60, 72]], ['assassin', 100, 5, [94, 110]], ['grunt', 118, 5, [113, 123]], ['tempo', 140, 5, [133, 148]], ['archer', 170, 5], ['egito', 182, 8, [177, 187]], ['tempo', 214, 7, [208, 222]], ['brute', 232, 7, [226, 242]],
    ['grunt', 290, 1.5, [272, 300]], ['tempo', 277, 16, [275, 279]], ['archer', 304, 23.5], ['brute', 389, 33, [383, 396]], ['tempo', 419, 33, [405, 424]], ['assassin', 433, 33, [426, 440]],
    ['egito', 497, 33, [492, 502]], ['tempo', 509, 33, [504, 514]], ['grunt', 523, 33, [516, 532]], ['tempo', 563, 33, [558, 568]], ['archer', 565, 33]],
  arena: { x0: 575, x1: 601, y: 33, center: 588, patrol: [571, 605], waves: [[['tempo', 595, 33], ['grunt', 579, 33], ['assassin', 589, 33]], [['brute', 593, 33], ['tempo', 581, 37], ['egito', 577, 33], ['archer', 594, 37]], [['tempo', 575, 33], ['xama', 601, 33], ['assassin', 588, 33], ['tempo', 585, 33]]] },
  boss: { make: () => new Zurvan(649, 33, [619.5, 666.5]), trigger: 625, range: [618, 668], camX: 643, camY: 37.4, camZ: 30, name: 'Zurvan, o Senhor do Tempo', card: ['ZURVAN', 'o Senhor do Tempo · Guardião da Ampulheta'] },
  texts: { l1: 'FASE V · O PALÁCIO DA AMPULHETA', win1: 'FASE V CONCLUÍDA', win2: 'O TEMPO VOLTOU A CORRER', winPress: 'ENTER PARA A FASE VI' },
};
