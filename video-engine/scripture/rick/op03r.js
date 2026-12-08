// OP03 — Tony Tony Chopper explained, in the Final Destination (Rick-style) engine. Characters are the same 2D-on-3D-skeleton cast
// style; sets are Drum Island (snow forest, village day/night, blizzard cliff, pink finale) plus the log cabin for Hiriluk's hut.
import * as THREE from 'three';
import { Actor } from './lib/rig.js';
import { pathCam, orbitCam, ss, cl, mix, pulse } from './lib/shot.js';
import { lin } from './lib/char.js';
import { buildDrum, reindeer } from './sets/drum.js';
import { buildWoods } from './sets/rooms.js';
import { sparks } from './lib/fx.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const H = (style, col, o = {}) => ({ style, col: lin(col), vol: o.vol ?? 1, ...o });
const LK = {
  chopper: { limb: { w: 1.9, arm: lin('#84461f'), leg: lin('#84461f'), hoof: lin('#3a2c30'), shorts: lin('#d8452f'), shortsLen: .6, shoe: 1.7 }, name: 'Chopper', scale: .64, headR: .36, bodyR: .2, skin: lin('#84461f'), skinShade: lin('#4e2810'), muzzle: lin('#e8b884'), muzzleShade: lin('#a8703c'),
    antlers: { css: '#6a4228', ear: '#84461f', inner: '#d89a6a' }, nose: '#2f6fe0',
    hat: { type: 'tophat', col: lin('#e0457f'), brimCol: lin('#c93a6e'), mark: 'x', y: .6, r: .5, h: .78, brim: .74, flare: 1.04, tilt: -.1 },
    top: { type: 'fur', base: lin('#8a4a24'), collar: false }, pants: { col: lin('#d8452f'), h: .2, stripe: lin('#9a2a1c') }, shoes: lin('#3a2418') },
  // canon: black top hat, wild blond hair, black fur-collared coat, teal vest with two gold crosses, pink leopard trousers, green boots
  hiriluk: { limb: { w: 1.25, arm: lin('#16141a'), leg: lin('#e58aa6'), hand: lin('#f6e4d0'), cuff: lin('#f4f2ec') }, name: 'Hiriluk', scale: 1.12, hair: H('spiky', '#ebdfb4', { vol: 1.9 }), top: { type: 'solid', base: lin('#2f9d8a'), crosses: lin('#e8c040'), collar: false },
    jacket: { col: lin('#16141a'), trim: lin('#f4f2ec'), hem: lin('#16141a'), buttons: lin('#e8c040'), openTop: .115, openBot: .085, lapel: true },
    skirt: { col: lin('#16141a'), len: .42, flare: .16 }, pants: { col: lin('#e58aa6'), h: .3, spots: lin('#a8506e') }, shoes: lin('#3a9a3a'),
    hat: { type: 'tophat', col: lin('#121016'), r: .56, h: 1.05, brim: .8, flare: 1.02, tilt: -.06 } },
  // canon: long wavy pale hair, round dark glasses, purple flame jacket over a pink X crop top, purple flame trousers, tan belt
  kureha: { limb: { w: 1.15, arm: lin('#6a2a8a'), fore: lin('#f08a2a'), leg: lin('#4a1e68'), shin: lin('#f08a2a'), hand: lin('#f6e4d0') }, name: 'Kureha', scale: 1.04, bodyR: .15, hair: H('long', '#ece6cc', { back: .95, vol: 1.25 }), glasses: { css: '#0d1218' }, top: { type: 'solid', base: lin('#f08fb4'), xmark: { col: lin('#f4f2ec'), v: .62 }, collar: false },
    jacket: { col: lin('#6a2a8a'), trim: lin('#e8e0f0'), hem: lin('#f08a2a'), openTop: .085, openBot: .065, lapel: true },
    pants: { col: lin('#4a1e68'), h: .5, belt: lin('#c8a878'), stripe: lin('#f08a2a'), cuff: lin('#f08a2a') }, shoes: lin('#2a1838') },
  // canon Drum Island winter gear: hooded yellow-orange plaid parka with white fur hem and cuffs, blue shorts with fur cuffs, sandals, straw hat
  luffy: { name: 'Luffy', limb: { w: 1.4, arm: lin('#e6d45a'), cuff: lin('#f6f4ee'), leg: lin('#f4dcc6'), shorts: lin('#4a72c8'), shortsLen: .82, shortsHem: lin('#f6f4ee'), hand: lin('#f4dcc6'), shoe: 1.3 },
    hair: H('spiky', '#14101a'), top: { type: 'plaid', base: lin('#e6d45a'), dark: lin('#ee8a2c'), line: lin('#4aa05a'), p: .075, hoodie: true, string: lin('#f4f2ec'), hem: lin('#f6f4ee'), collar: false },
    pants: { col: lin('#4a72c8'), h: .22 }, shoes: lin('#5a3a22'),
    hat: { type: 'straw', col: lin('#e8bc58'), band: lin('#c42a2a'), y: .34, z: -.02, r: 1.0, h: .62, brim: 1.55, tilt: -.1 } },
  wapol: { limb: { w: 1.5, arm: lin('#d8c040'), leg: lin('#2a2236'), hand: lin('#f6e4d0'), cuff: lin('#f4efe0') }, name: 'Wapol', scale: 1.14, headR: .3, bodyR: .3, hair: H('slick', '#2a1a22', { vol: .6 }), top: { type: 'stripes', base: lin('#6a4a9a'), line: lin('#4a2a7a'), p: .05, dir: 'h' }, jacket: { col: lin('#d8c040'), pattern: lin('#a87a20'), trim: lin('#f4efe0'), hem: lin('#a87a20'), openTop: .1, openBot: .085, lapel: true, buttons: lin('#f4efe0') },
    pants: { col: lin('#2a2236'), h: .12 }, shoes: lin('#1a1418'), hat: { type: 'tophat', col: lin('#5a3a8a'), band: lin('#e8c040'), r: .66, h: .85, brim: .85, flare: .95, tilt: -.08 } },
  // canon Drum guard: white bear-fur hood, riveted steel plate, white fur cloak, orange zig-zag kilt, fur-cuffed boots
  soldier: { limb: { w: 1.6, arm: lin('#f2f0ea'), leg: lin('#a9b4c2'), hand: lin('#7a4a30'), cuff: lin('#d9dde4'), shoe: 1.5 }, name: 'Soldier', scale: 1.0, bodyR: .24, headR: .27, hair: H('short', '#2a2038'), top: { type: 'solid', base: lin('#a9b4c2'), hem: lin('#e8a24a'), collar: false },
    jacket: { col: lin('#f2f0ea'), trim: lin('#d9dde4'), hem: lin('#f2f0ea'), openTop: .13, openBot: .1, lapel: false },
    skirt: { col: lin('#eca852'), len: .26, flare: .14 }, pants: { col: lin('#eca852'), h: .24, stripe: lin('#7a4aa0') }, shoes: lin('#d8d2c8'),
    hat: { type: 'hood', col: lin('#f4f2ec'), r: 1.02, h: .78, brim: .12, ears: true, tilt: -.1 } },
  vill1: { limb: { w: 1.4, arm: lin('#3a5a8a'), leg: lin('#3a3a3a'), hand: lin('#f6e4d0') }, name: 'V1', hair: H('short', '#3a2214'), top: { type: 'solid', base: lin('#3a5a8a'), hoodie: true, collar: false }, pants: { col: lin('#3a3a3a'), h: .1 }, shoes: lin('#222') },
  vill2: { limb: { w: 1.4, arm: lin('#c04a4a'), leg: lin('#2a2a3a'), hand: lin('#f6e4d0') }, name: 'V2', scale: .94, hair: H('bob', '#d9b36a'), top: { type: 'stripes', base: lin('#c04a4a'), line: lin('#f0e6d6'), p: .05, dir: 'h' }, pants: { col: lin('#2a2a3a'), h: .1 }, shoes: lin('#222') },
};
for (const k of Object.keys(LK)) if (!LK[k].skin) { LK[k].skin = lin('#f2cba4'); LK[k].skinShade = lin('#c4916a'); }
LK.chopper0 = { ...LK.chopper, hat: undefined };

const SETD = {
  forest: o => buildDrum(o, { kind: 'forest' }), village: o => buildDrum(o, { kind: 'village' }), vnight: o => buildDrum(o, { kind: 'village', night: true }),
  cliff: o => buildDrum(o, { kind: 'cliff' }), pink: o => buildDrum(o, { kind: 'forest', pink: true }), hut: r => buildWoods(r),
};
export const SETS = SETD;
const SO = { forest: { kind: 'forest' }, village: { kind: 'village' }, vnight: { kind: 'vnight' }, cliff: { kind: 'cliff' }, pink: { kind: 'pink' }, hut: {} };

// ---- helpers ----
const A = (c, n, x, z, yaw, keys = {}) => new Actor(n, LK[n], { dur: c.dur, x, z, yaw, keys });
const cu = (x, z, yf, d, az = .15, h = .06, fov = 34, T = 3) => orbitCam(V(x, yf < 1 ? yf + .14 : yf + .04, z), [[0, d * 1.12, az, h, fov], [T, d * 1.02, az - .06, h, fov - 2]]);
const wide = (x, z, yf = 1.3, d = 4.6, az = .08, h = .5, fov = 40, T = 4) => orbitCam(V(x, yf, z), [[0, d, az, h, fov], [T, d * .93, az - .05, h, fov]]);
const sh = (key, mk, cam, ex) => ({ build: c => { const S = c.set(key, SO[key]); const m = mk(c, S) || {}; return { set: key, setOpt: SO[key], actors: m.actors || {}, cam, ...(ex ? ex(c, S, m) : {}), ...(m.extra || {}) }; } });
const walkP = (x0, x1, z, t1, t0 = 0) => [[t0, x0, z], [t1, x1, z]];
const gray = (a, b = 0) => ({ grade: t => ({ sat: 1 - a, vig: .5 }) });
const flashAt = (at, k = .7, d = .25, col = [1, .85, .6]) => ({ grade: t => ({ flash: k * pulse(t, at, d), flashCol: col }) });
const herd = (S, specs) => { const g = specs.map(([x, z, ry, o]) => { const r = reindeer(S.scene, x, z, ry, o); return r; }); return g; };

export const SHOTS = {};
// ---- N01–N03: the herd, the blue nose, the fruit
SHOTS.N01 = sh('forest', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { arms: [[0, 'wave', 'rest']], expr: [[0, 'happy'], [.9, 'excited']], hop: [[.3, .06], [.9, .05]], look: [[0, 'cam']] }) } }), cu(0, 0, .72, 2.3, .1, .06, 34, 4.4));
SHOTS['@N01.2'] = sh('forest', (c, S) => { const g = herd(S, [[-1.8, -.8, Math.PI / 2, {}], [-.2, -1.4, Math.PI / 2, { fur: 0x9a6438 }], [1.3, -.6, Math.PI / 2, { s: .9 }], [2.4, -.2, -Math.PI / 2, { blue: true, s: .8 }]]);
  return { actors: {}, extra: { update(t) { g.forEach((r, i) => { r.userData.walk && r.userData.walk(t, i < 3 ? 1 : .15); if (i < 3) r.position.x += t * .5; }); } } }; }, wide(.3, -.6, .8, 6.4, .06, .4, 42, 1.7));
SHOTS.N02 = sh('forest', (c, S) => { const r = reindeer(S.scene, 0, 0, .35, { blue: true }); return { actors: {}, extra: { update(t) { r.userData.walk(t, 0); r.rotation.y = .35 + Math.sin(t * .8) * .08; } } }; }, cu(0, 0, 1.55, 2.2, .45, .02, 34, 2.2));
SHOTS['@N02.2'] = sh('forest', (c, S) => { const g = herd(S, [[-2.2, -1.5, -Math.PI / 2, {}], [-3.4, -.5, -Math.PI / 2, { fur: 0x9a6438 }], [-4.6, -1.2, -Math.PI / 2, {}], [1.6, -.2, -Math.PI / 2 + .5, { blue: true, s: .8 }]]);
  return { actors: {}, extra: { update(t) { g.forEach((r, i) => { r.userData.walk(t, i < 3 ? 1 : 0); if (i < 3) r.position.x -= t * .6; }); } } }; }, wide(0, -.5, .8, 6.8, -.06, .4, 42, 2.2), () => gray(.35));
SHOTS.N03 = sh('forest', c => ({ actors: { ch: A(c, 'chopper0', 0, 0, 0, { expr: [[0, 'surprised'], [.7, 'excited']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, .7, 1.7, .1, .06, 34, 1.0));
SHOTS['@N03.1'] = sh('forest', c => ({ actors: { ch: A(c, 'chopper0', 0, 0, 0, { expr: [[0, 'excited'], [1.5, 'happy']], arms: [[0, 'rest', 'rest'], [1.0, 'cheer', 'cheer']], look: [[0, 'cam']], hop: [[.5, .1], [1.3, .08]] }) } }), cu(0, 0, .75, 1.9, -.1, .06, 36, 3.6), () => flashAt(.2, .8, .6, [.9, .95, 1]));
SHOTS['@N03.3'] = sh('forest', c => ({ actors: { ch: A(c, 'chopper0', -1.2, 0, 1.2, { path: walkP(-1.2, 1.2, 0, 1.4), face: [[0, 1.2]], expr: [[0, 'happy']], arms: [[0, 'rest', 'rest']] }) } }), wide(0, 0, .8, 4.2, 0, .3, 40, 1.5));
// ---- N04–N05: the monster
SHOTS.N04 = sh('village', c => ({ actors: { ch: A(c, 'chopper0', -.9, 0, .25, { expr: [[0, 'happy'], [1.6, 'worried']], arms: [[0, 'rest', 'rest'], [1.8, 'wave', 'rest']] }),
  v1: A(c, 'vill1', 1.0, .1, -.3, { expr: [[0, 'neutral'], [1.2, 'scared']], arms: [[0, 'rest', 'rest'], [1.2, 'shield', 'shield']], look: [[0, 'ch']] }), v2: A(c, 'vill2', 1.8, -.1, -.4, { expr: [[0, 'surprised'], [1.2, 'scream']], arms: [[0, 'rest', 'rest'], [1.2, 'shield', 'shield']], look: [[0, 'ch']] }) } }), wide(.6, 0, 1.0, 4.8, -.05, .4, 40, 3.8), c => flashAt(2.8, .5, .2));
SHOTS['@N04.3'] = sh('village', c => ({ actors: { ch: A(c, 'chopper0', 0, 0, .2, { expr: [[0, 'worried'], [.15, 'pain']], jolt: [[.1, .9]], lean: [[0, 0, 0], [.2, -.3, 0], [1.2, -.2, 0]], arms: [[0, 'rest', 'rest'], [.2, 'shield', 'shield']] }) } }), cu(0, 0, .72, 1.7, .2, .06, 34, 1.4), () => ({ ...flashAt(.1, .9, .15, [1, .9, .7]), shake: 0 }));
SHOTS.N05 = sh('forest', c => ({ actors: { ch: A(c, 'chopper0', 0, 0, .3, { mode: [[0, 'sit']], expr: [[0, 'sad'], [1.5, 'cry']], arms: [[0, 'knee', 'knee']] }) } }), cu(0, 0, .5, 2.4, .2, .1, 36, 2.8), () => gray(.35));
SHOTS['@N05.2'] = sh('cliff', c => ({ actors: { ch: A(c, 'chopper0', -6, 0, .3, { mode: [[0, 'lie']], expr: [[0, 'pain'], [1.2, 'tired']] }) } }), cu(-6, 0, .3, 2.2, .3, .3, 38, 2.1), () => gray(.3));
// ---- N06–N07: Hiriluk finds him
SHOTS.N06 = sh('cliff', c => ({ actors: { ch: A(c, 'chopper0', -5.4, 0, .3, { mode: [[0, 'lie']], expr: [[0, 'pain']] }), hi: A(c, 'hiriluk', -1.4, .2, -1.2, { path: [[0, -1.4, .2], [2.6, -4.2, .2], [3.2, -4.4, .5]], face: [[0, -1.5], [2.5, -1.2]], expr: [[0, 'worried']], arms: [[0, 'rest', 'rest']] }) } }), wide(-3.2, 0, 1.0, 5.6, .1, .4, 40, 3.8), () => gray(.15));
SHOTS['@N06.3'] = sh('cliff', c => ({ actors: { ch: A(c, 'chopper0', -5.4, 0, .3, { mode: [[0, 'lie']], expr: [[0, 'pain'], [.8, 'relief']] }), hi: A(c, 'hiriluk', -4.4, .5, -.9, { mode: [[0, 'crouch']], expr: [[0, 'worried'], [.8, 'calm']], arms: [[0, 'reach', 'rest', { R: { at: [-5.2, .45, .15] } }]] }) } }), wide(-4.9, .2, .7, 3.4, .2, .3, 40, 1.5));
SHOTS.N07 = sh('hut', c => ({ actors: { hi: A(c, 'hiriluk', -.7, .1, .5, { expr: [[0, 'happy']], arms: [[0, 'rest', 'point', { R: { at: [.2, .55, .3] } }], [2.4, 'hip', 'hip']], look: [[0, 'ch']] }), ch: A(c, 'chopper0', .5, .2, -.5, { expr: [[0, 'surprised'], [1.5, 'excited']], arms: [[0, 'rest', 'rest']], look: [[0, 'hi']] }) } }), wide(0, .1, .9, 3.6, 0, .3, 40, 4.1));
SHOTS['@N07.2'] = sh('hut', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { expr: [[0, 'surprised'], [.5, 'cheer']], arms: [[0, 'rest', 'up'], [.5, 'cheer', 'cheer']], hop: [[.5, .1]], look: [[0, 'cam']] }) } }), cu(0, 0, .74, 1.7, .1, .06, 34, 1), () => flashAt(.2, .5, .5, [1, .8, .9]));
// ---- N08–N09: the dream
SHOTS.N08 = sh('village', c => ({ actors: { hi: A(c, 'hiriluk', -.5, 0, .3, { expr: [[0, 'happy'], [2, 'excited']], arms: [[0, 'rest', 'point', { R: { at: [1.2, 6, -8] } }]], look: [[0, [1.2, 6, -8]]] }), ch: A(c, 'chopper', .7, .1, -.3, { expr: [[0, 'calm'], [1.5, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, [1.2, 6, -8]]] }) } }), wide(.1, 0, 1.2, 4.6, .05, .35, 40, 5));
SHOTS['@N08.3'] = sh('pink', c => ({ actors: {} }), pathCam([[0, [0, 1.6, 5], [0, 2.4, -4], 46], [1.4, [.3, 1.9, 4.4], [0, 2.8, -4], 44]]));
SHOTS.N09 = sh('vnight', c => ({ actors: { v1: A(c, 'vill1', -1.8, 0, .4, { expr: [[0, 'sad']], arms: [[0, 'rest', 'rest']] }), v2: A(c, 'vill2', -.6, .2, .3, { expr: [[0, 'sad']], arms: [[0, 'rest', 'rest']] }), hi: A(c, 'hiriluk', 1.2, 0, -.4, { expr: [[0, 'calm'], [1.5, 'determined']], arms: [[0, 'rest', 'rest']] }) } }), wide(0, 0, 1.2, 4.8, -.05, .4, 40, 3.1));
SHOTS['@N09.2'] = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { expr: [[0, 'determined'], [1.2, 'calm']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.75, 1.9, .1, .06, 34, 2.0));
// ---- N10–N13: the illness and the mushroom
SHOTS.N10 = sh('hut', c => ({ actors: { hi: A(c, 'hiriluk', -.6, .1, .4, { mode: [[0, 'sit']], expr: [[0, 'tired']], arms: [[0, 'rest', 'rest']], tremble: [[0, .3]] }), ch: A(c, 'chopper', .6, .2, -.5, { expr: [[0, 'worried'], [1.5, 'sad']], arms: [[0, 'rest', 'rest']], look: [[0, 'hi']] }) } }), wide(0, .1, .8, 3.8, 0, .3, 40, 2.6), () => ({}));
SHOTS.N11 = sh('hut', c => ({ actors: { ch: A(c, 'chopper', 0, .2, 0, { expr: [[0, 'worried'], [1.8, 'determined']], arms: [[0, 'rest', 'hold']], look: [[0, 'cam']] }) } }), cu(0, .2, .72, 1.8, .15, .06, 34, 2.9));
SHOTS['@N11.3'] = sh('cliff', c => ({ actors: { ch: A(c, 'chopper', -8.4, 0, 1.57, { path: walkP(-8.4, -4.4, 0, 2.6), face: [[0, 1.57]], expr: [[0, 'determined']], arms: [[0, 'rest', 'rest']] }) } }), wide(-6.2, 0, .7, 4.6, 1.2, .2, 40, 2.8));
SHOTS.N12 = sh('hut', c => ({ actors: { ch: A(c, 'chopper', .7, .2, -.4, { expr: [[0, 'worried'], [1.1, 'shock']], arms: [[0, 'rest', 'rest']], look: [[0, 'hi']] }), hi: A(c, 'hiriluk', -.7, .1, .4, { mode: [[0, 'sit']], expr: [[0, 'calm']], arms: [[0, 'rest', 'rest'], [1.0, 'rest', 'eat']] }) } }), wide(0, .1, .8, 3.8, 0, .3, 40, 2.6), () => flashAt(1.2, .5, .3, [1, .3, .3]));
SHOTS.N13 = sh('hut', c => ({ actors: { hi: A(c, 'hiriluk', -.6, .1, .4, { mode: [[0, 'sit']], expr: [[0, 'calm'], [2, 'happy']], arms: [[0, 'rest', 'rest']] }), ch: A(c, 'chopper', .6, .2, -.5, { expr: [[0, 'sad'], [2, 'cry']], arms: [[0, 'rest', 'rest']], look: [[0, 'hi']] }) } }), wide(0, .1, .8, 3.8, 0, .3, 40, 4.5));
SHOTS['@N13.3'] = sh('hut', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { mode: [[0, 'sit']], expr: [[0, 'happy']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.2, 1.8, .1, .06, 34, 1.5));
// ---- N14–N18: Wapol's lie and the question
SHOTS.N14 = sh('vnight', c => ({ actors: { wa: A(c, 'wapol', 0, 0, 0, { expr: [[0, 'sly']], arms: [[0, 'hip', 'hip']], look: [[0, 'cam']] }), s1: A(c, 'soldier', -1.5, .2, .3, { expr: [[0, 'stern']], arms: [[0, 'rest', 'rest']] }), s2: A(c, 'soldier', 1.5, .2, -.3, { expr: [[0, 'stern']], arms: [[0, 'rest', 'rest']] }) } }), wide(0, 0, 1.3, 4.8, -.05, .4, 40, 2.4));
SHOTS['@N14.2'] = sh('vnight', c => ({ actors: { wa: A(c, 'wapol', 0, 0, 0, { expr: [[0, 'sly'], [1, 'ominous']], arms: [[0, 'hip', 'hip']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.78, 2.0, -.15, .06, 34, 1.7));
SHOTS.N15 = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', -2.6, .6, 1.2, { path: [[0, -2.6, .6], [2.2, -.2, .3]], face: [[0, 1.3], [2.1, .3]], expr: [[0, 'determined']], arms: [[0, 'rest', 'rest']] }), s1: A(c, 'soldier', .9, 0, -.5, { expr: [[0, 'stern']], arms: [[0, 'rest', 'rest'], [2.5, 'guard', 'guard']] }), s2: A(c, 'soldier', 1.9, .2, -.4, { expr: [[0, 'stern']], arms: [[0, 'rest', 'rest'], [2.5, 'guard', 'guard']] }) } }), wide(-.2, 0, 1.2, 5.2, .02, .4, 40, 4.1));
SHOTS['@N15.3'] = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { expr: [[0, 'determined'], [1.2, 'calm']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.78, 1.9, .1, .06, 34, 1.3));
SHOTS.N16 = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { expr: [[0, 'calm'], [.9, 'sad']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.8, 2.4, .1, .06, 34, .9));
SHOTS['@N16.1'] = sh('vnight', c => ({ actors: { s1: A(c, 'soldier', -.7, 0, .3, { expr: [[0, 'scared']], arms: [[0, 'guard', 'guard']] }), s2: A(c, 'soldier', .7, .1, -.3, { expr: [[0, 'nervous']], arms: [[0, 'guard', 'guard']] }) } }), wide(0, 0, 1.2, 4.0, 0, .4, 40, 2.2), () => gray(.4));
SHOTS['@N16.2'] = sh('hut', c => ({ actors: { hi: A(c, 'hiriluk', -.2, .1, .2, { mode: [[0, 'sit']], expr: [[0, 'sad']], arms: [[0, 'rest', 'rest']] }) } }), cu(-.2, .1, 1.1, 2.6, .15, .1, 36, 2.4), () => gray(.5));
SHOTS.N17 = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { expr: [[0, 'sad'], [1, 'cry']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.82, 1.4, .06, .04, 32, 2.0));
SHOTS.N18 = sh('vnight', c => ({ actors: { hi: A(c, 'hiriluk', 0, 0, 0, { expr: [[0, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), wide(0, 0, 1.4, 4.6, 0, .35, 40, 4), () => ({ ...flashAt(1.6, 1.0, .7, [1, 1, 1]), bloom: .8 }));
SHOTS['@N18.1'] = sh('forest', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { mode: [[0, 'kneel']], expr: [[0, 'cry']], arms: [[0, 'rest', 'rest']] }) } }), cu(0, 0, .5, 2.0, .2, .1, 36, 2.5), () => gray(.4));
// ---- N19–N20: the doctor's student
SHOTS.N19 = sh('hut', c => ({ actors: { ku: A(c, 'kureha', -.6, .1, .5, { expr: [[0, 'stern']], arms: [[0, 'cross', 'cross']], look: [[0, 'ch']] }), ch: A(c, 'chopper', .6, .3, -.5, { mode: [[0, 'kneel']], expr: [[0, 'cry'], [2, 'determined']], arms: [[0, 'rest', 'rest']], look: [[0, 'ku']] }) } }), wide(0, .1, .9, 3.8, 0, .3, 40, 3.2));
SHOTS['@N19.2'] = sh('hut', c => ({ actors: { ku: A(c, 'kureha', 0, 0, 0, { expr: [[0, 'stern'], [.8, 'sly']], arms: [[0, 'cross', 'cross']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.5, 1.9, .12, .06, 34, 1.5));
SHOTS.N20 = sh('hut', c => ({ actors: { ch: A(c, 'chopper', 0, .2, 0, { expr: [[0, 'determined']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, .2, .72, 1.8, -.2, .06, 34, 3.1));
SHOTS['@N20.3'] = sh('hut', c => ({ actors: { ch: A(c, 'chopper', 0, .2, 0, { expr: [[0, 'happy'], [1, 'determined']], arms: [[0, 'rest', 'rest'], [.6, 'rest', 'cheer']], look: [[0, 'cam']] }) } }), cu(0, .2, .76, 1.5, .1, .06, 32, 1.8), () => flashAt(.1, .4, .4, [1, .95, .8]));
// ---- N21–N23: the boy in the straw hat
SHOTS.N21 = sh('cliff', c => ({ actors: { lu: A(c, 'luffy', -9.2, 0, 1.57, { path: walkP(-9.2, -4.6, 0, 3.2), face: [[0, 1.57]], expr: [[0, 'grin']], arms: [[0, 'rest', 'rest']] }) } }), wide(-6.9, 0, 1.1, 5.2, 1.2, .2, 40, 3.8));
SHOTS['@N21.4'] = sh('vnight', c => ({ actors: { lu: A(c, 'luffy', -.9, 0, .4, { expr: [[0, 'grin']], arms: [[0, 'rest', 'rest']], look: [[0, 'ch']] }), ch: A(c, 'chopper', .9, .1, -.4, { expr: [[0, 'surprised']], arms: [[0, 'rest', 'rest']], look: [[0, 'lu']] }) } }), wide(0, 0, 1.0, 4.4, 0, .35, 40, 1.4));
SHOTS.N22 = sh('vnight', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { expr: [[0, 'sad'], [1, 'cry']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, .74, 1.6, .1, .06, 32, 2.6), () => ({}));
SHOTS['@N22.2'] = sh('vnight', c => ({ actors: { lu: A(c, 'luffy', -.9, 0, .4, { expr: [[0, 'calm']], arms: [[0, 'rest', 'rest']], look: [[0, 'ch']] }), ch: A(c, 'chopper', .9, .1, -.4, { expr: [[0, 'cry']], arms: [[0, 'rest', 'rest']], look: [[0, 'lu']] }) } }), wide(0, 0, 1.0, 4.2, .05, .35, 40, 2.4));
SHOTS.N23 = sh('vnight', c => ({ actors: { lu: A(c, 'luffy', 0, 0, 0, { expr: [[0, 'calm'], [.5, 'yell']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, 1.55, 1.9, .1, .06, 34, 2.2), () => ({ ...flashAt(.6, .8, .3, [1, .95, .8]) }));
SHOTS['@N23.2'] = sh('vnight', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { expr: [[0, 'cry'], [1, 'cheer']], arms: [[0, 'rest', 'rest'], [1, 'cheer', 'cheer']], hop: [[1, .1]], look: [[0, 'cam']] }) } }), cu(0, 0, .74, 1.6, -.1, .06, 32, 1.8));
// ---- N24: the cannons
SHOTS.N24 = sh('vnight', c => ({ actors: { ku: A(c, 'kureha', -.8, 0, .2, { expr: [[0, 'stern'], [1.4, 'sly']], arms: [[0, 'cross', 'cross']], look: [[0, [1, 6, -8]]] }) } }), cu(-.8, 0, 1.4, 3.4, -.3, .5, 40, 6.3),
  () => ({ grade: t => ({ flash: .6 * (pulse(t, 1.6, .25) + pulse(t, 2.3, .25) + pulse(t, 3.0, .25)), flashCol: [1, .6, .8] }), bloom: .8 }));
// ---- N25–N26: pink snow
SHOTS.N25 = sh('pink', c => ({ actors: {} }), pathCam([[0, [-2, 1.6, 5], [-1, 2.6, -4], 46], [4, [1, 1.9, 4.6], [0, 3, -4], 44]]));
SHOTS['@N25.2'] = sh('pink', c => ({ actors: { ch: A(c, 'chopper', -.8, 0, .4, { expr: [[0, 'cry'], [1.6, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, [0, 6, -4]]] }), lu: A(c, 'luffy', .9, .1, -.4, { expr: [[0, 'grin']], arms: [[0, 'rest', 'rest']], look: [[0, [0, 6, -4]]] }) } }), wide(0, 0, 1.0, 4.6, 0, .35, 40, 1.8));
SHOTS.N26 = sh('pink', c => ({ actors: { ch: A(c, 'chopper', 0, 0, 0, { expr: [[0, 'cry'], [2, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }) } }), cu(0, 0, .74, 1.7, .08, .06, 32, 5.7));
SHOTS['@N26.3'] = sh('pink', c => ({ actors: { ch: A(c, 'chopper', -.5, 0, .3, { expr: [[0, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, 'cam']] }), hi: A(c, 'hiriluk', 1.2, -.7, -.3, { expr: [[0, 'happy']], arms: [[0, 'rest', 'rest']], look: [[0, 'ch']] }) } }), wide(.3, -.3, 1.2, 5.0, 0, .35, 40, 2.8), () => ({ grade: t => ({ fade: ss(1.6, 2.6, t) }) }));
