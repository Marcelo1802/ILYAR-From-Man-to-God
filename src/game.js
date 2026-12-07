
// =====================================================================
//  JOGO: montagem da fase, combate, loja, arena, chefe, câmera, HUD, estados
// =====================================================================
const STATS = { kills: 0, envKills: 0, impacts: 0, perfects: 0, deaths: 0, dmgTaken: 0, coins: 0, maxCombo: 0, combo: 0, comboT: 0, time: 0, bossDmg: 0 };
let player = null, boss = null, exitDoor = null, exitOpen = false, gameState = 'loading';
let lastCheckpoint = null, maxZone = -1, curPrompt = '';
const SHOP = [], ARENA = { state: 'idle', wave: 0, alive: 0, done: false, queue: [], t: 0, gates: [] };
let bossGate = null, exitGate = null, CINE = null;
const RELICS1 = [
  { id: 'chamas', name: 'Chamas Cortantes', rar: 'Corrompido (Refinado)', desc: 'O ataque especial também lança <em>adagas flamejantes</em>.', price: 140, color: '#ff7a2a', x: 453 },
  { id: 'sede', name: 'Sede da Lâmina', rar: 'Raro', desc: 'Cada golpe que acerta um inimigo <em>restaura 2 de vida</em>.', price: 110, color: '#ff2a4a', x: 457 },
  { id: 'vento', name: 'Rastro do Vento', rar: 'Incomum', desc: 'Sua esquiva deixa um <em>corte de vento</em> que fere os inimigos no caminho.', price: 90, color: '#3af0c0', x: 461 },
];
const PROMPTS1 = [
  { x0: -12, x1: 9, html: '<b>A</b><b>D</b> mover &nbsp;·&nbsp; <b>ESPAÇO</b> pular · no ar, <b>ESPAÇO</b> de novo = <em>pulo duplo</em>' },
  { x0: 9, x1: 26, html: '<b>J</b> ou clique — atacar · aperte de novo para um <em>combo de 3 golpes</em>' },
  { x0: 26, x1: 40, html: '<b>S</b> — esquiva acrobática: atravessa inimigos e ataques' },
  { x0: 44, x1: 60, html: '<b>K</b> ou botão direito — chute! Jogue inimigos contra paredes, água e espinhos' },
  { x0: 117, x1: 124, html: 'Plataformas rachadas desmoronam — não pare de correr!' },
  { x0: 161, x1: 175, html: 'Suba com o <em>pulo duplo</em> e segure a direção contra a parede para <em>correr nela</em> · <b>ESPAÇO</b> na parede = salto' },
  { x0: 199, x1: 218, html: 'Altar de medalhões — aperte <b>E</b> para comprar · <b>B</b> abre sua <em>build</em>' },
  { x0: 219, x1: 231, html: '<b>Q</b> ou <b>L</b> — ataque especial giratório (gasta meia barra azul)' },
  { x0: 264, x1: 279, html: 'Brutos bloqueiam de frente — <em>chute</em> para quebrar a guarda ou esquive para as costas' },
  { x0: 380, x1: 394, html: 'O portão está aberto. Siga em frente, príncipe.', exitOnly: true },
];

const LEVEL = (() => { try { const f = +new URLSearchParams(location.search).get('fase'); return f >= 2 && f <= 6 ? f : 1; } catch (e) { return 1; } })();
let LV = null;
function loadSave() { try { return JSON.parse(localStorage.getItem('lamina_save') || 'null'); } catch (e) { return null; } }
function writeSave(o) { try { localStorage.setItem('lamina_save', JSON.stringify(o)); } catch (e) { } }
function gotoLevel(n, go) { const u = location.href.split('?')[0].split('#')[0]; const q = []; if (n !== 1) q.push('fase=' + n); if (go) q.push('go=1'); location.href = u + (q.length ? '?' + q.join('&') : ''); }
// ---------------------------------------------------------------- construção
// Fase I com o dobro do tamanho: cada trecho original é construído deslocado (withOffset) e entre eles
// entram trechos novos. M1() converte uma coordenada do layout original para o layout novo.
//   0–96 porto · 96–204 porto estendido (novo) · 204–305 muralhas · 305–406 muralhas II (novo)
//   406–443 rua do bazar (novo) · 443–480 refúgio · 480–568 cisterna I (novo) · 568–656 cisterna + arena
//   656–696 pátio estendido (novo) · 696–794 pátio do general + chefe
function M1(x) { return x < 96 ? x : x < 197 ? x + 108 : x < 234 ? x + 246 : x < 322 ? x + 334 : x + 374; }
function zone2Terrain(variant) {   // muralhas: fosso de espinhos com blocos e plataformas que desmoronam
  addSolid(96, -14, 120, 2.5, 'sand');
  addSolid(120, -14, 160, -3, 'sand', { chips: false }); addSpikes(120, 160, -3);
  if (!variant) {
    addSolid(123, 0, 126.5, 2.5, 'block'); addSolid(129.5, 1.5, 132.5, 3.5, 'crumble'); addSolid(135.5, 1.0, 138.5, 3.0, 'crumble');
    addSolid(141.5, 1.8, 145, 4, 'block'); addSolid(148, 1.2, 151, 3.2, 'crumble'); addSolid(154, 1.5, 157, 3.6, 'crumble');
  } else {
    addSolid(123, 0.4, 126, 2.9, 'block'); addSolid(129.5, 2.2, 132, 4.2, 'crumble'); addSolid(135.5, 2.8, 138.5, 4.8, 'block');
    addSolid(142, 1.6, 144.5, 3.6, 'crumble'); addSolid(148, 2.4, 150.5, 4.4, 'crumble'); addSolid(153.5, 1.4, 157, 3.4, 'block');
  }
  addSolid(160, -14, 175, 2.5, 'sand');
  addSolid(167.5, 5.6, 172.6, 6.0, 'ledge', { oneway: false });
  addSolid(175, -14, 197, 10, 'sand');
}
function cisternTerrain(arena, o = {}) {   // cisterna: pontes sobre espinhos e plataformas de madeira
  if (!o.skipFirst) addSolid(234, -14, 241, 4, 'dark');
  addSolid(241, 3.6, 256, 4, 'bridge', { oneway: false });
  addSolid(241, -14, 256, -5, 'dark', { chips: false }); addSpikes(241, 256, -5);
  addSolid(256, -14, 262, 4, 'dark');
  addSolid(262, 3.6, 280, 4, 'bridge', { oneway: false });
  addSolid(262, -14, 280, -5, 'dark', { chips: false }); addSpikes(262, 280, -5);
  addSolid(280, -14, o.endX || 322, 4, 'dark');
  addSolid(291, 7.6, 297, 8, 'ledge', { oneway: false }); addSolid(305, 7.6, 311, 8, 'ledge', { oneway: false });
  if (arena) ARENA.gates = [addGate(281.2, 4, 16, 'dark'), addGate(321, 4, 16, 'dark')];
}
function buildLevel1() {
  initMaterials();
  // ---------- ZONA 1 — Porto em Chamas (original, 0–96)
  addSolid(-40, -14, -12, 26, 'quay');
  addSolid(-12, -14, 10, 0, 'quay');
  addSolid(10, -0.4, 40, 0, 'dock');
  addSolid(16.6, 0, 18.0, 1.4, 'crate');
  addSolid(27.8, 0, 29.2, 1.4, 'crate'); addSolid(28.0, 1.4, 29.2, 2.6, 'crate');
  addSolid(44.5, -0.4, 68, 0, 'dock');
  addSolid(65.6, 0, 67.0, 1.3, 'crate');
  addSolid(68, -14, 110, 2.5, 'quay');   // cais elevado contínuo até o porto estendido
  hazards.push({ x0: 9, y0: -40, x1: 69, y1: -1.75, kind: 'water', dmg: 15 });
  decorZone1();
  // ---------- PORTO ESTENDIDO (novo, 96–204): cais dos mercadores sobre a água
  addSolid(110, -0.4, 128, 0, 'dock'); addSolid(114.6, 0, 116, 1.3, 'crate');
  addSolid(132, -0.4, 150, 0, 'dock'); addSolid(139.6, 0, 141, 1.4, 'crate'); addSolid(139.8, 1.4, 141, 2.6, 'crate');
  // vão largo (13,5): só passa com pulo duplo + esquiva no ar → tablado pequeno → pulo simples até a doca
  addSolid(163.5, -0.4, 167, 0, 'dock');
  addSolid(170.5, -0.4, 192, 0, 'dock'); addSolid(173.2, 0, 174.6, 1.3, 'crate'); addSolid(186.4, 0, 187.8, 1.4, 'crate'); addSolid(186.6, 1.4, 187.8, 2.6, 'crate');
  addSolid(192, -14, 204, 2.5, 'quay');
  hazards.push({ x0: 109, y0: -40, x1: 193, y1: -1.75, kind: 'water', dmg: 15 });
  decorHarborExt();
  // ---------- ZONA 2 — Muralhas de Arenito (original, 204–305)
  withOffset(108, () => { zone2Terrain(false); decorZone2(); });
  // ---------- MURALHAS II (novo, 305–406): o mesmo paredão, com outro arranjo de blocos
  withOffset(209, () => { zone2Terrain(true); decorZone2(); }, -0.06);
  // ---------- RUA DO BAZAR (novo, 406–443)
  addSolid(406, -14, 480, 4, 'bazar');   // rua + refúgio num piso só (sem emenda)
  decorBazarStreet();
  // ---------- ZONA 3 — Bazar / refúgio (original, 443–480)
  withOffset(246, () => { decorZone3(); });
  // ---------- CISTERNA I (novo, 480–568): pontes e plataformas, sem arena
  withOffset(246, () => { cisternTerrain(false, { endX: 329 }); decorZone4(); }, -0.06);   // o último piso já cobre a entrada da cisterna original
  // ---------- ZONA 4 — Cisterna + arena (original, 568–656)
  withOffset(334, () => { cisternTerrain(true, { skipFirst: true }); decorZone4(); });
  // ---------- PÁTIO ESTENDIDO (novo, 656–696)
  decorCourtyardExt();
  // ---------- ZONA 5 — Pátio do General (original, 696–794)
  withOffset(374, () => {
    addSolid(282, -14, 378, 4, 'purple');   // começa já no pátio estendido (656): piso contínuo
    bossGate = addGate(337.5, 4, 18, 'purple'); exitGate = addGate(377.5, 4, 18, 'purple'); setGateSilent(exitGate, true);
    addSolid(378, -14, 398, 4, 'purple');
    addSolid(398, -14, 420, 30, 'purple');
    exitDoor = decorZone5();
  });

  // potes, baú, moedas soltas (coordenadas originais convertidas + trechos novos)
  for (const [x, y] of [[23, 0], [36, 0], [49, 0], [61, 0], [77, 2.5], [90, 2.5], [104, 2.5], [116, 2.5], [163, 2.5], [181, 10], [195, 10], [238, 4], [259, 4], [284, 4], [318, 4], [326, 4]]) pot(M1(x), y);
  for (const [x, y] of [[100, 2.5], [118, 0], [136, 0], [171.3, 0], [181, 0], [190, 0], [197, 2.5], [313, 2.5], [372, 2.5], [394, 10], [410, 4], [439, 4], [484, 4], [505, 4], [530, 4], [563, 4], [662, 4], [691, 4]]) pot(x, y);
  chest(M1(192.5), 10); chest(201, 2.5); chest(401, 10);
  coinArc(40.2, 44.3, 0.8, 2.3, 5); staticCoin(17.3, 2.3); staticCoin(28.6, 3.5); staticCoin(66.3, 2.2);
  coinArc(128.2, 131.8, 0.8, 2.3, 4); coinArc(151, 162.5, 2.2, 3.4, 7); coinArc(167.3, 170.2, 0.8, 2.0, 3); staticCoin(115.3, 2.2); staticCoin(140.4, 3.5); staticCoin(173.9, 2.2); staticCoin(187.2, 3.5); coinArc(176, 185, 1.2, 1.0, 5);
  for (const [x0, x1, y] of [[126.5, 129.5, 3.8], [132.5, 135.5, 4.4], [138.5, 141.5, 4.2], [145, 148, 5.0], [151, 154, 4.3], [157, 160, 4.4]]) { coinArc(M1(x0), M1(x1), y, 1.2, 3); coinArc(x0 + 209, x1 + 209, y + 0.6, 1.2, 3); }
  coinArc(M1(168), M1(172), 6.8, 0.6, 4); coinArc(M1(176), M1(180), 11, 1.2, 3); coinArc(377, 381, 6.8, 0.6, 4); coinArc(385, 389, 11, 1.2, 3);
  coinArc(M1(243), M1(254), 5.2, 1.5, 6); coinArc(M1(264), M1(278), 5.2, 1.5, 7); coinArc(489, 500, 5.2, 1.5, 6); coinArc(510, 524, 5.2, 1.5, 7);
  coinArc(538, 542, 9, 0.6, 3); coinArc(552, 556, 9, 0.6, 3);
  for (const c of staticCoins) spawnCoin(c.x, c.y, 3, true);
  // checkpoints
  for (const [x, y] of [[2, 0], [74, 2.5], [162, 2.5], [200.5, 4], [237.5, 4], [327, 4]]) checkpoint(M1(x), y);
  for (const [x, y] of [[178, 0], [307, 2.5], [409, 4], [483, 4], [659, 4]]) checkpoint(x, y);
  // loja
  for (const r of LV.relics) buildPedestal(r);
  trimCaps(); flushInstances(world);
}
function setGateSilent(g, closed) { g.closed = closed; g.s.active = closed; g.cur = closed ? 1 : 0; g.g.position.y = closed ? g.y0 : g.y0 - g.h - 0.2; if (g.hz) g.hz.active = !closed; }
function spawnEnemies() {
  for (const e of ENEMIES) e.destroy(); ENEMIES.length = 0;
  for (const [t, x, y, p] of LV.enemies) if (!(DEFEATED.has(t + x))) { const e = makeEnemy(t, x, y, { patrol: p }); e.key = t + x; }
}
const DEFEATED = new Set();

const LV1 = {
  build: buildLevel1, relics: RELICS1, prompts: [...PROMPTS1.map((p) => ({ ...p, x0: M1(p.x0), x1: M1(p.x0) + (p.x1 - p.x0) })), { x0: 142, x1: 150, html: 'Vão largo: <b>ESPAÇO</b> no ar = <em>pulo duplo</em> e depois <b>S</b> = <em>esquiva no ar</em>' }], start: [-4, 0], fountainX: M1(225), exitX: M1(392), camMaxX: M1(390), exitY: 4, next: 2, camFloor: camFloor1,
  enemies: [
    ...[['grunt', 54, 0, [48, 62]], ['grunt', 82, 2.5, [76, 90]], ['archer', 93, 2.5], ['grunt', 112, 2.5, [104, 118]], ['archer', 166.5, 2.5], ['grunt', 186, 10, [178, 194]], ['grunt', 259, 4, [257, 261]], ['brute', 271, 4, [266, 276]]].map(([t, x, y, p]) => [t, M1(x), y, p && p.map(M1)]),
    // porto estendido
    ['grunt', 120, 0, [111, 127]], ['archer', 140.4, 2.6], ['grunt', 145, 0, [133, 149]], ['grunt', 180, 0, [176, 185]], ['archer', 187.2, 2.6], ['brute', 198, 2.5, [193, 203]], ['archer', 201, 2.5],
    // muralhas II
    ['grunt', 321, 2.5, [313, 328]], ['archer', 324.5, 2.5], ['archer', 375.5, 2.5], ['grunt', 391, 10, [386, 404]],
    // rua do bazar
    ['grunt', 418, 4, [410, 426]], ['grunt', 432, 4, [427, 440]],
    // cisterna I
    ['grunt', 505, 4, [503, 507]], ['grunt', 532, 4, [528, 540]], ['archer', 540, 8], ['brute', 552, 4, [545, 562]], ['archer', 554, 8],
    // pátio estendido
    ['grunt', 668, 4, [660, 676]], ['archer', 684, 4], ['brute', 690, 4, [682, 695]],
  ],
  arena: { x0: M1(287), x1: M1(318), y: 4, center: M1(301), patrol: [M1(282), M1(320)], waves: [[['grunt', M1(298), 4], ['grunt', M1(313), 4], ['archer', M1(294), 8]], [['brute', M1(309), 4], ['grunt', M1(289), 4], ['archer', M1(308), 8], ['grunt', M1(316), 4]]] },
  boss: { make: () => new Boss(M1(366), 4, [M1(337.5), M1(377.5)]), trigger: M1(343), range: [M1(336), M1(379)], camX: M1(357.5), camY: 7.6, name: 'Gorvak, o Inquebrável', card: ['GORVAK', 'o Inquebrável · General da Horda Rubra'] },
  texts: { l1: 'FASE I · A QUEDA DO PORTO', win1: 'FASE I CONCLUÍDA', win2: 'O PORTO É SEU', winPress: 'ENTER PARA A FASE II' },
};
let ALL_RELICS = [];
function applyLevelTexts() {
  const T = LV.texts; $('tPhase').textContent = T.l1;
  document.querySelector('#win .logo1').textContent = T.win1; document.querySelector('#win .big').textContent = T.win2; document.querySelector('#win .press').textContent = T.winPress;
  $('bossName').textContent = LV.boss.name; document.querySelector('#bossCard .t1').textContent = LV.boss.card[0]; document.querySelector('#bossCard .t2').textContent = LV.boss.card[1];
  const sv = loadSave() || {};
  const unl = Math.max(sv.unlocked || 1, LEVEL), others = [1, 2, 3, 4, 5, 6].filter((n) => n !== LEVEL);
  document.title = 'ILYAR: De Homem a Deus — ' + T.l1;
}
// ---------------------------------------------------------------- loja de medalhões
function drawRelicIcon(g, S, r) { drawRelicArt(g, S, r); }
function buildPedestal(r) {
  const x = r.x, y = r.y || 4, PZ = -1.35;   // pedestal atrás da linha do jogador (ele passa na frente)
  part(world, GEO.cyl, MAT.bazarTop, [x, y + 0.4, PZ], [0.55, 0.8, 0.55]);
  part(world, GEO.cyl, MAT.bazar, [x, y + 1.0, PZ], [0.35, 0.6, 0.35]);
  const em = brazier(x, y + 1.25, PZ, 'green', 0.85);
  const g = new THREE.Group(); g.position.set(x, y + 3.4, PZ + 0.4); world.add(g);
  // medalhão pintado (mesma arte do HUD e do cartão) + raios de luz girando atrás
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; drawRelicArt(cv.getContext('2d'), 512, r);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const med = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false, toneMapped: false }));
  med.scale.set(2.6, 2.6, 1); med.layers.set(LAYER_FX); g.add(med);
  const rays = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: relicRaysTex(), color: r.color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  rays.scale.set(5.2, 5.2, 1); rays.position.z = -0.05; rays.layers.set(LAYER_FX); g.add(rays);
  const rays2 = rays.clone(); rays2.material = rays.material.clone(); rays2.material.color.set('#fff2c0'); rays2.material.opacity = 0.35; rays2.scale.set(3.2, 3.2, 1); g.add(rays2);
  const glow = glowSprite(x, y + 3.4, PZ + 0.6, r.color, 3.2, 0.5);
  const beamM = new THREE.Mesh(GEO.plane, new THREE.MeshBasicMaterial({ map: TX.shaft, color: '#fff2b0', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  beamM.scale.set(0.9, 6, 1); beamM.rotation.z = Math.PI; beamM.position.set(x, y + 4.3, PZ + 0.3); beamM.layers.set(LAYER_FX); world.add(beamM);
  SHOP.push({ r, g, em, glow, beamM, rays, rays2, bought: false, x, y });
}
const ttEl = $('tooltip'), ttIco = $('ttIco').getContext('2d');
let ttShown = null;
function updateShop(dt) {
  let near = null;
  for (const s of SHOP) {
    if (!s.bought) {
      s.g.rotation.y = Math.sin(G.time * 1.2 + s.x) * 0.35; s.g.position.y = s.y + 3.4 + Math.sin(G.time * 2 + s.x) * 0.12;
      const hot = Math.abs(player.x - s.x) < 1.35; s.rays.rotation.z = G.time * 0.35; s.rays2.rotation.z = -G.time * 0.22;
      s.rays.material.opacity = damp(s.rays.material.opacity, hot ? 0.9 : 0.5, 6, dt); s.g.scale.setScalar(damp(s.g.scale.x, hot ? 1.12 : 1, 8, dt));
      if (Math.random() < dt * (hot ? 10 : 4)) spawnP({ tex: TX.dot, color: Math.random() < 0.5 ? '#fff2b0' : s.r.color, add: true, x: s.x + rand(-1, 1), y: s.g.position.y + rand(-1, 1), z: 0.9, vy: rand(0.3, 1), size: 0.12, size2: 0.02, life: 0.9 });
    }
    if (!s.bought && Math.abs(player.x - s.x) < 1.35 && Math.abs(player.y - s.y) < 2) near = s;
    if (s.flyT !== undefined && s.flyT < 1) {
      s.flyT += dt * 1.8; const t = s.flyT;
      s.g.position.set(lerp(s.x, player.x, t), lerp(s.y + 3.4, player.y + 1.2, t) + Math.sin(t * Math.PI) * 1.5, 0.8); s.g.scale.setScalar(1 - t * 0.8);
      if (s.flyT >= 1) { s.g.visible = false; glowFlash(player.x, player.y + 1, 4, s.r.color, 0.4); ringFX(player.x, player.y + 1, 4, s.r.color, 0.4); }
    }
  }
  if (near !== ttShown) {
    ttShown = near;
    if (near) { const rc = rarityOf(near.r); drawRelicIcon(ttIco, 300, near.r); $('ttName').textContent = near.r.name; $('ttRar').textContent = near.r.rar; $('ttDesc').innerHTML = near.r.desc; ttEl.style.setProperty('--rc', rc.c); ttEl.style.setProperty('--rd', rc.d); }
  }
  if (near) {
    // cartão ao lado do medalhão (direita, ou esquerda se não couber); nunca sai da tela nem cobre o HUD
    const my = near.g.position.y, [sx, sy] = worldToScreen(near.x, my, 0.4), [ex] = worldToScreen(near.x + 1.35, my, 0.4), rpx = ex - sx;
    const w = ttEl.offsetWidth, h = ttEl.offsetHeight, right = sx + rpx + 22 + w < innerWidth - 16;
    const lx = right ? sx + rpx + 22 : sx - rpx - 22, ty = clamp(sy, h / 2 + 64, innerHeight - h / 2 - 16);
    ttEl.classList.add('side'); ttEl.classList.toggle('l', !right);
    ttEl.style.left = lx + 'px'; ttEl.style.top = ty + 'px'; ttEl.style.opacity = 1; ttEl.style.setProperty('--ay', clamp(sy - ty + h / 2, 26, h - 26) + 'px');
    const can = player.coins >= near.r.price; ttEl.classList.toggle('cant', !can);
    $('ttPrice').innerHTML = `<span class="key">E</span> Comprar${can ? '' : ' <span class="need">· moedas insuficientes</span>'}<span class="cost"><span class="cico"></span>${near.r.price}</span>`;
    if (Input.interP && gameState === 'play') {
      if (can) {
        player.coins -= near.r.price; near.bought = true; near.flyT = 0; near.em.kind = 'gold'; near.glow.material.opacity = 0; near.beamM.visible = false;
        SFX.buy(); screenFlash(0.25); acquireRelic(near.r); updateHUD(true);
      } else { SFX.deny(); ttEl.classList.remove('shake'); void ttEl.offsetWidth; ttEl.classList.add('shake'); }
    }
  } else ttEl.style.opacity = 0;
}
function updateReticle() {
  const P = player, on = gameState === 'play' && P && P.weapon === 'arco' && mouseAiming(), r = $('reticle'), d = $('reticleDot');
  r.style.display = d.style.display = on ? 'block' : 'none'; document.body.style.cursor = on ? 'none' : '';
  if (!on) return; const tr = `translate(${Mouse.sx}px,${Mouse.sy}px)`; r.style.transform = d.style.transform = tr;
  const pw = P.state === 'bow' ? Math.min(1, P.drawT / 0.75) : 0; r.style.setProperty('--p', (pw * 100).toFixed(0) + '%'); r.classList.toggle('full', pw >= 1); r.classList.toggle('lock', !!P.assist && (P.state === 'bow' || P.state === 'bowRec'));
}
function updateWeaponHUD(P) { const bow = P.weapon === 'arco'; $('weaponIco').textContent = bow ? '🏹' : '⚔'; $('weaponName').textContent = bow ? 'ARCO' : 'ESPADA'; }
function addRelicIcon(r) { const c = document.createElement('canvas'); c.width = c.height = 68; drawRelicIcon(c.getContext('2d'), 68, r); $('relics').appendChild(c); }

// ---------------------------------------------------------------- combate do jogador
function playerHit(P, rect, dmg, o) {
  const id = P.swingId; let landed = false;
  const targets = ENEMIES.filter((e) => !e.dead); if (boss && !boss.dead) targets.push(boss);
  for (const e of targets) {
    if (e.hitId === id) continue;
    const r = { x0: e.x - e.w / 2, x1: e.x + e.w / 2, y0: e.y, y1: e.y + e.h };
    if (!rectHit(rect, r)) continue;
    e.hitId = id;
    let d = P.relics.has('rubra') ? Math.round(dmg * 1.25) : dmg; const crit = !o.kick && Math.random() < 0.12; if (crit) d = Math.round(d * 1.8);
    const dir = o.radial ? (Math.sign(e.x - P.x) || P.facing) : P.facing;
    const res = e.damage(d, dir, { ...o, crit, src: P });
    if (res === true) {
      landed = true; P.energy = Math.min(100, P.energy + (o.kick ? 4 : 7));
      STATS.combo++; STATS.comboT = 2.4; STATS.maxCombo = Math.max(STATS.maxCombo, STATS.combo);
      if (P.relics.has('sede') && P.hp < P.maxHp) { P.hp = Math.min(P.maxHp, P.hp + 2); }
      if (P.relics.has('gelo') && !e.isBoss) { e.slowT = 2; for (let k = 0; k < 4; k++) spawnP({ tex: TX.shard, color: '#c8f4ff', add: true, x: e.x, y: e.y + 1.2, z: 1, vx: rand(-3, 3), vy: rand(0, 4), grav: 8, size: 0.25, size2: 0.05, life: 0.4 }); }
    }
  }
  for (const b of breakables) {
    if (b.dead || b.hitId === id) continue;
    if (rectHit(rect, { x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y, y1: b.y + b.h })) { b.hitId = id; breakIt(b, P.facing); }
  }
  for (const p of PROJ) {
    if (p.kind !== 'arrow' || p.friendly || p.stuck) continue;
    if (rectHit(rect, { x0: p.x - 0.4, x1: p.x + 0.4, y0: p.y - 0.3, y1: p.y + 0.3 })) {
      p.friendly = true; p.vx = P.facing * 22; p.vy = 0.5; p.life = 2; p.hit = new Set(); sparks(p.x, p.y, P.facing, 8); SFX.clang(); popText(p.x, p.y + 0.6, 'REBATIDA!', 'word'); hitstop(0.05);
    }
  }
  if (landed) { hitstop(o.stop || 0.05); shake(o.heavy ? 0.32 : o.kick ? 0.22 : 0.14); SFX.hit(o.heavy); if (o.kick) SFX.kick(); }
}
function breakIt(b, dir) {
  if (b.kind === 'pot') {
    b.dead = true; b.g.visible = false; SFX.breakPot(); dust(b.x, b.y + 0.3, 3);
    for (let i = 0; i < 9; i++) spawnP({ tex: TX.shard, color: pick([b.col, shade(b.col, -0.15), '#3a1a2a']), x: b.x, y: b.y + 0.4, z: 0.8, vx: dir * rand(1, 7) + rand(-2, 2), vy: rand(2, 8), grav: 22, size: rand(0.25, 0.45), size2: 0.2, life: 0.8, rot: rand(0, 6), vr: rand(-10, 10) });
    dropCoins(b.x, b.y, randi(2, 3) * 5);
    if (Math.random() < 0.22) spawnFruit(b.x, b.y + 0.5);
  } else if (b.kind === 'chest') {
    b.dead = true; SFX.buy(); dropCoins(b.x, b.y + 0.5, 60); glowFlash(b.x, b.y + 1, 5, '#ffd060', 0.5); b.glow.material.opacity = 0;
    b.openT = 0; animated.push(() => { if (b.openT < 1) { b.openT += 0.04; b.lid.rotation.x = -sstep(0, 1, b.openT) * 1.9; } });
    popText(b.x, b.y + 2, 'TESOURO!', 'word');
  }
}
const FRUITS = [];
function spawnFruit(x, y) {
  const g = new THREE.Group(); part(g, GEO.sph, toon('#d8243a', { emissive: '#5a0010' }), [0, 0, 0], [0.22, 0.2, 0.22]); part(g, GEO.cone, toon('#e8b040'), [0, 0.22, 0], [0.08, 0.12, 0.08]); scene.add(g);
  FRUITS.push({ x, y, vx: rand(-2, 2), vy: 7, w: 0.4, h: 0.4, g, t: 0 });
}
function updateFruits(dt) {
  for (let i = FRUITS.length - 1; i >= 0; i--) {
    const f = FRUITS[i]; f.t += dt; f.vy -= 30 * dt; moveBody(f, dt); if (f.onGround) f.vx *= 0.8;
    f.g.position.set(f.x, f.y + 0.2 + Math.sin(f.t * 4) * 0.06, 0.4); f.g.rotation.y += dt * 2;
    if (f.t > 0.4 && Math.abs(player.x - f.x) < 0.8 && Math.abs(player.y + 0.8 - f.y) < 1.4) { player.hp = Math.min(player.maxHp, player.hp + 20); popText(player.x, player.y + 2.2, '+20', 'heal'); SFX.heal(); glowFlash(player.x, player.y + 1, 3, '#7aff8a', 0.3); scene.remove(f.g); FRUITS.splice(i, 1); }
    else if (f.y < -30) { scene.remove(f.g); FRUITS.splice(i, 1); }
  }
}
function collectCoin(c) {
  const v = player.relics.has('ima') ? Math.ceil(c.value * 1.5) : c.value; player.coins += v; STATS.coins += v; SFX.coin(); scene.remove(c.m);
  spawnP({ tex: TX.star, color: '#fff2a0', add: true, x: c.x, y: c.y + 0.2, z: 1.2, size: 0.2, size2: 0.9, life: 0.2 });
  const el = $('coins'); el.classList.add('bump'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('bump'), 90);
}
function perfectDodge(P) {
  slowmo(0.5, 0.25); P.energy = Math.min(100, P.energy + 25); STATS.perfects++;
  popText(P.x, P.y + 2.6, 'ESQUIVA PERFEITA!', 'word'); SFX.perfect(); ringFX(P.x, P.y + 1, 5, '#bff4ff', 0.45);
}
function respawnAtSafe(P) {
  const s = P.lastSafe; P.x = s.x; P.y = s.y + 0.05; P.vx = P.vy = 0; P.setState('normal'); P.inv = 1.2; P.blinkT = 1.2;
  screenFlash(0.25); dust(P.x, P.y, 6); P.resetCloth();
}
function onEnemyKilled(e) {
  if (e.key) DEFEATED.add(e.key);
  if (e.wave !== undefined) ARENA.alive--;
}
function onBossKilled(b) {
  Music.setMode('silent'); $('bossBar').style.opacity = 0; STATS.bossTime = STATS.time;

}
function setGateSilentAnim(g, closed) { setGate(g, closed); }

// ---------------------------------------------------------------- projéteis
function updateProjectiles(dt) {
  for (let i = PROJ.length - 1; i >= 0; i--) {
    const p = PROJ[i]; p.life -= dt; if (p.life <= 0) { if (p.mark) scene.remove(p.mark); removeProj(i); continue; }
    if (p.update) { if (p.update(p, dt) === false) removeProj(i); continue; }
    if (p.kind === 'arrow') {
      if (p.stuck > 0) { p.stuck -= dt; if (p.stuck <= 0) removeProj(i); continue; }
      p.vy -= 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.m.position.set(p.x, p.y, 0.3); p.m.rotation.z = Math.atan2(p.vy, p.vx);
      if (insideSolid(p.x + Math.sign(p.vx) * 0.45, p.y)) { p.stuck = 1.2; SFX.wall(); dust(p.x, p.y, 1); continue; }
      if (!p.friendly) { if (rectHit({ x0: p.x - 0.3, x1: p.x + 0.3, y0: p.y - 0.15, y1: p.y + 0.15 }, bodyRect(player))) { if (player.hurt(p.dmg, p.x - p.vx)) { removeProj(i); continue; } } }
      else if (projHitEnemies(p, 20, 6)) { removeProj(i); continue; }
    } else if (p.kind === 'dagger') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.6); p.m.rotation.z = Math.atan2(p.vy, p.vx);
      if (Math.random() < 0.8) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x, y: p.y, z: 0.6, vx: -p.vx * 0.05, vy: 1, size: 0.45, size2: 0.05, life: 0.3 });
      if (insideSolid(p.x, p.y)) { sparks(p.x, p.y, -Math.sign(p.vx), 5, '#ffb040'); removeProj(i); continue; }
      if (projHitEnemies(p, p.dmg, 4, true)) { removeProj(i); continue; }
    } else if (p.kind === 'shock' && p.arcane) {
      p.x += p.vx * dt; p.t += dt; p.m.position.set(p.x, p.y, 0);
      for (let k = 0; k < p.kids.length; k++) { const c = p.kids[k], u = c.userData, grow = clamp((p.t - u.d) / 0.12, 0, 1); c.scale.set(1, grow * (0.82 + Math.sin(G.time * 26 + u.ph) * 0.18), 1); }
      if (Math.random() < dt * 40) spawnP({ tex: TX.dot, color: pick(ARCANE), add: true, x: p.x + rand(-0.6, 0.6), y: p.y + rand(0, 1.8), z: rand(-0.5, 1.2), vx: -p.vx * 0.15, vy: rand(1.5, 5), grav: 4, size: rand(0.1, 0.22), size2: 0.03, life: rand(0.3, 0.6) });
      if (Math.random() < dt * 18) spawnP({ tex: TX.glow, color: '#7a3aff', add: true, x: p.x - Math.sign(p.vx) * 1.2, y: p.y + 0.15, z: 0.4, size: 2.2, size2: 0.6, sx: 2, life: 0.5 });
      if (Math.random() < dt * 14) dust(p.x, p.y, 1, Math.sign(p.vx), 0.8);
      if (insideSolid(p.x + Math.sign(p.vx) * 0.6, p.y + 0.5) || !hasGround(p.x, p.y)) { for (let k = 0; k < 14; k++) spawnP({ tex: TX.shard, color: pick(ARCANE), add: true, x: p.x, y: p.y + rand(0.2, 2), z: 0.8, vx: rand(-8, 8), vy: rand(2, 10), grav: 20, size: rand(0.2, 0.45), size2: 0.05, life: rand(0.3, 0.6), stretch: 0.03 }); ringFX(p.x, p.y + 0.6, 5, '#6af0ff', 0.35); dust(p.x, p.y, 4); removeProj(i); continue; }
      if (rectHit({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y, y1: p.y + p.h }, bodyRect(player)) && !p.hitP) { if (player.hurt(p.dmg, p.x - p.vx)) p.hitP = true; }
    } else if (p.kind === 'shock') {
      p.x += p.vx * dt; p.m.position.set(p.x, p.y, 0); p.m.scale.set(1, 0.85 + Math.sin(G.time * 40) * 0.15, 1);
      if (Math.random() < dt * 30) { dust(p.x, p.y, 1, Math.sign(p.vx), 0.9); spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x, y: p.y + 0.3, z: 0.8, vy: 3, size: 0.6, size2: 0.1, life: 0.35 }); }
      if (insideSolid(p.x + Math.sign(p.vx) * 0.6, p.y + 0.5) || !hasGround(p.x, p.y)) { dust(p.x, p.y, 4); removeProj(i); continue; }
      if (rectHit({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y, y1: p.y + p.h }, bodyRect(player)) && !p.hitP) { if (player.hurt(p.dmg, p.x - p.vx)) p.hitP = true; }
    } else if (p.kind === 'orb') {
      p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.m.position.set(p.x, p.y, 0.5);
      if (p.arcane) {
        p.shell.scale.setScalar(0.42 + Math.sin(G.time * 30) * 0.06); p.ring.rotation.z += dt * 9; p.ring.scale.setScalar(1.5 + Math.sin(G.time * 18) * 0.25);
        spawnP({ tex: TX.glow, color: '#8a4aff', add: true, x: p.x, y: p.y, z: 0.45, size: 1.4, size2: 0.2, life: 0.35 });
        if (Math.random() < 0.9) spawnP({ tex: TX.dot, color: pick(ARCANE), add: true, x: p.x + rand(-0.2, 0.2), y: p.y + rand(-0.2, 0.2), z: 0.6, vx: -p.vx * 0.15 + rand(-1.5, 1.5), vy: rand(-1, 2), size: rand(0.12, 0.24), size2: 0.03, life: rand(0.3, 0.55) });
        if (Math.random() < 0.3) spawnP({ tex: TX.star, color: '#c8ffff', add: true, x: p.x, y: p.y, z: 0.7, size: 0.5, size2: 0.05, life: 0.25, vr: 8 });
      } else { p.m.children[1].scale.setScalar(0.36 + Math.sin(G.time * 30) * 0.05);
      if (Math.random() < 0.9) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x, y: p.y, z: 0.5, vx: -p.vx * 0.1, vy: 1, size: 0.6, size2: 0.05, life: 0.35 }); }
      let boom = insideSolid(p.x, p.y - 0.15) || p.y < -30;
      if (!boom && rectHit({ x0: p.x - 0.3, x1: p.x + 0.3, y0: p.y - 0.3, y1: p.y + 0.3 }, bodyRect(player))) { if (player.hurt(p.dmg, p.x)) boom = true; }
      if (boom) {
        let gy = -1e9; for (const s of solids) if (s.active && p.x > s.x0 && p.x < s.x1 && s.y1 <= p.y + 0.8 && s.y1 > gy) gy = s.y1; if (gy < -1e8) gy = p.y; /* poça cai no chão abaixo, mesmo se a orbe acertou o jogador no ar */
        if (p.arcane) {
          SFX.fire(); shake(0.18); glowFlash(p.x, gy + 0.6, 6, '#9a5aff', 0.35); glowFlash(p.x, gy + 0.5, 2.6, '#e8ffff', 0.15); ringFX(p.x, gy + 0.4, 5.5, '#6af0ff', 0.4); ringFX(p.x, gy + 0.4, 3.5, '#c070ff', 0.3);
          for (let k = 0; k < 16; k++) spawnP({ tex: k % 3 ? TX.dot : TX.shard, color: pick(ARCANE), add: true, x: p.x, y: gy + 0.4, z: 0.8, vx: rand(-9, 9), vy: rand(3, 12), grav: 22, drag: 1, size: rand(0.12, 0.35), size2: 0.03, life: rand(0.35, 0.7), stretch: k % 3 ? 0 : 0.03 });
          dust(p.x, gy, 4);
          hazards.push({ x0: p.x - 0.9, x1: p.x + 0.9, y0: gy - 0.2, y1: gy + 0.7, kind: 'fire', dmg: 10, noRespawn: true, cx: p.x, life: 2.2, temp: true, pal: ARCANE });
        } else {
        SFX.fire(); glowFlash(p.x, gy + 0.4, 3, '#ff8a2a', 0.3); dust(p.x, gy, 3);
        hazards.push({ x0: p.x - 0.8, x1: p.x + 0.8, y0: gy - 0.2, y1: gy + 0.7, kind: 'fire', dmg: 10, noRespawn: true, cx: p.x, life: 2.2, temp: true }); }
        removeProj(i); continue;
      }
    } else if (p.kind === 'wind') {
      p.x += p.vx * dt; projHitEnemies(p, p.dmg, 2, true, true);
    }
  }
}
function projHitEnemies(p, dmg, knock, multi = false, rectBig = false) {
  const rect = { x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - (rectBig ? 0 : p.h / 2), y1: p.y + (rectBig ? p.h : p.h / 2) };
  const targets = ENEMIES.filter((e) => !e.dead); if (boss && !boss.dead) targets.push(boss);
  for (const e of targets) {
    if (p.hit && p.hit.has(e)) continue;
    if (!rectHit(rect, { x0: e.x - e.w / 2, x1: e.x + e.w / 2, y0: e.y, y1: e.y + e.h })) continue;
    if (p.hit) p.hit.add(e);
    const r = e.damage(dmg, Math.sign(p.vx) || 1, { knock, pierce: true });
    if (r === true) { SFX.hit(false); hitstop(0.03); player.energy = Math.min(100, player.energy + 3); }
    if (!multi) return true;
  }
  return false;
}

// ---------------------------------------------------------------- mundo dinâmico
function updateWorld(dt) {
  for (const s of crumbles) {
    const c = s.crumble;
    if (c.state === 'shake') {
      c.t += dt; s.mesh.position.x = c.base.x + Math.sin(c.t * 70) * 0.06; s.mesh.position.y = c.base.y - c.t * 0.05;
      if (Math.random() < dt * 20) spawnP({ tex: TX.puff, color: '#e8c89a', x: rand(s.x0, s.x1), y: s.y0, z: rand(-1, 1), vy: -2, grav: 10, size: 0.2, size2: 0.05, life: 0.5 });
      if (c.t > 0.5) { c.state = 'fall'; c.t = 0; c.vy = 0; s.active = false; SFX.crumble(); dust((s.x0 + s.x1) / 2, s.y1, 6, 0, 1.2); }
    } else if (c.state === 'fall') {
      c.t += dt; c.vy -= 32 * dt; s.mesh.position.y += c.vy * dt; s.mesh.rotation.z += dt * 0.4;
      if (c.t > 1.2) s.mesh.visible = false;
      if (c.t > 4.0 && !(player.x + 0.4 > s.x0 && player.x - 0.4 < s.x1 && player.y < s.y1 + 2 && player.y + player.h > s.y0)) {
        c.state = 'idle'; s.active = true; s.mesh.visible = true; s.mesh.position.copy(c.base); s.mesh.rotation.z = 0; s.mesh.scale.setScalar(0.01); c.pop = 0; dust((s.x0 + s.x1) / 2, s.y1 - 0.5, 4);
      }
    } else if (c.pop !== undefined && c.pop < 1) { c.pop = Math.min(1, c.pop + dt * 5); s.mesh.scale.setScalar(sstep(0, 1, c.pop)); }
  }
  for (const g of gates) {
    const target = g.closed ? 1 : 0; g.cur = approach(g.cur, target, dt * (g.closed ? 3 : 1.2));
    g.g.position.y = g.y0 - (1 - g.cur) * (g.h + 0.2); if (g.hz) g.hz.active = g.cur < 0.05;
    if (g.cur !== target && Math.random() < dt * 25) dust(g.x + rand(-0.6, 0.6), g.y0, 1, 0, 1);
  }
  for (const c of checkpoints) {
    if (!c.on && Math.abs(player.x - c.x) < 1.3 && Math.abs(player.y - c.y) < 2.5 && !player.dead) {
      c.on = true; c.em.on = true; c.em.kind = 'green'; c.em.glow.material.color.set('#50ff90'); lastCheckpoint = c;
      SFX.checkpoint(); toast('PONTO DE RETORNO', 1.4); ringFX(c.x, c.y + 1.8, 4, '#60ff90', 0.5);
      player.hp = Math.min(player.maxHp, player.hp + 25);
      for (const o of checkpoints) if (o !== c) o.cur = false; c.cur = true;
    }
  }
  if (exitOpen) { exitDoor.material.opacity = 0.55 + Math.sin(G.time * 3) * 0.15; if (Math.random() < dt * 10) spawnP({ tex: TX.dot, color: '#ffe0a0', add: true, x: LV.exitX + rand(-1.4, 1.4), y: LV.exitY + 0.2, z: -1.8, vy: rand(1, 3), size: 0.12, size2: 0.02, life: 1.4 }); }
  for (let i = hazards.length - 1; i >= 0; i--) { const h = hazards[i]; if (!h.temp) continue; h.life -= dt; if (Math.random() < dt * 22) spawnP({ tex: TX.flame, color: pick(h.pal || FLAMEC.fire), add: true, x: rand(h.x0, h.x1), y: h.y0 + 0.3, z: rand(-0.5, 1), vy: rand(1.5, 3), size: rand(0.4, 0.7), size2: 0.05, life: 0.5, wob: 1 }); if (h.pal && Math.random() < dt * 6) spawnP({ tex: TX.glow, color: '#7a3aff', add: true, x: (h.x0 + h.x1) / 2, y: h.y0 + 0.3, z: 0.4, size: 2.4, size2: 1.4, sx: 1.6, life: 0.4 }); if (h.life <= 0) hazards.splice(i, 1); }
  for (const m of waterMats) { m.uniforms.time.value = G.time; m.uniforms.camX.value = CAM.x; }
  for (const m of foamMats) m.uniforms.time.value = G.time;
  for (const fn of animated) fn(G.time);
}

// ---------------------------------------------------------------- arena + chefe
function updateArena(dt) {
  if (!ARENA.done && ARENA.state === 'idle' && player.x > LV.arena.x0 && player.x < LV.arena.x1 && player.y >= LV.arena.y - 0.2 && !player.dead) {
    ARENA.state = 'fight'; setGate(ARENA.gates[0], true); setGate(ARENA.gates[1], true); startWave(0);
  }
  if (ARENA.state !== 'fight') return;
  ARENA.t += dt;
  for (let i = ARENA.queue.length - 1; i >= 0; i--) { const q = ARENA.queue[i]; if (ARENA.t >= q.t) { const e = makeEnemy(q.type, q.x, q.y, { spawnFx: true, patrol: LV.arena.patrol, facing: Math.sign(player.x - q.x) || -1 }); e.wave = ARENA.wave; e.alerted = true; e.state = 'chase'; ARENA.queue.splice(i, 1); } }
  if (ARENA.queue.length === 0 && ARENA.alive <= 0) {
    if (ARENA.wave < LV.arena.waves.length - 1) { startWave(ARENA.wave + 1); }
    else { ARENA.state = 'done'; ARENA.done = true; setGate(ARENA.gates[0], false); setGate(ARENA.gates[1], false); toast('ARENA LIMPA!', 1.8); dropCoins(LV.arena.center, LV.arena.y + 2, 50); SFX.victory(); }
  }
}
function startWave(i) {
  const W = LV.arena.waves;
  ARENA.wave = i; ARENA.t = 0; ARENA.alive = W[i].length; ARENA.queue = W[i].map(([type, x, y], k) => ({ type, x, y, t: 0.9 + k * 0.45 }));
  toast(`ONDA ${i + 1} / ${W.length}`, 1.3); SFX.roar();
}
function resetArena() {
  for (const e of ENEMIES) if (e.wave !== undefined) { e.destroy(); e.remove = true; }
  ARENA.queue = []; ARENA.alive = 0; ARENA.state = 'idle'; ARENA.wave = 0;
  setGateSilent(ARENA.gates[0], false); setGateSilent(ARENA.gates[1], false);
}
function updateBossTrigger(dt) {
  if (boss && boss.state === 'dormant' && player.x > LV.boss.trigger && !player.dead) {
    CINE = { t: 0, stage: 0 }; player.ctrl = false; setGate(bossGate, true); boss.setState('intro'); Music.setMode('silent');
    $('letterTop').style.height = '11vh'; $('letterBot').style.height = '11vh'; $('hud').style.opacity = 0;
  }
  if (CINE) {
    CINE.t += dt;
    if (CINE.stage === 0 && CINE.t > 0.9) { CINE.stage = 1; SFX.roar(); shake(0.9); ringFX(boss.x, boss.y + 3, 14, '#ff3a2a', 0.6); const c = $('bossCard'); c.classList.remove('show'); void c.offsetWidth; c.classList.add('show'); }
    if (CINE.stage === 1 && CINE.t > 3.4) {
      CINE = null; player.ctrl = true; boss.setState('idle'); Music.setMode('boss');
      $('letterTop').style.height = '0'; $('letterBot').style.height = '0'; $('hud').style.opacity = 1; $('bossBar').style.opacity = 1;
    }
  }
  if (boss && boss.dead && !exitOpen && boss.deadT > 2.0) { exitOpen = true; dropCoins(boss.x, boss.y + 3, 120); setGate(exitGate, false); SFX.victory(); toast('GORVAK FOI DERROTADO', 2.6); Music.setMode('victory'); }
  if (exitOpen && player.x > LV.exitX - 1.5 && gameState === 'play') winGame();
}
function resetBoss() {
  if (boss) { scene.remove(boss.rig.root); }
  if (typeof FX4 !== 'undefined' && FX4.frost && FX4.frost.on) FX4.frost.t = FX4.frost.dur;
  if (LV.onBossReset) LV.onBossReset();
  boss = LV.boss.make(); CINE = null; player.ctrl = true; setGateSilent(bossGate, false);
  $('letterTop').style.height = '0'; $('letterBot').style.height = '0'; $('bossBar').style.opacity = 0;
}

// ---------------------------------------------------------------- câmera
const CAM = { x: 0, y: 3, z: 22, tz: 22, look: 2 };
const _ldir = new THREE.Vector3(-16, 31, 24).normalize(), _lr = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), _ldir).normalize(), _lu = new THREE.Vector3().crossVectors(_ldir, _lr), _lp = new THREE.Vector3();
function camFloor1o(x) { if (x < 119) return 1.4; if (x < 161) return 2.0; if (x < 197) return 3.6; if (x < 241) return 5.2; if (x < 281) return 5.0; return 5.3; }
function camFloor1(x) {   // layout novo: trechos originais usam a curva original; trechos novos têm a sua
  if (x < 96) return camFloor1o(x); if (x < 204) return 1.4; if (x < 305) return camFloor1o(x - 108); if (x < 406) return camFloor1o(x - 209);
  if (x < 480) return 5.2; if (x < 568) return 5.0; if (x < 656) return camFloor1o(x - 334); if (x < 696) return 5.3; return camFloor1o(x - 374);
}
function camFloor(x) { return LV.camFloor(x); }
function updateCamera(dt, snap = false) {
  const P = player;
  const onWall = P.state === 'climb' || P.state === 'wallrun';
  const aiming = P.state === 'bow' && P.weapon === 'arco';
  CAM.look = damp(CAM.look, onWall ? -P.facing * 0.6 : aiming ? P.facing * Math.cos(P.aimA || 0) * 8 : P.facing * 2.3 + clamp(P.vx * 0.1, -1.2, 1.2), onWall ? 3.5 : aiming ? 3 : 2.2, dt);
  CAM.lookY = damp(CAM.lookY || 0, aiming ? Math.sin(P.aimA || 0) * 5 : 0, 3, dt);
  let tx = P.x + CAM.look, ty = Math.max(P.y + 2.0 + CAM.lookY, camFloor(P.x)); CAM.tz = 22;
  if (gameState === 'title') { tx = player.x + 1.5 + Math.sin(G.time * 0.15) * 1.2; ty = player.y + 3.2; CAM.tz = 21; }
  else if (CINE) { tx = boss.x - 3; ty = boss.y + (boss.introDy !== undefined ? boss.introDy : 3.4); CAM.tz = boss.introZ || 17; }
  else if (boss && !['dormant'].includes(boss.state) && player.x > LV.boss.range[0] && player.x < LV.boss.range[1] && !exitOpen) { tx = lerp(tx, LV.boss.camX, 0.6); ty = LV.boss.camY; CAM.tz = LV.boss.camZ || 28; }
  else if (ARENA.state === 'fight') { tx = lerp(tx, LV.arena.center, 0.45); ty = Math.max(ty, LV.arena.y + 3.2); CAM.tz = 25.5; }
  tx = clamp(tx, -3, LV.camMaxX || 390);
  if (snap) { CAM.x = tx; CAM.y = ty; CAM.z = CAM.tz; }
  CAM.x = damp(CAM.x, tx, 5.5, dt); CAM.y = damp(CAM.y, ty, 3.8, dt); CAM.z = damp(CAM.z, CAM.tz, 2.2, dt);
  // na tela de título a imagem é deslocada para a direita: o herói fica ao lado do menu, não atrás dele
  { const W = innerWidth, H = innerHeight; G.titleOff = damp(G.titleOff || 0, gameState === 'title' ? 0.24 : 0, 3, dt);
    if (G.titleOff > 0.001) camera.setViewOffset(W, H, -W * G.titleOff, 0, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset(); }
  const s = G.trauma * G.trauma; G.trauma = Math.max(0, G.trauma - dt * 1.7);
  const t = performance.now() / 1000;
  const ox = (Math.sin(t * 61) + Math.sin(t * 37.3) * 0.5) * s * 0.55, oy = (Math.sin(t * 53.1) + Math.sin(t * 29.7) * 0.5) * s * 0.45;
  camera.position.set(CAM.x + ox, CAM.y + 1.4 + oy, CAM.z);
  camera.lookAt(CAM.x + ox * 0.6, CAM.y - 0.15 + oy * 0.6, 0);
  camera.rotateZ(Math.sin(t * 47) * s * 0.025);
  { const ld = _ldir, r = _lr, u = _lu; const snap = 68 / 2048;
    _lp.set(CAM.x, CAM.y - 3, 0); let a = _lp.dot(r), b = _lp.dot(u); const c = _lp.dot(ld);
    a = Math.round(a / snap) * snap; b = Math.round(b / (44 / 2048)) * (44 / 2048);
    _lp.copy(r).multiplyScalar(a).addScaledVector(u, b).addScaledVector(ld, c);
    sunL.target.position.copy(_lp); sunL.position.copy(_lp).addScaledVector(ld, 44); sunL.target.updateMatrixWorld(); }
}

// ---------------------------------------------------------------- HUD
let hudHp = -1, hudEn = -1, hudCoins = -1;
function updateHUD(force) {
  const P = player;
  if (force || P.hp !== hudHp) { hudHp = P.hp; const f = clamp(P.hp / P.maxHp, 0, 1) * 100; $('hpFill').style.width = f + '%'; $('hpLag').style.width = f + '%'; $('hpTxt').textContent = Math.ceil(P.hp); }
  if (force || Math.round(P.energy) !== hudEn) { hudEn = Math.round(P.energy); $('enFill').style.width = P.energy + '%'; $('enBar').classList.toggle('full', P.energy >= 50); }
  if (force || P.coins !== hudCoins) { hudCoins = P.coins; $('coinTxt').textContent = P.coins; }
  STATS.comboT -= 1 / 60; if (STATS.comboT <= 0) STATS.combo = 0;
  const cb = $('combo'); if (STATS.combo >= 3) { cb.style.opacity = 1; $('comboN').textContent = STATS.combo; } else cb.style.opacity = 0;
  if (boss && boss.state !== 'dormant') { const f = clamp(boss.hp / boss.maxHp, 0, 1) * 100; $('bossFill').style.width = f + '%'; $('bossLag').style.width = f + '%'; $('bossNum').textContent = `${Math.ceil(boss.hp)}/${boss.maxHp}`; }
  // prompt de tutorial
  let html = ''; if (gameState === 'play' && !CINE) for (const p of LV.prompts) if (P.x >= p.x0 && P.x < p.x1 && (!p.exitOnly || exitOpen)) { html = p.html; break; }
  if (html !== curPrompt) { curPrompt = html; const el = $('prompt'); if (html) { el.innerHTML = html.replace(/<em>/g, '<span style="color:#ffb070">').replace(/<\/em>/g, '</span>'); el.style.opacity = 1; } else el.style.opacity = 0; }
  // interação (fonte / baú)
  let it = '';
  if (Math.abs(P.x - LV.fountainX) < 1.6 && !FOUNTAIN.used) it = '<span class="key">E</span> Beber da fonte';
  const ch = breakables.find((b) => b.kind === 'chest' && !b.dead && Math.abs(P.x - b.x) < 1.6 && Math.abs(P.y - b.y) < 1.5); if (ch) it = '<span class="key">E</span> Abrir';
  const ie = $('interact');
  if (it && gameState === 'play') { const [sx, sy] = worldToScreen(P.x, P.y + 2.6); ie.innerHTML = it; ie.style.left = sx + 'px'; ie.style.top = sy + 'px'; ie.style.opacity = 1; } else ie.style.opacity = 0;
  if (Input.interP && gameState === 'play') {
    if (ch) breakIt(ch, P.facing);
    else if (Math.abs(P.x - LV.fountainX) < 1.6 && !FOUNTAIN.used) { FOUNTAIN.used = true; P.hp = P.maxHp; P.energy = 100; popText(P.x, P.y + 2.4, 'VIDA PLENA', 'heal'); SFX.heal(); glowFlash(P.x, P.y + 1, 5, '#60e0ff', 0.5); ringFX(P.x, P.y + 1, 5, '#60e0ff', 0.5); }
  }
  // nome da zona
  const zi = zoneIndex(P.x);
  if (zi > maxZone && gameState === 'play') { maxZone = zi; showZone(zi); }
  postMat.uniforms.hurt.value = G.hurtV = Math.max(0, G.hurtV - 1 / 60 * 2.2);
  if (P.hp < 25 && !P.dead) postMat.uniforms.hurt.value = Math.max(postMat.uniforms.hurt.value, 0.45 + Math.sin(G.time * 5) * 0.15);
}
const FOUNTAIN = { used: false };
let zoneTimer = null;
function showZone(i) {
  const z = ZONES[i]; $('zoneA').textContent = z.a; $('zoneB').textContent = z.name; const el = $('zoneName');
  el.style.opacity = 1; el.style.letterSpacing = '0px'; clearTimeout(zoneTimer); zoneTimer = setTimeout(() => { el.style.opacity = 0; }, 3200);
}
let toastTimer = null;
function toast(text, dur = 1.5) { const el = $('toast'); el.textContent = text; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.style.opacity = 0), dur * 1000); }

// ---------------------------------------------------------------- menus (pausa / morte / vitória)
function makePapyrus() {
  const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#e3c992'; g.fillRect(0, 0, S, S);
  const rnd = mulberry(77);
  // tiras de papiro cruzadas (fibras horizontais e verticais)
  for (let i = 0; i < 70; i++) { const y = rnd() * S, h = 2 + rnd() * 7; g.fillStyle = `rgba(${150 + rnd() * 40 | 0},${105 + rnd() * 30 | 0},${50 + rnd() * 20 | 0},${0.05 + rnd() * 0.09})`; g.fillRect(0, y, S, h); g.fillRect(0, y - S, S, h); }
  for (let i = 0; i < 55; i++) { const x = rnd() * S, w = 2 + rnd() * 6; g.fillStyle = `rgba(${140 + rnd() * 40 | 0},${95 + rnd() * 30 | 0},${45 + rnd() * 20 | 0},${0.04 + rnd() * 0.06})`; g.fillRect(x, 0, w, S); }
  for (let i = 0; i < 900; i++) { const x = rnd() * S, y = rnd() * S; g.strokeStyle = `rgba(120,80,35,${0.05 + rnd() * 0.1})`; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + rnd() * 22, y + (rnd() - 0.5) * 1.5); g.stroke(); }
  // manchas e desgaste
  for (let i = 0; i < 16; i++) { const x = rnd() * S, y = rnd() * S, r = 20 + rnd() * 70, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(130,80,30,${0.06 + rnd() * 0.1})`); gr.addColorStop(1, 'rgba(130,80,30,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const id = g.getImageData(0, 0, S, S), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8; } g.putImageData(id, 0, 0);
  document.documentElement.style.setProperty('--papyrus', `url(${c.toDataURL('image/jpeg', 0.85)})`);
  // bordas rasgadas e enroladores em cada card
  for (const card of document.querySelectorAll('.card')) {
    const pz = document.createElement('div'); pz.className = 'papy'; const pts = []; const r2 = mulberry(card.parentElement.id.length * 31);
    for (let i = 0; i <= 24; i++) pts.push(`${(r2() * 1.6).toFixed(2)}% ${(i / 24 * 100).toFixed(2)}%`);
    for (let i = 24; i >= 0; i--) pts.push(`${(100 - r2() * 1.6).toFixed(2)}% ${(i / 24 * 100).toFixed(2)}%`);
    pz.style.clipPath = `polygon(${pts.join(',')})`;
    const t = document.createElement('i'), b = document.createElement('i'); t.className = 'rod t'; b.className = 'rod b';
    card.prepend(pz); card.append(t, b);
  }
}
const LV_NAMES = ['I · A Queda do Porto', 'II · A Cidadela ao Luar', 'III · O Templo das Areias', 'IV · Os Picos de Alborz', 'V · O Palácio da Ampulheta', 'VI · O Coração do Damavand'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const MENU = { host: null, items: [], sel: 0, stack: [], onBack: null };
const isMuted = () => { try { return localStorage.getItem('lamina_mute') === '1'; } catch (e) { return false; } };
function applyMute() { if (AU.master) AU.master.gain.value = isMuted() ? 0 : 0.85; }
function menuTick() { if (AU.ac) tone({ f: 740, type: 'triangle', dur: 0.05, vol: 0.05, lp: 3000 }); }
function menuOkSfx() { if (AU.ac) { tone({ f: 660, type: 'triangle', dur: 0.07, vol: 0.06 }); tone({ f: 990, type: 'triangle', dur: 0.12, vol: 0.06, delay: 0.06 }); } }
function firstOn(items) { const i = items.findIndex((x) => !x.off); return i < 0 ? 0 : i; }
function menuOpen(screenId, items, onBack) { menuClose(); MENU.host = document.querySelector('#' + screenId + ' .menu'); MENU.items = items; MENU.sel = firstOn(items); MENU.onBack = onBack || null; menuRender(); }
function menuSub(items, onLeave) { MENU.stack.push({ items: MENU.items, sel: MENU.sel, onBack: MENU.onBack, onLeave }); MENU.items = items; MENU.sel = firstOn(items); MENU.onBack = null; menuRender(); }
function menuBack() { if (MENU.stack.length) { const s = MENU.stack.pop(); if (s.onLeave) s.onLeave(); MENU.items = s.items; MENU.sel = s.sel; MENU.onBack = s.onBack; menuRender(); menuTick(); } else if (MENU.onBack) MENU.onBack(); }
function menuClose() { if (MENU.host) MENU.host.innerHTML = ''; MENU.host = null; MENU.items = []; MENU.stack = []; MENU.onBack = null; }
function menuRender() {
  const h = MENU.host; if (!h) return; h.innerHTML = '';
  MENU.items.forEach((it, i) => {
    const d = document.createElement('div'); d.className = 'mItem' + (i === MENU.sel ? ' sel' : '') + (it.off ? ' off' : '');
    d.textContent = typeof it.label === 'function' ? it.label() : it.label;
    if (it.tag) { const t = document.createElement('span'); t.className = 'mTag'; t.textContent = it.tag; d.appendChild(t); }
    d.addEventListener('mouseenter', () => { if (!it.off && MENU.sel !== i) { MENU.sel = i; menuRender(); menuTick(); } });
    d.addEventListener('mousedown', (e) => { e.stopPropagation(); });
    d.addEventListener('click', (e) => { e.stopPropagation(); if (!it.off) { MENU.sel = i; menuPick(); } });
    h.appendChild(d);
  });
}
function menuPick() { const it = MENU.items[MENU.sel]; if (!it || it.off) return; menuOkSfx(); it.act(); }
function menuInput() {
  if (!MENU.host || !MENU.items.length) return false;
  if (Input.mUp || Input.mDown) { const n = MENU.items.length; let s = MENU.sel; for (let k = 0; k < n; k++) { s = (s + (Input.mDown ? 1 : -1) + n) % n; if (!MENU.items[s].off) break; } if (s !== MENU.sel) { MENU.sel = s; menuRender(); menuTick(); } }
  else if (Input.mOk) menuPick();
  else if (Input.mBack) menuBack();
  return true;
}
function levelItems() {
  const un = 6;
  return [...LV_NAMES.map((nm, i) => ({ label: 'Fase ' + nm, tag: i + 1 === LEVEL ? 'atual' : i + 1 > un ? 'bloqueada' : '', off: i + 1 > un, act: () => gotoLevel(i + 1, true) })), { label: 'Voltar', act: menuBack }];
}
const commonItems = (back) => [
  { label: 'Reiniciar a fase', act: () => gotoLevel(LEVEL, true) },
  { label: 'Escolher fase', act: () => openMap(back) },
];
function soundItem() { return { label: () => 'Som: ' + (isMuted() ? 'desligado' : 'ligado'), act: () => { try { localStorage.setItem('lamina_mute', isMuted() ? '0' : '1'); } catch (e) {} applyMute(); menuRender(); } }; }
// tela de controles: abre por cima do título ou da pausa e devolve o menu de quem chamou
function openControls(back) {
  $('controls').classList.remove('hidden'); document.body.classList.add('cOpen');
  const close = () => { $('controls').classList.add('hidden'); document.body.classList.remove('cOpen'); back(); };
  menuOpen('controls', [{ label: 'Voltar', act: close }], close);
}
function openTitleMenu() {
  menuOpen('title', [
    { label: 'Jogar', tag: 'Fase ' + ROMAN[LEVEL - 1], act: () => { menuClose(); startGame(); } },
    { label: 'Escolher fase', act: () => openMap(openTitleMenu) },
    { label: 'Controles', act: () => openControls(openTitleMenu) },
    soundItem(),
  ]);
}
function openPause() {
  gameState = 'pause'; $('pause').classList.remove('hidden'); $('hud').style.opacity = 0; if (AU.ac) AU.mus.gain.value = 0.1; $('pauseSub').textContent = 'Fase ' + LV_NAMES[LEVEL - 1];
  showPauseMenu();
}
function showPauseMenu() {
  menuOpen('pause', [
    { label: 'Continuar', act: closePause },
    ...commonItems(showPauseMenu),
    { label: 'Build e poderes', act: () => openBuild(showPauseMenu) },
    { label: 'Controles', act: () => openControls(showPauseMenu) },
    soundItem(),
    { label: 'Menu principal', act: () => gotoLevel(LEVEL) },
  ], closePause);
}
function closePause() { menuClose(); gameState = 'play'; $('pause').classList.add('hidden'); $('hud').style.opacity = 1; if (AU.ac) AU.mus.gain.value = 0.3; clearPressed(); }
function openDeath() {
  menuOpen('death', [
    { label: 'Levantar', tag: 'ponto de retorno', act: () => { menuClose(); respawnFromDeath(); clearPressed(); } },
    ...commonItems(openDeath),
    { label: 'Menu principal', act: () => gotoLevel(LEVEL) },
  ]);
}
function openWinMenu() {
  const nx = LV.next || 1;
  menuOpen('win', [
    { label: nx === 1 ? 'Recomeçar na Fase I' : 'Seguir para a Fase ' + ROMAN[nx - 1], act: () => gotoLevel(nx, true) },
    { label: 'Jogar esta fase de novo', act: () => gotoLevel(LEVEL, true) },
    { label: 'Escolher fase', act: () => openMap(openWinMenu) },
    { label: 'Menu principal', act: () => gotoLevel(LEVEL) },
  ]);
}

// ---------------------------------------------------------------- estados do jogo
function startGame() {
  menuClose(); audioInit(); applyMute(); gameState = 'play'; $('title').classList.add('hidden'); $('hud').style.opacity = 1; player.ctrl = true; maxZone = -1;
  STATS.time = 0; Music.setMode('explore');
}
function respawnFromDeath() {
  const c = lastCheckpoint || checkpoints[0];
  const coins = player.coins, relics = player.relics, energy = player.energy;
  player.reset(c.x + 1, c.y); player.coins = coins; player.relics = relics; player.energy = Math.max(energy, 30);
  for (const p of PROJ.splice(0)) scene.remove(p.m);
  if (ARENA.state === 'fight') resetArena();
  if (boss && !boss.dead) { resetBoss(); Music.setMode('explore'); }
  spawnEnemies();
  $('death').classList.add('hidden'); gameState = 'play'; $('hud').style.opacity = 1; updateCamera(1, true); screenFlash(0.3);
}
function winGame() {
  gameState = 'win'; player.ctrl = false; $('hud').style.opacity = 0; Music.setMode('victory'); SFX.victory();
  const t = STATS.time, mm = Math.floor(t / 60), ss = Math.floor(t % 60).toString().padStart(2, '0');
  const score = STATS.kills * 50 + STATS.envKills * 80 + STATS.impacts * 60 + STATS.perfects * 70 + STATS.maxCombo * 20 + STATS.coins - STATS.deaths * 250 - STATS.dmgTaken * 2 - Math.max(0, t - 420) * 3;
  const rank = score > 2300 ? 'S' : score > 1600 ? 'A' : score > 900 ? 'B' : 'C';
  $('winStats').innerHTML = [['Tempo', `${mm}:${ss}`], ['Inimigos derrotados', STATS.kills], ['Abates com cenário', STATS.envKills], ['Impactos na parede', STATS.impacts], ['Esquivas perfeitas', STATS.perfects], ['Maior combo', STATS.maxCombo], ['Moedas coletadas', STATS.coins], ['Quedas', STATS.deaths]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  $('winRank').textContent = rank;
  const sv = loadSave() || {}; sv.unlocked = Math.max(sv.unlocked || 1, LEVEL + 1); sv.coins = player.coins; sv.relics = [...player.relics]; sv.equip = player.equip; sv.stash = player.stash; sv.slots = player.slots; sv.maxHp = player.maxHp; writeSave(sv);
  setTimeout(() => $('win').classList.remove('hidden'), 900);
}

// ---------------------------------------------------------------- laço principal
let last = performance.now(), deathT = 0, smoothSlow = 0;
function simulate(dt) {
  if (dt <= 0) return;
  G.time += dt;
  updateMovers(G.time, [player, boss, ...ENEMIES, ...COINS, ...FRUITS]);
  if (LV.update) LV.update(dt);
  if (gameState === 'play' || gameState === 'dead') STATS.time += gameState === 'play' ? dt : 0;
  player.update(dt * (player.timeK || 1));
  for (const e of ENEMIES) { e.slowT = (e.slowT || 0) - dt; e.update(e.slowT > 0 ? dt * 0.5 : dt, player); }
  // colisões entre inimigos (empurrão + arremessos)
  for (let i = 0; i < ENEMIES.length; i++) for (let j = i + 1; j < ENEMIES.length; j++) {
    const a = ENEMIES[i], b = ENEMIES[j]; if (a.dead || b.dead) continue;
    const dx = b.x - a.x, minD = (a.w + b.w) / 2 * 0.8;
    if (Math.abs(dx) < minD && Math.abs(a.y - b.y) < 1.5) {
      const flying = a.state === 'knock' && Math.abs(a.vx) > 7 ? a : b.state === 'knock' && Math.abs(b.vx) > 7 ? b : null;
      if (flying) { const other = flying === a ? b : a; const v = flying.vx; flying.vx *= 0.3; other.damage(14, Math.sign(v), { kick: true, knock: Math.abs(v) * 0.7 }); flying.damage(8, -Math.sign(v), {}); popText(other.x, other.y + 2.6, 'COLISÃO!', 'word'); SFX.impact(); shake(0.3); STATS.impacts++; }
      else { const push = (minD - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1); if (!insideSolid(a.x - push, a.y + 0.5)) a.x -= push; if (!insideSolid(b.x + push, b.y + 0.5)) b.x += push; }
    }
  }
  for (let i = ENEMIES.length - 1; i >= 0; i--) if (ENEMIES[i].remove) { ENEMIES[i].destroy(); ENEMIES.splice(i, 1); }
  if (boss) boss.update(dt, player);
  updateProjectiles(dt); updateCoins(dt, player); updateFruits(dt); updateWorld(dt);
  updateArena(dt); updateBossTrigger(dt); updateShop(dt);
  updateArcs(dt); updateParticles(dt); updateEmitters(dt, CAM.x); updateAmbient(dt, CAM.x, CAM.y, zoneIndex(CAM.x), CAM.x);
  if (player.dead && gameState === 'play') { deathT += dt; if (deathT > 1.4) { gameState = 'dead'; deathT = 0; $('death').classList.remove('hidden'); $('hud').style.opacity = 0; openDeath(); } }
}
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.05, (now - last) / 1000); last = now;
  pollInput();
  const _lvKey = gameState === 'title' ? [1, 2, 3, 4, 5, 6].find((n) => n !== LEVEL && Pressed['Digit' + n]) : 0;
  if (BUILD.open) buildInput();
  else if (MAP.open) mapInput();
  else if (gameState === 'play' && Input.buildP && !player.dead) openBuild();
  else if (_lvKey) gotoLevel(_lvKey);
  else if (gameState === 'title') menuInput();
  else if (gameState === 'play' && Input.pauseP) openPause();
  else if (gameState === 'pause' || gameState === 'dead') menuInput();
  else if (gameState === 'win' && !$('win').classList.contains('hidden')) { if (!MENU.host) openWinMenu(); else menuInput(); }
  let dt = rdt;
  if (G.slowT > 0) { G.slowT -= rdt; dt *= G.slowS; }
  smoothSlow = damp(smoothSlow, G.slowT > 0 ? 1 : 0, 10, rdt); postMat.uniforms.slowmo.value = smoothSlow;
  if (G.hitstop > 0) { G.hitstop -= rdt; dt = 0; }
  if (gameState !== 'pause' && gameState !== 'loading' && gameState !== 'build') simulate(dt);
  updateNums(rdt); mapDraw(rdt);
  if (player) { updateCamera(rdt); applyZone(CAM.x, G.time); updateHUD(); updateReticle(); }
  G.flash = Math.max(0, G.flash - rdt * 3); postMat.uniforms.flash.value = G.flash; postMat.uniforms.time.value = now / 1000;
  renderFrame();
  clearPressed();
}

// ---------------------------------------------------------------- inicialização
function init() {
  resize();
  LV = [null, LV1, LV2, LV3, LV4, LV5, LV6][LEVEL]; ALL_RELICS = RELICS1.concat(RELICS2, RELICS3, RELICS4, RELICS5, RELICS6);
  if (LV.zones) setZones(LV.zones);
  LEDGE_Q = []; BANNER_Q = []; LV.build(); finalizeLedges(); finalizeBanners();
  player = new Player(); player.reset(LV.start[0], LV.start[1]); player.ctrl = false;
  if (LEVEL > 1) { const sv = loadSave(); if (sv) { player.coins = sv.coins || 0; player.maxHp = sv.maxHp || 100; player.hp = player.maxHp; buildState();
    if (sv.equip) { player.slots = sv.slots || 3; player.equip = sv.equip.slice(0, SLOT_MAX); while (player.equip.length < SLOT_MAX) player.equip.push(null); player.stash = sv.stash || []; }
    else { const L = sv.relics || []; player.slots = Math.min(SLOT_MAX, Math.max(3, L.length)); L.slice(0, SLOT_MAX).forEach((id, i) => (player.equip[i] = id)); }
    for (const id of player.equip) if (id) player.relics.add(id); } }
  buildState(); refreshRelicHUD();
  lastCheckpoint = checkpoints[0];
  spawnEnemies();
  boss = LV.boss.make();
  applyLevelTexts();
  updateCamera(1, true); applyZone(0, 0);
  updateHUD(true);
  gameState = 'title'; makePapyrus(); openTitleMenu();
  if (new URLSearchParams(location.search).has('go')) { startGame(); history.replaceState(null, '', location.href.replace(/[?&]go=1/, '').replace(/\?$/, '')); }
  $('loading').classList.add('hidden'); $('fade').style.opacity = 0;
  requestAnimationFrame(frame);
  window.__dbg = { player, G, ENEMIES, get boss() { return boss; }, STATS, ARENA, tp(x, y) { player.x = x; player.y = y; player.vx = player.vy = 0; player.lastSafe = { x, y }; updateCamera(1, true); player.resetCloth(); }, start: startGame, win: () => winGame(), sim(n, held = [], press = []) { for (const k of held) Keys[k] = true; for (const k of press) Pressed[k] = true; for (let i = 0; i < n; i++) { pollInput(); simulate(1 / 60); clearPressed(); } for (const k of held) Keys[k] = false; return { x: +player.x.toFixed(2), y: +player.y.toFixed(2), st: player.state, hp: player.hp, vx: +player.vx.toFixed(1), vy: +player.vy.toFixed(1) }; }, pause() { gameState = 'pause'; }, setState(s) { gameState = s; }, get state() { return gameState; }, Input, Mouse, mouseWorld, PROJ, hazards, ARROW_TARGETS, aimMouse(wx, wy) { const v = new THREE.Vector3(wx, wy, 0).project(camera); Mouse.nx = v.x; Mouse.ny = v.y; Mouse.sx = (v.x + 1) / 2 * innerWidth; Mouse.sy = (1 - v.y) / 2 * innerHeight; Mouse.t = performance.now(); Mouse.moved = true; return mouseWorld(0); }, setAimK(k) { AIMK = k; }, renderer, gates, CAM, camera, solids, scene, dropCoins, COINS, relics: () => ALL_RELICS, drawRelicArt };
}
try { init(); } catch (err) { $('loading').textContent = 'ERRO: ' + err.message; console.error(err); }
