// ================================================================ BUILD (espaços de poder)
// O jogador começa com 3 espaços e pode desbloquear até 5 nos refúgios. Relíquias compradas além do
// limite vão para a coleção; na tela de Build ele escolhe quais ficam ativas.
const SLOT_MAX = 5, SLOT_PRICE = { 4: 150, 5: 400 };
const BUILD = { open: false, row: 'slots', i: 0, c: 0, k: 0, pending: null, back: null, prevState: 'play', els: null };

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
  setTimeout(() => { if (gameState === 'play' && !BUILD.open) { openBuild(); codexGoTo(r.id); BUILD.pending = r.id; renderBuild(); } }, 900);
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
// Códice: todos os medalhões na ordem em que aparecem (uma coluna por fase). Os que o jogador possui ficam
// coloridos; os que ainda não encontrou aparecem como silhueta trancada.
const CHAPTERS = 10, PER_CH = 3;
function codexList() {   // 10 capítulos × 3 medalhões; os capítulos ainda não feitos aparecem como lacres
  const lists = [RELICS1, RELICS2, RELICS3, RELICS4, RELICS5, RELICS6];
  const out = [];
  for (let c = 0; c < CHAPTERS; c++) { const L = lists[c] || []; const col = []; for (let k = 0; k < PER_CH; k++) col.push({ r: L[k] || null, lv: c + 1 }); out.push(col); }
  return out;
}
function ownedSet() { const P = buildState(); return new Set([...P.equip.filter(Boolean), ...P.stash]); }
function openBuild(back) {
  if (!BUILD.els) { BUILD.els = 1; $('bAct').addEventListener('click', (e) => { e.stopPropagation(); if (!$('bAct').classList.contains('off')) buildAct(); }); $('buildScreen').addEventListener('mousedown', (e) => e.stopPropagation()); }
  buildState(); BUILD.open = true; BUILD.back = back || null; BUILD.prevState = gameState; BUILD.pending = null;
  if (gameState === 'play') gameState = 'build';
  BUILD.row = 'slots'; BUILD.i = Math.max(0, player.equip.findIndex((x, i) => i < player.slots && x)); BUILD.c = 0; BUILD.k = 0;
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
// silhueta trancada: a arte do medalhão apagada em sombra, com cadeado
function lockedCanvas(r, S) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  drawRelicArt(g, S, r); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(22,16,26,.93)'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-over';
  const k = S / 160, cx = S / 2, cy = S / 2 + 6 * k; g.lineWidth = 5 * k; g.strokeStyle = 'rgba(170,160,190,.7)';
  g.beginPath(); g.arc(cx, cy - 12 * k, 11 * k, Math.PI, 0); g.stroke();
  g.fillStyle = 'rgba(170,160,190,.75)'; g.fillRect(cx - 17 * k, cy - 12 * k, 34 * k, 26 * k);
  g.fillStyle = 'rgba(22,16,26,1)'; g.beginPath(); g.arc(cx, cy - 2 * k, 4 * k, 0, 7); g.fill(); g.fillRect(cx - 1.6 * k, cy, 3.2 * k, 8 * k);
  return c;
}
function sealedCanvas(S) {   // medalhão de um capítulo que ainda virá
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 160, cx = S / 2, cy = S / 2;
  g.fillStyle = '#17111b'; g.beginPath(); g.arc(cx, cy, 50 * k, 0, 7); g.fill();
  g.lineWidth = 6 * k; g.strokeStyle = '#3a3040'; g.stroke(); g.lineWidth = 2 * k; g.strokeStyle = '#2a222e'; g.beginPath(); g.arc(cx, cy, 40 * k, 0, 7); g.stroke();
  g.fillStyle = 'rgba(150,140,170,.55)'; g.font = `bold ${44 * k}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, cy + 2 * k);
  return c;
}
function codexAt(c, k) { const L = codexList(); return L[c] && L[c][k]; }
function buildFocus() {
  const P = player;
  if (BUILD.row === 'slots') { const i = BUILD.i; return i < P.slots ? { kind: P.equip[i] ? 'eq' : 'empty', id: P.equip[i], i } : { kind: 'locked', i }; }
  const e = codexAt(BUILD.c, BUILD.k); if (!e) return { kind: 'none' };
  if (!e.r) return { kind: 'sealed', lv: e.lv };
  const slot = P.equip.indexOf(e.r.id);
  if (slot >= 0 && slot < P.slots) return { kind: 'cxEq', id: e.r.id, i: slot, lv: e.lv };
  if (P.stash.includes(e.r.id)) return { kind: 'stash', id: e.r.id, lv: e.lv };
  return { kind: 'unknown', r: e.r, lv: e.lv };
}
const BROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function renderBuild(full) {
  const P = player, f = buildFocus(), own = ownedSet(), L = codexList(), total = CHAPTERS * PER_CH;
  $('bSub').innerHTML = `<b>${P.equip.slice(0, P.slots).filter(Boolean).length}</b> de <b>${P.slots}</b> espaços em uso &nbsp;·&nbsp; <b>${own.size}</b>/${total} medalhões &nbsp;·&nbsp; <span class="cico"></span> ${P.coins}`;
  // espaços
  const S = $('bSlots'); S.innerHTML = '';
  for (let i = 0; i < SLOT_MAX; i++) {
    const d = document.createElement('div'), id = P.equip[i], locked = i >= P.slots;
    d.className = 'sock' + (locked ? ' locked' : id ? ' filled' : ' empty') + (BUILD.row === 'slots' && BUILD.i === i ? ' sel' : '') + (BUILD.pending && !locked ? ' target' : '');
    if (id && !locked) { d.appendChild(medCanvas(id, 220)); d.style.setProperty('--rc', rarityOf(relicById(id)).c); }
    else if (locked) { const next = i === P.slots; d.innerHTML = `<div class="lock"></div><div class="lp">${next ? '<span class="cico"></span>' + SLOT_PRICE[i + 1] : 'bloqueado'}</div>`; if (!next) d.classList.add('far'); }
    else d.innerHTML = '<div class="eIn">vazio</div>';
    const n = document.createElement('div'); n.className = 'sNum'; n.textContent = BROMAN[i]; d.appendChild(n);
    d.addEventListener('mouseenter', () => { if (BUILD.row !== 'slots' || BUILD.i !== i) { BUILD.row = 'slots'; BUILD.i = i; menuTick(); renderBuild(); } });
    d.addEventListener('click', (e) => { e.stopPropagation(); BUILD.row = 'slots'; BUILD.i = i; buildAct(); });
    S.appendChild(d);
  }
  // códice: uma coluna por fase, na ordem em que os medalhões aparecem
  const C = $('bCodex'); C.innerHTML = ''; $('bColN').textContent = `(${own.size}/${total})`;
  L.forEach((col, c) => {
    const site = (typeof MAP_SITES !== 'undefined' && MAP_SITES[c]) || null, cc = site ? `rgb(${site.col.join(',')})` : '#c9a25a';
    const box = document.createElement('div'); box.className = 'cxCol' + (c + 1 === LEVEL ? ' cur' : '') + (col.some((e) => e.r && own.has(e.r.id)) || c + 1 <= LEVEL ? '' : ' fut'); box.style.setProperty('--cc', cc);
    const sealed = !col.some((e) => e.r); if (sealed) box.classList.add('seal');
    box.innerHTML = `<div class="cxH"><div class="cxN">${BROMAN[c]}</div><div class="cxR">${site ? site.region : 'em breve'}</div></div>`;
    const row = document.createElement('div'); row.className = 'cxRow'; box.appendChild(row);
    col.forEach((e, k) => {
      if (!e.r) { const d = document.createElement('div'); d.className = 'mini lockd sealed' + (BUILD.row === 'codex' && BUILD.c === c && BUILD.k === k ? ' sel' : ''); d.appendChild(sealedCanvas(160));
        d.addEventListener('mouseenter', () => { if (BUILD.row !== 'codex' || BUILD.c !== c || BUILD.k !== k) { BUILD.row = 'codex'; BUILD.c = c; BUILD.k = k; menuTick(); renderBuild(); } }); row.appendChild(d); return; }
      const id = e.r.id, has = own.has(id), slot = P.equip.indexOf(id), eq = has && slot >= 0 && slot < P.slots;
      const d = document.createElement('div'); d.className = 'mini' + (has ? '' : ' lockd') + (eq ? ' eq' : '') + (BUILD.row === 'codex' && BUILD.c === c && BUILD.k === k ? ' sel' : '') + (BUILD.pending === id ? ' pend' : '');
      if (eq) d.dataset.s = BROMAN[slot];
      d.style.setProperty('--rc', rarityOf(e.r).c); d.appendChild(has ? medCanvas(id, 160) : lockedCanvas(e.r, 160));
      d.addEventListener('mouseenter', () => { if (BUILD.row !== 'codex' || BUILD.c !== c || BUILD.k !== k) { BUILD.row = 'codex'; BUILD.c = c; BUILD.k = k; menuTick(); renderBuild(); } });
      d.addEventListener('click', (ev) => { ev.stopPropagation(); BUILD.row = 'codex'; BUILD.c = c; BUILD.k = k; buildAct(); });
      row.appendChild(d);
    });
    C.appendChild(box);
  });
  // detalhe
  const D = $('bDetail'), id = f.id, r = id ? relicById(id) : null; D.classList.remove('unk');
  const ic = $('bIco'), icg = ic.getContext('2d'); icg.clearRect(0, 0, ic.width, ic.height);
  if (r) {
    const rc = rarityOf(r); D.style.setProperty('--rc', rc.c); D.style.setProperty('--rd', rc.d); D.classList.remove('blank');
    drawRelicArt(icg, ic.width, r);
    $('bRar').textContent = r.rar; $('bName').textContent = r.name; $('bDesc').innerHTML = r.desc;
    $('bState').textContent = (f.kind === 'eq' || f.kind === 'cxEq') ? 'equipado · espaço ' + BROMAN[f.i] : BUILD.pending === r.id ? 'escolha um espaço para ele' : 'na sua coleção';
  } else if (f.kind === 'sealed') {
    D.classList.remove('blank'); D.classList.add('unk'); D.style.setProperty('--rc', '#9a90a8'); D.style.setProperty('--rd', '#16101c');
    icg.drawImage(sealedCanvas(ic.width), 0, 0);
    $('bRar').textContent = 'capítulo ' + BROMAN[f.lv - 1]; $('bName').textContent = 'Medalhão lacrado';
    $('bDesc').innerHTML = 'Este capítulo da jornada de Ilyar <em>ainda está por vir</em>.'; $('bState').textContent = 'em breve';
  } else if (f.kind === 'unknown') {
    D.classList.remove('blank'); D.classList.add('unk'); D.style.setProperty('--rc', '#9a90a8'); D.style.setProperty('--rd', '#16101c');
    icg.drawImage(lockedCanvas(f.r, ic.width), 0, 0);
    const site = (typeof MAP_SITES !== 'undefined' && MAP_SITES[f.lv - 1]) || null;
    $('bRar').textContent = 'não encontrado'; $('bName').textContent = 'Medalhão desconhecido';
    $('bDesc').innerHTML = `Repousa no altar do refúgio da <em>Fase ${BROMAN[f.lv - 1]}${site ? ' · ' + site.region : ''}</em>.<br>Preço: <em>${f.r.price} moedas</em>.`;
    $('bState').textContent = f.lv > LEVEL ? 'mais adiante na jornada' : '';
  } else {
    D.classList.add('blank'); D.style.setProperty('--rc', '#c9a25a'); D.style.setProperty('--rd', '#2a1a10');
    $('bRar').textContent = f.kind === 'locked' ? 'espaço bloqueado' : 'espaço livre';
    $('bName').textContent = f.kind === 'locked' ? `${f.i + 1}º espaço de poder` : 'Espaço vazio';
    $('bDesc').innerHTML = f.kind === 'locked' ? (f.i === P.slots ? `Desbloqueie por <em>${SLOT_PRICE[f.i + 1]} moedas</em> em qualquer refúgio. ${inRefuge() ? '' : '<br>Você não está num refúgio agora.'}` : 'Desbloqueie o espaço anterior primeiro.') : (P.stash.length ? 'Escolha um medalhão da coleção abaixo para equipar aqui.' : 'Compre medalhões nos altares dos refúgios para equipar aqui.');
    $('bState').textContent = '';
  }
  // ação principal
  const A = $('bAct'); let lbl = '', dis = false;
  if (f.kind === 'eq' || f.kind === 'cxEq') lbl = BUILD.pending && f.kind === 'eq' ? 'TROCAR POR ' + relicById(BUILD.pending).name.toUpperCase() : 'REMOVER';
  else if (f.kind === 'stash') lbl = P.equip.slice(0, P.slots).some((x) => !x) ? 'EQUIPAR' : 'TROCAR POR UM EQUIPADO';
  else if (f.kind === 'empty') { lbl = BUILD.pending ? 'EQUIPAR AQUI' : 'ESCOLHER DA COLEÇÃO'; dis = !BUILD.pending && !P.stash.length; }
  else if (f.kind === 'unknown') { lbl = 'AINDA NÃO ENCONTRADO'; dis = true; }
  else if (f.kind === 'sealed') { lbl = 'EM BREVE'; dis = true; }
  else { lbl = f.i === P.slots ? 'DESBLOQUEAR · ' + SLOT_PRICE[f.i + 1] : 'BLOQUEADO'; dis = f.i !== P.slots || !inRefuge() || P.coins < (SLOT_PRICE[f.i + 1] || 1e9); }
  A.textContent = lbl; A.classList.toggle('off', dis);
}
function codexGoTo(id) { const L = codexList(); for (let c = 0; c < L.length; c++) { const k = L[c].findIndex((e) => e.r && e.r.id === id); if (k >= 0) { BUILD.row = 'codex'; BUILD.c = c; BUILD.k = k; return true; } } return false; }
function buildAct() {
  const P = player, f = buildFocus();
  if (BUILD.pending && f.kind !== 'stash' && BUILD.row === 'slots') {
    if (f.kind === 'locked') { buySlot(); return; }
    const id = BUILD.pending; BUILD.pending = null; equipRelic(id, f.i); menuOkSfx(); buildMsg(relicById(id).name + ' equipado'); renderBuild(); return;
  }
  if (f.kind === 'eq' || f.kind === 'cxEq') { unequipRelic(f.i); menuTick(); buildMsg(relicById(f.id).name + ' foi para a coleção'); renderBuild(); }
  else if (f.kind === 'stash' && f.id) {
    if (equipRelic(f.id)) { menuOkSfx(); buildMsg(relicById(f.id).name + ' equipado'); }
    else { BUILD.pending = f.id; BUILD.row = 'slots'; BUILD.i = 0; menuTick(); buildMsg('Escolha qual espaço trocar'); }
    renderBuild();
  } else if (f.kind === 'empty') { if (P.stash.length) { codexGoTo(P.stash[0]); menuTick(); renderBuild(); } }
  else if (f.kind === 'locked') buySlot();
  else if (f.kind === 'unknown' || f.kind === 'sealed') { SFX.deny(); }
}
const CX_COLS = 5;   // capítulos por linha no códice
function buildInput() {
  const L = Pressed.ArrowLeft || Pressed.KeyA, R = Pressed.ArrowRight || Pressed.KeyD, U = Input.mUp, Dn = Input.mDown;
  if (BUILD.row === 'slots') {
    if (L || R) { BUILD.i = (BUILD.i + (R ? 1 : -1) + SLOT_MAX) % SLOT_MAX; menuTick(); renderBuild(); }
    else if (Dn) { BUILD.row = 'codex'; BUILD.c = Math.min(CX_COLS - 1, BUILD.i); BUILD.k = 0; menuTick(); renderBuild(); }
  } else {
    if (L || R) {   // anda pelos medalhões em sequência, atravessando capítulos
      let g = BUILD.c * PER_CH + BUILD.k + (R ? 1 : -1); const N = CHAPTERS * PER_CH; g = (g + N) % N;
      BUILD.c = Math.floor(g / PER_CH); BUILD.k = g % PER_CH; menuTick(); renderBuild();
    } else if (Dn) { if (BUILD.c + CX_COLS < CHAPTERS) { BUILD.c += CX_COLS; menuTick(); renderBuild(); } }
    else if (U) { if (BUILD.c >= CX_COLS) BUILD.c -= CX_COLS; else { BUILD.row = 'slots'; BUILD.i = Math.min(SLOT_MAX - 1, BUILD.c); } menuTick(); renderBuild(); }
  }
  if (Input.mOk) buildAct();
  else if (Input.mBack || Input.buildP) { if (BUILD.pending) { BUILD.pending = null; renderBuild(); } else closeBuild(); }
}
