// Puppet lineup test on a plain grey stage.
import * as THREE from 'three';
import { Actor } from './lib/rig.js';
import { Deer } from './lib/beasts.js';
import { orbitCam } from './lib/shot.js';
import { LKX } from './op03r.js';
export const PUPPET = true;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SETS = { grey: () => { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8a8a90); const sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(sun, new THREE.AmbientLight(0xffffff, 1)); const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x7a7a80 })); g.rotation.x = -Math.PI / 2; scene.add(g); return { scene, sun, sunDir: V(.3, 1, .4).normalize(), charLight: () => ({ dir: V(0, 1, 0), amb: [1, 1, 1], sun: [1, 1, 1], rim: [0, 0, 0] }) }; } };
const Q = new URLSearchParams(location.search);
export const SHOTS = {};
const row = (names, yaw, ex) => c => { const a = {}; names.forEach((n, i) => { a[n + i] = new Actor(n, LKX[n], { dur: 30, x: (i - (names.length - 1) / 2) * .62, z: 0, yaw, keys: { expr: [[0, ex]], arms: [[0, 'rest']] } }); }); return a; };
SHOTS.A = { build: c => ({ set: 'grey', actors: row(['chopper', 'luffy', 'hiriluk', 'kureha'], .0, 'happy')(c), cam: orbitCam(V(0, .75, 0), [[0, 7.4, 0, .3, 34]]) }) };
SHOTS.B = { build: c => ({ set: 'grey', actors: row(['soldier', 'wapol', 'vill1', 'vill2'], .6, 'angry')(c), cam: orbitCam(V(0, .8, 0), [[0, 7.4, 0, .3, 34]]) }) };
SHOTS.C = { build: c => ({ set: 'grey', actors: { ...row(['chopper', 'luffy', 'hiriluk'], Math.PI / 2, 'surprised')(c), d: new Deer('d', { s: .9, fur: '#8a5a34', blue: true }, { x: 1.7, z: -.5, yaw: -Math.PI / 2 }) }, cam: orbitCam(V(.3, .75, 0), [[0, 7.4, 0, .3, 34]]) }) };
SHOTS.D = { build: c => ({ set: 'grey', actors: row(['chopper', 'luffy', 'hiriluk', 'kureha'], -.7, 'cry')(c), cam: orbitCam(V(0, .75, 0), [[0, 7.4, 0, .3, 34]]) }) };
