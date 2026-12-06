// ================================================================ BUILD (espaços de poder)
// O jogador começa com 3 espaços e pode desbloquear até 5 nos refúgios. Relíquias compradas além do
// limite vão para a coleção; na tela de Build ele escolhe quais ficam ativas.
const SLOT_MAX = 5, SLOT_PRICE = { 4: 150, 5: 400 };
const BUILD = { open: false, row: 'slots', i: 0, pending: null, back: null, prevState: 'play', els: null };

function buildState() { // garante os campos no jogador
  const P = player; if (!P.equip) { P.slots = P.slots || 3; P.equip = new Array(SLOT_MAX).fill(null); P.stash = []; } return P;
}
function relicById(id) { return ALL_RELICS.find((r) => r.id === id); }
function applyRelicStats(id, on) {
  const P = player; if (id === 'coracao') { P.maxHp += on ? 30 : -30; P.hp = on ? P.hp + 30 : Math.min(P.hp, P.maxHp); }
}
function syncRelics() { const P = buildState(); P.relics.clear(); for (const id of P.equip) if (id) P.relics.add(id); refreshRelicHUD(); updateHUD(true); }
function equipRelic(id, slot) {
  const P = buildState(); if (slot == null) slot = P.equip.findIndex((x, i) => i < P.slots && !x); if (slot < 0 || slot >= P.slots) return false;
  const old = P.equip[slot]; if (old) { P.stash.push(old); applyRelicStats(old, false); }
  P.stash = P.stash.filter((x) => x !== id); P.equip[slot] = id; applyRelicStats(id, true); syncRelics(); return true;
}
function unequipRelic(slot) { const P = buildState(), id = P.equip[slot]; if (!id) return; P.equip[slot] = null; P.stash.push(id); applyRelicStats(id, false); syncRelics(); }
// compra na loja: entra num espaço livre, ou vai para a coleção e abre a Build para trocar
function acquireRelic(r) {
  const P = buildState();
  if (equipRelic(r.id)) { toast(r.name.toUpperCase(), 1.6); return; }
  P.stash.push(r.id); refreshRelicHUD(); toast('ESPAÇOS CHEIOS', 1.4);
  setTimeout(() => { if (gameState === 'play' && !BUILD.open) { openBuild(); BUILD.row = 'stash'; BUILD.i = P.stash.length - 1; BUILD.pending = r.id; renderBuild(); } }, 900);
}
function inRefuge() { return LV && Math.abs(player.x - LV.fountainX) < 26; }
function buySlot() {
  const P = buildState(), n = P.slots + 1, price = SLOT_PRICE[n];
  if (n > SLOT_MAX) return;
  if (!inRefuge()) { buildMsg('Espaços só podem ser desbloqueados nos refúgios.', true); SFX.deny(); return; }
  if (P.coins < price) { buildMsg(`Faltam ${price - P.coins} moedas para o ${n}º espaço.`, true); SFX.deny(); return; }
  P.coins -= price; P.slots = n; SFX.buy(); screenFlash(0.2); buildMsg(`${n}º espaço desbloqueado!`); refreshRelicHUD(); updateHUD(true); renderBuild(true);
}

// ---------- HUD: espaços abaixo da barra de vida ----------
function refreshRelicHUD() {
  const P = buildState(), h = $('relics'); if (!h) return; h.innerHTML = '';
  for (let i = 0; i < P.slots; i++) {
    const id = P.equip[i];
    if (id) { const c = document.createElement('canvas'); c.width = c.height = 68; drawRelicArt(c.getContext('2d'), 68, relicById(id)); h.appendChild(c); }
    else { const e = document.createElement('div'); e.className = 'rEmpty'; h.appendChild(e); }
  }
  const k = document.createElement('span'); k.className = 'key rKey'; k.textContent = 'B'; h.appendChild(k);
  if (P.stash.length) { const n = document.createElement('span'); n.className = 'rStash'; n.textContent = '+' + P.stash.length; h.appendChild(n); }
}

// ---------- tela ----------
function openBuild(back) {
  if (!BUILD.els) { BUILD.els = 1; $('bAct').addEventListener('click', (e) => { e.stopPropagation(); if (!$('bAct').classList.contains('off')) buildAct(); }); $('buildScreen').addEventListener('mousedown', (e) => e.stopPropagation()); }
  buildState(); BUILD.open = true; BUILD.back = back || null; BUILD.prevState = gameState; BUILD.pending = null;
  if (gameState === 'play') gameState = 'build';
  BUILD.row = 'slots'; BUILD.i = Math.max(0, player.equip.findIndex((x, i) => i < player.slots && x)); if (BUILD.i < 0) BUILD.i = 0;
  $('buildScreen').classList.remove('hidden'); document.body.classList.add('buildOpen'); $('hud').style.opacity = 0;
  if (AU.ac) AU.mus.gain.value = 0.12; buildMsg(''); renderBuild(true); menuOkSfx();
}
function closeBuild() {
  BUILD.open = false; BUILD.pending = null; $('buildScreen').classList.add('hidden'); document.body.classList.remove('buildOpen');
  if (BUILD.back) BUILD.back(); else { gameState = BUILD.prevState === 'build' ? 'play' : BUILD.prevState; $('hud').style.opacity = 1; if (AU.ac) AU.mus.gain.value = 0.3; }
  clearPressed();
}
let _bMsgT = null;
function buildMsg(t, bad) { const m = $('bMsg'); m.textContent = t; m.classList.toggle('bad', !!bad); m.classList.toggle('on', !!t); clearTimeout(_bMsgT); if (t) _bMsgT = setTimeout(() => m.classList.remove('on'), 2600); }
function medCanvas(id, S) { const c = document.createElement('canvas'); c.width = c.height = S; drawRelicArt(c.getContext('2d'), S, relicById(id)); return c; }
function buildFocus() { // item sob o cursor
  const P = player;
  if (BUILD.row === 'slots') { const i = BUILD.i; return i < P.slots ? { kind: P.equip[i] ? 'eq' : 'empty', id: P.equip[i], i } : { kind: 'locked', i }; }
  return { kind: 'stash', id: P.stash[BUILD.i], i: BUILD.i };
}
function renderBuild(full) {
  const P = player, f = buildFocus();
  $('bSub').innerHTML = `<b>${P.equip.slice(0, P.slots).filter(Boolean).length}</b> de <b>${P.slots}</b> espaços em uso &nbsp;·&nbsp; <span class="cico"></span> ${P.coins}`;
  // espaços
  const S = $('bSlots'); S.innerHTML = '';
  for (let i = 0; i < SLOT_MAX; i++) {
    const d = document.createElement('div'), id = P.equip[i], locked = i >= P.slots;
    d.className = 'sock' + (locked ? ' locked' : id ? ' filled' : ' empty') + (BUILD.row === 'slots' && BUILD.i === i ? ' sel' : '') + (BUILD.pending && !locked ? ' target' : '');
    if (id && !locked) { d.appendChild(medCanvas(id, 220)); d.style.setProperty('--rc', rarityOf(relicById(id)).c); }
    else if (locked) { const next = i === P.slots; d.innerHTML = `<div class="lock"></div><div class="lp">${next ? '<span class="cico"></span>' + SLOT_PRICE[i + 1] : 'bloqueado'}</div>`; if (!next) d.classList.add('far'); }
    else d.innerHTML = '<div class="eIn">vazio</div>';
    const n = document.createElement('div'); n.className = 'sNum'; n.textContent = ['I', 'II', 'III', 'IV', 'V'][i]; d.appendChild(n);
    d.addEventListener('mouseenter', () => { if (BUILD.row !== 'slots' || BUILD.i !== i) { BUILD.row = 'slots'; BUILD.i = i; menuTick(); renderBuild(); } });
    d.addEventListener('click', (e) => { e.stopPropagation(); BUILD.row = 'slots'; BUILD.i = i; buildAct(); });
    S.appendChild(d);
  }
  // coleção
  const C = $('bStash'); C.innerHTML = ''; $('bColN').textContent = P.stash.length ? `(${P.stash.length})` : '';
  if (!P.stash.length) C.innerHTML = '<div class="bEmpty">Nenhum medalhão guardado. Compre medalhões nos altares dos refúgios — os que não couberem nos espaços ficam aqui.</div>';
  P.stash.forEach((id, i) => {
    const d = document.createElement('div'); d.className = 'mini' + (BUILD.row === 'stash' && BUILD.i === i ? ' sel' : '') + (BUILD.pending === id ? ' pend' : '');
    d.style.setProperty('--rc', rarityOf(relicById(id)).c); d.appendChild(medCanvas(id, 160));
    d.addEventListener('mouseenter', () => { if (BUILD.row !== 'stash' || BUILD.i !== i) { BUILD.row = 'stash'; BUILD.i = i; menuTick(); renderBuild(); } });
    d.addEventListener('click', (e) => { e.stopPropagation(); BUILD.row = 'stash'; BUILD.i = i; buildAct(); });
    C.appendChild(d);
  });
  // detalhe
  const D = $('bDetail'), r = f.id ? relicById(f.id) : null;
  if (r) {
    const rc = rarityOf(r); D.style.setProperty('--rc', rc.c); D.style.setProperty('--rd', rc.d); D.classList.remove('blank');
    const ic = $('bIco'); drawRelicArt(ic.getContext('2d'), ic.width, r);
    $('bRar').textContent = r.rar; $('bName').textContent = r.name; $('bDesc').innerHTML = r.desc;
    $('bState').textContent = f.kind === 'eq' ? 'equipado · espaço ' + ['I', 'II', 'III', 'IV', 'V'][f.i] : BUILD.pending === r.id ? 'escolha um espaço para ele' : 'guardado na coleção';
  } else {
    D.classList.add('blank'); D.style.setProperty('--rc', '#c9a25a'); D.style.setProperty('--rd', '#2a1a10');
    const ic = $('bIco'); ic.getContext('2d').clearRect(0, 0, ic.width, ic.height);
    $('bRar').textContent = f.kind === 'locked' ? 'espaço bloqueado' : 'espaço livre';
    $('bName').textContent = f.kind === 'locked' ? `${f.i + 1}º espaço de poder` : 'Espaço vazio';
    $('bDesc').innerHTML = f.kind === 'locked' ? (f.i === P.slots ? `Desbloqueie por <em>${SLOT_PRICE[f.i + 1]} moedas</em> em qualquer refúgio. ${inRefuge() ? '' : '<br>Você não está num refúgio agora.'}` : 'Desbloqueie o espaço anterior primeiro.') : 'Escolha um medalhão da coleção para equipar aqui.';
    $('bState').textContent = '';
  }
  // ação principal
  const A = $('bAct'); let lbl = '', dis = false;
  if (f.kind === 'eq') lbl = BUILD.pending ? 'TROCAR POR ' + relicById(BUILD.pending).name.toUpperCase() : 'REMOVER';
  else if (f.kind === 'stash') lbl = P.equip.slice(0, P.slots).some((x) => !x) ? 'EQUIPAR' : 'TROCAR POR UM EQUIPADO';
  else if (f.kind === 'empty') { lbl = BUILD.pending ? 'EQUIPAR AQUI' : 'ESCOLHER DA COLEÇÃO'; dis = !BUILD.pending && !P.stash.length; }
  else { lbl = f.i === P.slots ? 'DESBLOQUEAR · ' + SLOT_PRICE[f.i + 1] : 'BLOQUEADO'; dis = f.i !== P.slots || !inRefuge() || P.coins < (SLOT_PRICE[f.i + 1] || 1e9); }
  A.textContent = lbl; A.classList.toggle('off', dis);
}
function buildAct() {
  const P = player, f = buildFocus();
  if (BUILD.pending && f.kind !== 'stash') {
    if (f.kind === 'locked') { buySlot(); return; }
    const id = BUILD.pending; BUILD.pending = null; equipRelic(id, f.i); menuOkSfx(); buildMsg(relicById(id).name + ' equipado'); renderBuild(); return;
  }
  if (f.kind === 'eq') { unequipRelic(f.i); menuTick(); buildMsg(relicById(f.id).name + ' foi para a coleção'); renderBuild(); }
  else if (f.kind === 'stash' && f.id) {
    if (equipRelic(f.id)) { menuOkSfx(); buildMsg(relicById(f.id).name + ' equipado'); BUILD.i = Math.min(BUILD.i, P.stash.length - 1); if (!P.stash.length) { BUILD.row = 'slots'; BUILD.i = 0; } }
    else { BUILD.pending = f.id; BUILD.row = 'slots'; BUILD.i = 0; menuTick(); buildMsg('Escolha qual espaço trocar'); }
    renderBuild();
  } else if (f.kind === 'empty') { if (P.stash.length) { BUILD.row = 'stash'; BUILD.i = 0; menuTick(); renderBuild(); } }
  else if (f.kind === 'locked') buySlot();
}
function buildInput() {
  const P = player, L = Pressed.ArrowLeft || Pressed.KeyA, R = Pressed.ArrowRight || Pressed.KeyD;
  const n = BUILD.row === 'slots' ? SLOT_MAX : P.stash.length;
  if (L || R) { BUILD.i = (BUILD.i + (R ? 1 : -1) + n) % Math.max(1, n); menuTick(); renderBuild(); }
  else if (Input.mDown && BUILD.row === 'slots' && P.stash.length) { BUILD.row = 'stash'; BUILD.i = Math.min(BUILD.i, P.stash.length - 1); menuTick(); renderBuild(); }
  else if (Input.mUp && BUILD.row === 'stash') { BUILD.row = 'slots'; BUILD.i = Math.min(BUILD.i, SLOT_MAX - 1); menuTick(); renderBuild(); }
  else if (Input.mOk) buildAct();
  else if (Input.mBack || Input.buildP) { if (BUILD.pending) { BUILD.pending = null; renderBuild(); } else closeBuild(); }
}
