
// =====================================================================
//  FASE III — O TEMPLO DAS AREIAS ETERNAS
//  dunas da tempestade → ruínas afundadas → oásis → tumba dos reis → santuário
// =====================================================================
const ZONES3 = [
  { x: -999, a: 'Fase III · Capítulo I', name: 'Dunas da Tempestade', skyTop: '#2a5aa8', skyMid: '#e0a050', skyHor: '#ffe0a0', c1: '#c06a30', c2: '#f4b878', sun: '#fff8e0', sunAmt: 1, sunX: 0.3, sunY: 0.7, fog: '#e8b070', fogN: 40, fogF: 200, hs: '#fff0d0', hg: '#8a5a3a', hi: 1.3, dl: '#fff4e0', di: 2.5, ink: '#2a1206', amb: 1, ambC: '#ffe0a0' },
  { x: 114, a: 'Capítulo II', name: 'Ruínas Afundadas', skyTop: '#04202a', skyMid: '#0e5a66', skyHor: '#6ad8d0', c1: '#06303a', c2: '#1a8a8a', sun: '#e0fff8', sunAmt: 0.5, sunX: 0.6, sunY: 0.66, fog: '#2a7a80', fogN: 30, fogF: 150, hs: '#b0fff0', hg: '#0a2a30', hi: 1.4, dl: '#d8fff8', di: 1.9, ink: '#021014', amb: 3, ambC: '#a0fff0' },
  { x: 188, a: 'Refúgio', name: 'Oásis do Mercador', skyTop: '#2a1040', skyMid: '#c0507a', skyHor: '#ffc090', c1: '#5a1a4a', c2: '#e07a8a', sun: '#fff0d0', sunAmt: 0.9, sunX: 0.7, sunY: 0.42, fog: '#c07a8a', fogN: 34, fogF: 170, hs: '#ffe0e0', hg: '#3a1a30', hi: 1.3, dl: '#fff0e0', di: 2.1, ink: '#140410', amb: 2, ambC: '#ffd0a0' },
  { x: 208, a: 'Capítulo III', name: 'Tumba dos Reis', skyTop: '#020a06', skyMid: '#0a2a1a', skyHor: '#3a7a4a', c1: '#041a0e', c2: '#1a4a2a', sun: '#d0ffd0', sunAmt: 0, sunX: 0.5, sunY: 0.5, fog: '#1a3a24', fogN: 24, fogF: 120, hs: '#b8f0a8', hg: '#0a1408', hi: 1.45, dl: '#e8ffd0', di: 1.7, ink: '#020804', amb: 1, ambC: '#c8ff90' },
  { x: 318, a: 'Capítulo IV', name: 'Santuário da Areia Eterna', skyTop: '#1a0a04', skyMid: '#a8501a', skyHor: '#ffd890', c1: '#4a1a08', c2: '#e08a3a', sun: '#fffbe8', sunAmt: 1, sunX: 0.5, sunY: 0.56, fog: '#c08a50', fogN: 36, fogF: 180, hs: '#fff0c8', hg: '#4a2410', hi: 1.35, dl: '#fff4d8', di: 2.3, ink: '#1a0804', amb: 0, ambC: '#ffc060' },
];
const RELICS3 = [
  { id: 'escudo', name: 'Escudo de Areia', rar: 'Lendário', desc: 'Uma barreira de areia <em>bloqueia um golpe</em> a cada 8 segundos.', price: 150, color: '#ffd070', x: 192, y: 6 },
  { id: 'ima', name: 'Ímã do Mercador', rar: 'Incomum', desc: 'Moedas valem <em>50% a mais</em> e são puxadas de mais longe.', price: 100, color: '#ffe040', x: 196, y: 6 },
  { id: 'trovao', name: 'Fúria do Trovão', rar: 'Raro', desc: 'O ataque especial custa só <em>um terço</em> da barra azul.', price: 140, color: '#80c8ff', x: 200, y: 6 },
];
const PROMPTS3 = [
  { x0: -12, x1: 14, html: 'Fase III — guardas egípcios <em>lançam o khopesh na corrente</em> e puxam você: esquive com <b>S</b> ou pule' },
  { x0: 36, x1: 44, html: '<em>Rajadas de vento!</em> A areia mostra quando a tempestade vai soprar' },
  { x0: 118, x1: 126, html: 'As jangadas <em>afundam</em> com o seu peso — não pare em cima delas' },
  { x0: 157, x1: 167, html: 'Pise na <em>mola</em> para ser lançado para o alto' },
  { x0: 186, x1: 206, html: 'Oásis do mercador · <b>E</b> para comprar · a fonte cura' },
  { x0: 208, x1: 216, html: '<em>Esmagadores!</em> Passe por baixo quando eles subirem' },
  { x0: 238, x1: 252, html: 'Armadilhas de flecha: <em>pule</em> as baixas, fique no chão nas altas · use a mola' },
  { x0: 380, x1: 394, html: 'O santuário é seu. Siga em frente, príncipe.', exitOnly: true },
];
const FX3 = { gusts: [], rafts: [], stal: [], springs: [], crushers: [], traps: [], dunes: [] };

function texGlyph() {
  const rnd = mulberry(91);
  return canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = '#2e3e30'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#0a140c'; g.lineWidth = 5; for (let y = 0; y <= H; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#c8a850'; g.strokeStyle = '#c8a850'; g.lineWidth = 6; g.lineCap = 'round';
    for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
      const cx = 42 + col * 85, cy = 64 + row * 128, k = Math.floor(rnd() * 6);
      g.beginPath();
      if (k === 0) { g.arc(cx, cy, 20, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill(); }
      else if (k === 1) { g.moveTo(cx - 22, cy + 20); g.lineTo(cx, cy - 22); g.lineTo(cx + 22, cy + 20); g.closePath(); g.stroke(); }
      else if (k === 2) { g.ellipse(cx, cy, 24, 12, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(cx - 6, cy + 12); g.lineTo(cx - 10, cy + 26); g.stroke(); }
      else if (k === 3) { for (let i = 0; i < 3; i++) { g.moveTo(cx - 22, cy - 14 + i * 14); for (let x = -22; x <= 22; x += 4) g.lineTo(cx + x, cy - 14 + i * 14 + Math.sin(x * 0.3) * 4); } g.stroke(); }
      else if (k === 4) { g.moveTo(cx - 20, cy - 12); g.lineTo(cx, cy + 4); g.lineTo(cx + 20, cy - 12); g.moveTo(cx, cy + 4); g.lineTo(cx, cy + 24); g.stroke(); }
      else { g.moveTo(cx, cy - 24); g.lineTo(cx, cy + 24); g.moveTo(cx - 16, cy - 8); g.lineTo(cx + 16, cy - 8); g.stroke(); g.beginPath(); g.arc(cx, cy - 24, 8, 0, TAU); g.stroke(); }
    }
  });
}
function initMaterials3() {
  Object.assign(BOXSTY, { dune: 1, ruin: 1, tomb: 1, shrine: 1 });
  const T = {
    dune: texBricks({ base: '#d8a868', line: '#4a2810', rows: 4, cols: 2, seed: 81 }),
    duneCap: texBricks({ base: '#f0cc8a', line: '#8a5a2a', rows: 8, cols: 6, seed: 82, cracks: 0 }),
    ruin: texBricks({ base: '#4a8a86', line: '#06201e', rows: 4, cols: 2, seed: 83 }),
    ruinCap: texBricks({ base: '#5aa872', line: '#0a2a18', rows: 6, cols: 5, seed: 84, cracks: 0 }),
    tomb: texBricks({ base: '#3c4c3c', line: '#040a04', rows: 3, cols: 2, seed: 85 }),
    tombCap: texBricks({ base: '#9a8a52', line: '#2a200a', rows: 4, cols: 4, seed: 86 }),
    shrine: texBricks({ base: '#e8d4a8', line: '#4a3418', rows: 4, cols: 2, seed: 87 }),
    shrineCap: texBricks({ base: '#e8bc60', line: '#5a3a0a', rows: 4, cols: 4, seed: 88 }),
    glyph: texGlyph(),
  };
  MAT.dune = toon('#ffffff', { map: T.dune }); MAT.duneTop = toon('#f0cc8a'); MAT.duneCap = toon('#ffffff', { map: T.duneCap });
  MAT.ruin = toon('#ffffff', { map: T.ruin }); MAT.ruinTop = toon('#5aa872'); MAT.ruinCap = toon('#ffffff', { map: T.ruinCap });
  MAT.tomb = toon('#ffffff', { map: T.tomb }); MAT.tombTop = toon('#9a8a52'); MAT.tombCap = toon('#ffffff', { map: T.tombCap });
  MAT.shrine = toon('#ffffff', { map: T.shrine }); MAT.shrineTop = toon('#e8bc60'); MAT.shrineCap = toon('#ffffff', { map: T.shrineCap });
  MAT.glyph = toon('#ffffff', { map: T.glyph });
  MAT.sand = MAT.sand || toon('#e0b070');
  MAT.leaf = MAT.leaf || toon('#3a8a3a', { side: THREE.DoubleSide }); MAT.leafD = MAT.leafD || toon('#24602a', { side: THREE.DoubleSide }); MAT.trunk = MAT.trunk || toon('#8a6a46');
}

// ---------------------------------------------------------------- mecânicas novas
function addGust(x0, x1, dir, period, offset, force = 6) { FX3.gusts.push({ x0, x1, dir, period, offset, force, on: false }); }
function addRaft(x, y, w) {
  const s = addSolid(x - w / 2, y - 0.5, x + w / 2, y, 'none'); s.temp = true;
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g); s.g = g;
  for (let i = 0; i < Math.round(w / 0.42); i++) part(g, GEO.cyl, toonC(rpick(['#8a5a32', '#7a4a28', '#9a6a3a'])), [-w / 2 + 0.21 + i * 0.42, -0.2, 0], [0.2, 2.8, 0.2], [Math.PI / 2, 0, 0]);
  for (const z of [-1, 1]) part(g, GEO.box, MAT.rope, [0, -0.02, z], [w, 0.08, 0.12]);
  FX3.rafts.push({ s, x, baseY: y, off: 0, ph: R() * 6 });
}
function addStal(x, top, m1 = MAT.ruin, m2 = MAT.ruinTop) {
  const g = new THREE.Group(); g.position.set(x, top, 0); world.add(g);
  part(g, GEO.cone, m1, [0, -0.9, 0], [0.45, 1.8, 0.45], [Math.PI, 0, 0]);
  part(g, GEO.cone, m2, [0.25, -0.5, 0.2], [0.2, 1.0, 0.2], [Math.PI, 0, 0]);
  FX3.stal.push({ x, top, g, state: 'idle', t: 0, y: top, vy: 0 });
}
function addSpring(x, y) {
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g);
  part(g, GEO.box, MAT.iron, [0, 0.06, 0], [1.6, 0.12, 1.6]);
  const coil = new THREE.Group(); g.add(coil);
  for (let i = 0; i < 4; i++) part(coil, GEO.tie, MAT.gold, [0, 0.1 + i * 0.06, 0], [0.4, 0.4, 0.4], [Math.PI / 2, 0, 0]);
  const top = part(g, GEO.cyl, toonC('#d83a2a'), [0, 0.32, 0], [0.75, 0.08, 0.75]);
  glowSprite(x, y + 0.5, 0.6, '#ffb040', 1.6, 0.35);
  FX3.springs.push({ x, y, coil, top, t: 1 });
}
function addCrusher(x, ground, w, period, offset) {
  const h = 2.2, up = 5.0;
  const s = addSolid(x - w / 2, ground + up, x + w / 2, ground + up + h, 'none');
  const g = new THREE.Group(); world.add(g);
  const blk = new THREE.Mesh(boxGeoUV(w, h, 3, 2), MAT.tomb); blk.position.y = h / 2; blk.castShadow = true; g.add(blk);
  part(g, GEO.box, MAT.tombCap, [0, h + 0.1, 0], [w + 0.2, 0.25, 3.2]);
  for (let i = 0; i < 5; i++) part(g, GEO.cone, MAT.metal, [-w / 2 + 0.25 + i * (w - 0.5) / 4, -0.2, 0], [0.2, 0.45, 0.2], [Math.PI, 0, 0]);
  beam(g, [-w / 3, h, 0], [-w / 3, h + 14, 0], 0.06, MAT.iron); beam(g, [w / 3, h, 0], [w / 3, h + 14, 0], 0.06, MAT.iron);
  FX3.crushers.push({ s, g, x, ground, w, h, up, period, offset, y: ground + up, slammed: false });
}
function addTrap(x, y, dir, period, offset) {
  const g = new THREE.Group(); g.position.set(x, y, 0); world.add(g);
  part(g, GEO.box, MAT.tombCap, [0, 0, 0], [0.5, 0.8, 1.2]);
  part(g, GEO.box, toonC('#0a0a0a'), [dir * 0.26, -0.05, 0], [0.05, 0.22, 0.5]);
  for (const sz of [-0.3, 0.3]) part(g, GEO.sph, toonC('#1a1a1a'), [dir * 0.26, 0.2, sz], [0.05, 0.08, 0.08]);
  const gl = glowSprite(x + dir * 0.35, y, 0.6, '#ff4a2a', 1.2, 0);
  FX3.traps.push({ x, y, dir, period, offset, gl, fired: false });
}
function updateLevel3(dt) {
  const t = G.time, P = player;
  // vento
  P.extVx = 0;
  for (const gu of FX3.gusts) {
    const k = ((t + gu.offset) % gu.period) / gu.period; const warn = k > 0.42 && k < 0.52, on = k >= 0.52 && k < 0.92;
    const near = Math.abs((gu.x0 + gu.x1) / 2 - CAM.x) < 40;
    if (on && !gu.on && near) { noiseS({ dur: 1.6, vol: 0.22, type: 'bandpass', f: 500, f2: 900, q: 0.6 }); }
    gu.on = on;
    if ((on || warn) && near) {
      const n = on ? 6 : 1;
      for (let i = 0; i < n; i++) if (Math.random() < 0.7) spawnP({ tex: TX.streak, color: '#ffe8b8', alpha: on ? 0.7 : 0.35, x: CAM.x - gu.dir * 22 + rand(-4, 4), y: CAM.y + rand(-6, 6), z: rand(-4, 6), vx: gu.dir * rand(26, 36), size: rand(0.12, 0.25), size2: 0.1, sx: gu.dir * 9, life: 1.4, fadeAt: 0.7 });
    }
    if (on && !P.dead && P.x > gu.x0 && P.x < gu.x1) P.extVx = gu.dir * gu.force;
  }
  // jangadas que afundam
  for (const r of FX3.rafts) {
    const riders = [P, ...ENEMIES].filter((e) => e && !e.dead && e.onGround && e.ground === r.s);
    if (riders.length) r.off = Math.min(4.6, r.off + dt * 1.25); else r.off = Math.max(0, r.off - dt * 0.9);
    const ny = r.baseY - r.off + Math.sin(t * 1.8 + r.ph) * 0.06; const dy = ny - r.s.y1;
    r.s.y0 += dy; r.s.y1 += dy; r.s.g.position.y = ny; r.s.g.rotation.z = Math.sin(t * 1.3 + r.ph) * 0.03;
    for (const e of riders) e.y = r.s.y1;
    if (riders.length && Math.random() < dt * 10) spawnP({ tex: TX.dot, color: '#c0fff8', add: true, x: r.x + rand(-1.2, 1.2), y: -1.8, z: 1.2, vy: rand(1, 2.5), grav: 6, size: 0.12, size2: 0.04, life: 0.5 });
  }
  updateStal(dt);
  // molas
  updateSprings(dt);
}
function updateStal(dt) {
  const P = player;
  for (const st of FX3.stal) {
    if (st.state === 'idle') { if (!P.dead && Math.abs(P.x - st.x) < 1.6 && P.y < st.top) { st.state = 'shake'; st.t = 0; noiseS({ dur: 0.4, vol: 0.15, type: 'lowpass', f: 900 }); } }
    else if (st.state === 'shake') { st.t += dt; st.g.position.x = st.x + Math.sin(st.t * 80) * 0.05; if (Math.random() < 0.4) spawnP({ tex: TX.dot, color: '#8ab8a8', x: st.x + rand(-0.3, 0.3), y: st.top - 0.2, z: 0.3, vy: -3, grav: 20, size: 0.08, size2: 0.05, life: 0.6 }); if (st.t > 0.5) { st.state = 'fall'; st.vy = 0; st.y = st.top; } }
    else if (st.state === 'fall') {
      st.vy -= 40 * dt; st.y += st.vy * dt; st.g.position.set(st.x, st.y, 0);
      const tip = st.y - 1.8;
      if (!P.dead && rectHit({ x0: st.x - 0.4, x1: st.x + 0.4, y0: tip, y1: st.y }, bodyRect(P))) P.hurt(18, st.x);
      for (const e of ENEMIES) if (!e.dead && rectHit({ x0: st.x - 0.4, x1: st.x + 0.4, y0: tip, y1: st.y }, bodyRect(e))) { e.hp = 0; e.die(1, { word: 'ESMAGADO!' }); STATS.envKills++; }
      let floor = -1.9; for (const s of solids) if (s.active && st.x > s.x0 && st.x < s.x1 && s.y1 <= st.top && s.y1 > floor && tip <= s.y1 + 0.3) floor = Math.max(floor, s.y1);
      if (tip <= floor) { st.state = 'gone'; st.t = 0; st.g.visible = false; SFX.crumble(); dust(st.x, floor, 6); for (let i = 0; i < 7; i++) spawnP({ tex: TX.shard, color: '#6aa098', x: st.x, y: floor + 0.3, z: 0.6, vx: rand(-6, 6), vy: rand(2, 7), grav: 22, size: 0.35, size2: 0.2, life: 0.7, vr: 8 }); }
    } else if (st.state === 'gone') { st.t += dt; if (st.t > 4.5) { st.state = 'idle'; st.g.visible = true; st.g.position.set(st.x, st.top, 0); st.g.scale.setScalar(0.01); st.grow = 0; } }
    if (st.grow !== undefined && st.grow < 1) { st.grow = Math.min(1, st.grow + dt * 2); st.g.scale.setScalar(st.grow); }
  }
}
function updateSprings(dt) {
  const P = player;
  for (const sp of FX3.springs) {
    sp.t = Math.min(1, sp.t + dt * 4);
    const sq = sp.t < 1 ? 0.4 + 0.6 * sstep(0, 1, sp.t) : 1; sp.coil.scale.y = sq * 0.5; sp.top.position.y = 0.06 + 0.1 * sq;
    for (const e of [P, ...ENEMIES]) if (e && !e.dead && e.onGround && Math.abs(e.x - sp.x) < 0.8 && Math.abs(e.y - sp.y) < 0.15 && sp.t >= 1) {
      e.vy = e === P ? 26 : 18; e.onGround = false; e.y += 0.05; sp.t = 0;
      if (e === P) { P.flipT = 0.42; P.jumpCut = true; P.setState('normal'); P.airJumps = P.relics.has('pena') ? 2 : 1; P.airDash = true; }
      tone({ f: 180, f2: 720, type: 'triangle', dur: 0.25, vol: 0.2 }); dust(sp.x, sp.y + 0.3, 5); ringFX(sp.x, sp.y + 0.4, 3, '#ffd070', 0.3);
    }
  }
}
function updateLevel3b(dt) {
  const t = G.time, P = player;
  // esmagadores
  for (const c of FX3.crushers) {
    const k = ((t + c.offset) % c.period) / c.period; let y;
    if (k < 0.45) y = c.ground + c.up; else if (k < 0.52) y = c.ground + c.up * (1 - sstep(0, 1, (k - 0.45) / 0.07) ** 2); else if (k < 0.66) y = c.ground; else y = c.ground + c.up * sstep(0, 1, (k - 0.66) / 0.34);
    const falling = k >= 0.45 && k < 0.52;
    const dy = y - c.s.y0; c.s.y0 += dy; c.s.y1 += dy; c.g.position.set(c.x, y, 0);
    if (!falling) for (const e of [P, ...ENEMIES]) if (e && !e.dead && e.onGround && e.ground === c.s) e.y = c.s.y1;
    const zone = { x0: c.x - c.w / 2 + 0.1, x1: c.x + c.w / 2 - 0.1, y0: y - 0.3, y1: y + c.h };
    if (falling || k < 0.53) {
      if (!P.dead && rectHit(zone, bodyRect(P)) && P.y < y) { P.hurt(30, c.x); P.x = P.x < c.x ? c.x - c.w / 2 - 0.4 : c.x + c.w / 2 + 0.4; }
      for (const e of ENEMIES) if (!e.dead && rectHit(zone, bodyRect(e)) && e.y < y) { e.hp = 0; e.die(1, { word: 'ESMAGADO!' }); STATS.envKills++; }
    }
    if (k >= 0.52 && !c.slammed) { c.slammed = true; if (Math.abs(c.x - CAM.x) < 28) { SFX.impact(); shake(0.35); dust(c.x - c.w / 2, c.ground, 4, 1); dust(c.x + c.w / 2, c.ground, 4, -1); } }
    if (k < 0.45) c.slammed = false;
  }
  // armadilhas de flecha
  for (const tr of FX3.traps) {
    const k = ((t + tr.offset) % tr.period) / tr.period;
    tr.gl.material.opacity = k > 0.7 ? 0.4 + Math.sin(t * 40) * 0.3 : 0;
    if (k > 0.95 && !tr.fired) { tr.fired = true; if (Math.abs(tr.x - CAM.x) < 30) { const a = spawnArrow(tr.x + tr.dir * 0.5, tr.y, tr.dir * 17, 0); a.life = 2; SFX.arrow(); } }
    if (k < 0.5) tr.fired = false;
  }
  for (const d of FX3.dunes) d.rotation.z = Math.sin(t * 0.2 + d.position.x) * 0.002;
}

// ---------------------------------------------------------------- inimigo novo: Guarda do Khopesh (soldado egípcio)
// habilidade: GANCHO DO KHOPESH — arremessa a lâmina curva presa numa corrente,
// fisga o príncipe de longe, puxa para perto e emenda um golpe.
function khopesh(parent, M, gold, steel) {
  const k = new THREE.Group(); parent.add(k); k.rotation.x = -0.6;
  part(k, GEO.cyl6, M('#3a2410'), [0, -0.02, 0], [0.026, 0.18, 0.026]);
  part(k, GEO.box, gold, [0, -0.12, 0], [0.12, 0.035, 0.05]);
  part(k, GEO.box, steel, [0, -0.3, 0], [0.06, 0.34, 0.025]);
  part(k, new THREE.TorusGeometry(0.2, 0.035, 4, 14, Math.PI * 1.1), steel, [0.12, -0.5, 0], [1, 1, 0.4], [0, 0, -0.4]);
  return k;
}
function buildEgyptGuard() {
  const rig = buildHumanoid({ skin: '#a8703c', top: '#a8703c', pants: '#efe6d0', boots: '#6a4626', cloth: '#e0b040', wrap: '#e0b040', bulk: 1.08, vest: true });
  const M = rig.M; const gold = M('#e8b840'), blue = M('#2a5ab0'), linen = M('#f2ead6'), steel = M('#dde4ee');
  // nemes listrado (toucado)
  part(rig.head, GEO.box, gold, [0, 0.07, -0.01], [0.3, 0.14, 0.3]);
  for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) part(rig.head, GEO.box, i % 2 ? blue : gold, [sx * 0.15, 0.0 - i * 0.075, 0.0], [0.07, 0.07, 0.24], [0, 0, sx * 0.12]);
  for (let i = 0; i < 3; i++) part(rig.head, GEO.box, i % 2 ? gold : blue, [0, 0.1 - i * 0.08, -0.13], [0.26, 0.07, 0.06]);
  part(rig.head, GEO.box, M('#1a1a1a'), [0, 0.02, 0.135], [0.2, 0.025, 0.02]);
  part(rig.head, GEO.cone, gold, [0, 0.17, 0.12], [0.03, 0.08, 0.03]);
  // colar largo e saiote de linho
  const col = part(rig.spine, GEO.cyl, gold, [0, 0.47, 0.01], [0.24, 0.04, 0.2]);
  part(rig.spine, GEO.cyl, blue, [0, 0.445, 0.01], [0.22, 0.035, 0.18]);
  part(rig.hips, GEO.cone, linen, [0, -0.2, 0], [0.22, 0.4, 0.17]);
  part(rig.hips, GEO.box, gold, [0, -0.2, 0.15], [0.07, 0.36, 0.02]);
  for (const el of [rig.elL, rig.elR]) part(el, GEO.cyl, gold, [0, -0.16, 0], [0.065, 0.07, 0.065]);
  rig.weapon = khopesh(rig.handR, M, gold, steel);
  rig.weaponMats = [steel, gold];
  return rig;
}
ETYPES.egito = { hp: 50, w: 0.8, h: 1.9, speed: 3.8, scale: 1.05, coins: 18, dmg: 14, sight: 13, build: buildEgyptGuard };
const _chainGeo = new THREE.CylinderGeometry(1, 1, 1, 5); _chainGeo.translate(0, 0.5, 0);
class EgyptGuard extends Enemy {
  constructor(x, y, o = {}) {
    super('egito', x, y, o);
    this.hook = null;
    this.chain = new THREE.Mesh(_chainGeo, toon('#c8b070')); this.chain.visible = false; this.chain.frustumCulled = false; scene.add(this.chain);
    const hk = new THREE.Group(); hk.visible = false; scene.add(hk);
    part(hk, new THREE.TorusGeometry(0.3, 0.05, 4, 14, Math.PI * 1.2), toonC('#dde4ee'), [0, 0, 0], [1, 1, 0.4]);
    part(hk, GEO.box, toonC('#e8b840'), [-0.3, 0, 0], [0.1, 0.12, 0.08]);
    this.hookMesh = hk;
    this.poseHook = (P, s) => {
      if (s === 'hookW') { const k = this.st * 14; Object.assign(P, { shR: [-2.9, Math.sin(k) * 0.6, -0.6 + Math.cos(k) * 0.4], elR: -0.4, spine: [-0.1, -0.3, 0], shL: [-0.8, 0, 0.5], elL: -0.6, hipL: [-0.4, 0, 0.1], knL: 0.4 }); return true; }
      if (s === 'hook' || s === 'yank') { Object.assign(P, { shR: [-1.5, 0, -0.2], elR: s === 'yank' ? -1.2 : 0, spine: [s === 'yank' ? -0.35 : 0.3, 0.4, 0], hipL: [-0.7, 0, 0.1], knL: 0.6, hipR: [0.5, 0, -0.1], knR: 0.3, hy: -0.12 }); return true; }
      return false;
    };
  }
  handPos() { this.rig.root.updateMatrixWorld(true); return this.rig.handR.localToWorld(_v2.set(0, 0, 0)).clone(); }
  aiMelee(dt, P, dx, adx, dy, dirP, sees) {
    const c = this.cfg;
    if (this.state === 'hookW' || this.state === 'hook' || this.state === 'yank') {
      this.vx = approach(this.vx, 0, 30 * dt);
      if (this.state === 'hookW') { this.face(dirP); this.telegraph = 1; if (Math.random() < 0.3) { const h = this.handPos(); spawnP({ tex: TX.streak, color: '#fff0c0', add: true, x: h.x, y: h.y + 0.3, z: 1, size: 0.2, size2: 0.05, sx: 3, life: 0.15, rot: rand(0, 6) }); }
        if (this.st > 0.6) { const h = this.handPos(); const tx = P.x, ty = P.y + 1.1; const d = Math.hypot(tx - h.x, ty - h.y) || 1; this.hook = { x: h.x, y: h.y, vx: (tx - h.x) / d * 21, vy: (ty - h.y) / d * 21, dist: 0, back: false }; this.setState('hook'); SFX.swing(0.7); noiseS({ dur: 0.3, vol: 0.12, type: 'highpass', f: 3000, f2: 6000 }); } }
      else if (this.state === 'hook') {
        const k = this.hook;
        if (!k.back) {
          k.x += k.vx * dt; k.y += k.vy * dt; k.dist += 21 * dt;
          if (!P.dead && rectHit({ x0: k.x - 0.35, x1: k.x + 0.35, y0: k.y - 0.35, y1: k.y + 0.35 }, bodyRect(P))) {
            if (P.hurt(6, k.x)) { // fisgou!
              this.setState('yank'); SFX.clang(); sparks(k.x, k.y, -this.facing, 8, '#fff0c0'); popText(P.x, P.y + 2.6, 'FISGADO!', 'word'); P.inv = 0.2; P.blinkT = 0.2;
              P.vx = Math.sign(this.x - P.x) * 16; P.vy = 5;
            } else { k.back = true; }
          }
          if (k.dist > 9.5 || insideSolid(k.x, k.y)) { k.back = true; if (insideSolid(k.x, k.y)) { sparks(k.x, k.y, -Math.sign(k.vx), 5); SFX.wall(); } }
        } else { const h = this.handPos(); const ddx = h.x - k.x, ddy = h.y - k.y, d = Math.hypot(ddx, ddy); if (d < 0.6) { this.hook = null; this.setState('recover'); this.cd = rand(1.6, 2.4); } else { k.x += ddx / d * 26 * dt; k.y += ddy / d * 26 * dt; } }
      } else if (this.state === 'yank') {
        const h = this.handPos(); if (this.hook) { this.hook.x = P.x; this.hook.y = P.y + 1.1; }
        if (Math.abs(P.x - this.x) < 2.0 || this.st > 0.45) { this.hook = null; this.face(Math.sign(P.x - this.x) || this.facing); this.setState('attack'); this.atkHit = false; SFX.swing(0.9); slashArc('enemy', this, this.facing, 1.0, '#ffd040', '#fff8e0', 1.0); }
      }
      return;
    }
    // comportamento de soldado comum (corpo a corpo) + decisão de lançar o gancho
    if (this.state === 'chase' && adx > 3.6 && adx < 8.5 && Math.abs(dy) < 2.2 && this.cd <= 0 && !P.dead) { this.setState('hookW'); this.vx = 0; return; }
    super.aiMelee(dt, P, dx, adx, dy, dirP, sees);
  }
  damage(dmg, dir, o = {}) {
    const r = super.damage(dmg, dir, o);
    if (r === true && (this.state === 'hurt' || this.state === 'knock' || this.state === 'stun' || this.dead)) this.hook = null;
    return r;
  }
  update(dt, P) {
    super.update(dt, P);
    if (this.hook && !this.dead) {
      const h = this.handPos(), k = this.hook;
      this.chain.visible = this.hookMesh.visible = true;
      _v1.set(k.x - h.x, k.y - h.y, 0); const len = _v1.length() || 0.01;
      this.chain.position.set(h.x, h.y, 0.4); this.chain.quaternion.setFromUnitVectors(_up, _v1.normalize()); this.chain.scale.set(0.035, len, 0.035);
      this.hookMesh.position.set(k.x, k.y, 0.5); this.hookMesh.rotation.z += dt * (k.back ? -10 : -22);
    } else { this.chain.visible = this.hookMesh.visible = false; if (this.state === 'hook' || this.state === 'yank') this.setState('chase'); }
  }
  destroy() { super.destroy(); scene.remove(this.chain); scene.remove(this.hookMesh); }
}
function makeEnemy(type, x, y, o) { return type === 'egito' ? new EgyptGuard(x, y, o) : new Enemy(type, x, y, o); }

// ---------------------------------------------------------------- chefe: Kheperu, a Sentinela de Pedra
function buildSentinel() {
  const rig = buildHumanoid({ skin: '#c8a468', top: '#a8844c', pants: '#9a7442', boots: '#7a5a32', cloth: '#2aa8b8', wrap: '#e8c060', bulk: 1.7 });
  const M = rig.M; const gold = M('#f0c050'), teal = M('#2aa8b8'), stone = M('#b08a50');
  const eye = M('#a0ffff'); eye.emissive.set('#40f0ff');
  part(rig.head, GEO.box, stone, [0, 0.02, 0], [0.3, 0.32, 0.3]);
  part(rig.head, GEO.box, eye, [0, 0.04, 0.155], [0.24, 0.05, 0.02]);
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) part(rig.head, GEO.box, i % 2 ? teal : gold, [sx * 0.2, 0.1 - i * 0.09, -0.02], [0.1, 0.08, 0.34], [0, 0, sx * 0.15]);
  part(rig.head, GEO.box, gold, [0, 0.2, 0], [0.36, 0.06, 0.34]);
  part(rig.head, GEO.cone, gold, [0, 0.32, 0.02], [0.05, 0.2, 0.05]);
  part(rig.spine, GEO.box, gold, [0, 0.36, 0.13], [0.42, 0.14, 0.04]);
  for (let i = 0; i < 4; i++) part(rig.spine, GEO.box, i % 2 ? teal : gold, [0, 0.2 + i * 0.045, 0.135], [0.3 - i * 0.03, 0.035, 0.03]);
  const gem = part(rig.spine, GEO.ico, M('#60ffff'), [0, 0.28, 0.16], [0.07, 0.07, 0.04]); gem.material.emissive.set('#20c0d0');
  for (const sh of [rig.shL, rig.shR]) part(sh, GEO.box, gold, [0, 0.04, 0], [0.2, 0.12, 0.2]);
  for (const hd of [rig.handL, rig.handR]) { part(hd, GEO.box, stone, [0, -0.03, 0], [0.17, 0.17, 0.17]); part(hd, GEO.cyl, gold, [0, 0.1, 0], [0.09, 0.08, 0.09]); }
  part(rig.hips, GEO.box, teal, [0, -0.25, 0.15], [0.3, 0.4, 0.03]);
  for (const sx of [-1, 1]) part(rig.hips, GEO.box, gold, [sx * 0.12, -0.25, 0.165], [0.04, 0.4, 0.02]);
  rig.eye = eye; return rig;
}
const _beamGeo = new THREE.PlaneGeometry(1, 1); _beamGeo.translate(0.5, 0, 0);
class Sentinel {
  constructor(x, y, arena) {
    Object.assign(this, { x, y, vx: 0, vy: 0, w: 2.2, h: 5.4, facing: -1, maxHp: 1400, hp: 1400, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: true, remove: false, isBoss: true, arena, floorY: y, runPh: 0, beamX: 0, beamOn: 0 });
    this.rig = buildSentinel(); this.scale = 3.0; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale };
    this.beam = new THREE.Mesh(_beamGeo, new THREE.MeshBasicMaterial({ color: '#80ffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); this.beam.layers.set(LAYER_FX); this.beam.frustumCulled = false; scene.add(this.beam);
    this.beamCore = new THREE.Mesh(_beamGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); this.beamCore.layers.set(LAYER_FX); this.beamCore.frustumCulled = false; scene.add(this.beamCore);
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  face(d) { this.facing = d; }
  damage(dmg, dir, o = {}) {
    if (this.dead || ['dormant', 'intro', 'roar'].includes(this.state)) return false;
    if (this.state === 'stunned') { dmg = Math.round(dmg * 1.5); if (Math.random() < 0.3) popText(this.x, this.y + 6.4, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08; STATS.bossDmg += dmg;
    popText(this.x + rand(-0.6, 0.6), this.y + 4.5 + rand(0, 1), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.8, this.y + rand(1.5, 4), dir, o.heavy ? 1.3 : 1, ['#e8c070', '#fff0c0', '#a07a40', '#ffe8a0']);
    SFX.enemyHurt(); if (Math.random() < 0.5) SFX.clang();
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); this.vx = 0; }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = 0; this.beamOn = 0;
    slowmo(1.6, 0.2); screenFlash(0.6); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1.5, 1.5), this.y + rand(0, 5), 2.2);
    onBossKilled(this);
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  pick(P) {
    const d = Math.abs(P.x - this.x), r = Math.random(); let a;
    if (d < 5) a = r < 0.6 ? 'slam' : r < 0.85 ? 'beam' : 'roll'; else a = r < 0.4 ? 'beam' : r < 0.7 ? 'roll' : 'walk';
    if (a === this.last) { this.streak++; if (this.streak >= 2) a = a === 'beam' ? 'slam' : 'beam'; } else this.streak = 0;
    this.last = a; return a;
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0;
    const sp = this.phase === 2 ? 1.3 : 1, dirP = Math.sign(P.x - this.x) || 1;
    this.beamOn = damp(this.beamOn, 0, 10, dt);
    switch (this.state) {
      case 'dormant': case 'intro': this.face(dirP); break;
      case 'idle': this.vx = approach(this.vx, 0, 20 * dt); this.face(dirP); if (this.st > (this.phase === 2 ? 0.55 : 0.95) && !P.dead) { const a = this.pick(P); this.setState(a === 'slam' ? 'slamW' : a === 'beam' ? 'beamW' : a === 'roll' ? 'rollW' : 'walk'); } break;
      case 'walk': this.face(dirP); this.vx = this.facing * 2.4 * sp; this.runPh += dt * 4; if (Math.floor(this.st * 2.4) !== Math.floor((this.st - dt) * 2.4)) { shake(0.12); SFX.land(); dust(this.x, this.y, 3, 0, 1.6); } if (Math.abs(P.x - this.x) < 4.5 || this.st > 1.6) this.setState('slamW'); break;
      case 'slamW': this.face(dirP); this.vx = 0; this.telegraph = 1; if (this.st > 0.8 / sp) { this.setState('slam'); } break;
      case 'slam':
        if (!this.did) {
          this.did = true; SFX.shock(); SFX.impact(); shake(1); hitstop(0.06); dust(this.x + this.facing * 3, this.y, 14, 0, 2.4); ringFX(this.x + this.facing * 3, this.y + 0.3, 10, '#ffe0a0', 0.4);
          this.hitP(P, this.facing > 0 ? { x0: this.x, x1: this.x + 5, y0: this.y, y1: this.y + 3 } : { x0: this.x - 5, x1: this.x, y0: this.y, y1: this.y + 3 }, 24);
          spawnShock(this.x + this.facing * 3.5, this.y, this.facing, 11, 16); spawnShock(this.x - this.facing * 1.5, this.y, -this.facing, 11, 16);
          const n = this.phase === 2 ? 7 : 4; for (let i = 0; i < n; i++) spawnFallingRock(rand(this.arena[0] + 2, this.arena[1] - 2), this.floorY, 0.6 + i * 0.22);
        }
        if (this.st > 0.4) { this.setState('stunned'); popText(this.x, this.y + 6.4, 'AGORA!', 'word'); }
        break;
      case 'stunned': if (Math.random() < dt * 5) starText(this.x, this.y + 5.8); if (this.st > 1.4 / sp) this.setState('idle'); break;
      case 'beamW': this.face(dirP); this.telegraph = 1; this.beamX = this.x + this.facing * 2.5; this.beamOn = Math.max(this.beamOn, 0.25 + Math.sin(this.st * 40) * 0.1); if (this.st > 0.75 / sp) { this.setState('beam'); SFX.special(); this.sweep = this.phase === 2 ? 2 : 1; this.bdir = this.facing; } break;
      case 'beam': {
        const end = this.bdir > 0 ? this.arena[1] - 0.8 : this.arena[0] + 0.8, start = this.x + this.bdir * 2.5;
        const T = 1.25 / sp; const k = clamp(this.st / T, 0, 1);
        this.beamX = this.sweep === 1 || !this.back ? lerp(start, end, k) : lerp(end, start, k); this.beamOn = 1;
        if (Math.random() < 0.9) { spawnP({ tex: TX.flame, color: pick(['#a0ffff', '#ffffff', '#40e0ff']), add: true, x: this.beamX + rand(-0.4, 0.4), y: this.floorY + 0.2, z: 0.8, vy: rand(2, 5), size: 0.7, size2: 0.1, life: 0.35 }); }
        if (!P.dead && Math.abs(P.x - this.beamX) < 0.95 && P.y < this.floorY + 2.2) { if (!this.beamHitT || this.st - this.beamHitT > 0.6) { if (P.hurt(18, this.beamX - this.bdir)) this.beamHitT = this.st; } }
        if (k >= 1) { if (this.sweep === 2 && !this.back) { this.back = true; this.st = 0; } else { this.back = false; this.setState('recover'); } }
        break;
      }
      case 'rollW': this.face(dirP); this.telegraph = 1; if (this.st > 0.6) { if (!this.did) { this.did = true; SFX.roar(); shake(0.5); const from = P.x > this.x ? this.arena[1] - 1 : this.arena[0] + 1, dir = P.x > this.x ? -1 : 1; for (let i = 0; i < (this.phase === 2 ? 3 : 2); i++) spawnBoulder(from, this.floorY, dir, i * 1.0); } if (this.st > 1.2) this.setState('idle'); } break;
      case 'recover': if (this.st > 0.8 / sp) this.setState('idle'); break;
      case 'roar': this.vx = 0; if (!this.did) { this.did = true; SFX.roar(); shake(1); ringFX(this.x, this.y + 3, 18, '#80ffff', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 6.5, 'FÚRIA!', 'word'); if (Math.abs(P.x - this.x) < 8) { P.vx = Math.sign(P.x - this.x) * 14; P.vy = 8; } for (let i = 0; i < 6; i++) spawnFallingRock(rand(this.arena[0] + 2, this.arena[1] - 2), this.floorY, 0.5 + i * 0.3); } if (this.st > 1.8) this.setState('idle'); break;
      case 'dead': this.deadT += dt; if (this.deadT > 1.6 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 6; i++) deathInk(this.x + rand(-2, 2), this.y + rand(0, 5), 2.4); for (let i = 0; i < 20; i++) spawnP({ tex: TX.shard, color: pick(['#c8a468', '#e8c060', '#9a7442']), x: this.x + rand(-1.5, 1.5), y: this.y + rand(0.5, 5), z: 1, vx: rand(-8, 8), vy: rand(2, 12), grav: 25, size: rand(0.4, 0.9), size2: 0.3, life: 1.4, vr: rand(-6, 6) }); shake(1); SFX.impact(); } break;
    }
    this.vy = Math.max(this.vy - 50 * dt, -26);
    moveBody(this, dt); this.x = clamp(this.x, this.arena[0] + 1.6, this.arena[1] - 1.6);
    this.animate(dt);
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 12; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0.8, 2, dt); rate = 5; }
    else if (s === 'roar' || s === 'intro') { Poses.idle(P, G.time); Object.assign(P, { shL: [-2.7, 0, 0.8], elL: -0.5, shR: [-2.7, 0, -0.8], elR: -0.5, spine: [-0.3, 0, 0], neck: [-0.4, 0, 0] }); }
    else if (s === 'slamW') { Poses.idle(P, G.time); Object.assign(P, { shL: [-3.0, 0, 0.3], elL: -0.6, shR: [-3.0, 0, -0.3], elR: -0.6, spine: [-0.35, 0, 0], hy: 0.04 }); }
    else if (s === 'slam' || s === 'stunned') { Poses.idle(P, G.time); Object.assign(P, { shL: [-1.2, 0, 0.2], elL: 0, shR: [-1.2, 0, -0.2], elR: 0, spine: [0.75, 0, 0], neck: [-0.4, 0, 0], hy: -0.35, hipL: [-1.0, 0, 0.1], knL: 1.2, hipR: [0.4, 0, -0.1], knR: 0.8 }); rate = s === 'slam' ? 40 : 8; }
    else if (s === 'beamW' || s === 'beam') { Poses.idle(P, G.time); Object.assign(P, { neck: [0.35, 0, 0], spine: [0.2, 0, 0], shL: [-0.6, 0, 0.6], shR: [-0.6, 0, -0.6], elL: -1.2, elR: -1.2 }); }
    else if (s === 'rollW') { Poses.idle(P, G.time); Object.assign(P, { shR: [-2.6, 0, -0.5], elR: -0.3, shL: [0.4, 0, 0.6], hipR: [-1.2, 0, 0], knR: 0.6 }); }
    else if (s === 'walk') { Poses.run(P, this.runPh, 0.5); P.spine[0] = 0.12; }
    else { Poses.idle(P, G.time); P.shL = [-0.2, 0, 0.45]; P.shR = [-0.2, 0, -0.45]; P.elL = -0.6; P.elR = -0.6; }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    this.sx = damp(this.sx, this.facing, 8, dt);
    rig.root.scale.set(this.sx * this.scale, this.scale, this.scale); rig.root.position.set(this.x, this.y, 0); groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.2 + Math.sin(G.time * 36) * 0.12 : 0, rg = this.phase === 2 ? 0.15 + Math.sin(G.time * 5) * 0.08 : 0;
    for (const m of rig.mats) if (m !== rig.eye) m.emissive.setRGB(fl + tg + rg * 0.4, fl + tg * 0.6 + rg, fl + tg * 0.5 + rg);
    // raio dos olhos
    rig.head.localToWorld(_v2.set(0, 0.04, 0.17));
    const ex = _v2.x, ey = _v2.y, bx = this.beamX, by = this.floorY + 0.1;
    const len = Math.hypot(bx - ex, by - ey), ang = Math.atan2(by - ey, bx - ex);
    for (const [m, w, op] of [[this.beam, 0.9, 0.55], [this.beamCore, 0.3, 0.9]]) { m.position.set(ex, ey, 1.0); m.rotation.z = ang; m.scale.set(len, w * (0.4 + this.beamOn * 0.6) * (1 + Math.sin(G.time * 60) * 0.1), 1); m.material.opacity = this.beamOn * op; m.visible = this.beamOn > 0.02; }
  }
}
function spawnFallingRock(x, floorY, delay) {
  const g = new THREE.Group(); scene.add(g); part(g, GEO.rock, toonC('#b08a50'), [0, 0, 0], [0.55, 0.5, 0.55]); g.visible = false;
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.ring, color: '#ff4a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); mark.layers.set(LAYER_FX); mark.position.set(x, floorY + 0.1, 1); mark.scale.set(1.6, 0.6, 1); scene.add(mark);
  PROJ.push({ kind: 'rock', x, y: floorY + 15, vx: 0, vy: 0, w: 1, h: 1, life: 6, m: g, mark, delay, floorY, update: updRock });
}
function updRock(p, dt) {
  p.delay -= dt; p.mark.material.opacity = 0.5 + Math.sin(G.time * 30) * 0.3;
  if (p.delay > 0) return true;
  p.m.visible = true; p.vy -= 40 * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.4); p.m.rotation.x += dt * 4;
  if (!player.dead && rectHit({ x0: p.x - 0.5, x1: p.x + 0.5, y0: p.y - 0.5, y1: p.y + 0.5 }, bodyRect(player))) { player.hurt(15, p.x); }
  if (p.y <= p.floorY + 0.4) { dust(p.x, p.floorY, 5, 0, 1.2); SFX.crumble(); for (let i = 0; i < 6; i++) spawnP({ tex: TX.shard, color: '#c8a468', x: p.x, y: p.floorY + 0.3, z: 0.8, vx: rand(-6, 6), vy: rand(2, 6), grav: 22, size: 0.35, size2: 0.2, life: 0.6, vr: 8 }); scene.remove(p.mark); return false; }
  return true;
}
function spawnBoulder(x, floorY, dir, delay) {
  const g = new THREE.Group(); scene.add(g); part(g, GEO.rock, toonC('#c49a5a'), [0, 0, 0], [1.0, 1.0, 1.0]); part(g, GEO.box, toonC('#2aa8b8'), [0, 0, 0.85], [0.6, 0.12, 0.1]); g.visible = false;
  PROJ.push({ kind: 'boulder', x, y: floorY + 1, vx: dir * 9.5, vy: 0, w: 1.8, h: 1.8, life: 8, m: g, delay, dir, floorY, update: updBoulder });
}
function updBoulder(p, dt) {
  p.delay -= dt; if (p.delay > 0) return true;
  if (!p.m.visible) { p.m.visible = true; dust(p.x, p.floorY, 6, -p.dir, 1.4); }
  p.x += p.vx * dt; p.m.position.set(p.x, p.floorY + 1, 0.3); p.m.rotation.z -= p.vx * dt; if (Math.random() < 0.5) dust(p.x - p.dir * 0.8, p.floorY, 1, p.dir, 0.8);
  if (!p.hitP && !player.dead && rectHit({ x0: p.x - 0.85, x1: p.x + 0.85, y0: p.floorY, y1: p.floorY + 1.9 }, bodyRect(player))) { if (player.hurt(20, p.x)) p.hitP = true; }
  if (boss && boss.isBoss && !boss.dead && Math.abs(p.x - boss.x) < 1.6) { dust(p.x, p.floorY, 8, 0, 1.6); SFX.crumble(); return false; }
  if (insideSolid(p.x + p.dir * 1, p.floorY + 1)) { dust(p.x, p.floorY, 8, 0, 1.6); SFX.crumble(); return false; }
  return true;
}

// ---------------------------------------------------------------- construção
function buildLevel3() {
  initMaterials(); initMaterials2(); initMaterials3();
  // A — Dunas da Tempestade
  addSolid(-40, -22, -12, 30, 'dune');
  addSolid(-12, -22, 20, 1, 'dune');
  addSolid(20, -22, 38, 2.5, 'dune');
  addSolid(38, -22, 60, -2, 'dune', { chips: false }); addSpikes(38, 60, -2);
  addSolid(42.5, 1.3, 45.5, 1.7, 'ledge', { posts: -2.6 }); addSolid(48.5, 2.2, 51.5, 2.6, 'ledge', { posts: -2.6 }); addSolid(54.5, 1.6, 57.5, 2.0, 'ledge', { posts: -2.6 });
  addGust(36, 62, -1, 5.5, 0, 6.5);
  addSolid(60, -22, 82, 2, 'dune');
  addSolid(94, -22, 114, 3, 'dune');
  addGust(81.6, 96, 1, 4.5, 2.2, 7);
  // B — Ruínas Afundadas
  addSolid(114, -22, 124, 3, 'ruin');
  hazards.push({ x0: 123.5, y0: -40, x1: 156.5, y1: -1.75, kind: 'water', dmg: 15 });
  for (const rx of [128, 134, 140, 146, 152]) addRaft(rx, 2.2, 3);
  for (const sx of [131, 143, 149]) addStal(sx, 12.6);
  addSolid(156, -22, 170, 3, 'ruin');
  addSolid(170, -22, 188, 10, 'ruin');
  // Oásis do Mercador
  addSolid(188, -22, 208, 6, 'dune');
  // C — Tumba dos Reis
  addSolid(208, -22, 238, 6, 'tomb');
  addCrusher(216, 6, 2.6, 3.0, 0); addCrusher(223, 6, 2.6, 3.0, 1.0); addCrusher(230, 6, 2.6, 3.0, 2.0);
  addSolid(238, -22, 256, 6, 'tomb');
  addSolid(256, -22, 262, 12, 'tomb');
  addTrap(255.65, 6.55, -1, 2.2, 0); addTrap(255.65, 8.4, -1, 2.2, 1.1);
  addSolid(262, -22, 276, 12, 'tomb');
  addSolid(276, -22, 316, 6, 'tomb');
  addSolid(287, 9.6, 293, 10, 'ledge'); addSolid(299, 9.6, 305, 10, 'ledge');
  ARENA.gates = [addGate(277.2, 6, 16, 'tomb'), addGate(314.8, 6, 16, 'tomb')];
  // D — Santuário da Areia Eterna
  addSolid(316, -22, 376, 6, 'shrine');
  addSolid(334, 9.6, 339, 10, 'ledge'); addSolid(367, 9.6, 372, 10, 'ledge');
  bossGate = addGate(330.5, 6, 20, 'shrine'); exitGate = addGate(375.5, 6, 20, 'shrine'); setGateSilent(exitGate, true);
  addSolid(376, -22, 396, 6, 'shrine');
  addSolid(396, -22, 420, 36, 'shrine');

  decorL3A(); decorL3B(); decorL3C(); exitDoor = decorL3D();

  for (const [x, y] of [[6, 1], [26, 2.5], [33, 2.5], [64, 2], [76, 2], [99, 3], [110, 3], [118, 3], [160, 3], [176, 10], [210, 6], [242, 6], [266, 12], [280, 6], [312, 6], [322, 6]]) pot(x, y);
  chest(184, 10);
  coinArc(43, 57, 4.4, 1.2, 7); coinArc(82.5, 93.5, 4.5, 2.5, 7); coinArc(126, 154, 4.4, 0.8, 10); for (let i = 0; i < 4; i++) staticCoin(166.5, 6 + i * 1.6);
  coinArc(214, 232, 7.2, 0, 7); coinArc(264, 274, 13.4, 0.8, 5);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  for (const [x, y] of [[2, 1], [63, 2], [96.5, 3], [159, 3], [191, 6], [240.5, 6], [320, 6]]) checkpoint(x, y);
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}
function pyramid(x, y, z, s, col) { const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), toonC(col)); m.scale.set(s, s * 0.7, s); m.position.set(x, y + s * 0.35, z); m.rotation.y = Math.PI / 4; world.add(m); return m; }
function decorL3A() {
  // dunas em camadas e pirâmides ao longe
  for (const [z, col, n] of [[-130, '#d89a58', 9], [-80, '#e8ac64', 10], [-40, '#f0bc74', 12]]) for (let i = 0; i < n; i++) { const d = part(world, GEO.hemi, toonC(col), [rr(-40, 130), -6.3, z + rr(-6, 6)], [rr(12, 26), rr(4, 9), rr(8, 14)]); d.castShadow = false; FX3.dunes.push(d); }
  { const g = part(world, GEO.box, toonC('#e8b06a'), [45, -6.3 - 4, -80], [200, 8, 156]); g.castShadow = false; g.receiveShadow = true; }
  pyramid(20, -6, -150, 40, '#c88a48'); pyramid(70, -6, -170, 55, '#b87a40'); pyramid(110, -6, -140, 30, '#d09450');
  // colunas quebradas, palmeiras, estandartes chicoteando
  for (const [cx, cy, h] of [[-6, 1, 5], [28, 2.5, 3.5], [66, 2, 6], [100, 3, 4]]) { part(world, GEO.cyl, MAT.duneTop, [cx, cy + h / 2, -2.6], [0.55, h, 0.55]); part(world, GEO.box, MAT.dune, [cx, cy + h + 0.2, -2.6], [1.4, 0.4, 1.4]); part(world, GEO.cyl, MAT.duneTop, [cx + 1.6, cy + 0.3, -1.8], [0.5, 1.6, 0.5], [0, 0.3, Math.PI / 2]); }
  for (const [px, py] of [[10, 1], [70, 2], [106, 3]]) palm(px, py, -3.2, rr(4.5, 6));
  for (const [bx, by] of [[14, 1], [62, 2], [97, 3]]) banner(bx, by + 5.2, -2.2, 1.2, 3.6, MAT.clothR, 3);
  for (const [bx, by] of [[14, 1], [62, 2], [97, 3]]) pole(bx, by, -2.2, 5.2);
  for (const [x0, x1, y] of [[-10, 20, 1], [20, 38, 2.5], [60, 82, 2], [94, 113, 3]]) for (let i = 0; i < 6; i++) inst('rockD', GEO.rock, MAT.inst, [rr(x0 + 0.5, x1 - 0.5), y + 0.1, rr(-2.4, -1.6)], [rr(0, 3), rr(0, 3), 0], rr(0.3, 0.7), '#c89060');
}
function decorL3B() {
  const back = new THREE.Mesh(boxGeoUV(80, 50, 2, 4), MAT.ruin); back.position.set(150, 10, -10); back.receiveShadow = true; world.add(back);
  addWater(123.5, 156.5, -1.9, { hi: '#d8fff8', mid: '#2aa8a0', deep: '#04323a' }, 10, 24);
  // teto sobre o lago, com rachaduras de luz
  const ceil = new THREE.Mesh(boxGeoUV(36, 3, 6, 4), MAT.ruin); ceil.position.set(140, 14.1, -0.5); ceil.castShadow = true; world.add(ceil);
  for (const lx of [127, 137, 153]) lightShaft(lx, 12.6, 0.5, 2.2, 15, 0.15, '#c8fff0', 0.15);
  // colunas meio submersas, arcos, cipós
  for (const [cx, z, h] of [[126, -3.5, 9], [138, 3.6, 5], [150, -3.4, 7], [130, 4.2, 3]]) { part(world, GEO.cyl, MAT.ruinTop, [cx, -2 + h / 2, z], [0.6, h, 0.6]); part(world, GEO.box, MAT.ruin, [cx, -2 + h + 0.25, z], [1.6, 0.5, 1.6]); }
  for (let ax = 116; ax < 188; ax += 9) { const arc = new THREE.Mesh(new THREE.TorusGeometry(4, 0.5, 6, 18, Math.PI), MAT.ruin); arc.position.set(ax + 4.5, 13, -8.6); world.add(arc); part(world, GEO.cyl, MAT.ruin, [ax, 4, -8.6], [0.6, 18, 0.6]); }
  for (let i = 0; i < 30; i++) inst('vineR', GEO.cyl6, MAT.inst, [rr(124, 156), 12.6 - rr(0.5, 3), rr(-2, 2)], [0, 0, rr(-0.1, 0.1)], [0.03, rr(1, 4), 0.03], '#2e7a4a', { cast: false });
  for (let i = 0; i < 14; i++) inst('lily', GEO.cyl, MAT.inst, [rr(124, 156), -1.88, rr(-4, 8)], null, [rr(0.3, 0.6), 0.03, rr(0.3, 0.6)], '#3a9a4a', { cast: false });
  for (const [bx, by] of [[116, 3], [158, 3], [174, 10]]) brazier(bx, by, -2, 'blue');
  for (const [bx, by] of [[118, 3], [162, 3], [180, 10]]) bush(bx, by, -2.4, 1);
  // oásis
  addWater(193, 206, 5.95, { hi: '#e0fff8', mid: '#3ac0c8', deep: '#0a4a5a' }, -1.5, 6);
  for (const [px, pz] of [[189.5, -3], [205, -3.5], [197, -6]]) palm(px, 6, pz, rr(5, 6.5));
  const tent = new THREE.Mesh(new THREE.ConeGeometry(4.5, 3.5, 6, 1, true), MAT.clothR); tent.position.set(196, 12.2, -3.2); tent.scale.z = 0.5; world.add(tent);
  for (const tx of [192.5, 199.5]) pole(tx, 6, -2.4, 4.6);
  buildFountain(205.5, 6);
}
function decorL3C() {
  const back = new THREE.Mesh(boxGeoUV(110, 50, 2, 4), MAT.tomb); back.position.set(262, 12, -10); back.receiveShadow = true; world.add(back);
  for (const [cx, w] of [[222, 26], [250, 18], [296, 34]]) { const gp = new THREE.Mesh(boxGeoUV(w, 6, 0.3, 6), MAT.glyph); gp.position.set(cx, 11.5, -8.8); world.add(gp); }
  // sarcófagos em pé
  for (const sx of [212, 245, 282, 310]) { part(world, GEO.box, MAT.tombCap, [sx, 7.6, -7.6], [1.3, 3.2, 0.8]); part(world, GEO.sph, MAT.gold, [sx, 8.6, -7.15], [0.32, 0.4, 0.1]); part(world, GEO.box, MAT.teal, [sx, 7.2, -7.18], [0.9, 1.2, 0.05]); }
  for (let cx = 210; cx < 318; cx += 11) { part(world, GEO.box, MAT.tomb, [cx, 12, -6.8], [1.4, 18, 1.4]); part(world, GEO.box, MAT.tombCap, [cx, 6.3, -6.8], [1.8, 0.6, 1.8]); part(world, GEO.box, MAT.tombCap, [cx, 21, -6.8], [1.8, 0.6, 1.8]); }
  for (const [bx, by] of [[209, 6], [237, 6], [263, 12], [278, 6], [314, 6]]) brazier(bx, by, -2, 'green');
  banner(290, 16, -3.6, 2, 5, MAT.clothG); banner(302, 16, -3.6, 2, 5, MAT.clothG);
}
function decorL3D() {
  const back = new THREE.Mesh(boxGeoUV(80, 60, 2, 4), MAT.shrine); back.position.set(356, 16, -11); back.receiveShadow = true; world.add(back);
  // estátuas sentadas gigantes
  for (const [sx, ry] of [[345, 0.25], [364.5, -0.25]]) { // afastadas das plataformas de madeira (antes a tábua atravessava a estátua)
    const st = statueFigure(sx, 6.2, -8.2, 4.2, { ry, p: { hipL: [-1.57, 0, 0.1], hipR: [-1.57, 0, -0.1], knL: 1.57, knR: 1.57, shL: [-0.4, 0, 0.1], elL: -1.2, shR: [-0.4, 0, -0.1], elR: -1.2, spine: [0.05, 0, 0] }, hat: true }, MAT.shrineTop);
    part(world, GEO.box, MAT.shrine, [sx, 7.5, -8.4], [3.2, 3, 2.4]);
  }
  part(world, GEO.cyl, MAT.gold, [355, 22, -9.6], [4.5, 0.3, 4.5], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; part(world, GEO.box, MAT.gold, [355 + Math.cos(a) * 6, 22 + Math.sin(a) * 6, -9.7], [0.4, 2.2, 0.2], [0, 0, a - Math.PI / 2]); }
  glowSprite(355, 22, -9, '#ffe080', 18, 0.35);
  for (let cx = 320; cx < 396; cx += 8) { part(world, GEO.cyl, MAT.shrine, [cx, 15, -6.6], [0.7, 18, 0.7]); part(world, GEO.box, MAT.shrineCap, [cx, 24.2, -6.6], [2.0, 0.6, 2.0]); part(world, GEO.box, MAT.shrineCap, [cx, 6.3, -6.6], [2.0, 0.6, 2.0]); }
  for (const bx of [322, 384]) brazier(bx, 6, -2, 'fire');
  banner(345, 20, -3.6, 2, 6, MAT.clothR); banner(365, 20, -3.6, 2, 6, MAT.clothR);
  const pg = new THREE.Group(); pg.position.set(389, 6, -2.2); world.add(pg);
  part(pg, GEO.box, MAT.shrine, [-2.2, 3.5, 0], [1.2, 7, 1.6]); part(pg, GEO.box, MAT.shrine, [2.2, 3.5, 0], [1.2, 7, 1.6]);
  const parc = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 8, 20, Math.PI), MAT.shrineTop); parc.position.set(0, 7, 0); parc.scale.z = 1.4; pg.add(parc);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  door.position.set(0, 4.5, 0.2); door.layers.set(LAYER_FX); pg.add(door);
  return door;
}
function camFloor3(x) { if (x < 38) return 3.4; if (x < 60) return 2.4; if (x < 114) return 4.0; if (x < 124) return 5.0; if (x < 156) return 3.2; if (x < 170) return 5.0; if (x < 188) return 12; if (x < 208) return 8; if (x < 256) return 8.2; if (x < 276) return 13.5; return 8.2; }
function updateLevel3all(dt) { updateLevel3(dt); updateLevel3b(dt); }
const LV3 = {
  build: buildLevel3, zones: ZONES3, relics: RELICS3, prompts: PROMPTS3, start: [-4, 1], fountainX: 205.5, exitX: 389, exitY: 6, next: 4, camFloor: camFloor3, update: updateLevel3all,
  enemies: [['egito', 30, 2.5, [22, 37]], ['grunt', 70, 2, [62, 80]], ['archer', 79, 2], ['egito', 104, 3, [96, 112]], ['assassin', 120, 3, [115, 123]], ['grunt', 163, 3, [158, 168]], ['egito', 180, 10, [172, 187]], ['egito', 245, 6, [240, 250]], ['grunt', 270, 12, [264, 274]]],
  arena: { x0: 282, x1: 312, y: 6, center: 296, patrol: [278, 314], waves: [[['egito', 288, 6], ['grunt', 306, 6], ['archer', 290, 10]], [['brute', 304, 6], ['egito', 286, 6], ['assassin', 310, 6], ['archer', 302, 10]], [['egito', 290, 6], ['egito', 304, 6], ['assassin', 296, 6]]] },
  boss: { make: () => new Sentinel(364, 6, [330.5, 375.5]), trigger: 337, range: [329, 377], camX: 353, camY: 11.0, camZ: 31, name: 'Kheperu, a Sentinela de Pedra', card: ['KHEPERU', 'a Sentinela de Pedra · Guardiã do Santuário'] },
  texts: { l1: 'FASE III · O TEMPLO DAS AREIAS ETERNAS', win1: 'FASE III CONCLUÍDA', win2: 'AS AREIAS SE CURVAM', winPress: 'ENTER PARA A FASE IV' },
};
