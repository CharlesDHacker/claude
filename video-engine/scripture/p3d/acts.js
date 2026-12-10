// Actions: whole-body moves a shot asks for by name, the way the reference animators act.
// actor.acts = [[t, 'kick'], [t, 'punch', { side: 'L' }], [t, 'flex', { hold: 1 }], ...]  (t = shot-local seconds)
// Each action expands into snappy pose keys (anticipation the other way, a fast move with overshoot, a hold, a settle back),
// leg keys, expressions, a jump curve, a shake, and effects drawn on the character card: smear trails on fast limbs,
// impact rings, and wobble lines around a body that is shaking, stretching or straining.
// Pose and leg keys carry a third value, the move time in seconds; those keys ease with a snap-and-overshoot curve.

const R = 'REST';
const side = o => (o.side === 'L' ? 1 : 0);   // index 0 = the character's right limb (screen left when facing the camera)
export const ACTS = {
  // front kick: crouch and guard, snap the leg up with a smear, impact at the foot, settle back
  kick: o => { const f = side(o); return { dur: 1.0,
    poses: [[0, 'guard', .14], [.2, 'balance', .09], [.78, R, .3]],
    legs: [[0, 'crouch', .14], [.2, f ? 'kickL' : 'kickR', .09], [.78, 'stand', .32]],
    exprs: [[0, 'determined'], [.2, 'fierce'], [.85, R]],
    fx: [{ type: 'smear', limb: 'foot' + f, t0: .17, t1: .36, w: 70 }, { type: 'ring', at: 'foot' + f, t: .29, size: 1.2 }], shake: [[.29, .5]] }; },
  // straight punch: pull the fist back, lunge and fire, impact at the fist
  punch: o => { const f = side(o); return { dur: .95,
    poses: [[0, 'windup', .15], [.22, f ? 'punchL' : 'punch', .07], [.78, R, .3]],
    legs: [[0, 'ready', .15], [.22, f ? 'lungeR' : 'lunge', .08], [.78, 'stand', .34]],
    exprs: [[0, 'grit'], [.22, 'battlecry'], [.88, R]],
    fx: [{ type: 'smear', limb: f ? 'handL' : 'hand', t0: .19, t1: .34, w: 56 }, { type: 'ring', at: f ? 'handL' : 'hand', t: .29, size: 1 }], shake: [[.29, .4]] }; },
  // jump: squash down, launch with arms up, land in a squash, stand
  jump: o => { const H = o.h ?? .8; return { dur: 1.0,
    poses: [[0, 'fists', .1], [.15, o.arms || 'up', .1], [.78, R, .3]],
    legs: [[0, 'crouch', .1], [.15, 'jump', .1], [.6, 'crouch', .07], [.8, 'stand', .25]],
    exprs: o.expr ? [[0, o.expr], [.9, R]] : null,
    jump: [[.15, 0], [.36, H], [.6, 0]],
    fx: [{ type: 'ring', at: 'ground', t: .61, size: .9, flat: 1 }] }; },
  cheer: o => Object.assign(ACTS.jump({ arms: 'cheer', expr: 'excited', h: o.h ?? .55 }), {}),
  // stomp: lift a leg, slam it down, the ground rings and the body shakes
  stomp: o => { const f = side(o); return { dur: .95,
    poses: [[0, 'fists', .12], [.26, 'fists', .06], [.8, R, .3]],
    legs: [[0, f ? 'stepL' : 'stepR', .14], [.26, 'brace', .06], [.8, 'stand', .3]],
    exprs: [[0, 'grit'], [.26, 'battlecry'], [.85, R]],
    fx: [{ type: 'ring', at: 'foot' + f, t: .3, size: 1.5, flat: 1 }, { type: 'wiggle', at: 'body', t0: .3, t1: .7 }], shake: [[.3, .7]] }; },
  // flex: dip, pop into a double-bicep flex, strain wobble lines, hold
  flex: o => ({ dur: o.len ?? 1.4,
    poses: [[0, 'fists', .1], [.15, 'flex', .08], [(o.len ?? 1.4) - .3, R, .3]],
    legs: [[0, 'crouch', .1], [.15, 'wide', .08], [(o.len ?? 1.4) - .3, 'stand', .3]],
    exprs: [[0, 'grit'], [.15, 'confident'], [(o.len ?? 1.4) - .2, R]],
    fx: [{ type: 'wiggle', at: 'body', t0: .16, t1: (o.len ?? 1.4) - .35 }] }),
  // point: pull back, then jab a finger at the target
  point: o => ({ dur: o.len ?? 1.1,
    poses: [[0, 'hold', .1], [.12, 'point', .07], [(o.len ?? 1.1) - .25, R, .35]],
    legs: [[.12, 'stepR', .1], [(o.len ?? 1.1) - .25, 'stand', .3]],
    fx: [{ type: 'smear', limb: 'hand', t0: .1, t1: .22, w: 40 }] }),
  // double take: a calm beat, then snap to shock with a little hop and shock lines
  doubletake: o => ({ dur: 1.2,
    poses: [[.32, 'recoil', .06], [1.0, R, .3]],
    legs: [[.32, 'jump', .06], [.58, 'brace', .07], [1.0, 'stand', .3]],
    exprs: [[0, 'neutral'], [.32, o.expr || 'shock'], [1.1, R]],
    jump: [[.32, 0], [.44, .32], [.58, 0]],
    fx: [{ type: 'wiggle', at: 'head', t0: .34, t1: .85 }] }),
  // hit: knocked back, shaken, wobbling
  hit: o => ({ dur: 1.0,
    poses: [[0, 'recoil', .05], [.8, R, .35]],
    legs: [[0, 'knock', .05], [.8, 'stand', .35]],
    exprs: [[0, 'pain'], [.9, R]],
    fx: [{ type: 'ring', at: 'head', t: .02, size: .9 }, { type: 'wiggle', at: 'body', t0: .05, t1: .6 }], shake: [[0, .8]] }),
  // slam: both fists overhead, smash down, ground rings
  slam: o => ({ dur: 1.0,
    poses: [[0, 'hammer', .15], [.3, 'knees', .06], [.8, R, .32]],
    legs: [[0, 'tiptoe', .15], [.3, 'squat', .06], [.8, 'stand', .32]],
    exprs: [[0, 'battlecry'], [.9, R]],
    fx: [{ type: 'smear', limb: 'hand', t0: .27, t1: .4, w: 60 }, { type: 'ring', at: 'ground', t: .36, size: 1.6, flat: 1 }], shake: [[.36, .8]] }),
  // laugh: hands on hips, lean back, bounce, laugh lines at the head
  laugh: o => ({ dur: o.len ?? 1.4,
    poses: [[0, 'hips', .14], [(o.len ?? 1.4) - .2, R, .35]],
    legs: [[0, 'wide', .14], [(o.len ?? 1.4) - .2, 'stand', .35]],
    exprs: [[0, 'laugh'], [(o.len ?? 1.4) - .1, R]],
    fx: [{ type: 'wiggle', at: 'head', t0: .1, t1: (o.len ?? 1.4) - .3 }] }),
  // scared: flail, brace, shake, wobble lines
  scared: o => ({ dur: o.len ?? 1.2,
    poses: [[0, 'flail', .06], [(o.len ?? 1.2) - .2, R, .35]],
    legs: [[0, 'brace', .06], [(o.len ?? 1.2) - .2, 'stand', .35]],
    exprs: [[0, 'scared'], [(o.len ?? 1.2) - .1, R]],
    fx: [{ type: 'wiggle', at: 'body', t0: .05, t1: (o.len ?? 1.2) - .3 }], shake: [[0, .35]] }),
  shrug: o => ({ dur: 1.0, poses: [[0, 'shrugs', .12], [.8, R, .3]], exprs: [[0, o.expr || 'awkward'], [.9, R]] }),
  cross: o => ({ dur: .6, poses: [[0, 'cross', .12]], legs: [[0, 'stand', .12]], exprs: o.expr ? [[0, o.expr]] : null, hold: 1 }),
  facepalm: o => ({ dur: 1.3, poses: [[0, 'face', .12], [1.1, R, .3]], exprs: [[0, 'tired'], [1.2, R]] }),
  think: o => ({ dur: o.len ?? 1.6, poses: [[0, 'chin', .2], [(o.len ?? 1.6) - .25, R, .35]], exprs: [[0, 'think'], [(o.len ?? 1.6) - .2, R]] }),
  present: o => ({ dur: o.len ?? 1.3, poses: [[0, 'show', .14], [.45, 'present', .16], [(o.len ?? 1.3) - .2, R, .35]], legs: [[0, 'stepR', .14], [(o.len ?? 1.3) - .2, 'stand', .3]] }),
  // chomp: big bites, cheeks puff between them
  chomp: o => { const n = o.n ?? 3, P = [], E = [[0, 'happy']]; for (let i = 0; i < n; i++) { P.push([i * .3, 'eat', .07], [i * .3 + .15, 'cheeks', .07]); } P.push([n * .3 + .1, R, .3]); E.push([n * .3 + .2, R]);
    return { dur: n * .3 + .3, poses: P, exprs: E, beats: Array.from({ length: n }, (_, i) => i * .3 + .02) }; },
  nod: o => ({ dur: .6, beats: [0, .28] }),
};

const restAt = (track, t) => { let r = track[0][1]; for (const k of track) if (k[0] <= t + 1e-6) r = k[1]; return r; };
const CACHE = new WeakMap();
export function expandActs(a0) {
  if (!a0 || !a0.acts || !a0.acts.length) return a0;
  if (CACHE.has(a0)) return CACHE.get(a0);
  const a = Object.assign({}, a0); delete a.acts;
  let poses = a0.poses ? a0.poses.map(k => k.slice()) : [[0, a0.arms || 'idle']];
  let legs = a0.legPoses ? a0.legPoses.map(k => k.slice()) : [[0, a0.legs || 'stand']];
  let exprs = a0.exprs ? a0.exprs.map(k => k.slice()) : [[0, a0.expr && a0.expr !== 'auto' ? a0.expr : null]];
  const jumpK = [], shakeK = [], fx = [], beats = (a0.beats || []).slice(); let usedLegs = false, usedEx = false;
  const merge = (track, keys, t0, t1, hold) => {
    const rest = restAt(track, t0), after = restAt(track, t1 - 1e-6);
    const out = track.filter(k => k[0] < t0 - 1e-6 || k[0] >= t1).concat(keys.filter(k => !(hold && k[1] === R)).map(k => [t0 + k[0], k[1] === R ? rest : k[1], k[2]]));
    if (!hold && after !== rest) out.push([t1, after, .3]);
    return out.sort((x, y) => x[0] - y[0]); };
  a0.acts.slice().sort((x, y) => x[0] - y[0]).forEach(([t0, name, opt]) => {
    const mk = ACTS[name]; if (!mk) return; const D = mk(opt || {}), t1 = t0 + D.dur, hold = !!(D.hold || (opt && opt.hold));
    if (D.poses) poses = merge(poses, D.poses, t0, t1, hold);
    if (D.legs) { legs = merge(legs, D.legs, t0, t1, hold); usedLegs = true; }
    if (D.exprs) { exprs = merge(exprs, D.exprs, t0, t1, hold); usedEx = true; }
    if (D.jump) D.jump.forEach(([dt, v]) => jumpK.push([t0 + dt, v]));
    if (D.shake) D.shake.forEach(([dt, v]) => shakeK.push([t0 + dt, v]));
    if (D.beats) D.beats.forEach(dt => beats.push(t0 + dt));
    (D.fx || []).forEach(f => fx.push(Object.assign({}, f, f.t != null ? { t: t0 + f.t } : {}, f.t0 != null ? { t0: t0 + f.t0, t1: t0 + f.t1 } : {})));
  });
  a.poses = poses; delete a.arms;
  if (usedLegs) { a.legPoses = legs; delete a.legs; }
  if (usedEx) { a.exprs = exprs; delete a.expr; }
  if (beats.length) a.beats = beats.sort((x, y) => x - y);
  if (jumpK.length) { const K = [[0, 0]]; jumpK.sort((x, y) => x[0] - y[0]).forEach(k => K.push(k)); a.jump = { k: K, e: 'io' }; }
  if (shakeK.length) { const K = [[0, 0]]; shakeK.sort((x, y) => x[0] - y[0]).forEach(([t, v]) => { K.push([t - .001, 0], [t, v], [t + .3, 0]); }); a.shake = { k: K, e: 'o' }; }
  a.__actfx = fx;
  CACHE.set(a0, a); return a;
}

// ---------- effects on the character card (canvas px) ----------
const INK = '#1a1016';
function where(at, an, feet) {
  if (!an) return null;
  if (at === 'hand') return an.hand; if (at === 'handL') return an.handL; if (at === 'head') return an.head;
  if (at === 'foot0' || at === 'foot1') return feet && feet[+at[4]];
  if (at === 'ground') return feet && feet[0] && feet[1] ? [(feet[0][0] + feet[1][0]) / 2, Math.max(feet[0][1], feet[1][1]) + 20] : null;
  if (at === 'body') return an.head && feet && feet[0] ? [an.head[0], (an.head[1] + feet[0][1]) / 2] : an.head;
  return null; }
// a white crescent that trails a fast limb: wide at the limb, tapering to nothing at the tail, inked edge
function smear(g, pts, W) {
  const n = pts.length; if (n < 3) return; let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (L < 50) return;
  const side = [[], []]; for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = W * Math.pow(i / (n - 1), 1.3);
    side[0].push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); side[1].push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  const path = () => { g.beginPath(); side[0].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) g.lineTo(side[1][i][0], side[1][i][1]); g.closePath(); };
  g.save(); g.lineJoin = 'round'; path(); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = 'rgba(170,200,255,.8)'; g.lineWidth = 4; g.beginPath(); pts.slice(Math.floor(n * .3)).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); }
// impact: an expanding double ring plus burst spikes, fading out
function ring(g, p, age, size, flat) {
  const k = age / .32; if (k < 0 || k > 1) return; const r = (60 + 230 * Math.pow(k, .6)) * size, sy = flat ? .32 : 1, a = 1 - k;
  g.save(); g.translate(p[0], p[1]); g.scale(1, sy); g.globalAlpha = a;
  [[r, 16 * (1 - k) + 3], [r * .72, 8 * (1 - k) + 2]].forEach(([rr, w]) => { g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.lineWidth = w + 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = w; g.strokeStyle = '#fffbe8'; g.stroke(); });
  if (!flat) for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + .3, r0 = r * 1.05, r1 = r * (1.25 + .2 * (i % 2)); g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineWidth = 9 * (1 - k) + 2; g.strokeStyle = '#fffbe8'; g.stroke(); }
  g.restore(); }
// wobble lines: stacked "(( ))" arcs either side, boiling at 12 fps like hand-drawn marks
function wiggle(g, p, R, T, k) {
  const step = Math.floor(T * 12); g.save(); g.lineCap = 'round';
  [-1, 1].forEach(sd => { for (let j = 0; j < 3; j++) { const jit = Math.sin(step * 2.7 + j * 1.9 + sd) * 10, x = p[0] + sd * (R * 1.15 + j * 34 + jit), y = p[1] + Math.cos(step * 1.3 + j) * 8, h = R * (.5 - j * .1);
    g.beginPath(); g.arc(x - sd * h * 1.4, y, h * 1.6, -Math.PI / 5 + (sd < 0 ? Math.PI : 0), Math.PI / 5 + (sd < 0 ? Math.PI : 0)); g.lineWidth = 16; g.strokeStyle = INK; g.globalAlpha = k; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); } });
  g.restore(); }

// past(dt) -> { an, feet } evaluated dt seconds ago (only called while a smear is live)
export function actFx(g, A, lt, T, an, feet, past) {
  const fx = A.__actfx; if (!fx || !fx.length) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  fx.forEach(f => {
    if (f.type === 'smear' && lt >= f.t0 && lt <= f.t1 + .05) { const pts = []; for (let k = 6; k >= 1; k--) { const P = past(k * .022); const q = P && where(f.limb, P.an, P.feet); if (q) pts.push(q); } const q0 = where(f.limb, an, feet); if (q0) pts.push(q0); smear(g, pts, f.w || 50); }
    if (f.type === 'ring' && lt >= f.t && lt <= f.t + .32) { const p = where(f.at, an, feet); if (p) ring(g, p, lt - f.t, f.size || 1, f.flat); }
    if (f.type === 'wiggle' && lt >= f.t0 && lt <= f.t1) { const p = where(f.at, an, feet), R = (an && an.headR) || 120, k = Math.min(1, (lt - f.t0) / .06, (f.t1 - lt) / .1); if (p) wiggle(g, p, f.at === 'body' ? R * 1.6 : R, T, k); }
  });
  g.restore(); }
