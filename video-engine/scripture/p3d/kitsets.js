// Sets assembled from the scenery kit, following docs/04-scenery-playbook.md.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, sakuraTree, bushes, stoneLantern, grass, rocks, roof } from './sets3d.js';
import { ground, stones, sand, foam, water as waterTex, fishTex, gullTex, foliage, woodGrain, roofTiles } from './drawtex.js';
import { street, torii, pagoda, nobori, crate, barrel, sack, rubble, lightPool, shimenawa, machiya, hut, funaya, fishingBoat, netRack, dryingLine, stall, tamatebako, coral, kelpForest, palaceGate, archBridge, lanternString, bunting, lattice, plaster } from './kit.js';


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

export const KITSETS = {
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
