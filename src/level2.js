
// =====================================================================
//  FASE II — A CIDADELA AO LUAR
//  telhados → jardins suspensos → pavilhão do oráculo → forja da horda → torre do vizir
// =====================================================================
const ZONES2 = [
  { x: -999, a: 'Fase II · Capítulo I', name: 'Telhados ao Luar', skyTop: '#050820', skyMid: '#18285a', skyHor: '#4a6a9e', c1: '#0c1230', c2: '#283a6a', sun: '#fff4d8', sunAmt: 1, sunX: 0.72, sunY: 0.64, fog: '#28385e', fogN: 40, fogF: 190, hs: '#9ab4ff', hg: '#1a1030', hi: 1.4, dl: '#c8d8ff', di: 1.8, ink: '#04040e', amb: 3, ambC: '#b8c8ff' },
  { x: 112, a: 'Capítulo II', name: 'Jardins Suspensos', skyTop: '#04181a', skyMid: '#165448', skyHor: '#86cc9c', c1: '#082a22', c2: '#287a58', sun: '#f0ffe0', sunAmt: 0.7, sunX: 0.3, sunY: 0.62, fog: '#3a7464', fogN: 32, fogF: 160, hs: '#c4ffe0', hg: '#102a20', hi: 1.35, dl: '#e0fff0', di: 2.0, ink: '#020e0a', amb: 2, ambC: '#d8ff70' },
  { x: 194, a: 'Refúgio', name: 'Pavilhão do Oráculo', skyTop: '#140a2a', skyMid: '#4a2a7a', skyHor: '#e0a0d0', c1: '#200a3a', c2: '#7a3a8a', sun: '#ffe0f0', sunAmt: 0.6, sunX: 0.65, sunY: 0.5, fog: '#7a4a8a', fogN: 32, fogF: 160, hs: '#ffd4ff', hg: '#2a1030', hi: 1.35, dl: '#fff0f8', di: 2.0, ink: '#0a0414', amb: 2, ambC: '#ffb0ff' },
  { x: 217, a: 'Capítulo III', name: 'Forja da Horda', skyTop: '#0a0200', skyMid: '#4a0e04', skyHor: '#ff6a1a', c1: '#1a0400', c2: '#8a2a08', sun: '#ffd080', sunAmt: 0, sunX: 0.5, sunY: 0.5, fog: '#6a1a08', fogN: 26, fogF: 130, hs: '#ffb478', hg: '#1a0404', hi: 1.4, dl: '#ffc890', di: 2.0, ink: '#0a0200', amb: 0, ambC: '#ff7a2a' },
  { x: 323, a: 'Capítulo IV', name: 'Torre do Vizir', skyTop: '#08041a', skyMid: '#2a1a5a', skyHor: '#8a5ad0', c1: '#120a30', c2: '#4a2a8a', sun: '#e8dcff', sunAmt: 0.9, sunX: 0.5, sunY: 0.72, fog: '#3a2a6a', fogN: 34, fogF: 170, hs: '#ccbcff', hg: '#140a24', hi: 1.35, dl: '#e8e0ff', di: 1.9, ink: '#06021a', amb: 3, ambC: '#c0a0ff' },
];
const RELICS2 = [
  { id: 'coracao', name: 'Coração de Bronze', rar: 'Raro', desc: 'Aumenta sua <em>vida máxima em 30</em> e cura na hora.', price: 120, color: '#ff4a5a', x: 199, y: 8 },
  { id: 'pena', name: 'Pena do Simurgh', rar: 'Lendário', desc: 'Você ganha um <em>terceiro pulo</em> no ar.', price: 150, color: '#7af0ff', x: 203, y: 8 },
  { id: 'rubra', name: 'Lâmina Rubra', rar: 'Corrompido (Refinado)', desc: 'Todos os seus golpes causam <em>25% a mais de dano</em>.', price: 160, color: '#ff3a1a', x: 207, y: 8 },
];
const PROMPTS2 = [
  { x0: -12, x1: 12, html: 'Fase II — os telhados da cidadela. <em>Cair dos telhados custa vida</em>' },
  { x0: 45, x1: 53, html: 'Telhado alto: use o <em>pulo duplo</em> ou corra na parede' },
  { x0: 64, x1: 74, html: 'A plataforma suspensa se move — <em>espere o momento certo</em> para pular' },
  { x0: 122, x1: 129, html: 'Espinheiros! Use as plataformas móveis para atravessar' },
  { x0: 151, x1: 163, html: 'Suba no <em>elevador</em> e espere ele chegar ao topo' },
  { x0: 194, x1: 214, html: 'Novos medalhões no altar · <b>E</b> para comprar · a fonte cura' },
  { x0: 245, x1: 262, html: '<em>Jatos de fogo!</em> Passe quando apagarem — ou esquive com <b>S</b>' },
  { x0: 262, x1: 280, html: '<em>Lâminas pendulares</em> — calcule o ritmo. Chute inimigos nelas!' },
  { x0: 381, x1: 394, html: 'A torre caiu. Siga em frente, príncipe.', exitOnly: true },
];
const FX2 = { jets: [], pendulums: [], gears: [], falls: [], pours: [] };
// metal derretido caindo (fluxo animado de cima para baixo)
const POUR_MAT = new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform float time; varying vec2 vUv;
    void main(){
      float y = vUv.y * 22.;                       // em unidades do mundo (0 = embaixo)
      float flow = y + time * 9.;                  // o padrão desce
      float wob = sin(flow * 0.9) * 0.06 + sin(flow * 2.3 + 1.7) * 0.04;
      float halfW = 0.34 + 0.08 * sin(flow * 0.55) + 0.12 * smoothstep(3., 0., y);   // alarga ao bater na lava
      float d = abs(vUv.x - 0.5 - wob);
      if (d > halfW) discard;
      float core = 1. - d / halfW;
      vec3 col = mix(vec3(0.85, 0.18, 0.02), vec3(1.0, 0.55, 0.08), smoothstep(0.0, 0.5, core));
      col = mix(col, vec3(1.0, 0.92, 0.55), smoothstep(0.6, 0.95, core));
      float streak = smoothstep(0.75, 1.0, sin(flow * 3.1 + vUv.x * 9.) * 0.5 + 0.5) * smoothstep(0.25, 0.7, core);
      col = mix(col, vec3(1.0, 1.0, 0.85), streak * 0.7);
      float blob = smoothstep(0.9, 1.0, sin(flow * 0.7) * 0.5 + 0.5);
      col *= 1. + blob * 0.25;
      if (d > halfW - 0.05) col = vec3(0.35, 0.05, 0.0);   // contorno de tinta
      gl_FragColor = vec4(col, 1.);
    }`,
});

function initMaterials2() {
  Object.assign(BOXSTY, { night: 1, garden: 1, forge: 1, tower: 1 });
  const T = {
    night: texBricks({ base: '#4a4c62', line: '#08080f', rows: 5, cols: 3, seed: 61 }),
    roof: texBricks({ base: '#b8603e', line: '#2a0c08', rows: 8, cols: 6, seed: 62, cracks: 0.1 }),
    garden: texBricks({ base: '#b6b49a', line: '#262a18', rows: 4, cols: 2, seed: 63 }),
    moss: texBricks({ base: '#5c9a46', line: '#12280c', rows: 6, cols: 5, seed: 64, cracks: 0 }),
    forge: texBricks({ base: '#4e3c3c', line: '#0a0404', rows: 3, cols: 2, seed: 65 }),
    plate: texBricks({ base: '#6e6262', line: '#140a0a', rows: 2, cols: 2, seed: 66, cracks: 0.2 }),
    tower: texBricks({ base: '#5c5aa0', line: '#0c0826', rows: 4, cols: 2, seed: 67 }),
    wave: texWave('#4a3a8a', '#0c0826', 68),
  };
  MAT.night = toon('#ffffff', { map: T.night }); MAT.nightTop = toon('#d07a5a'); MAT.nightCap = toon('#ffe0d0', { map: T.roof });
  MAT.garden = toon('#ffffff', { map: T.garden }); MAT.gardenTop = toon('#6aa85a'); MAT.gardenCap = toon('#d8ffc8', { map: T.moss });
  MAT.forge = toon('#ffffff', { map: T.forge }); MAT.forgeTop = toon('#7a6a6a'); MAT.forgeCap = toon('#ffe8e0', { map: T.plate });
  MAT.tower = toon('#ffffff', { map: T.tower }); MAT.towerTop = toon('#a098e0'); MAT.towerCap = toon('#f0ecff', { map: T.tower });
  MAT.towerWave = toon('#ffffff', { map: T.wave });
  MAT.leaf = toon('#3a8a3a', { side: THREE.DoubleSide }); MAT.leafD = toon('#24602a', { side: THREE.DoubleSide }); MAT.trunk = toon('#8a6a46');
  MAT.lit = new THREE.MeshBasicMaterial({ color: '#ffcf7a', fog: true });
  MAT.litB = new THREE.MeshBasicMaterial({ color: '#9ad8ff', fog: true });
  MAT.lavaGlow = new THREE.MeshBasicMaterial({ color: '#ff8a2a', fog: false });
}

// ---------------------------------------------------------------- perigos novos
function addFireJet(x, y, period, offset) {
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g);
  part(g, GEO.box, MAT.iron, [0, 0.06, 0], [1.3, 0.14, 2.2]);
  const glowM = new THREE.MeshBasicMaterial({ color: '#ff6a1a' });
  for (let i = 0; i < 4; i++) { const sl = new THREE.Mesh(GEO.box, glowM); sl.scale.set(1.0, 0.03, 0.12); sl.position.set(0, 0.14, -0.75 + i * 0.5); g.add(sl); }
  const glow = glowSprite(x, y + 0.6, 1, '#ff7a2a', 1.6, 0.3);
  const hz = { x0: x - 0.55, x1: x + 0.55, y0: y, y1: y + 3.6, kind: 'fire', dmg: 18, noRespawn: true, cx: x, active: false };
  hazards.push(hz);
  FX2.jets.push({ x, y, period, offset, hz, glow, glowM, phase: 'off', wasOn: false });
}
function addPendulum(x, py, len, amp, period, offset) {
  const g = new THREE.Group(); g.position.set(x, py, 0); world.add(g);
  part(world, GEO.box, MAT.iron, [x, py + 0.3, 0], [1.6, 0.6, 1.6]);
  part(world, GEO.cyl, MAT.gold, [x, py, 0.85], [0.25, 0.1, 0.25], [Math.PI / 2, 0, 0]);
  beam(g, [0, 0, 0], [0, -len + 0.5, 0], 0.07, MAT.iron);
  const blade = new THREE.Group(); blade.position.y = -len; g.add(blade);
  const bm = part(blade, new THREE.TorusGeometry(0.95, 0.16, 4, 22, Math.PI), toonC('#d8dee8'), [0, 0.35, 0], [1, 1, 0.35], [0, 0, Math.PI]);
  part(blade, new THREE.TorusGeometry(0.95, 0.05, 4, 22, Math.PI), toonC('#c02030'), [0, 0.35, 0.06], [1, 1, 0.5], [0, 0, Math.PI]);
  part(blade, GEO.box, MAT.iron, [0, 0.45, 0], [0.4, 0.35, 0.3]);
  const hz = { x0: 0, x1: 0, y0: 0, y1: 0, kind: 'blade', dmg: 22, noRespawn: true, cx: x };
  hazards.push(hz);
  FX2.pendulums.push({ x, py, len, amp, period, offset, g, hz, lastSide: 0 });
}
function addGear(x, y, z, r, speed, mat) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  part(g, new THREE.TorusGeometry(r, r * 0.18, 6, 24), mat, [0, 0, 0]);
  part(g, GEO.cyl, mat, [0, 0, 0], [r * 0.3, 0.4, r * 0.3], [Math.PI / 2, 0, 0]);
  const n = Math.round(r * 9);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; part(g, GEO.box, mat, [Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, 0], [r * 0.25, r * 0.3, 0.35], [0, 0, a]); }
  for (let i = 0; i < 4; i++) part(g, GEO.box, mat, [0, 0, 0], [r * 1.9, r * 0.12, 0.2], [0, 0, i * Math.PI / 4]);
  FX2.gears.push({ g, speed });
}
function updateLevel2(dt) {
  const t = G.time;
  for (const j of FX2.jets) {
    const k = ((t + j.offset) % j.period) / j.period; // 0..1
    const ph = k < 0.45 ? 'off' : k < 0.62 ? 'warn' : 'on';
    j.hz.active = ph === 'on'; j.phase = ph;
    const near = Math.abs(j.x - CAM.x) < 30;
    if (ph === 'on') {
      if (!j.wasOn && near) { SFX.fire(); noiseS({ dur: 0.5, vol: 0.18, type: 'lowpass', f: 1200, f2: 300 }); }
      if (near) for (let i = 0; i < 3; i++) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: j.x + rand(-0.35, 0.35), y: j.y + 0.2, z: rand(-0.4, 0.6), vx: rand(-0.4, 0.4), vy: rand(8, 12), drag: 1.5, size: rand(0.6, 1.0), size2: 0.15, life: rand(0.3, 0.42), wob: 1.5 });
      j.glow.material.opacity = 0.9; j.glow.scale.set(4, 6, 1); j.glow.position.y = j.y + 2;
    } else if (ph === 'warn') {
      if (near && Math.random() < 0.5) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: j.x + rand(-0.4, 0.4), y: j.y + 0.2, z: 0.5, vy: rand(1, 2.5), size: 0.35, size2: 0.05, life: 0.4 });
      j.glow.material.opacity = 0.35 + Math.sin(t * 40) * 0.15; j.glow.scale.set(2, 2, 1); j.glow.position.y = j.y + 0.6;
    } else { j.glow.material.opacity = 0.15; j.glow.scale.set(1.6, 1.2, 1); j.glow.position.y = j.y + 0.5; if (near && Math.random() < dt * 2) spawnP({ tex: TX.dot, color: '#2a1a18', x: j.x, y: j.y + 0.3, z: 0.3, vy: 1.5, size: 0.3, size2: 0.9, life: 1.4, alpha: 0.4 }); }
    j.glowM.color.set(ph === 'off' ? '#7a2a10' : '#ffb040');
    j.wasOn = ph === 'on';
  }
  for (const p of FX2.pendulums) {
    const a = Math.sin((t + p.offset) / p.period * TAU) * p.amp;
    p.g.rotation.z = a;
    const bx = p.x + Math.sin(a) * p.len, by = p.py - Math.cos(a) * p.len;
    Object.assign(p.hz, { x0: bx - 0.85, x1: bx + 0.85, y0: by - 0.35, y1: by + 0.6, cx: bx - Math.sign(Math.cos((t + p.offset) / p.period * TAU)) * 2 });
    const side = Math.sign(a); if (side !== p.lastSide && Math.abs(p.x - CAM.x) < 25) { noiseS({ dur: 0.25, vol: 0.12, f: 900, f2: 2500, q: 2 }); } p.lastSide = side;
  }
  for (const gq of FX2.gears) gq.g.rotation.z += gq.speed * dt;
  for (const f of FX2.falls) f.map.offset.y -= dt * f.speed;
  POUR_MAT.uniforms.time.value = t;
  for (const p of FX2.pours) {
    if (Math.abs(p.x - CAM.x) > 32) continue;
    // respingos ao bater na lava
    if (Math.random() < dt * 40) spawnP({ tex: TX.dot, color: pick(['#fff0a0', '#ffb040', '#ff6a1a']), add: true, x: p.x + rand(-0.3, 0.3), y: 1.4, z: p.z + 0.4, vx: rand(-3.5, 3.5), vy: rand(3, 7), grav: 22, size: rand(0.1, 0.22), size2: 0.04, life: rand(0.4, 0.7), stretch: 0.03 });
    if (Math.random() < dt * 6) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x + rand(-0.6, 0.6), y: 1.4, z: p.z + 0.3, vy: rand(1.5, 3), size: rand(0.6, 1.1), size2: 0.1, life: 0.5, wob: 1 });
    // gotas caindo junto do fluxo
    if (Math.random() < dt * 7) spawnP({ tex: TX.dot, color: '#ffd060', add: true, x: p.x + rand(-0.45, 0.45), y: rand(10, 22), z: p.z + 0.2, vy: -rand(10, 14), size: rand(0.08, 0.14), size2: 0.08, life: 1.2, stretch: 0.05 });
    p.glow.material.opacity = 0.5 + Math.sin(t * 7 + p.x) * 0.1;
  }
}

// ---------------------------------------------------------------- construção
function buildLevel2() {
  initMaterials(); initMaterials2();
  // A — Telhados ao Luar
  addSolid(-40, -22, -12, 30, 'night');
  addSolid(-12, -22, 14, 2, 'night');
  addSolid(18, -22, 34, 3.5, 'night');
  addSolid(38, -22, 52, 2, 'night');
  addSolid(52, -22, 70, 6, 'night');
  addMover(74, 5.5, 3.2, 8, 0, 4.2, 0, 'wood');
  addSolid(86, -22, 110, 4, 'night');
  // B — Jardins Suspensos
  addSolid(110, -22, 128, 4, 'garden');
  addSolid(128, -22, 150, -2, 'garden', { chips: false }); addSpikes(128, 150, -2, 'thorn');
  addSolid(138, -2, 141, 5.5, 'garden');
  addMover(131, 4.5, 2.6, 5, 0, 3.6, 0, 'wood');
  addMover(143.5, 4.5, 2.6, 4.5, 0, 3.6, 0.5, 'wood');
  addSolid(150, -22, 166.5, 4, 'garden'); // elevador removido: o príncipe escala a parede
  addSolid(166.5, -22, 192, 12, 'garden');
  // Pavilhão do Oráculo
  addSolid(192, -22, 216, 8, 'garden');
  // C — Forja da Horda
  addSolid(216, -22, 222, 8, 'forge');
  hazards.push({ x0: 222, y0: -40, x1: 246, y1: 1.4, kind: 'lava', dmg: 25 });
  addMover(225.5, 7.5, 2.6, 5.5, 0, 3.4, 0, 'wood');
  addSolid(234, -22, 237, 7.5, 'forge');
  addMover(241, 5.8, 2.8, 0, 4.2, 4.0, 0.25, 'stone');
  addSolid(246, -22, 262, 8, 'forge');
  addFireJet(250, 8, 2.6, 0); addFireJet(254.5, 8, 2.6, 0.9); addFireJet(259, 8, 2.6, 1.8);
  addSolid(262, -22, 280, 8, 'forge');
  addPendulum(267, 16.8, 7.6, 0.95, 2.6, 0); addPendulum(275, 16.8, 7.6, 0.95, 2.6, 1.3);
  addSolid(280, -22, 320, 8, 'forge');
  addSolid(291, 11.6, 297, 12, 'ledge'); addSolid(303, 11.6, 309, 12, 'ledge');
  ARENA.gates = [addGate(281.2, 8, 16, 'forge'), addGate(318.8, 8, 16, 'forge')];
  // D — Torre do Vizir
  addSolid(320, -22, 376, 8, 'tower');
  addSolid(340.5, 13.5, 346.5, 14.7, 'slab', { c1: '#5e4ea8', c2: '#c6b8f6', c3: '#2e2468', chains: 24 }); addSolid(362.5, 13.5, 368.5, 14.7, 'slab', { c1: '#5e4ea8', c2: '#c6b8f6', c3: '#2e2468', chains: 24 });
  bossGate = addGate(334.5, 8, 18, 'tower'); exitGate = addGate(375.5, 8, 18, 'tower'); setGateSilent(exitGate, true);
  addSolid(376, -22, 396, 8, 'tower');
  addSolid(396, -22, 420, 36, 'tower');

  decorL2A(); decorL2B(); decorL2C(); exitDoor = decorL2D();

  for (const [x, y] of [[8, 2], [28, 3.5], [44, 2], [61, 6], [95, 4], [107, 4], [118, 4], [156, 4], [174, 12], [188, 12], [219, 8], [264, 8], [284, 8], [316, 8], [328, 8]]) pot(x, y);
  chest(184, 12);
  coinArc(14.3, 17.7, 3, 1.6, 4); coinArc(34.3, 37.7, 4.3, 1.4, 4); coinArc(71, 84, 8, 1.5, 7);
  coinArc(130, 136, 6.3, 0.8, 4); coinArc(142, 149, 6.3, 0.8, 4); for (let i = 0; i < 5; i++) staticCoin(164.8, 7 + i * 1.6);
  coinArc(223, 232, 9.5, 1, 5); coinArc(238, 245, 11, 1, 4); coinArc(252, 258, 11.5, 0.6, 4);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  for (const [x, y] of [[2, 2], [56, 6], [89, 4], [153, 4], [195.5, 8], [247.5, 8], [325, 8]]) checkpoint(x, y);
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}

function windowsOn(x0, x1, yb, yt, z, step = 3, chance = 0.55, mat = MAT.lit) {
  for (let x = x0 + 1.2; x < x1 - 1; x += step) for (let y = yb + 1.5; y < yt - 1; y += 3.2) if (R() < chance) inst('win' + z, GEO.box, mat, [x + rr(-0.3, 0.3), y, z], null, [0.7, 1.1, 0.1], null, { cast: false });
}
function decorL2A() {
  buildCity(-60, 150, -120, -6, '#10183a', 21, 8, 30);
  buildCity(-40, 130, -62, -6, '#182452', 22, 6, 18, 0.12);
  // fachadas das casas (janelas acesas)
  for (const [x0, x1, yt] of [[-12, 14, 2], [18, 34, 3.5], [38, 52, 2], [52, 70, 6], [86, 110, 4]]) windowsOn(x0, x1, -16, yt - 0.5, 2.56, 3.2, 0.22);
  // casas e cúpulas ao fundo
  let x = -14; const rnd = mulberry(71);
  while (x < 112) {
    const w = 5 + rnd() * 5, h = 1 + rnd() * 6, z = -14 - rnd() * 6;
    const hm = new THREE.Mesh(boxGeoUV(w, h + 16, 4, 4), MAT.night); hm.position.set(x + w / 2, -16 + (h + 16) / 2, z); hm.receiveShadow = true; world.add(hm);
    part(world, GEO.box, MAT.nightTop, [x + w / 2, h + 0.15, z], [w + 0.4, 0.4, 4.4]);
    if (rnd() < 0.55) { const dm = rnd() < 0.5 ? MAT.teal : MAT.gold, r = Math.min(w * 0.34, 1.7); part(world, GEO.cyl, MAT.nightTop, [x + w / 2, h + 0.55, z], [r * 1.02, 0.4, r * 1.02]); part(world, GEO.hemi, dm, [x + w / 2, h + 0.72, z], [r, Math.min(w * 0.42, 2.2), r]); part(world, GEO.cone, MAT.gold, [x + w / 2, h + 0.72 + Math.min(w * 0.42, 2.2) + 0.3, z], [0.12, 0.7, 0.12]); }
    if (rnd() < 0.3) { part(world, GEO.cyl6, MAT.night, [x + w * 0.8, h + 4, z], [0.45, 8, 0.45]); part(world, GEO.cone, MAT.teal, [x + w * 0.8, h + 8.8, z], [0.6, 1.6, 0.6]); }
    windowsOn(x, x + w, -6, h, z + 2.05, 2.6, 0.3);
    x += w + 1 + rnd() * 2;
  }
  // varais com panos coloridos e lanternas
  for (const [a, b, ya, yb] of [[-6, 10, 2, 2], [20, 32, 3.5, 3.5], [88, 106, 4, 4], [40, 50, 2, 2]]) {
    pole(a, ya, -2.2, 4.2); pole(b, yb, -2.2, 4.2);
    const n = 12, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(a, b, t), lerp(ya, yb, t) + 4 - Math.sin(t * Math.PI) * 0.8, -2.2]); }
    for (let i = 0; i < n; i++) beam(world, pts[i], pts[i + 1], 0.025, MAT.rope);
    for (let i = 1; i < n; i += 2) { const c = new THREE.Mesh(GEO.plane, rpick([MAT.clothR, MAT.clothB, MAT.clothG, MAT.clothP])); c.scale.set(0.9, rr(0.9, 1.5), 1); c.position.set(pts[i][0], pts[i][1] - c.scale.y / 2, -2.2); c.castShadow = true; world.add(c); const ph = i + a; animated.push((t) => { c.rotation.x = Math.sin(t * 1.6 + ph) * 0.18; }); }
    for (let i = 2; i < n; i += 4) glowSprite(pts[i][0], pts[i][1] - 0.3, -2, '#ffb060', 1.6, 0.7);
  }
  // chaminés com fumaça, caixas d'água
  for (const [cx, cy] of [[4, 2], [30, 3.5], [64, 6], [100, 4]]) { part(world, GEO.box, MAT.night, [cx, cy + 1, -2.0], [0.9, 2, 0.9]); part(world, GEO.box, MAT.nightTop, [cx, cy + 2.1, -2.0], [1.1, 0.25, 1.1]); emitters.push({ x: cx, y: cy + 2.3, z: -2, kind: 'smoke', rate: 1.5, acc: 0, on: true, size: 0.6 }); }
  for (const [cx, cy] of [[46, 2], [94, 4]]) { for (const dx of [-0.6, 0.6]) part(world, GEO.cyl6, MAT.woodDark, [cx + dx, cy + 1, -2.4], [0.08, 2, 0.08]); part(world, GEO.cyl, MAT.wood, [cx, cy + 2.8, -2.4], [0.9, 1.6, 0.9]); part(world, GEO.cone, MAT.nightTop, [cx, cy + 4.0, -2.4], [1.0, 0.8, 1.0]); }
  for (const x2 of [24, 60, 100]) lampPost(x2, x2 === 24 ? 3.5 : x2 === 60 ? 6 : 4, -1.8);
  // primeiro plano
  // (pilares pretos de primeiro plano removidos: liam como buracos na tela)
}
function mergeInto(meshes, mat) {
  // junta várias malhas (já posicionadas) numa só geometria — 1 draw call por material
  const pos = [], nor = [], idx = []; let off = 0; const m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const m of meshes) {
    m.updateMatrixWorld(true); m4.copy(m.matrixWorld); n3.getNormalMatrix(m4);
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal;
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, k).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); }
    if (g.index) for (let k = 0; k < g.index.count; k++) idx.push(g.index.getX(k) + off); else for (let k = 0; k < P.count; k++) idx.push(k + off);
    off += P.count;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
function palm(x, y, z, h = 5, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  let px = 0, py = 0; const segs = 7, lean = rr(-0.3, 0.3);
  for (let i = 0; i < segs; i++) { const nx = px + Math.sin(lean) * h / segs * (i / segs) * 2, ny = py + h / segs; beam(g, [px, py, 0], [nx, ny, 0], 0.16 * s * (1 - i / segs * 0.4), MAT.trunk, GEO.cyl); px = nx; py = ny; }
  // copa: folhas compridas em arco, cada uma com folíolos em "V" que caem dos dois lados da nervura
  const crown = new THREE.Group(); crown.position.set(px, py, 0); g.add(crown);
  const tmp = new THREE.Group(), byMat = [[], []], N = 9;
  for (let i = 0; i < N; i++) {
    const fr = new THREE.Group(); fr.rotation.y = (i / N) * TAU + rr(-0.15, 0.15); tmp.add(fr);
    let parent = fr; const nSeg = 8, L = (0.36 + rr(-0.03, 0.05)) * s, up = rr(0.45, 0.75), mi = i % 2;
    for (let k = 0; k < nSeg; k++) {
      const seg = new THREE.Group(); seg.position.x = k === 0 ? 0.08 * s : L; seg.rotation.z = k === 0 ? up : -0.3 - k * 0.03; parent.add(seg); parent = seg;
      const w = (k < 2 ? 0.55 + k * 0.25 : 1.05 - (k - 2) * 0.15) * s;
      const rib = new THREE.Mesh(GEO.box); rib.position.set(L / 2, 0, 0); rib.scale.set(L * 1.02, 0.035 * s, 0.04 * s); seg.add(rib); byMat[mi].push(rib);
      for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) {
        const ll = w * 0.62, lf = new THREE.Group(); lf.position.set(L * (0.15 + q * 0.33), 0, 0); lf.rotation.set(sd * 0.75, sd * -0.55, 0); seg.add(lf);
        const b = new THREE.Mesh(GEO.box); b.position.set(0, 0, sd * ll / 2); b.scale.set(0.085 * s, 0.02 * s, ll); lf.add(b); byMat[mi].push(b);
      }
    }
  }
  tmp.updateMatrixWorld(true);
  crown.add(mergeInto(byMat[0], MAT.leaf), mergeInto(byMat[1], MAT.leafD));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; part(crown, GEO.sph, MAT.woodDark, [Math.cos(a) * 0.15 * s, -0.22 * s, Math.sin(a) * 0.15 * s], [0.13 * s, 0.13 * s, 0.13 * s]); }
  part(crown, GEO.sph, MAT.trunk, [0, -0.08, 0], [0.22 * s, 0.2 * s, 0.22 * s]);
  const ph = x * 1.7; animated.push((t) => { crown.rotation.z = Math.sin(t * 1.1 + ph) * 0.04; crown.rotation.x = Math.sin(t * 0.8 + ph) * 0.03; });
}
function bush(x, y, z, s = 1) { for (let i = 0; i < 4; i++) inst('bush', GEO.sphLo, MAT.inst, [x + rr(-0.6, 0.6) * s, y + rr(0.2, 0.5) * s, z + rr(-0.3, 0.3)], null, rr(0.4, 0.7) * s, rpick(['#2e7a34', '#3a8a3a', '#24602a'])); for (let i = 0; i < 3; i++) inst('flower', GEO.sphLo, MAT.inst, [x + rr(-0.6, 0.6) * s, y + rr(0.5, 0.9) * s, z + 0.5], null, 0.08, rpick(['#ff6a9a', '#ffd84a', '#ffffff'])); }
function decorL2B() {
  buildCity(90, 260, -70, -4, '#14403a', 23, 6, 20);
  const back = new THREE.Mesh(boxGeoUV(110, 46, 2, 4), MAT.garden); back.position.set(162, 6, -11); back.receiveShadow = true; world.add(back);
  // arcos e colunas
  for (let ax = 114; ax < 214; ax += 8) {
    part(world, GEO.cyl, MAT.garden, [ax, 9, -8.6], [0.55, 26, 0.55]);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(4, 0.45, 6, 18, Math.PI), MAT.garden); arc.position.set(ax + 4, 18, -8.6); world.add(arc);
    for (let i = 0; i < 6; i++) inst('vine', GEO.cyl6, MAT.inst, [ax + 4 + rr(-3, 3), 18 - rr(1, 4), -8.0], [0, 0, rr(-0.1, 0.1)], [0.04, rr(2, 6), 0.04], '#2e6a2a', { cast: false });
  }
  // cascata
  const fallTex = canvasTex(64, 256, (g, W, H) => { g.fillStyle = '#7ad8ff'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#d8f6ff' : '#4ab0e0'; g.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 5, 30 + Math.random() * 60); } });
  for (const [fx, fw] of [[139.5, 3], [181, 2]]) {
    const fm = new THREE.MeshBasicMaterial({ map: fallTex.clone(), transparent: true, opacity: 0.85 }); fm.map.needsUpdate = true; fm.map.repeat.set(1, 2);
    const fall = new THREE.Mesh(GEO.plane, fm); fall.scale.set(fw, 26, 1); fall.position.set(fx, 7, -9.8); world.add(fall); FX2.falls.push({ map: fm.map, speed: 1.4 });
    for (let i = 0; i < 2; i++) emitters.push({ x: fx, y: -1.5, z: -9.4, kind: 'water', rate: 20, acc: 0, on: true, size: 1 });
  }
  // palmeiras, arbustos, flores
  for (const [px, py, pz] of [[113, 4, -3], [125, 4, -3.5], [152, 4, -3], [170, 12, -3], [182, 12, -3.4], [190, 12, -3]]) palm(px, py, pz, rr(4.5, 6.5));
  for (const [bx, by] of [[111, 4], [119, 4], [127, 4], [151, 4], [160, 4], [168, 12], [176, 12], [187, 12]]) bush(bx, by, -2.2, rr(0.8, 1.2));
  for (const [x2, y2] of [[115, 4], [157, 4], [178, 12]]) brazier(x2, y2, -2, 'green');
  // pavilhão do oráculo
  for (const ax of [199, 203, 207]) {
    part(world, GEO.box, MAT.tower, [ax - 1.55, 11, -2.6], [0.7, 6, 1.6]); part(world, GEO.box, MAT.tower, [ax + 1.55, 11, -2.6], [0.7, 6, 1.6]);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.35, 6, 18, Math.PI), MAT.towerTop); arc.position.set(ax, 14, -2.6); arc.scale.z = 2.2; world.add(arc);
    part(world, GEO.box, MAT.iron, [ax, 11, -3.28], [2.3, 5.9, 0.12]);
  }
  part(world, GEO.box, MAT.towerTop, [203, 16.2, -2.6], [10.6, 0.9, 1.8]);
  const dome = new THREE.Mesh(GEO.sph, MAT.teal); dome.scale.set(4.5, 3.5, 2); dome.position.set(203, 16.6, -2.8); world.add(dome);
  for (const sx of [196, 210]) { crescentStaff(sx, 8, -1.8, 5); banner(sx + (sx < 203 ? -0.9 : 0.9), 12.4, -1.9, 1.2, 3.4, MAT.clothP, 1, true); }
  buildFountain(212.5, 8);
}
function buildFountain(x, y) {
  part(world, GEO.cyl, MAT.towerTop, [x, y + 0.35, -1.2], [1.4, 0.7, 1.4]);
  const wt = new THREE.Mesh(GEO.cyl, new THREE.MeshBasicMaterial({ color: '#7af0ff' })); wt.scale.set(1.15, 0.1, 1.15); wt.position.set(x, y + 0.72, -1.2); world.add(wt);
  part(world, GEO.cyl6, MAT.tower, [x, y + 1.6, -1.2], [0.2, 1.8, 0.2]); part(world, GEO.sph, MAT.teal, [x, y + 2.6, -1.2], [0.35, 0.3, 0.35]);
  glowSprite(x, y + 1.2, -0.6, '#60e0ff', 4, 0.45);
  emitters.push({ x, y: y + 2.7, z: -1.2, kind: 'water', rate: 30, acc: 0, on: true, size: 1 });
}
function decorL2C() {
  const back = new THREE.Mesh(boxGeoUV(110, 60, 2, 5), MAT.forge); back.position.set(270, 10, -10.5); back.receiveShadow = true; world.add(back);
  addWater(222, 246, 1, { hi: '#fff4a0', mid: '#ff5a10', deep: '#7a1004', glint: 0 }, 6, 16);
  glowSprite(234, 2.5, 1, '#ff6a1a', 22, 0.45);
  for (let i = 0; i < 4; i++) emitters.push({ x: 224 + i * 6, y: 1.3, z: rr(-1, 2), kind: 'fire', rate: 8, acc: 0, on: true, size: 1.2 });
  // engrenagens e correntes
  addGear(228, 16, -9, 3.2, 0.4, toonC('#5a4a4a')); addGear(236, 11, -8.6, 1.8, -0.75, toonC('#6a5450')); addGear(296, 18, -9, 4, 0.25, toonC('#5a4a4a')); addGear(306, 13, -8.6, 2, -0.55, toonC('#6a5450'));
  for (const cx of [230, 244, 256, 288, 312]) for (let i = 0; i < 16; i++) inst('fchain', GEO.chain, MAT.inst, [cx, 26 - i * 0.35, -6.5], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.17, '#2a2224');
  // derramamento de metal fundido
  for (const mx of [226, 240]) {
    const pour = new THREE.Mesh(GEO.plane, POUR_MAT); pour.scale.set(0.9, 22, 1); pour.position.set(mx, 12, -4); pour.layers.set(LAYER_FX); world.add(pour);
    part(world, GEO.cyl, MAT.iron, [mx, 23.5, -4], [1.2, 1.4, 1.2]); part(world, GEO.cone, MAT.iron, [mx, 22.5, -4], [0.6, 0.8, 0.6], [Math.PI, 0, 0]);
    const g = glowSprite(mx, 1.8, -3.5, '#ffb040', 6, 0.6); FX2.pours.push({ x: mx, z: -4, glow: g });
  }
  // chaminés e bigornas
  for (const sx of [252, 272, 300]) { part(world, GEO.cyl6, MAT.forge, [sx, 14, -7.5], [1, 16, 1]); emitters.push({ x: sx, y: 22, z: -7.5, kind: 'smoke', rate: 2, acc: 0, on: true, size: 2 }); }
  for (const ax of [248, 284]) { part(world, GEO.box, MAT.iron, [ax, 8.35, -2], [0.6, 0.7, 0.6]); part(world, GEO.box, MAT.iron, [ax, 8.85, -2], [1.4, 0.3, 0.6]); }
  for (const bx of [218, 283, 317]) brazier(bx, 8, -2, 'fire');
  banner(292, 17, -3.6, 2, 5, MAT.clothR); banner(308, 17, -3.6, 2, 5, MAT.clothR);
}
function decorL2D() {
  const back = new THREE.Mesh(boxGeoUV(80, 60, 2, 4), MAT.tower); back.position.set(358, 18, -9); back.receiveShadow = true; world.add(back);
  const wv = new THREE.Mesh(boxGeoUV(38, 14, 0.4, 8), MAT.towerWave); wv.position.set(355, 15, -7.9); world.add(wv);
  // vitrais
  for (const vx of [342, 355, 368]) {
    part(world, GEO.box, MAT.towerTop, [vx, 20, -7.7], [4.4, 9.4, 0.3]);
    const cols = ['#ff5a8a', '#5ad0ff', '#ffd84a', '#9a6aff', '#5aff9a'];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const m = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: cols[(i + j * 2) % 5] })); m.scale.set(1.15, 1.2, 0.1); m.position.set(vx - 1.25 + i * 1.25, 16.5 + j * 1.3, -7.5); world.add(m); }
    lightShaft(vx + 3, 24, -3, 4, 22, -0.3, '#d8c8ff', 0.14);
  }
  for (let cx = 324; cx < 395; cx += 9) { part(world, GEO.cyl, MAT.tower, [cx, 18, -6.8], [0.7, 20, 0.7]); part(world, GEO.box, MAT.towerTop, [cx, 8.3, -6.8], [1.8, 0.6, 1.8]); }
  // anéis rúnicos flutuantes
  for (const [rx, ry] of [[344, 17], [366, 17]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: '#b08aff' })); ring.position.set(rx, ry, -4); world.add(ring); animated.push((t) => { ring.rotation.y = t * 0.8; ring.rotation.x = Math.sin(t * 0.5) * 0.4; }); glowSprite(rx, ry, -3.8, '#9a6aff', 4, 0.4); }
  for (const bx of [327, 384]) brazier(bx, 8, -2, 'blue');
  banner(338, 18, -3.6, 2, 6, MAT.clothP); banner(371, 18, -3.6, 2, 6, MAT.clothP);
  for (const tx of [326, 342, 388]) { part(world, GEO.box, toonC('#2a1850'), [tx, 16, -26], [5, 32, 5]); part(world, GEO.cone, toonC('#3a2070'), [tx, 34, -26], [3.4, 5, 3.4]); }
  // portal de saída
  const pg = new THREE.Group(); pg.position.set(389, 8, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.tower, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.tower, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.towerTop); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}

// ---------------------------------------------------------------- chefe: Vizir Azhar, o Mestre das Cinzas
function buildVizir() {
  const rig = buildHumanoid({ skin: '#8a6a9a', top: '#3a1a5a', pants: '#2a1440', boots: '#140a1e', cloth: '#e0b040', wrap: '#e0b040', bulk: 1.05 });
  const M = rig.M; const gold = M('#f0c050'), robe = M('#4a2270'), dark = M('#1a0a2a');
  part(rig.head, GEO.sph, M('#f0e8f8'), [0, 0.07, 0], [0.19, 0.15, 0.19]);
  part(rig.head, GEO.ico, M('#6af0ff'), [0, 0.12, 0.17], [0.045, 0.06, 0.03]);
  part(rig.head, GEO.cone, dark, [0, -0.14, 0.08], [0.07, 0.2, 0.05], [Math.PI, 0, 0]);
  for (const sx of [-1, 1]) { const e = part(rig.head, GEO.box, M('#ffffff'), [sx * 0.045, 0.01, 0.135], [0.045, 0.016, 0.01]); e.material.emissive.set('#b0f0ff'); }
  part(rig.hips, GEO.cone, robe, [0, -0.42, 0], [0.34, 0.95, 0.3]);
  part(rig.hips, GEO.box, gold, [0, -0.3, 0.17], [0.12, 0.6, 0.02]);
  part(rig.spine, GEO.cone, robe, [0, 0.36, -0.13], [0.36, 0.9, 0.1], [0.25, 0, 0]);
  for (const sh of [rig.shL, rig.shR]) { part(sh, GEO.sph, gold, [0, 0.04, 0], [0.11, 0.07, 0.11]); part(sh, GEO.cone, gold, [0, 0.12, 0], [0.04, 0.16, 0.04]); }
  for (const hd of [rig.handL, rig.handR]) {
    const sw = new THREE.Group(); hd.add(sw); sw.rotation.x = -0.6;
    part(sw, GEO.box, gold, [0, -0.11, 0], [0.2, 0.035, 0.06]);
    part(sw, GEO.box, M('#c8f0ff'), [0, -0.5, 0], [0.1, 0.72, 0.025]);
    part(sw, GEO.box, M('#c8f0ff'), [0.04, -0.95, 0], [0.12, 0.32, 0.025], [0, 0, 0.4]);
  }
  return rig;
}
function avoidSlab(x) { for (const q of solids) if (q.style === 'slab' && x > q.x0 - 1.3 && x < q.x1 + 1.3) return x < (q.x0 + q.x1) / 2 ? q.x0 - 1.3 : q.x1 + 1.3; return x; }
class Vizir {
  constructor(x, y, arena) {
    Object.assign(this, { x, y, vx: 0, vy: 0, w: 1.1, h: 2.9, facing: -1, maxHp: 1000, hp: 1000, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: true, remove: false, isBoss: true, arena, floorY: y, summoned: false, runPh: 0, hidden: 0, isVizir: true });
    this.rig = buildVizir(); this.scale = 1.65; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale };
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  face(d) { this.facing = d; }
  damage(dmg, dir, o = {}) {
    if (this.dead || ['dormant', 'intro', 'roar', 'tpOut', 'summon'].includes(this.state) || this.hidden > 0.5) return false;
    if (this.state === 'stunned') { dmg = Math.round(dmg * 1.5); if (Math.random() < 0.3) popText(this.x, this.y + 4, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08; STATS.bossDmg += dmg;
    popText(this.x + rand(-0.4, 0.4), this.y + 3 + rand(0, 0.8), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.4, this.y + rand(1.2, 2.4), dir, o.heavy ? 1.3 : 0.95, ['#9a4aff', '#d08aff', '#5a1aa8', '#ffb0ff']);
    SFX.enemyHurt();
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); this.vx = 0; }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 3; this.vy = 6; this.hidden = 0;
    slowmo(1.6, 0.2); screenFlash(0.6); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1, 1), this.y + rand(0, 3), 1.8, ARCANE);
    for (const e of ENEMIES) if (e.summon && !e.dead) e.die(1);
    onBossKilled(this);
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  pick(P) {
    const d = Math.abs(P.x - this.x), r = Math.random(); let a;
    if (d < 3.5) a = r < 0.55 ? 'dash' : r < 0.85 ? 'tp' : 'volley'; else a = r < 0.45 ? 'volley' : r < 0.75 ? 'dash' : 'tp';
    if (a === this.last) { this.streak++; if (this.streak >= 2) a = a === 'volley' ? 'tp' : 'volley'; } else this.streak = 0;
    this.last = a; return a;
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0;
    const sp = this.phase === 2 ? 1.3 : 1, dirP = Math.sign(P.x - this.x) || 1; let grav = true;
    switch (this.state) {
      case 'dormant': case 'intro': this.face(dirP); break;
      case 'idle': this.vx = approach(this.vx, 0, 30 * dt); this.face(dirP); if (this.st > (this.phase === 2 ? 0.4 : 0.75) && !P.dead) { const a = this.pick(P); this.setState(a === 'dash' ? 'dashW' : a === 'tp' ? 'tpOut' : 'volleyW'); } break;
      case 'dashW': this.face(dirP); this.telegraph = 1; this.vx = approach(this.vx, -this.facing * 2, 20 * dt); if (this.st > 0.5 / sp) { this.target = clamp(P.x + this.facing * 4, this.arena[0] + 1.5, this.arena[1] - 1.5); this.setState('dash'); SFX.dash(); slashArc('boss', this, this.facing, 1.6, '#9a4aff', '#f0e0ff', 0.9); } break;
      case 'dash': {
        this.vx = this.facing * 24; if (Math.random() < 0.8) dashStreak(this.x, this.y + 0.3, this.facing);
        this.hitP(P, { x0: this.x - 1.1, x1: this.x + 1.1, y0: this.y, y1: this.y + 2.8 }, 18);
        if ((this.facing > 0 && this.x >= this.target) || (this.facing < 0 && this.x <= this.target) || this.st > 1) { this.vx = this.facing * 4; this.setState('recover'); }
        break;
      }
      case 'volleyW': this.face(dirP); this.telegraph = 1; this.vx = approach(this.vx, 0, 30 * dt); if (Math.random() < 0.8) spawnP({ tex: TX.flame, color: pick(ARCANE), add: true, x: this.x + rand(-0.5, 0.5), y: this.y + 4.2, z: 0.8, vy: 2, size: 0.6, size2: 0.05, life: 0.32 }); if (Math.random() < 0.4) spawnP({ tex: TX.glow, color: '#8a4aff', add: true, x: this.x, y: this.y + 4.3, z: 0.7, size: 2.6, size2: 0.8, life: 0.25 }); if (this.st > 0.6 / sp) this.setState('volley'); break;
      case 'volley':
        if (!this.did) {
          this.did = true; SFX.special(); const n = this.phase === 2 ? 5 : 3;
          for (let i = 0; i < n; i++) { const T = 0.74 + i * 0.06; /* voo curto: o arco passa por baixo das lajes */ const tx = P.x + (i - (n - 1) / 2) * 1.6; spawnOrb(this.x, this.y + 4, (tx - this.x) / T, 0.5 * 20 * T + (this.floorY - (this.y + 4)) / T, 14, 'arcane'); spawnP({ tex: TX.ring, color: '#6af0ff', add: true, x: tx, y: this.floorY + 0.15, z: 0.9, size: 2.8, size2: 0.5, life: T, fadeAt: 0.85 }); }
          glowFlash(this.x, this.y + 4, 5, '#9a5aff', 0.3); ringFX(this.x, this.y + 4, 5, '#6af0ff', 0.3);
        }
        if (this.st > 0.9 / sp) this.setState('idle');
        break;
      case 'tpOut': this.vx = 0; this.hidden = Math.min(1, this.st / 0.3); if (!this.did) { this.did = true; deathInk(this.x, this.y + 1, 1.2, ARCANE); SFX.dash(); } if (this.st > 0.45) { this.x = avoidSlab(clamp(P.x, this.arena[0] + 1.5, this.arena[1] - 1.5)); this.y = this.floorY + 7.5; this.vy = 0; this.setState('tpIn'); deathInk(this.x, this.y + 1, 1, ARCANE); } break;
      case 'tpIn': grav = false; this.vy = 0; this.hidden = Math.max(0, 1 - this.st / 0.25); this.telegraph = 1; this.x = damp(this.x, avoidSlab(clamp(P.x, this.arena[0] + 1.5, this.arena[1] - 1.5)), 3, dt); if (Math.random() < 0.5) spawnP({ tex: TX.ring, color: '#b08aff', add: true, x: this.x, y: this.floorY + 0.1, z: 0.6, size: 2.6, size2: 1, life: 0.2 }); if (this.st > 0.7 / sp) { this.setState('plunge'); this.vy = -30; } break;
      case 'plunge': if (this.onGround) { this.setState('land'); SFX.shock(); shake(0.8); dust(this.x, this.y, 12, 0, 2); ringFX(this.x, this.y + 0.3, 8, '#b08aff', 0.4); ringFX(this.x, this.y + 0.3, 5, '#6af0ff', 0.3); glowFlash(this.x, this.y + 0.5, 7, '#8a4aff', 0.3); const spd = this.phase === 2 ? 13 : 11; spawnShock(this.x + 1, this.y, 1, spd, 15, 1.3, 'arcane'); spawnShock(this.x - 1, this.y, -1, spd, 15, 1.3, 'arcane'); this.hitP(P, { x0: this.x - 2.2, x1: this.x + 2.2, y0: this.y, y1: this.y + 2 }, 20); } else this.hitP(P, { x0: this.x - 0.9, x1: this.x + 0.9, y0: this.y, y1: this.y + 2.8 }, 20); break;
      case 'land': if (this.st > 0.3) { this.setState('stunned'); popText(this.x, this.y + 4, 'AGORA!', 'word'); } break;
      case 'stunned': this.vx = approach(this.vx, 0, 20 * dt); if (Math.random() < dt * 5) starText(this.x, this.y + 3.6); if (this.st > 1.15 / sp) this.setState('idle'); break;
      case 'recover': this.vx = approach(this.vx, 0, 25 * dt); if (this.st > 0.7 / sp) this.setState('idle'); break;
      case 'roar': this.vx = 0; if (!this.did) { this.did = true; SFX.roar(); shake(1); ringFX(this.x, this.y + 2, 16, '#9a4aff', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 4.5, 'FÚRIA!', 'word'); if (Math.abs(P.x - this.x) < 7) { P.vx = Math.sign(P.x - this.x) * 14; P.vy = 8; } }
        if (this.st > 0.8 && !this.summoned) { this.summoned = true; for (const dx of [-5, 5]) { const ex = clamp(this.x + dx, this.arena[0] + 1.5, this.arena[1] - 1.5); const e = new Enemy('assassin', ex, this.floorY, { spawnFx: true, patrol: this.arena }); e.alerted = true; e.state = 'chase'; e.summon = true; } }
        if (this.st > 1.6) this.setState('idle'); break;
      case 'dead': this.deadT += dt; this.vx = damp(this.vx, 0, 2, dt); if (this.deadT > 1.6 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 5; i++) deathInk(this.x + rand(-1.2, 1.2), this.y + rand(0, 3), 2); shake(0.8); SFX.impact(); } break;
    }
    if (grav) this.vy = Math.max(this.vy - 50 * dt, -32);
    moveBody(this, dt); this.x = clamp(this.x, this.arena[0] + 1, this.arena[1] - 1);
    this.animate(dt);
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 16; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.3, 3, dt); rate = 6; }
    else if (s === 'roar' || s === 'intro' || s === 'volleyW' || s === 'volley') { Poses.idle(P, G.time); Object.assign(P, { shL: [-2.8, 0, 0.6], elL: -0.3, shR: [-2.8, 0, -0.6], elR: -0.3, spine: [-0.3, 0, 0], neck: [-0.4, 0, 0] }); rate = 14; }
    else if (s === 'dashW') { Poses.dash(P); P.hy = -0.3; P.shR = [0.9, 0, -0.6]; P.shL = [0.9, 0, 0.6]; rate = 14; }
    else if (s === 'dash') { Poses.dash(P); attackPose(P, 'a1', 0.7, 0.36, 0.62); rate = 40; rig.tilt.rotation.z = -0.3; }
    else if (s === 'tpIn' || s === 'plunge') { Poses.tuck(P); Object.assign(P, { shR: [-3.0, 0, -0.2], elR: -0.2, shL: [-3.0, 0, 0.2], elL: -0.2 }); rate = 24; }
    else if (s === 'land') { Poses.idle(P, G.time); attackPose(P, 'a3', 0.7, 0.42, 0.62); rate = 40; }
    else if (s === 'stunned') Poses.stun(P, G.time);
    else if (s === 'recover') { Poses.idle(P, G.time); attackPose(P, 'a1', 0.85, 0.36, 0.62); }
    else { Poses.idle(P, G.time); P.shL = [-0.4, 0, 0.4]; P.elL = -1.0; }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    this.sx = damp(this.sx, this.facing, 16, dt);
    const vis = 1 - this.hidden; rig.root.visible = this.state === 'dead' ? rig.root.visible : vis > 0.05;
    rig.root.scale.set(this.sx * this.scale * (0.6 + 0.4 * vis), this.scale * (0.3 + 0.7 * vis), this.scale);
    rig.root.position.set(this.x, this.y, 0); groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.25 + Math.sin(G.time * 36) * 0.15 : 0, rg = this.phase === 2 ? 0.2 + Math.sin(G.time * 5) * 0.1 : 0;
    for (const m of rig.mats) m.emissive.setRGB(fl + tg * 0.6 + rg * 0.6, fl + tg * 0.3, fl + tg + rg);
    if (this.phase === 2 && !this.dead && Math.random() < dt * 12) spawnP({ tex: TX.flame, color: pick(['#d8a0ff', '#9a4aff', '#ffffff']), add: true, x: this.x + rand(-0.6, 0.6), y: this.y + rand(0.5, 3), z: 0.9, vy: rand(1, 3), size: rand(0.3, 0.6), size2: 0.05, life: 0.5, wob: 1 });
  }
}
function camFloor2(x) { if (x < 110) return 3.6; if (x < 128) return 5.6; if (x < 150) return 3.4; if (x < 166) return 5.6; if (x < 216) return 9.6; if (x < 246) return 8.4; return 9.4; }
const LV2 = {
  build: buildLevel2, zones: ZONES2, relics: RELICS2, prompts: PROMPTS2, start: [-4, 2], fountainX: 212.5, exitX: 389, exitY: 8, next: 3, camFloor: camFloor2, update: updateLevel2,
  enemies: [['grunt', 24, 3.5, [20, 32]], ['archer', 47, 2], ['assassin', 64, 6, [59, 69]], ['grunt', 96, 4, [88, 106]], ['archer', 106, 4], ['grunt', 118, 4, [112, 126]], ['archer', 189, 12], ['assassin', 173, 12, [168, 186]], ['grunt', 183, 12, [176, 190]], ['grunt', 219, 8, [217, 221]], ['assassin', 250, 8, [247, 260]], ['brute', 271, 8, [264, 278]]],
  arena: { x0: 286, x1: 316, y: 8, center: 300, patrol: [282, 318], waves: [[['grunt', 292, 8], ['assassin', 311, 8], ['archer', 294, 12]], [['brute', 308, 8], ['assassin', 288, 8], ['assassin', 314, 8], ['archer', 306, 12]]] },
  boss: { make: () => new Vizir(355, 8, [334.5, 375.5]), trigger: 340, range: [333, 377], camX: 355, camY: 11.6, name: 'Vizir Azhar, o Mestre das Cinzas', card: ['AZHAR', 'o Mestre das Cinzas · Vizir da Cidadela'] },
  texts: { l1: 'FASE II · A CIDADELA AO LUAR', win1: 'FASE II CONCLUÍDA', win2: 'A CIDADELA CAIU', winPress: 'ENTER PARA A FASE III' },
};
