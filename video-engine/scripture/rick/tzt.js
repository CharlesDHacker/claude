// toy character test: grey stage lineup, then the cast in the forest set
import * as THREE from 'three';
import { Actor } from './lib/toy.js';
import { CAST, toyDeer } from './lib/opcast.js';
import { orbitCam, pathCam } from './lib/shot.js';
import { buildDrum } from './sets/drum.js';
import { buildWoods } from './sets/rooms.js';
export const TOY = true;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function grey(renderer) { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9a9aa2);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xb8c8ff, 0x7a6a5a, 1.1));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0xa0a0a8, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  return { scene, sun, sunDir: V(-3, 6, 4).normalize(), noWarm: true, noInk: true, bloom: 0, exposure: 1, grade: { vig: .2, grain: .01 }, charLight: () => ({}) }; }
export const SETS = { grey, forest: r => buildDrum(r, { kind: 'forest' }), hut: r => buildWoods(r), vnight: r => buildDrum(r, { kind: 'village', night: true }) };
const C = {}; const get = (k, f) => C[k] || (C[k] = f());
const add = (S, toy) => { S.scene.add(toy.root); return toy; };
const sh = (set, mk, cam) => ({ build: c => { const S = c.set(set); const actors = mk(S); return { set, actors, cam }; } });
export const SHOTS = {
  A: sh('grey', S => { const names = ['chopper', 'luffy', 'hiriluk', 'kureha']; const o = {}; names.forEach((n, i) => { const t = add(S, get(n, CAST[n])); o[n] = new Actor(t, { expr: [[0, ['excited', 'grin', 'bigsmile', 'sly'][i]], [1, ['cry', 'yell', 'calm', 'stern'][i]]], arms: [[0, 'rest', 'rest'], [1, 'cheer', 'wave']], yaw: [[0, .25]] }, { x: -1.35 + i * .9, z: 0, seed: i }); }); return o; },
    orbitCam(V(0, .8, 0), [[0, 4.6, .15, .3, 34], [2, 4.4, .1, .3, 34]])),
  B: sh('grey', S => { const names = ['wapol', 'soldier', 'vill1', 'vill2']; const o = {}; names.forEach((n, i) => { const t = add(S, get(n, CAST[n])); o[n] = new Actor(t, { expr: [[0, ['sly', 'stern', 'surprised', 'worried'][i]]], arms: [[0, 'hip', 'rest']], yaw: [[0, .2]] }, { x: -1.35 + i * .9, z: 0, seed: i }); }); return o; },
    orbitCam(V(0, .8, 0), [[0, 4.6, .15, .3, 34], [2, 4.4, .1, .3, 34]])),
  C: sh('grey', S => { const t = add(S, get('luffy', CAST.luffy)); return { l: new Actor(t, { yaw: [[0, 0], [.5, .8], [1.0, 1.57], [1.5, 2.4]], expr: [[0, 'grin'], [.8, 'shock'], [1.4, 'pain']], arms: [[0, 'rest', 'rest'], [.8, 'rest', 'punch']] }, { x: 0, z: 0 }) }; },
    orbitCam(V(0, 1.2, 0), [[0, 1.9, 0, .05, 34], [2, 1.9, 0, .05, 34]])),
  D: sh('forest', S => { const ch = add(S, get('chopper', CAST.chopper)), lu = add(S, get('luffy', CAST.luffy)); const d = toyDeer({ blue: false }); d.position.set(1.4, 0, -1.2); d.rotation.y = -.6; S.scene.add(d);
    return { ch: new Actor(ch, { expr: [[0, 'happy'], [1, 'sob']], arms: [[0, 'rest', 'rest'], [1, 'cover', 'cover']], yaw: [[0, .5]] }, { x: -.3, z: .2 }), lu: new Actor(lu, { expr: [[0, 'grin']], yaw: [[0, -.5]], arms: [[0, 'hip', 'wave']] }, { x: .5, z: 0 }) }; },
    orbitCam(V(.1, .75, 0), [[0, 3.2, .1, .25, 36], [2, 3.0, .05, .25, 36]])),
};
