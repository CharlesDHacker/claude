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
  kick: o => { const f = side(o); return { dur: 1.0, cyc: .5,
    poses: [[0, 'guard', .14], [.2, 'balance', .09], [.78, R, .3]],
    legs: [[0, 'dip', .14], [.2, f ? 'kickL' : 'kickR', .09], [.78, 'stand', .32]],
    exprs: [[0, 'determined'], [.2, 'fierce'], [.85, R]],
    fx: [{ type: 'smear', limb: 'foot' + f, t0: .17, t1: .36, w: 70 }, { type: 'hit', at: 'foot' + f, t: .29, size: 1.2 }], shake: [[.29, .5]] }; },
  // straight punch: pull the fist back, lunge and fire, impact at the fist
  punch: o => { const f = side(o); return { dur: .95, cyc: .4,
    poses: [[0, 'windup', .15], [.22, f ? 'punchL' : 'punch', .07], [.78, R, .3]],
    legs: [[0, 'ready', .15], [.22, f ? 'lungeR' : 'lunge', .08], [.78, 'stand', .34]],
    exprs: [[0, 'grit'], [.22, 'battlecry'], [.88, R]],
    fx: [{ type: 'smear', limb: f ? 'handL' : 'hand', t0: .19, t1: .34, w: 56 }, { type: 'hit', at: f ? 'handL' : 'hand', t: .29, size: o.size ?? 1 }], shake: [[.29, .4]] }; },
  // jump: squash down, launch with arms up, land in a squash, stand
  jump: o => { const H = o.h ?? .8; return { dur: 1.0, cyc: .85,
    poses: [[0, 'fists', .1], [.15, o.arms || 'up', .1], [.78, R, .3]],
    legs: [[0, 'dip', .1], [.15, 'jump', .1], [.6, 'dip', .07], [.8, 'stand', .25]],
    exprs: o.expr ? [[0, o.expr], [.9, R]] : null,
    jump: [[.15, 0], [.36, H], [.6, 0]],
    fx: [{ type: 'ring', at: 'ground', t: .61, size: .9, flat: 1 }] }; },
  cheer: o => Object.assign(ACTS.jump({ arms: 'cheer', expr: 'excited', h: o.h ?? .55 }), {}),
  // stomp: lift a leg, slam it down, the ground rings and the body shakes
  stomp: o => { const f = side(o); return { dur: .95, cyc: .62,
    poses: [[0, 'fists', .12], [.26, 'fists', .06], [.8, R, .3]],
    legs: [[0, f ? 'stepL' : 'stepR', .14], [.26, 'brace', .06], [.8, 'stand', .3]],
    exprs: [[0, 'grit'], [.26, 'battlecry'], [.85, R]],
    fx: [{ type: 'ring', at: 'foot' + f, t: .3, size: 1.5, flat: 1 }, { type: 'wiggle', at: 'body', t0: .3, t1: .7 }], shake: [[.3, .7]] }; },
  // flex: dip, pop into a double-bicep flex, strain wobble lines, hold
  flex: o => ({ dur: o.len ?? 1.4,
    poses: [[0, 'fists', .1], [.15, 'flex', .08], [(o.len ?? 1.4) - .3, R, .3]],
    legs: [[0, 'dip', .1], [.15, o.wide ? 'wide' : 'stand', .1], [(o.len ?? 1.4) - .3, 'stand', .3]],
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
    fx: [{ type: 'hit', at: o.at || 'head', t: .02, size: o.size ?? .7, col: '#ffffff' }, { type: 'wiggle', at: 'body', t0: .05, t1: .6 }], shake: [[0, .8]] }),
  // slam: both fists overhead, smash down, ground rings
  slam: o => ({ dur: 1.0, cyc: .85,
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
  // ---- props and the body ----
  // eat: lift the held item to the mouth and bite, n times, chewing (cheeks) in between; o.item puts a prop in the hand for the shot
  eat: o => { const n = o.n ?? 3, P = [[0, 'hold', .12]], E = [[0, 'happy']], B = []; for (let i = 0; i < n; i++) { const t = .25 + i * .42; P.push([t, 'eat', .09], [t + .2, 'hold', .12]); B.push(t + .08); E.push([t + .02, 'laugh'], [t + .22, 'happy']); }
    const L = .25 + n * .42 + .2; P.push([L - .1, R, .3]); E.push([L, R]); return { dur: L, poses: P, exprs: E, beats: B, item: o.item, fx: [{ type: 'wiggle', at: 'head', t0: .3, t1: L - .2 }] }; },
  // grow: the character gets bigger in steps (each with a knee dip, a ring at the head and a spark); o.to = final scale, o.n = steps
  grow: o => { const n = o.n ?? 3, to = o.to ?? 1.5, S = [], L = [], F = []; for (let i = 0; i < n; i++) { const t = i * .45; S.push([t, 1 + (to - 1) * (i + 1) / n, .14]); L.push([t, 'dip', .06], [t + .14, 'stand', .2]); F.push({ type: 'ring', at: 'head', t: t + .1, size: .7 }, { type: 'glint', at: 'head', t: t + .12 }); }
    return { dur: n * .45 + .2, scale: S, legs: L, exprs: [[0, o.expr || 'excited']], fx: F, hold: 1 }; },
  // bonk: something lands on the head: squash down, eyes pop, stars spin round the head, recover
  bonk: o => ({ dur: 1.3, poses: [[0, 'cheeks', .05], [.9, R, .3]], legs: [[0, 'dip', .05], [.3, 'stand', .2]], exprs: [[0, 'shock'], [1.1, R]], squash: [[0, .72, .05], [.25, 1, .25]],
    fx: [{ type: 'hit', at: 'head', t: 0, size: .8, col: '#fff3a0' }, { type: 'stars', at: 'head', t0: .05, t1: 1.1 }], shake: [[0, .6]] }),
  // glint: a sparkle and ring on something being named (at: 'hand' | 'handL' | 'head')
  glint: o => ({ dur: .5, fx: [{ type: 'glint', at: o.at || 'hand', t: 0 }, { type: 'ring', at: o.at || 'hand', t: .02, size: .45 }] }),
  // show: hold the item up and present it, with a glint on it
  showoff: o => ({ dur: o.len ?? 1.2, poses: [[0, 'offer', .12], [(o.len ?? 1.2) - .25, R, .3]], exprs: [[0, 'excited'], [(o.len ?? 1.2) - .15, R]], item: o.item, beats: [.12],
    fx: [{ type: 'glint', at: 'hand', t: .14 }, { type: 'ring', at: 'hand', t: .16, size: .45 }] }),
  // ---- acting: reacting to what is being said, turning the body ----
  // embarrassed / mocked: shrink, cross the arms, turn the head and body away from the camera
  turnaway: o => { const L = o.len ?? 1.4, d = o.dir ?? 1; return { dur: L,
    poses: [[0, o.arms || 'cross', .16], [L - .25, R, .3]], legs: [[0, 'slump', .2], [L - .25, 'stand', .3]],
    exprs: [[0, o.expr || 'awkward'], [L - .15, R]], yaw: [[0, .95 * d, .22], [L - .25, R, .3]], beats: [.05] }; },
  // sheepish: hand to the back of the head, little head bob, slight turn
  sheepish: o => { const L = o.len ?? 1.3; return { dur: L,
    poses: [[0, 'temple', .15], [L - .25, R, .3]], exprs: [[0, o.expr || 'awkward'], [L - .15, R]], yaw: [[0, .35 * (o.dir ?? 1), .2], [L - .25, R, .3]], beats: [.2, .55] }; },
  // bow: a deep bow from the waist, eyes closed, held (o.len), then straighten (o.hold keeps the bow)
  bow: o => { const L = o.len ?? 1.4; return { dur: L, poses: [[0, 'idle', .2]], legs: [[0, 'dip', .2], [.3, 'stand', .3]], lean: [[0, o.deg ?? .5, .3], [L - .3, R, .35]],
    exprs: [[0, o.expr || 'closed'], [L - .2, R]], beats: [.25], hold: o.hold }; },
  // grab: reach out and clamp onto something, a flash at the hand, then the jolt goes through the body
  grab: o => ({ dur: o.len ?? 1.3, poses: [[0, 'reach', .12], [.18, 'grab', .05], [.32, 'strain', .08]], legs: [[0, 'stepR', .12], [.32, 'brace', .08]], lean: [[.32, -.12, .06], [.5, .05, .2]],
    exprs: [[0, 'determined'], [.32, 'hurt']], fx: [{ type: 'hit', at: 'hand', t: .2, size: 1.1, col: '#ff8aa8' }, { type: 'wiggle', at: 'body', t0: .32, t1: (o.len ?? 1.3) - .1 }], shake: [[.3, .9]], hold: 1 }),
  // stagger: rocked by a blow nobody sees: snap back, buckle, shudder, stay on the feet
  stagger: o => { const L = o.len ?? 1.5; return { dur: L, poses: [[0, 'strain', .05], [.5, 'fists', .2]], legs: [[0, 'brace', .05], [.35, 'dip', .15], [.8, 'brace', .3]],
    lean: [[0, -.22, .06], [.3, .18, .2], [.8, .04, .4]], exprs: [[0, 'hurt'], [.6, 'strain']], squash: [[.3, .9, .1], [.6, 1, .3]],
    fx: [{ type: 'hit', at: o.at || 'head', t: 0, size: o.size ?? 1.4, col: '#ffffff' }, { type: 'wiggle', at: 'body', t0: .05, t1: L - .1 }], shake: [[0, 1.0], [.35, .6]], hold: o.hold }; },
  // look: snap the body toward a direction (radians, + = character's left), hold or return
  look: o => { const L = o.len ?? 1.0; return { dur: L, yaw: [[0, o.yaw ?? .8, .14], [L - .2, R, .25]], exprs: o.expr ? [[0, o.expr], [L - .1, R]] : null, beats: [.02] }; },
  // turn and face another way for the rest of the shot (fighters squaring up in profile: yaw ~ +-1.5 with sideOK)
  turn: o => ({ dur: .3, yaw: [[0, o.yaw ?? 1.5, o.mv ?? .2]], hold: 1 }),
  // entrance: walk (or run) in from off-mark; from = 'L' | 'R' (world x), d = distance in metres
  enter: o => { const s = o.from === 'L' ? -1 : 1, d = o.d ?? 2.4, run = !!o.run, D = d / (run ? 3.2 : 1.5);
    return { dur: D + .3, pre: 1, move: [[0, [s * d, 0, 0], 0], [0, [0, 0, 0], D, 'lin']], walk: [0, D], flip: s > 0 ? [0, D] : null, views: [[0, 'side'], [D, o.end || 'front']],
      legs: [[D, 'dip', .06], [D + .12, 'stand', .2]], beats: [D] }; },
  // drop in from above: fall, squash on landing, ground ring, dust
  // collapse: all strength gone: arms drop limp, knees buckle into a squat, the body sags forward and stays down
  collapse: o => ({ dur: 1.0, hold: 1, poses: [[0, 'idle', .1]], legs: [[0, 'dip', .1], [.3, 'squat', .3]], exprs: [[0, 'pain']], lean: [[0, .15, .15], [.3, .45, .35]],
    fx: [{ type: 'wiggle', at: 'body', t0: .05, t1: .5 }], shake: [[0, .4]] }),
  drop: o => { const H = o.h ?? 3; return { dur: .9, pre: 1, move: [[0, [0, H, 0], 0], [0, [0, 0, 0], .32, 'i']],
    poses: [[0, 'up', .05], [.32, 'fists', .06], [.75, R, .25]], legs: [[0, 'jump', .05], [.32, 'squat', .05], [.75, 'stand', .25]],
    fx: [{ type: 'ring', at: 'ground', t: .33, size: 1.4, flat: 1 }], shake: [[.33, .6]] }; },
  // walk off: the reverse of enter
  exit: o => { const s = o.to === 'L' ? -1 : 1, d = o.d ?? 2.6, run = !!o.run, D = d / (run ? 3.2 : 1.5);
    return { dur: D + .1, move: [[0, [s * d, 0, 0], D, 'lin']], walk: [0, D + .1], flip: s < 0 ? [0, D + .1] : null, views: [[0, 'side']], hold: 1 }; },
};

const restAt = (track, t) => { let r = track[0][1]; for (const k of track) if (k[0] <= t + 1e-6) r = k[1]; return r; };
const CACHE = new WeakMap();
// keyed numeric track from turn keys: each key [t, value, moveTime] eases from the previous value to this one over moveTime
const keyed = (base, keys, e) => { let v = base; const K = [[0, base]]; keys.sort((x, y) => x[0] - y[0]).forEach(([t, val, mv]) => { K.push([t, v], [t + (mv || .2), val, e]); v = val; }); return { k: K, e: 'io' }; };
export function expandActs(a0) {
  if (!a0 || !a0.acts || !a0.acts.length) return a0;
  if (CACHE.has(a0)) return CACHE.get(a0);
  const a = Object.assign({}, a0); delete a.acts;
  let poses = a0.poses ? a0.poses.map(k => k.slice()) : [[0, a0.arms || 'idle']];
  let legs = a0.legPoses ? a0.legPoses.map(k => k.slice()) : [[0, a0.legs || 'stand']];
  let exprs = a0.exprs ? a0.exprs.map(k => k.slice()) : [[0, a0.expr && a0.expr !== 'auto' ? a0.expr : null]];
  const leanK = [], scaleK = [], squashK = [], jumpK = [], shakeK = [], fx = [], beats = (a0.beats || []).slice(), yawK = [], movK = [], walkW = [], views = [], flipW = []; let usedLegs = false, usedEx = false, preMove = null;
  const merge = (track, keys, t0, t1, hold, rest0) => {
    const rest = rest0 ?? restAt(track, t0), after = restAt(track, t1 - 1e-6);
    const out = track.filter(k => k[0] < t0 - 1e-6 || k[0] >= t1).concat(keys.filter(k => !(hold && k[1] === R)).map(k => [t0 + k[0], k[1] === R ? rest : k[1], k[2]]));
    if (!hold && after !== rest) out.push([t1, after, .3]);
    return out.sort((x, y) => x[0] - y[0]); };
  // repeats: {n: 3} or {until: t} fires the action again every cycle (a kick flurry, a chewing loop); the rest pose is the one before the first
  const list = [];
  a0.acts.slice().sort((x, y) => x[0] - y[0]).forEach(([t0, name, opt]) => { const mk = ACTS[name]; if (!mk) return; opt = opt || {}; const D = mk(opt), cyc = opt.every ?? D.cyc ?? D.dur;
    const n = opt.n ?? (opt.until != null ? Math.max(1, Math.floor((opt.until - t0 - D.dur) / cyc) + 1) : 1);
    for (let i = 0; i < n; i++) list.push({ t0: t0 + i * cyc, D, opt, first: i === 0, grp: t0 }); });
  const rests = {};
  list.forEach(({ t0, D, opt, first, grp }) => {
    const t1 = t0 + D.dur, hold = !!(D.hold || opt.hold);
    if (first) rests[grp] = { p: restAt(poses, t0), l: restAt(legs, t0), e: restAt(exprs, t0) };
    const rs = rests[grp];
    if (D.poses) poses = merge(poses, D.poses, t0, t1, hold, rs.p);
    if (D.legs) { legs = merge(legs, D.legs, t0, t1, hold, rs.l); usedLegs = true; }
    if (D.exprs) { exprs = merge(exprs, D.exprs, t0, t1, hold, rs.e); usedEx = true; }
    if (D.jump) D.jump.forEach(([dt, v]) => jumpK.push([t0 + dt, v]));
    if (D.shake) D.shake.forEach(([dt, v]) => shakeK.push([t0 + dt, v]));
    if (D.beats) D.beats.forEach(dt => beats.push(t0 + dt));
    if (D.yaw) D.yaw.filter(k => !(hold && k[1] === R)).forEach(([dt, v, mv]) => yawK.push([t0 + dt, v === R ? 0 : v, mv]));
    if (D.move) { D.move.forEach(([dt, v, mv, e]) => movK.push([t0 + dt, v, mv, e])); if (D.pre && preMove == null) preMove = D.move[0][1]; }
    if (D.item && !a.hold) a.hold = D.item;
    if (D.scale) D.scale.forEach(([dt, v, mv]) => scaleK.push([t0 + dt, v, mv]));
    if (D.squash) D.squash.forEach(([dt, v, mv]) => squashK.push([t0 + dt, v, mv]));
    if (D.lean) D.lean.filter(k => !(hold && k[1] === R)).forEach(([dt, v, mv]) => leanK.push([t0 + dt, v === R ? 0 : v, mv]));
    if (D.walk) walkW.push([t0 + D.walk[0], t0 + D.walk[1]]);
    if (D.flip) flipW.push([t0 + D.flip[0], t0 + D.flip[1]]);
    if (D.views) D.views.forEach(([dt, v]) => views.push([t0 + dt, v]));
    (D.fx || []).forEach(f => fx.push(Object.assign({}, f, f.t != null ? { t: t0 + f.t } : {}, f.t0 != null ? { t0: t0 + f.t0, t1: t0 + f.t1 } : {})));
  });
  a.poses = poses; delete a.arms;
  if (usedLegs) { a.legPoses = legs; delete a.legs; }
  if (usedEx) { a.exprs = exprs; delete a.expr; }
  if (beats.length) a.beats = beats.sort((x, y) => x - y);
  if (jumpK.length) { const K = [[0, 0]]; jumpK.sort((x, y) => x[0] - y[0]).forEach(k => K.push(k)); a.jump = { k: K, e: 'io' }; }
  if (shakeK.length) { const K = [[0, 0]]; shakeK.sort((x, y) => x[0] - y[0]).forEach(([t, v]) => { K.push([t - .001, 0], [t, v], [t + .3, 0]); }); a.shake = { k: K, e: 'o' }; }
  if (yawK.length) { const b = typeof a0.yaw3 === 'number' ? a0.yaw3 : 0; a.yaw3 = keyed(b, yawK.map(([t, v, mv]) => [t, b + v, mv]), 'o'); }
  // moves are offsets from the actor's own position; an entrance starts off-mark from the top of the shot
  if (movK.length && Array.isArray(a0.p) && a0.p.every(v => typeof v === 'number')) { const P0 = a0.p;
    a.p = [0, 1, 2].map(j => { let v = preMove ? preMove[j] : 0; const K = [[0, P0[j] + v]]; movK.sort((x, y) => x[0] - y[0]).forEach(([t, d, mv, e]) => { if (!mv) { if (d[j] !== v) K.push([t, P0[j] + d[j]]); v = d[j]; return; } K.push([t, P0[j] + v], [t + mv, P0[j] + d[j], e]); v = d[j]; }); return { k: K, e: 'io' }; }); }
  const win = W => ({ k: [[0, 0]].concat(...W.sort((x, y) => x[0] - y[0]).map(([s, e]) => s <= 0 ? [[0, 1], [e, 1], [e + .001, 0]] : [[s - .001, 0], [s, 1], [e, 1], [e + .001, 0]])).filter((k, i, A) => !(i === 0 && A[1] && A[1][0] === 0)), e: 'io' });
  if (walkW.length) a.walk = win(walkW);
  if (flipW.length) a.flip = win(flipW);
  if (views.length) { const V = [[0, a0.view || 'front']]; views.sort((x, y) => x[0] - y[0]).forEach(k => { if (k[0] <= 1e-6) V[0] = [0, k[1]]; else V.push(k); }); a.views = V; }
  if (scaleK.length && typeof a0.h === 'number') a.h = keyed(a0.h, scaleK.map(([t, v, mv]) => [t, a0.h * v, mv]), 'o');
  if (squashK.length) a.sqY = keyed(1, squashK, 'o');
  if (leanK.length) { const b = typeof a0.lean === 'number' ? a0.lean : 0; a.lean = keyed(b, leanK.map(([t, v, mv]) => [t, b + v, mv]), 'o'); }
  if (a.lively == null) a.lively = 1;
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

// glint: a four-point sparkle that pops and spins away
function glint(g, p, age, R) { const k = age / .45; if (k < 0 || k > 1) return; const s = R * (k < .2 ? k / .2 : 1 - (k - .2) / .8 * .6) * .9, a = 1 - Math.max(0, (k - .6) / .4);
  g.save(); g.translate(p[0] + R * .4, p[1] - R * .9); g.rotate(k * 1.2); g.globalAlpha = a; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .18 : s, an = i / 8 * Math.PI * 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fffbe0'; g.fill(); g.beginPath(); g.arc(0, 0, s * .16, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.restore(); }
// stars: little yellow stars orbiting the head (dizzy after a bonk)
function stars(g, p, R, T, k) { g.save(); for (let i = 0; i < 5; i++) { const an = T * 7 + i / 5 * Math.PI * 2, x = p[0] + Math.cos(an) * R * 1.3, y = p[1] - R * .55 + Math.sin(an) * R * .35, s = R * .2 * (Math.sin(an) > 0 ? 1 : .7);
    g.save(); g.translate(x, y); g.rotate(an); g.globalAlpha = k; g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? s * .45 : s, a2 = j / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); } g.closePath();
    g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffd83a'; g.fill(); g.restore(); } g.restore(); }

// past(dt) -> { an, feet } evaluated dt seconds ago (only called while an effect needs it)
// returns screen-size impact bursts as [[t, [x, y] card px, size, colour]]; the engine places them in the scene and draws them over everything
export function actFx(g, A, lt, T, an, feet, past) {
  const fx = A.__actfx, hits = []; if (!fx || !fx.length) return hits;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  fx.forEach(f => {
    if (f.type === 'smear' && lt >= f.t0 && lt <= f.t1 + .05) { const pts = []; for (let k = 6; k >= 1; k--) { const P = past(k * .022); const q = P && where(f.limb, P.an, P.feet); if (q) pts.push(q); } const q0 = where(f.limb, an, feet); if (q0) pts.push(q0); smear(g, pts, f.w || 50); }
    if (f.type === 'ring' && lt >= f.t && lt <= f.t + .32) { const p = where(f.at, an, feet); if (p) ring(g, p, lt - f.t, (f.size || 1) * 1.35, f.flat); }
    if (f.type === 'hit' && lt >= f.t && lt <= f.t + .7) { const d = lt - f.t, P = d > .005 ? past(d) : { an, feet }, p = P && where(f.at, P.an, P.feet); if (p) hits.push([f.t, p, f.size ?? 1, f.col]); }
    if (f.type === 'glint' && lt >= f.t && lt <= f.t + .45) { const p = where(f.at, an, feet); if (p) glint(g, p, lt - f.t, (an && an.headR) || 120); }
    if (f.type === 'stars' && lt >= f.t0 && lt <= f.t1) { const p = where('head', an, feet), k = Math.min(1, (lt - f.t0) / .08, (f.t1 - lt) / .15); if (p) stars(g, p, (an && an.headR) || 120, T, k); }
    if (f.type === 'wiggle' && lt >= f.t0 && lt <= f.t1) { const p = where(f.at, an, feet), R = (an && an.headR) || 120, k = Math.min(1, (lt - f.t0) / .06, (f.t1 - lt) / .1); if (p) wiggle(g, p, f.at === 'body' ? R * 1.6 : R, T, k); }
  });
  g.restore(); return hits; }
