
// =====================================================================
//  FASE IV — OS PICOS GELADOS DE ALBORZ
//  encosta nevada → ponte das correntes → mosteiro → cavernas de cristal → fortaleza celeste
// =====================================================================
const ZONES4 = [
  { x: -999, a: 'Fase IV · Capítulo I', name: 'Encosta Nevada', skyTop: '#3a6ab8', skyMid: '#a8c8f0', skyHor: '#f0f8ff', c1: '#7a9ac8', c2: '#e8f0ff', sun: '#ffffff', sunAmt: 0.8, sunX: 0.72, sunY: 0.72, fog: '#c8d8f0', fogN: 34, fogF: 170, hs: '#ffffff', hg: '#5a6a9a', hi: 1.4, dl: '#fff8f0', di: 2.2, ink: '#0a1020', amb: 4, ambC: '#ffffff' },
  { x: 114, a: 'Capítulo II', name: 'Ponte das Correntes', skyTop: '#1a2a5a', skyMid: '#7a6aa8', skyHor: '#ffb890', c1: '#3a3a6a', c2: '#c88aa0', sun: '#ffe0c0', sunAmt: 0.9, sunX: 0.35, sunY: 0.45, fog: '#8a7aa0', fogN: 34, fogF: 170, hs: '#ffd8e0', hg: '#2a2040', hi: 1.3, dl: '#ffe0d0', di: 2.1, ink: '#0a0814', amb: 4, ambC: '#f0e8ff' },
  { x: 197, a: 'Refúgio', name: 'Mosteiro do Eremita', skyTop: '#1a0a04', skyMid: '#6a3a1a', skyHor: '#e8a060', c1: '#2a1408', c2: '#a8602a', sun: '#fff0c0', sunAmt: 0.5, sunX: 0.6, sunY: 0.5, fog: '#8a5a3a', fogN: 32, fogF: 160, hs: '#ffd8a0', hg: '#2a1408', hi: 1.35, dl: '#fff0d0', di: 2.0, ink: '#140804', amb: 2, ambC: '#ffd080' },
  { x: 216, a: 'Capítulo III', name: 'Cavernas de Cristal', skyTop: '#08021a', skyMid: '#2a0a4a', skyHor: '#7a3ab0', c1: '#14042a', c2: '#4a1a7a', sun: '#f0d0ff', sunAmt: 0, sunX: 0.5, sunY: 0.5, fog: '#3a1a5a', fogN: 26, fogF: 120, hs: '#e0b0ff', hg: '#10041a', hi: 1.45, dl: '#f0e0ff', di: 1.6, ink: '#06020e', amb: 3, ambC: '#e0a0ff' },
  { x: 320, a: 'Capítulo IV', name: 'Fortaleza Celeste', skyTop: '#0a1020', skyMid: '#3a4a6a', skyHor: '#a0b8d0', c1: '#1a2030', c2: '#5a6a8a', sun: '#e0f0ff', sunAmt: 0.3, sunX: 0.5, sunY: 0.8, fog: '#5a6a8a', fogN: 36, fogF: 180, hs: '#d8e8ff', hg: '#1a2030', hi: 1.35, dl: '#e8f0ff', di: 2.0, ink: '#04060c', amb: 4, ambC: '#ffffff' },
];
const RELICS4 = [
  { id: 'gelo', name: 'Lâmina de Gelo', rar: 'Raro', desc: 'Seus golpes <em>congelam</em> os inimigos, deixando-os lentos por 2 segundos.', price: 140, color: '#7ae0ff', x: 201, y: 5 },
  { id: 'manto', name: 'Manto do Vento', rar: 'Incomum', desc: 'Segure <em>ESPAÇO</em> enquanto cai para <em>planar</em>.', price: 120, color: '#d8f8ff', x: 205, y: 5 },
  { id: 'fenix', name: 'Pena da Fênix', rar: 'Lendário', desc: 'Uma vez por fase, você <em>renasce</em> com metade da vida ao cair.', price: 180, color: '#ff7a2a', x: 209, y: 5 },
];
const PROMPTS4 = [
  { x0: -12, x1: 14, html: 'Fase IV — <em>gelo escorrega!</em> Freie antes da beirada' },
  { x0: 66, x1: 78, html: 'Pule e agarre a <em>tirolesa</em> · <b>ESPAÇO</b> solta com um salto' },
  { x0: 98, x1: 112, html: '<em>Xamãs da Geada</em> erguem paredes de gelo sob seus pés — fique em movimento' },
  { x0: 198, x1: 214, html: 'Mosteiro do eremita · <b>E</b> para comprar · a fonte cura' },
  { x0: 216, x1: 224, html: 'Os cristais <em>piscam antes de sumir</em> — siga o ritmo' },
  { x0: 263, x1: 279, html: 'Estalactites de gelo caem quando você passa — corra!' },
  { x0: 380, x1: 394, html: 'A tempestade passou. Siga em frente, príncipe.', exitOnly: true },
];
const FX4 = { crystals: [], pillars: [], bolts: [], storm: 0 };

function initMaterials4() {
  Object.assign(BOXSTY, { snow: 1, ice: 1, rock: 1, crystal: 1, sky: 1 });
  const T = {
    snow: texBricks({ base: '#7a849a', line: '#121826', rows: 4, cols: 2, seed: 101 }),
    snowCap: texBricks({ base: '#f4f8ff', line: '#9aaac8', rows: 6, cols: 5, seed: 102, cracks: 0 }),
    ice: texBricks({ base: '#9ad8f0', line: '#2a6a8a', rows: 3, cols: 2, seed: 103, cracks: 0.8 }),
    rock: texBricks({ base: '#8a6a6a', line: '#1a0e10', rows: 4, cols: 2, seed: 104 }),
    crystal: texBricks({ base: '#3e2a5e', line: '#0a0418', rows: 3, cols: 2, seed: 105 }),
    crystalCap: texBricks({ base: '#9a6ad8', line: '#2a0a4a', rows: 4, cols: 4, seed: 106, cracks: 0 }),
    sky: texBricks({ base: '#e8e8f4', line: '#3a3a5a', rows: 4, cols: 2, seed: 107 }),
    skyCap: texBricks({ base: '#e0c070', line: '#4a3410', rows: 4, cols: 4, seed: 108 }),
  };
  MAT.snow = toon('#ffffff', { map: T.snow }); MAT.snowTop = toon('#f4f8ff'); MAT.snowCap = toon('#ffffff', { map: T.snowCap });
  MAT.ice = toon('#ffffff', { map: T.ice }); MAT.iceTop = toon('#c8f0ff'); MAT.iceCap = toon('#e8fbff', { map: T.ice });
  MAT.rock = toon('#ffffff', { map: T.rock }); MAT.rockTop = toon('#f0f4ff'); MAT.rockCap = toon('#ffffff', { map: T.snowCap });
  MAT.crystal = toon('#ffffff', { map: T.crystal }); MAT.crystalTop = toon('#9a6ad8'); MAT.crystalCap = toon('#ffffff', { map: T.crystalCap });
  MAT.sky = toon('#ffffff', { map: T.sky }); MAT.skyTop = toon('#e0c070'); MAT.skyCap = toon('#ffffff', { map: T.skyCap });
  MAT.pine = toon('#1e4a3a'); MAT.snowW = toon('#ffffff');
  MAT.cry = toon('#b080ff', { emissive: '#5a20a0', emissiveIntensity: 0.6 }); MAT.cryB = toon('#70e0ff', { emissive: '#1a6a90', emissiveIntensity: 0.6 });
  MAT.iceSpike = toon('#bdf0ff', { emissive: '#2a7aa0', emissiveIntensity: 0.35 });
}

// ---------------------------------------------------------------- mecânicas
function addZip(x0, y0, x1, y1) {
  beam(world, [x0, y0, 0.3], [x1, y1, 0.3], 0.045, MAT.rope);
  for (const [x, y] of [[x0, y0], [x1, y1]]) { part(world, GEO.cyl6, MAT.woodDark, [x, y - 6, -0.6], [0.16, 13, 0.16]); part(world, GEO.cyl, MAT.iron, [x, y, 0.3], [0.16, 0.3, 0.16], [Math.PI / 2, 0, 0]); }
  const handle = new THREE.Group(); handle.position.set(x0 + (x1 - x0) * 0.04, y0 + (y1 - y0) * 0.04, 0.35); world.add(handle);
  part(handle, GEO.box, MAT.iron, [0, 0, 0], [0.3, 0.2, 0.2]); part(handle, GEO.cyl6, MAT.wood, [0, -0.35, 0], [0.04, 0.6, 0.04]); part(handle, GEO.box, MAT.wood, [0, -0.65, 0], [0.5, 0.07, 0.07]);
  const z = { x0, y0, x1, y1, handle, resetT: 0 };
  ZIPS.push(z); return z;
}
function addCrystalPlat(x0, x1, y, period, offset) {
  const s = addSolid(x0, y - 0.5, x1, y, 'none'); s.temp = true;
  const g = new THREE.Group(); g.position.set((x0 + x1) / 2, y, 0); world.add(g);
  const w = x1 - x0;
  part(g, GEO.box, MAT.cry, [0, -0.25, 0], [w, 0.5, 2.6]);
  for (let i = 0; i < 4; i++) part(g, GEO.cone, i % 2 ? MAT.cryB : MAT.cry, [-w / 2 + 0.4 + i * (w - 0.8) / 3, -0.75, rr(-0.6, 0.6)], [0.25, 0.9, 0.25], [Math.PI, 0, rr(-0.2, 0.2)]);
  const gl = glowSprite((x0 + x1) / 2, y - 0.3, 1, '#b080ff', 4, 0.4);
  FX4.crystals.push({ s, g, gl, period, offset, x: (x0 + x1) / 2, y, wasOn: true });
}
function updateLevel4(dt) {
  const t = G.time, P = player;
  P.extVx = 0;
  // tirolesas: alça volta ao início
  for (const z of ZIPS) { if (z.resetT > 0) { z.resetT -= dt; if (z.resetT <= 0) z.handle.position.set(z.x0 + (z.x1 - z.x0) * 0.04, z.y0 + (z.y1 - z.y0) * 0.04, 0.35); } }
  // cristais que somem
  for (const c of FX4.crystals) {
    const k = ((t + c.offset) % c.period) / c.period;
    const on = k < 0.72, blink = k > 0.52 && k < 0.72;
    c.s.active = on; c.g.visible = on && !(blink && Math.floor(t * 14) % 2 === 0); c.gl.material.opacity = on ? 0.4 : 0;
    if (c.wasOn && !on && Math.abs(c.x - CAM.x) < 30) { for (let i = 0; i < 8; i++) spawnP({ tex: TX.shard, color: pick(['#c8a0ff', '#80e0ff', '#ffffff']), add: true, x: c.x + rand(-1.3, 1.3), y: c.y - 0.2, z: 0.6, vx: rand(-3, 3), vy: rand(-1, 3), grav: 10, size: 0.3, size2: 0.05, life: 0.6, vr: 8 }); tone({ f: 1400, f2: 2400, type: 'sine', dur: 0.2, vol: 0.06 }); }
    if (!c.wasOn && on && Math.abs(c.x - CAM.x) < 30) { glowFlash(c.x, c.y, 3, '#c8a0ff', 0.25); tone({ f: 900, f2: 1300, type: 'sine', dur: 0.15, vol: 0.05 }); }
    c.wasOn = on;
  }
  // pilares de gelo dos xamãs
  for (let i = FX4.pillars.length - 1; i >= 0; i--) {
    const pl = FX4.pillars[i]; pl.t += dt;
    if (pl.state === 'warn') {
      pl.mark.material.opacity = 0.4 + Math.sin(t * 30) * 0.3;
      if (pl.t > 0.55) {
        pl.state = 'up'; pl.t = 0; scene.remove(pl.mark); SFX.clang(); dust(pl.x, pl.y, 4, 0, 0.8);
        for (let k = 0; k < 6; k++) spawnP({ tex: TX.shard, color: '#e0f8ff', add: true, x: pl.x, y: pl.y + 0.3, z: 0.8, vx: rand(-4, 4), vy: rand(3, 8), grav: 18, size: 0.3, size2: 0.05, life: 0.5 });
        const zone = { x0: pl.x - 0.5, x1: pl.x + 0.5, y0: pl.y, y1: pl.y + 2.2 };
        if (!P.dead && rectHit(zone, bodyRect(P))) { if (P.hurt(15, pl.x)) { P.vy = 12; } }
        else { pl.s = addSolid(pl.x - 0.45, pl.y, pl.x + 0.45, pl.y + 2.2, 'none'); pl.s.temp = true; }
      }
    } else if (pl.state === 'up') {
      pl.g.scale.y = Math.min(1, pl.t / 0.12); pl.g.visible = true;
      if (pl.t > 3.2) { pl.state = 'gone'; pl.g.visible = false; if (pl.s) { pl.s.active = false; const j = solids.indexOf(pl.s); if (j >= 0) solids.splice(j, 1); } SFX.breakPot(); for (let k = 0; k < 8; k++) spawnP({ tex: TX.shard, color: '#bdf0ff', x: pl.x, y: pl.y + rand(0.3, 2), z: 0.7, vx: rand(-5, 5), vy: rand(1, 6), grav: 20, size: 0.35, size2: 0.15, life: 0.7, vr: 8 }); scene.remove(pl.g); FX4.pillars.splice(i, 1); }
    }
  }
  // estalactites de gelo e tempestade da fortaleza
  updateStal(dt); updateFrost(dt);
  if (CAM.x > 318) {
    FX4.storm -= dt;
    if (FX4.storm <= 0) { FX4.storm = rand(4, 9); screenFlash(0.18); setTimeout(() => screenFlash(0.1), 90); tone({ f: 60, f2: 30, type: 'sawtooth', dur: 1.4, vol: 0.12, lp: 300, rev: 0.6 }); noiseS({ dur: 1.6, vol: 0.2, type: 'lowpass', f: 400, f2: 80, rev: 0.6 }); }
  }
  for (let i = FX4.bolts.length - 1; i >= 0; i--) { const b = FX4.bolts[i]; b.t += dt; b.m.material.opacity = Math.max(0, 1 - b.t / 0.35); if (b.t > 0.35) { scene.remove(b.m); FX4.bolts.splice(i, 1); } }
}
function spawnIcePillar(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, 0); g.visible = false; scene.add(g);
  part(g, GEO.cone, MAT.iceSpike, [0, 1.1, 0], [0.55, 2.2, 0.55]); part(g, GEO.cone, MAT.iceSpike, [0.3, 0.6, 0.25], [0.3, 1.2, 0.3], [0, 0, -0.25]); part(g, GEO.cone, MAT.iceSpike, [-0.3, 0.5, -0.2], [0.28, 1.0, 0.28], [0, 0, 0.3]);
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.ring, color: '#80e8ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); mark.layers.set(LAYER_FX); mark.position.set(x, y + 0.08, 1); mark.scale.set(1.5, 0.5, 1); scene.add(mark);
  FX4.pillars.push({ x, y, g, mark, state: 'warn', t: 0, s: null });
}

// ---------------------------------------------------------------- inimigo novo: Xamã da Geada
// habilidade: PRISÃO DE GELO — faz brotar 3 pilares de gelo em volta do príncipe;
// os pilares viram paredes temporárias que bloqueiam o caminho. Quando você chega perto, ele some numa nevasca.
function buildShaman() {
  const rig = buildHumanoid({ skin: '#c89070', top: '#e8eef8', pants: '#5a6a8a', boots: '#3a3040', cloth: '#3a8ad0', wrap: '#e8eef8', bulk: 1.0 });
  const M = rig.M; const fur = M('#f4f6ff'), blue = M('#3a7ad0'), crys = M('#a0f0ff'); crys.emissive.set('#40c0ff');
  part(rig.head, GEO.sph, fur, [0, 0.05, -0.02], [0.17, 0.17, 0.17]);
  part(rig.head, GEO.cone, fur, [0, 0.2, -0.04], [0.14, 0.32, 0.14]);
  part(rig.head, GEO.cone, M('#e8e8f0'), [0, -0.12, 0.1], [0.08, 0.22, 0.06], [Math.PI, 0, 0]);
  part(rig.head, GEO.box, blue, [0, 0.03, 0.14], [0.17, 0.03, 0.02]);
  part(rig.spine, GEO.cone, fur, [0, 0.05, -0.05], [0.34, 1.0, 0.3]);
  part(rig.hips, GEO.cone, blue, [0, -0.4, 0], [0.3, 0.8, 0.27]);
  const staff = new THREE.Group(); rig.handR.add(staff); staff.rotation.x = -0.15;
  part(staff, GEO.cyl6, M('#6a4a30'), [0, 0.35, 0], [0.03, 1.6, 0.03]);
  part(staff, GEO.ico, crys, [0, 1.25, 0], [0.12, 0.2, 0.12]);
  for (let i = 0; i < 3; i++) part(staff, GEO.cone, crys, [Math.cos(i * 2.1) * 0.1, 1.1, Math.sin(i * 2.1) * 0.1], [0.04, 0.2, 0.04], [Math.sin(i * 2.1) * 0.4, 0, -Math.cos(i * 2.1) * 0.4]);
  rig.staffTip = staff;
  return rig;
}
ETYPES.xama = { hp: 40, w: 0.75, h: 1.9, speed: 3.0, scale: 1.0, coins: 20, dmg: 12, sight: 14, build: buildShaman };
class FrostShaman extends Enemy {
  constructor(x, y, o = {}) {
    super('xama', x, y, o); this.blinkCd = 0;
    this.poseHook = (P, s) => {
      if (s === 'cast') { Object.assign(P, { shR: [-2.9, 0, -0.3], elR: -0.2, shL: [-2.6, 0, 0.5], elL: -0.3, spine: [-0.25, 0, 0], neck: [-0.3, 0, 0] }); return true; }
      if (s === 'recover') { Object.assign(P, { shR: [-1.2, 0, -0.3], elR: -0.4, spine: [0.3, 0, 0] }); return true; }
      return false;
    };
  }
  aiMelee(dt, P, dx, adx, dy, dirP, sees) {
    this.blinkCd -= dt;
    switch (this.state) {
      case 'patrol': this.vx = approach(this.vx, 0, 20 * dt); if (sees || this.alerted) { this.alerted = true; this.setState('chase'); starText(this.x, this.y + 2.3); } break;
      case 'chase':
        this.face(dirP);
        if (adx < 2.6 && this.blinkCd <= 0) { this.blink(P); break; }
        if (adx < 5 && hasGround(this.x - dirP * 0.9, this.y)) this.vx = approach(this.vx, -dirP * this.cfg.speed, 20 * dt);
        else if (adx > 10 && hasGround(this.x + dirP * 0.9, this.y)) this.vx = approach(this.vx, dirP * this.cfg.speed, 20 * dt);
        else this.vx = approach(this.vx, 0, 25 * dt);
        if (this.cd <= 0 && adx < 11 && Math.abs(dy) < 3 && !P.dead) { this.setState('cast'); this.vx = 0; }
        break;
      case 'cast': {
        this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; this.face(dirP);
        this.rig.staffTip.localToWorld(_v2.set(0, 1.25, 0));
        if (Math.random() < 0.6) spawnP({ tex: TX.star, color: '#a0f0ff', add: true, x: _v2.x + rand(-0.3, 0.3), y: _v2.y + rand(-0.3, 0.3), z: 1, size: 0.25, size2: 0.05, life: 0.3, vr: 6 });
        if (this.st > 0.7) {
          SFX.special(); ringFX(_v2.x, _v2.y, 3, '#a0f0ff', 0.3);
          for (const off of [0, -1.5, 1.5]) { const tx = P.x + off; let gy = null; for (const s of solids) if (s.active && !s.temp && tx > s.x0 + 0.2 && tx < s.x1 - 0.2 && s.y1 <= P.y + 0.6 && s.y1 > P.y - 3 && (gy === null || s.y1 > gy)) gy = s.y1; if (gy !== null) spawnIcePillar(tx, gy); }
          this.setState('recover');
        }
        break;
      }
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.9) { this.setState('chase'); this.cd = rand(2.4, 3.4); } break;
      case 'hurt': this.vx = approach(this.vx, 0, 25 * dt); if (this.st > 0.3) { if (this.blinkCd <= 0 && Math.random() < 0.6) this.blink(P); else this.setState('chase'); } break;
      case 'knock': if (this.onGround && this.st > 0.12) { this.vx = approach(this.vx, 0, 30 * dt); if (Math.abs(this.vx) < 1) { this.setState('stun'); this.stunT = 0.6; } } break;
      case 'stun': this.vx = approach(this.vx, 0, 20 * dt); if (this.stunT <= 0) this.setState('chase'); break;
    }
  }
  blink(P) {
    const dir = Math.sign(this.x - P.x) || 1;
    for (const d of [6.5, 5, 3.5, -5]) { const nx = this.x + dir * d; if (hasGround(nx, this.y) && !insideSolid(nx, this.y + 1)) { this.burst(); this.x = nx; this.vx = 0; this.burst(); break; } }
    this.blinkCd = 4; this.setState('chase'); this.cd = Math.min(this.cd, 0.6);
  }
  burst() { for (let i = 0; i < 14; i++) spawnP({ tex: TX.puff, color: '#f0f8ff', x: this.x + rand(-0.5, 0.5), y: this.y + rand(0.2, 2), z: rand(0, 1), vx: rand(-3, 3), vy: rand(0, 3), drag: 3, size: rand(0.3, 0.6), size2: 0.05, life: 0.5, rot: rand(0, 6) }); tone({ f: 1800, f2: 600, type: 'sine', dur: 0.25, vol: 0.08 }); }
}
const _makeEnemy3 = makeEnemy;
makeEnemy = function (type, x, y, o) { return type === 'xama' ? new FrostShaman(x, y, o) : _makeEnemy3(type, x, y, o); };

// ---------------------------------------------------------------- chefe: Shahbaz, a Ave da Tempestade
function featherGeo() { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.35, 0.6, 0.12, 2.2); s.lineTo(0, 2.4); s.lineTo(-0.12, 2.2); s.quadraticCurveTo(-0.35, 0.6, 0, 0); return new THREE.ShapeGeometry(s, 6); }
const _featherG = featherGeo();
function buildStormHerald() {
  const rig = buildHumanoid({ skin: '#c89070', top: '#3a4a8a', pants: '#2a3060', boots: '#1a1e3a', cloth: '#e8c050', wrap: '#e8c050', bulk: 1.3 });
  const M = rig.M; const silver = M('#c8d4e8'), gold = M('#f0c050'), blue = M('#2a3a8a'), white = M('#f4f8ff'), teal = M('#3ad0c8');
  const eye = M('#ffffff'); eye.emissive.set('#a0f0ff');
  // elmo alado com crista
  part(rig.head, GEO.sph, silver, [0, 0.05, -0.01], [0.165, 0.15, 0.17]);
  part(rig.head, GEO.box, silver, [0, -0.02, 0.13], [0.2, 0.06, 0.04]);
  part(rig.head, GEO.box, eye, [0, 0.02, 0.15], [0.16, 0.022, 0.01]);
  for (let i = 0; i < 5; i++) part(rig.head, GEO.cone, i % 2 ? gold : M('#d8302a'), [0, 0.16 + i * 0.02, -0.05 - i * 0.05], [0.04, 0.26, 0.04], [-0.5 - i * 0.18, 0, 0]);
  for (const sx of [-1, 1]) { const hw = new THREE.Group(); hw.position.set(sx * 0.16, 0.08, -0.02); rig.head.add(hw); for (let i = 0; i < 3; i++) part(hw, GEO.box, white, [sx * 0.03, 0.05 + i * 0.03, -0.05 - i * 0.03], [0.03, 0.2 - i * 0.04, 0.06], [-0.5, 0, sx * -0.4]); }
  // peitoral, ombreiras, saiote de placas
  part(rig.spine, GEO.box, silver, [0, 0.31, 0.12], [0.36, 0.3, 0.06]);
  part(rig.spine, GEO.box, gold, [0, 0.31, 0.155], [0.06, 0.28, 0.02]);
  const gem = part(rig.spine, GEO.ico, M('#80f0ff'), [0, 0.4, 0.16], [0.05, 0.05, 0.03]); gem.material.emissive.set('#40c0e0');
  for (const sh of [rig.shL, rig.shR]) { part(sh, GEO.sph, silver, [0, 0.05, 0], [0.13, 0.09, 0.13]); part(sh, GEO.box, gold, [0, 0.0, 0], [0.18, 0.03, 0.18]); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; part(rig.hips, GEO.box, i % 2 ? blue : silver, [Math.sin(a) * 0.16, -0.18, Math.cos(a) * 0.13], [0.11, 0.3, 0.03], [0.15 * Math.cos(a), a, 0]); }
  for (const el of [rig.elL, rig.elR]) part(el, GEO.cyl, silver, [0, -0.13, 0], [0.065, 0.16, 0.065]);
  for (const kn of [rig.knL, rig.knR]) part(kn, GEO.box, silver, [0, -0.17, 0.07], [0.11, 0.24, 0.04]);
  // capa curta
  part(rig.spine, GEO.cone, M('#5a2a8a'), [0, 0.2, -0.14], [0.3, 0.8, 0.08], [0.15, 0, 0]);
  // lança dourada
  const sp = new THREE.Group(); rig.handR.add(sp); sp.rotation.x = -1.5;
  part(sp, GEO.cyl6, M('#3a2a1a'), [0, 0.2, 0], [0.03, 2.4, 0.03]);
  part(sp, GEO.cone, gold, [0, 1.6, 0], [0.07, 0.42, 0.03]);
  part(sp, GEO.box, gold, [0, 1.36, 0], [0.18, 0.04, 0.05]);
  part(sp, GEO.cone, gold, [0, -1.05, 0], [0.04, 0.16, 0.04], [Math.PI, 0, 0]);
  rig.spear = sp;
  // asas nas costas (abrem no plano da tela)
  const wings = [];
  for (const sx of [1, -1]) {
    const far = sx < 0;
    const W = new THREE.Group(); W.position.set(sx * 0.1, 0.42, -0.16); W.rotation.y = Math.PI / 2; W.scale.setScalar(1.25); rig.spine.add(W);
    const cA = far ? M('#7a88b8') : white, cB = far ? M('#2a3a7a') : M('#3a5ad0'), cC = far ? M('#8a6a2a') : gold;
    for (const m of [cA, cB, cC]) m.side = THREE.DoubleSide;
    part(W, capsule(0.035, 0.7), far ? M('#7a88b8') : white, [0, 0.45, 0]);
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(_featherG, i % 2 ? cA : cB); f.position.set(0, 0.15 + i * 0.16, sx * 0.01); f.rotation.z = -(1.0 + i * 0.07); f.scale.set(0.8, 0.42 + i * 0.05, 1); f.castShadow = true; W.add(f); }
    const tip = new THREE.Group(); tip.position.set(0, 1.0, 0); W.add(tip);
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(_featherG, i === 0 || i === 7 ? cC : i % 2 ? cA : cB); f.position.z = sx * 0.012; f.rotation.z = -(0.15 + i * 0.16); f.scale.set(0.85, 0.72 - i * 0.02, 1); f.castShadow = true; tip.add(f); }
    wings.push({ W, tip, far });
  }
  rig.wings = wings; rig.eye = eye;
  return rig;
}
const WING = 7.5; // margem para as asas nunca entrarem nas paredes da arena
class Shahbaz {
  constructor(x, y, arena) {
    Object.assign(this, { x, y: y + 6.2, vx: 0, vy: 0, w: 1.4, h: 3.7, facing: -1, maxHp: 1050, hp: 1050, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: false, remove: false, isBoss: true, arena, floorY: y, flap: 0, flapSp: 6 });
    this.rig = buildStormHerald(); this.scale = 2.05; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale }; this.introDy = 2.2; this.introZ = 24;
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  face(d) { this.facing = d; }
  damage(dmg, dir, o = {}) {
    if (this.dead || ['dormant', 'intro', 'roar'].includes(this.state)) return false;
    if (this.state === 'grounded') { dmg = Math.round(dmg * 1.6); if (Math.random() < 0.3) popText(this.x, this.y + 3.6, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08; STATS.bossDmg += dmg;
    popText(this.x + rand(-0.5, 0.5), this.y + 2.6 + rand(0, 0.8), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.5, this.y + rand(1.2, 3), dir, o.heavy ? 1.3 : 1, ['#4a6aff', '#a0c0ff', '#1a2a8a', '#ffffff']);
    for (let i = 0; i < 3; i++) spawnP({ tex: TX.shard, color: pick(['#2a3a8a', '#3ad0c8', '#f0c050']), x: this.x - this.facing * 0.5, y: this.y + 3, z: 1, vx: rand(-4, 4), vy: rand(1, 5), grav: 6, drag: 2, size: 0.5, size2: 0.3, life: 1.2, vr: rand(-6, 6) });
    SFX.enemyHurt();
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 2; this.vy = 4;
    slowmo(1.6, 0.2); screenFlash(0.6); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1, 1), this.y + rand(0, 2), 2);
    for (const e of ENEMIES) if (e.summon && !e.dead) e.die(1);
    onBossKilled(this);
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  screech() { tone({ f: 220, f2: 140, type: 'sawtooth', dur: 0.7, vol: 0.2, lp: 1200, rev: 0.6 }); noiseS({ dur: 0.6, vol: 0.2, f: 600, f2: 1800, q: 0.8, rev: 0.4 }); }
  pick() {
    const r = Math.random(); let a = r < 0.27 ? 'volley' : r < 0.5 ? 'dive' : r < 0.82 ? 'frost' : this.phase === 2 ? 'storm' : 'gale';
    if (a === this.last) { this.streak++; if (this.streak >= 2) a = a === 'dive' ? 'volley' : 'dive'; } else this.streak = 0;
    this.last = a; return a;
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0;
    const sp = this.phase === 2 ? 1.3 : 1, dirP = Math.sign(P.x - this.x) || 1;
    const low = Math.sin(G.time * 0.75) > 0.35; this.low = low;
    const hoverY = this.floorY + (low ? 1.6 : 5.0) + Math.sin(G.time * 2) * 0.35;
    this.flapSp = 7;
    switch (this.state) {
      case 'dormant': this.y = this.floorY + 6.2 + Math.sin(G.time * 2) * 0.3; break;
      case 'intro': this.face(dirP); this.tY = this.floorY + 6.2; this.flapSp = 10; if (!this.did) { this.did = true; this.screech(); } break;
      case 'idle': this.setState('hover'); break;
      case 'hover': {
        const tx = clamp(P.x - dirP * 5, this.arena[0] + WING, this.arena[1] - WING);
        this.tX = tx; this.tY = hoverY; this.face(dirP);
        if (this.st > (this.phase === 2 ? 0.9 : 1.4) && !P.dead) { const a = this.pick(); this.setState(a + 'W'); }
        break;
      }
      case 'volleyW': this.face(dirP); this.tY = hoverY; this.telegraph = 1; this.flapSp = 12; if (this.st > 0.6 / sp) this.setState('volley'); break;
      case 'volley':
        if (!this.did) { this.did = true; SFX.swing(0.6); const n = this.phase === 2 ? 7 : 5; const ox = this.x + this.facing * 0.8, oy = this.y + 2.8; const base = Math.atan2(P.y + 1 - oy, P.x - ox); for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.16; spawnFeather(ox, oy, Math.cos(a) * 15, Math.sin(a) * 15); } }
        if (this.st > 0.5) { if (this.phase === 2 && !this.again) { this.again = true; this.setState('volleyW'); } else { this.again = false; this.setState('hover'); } }
        break;
      case 'diveW': this.face(dirP); this.tY = this.floorY + 9; this.tX = clamp(P.x - dirP * 8, this.arena[0] + WING, this.arena[1] - WING); this.telegraph = 1; this.flapSp = 14; if (!this.did) { this.did = true; this.screech(); } if (this.st > 0.85 / sp) { this.setState('dive'); this.tx = P.x; this.dir = Math.sign(P.x - this.x) || this.facing; this.face(this.dir); SFX.dash(); } break;
      case 'dive': {
        this.flapSp = 2; const k = this.st;
        this.vx = this.dir * 20 * sp; this.vy = this.y > this.floorY + 0.4 ? -22 : 0; moveBody(this, dt);
        if (Math.random() < 0.8) spawnP({ tex: TX.streak, color: '#c8e0ff', add: true, x: this.x - this.dir * 1.5, y: this.y + 1, z: 0.5, size: 0.4, size2: 0.1, sx: -this.dir * 5, life: 0.25 });
        this.hitP(P, { x0: this.x - 1.6, x1: this.x + 1.6, y0: this.y, y1: this.y + 3.2 }, 22);
        const edge = this.dir > 0 ? this.arena[1] - WING : this.arena[0] + WING;
        if (this.hitWall && !this.onGround) { this.setState('hover'); break; }
        if ((this.dir > 0 && this.x >= edge) || (this.dir < 0 && this.x <= edge) || k > 2) { this.x = clamp(this.x, this.arena[0] + WING, this.arena[1] - WING); this.vx = this.vy = 0; this.setState('hover'); this.screech(); dust(this.x, this.floorY, 6, -this.dir, 1.4); }
        break;
      }
      case 'grounded': {
        this.flapSp = 1.5; this.vx = this.vy = 0; this.face(dirP);
        if (Math.random() < dt * 4) starText(this.x, this.y + 3.2);
        if (this.st > 0.9 && Math.abs(P.x - this.x) < 3 && !this.pecked) { this.pecked = true; SFX.swing(0.7); slashArc('boss', this, this.facing, 1.4, '#a0c0ff', '#ffffff', 0.8); this.hitP(P, this.facing > 0 ? { x0: this.x, x1: this.x + 3.4, y0: this.y, y1: this.y + 2.6 } : { x0: this.x - 3.4, x1: this.x, y0: this.y, y1: this.y + 2.6 }, 16); }
        if (this.st > 2.3 / sp) { this.pecked = false; this.setState('hover'); this.screech(); dust(this.x, this.floorY, 8, 0, 1.5); }
        break;
      }
      case 'galeW': this.face(dirP); this.tY = hoverY; this.telegraph = 1; if (this.st > 0.5) this.setState('gale'); break;
      case 'gale':
        this.flapSp = 22; this.tY = hoverY;
        if (!P.dead) P.extVx = this.facing * 9;
        if (Math.random() < 0.9) spawnP({ tex: TX.streak, color: '#e0f0ff', add: true, alpha: 0.7, x: this.x + this.facing * rand(1, 4), y: this.floorY + rand(0.2, 4), z: rand(-1, 2), vx: this.facing * rand(20, 28), size: 0.2, size2: 0.1, sx: this.facing * 8, life: 0.8 });
        if (this.st > 0.2 && !this.did) { this.did = true; noiseS({ dur: 2.2, vol: 0.25, type: 'bandpass', f: 500, f2: 900, q: 0.6 }); for (let i = 0; i < 2; i++) spawnTornado(this.x + this.facing * 2, this.floorY, this.facing, i * 0.7); }
        if (this.st > 2.2) this.setState('hover');
        break;
      case 'stormW': this.face(dirP); this.tY = this.floorY + 8; this.telegraph = 1; this.flapSp = 16; if (this.st > 0.4) this.setState('storm'); break;
      case 'storm':
        if (!this.did) { this.did = true; this.screech(); for (let i = 0; i < 5; i++) { const lx = i === 0 ? P.x : rand(this.arena[0] + WING, this.arena[1] - WING); spawnLightning(lx, this.floorY, 0.8 + i * 0.25); } }
        if (this.st > 2.2) this.setState('hover');
        break;
      case 'frostW': this.face(dirP); this.tX = clamp(P.x, this.arena[0] + WING, this.arena[1] - WING); this.tY = this.floorY + 6.5; this.telegraph = 1; this.flapSp = 16;
        if (Math.random() < 0.8) spawnP({ tex: TX.star, color: '#a0f0ff', add: true, x: this.x + rand(-0.8, 0.8), y: this.y + rand(1, 3.5), z: 1, size: 0.3, size2: 0.05, life: 0.4, vr: 6 });
        if (!this.did) { this.did = true; this.screech(); tone({ f: 900, f2: 1800, type: 'sine', dur: 0.8, vol: 0.08, rev: 0.8 }); }
        if (this.st > 0.85 / sp) { this.setState('frost'); this.vx = 0; } break;
      case 'frost':
        this.vx = 0; this.vy = -28; moveBody(this, dt);
        if (Math.random() < 0.9) spawnP({ tex: TX.streak, color: '#c8f4ff', add: true, x: this.x + rand(-0.5, 0.5), y: this.y + 3, z: 0.6, vy: 10, size: 0.3, size2: 0.05, sx: 0.4, rot: Math.PI / 2, life: 0.25 });
        if (this.onGround || this.st > 1.2) {
          this.vy = 0; SFX.shock(); SFX.clang(); shake(0.9); hitstop(0.06); ringFX(this.x, this.y + 0.3, 12, '#a0f0ff', 0.5); glowFlash(this.x, this.y + 0.5, 8, '#c8f8ff', 0.35);
          this.hitP(P, { x0: this.x - 2.8, x1: this.x + 2.8, y0: this.y - 0.2, y1: this.y + 2.2 }, 20);
          freezeFloor(this, this.phase === 2 ? 8 : 6);
          this.setState('grounded'); popText(this.x, this.y + 4, 'TONTO!', 'word');
        }
        break;
      case 'roar': this.flapSp = 18; if (!this.did) { this.did = true; this.screech(); SFX.roar(); shake(1); ringFX(this.x, this.y + 1, 18, '#a0c8ff', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 3.5, 'FÚRIA!', 'word'); for (const dx of [-6, 6]) { const ex = clamp(this.x + dx, this.arena[0] + WING, this.arena[1] - WING); const e = makeEnemy('xama', ex, this.floorY, { spawnFx: true, patrol: this.arena }); e.alerted = true; e.state = 'chase'; e.summon = true; } } if (this.st > 1.6) this.setState('hover'); break;
      case 'dead': this.deadT += dt; this.flapSp = 0; this.vy = Math.max(this.vy - 30 * dt, -20); moveBody(this, dt); if (this.onGround) this.vx = damp(this.vx, 0, 6, dt); if (this.deadT > 1.6 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 5; i++) deathInk(this.x + rand(-1.5, 1.5), this.y + rand(0, 2), 2); for (let i = 0; i < 30; i++) spawnP({ tex: TX.shard, color: pick(['#2a3a8a', '#3ad0c8', '#f0c050', '#ffffff']), x: this.x + rand(-1.5, 1.5), y: this.y + rand(0, 2), z: 1, vx: rand(-6, 6), vy: rand(2, 9), grav: 5, drag: 1.5, size: 0.6, size2: 0.3, life: 2.2, vr: rand(-6, 6) }); shake(0.8); SFX.impact(); } break;
    }
    // voo com colisão: nunca atravessa plataformas nem paredes
    if (!['dormant', 'dive', 'dead', 'grounded', 'frost'].includes(this.state)) {
      let tx = this.tX !== undefined ? this.tX : this.x, ty = this.tY !== undefined ? this.tY : this.y;
      tx = clamp(tx, this.arena[0] + WING, this.arena[1] - WING);
      for (let k = 0; k < 4; k++) for (const so of solids) if (so.active && tx + this.w / 2 + 0.3 > so.x0 && tx - this.w / 2 - 0.3 < so.x1 && ty + this.h + 0.2 > so.y0 && ty - 0.2 < so.y1) ty = so.y1 + 0.25;
      this.vx = clamp((tx - this.x) * 2.0, -9, 9); this.vy = clamp((ty - this.y) * 3.2, -10, 10);
      moveBody(this, dt);
      if (this.bonk || (this.hitWall && Math.abs(this.vy) < 0.5)) this.y += 2.5 * dt;
    }
    this.tX = this.tY = undefined;
    this.x = clamp(this.x, this.arena[0] + WING, this.arena[1] - WING);
    this.animate(dt);
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 14; const s = this.state;
    this.flap += dt * this.flapSp;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, s === 'dive' ? -1.15 : s === 'dead' ? 1.3 : 0, s === 'dive' ? 12 : 6, dt);
    const hang = { hipL: [-0.5 + Math.sin(this.flap * 0.5) * 0.1, 0, 0.1], knL: 0.9, hipR: [-0.15, 0, -0.1], knR: 0.6 };
    if (s === 'dead') { Poses.dead(P); rate = 5; }
    else if (s === 'grounded') { Poses.stun(P, G.time); Object.assign(P, { hy: -0.45, hipL: [-1.3, 0, 0.2], knL: 1.6, hipR: [0.4, 0, -0.1], knR: 1.7, shR: [-0.6, 0, -0.3], elR: -0.5 }); if (this.pecked) Object.assign(P, { shR: [-1.55, 0, -0.1], elR: 0, spine: [0.5, 0.5, 0] }); rate = 16; }
    else if (s === 'dive') { Object.assign(P, hang, { shR: [-1.6, 0, -0.1], elR: 0, shL: [0.6, 0, 0.5], elL: -0.3, hipL: [0.2, 0, 0.05], knL: 0.2, hipR: [0.3, 0, -0.05], knR: 0.3 }); rate = 24; }
    else if (s === 'volleyW' || s === 'volley' || s === 'roar' || s === 'intro') { Object.assign(P, hang, { shL: [-2.2, 0, 1.0], elL: -0.2, shR: [-2.2, 0, -1.0], elR: -0.2, spine: [-0.3, 0, 0], neck: [-0.3, 0, 0] }); }
    else if (s === 'stormW' || s === 'storm') { Object.assign(P, hang, { shR: [-3.1, 0, -0.1], elR: 0, shL: [-0.6, 0, 0.8], spine: [-0.2, 0, 0], neck: [-0.4, 0, 0] }); }
    else if (s === 'galeW' || s === 'gale') { Object.assign(P, hang, { shL: [-1.5, 0, 0.3], elL: 0, shR: [-1.5, 0, -0.3], elR: 0, spine: [0.2, 0, 0] }); }
    else if (s === 'frostW') { Object.assign(P, { shL: [-3.0, 0, 0.3], elL: -0.3, shR: [-3.0, 0, -0.3], elR: -0.3, hipL: [-1.1, 0, 0.1], knL: 1.6, hipR: [-0.9, 0, -0.1], knR: 1.6, spine: [-0.2, 0, 0] }); }
    else if (s === 'frost') { Object.assign(P, { shL: [-2.6, 0, 0.2], elL: 0, shR: [-2.6, 0, -0.2], elR: 0, hipL: [-0.4, 0, 0.1], knL: 0.5, hipR: [-0.2, 0, -0.1], knR: 0.4, spine: [0.3, 0, 0] }); rate = 30; }
    else if (s === 'diveW') { Object.assign(P, hang, { shR: [-2.9, 0, -0.3], elR: -0.5, spine: [-0.25, 0, 0], hipL: [-1.0, 0, 0.1], knL: 1.6, hipR: [-0.8, 0, -0.1], knR: 1.5 }); }
    else { Object.assign(P, hang, { shR: [-0.9, 0, -0.3], elR: -0.7, shL: [-0.2, 0, 0.5], elL: -0.5, spine: [0.12, 0, 0], hy: Math.sin(G.time * 2) * 0.02 }); }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    const fold = s === 'grounded' || s === 'dead' ? 1 : 0, sweep = s === 'dive' || s === 'frost' ? 1 : 0;
    for (const Wg of rig.wings) {
      const ph = Wg.far ? 0.35 : 0;
      const target = fold ? -0.85 : sweep ? -0.95 : -0.4 + Math.sin(this.flap + ph) * 0.6;
      Wg.W.rotation.z = fold || sweep ? damp(Wg.W.rotation.z, target, 10, dt) : target;
      Wg.tip.rotation.z = fold ? -0.5 : Math.sin(this.flap - 0.9 + ph) * 0.45;
    }
    this.sx = damp(this.sx, this.facing, 10, dt);
    rig.root.scale.set(this.sx * this.scale, this.scale, this.scale);
    rig.root.position.set(this.x, this.y, 0);
    if (s === 'grounded') groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.2 + Math.sin(G.time * 36) * 0.12 : 0, rg = this.phase === 2 ? 0.15 + Math.sin(G.time * 5) * 0.08 : 0;
    for (const m of rig.mats) if (m !== rig.eye) m.emissive.setRGB(fl + tg * 0.5, fl + tg * 0.6 + rg * 0.4, fl + tg + rg);
    if (s !== 'grounded' && s !== 'dead' && Math.random() < dt * 8) spawnP({ tex: TX.shard, color: '#ffffff', x: this.x - this.facing * 0.6, y: this.y + rand(1.5, 3.5), z: 0.3, vx: rand(-1, 1), vy: rand(-1.5, -0.5), drag: 1, size: 0.25, size2: 0.15, life: 1.4, vr: rand(-4, 4) });
    if (this.phase === 2 && !this.dead && Math.random() < dt * 10) spawnP({ tex: TX.dot, color: '#c8e8ff', add: true, x: this.x + rand(-1, 1), y: this.y + rand(0.5, 3.5), z: 0.9, vy: rand(-1, 1), vx: rand(-1, 1), size: 0.15, size2: 0.02, life: 0.5, stretch: 0.05 });
  }
}
// ---------------------------------------------------------------- chão congelado (poder do Azarakhsh)
const iceSheetTex = canvasTex(256, 256, (g, W, H) => {
  const rnd = mulberry(404); g.fillStyle = '#bff2ff'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.4})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 8 + rnd() * 30, 3 + rnd() * 8, rnd() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(40,120,170,0.7)'; for (let i = 0; i < 14; i++) { const x = rnd() * W, y = rnd() * H; inkStroke(g, [[x, y], [x + (rnd() - 0.5) * 60, y + (rnd() - 0.5) * 40], [x + (rnd() - 0.5) * 100, y + (rnd() - 0.5) * 60]], 2, rnd); }
});
iceSheetTex.repeat.set(1, 1);
function freezeFloor(boss, dur) {
  const floor = solids.find((q) => q.active && boss.x > q.x0 && boss.x < q.x1 && Math.abs(q.y1 - boss.y) < 0.2) || solids.find((q) => q.active && boss.x > q.x0 && boss.x < q.x1 && Math.abs(q.y1 - boss.floorY) < 0.2);
  if (!floor) return;
  let F = FX4.frost;
  if (!F) {
    const mat = new THREE.MeshBasicMaterial({ map: iceSheetTex, transparent: true, opacity: 0.9, depthWrite: false });
    const top = new THREE.Mesh(GEO.plane, mat); top.rotation.x = -Math.PI / 2; top.layers.set(LAYER_FX); top.renderOrder = 2; scene.add(top);
    const frontMat = new THREE.MeshBasicMaterial({ color: '#d8f8ff', transparent: true, opacity: 0.7, depthWrite: false });
    const front = new THREE.Mesh(GEO.plane, frontMat); front.layers.set(LAYER_FX); scene.add(front);
    const spikes = new THREE.Group(); scene.add(spikes);
    for (let i = 0; i < 40; i++) part(spikes, GEO.cone, MAT.iceSpike, [rand(-0.5, 0.5), 0, rand(-2.2, 2.2)], [0.12, 1, 0.12], [rand(-0.3, 0.3), 0, rand(-0.3, 0.3)]).userData.h = rand(0.3, 1.1);
    F = FX4.frost = { top, front, spikes, mat, frontMat };
  }
  Object.assign(F, { floor, cx: boss.x, y: floor.y1, t: 0, dur, x0: boss.arena[0], x1: boss.arena[1], on: true });
  floor.ice = true; F.top.visible = F.front.visible = F.spikes.visible = true;
  for (let i = 0; i < 26; i++) spawnP({ tex: TX.shard, color: pick(['#ffffff', '#bff2ff', '#80d8ff']), add: true, x: boss.x + rand(-1, 1), y: floor.y1 + 0.3, z: rand(-1, 1.5), vx: rand(-12, 12), vy: rand(1, 6), grav: 14, drag: 1, size: rand(0.25, 0.5), size2: 0.05, life: rand(0.5, 0.9), vr: rand(-8, 8) });
  toast('CHÃO CONGELADO!', 1.2);
}
function updateFrost(dt) {
  const F = FX4.frost; if (!F || !F.on) return;
  F.t += dt;
  const grow = sstep(0, 0.55, F.t), fade = 1 - sstep(F.dur - 0.8, F.dur, F.t);
  const half = (F.x1 - F.x0) * grow;
  const a = Math.max(F.x0, F.cx - half), b = Math.min(F.x1, F.cx + half), w = Math.max(0.01, b - a), cx = (a + b) / 2;
  F.top.position.set(cx, F.y + 0.035, 0); F.top.scale.set(w, 5.3, 1); F.mat.map.repeat.set(w / 6, 1);
  F.front.position.set(cx, F.y - 0.25, 2.66); F.front.scale.set(w, 0.55, 1);
  F.mat.opacity = 0.9 * fade; F.frontMat.opacity = 0.7 * fade;
  F.spikes.children.forEach((c, i) => { const px = F.x0 + (i / F.spikes.children.length) * (F.x1 - F.x0) + 0.6; const inside = px > a && px < b; c.position.x = px - cx; c.scale.y = inside ? c.userData.h * fade * grow : 0.001; c.position.y = c.scale.y / 2 * 0; });
  F.spikes.position.set(cx, F.y, 0); F.spikes.children.forEach((c) => { c.position.y = c.scale.y * 0.5; });
  if (Math.random() < dt * 25 * fade) spawnP({ tex: TX.dot, color: '#e8fbff', add: true, x: rand(a, b), y: F.y + 0.1, z: rand(-2, 2.5), vy: rand(0.5, 1.5), size: 0.15, size2: 0.02, life: 0.8 });
  if (F.t >= F.dur) { F.on = false; F.floor.ice = false; F.top.visible = F.front.visible = F.spikes.visible = false; SFX.breakPot(); }
}
function spawnFeather(x, y, vx, vy) {
  const g = new THREE.Group(); scene.add(g);
  const f = new THREE.Mesh(_featherG, toonC('#3ad0c8', { side: THREE.DoubleSide, emissive: '#0a4a50' })); f.rotation.z = -Math.PI / 2; f.scale.setScalar(0.45); f.position.x = 0.5; g.add(f);
  PROJ.push({ kind: 'feather', x, y, vx, vy, w: 0.6, h: 0.3, life: 2.5, m: g, update: (p, dt) => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.5); p.m.rotation.z = Math.atan2(p.vy, p.vx);
    if (Math.random() < 0.4) spawnP({ tex: TX.dot, color: '#a0f0ff', add: true, x: p.x, y: p.y, z: 0.5, size: 0.12, size2: 0.02, life: 0.25 });
    if (!player.dead && rectHit({ x0: p.x - 0.3, x1: p.x + 0.3, y0: p.y - 0.2, y1: p.y + 0.2 }, bodyRect(player))) { if (player.hurt(12, p.x - p.vx)) return false; }
    if (insideSolid(p.x, p.y)) { sparks(p.x, p.y, -Math.sign(p.vx), 4, '#a0f0ff'); return false; }
    return true;
  } });
}
function spawnTornado(x, floorY, dir, delay) {
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  for (let i = 0; i < 6; i++) part(g, GEO.tie, toonC('#e0f0ff', { transparent: true, opacity: 0.6 }), [0, 0.35 + i * 0.45, 0], [0.4 + i * 0.16, 0.4 + i * 0.16, 0.4 + i * 0.16], [Math.PI / 2, 0, 0]);
  PROJ.push({ kind: 'tornado', x, y: floorY, vx: dir * 6.5, vy: 0, w: 1.2, h: 3, life: 6, m: g, delay, floorY, update: (p, dt) => {
    p.delay -= dt; if (p.delay > 0) return true; p.m.visible = true;
    p.x += p.vx * dt; p.m.position.set(p.x, p.floorY, 0.4); p.m.rotation.y += dt * 12; p.m.children.forEach((c, i) => { c.position.x = Math.sin(G.time * 8 + i) * 0.1 * i; });
    if (Math.random() < 0.5) dust(p.x, p.floorY, 1, 0, 0.7);
    if (!player.dead && rectHit({ x0: p.x - 0.6, x1: p.x + 0.6, y0: p.floorY, y1: p.floorY + 3 }, bodyRect(player))) { if (player.hurt(10, p.x)) { player.vy = 14; } }
    if (insideSolid(p.x + Math.sign(p.vx) * 0.8, p.floorY + 1) || !hasGround(p.x, p.floorY)) { dust(p.x, p.floorY, 6); return false; }
    return true;
  } });
}
function spawnLightning(x, floorY, delay) {
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.ring, color: '#ffe060', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); mark.layers.set(LAYER_FX); mark.position.set(x, floorY + 0.08, 1); mark.scale.set(2, 0.7, 1); scene.add(mark);
  PROJ.push({ kind: 'bolt', x, y: floorY, vx: 0, vy: 0, w: 1, h: 1, life: 4, m: new THREE.Group(), delay, mark, update: (p, dt) => {
    p.delay -= dt; p.mark.material.opacity = 0.4 + Math.sin(G.time * 30) * 0.35;
    if (p.delay > 0) return true;
    scene.remove(p.mark);
    const bolt = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ color: '#fff8c0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); bolt.layers.set(LAYER_FX); bolt.scale.set(0.9, 30, 1); bolt.position.set(p.x, floorY + 15, 1.2); scene.add(bolt); FX4.bolts.push({ m: bolt, t: 0 });
    glowFlash(p.x, floorY + 1, 6, '#fff0a0', 0.3); screenFlash(0.25); SFX.shock(); dust(p.x, floorY, 6, 0, 1.2);
    if (!player.dead && Math.abs(player.x - p.x) < 1.0) player.hurt(20, p.x);
    for (const e of ENEMIES) if (!e.dead && Math.abs(e.x - p.x) < 1.0) e.damage(30, 1, { pierce: true });
    return false;
  } });
}

// ---------------------------------------------------------------- construção
function buildLevel4() {
  initMaterials(); initMaterials2(); initMaterials3(); initMaterials4();
  // A — Encosta Nevada
  addSolid(-40, -22, -12, 30, 'snow');
  addSolid(-12, -22, 18, 2, 'snow');
  const i1 = addSolid(18, -22, 40, 2, 'ice'); i1.ice = true;
  addSolid(46, -22, 60, 4, 'snow');
  const i2 = addSolid(60, -22, 78, 4, 'ice'); i2.ice = true;
  addZip(76.5, 9.6, 92.5, 6.2);
  addSolid(90, -22, 114, 3, 'snow');
  // B — Ponte das Correntes
  addSolid(114, -22, 118, 3, 'rock');
  addZip(117.4, 10.4, 140.2, 6.0);
  addSolid(140, -22, 146, 4, 'rock');
  addSolid(146, 3.6, 162, 4, 'bridge');
  addSolid(162, -22, 168, 4, 'rock');
  addZip(167.4, 11.4, 185.5, 7.4);
  addSolid(184, -22, 197, 5, 'rock');
  // Mosteiro do Eremita
  addSolid(197, -22, 216, 5, 'rock');
  // C — Cavernas de Cristal
  addSolid(216, -22, 222, 5, 'crystal');
  addCrystalPlat(224, 227, 5, 4.2, 0); addCrystalPlat(229, 232, 6.4, 4.2, 0.7); addCrystalPlat(234, 237, 7.8, 4.2, 1.4); addCrystalPlat(239, 242, 6.4, 4.2, 2.1); addCrystalPlat(244, 247, 5.4, 4.2, 2.8);
  addSolid(250, -22, 262, 5, 'crystal');
  const i3 = addSolid(262, -22, 280, 5, 'ice'); i3.ice = true;
  for (const sx of [265, 269, 273, 277]) addStal(sx, 13, MAT.iceSpike, MAT.cryB);
  addSolid(280, -22, 318, 5, 'crystal');
  addSolid(290, 8.6, 296, 9, 'ledge'); addSolid(302, 8.6, 308, 9, 'ledge');
  ARENA.gates = [addGate(281.2, 5, 16, 'crystal'), addGate(316.8, 5, 16, 'crystal')];
  // D — Fortaleza Celeste
  addSolid(318, -22, 378, 5, 'sky');
  bossGate = addGate(330.5, 5, 22, 'sky'); exitGate = addGate(377.5, 5, 22, 'sky'); setGateSilent(exitGate, true);
  addSolid(378, -22, 396, 5, 'sky');
  addSolid(396, -22, 420, 36, 'sky');

  decorL4A(); decorL4B(); decorL4C(); exitDoor = decorL4D();

  for (const [x, y] of [[8, 2], [30, 2], [52, 4], [66, 4], [100, 3], [110, 3], [143, 4], [165, 4], [188, 5], [219, 5], [255, 5], [284, 5], [314, 5], [322, 5]]) pot(x, y);
  chest(192, 5);
  coinArc(40.5, 45.5, 3.4, 1.4, 4); coinArc(80, 90, 6.0, -0.6, 6); coinArc(120, 138, 7.6, -1.4, 9); coinArc(170, 183, 9.0, -1, 7);
  coinArc(224, 247, 9, 1.2, 10); coinArc(264, 278, 7.2, 0.6, 6);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  for (const [x, y] of [[2, 2], [48, 4], [93, 3], [164.5, 4], [199, 5], [253, 5], [321, 5]]) checkpoint(x, y);
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}
function pine(x, y, z, h = 4) {
  inst('pineT', GEO.cyl6, MAT.inst, [x, y + h * 0.15, z], null, [0.18, h * 0.3, 0.18], '#4a3020');
  for (let i = 0; i < 4; i++) { const r = (1 - i * 0.2) * h * 0.32, yy = y + h * (0.3 + i * 0.18); inst('pineC', GEO.cone, MAT.pine, [x, yy, z], null, [r, h * 0.3, r]); inst('pineS', GEO.cone, MAT.snowW, [x, yy + h * 0.08, z], null, [r * 0.55, h * 0.14, r * 0.55]); }
}
function mountain(x, z, h, col) { const m = part(world, GEO.cone, toonC(col), [x, -6 + h / 2, z], [h * 0.75, h, h * 0.6]); m.castShadow = false; part(world, GEO.cone, MAT.snowW, [x, -6 + h * 0.84, z + 0.5], [h * 0.25, h * 0.33, h * 0.21]).castShadow = false; }
function decorL4A() {
  for (const [x, z, h, c] of [[-20, -150, 70, '#8a9ac8'], [30, -170, 90, '#7a8ab8'], [85, -140, 60, '#8a9ac8'], [140, -160, 80, '#7a8ab8'], [10, -90, 36, '#9aaad8'], [60, -100, 44, '#9aaad8'], [110, -85, 32, '#9aaad8']]) mountain(x, z, h, c);
  // vale de neve atrás das plataformas (chão para os pinheiros)
  const vale = part(world, GEO.box, toonC('#e6edf8'), [38, -2.5 - 3, -70], [170, 6, 134]); vale.receiveShadow = true; vale.castShadow = false;
  for (let i = 0; i < 14; i++) { const d = part(world, GEO.sphLo, toonC('#eef3fb'), [rr(-30, 112), -2.5, rr(-60, -6)], [rr(4, 9), rr(0.6, 1.4), rr(3, 6)]); d.castShadow = false; d.receiveShadow = true; }
  for (let i = 0; i < 26; i++) pine(rr(-10, 112), -2.6, rr(-24, -8), rr(5, 9));
  for (let i = 0; i < 14; i++) pine(rr(-20, 116), -2.6, rr(-60, -28), rr(7, 11));
  for (const [px, py] of [[-6, 2], [10, 2], [50, 4], [56, 4], [96, 3], [106, 3]]) pine(px, py, -2.6, rr(3.5, 5));
  for (const [x0, x1, y] of [[-12, 18, 2], [46, 60, 4], [90, 114, 3]]) for (let i = 0; i < 4; i++) inst('drift', GEO.sphLo, MAT.snowW, [rr(x0 + 1, x1 - 1), y, rr(-2.4, -1.2)], null, [rr(0.6, 1.4), rr(0.25, 0.5), rr(0.5, 0.9)]);
  // bandeirolas
  for (const [a, b, y] of [[-8, 12, 2], [48, 58, 4], [94, 110, 3]]) {
    pole(a, y, -2.2, 5); pole(b, y, -2.2, 5); const n = 12;
    for (let i = 0; i < n; i++) { const t = i / n, t2 = (i + 1) / n; const ya = y + 5 - Math.sin(t * Math.PI) * 1, yb = y + 5 - Math.sin(t2 * Math.PI) * 1; beam(world, [lerp(a, b, t), ya, -2.2], [lerp(a, b, t2), yb, -2.2], 0.02, MAT.rope); const f = new THREE.Mesh(new THREE.CircleGeometry(0.35, 3), toonC(['#d83a3a', '#3a8ad8', '#f0d040', '#3ab060', '#ffffff'][i % 5], { side: THREE.DoubleSide })); f.position.set(lerp(a, b, t + 0.5 / n), (ya + yb) / 2 - 0.3, -2.2); f.rotation.z = -Math.PI / 2; world.add(f); const ph = i; animated.push((tt) => { f.rotation.x = Math.sin(tt * 3 + ph) * 0.5; }); }
  }
  // gelo: estalactites decorativas na borda
  for (const s of solids) if (s.ice) for (let x = s.x0 + 0.4; x < s.x1; x += 0.9) inst('iceDrip', GEO.cone, MAT.iceSpike, [x, s.y1 - 0.5 - rr(0, 0.2), 2.55], [Math.PI, 0, 0], [0.12, rr(0.4, 0.9), 0.12]);
}
function decorL4B() {
  // paredões do cânion
  for (let x = 112; x < 200; x += rr(6, 10)) { const h = rr(20, 34), w = rr(6, 10); const m = new THREE.Mesh(boxGeoUV(w, h, 6, 4), MAT.rock); m.position.set(x, -16 + h / 2, rr(-26, -16)); m.receiveShadow = true; world.add(m); part(world, GEO.box, MAT.snowW, [x, -16 + h + 0.2, m.position.z], [w + 0.3, 0.5, 6.3]); }
  for (let i = 0; i < 6; i++) { const x = rr(118, 190); const ky = rr(12, 16); inst('cchainW', GEO.box, MAT.inst, [x, ky - 0.4, -6], null, [0.45, 0.5, 0.45], '#3a3440'); for (let k = 0; 44 - k * 0.35 > ky; k++) inst('cchain', GEO.chain, MAT.inst, [x, 44 - k * 0.35, -6], [0, k % 2 ? Math.PI / 2 : 0, 0], 0.17, '#4a4450'); }
  for (const [x, y] of [[115, 3], [143, 4], [165, 4], [190, 5]]) brazier(x, y, -2, 'fire');
  banner(150, 9, -2.8, 1.4, 3.6, MAT.clothB, 1, true); pole(150, 4, -2.8, 5); banner(158, 9, -2.8, 1.4, 3.6, MAT.clothR, 1, true); pole(158, 4, -2.8, 5);
  // mosteiro
  const back = new THREE.Mesh(boxGeoUV(24, 18, 1, 4), MAT.wood); back.position.set(206, 13, -6); world.add(back);
  for (let x = 198; x <= 214; x += 4) { part(world, GEO.box, MAT.woodDark, [x, 11, -4], [0.5, 12, 0.5]); }
  part(world, GEO.box, toonC('#a83a2a'), [206, 17.2, -3.6], [20, 0.8, 2.4]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(14, 4, 4), toonC('#5a2a20')); roof.position.set(206, 19.6, -4); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.3; world.add(roof);
  for (const bx of [199, 213]) { part(world, GEO.cone, MAT.gold, [bx, 14.5, -3], [0.6, 1.0, 0.6]); part(world, GEO.sph, MAT.gold, [bx, 14, -3], [0.12, 0.12, 0.12]); }
  for (let i = 0; i < 10; i++) { const cx = rr(198, 214), cz = rr(-3.4, -2.2); part(world, GEO.cyl, toonC('#f8f0d8'), [cx, 5.25, cz], [0.07, 0.5, 0.07]); emitters.push({ x: cx, y: 5.55, z: cz, kind: 'fire', rate: 6, acc: 0, on: true, size: 0.35 }); }
  buildFountain(213, 5);
}
function decorL4C() {
  const back = new THREE.Mesh(boxGeoUV(110, 50, 2, 4), MAT.crystal); back.position.set(268, 12, -10); back.receiveShadow = true; world.add(back);
  const ceil = new THREE.Mesh(boxGeoUV(20, 3, 6, 4), MAT.crystal); ceil.position.set(271, 14.5, -0.5); world.add(ceil);
  // saliências de rocha na parede do fundo, cada uma com um aglomerado de cristais
  for (let i = 0; i < 16; i++) {
    const x = 214 + i * 6.6 + rr(-1.5, 1.5), y = rr(-1, 9), w = rr(2.4, 4.2), z = -8.2;
    inst('crShelf', GEO.box, MAT.inst, [x, y - 0.3, z], [0, 0, rr(-0.06, 0.06)], [w, 0.6, 1.8], '#3a2a5a');
    inst('crShelfU', GEO.cone, MAT.inst, [x, y - 1.1, z], [Math.PI, 0, 0], [w * 0.4, 1.4, 0.8], '#32244e');
    const n = 2 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const h = rr(0.8, 3.2), m = R() < 0.5 ? MAT.cry : MAT.cryB; inst(m === MAT.cry ? 'crA' : 'crB', GEO.cone, m, [x + rr(-w * 0.35, w * 0.35), y + h / 2 - 0.05, z + rr(-0.5, 0.5)], [0, 0, rr(-0.35, 0.35)], [h * 0.25, h, h * 0.25]); }
  }
  for (let i = 0; i < 18; i++) glowSprite(rr(214, 320), rr(0, 10), rr(-8, -4), pick(['#b080ff', '#70e0ff']), rr(2, 4), 0.35);
  for (const [cx, cy] of [[218, 5], [258, 5], [312, 5]]) { for (let i = 0; i < 4; i++) inst('crC', GEO.cone, MAT.cry, [cx + rr(-0.8, 0.8), cy + 0.6, rr(-2.6, -1.6)], [0, 0, rr(-0.4, 0.4)], [0.3, rr(1, 2), 0.3]); }
  for (const bx of [221, 251, 283, 315]) brazier(bx, 5, -2, 'blue');
  banner(293, 14, -3.6, 2, 5, MAT.clothP); banner(305, 14, -3.6, 2, 5, MAT.clothP);
}
function decorL4D() {
  for (let i = 0; i < 26; i++) part(world, GEO.sphLo, toonC(pick(['#c8d4e8', '#a8b8d0', '#e0e8f4'])), [rr(300, 420), rr(-10, -4), rr(-60, -14)], [rr(6, 14), rr(2, 4), rr(4, 8)]).castShadow = false;
  const back = new THREE.Mesh(boxGeoUV(80, 40, 2, 4), MAT.sky); back.position.set(356, 22, -12); back.receiveShadow = true; world.add(back);
  for (let cx = 320; cx < 396; cx += 8) { part(world, GEO.cyl, MAT.sky, [cx, 16, -6.6], [0.7, 22, 0.7]); part(world, GEO.box, MAT.skyCap, [cx, 27.2, -6.6], [2.0, 0.6, 2.0]); part(world, GEO.box, MAT.skyCap, [cx, 5.3, -6.6], [2.0, 0.6, 2.0]); }
  for (const [dx, dr] of [[340, 4], [356, 6], [372, 4]]) part(world, GEO.sph, MAT.gold, [dx, 32, -11], [dr, dr * 0.9, dr * 0.6]);
  for (const bx of [324, 385]) brazier(bx, 5, -2, 'blue');
  banner(346, 20, -3.6, 2, 6, MAT.clothB); banner(366, 20, -3.6, 2, 6, MAT.clothB);
  const pg = new THREE.Group(); pg.position.set(389, 5, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.sky, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.sky, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.skyTop); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}
function camFloor4(x) { if (x < 40) return 3.6; if (x < 46) return 3.0; if (x < 90) return 5.6; if (x < 118) return 5.0; if (x < 140) return 6.0; if (x < 184) return 6.0; if (x < 222) return 7.0; if (x < 250) return 7.4; return 7.2; }
const LV4 = {
  build: buildLevel4, zones: ZONES4, relics: RELICS4, prompts: PROMPTS4, start: [-4, 2], fountainX: 213, exitX: 389, exitY: 5, next: 5, camFloor: camFloor4, update: updateLevel4,
  enemies: [['grunt', 28, 2, [20, 38]], ['xama', 56, 4], ['egito', 70, 4, [62, 76]], ['archer', 108, 3], ['xama', 100, 3], ['assassin', 144, 4, [141, 145]], ['grunt', 154, 4, [148, 160]], ['xama', 192, 5], ['assassin', 256, 5, [251, 261]], ['xama', 272, 5]],
  arena: { x0: 286, x1: 312, y: 5, center: 299, patrol: [282, 316], waves: [[['xama', 306, 5], ['grunt', 290, 5], ['assassin', 300, 5]], [['brute', 304, 5], ['xama', 292, 9], ['egito', 288, 5], ['archer', 305, 9]], [['xama', 286, 5], ['xama', 312, 5], ['assassin', 299, 5], ['egito', 296, 5]]] },
  boss: { make: () => new Shahbaz(354, 5, [330.5, 377.5]), trigger: 336, range: [329, 379], camX: 354, camY: 10.0, camZ: 30, name: 'Azarakhsh, o Arauto da Tempestade', card: ['AZARAKHSH', 'o Arauto da Tempestade · Senhor dos Picos'] },
  texts: { l1: 'FASE IV · OS PICOS GELADOS DE ALBORZ', win1: 'FASE IV CONCLUÍDA', win2: 'A TEMPESTADE SE CALOU', winPress: 'ENTER PARA A FASE V' },
};
