// flat 2D character test: lineup on a grey stage, then Luffy + Chopper in the Drum forest
import * as THREE from 'three';
import { FlatActor } from './lib/flat.js';
import { FLOOK } from './lib/flatcast.js';
import { orbitCam } from './lib/shot.js';
import { buildDrum } from './sets/drum.js';
import { drawnForest } from './sets/drawn.js';
export const FLAT = true;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function grey(renderer) { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9a9aa2);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xb8c8ff, 0x7a6a5a, 1.1));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0xa0a0a8, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  return { scene, sun, sunDir: V(-3, 6, 4).normalize(), noWarm: true, noInk: true, bloom: 0, exposure: 1, grade: { vig: .2, grain: .01 }, charLight: () => ({ dir: V(-3, 6, 4).normalize(), amb: [.45, .45, .55], sun: [1, .96, .9], rim: [.3, .3, .35] }) }; }
export const SETS = { grey, forest: r => drawnForest(r) };
const sh = (set, mk, cam) => ({ build: c => { c.set(set); return { set, actors: mk(), cam }; } });
export const SHOTS = {
  A: sh('grey', () => ({ l: new FlatActor(FLOOK.luffy, { expr: [[0, 'grin'], [1, 'shock']], arms: [[0, 'rest', 'rest'], [1, 'hip', 'wave']], yaw: [[0, .3]] }, { x: -.45, z: 0 }),
    c: new FlatActor(FLOOK.chopper, { expr: [[0, 'happy'], [1, 'cry']], arms: [[0, 'rest', 'rest'], [1, 'cheer', 'cheer']], yaw: [[0, -.3]] }, { x: .4, z: .1 }) }),
    orbitCam(V(0, .7, 0), [[0, 4.6, 0, .12, 34], [2, 4.5, 0, .12, 34]])),
  B: sh('grey', () => ({ l: new FlatActor(FLOOK.luffy, { yaw: [[0, 0], [.5, .8], [1.0, 1.57], [1.5, 2.6]], expr: [[0, 'grin'], [.8, 'angry']], arms: [[0, 'rest', 'rest'], [.8, 'rest', 'punch']] }, { x: 0, z: 0 }) }),
    orbitCam(V(0, .8, 0), [[0, 2.4, 0, .05, 34], [2, 2.4, 0, .05, 34]])),
  D: sh('forest', () => ({ ch: new FlatActor(FLOOK.chopper, { expr: [[0, 'happy'], [1, 'sob']], arms: [[0, 'rest', 'rest'], [1, 'cover', 'cover']], yaw: [[0, .5]] }, { x: -.3, z: .15 }),
    lu: new FlatActor(FLOOK.luffy, { expr: [[0, 'grin']], yaw: [[0, -.5]], arms: [[0, 'hip', 'wave']] }, { x: .3, z: 0 }) }),
    orbitCam(V(0, .7, 0), [[0, 3.7, .08, .14, 36], [2, 3.55, .05, .14, 36]])),
  E: sh('forest', () => ({ ch: new FlatActor(FLOOK.chopper, { expr: [[0, 'surprised'], [1, 'tearsmile']], arms: [[0, 'beg', 'beg']], yaw: [[0, .75]], hy: [[0, -.1]] }, { x: -.32, z: .25, seed: 2 }),
    lu: new FlatActor(FLOOK.luffy, { expr: [[0, 'bigsmile']], yaw: [[0, -.7]], arms: [[0, 'hip', 'point']] }, { x: .36, z: -.05, seed: 5 }) }),
    orbitCam(V(0, .62, .05), [[0, 3.1, .12, .08, 36], [2, 2.95, .1, .08, 36]])),
  F: sh('forest', () => ({ l: new FlatActor(FLOOK.luffyC, { expr: [[0, 'stern']], yaw: [[0, .08]], arms: [[0, 'rest', 'rest']] }, { x: 0, z: 0 }) }),
    orbitCam(V(0, .95, 0), [[0, 1.25, 0, .02, 34], [2, 1.2, 0, .02, 34]])),
  G: sh('forest', () => ({ l: new FlatActor(FLOOK.luffyC, { expr: [[0, 'stern']], yaw: [[0, .05]], arms: [[0, 'rest', 'rest']] }, { x: 0, z: 0 }) }),
    orbitCam(V(0, .7, 0), [[0, 3.2, 0, .03, 34], [2, 3.1, 0, .03, 34]])),
};
