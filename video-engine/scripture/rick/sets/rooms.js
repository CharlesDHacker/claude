// Interiors: Tod's bathroom, funeral home viewing room, Ms. Lewton's kitchen, woods cabin.
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { fire } from '../lib/fx.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, interior, bulb, glow, glass, textTex, room, chair, table, rod, tube } from '../lib/kit.js';

// ---------------- bathroom ----------------
// room x[-1.6,1.6] z[-1.4,1.4]; door in the south wall (z=+1.4) at x=.8; tub along the north wall; toilet east; sink west
export function buildBath(renderer, opt = {}) {
  const { scene, sun, sunDir, hemi } = interior(renderer, { bg: 0x0a0c10, keyDir: [-.3, .9, .4], key: .75, keyCol: 0xfff0d8, hemi: .28, sky: 0xdde6ee, ground: 0x404850, shadowR: 3.5, soft: 3 });
  scene.environmentIntensity = .6;
  const tileW = mat({ tex: T.tiles('#eef0ee', '#b8bcb8', 10, 'sub'), rep: [3, 1], rough: .2, env: 1 });
  const paint = mat({ tex: T.plaster('#a9c4b8', 'bath'), rep: [3, 1], rough: .8 });
  const floorT = mat({ tex: T.tiles('#d8d4cc', '#8a8680', 14, 'bfl'), rep: [3, 3], rough: .25, env: 1 });
  const W = 3.2, D = 2.8, Hh = 2.5;
  plane(scene, W, D, floorT, 0, 0, 0, { rx: -Math.PI / 2 });
  plane(scene, W, D, mat({ tex: T.plaster('#e8e8e2'), rep: [2, 2], rough: .9 }), 0, Hh, 0, { rx: Math.PI / 2 });
  // walls: tiles to 1.3m, paint above (door gap south)
  const wall = (len, x, z, ry, gap) => { const g = group(scene, x, 0, z, ry);
    if (!gap) { box(g, len, 1.3, .1, tileW, 0, .65, 0, { cast: false }); box(g, len, Hh - 1.3, .1, paint, 0, 1.3 + (Hh - 1.3) / 2, 0, { cast: false }); box(g, len, .06, .04, mat({ color: 0xe0e2de, rough: .3 }), 0, 1.32, .06, { cast: false }); }
    else { const [g0, g1] = gap; const segs = [[-len / 2, g0], [g1, len / 2]]; for (const [a, b] of segs) { const l = b - a, cx = (a + b) / 2; box(g, l, 1.3, .1, tileW, cx, .65, 0, { cast: false }); box(g, l, Hh - 1.3, .1, paint, cx, 1.3 + (Hh - 1.3) / 2, 0, { cast: false }); } box(g, g1 - g0, Hh - 2.1, .1, paint, (g0 + g1) / 2, 2.1 + (Hh - 2.1) / 2, 0, { cast: false }); box(g, g1 - g0 + .12, .08, .14, mat({ color: 0xf2f0ea }), (g0 + g1) / 2, 2.12, 0); } return g; };
  wall(W, 0, -D / 2 - .05, 0); wall(D, -W / 2 - .05, 0, Math.PI / 2); wall(D, W / 2 + .05, 0, -Math.PI / 2); wall(W, 0, D / 2 + .05, Math.PI, [-1.3, -.4]);
  // hallway beyond the door
  plane(scene, 2, 3, mat({ tex: T.planks('#7a5638', 8, 'hall'), rep: [1, 2], rough: .6 }), .8, 0, 2.9, { rx: -Math.PI / 2 }); box(scene, .1, Hh, 3, mat({ tex: T.wallpaper('#c8bca0', '#b8ac90', 'hall'), rep: [2, 1] }), .1, Hh / 2, 2.9, { cast: false }); box(scene, .1, Hh, 3, mat({ tex: T.wallpaper('#c8bca0', '#b8ac90', 'hall'), rep: [2, 1] }), 1.6, Hh / 2, 2.9, { cast: false });
  box(scene, 2, Hh, .1, mat({ tex: T.wallpaper('#c8bca0', '#b8ac90', 'hall'), rep: [2, 1] }), .8, Hh / 2, 4.4, { cast: false });
  // tub
  const tubM = mat({ color: 0xf6f6f2, rough: .15, env: 1.2 });
  const tub = group(scene, -.05, 0, -.98);
  rbox(tub, 1.75, .55, .78, .08, tubM, 0, .275, 0);
  const water = mesh(new THREE.PlaneGeometry(1.55, .58), new THREE.MeshPhysicalMaterial({ color: 0xb8d0dc, roughness: .02, metalness: .1, envMapIntensity: 2, transparent: true, opacity: .7 }), 0, .5, 0, { parent: tub, rx: -Math.PI / 2, cast: false });
  rbox(tub, 1.55, .05, .58, .02, mat({ color: 0xdfe6e8, rough: .2 }), 0, .52, 0);
  const chrome = mat({ color: 0xd8dce0, metal: 1, rough: .12 });
  cyl(tub, .025, .025, .16, chrome, -.75, .72, -.3, { rz: Math.PI / 2 }); sph(tub, .04, chrome, -.8, .85, -.36);
  // shower curtain rod + curtain
  rod(scene, V(-.95, 2.0, -.58), V(.85, 2.0, -.58), .012, chrome);
  const cg = new THREE.PlaneGeometry(.8, 1.4, 30, 1); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 40) * .03); cg.computeVertexNormals();
  mesh(cg, mat({ color: 0xe8f0f4, rough: .6, side: THREE.DoubleSide }), -.52, 1.3, -.58, { parent: scene });
  // clothesline across the tub, with laundry
  const lineA = V(-.92, 1.85, -1.18), lineB = V(.85, 1.82, -1.18);
  const lineM = mat({ color: 0xece6d8, rough: .8 });
  const cline = tube(scene, [lineA, lineA.clone().lerp(lineB, .5).add(V(0, -.06, 0)), lineB], .006, lineM, { seg: 20 });
  for (const [x, col] of [[-.5, 0xb84a3a], [-.1, 0x3a6a9a], [.35, 0xe8e2d0]]) { const sock = box(scene, .16, .32, .01, mat({ color: col, rough: .9 }), x, 1.65, -1.18); }
  // toilet (east) with tank
  const toil = group(scene, 1.25, 0, .35, -Math.PI / 2); const cer = mat({ color: 0xf4f4f0, rough: .12, env: 1.1 });
  rbox(toil, .38, .4, .5, .12, cer, 0, .2, .05); rbox(toil, .42, .06, .52, .05, cer, 0, .43, .06); rbox(toil, .44, .38, .2, .04, cer, 0, .7, -.22); rbox(toil, .46, .04, .22, .02, cer, 0, .9, -.22);
  // sink + mirror (west)
  const sink = group(scene, -1.35, 0, .45, Math.PI / 2);
  cyl(sink, .08, .12, .8, cer, 0, .4, .05); rbox(sink, .55, .14, .42, .06, cer, 0, .85, .08); cyl(sink, .015, .015, .14, chrome, 0, .98, -.06);
  rbox(sink, .62, .78, .06, .02, mat({ color: 0xe8e4da, rough: .5 }), 0, 1.6, -.14); const mir = mesh(new THREE.PlaneGeometry(.54, .7), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .02, envMapIntensity: 1.2 }), 0, 1.6, -.105, { parent: sink, cast: false });
  // towel bar + bath mat
  rod(scene, V(1.54, 1.15, -.9), V(1.54, 1.15, -.2), .01, chrome); box(scene, .02, .55, .55, mat({ color: 0xc87a5a, rough: 1 }), 1.53, .9, -.55);
  plane(scene, .8, .5, mat({ color: 0x5a7aa0, rough: 1 }), .1, .006, -.2, { rx: -Math.PI / 2 });
  // small window above the tub (night blue)
  const win = glow(scene, .7, .5, 0x6a86c0, .8, 0, 1.95, -1.44); box(scene, .8, .06, .1, mat({ color: 0xf2f0ea }), 0, 1.68, -1.42);
  // ceiling light
  const lamp = bulb(scene, 0, 2.35, 0, 0xffecd0, 2.2, 6, .1, 2.5);
  const flash = [new THREE.PointLight(0xff2020, 0, 8, 2), new THREE.PointLight(0x2050ff, 0, 8, 2)]; flash[0].position.set(.8, 1.6, 3.5); flash[1].position.set(.8, 1.6, 3.5); scene.add(...flash);
  return { scene, sun, sunDir, noDepth: [water], bloom: .35, bloomThr: 1.8, exposure: .92, aperture: .001, grade: { vig: .42, lift: [0, .004, .01] }, lineA, lineB, cline, lamp, flash, hemi, tub,
    charLight: () => ({ dir: V(-.3, .85, .45).normalize(), amb: [.36, .4, .44], sun: [.85, .8, .7], rim: [.15, .18, .22], cloud: 1 }) };
}

// ---------------- funeral home ----------------
export function buildFuneral(renderer) {
  const { scene, sun, sunDir } = interior(renderer, { bg: 0x060404, keyDir: [.3, .85, .45], key: .9, keyCol: 0xffd8a8, hemi: .3, sky: 0xe8c8a0, ground: 0x201010, shadowR: 6, soft: 5 });
  scene.environmentIntensity = .35;
  const panel = mat({ tex: T.planks('#3a1e12', 3, 'pan'), rep: [6, 1], rough: .5, env: .6 });
  const paper = mat({ tex: T.wallpaper('#4a3a2c', '#5a4836', 'fun'), rep: [5, 2], rough: .85 });
  const R = room(scene, { w: 10, d: 9, h: 3.6, floor: mat({ tex: T.carpet('#3a1418', '#5a2a24', 'fun'), rep: [5, 4], rough: .95 }), wall: paper, ceil: mat({ tex: T.plaster('#3a3230'), rep: [3, 3] }), skip: ['s'], skirt: panel, crown: panel, wainscot: { h: 1.0, m: panel } });
  // drapes on the back wall
  const dr = mat({ tex: T.fabric('#5a1018', 'drape'), rep: [4, 4], rough: .9 }); const dg = new THREE.PlaneGeometry(6, 3.4, 60, 1); const dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) dp.setZ(i, Math.sin(dp.getX(i) * 8) * .07); dg.computeVertexNormals();
  mesh(dg, dr, 0, 1.75, -4.38, { parent: scene, cast: false });
  // casket on a draped stand
  const wood = mat({ tex: T.wood('#4a1c10', 'cask'), rep: [2, 1], rough: .22, env: 1.1 });
  const brass = mat({ color: 0xa8843a, metal: .9, rough: .45 });
  const ck = group(scene, 0, 0, -2.6);
  rbox(ck, 2.3, .7, .8, .05, mat({ tex: T.fabric('#2a0c10', 'stand'), rep: [2, 1], rough: .9 }), 0, .35, 0);
  rbox(ck, 2.15, .48, .68, .06, wood, 0, .94, 0); rbox(ck, 2.2, .14, .72, .07, wood, 0, 1.24, 0); rbox(ck, 2.0, .08, .6, .05, wood, 0, 1.33, 0);
  for (const s of [-1, 1]) rod(ck, V(-.7, .95, s * .37), V(.7, .95, s * .37), .012, brass);
  // flowers
  const fcols = [0xf2f2f2, 0xe8c040, 0xd84a5a, 0xf0a0b8, 0xffffff];
  const bouquet = (x, z, s = 1, seed = 1) => { const g = group(scene, x, 0, z); cyl(g, .03, .05, 1.1 * s, brass, 0, .55 * s, 0, { seg: 8 }); const Rr = rng(seed); for (let i = 0; i < 40; i++) { const a = Rr() * 6.28, r = Rr() * .35 * s; const f = sph(g, .05 + Rr() * .03, mat({ color: fcols[i % 5], rough: .8 }), Math.cos(a) * r, 1.2 * s + Rr() * .3 * s, Math.sin(a) * r * .6, { seg: 8, seg2: 6 }); } for (let i = 0; i < 14; i++) { const l = sph(g, .07, mat({ color: 0x2a4a22, rough: .9 }), (Rr() - .5) * .7 * s, 1.1 * s + Rr() * .3 * s, (Rr() - .5) * .3, { seg: 6, seg2: 4 }); l.scale.set(1.6, .5, 1); } return g; };
  bouquet(-1.7, -3.2, 1, 3); bouquet(1.7, -3.2, 1, 5); bouquet(0, -3.4, .8, 7);
  // candles on tall stands
  const flames = [];
  for (const [x, z] of [[-2.6, -2.4], [2.6, -2.4], [-2.6, -3.7], [2.6, -3.7]]) { const g = group(scene, x, 0, z); cyl(g, .03, .06, 1.3, brass, 0, .65, 0, { seg: 10 }); cyl(g, .15, .15, .03, brass, 0, 1.3, 0); cyl(g, .035, .035, .3, mat({ color: 0xf4ecd8, rough: .6 }), 0, 1.47, 0, { seg: 12 }); const fl = glow(g, .05, .1, 0xffc060, 6, 0, 1.68, 0); const l = new THREE.PointLight(0xffa050, 2.5, 6, 2); l.position.set(0, 1.7, 0); g.add(l); flames.push([fl, l]); }
  // portrait easel
  const ea = group(scene, -3.4, 0, -1.6, .5); rod(ea, V(-.3, 0, .1), V(0, 1.7, 0), .02, wood); rod(ea, V(.3, 0, .1), V(0, 1.7, 0), .02, wood); rod(ea, V(0, 0, -.35), V(0, 1.5, 0), .02, wood);
  const ph = textTex(256, 320, (x, w, h) => { x.fillStyle = '#2a2420'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9a04a'; x.fillRect(10, 10, w - 20, h - 20); x.fillStyle = '#ddd'; x.fillRect(24, 24, w - 48, h - 48); x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, 130, 60, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#5a3820'; x.beginPath(); x.arc(w / 2, 110, 62, Math.PI * 1.05, Math.PI * 1.95); x.fill(); x.fillStyle = '#3f7a4a'; x.fillRect(w / 2 - 50, 200, 100, 80); });
  rbox(ea, .55, .7, .04, .01, wood, 0, 1.25, .08); mesh(new THREE.PlaneGeometry(.5, .64), new THREE.MeshStandardMaterial({ map: ph, roughness: .5 }), 0, 1.25, .105, { parent: ea });
  // chairs rows (front of the room)
  const cm = mat({ tex: T.fabric('#3a1418', 'fch'), rep: [1, 1], rough: .9 }), cl = mat({ color: 0x2a1a10, rough: .4 });
  for (let r = 0; r < 2; r++) for (let i = -3; i <= 3; i++) if (Math.abs(i) > 0) chair(scene, i * .6, 1.2 + r * .9, Math.PI, cm, cl);
  // sconces
  for (const x of [-4.9, 4.9]) for (const z of [-2, 1.5]) { const g = group(scene, x, 2.3, z, x < 0 ? Math.PI / 2 : -Math.PI / 2); cyl(g, .08, .12, .2, mat({ color: 0xfff0d0, emissive: 0xffb060, ei: 1.2 }), 0, 0, .12, { cast: false }); bulb(scene, x + (x < 0 ? .25 : -.25), 2.35, z, 0xffa860, 2.2, 6, .001, 0); }
  bulb(scene, 0, 3.2, -1.5, 0xffd0a0, 2.2, 7, .001, 0);
  return { scene, sun, sunDir, noDepth: [], bloom: .5, bloomThr: 1.2, exposure: 1.05, aperture: .0012, grade: { vig: .5, sat: .9, lift: [.008, .004, 0] }, flames,
    update(t) { flames.forEach(([f, l], i) => { const k = .85 + .15 * Math.sin(t * 17 + i * 3) * Math.sin(t * 9.3 + i); l.intensity = 2.5 * k; f.scale.y = .9 + .2 * k; }); },
    charLight: () => ({ dir: V(.3, .8, .5).normalize(), amb: [.26, .2, .18], sun: [.85, .62, .42], rim: [.35, .18, .08], cloud: 1 }) };
}

// ---------------- Ms. Lewton's kitchen at night ----------------
// counter along the north wall, table with computer at centre-left, window east
export function buildKitchen(renderer) {
  const { scene, sun, sunDir } = interior(renderer, { bg: 0x05070c, keyDir: [.2, .9, .4], key: .55, keyCol: 0xffe2b8, hemi: .22, sky: 0x9ab0d8, ground: 0x2a2018, shadowR: 5, soft: 4 });
  scene.environmentIntensity = .45;
  room(scene, { w: 6, d: 5.4, h: 2.6, floor: mat({ tex: T.tiles('#d6cdb8', '#8a826e', 6, 'kit'), rep: [4, 4], rough: .3, env: .8 }), wall: mat({ tex: T.wallpaper('#e6dcc0', '#dccfae', 'kit'), rep: [4, 1], rough: .85 }), ceil: mat({ tex: T.plaster('#e8e4da'), rep: [2, 2] }), skip: ['s'], skirt: mat({ color: 0xf2ece0 }) });
  const cab = mat({ tex: T.wood('#8a5a36', 'kc'), rep: [1, 1], rough: .45, env: .6 }), top = mat({ tex: T.stone('#d8d2c4', 'kt'), rep: [3, 1], rough: .25, env: .9 });
  rbox(scene, 5.2, .88, .62, .02, cab, 0, .44, -2.38); rbox(scene, 5.3, .05, .66, .01, top, 0, .905, -2.36);
  for (let x = -2.4; x < 2.6; x += .6) { box(scene, .01, .7, .01, mat({ color: 0x3a2010 }), x, .48, -2.06, { cast: false }); sph(scene, .015, mat({ color: 0xc9a04a, metal: 1, rough: .3 }), x + .25, .75, -2.05, { seg: 8 }); }
  rbox(scene, 5.2, .7, .35, .02, cab, 0, 1.9, -2.52);
  // backsplash tiles
  plane(scene, 5.2, .6, mat({ tex: T.tiles('#f0ece2', '#c8c0b0', 12, 'bs'), rep: [3, 1], rough: .2, env: 1 }), 0, 1.22, -2.68);
  // stove + fridge
  rbox(scene, .75, .9, .64, .02, mat({ color: 0xe8e8e4, rough: .3, metal: .2 }), 1.6, .45, -2.36); for (const [a, b] of [[-.18, -.12], [.18, -.12], [-.18, .14], [.18, .14]]) cyl(scene, .1, .1, .02, mat({ color: 0x1a1a1a, rough: .5 }), 1.6 + a, .91, -2.36 + b);
  rbox(scene, .8, 1.85, .7, .04, mat({ color: 0xeeeeea, rough: .25, metal: .15, env: 1 }), 2.55, .93, -2.3);
  // knife block on the counter (the falling knife is a separate object)
  const kb = group(scene, -.9, .93, -2.35, .3); rbox(kb, .14, .22, .12, .02, mat({ tex: T.wood('#5a3420', 'kb'), rough: .5 }), 0, .11, 0, {}); kb.rotation.x = -.25;
  const handleM = mat({ color: 0x1a1a1a, rough: .4 }), blade = mat({ color: 0xdfe3e6, metal: 1, rough: .15 });
  for (let i = 0; i < 4; i++) { rbox(kb, .025, .1, .03, .01, handleM, -.045 + i * .03, .27, -.02); }
  const knife = group(scene, -.55, .95, -2.2); rbox(knife, .03, .11, .035, .01, handleM, 0, .055, 0); box(knife, .006, .2, .04, blade, 0, -.05, 0); knife.rotation.set(0, 0, Math.PI / 2);
  // table + computer
  table(scene, 1.4, .8, .75, -1.2, -.3, 0, mat({ tex: T.wood('#a07048', 'kt2'), rough: .4, env: .6 }));
  const beige = mat({ color: 0xb4ac98, rough: .55 });
  const mon = group(scene, -1.25, .75, -.48);
  rbox(mon, .44, .38, .4, .04, beige, 0, .3, -.05); rbox(mon, .2, .05, .2, .02, beige, 0, .03, -.05);
  const scr = glow(mon, .32, .25, 0x9fd0ff, 1.6, 0, .3, .152); const scrL = new THREE.PointLight(0x9fd0ff, 1.5, 3, 2); scrL.position.set(0, .3, .4); mon.add(scrL);
  rbox(scene, .44, .03, .16, .01, beige, -1.25, .765, -.12); // keyboard
  rbox(scene, .18, .42, .42, .02, beige, -.65, .96, -.45); // tower
  const mug = group(scene, -.92, .75, -.35); const mugM = mat({ color: 0xf2f2f2, rough: .2, env: 1 });
  cyl(mug, .045, .04, .1, mugM, 0, .05, 0, { seg: 20 }); const hd = mesh(new THREE.TorusGeometry(.03, .008, 8, 16), mugM, .05, .05, 0, { parent: mug }); hd.rotation.y = 0;
  const crack = glow(mug, .012, .08, 0x111111, 1, 0, .05, .046); crack.material.toneMapped = false; crack.visible = false;
  const drip = sph(scene, .012, new THREE.MeshPhysicalMaterial({ color: 0xd8e8f0, roughness: 0, transparent: true, opacity: .8 }), -.92, .75, -.3, { seg: 10 }); drip.visible = false;
  for (const x of [-1.8, -.6]) chair(scene, x, .35, Math.PI, mat({ tex: T.wood('#8a5a36', 'kch'), rough: .5 }));
  // window (east) with night + curtains
  const wg = group(scene, 2.96, 1.45, .3, -Math.PI / 2); glow(wg, 1.0, .9, 0x2a3a66, .9, 0, 0, 0); for (const [w, h, x, y] of [[1.1, .06, 0, .48], [1.1, .06, 0, -.48], [.06, 1, -.53, 0], [.06, 1, .53, 0], [.04, .9, 0, 0]]) box(wg, w, h, .06, mat({ color: 0xf2f0ea }), x, y, .02);
  for (const s of [-1, 1]) box(wg, .35, 1.2, .02, mat({ color: 0xc86a5a, rough: .9 }), s * .62, 0, .06);
  // pendant lamp over table + under-cabinet strip
  const pend = group(scene, -1.2, 2.1, -.3); rod(pend, V(0, .5, 0), V(0, 0, 0), .006, mat({ color: 0x111 })); const sh = mesh(new THREE.ConeGeometry(.22, .2, 24, 1, true), mat({ color: 0x2a4a3a, rough: .5, side: THREE.DoubleSide }), 0, -.05, 0, { parent: pend });
  const lampL = bulb(scene, -1.2, 1.98, -.3, 0xffd8a0, 2.2, 6, .04, 3);
  glow(scene, 4.8, .04, 0xffe0b0, 1.6, 0, 1.53, -2.4, { rx: Math.PI / 2 }); const ucl = new THREE.PointLight(0xffe0b0, .8, 3, 2); ucl.position.set(0, 1.45, -2.2); scene.add(ucl);
  return { scene, sun, sunDir, noDepth: [], bloom: .45, bloomThr: 1.5, exposure: .95, aperture: .0012, grade: { vig: .45, lift: [0, .003, .01] },
    mug, crack, drip, mon, scr, scrL, knife, kb, lampL,
    charLight: () => ({ dir: V(.1, .9, .4).normalize(), amb: [.25, .25, .3], sun: [.9, .75, .55], rim: [.15, .25, .4], cloud: 1 }) };
}

// ---------------- woods cabin interior (night, fire) ----------------
export function buildWoods(renderer) {
  const { scene, sun, sunDir } = interior(renderer, { bg: 0x030406, keyDir: [.6, .5, .3], key: .5, keyCol: 0x9ab0e0, hemi: .22, sky: 0x8090b0, ground: 0x201410, shadowR: 5, soft: 4 });
  scene.environmentIntensity = .25;
  const logs = mat({ tex: T.bark(), rep: [6, 1], rough: .85, bump: 2, color: 0xc89a70 });
  room(scene, { w: 6, d: 5, h: 2.8, floor: mat({ tex: T.planks('#5a3a22', 10, 'cfl'), rep: [3, 3], rough: .7, bump: 1 }), wall: mat({ color: 0x2a1a10, rough: 1 }), ceil: mat({ tex: T.planks('#4a2e1a', 6, 'cce'), rep: [3, 2], rough: .8 }), skip: ['s'] });
  // stacked round logs on the inside of the three walls, with chinking between
  const chink = mat({ color: 0x9a8a70, rough: 1 });
  for (const [cx, cz, ry, len] of [[0, -2.36, 0, 6.2], [-2.86, 0, Math.PI / 2, 5.2], [2.86, 0, Math.PI / 2, 5.2]]) {
    const g = group(scene, cx, 0, cz, ry);
    for (let y = .14, i = 0; y < 2.8; y += .27, i++) { const l = cyl(g, .145, .145, len + (i % 2 ? .25 : 0), logs, 0, y, 0, { seg: 14, rz: Math.PI / 2, cast: false }); l.rotation.y = 0; box(g, len, .06, .1, chink, 0, y + .135, -.04, { cast: false }); }
  }
  // fireplace (west)
  const st = mat({ tex: T.stone('#8a8070', 'fp'), rep: [2, 2], rough: .9, bump: 3 });
  const fp = group(scene, -2.8, 0, -.5, Math.PI / 2);
  box(fp, 1.8, 1.3, .5, st, 0, .65, 0); box(fp, 1.0, .75, .52, mat({ color: 0x080606, rough: 1 }), 0, .45, .02); box(fp, 1.0, 1.5, .4, st, 0, 2.05, -.05); box(fp, 2.0, .12, .6, mat({ tex: T.wood('#4a2e1a', 'mant'), rough: .6 }), 0, 1.36, .05);
  for (let i = 0; i < 3; i++) { const l = cyl(fp, .06, .06, .55, mat({ tex: T.bark(), rough: .9 }), (i - 1) * .1, .14 + (i % 2) * .08, .1, { rz: Math.PI / 2 }); l.rotation.y = i * .4; }
  // table, chairs, lantern, cot, window
  table(scene, 1.3, .8, .75, .6, -1.2, 0, mat({ tex: T.planks('#7a5232', 4, 'tab'), rough: .6 }));
  for (const x of [.1, 1.1]) chair(scene, x, -.55, Math.PI, mat({ tex: T.wood('#6a4428', 'cch'), rough: .7 }));
  const lan = group(scene, .9, .75, -1.25); cyl(lan, .07, .08, .04, mat({ color: 0x3a3a3a, metal: .6 }), 0, .02, 0); glow(lan, .08, .14, 0xffc070, 4, 0, .12, 0); cyl(lan, .05, .07, .04, mat({ color: 0x3a3a3a, metal: .6 }), 0, .23, 0);
  const lanL = new THREE.PointLight(0xffb060, 3, 6, 2); lanL.position.set(.9, .95, -1.25); scene.add(lanL);
  rbox(scene, .9, .35, 2, .05, mat({ tex: T.fabric('#5a2a22', 'cot'), rep: [2, 2], rough: .95 }), 2.3, .2, -1.1);
  const wg = group(scene, .6, 1.5, -2.19); glow(wg, .9, .8, 0x1a2a4a, .8, 0, 0, 0); for (const [w, h, x, y] of [[1, .06, 0, .43], [1, .06, 0, -.43], [.06, .9, -.47, 0], [.06, .9, .47, 0], [.04, .8, 0, 0], [.9, .04, 0, 0]]) box(wg, w, h, .06, mat({ tex: T.wood('#4a2e1a', 'wf'), rough: .7 }), x, y, .02);
  // door (east)
  const door = group(scene, 2.69, 0, 1.2, -Math.PI / 2); rbox(door, 1, 2.1, .08, .02, mat({ tex: T.planks('#5a3a22', 5, 'door'), rough: .7 }), 0, 1.05, 0);
  const fl = fire(scene, V(-2.55, .12, -.5), { n: 26, w: .55, d: .25, h: .55, light: 9, dist: 7, scale: .45, smoke: false });
  return { scene, sun, sunDir, noDepth: [...fl.objs], bloom: .5, bloomThr: 1.2, exposure: 1.05, aperture: .0012, grade: { vig: .5, lift: [.006, .003, 0] }, fpPos: V(-2.62, .2, -.5), lanL, fl,
    update(t) { fl.update(t, 1); },
    charLight: () => ({ dir: V(-.85, .3, .2).normalize(), amb: [.16, .14, .16], sun: [1, .62, .32], rim: [.1, .14, .25], cloud: 1 }) };
}
