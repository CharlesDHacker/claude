// admiral design test on the flat renderer: grey stage lineup (front, three-quarter, side, back) + arm poses
import * as THREE from 'three';
import { FlatActor } from './lib/flat.js';
import { FLOOK } from './lib/flatcast.js';
import { ALOOK } from './lib/admcast.js';
import { orbitCam } from './lib/shot.js';
import { SETS as FS } from './ftz.js';
export const FLAT = true;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// flat backdrop: no floor, no 3D light, no cast shadows (characters are always pure 2D)
function flat() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0xb9c3d6);
  return { scene, noWarm: true, noInk: true, bloom: 0, exposure: 1, grade: { vig: 0, grain: 0 }, aperture: 0, charLight: () => ({ dir: V(-3, 6, 4).normalize(), amb: [1, 1, 1], sun: [1, 1, 1], rim: [0, 0, 0] }) }; }
export const SETS = { grey: FS.grey, flat };
const sh = (set, mk, cam) => ({ build: c => { c.set(set); return { set, actors: mk(), cam }; } });
const BORED = { eyes: 'half', brows: 'flat', mouth: 'line' };
const A = (yaw, x, arms, expr = BORED, o = {}) => new FlatActor(ALOOK.iceSuit, { expr: [[0, expr]], yaw: [[0, yaw]], arms: [[0, ...arms]] }, { x, z: 0, ...o });
export const SHOTS = {
  // turnaround: front, 3/4, side, with the kid for height
  T: sh('flat', () => ({ a: A(0, -.95, ['rest', 'rest']), b: A(.7, -.15, ['rest', 'rest']), c: A(1.45, .6, ['rest', 'rest']),
    k: new FlatActor({ ...FLOOK.luffy, flat2d: true }, { expr: [[0, 'grin']], yaw: [[0, -.4]], arms: [[0, 'rest', 'rest']] }, { x: 1.25, z: .1 }) }),
    orbitCam(V(0, .78, 0), [[0, 7.6, 0, .1, 34], [2, 7.6, 0, .1, 34]])),
  // poses: arms crossed / fists up / pointing
  P: sh('flat', () => ({ a: A(.3, -.75, ['fist', 'fist'], 'stern'), b: A(-.35, .1, ['hip', 'point'], 'determined'), c: A(1.2, .9, ['windup', 'punch'], 'angry') }),
    orbitCam(V(0, .8, 0), [[0, 6.6, 0, .1, 34], [2, 6.6, 0, .1, 34]])),
  // close-up of the head and chest
  C: sh('flat', () => ({ a: A(.25, 0, ['rest', 'rest']) }), orbitCam(V(0, 1.25, 0), [[0, 1.6, 0, .02, 34], [2, 1.6, 0, .02, 34]])),
};
