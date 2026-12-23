// Suburban street: road, curb, sidewalk, lawns, houses, trees, fences, poles. Presets: day / night / storm.
// Road runs along x at z in [-4,4]; sidewalk north z in [-6.5,-4.2]; houses north of that.
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, glow, textTex, rod, bulb } from '../lib/kit.js';
import { outdoor, cloudSprites, M, grass, tree, house, picketFence, streetLamp, powerPole, wire, car, bus } from '../lib/outdoor.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buildStreet(renderer, opt = {}) {
  const time = opt.time || 'day';
  const O = outdoor(renderer, time, { shadowR: 11 }); const { scene, sun, sunDir } = O;
  if (time === 'day') cloudSprites(scene, 9);
  const noDepth = [];
  // road + markings
  plane(scene, 160, 8, M.road([20, 1]), 0, -.15, 0, { rx: -Math.PI / 2 });
  for (let x = -80; x < 80; x += 6) plane(scene, 3, .14, mat({ color: 0xe8c020, rough: .7 }), x, -.148, 0, { rx: -Math.PI / 2 });
  for (const s of [-1, 1]) { const c = mesh(new RoundedBoxGeometry(160, .2, .2, 3, .03), mat({ tex: T.concrete(), rep: [80, .2], rough: .88, bump: 1.2, color: 0xf4f1ea }), 0, -.09, s * 4.1, { parent: scene }); }
  for (const s of [-1, 1]) plane(scene, 160, 2.3, M.walk([60, 1]), 0, 0, s * 5.35, { rx: -Math.PI / 2 });
  // lawns
  for (const s of [-1, 1]) plane(scene, 160, 30, M.lawn([40, 8]), 0, .01, s * 21.5, { rx: -Math.PI / 2 });
  grass(scene, R => [(R() - .5) * 40, -6.6 - R() * R() * 14], opt.grassN ?? 50000, 3);
  if (opt.southGrass !== false) grass(scene, R => [(R() - .5) * 40, 6.6 + R() * R() * 10], 20000, 4);
  // houses (north), driveway
  const glowWin = time !== 'day' ? 0xffb860 : null;
  const H = [house(scene, -13, -16, 0, { col: '#a9b8a6', door: 0x7a2e26, winGlow: glowWin }), house(scene, 2, -17, 0, { col: '#d8cfb8', door: 0x2a4a6a, w: 11, winGlow: glowWin, roof: '#4a3a32' }), house(scene, 17, -16, 0, { col: '#b8c4d0', door: 0x2a5a3a, winGlow: glowWin })];
  for (const x of [-30, 32]) house(scene, x, -17, 0, { col: '#c8b8a0', winGlow: glowWin });
  house(scene, -8, 22, Math.PI, { col: '#c0b0a0', winGlow: glowWin }); house(scene, 9, 23, Math.PI, { col: '#a8b0b8', winGlow: glowWin });
  plane(scene, 3.4, 10, mat({ tex: T.plainConcrete(), rep: [1, 3], rough: .9 }), 9, .015, -10.8, { rx: -Math.PI / 2 });
  picketFence(scene, -20, -2, -7.2);
  const trees = [tree(scene, -6, -9, 1.2, 3), tree(scene, 12.5, -10, 1.05, 7), tree(scene, -20, -11, 1.3, 9), tree(scene, 24, -9, 1.1, 2), tree(scene, -2, 9, 1.2, 5)];
  // poles + wires along the north sidewalk
  const poles = [-24, -6, 12, 30].map(x => powerPole(scene, x, -6.3, 0));
  const wires = [];
  for (let i = 0; i < poles.length - 1; i++) for (let k = 0; k < 3; k++) { const a = poles[i].localToWorld(poles[i].userData.tops[k].clone()), b = poles[i + 1].localToWorld(poles[i + 1].userData.tops[k].clone()); wires.push(wire(scene, a, b, .6)); }
  const lamps = [-15, 3, 21].map(x => streetLamp(scene, x, -4.6, Math.PI, time !== 'day'));
  // mailboxes + bins
  for (const x of [-11, 4, 19]) { const g = group(scene, x, 0, -6.7); cyl(g, .04, .04, 1.05, mat({ color: 0x5a4a3a, rough: .9 }), 0, .52, 0, { seg: 8 }); rbox(g, .22, .18, .45, .04, mat({ color: 0x2a3a5a, metal: .5, rough: .4 }), 0, 1.12, 0); }
  // parked cars
  const cars = [car(scene, -18, 2.6, Math.PI / 2, { col: 0x8a1c1c }), car(scene, 26, 2.6, Math.PI / 2, { col: 0x6a6e72 })];
  const theBus = bus(scene, 60, -1.9, -Math.PI / 2, { lights: time !== 'day', sign: '42 DOWNTOWN' }); theBus.visible = false;
  const lights = [];
  if (time !== 'day') { for (const h of H) { const l = new THREE.PointLight(0xffb060, 6, 10, 2); l.position.set(h.position.x, 2, h.position.z + 4.6); scene.add(l); lights.push(l); } }
  return {
    scene, sun, sunDir, noDepth, cloud: O.cloud, exposure: O.exposure, bloom: time === 'day' ? .22 : .45, bloomThr: time === 'day' ? 2.6 : 1.1, aperture: .0006,
    grade: time === 'day' ? { vig: .3 } : time === 'storm' ? { vig: .45, sat: .8, lift: [0, .005, .015] } : { vig: .42, lift: [0, .004, .014] },
    houses: H, poles, wires, trees, theBus, cars, lamps,
    charLight: O.charLight,
    update(t) { trees.forEach((tr, i) => { tr.userData.fol.rotation.z = Math.sin(t * 1.3 + i) * (time === 'storm' ? .06 : .015); }); },
  };
}
