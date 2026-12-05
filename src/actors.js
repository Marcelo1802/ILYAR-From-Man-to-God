let AIMK = 1;
const CLIMB_DUR = 0.56;
// trajetória do corpo relativa ao canto da beirada: [x para dentro da parede (+), y relativo ao topo]
const CLIMB_PATH = [[0, -0.29, -1.83], [0.16, -0.31, -1.76], [0.42, -0.36, -1.45], [0.64, -0.1, -0.74], [0.84, 0.36, 0], [1, 0.55, 0]];
function climbPath(k) {
  for (let i = 1; i < CLIMB_PATH.length; i++) { const a = CLIMB_PATH[i - 1], b = CLIMB_PATH[i]; if (k <= b[0]) { const t = sstep(0, 1, (k - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } }
  const l = CLIMB_PATH[CLIMB_PATH.length - 1]; return [l[1], l[2]];
}
const CLIMB_KEYS = [
  [0, { hy: 0, spine: [0.08, 0, 0], neck: [-0.4, 0, 0], shL: [-2.75, 0, 0.1], elL: -0.08, shR: [-2.75, 0, -0.1], elR: -0.08, hipL: [0.05, 0, 0.05], knL: 0.25, hipR: [-0.2, 0, -0.05], knR: 0.45 }],
  [0.16, { hy: 0, spine: [0.15, 0, 0], neck: [-0.35, 0, 0], shL: [-2.7, 0, 0.12], elL: -0.5, shR: [-2.85, 0, -0.12], elR: -0.25, hipL: [-0.55, 0, 0.05], knL: 1.25, hipR: [-0.1, 0, -0.05], knR: 0.9 }],
  [0.42, { hy: 0, spine: [0.1, 0, 0], neck: [-0.2, 0, 0], shL: [-1.45, 0, 0.3], elL: -1.75, shR: [-1.45, 0, -0.3], elR: -1.75, hipL: [-0.7, 0, 0.08], knL: 1.7, hipR: [0.35, 0, -0.05], knR: 0.9 }],
  [0.64, { hy: -0.12, spine: [0.62, 0, 0], neck: [0.15, 0, 0], shL: [-0.85, 0, 0.32], elL: -0.3, shR: [-0.85, 0, -0.32], elR: -0.3, hipL: [-1.6, 0, 0.1], knL: 2.3, hipR: [0.55, 0, -0.05], knR: 1.15 }],
  [0.84, { hy: -0.38, spine: [0.45, 0, 0], neck: [0.05, 0, 0], shL: [-0.45, 0, 0.25], elL: -0.7, shR: [-0.3, 0, -0.25], elR: -0.6, hipL: [-1.35, 0, 0.08], knL: 2.0, hipR: [-0.75, 0, -0.06], knR: 1.55 }],
  [1, { hy: -0.04, spine: [0.08, 0, 0], neck: [0, 0, 0], shL: [-0.1, 0, 0.14], elL: -0.3, shR: [0.05, 0, -0.14], elR: -0.3, hipL: [-0.15, 0, 0.04], knL: 0.25, hipR: [0.05, 0, -0.04], knR: 0.15 }],
];
function climbPose(P, k) {
  let a = CLIMB_KEYS[0], b = CLIMB_KEYS[CLIMB_KEYS.length - 1];
  for (let i = 1; i < CLIMB_KEYS.length; i++) if (k <= CLIMB_KEYS[i][0]) { a = CLIMB_KEYS[i - 1]; b = CLIMB_KEYS[i]; break; }
  const t = sstep(0, 1, (k - a[0]) / Math.max(1e-4, b[0] - a[0])), A = a[1], B = b[1];
  for (const key in A) { const va = A[key], vb = B[key]; P[key] = Array.isArray(va) ? va.map((x, i) => x + (vb[i] - x) * t) : va + (vb - va) * t; }
}

// =====================================================================
//  PERSONAGENS: rig humanoide procedural, poses, fita (verlet), herói, inimigos, chefe
// =====================================================================
function buildHumanoid(o) {
  const mats = [];
  const M = (c) => { if (o.shared) return o.shared; const m = toon(c); mats.push(m); return m; };
  const mSkin = M(o.skin), mTop = M(o.top), mPants = M(o.pants), mBoots = M(o.boots), mCloth = M(o.cloth), mWrap = M(o.wrap || '#e8dcc0');
  const B = o.bulk || 1;
  const root = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Group();
  root.add(tilt); tilt.position.y = 0.95; tilt.add(body); body.position.y = -0.95;
  const hips = new THREE.Group(); hips.position.y = 0.92; body.add(hips);
  part(hips, GEO.sph, mPants, [0, 0, 0], [0.18 * B, 0.13, 0.14 * B]);
  part(hips, GEO.cyl, mCloth, [0, 0.07, 0], [0.19 * B, 0.12, 0.155 * B]);
  const spine = new THREE.Group(); spine.position.y = 0.06; hips.add(spine);
  part(spine, capsule(0.15, 0.24), mSkin, [0, 0.25, 0], [1.12 * B, 1, 0.8 * B]);
  if (o.vest) { for (const sx of [-1, 1]) part(spine, capsule(0.158, 0.22), mTop, [sx * 0.085 * B, 0.27, -0.006], [0.62 * B, 1, 0.84 * B]); }
  else part(spine, capsule(0.158, 0.22), mTop, [0, 0.28, 0], [1.14 * B, 1, 0.83 * B]);
  const neck = new THREE.Group(); neck.position.y = 0.5; spine.add(neck);
  part(neck, GEO.cyl, mSkin, [0, 0.03, 0], [0.06 * B, 0.1, 0.06 * B]);
  const head = new THREE.Group(); head.position.y = 0.15; neck.add(head);
  part(head, GEO.sph, mSkin, [0, 0, 0.01], [0.135, 0.155, 0.14]);
  part(head, GEO.cone, mSkin, [0, -0.01, 0.145], [0.028, 0.06, 0.028], [Math.PI / 2, 0, 0]);
  const arm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.21 * B, 0.43, 0); spine.add(sh);
    part(sh, GEO.sph, o.vest ? mSkin : mTop, [0, 0, 0], [0.075 * B, 0.075 * B, 0.075 * B]);
    part(sh, capsule(0.055, 0.17), mSkin, [0, -0.12, 0], [B, 1, B]);
    const el = new THREE.Group(); el.position.y = -0.25; sh.add(el);
    part(el, capsule(0.05, 0.15), mSkin, [0, -0.1, 0], [B, 1, B]);
    part(el, GEO.cyl, mWrap, [0, -0.16, 0], [0.06 * B, 0.1, 0.06 * B]);
    const hand = new THREE.Group(); hand.position.y = -0.24; el.add(hand);
    part(hand, GEO.sph, mSkin, [0, 0, 0], [0.062 * B, 0.068, 0.062 * B]);
    return { sh, el, hand };
  };
  const L = arm(1), Rt = arm(-1);
  const leg = (side) => {
    const hp = new THREE.Group(); hp.position.set(side * 0.1 * B, -0.02, 0); hips.add(hp);
    part(hp, capsule(0.088, 0.27), mPants, [0, -0.2, 0], [1.18 * B, 1, 1.12 * B]);
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
    part(kn, capsule(0.074, 0.22), mPants, [0, -0.15, 0], [1.05 * B, 1, 1.05 * B]);
    const ft = new THREE.Group(); ft.position.y = -0.4; kn.add(ft);
    part(ft, capsule(0.066, 0.1), mBoots, [0, 0.07, 0], [B, 1, B]);
    part(ft, GEO.box, mBoots, [0, -0.02, 0.07], [0.11 * B, 0.08, 0.25]);
    return { hp, kn, ft };
  };
  const LL = leg(1), RL = leg(-1);
  return { root, tilt, body, hips, spine, neck, head, shL: L.sh, elL: L.el, handL: L.hand, shR: Rt.sh, elR: Rt.el, handR: Rt.hand, hipL: LL.hp, knL: LL.kn, hipR: RL.hp, knR: RL.kn, ftL: LL.ft, ftR: RL.ft, mats, M, B };
}
// mantém as solas exatamente sobre o chão (corrige poses que afundam ou flutuam)
const _footPts = [[0, -0.06, -0.05], [0, -0.06, 0.07], [0, -0.06, 0.19]];
function levelFeet(rig, plant) {
  for (const [hp, kn, ft] of [[rig.hipL, rig.knL, rig.ftL], [rig.hipR, rig.knR, rig.ftR]]) {
    const w = plant * (1 - sstep(0.8, 1.7, kn.rotation.x));
    ft.rotation.x = -(rig.hips.rotation.x + hp.rotation.x + kn.rotation.x) * w + (1 - w) * 0.25;
  }
}
function groundFeet(rig, ent, dt) {
  levelFeet(rig, ent.onGround && !ent.dead && ent.state !== 'dash' ? 1 : 0.35);
  let corr = 0;
  if (ent.onGround && !ent.dead) {
    rig.root.updateMatrixWorld(true);
    let minY = Infinity;
    for (const ft of [rig.ftL, rig.ftR]) for (const q of _footPts) { ft.localToWorld(_v1.set(q[0], q[1], q[2])); if (_v1.y < minY) minY = _v1.y; }
    corr = clamp(ent.y + 0.01 - minY, -0.14, 0.45);
  }
  const cur = ent.footCorr || 0; ent.footCorr = corr > cur ? corr : damp(cur, corr, 22, dt);
  rig.root.position.y = ent.y + ent.footCorr;
  rig.root.updateMatrixWorld(true);
}
function basePose() { return { hy: 0, hips: [0, 0, 0], spine: [0, 0, 0], neck: [0, 0, 0], shL: [0, 0, 0.12], shR: [0, 0, -0.12], elL: -0.2, elR: -0.2, hipL: [0, 0, 0], hipR: [0, 0, 0], knL: 0, knR: 0 }; }
function applyPose(rig, P, k) {
  const r = (o, a) => { o.rotation.x += (a[0] - o.rotation.x) * k; o.rotation.y += (a[1] - o.rotation.y) * k; o.rotation.z += (a[2] - o.rotation.z) * k; };
  rig.hips.position.y += (0.92 + P.hy - rig.hips.position.y) * k;
  r(rig.hips, P.hips); r(rig.spine, P.spine); r(rig.neck, P.neck); r(rig.shL, P.shL); r(rig.shR, P.shR); r(rig.hipL, P.hipL); r(rig.hipR, P.hipR);
  rig.elL.rotation.x += (P.elL - rig.elL.rotation.x) * k; rig.elR.rotation.x += (P.elR - rig.elR.rotation.x) * k;
  rig.knL.rotation.x += (P.knL - rig.knL.rotation.x) * k; rig.knR.rotation.x += (P.knR - rig.knR.rotation.x) * k;
}
function mixPose(P, Q, t) { // P <- lerp(P, Q, t) (Q parcial)
  for (const k in Q) { if (Array.isArray(Q[k])) { for (let i = 0; i < 3; i++) P[k][i] = lerp(P[k][i], Q[k][i], t); } else P[k] = lerp(P[k], Q[k], t); }
  return P;
}
const Poses = {
  idle(P, t, guard = 1) {
    const b = Math.sin(t * 2.4);
    Object.assign(P, { hy: -0.05 + b * 0.012, spine: [0.08 + b * 0.02, 0.18, 0], neck: [-0.06, -0.18, 0], hipL: [-0.28, 0, 0.08], knL: 0.32, hipR: [0.22, 0, -0.06], knR: 0.06, shL: [0.2, 0, 0.3], elL: -0.5, shR: [-0.35 * guard, 0, -0.28], elR: -1.15 * guard - 0.2 });
  },
  run(P, ph, sp = 1) {
    const s = Math.sin(ph), c = Math.cos(ph);
    Object.assign(P, {
      hy: -0.07 + Math.abs(c) * 0.07 * sp, spine: [0.32 * sp, s * 0.16, 0], neck: [-0.25 * sp, -s * 0.12, 0],
      hipL: [-s * 1.0 * sp - 0.1, 0, 0.04], hipR: [s * 1.0 * sp - 0.1, 0, -0.04], knL: 0.25 + Math.max(0, c) * 1.45 * sp, knR: 0.25 + Math.max(0, -c) * 1.45 * sp,
      shL: [s * 0.85 * sp, 0, 0.18], elL: -0.6 - Math.max(0, -s) * 0.6, shR: [-s * 0.45 * sp - 0.35, 0, -0.25], elR: -1.25,
    });
  },
  jump(P) { Object.assign(P, { hy: 0, spine: [0.15, 0, 0], hipL: [-1.1, 0, 0.05], knL: 1.6, hipR: [0.25, 0, -0.05], knR: 0.7, shL: [-0.7, 0, 0.9], elL: -0.5, shR: [-1.3, 0, -0.5], elR: -0.6 }); },
  fall(P, t) { const w = Math.sin(t * 14) * 0.15; Object.assign(P, { spine: [0.05, 0, 0], hipL: [-0.5, 0, 0.1], knL: 0.6, hipR: [0.35, 0, -0.1], knR: 1.0, shL: [-0.3 + w, 0, 1.2], elL: -0.3, shR: [-0.5 - w, 0, -1.0], elR: -0.5 }); },
  dash(P) { Object.assign(P, { hy: -0.35, spine: [0.85, 0, 0], neck: [-0.7, 0, 0], hipL: [-1.3, 0, 0.1], knL: 2.0, hipR: [0.9, 0, -0.1], knR: 0.5, shL: [1.0, 0, 0.35], elL: -0.3, shR: [0.9, 0, -0.35], elR: -0.3 }); },
  tuck(P) { Object.assign(P, { hy: 0.1, spine: [0.6, 0, 0], neck: [0.3, 0, 0], hipL: [-2.0, 0, 0.1], knL: 2.3, hipR: [-1.8, 0, -0.1], knR: 2.3, shL: [-1.0, 0, 0.3], elL: -1.8, shR: [-1.2, 0, -0.3], elR: -1.6 }); },
  hurt(P) { Object.assign(P, { hy: -0.1, spine: [-0.5, 0, 0.1], neck: [-0.4, 0, 0], shL: [-0.6, 0, 1.0], elL: -0.5, shR: [0.3, 0, -1.0], elR: -0.4, hipL: [-0.5, 0, 0], knL: 0.6, hipR: [0.4, 0, 0], knR: 0.4 }); },
  dead(P) { Object.assign(P, { hy: -0.5, spine: [-0.9, 0, 0.2], neck: [-0.6, 0, 0], shL: [-0.4, 0, 1.4], elL: -0.2, shR: [-0.2, 0, -1.4], elR: -0.2, hipL: [-1.2, 0, 0.1], knL: 1.0, hipR: [-0.8, 0, -0.1], knR: 1.4 }); },
  stun(P, t) { Object.assign(P, { hy: -0.12, spine: [0.45 + Math.sin(t * 6) * 0.1, Math.sin(t * 4) * 0.3, 0], neck: [0.5, 0, Math.sin(t * 5) * 0.3], shL: [0.2, 0, 0.2], elL: -0.2, shR: [0.2, 0, -0.2], elR: -0.2, hipL: [-0.2, 0, 0.1], knL: 0.5, hipR: [0.2, 0, -0.1], knR: 0.5 }); },
};
const AKEY = {
  a1: { wind: { hy: -0.08, spine: [-0.1, -0.7, 0], neck: [0, 0.4, 0], shR: [-2.8, 0, -0.5], elR: -0.5, shL: [-0.7, 0, 0.6], elL: -0.9, hipL: [-0.55, 0, 0.1], knL: 0.5, hipR: [0.35, 0, -0.1], knR: 0.4 },
    strike: { hy: -0.24, spine: [0.4, 0.65, 0], neck: [-0.3, -0.5, 0], shR: [-0.1, 0, -0.35], elR: -0.1, shL: [0.6, 0, 0.5], elL: -0.5, hipL: [-1.0, 0, 0.1], knL: 0.9, hipR: [0.7, 0, -0.1], knR: 0.25 } },
  a2: { wind: { hy: -0.2, spine: [0.35, 0.6, 0], neck: [-0.3, -0.5, 0], shR: [0.4, 0, -0.5], elR: -0.2, shL: [-0.5, 0, 0.5], elL: -0.8, hipL: [-0.8, 0, 0.1], knL: 0.8, hipR: [0.6, 0, -0.1], knR: 0.3 },
    strike: { hy: -0.06, spine: [-0.2, -0.65, 0], neck: [0.1, 0.5, 0], shR: [-2.7, 0, -0.35], elR: -0.25, shL: [0.3, 0, 0.6], elL: -0.4, hipL: [-0.4, 0, 0.1], knL: 0.4, hipR: [0.4, 0, -0.1], knR: 0.3 } },
  a3: { wind: { hy: 0.06, spine: [-0.35, -0.25, 0], neck: [0.3, 0.2, 0], shR: [-3.05, 0, -0.2], elR: -0.7, shL: [-2.9, 0, 0.25], elL: -0.7, hipL: [-0.4, 0, 0.05], knL: 0.3, hipR: [0.2, 0, -0.05], knR: 0.2 },
    strike: { hy: -0.42, spine: [0.8, 0.15, 0], neck: [-0.6, 0, 0], shR: [-0.45, 0, -0.15], elR: 0, shL: [-0.55, 0, 0.15], elL: -0.15, hipL: [-1.3, 0, 0.1], knL: 1.4, hipR: [0.8, 0, -0.1], knR: 0.6 } },
  air: { wind: { spine: [-0.2, -0.5, 0], shR: [-2.7, 0, -0.5], elR: -0.5, shL: [-0.6, 0, 0.8], elL: -0.6, hipL: [-1.0, 0, 0.1], knL: 1.5, hipR: [0.1, 0, -0.1], knR: 1.2 },
    strike: { spine: [0.5, 0.5, 0], shR: [0.1, 0, -0.3], elR: -0.1, shL: [0.4, 0, 0.7], elL: -0.4, hipL: [-0.7, 0, 0.1], knL: 1.0, hipR: [0.4, 0, -0.1], knR: 1.3 } },
  kick: { wind: { spine: [-0.15, 0.1, 0], hipR: [-1.0, 0, -0.05], knR: 1.9, shL: [-0.8, 0, 0.9], elL: -0.6, shR: [0.5, 0, -0.7], elR: -0.8, hipL: [0.05, 0, 0.05], knL: 0.35, hy: -0.08 },
    strike: { spine: [-0.5, 0.2, 0], neck: [0.3, 0, 0], hipR: [-1.7, 0, -0.05], knR: 0.05, shL: [-0.3, 0, 1.3], elL: -0.3, shR: [0.9, 0, -0.9], elR: -0.5, hipL: [0.25, 0, 0.05], knL: 0.25, hy: -0.04 } },
  spin: { wind: { hy: -0.25, spine: [0.3, -1.0, 0], shR: [-1.4, 0, -1.4], elR: 0, shL: [-0.5, 0, 1.2], elL: -0.3, hipL: [-0.6, 0, 0.3], knL: 0.8, hipR: [0.5, 0, -0.3], knR: 0.6 },
    strike: { hy: -0.15, spine: [0.1, 0, 0], shR: [-1.57, 0, -1.5], elR: 0, shL: [-1.0, 0, 1.4], elL: 0, hipL: [-0.4, 0, 0.4], knL: 0.3, hipR: [0.4, 0, -0.4], knR: 0.3 } },
};
function attackPose(P, key, k, w, s) { // w: fim da preparação, s: fim do golpe (0..1)
  const A = AKEY[key];
  if (k < w) mixPose(P, A.wind, sstep(0, 1, k / w));
  else if (k < s) { mixPose(P, A.wind, 1); mixPose(P, A.strike, 1 - Math.pow(1 - (k - w) / (s - w), 3)); }
  else { mixPose(P, A.strike, 1 - sstep(0, 1, (k - s) / (1 - s)) * 0.7); }
}

// fita/cachecol com física verlet (a faixa vermelha do herói)
class Ribbon {
  constructor(n, seg, w0, w1, color) {
    this.n = n; this.seg = seg; this.w0 = w0; this.w1 = w1;
    this.p = []; this.o = []; for (let i = 0; i < n; i++) { this.p.push(new THREE.Vector3()); this.o.push(new THREE.Vector3()); }
    const pos = new Float32Array(n * 2 * 3), nor = new Float32Array(n * 2 * 3), idx = [];
    for (let i = 0; i < n * 2; i++) nor[i * 3 + 2] = 1;
    for (let i = 0; i < n - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); this.geo.setIndex(idx);
    this.mat = toon(color, { side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; scene.add(this.mesh);
    this.init = false;
  }
  reset(a) { for (let i = 0; i < this.n; i++) { this.p[i].set(a.x - i * this.seg, a.y, a.z); this.o[i].copy(this.p[i]); } this.init = true; }
  update(a, dt, wx, wy, t) {
    if (!this.init) this.reset(a);
    dt = Math.min(dt, 1 / 30); const p = this.p, o = this.o;
    p[0].copy(a); o[0].copy(a);
    for (let i = 1; i < this.n; i++) {
      const q = p[i], r = o[i];
      const vx = (q.x - r.x) * 0.93, vy = (q.y - r.y) * 0.93, vz = (q.z - r.z) * 0.9;
      r.copy(q);
      q.x += vx + wx * dt * dt; q.y += vy + (wy - 7) * dt * dt + Math.sin(t * 13 + i * 0.8) * 0.0035 * i; q.z += vz;
      q.z += (a.z - 0.05 * i - q.z) * 0.1;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i < this.n; i++) {
      const A = p[i - 1], Bv = p[i]; _v1.subVectors(Bv, A); const d = _v1.length() || 1e-4; Bv.copy(A).addScaledVector(_v1, this.seg / d);
    }
    const pos = this.geo.attributes.position.array;
    for (let i = 0; i < this.n; i++) {
      const A = p[Math.max(0, i - 1)], Bv = p[Math.min(this.n - 1, i + 1)];
      let tx = Bv.x - A.x, ty = Bv.y - A.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = lerp(this.w0, this.w1, i / (this.n - 1)) * (1 + Math.sin(t * 9 + i) * 0.12) * 0.5;
      const k = i * 6; pos[k] = p[i].x - ty * w; pos[k + 1] = p[i].y + tx * w; pos[k + 2] = p[i].z; pos[k + 3] = p[i].x + ty * w; pos[k + 4] = p[i].y - tx * w; pos[k + 5] = p[i].z;
    }
    this.geo.attributes.position.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- herói
function buildPrince() {
  const rig = buildHumanoid({ skin: '#c98a5e', top: '#4a2c1e', pants: '#e4dcec', boots: '#3a2418', cloth: '#c8281e', wrap: '#e8dcc0', vest: true });
  const M = rig.M;
  const hair = M('#1a1220'), band = M('#3a5aa8'), steel = M('#d8e0ee'), steelD = M('#8a94a8'), gold = M('#e0a838'), grip = M('#3a1a10');
  part(rig.head, GEO.sph, hair, [0, 0.045, -0.03], [0.145, 0.14, 0.15]);
  part(rig.head, capsule(0.04, 0.1), hair, [0, -0.02, -0.15], null, [0.5, 0, 0]);
  part(rig.head, new THREE.TorusGeometry(0.148, 0.026, 6, 20), band, [0, 0.06, -0.01], null, [Math.PI / 2 + 0.12, 0, 0]);
  part(rig.head, GEO.box, M('#2a1814'), [0, 0.035, 0.135], [0.17, 0.025, 0.02]);
  for (const sx of [-1, 1]) part(rig.spine, GEO.box, M('#6a4428'), [sx * 0.07, 0.3, 0.12], [0.03, 0.42, 0.03], [0.12, 0, -sx * 0.32]);
  rig.sword = heroSword(rig, steel, steelD, gold, grip);
  // arco (fica escondido enquanto a espada está equipada)
  const bow = new THREE.Group(); rig.handL.add(bow); bow.visible = false;
  const limb = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 22, Math.PI), M('#7a3a1a')); limb.rotation.set(0, Math.PI / 2, Math.PI); limb.castShadow = true; bow.add(limb);
  for (const sz of [-1, 1]) { part(bow, GEO.sph, gold, [0, 0, sz * 0.46], [0.04, 0.04, 0.04]); part(bow, GEO.cone, gold, [0, -0.04, sz * 0.5], [0.025, 0.1, 0.025], [sz * -0.6, 0, 0]); }
  part(bow, GEO.cyl, M('#d0a050'), [0, -0.3, 0], [0.045, 0.16, 0.045], [Math.PI / 2, 0, 0]);
  const strMat = M('#f4ecd8'); const s1 = new THREE.Mesh(GEO.cyl6, strMat), s2 = new THREE.Mesh(GEO.cyl6, strMat); bow.add(s1, s2);
  const nock = new THREE.Group(); bow.add(nock);
  part(nock, GEO.cyl6, M('#8a5a2a'), [0, 0, 0], [0.018, 0.95, 0.018], [Math.PI / 2, 0, 0]);
  part(nock, GEO.cone, M('#d8dce8'), [0, 0, 0.55], [0.04, 0.14, 0.04], [Math.PI / 2, 0, 0]);
  part(nock, GEO.box, M('#c02828'), [0, 0, -0.42], [0.01, 0.1, 0.16]);
  nock.rotation.x = -Math.PI / 2;
  rig.bow = bow; rig.bowStr = [s1, s2]; rig.nock = nock;
  return rig;
}
// a espada do herói (mantida igual para os dois personagens)
function heroSword(rig, steel, steelD, gold, grip) {
  const sw = new THREE.Group(); rig.handR.add(sw); sw.rotation.set(-0.6, 0, 0);
  part(sw, GEO.cyl6, grip, [0, -0.02, 0], [0.024, 0.17, 0.024]);
  part(sw, GEO.sph, gold, [0, 0.08, 0], [0.04, 0.04, 0.04]);
  part(sw, GEO.box, gold, [0, -0.12, 0], [0.24, 0.04, 0.07]);
  part(sw, GEO.box, steel, [0, -0.66, 0], [0.13, 1.02, 0.03]);
  part(sw, GEO.box, steelD, [-0.045, -0.64, 0], [0.035, 0.96, 0.035]);
  part(sw, GEO.cone, steel, [0, -1.23, 0], [0.065, 0.14, 0.015], [Math.PI, 0, 0]);
  return sw;
}
const HEROES = { principe: { name: 'O Príncipe', build: buildPrince, scarf: true } };
const HERO_ID = 'principe';
const NOINPUT = { mx: 0, up: false, down: false, jumpHeld: false, jumpP: false, atkP: false, atkHeld: false, swapP: false, kickP: false, dashP: false, specP: false, interP: false };
const PATK = [
  { key: 'a1', dur: 0.34, w: 0.36, s: 0.62, hit0: 0.34, hit1: 0.62, dmg: 12, arc: 'a1', lunge: 5, box: [0.0, 2.3, 0.05, 2.2], knock: 3.5, stop: 0.05, pitch: 1 },
  { key: 'a2', dur: 0.34, w: 0.32, s: 0.6, hit0: 0.3, hit1: 0.6, dmg: 13, arc: 'a2', lunge: 5, box: [0.0, 2.3, 0.0, 2.3], knock: 3.5, stop: 0.05, pitch: 1.15 },
  { key: 'a3', dur: 0.5, w: 0.42, s: 0.62, hit0: 0.42, hit1: 0.66, dmg: 25, arc: 'a3', lunge: 8, box: [-0.1, 2.7, -0.2, 2.7], knock: 9, stop: 0.09, pitch: 0.8, heavy: true },
  { key: 'air', dur: 0.3, w: 0.3, s: 0.62, hit0: 0.28, hit1: 0.62, dmg: 12, arc: 'air', lunge: 0, box: [-0.3, 2.1, -0.7, 2.1], knock: 3, stop: 0.05, pitch: 1.25 },
];
class Player {
  constructor() {
    this.setHero(HERO_ID);
    this.w = 0.66; this.h = 1.75; this.maxHp = 100; this.relics = new Set(); this.coins = 0; this.energy = 0; this.ctrl = true;
    this.reset(0, 0);
  }
  setHero(id) {
    if (this.rig) scene.remove(this.rig.root);
    for (const c of [this.scarf, this.band, this.cape]) if (c) scene.remove(c.mesh);
    const H = HEROES[id]; this.heroId = id;
    this.rig = H.build(); scene.add(this.rig.root);
    this.scarf = H.scarf ? new Ribbon(12, 0.17, 0.22, 0.05, '#c8281e') : null;
    this.band = H.scarf ? new Ribbon(6, 0.09, 0.07, 0.02, '#3a5aa8') : null;
    this.cape = null;
    if (this.x !== undefined) this.animate(1 / 60);
  }
  resetCloth() { for (const c of [this.scarf, this.band, this.cape]) if (c) c.init = false; }
  reset(x, y) {
    Object.assign(this, { x, y, vx: 0, vy: 0, facing: 1, hp: this.maxHp, state: 'normal', st: 0, onGround: false, ground: null, coyote: 0, jumpBuf: 0, airDash: true, dashT: 0, dashCd: 0, dashDir: 1, inv: 0, blinkT: 0, atk: null, atkIdx: 0, atkT: 0, atkQueued: false, comboT: 0, airAtks: 0, swingId: 1, wallDir: 0, wallT: 0, wallRunAvail: true, wallLock: 0, flipT: 0, hurtT: 0, dead: false, deadT: 0, dropT: 0, landT: 0, runPh: 0, jumpCut: false, lastSafe: { x, y }, perfectCd: 0, streakT: 0, windDone: false, spinHits: 0, daggersDone: false, wasGround: false, airTime: 0, sx: 1, airJumps: 1, drawT: 0 });
    if (!this.weapon) this.weapon = 'espada';
    this.resetCloth();
  }
  hitRect(b) { return this.facing > 0 ? { x0: this.x + b[0], x1: this.x + b[1], y0: this.y + b[2], y1: this.y + b[3] } : { x0: this.x - b[1], x1: this.x - b[0], y0: this.y + b[2], y1: this.y + b[3] }; }
  setState(s) { this.state = s; this.st = 0; }
  startAttack(idx) {
    const air = !this.onGround;
    if (air) { if (this.airAtks >= 2) return; this.airAtks++; idx = 3; }
    this.atk = PATK[idx]; this.atkIdx = idx; this.atkT = 0; this.atkQueued = false; this.hitOn = false; this.setState('attack');
    if (air && this.vy < 2) this.vy = Math.max(this.vy, 3.5);
  }
  startKick() { this.setState('kick'); this.atkT = 0; this.hitOn = false; }
  startDash(mx) {
    this.dashDir = mx ? Math.sign(mx) : this.facing; this.facing = this.dashDir;
    this.setState('dash'); this.dashT = 0.24; this.dashCd = 0.42; this.inv = Math.max(this.inv, 0.3); this.vy = 0; this.windDone = false;
    if (!this.onGround) this.airDash = false;
    SFX.dash(); dust(this.x, this.y, 4, this.dashDir); dashStreak(this.x, this.y, this.dashDir);
  }
  swapWeapon() {
    this.weapon = this.weapon === 'arco' ? 'espada' : 'arco'; SFX.swing(1.4); tone({ f: 660, f2: 990, type: 'triangle', dur: 0.12, vol: 0.08 });
    popText(this.x, this.y + 2.4, this.weapon === 'arco' ? 'ARCO' : 'ESPADA', 'block'); updateWeaponHUD(this);
  }
  startBow() { if ((this.bowCd || 0) > 0) return; this.setState('bow'); this.updateAim(0, true); this.drawT = 0; this.fullPing = false; tone({ f: 180, f2: 240, type: 'triangle', dur: 0.12, vol: 0.06 }); }
  aimAt(ox, oy) {
    let best = null, bd = 1e9; const targets = ENEMIES.filter((e) => !e.dead); if (boss && !boss.dead && boss.state !== 'dormant') targets.push(boss);
    for (const e of targets) { const ex = e.x, ey = e.y + e.h * 0.55; const dx = ex - ox, dy = ey - oy; if (Math.sign(dx) !== this.facing || Math.abs(dx) > 22) continue; const ang = Math.abs(Math.atan2(dy, Math.abs(dx))); if (ang > 0.62) continue; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = Math.atan2(dy, Math.abs(dx)); } }
    return best === null ? 0 : best;
  }
  updateAim(dt, snap) {
    if (mouseAiming()) {
      const w = mouseWorld(0), dx = w.x - this.x, dy = w.y - (this.y + 1.35);
      if (Math.abs(dx) > 0.25) this.facing = Math.sign(dx);
      let t = Math.max(-1.35, Math.min(1.35, Math.atan2(dy, Math.max(0.05, Math.abs(dx)))));
      const moving = Math.abs(this.vx) > 1.2 || !this.onGround || Input.mx !== 0; this.assist = null;
      if (moving) { const at = this.assistAim(t); if (at) { t = t + (at.a - t) * 0.9; this.assist = at.e; } }
      this.aimA = snap ? t : damp(this.aimA || 0, t, 30, dt); this.mouseAim = true;
    } else { const t = this.aimAt(this.x + this.facing * 0.7, this.y + 1.35); this.aimA = snap ? t : damp(this.aimA || 0, t, 14, dt); this.mouseAim = false; }
  }
  assistAim(raw) {
    const ox = this.x, oy = this.y + 1.35, targets = ENEMIES.filter((e) => !e.dead); if (boss && !boss.dead && boss.state !== 'dormant') targets.push(boss);
    let best = null, bd = 0.38;
    for (const e of targets) {
      let ex = e.x, ey = e.y + e.h * 0.55; const d0 = Math.hypot(ex - ox, ey - oy); if (d0 > 24) continue;
      const tt = d0 / 30; ex += (e.vx || 0) * tt * 0.7; ey += (e.vy || 0) * tt * 0.4;
      const dx = ex - ox, dy = ey - oy; if (Math.sign(dx) !== this.facing || Math.abs(dx) < 0.4) continue;
      const a = Math.atan2(dy, Math.abs(dx)), diff = Math.abs(a - raw) * (0.8 + d0 / 60);
      if (diff < bd) { bd = diff; best = { a: Math.max(-1.35, Math.min(1.35, a)), e }; }
    }
    return best;
  }
  fireArrow(power) {
    const full = power >= 1; this.updateAim(0, true); const a = this.aimA;
    const ox = this.x + this.facing * Math.cos(a) * 0.75, oy = this.y + 1.35 + Math.sin(a) * 0.75, sp = 24 + power * 12;
    const dmg = full ? 26 : Math.round(8 + power * 9);
    const ar = spawnPlayerArrow(ox, oy, Math.cos(a) * sp * this.facing, Math.sin(a) * sp, dmg, full); if (full && this.relics.has('brasa')) { ar.fire = true; ar.dmg = Math.round(ar.dmg * 1.3); }
    SFX.bow(); SFX.arrow(); if (full) { SFX.special(); glowFlash(ox, oy, 2.5, '#ffe080', 0.2); shake(0.12); }
    this.bowCd = 0.14; this.vx -= this.facing * (full ? 3 : 1);
  }
  startSpecial() {
    if (this.weapon === 'arco') {
      const cost = this.relics.has('trovao') ? 33 : 50;
      if (this.energy < cost) { popText(this.x, this.y + 2.2, 'SEM ENERGIA', 'block'); return; }
      this.energy -= cost; this.setState('volley'); this.inv = Math.max(this.inv, 0.4); SFX.special(); ringFX(this.x, this.y + 1.2, 5, '#ffe080', 0.35);
      this.updateAim(0, true); const a0 = this.mouseAim ? this.aimA : 0;
      for (let i = 0; i < 7; i++) { const a = a0 - 0.39 + i * 0.13; spawnPlayerArrow(this.x + this.facing * 0.6, this.y + 1.35, Math.cos(a) * 30 * this.facing, Math.sin(a) * 30, 18, true); }
      return;
    }
    const cost = this.relics.has('trovao') ? 33 : 50;
    if (this.energy < cost) { popText(this.x, this.y + 2.2, 'SEM ENERGIA', 'block'); return; }
    this.energy -= cost; this.setState('special'); this.atkT = 0; this.spinHits = 0; this.daggersDone = false; this.inv = Math.max(this.inv, 0.6);
    if (this.onGround) this.vy = 6; SFX.special(); ringFX(this.x, this.y + 1, 7, '#ff6a3a', 0.4); glowFlash(this.x, this.y + 1, 5, '#ff8a3a', 0.3);
  }
  wallJump(dir) {
    this.vx = -dir * 10.5; this.vy = 14.6; this.facing = -dir; this.wallLock = 0.2; this.flipT = 0.42; this.wallRunAvail = true; this.airJumps = this.relics.has('pena') ? 2 : 1; this.jumpBuf = 0; this.setState('normal'); this.jumpCut = false;
    SFX.jump(); dust(this.x + dir * 0.35, this.y + 0.8, 4, -dir);
  }
  doubleJump(mx) {
    this.airJumps--; this.jumpBuf = 0; this.vy = 15.05; this.jumpCut = true; this.flipT = 0.42; this.setState('normal');
    if (mx) { this.facing = Math.sign(mx); this.vx = Math.sign(mx) * Math.max(Math.abs(this.vx), 7.5); }
    SFX.jump(); noiseS({ dur: 0.22, vol: 0.18, f: 700, f2: 3000, q: 0.9 }); tone({ f: 520, f2: 880, type: 'triangle', dur: 0.1, vol: 0.06 });
    ringFX(this.x, this.y + 0.15, 2.6, '#ffffff', 0.3, 0.6); dust(this.x, this.y, 5, 0, 0.9);
    for (let i = 0; i < 6; i++) { const a = Math.PI + i / 5 * Math.PI; spawnP({ tex: TX.shard, color: '#fff6e0', x: this.x, y: this.y + 0.2, z: 0.9, vx: Math.cos(a) * 6, vy: Math.sin(a) * 4 - 1, drag: 4, size: 0.35, size2: 0.05, life: 0.3, stretch: 0.03 }); }
  }
  hurt(dmg, srcX, o = {}) {
    if (this.dead) return false;
    if (!o.hazard && this.inv > 0) {
      if ((this.state === 'dash' || this.state === 'special') && this.perfectCd <= 0) { this.perfectCd = 0.8; perfectDodge(this); }
      return false;
    }
    if (!o.hazard && this.relics.has('escudo') && (this.shieldT || 0) <= 0) {
      this.shieldT = 8; this.inv = 0.6; SFX.clang(); popText(this.x, this.y + 2.3, 'ESCUDO!', 'block'); ringFX(this.x, this.y + 1, 4, '#ffd070', 0.4); sparks(this.x, this.y + 1.2, Math.sign(this.x - srcX) || 1, 10, '#ffe0a0'); return false;
    }
    if (o.hazard && !o.lethal && this.inv > 0.5 && this.state !== 'dash') dmg = Math.ceil(dmg * 0.5);
    this.hp -= dmg; STATS.dmgTaken += dmg; STATS.combo = 0;
    if (this.relics.has('ampulheta') && this.hp > 0 && this.hp < this.maxHp * 0.3 && G.time - (this.ampT ?? -99) > 30) { this.ampT = G.time; for (const e of ENEMIES) if (!e.dead) e.slowT = 4; popText(this.x, this.y + 2.8, 'TEMPO LENTO!', 'word'); ringFX(this.x, this.y + 1, 10, '#ffd070', 0.5); tone({ f: 800, f2: 200, type: 'sine', dur: 1.2, vol: 0.1, rev: 0.8 }); }
    popText(this.x, this.y + 2.1, '-' + dmg, 'hurt'); SFX.hurt(); shake(0.5); hitstop(0.09); G.hurtV = 1;
    const d = Math.sign(this.x - srcX) || -this.facing;
    inkSplash(this.x, this.y + 1.1, d, 0.8);
    this.inv = this.relics.has('cinza') ? 2.0 : 1.0; this.blinkT = this.inv;
    if (this.hp <= 0 && this.relics.has('fenix') && !this.fenixUsed) {
      this.fenixUsed = true; this.hp = Math.round(this.maxHp * 0.5); this.inv = 2; this.blinkT = 2; slowmo(0.6, 0.3); screenFlash(0.5);
      popText(this.x, this.y + 2.8, 'RENASCER DA FÊNIX!', 'word'); ringFX(this.x, this.y + 1, 8, '#ff8a2a', 0.6); SFX.checkpoint();
      for (let i = 0; i < 24; i++) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: this.x + rand(-0.8, 0.8), y: this.y + rand(0, 2), z: 0.8, vy: rand(2, 6), size: rand(0.5, 1), size2: 0.1, life: 0.8, wob: 1 });
      return true;
    }
    if (this.hp <= 0) { this.hp = 0; this.die(); return true; }
    if (!o.hazard) { this.setState('hurt'); this.vx = d * 8; this.vy = 7; }
    return true;
  }
  die() { this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = -this.facing * 5; this.vy = 8; slowmo(0.9, 0.25); SFX.enemyDie(); STATS.deaths++; }
  update(dt) {
    const I = this.ctrl ? Input : NOINPUT;
    this.st += dt; this.coyote -= dt; this.jumpBuf -= dt; this.dashCd -= dt; this.inv -= dt; this.blinkT -= dt; this.comboT -= dt;
    if (this.relics.has('relogio') && !this.dead) this.energy = Math.min(100, this.energy + dt * 2.5);
    this.wallLock -= dt; this.dropT -= dt; this.landT -= dt; this.flipT -= dt; this.perfectCd -= dt; this.shieldT = (this.shieldT || 0) - dt; this.bowCd = (this.bowCd || 0) - dt;
    if (this.dead) {
      this.deadT += dt; this.vy = Math.max(this.vy - 40 * dt, -20); this.vx = damp(this.vx, 0, 3, dt); moveBody(this, dt);
      this.animate(dt); return;
    }
    if (I.jumpP) this.jumpBuf = 0.13;
    const mx = I.mx; const st = this.state;
    let grav = true;
    if (st === 'normal') {
      if (mx && this.wallLock <= 0) this.facing = Math.sign(mx);
      const ice = this.onGround && this.ground && this.ground.ice;
      const max = ice ? 10 : 8.6, acc = this.onGround ? (ice ? 22 : 95) : 60;
      if (this.wallLock <= 0) { if (mx) this.vx = approach(this.vx, mx * max, acc * dt); else this.vx = approach(this.vx, 0, (this.onGround ? (ice ? 5 : 80) : 18) * dt); }
      if (ice && Math.abs(this.vx) > 4 && Math.random() < dt * 12) spawnP({ tex: TX.dot, color: '#e8f8ff', add: true, x: this.x, y: this.y + 0.05, z: 0.8, vx: -this.vx * 0.2, vy: rand(0.5, 2), grav: 8, size: 0.1, size2: 0.03, life: 0.4 });
      // tirolesa: agarra a corda no ar
      this.zipCd = (this.zipCd || 0) - dt;
      if (!this.onGround && this.vy < 4 && this.zipCd <= 0 && ZIPS.length) for (const z of ZIPS) {
        const hx = this.x, hy = this.y + 1.95, dx = z.x1 - z.x0, dy = z.y1 - z.y0, L2 = dx * dx + dy * dy;
        const t = clamp(((hx - z.x0) * dx + (hy - z.y0) * dy) / L2, 0, 1); const px = z.x0 + dx * t, py = z.y0 + dy * t;
        if (t < 0.96 && Math.hypot(hx - px, hy - py) < 0.6) { this.setState('zip'); this.zip = z; this.zipT = t; this.zipSp = Math.max(6, Math.abs(this.vx)); SFX.wall(); noiseS({ dur: 0.2, vol: 0.12, type: 'highpass', f: 2500 }); break; }
      }
      if (I.down && this.jumpBuf > 0 && this.onGround && this.ground && this.ground.oneway) { this.dropT = 0.25; this.jumpBuf = 0; this.onGround = false; this.y -= 0.05; }
      if (this.jumpBuf > 0 && (this.onGround || this.coyote > 0)) {
        this.vy = 15.2; this.jumpBuf = 0; this.coyote = 0; this.jumpCut = false; this.onGround = false; SFX.jump(); dust(this.x, this.y, 3);
      }
      if (!this.onGround && mx && this.vy < 7 && this.tryClimb(mx)) return;
      if (!this.onGround) {
        const wall = mx ? wallAt(this, mx) : null;
        if (wall && this.wallRunAvail && this.vy > -11 && this.st > 0.05) { this.setState('wallrun'); this.wallDir = mx; this.wallT = 0.52; this.vy = Math.max(this.vy, 9.6); this.wallRunAvail = false; SFX.wall(); }
        else if (this.jumpBuf > 0) { const wl = wallAt(this, -1) ? -1 : wallAt(this, 1) ? 1 : 0; if (wl) this.wallJump(wl); else if (this.airJumps > 0) this.doubleJump(mx); }
      }
      if (!I.jumpHeld && this.vy > 0 && !this.jumpCut && this.flipT <= 0) { this.vy *= 0.5; this.jumpCut = true; }
      if (I.dashP && this.dashCd <= 0 && (this.onGround || this.airDash)) this.startDash(mx);
      else if (I.atkP) { if (this.weapon === 'arco') this.startBow(); else this.startAttack(this.comboT > 0 ? (this.atkIdx + 1) % 3 : 0); }
      else if (I.swapP) this.swapWeapon();
      else if (I.kickP) this.startKick();
      else if (I.specP) this.startSpecial();
    } else if (st === 'climb') {
      grav = false; this.climbT += dt; const k = Math.min(1, this.climbT / CLIMB_DUR), L = this.ledge, d = this.facing;
      const [ox, oy] = climbPath(k); this.x = L.face + d * ox; this.y = L.ty + oy; this.vx = this.vy = 0;
      if (!L.dust && k > 0.62) { L.dust = true; dust(L.face + d * 0.2, L.ty, 3, d, 0.6); SFX.step(); }
      if (k >= 1) { this.setState('normal'); this.onGround = true; this.ground = L.s; this.y = L.ty; this.x = L.face + d * 0.55; this.wallRunAvail = true; this.airJumps = this.relics.has('pena') ? 2 : 1; this.airDash = true; }
    } else if (st === 'wallrun') {
      if (this.vy < 9 && this.tryClimb(this.wallDir)) return;
      this.facing = this.wallDir; grav = false;
      const still = wallAt(this, this.wallDir);
      this.wallT -= dt;
      if (!still) { this.setState('normal'); this.vy = Math.max(this.vy, 7.5); this.vx = this.wallDir * 5; this.flipT = 0.0; }
      else {
        if (this.wallT > 0 && mx !== -this.wallDir) { this.vy = 9.6 - (0.52 - this.wallT) * 5; if (Math.random() < dt * 14) { SFX.step(); dust(this.x + this.wallDir * 0.3, this.y + 0.2, 1, -this.wallDir, 0.6); } }
        else { this.vy = Math.max(this.vy - 45 * dt, -2.6); }
        this.vx = this.wallDir * 1.5;
        if (this.jumpBuf > 0) this.wallJump(this.wallDir);
        else if (mx === -this.wallDir && this.wallT < 0.4) { this.setState('normal'); this.vx = -this.wallDir * 3; }
        else if (I.dashP && this.dashCd <= 0) { this.startDash(-this.wallDir); }
      }
      if (this.state === 'wallrun' && this.onGround) this.setState('normal');
    } else if (st === 'dash') {
      grav = false; this.dashT -= dt; this.vx = this.dashDir * 21; this.vy = 0;
      this.streakT -= dt; if (this.streakT <= 0) { this.streakT = 0.035; dashStreak(this.x, this.y, this.dashDir); if (this.onGround) dust(this.x, this.y, 1, this.dashDir, 0.7); }
      if (this.relics.has('vento') && !this.windDone && this.dashT < 0.12) { this.windDone = true; spawnWind(this.x - this.dashDir * 1.5, this.y, this.dashDir); }
      if (this.jumpBuf > 0 && !this.onGround && this.airJumps > 0 && this.dashT < 0.14) { this.doubleJump(this.dashDir); }
      else if (this.jumpBuf > 0 && this.onGround) { this.setState('normal'); this.vy = 15.2; this.vx = this.dashDir * 11; this.jumpBuf = 0; this.jumpCut = false; this.onGround = false; SFX.jump(); }
      else if (this.dashT <= 0) { this.setState('normal'); this.vx = this.dashDir * 8.6; }
      else if (I.atkP && this.dashT < 0.12) { this.vx = this.dashDir * 8; this.startAttack(2); }
    } else if (st === 'attack') {
      const A = this.atk; this.atkT += dt; const k = this.atkT / A.dur;
      if (this.onGround) { if (k > A.w * 0.8 && k < A.s) this.vx = this.facing * A.lunge; else this.vx = approach(this.vx, 0, 45 * dt); }
      else { this.vx = approach(this.vx, mx * 6, 30 * dt); if (this.vy < -5) this.vy = -5; }
      if (k >= A.hit0 && !this.hitOn) { this.hitOn = true; this.swingId++; SFX.swing(A.pitch); slashArc(A.arc, this, this.facing, 1.05, A.heavy ? '#ff3a2a' : '#e8302a', A.heavy ? '#fff7a0' : '#fff2d8', A.heavy ? 1.08 : 1); }
      if (k >= A.hit0 && k <= A.hit1) playerHit(this, this.hitRect(A.box), A.dmg, { knock: A.knock, stop: A.stop, heavy: A.heavy });
      if (I.atkP && k > 0.25) this.atkQueued = true;
      if (I.dashP && k > 0.45 && this.dashCd <= 0 && (this.onGround || this.airDash)) { this.startDash(mx); }
      else if (I.jumpP && this.onGround && k > 0.55) { this.setState('normal'); this.jumpBuf = 0.13; }
      else if (I.jumpP && !this.onGround && this.airJumps > 0 && k > 0.45) this.doubleJump(mx);
      else if (k >= 1) {
        if (this.atkQueued && this.atkIdx < 2 && this.onGround) this.startAttack(this.atkIdx + 1);
        else if (this.atkQueued && this.atkIdx === 3 && !this.onGround) this.startAttack(3);
        else { this.setState('normal'); this.comboT = 0.32; }
      }
    } else if (st === 'kick') {
      this.atkT += dt; const k = this.atkT / 0.42;
      if (this.onGround) this.vx = k > 0.3 && k < 0.55 ? this.facing * 3 : approach(this.vx, 0, 40 * dt);
      if (k >= 0.34 && !this.hitOn) { this.hitOn = true; this.swingId++; SFX.swing(0.7); slashArc('kick', this, this.facing, 0.8, '#ffffff', '#ffe8a0', 1, 0.9); }
      if (k >= 0.34 && k <= 0.6) playerHit(this, this.hitRect([0.1, 1.8, 0.2, 1.6]), 7, { kick: true, knock: 17, stop: 0.07 });
      if (k >= 1) this.setState('normal');
    } else if (st === 'special') {
      this.atkT += dt; const k = this.atkT / 0.62; this.vx = approach(this.vx, mx * 4, 30 * dt); if (this.vy < -3) this.vy = -3;
      const hits = [0.18, 0.46];
      if (this.spinHits < 2 && k >= hits[this.spinHits]) { this.spinHits++; this.swingId++; SFX.swing(0.9 + this.spinHits * 0.2); slashArc('spin', this, this.spinHits % 2 ? 1 : -1, 1.0, '#ff3a2a', '#ffe070', 1.05); }
      if (k >= 0.18 && k <= 0.62) playerHit(this, { x0: this.x - 3, x1: this.x + 3, y0: this.y - 0.6, y1: this.y + 2.8 }, 16, { knock: 7, stop: 0.06, radial: true });
      if (this.relics.has('chamas') && !this.daggersDone && k > 0.3) {
        this.daggersDone = true;
        for (let i = 0; i < 5; i++) { const a = -0.35 + i * 0.22; spawnDagger(this.x + this.facing * 0.5, this.y + 1.2, Math.cos(a) * 19 * this.facing, Math.sin(a) * 19); }
      }
      if (k >= 1) this.setState('normal');
    } else if (st === 'bow') {
      this.drawT += dt; const pw = Math.min(1, this.drawT / 0.75);
      if (mx && !mouseAiming()) this.facing = Math.sign(mx);
      this.updateAim(dt);
      this.vx = approach(this.vx, mx * (this.onGround ? 3 : 6), (this.onGround ? 60 : 30) * dt);
      if (!this.onGround && this.vy < -4) this.vy = -4;
      if (pw >= 1 && !this.fullPing) { this.fullPing = true; tone({ f: 1318, type: 'sine', dur: 0.18, vol: 0.1 }); glowFlash(this.x + this.facing * 0.8, this.y + 1.35, 1.6, '#ffe080', 0.15); }
      if (pw >= 1 && Math.random() < dt * 20) spawnP({ tex: TX.star, color: '#ffe080', add: true, x: this.x + this.facing * Math.cos(this.aimA || 0) * rand(0.6, 1.2), y: this.y + 1.35 + Math.sin(this.aimA || 0) * rand(0.6, 1.2) + rand(-0.1, 0.1), z: 1, size: 0.2, size2: 0.02, life: 0.25 });
      if (this.jumpBuf > 0 && (this.onGround || this.coyote > 0)) { this.vy = 15.2; this.jumpBuf = 0; this.coyote = 0; this.onGround = false; this.jumpCut = true; SFX.jump(); }
      if (I.dashP && this.dashCd <= 0 && (this.onGround || this.airDash)) this.startDash(mx);
      else if (!I.atkHeld && this.drawT >= 0.1) { this.fireArrow(pw); this.setState('bowRec'); }
    } else if (st === 'bowRec') {
      this.vx = approach(this.vx, mx * 4, 40 * dt); this.updateAim(dt);
      if (I.atkP && this.st > 0.08) { this.bowCd = 0; this.startBow(); } else if (this.st > 0.2) this.setState('normal');
    } else if (st === 'volley') {
      this.vx = approach(this.vx, 0, 30 * dt); if (!this.onGround && this.vy < -3) this.vy = -3; if (this.st > 0.35) this.setState('normal');
    } else if (st === 'zip') {
      grav = false; const z = this.zip, L = Math.hypot(z.x1 - z.x0, z.y1 - z.y0), dir = Math.sign(z.x1 - z.x0) || 1;
      this.zipSp = Math.min(17, this.zipSp + 13 * dt); this.zipT += this.zipSp * dt / L; this.facing = dir;
      const t = Math.min(1, this.zipT); const px = lerp(z.x0, z.x1, t), py = lerp(z.y0, z.y1, t);
      this.vx = (z.x1 - z.x0) / L * this.zipSp; this.vy = (z.y1 - z.y0) / L * this.zipSp;
      this.x = px; this.y = py - 1.95; z.handle.position.set(px, py, 0.35);
      if (Math.random() < dt * 30) spawnP({ tex: TX.dot, color: '#ffe080', add: true, x: px, y: py, z: 0.5, vx: -this.vx * 0.3 + rand(-1, 1), vy: rand(-1, 2), grav: 14, size: 0.08, size2: 0.02, life: 0.35, stretch: 0.05 });
      if (I.jumpP || this.zipT >= 1) {
        this.setState('normal'); this.zipCd = 0.35; this.vy = I.jumpP ? 13 : 3; this.vx = dir * this.zipSp * 0.75; this.wallLock = 0.15; this.jumpCut = true;
        if (I.jumpP) { this.flipT = 0.42; SFX.jump(); } this.airJumps = this.relics.has('pena') ? 2 : 1; this.airDash = true;
        z.resetT = 1.2;
      }
      this.animate(dt); return;
    } else if (st === 'hurt') {
      this.vx = approach(this.vx, 0, 18 * dt); if (this.st > 0.32) this.setState('normal');
    }
    if (grav) { const g = (this.vy > 0 && I.jumpHeld && this.state === 'normal') ? 38 : 52; this.vy = Math.max(this.vy - g * dt, -24); }
    this.gliding = false;
    if (this.relics.has('manto') && this.state === 'normal' && !this.onGround && I.jumpHeld && this.vy < -2.5 && this.flipT <= 0) { this.vy = Math.max(this.vy, -2.5); this.gliding = true; if (Math.random() < dt * 10) spawnP({ tex: TX.streak, color: '#e0f8ff', add: true, x: this.x - this.facing * 0.6, y: this.y + 1.6, z: 0.5, vx: -this.facing * 3, size: 0.15, size2: 0.05, sx: -this.facing * 4, life: 0.3 }); }
    const wasG = this.onGround, vyBefore = this.vy;
    const ev = this.state === 'dash' ? 0 : (this.extVx || 0); this.vx += ev;
    moveBody(this, dt);
    if (ev) { if (this.hitWall) this.vx = 0; else this.vx -= ev; }
    if (this.onGround) {
      this.coyote = 0.1; this.airDash = true; this.wallRunAvail = true; this.airAtks = 0; this.airTime = 0; this.airJumps = this.relics.has('pena') ? 2 : 1;
      if (!wasG) { this.landT = vyBefore < -14 ? 0.16 : 0.08; SFX.land(); dust(this.x, this.y, vyBefore < -14 ? 6 : 3); if (vyBefore < -18) shake(0.12); }
      const s = this.ground;
      if (s && !s.crumble && !s.temp) this.lastSafe = { x: clamp(this.x, s.x0 + 0.7, s.x1 - 0.7), y: s.y1 };
      if (s && s.crumble && s.crumble.state === 'idle') { s.crumble.state = 'shake'; s.crumble.t = 0; }
      if (Math.abs(this.vx) > 3 && this.state === 'normal') { const prev = Math.floor(this.runPh / Math.PI); this.runPh += dt * Math.abs(this.vx) * 1.5; if (Math.floor(this.runPh / Math.PI) !== prev) { SFX.step(); if (Math.random() < 0.5) dust(this.x - this.facing * 0.2, this.y, 1, this.facing, 0.6); } }
    } else this.airTime += dt;
    // perigos
    const br = bodyRect(this); br.x0 += 0.12; br.x1 -= 0.12; br.y1 -= 0.4;
    for (const hz of hazards) if (hz.active !== false && rectHit(br, hz) && !(hz.kind === 'fire' && this.relics.has('obsidiana'))) { if (hz.noRespawn) this.hurt(hz.dmg, hz.cx !== undefined ? hz.cx : this.x - this.facing); else this.hazardHit(hz); break; }
    if (this.y < -11) this.hazardHit({ dmg: 20, kind: 'pit' });
    this.animate(dt);
  }
  tryClimb(dir) {
    const L = ledgeAt(this, dir); if (!L) return false;
    this.ledge = { s: L.s, tx: L.tx, ty: L.ty, face: L.face };
    this.facing = dir; this.sx = dir; this.climbT = 0; this.flipT = 0; this.setState('climb'); this.vx = this.vy = 0; SFX.step(); dust(L.face, L.ty, 2, -dir, 0.5);
    this.rig.tilt.rotation.z = 0; this.grabSwing = Math.min(1, Math.abs(this.vy) / 10 + 0.5);
    return true;
  }
  hazardHit(hz) {
    const lethal = hz.kind === 'water' || hz.kind === 'spike' || hz.kind === 'pit' || hz.lethal;
    const alive = this.hurt(lethal ? Math.max(1, this.hp) : hz.dmg, this.x, { hazard: true, lethal }) !== false && !this.dead;
    if (lethal && this.dead) { this.vx = 0; this.vy = Math.min(this.vy, 0); }
    if (hz.kind === 'water') { for (let i = 0; i < 10; i++) spawnP({ tex: TX.dot, color: '#e0b0ff', add: true, x: this.x, y: -1.9, z: 1, vx: rand(-4, 4), vy: rand(3, 9), grav: 20, size: rand(0.15, 0.3), size2: 0.05, life: 0.6 }); }
    if (!this.dead || alive) { respawnAtSafe(this); }
  }
  animate(dt) {
    const rig = this.rig; const P = basePose(); let rate = 20; const st = this.state;
    if (this.state !== 'dead') rig.tilt.position.y = 0.95;
    if (st !== 'dead') { let z = rig.tilt.rotation.z; z = ((z + Math.PI) % TAU + TAU) % TAU - Math.PI; rig.tilt.rotation.z = damp(z, 0, 14, dt); }
    let ry = Math.PI / 2 - 0.42;
    if (st === 'dead') {
      const k = this.onGround ? 1 : 0.6;
      Object.assign(P, { hy: 0, spine: [0.08, 0, 0.05], neck: [0.25, 0.35, 0], shL: [-0.25, 0, 0.55], elL: -0.35, shR: [0.35, 0, -0.5], elR: -0.25, hipL: [-0.08, 0, 0.1], knL: 0.12, hipR: [-0.55, 0, -0.06], knR: 1.0 });
      rate = 9; rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.52 * k, 7, dt); rig.tilt.position.y = damp(rig.tilt.position.y, this.onGround ? 0.2 : 0.6, 7, dt);
    }
    else if (st === 'dash') { Poses.dash(P); rate = 30; if (!this.onGround) { rig.tilt.rotation.z = -0.45; P.hy = 0; } }
    else if (st === 'zip') { Object.assign(P, { shL: [-2.95, 0, 0.25], elL: -0.15, shR: [-2.95, 0, -0.25], elR: -0.15, hipL: [-0.5 + Math.sin(G.time * 8) * 0.15, 0, 0.1], knL: 0.8, hipR: [-0.2, 0, -0.1], knR: 0.5, spine: [-0.1, 0, 0] }); rate = 25; }
    else if (st === 'climb') {
      const k = Math.min(1, this.climbT / CLIMB_DUR); climbPose(P, k);
      const sw = (this.grabSwing || 0) * Math.exp(-this.climbT * 9) * Math.sin(this.climbT * 26); P.hipL[0] += sw * 0.5; P.hipR[0] += sw * 0.5; P.spine[0] += sw * 0.12;
      rate = 42;
    }
    else if (st === 'wallrun') {
      const running = this.wallT > 0; this.wallPh = (this.wallPh || 0) + dt * (running ? 17 : 0);
      const ph = this.wallPh, s1 = Math.sin(ph), c1 = Math.cos(ph);
      if (running) {
        Object.assign(P, { hy: -0.06, spine: [0.32, 0, 0], neck: [-0.45, 0, 0],
          hipL: [-1.15 + s1 * 0.6, 0, 0.06], knL: 1.25 - c1 * 0.55, hipR: [-1.15 - s1 * 0.6, 0, -0.06], knR: 1.25 + c1 * 0.55,
          shL: [-0.5 - s1 * 0.95, 0, 0.25], elL: -1.35, shR: [-0.5 + s1 * 0.95, 0, -0.25], elR: -1.35 });
        if ((this._ws || 0) * s1 < 0) { dust(this.x + this.wallDir * 0.35, this.y + 0.3, 1, -this.wallDir, 0.5); SFX.step(); } this._ws = s1;
        rate = 34; rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0.42, 16, dt);
      } else {
        Object.assign(P, { hy: -0.1, spine: [0.2, 0.25, 0], neck: [-0.15, 0.3, 0], hipL: [-0.95, 0, 0.1], knL: 1.5, hipR: [-0.3, 0, -0.1], knR: 0.7,
          shL: [-2.3, 0, 0.35], elL: -0.35, shR: [-0.2, 0, -0.5], elR: -0.5 });
        rate = 18; rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0.12, 10, dt);
        if (Math.random() < dt * 20) dust(this.x + this.wallDir * 0.35, this.y + 0.9, 1, -this.wallDir, 0.4);
      }
    }
    else if (st === 'attack') { if (this.onGround) Poses.idle(P, G.time); else Poses.fall(P, G.time); attackPose(P, this.atk.key, this.atkT / this.atk.dur, this.atk.w, this.atk.s); rate = 38; }
    else if (st === 'kick') { Poses.idle(P, G.time); attackPose(P, 'kick', this.atkT / 0.42, 0.32, 0.55); rate = 38; }
    else if (st === 'bow' || st === 'bowRec' || st === 'volley') {
      if (this.onGround) Poses.idle(P, G.time, 0); else Poses.fall(P, G.time);
      const dr = st === 'bow' ? Math.min(1, this.drawT / 0.75) : st === 'volley' ? 1 : Math.max(0, 1 - this.st * 6);
      const am = (this.aimA || 0) * AIMK; Object.assign(P, { shL: [-1.52 - am, 0.1, 0.05], elL: -0.05, shR: [-1.45 - am, 0, -0.35 - dr * 0.1], elR: -(0.5 + dr * 1.9), spine: [0.05 - am * 0.15, -0.45, 0], neck: [-am * 0.35, 0.4, 0] });
      if (this.onGround) Object.assign(P, { hipL: [-0.45, 0, 0.12], knL: 0.35, hipR: [0.35, 0, -0.08], knR: 0.15, hy: -0.06 });
      rate = 30;
    }
    else if (st === 'special') { Poses.idle(P, G.time); attackPose(P, 'spin', this.atkT / 0.62, 0.15, 0.4); rate = 30; ry += sstep(0.1, 0.85, this.atkT / 0.62) * TAU * 2; }
    else if (st === 'hurt') { Poses.hurt(P); rate = 25; }
    else {
      if (this.onGround) {
        const sp = Math.abs(this.vx);
        if (sp > 0.6) { Poses.run(P, this.runPh, clamp(sp / 8.6, 0.3, 1)); rate = 22; } else Poses.idle(P, G.time);
        if (this.landT > 0) { P.hy -= 0.25; P.knL += 0.6; P.knR += 0.6; P.hipL[0] -= 0.5; P.hipR[0] -= 0.3; P.spine[0] += 0.3; }
      } else if (this.flipT > 0) { Poses.tuck(P); rate = 30; const fk = 1 - this.flipT / 0.42; rig.tilt.rotation.z = -TAU * (1 - Math.pow(1 - fk, 2)); }
      else if (this.gliding) { Poses.fall(P, G.time); Object.assign(P, { shL: [-1.3, 0, 1.5], elL: 0, shR: [-1.3, 0, -1.5], elR: -0.2, spine: [0.35, 0, 0] }); }
      else if (this.vy > 1.5) Poses.jump(P); else Poses.fall(P, G.time);
    }
    if (st !== 'special') rig.body.rotation.y = damp(rig.body.rotation.y % TAU, ry, 25, dt); else rig.body.rotation.y = ry;
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    this.sx = damp(this.sx, this.facing, 28, dt);
    const sq = this.landT > 0 ? 0.88 : (!this.onGround && Math.abs(this.vy) > 10 ? 1.06 : 1);
    rig.root.scale.set(this.sx * (2 - sq), sq, 1);
    { const tOff = st === 'wallrun' ? this.wallDir * (this.wallT > 0 ? 0.34 : 0.12) : 0; this.visOff = damp(this.visOff || 0, tOff, 22, dt); }
    rig.root.position.set(this.x - this.visOff, this.y, 0);
    rig.root.visible = !(this.blinkT > 0 && Math.floor(this.blinkT * 22) % 2 === 0);
    { const bowOn = this.weapon === 'arco', hideW = st === 'climb'; rig.sword.visible = !bowOn && !hideW; rig.bow.visible = bowOn && !hideW;
      if (bowOn) { const dr = this.state === 'bow' ? Math.min(1, this.drawT / 0.75) : this.state === 'volley' ? 1 : 0; const pull = 0.02 + dr * 0.42;
        const [s1, s2] = rig.bowStr; const setS = (m, a2, b2) => { _v1.set(b2[0] - a2[0], b2[1] - a2[1], b2[2] - a2[2]); const L = _v1.length(); m.position.set((a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2, (a2[2] + b2[2]) / 2); m.quaternion.setFromUnitVectors(_up, _v1.normalize()); m.scale.set(0.008, L, 0.008); };
        setS(s1, [0, 0, 0.46], [0, pull, 0]); setS(s2, [0, 0, -0.46], [0, pull, 0]);
        rig.nock.visible = this.state === 'bow' || this.state === 'volley'; rig.nock.position.set(0, pull - 0.45, 0);
        const aiming = this.state === 'bow' || this.state === 'bowRec' || this.state === 'volley'; rig.bow.rotation.x = damp(rig.bow.rotation.x, aiming ? 0 : Math.PI / 2, 18, dt); } }
    groundFeet(rig, this, dt);
    if (this.scarf) {
      rig.hips.localToWorld(_v2.set(0, 0.04, -0.17));
      this.scarf.update(_v2, dt, -this.vx * 30 - this.facing * 22, -this.vy * 6 + 4, G.time);
      rig.head.localToWorld(_v2.set(0, 0.06, -0.15));
      this.band.update(_v2, dt, -this.vx * 30 - this.facing * 18, -this.vy * 6 + 3, G.time);
      this.scarf.mesh.visible = this.band.mesh.visible = rig.root.visible;
    }
  }
}
function spawnPlayerArrow(x, y, vx, vy, dmg, pierce) {
  const m = arrowMesh(pierce ? '#d8a030' : '#8a5a2a');
  if (pierce) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: '#ffe080', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(1.2, 0.6, 1); gl.position.x = 0.4; gl.layers.set(LAYER_FX); m.add(gl); }
  m.scale.setScalar(pierce ? 1.3 : 1.05);
  const ar = { kind: 'parrow', x, y, vx, vy, w: 0.6, h: 0.25, life: 1.8, m, dmg, pierce, hit: new Set(), friendly: true, update: updPlayerArrow }; PROJ.push(ar); return ar;
}
// alvos que reagem a flechas (cordas, cristais, piras…) e fontes de fogo que acendem flechas
const ARROW_TARGETS = [], FIRE_ZONES = [];
function updPlayerArrow(p, dt) {
  p.vy -= (p.pierce ? 1.5 : 5) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  if (!p.fire) for (const f of FIRE_ZONES) if (f.on !== false && Math.hypot(p.x - f.x, p.y - f.y) < f.r) { p.fire = true; p.dmg = Math.round(p.dmg * 1.3); SFX.fire(); popText(p.x, p.y + 0.6, 'FLECHA DE FOGO!', 'word'); }
  if (p.fire) { spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: p.x - Math.sign(p.vx) * 0.3, y: p.y, z: 0.45, vx: -p.vx * 0.05, vy: rand(0.5, 2), size: rand(0.35, 0.6), size2: 0.05, life: 0.3 }); }
  for (const t of ARROW_TARGETS) if (t.alive !== false && Math.hypot(p.x - t.x, p.y - t.y) < t.r) {
    if (t.needFire && !p.fire) { sparks(p.x, p.y, -Math.sign(p.vx), 5, '#f4ecd8'); SFX.wall(); popText(t.x, t.y + 1, 'PRECISA DE FOGO', 'block'); return false; }
    SFX.hit(true); sparks(p.x, p.y, -Math.sign(p.vx), 8, p.fire ? '#ffb040' : '#ffe080'); t.onHit(p); return false;
  }
  p.m.position.set(p.x, p.y, 0.4); p.m.rotation.z = Math.atan2(p.vy, p.vx);
  if (Math.random() < (p.pierce ? 1 : 0.4)) spawnP({ tex: TX.streak, color: p.pierce ? '#ffe080' : '#f4ecd8', add: true, x: p.x - Math.sign(p.vx) * 0.5, y: p.y, z: 0.4, size: p.pierce ? 0.25 : 0.12, size2: 0.02, sx: -Math.sign(p.vx) * 3, rot: Math.atan2(p.vy, p.vx), life: 0.15 });
  if (insideSolid(p.x + Math.sign(p.vx) * 0.4, p.y)) { sparks(p.x, p.y, -Math.sign(p.vx), 4, '#f4ecd8'); SFX.wall(); return false; }
  const rect = { x0: p.x - 0.35, x1: p.x + 0.35, y0: p.y - 0.2, y1: p.y + 0.2 };
  const targets = ENEMIES.filter((e) => !e.dead); if (boss && !boss.dead) targets.push(boss);
  for (const e of targets) {
    if (p.hit.has(e)) continue;
    if (!rectHit(rect, { x0: e.x - e.w / 2, x1: e.x + e.w / 2, y0: e.y, y1: e.y + e.h })) continue;
    p.hit.add(e);
    let d = player.relics.has('rubra') ? Math.round(p.dmg * 1.25) : p.dmg; const crit = Math.random() < 0.12; if (crit) d = Math.round(d * 1.8);
    const r = e.damage(d, Math.sign(p.vx) || 1, { knock: p.pierce ? 6 : 2, pierce: p.pierce, crit, src: player });
    if (r === 'block') { sparks(p.x, p.y, -Math.sign(p.vx), 6, '#bcd6ff'); return false; }
    if (r === true) {
      SFX.hit(p.pierce); hitstop(p.pierce ? 0.05 : 0.025); player.energy = Math.min(100, player.energy + 4);
      STATS.combo++; STATS.comboT = 2.4; STATS.maxCombo = Math.max(STATS.maxCombo, STATS.combo);
      if (player.relics.has('gelo') && !e.isBoss) e.slowT = 2;
      if (player.relics.has('sede') && player.hp < player.maxHp) player.hp = Math.min(player.maxHp, player.hp + 1);
    }
    if (!p.pierce) return false;
  }
  for (const b of breakables) if (!b.dead && rectHit(rect, { x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y, y1: b.y + b.h })) { breakIt(b, Math.sign(p.vx)); if (!p.pierce) return false; }
  return true;
}
function approach(v, t, d) { return v < t ? Math.min(v + d, t) : Math.max(v - d, t); }

// ---------------------------------------------------------------- inimigos
function weaponScimitar(rig, M) {
  const sw = new THREE.Group(); rig.handR.add(sw); sw.rotation.x = -0.6;
  const st = M('#c8ccd8'), gd = M('#a0702a');
  part(sw, GEO.cyl6, M('#2a1a10'), [0, -0.02, 0], [0.024, 0.16, 0.024]); part(sw, GEO.box, gd, [0, -0.11, 0], [0.18, 0.035, 0.06]);
  part(sw, GEO.box, st, [0, -0.45, 0], [0.1, 0.6, 0.025]); part(sw, GEO.box, st, [0.035, -0.86, 0], [0.12, 0.3, 0.025], [0, 0, 0.35]);
  return sw;
}
function buildGrunt() {
  const rig = buildHumanoid({ skin: '#b0785a', top: '#3a2a40', pants: '#4a3a4a', boots: '#22161c', cloth: '#9a1c24', wrap: '#5a4a48', bulk: 1.12 });
  const M = rig.M; const metal = M('#7a7488'), bone = M('#ece2d0');
  part(rig.head, GEO.sph, metal, [0, 0.06, -0.01], [0.158, 0.13, 0.16]);
  part(rig.head, GEO.box, metal, [0, 0.0, 0.14], [0.04, 0.14, 0.03]);
  for (const s of [-1, 1]) { part(rig.head, GEO.cone, bone, [s * 0.16, 0.16, 0], [0.045, 0.24, 0.045], [0, 0, -s * 0.9]); part(rig.head, GEO.cone, bone, [s * 0.26, 0.27, 0], [0.03, 0.12, 0.03], [0, 0, -s * 0.2]); }
  part(rig.hips, GEO.box, M('#9a1c24'), [0, -0.22, 0.13], [0.2, 0.36, 0.03]);
  for (const sh of [rig.shL, rig.shR]) part(sh, GEO.sph, metal, [0, 0.03, 0], [0.11, 0.08, 0.11]);
  part(rig.spine, GEO.box, M('#5a4a5a'), [0, 0.3, 0.12], [0.24, 0.26, 0.04]);
  rig.weapon = weaponScimitar(rig, M);
  return rig;
}
function buildArcher() {
  const rig = buildHumanoid({ skin: '#a87458', top: '#3e4630', pants: '#3a3428', boots: '#22180e', cloth: '#7a2a1e', wrap: '#6a5a40', bulk: 0.98 });
  const M = rig.M; const cloak = M('#4a5236');
  part(rig.head, GEO.cone, cloak, [0, 0.1, -0.02], [0.19, 0.42, 0.19]);
  part(rig.head, GEO.box, M('#1a1a1a'), [0, -0.03, 0.13], [0.2, 0.07, 0.03]);
  part(rig.spine, GEO.cone, cloak, [0, 0.05, -0.12], [0.28, 0.85, 0.12], [0.15, 0, 0]);
  part(rig.spine, GEO.cyl6, M('#5a3a1e'), [0.08, 0.28, -0.17], [0.07, 0.5, 0.07], [0.3, 0, -0.3]);
  const bow = new THREE.Group(); rig.handL.add(bow); bow.rotation.set(0, Math.PI / 2, 0);
  part(bow, new THREE.TorusGeometry(0.5, 0.025, 5, 18, Math.PI * 0.9), M('#6a3a1a'), [0, 0, 0], null, [0, 0, Math.PI / 2 + Math.PI * 0.05]);
  part(bow, GEO.cyl6, M('#e8e0c8'), [0.0, 0, 0], [0.006, 0.98, 0.006]);
  rig.bow = bow; return rig;
}
function buildBrute() {
  const rig = buildHumanoid({ skin: '#9a5a44', top: '#5a1a1e', pants: '#3a2a30', boots: '#1e1216', cloth: '#d8a030', wrap: '#4a3a3a', bulk: 1.45 });
  const M = rig.M; const metal = M('#6a6474'), dark = M('#2a2230');
  part(rig.head, GEO.sph, metal, [0, 0.05, 0], [0.165, 0.15, 0.17]);
  part(rig.head, GEO.cone, metal, [0, 0.2, 0], [0.06, 0.2, 0.06]);
  for (const sh of [rig.shL, rig.shR]) { part(sh, GEO.sph, metal, [0, 0.04, 0], [0.15, 0.1, 0.15]); part(sh, GEO.cone, M('#ece2d0'), [0, 0.13, 0], [0.04, 0.12, 0.04]); }
  part(rig.spine, GEO.box, dark, [0, 0.3, 0.14], [0.36, 0.3, 0.05]);
  const sh = new THREE.Group(); rig.handL.add(sh); sh.position.set(0, -0.05, 0.12);
  part(sh, GEO.cyl, M('#8a2a22'), [0, 0, 0], [0.42, 0.07, 0.42], [Math.PI / 2, 0, 0]);
  part(sh, new THREE.TorusGeometry(0.42, 0.04, 6, 20), M('#d8a030'), [0, 0, 0.0]);
  part(sh, GEO.cone, metal, [0, 0, 0.08], [0.1, 0.16, 0.1], [Math.PI / 2, 0, 0]);
  rig.shield = sh;
  const mace = new THREE.Group(); rig.handR.add(mace); mace.rotation.x = -0.6;
  part(mace, GEO.cyl6, M('#3a2414'), [0, -0.3, 0], [0.04, 0.75, 0.04]);
  part(mace, GEO.sph, metal, [0, -0.72, 0], [0.16, 0.16, 0.16]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; part(mace, GEO.cone, metal, [Math.cos(a) * 0.17, -0.72, Math.sin(a) * 0.17], [0.04, 0.12, 0.04], [Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57]); }
  rig.weapon = mace; return rig;
}
function buildAssassin() {
  const rig = buildHumanoid({ skin: '#9a6a50', top: '#1c3a3c', pants: '#162a2c', boots: '#0c1414', cloth: '#d8b040', wrap: '#2a4a4a', bulk: 0.95 });
  const M = rig.M; const hood = M('#12282a'), steel = M('#d0f0e8');
  part(rig.head, GEO.sph, hood, [0, 0.03, -0.02], [0.155, 0.165, 0.16]);
  part(rig.head, GEO.cone, hood, [0, 0.06, -0.15], [0.08, 0.22, 0.08], [-1.2, 0, 0]);
  part(rig.head, GEO.box, M('#0a1010'), [0, -0.04, 0.12], [0.2, 0.1, 0.06]);
  for (const sx of [-1, 1]) { const e = part(rig.head, GEO.box, M('#60fff0'), [sx * 0.045, 0.03, 0.15], [0.045, 0.014, 0.01]); e.material.emissive.set('#40ffe0'); }
  part(rig.hips, GEO.box, M('#d8b040'), [0, -0.2, 0.13], [0.12, 0.32, 0.02]);
  for (const hd of [rig.handL, rig.handR]) { const d = new THREE.Group(); hd.add(d); d.rotation.x = -1.2; part(d, GEO.box, steel, [0, -0.25, 0], [0.05, 0.38, 0.02]); part(d, GEO.box, M('#3a2a1a'), [0, -0.03, 0], [0.1, 0.04, 0.04]); }
  return rig;
}
const ETYPES = {
  grunt: { hp: 42, w: 0.8, h: 1.9, speed: 4.1, scale: 1.05, coins: 15, dmg: 14, sight: 12, build: buildGrunt },
  archer: { hp: 28, w: 0.7, h: 1.8, speed: 3.4, scale: 0.98, coins: 12, dmg: 12, sight: 16, build: buildArcher },
  assassin: { hp: 30, w: 0.7, h: 1.75, speed: 5.6, scale: 0.95, coins: 14, dmg: 12, sight: 13, build: buildAssassin },
  brute: { hp: 115, w: 1.15, h: 2.5, speed: 2.7, scale: 1.4, coins: 35, dmg: 22, sight: 12, build: buildBrute, heavy: true },
};
const ENEMIES = [];
const barGeo = new THREE.PlaneGeometry(1, 1);
class Enemy {
  constructor(type, x, y, o = {}) {
    const c = ETYPES[type]; this.type = type; this.cfg = c;
    Object.assign(this, { x, y, vx: 0, vy: 0, w: c.w, h: c.h, facing: o.facing || -1, hp: c.hp, maxHp: c.hp, state: 'patrol', st: 0, cd: rand(0.3, 1), flashT: 0, hbT: 0, stunT: 0, dead: false, deadT: 0, atkHit: false, patrol: o.patrol || [x - 3, x + 3], pdir: -1, waitT: 0, lostT: 0, onGround: false, spawnT: o.spawnFx ? 0.6 : 0, sx: o.facing || -1, lastHit: 0, remove: false, wave: o.wave, telegraph: 0, alerted: false, runPh: rand(0, 6) });
    this.rig = c.build(); this.rig.root.scale.setScalar(c.scale); scene.add(this.rig.root);
    this.bar = new THREE.Group(); const bg = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: '#1a0810', depthTest: false, transparent: true }));
    bg.scale.set(1.2, 0.14, 1); this.barFill = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: '#ff3a3a', depthTest: false, transparent: true }));
    this.barFill.scale.set(1.12, 0.08, 1); this.barFill.position.z = 0.01; this.bar.add(bg, this.barFill); this.bar.renderOrder = 30; bg.renderOrder = 30; this.barFill.renderOrder = 31;
    this.bar.layers.set(LAYER_FX); bg.layers.set(LAYER_FX); this.barFill.layers.set(LAYER_FX); this.bar.visible = false; scene.add(this.bar);
    if (o.spawnFx) { deathInk(x, y, 0.8); SFX.fire(); }
    ENEMIES.push(this);
  }
  setState(s) { this.state = s; this.st = 0; }
  face(dir) { if (dir) this.facing = dir; }
  damage(dmg, dir, o = {}) {
    if (this.dead || this.spawnT > 0) return false;
    if (this.type === 'brute' && !o.kick && !o.pierce && !o.radial && ['patrol', 'chase', 'windup'].includes(this.state) && dir === -this.facing) {
      SFX.clang(); _v2.set(this.x + this.facing * 0.6, this.y + 1.3, 1); sparks(_v2.x, _v2.y, -dir, 10, '#bcd6ff'); popText(this.x, this.y + this.h + 0.4, 'BLOQUEADO', 'block'); hitstop(0.05);
      if (o.src) o.src.vx = -dir * 7; this.lastHit = performance.now(); return 'block';
    }
    let guardBreak = false;
    if (this.type === 'brute' && o.kick && ['patrol', 'chase', 'windup'].includes(this.state)) guardBreak = true;
    if (this.state === 'stun') dmg = Math.round(dmg * 1.3);
    this.hp -= dmg; this.flashT = 0.1; this.hbT = 3; this.alerted = true;
    popText(this.x, this.y + this.h * this.cfg.scale * 0.8 + 0.4, dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.1, this.y + this.h * 0.5, dir, o.heavy ? 1.3 : 0.9);
    SFX.enemyHurt();
    if (this.hp <= 0) { this.die(dir, o); return true; }
    const kb = this.cfg.heavy ? 0.4 : 1;
    if (guardBreak) { this.setState('stun'); this.stunT = 1.7; this.vx = dir * 4; popText(this.x, this.y + this.h + 0.9, 'GUARDA QUEBRADA!', 'word'); SFX.clang(); shake(0.2); }
    else if (o.kick) { this.setState('knock'); this.vx = dir * o.knock * kb; this.vy = 4 + 3 * kb; this.face(-dir); }
    else if (!this.cfg.heavy || o.heavy || this.state === 'stun' || this.state === 'recover') { if (this.state !== 'stun') { this.setState('hurt'); } this.vx = dir * (o.knock || 3) * kb; if (o.heavy) this.vy = 4; }
    return true;
  }
  die(dir, o = {}) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 7; this.vy = 7; this.bar.visible = false;
    dropCoins(this.x, this.y + 1, this.cfg.coins); SFX.enemyDie(); hitstop(0.1); shake(0.25); STATS.kills++;
    if (player && player.relics.has('eco')) { ringFX(this.x, this.y + 1, 4, '#80e8ff', 0.3); for (const e of ENEMIES) if (e !== this && !e.dead && Math.abs(e.x - this.x) < 4 && Math.abs(e.y - this.y) < 3) e.damage(20, Math.sign(e.x - this.x) || 1, { pierce: true }); }
    if (o.word) popText(this.x, this.y + 2.5, o.word, 'word');
    onEnemyKilled(this);
  }
  wallImpact(v) {
    SFX.impact(); shake(0.45); hitstop(0.11); dust(this.x + Math.sign(v) * 0.5, this.y + 1, 7, -Math.sign(v), 1.3);
    popText(this.x, this.y + this.h + 0.7, 'IMPACTO!', 'word'); sparks(this.x + Math.sign(v) * 0.5, this.y + 1.2, -Math.sign(v), 10, '#ffffff');
    this.hp -= 20; popText(this.x, this.y + this.h, 20, 'crit'); this.flashT = 0.12; this.hbT = 3; STATS.impacts++;
    if (this.hp <= 0) { this.die(-Math.sign(v)); return; }
    this.setState('stun'); this.stunT = 1.4; this.vx = -v * 0.15; this.vy = 3;
  }
  hitPlayer(P, rect, dmg) {
    if (this.atkHit) return; const br = bodyRect(P);
    if (rectHit(rect, br)) { this.atkHit = true; P.hurt(dmg, this.x); }
  }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.hbT -= dt; this.cd -= dt; this.stunT -= dt; this.telegraph = 0;
    if (this.dead) {
      this.deadT += dt; this.vy = Math.max(this.vy - 40 * dt, -20); this.vx = damp(this.vx, 0, 2, dt); moveBody(this, dt);
      if (this.deadT > 0.55 && this.rig.root.visible) { this.rig.root.visible = false; deathInk(this.x, this.y + 0.4, this.cfg.scale); }
      if (this.deadT > 1.0) this.remove = true;
      this.animate(dt); return;
    }
    if (this.spawnT > 0) { this.spawnT -= dt; this.animate(dt); return; }
    const dx = P.x - this.x, adx = Math.abs(dx), dy = P.y - this.y, dirP = Math.sign(dx) || 1;
    const sees = !P.dead && adx < this.cfg.sight && Math.abs(dy) < 4.5;
    if (this.type === 'archer') this.aiArcher(dt, P, dx, adx, dy, dirP, sees);
    else if (this.type === 'assassin') this.aiAssassin(dt, P, dx, adx, dy, dirP, sees);
    else this.aiMelee(dt, P, dx, adx, dy, dirP, sees);
    this.vy = Math.max(this.vy - 50 * dt, -24);
    const vxB = this.vx; moveBody(this, dt);
    if (this.state === 'knock' && this.hitWall && Math.abs(vxB) > 7) this.wallImpact(vxB);
    const br = bodyRect(this);
    this.hzT = (this.hzT || 0) - dt;
    for (const hz of hazards) if (hz.active !== false && !hz.playerOnly && rectHit(br, hz)) {
      if (hz.noRespawn) { if (this.hzT <= 0) { this.hzT = 0.8; const d = Math.sign(this.x - (hz.cx !== undefined ? hz.cx : this.x - this.facing)) || 1; if (this.damage(25, d, { knock: 7, pierce: true }) === true && this.dead) STATS.envKills++; } }
      else { this.hp = 0; this.die(this.facing, { word: hz.kind === 'water' ? 'AFOGADO!' : hz.kind === 'lava' ? 'DERRETIDO!' : 'NOS ESPINHOS!' }); STATS.envKills++; }
      break;
    }
    if (this.y < -22 && !this.dead) this.die(1, {});
    this.animate(dt);
  }
  aiMelee(dt, P, dx, adx, dy, dirP, sees) {
    const c = this.cfg, brute = this.type === 'brute';
    switch (this.state) {
      case 'patrol': {
        const tx = this.pdir > 0 ? this.patrol[1] : this.patrol[0];
        if (this.waitT > 0) { this.waitT -= dt; this.vx = approach(this.vx, 0, 20 * dt); }
        else { this.face(this.pdir); this.vx = this.pdir * c.speed * 0.4; if ((this.pdir > 0 && this.x > tx) || (this.pdir < 0 && this.x < tx) || !hasGround(this.x + this.pdir * 0.7, this.y)) { this.pdir *= -1; this.waitT = rand(0.6, 1.4); } }
        if (sees || this.alerted) { this.setState('chase'); this.alerted = true; starText(this.x, this.y + this.h * c.scale + 0.5); }
        break;
      }
      case 'chase': {
        this.face(dirP);
        const reach = brute ? 2.2 : 1.75;
        if (adx > reach - 0.2 && hasGround(this.x + this.facing * 0.8, this.y)) this.vx = approach(this.vx, this.facing * c.speed, 30 * dt); else this.vx = approach(this.vx, 0, 30 * dt);
        if (adx < reach && Math.abs(dy) < 1.8 && this.cd <= 0) { this.setState('windup'); this.vx = 0; _v2.set(0, 0, 0); this.rig.handR.localToWorld(_v2); spawnP({ tex: TX.star, color: '#ffd060', add: true, x: _v2.x, y: _v2.y, z: 1.3, size: 0.4, size2: 1.6, life: 0.3, vr: 4 }); }
        if (!sees) { this.lostT += dt; if (this.lostT > 4) { this.lostT = 0; this.alerted = false; this.setState('patrol'); } } else this.lostT = 0;
        break;
      }
      case 'windup': {
        this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1;
        if (this.st > (brute ? 0.75 : 0.46)) { this.setState('attack'); this.atkHit = false; SFX.swing(brute ? 0.6 : 0.85); slashArc(brute ? 'a3' : 'enemy', this, this.facing, brute ? 1.3 : 1.0, '#ff9a30', '#fff8e0', brute ? 1.15 : 0.95); }
        break;
      }
      case 'attack': {
        if (brute) {
          this.vx = approach(this.vx, 0, 30 * dt);
          if (this.st > 0.12 && this.st < 0.3) { const r = this.facing > 0 ? { x0: this.x, x1: this.x + 2.8 } : { x0: this.x - 2.8, x1: this.x }; this.hitPlayer(P, { ...r, y0: this.y - 0.2, y1: this.y + 2.6 }, c.dmg); }
          if (this.st > 0.14 && !this.slam) { this.slam = true; shake(0.3); SFX.shock(); dust(this.x + this.facing * 2.2, this.y, 6, 0, 1.2); spawnShock(this.x + this.facing * 2.4, this.y, this.facing, 9, 14, 0.9); }
          if (this.st > 0.4) { this.slam = false; this.setState('recover'); }
        } else {
          this.vx = this.st < 0.12 ? this.facing * 7 : approach(this.vx, 0, 40 * dt);
          if (this.st > 0.03 && this.st < 0.2) { const r = this.facing > 0 ? { x0: this.x, x1: this.x + 2.0 } : { x0: this.x - 2.0, x1: this.x }; this.hitPlayer(P, { ...r, y0: this.y + 0.1, y1: this.y + 1.9 }, c.dmg); }
          if (this.st > 0.3) this.setState('recover');
        }
        break;
      }
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > (brute ? 1.0 : 0.55)) { this.setState('chase'); this.cd = rand(0.6, 1.3); } break;
      case 'hurt': this.vx = approach(this.vx, 0, 25 * dt); if (this.st > 0.3) { this.setState('chase'); this.cd = Math.max(this.cd, 0.25); } break;
      case 'knock': if (this.onGround && this.st > 0.12) { this.vx = approach(this.vx, 0, 30 * dt); if (Math.abs(this.vx) < 1) { this.setState('stun'); this.stunT = 0.5; } } break;
      case 'stun': this.vx = approach(this.vx, 0, 20 * dt); if (Math.random() < dt * 5) starText(this.x, this.y + this.h * c.scale + 0.2); if (this.stunT <= 0) this.setState('chase'); break;
    }
  }
  aiAssassin(dt, P, dx, adx, dy, dirP, sees) {
    const c = this.cfg;
    switch (this.state) {
      case 'patrol': {
        const tx = this.pdir > 0 ? this.patrol[1] : this.patrol[0];
        this.face(this.pdir); this.vx = this.pdir * c.speed * 0.35;
        if ((this.pdir > 0 && this.x > tx) || (this.pdir < 0 && this.x < tx) || !hasGround(this.x + this.pdir * 0.7, this.y)) this.pdir *= -1;
        if (sees || this.alerted) { this.setState('chase'); this.alerted = true; starText(this.x, this.y + 2.1); }
        break;
      }
      case 'chase': {
        this.face(dirP);
        let want = 0; if (adx > 4.2) want = 1; else if (adx < 2.2) want = -1;
        const ahead = this.x + this.facing * want * 0.8;
        this.vx = approach(this.vx, want && hasGround(ahead, this.y) ? this.facing * want * c.speed : 0, 40 * dt);
        if (adx < 5.6 && adx > 1.4 && Math.abs(dy) < 1.6 && this.cd <= 0) { this.setState('windup'); this.vx = 0; this.rig.handR.localToWorld(_v2.set(0, 0, 0)); spawnP({ tex: TX.star, color: '#a0fff0', add: true, x: _v2.x, y: _v2.y, z: 1.3, size: 0.4, size2: 1.5, life: 0.25, vr: 5 }); }
        break;
      }
      case 'windup': this.vx = approach(this.vx, 0, 40 * dt); this.telegraph = 1; if (this.st > 0.38) { this.setState('attack'); this.atkHit = false; SFX.dash(); dashStreak(this.x, this.y, this.facing); } break;
      case 'attack': {
        this.vx = this.st < 0.22 ? this.facing * 15 : approach(this.vx, 0, 50 * dt);
        if (this.st < 0.22 && !hasGround(this.x + this.facing * 0.6, this.y)) this.vx = 0;
        if (this.st < 0.26) this.hitPlayer(P, { x0: this.x - 0.6 - (this.facing < 0 ? 0.7 : 0), x1: this.x + 0.6 + (this.facing > 0 ? 0.7 : 0), y0: this.y + 0.2, y1: this.y + 1.7 }, c.dmg);
        if (this.st > 0.12 && !this.slashed) { this.slashed = true; slashArc('enemy', this, this.facing, 1.0, '#30d8b0', '#e0fff8', 0.85); }
        if (this.st > 0.4) { this.slashed = false; this.setState('recover'); }
        break;
      }
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.55) { this.setState('chase'); this.cd = rand(1.0, 1.7); } break;
      case 'hurt': this.vx = approach(this.vx, 0, 25 * dt); if (this.st > 0.22) { if (Math.random() < 0.45 && hasGround(this.x - dirP * 2, this.y)) { this.setState('flip'); this.vy = 10; this.vx = -dirP * 6; this.face(dirP); } else this.setState('chase'); } break;
      case 'flip': if (this.onGround && this.st > 0.15) { this.vx = 0; this.setState('chase'); this.cd = 0.3; } break;
      case 'knock': if (this.onGround && this.st > 0.12) { this.vx = approach(this.vx, 0, 30 * dt); if (Math.abs(this.vx) < 1) { this.setState('stun'); this.stunT = 0.5; } } break;
      case 'stun': this.vx = approach(this.vx, 0, 20 * dt); if (this.stunT <= 0) this.setState('chase'); break;
    }
  }
  aiArcher(dt, P, dx, adx, dy, dirP, sees) {
    switch (this.state) {
      case 'patrol': this.vx = approach(this.vx, 0, 20 * dt); if (sees) { this.setState('aim'); starText(this.x, this.y + 2.3); } break;
      case 'chase': this.setState('aim'); break;
      case 'aim':
        this.face(dirP); this.vx = approach(this.vx, 0, 20 * dt); this.telegraph = this.st > 0.4 ? 1 : 0;
        if (adx < 4.2 && this.cd <= 0 && hasGround(this.x - dirP * 1.0, this.y)) { this.setState('retreat'); break; }
        if (!sees) { this.setState('patrol'); break; }
        if (this.st > 0.85) {
          const sx = this.x + this.facing * 0.6, sy = this.y + 1.35; const tx = P.x, ty = P.y + 1.0;
          const d = Math.hypot(tx - sx, ty - sy) || 1; const sp = 17;
          spawnArrow(sx, sy, (tx - sx) / d * sp, (ty - sy) / d * sp); SFX.bow(); SFX.arrow();
          this.setState('recover');
        }
        break;
      case 'retreat': this.face(dirP); this.vx = -dirP * 4; if (this.st > 0.55 || !hasGround(this.x - dirP * 0.8, this.y)) { this.vx = 0; this.cd = 2; this.setState('aim'); } break;
      case 'recover': this.vx = approach(this.vx, 0, 20 * dt); if (this.st > 1.0) this.setState('aim'); break;
      case 'hurt': this.vx = approach(this.vx, 0, 25 * dt); if (this.st > 0.35) this.setState('aim'); break;
      case 'knock': if (this.onGround && this.st > 0.12) { this.vx = approach(this.vx, 0, 30 * dt); if (Math.abs(this.vx) < 1) { this.setState('stun'); this.stunT = 0.6; } } break;
      case 'stun': this.vx = approach(this.vx, 0, 20 * dt); if (this.stunT <= 0) this.setState('aim'); break;
    }
  }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 18; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.2, 8, dt); rate = 10; }
    else if (this.spawnT > 0) { Poses.stun(P, G.time); }
    else if (s === 'windup' || (s === 'aim' && this.type === 'archer')) {
      if (this.type === 'archer') { Poses.idle(P, G.time, 0); Object.assign(P, { shL: [-1.57, 0, 0.1], elL: 0, shR: [-1.5, 0, -0.2], elR: -1.6 * Math.min(1, this.st / 0.8), spine: [0, 0.4, 0] }); }
      else if (this.type === 'brute') { Poses.idle(P, G.time); Object.assign(P, { shR: [-3.0, 0, -0.3], elR: -0.4, spine: [-0.25, -0.3, 0], shL: [-1.2, 0, 0.3], elL: -1.2 }); }
      else if (this.type === 'assassin') { Poses.dash(P); P.hy = -0.3; P.spine = [0.6, 0, 0]; }
      else { Poses.idle(P, G.time); attackPose(P, 'a1', 0.3, 0.36, 0.62); }
      rate = 14;
    }
    else if (s === 'flip') { Poses.tuck(P); rate = 30; rig.tilt.rotation.z = -TAU * clamp(this.st / 0.55, 0, 1); }
    else if (s === 'attack' && this.type === 'assassin') { Poses.dash(P); attackPose(P, 'a1', 0.5 + this.st, 0.36, 0.62); rate = 40; }
    else if (s === 'attack') { Poses.idle(P, G.time); if (this.type === 'brute') attackPose(P, 'a3', 0.42 + this.st / 0.4 * 0.58, 0.42, 0.62); else attackPose(P, 'a1', 0.36 + this.st / 0.3 * 0.64, 0.36, 0.62); rate = 40; }
    else if (s === 'hurt' || s === 'knock') { Poses.hurt(P); rate = 25; if (s === 'knock') rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0.6, 14, dt); }
    else if (s === 'stun') Poses.stun(P, G.time);
    else if (s === 'recover') { Poses.idle(P, G.time); if (this.type === 'brute') attackPose(P, 'a3', 0.9, 0.42, 0.62); }
    else if (Math.abs(this.vx) > 0.4) { this.runPh += dt * Math.abs(this.vx) * 1.6 / this.cfg.scale; Poses.run(P, this.runPh, clamp(Math.abs(this.vx) / 5, 0.3, 0.9)); }
    else Poses.idle(P, G.time, this.type === 'archer' ? 0.2 : 1);
    if (this.type === 'brute' && ['patrol', 'chase', 'idle'].includes(s)) { P.shL = [-1.2, 0.3, 0.2]; P.elL = -1.3; }
    if (this.poseHook && !this.dead && this.poseHook(P, s)) rate = 22;
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    this.sx = damp(this.sx, this.facing, 20, dt);
    const sc = this.cfg.scale; const sp = this.spawnT > 0 ? 1 - this.spawnT / 0.6 : 1;
    rig.root.scale.set(this.sx * sc, sc * sp, sc); rig.root.position.set(this.x, this.y, 0); if (this.spawnT <= 0) groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? (0.2 + Math.sin(G.time * 40) * 0.12) : 0, ic = this.slowT > 0 ? 0.35 : 0;
    for (const m of rig.mats) m.emissive.setRGB(fl + tg, fl + tg * 0.25 + ic * 0.6, fl + ic);
    this.bar.visible = this.hbT > 0 && !this.dead;
    if (this.bar.visible) { this.bar.position.set(this.x, this.y + this.h * sc * 0.95 + 0.45, 1.5); const f = clamp(this.hp / this.maxHp, 0, 1); this.barFill.scale.x = 1.12 * f; this.barFill.position.x = -0.56 * (1 - f); }
  }
  destroy() { scene.remove(this.rig.root); scene.remove(this.bar); }
}

// ---------------------------------------------------------------- chefe: Gorvak, o Inquebrável
function buildBoss() {
  const rig = buildHumanoid({ skin: '#b8282c', top: '#2a1622', pants: '#3a1a26', boots: '#1a0c12', cloth: '#e0a838', wrap: '#e0a838', bulk: 1.55 });
  const M = rig.M; const horn = M('#efe4d2'), dark = M('#1a0e14'), gold = M('#e8b040');
  for (const s of [-1, 1]) {
    const h = new THREE.Group(); h.position.set(s * 0.12, 0.08, -0.02); rig.head.add(h);
    part(h, new THREE.TorusGeometry(0.13, 0.055, 7, 14, Math.PI * 1.5), horn, [s * 0.08, 0.02, 0], [1, 1, 1], [0, s * 0.35, s > 0 ? -0.6 : Math.PI + 0.6]);
  }
  part(rig.head, GEO.sph, dark, [0, -0.09, 0.07], [0.12, 0.08, 0.09]);
  part(rig.head, capsule(0.05, 0.12), dark, [0, 0.16, -0.06], null, [-0.5, 0, 0]);
  part(rig.head, GEO.box, M('#ffe070'), [0, 0.02, 0.135], [0.15, 0.03, 0.02]);
  part(rig.spine, GEO.box, dark, [0, 0.3, 0.13], [0.42, 0.34, 0.06]);
  part(rig.spine, GEO.box, gold, [0, 0.3, 0.165], [0.1, 0.36, 0.02]);
  for (const sh of [rig.shL, rig.shR]) { part(sh, GEO.sph, dark, [0, 0.05, 0], [0.14, 0.1, 0.14]); for (let i = 0; i < 3; i++) part(sh, GEO.cone, horn, [-0.06 + i * 0.06, 0.15, 0], [0.03, 0.12, 0.03]); }
  for (const hd of [rig.handL, rig.handR]) { part(hd, GEO.sph, M('#8a1a1e'), [0, -0.02, 0], [0.13, 0.12, 0.13]); part(hd, GEO.cyl, gold, [0, 0.12, 0], [0.1, 0.1, 0.1]); }
  part(rig.hips, GEO.box, M('#7a1418'), [0, -0.28, 0.14], [0.26, 0.44, 0.03]);
  part(rig.hips, GEO.box, M('#7a1418'), [0, -0.28, -0.14], [0.3, 0.44, 0.03]);
  return rig;
}
class Boss {
  constructor(x, y, arena = [337.5, 377.5]) {
    Object.assign(this, { x, y, vx: 0, vy: 0, w: 1.6, h: 4.0, facing: -1, maxHp: 900, hp: 900, state: 'dormant', st: 0, flashT: 0, dead: false, deadT: 0, phase: 1, atkHit: false, last: '', streak: 0, sx: -1, telegraph: 0, onGround: true, remove: false, isBoss: true, arena, leaps: 0, runPh: 0, enrage: 0, lastHit: 0 });
    this.rig = buildBoss(); this.scale = 2.25; this.rig.root.scale.setScalar(this.scale); scene.add(this.rig.root);
    this.cfg = { scale: this.scale };
  }
  setState(s) { this.state = s; this.st = 0; this.atkHit = false; this.did = false; }
  damage(dmg, dir, o = {}) {
    if (this.dead || this.state === 'dormant' || this.state === 'intro' || this.state === 'roar') return false;
    if (this.state === 'stunned') { dmg = Math.round(dmg * 1.6); if (Math.random() < 0.3) popText(this.x, this.y + 5, 'VULNERÁVEL!', 'word'); }
    this.hp -= dmg; this.flashT = 0.08;
    popText(this.x + rand(-0.5, 0.5), this.y + 3.5 + rand(0, 1), dmg, o.crit ? 'crit' : '');
    inkSplash(this.x - dir * 0.5, this.y + rand(1.5, 3), dir, o.heavy ? 1.4 : 1);
    SFX.enemyHurt(); STATS.bossDmg += dmg;
    if (o.kick && this.state === 'stunned') { this.vx = dir * 5; }
    if (this.hp <= 0) { this.hp = 0; this.die(dir); return true; }
    if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('roar'); this.vx = 0; }
    return true;
  }
  die(dir) {
    this.dead = true; this.setState('dead'); this.deadT = 0; this.vx = dir * 3; this.vy = 6;
    slowmo(1.6, 0.2); screenFlash(0.6); shake(1); SFX.impact(); SFX.roar();
    for (let i = 0; i < 4; i++) deathInk(this.x + rand(-1, 1), this.y + rand(0, 3), 2);
    onBossKilled(this);
  }
  pickAttack(P) {
    const adx = Math.abs(P.x - this.x); let a;
    const r = Math.random();
    if (adx < 3.6) a = r < 0.62 ? 'punch' : r < 0.85 ? 'leap' : 'charge';
    else a = r < 0.45 ? 'charge' : r < 0.85 ? 'leap' : 'walk';
    if (a === this.last) { this.streak++; if (this.streak >= 2) a = a === 'charge' ? 'leap' : 'charge'; } else this.streak = 0;
    this.last = a; return a;
  }
  hitP(P, rect, dmg) { if (this.atkHit) return; if (rectHit(rect, bodyRect(P))) { this.atkHit = true; P.hurt(dmg, this.x); } }
  frontRect(x0, x1, y0, y1) { return this.facing > 0 ? { x0: this.x + x0, x1: this.x + x1, y0: this.y + y0, y1: this.y + y1 } : { x0: this.x - x1, x1: this.x - x0, y0: this.y + y0, y1: this.y + y1 }; }
  update(dt, P) {
    this.st += dt; this.flashT -= dt; this.telegraph = 0;
    const sp = this.phase === 2 ? 1.25 : 1; const dx = P.x - this.x, dirP = Math.sign(dx) || 1;
    let grav = true;
    switch (this.state) {
      case 'dormant': case 'intro': this.face(dirP); break;
      case 'idle': this.vx = approach(this.vx, 0, 30 * dt); this.face(dirP); if (this.st > (this.phase === 2 ? 0.35 : 0.7) && !P.dead) { const a = this.pickAttack(P); this.setState(a === 'punch' ? 'punchW' : a === 'charge' ? 'chargeW' : a === 'leap' ? 'leapW' : 'walk'); } break;
      case 'walk': this.face(dirP); this.vx = approach(this.vx, this.facing * 4.5 * sp, 20 * dt); if (Math.abs(dx) < 3.2 || this.st > 1.3) this.setState('punchW'); break;
      case 'punchW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (this.st > 0.55 / sp) { this.setState('punch'); SFX.swing(0.5); slashArc('boss', this, this.facing, 2.4, '#ff8a20', '#fff0c0', 1.1); } break;
      case 'punch': this.vx = this.st < 0.15 ? this.facing * 9 : approach(this.vx, 0, 40 * dt); if (this.st > 0.04 && this.st < 0.22) this.hitP(P, this.frontRect(-0.3, 3.6, 0, 3.4), 20); if (this.st > 0.32) this.setState('punch2W'); break;
      case 'punch2W': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (this.st > 0.32 / sp) { this.setState('punch2'); SFX.swing(0.55); slashArc('boss', this, this.facing, 2.0, '#ff8a20', '#fff0c0', -1.1); } break;
      case 'punch2': this.vx = this.st < 0.15 ? this.facing * 10 : approach(this.vx, 0, 40 * dt); if (this.st > 0.04 && this.st < 0.22) this.hitP(P, this.frontRect(-0.3, 3.8, 0, 3.0), 20); if (this.st > 0.3) this.setState('recover'); break;
      case 'recover': this.vx = approach(this.vx, 0, 30 * dt); if (this.st > 0.85 / sp) this.setState('idle'); break;
      case 'chargeW': this.face(dirP); this.vx = approach(this.vx, -this.facing * 1.5, 20 * dt); this.telegraph = 1; if (Math.random() < dt * 20) dust(this.x - this.facing, this.y, 1, this.facing, 1.4); if (this.st > 0.75 / sp) { this.setState('charge'); SFX.roar(); } break;
      case 'charge': {
        this.vx = this.facing * 17 * sp; if (Math.random() < dt * 30) dust(this.x - this.facing * 1.2, this.y, 1, this.facing, 1.5);
        this.hitP(P, this.frontRect(-0.8, 1.8, 0, 3.6), 24);
        const wallX = this.facing > 0 ? this.arena[1] - 1.6 : this.arena[0] + 1.6;
        if ((this.facing > 0 && this.x >= wallX) || (this.facing < 0 && this.x <= wallX) || this.st > 2.5) {
          this.x = wallX; this.vx = -this.facing * 4; this.vy = 6; this.setState('stunned'); SFX.impact(); shake(0.9); hitstop(0.12);
          dust(this.x + this.facing * 1.2, this.y + 2, 10, -this.facing, 2); popText(this.x, this.y + 5.2, 'ATORDOADO!', 'word');
          for (let i = 0; i < 6; i++) spawnP({ tex: TX.puff, color: '#a890d4', x: this.x + rand(-4, 4), y: this.y + 12, z: rand(-1, 1), vy: -rand(4, 8), grav: 20, size: rand(0.3, 0.6), size2: 0.2, life: 1.2, rot: rand(0, 6) });
        }
        break;
      }
      case 'stunned': this.vx = approach(this.vx, 0, 15 * dt); if (Math.random() < dt * 6) starText(this.x, this.y + 4.4); if (this.st > 2.0) this.setState('idle'); break;
      case 'leapW': this.face(dirP); this.vx = approach(this.vx, 0, 30 * dt); this.telegraph = 1; if (this.st > 0.45 / sp) { const tx = clamp(P.x, this.arena[0] + 2, this.arena[1] - 2); this.setState('leap'); this.vy = 19; this.vx = (tx - this.x) / 0.95; SFX.jump(); dust(this.x, this.y, 8, 0, 1.8); } break;
      case 'leap': grav = false; this.vy -= 40 * dt; if (this.onGround && this.st > 0.2) {
        this.setState('land'); this.vx = 0; SFX.shock(); shake(0.8); hitstop(0.06); dust(this.x, this.y, 14, 0, 2.2); ringFX(this.x, this.y + 0.3, 9, '#ffb060', 0.4);
        const spd = this.phase === 2 ? 13 : 11; spawnShock(this.x + 1.2, this.y, 1, spd, 16); spawnShock(this.x - 1.2, this.y, -1, spd, 16);
        if (Math.abs(P.x - this.x) < 2.6 && P.y - this.y < 1.5) this.hitP(P, { x0: this.x - 2.6, x1: this.x + 2.6, y0: this.y, y1: this.y + 1.8 }, 18);
        this.leaps++;
      } break;
      case 'land': if (this.st > 0.7 / sp) { if (this.phase === 2 && this.leaps % 2 === 1) this.setState('leapW'); else this.setState('recover'); } break;
      case 'roar': this.vx = 0; if (!this.did) { this.did = true; SFX.roar(); shake(1); ringFX(this.x, this.y + 2, 18, '#ff3a2a', 0.7); Music.setMode('boss2'); popText(this.x, this.y + 5.5, 'FÚRIA!', 'word'); if (Math.abs(P.x - this.x) < 7) { P.vx = Math.sign(P.x - this.x) * 14; P.vy = 8; } } if (this.st > 1.5) this.setState('idle'); break;
      case 'dead': this.deadT += dt; this.vx = damp(this.vx, 0, 2, dt); if (this.deadT > 1.6 && this.rig.root.visible) { this.rig.root.visible = false; for (let i = 0; i < 5; i++) deathInk(this.x + rand(-1.5, 1.5), this.y + rand(0, 4), 2.2); shake(0.8); SFX.impact(); } break;
    }
    if (grav) this.vy = Math.max(this.vy - 50 * dt, -26); else this.vy = Math.max(this.vy, -26);
    moveBody(this, dt); this.x = clamp(this.x, this.arena[0] + 1.2, this.arena[1] - 1.2);
    this.animate(dt);
  }
  face(d) { this.facing = d; }
  animate(dt) {
    const rig = this.rig, P = basePose(); let rate = 16; const s = this.state;
    rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 0, 10, dt);
    if (s === 'dead') { Poses.dead(P); rig.tilt.rotation.z = damp(rig.tilt.rotation.z, 1.3, 3, dt); rate = 6; }
    else if (s === 'roar' || s === 'intro') { Poses.idle(P, G.time); Object.assign(P, { shL: [-2.6, 0, 0.9], elL: -0.6, shR: [-2.6, 0, -0.9], elR: -0.6, spine: [-0.35, 0, 0], neck: [-0.5, 0, 0], hy: -0.05 }); rate = 10; }
    else if (s === 'punchW') { Poses.idle(P, G.time); Object.assign(P, { shR: [0.6, 0, -0.8], elR: -1.8, spine: [0.1, -0.7, 0], shL: [-1.2, 0, 0.4], elL: -1.4, hipL: [-0.6, 0, 0.1], knL: 0.6 }); }
    else if (s === 'punch') { Poses.idle(P, G.time); Object.assign(P, { shR: [-1.55, 0, -0.1], elR: 0, spine: [0.35, 0.7, 0], shL: [0.4, 0, 0.5], elL: -1.2, hipL: [-1.0, 0, 0.1], knL: 0.8, hipR: [0.6, 0, -0.1], hy: -0.2 }); rate = 40; }
    else if (s === 'punch2W') { Poses.idle(P, G.time); Object.assign(P, { shL: [0.5, 0, 0.9], elL: -1.8, spine: [0.1, 0.7, 0], shR: [-1.0, 0, -0.4], elR: -1.3 }); rate = 24; }
    else if (s === 'punch2') { Poses.idle(P, G.time); Object.assign(P, { shL: [-1.6, -0.6, 0.3], elL: -0.1, spine: [0.3, -0.7, 0], shR: [0.4, 0, -0.5], elR: -1.2, hipL: [-0.9, 0, 0.1], knL: 0.8, hy: -0.2 }); rate = 40; }
    else if (s === 'chargeW') { Poses.dash(P); P.hy = -0.25; P.spine = [0.7, 0, 0]; rate = 12; }
    else if (s === 'charge') { Poses.run(P, G.time * 18, 1); P.spine[0] = 0.75; P.shL = [0.9, 0, 0.5]; P.shR = [0.9, 0, -0.5]; rate = 25; }
    else if (s === 'stunned') Poses.stun(P, G.time);
    else if (s === 'leapW') { Poses.idle(P, G.time); Object.assign(P, { hy: -0.4, knL: 1.4, knR: 1.4, hipL: [-1.0, 0, 0.2], hipR: [-0.8, 0, -0.2], spine: [0.5, 0, 0], shL: [0.8, 0, 0.6], shR: [0.8, 0, -0.6] }); }
    else if (s === 'leap') { Object.assign(P, { shL: [-2.9, 0, 0.3], elL: -0.3, shR: [-2.9, 0, -0.3], elR: -0.3, hipL: [-1.2, 0, 0.1], knL: 1.5, hipR: [-0.6, 0, -0.1], knR: 1.2 }); rate = 20; }
    else if (s === 'land') { Poses.idle(P, G.time); Object.assign(P, { hy: -0.45, knL: 1.4, knR: 1.2, hipL: [-1.0, 0, 0.3], hipR: [-0.4, 0, -0.3], spine: [0.7, 0, 0], shL: [-1.1, 0, 0.4], elL: 0, shR: [-1.1, 0, -0.4], elR: 0 }); rate = 40; }
    else if (Math.abs(this.vx) > 0.5) { this.runPh += dt * Math.abs(this.vx) * 0.8; Poses.run(P, this.runPh, 0.7); P.shR = [P.shR[0] + 0.3, 0, -0.5]; }
    else { Poses.idle(P, G.time); P.shL = [-0.3, 0, 0.5]; P.shR = [-0.3, 0, -0.5]; P.elL = -1.2; P.elR = -1.2; }
    applyPose(rig, P, 1 - Math.exp(-rate * dt));
    rig.body.rotation.y = Math.PI / 2 - 0.42;
    this.sx = damp(this.sx, this.facing, 14, dt);
    rig.root.scale.set(this.sx * this.scale, this.scale, this.scale); rig.root.position.set(this.x, this.y, 0); groundFeet(rig, this, dt);
    const fl = this.flashT > 0 ? 1 : 0, tg = this.telegraph ? 0.3 + Math.sin(G.time * 36) * 0.2 : 0, rg = this.phase === 2 ? 0.25 + Math.sin(G.time * 5) * 0.12 : 0;
    for (const m of rig.mats) m.emissive.setRGB(fl + tg + rg, fl + tg * 0.45, fl);
    if (this.phase === 2 && !this.dead && Math.random() < dt * 14) spawnP({ tex: TX.flame, color: pick(FLAMEC.fire), add: true, x: this.x + rand(-0.8, 0.8), y: this.y + rand(0.5, 3.5), z: 0.9, vy: rand(1, 3), size: rand(0.4, 0.8), size2: 0.1, life: 0.6, wob: 1 });
  }
}
