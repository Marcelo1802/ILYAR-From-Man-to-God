// ================================================================ MAPA DE EREZAR (seleção de fase)
// Mapa desenhado à mão via canvas: continente procedural, seis regiões com brasões,
// rota tracejada entre as fases e um mini-Ilyar que caminha até a fase escolhida.
const MAP_SITES = [
  { x: 0.17, y: 0.72, lx: 0.20, ly: 0.86, region: 'O Porto', boss: 'Gorvak, o Inquebrável', desc: 'O cais em chamas onde tudo começou. A Horda Rubra cobra tributo com fogo.', col: [201, 120, 74], icon: 'anchor' },
  { x: 0.27, y: 0.45, lx: 0.155, ly: 0.56, region: 'A Cidadela', boss: 'Vizir Azhar, o Mestre das Cinzas', desc: 'Telhados ao luar, jardins suspensos e a forja da Horda. A torre do vizir vigia tudo.', col: [104, 138, 176], icon: 'moon' },
  { x: 0.45, y: 0.69, lx: 0.44, ly: 0.86, region: 'As Areias', boss: 'Kheperu, a Sentinela de Pedra', desc: 'Dunas varridas por tempestades e um templo afundado guardado por um colosso.', col: [214, 182, 98], icon: 'sun' },
  { x: 0.38, y: 0.22, lx: 0.30, ly: 0.105, region: 'Os Picos de Alborz', boss: 'Azarakhsh, o Arauto da Tempestade', desc: 'Neve, cristais e pontes de corda. Os raios nascem no alto destas montanhas.', col: [214, 220, 226], icon: 'bolt' },
  { x: 0.59, y: 0.44, lx: 0.555, ly: 0.575, region: 'A Ampulheta', boss: 'Zurvan, o Senhor do Tempo', desc: 'Um palácio de engrenagens onde o tempo corre, para e volta atrás.', col: [168, 128, 186], icon: 'glass' },
  { x: 0.75, y: 0.17, lx: 0.69, ly: 0.305, region: 'O Damavand', boss: 'Zahhak, o Rei-Serpente', desc: 'O vulcão onde o primeiro deus está acorrentado. Rios de lava e forjas antigas.', col: [168, 66, 46], icon: 'serpent' },
];
const MAP = { open: false, sel: 1, heroT: 0, back: null, cv: null, g: null, stat: null, W: 0, H: 0, dpr: 1, path: [], t: 0, hover: -1 };

// ---------- ruído de valor (determinístico) ----------
function _hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function _vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = _hash2(xi, yi), b = _hash2(xi + 1, yi), c = _hash2(xi, yi + 1), d = _hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function _fbm(x, y, o = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * _vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }

const MAP_AR = 1.6; // largura / altura
function mapHeight(u, v) {
  // continente: elipse + "morros" em cada fase + ruído fractal; nada de terra no canto inferior direito (cartão)
  const X = u * MAP_AR, Y = v;
  let h = 1 - Math.hypot((u - 0.45) / 0.35, (v - 0.45) / 0.40);
  for (const s of MAP_SITES) h += 0.5 * Math.exp(-((u - s.x) ** 2 + (v - s.y) ** 2) / 0.009);
  for (const [ix, iy, ir] of [[0.87, 0.33, 0.0016], [0.92, 0.24, 0.001], [0.09, 0.42, 0.0012], [0.33, 0.955, 0.0011], [0.05, 0.66, 0.0008], [0.95, 0.12, 0.0009]]) h += 1.4 * Math.exp(-((u - ix) ** 2 + (v - iy) ** 2) / ir);
  h += (_fbm(X * 3.2 + 11, Y * 3.2 + 7) - 0.5) * 1.1 + (_fbm(X * 10 + 3, Y * 10 + 5, 4) - 0.5) * 0.38;
  h -= Math.max(0, (u - 0.63) * 3.2) * Math.max(0, (v - 0.5) * 4.5); // mar sob o cartão
  return h;
}
function mapRegion(u, v) {
  let best = 0, bd = 1e9; const j = (_fbm(u * 7 + 40, v * 7 + 40, 3) - 0.5) * 0.11;
  for (let i = 0; i < MAP_SITES.length; i++) { const s = MAP_SITES[i]; const d = Math.hypot((u - s.x) * MAP_AR, v - s.y) + j * (i % 2 ? 1 : -1); if (d < bd) { bd = d; best = i; } }
  return best;
}

// ---------- caminho entre as fases (Catmull-Rom) ----------
function mapBuildPath() {
  const P = MAP_SITES.map((s) => [s.x, s.y]); const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], seg = [];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      // pequena curva lateral para a rota não ficar reta
      const nx = -(p2[1] - p1[1]), ny = p2[0] - p1[0], w = Math.sin(t * Math.PI) * 0.06 * (i % 2 ? 1 : -1);
      seg.push([f(p0[0], p1[0], p2[0], p3[0]) + nx * w, f(p0[1], p1[1], p2[1], p3[1]) + ny * w]);
    }
    out.push(seg);
  }
  MAP.path = out;
}
function mapPathAt(t) { // t em "índice de fase" (0..5)
  const i = Math.max(0, Math.min(MAP.path.length - 1, Math.floor(t))), f = Math.max(0, Math.min(1, t - i)), seg = MAP.path[i];
  const k = f * (seg.length - 1), a = Math.floor(k), b = Math.min(seg.length - 1, a + 1), r = k - a;
  return [seg[a][0] + (seg[b][0] - seg[a][0]) * r, seg[a][1] + (seg[b][1] - seg[a][1]) * r];
}

// ---------- desenho estático (terreno, regiões, símbolos, nomes) ----------
function mapRenderStatic() {
  const W = MAP.W, H = MAP.H, dpr = MAP.dpr;
  const tc = document.createElement('canvas'); tc.width = W; tc.height = H; const tg = tc.getContext('2d');
  const img = tg.createImageData(W, H), d = img.data;
  const hgt = new Float32Array(W * H), reg = new Int8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, h = mapHeight(u, v), i = y * W + x; hgt[i] = h; reg[i] = h > 0 ? mapRegion(u, v) : -1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = hgt[i], u = x / W, v = y / H, o = i * 4;
    const paper = (_fbm(u * 60, v * 60, 3) - 0.5) * 0.12 + (_fbm(u * 6 + 90, v * 6, 3) - 0.5) * 0.1;
    let r, g, b;
    if (h <= 0) {
      // oceano escuro com ondulações e faixa clara junto à costa
      const swirl = Math.sin((u * MAP_AR * 22 + _fbm(u * 4, v * 4) * 9) + v * 6) * 0.5 + 0.5, coast = Math.max(0, 1 + h * 7);
      r = 16 + swirl * 8 + coast * 34; g = 36 + swirl * 12 + coast * 44; b = 52 + swirl * 14 + coast * 42;
      const k = 1 + paper; r *= k; g *= k; b *= k;
    } else {
      const c0 = MAP_SITES[reg[i]].col, c = [c0[0] * 0.62 + 222 * 0.38, c0[1] * 0.62 + 200 * 0.38, c0[2] * 0.62 + 158 * 0.38], xl = Math.max(0, x - 2), yl = Math.max(0, y - 2), sh = (hgt[yl * W + xl] - h) * 22;
      const light = Math.max(0.72, Math.min(1.25, 1 + sh)) + paper, inland = Math.min(1, h * 3);
      r = c[0] * light * (0.92 + inland * 0.08); g = c[1] * light * (0.92 + inland * 0.08); b = c[2] * light * (0.92 + inland * 0.08);
      // bordas: costa em tinta escura, fronteiras entre regiões mais suaves
      const R = x + 1 < W ? reg[i + 1] : reg[i], D = y + 1 < H ? reg[i + W] : reg[i];
      if ((R === -1 || D === -1) || (x > 0 && reg[i - 1] === -1) || (y > 0 && reg[i - W] === -1)) { r = 40; g = 24; b = 14; }
      else if (R !== reg[i] || D !== reg[i]) { r *= 0.55; g *= 0.5; b *= 0.45; }
    }
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
  }
  tg.putImageData(img, 0, 0);
  // camada final na resolução da tela
  const sc = document.createElement('canvas'); sc.width = W * dpr; sc.height = H * dpr; const g = sc.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(tc, 0, 0, W * dpr, H * dpr); g.scale(dpr, dpr);
  // sombra de água ao redor da costa (linhas de contorno)
  g.save(); g.globalAlpha = 0.22; g.strokeStyle = '#bfe0ee'; g.lineWidth = 0.7;
  for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { const h = hgt[y * W + x]; if (h < -0.05 && h > -0.075 && (x * 7 + y * 3) % 5 === 0) { g.beginPath(); g.arc(x, y, 0.6, 0, TAU); g.stroke(); } }
  g.restore();
  const R = mulberry(4242), px = (u) => u * W, py = (v) => v * H;
  const inReg = (u, v, k) => { const x = Math.round(u * W), y = Math.round(v * H); return x > 0 && y > 0 && x < W && y < H && reg[y * W + x] === k && hgt[y * W + x] > 0.12; };
  const S = Math.min(W / 1400, H / 875) * 1.0 + 0.25; // escala dos símbolos
  const ink = '#2a160a';
  // montanhas (Picos e Damavand)
  const mounts = [];
  for (let n = 0; n < 900 && mounts.length < 46; n++) { const u = 0.2 + R() * 0.75, v = 0.05 + R() * 0.55; const k = mapRegion(u, v); if ((k === 3 || (k === 5 && R() < 0.5)) && inReg(u, v, k) && Math.hypot((u - MAP_SITES[k].x) * MAP_AR, v - MAP_SITES[k].y) > 0.07) mounts.push([u, v, k]); }
  mounts.sort((a, b) => a[1] - b[1]);
  for (const [u, v, k] of mounts) {
    const x = px(u), y = py(v), w = (12 + R() * 10) * S, h = w * (0.8 + R() * 0.4);
    g.fillStyle = k === 3 ? '#9aa6b0' : '#5a3a34'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.closePath(); g.fill();
    g.fillStyle = k === 3 ? '#eef2f5' : '#7a5248'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x - w * 0.15, y); g.closePath(); g.fill();
    if (k === 3) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - w * 0.32, y - h * 0.68); g.lineTo(x, y - h); g.lineTo(x + w * 0.32, y - h * 0.68); g.lineTo(x + w * 0.1, y - h * 0.6); g.lineTo(x - w * 0.08, y - h * 0.7); g.closePath(); g.fill(); }
    g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.stroke();
  }
  // dunas nas Areias
  g.strokeStyle = 'rgba(110,70,20,.7)'; g.lineWidth = 1.2;
  for (let n = 0; n < 500; n++) { const u = 0.3 + R() * 0.45, v = 0.55 + R() * 0.4; if (!inReg(u, v, 2) || Math.hypot((u - MAP_SITES[2].x) * MAP_AR, v - MAP_SITES[2].y) < 0.06) continue; const x = px(u), y = py(v), w = (7 + R() * 6) * S; g.beginPath(); g.arc(x, y + w, w, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); if (R() < 0.5) { g.beginPath(); g.arc(x + w * 0.9, y + w * 1.3, w * 0.7, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } }
  // bosques e jardins (Cidadela e Porto)
  for (let n = 0; n < 700; n++) { const u = R() * 0.6, v = 0.3 + R() * 0.65, k = mapRegion(u, v); if (!((k === 1 && R() < 0.8) || (k === 0 && R() < 0.35)) || !inReg(u, v, k) || Math.hypot((u - MAP_SITES[k].x) * MAP_AR, v - MAP_SITES[k].y) < 0.06) continue; const x = px(u), y = py(v), r = (3.2 + R() * 2) * S; g.fillStyle = k === 1 ? '#3e6a58' : '#5a6a3a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 0.8; g.stroke(); g.beginPath(); g.moveTo(x, y + r); g.lineTo(x, y + r + 2.5 * S); g.stroke(); }
  // engrenagens/torres na Ampulheta
  for (let n = 0; n < 300; n++) { const u = 0.5 + R() * 0.35, v = 0.25 + R() * 0.45; if (!inReg(u, v, 4) || R() < 0.85 || Math.hypot((u - MAP_SITES[4].x) * MAP_AR, v - MAP_SITES[4].y) < 0.07) continue; const x = px(u), y = py(v), r = (4 + R() * 3) * S; g.strokeStyle = 'rgba(60,30,70,.75)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); for (let a = 0; a < 8; a++) { const t = a / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); g.lineTo(x + Math.cos(t) * (r + 2.5 * S), y + Math.sin(t) * (r + 2.5 * S)); g.stroke(); } }
  // marcos de cada região
  const lm = (u, v) => [px(u), py(v)];
  { const [x, y] = lm(0.865, 0.28), s = S * 1.6; // vulcão Damavand
    const gl = g.createRadialGradient(x, y - 30 * s, 0, x, y - 30 * s, 34 * s); gl.addColorStop(0, 'rgba(255,140,40,.55)'); gl.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y - 30 * s, 34 * s, 0, TAU); g.fill();
    g.fillStyle = '#3a2420'; g.strokeStyle = ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 34 * s, y); g.lineTo(x - 7 * s, y - 34 * s); g.lineTo(x + 7 * s, y - 34 * s); g.lineTo(x + 34 * s, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5a3a32'; g.beginPath(); g.moveTo(x - 34 * s, y); g.lineTo(x - 7 * s, y - 34 * s); g.lineTo(x - 2 * s, y - 34 * s); g.lineTo(x - 12 * s, y); g.closePath(); g.fill();
    g.fillStyle = '#ff7a20'; g.beginPath(); g.moveTo(x - 6 * s, y - 34 * s); g.lineTo(x + 6 * s, y - 34 * s); g.lineTo(x + 3 * s, y - 22 * s); g.lineTo(x + 6 * s, y - 12 * s); g.lineTo(x + 1 * s, y - 20 * s); g.lineTo(x - 4 * s, y - 8 * s); g.lineTo(x - 2 * s, y - 24 * s); g.closePath(); g.fill();
    g.fillStyle = 'rgba(60,40,40,.55)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + (i % 2 ? 6 : -4) * s + i * 3 * s, y - (40 + i * 8) * s, (5 + i * 1.6) * s, 0, TAU); g.fill(); } }
  { const [x, y] = lm(0.205, 0.36), s = S * 1.25; // cidadela: muralha, torres e cúpulas
    g.fillStyle = '#c8c0d8'; g.strokeStyle = ink; g.lineWidth = 1.1;
    g.beginPath(); g.rect(x - 20 * s, y - 10 * s, 40 * s, 10 * s); g.fill(); g.stroke();
    for (const [dx, h, dome] of [[-17, 22, 0], [-5, 16, 1], [7, 26, 0], [17, 14, 1]]) { g.beginPath(); g.rect(x + dx * s - 3.5 * s, y - h * s, 7 * s, h * s); g.fill(); g.stroke(); g.fillStyle = dome ? '#e0b040' : '#4a6a9a'; g.beginPath(); if (dome) g.arc(x + dx * s, y - h * s, 4.2 * s, Math.PI, TAU); else { g.moveTo(x + dx * s - 4.5 * s, y - h * s); g.lineTo(x + dx * s, y - (h + 8) * s); g.lineTo(x + dx * s + 4.5 * s, y - h * s); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8c0d8'; } }
  { const [x, y] = lm(0.53, 0.80), s = S * 1.3; // pirâmides
    for (const [dx, w] of [[-14, 15], [8, 22], [26, 11]]) { g.fillStyle = '#e2c072'; g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + (dx - w) * s, y); g.lineTo(x + dx * s, y - w * 1.05 * s); g.lineTo(x + (dx + w) * s, y); g.closePath(); g.fill(); g.fillStyle = '#b08840'; g.beginPath(); g.moveTo(x + dx * s, y - w * 1.05 * s); g.lineTo(x + (dx + w) * s, y); g.lineTo(x + (dx + w * 0.2) * s, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + (dx - w) * s, y); g.lineTo(x + dx * s, y - w * 1.05 * s); g.lineTo(x + (dx + w) * s, y); g.stroke(); } }
  { const [x, y] = lm(0.505, 0.405), s = S * 1.2; // palácio da ampulheta
    g.fillStyle = '#d8c8e0'; g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath(); g.rect(x - 16 * s, y - 12 * s, 32 * s, 12 * s); g.fill(); g.stroke(); g.beginPath(); g.rect(x - 6 * s, y - 30 * s, 12 * s, 18 * s); g.fill(); g.stroke();
    g.fillStyle = '#e0b040'; g.beginPath(); g.arc(x, y - 30 * s, 7 * s, Math.PI, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x - 12 * s, y - 12 * s, 4 * s, Math.PI, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x + 12 * s, y - 12 * s, 4 * s, Math.PI, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#6a3a7a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 3 * s, y - 26 * s); g.lineTo(x + 3 * s, y - 26 * s); g.lineTo(x - 3 * s, y - 16 * s); g.lineTo(x + 3 * s, y - 16 * s); g.closePath(); g.stroke(); }
  { const [x, y] = lm(0.095, 0.73), s = S * 1.2; // cais do porto
    g.strokeStyle = '#4a2a14'; g.lineWidth = 3 * s; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 9 * s, y - i * 7 * s); g.lineTo(x - 14 * s + i * 9 * s, y + 6 * s - i * 7 * s); g.stroke(); } }
  // ondas no mar
  g.strokeStyle = 'rgba(170,210,230,.35)'; g.lineWidth = 1.1;
  for (let n = 0; n < 160; n++) { const u = R(), v = R(); if (mapHeight(u, v) > -0.12) continue; const x = px(u), y = py(v), w = (8 + R() * 8) * S; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w / 2, y - 4 * S, x, y); g.quadraticCurveTo(x + w / 2, y - 4 * S, x + w, y); g.stroke(); }
  // navio no mar, perto do Porto
  { const x = px(0.08), y = py(0.88), s = S * 1.3; g.fillStyle = '#5a3420'; g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 18 * s, y); g.lineTo(x + 18 * s, y); g.lineTo(x + 12 * s, y + 7 * s); g.lineTo(x - 13 * s, y + 7 * s); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26 * s); g.stroke(); g.fillStyle = '#efe2c4'; g.beginPath(); g.moveTo(x + 1, y - 24 * s); g.quadraticCurveTo(x + 15 * s, y - 15 * s, x + 1, y - 4 * s); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b0302a'; g.fillRect(x, y - 28 * s, 8 * s, 4 * s); }
  // monstro marinho (enfeite de mapa antigo)
  { const x = px(0.9), y = py(0.42), s = S * 1.2; g.strokeStyle = 'rgba(200,230,240,.55)'; g.lineWidth = 2.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + i * 20 * s, y, 8 * s, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(x - 8 * s, y - 6 * s, 3 * s, 0, TAU); g.stroke(); }
  // rosa dos ventos
  { const x = px(0.075), y = py(0.2), r = 44 * S; g.save(); g.translate(x, y); g.strokeStyle = 'rgba(230,205,150,.8)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.7, 0, TAU); g.stroke();
    for (let a = 0; a < 8; a++) { const t = a / 8 * TAU, L = a % 2 ? r * 0.55 : r; g.fillStyle = a % 2 ? 'rgba(200,170,110,.8)' : (a === 0 ? '#c0392b' : '#e8d2a0'); g.beginPath(); g.moveTo(Math.sin(t) * L, -Math.cos(t) * L); g.lineTo(Math.sin(t + 0.32) * L * 0.22, -Math.cos(t + 0.32) * L * 0.22); g.lineTo(0, 0); g.lineTo(Math.sin(t - 0.32) * L * 0.22, -Math.cos(t - 0.32) * L * 0.22); g.closePath(); g.fill(); }
    g.fillStyle = '#f0dcae'; g.font = `bold ${13 * S}px Georgia,serif`; g.textAlign = 'center'; g.fillText('N', 0, -r - 6 * S); g.restore(); }
  // nomes dos mares
  g.save(); g.fillStyle = 'rgba(210,230,236,.55)'; g.font = `italic ${17 * S}px Georgia,serif`; g.textAlign = 'center';
  const seaTxt = (t, u, v, rot) => { g.save(); g.translate(px(u), py(v)); g.rotate(rot); if (g.letterSpacing !== undefined) g.letterSpacing = `${6 * S}px`; g.fillText(t, 0, 0); g.restore(); };
  seaTxt('Mar de Cinzas', 0.06, 0.56, -1.35); seaTxt('Golfo de Brasa', 0.66, 0.92, -0.04); seaTxt('Águas do Leste', 0.93, 0.66, 1.4); g.restore();
  // nomes das regiões
  for (let i = 0; i < MAP_SITES.length; i++) {
    const s = MAP_SITES[i], x = px(s.lx), y = py(s.ly);
    g.save(); g.font = `bold ${15 * S}px 'Palatino Linotype',Palatino,Georgia,serif`; g.textAlign = 'center'; if (g.letterSpacing !== undefined) g.letterSpacing = `${4 * S}px`;
    g.lineWidth = 4 * S; g.strokeStyle = 'rgba(245,230,200,.75)'; g.strokeText(s.region.toUpperCase(), x, y); g.fillStyle = '#2a160a'; g.fillText(s.region.toUpperCase(), x, y); g.restore();
  }
  // moldura
  g.strokeStyle = '#2a160a'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.strokeStyle = '#c9a25a'; g.lineWidth = 2; g.strokeRect(10, 10, W - 20, H - 20);
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,4,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  MAP.stat = sc;
}

// ---------- brasões ----------
function mapIcon(g, kind, r) {
  g.save(); g.strokeStyle = '#f4dca0'; g.fillStyle = '#f4dca0'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'anchor') { g.beginPath(); g.moveTo(0, -r * 0.55); g.lineTo(0, r * 0.5); g.stroke(); g.beginPath(); g.arc(0, -r * 0.62, r * 0.12, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-r * 0.3, -r * 0.3); g.lineTo(r * 0.3, -r * 0.3); g.stroke(); g.beginPath(); g.arc(0, r * 0.1, r * 0.42, 0.25, Math.PI - 0.25); g.stroke(); }
  else if (kind === 'moon') { g.beginPath(); g.arc(0, 0, r * 0.5, 0.6, TAU - 0.6); g.arc(r * 0.18, 0, r * 0.38, TAU - 0.9, 0.9, true); g.closePath(); g.fill(); g.beginPath(); g.arc(r * 0.35, -r * 0.3, r * 0.07, 0, TAU); g.fill(); }
  else if (kind === 'sun') { g.beginPath(); g.arc(0, 0, r * 0.24, 0, TAU); g.fill(); for (let a = 0; a < 10; a++) { const t = a / 10 * TAU; g.beginPath(); g.moveTo(Math.cos(t) * r * 0.34, Math.sin(t) * r * 0.34); g.lineTo(Math.cos(t) * r * 0.58, Math.sin(t) * r * 0.58); g.stroke(); } }
  else if (kind === 'bolt') { g.beginPath(); g.moveTo(r * 0.12, -r * 0.6); g.lineTo(-r * 0.25, r * 0.05); g.lineTo(r * 0.02, r * 0.05); g.lineTo(-r * 0.12, r * 0.6); g.lineTo(r * 0.28, -r * 0.08); g.lineTo(0, -r * 0.08); g.closePath(); g.fill(); }
  else if (kind === 'glass') { g.beginPath(); g.moveTo(-r * 0.35, -r * 0.55); g.lineTo(r * 0.35, -r * 0.55); g.lineTo(-r * 0.35, r * 0.55); g.lineTo(r * 0.35, r * 0.55); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-r * 0.16, r * 0.42); g.lineTo(r * 0.16, r * 0.42); g.lineTo(0, r * 0.12); g.closePath(); g.fill(); }
  else if (kind === 'serpent') { g.beginPath(); g.moveTo(-r * 0.45, r * 0.45); g.bezierCurveTo(-r * 0.6, -r * 0.1, r * 0.4, r * 0.25, r * 0.1, -r * 0.2); g.bezierCurveTo(-r * 0.1, -r * 0.5, r * 0.3, -r * 0.65, r * 0.42, -r * 0.42); g.stroke(); g.beginPath(); g.arc(r * 0.42, -r * 0.42, r * 0.1, 0, TAU); g.fill(); }
  g.restore();
}

// ---------- mini-Ilyar ----------
function mapDrawHero(g, x, y, s, t, walk, face) {
  g.save(); g.translate(x, y); g.scale(face * s, s);
  const sw = walk ? Math.sin(t * 14) : 0, bob = walk ? Math.abs(Math.sin(t * 14)) * 1.2 : Math.sin(t * 2.5) * 0.4;
  g.translate(0, -bob);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, bob + 0.5, 7, 2.2, 0, 0, TAU); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#1a0c10'; g.lineWidth = 3.4;
  g.beginPath(); g.moveTo(0, -9); g.lineTo(-sw * 3.5, 0); g.stroke(); g.beginPath(); g.moveTo(0, -9); g.lineTo(sw * 3.5, 0); g.stroke();
  g.strokeStyle = '#efe6d6'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -9); g.lineTo(-sw * 3.5, -0.8); g.stroke(); g.beginPath(); g.moveTo(0, -9); g.lineTo(sw * 3.5, -0.8); g.stroke();
  // lenço vermelho esvoaçando
  g.fillStyle = '#d8241e'; g.beginPath(); g.moveTo(-1, -17); g.quadraticCurveTo(-8, -18 + Math.sin(t * 9) * 2, -13, -15 + Math.sin(t * 9 + 1) * 2.5); g.lineTo(-11, -13.5); g.quadraticCurveTo(-6, -15, -1, -15); g.closePath(); g.fill();
  g.fillStyle = '#5a2a1a'; g.strokeStyle = '#1a0c10'; g.lineWidth = 0.9; g.beginPath(); g.roundRect(-3.4, -19, 6.8, 10.5, 2); g.fill(); g.stroke();
  g.fillStyle = '#c8202a'; g.fillRect(-3.4, -10.5, 6.8, 2);
  g.fillStyle = '#c98a5a'; g.beginPath(); g.arc(0.4, -22.5, 3.4, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#2a4a9a'; g.fillRect(-3, -24.2, 6.6, 1.5); g.fillStyle = '#1a0c10'; g.beginPath(); g.arc(-0.4, -24.6, 3.4, Math.PI, TAU); g.fill();
  // espada
  g.strokeStyle = '#d8dce4'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(3, -13); g.lineTo(11, -22 + sw); g.stroke(); g.strokeStyle = '#c99434'; g.lineWidth = 2; g.beginPath(); g.moveTo(1.8, -14.5); g.lineTo(4.4, -11.6); g.stroke();
  g.restore();
}

// ---------- abrir / fechar / desenhar ----------
function mapResize() {
  const fr = $('mapFrame'), w = Math.round(fr.clientWidth), h = Math.round(fr.clientHeight); if (!w || !h) return;
  if (w === MAP.W && h === MAP.H && MAP.stat) return;
  MAP.W = w; MAP.H = h; MAP.dpr = Math.min(2, devicePixelRatio || 1);
  MAP.cv.width = w * MAP.dpr; MAP.cv.height = h * MAP.dpr; mapRenderStatic();
}
function openMap(back) {
  MAP.back = back; MAP.open = true; MAP.sel = LEVEL; MAP.heroT = LEVEL - 1; MAP.t = 0;
  $('mapScreen').classList.remove('hidden'); document.body.classList.add('mapOpen'); menuClose();
  if (!MAP.cv) {
    MAP.cv = $('mapCv'); MAP.g = MAP.cv.getContext('2d'); mapBuildPath();
    const pick = (e) => { const r = MAP.cv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; let bi = -1, bd = 0.05; MAP_SITES.forEach((s, i) => { const d = Math.hypot((u - s.x) * MAP_AR, v - s.y); if (d < bd) { bd = d; bi = i; } }); return bi; };
    MAP.cv.addEventListener('mousemove', (e) => { const i = pick(e); MAP.hover = i; MAP.cv.style.cursor = i >= 0 ? 'pointer' : 'default'; if (i >= 0 && i + 1 !== MAP.sel) mapSelect(i + 1); });
    MAP.cv.addEventListener('mousedown', (e) => e.stopPropagation());
    MAP.cv.addEventListener('click', (e) => { e.stopPropagation(); const i = pick(e); if (i >= 0) { mapSelect(i + 1); mapPlay(); } });
    $('mapPlay').addEventListener('click', (e) => { e.stopPropagation(); mapPlay(); });
    $('mapBack').addEventListener('click', (e) => { e.stopPropagation(); closeMap(); });
    addEventListener('resize', () => { if (MAP.open) mapResize(); });
  }
  requestAnimationFrame(() => { mapResize(); mapInfo(); });
}
function closeMap() { MAP.open = false; $('mapScreen').classList.add('hidden'); document.body.classList.remove('mapOpen'); if (MAP.back) MAP.back(); }
function mapSelect(n) { n = Math.max(1, Math.min(6, n)); if (n === MAP.sel) return; MAP.sel = n; menuTick(); mapInfo(); }
function mapPlay() {
  menuOkSfx();
  if (MAP.sel === LEVEL && gameState === 'title') { MAP.open = false; $('mapScreen').classList.add('hidden'); document.body.classList.remove('mapOpen'); startGame(); }
  else gotoLevel(MAP.sel, true);
}
function mapInfo() {
  const s = MAP_SITES[MAP.sel - 1];
  $('mapNum').textContent = 'FASE ' + ROMAN[MAP.sel - 1] + (MAP.sel === LEVEL ? '  ·  VOCÊ ESTÁ AQUI' : '');
  $('mapName').textContent = LV_NAMES[MAP.sel - 1].split('·')[1].trim();
  $('mapBoss').textContent = s.boss; $('mapDesc').textContent = s.desc;
  $('mapPlay').textContent = MAP.sel === LEVEL && gameState !== 'title' ? 'REINICIAR ESTA FASE' : 'JOGAR ESTA FASE';
}
function mapInput() {
  const L = Pressed.ArrowLeft || Pressed.KeyA || Input.mUp, Rr = Pressed.ArrowRight || Pressed.KeyD || Input.mDown;
  if (L) mapSelect(MAP.sel - 1); else if (Rr) mapSelect(MAP.sel + 1);
  else if (Input.mOk) mapPlay(); else if (Input.mBack) closeMap();
}
function mapDraw(dt) {
  if (!MAP.open || !MAP.stat) return;
  MAP.t += dt; const g = MAP.g, W = MAP.W, H = MAP.H, dpr = MAP.dpr, t = MAP.t, S = Math.min(W / 1400, H / 875) + 0.25;
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(MAP.stat, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // rota: trecho já percorrido sólido, o resto tracejado e animado
  const tgt = MAP.sel - 1, prevT = MAP.heroT; MAP.heroT += Math.sign(tgt - MAP.heroT) * Math.min(Math.abs(tgt - MAP.heroT), dt * 2.2);
  const walking = Math.abs(tgt - MAP.heroT) > 0.001;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < MAP.path.length; i++) {
    const seg = MAP.path[i]; g.beginPath(); seg.forEach(([u, v], k) => (k ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)));
    g.strokeStyle = 'rgba(30,12,4,.55)'; g.lineWidth = 6 * S; g.setLineDash([]); g.stroke();
    g.strokeStyle = '#e8c070'; g.lineWidth = 2.6 * S; g.setLineDash([9 * S, 7 * S]); g.lineDashOffset = -t * 22; g.stroke();
  }
  g.setLineDash([]);
  // medalhões das fases
  MAP_SITES.forEach((s, i) => {
    const x = s.x * W, y = s.y * H, sel = i + 1 === MAP.sel, r = (sel ? 27 : 22) * S, pulse = sel ? 0.5 + Math.sin(t * 4) * 0.5 : 0;
    if (sel) { const gl = g.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4); gl.addColorStop(0, `rgba(255,200,90,${0.45 + pulse * 0.25})`); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, TAU); g.fill();
    const rg = g.createLinearGradient(x, y - r, x, y + r); rg.addColorStop(0, '#f6dc96'); rg.addColorStop(0.5, '#b8822e'); rg.addColorStop(1, '#6a3c10');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    const c = s.col; g.fillStyle = `rgb(${c[0] * 0.45 | 0},${c[1] * 0.4 | 0},${c[2] * 0.4 | 0})`; g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill();
    g.strokeStyle = '#2a160a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    g.save(); g.translate(x, y); mapIcon(g, s.icon, r * 0.8); g.restore();
    // numeral romano numa fita abaixo
    const bw = 30 * S, by = y + r + 4 * S; g.fillStyle = sel ? '#8a1a12' : '#3a1a0c'; g.beginPath(); g.moveTo(x - bw / 2 - 5 * S, by); g.lineTo(x + bw / 2 + 5 * S, by); g.lineTo(x + bw / 2, by + 8 * S); g.lineTo(x + bw / 2 + 5 * S, by + 16 * S); g.lineTo(x - bw / 2 - 5 * S, by + 16 * S); g.lineTo(x - bw / 2, by + 8 * S); g.closePath(); g.fill();
    g.fillStyle = '#f6e2b0'; g.font = `bold ${11 * S}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ROMAN[i], x, by + 8.5 * S); g.textBaseline = 'alphabetic';
  });
  // mini-Ilyar caminhando pela rota
  const [hu, hv] = mapPathAt(MAP.heroT), [nu] = mapPathAt(MAP.heroT + (tgt >= prevT ? 0.02 : -0.02));
  // perto de um medalhão o herói sobe para ficar em cima dele, não atrás
  const near = 1 - Math.min(1, Math.abs(MAP.heroT - Math.round(MAP.heroT)) * 5);
  const face = nu >= hu ? 1 : -1, hx = hu * W, hy = hv * H - near * 31 * S;
  mapDrawHero(g, hx, hy, 1.45 * S + 0.35, t, walking, face);
}
