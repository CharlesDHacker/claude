// MR04 — Final Destination recap. Every line staged: hosts in the theater lobby, story beats in their own sets.
// Staging rules: no needless running, real punches in fights, falls when hurt, deaths implied (cut away), no clipping.
import * as THREE from 'three';
import { Actor } from './lib/rig.js';
import { pathCam, orbitCam, ss, cl, mix } from './lib/shot.js';
import { LOOKS } from './cast.js';
import { buildLobby } from './sets/lobby.js';
import { buildAirport } from './sets/airport.js';
import { buildCabin } from './sets/cabin.js';
import { buildStreet } from './sets/street.js';
import { buildBath, buildFuneral, buildKitchen, buildWoods } from './sets/rooms.js';
import { buildRail } from './sets/rail.js';
import { buildParis } from './sets/paris.js';
import { fire, explosion, sparks, arc, rain, lightning, puddle, smokeColumn } from './lib/fx.js';
import { mat, glow, box, plane, textTex } from './lib/kit.js';
import { car as makeCar } from './lib/outdoor.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SETS = { lobby: buildLobby, airport: buildAirport, cabin: buildCabin, street: buildStreet, bath: buildBath, funeral: buildFuneral, kitchen: buildKitchen, woods: buildWoods, rail: buildRail, paris: buildParis };

// ---------------- helpers ----------------
const A = (c, n, x, z, yaw, keys = {}, o = {}) => new Actor(n, LOOKS[n], { dur: c.dur, x, z, yaw, keys, ...o });
const win = (t, a, b) => t >= a && t < b;
const pulse = (t, at, d = .5) => { const a = t - at; return a < 0 ? 0 : Math.exp(-a / d); };
const flashG = (t, at, k = .7, d = .25, col = [1, .85, .6]) => ({ flash: k * pulse(t, at, d), flashCol: col });
const PREMO = { sat: .6, tint: [1.08, .9, .78, .3], vig: .58, lift: [.02, .008, 0] };
const glassOf = g => { const out = []; g.traverse(o => { if (o.isMesh && o.material === g.userData.glassM) out.push(o); }); return out; };
// cabin seat helper (rows count from the rear; seats face -z / the front of the plane)
const SX = [-1.5, -1.02, -.54, .54, 1.02, 1.5], SZ = r => 3.8 - .82 * r;
const seated = (c, n, r, i, keys = {}) => A(c, n, SX[i], SZ(r) - .05, Math.PI, { mode: [[0, 'sit']], arms: [[0, 'armrest', 'armrest']], ...keys });

// ---------------- hosts (theater lobby) ----------------
function hosts(c, o = {}) {
  const dur = c.dur;
  const ol = new Actor('ollie', LOOKS.ollie, { dur, x: o.ox ?? -.45, z: o.oz ?? .2, yaw: o.oyaw ?? .35, keys: o.ollie || {}, talk: t => c.voice('ollie', c.T0 + t) });
  const ke = new Actor('kernel', LOOKS.kernel, { dur, x: o.kx ?? .45, z: o.kz ?? .25, yaw: o.kyaw ?? -.35, keys: o.kernel || {}, talk: t => c.voice('kernel', c.T0 + t) });
  return { ollie: ol, kernel: ke };
}
const lobby = (c, o, cam, extra = {}) => ({ set: 'lobby', actors: hosts(c, o), cam, ...extra });
// lobby seat row (row of three theater seats): local -> world
const LS = { o: [2.9, -1.6], ry: -Math.PI / 2 + .25 };
const ls = (lx, lz, y = 0) => { const c = Math.cos(LS.ry), s = Math.sin(LS.ry); return [LS.o[0] + lx * c + lz * s, y, LS.o[1] - lx * s + lz * c]; };
const twoShot = (k = {}) => orbitCam(V(0, 1.12, .22), [[0, k.d0 ?? 3.5, k.a0 ?? .05, k.h0 ?? .28, k.f ?? 38], [k.T ?? 3, k.d1 ?? 3.25, k.a1 ?? -.04, k.h1 ?? .24]]);
const kernelClose = (k = {}) => orbitCam(V(.45, .88, .25), [[0, k.d0 ?? 2.0, k.a0 ?? -.12, k.h0 ?? .2, 36], [k.T ?? 2, k.d1 ?? 1.8, k.a1 ?? -.18, k.h1 ?? .17]]);

export const SHOTS = {};

// F01 — cold open: the plane explodes beyond the terminal glass; then he is already standing up to get off.
SHOTS.F01 = [
  { at: 0, build: c => { const S = c.set('airport', { parked: false }); const pl = S.flying;
    const ex = explosion(S.scene, V(0, 0, 0), 1.9, { size: 22, light: 0, nd: 30 });
    const fl = new THREE.PointLight(0xff9a50, 0, 40, 1.2); fl.position.set(0, 4, -8); S.scene.add(fl);
    const P = t => V(70 - 26 * t, 26 + 6 * t, -190);
    return { set: 'airport', setOpt: { parked: false }, noDepth: ex.objs,
      actors: { a: A(c, 'alex', -.6, -5.55, Math.PI, { look: [[0, [-10, 30, -190]], [1.9, [20, 32, -190]]], expr: [[0, 'neutral'], [1.95, 'shock']], jolt: [[1.95, .9]], arms: [[0, 'rest', 'rest'], [2.0, 'shield', 'shield']], tremble: [[2.1, .6]] }) },
      update(t) { pl.visible = t < 1.9; pl.position.copy(P(t)); pl.rotation.z = -.12; ex.g.position.copy(P(1.9)); ex.update(t); fl.intensity = 60 * pulse(t, 1.9, .6) + 8 * win(t, 1.9, 9); },
      grade: t => flashG(t, 1.9, .55, .3, [1, .7, .4]),
      cam: pathCam([[0, [.6, 1.35, -2.2], [-3, 8, -60], 46], [3, [.4, 1.25, -2.6], [-3, 9, -60], 44]], { shake: t => .05 * pulse(t, 2.05, .5) }) }; } },
  { at: 3.0, build: c => ({ set: 'cabin',
      actors: { a: A(c, 'alex', -1.02, SZ(4) - .05, Math.PI, { mode: [[0, 'sit'], [.35, 'stand', { dur: .5 }]], path: [[0, -1.02, SZ(4) - .05], [.4, -1.02, SZ(4) - .05], [.9, -1.02, SZ(4) - .38], [1.5, -.1, SZ(4) - .38], [2.2, 0, SZ(4) - 1.3]], face: [[0, Math.PI]], expr: [[0, 'scared']], look: [[0, 'cam']], arms: [[0, 'armrest', 'armrest'], [.4, 'rest', 'rest']] }),
        t: seated(c, 'tod', 4, 0, { look: [[0, 'a']], expr: [[0, 'surprised']] }), p: seated(c, 'pass1', 5, 1), q: seated(c, 'pass2', 3, 3), r: seated(c, 'pass3', 5, 4) },
      cam: pathCam([[0, [.15, 1.45, SZ(5) - 1.6], [-.6, 1.1, SZ(4)], 44], [2.2, [.1, 1.45, SZ(5) - 1.9], [-.2, 1.2, SZ(4) - 1], 42]]) }) },
];

// F02–F06 — host bit: hide behind the cup holder, don't touch the poster
SHOTS.F02 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'excited'], [1.0, 'cheer']], arms: [[0, 'up', 'up', { hand: 'fist' }], [.9, 'cheer', 'cheer']], hop: [[.15, .12], [1.1, .1], [1.7, .1]], look: [[0, 'cam']] },
  ollie: { expr: [[0, 'deadpan']], arms: [[0, 'cross', 'cross']], look: [[0, 'kernel']] },
}, twoShot({ d0: 3.6, d1: 3.3 })) };
SHOTS.F03 = { build: c => lobby(c, {
  ollie: { expr: [[0, 'stern']], arms: [[0, 'rest', 'rest'], [.45, 'rest', 'point', { R: { at: ls(0, 0, .7) } }], [2.3, 'hip', 'hip']], look: [[0, 'kernel'], [.45, ls(0, 0, .7)], [1.6, 'kernel']] },
  kernel: { expr: [[0, 'surprised'], [1.4, 'nervous']], look: [[0, 'ollie'], [.9, ls(0, 0, .7)], [2.2, 'ollie']], arms: [[0, 'rest', 'rest'], [1.4, 'chin', 'rest']] },
}, orbitCam(V(.4, 1.12, .0), [[0, 3.7, .55, .3, 40], [3.2, 3.5, .62, .28]])) };
SHOTS.F04 = { build: c => { const K = ls(0, .04); return { set: 'lobby',
  actors: { kernel: new Actor('kernel', LOOKS.kernel, { dur: c.dur, x: K[0], z: K[2], yaw: LS.ry, talk: t => c.voice('kernel', c.T0 + t),
    keys: { mode: [[0, 'sit', { seat: .5 }]], lean: [[0, .32, -.12]], expr: [[0, 'scared']], arms: [[0, 'reach', 'reach', { L: { at: ls(.27, .14, .67) }, R: { at: ls(.31, .02, .66) } }]], look: [[0, 'cam']], tremble: [[0, .8]] } }) },
  cam: pathCam([[0, ls(1.55, .55, .78), ls(.1, .05, .82), 34], [2.6, ls(1.4, .5, .76), ls(.1, .05, .82), 32]]) }; } };
SHOTS.F05 = { build: c => lobby(c, {
  ox: -1.1, oz: -.6, oyaw: -2.2, kx: -2.15, kz: -1.55, kyaw: -2.6,
  ollie: { expr: [[0, 'tired'], [1.15, 'stern']], arms: [[0, 'rest', 'rest'], [1.15, 'rest', 'push']], look: [[0, 'cam'], [1.05, 'kernel']], face: [[0, 'cam'], [1.0, 'kernel']] },
  kernel: { expr: [[0, 'excited'], [1.35, 'surprised']], arms: [[0, 'reach', 'rest', { L: { at: [-2.48, .95, -2.12] } }], [1.4, 'up', 'up']], face: [[0, [-2.6, -2.4]], [1.5, 'ollie']], look: [[0, [-2.6, 1.0, -2.4]], [1.45, 'ollie']], jolt: [[1.35, .5]] },
}, pathCam([[0, [-.2, 1.35, 1.2], [-1.7, 1.0, -1.5], 42], [3.3, [-.35, 1.32, 1.0], [-1.75, 1.0, -1.55], 40]])) };
SHOTS.F06 = { build: c => lobby(c, {
  ox: -1.1, oz: -.6, oyaw: -2.2, kx: -2.15, kz: -1.55, kyaw: -2.6,
  kernel: { expr: [[0, 'nervous']], arms: [[0, 'up', 'up']], path: [[0, -2.15, -1.55], [.3, -2.15, -1.55], [1.6, -1.9, -.8]], face: [[0, [-2.6, -2.4], { strafe: true }]], look: [[0, [-2.6, 1.1, -2.4]], [1.5, 'cam']], tremble: [[0, .6]] },
  ollie: { expr: [[0, 'deadpan']], arms: [[0, 'cross', 'cross']], look: [[0, 'kernel']], face: [[0, 'kernel']] },
}, orbitCam(t => V(mix(-2.15, -1.9, ss(.3, 1.6, t)), .95, mix(-1.55, -.8, ss(.3, 1.6, t))), [[0, 2.5, .45, .25, 38], [3, 2.3, .35, .22]])) };

// F07 — boarding at gate 31: the class walks to the door (walking pace)
SHOTS.F07 = { build: c => { const S = c.set('airport', {}); const g = [['alex', 6.8, 1.0], ['clear', 6.1, 1.5], ['carter', 7.4, 1.9], ['terry', 6.6, 2.5], ['tod', 5.9, 2.9], ['billy', 7.2, 3.2], ['lewton', 6.4, 3.8]];
  const actors = {}; g.forEach(([n, x, z], i) => { const d = .25 * i; actors[n] = A(c, n, x, z, Math.PI, { path: [[0, x, z], [d, x, z], [4.4, x + 1.0 - .02 * i, z - 4.4]], expr: [[0, i % 3 === 0 ? 'calm' : i % 3 === 1 ? 'happy' : 'neutral']], look: [[0, null], [1.5 + i * .2, i % 2 ? g[i - 1][0] : null]] }); });
  actors.att = A(c, 'attendant', 9.85, -2.8, -.5, { expr: [[0, 'happy']], arms: [[0, 'rest', 'wave']], look: [[0, 'alex']] });
  return { set: 'airport', actors, cam: pathCam([[0, [5.0, 1.5, -3.6], [7.0, 1.2, 1.0], 46], [4.1, [5.1, 1.5, -3.8], [7.8, 1.2, -1.6], 46]]) }; } };

// F08 — the premonition: dozing, the wall rips open, fire down the aisle, white
const cabinCast = (c, k = {}) => ({
  a: seated(c, 'alex', 4, 1, k.alex), t: seated(c, 'tod', 4, 0, k.tod), cl: seated(c, 'clear', 6, 2, k.clear), ca: seated(c, 'carter', 3, 4, k.carter), te: seated(c, 'terry', 3, 5, k.terry),
  b: seated(c, 'billy', 5, 3, k.billy), l: seated(c, 'lewton', 2, 3, k.lewton), p1: seated(c, 'pass1', 5, 0, k.p1), p2: seated(c, 'pass2', 2, 1, k.p2), p3: seated(c, 'pass3', 6, 4, k.p3), p4: seated(c, 'pass4', 7, 2, k.p4), s1: seated(c, 'student1', 3, 0, k.s1), s2: seated(c, 'student2', 6, 5, k.s2),
});
const panicK = (t0, e = 'scream', arms = 'flail') => ({ expr: [[0, 'neutral'], [t0, e]], arms: [[0, 'armrest', 'armrest'], [t0, arms, arms]], tremble: [[t0, 1]], jolt: [[t0, .6]] });
SHOTS.F08 = [
  { at: 0, build: c => ({ set: 'cabin', actors: cabinCast(c, { alex: { expr: [[0, 'tired'], [1.2, 'sleep']], tilt: [[0, 0], [1.3, .28]], lean: [[0, 0, 0], [1.3, .1, -.08]], arms: [[0, 'lap', 'lap']] }, tod: { look: [[0, 1.6]] } }),
      cam: pathCam([[0, [-.12, 1.28, SZ(5) + .08], [-1.02, 1.0, SZ(4) - .05], 40], [2.6, [-.18, 1.24, SZ(5) + .12], [-1.02, .98, SZ(4) - .05], 34]]) }) },
  { at: 2.5, build: c => { const S = c.set('cabin'); const pz = SZ(4) + .2; const pan = S.panels.reduce((b, p) => Math.abs(p.userData.z - pz) < Math.abs(b.userData.z - pz) ? p : b);
    const sp = sparks(S.scene, V(-1.75, 1.5, pan.userData.z), { n: 60, speed: 3, col: 0xffc070 });
    // oxygen masks drop from the PSU rail
    const masks = []; for (let r = 1; r < 9; r++) for (const s of [-1, 1]) { const m = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .08, 12), mat({ color: 0xf0d020, rough: .5 })); m.add(cup); const tube = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .5, 5), mat({ color: 0xeeeeee })); tube.position.y = .27; m.add(tube); m.position.set(s * 1.1, 1.62, SZ(r) - .35); S.scene.add(m); masks.push(m); }
    const T = 2.5;
    return { set: 'cabin', noDepth: sp.objs,
      actors: cabinCast(c, { alex: { expr: [[0, 'sleep'], [.2, 'shock'], [.7, 'scream']], arms: [[0, 'lap', 'lap'], [.6, 'shield', 'shield']], jolt: [[.2, .8]], tremble: [[.3, 1]] },
        tod: panicK(.25), clear: panicK(.4, 'panic', 'up'), carter: panicK(.3, 'scream', 'brace'), terry: panicK(.35, 'scream', 'head'), billy: panicK(.3, 'panic', 'flail'), lewton: panicK(.45, 'scared', 'brace'), p1: panicK(.2), p2: panicK(.5, 'scared', 'shield'), p3: panicK(.4, 'scream', 'head'), p4: panicK(.3, 'panic', 'up'), s1: panicK(.35), s2: panicK(.5, 'scared', 'brace') }),
      update(t) { pan.visible = t < .18; S.breachSky.visible = t >= .18; S.breachSky.position.set(-2.4, 1.1, pan.userData.z); sp.update(t, t > .15 && t < 1.2 ? 1 : 0);
        S.alert.forEach((l, i) => { l.intensity = t > .3 ? 5 * (.6 + .4 * Math.abs(Math.sin(t * 6 + i))) : 0; });
        masks.forEach((m, i) => { const k = ss(.35 + (i % 5) * .03, .6, t); m.position.y = 1.62 - .45 * k; m.rotation.z = Math.sin(t * 9 + i) * .25 * k; m.visible = k > .01; }); },
      grade: t => ({ ...PREMO, ...flashG(t, .18, .45, .2, [1, .95, .85]) }),
      cam: pathCam([[0, [.05, 1.62, SZ(9)], [-.3, 1.05, SZ(4)], 44], [2.7, [.08, 1.55, SZ(8.4)], [-.4, 1.0, SZ(4)], 42]], { shake: t => .035 + .03 * pulse(t, .2, .4) }) }; } },
  { at: 5.2, build: c => { const S = c.set('cabin'); const pz = SZ(4) + .2; const pan = S.panels.reduce((b, p) => Math.abs(p.userData.z - pz) < Math.abs(b.userData.z - pz) ? p : b);
    const fr = fire(S.scene, V(0, 0, 4), { n: 70, w: 2.8, d: 1.6, h: 2.2, light: 60, dist: 14, scale: 1.1 });
    const front = t => 4.2 - 3.2 * t;
    return { set: 'cabin', noDepth: fr.objs,
      actors: cabinCast(c, { alex: { expr: [[0, 'scream']], arms: [[0, 'shield', 'shield']], tremble: [[0, 1]], look: [[0, [0, 1.2, 4]]] },
        tod: { expr: [[0, 'scream']], arms: [[0, 'head', 'head']], tremble: [[0, 1]] }, clear: { expr: [[0, 'panic']], arms: [[0, 'shield', 'shield']], tremble: [[0, 1]] }, billy: { expr: [[0, 'scream']], arms: [[0, 'flail', 'flail']], tremble: [[0, 1]] },
        carter: { expr: [[0, 'scream']], arms: [[0, 'brace', 'brace']] }, terry: { expr: [[0, 'scream']], arms: [[0, 'head', 'head']] }, lewton: { expr: [[0, 'scared']], arms: [[0, 'shield', 'shield']] }, p1: { expr: [[0, 'scream']], arms: [[0, 'up', 'up']] }, p2: { expr: [[0, 'scream']], arms: [[0, 'shield', 'shield']] }, p3: { expr: [[0, 'panic']] }, p4: { expr: [[0, 'scream']] }, s1: { expr: [[0, 'scream']] }, s2: { expr: [[0, 'panic']] } }),
      update(t) { pan.visible = false; S.breachSky.visible = true; S.breachSky.position.set(-2.4, 1.1, pan.userData.z); fr.g.position.z = front(t); fr.update(t, ss(0, .3, t)); S.alert.forEach((l, i) => { l.intensity = 5 * (.6 + .4 * Math.abs(Math.sin(t * 6 + i))); }); },
      grade: t => ({ ...PREMO, flash: ss(2.0, 2.6, t), flashCol: [1, 1, 1] }),
      cam: pathCam([[0, [.05, 1.5, SZ(8.6)], [0, 1.2, 3], 46], [2.8, [.05, 1.45, SZ(8.8)], [0, 1.25, 1], 50]], { shake: t => .05 + .05 * ss(1.4, 2.4, t) }) }; } },
];
// F09 — he jolts awake. Everything is the same: the same seat, the same panel.
SHOTS.F09 = [
  { at: 0, build: c => ({ set: 'cabin', actors: cabinCast(c, { alex: { expr: [[0, 'sleep'], [.15, 'shock'], [1.2, 'scared']], jolt: [[.15, 1]], tilt: [[0, .28], [.2, 0]], arms: [[0, 'lap', 'lap'], [.2, 'armrest', 'armrest']], look: [[0, 'cam'], [.9, -1.57], [1.5, 2.6]], tremble: [[.2, .5]] }, tod: { look: [[0, 'a']], expr: [[0, 'surprised']] } }),
      cam: pathCam([[0, [-.18, 1.24, SZ(5) + .12], [-1.02, .98, SZ(4) - .05], 34], [2.1, [-.16, 1.25, SZ(5) + .1], [-1.0, 1.0, SZ(4) - .05], 36]], { shake: t => .02 * pulse(t, .15, .3) }) }) },
  { at: 2.1, build: c => { const S = c.set('cabin'); const pz = SZ(4) + .2; const pan = S.panels.reduce((b, p) => Math.abs(p.userData.z - pz) < Math.abs(b.userData.z - pz) ? p : b);
    return { set: 'cabin', actors: cabinCast(c, { alex: { expr: [[0, 'scared']], look: [[0, [-1.8, 1.4, pan.userData.z]]], tremble: [[0, .5]] }, tod: { expr: [[0, 'neutral']], look: [[0, 'a']] } }),
      cam: pathCam([[0, [.1, 1.5, SZ(6.5)], [-1.4, 1.2, SZ(4) + .2], 40], [2, [.05, 1.48, SZ(6.2)], [-1.5, 1.25, SZ(4) + .2], 36]]) }; } },
];
SHOTS.F10 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'panic']], arms: [[0, 'flail', 'flail']], hop: [[.1, .15], [.6, .15], [1.1, .15]], look: [[0, 'cam']], tremble: [[0, .7]] },
  ollie: { expr: [[0, 'surprised']], arms: [[0, 'rest', 'rest']], look: [[0, 'kernel']], lean: [[0, 0, 0], [.2, -.08, 0]] },
}, kernelClose({ d0: 2.2, d1: 1.7, a0: -.05, a1: -.1 })) };

// F11 — the fight in the aisle, thrown off the plane, five more follow
SHOTS.F11 = [
  { at: 0, build: c => { const hitA = [1.25, 2.35], hitC = [1.7, 2.9];
    return { set: 'cabin', actors: { ...cabinCast(c, { alex: {}, carter: {} }),
      a: A(c, 'alex', -.05, SZ(4) - .7, 0, { path: [[0, -.05, SZ(4) - .7], [.6, .0, SZ(4) - .7], [1.0, .0, SZ(4) - .55]], face: [[0, 0]], expr: [[0, 'yell'], [1.75, 'pain'], [2.05, 'angry'], [2.95, 'pain'], [3.2, 'angry']], arms: [[0, 'flail', 'flail'], [.9, 'guard', 'punch', { R: { hits: hitA, at: [0, 1.5, SZ(4) + .25] } }]], jolt: [[1.75, .8], [2.95, .7]], look: [[0, 'ca']] }),
      ca: A(c, 'carter', .54, SZ(3) - .05, Math.PI, { mode: [[0, 'sit'], [.2, 'stand', { dur: .4 }]], path: [[0, .54, SZ(3) - .05], [.3, .54, SZ(3) - .05], [.55, .54, SZ(3) - .38], [.95, .02, SZ(4) + .3]], face: [[0, Math.PI]], expr: [[0, 'angry'], [1.3, 'pain'], [1.55, 'yell'], [2.4, 'pain'], [2.6, 'yell']], arms: [[0, 'armrest', 'armrest'], [.3, 'rest', 'rest'], [.95, 'punch', 'guard', { L: { hits: hitC, at: [0, 1.5, SZ(4) - .55] } }]], jolt: [[1.3, .8], [2.4, .7]], look: [[0, 'a']] }) },
      cam: pathCam([[0, [.15, 1.55, SZ(6.2)], [0, 1.3, SZ(4)], 44], [3.8, [-.05, 1.5, SZ(6.0)], [0, 1.3, SZ(4)], 42]], { shake: t => .015 * (pulse(t, 1.3, .2) + pulse(t, 1.75, .2) + pulse(t, 2.4, .2) + pulse(t, 2.95, .2)) }) }; } },
  { at: 3.8, build: c => { const S = c.set('airport', {}); const door = S.door;
    const pa = [[0, 8.3, -6.9], [.3, 8.3, -6.9], [1.1, 8.25, -5.6], [2.6, 7.2, -3.6]], pc = [[0, 9.1, -7.6], [.5, 9.1, -7.6], [1.4, 9.05, -6.0], [2.8, 8.9, -4.2]];
    const sh = (who, dx) => (t, ctx) => { const q = ctx.actors[who].rootAt(t); return V(q[0] + dx, 1.28, q[1] + .05); };
    return { set: 'airport', update(t) { door.rotation.y = Math.PI / 2; },
      actors: { a: A(c, 'alex', 0, 0, 0, { path: pa, expr: [[0, 'angry'], [1.6, 'worried']], look: [[0, null], [1.2, [8.75, 1.6, -7]]], arms: [[0, 'rest', 'rest']] }),
        o: A(c, 'officer', 0, 0, 0, { path: pa.map(([t, x, z]) => [t, x + .5, z - .25]), expr: [[0, 'stern']], arms: [[0, 'hold', 'rest', { L: { at: sh('a', .22) } }]], look: [[0, 'a']] }),
        ca: A(c, 'carter', 0, 0, 0, { path: pc, expr: [[0, 'yell'], [2.0, 'angry']], look: [[0, 'a']], arms: [[0, 'rest', 'point', { R: { at: [8, 1.5, -3.6] } }], [1.6, 'cross', 'cross']] }),
        att: A(c, 'attendant', 0, 0, 0, { path: pc.map(([t, x, z]) => [t, x + .42, z - .35]), expr: [[0, 'stern']], arms: [[0, 'hold', 'rest', { L: { at: sh('ca', .22) } }]], look: [[0, 'ca']] }) },
      cam: pathCam([[0, [5.6, 1.55, -1.2], [8.6, 1.3, -5.6], 44], [2.8, [5.5, 1.55, -1.0], [8.0, 1.3, -4.2], 44]]) }; } },
  { at: 6.6, build: c => { const S = c.set('airport', {}); const door = S.door; const five = [['tod', 0], ['terry', .55], ['billy', 1.1], ['clear', 1.65], ['lewton', 2.2]];
    const ends = [[8.0, -3.6], [9.2, -4.1], [7.3, -3.0], [6.3, -2.6], [8.6, -4.6]];
    const actors = { a: A(c, 'alex', 6.6, -1.7, -2.4, { expr: [[0, 'worried'], [1.0, 'surprised']], look: [[0, [8.75, 1.5, -6]]] }), ca: A(c, 'carter', 5.5, -2.4, -2.0, { expr: [[0, 'angry']], arms: [[0, 'cross', 'cross']], look: [[0, 'a'], [1.5, [8.75, 1.5, -6]]] }) };
    five.forEach(([n], i) => { const [ex, ez] = ends[i]; const sx = 8.5 + (i % 2) * .5, sz = -6.9 - .68 * i, d = .4 * i, mx = 8.35 + .25 * (i % 3);
      const t1 = d + Math.hypot(mx - sx, -5.6 - sz) / 1.35, t2 = t1 + Math.hypot(ex - mx, ez + 5.6) / 1.35;
      actors[n] = A(c, n, sx, sz, 0, { path: [[0, sx, sz], [d, sx, sz], [t1, mx, -5.6], [t2, ex, ez]], expr: [[0, i === 3 ? 'sad' : 'worried']], look: [[0, null], [t1, 'a']] }); });
    return { set: 'airport', update(t) { door.rotation.y = Math.PI / 2; }, actors,
      cam: pathCam([[0, [6.0, 1.5, .4], [8.6, 1.25, -5.0], 42], [3.4, [6.1, 1.5, .6], [8.3, 1.25, -3.6], 44]]) }; } },
];

// F12 — at the window: Flight 180 takes off and explodes
const sevenAtWindow = (c, k) => { const L = [['alex', -1.7, -5.45], ['clear', -1.05, -5.5], ['carter', -.45, -5.45], ['terry', .55, -5.5], ['tod', 1.15, -5.45], ['billy', 1.8, -5.5], ['lewton', -2.1, -5.25]]; const out = {};
  L.forEach(([n, x, z], i) => out[n] = A(c, n, x, z, Math.PI, k(n, i))); return out; };
SHOTS.F12 = [
  { at: 0, build: c => { const S = c.set('airport', { parked: false }); const pl = S.flying; const P = t => V(80 - 24 * t, 22 + 7 * t, -200);
    const ex = explosion(S.scene, P(2.1), 2.1, { size: 24, light: 0, nd: 30 }); const fl = new THREE.PointLight(0xff9a50, 0, 30, 1.2); fl.position.set(0, 3, -7.5); S.scene.add(fl);
    return { set: 'airport', setOpt: { parked: false }, noDepth: ex.objs,
      actors: sevenAtWindow(c, (n, i) => ({ look: [[0, [40, 30, -200]], [2.1, [30, 36, -200]]], expr: [[0, 'worried'], [2.15 + i * .05, i % 2 ? 'shock' : 'scared']], jolt: [[2.15 + i * .04, .8]], arms: [[0, 'rest', 'rest'], [2.25 + i * .05, i % 3 === 0 ? 'shield' : i % 3 === 1 ? 'mouth' : 'face', i % 3 === 0 ? 'shield' : i % 3 === 1 ? 'mouth' : 'face']] })),
      update(t) { pl.visible = t < 2.1; pl.position.copy(P(t)); pl.rotation.z = -.15; ex.update(t); fl.intensity = 40 * pulse(t, 2.1, .7) + 6 * (t > 2.1); },
      grade: t => flashG(t, 2.1, .5, .3, [1, .7, .4]),
      cam: pathCam([[0, [.2, 1.55, -1.6], [6, 10, -60], 50], [3.0, [.1, 1.5, -2.0], [8, 11, -60], 48]], { shake: t => .04 * pulse(t, 2.3, .6) }) }; } },
  { at: 3.0, build: c => { const S = c.set('airport', { parked: false }); const ex = explosion(S.scene, V(8, 43, -200), -.9, { size: 24, light: 0 }); const fl = new THREE.PointLight(0xff8a40, 30, 14, 1.4); fl.position.set(.8, 2.5, -7.2); S.scene.add(fl);
    return { set: 'airport', setOpt: { parked: false }, noDepth: ex.objs,
      actors: sevenAtWindow(c, (n, i) => ({ expr: [[0, ['shock', 'scared', 'shock', 'cry', 'scared', 'shock', 'sad'][i]]], arms: [[0, i % 3 === 1 ? 'mouth' : 'rest', i % 3 === 1 ? 'mouth' : 'rest']], look: [[0, [8, 30, -200]]], tremble: [[0, .3]] })),
      update(t) { ex.update(t); fl.intensity = 26 + 8 * Math.sin(t * 17) * Math.sin(t * 7.3); },
      charLight: (P, t) => ({ ...P.light, dir: V(0, .35, -1).normalize(), sun: [1, .55, .25], amb: [.3, .28, .32] }),
      cam: pathCam([[0, [.9, 1.45, -7.6], [.0, 1.35, -5.5], 44], [1.9, [.9, 1.45, -7.4], [0, 1.35, -5.5], 42]]) }; } },
];
SHOTS.F13 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'scared']], arms: [[0, 'mouth', 'mouth'], [.6, 'rest', 'rest']], look: [[0, 'cam']], tremble: [[0, .5]] },
  ollie: { expr: [[0, 'grim']], look: [[0, 'kernel']], arms: [[0, 'rest', 'rest']] },
}, kernelClose({ d0: 1.75, d1: 1.6, a0: .15, a1: .1, h0: .12, h1: .1 })) };

// F14 — seven people cheated death; the terminal goes cold
SHOTS.F14 = { build: c => { const S = c.set('airport', { parked: false }); const sm = smokeColumn(S.scene, V(10, 30, -200), { scale: 10, h: 4, ns: 24 });
  const actors = { a: A(c, 'alex', -.4, -5.4, Math.PI, { look: [[0, [10, 30, -200]], [2.6, 'cam']], expr: [[0, 'sad'], [2.6, 'worried']] }),
    cl: A(c, 'clear', -4.45, -1.52, Math.PI, { mode: [[0, 'sit']], arms: [[0, 'lap', 'lap']], expr: [[0, 'sad']], look: [[0, 'a']] }),
    ca: A(c, 'carter', 2.9, -3.3, -2.3, { arms: [[0, 'pocket', 'pocket']], expr: [[0, 'grim']], look: [[0, 'a']] }),
    te: A(c, 'terry', 2.2, -3.9, -2.5, { arms: [[0, 'cross', 'cross']], expr: [[0, 'cry']] }),
    to: A(c, 'tod', -4.3, -4.3, 2.0, { expr: [[0, 'sad']], look: [[0, 'a']] }), b: A(c, 'billy', -5.0, -3.2, 2.2, { expr: [[0, 'scared']], arms: [[0, 'head', 'head']] }),
    l: A(c, 'lewton', 3.5, -1.52, Math.PI, { mode: [[0, 'sit']], arms: [[0, 'face', 'face']], expr: [[0, 'cry']] }) };
  return { set: 'airport', setOpt: { parked: false }, noDepth: sm.objs, actors,
    update(t) { sm.update(t, 1); },
    exposure: t => mix(.9, .62, ss(.5, 4, t)),
    grade: t => ({ tint: [.78, .9, 1.12, ss(.3, 3.5, t) * .55], sat: mix(1, .72, ss(.3, 3.5, t)), vig: mix(.36, .62, ss(.3, 4, t)) }),
    cam: pathCam([[0, [-.6, 1.6, 1.2], [-.6, 1.1, -4.6], 40], [4.5, [-1.2, 2.2, 4.2], [-.6, 1.0, -3.6], 46]]) }; } };

// F15 — Tod's bathroom: the leak, the slip (cut), the police tape
SHOTS.F15 = [
  { at: 0, build: c => { const S = c.set('bath'); const pd = puddle(S.scene, V(.78, 0, .28), { w: 1.8, d: 1.3, seed: 6 });
    return { set: 'bath', noDepth: pd.objs, update(t) { pd.update(.15 + .85 * ss(0, 2.4, t)); },
      cam: pathCam([[0, [.0, .32, 1.15], [1.0, .08, .3], 44], [2.4, [.1, .3, 1.05], [.95, .06, .3], 40]], { focus: () => 1.2, aperture: .004 }) }; } },
  { at: 2.4, build: c => { const S = c.set('bath'); const pd = puddle(S.scene, V(.78, 0, .28), { w: 1.8, d: 1.3, seed: 6 });
    return { set: 'bath', noDepth: pd.objs, update(t) { pd.update(1); },
      actors: { t: A(c, 'tod', .85, 1.25, Math.PI, { path: [[0, .85, 1.25], [1.3, .62, .45], [1.55, .62, .45], [1.85, .52, .2]], face: [[0, Math.PI]], expr: [[0, 'tired'], [1.45, 'shock'], [1.7, 'scream']], arms: [[0, 'rest', 'rest'], [1.45, 'flail', 'flail']], lean: [[0, 0, 0], [1.45, -.55, .15]], hop: [[1.45, .12, .35]], look: [[0, [0, 1.3, -1]], [1.5, 'cam']] }) },
      cam: pathCam([[0, [1.3, 1.75, -1.0], [.7, 1.05, .9], 50], [2.0, [1.3, 1.72, -1.05], [.55, .95, .4], 50]]) }; } },
  { at: 4.45, build: c => { const S = c.set('bath');
    return { set: 'bath', update(t) { const sw = Math.sin(t * 7) * .015 * Math.exp(-t * .4); S.cline.position.y = sw - .03; S.cline.rotation.x = sw * .5; S.lamp.intensity = 2.2 * (Math.sin(t * 31) > -.3 ? 1 : .2); },
      grade: t => ({ sat: .7, vig: .55 }),
      cam: pathCam([[0, [.35, 1.55, .3], [-.1, 1.8, -1.18], 40], [1.6, [.3, 1.5, .2], [-.05, 1.8, -1.18], 36]]) }; } },
  { at: 6.1, build: c => { const S = c.set('bath');
    const tape = textTex(1024, 64, (x, w, h) => { x.fillStyle = '#f2c21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 42px Nunito'; for (let i = 0; i < 4; i++) x.fillText('POLICE LINE  ·  DO NOT CROSS', i * 330 - 60, 46); });
    const tm = new THREE.MeshStandardMaterial({ map: tape, roughness: .6, side: THREE.DoubleSide });
    for (const [r, y] of [[.35, 1.25], [-.32, 1.05]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .08), tm); m.position.set(.85, y, 1.47); m.rotation.z = r; S.scene.add(m); }
    S.flash.forEach(l => l.position.set(.85, 2.1, 4.2));
    return { set: 'bath',
      actors: { o: A(c, 'officer', .55, 2.35, 0, { expr: [[0, 'grim']], arms: [[0, 'hip', 'rest']], look: [[0, 'a']] }), a: A(c, 'alex', 1.1, 3.4, Math.PI, { expr: [[0, 'shock'], [1.4, 'sad']], look: [[0, [.85, 1.2, 1.0]]], arms: [[0, 'rest', 'rest'], [1.2, 'mouth', 'rest']] }) },
      update(t) { const ph = Math.floor(t * 4) % 2; S.flash[0].intensity = ph ? 7 : .5; S.flash[1].intensity = ph ? .5 : 7; S.lamp.intensity = .6; },
      charLight: (P, t) => { const ph = Math.floor(t * 4) % 2; return { ...P.light, sun: ph ? [.95, .3, .3] : [.35, .45, 1], dir: V(0, .5, 1).normalize() }; },
      cam: pathCam([[0, [.85, 1.45, .55], [.95, 1.3, 3.4], 46], [2.9, [.85, 1.45, .7], [.95, 1.35, 3.4], 42]], { focus: () => 2.7, aperture: .002 }) }; } },
];
SHOTS.F16 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'scared']], arms: [[0, 'point', 'rest', { L: { at: [0, 1.2, 4] } }], [1.0, 'up', 'up']], look: [[0, 'cam'], [1.0, 'ollie']], tremble: [[0, .5]], hop: [[.05, .08]] },
  ollie: { expr: [[0, 'grim']], look: [[0, 'kernel']], arms: [[0, 'cross', 'cross']] },
}, twoShot({ d0: 3.1, d1: 3.0, a0: -.25, a1: -.3, h0: .2, h1: .2 })) };

// F17 — the funeral home: the mortician's warning
SHOTS.F17 = [
  { at: 0, build: c => ({ set: 'funeral',
      actors: { a: A(c, 'alex', -.15, .55, Math.PI, { path: [[0, -.15, .55], [2.3, -.3, -1.0]], expr: [[0, 'sad']], look: [[0, null], [1.6, 'b']] }), cl: A(c, 'clear', .3, .7, Math.PI, { path: [[0, .3, .7], [.2, .3, .7], [2.4, .35, -1.05]], expr: [[0, 'sad']], look: [[0, null], [1.7, 'b']] }),
        b: A(c, 'bludworth', 1.7, -2.0, -2.3, { path: [[0, 1.7, -2.0], [1.2, 1.7, -2.0], [2.4, 1.3, -1.6]], face: [[0, -2.3], [1.3, 'a']], expr: [[0, 'ominous']], look: [[0, [0, 1, -2.6]], [1.4, 'a']] }) },
      cam: pathCam([[0, [-2.9, 1.65, 1.6], [0, 1.05, -1.6], 44], [2.6, [-2.6, 1.6, 1.2], [.3, 1.1, -1.5], 42]]) }) },
  { at: 2.6, build: c => ({ set: 'funeral',
      actors: { a: A(c, 'alex', -.3, -1.0, -2.9, { face: [[0, 'b']], expr: [[0, 'worried']], look: [[0, 'b']] }), cl: A(c, 'clear', .35, -1.05, -2.6, { face: [[0, 'b']], expr: [[0, 'scared']], look: [[0, 'b']] }),
        b: A(c, 'bludworth', 1.3, -1.6, -2.3, { face: [[0, 'a']], expr: [[0, 'ominous'], [1.6, 'stern']], arms: [[0, 'gesture', 'back']], look: [[0, 'a'], [1.4, 'cam'], [2.3, 'a']], lean: [[0, 0, 0], [1.4, .08, 0]] }) },
      cam: pathCam([[0, [-.1, 1.62, .1], [1.3, 1.6, -1.6], 38], [2.8, [.05, 1.62, -.15], [1.3, 1.62, -1.6], 32]]) }) },
  { at: 5.4, build: c => ({ set: 'funeral',
      actors: { a: A(c, 'alex', -.3, -1.0, -2.9, { face: [[0, 'b']], expr: [[0, 'scared']], look: [[0, 'b']], tremble: [[0, .3]] }), cl: A(c, 'clear', .35, -1.05, -2.6, { face: [[0, 'b']], expr: [[0, 'worried']], look: [[0, 'b'], [1.4, 'a']], arms: [[0, 'cross', 'cross']] }),
        b: A(c, 'bludworth', 1.3, -1.6, -2.3, { face: [[0, 'a']], expr: [[0, 'ominous']], arms: [[0, 'back', 'point', { R: { at: [-.3, 1.3, -1.0] } }]], look: [[0, 'a']] }) },
      cam: pathCam([[0, [1.95, 1.75, -2.35], [-.05, 1.35, -.9], 40], [2.7, [1.95, 1.72, -2.3], [-.05, 1.35, -.95], 36]]) }) },
];

// F18 — the order: the seats light up, one by one
SHOTS.F18 = { build: c => { const S = c.set('cabin'); const order = [[4, 0], [3, 5], [2, 3], [3, 4], [5, 3], [4, 1], [6, 2]];
  const marks = order.map(([r, i], k) => { const g = glow(S.scene, .34, .42, 0xff2a20, 3, SX[i], 1.0, SZ(r) + .14, {}); const l = new THREE.PointLight(0xff3020, 0, 2.5, 2); l.position.set(SX[i], 1.6, SZ(r) - .6); S.scene.add(l); return { g, l, at: .35 + k * .42 }; });
  return { set: 'cabin',
    actors: { a: A(c, 'alex', 0, SZ(9.2), 0, { expr: [[0, 'worried'], [2.4, 'shock']], look: [[0, [-1.5, 1, SZ(4)]], [.8, [1.5, 1, SZ(3)]], [1.4, [.5, 1, SZ(2)]], [2.3, 'cam']], arms: [[0, 'rest', 'rest'], [2.4, 'head', 'rest']] }) },
    update(t) { S.alert.forEach(l => l.intensity = 0); S.hemi.intensity = .25; marks.forEach(m => { const k = ss(m.at, m.at + .15, t); m.g.visible = k > 0; m.g.material.color.setRGB(3 * k, .3 * k, .25 * k); m.l.intensity = 3 * k; }); },
    exposure: () => .78, grade: () => ({ ...PREMO, sat: .5, tint: [.9, .95, 1.1, .3] }),
    cam: pathCam([[0, [.12, 1.78, SZ(10.4)], [0, 1.1, SZ(2)], 46], [4.2, [.1, 1.75, SZ(10.0)], [0, 1.2, SZ(3)], 40]]) }; } };

// F19 — Terry storms off after the fight with Carter. Then, the bus. (cut before impact)
SHOTS.F19 = { build: c => { const S = c.set('street', { time: 'day' }); const bus = S.theBus; const bx = t => 7.2 + 15 * (3.95 - t);
  return { set: 'street', setOpt: { time: 'day' },
    actors: { te: A(c, 'terry', -.3, -5.3, .9, { path: [[0, -.3, -5.3], [1.15, -.3, -5.3], [3.4, .1, -2.25], [3.95, .15, -2.1]], face: [[0, 'ca'], [1.1, Math.PI * .02]], expr: [[0, 'angry'], [1.2, 'yell'], [3.45, 'scream']], arms: [[0, 'hip', 'point', { R: { at: [1.2, 1.5, -5.6] } }], [1.1, 'rest', 'rest'], [3.5, 'shield', 'shield']], look: [[0, 'ca'], [1.2, null], [2.0, 'ca'], [3.3, [12, 1.6, -1.9]]] }, { floor: streetFloor }),
      ca: A(c, 'carter', 1.0, -5.5, -1.5, { face: [[0, 'te']], expr: [[0, 'yell'], [1.6, 'angry'], [3.1, 'shock']], arms: [[0, 'gesture', 'gesture'], [1.6, 'cross', 'cross'], [3.15, 'reach', 'rest', { L: { at: [.3, 1.4, -3.2] } }]], look: [[0, 'te'], [3.05, [12, 1.6, -1.9]], [3.3, 'te']] }) },
    update(t) { bus.visible = true; bus.position.set(bx(Math.min(t, 3.95)), 0, -1.9); },
    grade: t => ({ fade: t > 3.98 ? 1 : 0 }),
    cam: pathCam([[0, [-3.8, 1.15, 1.8], [.2, 1.2, -4.0], 40], [3.0, [-3.6, 1.15, 1.6], [.1, 1.2, -2.6], 40], [3.95, [-3.5, 1.2, 1.5], [3.5, 1.8, -2.0], 44]], { shake: t => .03 * ss(3.6, 3.95, t) }) }; } };
SHOTS.F20 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'scream']], arms: [[0, 'head', 'head']], look: [[0, 'cam']], tremble: [[0, 1]], hop: [[0, .14, .3]] },
  ollie: { expr: [[0, 'deadpan']], look: [[0, 'kernel']], arms: [[0, 'rest', 'rest']] },
}, kernelClose({ d0: 1.9, d1: 1.55, a0: -.2, a1: -.2 }), { grade: t => ({ ...flashG(t, 0, .25, .12) }) }) };

// F21 — Ms. Lewton's kitchen: the cracked mug, the drip, the monitor, the knife; then the house
SHOTS.F21 = [
  { at: 0, build: c => { const S = c.set('kitchen'); return { set: 'kitchen', update(t) { S.crack.visible = t > .55; S.crack.scale.y = ss(.55, .9, t); },
      cam: pathCam([[0, [-.68, .92, .02], [-.92, .8, -.35], 40], [1.9, [-.72, .9, -.02], [-.92, .8, -.35], 34]], { focus: () => .42, aperture: .004 }) }; } },
  { at: 1.9, build: c => { const S = c.set('kitchen'); const pd = puddle(S.scene, V(-.8, .752, -.42), { w: .5, d: .22, seed: 3 }); const sp = sparks(S.scene, V(-.66, .78, -.3), { n: 30, speed: 1.4, col: 0x9fd0ff, lightCol: 0x9fd0ff, floor: .75 });
    return { set: 'kitchen', noDepth: [...pd.objs, ...sp.objs], update(t) { S.crack.visible = true; S.drip.visible = true; const a = (t * 1.6) % 1; S.drip.position.set(-.86, .8 - .04 * a, -.31); pd.update(ss(0, 1.4, t)); pd.mesh.rotation.z = -.4; sp.update(t, t > 1.35 ? 1 : 0); },
      cam: pathCam([[0, [-.35, .98, .1], [-.78, .8, -.38], 40], [1.9, [-.38, .95, .08], [-.72, .8, -.38], 36]]) }; } },
  { at: 3.8, build: c => { const S = c.set('kitchen'); const sp = sparks(S.scene, V(-1.25, 1.05, -.32), { n: 80, speed: 3, col: 0xbfe0ff, lightCol: 0x9fd0ff, floor: .75 }); const ex = explosion(S.scene, V(-1.25, 1.05, -.35), 1.0, { size: .7, light: 12, nd: 12, ns: 6, dist: 8 }); const fr = fire(S.scene, V(-1.25, .92, -.48), { n: 18, w: .3, d: .2, h: .5, light: 5, dist: 4, scale: .35, smoke: false });
    return { set: 'kitchen', noDepth: [...sp.objs, ...ex.objs, ...fr.objs],
      actors: { l: A(c, 'lewton', -1.2, .32, Math.PI, { path: [[0, -1.2, .32], [1.05, -1.2, .32], [1.5, -1.2, .9]], lean: [[0, .28, 0], [1.0, -.2, 0]], face: [[0, Math.PI]], expr: [[0, 'tired'], [1.0, 'scream'], [1.6, 'scared']], arms: [[0, 'reach', 'reach', { L: { at: [-1.34, .8, -.06] }, R: { at: [-1.1, .8, -.08] } }], [1.0, 'shield', 'shield']], jolt: [[1.0, 1]], look: [[0, [-1.25, 1.05, -.45]]], tremble: [[1.1, .6]] }) },
      update(t) { S.crack.visible = true; S.scr.visible = t < 1.0; S.scrL.intensity = t < 1.0 ? 1.5 : 0; sp.update(t, t > .95 && t < 1.6 ? 1 : 0); ex.update(t); fr.update(t, ss(1.0, 1.3, t)); },
      grade: t => flashG(t, 1.0, .5, .15, [.8, .9, 1]),
      cam: pathCam([[0, [-.05, 1.45, 1.4], [-1.2, 1.15, -.2], 42], [2.0, [-.1, 1.45, 1.5], [-1.2, 1.15, 0], 44]], { shake: t => .03 * pulse(t, 1.0, .3) }) }; } },
  { at: 5.6, build: c => { const S = c.set('kitchen'); const k = S.knife; const k0 = k.position.clone();
    return { set: 'kitchen', update(t) { S.scr.visible = false; S.scrL.intensity = 0; const s = ss(.1, .7, t); k.position.set(k0.x, k0.y, k0.z + .17 * s); const f = Math.max(0, t - .7); k.position.y = k0.y - 4.9 * f * f; k.position.z += .25 * f; k.rotation.set(-3.2 * f, 0, Math.PI / 2 + 2 * f); if (k.position.y < .02) k.position.y = .02; },
      cam: pathCam([[0, [-.15, .55, -1.25], [-.55, .9, -2.15], 44], [1.6, [-.18, .5, -1.25], [-.55, .7, -2.0], 46]]) }; } },
  { at: 7.2, build: c => { const S = c.set('street', { time: 'night' }); const H = S.houses[1]; const ex = explosion(S.scene, V(2, 2.4, -12.6), .55, { size: 7, light: 900, dist: 45 }); const fr = fire(S.scene, V(2, .4, -12.8), { n: 50, w: 7, d: 1, h: 3, light: 40, dist: 20 });
    return { set: 'street', setOpt: { time: 'night' }, noDepth: [...ex.objs, ...fr.objs],
      actors: { a: A(c, 'alex', 1.6, -5.6, Math.PI, { path: [[0, 1.6, -5.6], [.5, 1.7, -6.6], [.75, 1.7, -6.6], [1.2, 1.5, -5.7]], face: [[0, Math.PI], [.7, Math.PI]], expr: [[0, 'yell'], [.6, 'scream']], arms: [[0, 'reach', 'rest', { L: { at: [2, 1.6, -9] } }], [.6, 'shield', 'shield']], jolt: [[.6, 1]], mode: [[0, 'stand'], [1.1, 'lie', { dir: 'back', dur: .35 }]] }) },
      update(t) { ex.update(t); fr.update(t, ss(.6, 1.2, t)); },
      grade: t => flashG(t, .55, .7, .3, [1, .75, .45]),
      cam: pathCam([[0, [-1.5, 1.2, 1.6], [2, 2.2, -11], 46], [2.1, [-1.7, 1.25, 1.9], [2, 2.6, -11], 48]], { shake: t => .06 * pulse(t, .6, .5) }) }; } },
];
SHOTS.F22 = { build: c => lobby(c, {
  kx: .55, kz: .35,
  kernel: { expr: [[0, 'nervous']], arms: [[0, 'cross', 'cross']], look: [[0, 'cam']], tremble: [[0, 1.2]] },
  ollie: { expr: [[0, 'deadpan']], look: [[0, 'kernel']], arms: [[0, 'hip', 'rest']] },
}, twoShot({ d0: 2.9, d1: 2.7, a0: .15, a1: .1 })) };

// F23 — the rail crossing: stalled car, locked doors, pulled out just in time
const streetFloor = (x, z) => Math.abs(z) < 4.0 ? -.15 : 0, parisFloor = (x, z) => Math.abs(z) < 4.0 ? -.12 : 0;
const railFloor = S => (x, z) => Math.abs(x) < 3.9 ? S.floorAt(z) : 0;
SHOTS.F23 = [
  { at: 0, build: c => { const S = c.set('rail', {}); const car = S.theCar; const gl = glassOf(car);
    return { set: 'rail', noDepth: gl,
      actors: { ca: A(c, 'carter', .48, .32, Math.PI, { mode: [[0, 'drive', { seat: .38 }]], arms: [[0, 'grab', 'grab', { L: { at: [.32, 1.33, -.15] }, R: { at: [.62, 1.33, -.15] } }], [.9, 'reach', 'grab', { L: { at: [.08, 1.3, .25] }, R: { at: [.62, 1.33, -.15] } }], [1.5, 'push', 'push']], expr: [[0, 'scared'], [.9, 'panic']], look: [[0, [-60, 2, 0]], [.8, [0, 1.3, .3]], [1.5, 'cam']], tremble: [[0, .7]] }, { floor: .62 }) },
      update(t) { S.setSignals(t, 1); S.gates.forEach(g => g.rotation.z = 0); S.theTrain.position.x = -150 + 26 * t; },
      cam: pathCam([[0, [-1.15, 1.45, .55], [.45, 1.35, .25], 40], [2.2, [-1.05, 1.42, .45], [.45, 1.33, .25], 36]]) }; } },
  { at: 2.2, build: c => { const S = c.set('rail', {}); const gl = glassOf(S.theCar); const fl = railFloor(S);
    return { set: 'rail', noDepth: gl,
      actors: { a: A(c, 'alex', -1.7, 5.2, Math.PI, { path: [[0, -1.7, 5.2], [1.25, -.5, -.05]], expr: [[0, 'yell']], arms: [[0, 'rest', 'rest'], [1.25, 'grab', 'grab', { L: { at: [-.02, 1.27, -.12] }, R: { at: [-.02, 1.2, .12] } }]], look: [[0, [.5, 1.3, .3]]], face: [[0, Math.PI], [1.2, Math.PI / 2]], lean: [[0, 0, 0], [1.3, -.15, 0]] }, { floor: fl }),
        ca: A(c, 'carter', .48, .32, Math.PI, { mode: [[0, 'drive', { seat: .38 }]], arms: [[0, 'push', 'push']], expr: [[0, 'panic']], look: [[0, 'a']], tremble: [[0, .8]] }, { floor: .62 }) },
      update(t) { S.setSignals(t + 2.2, 1); S.gates.forEach(g => g.rotation.z = 0); S.theTrain.position.x = -150 + 26 * (t + 2.2); },
      cam: pathCam([[0, [-7.5, 1.7, -2.4], [-.8, 1.1, 2.4], 46], [1.8, [-7.2, 1.65, -2.0], [-.3, 1.1, 1.2], 44]]) }; } },
  { at: 4.0, build: c => { const S = c.set('rail', {}); const car = S.theCar; const fl = railFloor(S); const tHit = .9; const sp = sparks(S.scene, V(-.2, .8, .25), { n: 70, speed: 4, col: 0xffc060 });
    const sh = (t, ctx) => { const q = ctx.actors.ca.rootAt(t); return V(q[0] + .15, fl(q[0], q[1]) + 1.25, q[1]); };
    return { set: 'rail', noDepth: sp.objs,
      actors: { a: A(c, 'alex', -.85, 1.05, 0, { path: [[0, -.85, 1.05], [1.0, -1.15, 3.3]], expr: [[0, 'yell'], [.9, 'scared']], arms: [[0, 'hold', 'run', { L: { at: sh } }], [.95, 'shield', 'shield']], look: [[0, 'ca'], [.85, [-.5, 1.5, 0]]], mode: [[0, 'stand'], [1.0, 'lie', { dir: 'front', dur: .3 }]] }, { floor: fl }),
        ca: A(c, 'carter', -.4, .6, 0, { path: [[0, -.4, .6], [1.0, -.4, 2.9]], expr: [[0, 'panic'], [.9, 'scream']], arms: [[0, 'run', 'run'], [.95, 'head', 'head']], mode: [[0, 'stand'], [1.05, 'lie', { dir: 'front', dur: .3 }]] }, { floor: fl }) },
      update(t) { S.setSignals(t + 4, 1); S.gates.forEach(g => g.rotation.z = 0); const tf = (t - tHit); S.theTrain.position.x = 26 * tf - 0.2; car.visible = true;
        if (tf > 0) { car.position.set(.9 + 26 * tf, .37 + Math.min(1.2, tf * 3) - 4.9 * Math.max(0, tf - .25) ** 2 * .3, .25 + tf * 1.5); car.rotation.set(0, Math.PI + tf * 3.2, Math.sin(tf * 5) * .4); } sp.g.position.x = Math.max(-.2, 26 * tf); sp.update(t, tf > 0 && tf < .8 ? 1 : 0); },
      grade: t => flashG(t, tHit, .25, .15),
      cam: pathCam([[0, [-6.5, 1.25, 10.5], [-.5, 1.0, 2.5], 50], [2.15, [-6.8, 1.3, 11], [1.5, 1.2, 1.5], 52]], { shake: t => .05 * pulse(t, tHit, .5) }) }; } },
];

// F24 — Death skips to the next name. Billy. (cut before the metal reaches him)
SHOTS.F24 = [
  { at: 0, build: c => { const S = c.set('rail', {}); const wreckP = V(30, .4, 2); const fr = fire(S.scene, wreckP, { n: 45, w: 3, d: 2, h: 2.4, light: 30, dist: 18 }); const car = S.theCar;
    return { set: 'rail', noDepth: fr.objs,
      actors: { a: A(c, 'alex', -5.2, 3.6, 1.2, { expr: [[0, 'grim'], [1.5, 'worried']], arms: [[0, 'gesture', 'gesture']], look: [[0, 'cl'], [1.6, 'b']] }), cl: A(c, 'clear', -6.1, 4.4, 1.6, { expr: [[0, 'worried']], look: [[0, 'a']], arms: [[0, 'cross', 'cross']] }),
        ca: A(c, 'carter', -6.6, 3.0, 1.3, { expr: [[0, 'tired']], arms: [[0, 'hip', 'hip']], look: [[0, wreckP.toArray()]] }), b: A(c, 'billy', -4.6, 2.5, 1.5, { expr: [[0, 'nervous']], look: [[0, 'a'], [1.2, wreckP.toArray()]] }) },
      update(t) { S.setSignals(t, 1); S.gates.forEach(g => g.rotation.z = 0); car.position.set(29, .5, 2.6); car.rotation.set(.2, 2.2, 1.6); S.theTrain.position.x = 60; fr.update(t, 1); },
      cam: pathCam([[0, [-9.6, 1.6, 9.2], [-4.6, 1.2, 3.2], 42], [3.2, [-9.2, 1.6, 8.8], [-4.8, 1.2, 3.0], 40]]) }; } },
  { at: 3.2, build: c => { const S = c.set('rail', {}); const wreckP = V(30, .4, 2); const fr = fire(S.scene, wreckP, { n: 45, w: 3, d: 2, h: 2.4, light: 30, dist: 18 }); const car = S.theCar;
    const shard = new THREE.Mesh(new THREE.BoxGeometry(.9, .02, .55), mat({ color: 0x8a8e92, metal: .9, rough: .35 })); shard.castShadow = true; S.scene.add(shard);
    const P0 = V(27, 1.2, 2.2), P1 = V(-4.2, 1.45, 2.6); const tL = 1.3, tA = 3.38;
    return { set: 'rail', noDepth: fr.objs,
      actors: { b: A(c, 'billy', -4.5, 2.6, 1.5, { expr: [[0, 'nervous'], [2.6, 'shock']], look: [[0, [-6, 1.5, 4]], [2.5, [10, 1.4, 2.4]]], arms: [[0, 'pocket', 'pocket'], [2.8, 'shield', 'shield']], face: [[0, 1.0], [2.4, 1.5]] }), a: A(c, 'alex', -6.2, 3.9, 1.2, { expr: [[0, 'worried'], [2.5, 'shock']], look: [[0, 'b'], [2.4, [10, 1.4, 2.4]]], arms: [[0, 'rest', 'rest'], [2.6, 'reach', 'rest', { L: { at: [-5.2, 1.5, 3.2] } }]] }) },
      update(t) { S.setSignals(t, 1); S.gates.forEach(g => g.rotation.z = 0); car.position.set(29, .5, 2.6); car.rotation.set(.2, 2.2, 1.6); S.theTrain.position.x = 60; fr.update(t, 1); const u = cl((t - tL) / (tA - tL)); shard.visible = t > tL; shard.position.copy(P0).lerp(P1, u); shard.position.y += Math.sin(u * Math.PI) * 1.2; shard.rotation.set(t * 9, t * 4, t * 6); },
      grade: t => ({ fade: t > 3.3 ? 1 : 0 }),
      cam: pathCam([[0, [-8.2, 1.55, 6.4], [-4.5, 1.35, 2.6], 42], [3.4, [-7.4, 1.5, 5.6], [-4.4, 1.4, 2.6], 34]]) }; } },
];
SHOTS.F25 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'shock'], [.5, 'cry']], arms: [[0, 'mouth', 'mouth']], look: [[0, 'cam']], tremble: [[0, .6]] },
  ollie: { expr: [[0, 'sad']], look: [[0, 'kernel']], arms: [[0, 'rest', 'rest']] },
}, kernelClose({ d0: 1.8, d1: 1.65, a0: -.3, a1: -.25 })) };

// F26 — the woods cabin; the seat switch remembered; it's Clear
SHOTS.F26 = [
  { at: 0, build: c => ({ set: 'woods',
      actors: { a: A(c, 'alex', 2.2, -1.05, -Math.PI / 2, { mode: [[0, 'sit', { seat: .33 }]], arms: [[0, 'knees', 'knees'], [1.4, 'head', 'head']], expr: [[0, 'worried'], [1.4, 'scared']], look: [[0, [-2.6, .6, -.5]], [1.1, [2.7, 1.5, 1.2]]], tremble: [[0, .35]] }) },
      cam: pathCam([[0, [.35, 1.15, .55], [2.15, .9, -1.0], 40], [3.0, [.5, 1.12, .3], [2.15, .9, -1.0], 36]]) }) },
  { at: 3.0, build: c => ({ set: 'cabin',
      actors: { ...cabinCast(c, { alex: { mode: [[0, 'sit'], [.3, 'stand', { dur: .45 }], [1.75, 'sit', { dur: .45 }]], path: [[0, SX[1], SZ(4) - .05], [.4, SX[1], SZ(4) - .05], [.7, SX[1], SZ(4) - .36], [1.3, SX[2], SZ(4) - .36], [1.6, SX[2], SZ(4) - .05]], face: [[0, Math.PI]], arms: [[0, 'armrest', 'armrest'], [.3, 'rest', 'rest'], [1.8, 'armrest', 'armrest']], expr: [[0, 'calm']], look: [[0, 'cam']] }, tod: { look: [[0, 'a']], expr: [[0, 'neutral']] } }) },
      grade: () => ({ ...PREMO, sat: .35, tint: [1.1, .95, .75, .45] }),
      cam: pathCam([[0, [.1, 1.5, SZ(6.4)], [-1.2, 1.0, SZ(4)], 40], [2.6, [.05, 1.48, SZ(6.2)], [-1.25, 1.0, SZ(4)], 38]]) }) },
  { at: 5.6, build: c => ({ set: 'woods',
      actors: { a: A(c, 'alex', 2.2, -1.05, -Math.PI / 2, { mode: [[0, 'sit', { seat: .33 }], [.35, 'stand', { dur: .4 }]], path: [[0, 2.2, -1.05], [.5, 1.55, -.95], [1.9, 1.55, -.95], [2.35, 1.55, .1], [2.85, 2.2, .75]], face: [[0, -Math.PI / 2], [.6, [-1, 0]]], expr: [[0, 'shock'], [1.3, 'determined']], arms: [[0, 'head', 'head'], [.35, 'rest', 'rest'], [2.55, 'reach', 'rest', { L: { at: [2.65, 1.1, 1.0] } }]], jolt: [[.1, .6]], look: [[0, 'cam'], [1.8, [2.7, 1.4, 1.2]]] }) },
      cam: pathCam([[0, [-.7, 1.5, 1.3], [1.7, 1.15, -.6], 42], [2.9, [-.5, 1.5, 1.6], [2.1, 1.2, .3], 44]]) }) },
];

// F27 — the storm at Clear's: the line falls on her car, gas, he holds the live wire, she gets out, the car explodes
const POLE_TOP = () => V(12 + 1.05, 8.76, -6.3);
function liveWire(scene, a, b0) { // sagging cable from the pole to a moving end point (rebuilt each frame)
  const m = mat({ color: 0x141414, rough: .5 }); let mesh = null;
  return { set(b, sag = .4) { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); } const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push(a.clone().lerp(b, u).add(V(0, -sag * Math.sin(Math.PI * u), 0))); } mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, .018, 6, false), m); mesh.castShadow = true; scene.add(mesh); } };
}
const CAR = [9.0, -9.6];
const stormShot = (c, o) => { const S = c.set('street', { time: 'storm' }); const rn = rain(S.scene, { n: 3200, r: 9, speed: 1.6, op: .4 }); const lt = lightning(S.scene, { times: o.lt || [], at: [-30, 70, -120] });
  const car = makeCar(S.scene, CAR[0], CAR[1], 0, { col: 0x6a1c2a, lights: true }); const gl = glassOf(car);
  return { S, rn, lt, car, nd: [...rn.objs, ...lt.objs, ...gl] }; };
const stormGrade = (lt, extra = {}) => t => ({ flash: .45 * lt.flash(t), flashCol: [.85, .9, 1], ...extra });
const clearInCar = (c, keys = {}) => A(c, 'clear', CAR[0] + .42, CAR[1] - .05, 0, { mode: [[0, 'drive', { seat: .5 }]], ...keys }, { floor: .1 });
SHOTS.F27 = [
  { at: 0, build: c => { const { S, rn, lt, car, nd } = stormShot(c, { lt: [.25, 1.9] }); const w = liveWire(S.scene, POLE_TOP()); const sp = sparks(S.scene, POLE_TOP(), { n: 60, speed: 2.4, col: 0xbfe0ff, lightCol: 0x9fd0ff }); const ar = arc(S.scene);
    const end = t => { const u = ss(.55, 1.25, t); return V(mix(13.2, CAR[0] + .2, u), mix(8.6, 1.42, u * u), mix(-6.3, CAR[1] + .1, u)); };
    return { set: 'street', setOpt: { time: 'storm' }, noDepth: [...nd, ...sp.objs, ...ar.objs],
      actors: { cl: clearInCar(c, { expr: [[0, 'worried'], [1.3, 'scared']], look: [[0, [9, 2, -6]], [1.3, [9, 1.6, -9.6]]], arms: [[0, 'grab', 'grab', { L: { at: [CAR[0] + .3, 1.02, CAR[1] + .42] }, R: { at: [CAR[0] + .55, 1.02, CAR[1] + .42] } }], [1.35, 'shield', 'shield']], tremble: [[1.3, .6]] }) },
      update(t, ctx) { rn.update(t, { position: ctx.camPos, rotation: { y: 0 } }); lt.update(t); const b = end(t); w.set(b, t < .55 ? .5 : .15); sp.g.position.copy(t < 1.25 ? POLE_TOP() : b); sp.update(t, (t > .5 && t < .9) || t > 1.25 ? 1 : 0); ar.update(t, b, b.clone().add(V(.25, -.25, .1)), t > 1.25 ? 1 : 0); },
      grade: stormGrade(lt),
      cam: pathCam([[0, [4.6, 1.7, -1.4], [10.2, 3.2, -8.6], 50], [2.4, [4.9, 1.6, -1.8], [9.6, 2.2, -9.0], 46]]) }; } },
  { at: 2.4, build: c => { const { S, rn, lt, car, nd } = stormShot(c, { lt: [1.4] }); const w = liveWire(S.scene, POLE_TOP()); const B = V(CAR[0] + .2, 1.42, CAR[1] + .1); const ar = arc(S.scene); const sp = sparks(S.scene, B, { n: 40, speed: 2, col: 0xbfe0ff, lightCol: 0x9fd0ff });
    const gas = puddle(S.scene, V(CAR[0] - .2, 0, CAR[1] + .6), { w: 3.2, d: 2.6, seed: 9 }); gas.mesh.material.color.setHex(0x6a6040); gas.mesh.material.opacity = .7;
    return { set: 'street', setOpt: { time: 'storm' }, noDepth: [...nd, ...ar.objs, ...sp.objs, ...gas.objs],
      actors: { a: A(c, 'alex', 4.8, -5.4, -2.3, { path: [[0, 4.8, -5.4], [1.4, 7.75, -8.0], [2.2, 7.75, -8.05]], expr: [[0, 'determined'], [1.4, 'yell']], look: [[0, [9, 1.3, -9.6]]], arms: [[0, 'rest', 'rest'], [1.45, 'reach', 'point', { L: { at: [8.4, 1.4, -9.2] }, R: { at: [9.3, 1.2, -9.6] } }]] }), cl: clearInCar(c, { expr: [[0, 'scared']], look: [[0, 'a']], arms: [[0, 'push', 'push']], tremble: [[0, .6]] }) },
      update(t, ctx) { rn.update(t, { position: ctx.camPos, rotation: { y: 0 } }); lt.update(t); w.set(B, .15); ar.update(t, B, B.clone().add(V(.25, -.25, .1)), 1); sp.update(t, 1); gas.update(.35 + .65 * ss(0, 1.8, t)); },
      grade: stormGrade(lt),
      cam: pathCam([[0, [6.4, .55, -6.0], [8.8, .5, -9.0], 46], [2.2, [6.2, .7, -6.2], [8.3, .9, -8.5], 44]]) }; } },
  { at: 4.6, build: c => { const { S, rn, lt, car, nd } = stormShot(c, { lt: [.7] }); const w = liveWire(S.scene, POLE_TOP()); const ar = arc(S.scene); const H = V(8.15, 1.32, -8.45); const sp = sparks(S.scene, H, { n: 50, speed: 1.8, col: 0xbfe0ff, lightCol: 0x9fd0ff });
    const gas = puddle(S.scene, V(CAR[0] - .2, 0, CAR[1] + .6), { w: 3.2, d: 2.6, seed: 9 }); gas.mesh.material.color.setHex(0x6a6040); gas.mesh.material.opacity = .7;
    return { set: 'street', setOpt: { time: 'storm' }, noDepth: [...nd, ...ar.objs, ...sp.objs, ...gas.objs],
      actors: { a: A(c, 'alex', 7.75, -8.05, 2.45, { expr: [[0, 'pain']], arms: [[0, 'grab', 'grab', { L: { at: H.toArray() }, R: { at: H.clone().add(V(.12, -.02, .1)).toArray() } }]], tremble: [[0, 1.6]], lean: [[0, -.12, 0]] }), cl: clearInCar(c, { expr: [[0, 'panic']], look: [[0, 'a']], arms: [[0, 'reach', 'push', { L: { at: [CAR[0] + .9, 1.1, CAR[1] + .2] } }]], tremble: [[0, .5]] }) },
      update(t, ctx) { rn.update(t, { position: ctx.camPos, rotation: { y: 0 } }); lt.update(t); const b = H.clone().add(V(Math.sin(t * 40) * .01, 0, 0)); w.set(b, .2); ar.update(t, b, b.clone().add(V(.1, .25 * Math.sin(t * 30), .12)), 1); sp.update(t, 1); gas.update(1); },
      charLight: (P, t) => ({ ...P.light, sun: [.6, .8, 1.2], dir: V(.3, .5, -.6).normalize() }),
      grade: stormGrade(lt),
      cam: pathCam([[0, [6.3, 1.55, -6.6], [8.0, 1.25, -8.4], 40], [1.2, [6.4, 1.5, -6.8], [8.1, 1.25, -8.5], 36]], { shake: t => .006 }) }; } },
  { at: 5.8, build: c => { const { S, rn, lt, car, nd } = stormShot(c, { lt: [] }); const w = liveWire(S.scene, POLE_TOP()); const ar = arc(S.scene); const H = V(7.6, 1.32, -7.6);
    const gas = puddle(S.scene, V(CAR[0] - .2, 0, CAR[1] + .6), { w: 3.2, d: 2.6, seed: 9 }); gas.mesh.material.color.setHex(0x6a6040); gas.mesh.material.opacity = .7;
    const ex = explosion(S.scene, V(CAR[0], .9, CAR[1]), 1.25, { size: 5, light: 700, dist: 40 }); const fr = fire(S.scene, V(CAR[0], .5, CAR[1]), { n: 50, w: 2, d: 4, h: 2.6, light: 40, dist: 18 });
    return { set: 'street', setOpt: { time: 'storm' }, noDepth: [...nd, ...ar.objs, ...gas.objs, ...ex.objs, ...fr.objs],
      actors: { a: A(c, 'alex', 7.75, -8.05, 2.45, { path: [[0, 7.75, -8.05], [.4, 7.75, -8.05], [1.2, 7.2, -7.3]], face: [[0, 2.45], [.5, 'cl']], expr: [[0, 'pain'], [1.25, 'scream']], arms: [[0, 'grab', 'grab', { L: { at: [8.15, 1.32, -8.45] }, R: { at: [8.27, 1.3, -8.35] } }], [.5, 'rest', 'rest'], [1.25, 'shield', 'shield']], tremble: [[0, 1.4], [.5, .3]], jolt: [[1.3, 1]], mode: [[0, 'stand'], [1.45, 'lie', { dir: 'front', dur: .3 }]] }),
        cl: A(c, 'clear', CAR[0] + 1.3, CAR[1] + .4, 0, { path: [[0, CAR[0] + 1.3, CAR[1] + .4], [1.2, CAR[0] + 1.6, -5.4]], expr: [[0, 'panic'], [1.25, 'scream']], arms: [[0, 'run', 'run'], [1.25, 'head', 'head']], jolt: [[1.3, 1]], mode: [[0, 'stand'], [1.4, 'lie', { dir: 'front', dur: .3 }]] }) },
      update(t, ctx) { rn.update(t, { position: ctx.camPos, rotation: { y: 0 } }); lt.update(t); w.set(t < .5 ? V(8.15, 1.32, -8.45) : V(6.8, .05, -8.6), t < .5 ? .2 : .6); ar.update(t, V(6.8, .05, -8.6), V(6.95, .3, -8.5), t > .5 ? 1 : 0); gas.update(1); ex.update(t); fr.update(t, ss(1.25, 1.6, t)); if (t > 1.3) car.userData.body.color.setHex(0x1c1616); },
      grade: t => ({ ...stormGrade(lt)(t), ...flashG(t, 1.25, .75, .3, [1, .8, .5]) }),
      cam: pathCam([[0, [3.6, 1.45, -1.9], [7.8, 1.1, -7.6], 46], [3.55, [3.3, 1.5, -1.6], [7.6, 1.4, -7.8], 50]], { shake: t => .07 * pulse(t, 1.3, .5) }) }; } },
];
SHOTS.F28 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'cheer']], arms: [[0, 'cheer', 'cheer']], hop: [[.05, .14], [.55, .14], [1.05, .14]], look: [[0, 'cam']] },
  ollie: { expr: [[0, 'deadpan']], look: [[0, 'kernel']], arms: [[0, 'cross', 'cross']] },
}, twoShot({ d0: 3.4, d1: 3.2, a0: -.08, a1: 0 })) };

// F29 — six months later: Paris
SHOTS.F29 = { build: c => ({ set: 'paris',
  actors: { cl: A(c, 'clear', -2.0, -5.3, 0, { path: [[0, -2.0, -5.3], [4.7, 2.3, -5.3]], expr: [[0, 'happy']], look: [[0, 'a'], [2.0, null]] }), a: A(c, 'alex', -2.6, -5.95, 0, { path: [[0, -2.6, -5.95], [4.7, 1.7, -5.95]], expr: [[0, 'calm'], [1.5, 'happy']], look: [[0, [4.2, 4.5, -5.2]], [1.3, 'cl']] }), ca: A(c, 'carter', -1.0, -6.55, 0, { path: [[0, -1.0, -6.55], [4.7, 3.3, -6.6]], expr: [[0, 'grin']], arms: [[0, 'pocket', 'pocket']], look: [[0, 'a']] }) },
  cam: pathCam([[0, [3.6, 1.5, -3.6], [-1.2, 1.6, -5.9], 44], [4.7, [5.6, 1.55, -3.7], [1.2, 1.7, -6.0], 46]]) }) };

// F30 — the near miss, the sparking wire, the falling sign; Carter pushes him clear
const SIGN = { tb: .9, w: .9, A: .6, drop: 2.0 };
const signAt = (S, tau) => { // tau = seconds since the bracket snapped
  if (tau < 0) { S.sPanel.position.y = 0; S.sign.rotation.x = 0; return; }
  const d = Math.min(1, tau / .3); S.sPanel.position.y = -SIGN.drop * d * d; S.sign.rotation.x = SIGN.A * Math.cos(SIGN.w * tau) * Math.min(1, tau / .25);
};
SHOTS.F30 = [
  { at: 0, build: c => { const S = c.set('paris'); const bus = S.theBus; const bx = t => -45 + 30 * t;
    return { set: 'paris', update(t) { bus.position.set(bx(t), 0, -1.6); },
      actors: { a: A(c, 'alex', 2.5, -4.85, Math.PI * .02, { path: [[0, 2.5, -4.85], [.75, 2.5, -3.45], [1.0, 2.5, -3.45], [1.45, 2.55, -4.7]], face: [[0, .1], [.8, 'cl']], expr: [[0, 'happy'], [.95, 'shock']], look: [[0, 'cl'], [.9, [-20, 1.6, -1.6]]], jolt: [[1.0, .7]], arms: [[0, 'rest', 'rest'], [1.0, 'up', 'up']] }, { floor: parisFloor }),
        cl: A(c, 'clear', 3.6, -5.7, -1.2, { expr: [[0, 'happy'], [1.0, 'scream']], arms: [[0, 'rest', 'rest'], [1.0, 'mouth', 'mouth']], look: [[0, 'a']] }), ca: A(c, 'carter', 4.4, -5.2, -1.5, { expr: [[0, 'calm'], [1.05, 'shock']], look: [[0, 'a']] }) },
      cam: pathCam([[0, [7.4, 1.35, -6.3], [2.2, 1.3, -3.8], 42], [2.0, [7.2, 1.35, -6.2], [2.2, 1.3, -4.2], 42]], { shake: t => .02 * win(t, 1.0, 1.4) }) }; } },
  { at: 2.0, build: c => { const S = c.set('paris'); const sp = sparks(S.scene, V(5.6, 5.65, -5.2), { n: 70, speed: 2.4, col: 0xffd890, floor: 0 });
    return { set: 'paris', noDepth: sp.objs, update(t) { sp.update(t, t > .3 ? 1 : 0); S.sign.rotation.z = Math.sin(t * 25) * .006 * ss(.6, 1.2, t); },
      actors: { a: A(c, 'alex', 4.2, -5.0, 0, { expr: [[0, 'worried']], look: [[0, [5.6, 5.6, -5.2]]] }), cl: A(c, 'clear', 2.6, -5.6, -1.2, { expr: [[0, 'scared']], look: [[0, [5.6, 5.6, -5.2]]] }), ca: A(c, 'carter', 2.9, -5.2, 1.0, { expr: [[0, 'worried']], look: [[0, [5.6, 5.6, -5.2]]] }) },
      cam: pathCam([[0, [2.0, 1.2, -2.6], [4.6, 4.6, -5.3], 50], [1.8, [2.1, 1.15, -2.7], [4.6, 4.8, -5.3], 46]]) }; } },
  { at: 3.8, build: c => { const S = c.set('paris'); const sp = sparks(S.scene, V(5.6, 5.65, -5.2), { n: 40, speed: 2.4, col: 0xffd890 });
    return { set: 'paris', noDepth: sp.objs, update(t) { signAt(S, t - SIGN.tb); sp.update(t, t < SIGN.tb + .4 ? 1 : 0); },
      actors: { a: A(c, 'alex', 4.2, -5.0, 0, { path: [[0, 4.2, -5.0], [2.0, 4.2, -5.0], [2.45, 6.4, -4.75]], expr: [[0, 'worried'], [1.0, 'shock'], [2.05, 'pain']], look: [[0, [4.2, 5, -5.2]], [2.0, 'ca']], jolt: [[2.02, 1]], arms: [[0, 'rest', 'rest'], [1.0, 'shield', 'shield'], [2.1, 'flail', 'flail']], mode: [[0, 'stand'], [2.35, 'lie', { dir: 'back', dur: .3 }]] }),
        ca: A(c, 'carter', 2.9, -5.2, 1.0, { path: [[0, 2.9, -5.2], [1.55, 2.9, -5.2], [1.95, 3.75, -5.05]], face: [[0, 1.0], [1.5, 'a']], expr: [[0, 'worried'], [1.4, 'yell'], [2.3, 'scared']], arms: [[0, 'rest', 'rest'], [1.8, 'push', 'push'], [2.3, 'head', 'head']], mode: [[0, 'stand'], [2.3, 'crouch', { dur: .25 }]], look: [[0, [4.2, 5, -5.2]], [1.5, 'a'], [2.3, [4.2, 3, -5.2]]] }),
        cl: A(c, 'clear', 2.0, -5.9, -1.0, { expr: [[0, 'scared'], [1.6, 'scream']], arms: [[0, 'rest', 'rest'], [1.6, 'mouth', 'mouth']], look: [[0, 'a']] }) },
      grade: t => flashG(t, SIGN.tb + 1.75, .1, .2),
      cam: pathCam([[0, [9.8, 1.45, -4.5], [4.2, 2.2, -5.2], 46], [2.9, [9.6, 1.4, -4.4], [4.6, 1.7, -5.1], 46]], { shake: t => .03 * pulse(t, SIGN.tb, .3) }) }; } },
];
// F31 — the sign swings back. For Carter. (cut to black)
SHOTS.F31 = { build: c => { const S = c.set('paris'); const tau0 = 3.8 + 2.9 - 3.8 - SIGN.tb; // F30 part c lasted 2.9 s after the snap at .9 -> tau starts at 2.0
  return { set: 'paris', update(t) { signAt(S, 2.0 + t); },
    actors: { a: A(c, 'alex', 6.4, -4.75, -1.2, { mode: [[0, 'lie', { dir: 'back' }], [.6, 'kneel', { dur: .6 }]], expr: [[0, 'pain'], [.8, 'tired'], [2.7, 'shock']], look: [[0, 'ca'], [2.6, [4.2, 2.5, -5.2]]], arms: [[0, 'floor', 'floor'], [.8, 'rest', 'rest'], [2.8, 'reach', 'rest', { L: { at: [5.4, 1.3, -5.0] } }]] }),
      ca: A(c, 'carter', 3.75, -5.05, 1.2, { mode: [[0, 'crouch'], [.45, 'stand', { dur: .5 }]], expr: [[0, 'scared'], [.8, 'relief'], [1.6, 'grin'], [2.75, 'shock']], arms: [[0, 'head', 'head'], [.6, 'rest', 'rest'], [1.3, 'rest', 'wave']], look: [[0, 'a'], [2.6, [4.2, 2.6, -6.6]]], face: [[0, 'a']] }),
      cl: A(c, 'clear', 2.0, -5.9, -1.0, { expr: [[0, 'scared'], [1.0, 'relief'], [2.7, 'scream']], look: [[0, 'a'], [2.6, [4.2, 3, -6.6]]], arms: [[0, 'mouth', 'mouth'], [1.0, 'rest', 'rest']] }) },
    grade: t => ({ fade: t > 3.12 ? 1 : 0 }),
    cam: pathCam([[0, [8.6, 1.5, -2.6], [4.3, 1.5, -5.2], 44], [3.1, [8.2, 1.5, -2.8], [4.1, 1.6, -5.3], 40]]) }; } };

// F32–F34 — hosts wrap up
SHOTS.F32 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'sob']], arms: [[0, 'face', 'face'], [1.4, 'flail', 'flail']], look: [[0, 'ollie'], [1.2, 'cam']], tremble: [[0, .5]], hop: [[1.4, .08]] },
  ollie: { expr: [[0, 'deadpan']], look: [[0, 'kernel']], arms: [[0, 'cross', 'cross']] },
}, twoShot({ d0: 3.0, d1: 2.8, a0: -.15, a1: -.2, h0: .2, h1: .18 })) };
SHOTS.F33 = { build: c => { const S = c.set('lobby'); const pd = puddle(S.scene, V(.5, 0, .3), { w: .9, d: .7, seed: 12 }); pd.mesh.material.color.setHex(0xf2c040); pd.mesh.material.opacity = .8; pd.mesh.material.envMapIntensity = 1.4;
  return lobby(c, {
    ollie: { expr: [[0, 'deadpan'], [2.5, 'sly']], look: [[0, 'kernel'], [1.0, [.5, 0, .3]], [2.0, 'cam']], arms: [[0, 'point', 'rest', { L: { at: [.5, .1, .3] } }], [1.6, 'shrug', 'shrug'], [2.6, 'cross', 'cross']] },
    kernel: { expr: [[0, 'cry']], look: [[0, 'ollie'], [.9, [.5, 0, .3]]], arms: [[0, 'face', 'face'], [1.0, 'rest', 'rest']], tremble: [[0, .3]] },
  }, orbitCam(V(.05, 1.0, .25), [[0, 3.1, .35, .35, 40], [4.7, 2.9, .28, .3]]), { noDepth: pd.objs, update(t) { pd.update(.6 + .4 * ss(0, 2, t)); } }); } };
SHOTS.F34 = { build: c => lobby(c, {
  kernel: { expr: [[0, 'panic']], arms: [[0, 'flail', 'flail']], look: [[0, 'ollie'], [.8, 'cam']], tremble: [[0, .8]], hop: [[.05, .12], [.5, .12], [.95, .12], [1.4, .12]] },
  ollie: { expr: [[0, 'deadpan'], [1.6, 'sly']], look: [[0, 'kernel'], [1.5, 'cam']], arms: [[0, 'cross', 'cross']] },
}, twoShot({ d0: 3.3, d1: 3.6, a0: .02, a1: .04, h0: .25, h1: .3 })) };
