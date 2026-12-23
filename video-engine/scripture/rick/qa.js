// QA sheet: cast lineup, poses and expressions in the lobby.
import * as THREE from 'three';
import { Actor } from './lib/rig.js';
import { pathCam, orbitCam } from './lib/shot.js';
import { LOOKS } from './cast.js';
import { buildLobby } from './sets/lobby.js';
import { buildAirport } from './sets/airport.js';
import { buildCabin } from './sets/cabin.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SETS = { lobby: buildLobby, airport: buildAirport, cabin: buildCabin };
const names = ['ollie', 'kernel', 'alex', 'clear', 'carter', 'terry', 'tod', 'billy', 'lewton', 'bludworth', 'attendant', 'officer'];
const exprs = ['neutral', 'happy', 'scared', 'scream', 'cry', 'angry', 'pain', 'shock', 'sad', 'tired', 'cheer', 'determined'];
const line = (c, f) => { const A = {}; names.forEach((n, i) => { A[n] = new Actor(n, LOOKS[n], { dur: c.dur, x: -4.4 + i * .8, z: 0, yaw: 0, keys: f(n, i) }); }); return A; };
const wide = pathCam([[0, [0, 1.3, 7.5], [0, 1.0, 0], 50]]);
export const SHOTS = {
  Q0: { build: c => ({ set: 'airport', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, x: -2, z: -3, yaw: 2.6, keys: { look: [[0, [0, 6, -30]]] } }), c: new Actor('clear', LOOKS.clear, { dur: c.dur, x: -1, z: -2.5, yaw: 3.0 }) }, cam: pathCam([[0, [-.5, 1.5, 4], [-1, 2.2, -10], 40]]) }) },
  Q1x: { build: c => ({ set: 'airport', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, x: 7, z: -3, yaw: 0, keys: { path: [[0, 2, 2], [3, 6, -3]] } }), b: new Actor('lewton', LOOKS.lewton, { dur: c.dur, keys: { path: [[0, 1, 3], [3, 5, -2]] } }) }, cam: pathCam([[0, [-3, 1.6, 6], [4, 1.3, -2], 38], [3, [-1, 1.6, 6], [6, 1.3, -3], 38]]) }) },
  Q1: { build: c => { const z = r => 5 - 1.2 - r * .82; return { set: 'cabin', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, x: -1.5, z: z(5) - .05, yaw: Math.PI, keys: { mode: [[0, 'sit']], expr: [[0, 'tired']], arms: [[0, 'armrest', 'lap']] } }), c: new Actor('clear', LOOKS.clear, { dur: c.dur, x: 1.02, z: z(4) - .05, yaw: Math.PI, keys: { mode: [[0, 'sit']], arms: [[0, 'lap', 'lap']] } }), t: new Actor('tod', LOOKS.tod, { dur: c.dur, x: -1.02, z: z(5) - .05, yaw: Math.PI, keys: { mode: [[0, 'sit']], look: [[0, 'alex']] } }), at: new Actor('attendant', LOOKS.attendant, { dur: c.dur, x: 0, z: z(3), yaw: 0 }) }, cam: pathCam([[0, [.3, 1.5, z(8)], [-1, .9, z(4)], 46]]) }; } },
  Q8: { build: c => { const z = r => 5 - 1.2 - r * .82; return { set: 'cabin', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, x: -1.5, z: z(5) - .05, yaw: Math.PI, keys: { mode: [[0, 'sit']], expr: [[0, 'scared']], arms: [[0, 'armrest', 'armrest']], look: [[0, 'cam']] } }) }, cam: pathCam([[0, [-.9, 1.25, z(3.3)], [-1.5, 1.05, z(5)], 40]]) }; } },
  Q2: { build: c => ({ set: 'lobby', actors: line(c, (n, i) => ({ face: [[0, i * .55]], expr: [[0, exprs[i]]] })), cam: wide }) },
  Q3: { build: c => ({ set: 'lobby', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, keys: { path: [[0, -3, 1], [3, 1, 1]] } }), b: new Actor('carter', LOOKS.carter, { dur: c.dur, keys: { path: [[0, -3, -.5], [1.8, 2.5, -.5]] } }), k: new Actor('kernel', LOOKS.kernel, { dur: c.dur, x: 2, z: 1.5, keys: { mode: [[0, 'crouch']], expr: [[0, 'scared']], arms: [[0, 'head', 'head']] } }), o: new Actor('ollie', LOOKS.ollie, { dur: c.dur, x: 3.2, z: 1.2, yaw: -.6, keys: { arms: [[0, 'cross', 'cross']] } }) }, cam: pathCam([[0, [0, 1.4, 6.5], [0, .9, 0], 50]]) }) },
  Q4: { build: c => ({ set: 'lobby', actors: { a: new Actor('alex', LOOKS.alex, { dur: c.dur, x: 0, z: 0, keys: { path: [[0, -2, 0], [3, 1.5, 0]] } }) }, cam: orbitCam(t => V(-2 + 3.5 * t / 3, 1, 0), [[0, 3, 0, .2]]) }) },
  Q5: { build: c => ({ set: 'lobby', actors: line(c, (n, i) => ({ arms: [[0, ['up', 'head', 'face', 'mouth', 'shield', 'guard', 'push', 'point', 'hip', 'wave', 'shrug', 'cheer'][i]]] })), cam: wide }) },
  Q6: { build: c => ({ set: 'lobby', actors: line(c, (n, i) => ({ face: [[0, 1.57]], arms: [[0, ['up', 'head', 'face', 'mouth', 'shield', 'guard', 'push', 'point', 'hip', 'wave', 'shrug', 'cheer'][i]]] })), cam: wide }) },
  Q7: { build: c => ({ set: 'lobby', actors: line(c, (n, i) => ({ mode: [[0, ['crouch', 'sit', 'lie', 'kneel', 'cower', 'slump', 'crouch', 'sit', 'lie', 'kneel', 'cower', 'slump'][i], { dir: i % 2 ? 'front' : 'back' }]] })), cam: pathCam([[0, [0, 1.6, 7], [0, .6, 0], 50]]) }) },
};
