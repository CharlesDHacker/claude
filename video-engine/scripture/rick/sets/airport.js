// Airport gate at dusk: glossy terminal hall, gate seating, departure screens, window wall onto the apron, jet bridge, airliner.
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, bulb, glow, glass, textTex, rod } from '../lib/kit.js';
import { outdoor, airliner, pine, cloudSprites, M } from '../lib/outdoor.js';

export function gateSeats(p, x, z, ry, n, mFab, mMetal) {
  const g = group(p, x, 0, z, ry);
  box(g, n * .62 + .1, .06, .1, mMetal, 0, .36, 0);
  for (const s of [-1, 1]) { cyl(g, .03, .03, .36, mMetal, s * (n * .31 - .2), .18, 0, { seg: 8 }); box(g, .5, .03, .06, mMetal, s * (n * .31 - .2), .02, 0); }
  for (let i = 0; i < n; i++) { const sx = (i - (n - 1) / 2) * .62; rbox(g, .54, .08, .5, .03, mFab, sx, .44, .02); const b = rbox(g, .54, .5, .07, .03, mFab, sx, .74, -.24); b.rotation.x = -.12; box(g, .05, .22, .45, mMetal, sx + .31, .55, 0); rbox(g, .07, .03, .48, .01, mMetal, sx + .31, .66, 0); }
  return g;
}
function screen(w, h, lines) { return textTex(768, 432, (x, W, H) => { x.fillStyle = '#071226'; x.fillRect(0, 0, W, H); x.fillStyle = '#0e2a5a'; x.fillRect(0, 0, W, 90); x.fillStyle = '#ffd34a'; x.font = '900 54px Nunito'; x.textAlign = 'left'; x.fillText(lines[0], 30, 66); x.textAlign = 'right'; x.fillStyle = '#fff'; x.fillText(lines[1], W - 30, 66);
  x.textAlign = 'left'; lines.slice(2).forEach((l, i) => { x.fillStyle = i === 0 ? '#ffffff' : '#9fc3ff'; x.font = `900 ${i === 0 ? 92 : 46}px Nunito`; x.fillText(l, 30, 190 + i * 90 - (i ? 20 : 0)); }); x.fillStyle = '#2ecc71'; x.fillRect(30, H - 70, 270, 50); x.fillStyle = '#062'; x.font = '900 36px Nunito'; x.fillText('BOARDING', 50, H - 32); }); }

export function buildAirport(renderer, opt = {}) {
  const O = outdoor(renderer, 'dusk', { shadowR: 10 }); const { scene, sun, sunDir } = O;
  sun.intensity = 2.6;
  cloudSprites(scene, 10, '#ffb896', 21, [30, 90]);
  const noDepth = [];
  // ---------- exterior: apron, runway, horizon ----------
  const apron = plane(scene, 900, 600, mat({ tex: T.plainConcrete(), rep: [120, 80], rough: .85, bump: .6, color: 0x9a9a98 }), 0, -.02, -300, { rx: -Math.PI / 2 }); apron.receiveShadow = true;
  const rw = plane(scene, 1400, 60, M.road([140, 6]), 0, -.01, -170, { rx: -Math.PI / 2 });
  for (let x = -700; x < 700; x += 30) { plane(scene, 15, .9, mat({ color: 0xe8e8e0, rough: .7 }), x, 0, -170, { rx: -Math.PI / 2 }); }
  const lights = []; for (let x = -400; x < 400; x += 25) for (const zz of [-140, -200]) { const s = glow(scene, .6, .6, zz > -150 ? 0xfff0c0 : 0x80b0ff, 6, x, .4, zz, {}); s.lookAt(0, .4, 0); lights.push(s); }
  // yellow lead-in line + gate markings
  for (let k = 0; k < 40; k++) plane(scene, .3, 2, mat({ color: 0xe6b81c, rough: .7 }), 0 + k * 0, 0, -10 - k * 2.2, { rx: -Math.PI / 2 });
  // distant buildings + hills
  const far = mat({ color: 0x4a4250, rough: .9 });
  for (let i = 0; i < 14; i++) { const R = rng(i + 3); box(scene, 20 + R() * 40, 6 + R() * 14, 20, far, -320 + i * 50, 5, -420 - R() * 40, { cast: false }); }
  const tower = group(scene, 160, 0, -330); cyl(tower, 3, 4, 36, far, 0, 18, 0, { cast: false }); cyl(tower, 7, 6, 6, mat({ color: 0x2a3a4a, rough: .2, metal: .6, emissive: 0x6a8aa8, ei: .4 }), 0, 39, 0, { cast: false });
  for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(120, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat({ color: 0x3a3442, rough: 1 }), -600 + i * 150, -20, -700, { cast: false, recv: false, parent: scene }); h.scale.y = .22 + rng(i)() * .1; }
  for (let i = 0; i < 40; i++) { const R = rng(i * 7 + 1); pine(scene, -300 + i * 15 + R() * 8, -260 - R() * 30, 2.4 + R(), i); }
  // parked airliner at the gate
  const parked = airliner(scene, 4, 4.0, -30, 0, {});
  parked.visible = opt.parked !== false;
  // taking-off airliner (animated by shots)
  const flying = airliner(scene, 0, 30, -180, Math.PI, { gear: false }); flying.visible = false;
  // jet bridge
  const jb = mat({ color: 0xb9bcc0, rough: .5, metal: .3 });
  const bridge = group(scene, 9, 4.3, -6.2);
  const bl = 16; const bb = rbox(bridge, 2.6, 2.8, bl, .1, jb, 0, 0, -bl / 2);
  bridge.rotation.y = .12;
  for (let i = 0; i < 8; i++) box(bridge, 2.7, 2.9, .12, mat({ color: 0x8a8e92, metal: .4, rough: .5 }), 0, 0, -1 - i * 2);
  cyl(scene, .25, .3, 4.3, mat({ color: 0x5a5e62, metal: .5 }), 9 + Math.sin(.12) * -12, 2.1, -6.2 - 12 * Math.cos(.12));

  // ---------- terminal hall ----------
  const hall = group(scene, 0, 0, 0);
  const floor = mat({ tex: T.tiles('#a8a296', '#7a756a', 4, 'term'), rep: [12, 8], rough: .22, bump: .3, env: .7 });
  const fl = plane(hall, 30, 18, floor, 0, 0, 2.5, { rx: -Math.PI / 2 }); fl.receiveShadow = true;
  const carpet = plane(hall, 9, 6, mat({ tex: T.carpet('#2a3550', '#3a4a6a', 'gate'), rep: [4, 3], rough: .95 }), -3.5, .005, 1.2, { rx: -Math.PI / 2 });
  const wallM = mat({ tex: T.plaster('#b8b4aa'), rep: [6, 2], rough: .8 });
  const H = 5.2;
  box(hall, 30, .5, 18, mat({ tex: T.plaster('#8a8882'), rep: [8, 6], rough: .9 }), 0, H + .25, 2.5, { cast: true });
  box(hall, 30, H, .3, wallM, 0, H / 2, 11.6);
  for (const s of [-1, 1]) box(hall, .3, H, 18, wallM, s * 15, H / 2, 2.5);
  // window wall
  const frameM = mat({ color: 0x2a2e33, metal: .6, rough: .4 });
  box(hall, 22.65, .5, .4, frameM, -3.675, .25, -6.2); box(hall, 5.15, .5, .4, frameM, 12.425, .25, -6.2); box(hall, 30, .4, .4, frameM, 0, H - .2, -6.2); box(hall, 2.3, .14, .4, frameM, 8.75, 2.72, -6.2); box(hall, 30, .1, .15, frameM, 0, 3.2, -6.2);
  for (let x = -15; x <= 15; x += 2.5) box(hall, .12, H, .25, frameM, x, H / 2, -6.2);
  for (const [w, h, x, y] of [[22.65, H - .9, -3.675, (H - .9) / 2 + .5], [5.15, H - .9, 12.425, (H - .9) / 2 + .5], [2.2, H - .4 - 2.79, 8.75, 2.79 + (H - .4 - 2.79) / 2]]) noDepth.push(glass(hall, w, h, x, y, -6.2, { opacity: .05, color: 0xd8e4f0 }));
  // boarding corridor behind the gate door (open front so people can walk out of it)
  const corM = mat({ color: 0xb8bcc2, rough: .6, metal: .2 }), corF = mat({ tex: T.carpet('#2a3550', '#3a4a6a', 'cor'), rep: [1, 2], rough: .95 });
  plane(hall, 2.2, 4, corF, 8.75, .003, -8.2, { rx: -Math.PI / 2 }); for (const sx of [-1, 1]) box(hall, .1, 2.7, 4, corM, 8.75 + sx * 1.15, 1.35, -8.2, { cast: false }); box(hall, 2.4, .1, 4, corM, 8.75, 2.7, -8.2, { cast: false }); box(hall, 2.4, 2.7, .1, mat({ color: 0x6a7078, rough: .7 }), 8.75, 1.35, -10.2, { cast: false });
  glow(hall, 1.6, .06, 0xf0f4ff, 2.4, 8.75, 2.64, -8.2, { rx: Math.PI / 2 }); bulb(hall, 8.75, 2.4, -8.6, 0xe8f0ff, 2.2, 5, .001, 0);
  // columns
  for (const x of [-10, 0, 10]) rbox(hall, .7, H, .7, .05, mat({ tex: T.plaster('#ecebe6'), rep: [1, 3], rough: .7 }), x, H / 2, 4);
  // ceiling strip lights
  for (let x = -12; x <= 12; x += 4) { glow(hall, .3, 16, 0xeef4ff, 1.6, x, H - .01, 2.5, { rx: Math.PI / 2 }); }
  for (let x = -10; x <= 10; x += 5) bulb(hall, x, H - .4, 3, 0xe8f0ff, 2.5, 12, .001, 0);
  bulb(hall, 0, H - .4, -3.5, 0xe8f0ff, 5, 12, .001, 0);
  // gate seating
  const fab = mat({ tex: T.fabric('#2c4a7a', 'gate'), rep: [2, 2], rough: .85 }), metal = mat({ color: 0x9aa0a6, metal: .8, rough: .35 });
  const seatRows = [];
  for (const [x, z, n, ry] of [[-6, -1.5, 6, Math.PI], [-6, .4, 6, 0], [-6, 2.6, 6, Math.PI], [3.5, -1.5, 5, Math.PI], [3.5, .4, 5, 0], [-11, 5.5, 5, Math.PI / 2]]) seatRows.push(gateSeats(hall, x, z, ry, n, fab, metal));
  // gate desk + screens
  const desk = group(hall, 9.5, 0, -2.2, -.5);
  rbox(desk, 2.4, 1.1, .8, .05, mat({ color: 0x2a3a5a, rough: .5, metal: .2 }), 0, .55, 0); rbox(desk, 2.5, .06, .9, .02, mat({ tex: T.stone('#e8e4dc'), rep: [2, 1], rough: .3 }), 0, 1.12, 0);
  const scr = screen(1, 1, ['GATE 31', '18:40', 'FLIGHT 180', 'PARIS  CDG', 'ON TIME']);
  const sg = group(desk, 0, 2.6, -.2); rbox(sg, 1.7, 1.0, .1, .02, frameM, 0, 0, 0); glow(sg, 1.6, .9, 0xffffff, 1.3, 0, 0, .06, { map: scr }); rod(desk, V(0, 1.1, -.2), V(0, 2.1, -.2), .05, frameM);
  const big = group(hall, -3, 3.6, 11.4, Math.PI); rbox(big, 3.4, 1.9, .12, .02, frameM, 0, 0, 0); glow(big, 3.25, 1.8, 0xffffff, 1.2, 0, 0, .07, { map: scr });
  // jet bridge door with sign
  const door = group(hall, 7.65, 0, -6.05); rbox(door, 2.18, 2.6, .1, .03, mat({ color: 0x5a6068, metal: .5, rough: .4 }), 1.1, 1.3, 0); box(door, .04, .3, .05, mat({ color: 0xc8ccd0, metal: .9, rough: .2 }), 1.9, 1.15, .07);
  const signT = textTex(512, 128, (x, w, h) => { x.fillStyle = '#ffd34a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 80px Nunito'; x.textAlign = 'center'; x.fillText('GATE 31', w / 2, 96); });
  glow(hall, 1.6, .4, 0xffffff, 1.3, 8.75, 3.1, -5.95, { map: signT });
  // planters + bins
  for (const [x, z] of [[-13, -4.5], [13, -4.5], [-1, 7]]) { cyl(hall, .45, .38, .7, mat({ color: 0x3a3a3a, rough: .6 }), x, .35, z); const b = sph(hall, .7, mat({ color: 0x2f5a32, rough: .9 }), x, 1.15, z); b.scale.y = 1.2; }
  const R2 = rng(9);
  // practical warm light from shops behind
  bulb(hall, -13, 3, 9, 0xffc890, 8, 14, .001, 0);
  return {
    scene, sun, sunDir, noDepth, cloud: 0, exposure: .9, bloom: .4, bloomThr: 1.4, aperture: .0007,
    grade: { vig: .36, lift: [.01, .005, .012] },
    parked, flying, lights, door,
    charLight: (p) => p.z < -6.3 ? O.charLight(p) : ({ dir: V(-.5, .55, .45).normalize(), amb: [.42, .43, .5], sun: [.95, .62, .38], rim: [.45, .24, .1], cloud: 1 }),
  };
}
