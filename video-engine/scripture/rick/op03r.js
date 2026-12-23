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
// ---- cast: flat 2D puppet looks (lib/puppet.js). Compact ~3-heads-tall proportions, flat fills, canon outfits ----
const CHIBI = { legK: .74, bodyK: .9, armK: .86, headK: 1.0 };
const LK = {
  // canon: pink top hat with a white X, small dark antlers, fur-coloured ears, brown fur, tan muzzle, blue nose, red shorts, hooves
  chopper: { name: 'Chopper', scale: .62, headR: .37, bodyR: .2, prop: { legK: .6, bodyK: .66, armK: .66, headK: 1 }, armW: .15, legW: .17,
    skin: '#8c4b22', muzzle: '#f0c38e', nose: '#2f6fe0', hoof: '#3a2c30', iris: '#2a160c', eyeW: .19, eyeH: .27, eyeSpread: .4, lash: true,
    antlers: { col: '#5e3a22' }, animalEars: { col: '#8c4b22', inner: '#e8a874' },
    hat: { type: 'tophat', col: '#ec5a92', brimCol: '#d8457e', top: '#f47aa8', mark: 'x', y: .72, r: .55, h: .82, brim: .92, flare: 1.05, tilt: -.06 },
    outfit: { shirt: '#8c4b22', sleeve: '#8c4b22', hand: '#8c4b22', legSkin: '#8c4b22', pants: { col: '#e0452f', len: .5 }, pantsH: .38 } },
  // canon: black top hat, wild blond hair, goatee, black coat with white fur collar, teal vest with two gold crosses, pink leopard trousers, green fur-cuffed boots
  hiriluk: { name: 'Hiriluk', scale: 1.1, bodyR: .18, skin: '#f4d2b0', brow: '#b8962e', iris: '#3a3a2a', eyeH: .17, eyeW: .13,
    hair: { style: 'wild', col: '#f2d65a', side: .5 }, goatee: '#e8c64a',
    hat: { type: 'tophat', col: '#24202a', top: '#34303c', band: '#5a2a3a', y: .66, r: .6, h: 1.05, brim: 1.05, tilt: -.05 },
    outfit: { shirt: '#2aa08a', shirtPat: { type: 'crosses', col: '#f0c840', at: [[.32, -.35], [.62, -.35]] }, coat: { col: '#2c2836', open: .5, len: 1.45, collar: '#eeeae2' }, sleeve: '#2c2836', cuff: '#eeeae2',
      pants: { col: '#f28fb2', pat: 'spots', spot: '#a0305a' }, boots: { col: '#3aa04a', cuff: '#eeeae2', high: true } } },
  // canon: long wavy pale hair, round dark glasses, purple cropped jacket with orange flames, pink crop top with white X, purple trousers, tan belt
  kureha: { name: 'Kureha', lash: true, scale: 1.04, bodyR: .15, skin: '#f4d6be', brow: '#c8c0d0', glasses: '#1a1622',
    hair: { style: 'long', back: 'long', col: '#ebe6f0', side: 1.3 },
    outfit: { shirt: '#f28fb6', shirtPat: { type: 'x', col: '#ffffff', a: .3, r: .34 }, crop: .6, coat: { col: '#7a3aa0', open: .62, len: .62, pat: { type: 'flames', col: '#f28a2a', from: .32 } }, sleeve: '#7a3aa0', cuff: '#f28a2a',
      pants: { col: '#6a2a8e' }, belt: '#c8a070', boots: { col: '#f28a2a', high: true } }, holds: { type: 'bottle', hand: 'R', col: '#8a4a1a', len: .3 } },
  // canon Drum Island winter gear: hooded plaid parka with white fur hem and cuffs, blue shorts with fur cuffs, sandals, straw hat, scar
  luffy: { name: 'Luffy', skin: '#f6d4b0', scar: true, iris: '#1a1418', eyeH: .22,
    hair: { style: 'spiky', col: '#16121a' },
    hat: { type: 'straw', col: '#f2c65c', band: '#d0302a', y: .66, brim: 1.45, r: .78, h: .5, tilt: -.06 },
    outfit: { shirt: '#ecc84a', shirtPat: { type: 'plaid', a: '#ee8a2c', b: 'rgba(70,150,80,.7)', line: '#2e6a3a', n: 3 }, sleeve: '#ecc84a', cuff: '#f6f4ee', hem: '#f6f4ee', strings: '#f6f4ee',
      pants: { col: '#4a72c8', len: .5, cuff: '#f6f4ee' }, pantsH: .24, boots: { sandal: true, col: '#7a4a2a' } } },
  wapol: { name: 'Wapol', scale: 1.18, headR: .3, bodyR: .27, skin: '#f2d0b0', iris: '#2a1a22', mouthY: -.5,
    hair: { style: 'slick', col: '#2a1a22' }, hat: { type: 'crown', col: '#f0c840', y: .7 },
    outfit: { shirt: '#6a4a9a', shirtPat: { type: 'buttons', col: '#f0c840' }, coat: { col: '#e0c040', open: .35, len: 1.3, collar: '#f4efe0' }, sleeve: '#e0c040', cuff: '#f4efe0', pants: { col: '#2a2236' }, boots: { col: '#1a1418' } } },
  // canon Drum guard: white bear-fur hood with ears, riveted steel plate, white fur cloak, orange/purple zig-zag kilt, fur-cuffed boots
  soldier: { name: 'Soldier', scale: 1.0, bodyR: .22, skin: '#e8c4a0', brow: '#2a2038',
    hat: { type: 'hood', col: '#f4f2ec' },
    outfit: { shirt: '#5a6070', plate: '#aab5c4', cloak: '#efece4', sleeve: '#efece4', hand: '#7a4a30', kilt: { col: '#ee8a2a', pat: { type: 'zigzag', a: '#7a3aa0', b: '#f4f2ec' } }, pantsH: .32,
      pants: { col: '#3a3448' }, boots: { col: '#3a2a22', cuff: '#f4f2ec', high: true } } },
  vill1: { name: 'V1', skin: '#f2cba4', hair: { style: 'short', col: '#3a2214' }, outfit: { shirt: '#3a5a8a', coat: { col: '#3a5a8a', open: .12, collar: '#e8e2d6' }, scarf: '#c8402a', pants: { col: '#3a3a44' }, boots: { col: '#3a2a20', cuff: '#e8e2d6' } } },
  vill2: { name: 'V2', lash: true, scale: .94, skin: '#f2cba4', hair: { style: 'long', back: 'long', col: '#d9b36a', side: .9 }, outfit: { shirt: '#c04a4a', shirtPat: { type: 'stripes', col: '#f0e6d6' }, scarf: '#f0e6d6', pants: { col: '#2a2a3a' }, boots: { col: '#4a2a22', cuff: '#f0e6d6' } } },
};
for (const k of Object.keys(LK)) LK[k].prop = Object.assign({}, CHIBI, LK[k].prop && LK[k].prop.legK ? LK[k].prop : {});
LK.chopper0 = { ...LK.chopper, hat: undefined };
export const PUPPET = true;
export const LKX = LK;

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
