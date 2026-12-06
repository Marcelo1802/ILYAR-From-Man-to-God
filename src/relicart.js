// ================================================================ ARTE DOS MEDALHÕES (relíquias)
// Cada relíquia tem um símbolo próprio desenhado em vetor, sobre um sol dourado com esmalte da cor da raridade.
const RARITY = {
  'Incomum': { c: '#3fbf7a', d: '#0f3a26', name: 'Incomum' },
  'Raro': { c: '#4a9af0', d: '#0e2448', name: 'Raro' },
  'Lendário': { c: '#f2a224', d: '#4a2406', name: 'Lendário' },
  'Corrompido (Refinado)': { c: '#c055f0', d: '#2e0a44', name: 'Corrompido' },
};
const rarityOf = (r) => RARITY[r.rar] || RARITY['Raro'];

// símbolos em coordenadas unitárias (-1..1); cada um recebe cor, contorno e brilho
const GLYPHS = {
  chamas: (g) => { // duas adagas cruzadas em chamas
    for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.62); blade(g, 0, 1.05, 0.2); g.restore(); }
    flame(g, 0, -0.15, 0.55);
  },
  sede: (g) => { g.save(); g.rotate(-0.6); blade(g, 0, 1.15, 0.24); g.restore(); drop(g, 0.38, 0.32, 0.42); },
  vento: (g) => { for (let k = 0; k < 3; k++) { const y = -0.5 + k * 0.48, x0 = -0.85 + (k % 2) * 0.25; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(-0.2, y - 0.38, 0.35, y + 0.3, 0.75, y - 0.12); if (k === 1) g.arc(0.62, y - 0.3, 0.18, 0.75, -1.9, true); stroke2(g, 0.15); } },
  escudo: (g) => { g.beginPath(); g.moveTo(0, -0.95); g.quadraticCurveTo(0.85, -0.7, 0.8, -0.1); g.quadraticCurveTo(0.7, 0.6, 0, 0.98); g.quadraticCurveTo(-0.7, 0.6, -0.8, -0.1); g.quadraticCurveTo(-0.85, -0.7, 0, -0.95); g.closePath(); fill2(g); g.beginPath(); g.moveTo(0, -0.6); g.lineTo(0, 0.6); g.moveTo(-0.45, -0.1); g.lineTo(0.45, -0.1); detail(g, 0.13); },
  ima: (g) => { g.beginPath(); g.arc(0, -0.05, 0.72, Math.PI, 0); g.lineTo(0.72, 0.65); g.lineTo(0.32, 0.65); g.lineTo(0.32, -0.05); g.arc(0, -0.05, 0.32, 0, Math.PI, true); g.lineTo(-0.32, 0.65); g.lineTo(-0.72, 0.65); g.closePath(); fill2(g); g.fillStyle = '#f4f4f8'; g.fillRect(-0.72, 0.4, 0.4, 0.25); g.fillRect(0.32, 0.4, 0.4, 0.25); coin(g, 0, -0.62, 0.26); },
  trovao: (g) => { g.beginPath(); g.moveTo(0.2, -1); g.lineTo(-0.5, 0.12); g.lineTo(-0.02, 0.12); g.lineTo(-0.28, 1); g.lineTo(0.55, -0.18); g.lineTo(0.05, -0.18); g.lineTo(0.38, -1); g.closePath(); fill2(g); },
  ampulheta: (g) => { g.beginPath(); g.moveTo(-0.6, -0.9); g.lineTo(0.6, -0.9); g.lineTo(0.08, 0); g.lineTo(0.6, 0.9); g.lineTo(-0.6, 0.9); g.lineTo(-0.08, 0); g.closePath(); fill2(g); g.beginPath(); g.moveTo(-0.75, -0.9); g.lineTo(0.75, -0.9); g.moveTo(-0.75, 0.9); g.lineTo(0.75, 0.9); detail(g, 0.16); g.beginPath(); g.moveTo(0.3, -0.5); g.lineTo(0.05, -0.2); g.lineTo(0.22, -0.05); detail(g, 0.07, '#1a0c10'); },
  eco: (g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, 0.32 + k * 0.28, -0.9, 0.9); stroke2(g, 0.13 - k * 0.02); g.beginPath(); g.arc(0, 0, 0.32 + k * 0.28, Math.PI - 0.9, Math.PI + 0.9); stroke2(g, 0.13 - k * 0.02); } g.beginPath(); g.arc(0, 0, 0.18, 0, TAU); fill2(g); },
  relogio: (g) => { g.beginPath(); g.arc(0, 0.05, 0.82, 0, TAU); fill2(g); g.beginPath(); g.arc(0, 0.05, 0.62, 0, TAU); g.fillStyle = '#f6ecd4'; g.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 0.5, 0.05 + Math.sin(a) * 0.5); g.lineTo(Math.cos(a) * 0.6, 0.05 + Math.sin(a) * 0.6); detail(g, 0.06, '#3a2410'); } g.beginPath(); g.moveTo(0, 0.05); g.lineTo(0, -0.38); g.moveTo(0, 0.05); g.lineTo(0.3, 0.2); detail(g, 0.1, '#3a2410'); g.beginPath(); g.rect(-0.14, -1.0, 0.28, 0.2); fill2(g); },
  coracao: (g) => { g.beginPath(); g.moveTo(0, 0.9); g.bezierCurveTo(-1.1, 0.05, -0.75, -0.95, 0, -0.42); g.bezierCurveTo(0.75, -0.95, 1.1, 0.05, 0, 0.9); g.closePath(); fill2(g); g.beginPath(); g.moveTo(-0.45, -0.2); g.lineTo(-0.1, 0.1); g.lineTo(0.2, -0.15); g.lineTo(0.5, 0.15); detail(g, 0.08, '#5a2a10'); },
  pena: (g) => feather(g, 0),
  rubra: (g) => { blade(g, 0, 1.25, 0.3); },
  gelo: (g) => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.95); g.moveTo(0, -0.55); g.lineTo(-0.25, -0.75); g.moveTo(0, -0.55); g.lineTo(0.25, -0.75); stroke2(g, 0.13); g.restore(); } g.beginPath(); g.arc(0, 0, 0.18, 0, TAU); fill2(g); },
  manto: (g) => { g.beginPath(); g.moveTo(-0.3, -0.85); g.quadraticCurveTo(0, -1, 0.3, -0.85); g.quadraticCurveTo(0.55, 0, 0.95, 0.75); g.quadraticCurveTo(0.4, 0.55, 0.2, 0.9); g.quadraticCurveTo(-0.1, 0.6, -0.4, 0.92); g.quadraticCurveTo(-0.6, 0.5, -0.9, 0.7); g.quadraticCurveTo(-0.55, 0, -0.3, -0.85); g.closePath(); fill2(g); g.beginPath(); g.moveTo(0.4, -0.2); g.quadraticCurveTo(0.9, -0.3, 1.05, -0.05); g.moveTo(0.5, 0.15); g.quadraticCurveTo(0.95, 0.05, 1.1, 0.3); detail(g, 0.08); },
  fenix: (g) => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.beginPath(); g.moveTo(0.05, 0.1); g.quadraticCurveTo(0.5, -0.3, 1.0, -0.75); g.quadraticCurveTo(0.85, -0.3, 0.98, -0.25); g.quadraticCurveTo(0.7, 0.0, 0.85, 0.12); g.quadraticCurveTo(0.45, 0.25, 0.1, 0.4); g.closePath(); fill2(g); g.restore(); } flame(g, 0, 0.35, 0.65); g.beginPath(); g.arc(0, -0.25, 0.17, 0, TAU); fill2(g); },
  brasa: (g) => { g.save(); g.rotate(-0.75); g.beginPath(); g.moveTo(0, -1.0); g.lineTo(0.2, -0.65); g.lineTo(0.06, -0.65); g.lineTo(0.06, 0.75); g.lineTo(-0.06, 0.75); g.lineTo(-0.06, -0.65); g.lineTo(-0.2, -0.65); g.closePath(); fill2(g); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.55); g.lineTo(s * 0.22, 0.95); g.lineTo(0, 0.82); g.closePath(); fill2(g); } g.restore(); flame(g, 0.35, -0.38, 0.5); },
  obsidiana: (g) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.88, Math.sin(a) * 0.88); } g.closePath(); fill2(g, '#2a2030'); g.beginPath(); g.moveTo(-0.3, -0.6); g.lineTo(0.15, -0.1); g.lineTo(-0.1, 0.2); g.lineTo(0.35, 0.6); detail(g, 0.08, '#ff8a30'); },
  cinza: (g) => { g.beginPath(); g.arc(0, 0.05, 0.55, 0, TAU); fill2(g, '#5a5058'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.beginPath(); g.arc(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.1 + (i % 2) * 0.05, 0, TAU); fill2(g); } flame(g, 0, 0.0, 0.42); },
};
// ---- primitivas
function fill2(g, c) { g.fillStyle = c || g._col; g.fill(); g.lineWidth = 0.09; g.strokeStyle = '#1a0c10'; g.stroke(); }
function stroke2(g, w) { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w + 0.12; g.strokeStyle = '#1a0c10'; g.stroke(); g.lineWidth = w; g.strokeStyle = g._col; g.stroke(); }
function detail(g, w, c) { g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c || 'rgba(26,12,16,.75)'; g.stroke(); }
function blade(g, x, L, W) {
  g.beginPath(); g.moveTo(x, -L); g.lineTo(x + W * 0.5, -L + W * 0.9); g.lineTo(x + W * 0.5, L * 0.38); g.lineTo(x - W * 0.5, L * 0.38); g.lineTo(x - W * 0.5, -L + W * 0.9); g.closePath();
  g.fillStyle = '#eef0f6'; g.fill(); g.lineWidth = 0.08; g.strokeStyle = '#1a0c10'; g.stroke();
  g.beginPath(); g.moveTo(x, -L + 0.1); g.lineTo(x, L * 0.34); g.lineWidth = 0.05; g.strokeStyle = 'rgba(90,100,130,.7)'; g.stroke();
  g.beginPath(); g.rect(x - W * 1.25, L * 0.38, W * 2.5, W * 0.45); fill2(g, '#e0a83a');
  g.beginPath(); g.rect(x - W * 0.22, L * 0.38 + W * 0.45, W * 0.44, L * 0.42); fill2(g, '#6a3a1c');
  g.beginPath(); g.arc(x, L * 0.86 + W * 0.45, W * 0.32, 0, TAU); fill2(g, '#e0a83a');
}
function flame(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -1.1); g.bezierCurveTo(0.65, -0.4, 0.85, 0.2, 0.55, 0.65); g.quadraticCurveTo(0, 1.05, -0.55, 0.65); g.bezierCurveTo(-0.85, 0.2, -0.3, -0.2, -0.15, -0.55); g.quadraticCurveTo(0.05, -0.2, 0, -1.1); g.closePath();
  fill2(g, '#ff6a1a'); g.beginPath(); g.moveTo(0, -0.35); g.bezierCurveTo(0.4, 0.05, 0.4, 0.45, 0, 0.7); g.bezierCurveTo(-0.4, 0.45, -0.3, 0.05, 0, -0.35); g.fillStyle = '#fff0a0'; g.fill(); g.restore();
}
function drop(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(0.6, -0.2, 0.75, 0.3, 0.5, 0.65); g.quadraticCurveTo(0, 1.05, -0.5, 0.65); g.bezierCurveTo(-0.75, 0.3, -0.6, -0.2, 0, -1); fill2(g, '#d01a2a'); g.beginPath(); g.arc(-0.2, 0.25, 0.16, 0, TAU); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); g.restore(); }
function coin(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); fill2(g, '#ffd04a'); g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); detail(g, 0.05, '#a06a10'); }
function feather(g) {
  g.save(); g.rotate(0.55);
  g.beginPath(); g.moveTo(0, -1.05); g.bezierCurveTo(0.55, -0.6, 0.5, 0.3, 0.06, 0.75); g.lineTo(-0.06, 0.75); g.bezierCurveTo(-0.5, 0.3, -0.55, -0.6, 0, -1.05); g.closePath(); fill2(g);
  g.beginPath(); g.moveTo(0, -0.95); g.lineTo(0, 1.05); detail(g, 0.07, '#1a0c10');
  for (let i = 0; i < 6; i++) { const y = -0.7 + i * 0.25; g.beginPath(); g.moveTo(0, y); g.lineTo(0.32 - i * 0.02, y - 0.2); g.moveTo(0, y); g.lineTo(-0.32 + i * 0.02, y - 0.2); detail(g, 0.04); }
  g.restore();
}

function drawRelicArt(g, S, r, opt = {}) {
  const c = S / 2, rc = rarityOf(r), t = opt.t || 0;
  g.clearRect(0, 0, S, S); g.save(); g.translate(c, c);
  // raios de sol alternados
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + t * 0.15, L = (i % 2 ? 0.38 : 0.48) * S, w = (i % 2 ? 0.045 : 0.06) * S;
    g.save(); g.rotate(a);
    const gr = g.createLinearGradient(0, -S * 0.2, 0, -L); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(1, i % 2 ? '#e8c070' : '#f8f2e6');
    g.beginPath(); g.moveTo(-w, -S * 0.22); g.lineTo(0, -L); g.lineTo(w, -S * 0.22); g.closePath(); g.fillStyle = gr; g.fill();
    g.lineWidth = S * 0.012; g.strokeStyle = '#1a0c10'; g.stroke(); g.restore();
  }
  // brilho da raridade atrás do anel
  const hg = g.createRadialGradient(0, 0, S * 0.18, 0, 0, S * 0.42); hg.addColorStop(0, rc.c + 'aa'); hg.addColorStop(1, rc.c + '00'); g.fillStyle = hg; g.beginPath(); g.arc(0, 0, S * 0.42, 0, TAU); g.fill();
  // anel de ouro com bisel
  const ring = g.createRadialGradient(-S * 0.08, -S * 0.1, S * 0.05, 0, 0, S * 0.32); ring.addColorStop(0, '#fff2b8'); ring.addColorStop(0.45, '#f0b838'); ring.addColorStop(0.8, '#b0700e'); ring.addColorStop(1, '#6a3a06');
  g.beginPath(); g.arc(0, 0, S * 0.3, 0, TAU); g.fillStyle = ring; g.fill(); g.lineWidth = S * 0.02; g.strokeStyle = '#1a0c10'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.arc(Math.cos(a) * S * 0.262, Math.sin(a) * S * 0.262, S * 0.012, 0, TAU); g.fillStyle = '#6a3a06'; g.fill(); }
  // esmalte interno
  const en = g.createRadialGradient(-S * 0.05, -S * 0.06, 0, 0, 0, S * 0.22); en.addColorStop(0, rc.c); en.addColorStop(1, rc.d);
  g.beginPath(); g.arc(0, 0, S * 0.235, 0, TAU); g.fillStyle = en; g.fill(); g.lineWidth = S * 0.014; g.strokeStyle = '#1a0c10'; g.stroke();
  g.beginPath(); g.arc(0, 0, S * 0.2, 0, TAU); g.lineWidth = S * 0.006; g.strokeStyle = 'rgba(255,240,200,.35)'; g.stroke();
  // símbolo
  g.save(); g.scale(S * 0.19, S * 0.19); g._col = r.color;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = S * 0.015; g.shadowOffsetY = S * 0.008; (GLYPHS[r.id] || GLYPHS.eco)(g); g.restore();
  // gema da raridade no topo e reflexo
  g.save(); g.translate(0, -S * 0.3); g.rotate(Math.PI / 4); g.fillStyle = rc.c; g.fillRect(-S * 0.035, -S * 0.035, S * 0.07, S * 0.07); g.lineWidth = S * 0.012; g.strokeStyle = '#1a0c10'; g.strokeRect(-S * 0.035, -S * 0.035, S * 0.07, S * 0.07); g.restore();
  g.beginPath(); g.arc(0, 0, S * 0.27, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = S * 0.02; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round'; g.stroke();
  g.restore();
}
// raios de luz giratórios atrás do medalhão no altar
let _raysTex = null;
function relicRaysTex() {
  if (_raysTex) return _raysTex;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.translate(S / 2, S / 2);
  for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); const gr = g.createLinearGradient(0, 0, 0, -S / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-S * (i % 2 ? 0.02 : 0.035), 0); g.lineTo(0, -S / 2); g.lineTo(S * (i % 2 ? 0.02 : 0.035), 0); g.fill(); }
  _raysTex = new THREE.CanvasTexture(c); return _raysTex;
}
