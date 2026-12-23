// Airliner cabin: curved walls, window row with dusk light, overhead bins, 3+3 seats, PSU panels, galley curtain.
// Premonition props: breach panel, oxygen masks, fire down the aisle (driven by shots).
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, bulb, glow, textTex, rod, interior } from '../lib/kit.js';

// cabin cross-section (half, from floor edge to ceiling centre), x>0
const HALF = [[1.72, 0], [1.8, .35], [1.86, .8], [1.84, 1.2], [1.7, 1.55], [1.42, 1.72], [1.25, 1.75], [1.25, 2.1], [.9, 2.18], [.5, 2.22], [0, 2.24]];
function sweep(pts, z0, z1, side) { // ribbon along z, facing inward
  const pos = [], uv = [], idx = []; let L = 0; const acc = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
  for (let i = 0; i < pts.length; i++) for (const z of [z0, z1]) { pos.push(side * pts[i][0], pts[i][1], z); uv.push(acc[i] / 2, (z - z0) / 2); }
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function planeSeat(p, x, z, mFab, mShell, mArm, cover, o = {}) {
  const g = group(p, x, 0, z, Math.PI); // faces -z (front of the plane)
  rbox(g, .46, .12, .47, .04, mFab, 0, .44, .02);
  const back = group(g, 0, .48, -.22); back.rotation.x = -.13;
  rbox(back, .46, .74, .12, .05, mFab, 0, .37, 0);
  rbox(back, .47, .76, .05, .03, mShell, 0, .37, -.07);
  if (cover) box(back, .36, .2, .02, cover, 0, .62, .065, { cast: false });
  // tray table + pocket on the back (faces the row behind)
  box(back, .36, .28, .015, mat({ color: 0x9a9890, rough: .5 }), 0, .45, -.1, { cast: false }); box(back, .38, .14, .03, mShell, 0, .12, -.1, { cast: false });
  for (const s of [-1, 1]) { box(g, .05, .2, .42, mArm, s * .25, .56, .02); }
  for (const s of [-1, 1]) { box(g, .04, .4, .04, mat({ color: 0x55585c, metal: .6, rough: .4 }), s * .18, .2, .1); box(g, .04, .04, .45, mat({ color: 0x55585c, metal: .6, rough: .4 }), s * .18, .03, 0); }
  return g;
}

export function buildCabin(renderer, opt = {}) {
  const { scene, sun, sunDir, hemi } = interior(renderer, { bg: 0x101015, keyDir: [-.9, .35, -.2], key: 1.6, keyCol: 0xffb47a, hemi: .55, sky: 0xd8dcef, ground: 0x4a4038, shadowR: 6, soft: 4 });
  scene.environmentIntensity = .5;
  const noDepth = [];
  const Z0 = 5, Z1 = -11;
  const wallM = mat({ tex: T.plaster('#e6e1d6', 'cab'), rep: [2, 4], rough: .55, env: .6 });
  wallM.side = THREE.FrontSide;
  // walls: right side one piece; left side in row-sized panels so one can tear away
  const right = mesh(sweep(HALF, Z0, Z1, 1), wallM, 0, 0, 0, { parent: scene, cast: false });
  const panels = []; const PW = .82;
  for (let z = Z0; z > Z1 + .01; z -= PW) { const m = mesh(sweep(HALF.slice(0, 7), z, z - PW, -1), wallM, 0, 0, 0, { parent: scene, cast: false }); m.userData.z = z - PW / 2; panels.push(m); }
  mesh(sweep(HALF.slice(6), Z0, Z1, -1), wallM, 0, 0, 0, { parent: scene, cast: false });
  // end walls
  const endM = mat({ tex: T.plaster('#d8d2c4', 'cabE'), rep: [2, 2], rough: .6 });
  box(scene, 3.8, 2.3, .1, endM, 0, 1.15, Z0 + .05, { cast: false });
  // galley curtain at the front
  const cur = mat({ tex: T.fabric('#2c3a66', 'curt'), rep: [6, 3], rough: .9 }); const cg = new THREE.PlaneGeometry(3.6, 2.2, 40, 1); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 9) * .05); cg.computeVertexNormals();
  mesh(cg, cur, 0, 1.1, Z1 + .05, { parent: scene, cast: false });
  // floor + aisle carpet
  const fl = plane(scene, 3.5, Z0 - Z1, mat({ tex: T.carpet('#2a3450', '#34405e', 'cabin'), rep: [2, 8], rough: .95 }), 0, 0, (Z0 + Z1) / 2, { rx: -Math.PI / 2 });
  plane(scene, .55, Z0 - Z1, mat({ tex: T.carpet('#3a2a4a', '#5a4a6a', 'aisle'), rep: [1, 10], rough: .95 }), 0, .004, (Z0 + Z1) / 2, { rx: -Math.PI / 2 });
  // overhead bins + PSU rail
  const binM = mat({ color: 0xeeeae2, rough: .4, env: .7 }), seam = mat({ color: 0x8a8680, rough: .5 });
  for (const s of [-1, 1]) {
    rbox(scene, .62, .42, Z0 - Z1 - .3, .08, binM, s * 1.33, 1.92, (Z0 + Z1) / 2);
    for (let z = Z0 - .4; z > Z1; z -= 1.64) { box(scene, .02, .38, .02, seam, s * 1.02, 1.92, z, { cast: false }); box(scene, .015, .05, .18, mat({ color: 0x55585c, metal: .7, rough: .3 }), s * 1.015, 2.02, z - .82, { cast: false }); }
    box(scene, .45, .05, Z0 - Z1 - .3, mat({ color: 0xd2cec6, rough: .5 }), s * 1.25, 1.69, (Z0 + Z1) / 2, { cast: false });
    // cove light strip
    glow(scene, .03, Z0 - Z1 - .4, 0xffe8c8, 2.2, s * 1.0, 2.14, (Z0 + Z1) / 2, { rx: Math.PI / 2 });
  }
  // windows: glowing dusk panes in frames (left + right)
  const sky = textTex(128, 192, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a6aa8'); g.addColorStop(.55, '#f0a070'); g.addColorStop(.75, '#ffcf90'); g.addColorStop(1, '#3a3040'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const frameM = mat({ color: 0xdcd6ca, rough: .45 });
  const wins = [];
  for (let z = Z0 - .5; z > Z1 + .3; z -= PW) for (const s of [-1, 1]) {
    const wg = group(scene, s * 1.835, 1.08, z, s * -Math.PI / 2); wg.rotation.z = s * -.05;
    const pane = glow(wg, .24, .34, 0xffffff, 1.2, 0, 0, .008, { map: sky }); wins.push(pane);
    const ring = new THREE.Shape(); ring.absarc(0, 0, .2, 0, Math.PI * 2); const hole = new THREE.Path(); hole.moveTo(-.12, -.17); hole.lineTo(.12, -.17); hole.quadraticCurveTo(.13, .17, .12, .17); hole.lineTo(-.12, .17); hole.lineTo(-.12, -.17); ring.holes.push(hole);
    const rg = new THREE.ShapeGeometry(ring, 16); const rm = mesh(rg, frameM, 0, 0, .02, { parent: wg, cast: false }); rm.scale.set(1, 1.15, 1);
    if (rng(Math.round(z * 10) + s)() < .3) box(wg, .25, .14, .01, mat({ color: 0xe8e4dc, rough: .6 }), 0, .1, .012, { cast: false });
  }
  // seats
  const fab = mat({ tex: T.fabric('#24345e', 'seat'), rep: [1, 1], rough: .9, bump: .5 }), shell = mat({ color: 0x8e8c88, rough: .45 }), arm = mat({ color: 0x5a5c60, rough: .5 }), cover = mat({ color: 0xf2f0ea, rough: .8 });
  const seats = []; const rows = [];
  for (let r = 0; r < 14; r++) { const z = Z0 - 1.2 - r * PW; rows.push(z); for (const x of [-1.5, -1.02, -.54, .54, 1.02, 1.5]) seats.push(planeSeat(scene, x, z, fab, shell, arm, cover)); }
  // PSU reading lights + seatbelt signs per row
  for (const z of rows) for (const s of [-1, 1]) { glow(scene, .05, .05, 0xffffff, 1.5, s * 1.25, 1.665, z + .1, { rx: Math.PI / 2 }); }
  // cabin practical lights
  for (let z = Z0 - 1; z > Z1; z -= 3) bulb(scene, 0, 2.05, z, 0xfff0dc, 1.6, 5, .001, 0);
  // red alert lights (for the premonition), off by default
  const alert = []; for (let z = Z0 - 1; z > Z1; z -= 4) { const l = new THREE.PointLight(0xff3020, 0, 6, 2); l.position.set(0, 2, z); scene.add(l); alert.push(l); }
  // exit sign
  const ex = textTex(256, 96, (x, w, h) => { x.fillStyle = '#300'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff3b30'; x.font = '900 64px Nunito'; x.textAlign = 'center'; x.fillText('EXIT', w / 2, 72); });
  glow(scene, .4, .15, 0xffffff, 1.6, 0, 2.0, Z1 + .2, { map: ex });
  // breach backdrop: bright sky + clouds behind the left panels (revealed when a panel tears away)
  const breachSky = glow(scene, 3, 3, 0xffc890, 2.2, -2.6, 1.1, 0, { ry: Math.PI / 2 }); breachSky.visible = false;
  return {
    scene, sun, sunDir, noDepth, bloom: .35, bloomThr: 1.4, exposure: 1.0, aperture: .0009,
    grade: { vig: .4, lift: [.008, .006, .01] },
    panels, seats, rows, alert, wins, breachSky, hemi,
    seatX: [-1.5, -1.02, -.54, .54, 1.02, 1.5], seatZ: r => Z0 - 1.2 - r * PW,
    charLight: () => ({ dir: V(-.7, .55, -.3).normalize(), amb: [.4, .39, .42], sun: [.95, .7, .5], rim: [.35, .2, .1], cloud: 1 }),
  };
}
