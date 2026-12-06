// =====================================================================
//  FASE VI — O CORAÇÃO DO DAMAVAND (vulcão)
//  encostas de cinza → rio de fogo → templo do fogo sagrado → forjas de zahhak → trono acorrentado
//  mecânicas de ARCO: ponte levadiça, elevador de contrapeso, flecha de fogo na pira, rocha que derruba a parede,
//  cristal que corta a cascata de lava, gaiola com tesouro e as correntes do chefe
// =====================================================================
const ZONES6 = [
  { x: -999, a: 'Fase VI · Capítulo I', name: 'Encostas de Cinza', skyTop: '#1a0a0e', skyMid: '#7a2a1a', skyHor: '#ff8a3a', c1: '#2a0e10', c2: '#c0502a', sun: '#ffb060', sunAmt: 0.7, sunX: 0.62, sunY: 0.5, fog: '#7a3a2a', fogN: 30, fogF: 150, hs: '#ffc890', hg: '#1a0808', hi: 1.3, dl: '#ffd8b0', di: 2.0, ink: '#0e0406', amb: 4, ambC: '#a8a0a0' },
  { x: 150, a: 'Capítulo II', name: 'O Rio de Fogo', skyTop: '#140608', skyMid: '#6a1e10', skyHor: '#ff7020', c1: '#200a08', c2: '#b0401a', sun: '#ffa050', sunAmt: 0.6, sunX: 0.5, sunY: 0.55, fog: '#6a2a1a', fogN: 28, fogF: 140, hs: '#ffb880', hg: '#200604', hi: 1.35, dl: '#ffc8a0', di: 1.9, ink: '#0c0404', amb: 0, ambC: '#ff9a40' },
  { x: 300, a: 'Refúgio', name: 'Templo do Fogo Sagrado', skyTop: '#140a08', skyMid: '#5a2a1a', skyHor: '#e09050', c1: '#1a0c08', c2: '#9a5a3a', sun: '#fff0c0', sunAmt: 0.4, sunX: 0.6, sunY: 0.5, fog: '#6a3a28', fogN: 30, fogF: 150, hs: '#ffe0b0', hg: '#1a0c08', hi: 1.35, dl: '#fff0d0', di: 2.0, ink: '#120806', amb: 0, ambC: '#ffb060' },
  { x: 318, a: 'Capítulo III', name: 'As Forjas de Zahhak', skyTop: '#0e0406', skyMid: '#4a1410', skyHor: '#d0501a', c1: '#160606', c2: '#8a2a18', sun: '#ff9040', sunAmt: 0.5, sunX: 0.5, sunY: 0.6, fog: '#4a1a14', fogN: 28, fogF: 140, hs: '#ffb070', hg: '#140404', hi: 1.4, dl: '#ffc8a0', di: 1.9, ink: '#080202', amb: 0, ambC: '#ff8a30' },
  { x: 476, a: 'Capítulo IV', name: 'O Trono Acorrentado', skyTop: '#0a0204', skyMid: '#3a0a0e', skyHor: '#b03a18', c1: '#100204', c2: '#6a1a14', sun: '#ff7030', sunAmt: 0.5, sunX: 0.5, sunY: 0.75, fog: '#3a1010', fogN: 32, fogF: 160, hs: '#ffa060', hg: '#0e0204', hi: 1.4, dl: '#ffc090', di: 2.0, ink: '#060102', amb: 0, ambC: '#ff7a2a' },
];
const RELICS6 = [
  { id: 'brasa', name: 'Aljava de Brasa', rar: 'Raro', desc: 'Suas flechas <em>carregadas</em> já saem em <em>chamas</em> (+30% de dano e acendem piras).', price: 150, color: '#ff8a30', x: 304, y: 7 },
  { id: 'obsidiana', name: 'Pele de Obsidiana', rar: 'Incomum', desc: '<em>Jatos e poças de fogo</em> não te machucam mais.', price: 120, color: '#a080ff', x: 308, y: 7 },
  { id: 'cinza', name: 'Manto de Cinzas', rar: 'Raro', desc: 'Depois de levar dano você fica <em>o dobro do tempo</em> invulnerável.', price: 140, color: '#c8c0c0', x: 312, y: 7 },
];
const PROMPTS6 = [
  { x0: -12, x1: 14, html: 'Fase VI — o <em>arco</em> é a chave deste vulcão. Troque de arma com <b>R</b>' },
  { x0: 22, x1: 36, html: 'A ponte está erguida! Com o <em>ARCO</em> (<b>R</b>), atire no <em>alvo</em> da corda' },
  { x0: 78, x1: 92, html: 'Atire no alvo da corda do <em>contrapeso</em> para ligar o elevador' },
  { x0: 150, x1: 158, html: 'As pedras de obsidiana <em>afundam</em> na lava quando você pisa — não pare!' },
  { x0: 208, x1: 226, html: 'O portão abre com a pira acesa: atire <em>através do braseiro</em> — a flecha pega fogo!' },
  { x0: 300, x1: 316, html: 'Templo do fogo sagrado · <b>E</b> para comprar · a fonte cura' },
  { x0: 322, x1: 334, html: 'Uma <em>rocha</em> pendurada sobre a parede rachada… corte a corda!' },
  { x0: 352, x1: 358, html: 'O <em>cristal de obsidiana</em> controla as cascatas de lava — acerte-o e corra' },
  { x0: 420, x1: 434, html: 'Uma gaiola pendurada… o que será que tem dentro?' },
  { x0: 536, x1: 550, html: 'O vulcão se acalma. Siga em frente, príncipe.', exitOnly: true },
];
const FX6 = { bridges: [], elevators: [], stones: [], boulders: [], lavafalls: [], cages: [], targets: [], volcano: null, crystals: [] };

function initMaterials6() {
  Object.assign(BOXSTY, { basalt: 1, obsid: 1, ashstone: 1, chain6: 1 });
  const T = {
    basalt: texBricks({ base: '#3a3234', line: '#ff5a14', rows: 4, cols: 2, seed: 601, cracks: 0.5 }),
    basaltCap: texBricks({ base: '#5a5252', line: '#1a1214', rows: 4, cols: 4, seed: 602, cracks: 0.3 }),
    obsid: texBricks({ base: '#241a2e', line: '#7a40c0', rows: 3, cols: 2, seed: 603, cracks: 0.3 }),
    obsidCap: texBricks({ base: '#3a2a48', line: '#100816', rows: 4, cols: 4, seed: 604, cracks: 0 }),
    ashstone: texBricks({ base: '#6a5a52', line: '#1a100c', rows: 3, cols: 2, seed: 605, cracks: 0.6 }),
    ashCap: texBricks({ base: '#8a7e78', line: '#2a2020', rows: 4, cols: 4, seed: 606, cracks: 0.2 }),
    chain6: texBricks({ base: '#4a2a24', line: '#ff7a2a', rows: 4, cols: 2, seed: 607, cracks: 0.4 }),
    chainCap: texBricks({ base: '#2a1a18', line: '#0a0404', rows: 4, cols: 4, seed: 608, cracks: 0 }),
  };
  MAT.basalt = toon('#ffffff', { map: T.basalt }); MAT.basaltTop = toon('#5a5252'); MAT.basaltCap = toon('#ffffff', { map: T.basaltCap });
  MAT.obsid = toon('#ffffff', { map: T.obsid }); MAT.obsidTop = toon('#3a2a48'); MAT.obsidCap = toon('#ffffff', { map: T.obsidCap });
  MAT.ashstone = toon('#ffffff', { map: T.ashstone }); MAT.ashstoneTop = toon('#8a7e78'); MAT.ashstoneCap = toon('#ffffff', { map: T.ashCap });
  MAT.chain6 = toon('#ffffff', { map: T.chain6 }); MAT.chain6Top = toon('#2a1a18'); MAT.chain6Cap = toon('#ffffff', { map: T.chainCap });
  MAT.magma = new THREE.MeshBasicMaterial({ color: '#ff6a1a' }); MAT.magmaHot = new THREE.MeshBasicMaterial({ color: '#ffd060' });
  MAT.obsCrystal = toon('#8a50ff', { emissive: '#3a1080', emissiveIntensity: 0.8 });
  MAT.targetR = toon('#d02a1a'); MAT.targetW = toon('#f4ecd8'); MAT.rock6 = toon('#4a4044');
}

// ---------------------------------------------------------------- helpers visuais
function lavaPit(x0, x1, y = 1, depthZ = 6) {
  addWater(x0, x1, y, { hi: '#fff4a0', mid: '#ff5a10', deep: '#7a1004', glint: 0 }, 2.45, 16);
  const basin = part(world, GEO.box, MAT.basalt, [(x0 + x1) / 2, (y - 0.25 - 22) / 2, -0.05], [x1 - x0 + 0.02, y - 0.25 + 22, 4.9]); basin.castShadow = false;
  const lip = part(world, GEO.box, MAT.magma, [(x0 + x1) / 2, y - 0.12, 2.46], [x1 - x0, 0.24, 0.02]); lip.castShadow = false;
  hazards.push({ x0, y0: -40, x1, y1: y + 0.3, kind: 'lava', dmg: 99, lethal: true });
  glowSprite((x0 + x1) / 2, y + 1.2, 1, '#ff6a1a', Math.max(6, (x1 - x0) * 1.2), 0.45);
  for (let x = x0 + 2; x < x1 - 1; x += 5) emitters.push({ x: x + rr(-1, 1), y: y + 0.3, z: rr(-1, 2), kind: 'fire', rate: 5, acc: 0, on: true, size: 1 });
}
function ropeMesh(x0, y0, x1, y1, r = 0.05) { const m = beam(world, [x0, y0, 0.3], [x1, y1, 0.3], r, MAT.rope); return m; }
function makeTarget(x, y, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, 0.5); world.add(g);
  const cols = [MAT.targetR, MAT.targetW, MAT.targetR, MAT.gold];
  for (let i = 0; i < 4; i++) part(g, GEO.cyl, cols[i], [0, 0, i * 0.03], [0.55 * s * (1 - i * 0.24), 0.08, 0.55 * s * (1 - i * 0.24)], [Math.PI / 2, 0, 0]);
  const gl = glowSprite(x, y, 0.8, '#ffd070', 2.4 * s, 0.35);
  FX6.targets.push({ g, gl, x, y, t: rr(0, 6), hit: false });
  return { g, gl };
}
function targetHit(T, p) {
  T.hitDone = true; const fx = FX6.targets.find((q) => q.g === T.g); if (fx) fx.hit = true;
  // a flecha fica cravada no alvo e o alvo cai girando
  const ar = arrowMesh(p.fire ? '#ff8a30' : '#8a5a2a'); ar.position.set(-Math.sign(p.vx) * 0.3, 0, 0.3); ar.rotation.z = Math.atan2(p.vy, p.vx); T.g.add(ar);
  T.gl.material.opacity = 0; popText(T.g.position.x, T.g.position.y + 1, 'NA MOSCA!', 'word');
}

// ---------------------------------------------------------------- MECÂNICA 1: ponte levadiça presa por corda
function addDrawbridge(xp, y, len, postX) {
  // a ponte fica em pé do nosso lado, presa por uma corda a um poste atrás; cortando a corda ela tomba sobre a lava
  const s = addSolid(xp, y - 0.5, xp + len, y, 'none'); s.active = false; s.temp = true;
  const g = new THREE.Group(); g.position.set(xp, y - 0.25, 0); g.rotation.z = 0.1; world.add(g);
  for (let i = 0; i < len / 0.9; i++) part(g, GEO.box, i % 2 ? MAT.wood : MAT.woodDark, [0, 0.45 + i * 0.9, 0], [0.5, 0.84, 2.8]);
  for (const z of [-1.3, 1.3]) { part(g, GEO.box, MAT.iron, [-0.3, len / 2, z], [0.16, len, 0.16]); part(g, GEO.box, MAT.woodDark, [0.45, len / 2, z], [0.4, len, 0.22]); }
  for (let i = 1; i < len / 2.2; i++) part(g, GEO.box, MAT.iron, [-0.32, i * 2.2, 1.36], [0.1, 0.1, 0.1]);
  part(world, GEO.cyl, MAT.iron, [xp, y - 0.1, 0], [0.3, 3.2, 0.3], [Math.PI / 2, 0, 0]);
  part(world, GEO.box, MAT.woodDark, [postX, y + 1.4, 0], [0.55, 2.8, 0.55]); part(world, GEO.box, MAT.iron, [postX, y + 2.85, 0], [0.8, 0.18, 0.8]);
  const top = [xp - Math.sin(0.1) * len, y + Math.cos(0.1) * len];
  const rope = ropeMesh(top[0], top[1], postX, y + 2.8);
  const tx = postX + (top[0] - postX) * 0.3, ty = y + 2.8 + (top[1] - y - 2.8) * 0.3;
  const T = makeTarget(tx, ty, 0.9);
  const B = { s, g, rope, T, state: 'up', t: 0, a: 0.1, av: 0, len };
  ARROW_TARGETS.push({ x: tx, y: ty, r: 0.85, onHit: (p) => { if (B.state !== 'up') return; targetHit(T, p); B.state = 'fall'; rope.visible = false; SFX.swing(0.4); noiseS({ dur: 0.4, vol: 0.12, f: 2000, f2: 400, q: 2 }); this_alive(B); } });
  FX6.bridges.push(B);
  return B;
}
function this_alive(o) { const t = ARROW_TARGETS.find((q) => q.x === o.T.g.position.x && q.y === o.T.g.position.y); if (t) t.alive = false; }

// ---------------------------------------------------------------- MECÂNICA 2: elevador de contrapeso
function addElevator(x, yBot, yTop, w, cwX) {
  const s = addSolid(x - w / 2, yBot - 0.5, x + w / 2, yBot, 'none'); s.temp = true;
  const g = new THREE.Group(); world.add(g);
  part(g, GEO.box, MAT.basaltCap, [0, -0.25, 0], [w, 0.5, 2.8]); part(g, GEO.box, MAT.iron, [0, -0.02, 1.42], [w, 0.1, 0.08]);
  for (const sx of [-w / 2 + 0.2, w / 2 - 0.2]) part(g, GEO.box, MAT.iron, [sx, 0.6, 0], [0.12, 1.2, 0.12]);
  part(g, GEO.box, MAT.iron, [0, 1.2, 0], [w - 0.2, 0.12, 0.12]);
  const pulY = yTop + 5;
  const pul = new THREE.Group(); pul.position.set((x + cwX) / 2, pulY, 0.3); world.add(pul);
  part(pul, GEO.cyl, MAT.iron, [0, 0, 0], [0.7, 0.3, 0.7], [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) part(pul, GEO.box, MAT.woodDark, [0, 0, 0.18], [1.3, 0.12, 0.05], [0, 0, (i * Math.PI) / 4]);
  part(world, GEO.box, MAT.woodDark, [(x + cwX) / 2, pulY + 0.9, -0.4], [Math.abs(x - cwX) + 3, 0.5, 0.5]);
  part(world, GEO.box, MAT.woodDark, [cwX - 1.2, (pulY + yBot) / 2, -1.2], [0.5, pulY - yBot + 1, 0.5]);
  const ropeA = ropeMesh(x, yBot + 1.2, x, pulY); // corda do elevador (atualizada)
  const cw = new THREE.Group(); cw.position.set(cwX, yBot + 4, 0.3); world.add(cw);
  part(cw, GEO.box, MAT.rock6, [0, 0, 0], [1.4, 1.6, 1.4]); part(cw, GEO.box, MAT.iron, [0, 0.85, 0], [0.4, 0.2, 0.4]);
  const ropeB = ropeMesh(cwX, yBot + 4.9, cwX, pulY);
  const ty = yBot + 6.6; const T = makeTarget(cwX, ty, 0.85);
  const E = { s, g, x, w, yBot, yTop, cw, cwX, ropeA, ropeB, pul, T, state: 'locked', t: 0, cwy: yBot + 4, cwv: 0, pulY };
  ARROW_TARGETS.push({ x: cwX, y: ty, r: 0.85, onHit: (p) => { if (E.state !== 'locked') return; targetHit(T, p); E.state = 'run'; E.t = 0; ropeB.visible = false; SFX.swing(0.4); toast('O ELEVADOR ESTÁ LIGADO!', 1.6); const q = ARROW_TARGETS.find((a) => a.x === cwX && a.y === ty); if (q) q.alive = false; } });
  g.position.set(x, yBot, 0);
  FX6.elevators.push(E);
  return E;
}

// ---------------------------------------------------------------- MECÂNICA 3: pira que só acende com flecha de fogo → abre o portão
function addFirePyre(x, y, gate) {
  part(world, GEO.box, MAT.basalt, [x, y - 2.5, -0.4], [1.6, 5, 1.6]);
  const em = brazier(x, y, 0.4, 'off', 1.3);
  const T = { x, y: y + 1.2, r: 1.0, needFire: true, onHit: () => {
    if (T.lit) return; T.lit = true; T.alive = false; em.on = true; em.kind = 'fire'; em.glow.material.opacity = 0.7;
    SFX.fire(); ringFX(x, y + 1.3, 5, '#ff8a30', 0.4); toast('A PIRA ACENDEU!', 1.5); popText(x, y + 2.6, 'ACESA!', 'word');
    setGate(gate, false);
  } };
  ARROW_TARGETS.push(T);
  const gl = glowSprite(x, y + 1.3, 0.8, '#ffd070', 3, 0.25); FX6.targets.push({ g: null, gl, x, y: y + 1.3, t: 0, hit: false, pyre: T });
  return T;
}
function addLitBrazier(x, y) { const em = brazier(x, y, 0.4, 'fire', 1.2); FIRE_ZONES.push({ x, y: y + 1.5, r: 1.25 }); return em; }

// ---------------------------------------------------------------- MECÂNICA 4: rocha pendurada que derruba a parede rachada
function addBoulderWall(x, y, h, beamY) {
  const s = addSolid(x - 1.2, y, x + 1.2, y + h, 'none');
  const wall = new THREE.Group(); world.add(wall);
  for (let r = 0; r < h / 1.1; r++) for (let c = 0; c < 2; c++) { const b = part(wall, GEO.box, MAT.basalt, [x - 0.6 + c * 1.2 + (r % 2 ? 0.15 : -0.15), y + 0.55 + r * 1.1, 0], [1.12, 1.04, 2.6], [0, 0, rr(-0.03, 0.03)]); b.userData.v = [rr(-6, 6), rr(2, 9), rr(-3, 3)]; }
  for (let i = 0; i < 6; i++) part(wall, GEO.box, MAT.magma, [x + rr(-1, 1), y + rr(0.5, h - 0.5), 1.32], [rr(0.4, 1.2), 0.05, 0.02], [0, 0, rr(-1, 1)]);
  part(world, GEO.box, MAT.woodDark, [x, beamY + 0.3, -0.3], [6, 0.6, 0.6]); part(world, GEO.cyl, MAT.iron, [x, beamY, 0.3], [0.5, 0.3, 0.5], [Math.PI / 2, 0, 0]);
  const by = beamY - 4, bo = new THREE.Group(); bo.position.set(x, by, 0.2); world.add(bo);
  part(bo, GEO.rock, MAT.rock6, [0, 0, 0], [1.7, 1.6, 1.7]); for (let i = 0; i < 5; i++) part(bo, GEO.box, MAT.magma, [rr(-1, 1), rr(-1, 1), 1.3], [rr(0.3, 0.8), 0.05, 0.02], [0, 0, rr(-1, 1)]);
  part(bo, GEO.box, MAT.iron, [0, 1.6, 0], [0.5, 0.3, 0.5]);
  const cl = [x - 6, y + 4.5]; part(world, GEO.box, MAT.woodDark, [cl[0], y + 2.3, -0.4], [0.5, 4.6, 0.5]); part(world, GEO.box, MAT.iron, [cl[0] + 0.3, cl[1], 0.1], [0.5, 0.15, 0.3]);
  const rope = new THREE.Group(); world.add(rope); rope.add(ropeMesh(x, by + 1.7, x, beamY)); rope.add(ropeMesh(x, beamY, cl[0], cl[1]));
  const tx = cl[0] + (x - cl[0]) * 0.3, ty = cl[1] + (beamY - cl[1]) * 0.3; const T = makeTarget(tx, ty, 0.8);
  const Bo = { s, wall, bo, rope, T, x, y, h, by, state: 'hang', vy: 0 };
  ARROW_TARGETS.push({ x: tx, y: ty, r: 0.8, onHit: (p) => { if (Bo.state !== 'hang') return; targetHit(T, p); Bo.state = 'fall'; rope.visible = false; const q = ARROW_TARGETS.find((a) => a.x === tx && a.y === ty); if (q) q.alive = false; } });
  FX6.boulders.push(Bo); return Bo;
}

// ---------------------------------------------------------------- MECÂNICA 5: cascatas de lava controladas por um cristal
function addLavafall(x, yBot, yTop) {
  const m = new THREE.Mesh(GEO.plane, POUR_MAT); m.scale.set(2.4, yTop - yBot, 1); m.position.set(x, (yBot + yTop) / 2, 0.6); m.layers.set(LAYER_FX); world.add(m);
  part(world, GEO.cyl, MAT.iron, [x, yTop + 0.6, 0], [1.4, 1.2, 1.4]); part(world, GEO.cone, MAT.iron, [x, yTop - 0.2, 0], [0.8, 0.8, 0.8], [Math.PI, 0, 0]);
  const gl = glowSprite(x, yBot + 1, 1, '#ffb040', 5, 0.6);
  const hz = { x0: x - 0.75, x1: x + 0.75, y0: yBot, y1: yTop, kind: 'lava', dmg: 99, lethal: true, active: true };
  hazards.push(hz);
  const L = { x, yBot, yTop, m, gl, hz, on: true, k: 1 };
  FX6.lavafalls.push(L); return L;
}
function addCrystalSwitch(x, y) {
  part(world, GEO.box, MAT.obsid, [x, y - 2.6, -0.6], [1.2, 5.2, 1.2]);
  const g = new THREE.Group(); g.position.set(x, y, 0.3); world.add(g);
  part(g, GEO.ico, MAT.obsCrystal, [0, 0.6, 0], [0.45, 0.9, 0.45]); part(g, GEO.ico, MAT.obsCrystal, [0.35, 0.3, 0.1], [0.25, 0.5, 0.25], [0, 0, -0.5]); part(g, GEO.ico, MAT.obsCrystal, [-0.3, 0.25, -0.1], [0.22, 0.45, 0.22], [0, 0, 0.5]);
  const gl = glowSprite(x, y + 0.6, 0.6, '#a070ff', 3.5, 0.45);
  const C = { x, y, g, gl, offT: 0 };
  ARROW_TARGETS.push({ x, y: y + 0.6, r: 0.95, onHit: () => {
    C.offT = 6.5; SFX.special(); ringFX(x, y + 0.6, 6, '#a070ff', 0.4); popText(x, y + 2, 'LAVA CORTADA!', 'word');
    tone({ f: 1400, f2: 500, type: 'sine', dur: 0.6, vol: 0.1, rev: 0.6 });
  } });
  FX6.crystals.push(C); return C;
}

// ---------------------------------------------------------------- bônus: gaiola pendurada com tesouro
function addTreasureCage(x, y, beamY, groundY) {
  const g = new THREE.Group(); g.position.set(x, y, 0.2); world.add(g);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; part(g, GEO.cyl6, MAT.iron, [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9], [0.05, 2.2, 0.05]); }
  for (const yy of [-1.1, 1.1]) part(g, new THREE.TorusGeometry(0.9, 0.07, 4, 16), MAT.iron, [0, yy, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  part(g, GEO.cone, MAT.iron, [0, 1.6, 0], [1.0, 0.9, 1.0]);
  const loot = new THREE.Group(); g.add(loot); part(loot, GEO.box, toonC('#8a4a1c'), [0, -0.75, 0], [0.9, 0.6, 0.6]); part(loot, GEO.box, MAT.gold, [0, -0.43, 0], [0.95, 0.08, 0.65]); for (let i = 0; i < 6; i++) part(loot, GEO.cyl, MAT.gold, [rr(-0.4, 0.4), -0.35 + i * 0.05, rr(-0.2, 0.2)], [0.12, 0.03, 0.12]);
  part(world, GEO.box, MAT.woodDark, [x, beamY + 0.3, -0.3], [5, 0.6, 0.6]); part(world, GEO.cyl, MAT.iron, [x, beamY, 0.3], [0.45, 0.3, 0.45], [Math.PI / 2, 0, 0]);
  const cl = [x + 5, groundY + 2.6]; part(world, GEO.box, MAT.woodDark, [cl[0], groundY + 1.4, -0.4], [0.5, 2.8, 0.5]); part(world, GEO.box, MAT.iron, [cl[0] - 0.3, cl[1], 0.1], [0.5, 0.15, 0.3]);
  const rope = new THREE.Group(); world.add(rope); rope.add(ropeMesh(x, y + 2.05, x, beamY)); rope.add(ropeMesh(x, beamY, cl[0], cl[1]));
  const tx = cl[0] + (x - cl[0]) * 0.32, ty = cl[1] + (beamY - cl[1]) * 0.32; const T = makeTarget(tx, ty, 0.7);
  const Cg = { g, rope, T, x, y, groundY, state: 'hang', vy: 0 };
  ARROW_TARGETS.push({ x: tx, y: ty, r: 0.75, onHit: (p) => { if (Cg.state !== 'hang') return; targetHit(T, p); Cg.state = 'fall'; rope.visible = false; const q = ARROW_TARGETS.find((a) => a.x === tx && a.y === ty); if (q) q.alive = false; } });
  FX6.cages.push(Cg); return Cg;
}

// ---------------------------------------------------------------- pedras de obsidiana que afundam na lava
function addSinkStone(x, y, w = 2.4) {
  const s = addSolid(x - w / 2, y - 0.6, x + w / 2, y, 'none'); s.temp = true;
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g);
  part(g, GEO.rock, MAT.obsid, [0, -0.9, 0], [w * 0.55, 1.2, 1.3]); part(g, GEO.box, MAT.obsidCap, [0, -0.15, 0], [w, 0.3, 2.4]);
  for (let i = 0; i < 3; i++) part(g, GEO.box, MAT.magma, [rr(-w / 3, w / 3), -0.6, 1.05], [rr(0.3, 0.7), 0.04, 0.02], [0, 0, rr(-1, 1)]);
  FX6.stones.push({ s, g, x, y0: y, w, off: 0 });
}

// ---------------------------------------------------------------- inimigo novo: Cultista do Fogo
// arremessa bolas de magma em arco que deixam POÇAS DE FOGO no chão por alguns segundos
function buildCultist() {
  const rig = buildHumanoid({ skin: '#8a5a40', top: '#7a1a14', pants: '#3a1210', boots: '#1a0a08', cloth: '#d06020', wrap: '#2a0a08', bulk: 1.0 });
  const M = rig.M; const mask = M('#e8d0a0'), red = M('#a02018'), ember = M('#ffb040'); ember.emissive.set('#ff5a10');
  part(rig.head, GEO.sph, red, [0, 0.04, -0.03], [0.17, 0.18, 0.17]);
  part(rig.head, GEO.cone, red, [0, 0.22, -0.08], [0.12, 0.3, 0.12], [-0.5, 0, 0]);
  part(rig.head, GEO.box, mask, [0, 0, 0.12], [0.18, 0.2, 0.05]);
  part(rig.head, GEO.box, ember, [-0.045, 0.03, 0.15], [0.04, 0.02, 0.01]); part(rig.head, GEO.box, ember, [0.045, 0.03, 0.15], [0.04, 0.02, 0.01]);
  part(rig.hips, GEO.cone, red, [0, -0.35, 0], [0.3, 0.75, 0.25]);
  for (let i = 0; i < 4; i++) part(rig.hips, GEO.box, M('#d06020'), [-0.1 + i * 0.065, -0.4, 0.17], [0.03, 0.6, 0.01]);
  const orb = new THREE.Group(); rig.handL.add(orb); orb.position.set(0, -0.1, 0.05);
  part(orb, GEO.sph, ember, [0, 0, 0], [0.11, 0.11, 0.11]); rig.orb = orb;
  const st = new THREE.Group(); rig.handR.add(st); st.rotation.x = -1.4;
  part(st, GEO.cyl6, M('#2a1a10'), [0, 0.3, 0], [0.03, 1.8, 0.03]); part(st, GEO.ico, ember, [0, 1.25, 0], [0.12, 0.16, 0.12]);
  return rig;
}
ETYPES.fogo = { hp: 45, w: 0.8, h: 1.85, speed: 3.0, scale: 1.0, coins: 20, dmg: 12, sight: 15, build: buildCultist };
class FireCultist extends Enemy {
  constructor(x, y, o = {}) {
    super('fogo', x, y, o); this.throwCd = rand(0.4, 1.4);
    this.poseHook = (P, s) => {
      if (s === 'throwW') { Object.assign(P, { shL: [-2.8, 0, 0.3], elL: -0.8, shR: [-0.6, 0, -0.4], elR: -0.6, spine: [-0.25, -0.3, 0], neck: [-0.15, 0, 0] }); return true; }
      if (s === 'throw') { Object.assign(P, { shL: [-1.1, 0, 0.2], elL: -0.1, spine: [0.35, 0.3, 0] }); return true; }
      return false;
    };
  }
  aiMelee(dt, P, dx, adx, dy, dirP, sees) {
    this.throwCd -= dt;
    if (this.rig.orb) this.rig.orb.scale.setScalar(1 + Math.sin(G.time * 10) * 0.15 + (this.state === 'throwW' ? this.st * 1.5 : 0));
    if (this.state === 'throwW') { this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; this.face(dirP); if (Math.random() < 0.4) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: this.x + this.facing * 0.3, y: this.y + 2.2, z: 0.6, vy: rand(1, 2), size: 0.4, size2: 0.05, life: 0.4 }); if (this.st > 0.65) { this.setState('throw'); this.lob(P); } return; }
    if (this.state === 'throw') { this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.45) { this.setState('chase'); this.cd = rand(0.5, 1); } return; }
    if (this.state === 'chase' && this.throwCd <= 0 && adx > 3 && adx < 13 && Math.abs(dy) < 5 && !P.dead) { this.setState('throwW'); this.throwCd = rand(3.2, 4.5); return; }
    super.aiMelee(dt, P, dx, adx, dy, dirP, sees);
  }
  lob(P) {
    SFX.fire(); const ox = this.x + this.facing * 0.4, oy = this.y + 2.1, tx = P.x + P.vx * 0.35, T = 0.8;
    const vx = (tx - ox) / T, vy = (P.y + 0.3 - oy) / T + 0.5 * 22 * T;
    const m = new THREE.Group(); scene.add(m); part(m, GEO.sph, MAT.magmaHot, [0, 0, 0], [0.25, 0.25, 0.25]); part(m, GEO.sph, MAT.magma, [0, 0, 0], [0.33, 0.33, 0.33]);
    PROJ.push({ kind: 'magma', x: ox, y: oy, vx, vy, w: 0.5, h: 0.5, life: 3, m, update: (p, dt) => {
      p.vy -= 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.4);
      spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x, y: p.y, z: 0.4, vx: rand(-0.5, 0.5), vy: rand(0.5, 1.5), size: rand(0.4, 0.7), size2: 0.05, life: 0.35 });
      const hitP = !player.dead && rectHit({ x0: p.x - 0.35, x1: p.x + 0.35, y0: p.y - 0.35, y1: p.y + 0.35 }, bodyRect(player));
      if (hitP) { player.hurt(12, p.x); }
      if (hitP || insideSolid(p.x, p.y - 0.25)) {
        SFX.impact(); for (let i = 0; i < 10; i++) spawnP({ tex: TX.dot, color: pick(['#ffd060', '#ff8a30', '#ff5a10']), add: true, x: p.x, y: p.y, z: 0.5, vx: rand(-5, 5), vy: rand(2, 7), grav: 18, size: 0.2, size2: 0.05, life: 0.6 });
        let gy = -99; for (const s of solids) if (s.active && !s.oneway && p.x > s.x0 && p.x < s.x1 && s.y1 <= p.y + 0.6 && s.y1 > gy) gy = s.y1;
        if (gy > -50) hazards.push({ x0: p.x - 1.1, x1: p.x + 1.1, y0: gy, y1: gy + 0.6, kind: 'fire', dmg: 10, noRespawn: true, cx: p.x, temp: true, life: 3 });
        return false;
      }
      return true;
    } });
  }
}
const _makeEnemy5 = makeEnemy;
makeEnemy = function (type, x, y, o) { return type === 'fogo' ? new FireCultist(x, y, o) : _makeEnemy5(type, x, y, o); };

// ---------------------------------------------------------------- chefe: Zahhak, o Rei-Serpente
// duas serpentes nascem dos ombros; está acorrentado ao vulcão. As ÂNCORAS das correntes nas paredes
// podem ser atingidas por flechas: quando ele está perto da parede, a corrente o puxa e o deixa atordoado.
function buildSerpent(M, col, colB) {
  const root = new THREE.Group(); const segs = [];
  let par = root;
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.y = i === 0 ? 0 : 0.16; par.add(g); const r = 0.085 - i * 0.004; part(g, GEO.sph, i % 2 ? col : colB, [0, 0.08, 0], [r, 0.12, r]); segs.push(g); par = g; }
  const head = new THREE.Group(); head.position.y = 0.2; par.add(head);
  part(head, GEO.sph, col, [0, 0.06, 0.04], [0.1, 0.09, 0.15]); part(head, GEO.cone, colB, [0, 0.04, 0.2], [0.07, 0.14, 0.05], [Math.PI / 2, 0, 0]);
  const eye = M('#ffffff'); eye.emissive.set('#ffd030');
  part(head, GEO.sph, eye, [-0.05, 0.1, 0.1], [0.022, 0.022, 0.022]); part(head, GEO.sph, eye, [0.05, 0.1, 0.1], [0.022, 0.022, 0.022]);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.0, 0.05); head.add(jaw); part(jaw, GEO.box, M('#6a0a0a'), [0, -0.02, 0.1], [0.1, 0.03, 0.16]);
  for (const sx of [-0.035, 0.035]) part(head, GEO.cone, M('#f4ecd8'), [sx, -0.01, 0.2], [0.012, 0.05, 0.012], [Math.PI, 0, 0]);
  return { root, segs, head, jaw, eye };
}
function buildZahhak() {
  const rig = buildHumanoid({ skin: '#a07858', top: '#4a1014', pants: '#2a0a0c', boots: '#1a0606', cloth: '#d0a040', wrap: '#d0a040', bulk: 1.35 });
  const M = rig.M; const gold = M('#e0b040'), dark = M('#1a0606'), snake = M('#3a5a2a'), snakeB = M('#6a8a3a'), iron = M('#3a3436');
  // coroa e barba
  part(rig.head, GEO.cyl, gold, [0, 0.16, 0], [0.16, 0.08, 0.16]);
  for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43; part(rig.head, GEO.cone, gold, [Math.sin(a) * 0.15, 0.27, Math.cos(a) * 0.15], [0.03, 0.14, 0.03]); }
  part(rig.head, GEO.box, dark, [0, -0.15, 0.08], [0.18, 0.2, 0.1], [0.2, 0, 0]);
  for (let i = 0; i < 4; i++) part(rig.head, GEO.box, dark, [-0.06 + i * 0.04, -0.28, 0.08], [0.03, 0.12, 0.04]);
  const eye = M('#ffffff'); eye.emissive.set('#ff6020');
  part(rig.head, GEO.box, eye, [-0.05, 0.03, 0.14], [0.04, 0.015, 0.01]); part(rig.head, GEO.box, eye, [0.05, 0.03, 0.14], [0.04, 0.015, 0.01]);
  // peitoral, capa de pele e cinturão
  part(rig.spine, GEO.box, gold, [0, 0.32, 0.13], [0.38, 0.3, 0.05]);
  part(rig.spine, GEO.cone, dark, [0, 0.05, -0.2], [0.38, 1.4, 0.1], [0.12, 0, 0]);
  part(rig.hips, GEO.tie, gold, [0, 0.0, 0], [0.32, 0.32, 0.32], [Math.PI / 2, 0, 0]);
  part(rig.hips, GEO.cone, M('#4a1014'), [0, -0.3, 0], [0.33, 0.6, 0.28]);
  // algemas com correntes partidas
  for (const el of [rig.elL, rig.elR]) { part(el, GEO.cyl, iron, [0, -0.17, 0], [0.08, 0.12, 0.08]); for (let i = 0; i < 4; i++) part(el, GEO.chain, iron, [0, -0.24 - i * 0.08, 0.06], [0.06, 0.06, 0.06], [0, i % 2 ? Math.PI / 2 : 0, 0]); }
  // serpentes dos ombros
  const sL = buildSerpent(M, snake, snakeB), sR = buildSerpent(M, snake, snakeB);
  sL.root.position.set(0.16, 0.48, -0.02); sR.root.position.set(-0.16, 0.48, -0.02); rig.spine.add(sL.root, sR.root);
  rig.snakes = [sL, sR];
  // cimitarra larga
  const sw = new THREE.Group(); rig.handR.add(sw); sw.rotation.x = -1.3;
  part(sw, GEO.cyl6, dark, [0, -0.05, 0], [0.04, 0.3, 0.04]); part(sw, GEO.box, gold, [0, 0.12, 0], [0.26, 0.05, 0.08]);
  part(sw, GEO.box, M('#d0d4dc'), [0.04, 0.75, 0], [0.14, 1.2, 0.03], [0, 0, -0.08]); part(sw, GEO.cone, M('#d0d4dc'), [0.1, 1.45, 0], [0.1, 0.3, 0.03], [0, 0, -0.35]);
  rig.eye = eye; rig.snakeEyes = [sL.eye, sR.eye];
  return rig;
}
class Zahhak {
  constructor(x, y, arena) {
    Object.assign(this, { x, y, vx: 0, vy: 0, w: 1.5, h: 4.0, facing: -1, maxHp: 1350, hp: 1350, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: true, remove: false, isBoss: true, arena, floorY: y, runPh: 0, snakeOut: 0, breathT: 0 });
    this.rig = buildZahhak(); this.scale = 2.1; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale }; this.introDy = 1.6; this.introZ = 24;
    // âncoras das correntes nas paredes da arena
    this.anchors = [];
    for (const side of [-1, 1]) {
      const ax = side < 0 ? arena[0] + 1.2 : arena[1] - 1.2, ay = y + 9;
      const g = new THREE.Group(); g.position.set(ax, ay, 0.3); scene.add(g);
      part(g, GEO.box, toonC('#2a2224'), [0, 0, -0.3], [1.4, 1.4, 0.6]); part(g, new THREE.TorusGeometry(0.45, 0.12, 6, 16), toonC('#4a4044'), [0, 0, 0.1]);
      const core = part(g, GEO.ico, toonC('#ff8a30', { emissive: '#ff4a10', emissiveIntensity: 1 }), [0, 0, 0.25], [0.3, 0.3, 0.3]);
      const gl = glowSprite(ax, ay, 0.6, '#ff8a30', 3, 0.5);
      const A = { side, x: ax, y: ay, g, core, gl, cd: 0 };
      A.T = { x: ax, y: ay, r: 0.95, onHit: () => this.yank(A) };
      ARROW_TARGETS.push(A.T); this.anchors.push(A);
    }
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  face(d) { this.facing = d; }
  yank(A) {
    if (this.dead || ['dormant', 'intro', 'roar', 'stunned', 'dead'].includes(this.state) || A.cd > 0) { sparks(A.x, A.y, -A.side, 5, '#ffe080'); return; }
    A.cd = 9;
    const near = Math.abs(this.x - A.x) < 11;
    // a corrente estala até o rei
    const len = Math.abs(this.x - A.x), line = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: '#ffb040' })); line.layers.set(LAYER_FX);
    line.scale.set(len, 0.12, 0.12); line.position.set((this.x + A.x) / 2, (this.y + 2.6 + A.y) / 2, 0.4); line.rotation.z = Math.atan2(this.y + 2.6 - A.y, this.x - A.x); scene.add(line);
    setTimeout(() => scene.remove(line), 260); SFX.clang(); shake(0.6);
    if (near) { this.vx = -A.side * -10; this.setState('stunned'); this.chained = true; popText(this.x, this.y + 5.2, 'ACORRENTADO!', 'word'); hitstop(0.1); this.damage(30, -A.side, {}); }
    else popText(A.x, A.y + 1.4, 'LONGE DEMAIS', 'block');
  }
  damage(dmg, dir, o = {}) {
    if (this.dead || ['dormant', 'intro', 'roar'].includes(this.state)) return false;
    if (this.state === 'stunned') { dmg = Math.round(dmg * 1.6); if (Math.random() < 0.3) popText(this.x, this.y + 5, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08; STATS.bossDmg += dmg;
    popText(this.x + rand(-0.5, 0.5), this.y + 3.6 + rand(0, 0.8), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.5, this.y + rand(1.4, 3.4), dir, o.heavy ? 1.3 : 1, ['#4a1014', '#e0b040', '#1a0606', '#3a5a2a']);
    SFX.enemyHurt();
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); this.vx = 0; }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 2; this.vy = 5;
    slowmo(2.0, 0.15); screenFlash(0.7); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1, 1), this.y + rand(0, 3), 2);
    for (const e of ENEMIES) if (e.summon && !e.dead) e.die(1);
    for (const A of this.anchors) { A.T.alive = false; A.gl.material.opacity = 0; }
    onBossKilled(this);
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  frontRect(x0, x1, y0, y1) { return this.facing > 0 ? { x0: this.x + x0, x1: this.x + x1, y0: this.y + y0, y1: this.y + y1 } : { x0: this.x - x1, x1: this.x - x0, y0: this.y + y0, y1: this.y + y1 }; }
  pick(P) {
    const adx = Math.abs(P.x - this.x), r = Math.random(); let a;
    if (adx < 5) a = r < 0.45 ? 'bite' : r < 0.7 ? 'breath' : r < 0.85 ? 'charge' : 'erupt';
    else a = r < 0.4 ? 'charge' : r < 0.7 ? 'erupt' : 'breath';
    if (a === this.last) { this.streak++; if (this.streak >= 1) a = a === 'charge' ? 'erupt' : 'charge'; } else this.streak = 0;
    this.last = a; return a;
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0;
    for (const A of this.anchors) { A.cd -= dt; const ready = A.cd <= 0 && !this.dead && !['dormant', 'intro'].includes(this.state); const near = Math.abs(this.x - A.x) < 11; A.core.scale.setScalar(0.3 * (ready ? 1 + Math.sin(G.time * (near ? 14 : 5)) * 0.2 : 0.6)); A.gl.material.opacity = ready ? (near ? 0.85 : 0.35) : 0.05; A.T.alive = !this.dead; }
    const sp = this.phase === 2 ? 1.25 : 1, dx = P.x - this.x, dirP = Math.sign(dx) || 1;
    switch (this.state) {
      case 'dormant': this.face(dirP); break;
      case 'intro': this.face(dirP); if (!this.did) { this.did = true; SFX.roar(); } break;
      case 'idle': this.vx = approach(this.vx, Math.abs(dx) > 6 ? dirP * 2.5 : 0, 20 * dt); this.face(dirP); if (this.st > (this.phase === 2 ? 0.5 : 0.95) && !P.dead) this.setState(this.pick(P) + 'W'); break;
      case 'biteW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; this.snakeOut = damp(this.snakeOut, -0.4, 10, dt); if (!this.did) { this.did = true; noiseS({ dur: 0.5, vol: 0.12, f: 4000, f2: 2500, q: 3 }); } if (this.st > 0.55 / sp) { this.setState('bite'); SFX.swing(0.4); } break;
      case 'bite': this.vx = this.st < 0.12 ? this.facing * 8 : approach(this.vx, 0, 40 * dt); this.snakeOut = damp(this.snakeOut, 1, 30, dt); if (this.st > 0.05 && this.st < 0.25) this.hitP(P, this.frontRect(0, 5.2, 1.5, 4.6), 17); if (this.st > 0.4) { this.bites = (this.bites || 0) + 1; if (this.bites < 2) { this.setState('biteW'); this.st = 0.3 / sp; } else { this.bites = 0; this.setState('recover'); } } break;
      case 'breathW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; this.snakeOut = damp(this.snakeOut, 0.3, 8, dt); if (Math.random() < 0.6) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: this.x + this.facing * 0.8, y: this.y + 4.4, z: 0.6, vy: rand(0.5, 1.5), size: 0.4, size2: 0.05, life: 0.3 }); if (this.st > 0.7 / sp) { this.setState('breath'); SFX.fire(); noiseS({ dur: 1.4, vol: 0.2, type: 'lowpass', f: 1400, f2: 500 }); } break;
      case 'breath': {
        this.vx = 0; this.snakeOut = damp(this.snakeOut, 0.6, 8, dt);
        const reach = Math.min(9, this.st * 18);
        for (let i = 0; i < 6; i++) { const d = rand(0.5, reach); spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: this.x + this.facing * (1.5 + d), y: this.y + 4.2 - d * 0.42 + rand(-0.4, 0.4), z: rand(0, 1), vx: this.facing * rand(4, 8), vy: rand(-1, 1.5), size: rand(0.7, 1.3), size2: 0.2, life: 0.35, wob: 1 }); }
        if (!P.dead && (P.x - this.x) * this.facing > 0.5 && Math.abs(P.x - this.x) < reach + 1.5 && P.y < this.y + 4.4 - Math.abs(P.x - this.x) * 0.42 + 1.5) { if (!this.atkHit) { this.atkHit = true; P.hurt(15, this.x); } }
        if (this.st > 0.5 && this.atkHit && this.st % 0.5 < dt) this.atkHit = false;
        if (this.st > 1.4) this.setState('recover');
        break;
      }
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); this.snakeOut = damp(this.snakeOut, 0, 6, dt); if (this.st > 0.85 / sp) this.setState('idle'); break;
      case 'chargeW': this.face(dirP); this.vx = approach(this.vx, -this.facing * 1.5, 20 * dt); this.telegraph = 1; if (!this.did) { this.did = true; SFX.roar(); } if (this.st > 0.75 / sp) { this.setState('charge'); SFX.dash(); } break;
      case 'charge': {
        this.vx = this.facing * 20 * sp; if (Math.random() < dt * 30) dust(this.x - this.facing, this.y, 1, -this.facing, 1);
        this.hitP(P, this.frontRect(-0.8, 2.0, 0, 3.8), 22);
        const wallX = this.facing > 0 ? this.arena[1] - 1.6 : this.arena[0] + 1.6;
        if ((this.facing > 0 && this.x >= wallX) || (this.facing < 0 && this.x <= wallX) || this.st > 2.4) {
          this.x = wallX; this.vx = -this.facing * 4; this.vy = 6; SFX.impact(); shake(0.9); hitstop(0.12); STATS.impacts++;
          dust(this.x + this.facing * 1.2, this.y + 2, 10, -this.facing, 2); popText(this.x, this.y + 5.2, 'ATORDOADO!', 'word');
          for (let i = 0; i < 10; i++) spawnP({ tex: TX.dot, color: pick(['#ffd060', '#ff8a30']), add: true, x: this.x + rand(-4, 4), y: this.y + 12, z: rand(-1, 1), vy: -rand(4, 9), grav: 20, size: rand(0.2, 0.35), size2: 0.1, life: 1.2 });
          this.setState('stunned');
        }
        break;
      }
      case 'stunned': this.vx = approach(this.vx, 0, 15 * dt); this.snakeOut = damp(this.snakeOut, -0.6, 6, dt); if (Math.random() < dt * 6) starText(this.x, this.y + 4.6); if (this.st > (this.chained ? 2.6 : 2.0)) { this.chained = false; this.setState('idle'); } break;
      case 'eruptW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (!this.did) { this.did = true; SFX.roar(); } if (this.st > 0.7 / sp) { this.setState('erupt'); SFX.shock(); shake(0.8); ringFX(this.x, this.y + 0.3, 8, '#ff8a30', 0.4); this.geysers(P); } break;
      case 'erupt': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 1.4 / sp) this.setState('idle'); break;
      case 'roar':
        this.vx = 0;
        if (!this.did) {
          this.did = true; SFX.roar(); shake(1); ringFX(this.x, this.y + 2, 20, '#ff8a30', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 5.5, 'AS SERPENTES ACORDARAM!', 'word');
          if (Math.abs(P.x - this.x) < 7) { P.vx = Math.sign(P.x - this.x) * 14; P.vy = 8; }
          for (const dxs of [-7, 7]) { const ex = clamp(this.x + dxs, this.arena[0] + 2, this.arena[1] - 2); const e = makeEnemy('fogo', ex, this.floorY, { spawnFx: true, patrol: this.arena }); e.alerted = true; e.state = 'chase'; e.summon = true; }
        }
        if (this.st > 1.6) this.setState('idle');
        break;
      case 'dead': this.deadT += dt; this.vx = damp(this.vx, 0, 2, dt); this.snakeOut = damp(this.snakeOut, -1, 3, dt); if (this.deadT > 1.8 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 5; i++) deathInk(this.x + rand(-1.5, 1.5), this.y + rand(0, 4), 2.2); for (let i = 0; i < 50; i++) spawnP({ tex: TX.dot, color: pick(['#ffd060', '#ff8a30', '#ff5a10']), add: true, x: this.x + rand(-1.5, 1.5), y: this.y + rand(0, 4), z: 1, vx: rand(-6, 6), vy: rand(2, 10), grav: 4, drag: 1, size: 0.3, size2: 0.02, life: 2.2 }); shake(0.8); SFX.impact(); } break;
    }
    this.vy = Math.max(this.vy - 50 * dt, -26);
    moveBody(this, dt); this.x = clamp(this.x, this.arena[0] + 1.2, this.arena[1] - 1.2);
    this.animate(dt);
  }
  geysers(P) {
    const xs = [P.x]; const n = this.phase === 2 ? 5 : 3;
    while (xs.length < n) { const x = rand(this.arena[0] + 2, this.arena[1] - 2); if (xs.every((q) => Math.abs(q - x) > 3)) xs.push(x); }
    xs.forEach((x, i) => {
      const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.ring, color: '#ff6a1a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); mark.layers.set(LAYER_FX); mark.position.set(x, this.floorY + 0.08, 1); mark.scale.set(2.2, 0.7, 1); scene.add(mark);
      let t = -i * 0.12, fired = false;
      PROJ.push({ kind: 'geyser', x, y: this.floorY, vx: 0, vy: 0, w: 1, h: 1, life: 3, m: mark, update: (p, dt) => {
        t += dt; if (t < 0) return true;
        if (t < 0.85) { p.m.material.opacity = 0.35 + Math.sin(G.time * 30) * 0.3; if (Math.random() < 0.4) spawnP({ tex: TX.dot, color: '#ff8a30', add: true, x: x + rand(-0.8, 0.8), y: this.floorY + 0.2, z: 0.6, vy: rand(1, 3), size: 0.15, size2: 0.02, life: 0.4 }); return true; }
        if (!fired) { fired = true; SFX.fire(); shake(0.3); }
        for (let k = 0; k < 4; k++) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: x + rand(-0.6, 0.6), y: this.floorY + rand(0, 1), z: rand(0, 1), vx: rand(-1, 1), vy: rand(10, 16), drag: 1.2, size: rand(0.8, 1.4), size2: 0.2, life: 0.55, wob: 1 });
        if (!p.hit && !player.dead && Math.abs(player.x - x) < 1.0 && player.y < this.floorY + 7) { p.hit = true; if (player.hurt(16, x)) player.vy = 14; }
        if (t > 1.6) { scene.remove(p.m); return false; }
        return true;
      } });
    });
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 14; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, s === 'charge' ? -0.45 : 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.3, 5, dt); rate = 5; }
    else if (s === 'stunned') { Poses.stun(P, G.time); }
    else if (s === 'chargeW') { Object.assign(P, { hy: -0.4, spine: [0.6, 0, 0], neck: [-0.3, 0, 0], shR: [0.5, 0, -0.4], elR: -0.5, shL: [0.3, 0, 0.5], elL: -0.6, hipL: [-1.4, 0, 0.1], knL: 1.8, hipR: [0.4, 0, -0.1], knR: 1.2 }); rate = 16; }
    else if (s === 'charge') { this.runPh += dt * 12; Poses.run(P, this.runPh, 1); P.spine = [0.6, 0, 0]; rate = 30; }
    else if (s === 'biteW' || s === 'bite' || s === 'breathW' || s === 'breath') { Poses.idle(P, G.time); Object.assign(P, { spine: [s.startsWith('bite') ? 0.35 : 0.15, 0, 0], shR: [-0.6, 0, -0.5], elR: -0.9, shL: [-0.4, 0, 0.6], elL: -1.0, hy: -0.15 }); rate = 20; }
    else if (s === 'eruptW') { Object.assign(P, { shR: [-2.9, 0, -0.3], elR: -0.2, shL: [-2.9, 0, 0.3], elL: -0.2, spine: [-0.3, 0, 0], neck: [-0.4, 0, 0], hy: 0.05 }); rate = 12; }
    else if (s === 'erupt') { Object.assign(P, { shR: [-0.8, 0, -0.2], elR: 0, shL: [-0.8, 0, 0.2], elL: 0, spine: [0.65, 0, 0], hy: -0.5, hipL: [-1.4, 0, 0.1], knL: 2.0, hipR: [-0.5, 0, -0.1], knR: 1.6 }); rate = 30; }
    else if (s === 'roar' || s === 'intro') { Object.assign(P, { shR: [-2.4, 0, -0.9], elR: -0.3, shL: [-2.4, 0, 0.9], elL: -0.3, spine: [-0.35, 0, 0], neck: [-0.5, 0, 0] }); rate = 12; }
    else if (Math.abs(this.vx) > 0.5) { this.runPh += dt * Math.abs(this.vx) * 1.4 / this.scale; Poses.run(P, this.runPh, clamp(Math.abs(this.vx) / 6, 0.3, 0.8)); }
    else { Poses.idle(P, G.time); Object.assign(P, { shR: [-0.6, 0, -0.35], elR: -0.7, shL: [-0.2, 0, 0.4], elL: -0.6 }); }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    // serpentes: ondulam; esticam para frente no bote
    const t = G.time, out = this.snakeOut;
    rig.snakes.forEach((sn, k) => {
      const sd = k ? -1 : 1;
      sn.root.rotation.set(-0.6 - out * 0.9, 0, sd * (0.5 - out * 0.3));
      sn.segs.forEach((g, i) => { g.rotation.x = Math.sin(t * (this.phase === 2 ? 7 : 4.5) + i * 0.7 + k) * 0.22 * (1 - out * 0.6) + (out > 0 ? -0.03 : 0.08); g.rotation.z = Math.cos(t * 3 + i * 0.5 + k * 2) * 0.12; });
      sn.head.rotation.x = 0.9 + out * 0.6; sn.jaw.rotation.x = (s === 'bite' || s === 'breath' ? 0.7 : 0.15 + Math.sin(t * 6 + k) * 0.1);
      const sc = 1 + Math.max(0, out) * 0.6; sn.root.scale.set(1, sc, 1);
      if (s === 'breath' && Math.random() < 0.5) { const p = new THREE.Vector3(); sn.head.getWorldPosition(p); spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x, y: p.y, z: 0.8, vx: this.facing * rand(6, 10), vy: rand(-1, 1), size: 0.6, size2: 0.1, life: 0.3 }); }
    });
    this.sx = damp(this.sx, this.facing, 10, dt);
    rig.root.scale.set(this.sx * this.scale, this.scale, this.scale); rig.root.position.set(this.x, this.y, 0);
    if (s !== 'charge' && s !== 'dead') groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.22 + Math.sin(G.time * 36) * 0.12 : 0, rg = this.phase === 2 ? 0.14 + Math.sin(G.time * 5) * 0.06 : 0;
    for (const m of rig.mats) if (m !== rig.eye && !rig.snakeEyes.includes(m)) m.emissive.setRGB(fl + tg + rg, fl + tg * 0.5 + rg * 0.3, fl + tg * 0.1);
  }
}

// ---------------------------------------------------------------- atualização da fase
function updateLevel6(dt) {
  updateLevel2(dt); // jatos de fogo, pêndulos e o shader da lava escorrendo
  const t = G.time, P = player, riders = [P, ...ENEMIES];
  for (const T of FX6.targets) { T.t += dt; if (!T.hit) { T.gl.material.opacity = (T.pyre && T.pyre.lit) ? 0 : 0.25 + Math.sin(T.t * 4) * 0.15; if (T.g) T.g.rotation.y = Math.sin(T.t * 1.5) * 0.25; } else if (T.g && T.g.visible) { T.vy = (T.vy || 0) - 20 * dt; T.g.position.y += T.vy * dt; T.g.rotation.z += dt * 6; if (T.g.position.y < -10) T.g.visible = false; } }
  // pontes
  for (const B of FX6.bridges) {
    if (B.state === 'fall') {
      B.av -= 7 * dt; B.a += B.av * dt;
      if (B.a <= -Math.PI / 2) { B.a = -Math.PI / 2; B.state = 'down'; B.s.active = true; SFX.impact(); shake(0.7); dust(B.s.x0 + (B.s.x1 - B.s.x0) / 2, B.s.y1, 14, 0, 2.5); toast('A PONTE CAIU!', 1.4); }
      B.g.rotation.z = B.a;
    }
  }
  // elevadores
  for (const E of FX6.elevators) {
    if (E.state === 'run') {
      E.t += dt; const k = 0.5 - 0.5 * Math.cos(E.t * TAU / 7.5); const ny = E.yBot + (E.yTop - E.yBot) * k, dy = ny - E.s.y1;
      E.s.y0 += dy; E.s.y1 += dy; E.g.position.y = ny; for (const r of riders) if (r && !r.dead && r.onGround && r.ground === E.s) r.y = ny;
      E.pul.rotation.z = -E.t * 1.2;
      E.ropeA.scale.y = Math.max(0.01, E.pulY - ny - 1.2); E.ropeA.position.y = (E.pulY + ny + 1.2) / 2;
      if (E.cwy > E.yBot + 0.8) { E.cwv -= 22 * dt; E.cwy = Math.max(E.yBot + 0.8, E.cwy + E.cwv * dt); E.cw.position.y = E.cwy; if (E.cwy <= E.yBot + 0.8) { SFX.impact(); dust(E.cwX, E.yBot, 8, 0, 1.5); shake(0.4); } }
    }
  }
  // pedras que afundam
  for (const st of FX6.stones) {
    const on = riders.some((r) => r && !r.dead && r.onGround && r.ground === st.s);
    st.off = on ? Math.max(-3.2, st.off - dt * 1.25) : Math.min(0, st.off + dt * 1.6);
    const ny = st.y0 + st.off, dy = ny - st.s.y1; st.s.y0 += dy; st.s.y1 += dy; st.g.position.y = ny + Math.sin(t * 2 + st.x) * 0.04;
    for (const r of riders) if (r && !r.dead && r.onGround && r.ground === st.s) r.y = st.s.y1;
    if (on && Math.random() < dt * 20) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: st.x + rand(-st.w / 2, st.w / 2), y: 1.3, z: 0.8, vy: rand(1, 2), size: 0.5, size2: 0.05, life: 0.4 });
  }
  // rochas e paredes rachadas
  for (const Bo of FX6.boulders) {
    if (Bo.state === 'fall') {
      Bo.vy -= 30 * dt; Bo.bo.position.y += Bo.vy * dt; Bo.bo.rotation.z += dt * 3;
      if (Bo.bo.position.y < Bo.y + Bo.h + 1.6 && Bo.wall.visible) {
        Bo.wall.visible = false; Bo.s.active = false; SFX.impact(); SFX.crumble(); shake(1); hitstop(0.08); toast('A PAREDE DESABOU!', 1.4);
        for (const c of Bo.wall.children) { const r = part(world, GEO.box, MAT.basalt, [c.position.x, c.position.y, 0], [rr(0.4, 0.9), rr(0.4, 0.9), rr(0.4, 0.9)]); const v = c.userData.v || [rr(-5, 5), rr(2, 8), 0]; FX6.debris = FX6.debris || []; FX6.debris.push({ m: r, vx: v[0], vy: v[1], vr: rr(-6, 6), t: 0 }); }
        for (let i = 0; i < 30; i++) spawnP({ tex: TX.puff, color: '#5a5050', x: Bo.x + rand(-1.5, 1.5), y: Bo.y + rand(0, Bo.h), z: rand(-1, 1.5), vx: rand(-4, 4), vy: rand(0, 4), drag: 2, size: rand(0.8, 1.6), size2: 2.5, life: 1.2, rot: rand(0, 6) });
        Bo.vy *= 0.3;
      }
      if (Bo.bo.position.y <= Bo.y + 1.6) { Bo.bo.position.y = Bo.y + 1.6; Bo.state = 'rest'; dust(Bo.x, Bo.y, 10, 0, 2); }
    }
  }
  if (FX6.debris) for (let i = FX6.debris.length - 1; i >= 0; i--) { const d = FX6.debris[i]; d.t += dt; d.vy -= 25 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.rotation.z += d.vr * dt; if (d.m.position.y < 7.3 && d.vy < 0) { d.m.position.y = 7.3; d.vy = -d.vy * 0.25; d.vx *= 0.6; d.vr *= 0.5; } if (d.t > 6) { world.remove(d.m); FX6.debris.splice(i, 1); } }
  // cascatas de lava × cristal
  const crystalOff = FX6.crystals.some((c) => c.offT > 0);
  for (const c of FX6.crystals) { c.offT -= dt; c.g.rotation.y += dt * (c.offT > 0 ? 6 : 1); c.gl.material.opacity = c.offT > 0 ? 0.9 : 0.4 + Math.sin(t * 3) * 0.1; }
  const warn = FX6.crystals.some((c) => c.offT > 0 && c.offT < 1.2);
  for (const L of FX6.lavafalls) {
    L.k = damp(L.k, crystalOff ? 0 : 1, crystalOff ? 6 : 3, dt);
    L.m.scale.x = 2.4 * Math.max(0.02, L.k); L.m.visible = L.k > 0.03; L.hz.active = L.k > 0.5; L.gl.material.opacity = 0.6 * L.k + (warn ? 0.3 : 0);
    if (warn && Math.random() < dt * 20) spawnP({ tex: TX.dot, color: '#ffd060', add: true, x: L.x + rand(-0.3, 0.3), y: L.yTop - 0.5, z: 0.6, vy: -rand(6, 10), size: 0.12, size2: 0.08, life: 0.8 });
    if (L.k > 0.5 && Math.abs(L.x - CAM.x) < 30 && Math.random() < dt * 30) spawnP({ tex: TX.dot, color: pick(['#fff0a0', '#ffb040', '#ff6a1a']), add: true, x: L.x + rand(-0.6, 0.6), y: L.yBot + 0.2, z: 0.8, vx: rand(-4, 4), vy: rand(3, 7), grav: 22, size: rand(0.1, 0.22), size2: 0.02, life: 0.6 });
  }
  // gaiolas
  for (const Cg of FX6.cages) {
    if (Cg.state === 'fall') {
      Cg.vy -= 30 * dt; Cg.g.position.y += Cg.vy * dt;
      if (Cg.g.position.y - 1.2 <= Cg.groundY) {
        Cg.state = 'open'; Cg.g.position.y = Cg.groundY + 1.2; SFX.impact(); SFX.breakPot(); shake(0.5); dust(Cg.x, Cg.groundY, 10, 0, 1.5);
        Cg.g.rotation.z = 0.35; dropCoins(Cg.x, Cg.groundY + 1.5, 120); popText(Cg.x, Cg.groundY + 3, 'TESOURO!', 'word');
        if (player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + 30); popText(player.x, player.y + 2.4, '+30', 'heal'); }
      }
    }
  }
  // vulcão ao fundo: lava pulsando e erupções
  const V = FX6.volcano;
  if (V) { V.glow.material.opacity = 0.55 + Math.sin(t * 1.3) * 0.15; if (Math.random() < dt * 14) spawnP({ tex: TX.dot, color: pick(['#ffd060', '#ff8a30', '#ff5a10']), add: true, x: V.x + rand(-3, 3), y: V.y, z: V.z, vx: rand(-6, 6), vy: rand(8, 16), grav: 8, size: rand(0.6, 1.2), size2: 0.3, life: 2.5 }); }
}
function resetLevel6Boss() {
  if (boss && boss.anchors) for (const A of boss.anchors) { scene.remove(A.g); if (A.gl.parent) A.gl.parent.remove(A.gl); const i = ARROW_TARGETS.indexOf(A.T); if (i >= 0) ARROW_TARGETS.splice(i, 1); } for (let i = PROJ.length - 1; i >= 0; i--) if (PROJ[i].kind === 'geyser') { scene.remove(PROJ[i].m); PROJ.splice(i, 1); } }

// ---------------------------------------------------------------- construção
function buildLevel6() {
  initMaterials(); initMaterials2(); initMaterials3(); initMaterials4(); initMaterials5(); initMaterials6();
  // ===== A — Encostas de Cinza
  addSolid(-40, -22, -12, 30, 'basalt');
  addSolid(-12, -22, 18, 2, 'basalt');
  lavaPit(18, 22, 0);
  addSolid(22, -22, 36, 3, 'basalt');
  // ponte levadiça sobre o rio de lava (mecânica 1) — largo demais para pular
  lavaPit(36, 58, 0);
  addDrawbridge(36, 3, 22, 27);
  addSolid(58, -22, 72, 3, 'basalt');
  lavaPit(72, 78, 0.5);
  addSolid(78, -22, 96, 6, 'basalt');
  // penhasco com elevador de contrapeso (mecânica 2)
  addElevator(94.2, 6.2, 20.2, 3.2, 89);
  addSolid(96, -22, 118, 20, 'basalt');
  addSolid(101, 24.6, 107, 25, 'ledge'); addSolid(109, 28.6, 115, 29, 'ledge');
  addSolid(117, 28, 127, 29.2, 'ashstone');
  // base rochosa: a laje não fica mais 'colada no céu'
  { const R = mulberry(606); for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, w = Math.sin(t * Math.PI); const r = part(world, GEO.rock, MAT.basalt, [117.4 + t * 9.2, 27.6 - w * 1.4, -0.3 + (R() - 0.5) * 0.6], [0.9 + w * 0.9, 0.8 + w * 1.6, 1.4 + w * 0.6], [R() * 3, R() * 3, R() * 3]); r.castShadow = false; }
    part(world, GEO.cone, MAT.basalt, [122, 24.6, -0.3], [2.2, 4.2, 1.6], [Math.PI, 0, 0]); part(world, GEO.cone, MAT.basalt, [119.6, 25.6, 0.1], [0.9, 2.4, 0.8], [Math.PI, 0, 0.15]); part(world, GEO.cone, MAT.basalt, [124.6, 25.4, 0.1], [1.0, 2.8, 0.8], [Math.PI, 0, -0.12]); }
  addSolid(118, -22, 126, 15, 'basalt');
  addSolid(126, -22, 140, 10, 'basalt');
  addSolid(140, -22, 158, 7, 'basalt');
  // ===== B — O Rio de Fogo
  lavaPit(158, 186, 1, 8);
  addSinkStone(161.5, 6.5); addSinkStone(167.5, 7); addSinkStone(173.5, 6.6); addSinkStone(179.5, 7.1);
  addSolid(186, -22, 196, 7, 'basalt');
  addSolid(196, -22, 214, 7, 'obsid');
  addFireJet(200, 7, 2.6, 0); addFireJet(205, 7, 2.6, 0.87); addFireJet(210, 7, 2.6, 1.73);
  // portão da pira (mecânica 3)
  addSolid(214, -22, 236, 7, 'basalt');
  addLitBrazier(215.5, 7);
  const pyreGate = addGate(232, 7, 12, 'basalt'); setGateSilent(pyreGate, true);
  addFirePyre(227.5, 12, pyreGate);
  addSolid(236, -22, 250, 7, 'basalt');
  lavaPit(250, 272, 1, 8);
  addMover(255, 7.4, 2.6, 0, 3, 3.6, 0, 'stone'); addMover(261.5, 9.4, 2.6, 0, -3, 3.6, 0.5, 'stone'); addMover(267.5, 8.6, 2.6, 0, 2.6, 3.6, 0.25, 'stone');
  addSolid(272, -22, 282, 10, 'basalt');
  addSolid(282, -22, 300, 7, 'basalt');
  // ===== Templo do Fogo Sagrado
  addSolid(300, -22, 318, 7, 'ashstone');
  // ===== C — As Forjas de Zahhak
  addSolid(318, -22, 352, 7, 'chain6');
  addBoulderWall(337.5, 7, 13, 28); // mecânica 4
  addSolid(352, -22, 380, 7, 'chain6');
  addCrystalSwitch(354.5, 13); addLavafall(362, 7, 29); addLavafall(373, 7, 29); // mecânica 5
  addSolid(380, -22, 392, 7, 'chain6');
  addSolid(392, -22, 420, 7, 'obsid');
  addPendulum(398, 21, 10.5, 0.75, 2.4, 0); addPendulum(406, 21, 10.5, 0.75, 2.4, 1.2); addPendulum(414, 21, 10.5, 0.75, 2.4, 0.6);
  addSolid(420, -22, 436, 7, 'chain6');
  addTreasureCage(427, 13.4, 19.5, 7); // bônus
  addSolid(436, -22, 474, 7, 'chain6');
  addSolid(446, 10.6, 452, 11, 'ledge'); addSolid(458, 10.6, 464, 11, 'ledge');
  ARENA.gates = [addGate(437.2, 7, 16, 'chain6'), addGate(472.8, 7, 16, 'chain6')];
  // ===== D — O Trono Acorrentado
  addSolid(474, -22, 534, 7, 'obsid');
  bossGate = addGate(486.5, 7, 22, 'obsid'); exitGate = addGate(533.5, 7, 22, 'obsid'); setGateSilent(exitGate, true);
  addSolid(534, -22, 552, 7, 'obsid');
  addSolid(552, -22, 576, 40, 'obsid');

  decorL6(); exitDoor = decorL6D();

  for (const [x, y] of [[8, 2], [28, 3], [62, 3], [69, 3], [84, 6], [104, 20], [122, 15], [132, 10], [146, 7], [190, 7], [240, 7], [276, 10], [290, 7], [322, 7], [346, 7], [384, 7], [424, 7], [440, 7], [470, 7]]) pot(x, y);
  for (const [x, y] of [[124, 29.2], [298, 7], [388, 7]]) chest(x, y);
  coinArc(18, 22, 4.5, 1.4, 3); coinArc(38, 56, 6, 1.4, 9); coinArc(72, 78, 8.5, 1.4, 4); coinArc(98, 112, 23, 0.8, 8); coinArc(101, 126, 32, 1.4, 10);
  coinArc(158, 186, 10, 1.4, 10); coinArc(198, 212, 10.5, 0.6, 6); coinArc(250, 272, 13.5, 1.2, 9); coinArc(356, 378, 10, 0.8, 8); coinArc(394, 418, 9.2, 0.4, 8);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  for (const [x, y] of [[2, 2], [26, 3], [80, 6], [100, 20], [144, 7], [188, 7], [216, 7], [240, 7], [276, 10], [303, 7], [322, 7], [356, 7], [384, 7], [424, 7], [477, 7]]) checkpoint(x, y);
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}
function volcanoBg(x, y, z, s) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.add(g);
  const cone = part(g, GEO.cone, toonC('#2a1614'), [0, 20, 0], [34, 40, 24]); cone.castShadow = false;
  part(g, GEO.cyl, toonC('#1a0c0c'), [0, 40.2, 0], [7.2, 1, 5.2]).castShadow = false;
  // rios de lava descendo a encosta
  for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; const r = new THREE.Mesh(GEO.box, MAT.magma); r.scale.set(0.9, 26, 0.3); r.position.set(Math.sin(a) * 9, 26, 12 - Math.abs(a) * 3); r.rotation.z = -a * 0.75; g.add(r); }
  const glow = glowSprite(x, y + 41 * s, z + 2, '#ff6a1a', 40 * s, 0.6);
  FX6.volcano = { x, y: y + 41 * s, z: z + 2, glow };
  return g;
}
function decorL6() {
  volcanoBg(220, -10, -170, 1.4);
  volcanoBg(-40, -14, -130, 0.8);
  // montanhas de cinza e rios de lava ao longe
  for (let i = 0; i < 14; i++) { const m = part(world, GEO.cone, toonC(shade('#3a2222', rr(-0.04, 0.04))), [rr(-60, 600), -6, rr(-110, -70)], [rr(14, 30), rr(16, 34), rr(10, 18)]); m.castShadow = false; }
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(GEO.box, MAT.magma); r.scale.set(rr(10, 30), 0.25, rr(0.6, 1.4)); r.position.set(rr(-40, 580), -5.6, rr(-66, -40)); r.rotation.y = rr(-0.3, 0.3); world.add(r); }
  buildCity(-40, 600, -52, -6, '#2a1a1a', 61, 3, 9);
  // A: rochas de basalto (colunas hexagonais) e árvores mortas
  const backA = new THREE.Mesh(boxGeoUV(170, 16, 2, 4), toon('#9a8a8a', { map: MAT.basalt.map })); backA.position.set(65, -2, -15); world.add(backA);
  for (let i = 0; i < 60; i++) { const x = rr(-30, 155), h = rr(3, 12); inst('hexcol', GEO.cyl6, MAT.inst, [x, h / 2 + rr(-3, 2), rr(-13, -8)], [0, rr(0, 1), 0], [rr(0.7, 1.2), h * 1.4, rr(0.7, 1.2)], rpick(['#2a2224', '#342a2c', '#221a1c'])); }
  for (const [x, y] of [[6, 2], [30, 3], [60, 3], [70, 6], [112, 20], [134, 10]]) deadTree(x, y, -2.4);
  // B: muralhas de obsidiana e jatos de vapor
  const backB = new THREE.Mesh(boxGeoUV(150, 30, 2, 4), toon('#b0a0c0', { map: MAT.obsid.map })); backB.position.set(225, 6, -13); world.add(backB);
  for (let x = 160; x < 300; x += 12) { part(world, GEO.cyl6, MAT.obsid, [x, 12, -9], [1.2, 24, 1.2]); part(world, GEO.cone, MAT.obsCrystal, [x, 25, -9], [1.2, 2.5, 1.2]); }
  for (const sx of [170, 230, 262]) emitters.push({ x: sx, y: 2, z: -6, kind: 'smoke', rate: 2, acc: 0, on: true, size: 2 });
  for (const [bx, by] of [[150, 7], [192, 7], [244, 7], [278, 10], [296, 7]]) brazier(bx, by, -2, 'fire');
  // templo do fogo sagrado (atash) com o fogo eterno
  const tb = new THREE.Mesh(boxGeoUV(20, 22, 1, 4), MAT.ashstone); tb.position.set(309, 17, -6.5); world.add(tb);
  for (const cx of [302, 316]) { part(world, GEO.cyl, MAT.ashstone, [cx, 14, -4], [0.7, 14, 0.7]); part(world, GEO.box, MAT.gold, [cx, 21.2, -4], [1.8, 0.5, 1.8]); }
  part(world, GEO.box, MAT.ashstoneCap, [309, 21.8, -4], [17, 0.8, 2.2]);
  const altar = brazier(309, 10.5, -5.2, 'fire', 2.2); part(world, GEO.box, MAT.ashstone, [309, 8.8, -5.2], [2.4, 3.4, 2.4]);
  for (const bx of [301, 317]) brazier(bx, 7, -2, 'fire');
  buildFountain(316, 7);
  // C: forja — correntes, bigornas, caldeirões e grades
  const backC = new THREE.Mesh(boxGeoUV(160, 40, 2, 4), toon('#b09090', { map: MAT.chain6.map })); backC.position.set(396, 14, -12); world.add(backC);
  part(world, GEO.box, MAT.chain6Cap, [396, 30, -4], [160, 2, 10]);
  for (const cx of [322, 330, 346, 384, 396, 410, 428, 444, 466]) for (let i = 0; i < 22; i++) inst('fchain6', GEO.chain, MAT.inst, [cx, 29 - i * 0.35, -6.5], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.17, '#2a2224');
  addGear(330, 20, -9, 3.6, 0.35, toonC('#4a3a3a')); addGear(390, 18, -9, 4.4, -0.25, toonC('#4a3a3a')); addGear(452, 21, -9, 3.2, 0.4, toonC('#4a3a3a'));
  for (const ax of [326, 384, 432]) { part(world, GEO.box, MAT.iron, [ax, 7.35, -2], [0.6, 0.7, 0.6]); part(world, GEO.box, MAT.iron, [ax, 7.85, -2], [1.4, 0.3, 0.6]); }
  for (const sx of [342, 400, 448]) { part(world, GEO.cyl6, MAT.chain6, [sx, 15.5, -8], [1.1, 19, 1.1]); part(world, GEO.box, MAT.chain6Cap, [sx, 6.9, -8], [3.0, 1.2, 3.0]); part(world, GEO.box, MAT.chain6Cap, [sx, 7.8, -8], [2.4, 0.6, 2.4]); emitters.push({ x: sx, y: 25, z: -8, kind: 'smoke', rate: 2, acc: 0, on: true, size: 2 }); }
  for (const [bx, by] of [[319, 7], [351, 7], [381, 7], [435, 7], [473, 7]]) brazier(bx, by, -2, 'fire');
  banner(450, 18, -3.6, 2, 5, MAT.clothR); banner(460, 18, -3.6, 2, 5, MAT.clothR);
}
function deadTree(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g); const m = toonC('#1a1212');
  beam(g, [0, 0, 0], [0.3, 3.2, 0], 0.14, m, GEO.cyl);
  for (const [a, l, h] of [[0.7, 1.6, 2.2], [-0.8, 1.4, 2.6], [0.4, 1.2, 3.0], [-0.3, 1.0, 1.6]]) beam(g, [0.15, h, 0], [0.15 + Math.sin(a) * l, h + Math.cos(a) * l * 0.7, 0], 0.06, m, GEO.cyl);
}
function decorL6D() {
  const back = new THREE.Mesh(boxGeoUV(80, 44, 2, 4), toon('#c0b0c8', { map: MAT.obsid.map })); back.position.set(512, 22, -12); back.receiveShadow = true; world.add(back);
  for (let cx = 478; cx < 552; cx += 8) { part(world, GEO.cyl6, MAT.obsid, [cx, 18, -6.6], [0.9, 22, 0.9]); part(world, GEO.cone, MAT.obsCrystal, [cx, 30, -6.6], [0.9, 2, 0.9]); }
  // trono de basalto e o rochedo onde Zahhak esteve acorrentado
  const T = new THREE.Group(); T.position.set(510, 7, -9); world.add(T);
  part(T, GEO.box, MAT.basaltCap, [0, 0.5, 0], [9, 1, 3]); part(T, GEO.box, MAT.basalt, [0, 4, -0.6], [3.6, 6, 0.8]);
  for (const sx of [-2, 2]) { part(T, GEO.box, MAT.basalt, [sx, 2.4, 0], [0.6, 1.8, 1.8]); part(T, GEO.cone, MAT.gold, [sx, 3.8, 0], [0.3, 0.8, 0.3]); }
  for (const sx of [-1, 1]) for (let i = 0; i < 26; i++) inst('tchain', GEO.chain, MAT.inst, [510 + sx * (2.5 + i * 0.5), 13 - Math.sin(i / 25 * Math.PI) * 3, -8.4], [0, i % 2 ? Math.PI / 2 : 0, 0], 0.22, '#3a3034');
  addWater(474, 552, -1.5, { hi: '#fff4a0', mid: '#ff5a10', deep: '#7a1004', glint: 0 }, 10, 30);
  for (const bx of [480, 540]) brazier(bx, 7, -2, 'fire');
  banner(498, 22, -3.6, 2, 7, MAT.clothR); banner(522, 22, -3.6, 2, 7, MAT.clothR);
  const pg = new THREE.Group(); pg.position.set(545, 7, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.obsid, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.obsid, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.obsidCap); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}
function camFloor6(x) { if (x < 22) return 3.6; if (x < 64) return 4.6; if (x < 96) return 7.4; if (x < 118) return 21.5; if (x < 126) return 16.5; if (x < 140) return 11.6; if (x < 272) return 8.6; if (x < 282) return 11.4; return 8.6; }
const LV6 = {
  build: buildLevel6, camMaxX: 546, zones: ZONES6, relics: RELICS6, prompts: PROMPTS6, start: [-4, 2], fountainX: 316, exitX: 545, exitY: 7, next: 1, camFloor: camFloor6, update: updateLevel6, onBossReset: resetLevel6Boss,
  enemies: [['grunt', 28, 3, [23, 33]], ['fogo', 64, 3, [59, 70]], ['archer', 70, 3], ['grunt', 86, 6, [80, 92]], ['fogo', 110, 20, [100, 117]], ['brute', 132, 10, [127, 139]], ['assassin', 150, 7, [142, 157]],
    ['fogo', 190, 7, [187, 195]], ['grunt', 240, 7, [237, 249]], ['archer', 244, 7], ['fogo', 290, 7, [284, 298]],
    ['brute', 326, 7, [320, 334]], ['fogo', 346, 7, [340, 350]], ['egito', 386, 7, [381, 391]], ['assassin', 424, 7, [421, 434]], ['fogo', 430, 7, [422, 435]]],
  arena: { x0: 442, x1: 468, y: 7, center: 455, patrol: [438, 472], waves: [[['fogo', 462, 7], ['grunt', 446, 7], ['assassin', 455, 7]], [['brute', 460, 7], ['fogo', 448, 11], ['archer', 461, 11], ['grunt', 444, 7]], [['fogo', 442, 7], ['xama', 468, 7], ['brute', 455, 7], ['fogo', 452, 7]]] },
  boss: { make: () => new Zahhak(518, 7, [486.5, 533.5]), trigger: 492, range: [485, 535], camX: 510, camY: 11.4, camZ: 30, name: 'Zahhak, o Rei-Serpente', card: ['ZAHHAK', 'o Rei-Serpente · Prisioneiro do Damavand'] },
  texts: { l1: 'FASE VI · O CORAÇÃO DO DAMAVAND', win1: 'FASE VI CONCLUÍDA', win2: 'O REI-SERPENTE CAIU', winPress: 'ENTER PARA VOLTAR À FASE I' },
};
