// QA: every remaining set with a character for scale/lighting.
import * as THREE from 'three';
import { Actor } from './lib/rig.js';
import { pathCam } from './lib/shot.js';
import { LOOKS } from './cast.js';
import { buildStreet } from './sets/street.js';
import { buildBath, buildFuneral, buildKitchen, buildWoods } from './sets/rooms.js';
import { buildRail } from './sets/rail.js';
import { buildParis } from './sets/paris.js';
export const SETS = { street: buildStreet, bath: buildBath, funeral: buildFuneral, kitchen: buildKitchen, woods: buildWoods, rail: buildRail, paris: buildParis };
const A = (c, n, x, z, yaw, keys = {}) => new Actor(n, LOOKS[n], { dur: c.dur, x, z, yaw, keys });
export const SHOTS = {
  S0: { build: c => ({ set: 'street', setOpt: { time: 'day' }, actors: { t: A(c, 'terry', -1, -5.3, .6, { expr: [[0, 'angry']], arms: [[0, 'hip', 'point']] }), c: A(c, 'carter', .2, -5.4, -.7, { expr: [[0, 'yell']] }) }, cam: pathCam([[0, [-.2, 1.5, 1.5], [-.4, 1.2, -5.3], 40]]) }) },
  S1: { build: c => ({ set: 'street', setOpt: { time: 'night' }, actors: {}, cam: pathCam([[0, [2, 1.6, 4], [2, 2.5, -17], 50]]) }) },
  S2: { build: c => ({ set: 'street', setOpt: { time: 'storm' }, actors: { a: A(c, 'alex', 2, -5, .3, { expr: [[0, 'scared']] }) }, cam: pathCam([[0, [4, 1.5, -1], [3, 1.3, -6], 45]]) }) },
  S3: { build: c => ({ set: 'bath', actors: { t: A(c, 'tod', -.2, .1, .5, { expr: [[0, 'tired']] }) }, cam: pathCam([[0, [.8, 1.5, 2.6], [-.2, 1.1, -.6], 55]]) }) },
  S4: { build: c => ({ set: 'funeral', actors: { a: A(c, 'alex', -.8, -1, -.2), b: A(c, 'bludworth', .9, -1.3, -.6, { expr: [[0, 'ominous']] }) }, cam: pathCam([[0, [.2, 1.5, 2.8], [0, 1.1, -2], 42]]) }) },
  S5: { build: c => ({ set: 'kitchen', actors: { l: A(c, 'lewton', -1.25, .35, Math.PI, { mode: [[0, 'sit']] }) }, cam: pathCam([[0, [.6, 1.5, 1.8], [-1, 1, -.6], 50]]) }) },
  S6: { build: c => ({ set: 'woods', actors: { a: A(c, 'alex', -.9, .4, -.6, { expr: [[0, 'worried']] }) }, cam: pathCam([[0, [1.6, 1.45, 2.3], [-1.2, 1, -.6], 55]]) }) },
  S7: { build: c => ({ set: 'rail', actors: { a: A(c, 'alex', -2.2, 4.2, .4, { expr: [[0, 'scared']] }) }, update(t, x) { x.set.setSignals(t, 1); }, cam: pathCam([[0, [-6.5, 2.2, 11], [.5, 1.4, 0], 50]]) }) },
  S8: { build: c => ({ set: 'paris', actors: { a: A(c, 'alex', 2.8, -5.2, .3), b: A(c, 'clear', 3.7, -5.4, -.2, { expr: [[0, 'happy']] }) }, cam: pathCam([[0, [1, 1.6, 2], [3, 2.8, -6], 50]]) }) },
  S9: { build: c => ({ set: 'rail', actors: {}, update(t, x) { x.set.setSignals(t, 1); }, cam: pathCam([[0, [6, 2.5, 8], [0, 1, 0], 50]]) }) },
  S10: { build: c => ({ set: 'rail', actors: {}, update(t, x) { x.set.setSignals(t, 1); }, cam: pathCam([[0, [-14, 3, 4], [0, 1.2, 0], 50]]) }) },
};
