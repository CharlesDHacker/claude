// Sets assembled from the scenery kit, following docs/04-scenery-playbook.md.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, sakuraTree, bushes, stoneLantern, grass, rocks, roof, leafTex } from './sets3d.js';
import { ground, stones, sand, foam, water as waterTex, fishTex, gullTex, foliage, woodGrain, roofTiles } from './drawtex.js';
import { SETS18 } from './kitsets18.js';
import { SETS19 } from './kitsets19.js';
import { SETSAN01 } from './an01sets.js';
import { SETS20 } from './kitsets20.js';
import { SETS21 } from './kitsets21.js';
import { SETS22 } from './kitsets22.js';
import { SETSAV } from './kitsetsav.js';
import { SETSAV01 } from './kitsetsav01.js';
import { EGGSETS } from './eggsets.js';
import { BEASTSETS } from './beastsets.js';
import { EGGCITY } from './eggcity.js';
import { MRSETS } from './mrsets.js';
import { QPSETS } from './qpsets.js';
import { OPSETS } from './opsets.js';
import { HASETS } from './hasets.js';
import { DRUMSETS } from './drumsets.js';
import { KUMASETS } from './kumasets.js';
import { LABOONSETS } from './laboonsets.js';
import { OP08SETS } from './op08sets.js';
import { PAINTSETS } from './paintsets.js';
import { street, torii, pagoda, nobori, crate, barrel, sack, rubble, lightPool, shimenawa, machiya, hut, funaya, fishingBoat, netRack, dryingLine, stall, tamatebako, coral, kelpForest, palaceGate, archBridge, lanternString, bunting, lattice, plaster, junk, fleet, stoneWall, lampPost, bench, vending, parasol, skyline, bigWave, throne } from './kit.js';


// the fishing village on the Tango coast. later = the same bay three hundred years on: grey sky, strangers' houses, his hut gone
function beachSet(later) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(later ? 0xb8c4d0 : 0xffd8b0, 40, 150);
  if (later) skyDome(scene, [[0, '#5a6a8a'], [.5, '#9aa8bc'], [.8, '#c8d0d8'], [1, '#e0e2e2']], null);
  else skyDome(scene, [[0, '#3a7ac8'], [.45, '#7ab4e0'], [.75, '#f6c890'], [1, '#ffe2b0']], { p: [30, 14, -120], s: 60, col: 'rgba(255,220,160,1)', disc: 4.5, discCol: 0xfff2cc });
  lights(scene, later ? { sky: 0xd0d8e8, ground: 0x6a6a7a, hemi: 1.25, sunCol: 0xd8e0f0, sun: 1.4, sunP: [10, 20, -30], box: 30 } : { sky: 0xffe2c0, ground: 0x6a7aa0, hemi: 1.2, sunCol: 0xffc88a, sun: 2.4, sunP: [24, 14, -40], box: 30, fill: [0xa0c8ff, .4, [-10, 8, 20]] });
  // sand (z > -2), sea beyond, foam on the shoreline
  mesh(scene, new THREE.PlaneGeometry(220, 110), M(0xffffff, { map: sand(later ? '#d8ccb0' : '#f2d6a0', [14, 7], 101) }), 0, 0, 53, { rx: -Math.PI / 2, cast: false });
  const wt = waterTex(later ? '#4a6a88' : '#2a8ab8', [24, 12]); mesh(scene, new THREE.PlaneGeometry(400, 200), M(0xffffff, { map: wt }), 0, -.06, -102, { rx: -Math.PI / 2, cast: false });
  const ft = foam(102), fm = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.6), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false })); fm.rotation.x = -Math.PI / 2; fm.position.set(0, .02, -2.2); scene.add(fm);
  // the far bay: funaya boathouses on both arms, hills behind, a torii on a rock offshore (the landmark)
  for (let i = 0; i < 9; i++) { funaya(scene, -34 + i * 3.9, -26 - Math.abs(i - 4) * 1.3, { ry: (i - 4) * .05, wall: ['#f2e2c4', '#ead6b0', '#f6ead4'][i % 3], tile: later ? '#5a6478' : '#46609a' }); }
  for (let i = 0; i < 7; i++) funaya(scene, 14 + i * 3.9, -24 - i * 1.1, { ry: -.12, wall: ['#ead6b0', '#f2e2c4'][i % 2], tile: later ? '#5a6478' : '#3e5a8a' });
  for (let i = 0; i < 11; i++) mesh(scene, new THREE.SphereGeometry(14 + (i % 3) * 5, 14, 10), M(0xffffff, { map: foliage(later ? '#5a7a6a' : '#3e8a52', [3, 2], 110 + i) }), -70 + i * 14, -6, -48 - (i % 2) * 8, { s: [1.3, .7, 1], cast: false, ink: 1.01 });
  const rock = mesh(scene, new THREE.DodecahedronGeometry(1.6, 0), M(0x8a867c), 7, .2, -14, { s: [2.2, 1.0, 1.8], ink: 1.04 }); torii(scene, 7, -14, .95); if (!later) shimenawa(scene, [5.65, 3.6, -14], [8.35, 3.6, -14], { r: .06 });
  // village side (toward +z): huts, nets, boats, pines, foot props, drying fish
  const ups = [];
  if (!later) { [[-7, 12, .3], [-2.5, 14, 0], [3.5, 13, -.15], [9, 11.5, -.35]].forEach(([x, z, ry], i) => hut(scene, x, z, { ry: Math.PI + ry, noren: ['#2a58a8', '#c8342a', '#2a8a52', '#7a3aa0'][i] }));
    ups.push(netRack(scene, -4.5, 6.5, { ry: .2 }), netRack(scene, 5.5, 7.5, { ry: -.3 })); dryingLine(scene, [-6, 2.4, 8.6], [-1.5, 2.4, 9.2], { n: 8 });
    fishingBoat(scene, -3.2, .6, { ry: .5 }); fishingBoat(scene, 4.2, 1.2, { ry: -.4 }); [[1.8, 3.2], [-5.6, 3.6]].forEach(([x, z], i) => { barrel(scene, x, z, .55); sack(scene, x + .5, z + .2); crate(scene, x - .5, z + .3, .45, i); }); }
  else { [[-7, 12, .3], [-1.5, 14, 0], [5, 12.5, -.2]].forEach(([x, z, ry], i) => machiya(scene, x, z, 4, { ry: Math.PI + ry, wall: ['#e0d6c4', '#d8ccb6', '#e6dccc'][i], tile: '#5a6478', norenCol: ['#5a5a6a', '#6a4a3a', '#3a4a5a'][i], seed: 40 + i }));
    mesh(scene, new THREE.BoxGeometry(.5, 1.6, .3), M(0xffffff, { map: stones('#a8a8a4', 2, [1, 2], 103) }), 2.6, .8, 5.6, { ink: true }); fishingBoat(scene, 5.8, 1.6, { ry: -.6, wood: '#7a6a5a' }); }
  [[-10, 6, 1.3, 104], [11, 5, 1.2, 105], [-13, 10, 1.5, 106], [14, 9, 1.4, 107]].forEach(([x, z, sc, sd]) => pine(scene, x, z, sc, sd));
  rocks(scene, 30, [-16, 16, -3, 1], 108, 0x9a968c); grass(scene, 120, [-18, 18, 4, 16], 109, later ? [0x7a8a6a, 0x8a907a] : [0x6a9a4a, 0x7aa850, 0x5a8a3e], .4);
  clouds(scene, later ? [[-40, 34, -150, 90], [30, 40, -160, 100], [90, 30, -130, 80], [-100, 44, -140, 80]] : [[-50, 50, -160, 50], [40, 66, -180, 60], [90, 40, -140, 40]], later ? '#d8dce4' : '#ffffff', later ? '#9aa4b8' : '#c8dcf4');
  const gulls = particles(scene, later ? 6 : 18, [-20, 20, 6, 14, -30, -6], 0xffffff, 1.2, 111, { map: gullTex(), hover: true, dx: 3, dz: 2, sway: .3, op: 1 });
  if (!later) godRays(scene, [24, 14, -40], [-2, 0, 6], 8, 0xffe0b0, .06, 112);
  const ms = mist(scene, [[-20, 1.5, -30, 12], [20, 1.5, -34, 12]], later ? 'rgba(220,226,234,1)' : 'rgba(255,236,214,1)', later ? .3 : .14);
  scene.userData.occ = occReset();
  return { scene, tint: later ? 0xe8ecf2 : 0xfff2e6, rim: later ? 'rgba(220,230,250,.5)' : 'rgba(255,210,150,.6)', rimDir: 1, update(t) { wt.offset.set(t * .01, t * .016); ft.offset.x = Math.sin(t * .8) * .02; fm.position.z = -2.2 + Math.sin(t * .8) * .25; ups.forEach(u => u && u(t)); gulls(t); ms(t); } };
}
// Ryugu-jo, the Dragon Palace on the sea floor: teal water, light shafts from above, a vermilion gate and hall, a red arched bridge,
// coral, swaying kelp, fish schools and rising bubbles
function ryuguSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a7a96, 14, 70);
  skyDome(scene, [[0, '#0a2a4a'], [.5, '#145a7a'], [.82, '#3aa8c0'], [1, '#a8ecf0']], { p: [0, 80, -40], s: 80, col: 'rgba(200,250,255,1)' });
  lights(scene, { sky: 0xb8f0ff, ground: 0x1a4a6a, hemi: 1.3, sunCol: 0xd8fff8, sun: 1.9, sunP: [-6, 30, 4], box: 28, fill: [0xffb8d0, .45, [10, 6, 20]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: sand('#e8d8b0', [16, 16], 121) }), 0, 0, -20, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(6, 18), M(0xffffff, { map: stones('#e8dcc4', 6, [1, 4], 122) }), 0, .02, -1, { rx: -Math.PI / 2, cast: false });
  archBridge(scene, 0, -6.5, { ry: Math.PI / 2, len: 6, h: 1.1 }); palaceGate(scene, 0, -13, 1.2);
  const hall = new THREE.Group(); hall.position.set(0, 0, -24); scene.add(hall); mesh(hall, new THREE.BoxGeometry(16, 1.2, 9), M(0xffffff, { map: stones('#e0d4bc', 2, [6, 1], 123) }), 0, .6, 0, { ink: true });
  for (let i = 0; i < 7; i++) mesh(hall, new THREE.CylinderGeometry(.26, .28, 4.2, 12), M(0xffffff, { map: woodGrain('#d8442c', [1, 1], 124) }), -6.6 + i * 2.2, 3.3, 4, { ink: true });
  mesh(hall, new THREE.BoxGeometry(14, 3.6, .2), M(0xffffff, { map: lattice('#f2c84a') }), 0, 3.0, 3.2); roof(hall, 16, 11, 4.2, M(0xffffff, { map: roofTiles('#2e8a7a', [1, 1], 125) }), M(0x6a4030), 0, 5.6, 0);
  pagoda(scene, -16, -34, 1.4); pagoda(scene, 16, -34, 1.4);
  lanternString(scene, [-2.6, 4.2, -9], [2.6, 4.2, -9], { n: 5, droop: .4, col: '#f2a8c8' }); bunting(scene, [-6, 5.2, -18], [6, 5.2, -18], { cols: ['#f2c84a', '#2aa59a', '#f4a6c0', '#ffffff'], droop: .6 });
  [[-4, -2, 1.1, '#f08a8a', 1], [4.4, -3, 1.2, '#f6a64a', 2], [-6, -9, 1.4, '#e070b0', 3], [6.5, -10, 1.3, '#f08a8a', 4], [-3.6, 3, .9, '#f6a64a', 5], [3.8, 4, 1, '#e070b0', 6], [-9, -18, 1.6, '#f6a64a', 7], [9, -19, 1.5, '#f08a8a', 8]].forEach(([x, z, sc, c, sd]) => coral(scene, x, z, sc, c, sd));
  const kl = kelpForest(scene, 46, [-14, -5, -30, 8], 126, 3.2), kr = kelpForest(scene, 46, [5, 14, -30, 8], 127, 3.2);
  rocks(scene, 40, [-14, 14, -26, 8], 128, 0x7a8a96);
  godRays(scene, [-4, 30, -8], [2, -2, -6], 14, 0xc8fff8, .1, 129);
  const fishA = particles(scene, 40, [-10, 10, 1.5, 5, -20, 4], 0xffffff, .45, 130, { map: fishTex('#f2a03a', 131), hover: true, dx: 2.2, dz: 1.2, sway: .5, op: 1 }),
        fishB = particles(scene, 30, [-10, 10, 2, 6, -24, 0], 0xffffff, .38, 132, { map: fishTex('#4ab0e8', 133), hover: true, dx: 2.6, dz: 1.6, sway: .45, op: 1 });
  const bub = particles(scene, 160, [-12, 12, 0, 10, -26, 8], 0xe8fcff, .12, 134, { rise: .8, dx: .2, op: .8 });
  const ms = mist(scene, [[-12, 2, -20, 12], [12, 2, -22, 12], [0, 3, -34, 16]], 'rgba(160,230,240,1)', .22);
  scene.userData.occ = occReset();
  return { scene, tint: 0xe6faff, rim: 'rgba(180,255,250,.6)', rimDir: -1, update(t) { kl(t); kr(t); fishA(t); fishB(t); bub(t); ms(t); } };
}

// ---------------- JP17: the Mongol invasions ----------------
const streakTex = (() => { let t; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(220,235,255,0)'); g.addColorStop(1, 'rgba(220,235,255,1)'); x.fillStyle = g; x.fillRect(6, 0, 4, 64); const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt; })()); })();
function sea(scene, col, rep = [24, 12]) { const wt = waterTex(col, rep); mesh(scene, new THREE.PlaneGeometry(400, 260), M(0xffffff, { map: wt }), 0, -.06, -130, { rx: -Math.PI / 2, cast: false }); return wt; }
// Hakata Bay today. Key: warm sand, turquoise sea, grey stone, pine green, red accents. The beach runs along x; the Genko wall at z=3;
// pine grove behind; the city and its tower at the far end of the beach (landmark). Living crowds are added per shot.
function hakataSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8dcc0, 45, 170);
  skyDome(scene, [[0, '#3a7ac8'], [.45, '#7ab8e4'], [.78, '#f6d0a0'], [1, '#ffe8c0']], { p: [-80, 18, -60], s: 60, col: 'rgba(255,222,170,1)', disc: 4, discCol: 0xfff4d0 });
  lights(scene, { sky: 0xffe8cc, ground: 0x6a7aa0, hemi: 1.25, sunCol: 0xffd0a0, sun: 2.3, sunP: [-30, 18, -20], box: 34, fill: [0xb0d0ff, .45, [10, 8, 20]] });
  mesh(scene, new THREE.PlaneGeometry(220, 120), M(0xffffff, { map: sand('#f2d8a8', [14, 8], 131) }), 0, 0, 56, { rx: -Math.PI / 2, cast: false }); const wt = sea(scene, '#2a9ac0');
  const ft = foam(132), fm = new THREE.Mesh(new THREE.PlaneGeometry(220, 1.6), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false })); fm.rotation.x = -Math.PI / 2; fm.position.set(0, .02, -3.2); scene.add(fm);
  stoneWall(scene, -60, 60, 3.2, 1.9);
  const sign = tx2(256, 160, (x, w, h) => { x.fillStyle = '#5a3a22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ead4'; x.fillRect(10, 10, w - 20, h - 20); x.fillStyle = '#1c120c'; x.font = '900 52px serif'; x.textAlign = 'center'; x.fillText('元寇防塁', w / 2, 80); x.font = '700 22px sans-serif'; x.fillText('GENKŌ BŌRUI · 1276', w / 2, 125); });
  const sg = new THREE.Group(); sg.position.set(-2.2, 0, 1.6); scene.add(sg); mesh(sg, new THREE.BoxGeometry(.08, 1.3, .08), M(0x5a3a22), 0, .65, 0); mesh(sg, new THREE.BoxGeometry(1.1, .7, .06), new THREE.MeshToonMaterial({ map: sign }), 0, 1.3, .04, { ink: 1.02 });
  for (let i = 0; i < 26; i++) { const r = rnd(140 + i); pine(scene, -60 + i * 4.8 + r() * 2, 7 + r() * 9, 1.1 + r() * .6, 150 + i); }
  for (let i = -5; i <= 5; i++) lampPost(scene, i * 9, 4.9); [[-4.5, 1.65, 0], [-11, 1.65, 0], [14, 1.65, 0]].forEach(([x, z, ry]) => bench(scene, x, z, ry)); vending(scene, 8.5, 1.8, 0); vending(scene, 9.5, 1.8, 0, 0x2a6ad8);
  [[3, -1.2, '#e84a5a'], [-6, -1.6, '#2a8ad8'], [12, -1.0, '#f2c84a'], [-14, -1.4, '#4ac87a']].forEach(([x, z, c]) => parasol(scene, x, z, c));
  [[1.2, -.6], [1.6, -.2]].forEach(([x, z], i) => mesh(scene, new THREE.ConeGeometry(.25 - i * .06, .35, 8), M(0xe8c890), x, .17, z, { ink: true }));
  skyline(scene, -95, -26, 70, { seed: 9, ry: .25, towerX: 14 }); for (let i = 0; i < 6; i++) mesh(scene, new THREE.SphereGeometry(16, 14, 10), M(0xffffff, { map: foliage('#5a8a6a', [3, 2], 160 + i) }), -140 + i * 18, -8, -70 - i * 5, { s: [1.4, .6, 1], cast: false });
  rocks(scene, 10, [-40, -5, -2.6, -.6], 133, 0x9a968c); rocks(scene, 8, [10, 40, -2.6, -.6], 137, 0x9a968c); grass(scene, 160, [-50, 50, 4.6, 8], 134, [0x6a9a4a, 0x7aa850], .45);
  clouds(scene, [[-60, 50, -150, 50], [30, 66, -170, 60], [90, 44, -140, 44], [-130, 58, -80, 50]], '#ffffff', '#c8dcf4');
  const gulls = particles(scene, 16, [-30, 30, 6, 14, -30, -4], 0xffffff, 1.2, 135, { map: gullTex(), hover: true, dx: 3, dz: 2, sway: .3, op: 1 });
  const windU = particles(scene, 260, [-12, 12, .2, 5, -3, 4], 0xffffff, .16, 136, { map: leafTex, fall: .3, wind: -9, dx: .6, op: 1 }), rain = scene.children[scene.children.length - 1];
  scene.userData.occ = occReset();
  return { scene, rain, tint: 0xfff4ea, rim: 'rgba(255,214,160,.6)', rimDir: -1, update(t) { wt.offset.set(t * .01, t * .016); fm.position.z = -3.2 + Math.sin(t * .8) * .25; gulls(t); windU(t); } };
}
function tx2(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// Kublai's throne hall. Key: imperial red, gold, deep blue; braziers.
function yuanSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a0e10); scene.fog = new THREE.Fog(0x2a1418, 20, 60);
  lights(scene, { sky: 0xffd0a0, ground: 0x3a1a2a, hemi: .9, sunCol: 0xffc890, sun: 1.4, sunP: [6, 14, 10], box: 16 });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: stones('#8a3a2e', 4, [6, 6], 170) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(3, 30), M(0xffffff, { map: stones('#d8b04a', 8, [1, 6], 171) }), 0, .01, 2, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(30, 12, .5), M(0xffffff, { map: plaster('#7a2a24') }), 0, 6, -9, { ink: true });
  const screen = tx2(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f2d27a'); g.addColorStop(1, '#c8962e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a3a6a'; x.lineWidth = 14; x.beginPath(); x.moveTo(40, 200); for (let i = 0; i < 9; i++) x.quadraticCurveTo(60 + i * 50, i % 2 ? 60 : 200, 90 + i * 50, 130); x.stroke(); x.fillStyle = '#c83a2e'; x.beginPath(); x.arc(470, 80, 30, 0, 7); x.fill(); x.strokeStyle = '#1c120c'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); });
  mesh(scene, new THREE.BoxGeometry(7, 3.6, .2), new THREE.MeshToonMaterial({ map: screen }), 0, 3.4, -8.7, { ink: true });
  for (let k = 0; k < 3; k++) mesh(scene, new THREE.BoxGeometry(6 - k * 1.2, .3, 3 - k * .6), M(0xffffff, { map: stones('#8a3a30', 2, [2, 1], 172 + k) }), 0, .15 + k * .3, -6.4, { ink: true });
  throne(scene, 0, .9, -6.7, { s: 1.0, rugY: 0 });
  for (let i = 0; i < 5; i++) [-1, 1].forEach(sd => mesh(scene, new THREE.CylinderGeometry(.35, .38, 11, 12), M(0xffffff, { map: woodGrain('#c8342a', [1, 2], 174) }), sd * 5, 5.5, -6 + i * 4, { ink: true }));
  [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) nobori(scene, sd * 3.6, -4 + i * 4, { col: ['#1a1a2a', '#2a3a6a', '#c8342a'][i], seed: 180 + i }); });
  const fires = [[-3, -3.5], [3, -3.5], [-3, 3], [3, 3]].map(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.4, .25, .9, 10), M(0x3a2a22), x, .45, z, { ink: true }); const L = new THREE.PointLight(0xff8a3a, 8, 9, 1.6); L.position.set(x, 1.4, z); scene.add(L); return L; });
  const embers = particles(scene, 120, [-4, 4, .9, 6, -4, 4], 0xffa050, .08, 181, { rise: .9, add: true, dx: .3 });
  scene.userData.occ = occReset(); return { scene, tint: 0xffe6d8, rim: 'rgba(255,170,90,.6)', rimDir: 1, update(t) { embers(t); fires.forEach((L, i) => L.intensity = 7.5 + Math.sin(t * 11 + i * 2) * 1.5); } };
}
// Hakata Bay, 1274: no wall yet. Key: burnt orange sky, grey smoke, dark sea, the fleet filling the horizon.
function bay1274Set(walled) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xc88a68, 30, 140);
  skyDome(scene, [[0, '#4a3a4a'], [.5, '#a8584a'], [.8, '#e8945a'], [1, '#f2b87a']], { p: [40, 10, -90], s: 50, col: 'rgba(255,170,110,1)' });
  lights(scene, { sky: 0xffc8a0, ground: 0x4a3a4a, hemi: 1.0, sunCol: 0xffa070, sun: 2.0, sunP: [30, 12, -40], box: 34 });
  mesh(scene, new THREE.PlaneGeometry(220, 120), M(0xffffff, { map: sand('#d8b890', [14, 8], 191) }), 0, 0, 56, { rx: -Math.PI / 2, cast: false }); const wt = sea(scene, '#2a5a7a');
  const ft = foam(192), fm = new THREE.Mesh(new THREE.PlaneGeometry(220, 1.6), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false })); fm.rotation.x = -Math.PI / 2; fm.position.set(0, .02, -3.2); scene.add(fm);
  if (walled) stoneWall(scene, -70, 70, 3.2, 2.2);
  const fl = fleet(scene, walled ? 44 : 26, [-80, 70, -80, -16], { seed: walled ? 9 : 3, ry: 0, s: 1.1, wood: '#5a4030' }); [[-6, -6], [3, -7]].forEach(([x, z]) => fishingBoat(scene, x, z, { y: -.1, ry: Math.PI / 2, wood: '#6a4a30', oar: false }));
  for (let i = 0; i < 26; i++) { const r = rnd(200 + i); pine(scene, -60 + i * 4.8 + r() * 2, 8 + r() * 10, 1.1 + r() * .6, 210 + i); }
  rocks(scene, 30, [-40, 40, -2.6, 2], 193, 0x8a867c); grass(scene, 140, [-50, 50, 5, 10], 194, [0x6a8a4a, 0x7a9050], .45);
  const smoke = mist(scene, [[-20, 6, -10, 16], [10, 8, -16, 20], [30, 5, -6, 12], [-40, 7, -20, 18]], 'rgba(70,60,66,1)', .45);
  const fires = particles(scene, 120, [-30, 30, 0, 4, -2, 8], 0xff8a3a, .14, 195, { rise: 1.2, add: true, dx: .3 });
  clouds(scene, [[-50, 40, -150, 70], [40, 50, -170, 80]], '#e8b8a0', '#8a5a6a');
  scene.userData.occ = occReset(); return { scene, tint: 0xffe4d6, rim: 'rgba(255,170,110,.6)', rimDir: 1, update(t) { wt.offset.set(t * .012, t * .02); fm.position.z = -3.2 + Math.sin(t * .8) * .25; fl(t); smoke(t); fires(t); } };
}
// the night raids, 1281. Key: deep navy, moonlight, warm torch and lantern points.
function night1281Set() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x101a34, 20, 110);
  skyDome(scene, [[0, '#04081a'], [.5, '#0e1a3a'], [.85, '#24345e'], [1, '#3a4a78']], { p: [-30, 30, -90], s: 40, col: 'rgba(200,215,255,1)', disc: 4, discCol: 0xf4f6ff });
  lights(scene, { sky: 0x9ab0f0, ground: 0x1a2440, hemi: 1.25, sunCol: 0xb8d0ff, sun: 1.9, sunP: [-20, 30, -40], box: 30, fill: [0xffa060, .5, [6, 4, 10]] });
  const wt = sea(scene, '#1a2e5a', [24, 16]); mesh(scene, new THREE.PlaneGeometry(400, 260), M(0xffffff, { map: wt }), 0, -.06, 100, { rx: -Math.PI / 2, cast: false });
  const big = junk(scene, 0, -8, { s: 1.8, lamps: true, wood: '#4a3424', roll: .015, bob: .05 }); const fl = fleet(scene, 16, [-60, 60, -70, -26], { seed: 7, lamps: true, wood: '#3a2a20' });
  const boats = [[-3, -2.2, .2], [2.5, -1.4, -.2], [-1, 1.5, .1]].map(([x, z, ry], i) => { const g = fishingBoat(scene, x, z, { y: -.12, ry, wood: '#8a5a34', oar: true, lantern: i === 0 }); return t => { g.position.y = -.12 + Math.sin(t * 1.3 + i) * .06; g.rotation.z = Math.sin(t * 1.1 + i) * .04; }; });
  const stars = new THREE.BufferGeometry(), sp = [], r = rnd(221); for (let i = 0; i < 400; i++) { const a = r() * 6.28, e = .2 + r() * 1.2; sp.push(Math.cos(a) * 250 * Math.cos(e), 250 * Math.sin(e), Math.sin(a) * 250 * Math.cos(e)); }
  stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, fog: false, sizeAttenuation: false })));
  const ms = mist(scene, [[-14, .8, -6, 12], [14, 1, -12, 12]], 'rgba(150,170,220,1)', .18);
  scene.userData.occ = occReset(); return { scene, tint: 0xd8e2ff, rim: 'rgba(255,170,90,.55)', rimDir: 1, update(t) { wt.offset.set(t * .01, t * .018); big(t); fl(t); boats.forEach(b => b(t)); ms(t); } };
}
// the typhoon. Key: charcoal, storm green, white foam; ships tossed; rain and lightning driven per shot.
function typhoonSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a3438, 16, 90);
  skyDome(scene, [[0, '#0e1214'], [.5, '#22302e'], [.85, '#3e4e4a'], [1, '#5a6a66']], null);
  lights(scene, { sky: 0xa0b8b8, ground: 0x1a2222, hemi: 1.0, sunCol: 0xc8d8e0, sun: 1.3, sunP: [10, 30, 10], box: 30 });
  const wt = sea(scene, '#1e3a4a', [30, 16]); const ships = [[-6, -14, 1.3, .25], [8, -22, 1.2, .2], [-16, -30, 1.1, .22], [2, -36, 1.0, .18], [18, -40, 1.0, .2], [-24, -48, 1.0, .2]].map(([x, z, s2, roll], i) => junk(scene, x, z, { s: s2, roll, bob: .7, seed: i + 30, wood: '#3a2c22', sail: '#6a3a2a' }));
  const waves = [[-10, -6, 1.2, .2], [12, -10, 1.4, -.2], [0, -26, 1.8, 0], [-22, -18, 1.5, .3], [24, -30, 1.6, -.3], [-4, -2, .9, .1]].map(([x, z, s2, ry]) => bigWave(scene, x, z, s2, ry));
  clouds(scene, [[-50, 30, -120, 110], [40, 36, -130, 120], [0, 50, -150, 130], [-110, 40, -90, 100], [110, 40, -90, 100]], '#5a6466', '#2a3234');
  const rainU = particles(scene, 1400, [-20, 20, 0, 18, -40, 10], 0xffffff, .9, 231, { map: streakTex(), fall: 22, dx: .2, wind: -2, op: .8 }); const rain = scene.children[scene.children.length - 1];
  const spray = mist(scene, [[-10, 1.5, -8, 14], [10, 2, -14, 16], [0, 1, -4, 10]], 'rgba(200,215,220,1)', .3);
  scene.userData.occ = occReset(); return { scene, rain, tint: 0xd0dcdc, rim: 'rgba(200,230,255,.5)', rimDir: -1, update(t) { wt.offset.set(t * .05, t * .07); ships.forEach(s2 => s2(t)); waves.forEach(w => w(t)); rainU(t); spray(t); } };
}
// Hakozaki shrine, where the court and the warriors prayed. Key: vermilion, white, pine green, gold.
function shrineSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x6a5a6a, 24, 90);
  skyDome(scene, [[0, '#2a2a4a'], [.5, '#5a4a6a'], [.82, '#a8707a'], [1, '#d8988a']], null);
  lights(scene, { sky: 0xffd8c8, ground: 0x4a3a5a, hemi: 1.1, sunCol: 0xffb890, sun: 1.6, sunP: [-14, 14, 10], box: 22 });
  mesh(scene, new THREE.PlaneGeometry(120, 120), M(0xffffff, { map: ground('#c8bca4', { pebbles: 600, scribbles: 40 }, [16, 16], 241) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(4, 30), M(0xffffff, { map: stones('#d0c4ac', 6, [1, 6], 242) }), 0, .01, 4, { rx: -Math.PI / 2, cast: false });
  torii(scene, 0, 6, 1.3); palaceGate(scene, 0, -6, 1.1, { tile: '#3a4a5a' }); shimenawa(scene, [-2, 4.8, 6], [2, 4.8, 6], { r: .08 });
  [[-3, 2], [3, 2], [-3, -2], [3, -2]].forEach(([x, z]) => stoneLantern(scene, x, z, 1, true));
  for (let i = 0; i < 10; i++) { const r = rnd(250 + i); pine(scene, (i % 2 ? 1 : -1) * (7 + r() * 8), -14 + i * 3, 1.3 + r() * .5, 260 + i); }
  const pet = particles(scene, 120, [-8, 8, 0, 6, -10, 10], 0xffffff, .12, 243, { fall: .4, dx: .5, wind: .2 });
  const ms = mist(scene, [[-10, 1.5, -10, 10], [10, 1.5, -12, 10]], 'rgba(220,200,220,1)', .18);
  scene.userData.occ = occReset(); return { scene, tint: 0xffefe8, rim: 'rgba(255,190,150,.55)', rimDir: -1, update(t) { pet(t); ms(t); } };
}

export const KITSETS = {
  ...SETS18, ...SETS19, ...SETSAN01, ...SETS20, ...SETS21, ...SETS22, ...SETSAV, ...SETSAV01, ...EGGSETS, ...BEASTSETS, ...EGGCITY, ...OPSETS, ...MRSETS, ...QPSETS, ...HASETS, ...PAINTSETS, ...DRUMSETS, ...KUMASETS, ...LABOONSETS, ...OP08SETS,
  hakata: hakataSet, yuan: yuanSet, bay1274: () => bay1274Set(false), bay1281: () => bay1274Set(true), night1281: night1281Set, typhoon: typhoonSet, shrine: shrineSet,
  beach: () => beachSet(false), beachLater: () => beachSet(true), ryugu: ryuguSet,
  // festival street at dusk: machiya both sides in one-point perspective, bunting and lantern strings overhead,
  // nobori banners, crates and barrels at the doors, light pools, a torii and a pagoda as the landmark at the far end
  town() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8a890, 55, 160);
    skyDome(scene, [[0, '#3a4a8a'], [.4, '#8a6aa8'], [.66, '#f0907a'], [.84, '#fcc890'], [1, '#fde0b4']], { p: [0, 14, -90], s: 70, col: 'rgba(255,214,160,1)', disc: 4, discCol: 0xfff0c8 });
    lights(scene, { sky: 0xffd8c0, ground: 0x5a4a7a, hemi: 1.35, sunCol: 0xffb47a, sun: 2.3, sunP: [-18, 16, -40], box: 30, fill: [0xffd0b0, .9, [6, 10, 30]] });
    mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#e0b884', { pebbles: 380, scribbles: 30, patches: 16 }, [20, 20], 81) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
    mesh(scene, new THREE.PlaneGeometry(5.6, 80), M(0xffffff, { map: stones('#d8b694', 3, [1, 9], 82) }), 0, .015, -28, { rx: -Math.PI / 2, cast: false });
    const up = street(scene, { width: 6, n: 7, z0: 8, seed: 3 });
    torii(scene, 0, -36, 1.25); pagoda(scene, 0, -62, 1.7); shimenawa(scene, [-1.75, 4.1, -36], [1.75, 4.1, -36], { droop: .3 });
    const fl = [[-2.4, 5, '#c83a2e', 1], [2.5, 1, '#2a4a8a', 2], [-2.5, -7, '#2a6a3a', 3], [2.4, -12, '#c83a2e', 4], [-2.4, -19, '#d89a2a', 5]].map(([x, z, c, sd]) => nobori(scene, x, z, { col: c, seed: sd, ry: x < 0 ? .3 : -.3 }));
    [[-2.7, 3.2], [2.8, -3.5], [-2.8, -10], [2.7, -16]].forEach(([x, z], i) => { crate(scene, x, z, .55, i); crate(scene, x + (x < 0 ? .1 : -.1), z + .55, .42, i + 1); barrel(scene, x, z - .7, .6); sack(scene, x + (x < 0 ? .45 : -.45), z + .2); });
    rubble(scene, -1.2, 2.5, 6, 4, .5); rubble(scene, 1.6, -5, 6, 5, .5);
    stall(scene, -2.3, 4.6, { ry: Math.PI / 2 - .25, col: '#2a58a8' }); const box = tamatebako(scene, -2.15, .96, 4.45, .34);
    [[-2.9, 6], [2.9, -2], [-2.9, -14]].forEach(([x, z]) => { stoneLantern(scene, x, z, .8, true); lightPool(scene, x * .8, z, 1.4); });
    [[-8, -42, 1.6, 31], [8, -46, 1.5, 32], [-12, -50, 1.8, 33], [11, -54, 1.6, 34]].forEach(([x, z, s, sd]) => pine(scene, x, z, s, sd)); sakuraTree(scene, -5.4, -38, 1.1, 35); sakuraTree(scene, 5.6, -39, 1.0, 36);
    for (let i = 0; i < 9; i++) mesh(scene, new THREE.ConeGeometry(14 + (i % 3) * 6, 16 + (i % 2) * 9, 7), M(i % 2 ? 0x6a5a9a : 0x7a68a6), -60 + i * 15, 5, -100 - (i % 3) * 10, { cast: false });
    clouds(scene, [[-46, 62, -170, 44], [30, 78, -190, 52], [78, 52, -150, 36], [-96, 70, -150, 40], [8, 96, -200, 40]], '#ffe4cc', '#e89aa8');
    godRays(scene, [-18, 16, -40], [4, -2, 6], 10, 0xffd2a0, .08, 83);
    const pet = particles(scene, 300, [-6, 6, 0, 7, -30, 10], 0xffffff, .14, 84, { fall: .5, dx: .5, wind: .2 });
    const ms = mist(scene, [[-6, 1.2, -40, 9], [6, 1.6, -48, 10]], 'rgba(255,226,206,1)', .16);
    scene.userData.occ = occReset();
    return { scene, box, tint: 0xfff0e6, rim: 'rgba(255,190,140,.55)', rimDir: -1, update(t) { up(t); fl.forEach(f => f(t)); pet(t); ms(t); } };
  },
};
