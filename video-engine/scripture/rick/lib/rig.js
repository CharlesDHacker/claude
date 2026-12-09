// Actors: keyed tracks -> full 3D skeleton per frame (planted feet, IK limbs, named arm poses, expressions).
import * as THREE from 'three';
import { ik, ss, mix, cl } from './char.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const lerpA = (a, b, t) => a + ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * t;
const wrapA = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
const HZ = 60;

// ---------------- expressions ----------------
export const EXPR = {
  neutral: { eye: 'dot', browArc: .2, mouth: { smile: .12 } },
  calm: { eye: 'dot', browArc: .3, mouth: { smile: .25 } },
  happy: { eye: 'dot', browRaise: .3, browArc: .5, mouth: { smile: .75, open: .28, teeth: 1 } },
  grin: { eye: 'happy', browRaise: .45, browArc: .6, mouth: { smile: .9, open: .5, teeth: 1 } },
  cheer: { eye: 'happy', browRaise: .7, browArc: .6, mouth: { smile: 1, open: .85, teeth: 1 } },
  excited: { eye: 'wide', pupil: 1, browRaise: .8, browArc: .6, mouth: { smile: .9, open: .7, teeth: 1 } },
  surprised: { eye: 'wide', pupil: .8, browRaise: 1, mouth: { open: .45, round: 1 } },
  shock: { eye: 'wide', pupil: .45, browRaise: 1, browWorry: .4, mouth: { open: .65, round: 1 } },
  scared: { eye: 'wide', pupil: .5, browRaise: .6, browWorry: 1, mouth: { smile: -.45, open: .14, wavy: 1 }, sweat: .9 },
  nervous: { eye: 'wide', pupil: .65, browRaise: .3, browWorry: .8, mouth: { smile: .05, wavy: 1 }, sweat: .9 },
  scream: { eye: 'wide', pupil: .38, browRaise: .9, browWorry: 1, mouth: { smile: -.7, open: 1, teeth: 1 } },
  panic: { eye: 'wide', pupil: .4, browRaise: 1, browWorry: 1, mouth: { smile: -.5, open: .85, teeth: 1 }, sweat: 1 },
  sad: { eye: 'dot', lid: .42, lidAng: -.8, browWorry: .9, mouth: { smile: -.55 } },
  cry: { eye: 'squeeze', browWorry: 1, browRaise: .2, mouth: { smile: -.85, open: .5, wavy: 1 }, tears: 1 },
  sob: { eye: 'squeeze', browWorry: 1, browRaise: .3, mouth: { smile: -.9, open: .8 }, tears: 1 },
  angry: { eye: 'dot', lid: .35, lidAng: 1, browAng: 1, mouth: { smile: -.45, open: .22, teeth: 2 } },
  yell: { eye: 'dot', lid: .2, lidAng: 1, browAng: 1, mouth: { smile: -.35, open: .9, teeth: 1 } },
  pain: { eye: 'squeeze', browWorry: .7, browAng: .4, mouth: { smile: -.55, open: .32, teeth: 2 } },
  tired: { eye: 'dot', lid: .58, lidAng: -.3, browWorry: .35, mouth: { smile: -.15 } },
  worried: { eye: 'dot', browWorry: .85, browRaise: .3, mouth: { smile: -.35, wavy: .5 } },
  determined: { eye: 'dot', lid: .22, lidAng: .7, browAng: .65, mouth: { smile: -.08 } },
  grim: { eye: 'dot', lid: .3, lidAng: .3, browAng: .25, browWorry: .3, mouth: { smile: -.3 } },
  sleep: { eye: 'closed', browRaise: -.15, mouth: { smile: .02 } },
  relief: { eye: 'closed', browWorry: .45, mouth: { smile: .6, open: .18, teeth: 1 } },
  sly: { eye: 'dot', lid: .38, lidAng: .2, browAng: .35, browArc: .3, mouth: { smile: .45 } },
  stern: { eye: 'dot', lid: .28, lidAng: .3, browAng: .45, mouth: { smile: -.15 } },
  deadpan: { eye: 'dot', lid: .45, browArc: 0, mouth: { smile: 0 } },
  ominous: { eye: 'dot', lid: .35, lidAng: .5, browAng: .55, browArc: .5, mouth: { smile: .15 } },
};
const NUM = ['open', 'pupil', 'lid', 'lidAng', 'browRaise', 'browAng', 'browWorry', 'browArc', 'tears', 'sweat'];
const MNUM = ['smile', 'open', 'round', 'teeth', 'wavy', 'w'];
function exprVals(name) { const e = typeof name === 'string' ? EXPR[name] : name; const o = { eye: e.eye || 'dot' }; for (const k of NUM) o[k] = e[k] ?? (k === 'open' || k === 'pupil' ? 1 : 0); o.mouth = {}; for (const k of MNUM) o.mouth[k] = (e.mouth || {})[k] ?? (k === 'w' ? 1 : 0); return o; }

// ---------------- track helpers ----------------
function keyAt(keys, t) { let k = null; for (const q of keys) { if (q[0] <= t) k = q; else break; } return k || keys[0]; }
function blendKeys(keys, t, f, dur = .3) { // f(key) -> value object; blends between consecutive keys
  if (!keys.length) return null; let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const cur = keys[i]; const prev = keys[i - 1]; const bd = (cur[3] && cur[3].blend) ?? dur;
  if (prev && t < cur[0] + bd) return { a: f(prev), b: f(cur), w: ss(0, 1, (t - cur[0]) / bd) };
  return { a: f(cur), b: null, w: 0 };
}

export const PROP = { legK: 1, bodyK: 1, armK: 1, headK: 1 };
export class Actor {
  constructor(name, look, o = {}) {
    const PR = Object.assign({}, PROP, look.prop || {});
    look = Object.assign({}, look, { headR: (look.headR || .26) * PR.headK, bodyLen: (look.bodyLen || .6) * PR.bodyK }); this.PR = PR;
    this.name = name; this.look = look; this.o = o;
    this.sc = look.scale || 1;
    this.dur = o.dur || 12;
    this.floor = o.floor || 0;
    const K = o.keys || {};
    this.K = {
      path: K.path || [[0, o.x || 0, o.z || 0]], face: K.face || [[0, o.yaw || 0]], mode: K.mode || [[0, 'stand']], arms: K.arms || [[0, 'rest', 'rest']],
      look: K.look || [[0, null]], expr: K.expr || [[0, 'neutral']], lean: K.lean || [[0, 0, 0]], hop: K.hop || [], jolt: K.jolt || [], tremble: K.tremble || [[0, 0]], gaze: K.gaze || [[0, 0, 0]],
      hands: K.hands || [], blinks: K.blinks || [], tilt: K.tilt || [[0, 0]],
    };
    this.talk = o.talk || null;
    this.seed = (name.length * 7919 + name.charCodeAt(0) * 31) % 1000;
    this.sim();
  }
  // ---- root motion (positions with eased starts/stops) ----
  rootAt(t) {
    const P = this.K.path; if (t <= P[0][0]) return [P[0][1], P[0][2]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1]; if (t > b[0]) continue;
      const moving = (q, r) => q && r && Math.hypot(r[1] - q[1], r[2] - q[2]) > 1e-3;
      const sStop = !moving(P[i - 1], a), eStop = !moving(b, P[i + 2]);
      const u = cl((t - a[0]) / (b[0] - a[0] || 1));
      const p = sStop && eStop ? u * u * (3 - 2 * u) : sStop ? 2 * u * u - u * u * u : eStop ? u + u * u - u * u * u : u;
      return [mix(a[1], b[1], p), mix(a[2], b[2], p)];
    }
    const L = P[P.length - 1]; return [L[1], L[2]];
  }
  faceTarget(t, pos, vel) {
    const k = keyAt(this.K.face, t); let f = k[1];
    if (Array.isArray(f)) return Math.atan2(f[0] - pos[0], f[1] - pos[1]);
    if (f === 'cam' && this.camFn) { const c = this.camFn(t); return Math.atan2(c.x - pos[0], c.z - pos[1]); }
    if (typeof f === 'string' && this.actors && this.actors[f]) { const q = this.actors[f].rootAt(t); return Math.atan2(q[0] - pos[0], q[1] - pos[1]); }
    return typeof f === 'number' ? f : 0;
  }
  modeW(t) { // blended mode weights
    const keys = this.K.mode; const out = {}; let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const cur = keys[i], prev = keys[i - 1]; const bd = (cur[2] && cur[2].dur) ?? .45;
    if (prev && t < cur[0] + bd) { const w = ss(0, 1, (t - cur[0]) / bd); out[prev[1]] = (out[prev[1]] || 0) + 1 - w; out[cur[1]] = (out[cur[1]] || 0) + w; return { w: out, opt: { ...(prev[2] || {}), ...(cur[2] || {}) }, cur: cur[1] }; }
    out[cur[1]] = 1; return { w: out, opt: cur[2] || {}, cur: cur[1] };
  }
  // precompute root, yaw and planted footsteps at 60 Hz
  sim() {
    const N = Math.ceil(this.dur * HZ) + 2; const sc = this.sc;
    this.R = []; let yaw = null;
    for (let i = 0; i < N; i++) {
      const t = i / HZ; const p = this.rootAt(t), p2 = this.rootAt(t + 1 / HZ);
      const vx = (p2[0] - p[0]) * HZ, vz = (p2[1] - p[1]) * HZ, sp = Math.hypot(vx, vz);
      const k = keyAt(this.K.face, t); const strafe = k[2] && k[2].strafe;
      let tgt = (sp > .25 && !strafe) ? Math.atan2(vx, vz) : this.faceTarget(t, p, [vx, vz]);
      if (yaw === null) yaw = tgt; else yaw = lerpA(yaw, tgt, 1 - Math.exp(-(sp > .25 ? 10 : 7) / HZ));
      this.R.push({ x: p[0], z: p[1], vx, vz, sp, yaw });
    }
    // speed smoothing for gait weights
    for (let i = 0; i < N; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 12); j <= Math.min(N - 1, i + 12); j++) { s += this.R[j].sp; n++; } this.R[i].spS = s / n; }
    // footsteps
    const feet = {}; const steps = { L: [], R: [] };
    const ideal = (i, s) => {
      const r = this.R[Math.min(N - 1, i)], t = i / HZ, sg = s === 'L' ? 1 : -1;
      const fwd = V(Math.sin(r.yaw), 0, Math.cos(r.yaw)), left = V(Math.cos(r.yaw), 0, -Math.sin(r.yaw));
      const M = this.modeW(t); const w = M.w, o = M.opt;
      let p = V(r.x, 0, r.z);
      const sit = (w.sit || 0) + (w.slump || 0) + (w.drive || 0), cr = w.crouch || 0, lie = w.lie || 0, kn = w.kneel || 0;
      const lead = cl(r.spS / 1.4) * .16 * sc;
      p.addScaledVector(fwd, lead * (1 - sit - lie)).addScaledVector(left, sg * (.09 * sc * (1 - cr - sit) + .13 * sc * cr + .11 * sc * sit));
      p.addScaledVector(fwd, (o.feetFwd ?? .42) * sc * sit + .04 * cr);
      if (lie) { const dirB = o.dir === 'front' ? -1 : 1; p = V(r.x, 0, r.z).addScaledVector(fwd, dirB * .78 * sc).addScaledVector(left, sg * .12 * sc).lerp(p, 1 - lie); }
      if (kn) p.addScaledVector(fwd, sg > 0 ? .25 * kn * sc : -.28 * kn * sc);
      const yawF = r.yaw + sg * .12 * (1 - lie);
      return { x: p.x, z: p.z, yaw: yawF };
    };
    for (const s of ['L', 'R']) feet[s] = ideal(0, s);
    const st = { L: null, R: null }; let last = -99;
    const startF = { L: { ...feet.L }, R: { ...feet.R } };
    for (let i = 0; i < N; i++) {
      const t = i / HZ, r = this.R[i];
      const run = r.spS > 2.3;
      const T = run ? .24 : r.spS > .25 ? .34 : .3;
      for (const s of ['L', 'R']) { const q = st[s]; if (q && t >= q.t1) { feet[s] = q.to; st[s] = null; } }
      if (st.L || st.R) { if (t - last < T * .92) continue; }
      // pick foot with larger error
      let best = null, be = 0;
      for (const s of ['L', 'R']) { if (st[s]) continue; const id = ideal(i + Math.round(T * HZ * .7), s); const e = Math.hypot(id.x - feet[s].x, id.z - feet[s].z) + .25 * Math.abs(wrapA(id.yaw - feet[s].yaw)); if (e > be) { be = e; best = s; } }
      const thr = r.spS > .25 ? .06 : .1;
      if (best && be > thr && t - last > T * .92) {
        const to = ideal(i + Math.round(T * HZ * (r.spS > .25 ? 1.0 : .9)), best);
        st[best] = { t0: t, t1: t + T, from: { ...feet[best] }, to, run }; steps[best].push(st[best]); last = t;
      }
    }
    this.steps = steps; this.startF = startF;
  }
  footAt(s, t) {
    let st = this.startF[s], lift = 0, phase = 0;
    for (const k of this.steps[s]) {
      if (t >= k.t1) { st = k.to; continue; }
      if (t > k.t0) { const u = (t - k.t0) / (k.t1 - k.t0), e = ss(0, 1, u); const d = Math.hypot(k.to.x - k.from.x, k.to.z - k.from.z);
        st = { x: mix(k.from.x, k.to.x, e), z: mix(k.from.z, k.to.z, e), yaw: lerpA(k.from.yaw, k.to.yaw, e) }; lift = Math.sin(Math.PI * u) * (k.run ? .16 : .075) * Math.min(1, d / .18 + .25) * this.sc; phase = u; }
      break;
    }
    return { ...st, lift, phase };
  }
  floorAt(x, z) { return typeof this.floor === 'function' ? this.floor(x, z) : this.floor; }
  R_at(t) { const f = cl(t * HZ, 0, this.R.length - 1.001), i = Math.floor(f), u = f - i; const a = this.R[i], b = this.R[i + 1]; return { x: mix(a.x, b.x, u), z: mix(a.z, b.z, u), yaw: lerpA(a.yaw, b.yaw, u), sp: mix(a.spS, b.spS, u), vx: a.vx, vz: a.vz }; }

  // ---------------- full pose ----------------
  pose(t, ctx) {
    const sc = this.sc, look = this.look, r = this.R_at(t), M = this.modeW(t), w = M.w, o = M.opt;
    const yaw = r.yaw, fwd = V(Math.sin(yaw), 0, Math.cos(yaw)), left = V(Math.cos(yaw), 0, -Math.sin(yaw));
    const sit = (w.sit || 0) + (w.slump || 0) + (w.drive || 0), cr = w.crouch || 0, lie = w.lie || 0, kn = w.kneel || 0, slump = w.slump || 0, cower = w.cower || 0;
    const walkW = cl(r.sp / 1.1) * (1 - sit - lie), run = ss(1.9, 2.8, r.sp);
    const floor = this.floorAt(r.x, r.z);
    // lean keys
    const lb = blendKeys(this.K.lean, t, k => [k[1], k[2]], .35); let leanF = lb.a[0], leanS = lb.a[1]; if (lb.b) { leanF = mix(leanF, lb.b[0], lb.w); leanS = mix(leanS, lb.b[1], lb.w); }
    // jolts (hit reactions): quick snap then recover
    let jolt = 0; for (const j of this.K.jolt) { const dt = t - j[0]; if (dt > 0 && dt < 1) jolt += j[1] * (dt < .08 ? dt / .08 : Math.exp(-(dt - .08) * 6)); }
    let hop = 0; for (const h of this.K.hop) { const dt = t - h[0], d = h[2] || .45; if (dt > 0 && dt < d) hop += h[1] * 4 * (dt / d) * (1 - dt / d); }
    const tb = keyAt(this.K.tremble, t)[1] || 0; const trem = tb ? V(Math.sin(t * 61) * .006, Math.sin(t * 53 + 1) * .004, Math.sin(t * 47 + 2) * .006).multiplyScalar(tb) : V(0, 0, 0);
    // gait
    const phaseL = this.footAt('L', t), phaseR = this.footAt('R', t);
    const bob = (.018 + .03 * run) * (Math.abs(Math.sin(Math.PI * phaseL.phase)) + Math.abs(Math.sin(Math.PI * phaseR.phase))) * walkW;
    const sway = (phaseL.phase > 0 ? -1 : phaseR.phase > 0 ? 1 : 0) * .012 * walkW;
    const idle = Math.sin(t * 1.7 + this.seed) * .006 * (1 - walkW);
    // pelvis height by mode
    const LKp = this.PR.legK, standH = .785 * sc * LKp, sitH = (o.seat ?? .46) + .07 * sc, crH = .44 * sc * LKp, lieH = .14 * sc, knH = .52 * sc * LKp, cowH = .5 * sc * LKp;
    const ph = standH * (1 - sit - cr - lie - kn - cower) + sitH * sit + crH * cr + lieH * lie + knH * kn + cowH * cower;
    let P = V(r.x, floor + ph - bob + idle * .5 + hop, r.z).addScaledVector(left, sway).add(trem);
    P.addScaledVector(fwd, -.02 * sit + .04 * cr + (o.seatBack ?? 0) * sit);
    // spine
    let spine = UP.clone();
    const fl = .07 * walkW + .2 * run + .22 * cr + leanF - .06 * sit + .18 * slump + .28 * kn + .3 * cower - .25 * jolt;
    spine.addScaledVector(fwd, Math.sin(fl)).addScaledVector(left, Math.sin(leanS + idle * .4)).normalize();
    if (lie) { const dirB = o.dir === 'front' ? -1 : 1; const ly = fwd.clone().multiplyScalar(-dirB).add(V(0, .12, 0)).normalize(); spine.lerp(ly, lie).normalize(); P.addScaledVector(fwd, -dirB * .05 * lie); }
    const S = { pelvis: P, fwd, left, look, name: this.name, actor: this };
    const BL = (look.bodyLen || .6) * sc;
    S.bodyBot = P.clone().addScaledVector(spine, -.08 * sc); S.bodyTop = P.clone().addScaledVector(spine, (BL - .08 * sc)); S.chest = P.clone().addScaledVector(spine, BL * .6);
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      S['shoulder' + s] = P.clone().addScaledVector(spine, BL * .66).addScaledVector(left, sg * (look.bodyR || .17) * sc * .88);
      S['hip' + s] = P.clone().addScaledVector(spine, -.02 * sc).addScaledVector(left, sg * .075 * sc);
      const f = s === 'L' ? phaseL : phaseR, fd = V(Math.sin(f.yaw), 0, Math.cos(f.yaw));
      const foot = V(f.x, this.floorAt(f.x, f.z) + f.lift + hop, f.z);
      S['ankle' + s] = foot.clone().add(V(0, .06 * sc, 0)).addScaledVector(fd, -.005);
      // knee pole: forward of the leg (and outwards when crouched / sitting)
      let pole = fd.clone().addScaledVector(left, sg * (.15 * cr + .05 * sit)).add(V(0, .05 + .6 * sit + .4 * cr, 0));
      if (lie) pole = fd.clone().multiplyScalar(.3).add(V(0, 1, 0));
      if (kn && sg < 0) pole = fd.clone().add(V(0, -.6 * kn, 0));
      const [K, A] = ik(S['hip' + s], S['ankle' + s], .37 * sc * this.PR.legK, .37 * sc * this.PR.legK, pole); S['knee' + s] = K; S['ankle' + s] = A;
      // feet stay flat; heel/toe follow the ankle
      const fdir = fd.clone(); if (lie) fdir.lerp(V(0, 1, 0), lie * .7).normalize();
      S['heel' + s] = A.clone().add(V(0, -.035 * sc, 0)).addScaledVector(fdir, -.02 * sc);
      S['toe' + s] = A.clone().add(V(0, -.038 * sc, 0)).addScaledVector(fdir, .065 * sc);
      if (lie) { S['heel' + s] = A.clone().addScaledVector(fdir, -.01); S['toe' + s] = A.clone().addScaledVector(fdir, .07 * sc); }
    }
    // head frame
    const neck = P.clone().addScaledVector(spine, BL - .1 * sc);
    let lookDir = fwd.clone().add(V(0, -.05, 0)).normalize();
    const lk = blendKeys(this.K.look, t, k => this.lookVec(k[1], neck, t, ctx, fwd), .35);
    if (lk.a) lookDir = lk.a.clone(); if (lk.b) lookDir = lookDir.lerp(lk.b, lk.w).normalize();
    // limit head yaw relative to the body, and pitch
    {
      const by = Math.atan2(spine.x * 0 + fwd.x, fwd.z); let ly = Math.atan2(lookDir.x, lookDir.z); let d = wrapA(ly - by); d = cl(d, -1.3, 1.3); ly = by + d;
      let pit = Math.asin(cl(lookDir.y, -1, 1)); pit = cl(pit, -.5, .55);
      if (lie) pit = mix(pit, .9, lie * .8);
      lookDir = V(Math.sin(ly) * Math.cos(pit), Math.sin(pit), Math.cos(ly) * Math.cos(pit));
    }
    const tiltK = blendKeys(this.K.tilt, t, k => k[1], .3); let tilt = tiltK.a; if (tiltK.b !== null) tilt = mix(tilt, tiltK.b, tiltK.w);
    tilt += -.14 * slump - .15 * jolt * 0;
    let Yh = spine.clone().lerp(UP, .55).normalize(); if (lie) Yh = spine.clone();
    Yh.addScaledVector(lookDir, -Yh.dot(lookDir)).normalize();
    const Xh0 = Yh.clone().cross(lookDir).normalize();
    Yh = Yh.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(Xh0, Math.sin(tilt)).normalize();
    S.hZ = lookDir.clone(); S.hY = Yh; S.hX = Yh.clone().cross(lookDir).normalize();
    // squash bounce on expression changes
    let bnc = 0; for (const e of this.K.expr) { const dt = t - e[0]; if (dt > 0 && dt < 1 && e[0] > 0 && !(e[2] && e[2].still)) bnc += Math.sin(dt * 20) * Math.exp(-dt * 7) * .8; }
    bnc += jolt * .5;
    S.squash = [1 + .06 * bnc, 1 - .06 * bnc];
    const HR = (look.headR || .26) * sc;
    S.head = neck.clone().addScaledVector(Yh, HR * .73).addScaledVector(lookDir, .03 * sc).add(V(0, .015 * bnc, 0));
    S.neck = neck; S.spine = spine;
    // arms
    this.arms(S, t, ctx, r, walkW, run, phaseL, phaseR, spine, BL);
    // expression
    S.expr = this.expr(t);
    return S;
  }
  lookVec(tg, from, t, ctx, fwd) {
    let p = null;
    if (tg === null || tg === undefined) return fwd.clone().add(V(0, -.05, 0)).normalize();
    if (tg === 'cam') p = ctx.camPos.clone();
    else if (typeof tg === 'string' && ctx.actors[tg]) { const q = ctx.actors[tg].rootAt(t); p = V(q[0], ctx.actors[tg].floorAt(q[0], q[1]) + 1.1 * (ctx.actors[tg].sc || 1), q[1]); }
    else if (Array.isArray(tg)) p = V(tg[0], tg[1], tg[2]);
    else if (typeof tg === 'number') return V(Math.sin(tg), -.05, Math.cos(tg)).normalize();
    else if (tg && tg.yaw !== undefined) return V(Math.sin(tg.yaw) * Math.cos(tg.pitch || 0), Math.sin(tg.pitch || 0), Math.cos(tg.yaw) * Math.cos(tg.pitch || 0));
    if (!p) return fwd.clone();
    return p.sub(from).normalize();
  }
  armPose(name, s, S, t, ctx, opt, walk) {
    const sg = s === 'L' ? 1 : -1, sc = this.sc, f = S.fwd, l = S.left, sh = S['shoulder' + s], up = S.spine;
    const head = S.head, HR = (this.look.headR || .26) * sc;
    const o = opt || {};
    const P = (x) => ({ tgt: x.tgt, pole: x.pole || f.clone().multiplyScalar(-1).addScaledVector(l, sg * .35).add(V(0, -.15, 0)), hand: x.hand || 'relax' });
    switch (name) {
      case 'hip': return P({ tgt: S.pelvis.clone().addScaledVector(l, sg * .2 * sc).addScaledVector(up, .06 * sc).addScaledVector(f, -.01), pole: l.clone().multiplyScalar(sg).addScaledVector(f, -.3), hand: 'fist' });
      case 'cross': return P({ tgt: S.chest.clone().addScaledVector(l, -sg * .1 * sc).addScaledVector(f, .2 * sc).addScaledVector(up, (-.1 + (sg > 0 ? .025 : 0)) * sc), pole: l.clone().multiplyScalar(sg).add(V(0, -.5, 0)).addScaledVector(f, -.2), hand: 'relax' });
      case 'up': return P({ tgt: sh.clone().addScaledVector(up, .52 * sc).addScaledVector(l, sg * .2 * sc).addScaledVector(f, .06), pole: l.clone().multiplyScalar(sg).add(V(0, -.3, 0)), hand: o.hand || 'open' });
      case 'cheer': { const bob = Math.sin(t * 9 + sg) * .04; return P({ tgt: sh.clone().addScaledVector(up, (.5 + bob) * sc).addScaledVector(l, sg * .16 * sc).addScaledVector(f, .05), pole: l.clone().multiplyScalar(sg).add(V(0, -.3, 0)), hand: 'fist' }); }
      case 'flail': { const a = Math.sin(t * 13 + sg * 1.7); return P({ tgt: sh.clone().addScaledVector(up, (.32 + .16 * a) * sc).addScaledVector(l, sg * (.3 + .08 * a) * sc).addScaledVector(f, .1 + .08 * Math.cos(t * 11)), pole: l.clone().multiplyScalar(sg).add(V(0, -.4, 0)), hand: 'open' }); }
      case 'head': return P({ tgt: head.clone().addScaledVector(S.hX, sg * (HR + .02)).addScaledVector(S.hY, .02).addScaledVector(S.hZ, .02), pole: l.clone().multiplyScalar(sg).add(V(0, .2, 0)).addScaledVector(f, .2), hand: 'open' });
      case 'face': return P({ tgt: head.clone().addScaledVector(S.hZ, HR + .025).addScaledVector(S.hX, sg * .07 * sc).addScaledVector(S.hY, -.04), pole: l.clone().multiplyScalar(sg).add(V(0, -.6, 0)), hand: 'open' });
      case 'mouth': return P({ tgt: head.clone().addScaledVector(S.hZ, HR + .035).addScaledVector(S.hY, -HR * .55).addScaledVector(S.hX, sg * .01), pole: l.clone().multiplyScalar(sg).add(V(0, -.8, 0)), hand: 'open' });
      case 'chin': return P({ tgt: head.clone().addScaledVector(S.hZ, HR * .85).addScaledVector(S.hY, -HR * .85), pole: V(0, -1, 0).addScaledVector(l, sg * .5), hand: 'fist' });
      case 'shield': return P({ tgt: head.clone().addScaledVector(S.hZ, .28 * sc).addScaledVector(l, sg * .08 * sc).addScaledVector(S.hY, -.02), pole: V(0, -1, 0).addScaledVector(l, sg * .6), hand: 'open' });
      case 'guard': return P({ tgt: sh.clone().addScaledVector(f, .26 * sc).addScaledVector(up, .12 * sc).addScaledVector(l, -sg * .05), pole: V(0, -1, 0).addScaledVector(l, sg * .5), hand: 'fist' });
      case 'push': return P({ tgt: sh.clone().addScaledVector(f, .54 * sc).addScaledVector(l, -sg * .04).addScaledVector(up, -.04), pole: V(0, -1, 0).addScaledVector(l, sg * .4), hand: 'open' });
      case 'point': { let d = f.clone(); if (o.at) d = V(...o.at).sub(sh).normalize(); return P({ tgt: sh.clone().addScaledVector(d, .54 * sc), pole: V(0, -1, 0).addScaledVector(l, sg * .5), hand: 'point' }); }
      case 'reach': case 'hold': case 'grab': { const at = o.at ? (typeof o.at === 'function' ? o.at(t, ctx) : V(...o.at)) : sh.clone().addScaledVector(f, .45); return P({ tgt: at, pole: o.pole ? V(...o.pole) : V(0, -1, 0).addScaledVector(l, sg * .6).addScaledVector(f, -.3), hand: name === 'reach' ? 'open' : 'grip' }); }
      case 'wave': { const a = Math.sin(t * 10) * .07; return P({ tgt: sh.clone().addScaledVector(up, .42 * sc).addScaledVector(l, sg * (.22 + a) * sc).addScaledVector(f, .08), pole: l.clone().multiplyScalar(sg).add(V(0, -.5, 0)), hand: 'open' }); }
      case 'shrug': return P({ tgt: sh.clone().addScaledVector(l, sg * .3 * sc).addScaledVector(f, .2).addScaledVector(up, -.12 * sc), pole: V(0, -1, 0).addScaledVector(l, sg), hand: 'open' });
      case 'gesture': { const a = Math.sin(t * 3.1 + sg * 2) * .5 + .5, b = Math.sin(t * 4.3 + sg); return P({ tgt: S.chest.clone().addScaledVector(f, (.24 + .06 * b) * sc).addScaledVector(l, sg * (.17 + .04 * a) * sc).addScaledVector(up, (-.12 + .1 * a) * sc), pole: V(0, -1, 0).addScaledVector(l, sg * .7).addScaledVector(f, -.4), hand: 'open' }); }
      case 'pocket': return P({ tgt: S.pelvis.clone().addScaledVector(l, sg * .19 * sc).addScaledVector(f, -.02).addScaledVector(up, .0), pole: f.clone().multiplyScalar(-1).addScaledVector(l, sg * .6), hand: 'relax' });
      case 'lap': return P({ tgt: S.pelvis.clone().addScaledVector(f, .22 * sc).addScaledVector(l, sg * .07 * sc).addScaledVector(up, .07 * sc), pole: l.clone().multiplyScalar(sg).addScaledVector(f, -.6), hand: 'relax' });
      case 'armrest': return P({ tgt: S.pelvis.clone().addScaledVector(f, (o.fw ?? .2) * sc).addScaledVector(l, sg * (o.side ?? .25) * sc).addScaledVector(up, (o.h ?? .16) * sc), pole: f.clone().multiplyScalar(-1).addScaledVector(l, sg * .3).add(V(0, .2, 0)), hand: o.hand || 'grip' });
      case 'knees': return P({ tgt: S['knee' + s].clone().add(V(0, .05, 0)).addScaledVector(f, -.03), pole: l.clone().multiplyScalar(sg).addScaledVector(f, -.5), hand: 'relax' });
      case 'run': { const ph = Math.sin(Math.PI * (s === 'L' ? walk.pr : walk.pl)) * (s === 'L' ? 1 : 1); const sw = walk.sw * sg; return P({ tgt: sh.clone().addScaledVector(up, -.3 * sc).addScaledVector(f, (.12 + .22 * sw) * sc).addScaledVector(l, sg * .06), pole: f.clone().multiplyScalar(-1).add(V(0, -.2, 0)).addScaledVector(l, sg * .2), hand: 'fist' }); }
      case 'punch': { // guard, with a punch extending at o.hits times
        let ext = 0; for (const h of (o.hits || [])) { const dt = t - h; if (dt > -.12 && dt < .3) ext = Math.max(ext, dt < 0 ? ss(-.12, 0, dt) : 1 - ss(.04, .3, dt)); }
        const at = o.at ? (typeof o.at === 'function' ? o.at(t, ctx) : V(...o.at)) : sh.clone().addScaledVector(f, .6);
        const g = sh.clone().addScaledVector(f, .24 * sc).addScaledVector(up, .1 * sc).addScaledVector(l, -sg * .05);
        const d = at.clone().sub(sh); const L = Math.min(d.length(), .56 * sc); const hit = sh.clone().addScaledVector(d.normalize(), L);
        return P({ tgt: g.lerp(hit, ext), pole: V(0, -1, 0).addScaledVector(l, sg * .7), hand: 'fist' });
      }
      case 'shoulder': { const at = o.at(t, ctx); return P({ tgt: at, pole: V(0, -1, 0).addScaledVector(f, -.4), hand: 'grip' }); }
      case 'carry': return P({ tgt: S.chest.clone().addScaledVector(f, .28 * sc).addScaledVector(l, sg * .1).addScaledVector(up, -.08), pole: V(0, -1, 0).addScaledVector(l, sg * .5), hand: 'grip' });
      case 'brace': return P({ tgt: sh.clone().addScaledVector(f, .42 * sc).addScaledVector(up, -.1 * sc).addScaledVector(l, sg * .08), pole: V(0, -1, 0).addScaledVector(l, sg * .6), hand: 'open' });
      case 'back': return P({ tgt: S.pelvis.clone().addScaledVector(f, -.16 * sc).addScaledVector(l, sg * .06).addScaledVector(up, .08), pole: f.clone().addScaledVector(l, sg * .5), hand: 'relax' });
      case 'floor': return P({ tgt: S.pelvis.clone().addScaledVector(l, sg * .32 * sc).addScaledVector(f, .08).setY(this.floorAt(S.pelvis.x, S.pelvis.z) + .03), pole: l.clone().multiplyScalar(sg).add(V(0, 1, 0)), hand: 'open' });
      default: { // rest, swinging with the walk
        const sw = walk.sw * sg; const rw = ss(.5, 1.6, walk.sp);
        return P({ tgt: sh.clone().addScaledVector(up, -.5 * sc).addScaledVector(l, sg * (.05 + .015 * (1 - walk.w)) * sc).addScaledVector(f, (sg * walk.sw * .16 * walk.w + .02) * sc), hand: 'relax' });
      }
    }
  }
  arms(S, t, ctx, r, walkW, run, pL, pR, spine, BL) {
    const walk = { w: walkW, sp: r.sp, sw: Math.sin(Math.PI * (pR.phase > 0 ? pR.phase : 0)) - Math.sin(Math.PI * (pL.phase > 0 ? pL.phase : 0)), pl: pL.phase, pr: pR.phase };
    S.hands = {};
    for (const [s, idx] of [['L', 1], ['R', 2]]) {
      const res = blendKeys(this.K.arms, t, k => { const nm = k[idx] ?? k[1]; const op = k[3] && (k[3][s] || k[3]); return { nm, op }; }, .28);
      const ev = q => { let nm = q.nm; if (nm === 'rest' && run > .5) nm = 'run'; return this.armPose(nm, s, S, t, ctx, q.op, walk); };
      let A = ev(res.a);
      if (res.b) { const B = ev(res.b); A = { tgt: A.tgt.clone().lerp(B.tgt, res.w), pole: A.pole.clone().lerp(B.pole, res.w).normalize(), hand: res.w > .5 ? B.hand : A.hand }; }
      if (run > 0 && res.a.nm === 'rest' && !res.b) { const R1 = this.armPose('rest', s, S, t, ctx, null, walk), R2 = this.armPose('run', s, S, t, ctx, null, walk); A = { tgt: R1.tgt.lerp(R2.tgt, run), pole: R1.pole.lerp(R2.pole, run).normalize(), hand: run > .5 ? 'fist' : 'relax' }; }
      const hk = keyAt(this.K.hands.length ? this.K.hands : [[0, null, null]], t); if (hk && hk[idx]) A.hand = hk[idx];
      const [E, H] = ik(S['shoulder' + s], A.tgt, .28 * this.sc * this.PR.armK, .28 * this.sc * this.PR.armK, A.pole);
      S['elbow' + s] = E; S['hand' + s] = H; S.hands[s] = A.hand;
    }
  }
  expr(t) {
    const ek = this.K.expr; let i = 0; while (i < ek.length - 1 && ek[i + 1][0] <= t) i++;
    const cur = exprVals(ek[i][1]); let E = cur; const bd = .22;
    if (i > 0 && t < ek[i][0] + bd) { const prev = exprVals(ek[i - 1][1]); const w = ss(0, 1, (t - ek[i][0]) / bd); E = { eye: w > .5 ? cur.eye : prev.eye, mouth: {} }; for (const k of NUM) E[k] = mix(prev[k], cur[k], w); for (const k of MNUM) E.mouth[k] = mix(prev.mouth[k], cur.mouth[k], w); }
    else E = { ...cur, mouth: { ...cur.mouth } };
    // blinks: automatic + on every eye-shape change (hides the swap)
    let bl = 0; const blink = (c, d = .16) => { bl = Math.max(bl, cl(1 - Math.abs(t - c) / (d / 2))); };
    for (let j = 1; j < ek.length; j++) { const a = exprVals(ek[j - 1][1]).eye, b = exprVals(ek[j][1]).eye; if (a !== b) blink(ek[j][0] + bd / 2, .2); }
    const per = 3.1 + (this.seed % 7) * .23; const ph = (t + this.seed * .013) % per; if (E.eye === 'dot' || E.eye === 'wide') blink(t - ph + per * .5, .14);
    for (const b of this.K.blinks) blink(b, .16);
    E.blink = bl;
    // gaze
    const g = keyAt(this.K.gaze, t); E.gazeX = g[1] || 0; E.gazeY = g[2] || 0;
    // lip flap
    if (this.talk) { const v = this.talk(t); if (v > .02) { const m = E.mouth; const base = m.open; const wob = .5 + .5 * Math.sin(t * 23); m.open = Math.max(base, mix(base, .2 + .55 * v, .9)); if (m.round < .5) m.round = v > .7 && wob > .7 ? .0 : m.round; m.smile = m.smile * .8; m.w = (m.w || 1) * (1 - .18 * wob * v); if (!m.teeth && v > .5) m.teeth = 1; } }
    return E;
  }
}
