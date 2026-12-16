// Rail crossing at dusk: road runs along z, track along x at z=0. Fields, crossing signals, gates, ballast.
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, glow, textTex, rod } from '../lib/kit.js';
import { outdoor, M, grass, tree, pine, powerPole, wire, car, train } from '../lib/outdoor.js';

export function buildRail(renderer, opt = {}) {
  const O = outdoor(renderer, opt.time || 'dusk', { shadowR: 12 }); const { scene, sun, sunDir } = O;
  // fields
  plane(scene, 400, 400, M.lawn([90, 90]), 0, -.02, 0, { rx: -Math.PI / 2 });
  grass(scene, R => { let x, z; do { x = (R() - .5) * 50; z = (R() - .5) * 40; } while (Math.abs(x) < 4.4 || Math.abs(z) < 2.6); return [x, z]; }, 60000, 8, .02, .2);
  // road along z
  plane(scene, 7, 300, M.road([1, 40]), 0, 0, 0, { rx: -Math.PI / 2 });
  for (let z = -140; z < 140; z += 6) if (Math.abs(z) > 8.5) plane(scene, .12, 3, mat({ color: 0xe8c020, rough: .7 }), 0, .003, z, { rx: -Math.PI / 2 });
  for (const s of [-1, 1]) for (const zs of [-1, 1]) plane(scene, .12, 140, mat({ color: 0xeeeeea, rough: .7 }), s * 3.2, .003, zs * 80, { rx: -Math.PI / 2 });
  // stop bars + RXR marking
  for (const s of [-1, 1]) plane(scene, 3.2, .35, mat({ color: 0xf2f2ee, rough: .7 }), s * 1.6, .004, s * 9, { rx: -Math.PI / 2 });
  // ballast + track along x
  const bal = mat({ tex: T.gravel(), rep: [100, 2], rough: .95, bump: 3 });
  const bs = new THREE.Shape(); bs.moveTo(-2.4, 0); bs.lineTo(-1.6, .32); bs.lineTo(1.6, .32); bs.lineTo(2.4, 0); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 400, bevelEnabled: false }); const TR = group(scene, 0, -.22, 0); const bm = mesh(bg, bal, -200, 0, 0, { parent: TR, ry: Math.PI / 2 });
  // crossing: the road ramps up to rail height (deck top .59, rail tops .615)
  const rp = new THREE.Shape(); rp.moveTo(-7.5, 0); rp.lineTo(-2.4, .37); rp.lineTo(2.4, .37); rp.lineTo(7.5, 0); rp.closePath();
  const rg = new THREE.ExtrudeGeometry(rp, { depth: 8, bevelEnabled: false });
  { const p = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 7, p.getX(i) / 20); }
  const ramp = mesh(rg, mat({ tex: T.asphalt(), rep: [1, 3], rough: .9, bump: 2 }), 4, 0, 0, { parent: scene, ry: -Math.PI / 2 });
  for (const s of [-1, 1]) for (const zz of [-1, 1]) box(scene, 8, .02, .07, mat({ color: 0x1a1816, rough: 1 }), 0, .375, s * .72 + zz * .09, { cast: false });
  const tieM = mat({ tex: T.wood('#3a2c22', 'tie'), rep: [1, 1], rough: .95, bump: 2 });
  const NT = 600, ties = new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .14, 2.6), tieM, NT); const Mx = new THREE.Matrix4();
  let k = 0; for (let i = 0; i < NT; i++) { const x = -180 + i * .6; if (Math.abs(x) < 4.1) continue; Mx.makeTranslation(x, .37, 0); ties.setMatrixAt(k++, Mx); } ties.count = k; ties.castShadow = ties.receiveShadow = true; TR.add(ties);
  const railM = mat({ color: 0x8a8278, metal: .8, rough: .35 });
  for (const s of [-1, 1]) { box(TR, 400, .15, .08, mat({ color: 0x5a3e2c, metal: .4, rough: .8 }), 0, .51, s * .72); box(TR, 400, .03, .09, railM, 0, .6, s * .72); }
  // crossing signals + gates
  const sigs = [], gates = [];
  const blackM = mat({ color: 0x1a1a1a, rough: .5 }), whiteM = mat({ color: 0xf2f2ee, rough: .5 });
  const xbuck = textTex(512, 512, (c, w, h) => { c.translate(w / 2, h / 2); for (const r of [Math.PI / 4, -Math.PI / 4]) { c.save(); c.rotate(r); c.fillStyle = '#f4f4f0'; c.fillRect(-250, -40, 500, 80); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(-250, -40, 500, 80); c.fillStyle = '#111'; c.font = '900 52px Nunito'; c.textAlign = 'center'; c.fillText(r > 0 ? 'RAILROAD' : 'CROSSING', 0, 18); c.restore(); } });
  for (const [x, z, ry] of [[4.2, 3.2, 0], [-4.2, -3.2, Math.PI]]) {
    const g = group(scene, x, 0, z, ry);
    cyl(g, .07, .07, 4.4, whiteM, 0, 2.2, 0, { seg: 12 });
    const xb = mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshStandardMaterial({ map: xbuck, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .6 }), 0, 3.9, .08, { parent: g });
    box(g, 1.4, .08, .08, blackM, 0, 2.8, .05);
    const lamps = [];
    for (const s of [-1, 1]) { const back = cyl(g, .22, .22, .06, blackM, s * .6, 2.8, .12, { seg: 24 }); back.rotation.x = Math.PI / 2; const hood = cyl(g, .2, .2, .2, blackM, s * .6, 2.8, .22, { seg: 24, open: true }); hood.rotation.x = Math.PI / 2;
      const L = glow(g, .26, .26, 0xff2a10, 0, s * .6, 2.8, .16); L.geometry = new THREE.CircleGeometry(.15, 24); lamps.push(L); }
    const pl = new THREE.PointLight(0xff2a10, 0, 10, 2); pl.position.set(0, 2.8, .8); g.add(pl);
    // bell + mechanism box
    sph(g, .14, blackM, 0, 4.7, 0, { seg: 16 }); rbox(g, .5, .7, .4, .04, mat({ color: 0x9aa0a4, metal: .5, rough: .45 }), .5, .9, -.1);
    // gate arm (pivot at the mechanism), red/white stripes
    const piv = group(g, .5, 1.1, .2); const armT = textTex(1024, 32, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e8e8e4' : '#c81e1e'; c.fillRect(i * w / 16, 0, w / 16, h); } });
    const arm = mesh(new THREE.BoxGeometry(6.6, .1, .06), new THREE.MeshStandardMaterial({ map: armT, roughness: .5 }), -3.3, 0, 0, { parent: piv });
    sigs.push({ lamps, pl }); gates.push(piv); piv.rotation.z = -Math.PI / 2 * .98;
  }
  // power line along the road + scenery
  const poles = [-30, -10, 10, 30].map(z => powerPole(scene, 6.5, z, Math.PI / 2, 8));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) wire(scene, poles[i].localToWorld(poles[i].userData.tops[j].clone()), poles[i + 1].localToWorld(poles[i + 1].userData.tops[j].clone()), .5);
  for (let i = 0; i < 14; i++) { const R = rng(i + 3); pine(scene, -20 - R() * 40, -30 + i * 5 + R() * 3, .9 + R() * .5, i); }
  for (let i = 0; i < 10; i++) { const R = rng(i + 30); tree(scene, 18 + R() * 30, -40 + i * 9 + R() * 4, 1 + R() * .3, i, { leaves: 700 }); }
  // the car stalled on the track (front toward -z), and the train (arrives from -x along +x)
  const theCar = car(scene, .9, .25, Math.PI, { col: opt.carCol ?? 0x2c4a6e, lights: true }); theCar.position.y = .37;
  const theTrain = train(scene, -120, 0, Math.PI / 2, { cars: 4 }); theTrain.position.y = .45;
  return {
    scene, sun, sunDir, noDepth: [], cloud: O.cloud, exposure: O.exposure, bloom: .45, bloomThr: 1.6, aperture: .0007, grade: { vig: .4 },
    sigs, gates, theCar, theTrain, charLight: O.charLight,
    // road surface height at road position z (for actors walking over the crossing)
    floorAt: z => { const a = Math.abs(z); return a < 2.4 ? .37 : a < 7.5 ? .37 * (7.5 - a) / 5.1 : 0; },
    // flashing signals: on 0..1
    setSignals(t, on) { sigs.forEach(s => { s.lamps.forEach((L, i) => { const f = on ? ((Math.floor(t * 2.2) + i) % 2 ? 8 : .3) : 0; L.material.color.setRGB(1, .16, .06).multiplyScalar(f); }); s.pl.intensity = on ? 3 + 3 * Math.abs(Math.sin(t * Math.PI * 2.2)) : 0; }); },
  };
}
