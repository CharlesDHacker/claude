// One Piece prototype sets (Whole Cake Island). Built to the scenery playbook: colour key, landmark, overhead dressing, foot props, air.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex, inst } from './sets3d.js';
import { ground, stones, planks, woodGrain, roofTiles } from './drawtex.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bunting, lanternString, lightPool, crate, barrel } from './kit.js';
import { PROPS3D } from './props3d.js';

const tex = (w, h, draw, rep) => { const t = ctex(w, h, draw, null); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); return t; };
const checker = (a, b, n = 8) => tex(512, 512, (x, w, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * w / n, j * h / n, w / n, h / n); } x.strokeStyle = 'rgba(80,40,80,.35)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * w / n, 0); x.lineTo(i * w / n, h); x.moveTo(0, i * h / n); x.lineTo(w, i * h / n); x.stroke(); } });
const glassTex = (c1, c2) => tex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.moveTo(w * .15, 0); x.lineTo(w * .4, 0); x.lineTo(w * .1, h * .5); x.lineTo(0, h * .5); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(w * .55, 0); x.lineTo(w * .65, 0); x.lineTo(w * .3, h * .7); x.lineTo(w * .22, h * .7); x.closePath(); x.fill(); });
// a standing or floating mirror: gold toon frame with a glassy face
function mirror(par, x, y, z, w, h, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); par.add(g); const gold = M(0xe8c058);
  mesh(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glassTex(o.c1 || '#c8a8f8', o.c2 || '#f088c8'), color: 0xd8d0e0, side: THREE.DoubleSide }), 0, 0, 0, { cast: false });
  [[0, h / 2, w + .2, .14], [0, -h / 2, w + .2, .14], [-w / 2, 0, .14, h], [w / 2, 0, .14, h]].forEach(([fx, fy, fw, fh]) => mesh(g, new THREE.BoxGeometry(fw, fh, .1), gold, fx, fy, 0, { ink: true }));
  if (o.crest) mesh(g, new THREE.SphereGeometry(.22, 14, 10), gold, 0, h / 2 + .2, 0, { ink: true }); return g; }

// ===== Mirro-World: a pink-lilac void of mirrors over a checkerboard floor. Key: pink, lilac, cream, gold; landmark: the great mirror gate.
function mirroSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xc890d8, 30, 110);
  skyDome(scene, [[0, '#4a2a9a'], [.45, '#9a5ad0'], [.8, '#e890d0'], [1, '#f8c8e8']], { p: [0, 30, -80], s: 50, col: 'rgba(255,200,240,1)' });
  lights(scene, { sky: 0xf8d8ff, ground: 0x6a4a98, hemi: 1.05, sunCol: 0xffe8f4, sun: 1.7, sunP: [-10, 20, 12], box: 24, fill: [0xf8b8e0, .6, [8, 6, 10]] });
  mesh(scene, new THREE.PlaneGeometry(80, 80), M(0xffffff, { map: (() => { const t = checker('#e070b0', '#f8d0e8'); t.repeat.set(16, 16); return t; })() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(41), floaters = [];
  // fuller world (the reference frames are never empty): a ring of tall standing mirrors, ornate corner curls, mirror shards on the floor, more floaters at every depth
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + (r() - .5) * .2, d = 15 + r() * 4, x = Math.cos(a) * d, z = Math.sin(a) * d - 4, h = 4.5 + r() * 4.5, w = 2.2 + r() * 1.4;
    const m = mirror(scene, x, h / 2 + .1, z, w, h, { ry: -a - Math.PI / 2, crest: true, c1: r() < .5 ? '#d8c0ff' : '#ffc8ec', c2: r() < .5 ? '#f090d0' : '#a0a8f8' }); [-1, 1].forEach(sx => [-1, 1].forEach(sy => mesh(m, new THREE.TorusGeometry(.22, .06, 8, 18, Math.PI * 1.4), M(0xe8c058), sx * (w / 2 + .12), sy * (h / 2 + .12), .04, { rz: Math.atan2(sy, sx) + 2.4, ink: true }))); }
  for (let i = 0; i < 46; i++) { const x = (r() - .5) * 26, z = (r() - .5) * 22 - 3, s2 = .15 + r() * .35; if (Math.abs(x) < 1.6 && Math.abs(z) < 1.6) continue; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s2, s2 * .2); sh.lineTo(s2 * .4, s2 * .9); sh.closePath();
    mesh(scene, new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: r() < .5 ? 0xf4e8ff : 0xffd8f0, side: THREE.DoubleSide }), x, .012, z, { rx: -Math.PI / 2, rz: r() * 6, cast: false }); }
  for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, d = 4 + r() * 12, x = Math.cos(a) * d, z = Math.sin(a) * d - 6, y = 3 + r() * 6, w = .5 + r() * 1.1;
    if (z > -3 && Math.abs(x) < 7) continue;
    floaters.push([mirror(scene, x, y, z, w, w * 1.5, { ry: r() * 6, rz: (r() - .5) * .8, rx: (r() - .5) * .5, c1: r() < .5 ? '#e0d0ff' : '#ffd0f0', c2: r() < .5 ? '#ff90d0' : '#90a8ff' }), y, r() * 6]); }
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 7 + r() * 22, x = Math.cos(a) * d, z = Math.sin(a) * d - 4, y = 1.4 + r() * 9, w = 1.2 + r() * 2.2;
    if (z > -2 && Math.abs(x) < 8) continue;
    floaters.push([mirror(scene, x, y, z, w, w * 1.6, { ry: -a + Math.PI / 2 + (r() - .5) * .6, rz: (r() - .5) * .5, rx: (r() - .5) * .3, c1: r() < .5 ? '#b898f0' : '#f0a8e0', c2: r() < .5 ? '#e870b8' : '#8aa0f0' }), y, r() * 6]); }
  mirror(scene, 0, 4.2, -22, 6, 8.4, { crest: true, c1: '#fff0ff', c2: '#e8a8ff' }); const glow = new THREE.PointLight(0xffc8f0, 18, 30, 1.4); glow.position.set(0, 4, -20); scene.add(glow);
  [[-4, -8], [4.5, -9], [-6, 2], [6.5, 1]].forEach(([x, z], i) => mirror(scene, x, 1.6, z, 1.6, 3.0, { ry: x > 0 ? -.5 : .5, c1: '#efe0ff', c2: '#ffc0e0' }));
  const spark = particles(scene, 220, [-12, 12, .2, 10, -24, 10], 0xffffff, .14, 42, { hover: true, add: true, twinkle: true, dx: .6 });
  clouds(scene, [[-40, 30, -90, 50], [30, 40, -100, 60], [80, 30, -70, 40]], '#ffffff', '#e8b8e8');
  const ms = mist(scene, [[-10, 1, -14, 12], [10, 1, -16, 12]], 'rgba(240,180,230,1)', .14);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff0f8, rim: 'rgba(255,200,240,.6)', rimDir: -1, update(t) { floaters.forEach(([g, y0, ph]) => { g.position.y = y0 + Math.sin(t * .6 + ph) * .25; g.rotation.y += .0008; }); spark(t); ms(t); } };
}

// ===== Katakuri's secret room: a pink mochi-walled hideaway; a tufted chaise longue, a table heaped with donuts, warm lamplight.
function chaise(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); occAdd({ obj: g, c: [x, .6, z], r: 1.6 });
  const wood = M(0xffffff, { map: planks('#c8a050', 2, [1, 1], 501) }), vel = M(0xf4e8d4), but = M(0xd8a838);
  [[-1.3, -.35], [1.3, -.35], [-1.3, .35], [1.3, .35]].forEach(([lx, lz]) => { mesh(g, new THREE.CylinderGeometry(.05, .035, .36, 10), wood, lx, .18, lz, { ink: true }); mesh(g, new THREE.SphereGeometry(.06, 10, 8), but, lx, .02, lz); });
  mesh(g, new THREE.BoxGeometry(2.8, .14, .9), wood, 0, .4, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(2.7, .2, .86), vel, 0, .57, 0, { ink: true });
  for (let i = 0; i < 6; i++) mesh(g, new THREE.SphereGeometry(.025, 8, 6), but, -1.1 + i * .44, .68, 0);
  const back = new THREE.Shape(); back.moveTo(-1.4, 0); back.lineTo(-1.4, .5); back.quadraticCurveTo(-1.0, 1.0, -.2, .75); back.quadraticCurveTo(.6, .5, 1.0, .25); back.lineTo(1.4, 0); back.closePath();
  const bg = new THREE.ExtrudeGeometry(back, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3 }); mesh(g, bg, vel, 0, .62, -.45, { ink: true });
  mesh(g, new THREE.CylinderGeometry(.18, .18, .9, 16), vel, -1.38, .82, 0, { rx: Math.PI / 2, ink: true }); return g; }
function snackSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x3a1a30); scene.fog = new THREE.Fog(0x4a2038, 10, 30);
  lights(scene, { sky: 0xffd8e8, ground: 0x4a2a4a, hemi: 1.0, sunCol: 0xffd0a0, sun: 1.4, sunP: [4, 8, 6], box: 10, fill: [0xff8ac0, .5, [-4, 3, 4]] });
  mesh(scene, new THREE.PlaneGeometry(20, 20), M(0xffffff, { map: (() => { const t = checker('#e8a0c0', '#f8e0ea', 8); t.repeat.set(4, 4); return t; })() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  // mochi walls: soft white blobs
  const r = rnd(51); for (let i = 0; i < 40; i++) { const a = -Math.PI * .1 - r() * Math.PI * .8, d = 5 + r() * 1.2; mesh(scene, new THREE.SphereGeometry(.8 + r() * .7, 14, 10), M(0xfff4f2), Math.cos(a) * d, r() * 4, Math.sin(a) * d, { s: [1, .8, 1], ink: 1.02 }); }
  chaise(scene, 0, -1.2, 0);
  const table = new THREE.Group(); table.position.set(2.1, 0, -.4); scene.add(table); const wood = M(0xffffff, { map: planks('#8a5a34', 2, [1, 1], 502) });
  mesh(table, new THREE.CylinderGeometry(.75, .75, .08, 28), wood, 0, .72, 0, { ink: true }); mesh(table, new THREE.CylinderGeometry(.08, .12, .7, 12), wood, 0, .36, 0, { ink: true }); mesh(table, new THREE.CylinderGeometry(.4, .45, .05, 20), wood, 0, .03, 0, { ink: true });
  const icings = ['#f27aa8', '#8a5a3a', '#f6f0e8', '#7ac8f0', '#f2d24a']; for (let i = 0; i < 18; i++) { const h = new THREE.Group(); const a = i * 2.4, rr = (i < 10 ? .45 : .22) * (i % 3 ? 1 : .6); h.position.set(Math.cos(a) * rr, .8 + Math.floor(i / 6) * .06, Math.sin(a) * rr); h.rotation.set((i % 2) * .2, i, 0); h.scale.setScalar(2.2); table.add(h); PROPS3D.donut(h, { icing: icings[i % 5], seed: i + 3 }); }
  const L = new THREE.PointLight(0xffc890, 10, 12, 1.5); L.position.set(1, 3, 1); scene.add(L); lightPool(scene, .5, -.6, 2.4, 'rgba(255,200,150,1)', .35);
  lanternString(scene, [-3, 3.4, -2.6], [3, 3.4, -2.6], { n: 7, droop: .35, col: '#f8a8c8' });
  const crumbs = particles(scene, 60, [-3, 3, .3, 3, -3, 2], 0xffe0b0, .06, 53, { hover: true, add: true, twinkle: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0f4, rim: 'rgba(255,190,220,.6)', rimDir: 1, update(t) { crumbs(t); } };
}

// ===== Whole Cake Chateau: the cake castle above a pastel candy town. Key: pink, mint, cream, cherry red; landmark: the castle.
function cakeTier(par, x, y, z, r, h, col, icing) { mesh(par, new THREE.CylinderGeometry(r, r, h, 40), M(col), x, y + h / 2, z, { ink: true }); mesh(par, new THREE.TorusGeometry(r, h * .12, 10, 40), M(icing), x, y + h, z, { rx: Math.PI / 2 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, dl = h * (.2 + ((i * 7) % 5) * .08); mesh(par, new THREE.CapsuleGeometry(h * .07, dl, 4, 8), M(icing), x + Math.cos(a) * r, y + h - dl / 2, z + Math.sin(a) * r); } }

// ---- building detail kit (shared geometry, so a street of houses stays cheap): framed glass windows with mullions, sills, shutters and flower boxes,
//      arched doors with steps, knobs and lamps, striped awnings, frosting drips, chimneys
let BK = null;
function bkit() { if (BK) return BK; const glass = tex(64, 96, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8f0ff'); g.addColorStop(.45, '#8ab8e0'); g.addColorStop(1, '#5a7ab0'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.moveTo(w * .1, h * .55); x.lineTo(w * .55, h * .05); x.lineTo(w * .75, h * .05); x.lineTo(w * .3, h * .55); x.fill(); });
  const stripes = (a, b) => tex(128, 32, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * w / 8, 0, w / 8, h); } x.fillStyle = a; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc((i + .5) * w / 8, h - 2, w / 16, 0, Math.PI); x.fill(); } });
  BK = { frame: new THREE.BoxGeometry(.66, .86, .06), glassG: new THREE.PlaneGeometry(.56, .76), mv: new THREE.BoxGeometry(.04, .76, .03), mh: new THREE.BoxGeometry(.56, .04, .03), sill: new THREE.BoxGeometry(.84, .07, .18), shut: new THREE.BoxGeometry(.24, .86, .04),
    fbox: new THREE.BoxGeometry(.72, .16, .18), flower: new THREE.SphereGeometry(.07, 8, 6), door: new THREE.BoxGeometry(.84, 1.3, .08), arch: new THREE.CylinderGeometry(.42, .42, .08, 18, 1, false, 0, Math.PI), step: new THREE.BoxGeometry(1.2, .12, .45), knob: new THREE.SphereGeometry(.05, 8, 6),
    lamp: new THREE.SphereGeometry(.11, 10, 8), brk: new THREE.BoxGeometry(.04, .04, .22), awn: new THREE.PlaneGeometry(1.3, .6), drip: new THREE.CapsuleGeometry(.07, .3, 4, 8), chim: new THREE.BoxGeometry(.38, .9, .38), chimTop: new THREE.BoxGeometry(.48, .1, .48),
    mGlass: new THREE.MeshBasicMaterial({ map: glass }), mWhite: M(0xfbf6f0), mDoor: M(0x8a5a3a), mGold: M(0xe8c058), mGreen: M(0x4a8a4a), mLamp: new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), mIcing: M(0xfffaf6), mChim: M(0xc86a5a),
    awns: [stripes('#f27aa8', '#ffffff'), stripes('#7ac8f0', '#ffffff'), stripes('#f2d24a', '#ffffff')].map(t => new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })), shutCols: [0x7ac8f0, 0xf27aa8, 0x8ac87a, 0xc8a8f0].map(c => M(c)), flCols: [0xf27aa8, 0xffffff, 0xf2d24a, 0xc84a6a].map(c => M(c)) }; return BK; }
function windowAt(par, x, y, z, ry, r, opt = {}) { const K = bkit(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g);
  mesh(g, K.frame, K.mWhite, 0, 0, 0, { cast: false }); mesh(g, K.glassG, K.mGlass, 0, 0, .032, { cast: false }); mesh(g, K.mv, K.mWhite, 0, 0, .04, { cast: false }); mesh(g, K.mh, K.mWhite, 0, .05, .04, { cast: false }); mesh(g, K.sill, K.mWhite, 0, -.46, .06, { cast: false });
  if (opt.shutters) [-1, 1].forEach(sd => mesh(g, K.shut, K.shutCols[opt.shutters - 1], sd * .47, 0, .02, { cast: false }));
  if (opt.flowers) { mesh(g, K.fbox, K.mGreen, 0, -.58, .1, { cast: false }); for (let k = 0; k < 5; k++) mesh(g, K.flower, K.flCols[(k + opt.flowers) % 4], -.28 + k * .14, -.46 + r() * .05, .12, { cast: false }); }
  return g; }
function houseDetail(g, h, sd, r, i) { const K = bkit(), fl = Math.max(1, Math.floor((h - .3) / 1.25)), sx = -sd * 1.53, sh = 1 + (i % 4), fw = 1 + (i % 4);
  for (let f = 0; f < fl; f++) { const y = .95 + f * 1.25; if (y > h - .45) break;
    [-.7, .7].forEach(x => windowAt(g, x, y, 1.43, 0, r, { shutters: (i + f) % 2 ? sh : 0, flowers: f === 0 ? 0 : ((i + f) % 3 === 0 ? fw : 0) }));
    (f === 0 ? [-.85] : [-.7, .7]).forEach(z => windowAt(g, sx, y, z, -sd * Math.PI / 2, r, { shutters: (i + f + 1) % 2 ? sh : 0, flowers: (i + f) % 2 ? fw : 0 })); }
  // street door with an arch, step, knob and a lamp; a striped awning above
  const d = new THREE.Group(); d.position.set(sx, 0, .45); d.rotation.y = -sd * Math.PI / 2; g.add(d);
  mesh(d, K.door, K.mDoor, 0, .7, .02, { ink: true }); mesh(d, K.arch, K.mDoor, 0, 1.35, .02, { rx: Math.PI / 2, rz: Math.PI, ink: true }); mesh(d, K.step, K.mWhite, 0, .06, .22); mesh(d, K.knob, K.mGold, .28, .7, .08, { cast: false });
  mesh(d, K.brk, K.mGold, .62, 1.55, .1, { cast: false }); mesh(d, K.lamp, K.mLamp, .62, 1.48, .22, { cast: false }); mesh(d, K.awn, K.awns[i % 3], 0, 2.0, .28, { rx: -.5, cast: false });
  // frosting drips along the front eave, a chimney on the roof
  for (let k = 0; k < 8; k++) { const dl = .5 + r() * .7; mesh(g, K.drip, K.mIcing, -1.35 + k * .39, h - .18 * dl, 1.43, { s: [1, dl, 1], cast: false }); }
  if (i % 2 === 0) { mesh(g, K.chim, K.mChim, .7 * sd, h + .9, -.6, { ink: true }); mesh(g, K.chimTop, K.mChim, .7 * sd, h + 1.38, -.6); } }
function chateauSet(opt = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8d0e0, 50, 200);
  skyDome(scene, [[0, '#5aa8e8'], [.5, '#a8d8f8'], [.82, '#f8d0e8'], [1, '#fff0f4']], { p: [-40, 30, -100], s: 60, col: 'rgba(255,240,220,1)', disc: 4, discCol: 0xfff8e0 });
  lights(scene, { sky: 0xfff0f8, ground: 0x7a6a98, hemi: .95, sunCol: 0xfff0d8, sun: 1.6, sunP: [-20, 30, 10], box: 40 });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: (() => { const t = checker('#e8a8c4', '#f4e2ea', 8); t.repeat.set(30, 30); return t; })() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const c = new THREE.Group(); c.position.set(0, 0, -40); scene.add(c);
  [[14, 6, '#f8d8e8', '#ffffff'], [10.5, 6, '#f6b0c8', '#fff4f0'], [7, 6, '#fff0e0', '#f27aa8'], [4, 5, '#c8f0e0', '#ffffff']].reduce((y, [r, h, col, ic]) => { cakeTier(c, 0, y, 0, r, h, col, ic); return y + h; }, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(c, new THREE.CylinderGeometry(.25, .25, 2.4, 10), M([0xf27aa8, 0x7ac8f0, 0xf2d24a][i % 3]), Math.cos(a) * 3, 24.2, Math.sin(a) * 3, { ink: true }); mesh(c, new THREE.SphereGeometry(.3, 10, 8), M(0xffb040, { emissive: 0xff8020 }), Math.cos(a) * 3, 25.6, Math.sin(a) * 3); }
  { const K = bkit(), rr = rnd(91); [[14, 0, 6], [10.5, 6, 6], [7, 12, 6], [4, 18, 5]].forEach(([R0, y0, h0], ti) => { const n = Math.round(R0 * 1.5); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + ti * .2; if (ti === 0 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) < .25) continue;
      [h0 * .32, h0 * .68].forEach((yy, row) => { if (ti === 3 && row) return; const w = windowAt(c, Math.cos(a) * (R0 + .02), y0 + yy, Math.sin(a) * (R0 + .02), Math.PI / 2 - a, rr, { shutters: row ? 0 : 1 + (k % 4) }); w.scale.setScalar(1.6); }); } });
    const dr = new THREE.Group(); dr.position.set(0, 0, 14.05); c.add(dr); dr.scale.setScalar(2.6); mesh(dr, K.door, K.mDoor, 0, .7, 0, { ink: true }); mesh(dr, K.arch, K.mDoor, 0, 1.35, 0, { rx: Math.PI / 2, rz: Math.PI, ink: true }); mesh(dr, K.step, K.mWhite, 0, .06, .2);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; mesh(c, new THREE.CylinderGeometry(.08, .08, 4, 8), K.mGold, Math.cos(a) * 3.4, 25, Math.sin(a) * 3.4); const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(1.6, -.4); fs.lineTo(0, -.8); fs.closePath(); mesh(c, new THREE.ShapeGeometry(fs), new THREE.MeshLambertMaterial({ color: [0xf27aa8, 0x7ac8f0, 0xf2d24a][k % 3], side: THREE.DoubleSide }), Math.cos(a) * 3.4, 27, Math.sin(a) * 3.4, { ry: -a, cast: false }); } }
  mesh(c, new THREE.SphereGeometry(2, 20, 16), M(0xd8202a), 0, 25, 0, { ink: true }); mesh(c, new THREE.CylinderGeometry(.08, .08, 2, 6), M(0x3a8a2a), .4, 27.4, 0, { rz: -.4 });
  // the candy town in front: pastel houses with frosting roofs, lollipops, a donut sculpture
  const r = rnd(61), cols = [0xf8c8d8, 0xc8e8f0, 0xfff0c8, 0xd8c8f0, 0xc8f0d0];
  for (let i = 0; i < 14; i++) { [-1, 1].forEach(sd => { const x = sd * (6 + r() * 3), z = 10 - i * 3.2, h = 3 + r() * 2.5, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); occAdd({ obj: g, c: [x, h / 2, z], r: 2 });
    mesh(g, new THREE.BoxGeometry(3, h, 2.8), M(cols[(i * 2 + (sd > 0)) % 5]), 0, h / 2, 0, { ink: true }); mesh(g, new THREE.ConeGeometry(2.3, 2, 4), M([0xf27aa8, 0xffffff, 0x7ac8f0][i % 3]), 0, h + 1, 0, { ry: Math.PI / 4, ink: true });
    houseDetail(g, h, sd, r, i);
    // street life by the doors: crates and barrels, potted flowers, a hanging shop sign
    if (i % 3 === 0) { crate(g, -sd * 1.9, 1.2, .5, r()); barrel(g, -sd * 1.95, 1.75, .55); }
    if (i % 3 === 1) { const K = bkit(); mesh(g, new THREE.CylinderGeometry(.22, .16, .4, 12), K.mChim, -sd * 1.85, .2, -.2); for (let k = 0; k < 6; k++) mesh(g, K.flower, K.flCols[k % 4], -sd * 1.85 + (r() - .5) * .3, .5 + r() * .2, -.2 + (r() - .5) * .3, { cast: false }); }
    if (i % 4 === 2) { const K = bkit(), sg = new THREE.Group(); sg.position.set(-sd * 1.9, 2.6, .9); g.add(sg); mesh(sg, new THREE.BoxGeometry(.04, .04, .6), K.mGold, 0, .3, -.3, { cast: false }); mesh(sg, new THREE.CylinderGeometry(.32, .32, .06, 20), K.mWhite, 0, 0, 0, { rx: Math.PI / 2, ry: Math.PI / 2, ink: true }); mesh(sg, new THREE.SphereGeometry(.14, 12, 8), K.flCols[i % 4], 0, .02, 0, { cast: false }); }
  }); }
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * 3.6, z = 6 - i * 5; mesh(scene, new THREE.CylinderGeometry(.06, .06, 3, 8), M(0xffffff), x, 1.5, z, { ink: true }); const lp = new THREE.CylinderGeometry(.7, .7, .15, 24); mesh(scene, lp, M([0xf27aa8, 0x7ac8f0, 0xf2d24a][i % 3]), x, 3.3, z, { rx: Math.PI / 2, ink: true }); }
  if (!opt.noBunting) for (let i = 0; i < 6; i++) bunting(scene, [-7, 5.5, 8 - i * 7], [7, 5.5, 8 - i * 7 - 1], { droop: .8, cols: ['#f27aa8', '#7ac8f0', '#f2d24a', '#ffffff'] });
  clouds(scene, [[-50, 50, -150, 50], [40, 60, -170, 60], [90, 40, -140, 44]], '#ffffff', '#f8c8e0'); godRays(scene, [-20, 30, 10], [0, 0, -20], 10, 0xfff0d8, .07, 62);
  const conf = particles(scene, 200, [-8, 8, 0, 10, -30, 10], 0xffffff, .12, 63, { fall: .5, dx: .5, wind: .2, add: false });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff6fa, rim: 'rgba(255,210,230,.6)', rimDir: -1, update(t) { conf(t); } };
}


// ===== the wedding venue (Whole Cake Chateau courtyard): the chateau backdrop plus a flower arch, pink aisle, guest benches, bouquets, garlands and falling petals
function weddingSet() { const base = chateauSet({ noBunting: true }), scene = base.scene, r = rnd(77);
  const white = M(0xfbf6f2), gold = M(0xe8c058), pinks = [0xf6a8c8, 0xffffff, 0xf27aa8, 0xffd0e0, 0xf8e070];
  // aisle
  mesh(scene, new THREE.PlaneGeometry(1.7, 16), M(0xe8507a), 0, .012, 2, { rx: -Math.PI / 2, cast: false }); [-1, 1].forEach(sd => mesh(scene, new THREE.PlaneGeometry(.08, 16), gold, sd * .88, .014, 2, { rx: -Math.PI / 2, cast: false }));
  // flower arch behind the couple
  const arch = new THREE.Group(); arch.position.set(0, 0, -2.6); scene.add(arch); occAdd({ obj: arch, c: [0, 2, -2.6], r: 2.4 });
  [-1, 1].forEach(sd => mesh(arch, new THREE.CylinderGeometry(.12, .14, 3.2, 12), white, sd * 1.9, 1.6, 0, { ink: true }));
  mesh(arch, new THREE.TorusGeometry(1.9, .13, 10, 40, Math.PI), white, 0, 3.2, 0, { ink: true });
  for (let i = 0; i < 46; i++) { const a = i / 45 * Math.PI, rr = 1.9 + (r() - .5) * .25; mesh(arch, new THREE.SphereGeometry(.13 + r() * .1, 10, 8), M(pinks[i % 5]), Math.cos(a) * rr, 3.2 + Math.sin(a) * rr, (r() - .5) * .3, { ink: true }); }
  for (let i = 0; i < 24; i++) { const sd = i % 2 ? 1 : -1, y = .3 + (i >> 1) * .24; mesh(arch, new THREE.SphereGeometry(.12 + r() * .06, 8, 6), M(pinks[(i + 2) % 5]), sd * (1.9 + (r() - .5) * .2), y, .12, { ink: true }); }
  // guest benches either side of the aisle, bouquets on the aisle ends
  for (let row = 0; row < 5; row++) [-1, 1].forEach(sd => { const z = 3.2 - row * 1.3, g = new THREE.Group(); g.position.set(sd * 2.8, 0, z); scene.add(g);
    mesh(g, new THREE.BoxGeometry(3.0, .12, .5), white, 0, .5, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(3.0, .6, .08), white, 0, .85, -.22, { ink: true }); [-1.35, 1.35].forEach(lx => mesh(g, new THREE.BoxGeometry(.1, .5, .45), white, lx, .25, 0, { ink: true }));
    const b = new THREE.Group(); b.position.set(-sd * 1.5, .95, 0); g.add(b); for (let k = 0; k < 7; k++) mesh(b, new THREE.SphereGeometry(.1, 8, 6), M(pinks[(k + row) % 5]), (r() - .5) * .25, r() * .25, (r() - .5) * .25, { ink: true });
    mesh(g, new THREE.TorusGeometry(.12, .03, 6, 14), M(0xf27aa8), -sd * 1.5, .7, .02); });
  // garlands overhead and big flower pots
  [[-3.6, -2.4], [3.6, -2.4], [-4.4, 1.5], [4.4, 1.5]].forEach(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.45, .32, .8, 14), gold, x, .4, z, { ink: true }); for (let k = 0; k < 12; k++) mesh(scene, new THREE.SphereGeometry(.18, 8, 6), M(pinks[k % 5]), x + (r() - .5) * .7, .95 + r() * .5, z + (r() - .5) * .7, { ink: true }); });
  const pet = particles(scene, 160, [-6, 6, .2, 6, -6, 6], 0xf8b8d0, .1, 79, { fall: .35, dx: .6, wind: .3, add: false });
  scene.userData.occ = occReset(); const up = base.update; return Object.assign(base, { update(t, sh, lt) { up && up(t, sh, lt); pet(t); } });
}

// ===== Dressrosa (OP02): a sunny Mediterranean plaza; Sugar's toy room; the old King's Plateau above the city at sunset
function terraHouse(par, x, z, w, h, d, col, ry, r, i) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); occAdd({ obj: g, c: [x, h / 2, z], r: Math.max(w, d) * .6 });
  const hex = '#' + new THREE.Color(col).getHexString(), wallM = M(0xffffff, { map: stucco(hex, 200 + i, [w / 3, h / 3]) }), trim = M(0xf6f2ea), stoneM = M(0xffffff, { map: stones('#c8bca8', 3, [w / 2, .5], 300 + i) });
  // plastered walls with softened edges, a stone base course, corner quoins, cornice and string courses
  mesh(g, new RoundedBoxGeometry(w, h, d, 4, .12), wallM, 0, h / 2, 0, { ink: true }); mesh(g, new RoundedBoxGeometry(w + .12, .55, d + .12, 3, .05), stoneM, 0, .275, 0);
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => { for (let k = 0; k < Math.floor(h / .5); k++) mesh(g, new THREE.BoxGeometry(k % 2 ? .3 : .42, .22, k % 2 ? .42 : .3), trim, sx * (w / 2 - .1), .7 + k * .5, sz * (d / 2 - .1), { cast: false }); }));
  const cor = (y, s2) => { mesh(g, new RoundedBoxGeometry(w + .3 * s2, .16 * s2, d + .3 * s2, 2, .04), trim, 0, y, 0, { ink: true }); mesh(g, new RoundedBoxGeometry(w + .18 * s2, .1 * s2, d + .18 * s2, 2, .03), trim, 0, y - .13 * s2, 0); };
  cor(h, 1.4); for (let f = 1; f * 1.3 < h - .6; f++) cor(.35 + f * 1.3, .7);
  const style = i % 3;
  if (style === 0) { const gs = new THREE.Shape(); gs.moveTo(-w / 2 - .25, 0); gs.lineTo(0, 1.4); gs.lineTo(w / 2 + .25, 0); gs.closePath(); const rg = new THREE.ExtrudeGeometry(gs, { depth: d + .5, bevelEnabled: false }); rg.translate(0, 0, -(d + .5) / 2);
    const tm = M(0xffffff, { map: roofTiles('#c8603a', [w / 1.4, 2], 400 + i) }); mesh(g, rg, tm, 0, h + .2, 0, { ink: true }); }
  else { const chk = style === 1 ? M(0xffffff, { map: checker('#4a7ad8', '#f4f8ff', 6) }) : M(0xffffff, { map: roofTiles('#e88aa0', [w / 1.4, 2], 500 + i) }); const ro = new THREE.Mesh(new THREE.CylinderGeometry(d / 2 + .15, d / 2 + .15, w + .2, 48, 1, false, 0, Math.PI), chk); ro.rotation.z = Math.PI / 2; ro.position.set(0, h + .2, 0); ro.castShadow = true; g.add(ro); }
  // a smooth flowing frosting roll along the eave with drips (the Dressrosa roofline)
  { const ic = M(0xfcfaf6), pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(new THREE.Vector3(-w / 2 - .1 + u * (w + .2), h + .25 + Math.sin(u * Math.PI * (2 + i % 3) + i) * .14, d / 2 + .1)); } mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .17, 16), ic, 0, 0, 0, { ink: true, cast: false });
    for (let k = 0; k < Math.round(w / .45); k++) { const u = (k + .5) / Math.round(w / .45), x = -w / 2 + u * w, dl = .2 + (k * 7 % 5) * .1; mesh(g, new THREE.CapsuleGeometry(.075, dl, 8, 12), ic, x, h + .18 - dl / 2 + Math.sin(u * Math.PI * (2 + i % 3) + i) * .14, d / 2 + .14, { cast: false }); } }
  const K = bkit(), fl = Math.max(1, Math.floor((h - .3) / 1.3));
  for (let f = 0; f < fl; f++) { const y = 1.0 + f * 1.3; if (y > h - .5) break; const n = Math.max(1, Math.floor(w / 1.3)); for (let k = 0; k < n; k++) { const xx = -w / 2 + (k + .5) * w / n; if (f === 0 && k === 0) continue;
    mesh(g, new RoundedBoxGeometry(.9, 1.1, .08, 2, .03), trim, xx, y, d / 2 + .02, { cast: false }); mesh(g, new RoundedBoxGeometry(.9, .12, .14, 2, .03), trim, xx, y + .6, d / 2 + .06, { cast: false }); windowAt(g, xx, y, d / 2 + .07, 0, r, { shutters: (i + k + f) % 3 ? 1 + ((i + k) % 4) : 0, flowers: f > 0 && (i + k) % 2 ? 1 + (k % 4) : 0 }); } }
  if (i % 4 === 1) for (let k = 0; k < 2; k++) { const rw = new THREE.Mesh(new THREE.TorusGeometry(.32, .07, 12, 32), trim); rw.position.set(-w * .25 + k * w * .5, h - .45, d / 2 + .04); g.add(rw); mesh(g, new THREE.CircleGeometry(.28, 32), bkit().mGlass, -w * .25 + k * w * .5, h - .45, d / 2 + .035, { cast: false }); }
  const n0 = Math.max(1, Math.floor(w / 1.3)), dr = new THREE.Group(); dr.position.set(-w / 2 + w / n0 / 2, 0, d / 2 + .03); g.add(dr); mesh(dr, new RoundedBoxGeometry(1.1, 1.75, .12, 2, .04), trim, 0, .9, -.02); mesh(dr, K.door, K.mDoor, 0, .7, .03, { ink: true }); mesh(dr, K.arch, K.mDoor, 0, 1.35, .03, { rx: Math.PI / 2, rz: Math.PI, ink: true }); mesh(dr, K.step, stoneM, 0, .06, .2); mesh(dr, K.awn, K.awns[i % 3], 0, 2.05, .28, { rx: -.5, cast: false });
  if (h > 3.5) { const b = new THREE.Group(); b.position.set(w * .15, 2.3, d / 2 + .25); g.add(b); mesh(b, new RoundedBoxGeometry(1.4, .12, .55, 2, .03), trim, 0, 0, 0); for (let k = 0; k < 9; k++) mesh(b, new THREE.LatheGeometry([new THREE.Vector2(.02, 0), new THREE.Vector2(.035, .1), new THREE.Vector2(.022, .25), new THREE.Vector2(.035, .4), new THREE.Vector2(.02, .48)], 10), trim, -.64 + k * .16, .05, .22, { cast: false }); mesh(b, new RoundedBoxGeometry(1.4, .06, .08, 2, .02), trim, 0, .55, .22); for (let k = 0; k < 6; k++) mesh(b, K.flower, K.flCols[(k + i) % 4], -.5 + k * .2, .12, .1, { cast: false }); }
  return g; }
function dressrosaSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8e8d0, 40, 160);
  skyDome(scene, [[0, '#3a8ad8'], [.55, '#8ac8f0'], [.85, '#f8e8c8'], [1, '#fff4e0']], { p: [30, 40, -100], s: 60, col: 'rgba(255,240,210,1)', disc: 4, discCol: 0xfff4d0 });
  lights(scene, { sky: 0xfff4e8, ground: 0x8a7a6a, hemi: .95, sunCol: 0xfff0d0, sun: 1.8, sunP: [18, 30, 12], box: 40 });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: stones('#d8c4a0', 10, [70, 70], 81) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(83), cols = [0xf6efe2, 0xf2dcc0, 0xf8e8d4, 0xe8d0b0, 0xf4e4ea, 0xe6eef2];
  // a ring of houses around the plaza
  for (let i = 0; i < 14; i++) { const a = Math.PI * (.08 + .84 * i / 13) + Math.PI, R0 = 11 + r() * 1.5, x = Math.cos(a) * R0, z = Math.sin(a) * R0 + 1, w = 2.6 + r() * 1.4, h = 3 + r() * 3.5; terraHouse(scene, x, z, w, h, 2.6, cols[i % 6], -a - Math.PI / 2, r, i); }
  [[-7.5, 6], [7.5, 6], [-9, 2], [9, 2]].forEach(([x, z], i) => terraHouse(scene, x, z, 3, 3.5 + i * .5, 2.6, cols[(i + 2) % 6], x < 0 ? Math.PI / 2 : -Math.PI / 2, r, 20 + i));
  // finer paving: a ring of fan-laid setts around the fountain, kerb stones
  { const ringT = tex(512, 512, (x, w, h) => { x.fillStyle = '#c8b494'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2; for (let rr = 18; rr < w / 2; rr += 18) { const n = Math.round(rr * 2 * Math.PI / 22); for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2 + rr * .07, a1 = (k + 1) / n * Math.PI * 2 + rr * .07; x.beginPath(); x.arc(cx, cy, rr + 8, a0 + .01, a1 - .01); x.arc(cx, cy, rr - 8, a1 - .01, a0 + .01, true); x.closePath(); x.fillStyle = ['#d8c6a4', '#cfba96', '#e0cfae', '#c4ae8a'][(k * 7 + rr) % 4]; x.fill(); x.strokeStyle = 'rgba(90,70,50,.55)'; x.lineWidth = 2.5; x.stroke(); } } });
    mesh(scene, new THREE.CircleGeometry(6.2, 96), M(0xffffff, { map: ringT }), 0, .006, -3, { rx: -Math.PI / 2, cast: false }); mesh(scene, new THREE.RingGeometry(6.2, 6.55, 96), M(0xb8a888), 0, .008, -3, { rx: -Math.PI / 2, cast: false }); }
  // the fountain: octagonal stone basin with a moulded rim, a turned pedestal, two carved bowls, a finial, water curtains and spray
  const f = new THREE.Group(); f.position.set(0, 0, -3); scene.add(f); occAdd({ obj: f, c: [0, 1.2, -3], r: 2.6 });
  const fst = M(0xffffff, { map: stones('#e6dccb', 2, [3, .6], 88) }), carve = M(0xf0e8da), water = new THREE.MeshLambertMaterial({ color: 0x4aa8d8, emissive: 0x0a3050 }), sheet = new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false });
  const L = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  mesh(f, new THREE.CylinderGeometry(2.55, 2.7, .62, 8, 1, true), fst, 0, .31, 0, { ink: true, ry: Math.PI / 8 }); mesh(f, new THREE.CylinderGeometry(2.25, 2.25, .62, 8, 1, true), M(0xd8d0c0, { side: THREE.BackSide }), 0, .31, 0, { ry: Math.PI / 8, cast: false }); mesh(f, new THREE.RingGeometry(2.25, 2.74, 8, 1), carve, 0, .66, 0, { rx: -Math.PI / 2, rz: Math.PI / 8, ink: true, cast: false }); mesh(f, new THREE.CylinderGeometry(2.74, 2.74, .08, 8, 1, true), carve, 0, .64, 0, { ry: Math.PI / 8 }); mesh(f, new THREE.CylinderGeometry(2.78, 2.86, .12, 8), carve, 0, .06, 0, { ry: Math.PI / 8 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mesh(f, new RoundedBoxGeometry(.85, .32, .05, 2, .02), carve, Math.cos(a) * 2.46, .34, Math.sin(a) * 2.46, { ry: Math.PI / 2 - a, cast: false }); }
  mesh(f, new THREE.CylinderGeometry(2.26, 2.26, .04, 8), water, 0, .5, 0, { ry: Math.PI / 8, cast: false });
  mesh(f, L([[0, 0], [.62, 0], [.62, .12], [.46, .2], [.36, .45], [.3, .9], [.34, 1.0], [.26, 1.1], [0, 1.1]]), carve, 0, .5, 0, { ink: true });
  mesh(f, L([[0, 0], [.22, 0], [.5, .1], [.95, .28], [1.18, .42], [1.22, .5], [1.1, .5], [.9, .4], [0, .36]]), carve, 0, 1.55, 0, { ink: true });
  mesh(f, new THREE.CircleGeometry(1.08, 40), water, 0, 1.98, 0, { rx: -Math.PI / 2, cast: false });
  mesh(f, L([[0, 0], [.14, 0], [.18, .2], [.12, .5], [.16, .58], [0, .58]]), carve, 0, 2.0, 0, { ink: true });
  mesh(f, L([[0, 0], [.12, 0], [.3, .07], [.56, .2], [.6, .26], [.5, .26], [0, .22]]), carve, 0, 2.55, 0, { ink: true });
  mesh(f, L([[0, 0], [.08, 0], [.12, .1], [.07, .22], [.1, .3], [0, .42]]), carve, 0, 2.8, 0, { ink: true });
  mesh(f, new THREE.CylinderGeometry(.58, 1.12, .58, 40, 1, true), sheet, 0, 2.52, 0, { cast: false });
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; mesh(f, new THREE.CylinderGeometry(.035, .05, 1.3, 6, 1, true), sheet, Math.cos(a) * 1.3, 1.25, Math.sin(a) * 1.3, { rz: Math.cos(a) * -.18, rx: Math.sin(a) * .18, cast: false }); }
  const spray = particles(scene, 160, [-1.6, 1.6, .6, 3.3, -4.6, -1.4], 0xe8f8ff, .05, 85, { fall: 1.6, add: true });
  // street furniture where it belongs: a cafe terrace by the shops, benches facing the fountain, planters flanking doorways, trees in iron grates, lamp posts
  const iron = M(0x2a2a30), wood = M(0x8a5a32), terra = M(0xc0683a), leafC = [0x4a9a4a, 0x5aa85a, 0x3f8a46];
  const cafe = (x, z, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mesh(g, L([[0, 0], [.28, 0], [.05, .05], [.04, .72], [.38, .72], [.38, .76], [0, .76]], 24), iron, 0, 0, 0, { ink: true });
    mesh(g, new THREE.CylinderGeometry(.4, .4, .04, 28), M(0xf4efe4), 0, .77, 0); mesh(g, new THREE.CylinderGeometry(.025, .025, 2.3, 8), M(0xe8e0d0), 0, 1.15, 0);
    mesh(g, new THREE.ConeGeometry(1.25, .55, 8, 1, true), new THREE.MeshLambertMaterial({ map: bkit().awns[i % 3].map || null, color: [0xf2d24a, 0xe86a6a, 0x6aa8e8][i % 3], side: THREE.DoubleSide }), 0, 2.15, 0, { ink: true });
    [0, 2.1, 4.2].forEach(a => { const c = new THREE.Group(); c.position.set(Math.cos(a) * .62, 0, Math.sin(a) * .62); c.rotation.y = -a - Math.PI / 2; g.add(c); mesh(c, new THREE.BoxGeometry(.38, .04, .38), wood, 0, .46, 0); mesh(c, new THREE.BoxGeometry(.38, .4, .04), wood, 0, .7, -.18); [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]].forEach(([lx, lz]) => mesh(c, new THREE.CylinderGeometry(.015, .015, .46, 6), iron, lx, .23, lz, { cast: false })); });
    mesh(g, new THREE.CylinderGeometry(.05, .05, .1, 10), M(0xffffff), .1, .83, .05); mesh(g, new THREE.CylinderGeometry(.04, .03, .08, 10), M(0xd8e8f0), -.12, .82, -.04); return g; };
  const bench = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); for (let k = 0; k < 4; k++) mesh(g, new RoundedBoxGeometry(1.7, .05, .1, 2, .02), wood, 0, .45, -.18 + k * .12, { cast: k === 0 }); for (let k = 0; k < 3; k++) mesh(g, new RoundedBoxGeometry(1.7, .08, .04, 2, .015), wood, 0, .62 + k * .12, -.28, { rx: -.12 });
    [-.72, .72].forEach(lx => { mesh(g, new THREE.BoxGeometry(.06, .45, .5), iron, lx, .22, -.04, { ink: true }); mesh(g, new THREE.BoxGeometry(.05, .45, .05), iron, lx, .78, -.3, { rx: -.12 }); }); };
  const planter = (x, z, ry, w2 = 1.0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); mesh(g, new RoundedBoxGeometry(w2, .42, .4, 2, .04), terra, 0, .21, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(w2 - .1, .04, .3), M(0x5a3a22), 0, .41, 0, { cast: false });
    const rr = rnd(Math.round(x * 31 + z * 17)); for (let k = 0; k < 16; k++) { const px = (rr() - .5) * (w2 - .2), pz = (rr() - .5) * .22; mesh(g, new THREE.IcosahedronGeometry(.1 + rr() * .07, 0), M(leafC[k % 3]), px, .5 + rr() * .15, pz, { cast: false }); if (k % 2) mesh(g, new THREE.SphereGeometry(.045, 8, 6), M([0xf27aa8, 0xffffff, 0xf2d24a, 0xd83a5a][k % 4]), px + .04, .62 + rr() * .12, pz + .05, { cast: false }); } };
  const tree = (x, z, hh) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); occAdd({ obj: g, c: [x, hh * .7, z], r: 1.4 }); mesh(g, new THREE.CylinderGeometry(.62, .62, .02, 24), iron, 0, .012, 0, { cast: false });
    const tr = M(0x8a7458); mesh(g, new THREE.CylinderGeometry(.11, .16, hh * .62, 12), tr, 0, hh * .31, 0, { ink: true }); [[.5, .9], [-.6, .7], [.1, 1.0]].forEach(([dx, k2], j) => mesh(g, new THREE.CylinderGeometry(.04, .07, .9, 8), tr, dx * .35, hh * .62 + .2, (j - 1) * .15, { rz: -dx * 1.1 }));
    const rr = rnd(Math.round(x * 13 + z * 7 + 5)); for (let k = 0; k < 11; k++) { const a = rr() * Math.PI * 2, d2 = rr() * .9; mesh(g, new THREE.IcosahedronGeometry(.55 + rr() * .3, 1), M(leafC[k % 3], { flatShading: false }), Math.cos(a) * d2, hh * .72 + rr() * .9, Math.sin(a) * d2 * .8, { ink: k < 4 }); } };
  const lamp = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mesh(g, L([[0, 0], [.18, 0], [.16, .12], [.08, .2], [.06, .5], [.045, 2.9], [.07, 3.0], [0, 3.0]], 16), iron, 0, 0, 0, { ink: true });
    mesh(g, L([[0, 0], [.06, 0], [.16, .08], [.14, .34], [.2, .4], [0, .52]], 8), iron, 0, 3.0, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.11, .07, .26, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 0, 3.2, 0, { cast: false }); };
  cafe(-5.6, -.4, 0); cafe(-4.2, 1.3, 1); cafe(-6.4, 1.8, 2);
  bench(3.9, -1.4, -Math.PI / 2 - .5); bench(-3.6, -5.6, Math.PI / 2 + .9); bench(3.4, -6.0, -Math.PI / 2 - 1.1);
  tree(7.2, -.6, 4.2); tree(-7.6, -6.5, 4.6); tree(6.6, -8.4, 4.0);
  [[-4.4, 3.4], [4.6, 3.4], [-5.6, -8.2], [5.2, -8.6], [6.2, 2.0]].forEach(([x, z]) => lamp(x, z));
  [[-2.3, -10.7, 0], [2.6, -10.9, 0], [-8.7, -2.6, Math.PI / 2], [8.9, -3.4, -Math.PI / 2]].forEach(([x, z, ry]) => planter(x, z, ry, 1.1));
  scene.userData.block = [[0, -3, 3.0], [-5.6, -.4, .75], [-4.2, 1.3, .75], [-6.4, 1.8, .75], [7.2, -.6, .5], [-7.6, -6.5, .5], [6.6, -8.4, .5]];
  colosseum(scene, -30, -70, 14, 9); kingsPlateau(scene, 40, -110, 1.1);
  // a red-and-white checker spire with a frosted collar; the aqueduct arches behind the town; palm trees; flowering bushes
  const sp = new THREE.Group(); sp.position.set(-6.5, 0, -10); scene.add(sp); mesh(sp, new THREE.CylinderGeometry(1.4, 1.6, 9, 24), M(0xf4ece0), 0, 4.5, 0, { ink: true }); mesh(sp, new THREE.TorusGeometry(1.5, .35, 10, 28), M(0xfcfaf6), 0, 9.1, 0, { rx: Math.PI / 2 }); mesh(sp, new THREE.ConeGeometry(1.6, 4.5, 24), M(0xffffff, { map: checker('#d8283a', '#fbf6f0', 8) }), 0, 11.5, 0, { ink: true });
  for (let k = 0; k < 4; k++) mesh(sp, new THREE.PlaneGeometry(.5, .8), bkit().mGlass, Math.cos(k) * 1.42, 3 + k * 1.5, Math.sin(k) * 1.42 + .2, { ry: Math.PI / 2 - k, cast: false });
  const aq = new THREE.Group(); aq.position.set(0, 0, -34); scene.add(aq); const aqM = M(0xe8d8b8);
  for (let k = -6; k <= 6; k++) { mesh(aq, new THREE.BoxGeometry(1.4, 16, 2.2), aqM, k * 6, 8, 0, { ink: true }); mesh(aq, new THREE.TorusGeometry(2.3, .7, 8, 16, Math.PI), aqM, k * 6 + 3, 12.5, 0, { ink: true }); } mesh(aq, new THREE.BoxGeometry(80, 2.4, 2.4), aqM, 0, 16.5, 0, { ink: true });
  for (let k = -6; k <= 6; k++) mesh(aq, new THREE.TorusGeometry(1.0, .3, 8, 12, Math.PI), aqM, k * 6 + 3, 18.5, 0); mesh(aq, new THREE.BoxGeometry(80, 1.2, 2.2), aqM, 0, 20, 0);
  const palm = (x, z, hh) => { const g2 = new THREE.Group(); g2.position.set(x, 0, z); scene.add(g2); for (let k = 0; k < 8; k++) mesh(g2, new THREE.CylinderGeometry(.16 - k * .01, .2 - k * .01, hh / 8, 10), M(0x9a7a52), Math.sin(k * .25) * .4, hh / 16 + k * hh / 8, 0, { rz: -.06 });
    const lf = M(0x3a9a4a, { side: THREE.DoubleSide }); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, L = new THREE.Mesh(new THREE.PlaneGeometry(.5, 2.6, 1, 4), lf); L.position.set(Math.sin(2) * .4 + Math.cos(a) * 1.1, hh + .1, Math.sin(a) * 1.1); L.rotation.set(-.9, -a + Math.PI / 2, 0, 'YXZ'); L.rotation.y = -a; L.rotation.x = 1.1; L.castShadow = true; g2.add(L); } };
  [[-9, -6, 6], [9.5, -5, 5.5], [-4, -14, 7], [5, -15, 6.5]].forEach(([x, z, hh]) => palm(x, z, hh));
  clouds(scene, [[-50, 50, -150, 50], [40, 60, -170, 60], [90, 40, -140, 44]], '#ffffff', '#f8e0c8'); godRays(scene, [18, 30, 12], [0, 0, -10], 8, 0xfff0d0, .06, 86);
  const petals = particles(scene, 120, [-10, 10, .2, 8, -12, 8], 0xf8d070, .09, 87, { fall: .3, dx: .5, wind: .3, add: false });
  const block = scene.userData.block; scene.userData.occ = occReset(); return { scene, block, tint: 0xfff8f0, rim: 'rgba(255,230,200,.6)', rimDir: 1, update(t) { spray(t); petals(t); } };
}

// ---- realistic furniture kit: turned wooden legs, upholstered seats with tufting, carved frames, cloth, rugs, curtains, chandeliers
const WOOD = () => M(0xffffff, { map: woodGrain('#7a4a2a', [1, 1], 31) });
function turnedLeg(par, x, y, z, h, mat) { mesh(par, new THREE.CylinderGeometry(.035, .03, h * .45, 12), mat, x, y + h * .78, z); mesh(par, new THREE.SphereGeometry(.05, 12, 10), mat, x, y + h * .52, z); mesh(par, new THREE.CylinderGeometry(.03, .045, h * .35, 12), mat, x, y + h * .3, z); mesh(par, new THREE.SphereGeometry(.045, 10, 8), mat, x, y + .04, z); }
function armchair(par, x, z, ry, fab = 0xc8364a) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); occAdd({ obj: g, c: [x, .6, z], r: .9 }); const wd = WOOD(), cl = M(fab), gold = M(0xd8a838);
  [[-.38, -.32], [.38, -.32], [-.38, .32], [.38, .32]].forEach(([lx, lz]) => turnedLeg(g, lx, 0, lz, .42, wd));
  mesh(g, new THREE.BoxGeometry(.9, .1, .78), wd, 0, .44, 0, { ink: true }); const seat = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .58, 6, 12), cl); seat.rotation.z = Math.PI / 2; seat.scale.set(1, 1, 2.4); seat.position.set(0, .58, .02); seat.castShadow = true; g.add(seat);
  mesh(g, new THREE.BoxGeometry(.92, .95, .1), wd, 0, 1.0, -.38, { ink: true }); const back = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .3, 6, 12), cl); back.scale.set(1.25, 1.2, .35); back.position.set(0, 1.0, -.31); g.add(back);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) mesh(g, new THREE.SphereGeometry(.022, 8, 6), gold, -.18 + c * .18, .82 + r * .18, -.2, { cast: false });
  mesh(g, new THREE.TorusGeometry(.42, .04, 8, 24, Math.PI), wd, 0, 1.45, -.38, { ink: true }); [-1, 1].forEach(sd => { mesh(g, new THREE.BoxGeometry(.1, .1, .7), wd, sd * .44, .78, 0, { ink: true }); mesh(g, new THREE.TorusGeometry(.06, .025, 8, 14), wd, sd * .44, .82, .34, { ry: Math.PI / 2 }); mesh(g, new THREE.CylinderGeometry(.03, .03, .32, 10), wd, sd * .44, .62, .3); });
  return g; }
function clothTable(par, x, z, r = .7, cloth = 0xf8f2ec) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); occAdd({ obj: g, c: [x, .5, z], r }); const wd = WOOD();
  mesh(g, new THREE.CylinderGeometry(r, r, .05, 32), wd, 0, .76, 0, { ink: true }); turnedLeg(g, 0, 0, 0, .74, wd); [0, 1, 2].forEach(k => mesh(g, new THREE.BoxGeometry(.5, .05, .08), wd, Math.cos(k * 2.1) * .22, .05, Math.sin(k * 2.1) * .22, { ry: -k * 2.1 }));
  const skirt = new THREE.CylinderGeometry(r + .02, r + .1, .32, 40, 1, true); const pos = skirt.attributes.position; for (let i = 0; i < pos.count; i++) { if (pos.getY(i) < 0) { const a = Math.atan2(pos.getZ(i), pos.getX(i)), k = 1 + .06 * Math.sin(a * 12); pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); } }
  mesh(g, skirt, M(cloth, { side: THREE.DoubleSide }), 0, .63, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(r + .02, r + .02, .015, 40), M(cloth), 0, .79, 0); return g; }
function grapeBowl(par, x, y, z, r0) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); mesh(g, new THREE.SphereGeometry(.24, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0xf4f6fa, { side: THREE.DoubleSide }), 0, .2, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.08, .1, .06, 16), M(0xf4f6fa), 0, .02, 0);
  const gm = [M(0x6a2a7a), M(0x7a3a8a), M(0x5a1a6a)]; for (let c = 0; c < 2; c++) { for (let k = 0; k < 16; k++) { const yy = .32 - k * .012, rr = .02 + (k % 4) * .03; mesh(g, new THREE.SphereGeometry(.045, 10, 8), gm[k % 3], -.06 + c * .12 + Math.cos(k * 2.4) * rr, yy + (k % 4) * .03, Math.sin(k * 2.4) * rr, { cast: false }); } mesh(g, new THREE.CylinderGeometry(.008, .008, .1, 6), M(0x4a6a2a), -.06 + c * .12, .42, 0); }
  mesh(g, new THREE.SphereGeometry(.05, 12, 10), M(0xd8202a), .14, .3, .08, { cast: false }); return g; }
function rug(par, x, z, w, d, c1 = '#8a2a3a', c2 = '#e8c070') { const t = ctex(512, 512, (x2, W2, H2) => { x2.fillStyle = c1; x2.fillRect(0, 0, W2, H2); x2.strokeStyle = c2; x2.lineWidth = 18; x2.strokeRect(30, 30, W2 - 60, H2 - 60); x2.lineWidth = 6; x2.strokeRect(60, 60, W2 - 120, H2 - 120); x2.fillStyle = c2; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; x2.beginPath(); x2.ellipse(W2 / 2 + Math.cos(a) * 90, H2 / 2 + Math.sin(a) * 90, 40, 16, a, 0, 7); x2.fill(); } x2.beginPath(); x2.arc(W2 / 2, H2 / 2, 40, 0, 7); x2.fill(); }, null);
  mesh(par, new THREE.PlaneGeometry(w, d), M(0xffffff, { map: t }), x, .012, z, { rx: -Math.PI / 2, cast: false }); }
function windowWall(par, x, y, z, ry, w = 1.6, h = 2.2, curtain = 0xc8364a) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); const fr = M(0xf6f0e6);
  mesh(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xcfe8ff }), 0, 0, 0, { cast: false }); [[0, h / 2, w + .2, .14], [0, -h / 2, w + .2, .14], [-w / 2, 0, .14, h], [w / 2, 0, .14, h], [0, 0, .06, h], [0, h * .1, w, .06]].forEach(([fx, fy, fw, fh]) => mesh(g, new THREE.BoxGeometry(fw, fh, .1), fr, fx, fy, .03, { ink: true }));
  mesh(g, new THREE.CylinderGeometry(.03, .03, w + 1.2, 8), M(0xd8a838), 0, h / 2 + .25, .2, { rz: Math.PI / 2 }); [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) mesh(g, new THREE.CylinderGeometry(.11, .14, h + .3, 10, 1, true), M(curtain, { side: THREE.DoubleSide }), sd * (w / 2 + .25 - k * .12), -.05, .2 + (k % 2) * .05, { ink: true }); mesh(g, new THREE.TorusGeometry(.18, .03, 6, 14), M(0xd8a838), sd * (w / 2 + .1), -.2, .3, { rx: Math.PI / 2 }); }); return g; }
function chandelier(par, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const gold = M(0xd8a838); mesh(g, new THREE.CylinderGeometry(.015, .015, 1.2, 6), gold, 0, .6, 0); mesh(g, new THREE.TorusGeometry(.55, .03, 8, 28), gold, 0, 0, 0, { rx: Math.PI / 2 }); mesh(g, new THREE.SphereGeometry(.12, 12, 10), gold, 0, 0, 0);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mesh(g, new THREE.CylinderGeometry(.03, .03, .16, 8), M(0xfbf6ee), Math.cos(a) * .55, .1, Math.sin(a) * .55); mesh(g, new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), Math.cos(a) * .55, .22, Math.sin(a) * .55, { cast: false }); }
  const L = new THREE.PointLight(0xffe0b0, 10, 12, 1.6); L.position.set(x, y - .1, z); par.add(L); return g; }
function bookshelf(par, x, z, ry, w = 2.4, h = 3.2, r) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const wd = WOOD();
  mesh(g, new THREE.BoxGeometry(w, h, .08), wd, 0, h / 2, -.2, { ink: true }); [-1, 1].forEach(sd => mesh(g, new THREE.BoxGeometry(.08, h, .45), wd, sd * w / 2, h / 2, 0, { ink: true })); mesh(g, new THREE.BoxGeometry(w + .3, .14, .55), wd, 0, h + .07, 0, { ink: true });
  const bc = [0x8a2a2a, 0x2a4a7a, 0x3a6a3a, 0xc89a3a, 0x5a3a6a, 0xd8c8a8]; for (let k = 0; k < 4; k++) { const y = .1 + k * h / 4; mesh(g, new THREE.BoxGeometry(w, .05, .42), wd, 0, y, 0); let xx = -w / 2 + .1; while (xx < w / 2 - .15) { const bw = .06 + r() * .06, bh = .5 + r() * .25; if (r() < .12) { xx += .2; continue; } mesh(g, new THREE.BoxGeometry(bw, bh, .3), M(bc[Math.floor(r() * 6)]), xx + bw / 2, y + .03 + bh / 2, 0, { cast: false }); xx += bw + .01; } } return g; }
function interior(scene, o = {}) { mesh(scene, new THREE.PlaneGeometry(30, 30), M(0xffffff, { map: planks(o.floor || '#8a5a34', 6, [6, 6], 41) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const wp = ctex(256, 256, (x2, W2, H2) => { x2.fillStyle = o.wall || '#f2e2d2'; x2.fillRect(0, 0, W2, H2); x2.fillStyle = o.wall2 || '#e8d2c0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x2.beginPath(); x2.ellipse(i * 64 + 32 + (j % 2) * 32, j * 64 + 32, 10, 16, 0, 0, 7); x2.fill(); } }, null); wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(8, 3);
  const pan = M(0xffffff, { map: woodGrain('#6a3a22', [4, 1], 42) });
  [[0, -6, 0, 30], [-9, 1, Math.PI / 2, 14], [9, 1, -Math.PI / 2, 14]].forEach(([x, z, ry, w]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); mesh(g, new THREE.PlaneGeometry(w, 8), M(0xffffff, { map: wp }), 0, 4.6, 0, { cast: false }); mesh(g, new THREE.BoxGeometry(w, 1.2, .06), pan, 0, .6, .03, { cast: false }); mesh(g, new THREE.BoxGeometry(w, .1, .12), pan, 0, 1.22, .06, { cast: false }); mesh(g, new THREE.BoxGeometry(w, .16, .14), M(0xf6f0e6), 0, 8.4, .07, { cast: false }); }); }
function toyroomSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1e2a);
  lights(scene, { sky: 0xffeef0, ground: 0x6a4a5a, hemi: .7, sunCol: 0xfff0d8, sun: 1.1, sunP: [6, 10, 8], box: 14 }); interior(scene, { floor: '#7a4a2e', wall: '#f4dde6', wall2: '#ecc8d8' });
  const r = rnd(89); rug(scene, 0, -1, 5, 3.6, '#7a2a4a', '#f0c878');
  // Sugar's room in the Toy House: an upholstered armchair, a clothed table with her grapes, toy-laden shelves, a curtained window, a chandelier
  armchair(scene, -.4, -2.3, 0, 0xc8364a); clothTable(scene, 1.1, -1.7, .55); grapeBowl(scene, 1.1, .8, -1.7);
  const sh = bookshelf(scene, -3.6, -5.6, 0, 2.6, 3.2, r), sh2 = bookshelf(scene, 3.6, -5.6, 0, 2.6, 3.2, r); const bc = [0xf27aa8, 0x7ac8f0, 0xf2d24a, 0x8ac87a, 0xc8a8f0];
  [sh, sh2].forEach((g, gi) => { for (let k = 0; k < 4; k++) { const y = .15 + k * .8; for (let j = 0; j < 3; j++) { const c = M(bc[(j + k + gi) % 5]), x = -.8 + j * .8; mesh(g, new THREE.SphereGeometry(.16, 12, 10), c, x, y + .2, .05, { ink: true }); mesh(g, new THREE.SphereGeometry(.11, 10, 8), c, x, y + .43, .05, { ink: true }); } } });
  windowWall(scene, 0, 3.2, -5.95, 0, 1.8, 2.4, 0xc8364a); chandelier(scene, 0, 5.6, -1.5);
  [[-5, -2, .9, 0], [5.2, -1, .7, 1], [4.4, 1.5, .55, 2]].forEach(([x, z, s2, k]) => mesh(scene, new THREE.BoxGeometry(s2, s2, s2), M(bc[k]), x, s2 / 2, z, { ink: true, ry: k * .4 }));
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4f8, rim: 'rgba(255,210,235,.6)', rimDir: -1 };
}
// the palace room where Sugar tries to toy-ify Luffy and Law: marble floor, columns, tall curtained windows (the one Usopp's shot comes through), a chaise and side tables
function palaceRoomSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a2430);
  lights(scene, { sky: 0xfff4e8, ground: 0x6a5a5a, hemi: .75, sunCol: 0xfff0d0, sun: 1.3, sunP: [-6, 9, 6], box: 14 });
  interior(scene, { floor: '#c8b8a0', wall: '#efe6d6', wall2: '#e2d6c0' }); mesh(scene, new THREE.PlaneGeometry(30, 30), M(0xffffff, { map: checker('#e8e2d8', '#b8aca0', 8) }), 0, .005, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(97); rug(scene, 0, 0, 6, 4, '#2a3a6a', '#e8c070');
  [-4.5, -1.5, 1.5, 4.5].forEach(x => { mesh(scene, new THREE.CylinderGeometry(.32, .36, 7, 20), M(0xf6f0e6), x, 3.5, -5.4, { ink: true }); mesh(scene, new THREE.BoxGeometry(.9, .3, .9), M(0xf6f0e6), x, .15, -5.4, { ink: true }); mesh(scene, new THREE.BoxGeometry(.9, .3, .9), M(0xf6f0e6), x, 7.0, -5.4, { ink: true }); });
  [-3, 0, 3].forEach((x, k) => windowWall(scene, x, 3.2, -5.95, 0, 1.6, 3.0, 0x2a4a8a));
  armchair(scene, -3.2, -2.6, .4, 0x2a4a8a); armchair(scene, 3.2, -2.8, -.4, 0x2a4a8a); clothTable(scene, -2.2, -3.4, .45); clothTable(scene, 2.4, -3.6, .45); bookshelf(scene, -7.5, -3, Math.PI / 2, 2.6, 3.4, r); chandelier(scene, 0, 6, -1);
  scene.userData.occ = occReset(); return { scene, tint: 0xfff8f0, rim: 'rgba(255,230,200,.6)', rimDir: -1 };
}
// pure black for the Observation Haki vision: only the glowing silhouettes exist
function voidSet() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000); scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, .4)); return { scene, tint: 0xffffff, rim: 'rgba(0,0,0,0)', rimDir: 1 }; }
function plateauSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf0a878, 40, 220);
  skyDome(scene, [[0, '#3a2a6a'], [.45, '#a85a8a'], [.75, '#f2985a'], [1, '#ffd890']], { p: [-60, 12, -120], s: 70, col: 'rgba(255,200,140,1)', disc: 7, discCol: 0xffd090 });
  lights(scene, { sky: 0xffd0b0, ground: 0x5a3a4a, hemi: .8, sunCol: 0xffb070, sun: 1.7, sunP: [-30, 14, -20], box: 30 });
  const rockT = stones('#a8906a', 6, [8, 8], 91); mesh(scene, new THREE.CylinderGeometry(14, 18, 4, 18), M(0xffffff, { map: rockT }), 0, -2, -4, { ink: true });
  const r = rnd(93); for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = 6 + r() * 6; mesh(scene, new THREE.DodecahedronGeometry(.4 + r() * .9, 0), M(0x9a8460), Math.cos(a) * d, .2, Math.sin(a) * d - 4, { ink: true, rx: r(), ry: r() }); }
  // the city far below: rows of tiny lit houses, the colosseum, the palace and the Toy House across the bay
  const city = new THREE.Group(); city.position.set(0, -26, -80); scene.add(city); const hc = [0xf6efe2, 0xf2dcc0, 0xf8e8d4, 0xe8d0b0];
  for (let i = 0; i < 160; i++) { const x = (r() - .5) * 120, z = (r() - .5) * 70, h = 1.5 + r() * 4; mesh(city, new THREE.BoxGeometry(2.2, h, 2.2), M(hc[i % 4]), x, h / 2, z, { cast: false }); mesh(city, new THREE.ConeGeometry(1.8, 1.2, 4), M(0xc8603a), x, h + .6, z, { ry: Math.PI / 4, cast: false }); }
  mesh(city, new THREE.PlaneGeometry(260, 160), M(0xb8a48a), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(city, new THREE.CylinderGeometry(14, 15, 8, 40, 1, true), M(0xe8dcc8, { side: THREE.DoubleSide }), -20, 4, 10, { cast: false });
  const toy = new THREE.Group(); toy.position.set(30, 0, -10); city.add(toy); mesh(toy, new THREE.BoxGeometry(14, 10, 10), M(0xf2a8c8), 0, 5, 0, { cast: false }); mesh(toy, new THREE.ConeGeometry(9, 6, 4), M(0x7ac8f0), 0, 13, 0, { ry: Math.PI / 4, cast: false }); for (let k = 0; k < 6; k++) mesh(toy, new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), -5 + k * 2, 5, 5.05, { cast: false });
  kingsPlateau(city, -8, 15, .8);
  const lights2 = particles(scene, 200, [-60, 60, -26, -20, -110, -50], 0xffe0a0, .25, 95, { twinkle: true, add: true });
  clouds(scene, [[-60, 30, -160, 60], [50, 40, -180, 70]], '#ffd8b0', '#c86a7a'); godRays(scene, [-60, 14, -120], [0, 0, -10], 8, 0xffc080, .07, 96);
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e8, rim: 'rgba(255,190,140,.7)', rimDir: -1, update(t) { lights2(t); } };
}

// a stucco texture: soft blotches and hairline cracks, so walls read as plaster rather than flat colour
const stucco = (base, seed = 1, rep = [2, 2]) => tex(512, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const xx = r() * w, yy = r() * h, rr = 6 + r() * 40; x.fillStyle = r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(90,60,40,.05)'; x.beginPath(); x.arc(xx, yy, rr, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(80,60,40,.12)'; x.lineWidth = 1.5; for (let i = 0; i < 14; i++) { let xx = r() * w, yy = r() * h; x.beginPath(); x.moveTo(xx, yy); for (let k = 0; k < 6; k++) { xx += (r() - .5) * 40; yy += r() * 30; x.lineTo(xx, yy); } x.stroke(); } }, rep);
// palm tree with a curved segmented trunk and drooping fronds
function palmTree(par, x, z, hh, seed = 1) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const trunk = M(0xffffff, { map: woodGrain('#9a7a52', [1, 4], seed) }); let px = 0, py = 0;
  for (let k = 0; k < 10; k++) { const dx = Math.sin(k * .22) * .12; mesh(g, new THREE.CylinderGeometry(.15 - k * .006, .19 - k * .006, hh / 10 + .02, 12), trunk, px + dx, py + hh / 20, 0, { rz: -.08 }); mesh(g, new THREE.TorusGeometry(.17 - k * .006, .02, 6, 14), trunk, px + dx, py + .02, 0, { rx: Math.PI / 2 }); px += dx; py += hh / 10; }
  const lf = M(0x3a9a4a, { side: THREE.DoubleSide }), lf2 = M(0x2e7a3a, { side: THREE.DoubleSide });
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + r() * .3, fr = new THREE.Group(); fr.position.set(px, py, 0); fr.rotation.y = -a; g.add(fr); for (let j = 0; j < 8; j++) { const u = j / 8, L = new THREE.Mesh(new THREE.PlaneGeometry(.34 * (1 - u * .6), .38), j % 2 ? lf : lf2); L.position.set(.25 + u * 2.0, .25 - u * u * 1.4, 0); L.rotation.set(Math.PI / 2 - .3, 0, -.3 - u); L.castShadow = true; fr.add(L); } mesh(fr, new THREE.CylinderGeometry(.02, .03, 2.1, 6), lf2, 1.05, -.2, 0, { rz: Math.PI / 2 + .45 }); }
  for (let k = 0; k < 4; k++) mesh(g, new THREE.SphereGeometry(.12, 10, 8), M(0x6a4a2a), px + Math.cos(k * 1.6) * .18, py - .12, Math.sin(k * 1.6) * .18); return g; }
function hedge(par, x, z, w, h = .9, flowers = true, seed = 3) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const lv = [M(0x4a9a3a), M(0x3a8a32), M(0x5aaa4a)];
  for (let k = 0; k < Math.round(w * 5); k++) mesh(g, new THREE.SphereGeometry(.28 + r() * .15, 10, 8), lv[k % 3], -w / 2 + r() * w, h * (.4 + r() * .5), (r() - .5) * .5, { cast: true }); if (flowers) for (let k = 0; k < Math.round(w * 6); k++) mesh(g, new THREE.SphereGeometry(.05, 6, 5), M([0xf27aa8, 0xffffff, 0xe85a8a][k % 3]), -w / 2 + r() * w, h * (.5 + r() * .55), .2 + (r() - .5) * .3, { cast: false }); return g; }
// ===== the palace courtyard (King's Plateau): a broken turquoise pool, fallen rocks, a long white wall with arched windows, palms, flowering hedges, stone tiles
function palaceGardenSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe8f0f4, 30, 120);
  skyDome(scene, [[0, '#4a90d8'], [.55, '#9ad0f0'], [.85, '#e8f4f8'], [1, '#ffffff']], { p: [20, 40, -80], s: 50, col: 'rgba(255,250,235,1)', disc: 4, discCol: 0xfffaf0 });
  lights(scene, { sky: 0xf4f8ff, ground: 0x8a8a7a, hemi: .9, sunCol: 0xfff4e0, sun: 1.7, sunP: [12, 22, 14], box: 30 });
  mesh(scene, new THREE.PlaneGeometry(120, 120), M(0xffffff, { map: stones('#cfcfc8', 12, [14, 14], 101) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); const r = rnd(103);
  // the pool: a rounded rim with turquoise water, broken edges and rocks in it
  const pool = new THREE.Shape(); pool.absellipse(0, 0, 4.5, 2.4, 0, Math.PI * 2); const rimS = new THREE.Shape(); rimS.absellipse(0, 0, 5.0, 2.9, 0, Math.PI * 2); rimS.holes.push(pool);
  mesh(scene, new THREE.ExtrudeGeometry(rimS, { depth: .25, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, curveSegments: 48 }), M(0xf2f0ea), 0, 0, -4, { rx: -Math.PI / 2, ink: true });
  mesh(scene, new THREE.ShapeGeometry(pool, 48), new THREE.MeshLambertMaterial({ color: 0x4ad0d8 }), 0, .12, -4, { rx: -Math.PI / 2, cast: false });
  const rockM = [M(0xd8b860), M(0xc8a858), M(0xa8a8a8)]; [[-2.6, -3.8, 1.1], [2.8, -3.0, 1.6], [1.0, -5.2, .9], [-1.2, -5.0, .6], [3.9, -5.6, 1.3], [-4.4, -2.2, .8], [-3.2, -1.4, .5], [4.6, -1.0, .55]].forEach(([x, z, s2], k) => mesh(scene, new THREE.DodecahedronGeometry(s2, 1), rockM[k % 3], x, s2 * .55, z, { ink: true, rx: r() * 3, ry: r() * 3, s: [1.3, .8, 1] }));
  for (let k = 0; k < 18; k++) mesh(scene, new THREE.DodecahedronGeometry(.08 + r() * .12, 0), rockM[2], (r() - .5) * 10, .05, -1 + (r() - .5) * 4, { rx: r() * 3, cast: false });
  // white wall with arched windows, palms and hedges in front of it
  const wall = new THREE.Group(); wall.position.set(0, 0, -11); scene.add(wall); mesh(wall, new THREE.BoxGeometry(40, 5.5, .8), M(0xffffff, { map: stucco('#e8ecf0', 7, [8, 1]) }), 0, 2.75, 0, { ink: true }); mesh(wall, new THREE.BoxGeometry(40.4, .3, 1.0), M(0xf8f8f8), 0, 5.6, 0, { ink: true });
  for (let k = -7; k <= 7; k++) { const aw = new THREE.Shape(); aw.moveTo(-.35, 0); aw.lineTo(-.35, .9); aw.absarc(0, .9, .35, Math.PI, 0, true); aw.lineTo(.35, 0); aw.closePath(); mesh(wall, new THREE.ShapeGeometry(aw, 16), M(0x6a7a90), k * 2.6, 3.3, .41, { cast: false }); mesh(wall, new THREE.BoxGeometry(.06, 1.2, .04), M(0xffffff), k * 2.6, 3.8, .43, { cast: false }); mesh(wall, new THREE.BoxGeometry(.7, .06, .04), M(0xffffff), k * 2.6, 3.95, .43, { cast: false }); mesh(wall, new THREE.BoxGeometry(.9, .1, .2), M(0xf8f8f8), k * 2.6, 3.25, .45); }
  [[-7, -9.5, 6.5], [-3, -10, 7.5], [4, -9.8, 7], [8, -9.4, 6], [12, -10, 7]].forEach(([x, z, hh], k) => palmTree(scene, x, z, hh, 110 + k));
  [[-8, -8.8, 6], [0, -9, 8], [8, -8.8, 6]].forEach(([x, z, w], k) => hedge(scene, x, z, w, 1.0, true, 120 + k));
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf6, rim: 'rgba(255,245,230,.7)', rimDir: 1 };
}
// ===== outside the Toy House: the pink toy-box building with its blue roof, toy decorations, Sugar's garden chair and fruit basket
function toyHouseSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf4e6f0, 30, 120);
  skyDome(scene, [[0, '#5a9ae0'], [.55, '#a8d4f2'], [.85, '#f6e6ee'], [1, '#fff6fa']], { p: [-20, 40, -80], s: 50, col: 'rgba(255,245,235,1)', disc: 4, discCol: 0xfff6f0 });
  lights(scene, { sky: 0xfff4f8, ground: 0x8a7a8a, hemi: .9, sunCol: 0xfff0dc, sun: 1.6, sunP: [-12, 22, 12], box: 30 });
  mesh(scene, new THREE.PlaneGeometry(120, 120), M(0xffffff, { map: stones('#d8c8d0', 12, [14, 14], 131) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); const r = rnd(133);
  const th = new THREE.Group(); th.position.set(0, 0, -10); scene.add(th); occAdd({ obj: th, c: [0, 6, -10], r: 8 });
  mesh(th, new THREE.BoxGeometry(18, 12, 8), M(0xffffff, { map: stucco('#f2b8d0', 9, [4, 3]) }), 0, 6, 0, { ink: true }); const roofG = new THREE.CylinderGeometry(0, 12, 6, 4, 1); roofG.rotateY(Math.PI / 4); roofG.scale(1, 1, .5); mesh(th, roofG, M(0xffffff, { map: checker('#4a8ad8', '#8ac0f0', 8) }), 0, 15, 0, { ink: true });
  for (let k = 0; k < 6; k++) for (let row = 0; row < 3; row++) windowAt(th, -7 + k * 2.8, 2.5 + row * 3.2, 4.03, 0, r, { shutters: 1 + (k + row) % 4, flowers: row ? 1 + (k % 4) : 0 }).scale.setScalar(1.5);
  const dr = new THREE.Group(); dr.position.set(0, 0, 4.03); th.add(dr); dr.scale.setScalar(2.2); const K = bkit(); mesh(dr, K.door, M(0x7ac8f0), 0, .7, 0, { ink: true }); mesh(dr, K.arch, M(0x7ac8f0), 0, 1.35, 0, { rx: Math.PI / 2, rz: Math.PI, ink: true }); mesh(dr, K.step, K.mWhite, 0, .06, .2);
  // giant toy blocks and a rocking horse as decorations; lampposts; hedges
  const bc = [0xf27aa8, 0x7ac8f0, 0xf2d24a, 0x8ac87a]; [[-6, -4.5, 1.4], [-4.6, -4.8, 1.0], [6.2, -4.2, 1.2], [5.0, -5.0, .8]].forEach(([x, z, s2], k) => mesh(scene, new THREE.BoxGeometry(s2, s2, s2), M(bc[k]), x, s2 / 2, z, { ink: true, ry: k * .3 }));
  [[-3.5, 1.5], [3.5, 1.5]].forEach(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.06, .08, 3.2, 10), M(0x2a2a30), x, 1.6, z, { ink: true }); mesh(scene, new THREE.SphereGeometry(.22, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), x, 3.3, z); });
  hedge(scene, -6, -6, 5, .9, true, 141); hedge(scene, 6, -6, 5, .9, true, 142);
  // Sugar's spot: an upholstered garden chair, a little table, the fruit basket of grapes
  armchair(scene, -.4, -2.3, 0, 0xc8364a); clothTable(scene, 1.1, -1.7, .5); grapeBowl(scene, 1.1, .8, -1.7);
  scene.userData.occ = occReset(); return { scene, tint: 0xfff6fa, rim: 'rgba(255,225,240,.7)', rimDir: -1 };
}

// ===== the Officer's Tower (underground, under the Toy House): a crimson drum with gold stars and crescent moons, arched windows, red pipes rising into the cavern roof
function starMoonTex(base) { return tex(1024, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 300; i++) { x.beginPath(); x.arc((i * 97) % w, (i * 53) % h, 4 + i % 9, 0, 7); x.fill(); } x.fillStyle = '#e8b83a';
  for (let k = 0; k < 8; k++) { const cx = (k + .5) * w / 8, cy = h * (k % 2 ? .35 : .6); if (k % 2) { x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fill(); x.fillStyle = base; x.beginPath(); x.arc(cx + 14, cy - 8, 30, 0, 7); x.fill(); x.fillStyle = '#e8b83a'; } else { x.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 - Math.PI / 2, rr = j % 2 ? 14 : 36; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); } } }, [3, 1]); }
function officerRoomSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a0e12);
  lights(scene, { sky: 0xffe0d0, ground: 0x4a2a2a, hemi: .6, sunCol: 0xffe6c8, sun: 1.0, sunP: [5, 9, 7], box: 12 });
  mesh(scene, new THREE.CylinderGeometry(9, 9, .1, 64), M(0xffffff, { map: planks('#6a3a22', 8, [5, 5], 151) }), 0, 0, 0, { cast: false });
  mesh(scene, new THREE.CylinderGeometry(8, 8, 9, 64, 1, true), M(0xffffff, { map: starMoonTex('#a8202c'), side: THREE.BackSide }), 0, 4.5, 0, { cast: false });
  mesh(scene, new THREE.CylinderGeometry(8.05, 8.05, 1.1, 64, 1, true), M(0xffffff, { map: woodGrain('#4a2618', [8, 1], 152), side: THREE.BackSide }), 0, .55, 0, { cast: false });
  for (let k = 0; k < 7; k++) { const a = Math.PI * (1.15 + k * .1); const aw = new THREE.Shape(); aw.moveTo(-.4, 0); aw.lineTo(-.4, 1.1); aw.absarc(0, 1.1, .4, Math.PI, 0, true); aw.lineTo(.4, 0); aw.closePath(); mesh(scene, new THREE.ShapeGeometry(aw, 16), new THREE.MeshBasicMaterial({ color: 0x3a3a5a }), Math.cos(a) * 7.95, 3.4, Math.sin(a) * 7.95, { ry: -a - Math.PI / 2, cast: false }); }
  for (let k = 0; k < 6; k++) { const a = Math.PI * (1.2 + k * .12); mesh(scene, new THREE.CylinderGeometry(.16, .16, 6, 12), M(0xb82a2a), Math.cos(a) * 7.3, 6, Math.sin(a) * 7.3, { ink: true }); mesh(scene, new THREE.TorusGeometry(.2, .05, 8, 16), M(0x6a1a1a), Math.cos(a) * 7.3, 3.2, Math.sin(a) * 7.3, { rx: Math.PI / 2 }); }
  const r = rnd(153); rug(scene, 0, -1, 5, 3.6, '#6a1a2a', '#e8c070'); armchair(scene, -.4, -2.3, 0, 0xc8364a); clothTable(scene, 1.1, -1.7, .5); grapeBowl(scene, 1.1, .8, -1.7);
  const dd = new THREE.Group(); dd.position.set(-2.2, 0, -2.4); scene.add(dd); clothTable(dd, 0, 0, .45, 0xe8d8c8); mesh(dd, new THREE.SphereGeometry(.2, 16, 12), M(0xf2d8a8), 0, .95, 0, { s: [1.2, .7, 1], ink: true }); mesh(dd, new THREE.SphereGeometry(.16, 16, 12), M(0x8a3a6a), -.05, 1.08, 0, { ink: true }); mesh(dd, new THREE.TorusGeometry(.12, .025, 8, 16), M(0x2a2a2a), .18, 1.0, 0);
  bookshelf(scene, 3.8, -5.6, -.5, 2.4, 3.2, r); chandelier(scene, 0, 6.2, -1.5);
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0f0, rim: 'rgba(255,200,170,.6)', rimDir: -1 };
}
function underportSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e0a14); scene.fog = new THREE.Fog(0x1a1424, 20, 80);
  lights(scene, { sky: 0xe0d4ff, ground: 0x4a3a3a, hemi: 1.0, sunCol: 0xffd8a8, sun: 1.5, sunP: [10, 18, 14], box: 30 });
  mesh(scene, new THREE.PlaneGeometry(120, 120), M(0xffffff, { map: stones('#5a5060', 10, [12, 12], 161) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const t = new THREE.Group(); t.position.set(0, 0, -10); scene.add(t); occAdd({ obj: t, c: [0, 5, -10], r: 8 }); mesh(t, new THREE.CylinderGeometry(7, 7.6, 10, 64), M(0xffffff, { map: starMoonTex('#b0202c') }), 0, 5, 0, { ink: true });
  mesh(t, new THREE.CylinderGeometry(7.3, 7.3, .4, 64), M(0x8a1a22), 0, 10.1, 0); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; mesh(t, new THREE.CylinderGeometry(.2, .2, 18, 12), M(0xb82a2a), Math.cos(a) * 4.5, 19, Math.sin(a) * 4.5, { rz: Math.cos(a) * .25, rx: -Math.sin(a) * .25, ink: true }); }
  for (let k = 0; k < 9; k++) { const a = Math.PI * (.25 + k * .06) ; const aw = new THREE.Shape(); aw.moveTo(-.35, 0); aw.lineTo(-.35, .8); aw.absarc(0, .8, .35, Math.PI, 0, true); aw.lineTo(.35, 0); aw.closePath(); mesh(t, new THREE.ShapeGeometry(aw, 16), new THREE.MeshBasicMaterial({ color: 0xffd890 }), Math.cos(a) * 7.42, 2.2, Math.sin(a) * 7.42, { ry: Math.PI / 2 - a, cast: false }); }
  const r = rnd(163); for (let i = 0; i < 16; i++) crate(scene, (r() - .5) * 18, 2 + r() * 6, .7 + r() * .5, r());
  [-1, 1].forEach(sd => { mesh(scene, new THREE.BoxGeometry(.12, .1, 40), M(0x6a6a70), sd * .7 - 6, .05, 0); }); for (let k = 0; k < 30; k++) mesh(scene, new THREE.BoxGeometry(1.8, .08, .25), M(0x5a3a22), -6, .03, -18 + k * 1.3);
  for (let k = 0; k < 6; k++) { const sh = new THREE.Group(); sh.position.set(-18 + k * 7, 14 + (k % 2) * 2, -20); scene.add(sh); mesh(sh, new THREE.CylinderGeometry(1.2, .6, 5, 12, 1, false, 0, Math.PI), M(0x5a3a2a, { side: THREE.DoubleSide }), 0, 0, 0, { rz: Math.PI / 2 }); mesh(sh, new THREE.PlaneGeometry(2.4, 3), M(0xe8e0d0, { side: THREE.DoubleSide }), 0, 2.2, 0, { cast: false }); }
  lanternString(scene, [-12, 6, 4], [12, 6, 2], 14, 0xffc070); [[-4, 4, 4], [4, 4, 3], [0, 5, 6]].forEach(([x, y, z]) => { const L = new THREE.PointLight(0xffc890, 14, 16, 1.4); L.position.set(x, y, z); scene.add(L); }); const dust = particles(scene, 160, [-15, 15, .5, 12, -20, 8], 0xffd8a0, .06, 165, { hover: true, add: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e8, rim: 'rgba(255,190,140,.6)', rimDir: 1, update(tt) { dust(tt); } };
}
// ===== Dressrosa landmarks, modelled on the anime aerial: the lobed lavender King's Plateau with the walled palace garden on top, the arched aqueduct, the colosseum and a hazy pastel town
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lobe = a => 1 + .055 * Math.cos(a * 10);
const grassTex = (seed, rep) => tex(512, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = '#6ab84a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = ['rgba(140,210,90,.35)', 'rgba(60,140,50,.3)', 'rgba(180,230,120,.25)'][i % 3]; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 16, 0, 7); x.fill(); } }, rep);
const holeWall = rep => tex(256, 64, (x, w, h) => { x.fillStyle = '#eeecf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d2cfdc'; x.fillRect(0, 0, w, 6); for (let i = 0; i < 8; i++) { x.fillStyle = '#5a5668'; x.fillRect(12 + i * 32, 26, 7, 9); } x.fillStyle = 'rgba(80,70,110,.12)'; x.fillRect(0, h - 12, w, 12); }, rep);
function hipRoof(par, x, y, z, w, d, hh, mat) { const c = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); c.rotateY(Math.PI / 4); mesh(par, c, mat, x, y + hh / 2, z, { s: [w * 1.08, hh, d * 1.08], ink: true }); }
export function kingsPlateau(par, x, z, s = 1, seed = 600) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); const r = rnd(seed);
  const R = 15, H = 40, geo = new THREE.CylinderGeometry(R, R, H, 240, 48, true), p = geo.attributes.position, prof = u => .9 + .38 * Math.pow(1 - u, 4) + .13 * smooth(.62, .9, u) - .04 * smooth(.97, 1, u);
  for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), u = (vy + H / 2) / H, a = Math.atan2(vz, vx), rr = R * lobe(a) * prof(u); p.setXYZ(i, Math.cos(a) * rr, vy + H / 2, Math.sin(a) * rr); }
  geo.computeVertexNormals(); mesh(g, geo, M(0xffffff, { map: stones('#b4b0d8', 7, [34, 9], seed + 1) }), 0, 0, 0, { ink: 1.008 });
  // arched openings on every lobe, in two rings below the crown
  const ar = new THREE.Shape(); ar.moveTo(-.55, 0); ar.lineTo(-.55, .9); ar.absarc(0, .9, .55, Math.PI, 0, true); ar.lineTo(.55, 0); const arG = new THREE.ShapeGeometry(ar, 12), arM = M(0x4a4468), arF = M(0xe0dcf0);
  [.58, .8].forEach((u, j) => { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + j * .31, rr = R * lobe(a) * prof(u) + .06, ry = Math.PI / 2 - a; mesh(g, arG, arF, Math.cos(a) * (rr - .02), u * H - .12, Math.sin(a) * (rr - .02), { ry, s: 1.25, cast: false }); mesh(g, arG, arM, Math.cos(a) * rr, u * H, Math.sin(a) * rr, { ry, cast: false }); } });
  // the wavy parapet and the garden on top
  const rimPts = [], topSh = new THREE.Shape(); for (let k = 0; k <= 240; k++) { const a = k / 240 * Math.PI * 2, rr = R * lobe(a) * prof(1); rimPts.push(new THREE.Vector3(Math.cos(a) * rr * .97, H + .3, Math.sin(a) * rr * .97)); const px = Math.cos(a) * rr * .98, pz = Math.sin(a) * rr * .98; k ? topSh.lineTo(px, -pz) : topSh.moveTo(px, -pz); }
  mesh(g, new THREE.ShapeGeometry(topSh, 4), M(0xffffff, { map: grassTex(seed + 2, [3, 3]) }), 0, H, 0, { rx: -Math.PI / 2, cast: false });
  mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 300, .5, 10, true), M(0xdcd8f0), 0, 0, 0, { ink: true });
  const pave = M(0xd8d6e0); [[0, -10.5, 2.2, 6], [0, 10.5, 2.2, 6], [-10.5, 0, 6, 2.2], [10.5, 0, 6, 2.2]].forEach(([px, pz, w, d]) => mesh(g, new THREE.BoxGeometry(w, .08, d), pave, px, H + .04, pz, { cast: false }));
  const ventM = M(0xd6d4e0), ventT = M(0x5a5868); for (let k = 0; k < 16; k++) { const a = r() * Math.PI * 2, d = 9.5 + r() * 3; const vx = Math.cos(a) * d, vz = Math.sin(a) * d; if (Math.abs(vx) < 8.5 && Math.abs(vz) < 8.5) continue; mesh(g, new THREE.CylinderGeometry(.75, .75, 1.1, 24), ventM, vx, H + .55, vz, { ink: true }); mesh(g, new THREE.CircleGeometry(.6, 24), ventT, vx, H + 1.11, vz, { rx: -Math.PI / 2, cast: false }); }
  const bush = [0x3a9a3a, 0x4aaa4a, 0x5ab85a, 0x2a8a3a].map(c => M(c)), bG = new THREE.IcosahedronGeometry(1, 1); for (let k = 0; k < 70; k++) { const a = r() * Math.PI * 2, d = 8.5 + r() * 4.5, bx = Math.cos(a) * d, bz = Math.sin(a) * d; if (Math.abs(bx) < 8.2 && Math.abs(bz) < 8.2) continue; mesh(g, bG, bush[k % 4], bx, H + .4, bz, { s: [.6 + r() * .9, .5 + r() * .6, .6 + r() * .9], cast: false }); }
  // the walled square with round corner turrets
  const wallM = M(0xffffff, { map: holeWall([4, 1]) }), wS = 7.2; [[0, -wS, 0], [0, wS, 0], [-wS, 0, 1], [wS, 0, 1]].forEach(([wx, wz, rot]) => mesh(g, new THREE.BoxGeometry(wS * 2, 2.4, .7), wallM, wx, H + 1.2, wz, { ry: rot * Math.PI / 2, ink: true }));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { mesh(g, new THREE.CylinderGeometry(1, 1, 3.0, 24), M(0xf2f0f6), sx * wS, H + 1.5, sz * wS, { ink: true }); mesh(g, new THREE.CylinderGeometry(1.1, 1.1, .25, 24), M(0xdcd8e8), sx * wS, H + 3.05, sz * wS); });
  mesh(g, new THREE.BoxGeometry(wS * 2 - .8, .1, wS * 2 - .8), M(0xffffff, { map: grassTex(seed + 3, [2, 2]) }), 0, H + .06, 0, { cast: false });
  // the palace: cream walls under terracotta hip roofs, two slim towers with red pyramid caps, the pool and palms in the courtyard
  const cream = M(0xffffff, { map: stucco('#f2e4c4', seed + 4, [3, 1]) }), roof = M(0xffffff, { map: roofTiles('#c8583a', [3, 2], seed + 5) });
  [[-1.2, -3.6, 9, 3.2, 3.4], [3.2, -.4, 3.2, 3.2, 8], [-4.6, -.8, 2.6, 2.6, 3.4]].forEach(([bx, bz, w, hh, d]) => { mesh(g, new THREE.BoxGeometry(w, hh, d), cream, bx, H + hh / 2, bz, { ink: true }); hipRoof(g, bx, H + hh, bz, w, d, 1.5, roof); });
  [[-4.4, -5.2], [.8, -5.4]].forEach(([tx, tz]) => { mesh(g, new THREE.CylinderGeometry(.7, .75, 7.5, 20), cream, tx, H + 3.75, tz, { ink: true }); mesh(g, new THREE.ConeGeometry(1.0, 2.4, 4), roof, tx, H + 8.7, tz, { ry: Math.PI / 4, ink: true }); });
  mesh(g, new THREE.CircleGeometry(1.8, 32), new THREE.MeshBasicMaterial({ color: 0x5ac8e8 }), -.6, H + .14, 2.8, { rx: -Math.PI / 2, s: [1.4, 1, 1], cast: false });
  for (let k = 0; k < 10; k++) mesh(g, bG, bush[k % 4], -5 + r() * 10, H + .6, 1 + r() * 5, { s: [.5 + r() * .5, .7 + r() * .6, .5 + r() * .5], cast: false });
  return g; }
export function aqueduct(par, x, z, len, hh, ry = 0, seed = 610) { const sh = new THREE.Shape(); sh.moveTo(-len / 2, 0); sh.lineTo(len / 2, 0); sh.lineTo(len / 2, hh); sh.lineTo(-len / 2, hh); sh.closePath(); const n = Math.floor(len / 12), aw = 7.4;
  for (let k = 0; k < n; k++) { const cx = -len / 2 + (k + .5) * len / n, ho = new THREE.Path(); ho.moveTo(cx - aw / 2, 0); ho.lineTo(cx + aw / 2, 0); ho.lineTo(cx + aw / 2, hh * .62); ho.absarc(cx, hh * .62, aw / 2, 0, Math.PI, false); ho.lineTo(cx - aw / 2, 0); sh.holes.push(ho);
    const w2 = new THREE.Path(); w2.moveTo(cx - .8, hh * .84); w2.lineTo(cx + .8, hh * .84); w2.lineTo(cx + .8, hh * .9); w2.absarc(cx, hh * .9, .8, 0, Math.PI, false); w2.lineTo(cx - .8, hh * .84); sh.holes.push(w2); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, -2); const t = stones('#dcc49c', 5, [1, 1], seed); t.repeat.set(1 / 7, 1 / 7);
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); mesh(g, geo, M(0xffffff, { map: t }), 0, 0, 0, { ink: 1.004 }); mesh(g, new THREE.BoxGeometry(len, .8, 4.8), M(0xe8d4b0), 0, hh + .4, 0, { ink: true }); return g; }
const arenaTex = rep => tex(512, 256, (x, w, h) => { x.fillStyle = '#dcc49a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) { const y0 = 20 + j * 78; x.fillStyle = '#c8ae84'; x.fillRect(0, y0 + 64, w, 8); for (let i = 0; i < 8; i++) { const cx = 32 + i * 64; x.fillStyle = '#4a3a2a'; x.beginPath(); x.moveTo(cx - 18, y0 + 62); x.lineTo(cx - 18, y0 + 22); x.arc(cx, y0 + 22, 18, Math.PI, 0); x.lineTo(cx + 18, y0 + 62); x.fill(); x.fillStyle = '#e8d4b0'; x.fillRect(cx + 26, y0, 10, 64); } } }, rep);
export function colosseum(par, x, z, R = 14, hh = 10) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g);
  mesh(g, new THREE.CylinderGeometry(R, R * 1.02, hh, 72, 1, true), M(0xffffff, { map: arenaTex([10, 1]), side: THREE.DoubleSide }), 0, hh / 2, 0, { ink: 1.006 }); mesh(g, new THREE.TorusGeometry(R, .45, 8, 72), M(0xe8d4b0), 0, hh, 0, { rx: Math.PI / 2 });
  const seat = tex(64, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#b89a72' : '#d4ba90'; c.fillRect(0, i * 16, w, 16); } }, [24, 1]); mesh(g, new THREE.CylinderGeometry(R * .97, R * .45, hh * .9, 72, 1, true), M(0xffffff, { map: seat, side: THREE.DoubleSide }), 0, hh * .5, 0, { cast: false });
  mesh(g, new THREE.CircleGeometry(R * .45, 48), M(0xd8bc88), 0, .1, 0, { rx: -Math.PI / 2, cast: false }); return g; }
// the town far below: a pastel quilt of plaster houses under tile roofs, parks and trees, kept as instanced meshes so a whole city is cheap
const quilt = seed => tex(1024, 1024, (x, w, h) => { const r = rnd(seed); x.fillStyle = '#d6ccae'; x.fillRect(0, 0, w, h); const cs = ['rgba(150,200,110,.55)', 'rgba(180,220,140,.5)', 'rgba(232,196,206,.45)', 'rgba(220,206,170,.5)', 'rgba(190,206,226,.35)'];
  for (let i = 0; i < 380; i++) { x.fillStyle = cs[i % 5]; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 60, 8 + r() * 40, r() * 3, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(245,240,228,.8)'; for (let i = 0; i < 40; i++) { x.lineWidth = 2 + r() * 4; x.beginPath(); const y0 = r() * h; x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + (r() - .5) * 200, w * .6, y0 + (r() - .5) * 200, w, y0 + (r() - .5) * 120); x.stroke(); x.beginPath(); const x0 = r() * w; x.moveTo(x0, 0); x.lineTo(x0 + (r() - .5) * 200, h); x.stroke(); } }, null);
const facade = () => tex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const cx = 22 + i * 56, cy = 26 + j * 54; x.fillStyle = '#b0a8a0'; x.fillRect(cx - 4, cy - 4, 34, 36); x.fillStyle = '#3a4a60'; x.fillRect(cx, cy, 26, 28); x.fillStyle = '#8ab8a0'; x.fillRect(cx - 12, cy, 9, 28); x.fillRect(cx + 29, cy, 9, 28); } x.fillStyle = 'rgba(120,90,60,.15)'; x.fillRect(0, h - 10, w, 10); }, null);
export function townBelow(par, o = {}) { const r = rnd(o.seed || 620), W = o.w || 520, D = o.d || 520, cx = o.cx || 0, cz = o.cz || 0, avoid = o.avoid || [];
  mesh(par, new THREE.PlaneGeometry(W * 1.6, D * 1.6), M(0xffffff, { map: quilt((o.seed || 620) + 1) }), cx, 0, cz, { rx: -Math.PI / 2, cast: false });
  const hs = [], rf = [], tr = [], pal = [0xf6efe2, 0xf2dcc0, 0xf8e8d4, 0xe8d0b0, 0xf4dce6, 0xe2ecf2, 0xf2e6b8], rc = [0xc8583a, 0xd06a48, 0xb84a32, 0x4a7ad8, 0xe88aa0, 0xd8783a];
  for (let i = 0; i < (o.n || 1400); i++) { const x = cx + (r() - .5) * W, z = cz + (r() - .5) * D; if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
    if (r() < .28) { const s = 1.2 + r() * 1.8; tr.push([x, s * .7, z, r() * 3, 0, [s, s * .9, s], 0, [0x5aa84a, 0x4a9a3a, 0x6ab85a, 0x3a8a3a][i % 4]]); continue; }
    const w = 3 + r() * 3, d = 3 + r() * 3, hh = 3 + r() * 5 * (r() < .2 ? 2 : 1), ry = Math.round(r() * 4) * Math.PI / 2 + (r() - .5) * .3; hs.push([x, hh / 2, z, ry, 0, [w, hh, d], 0, pal[i % pal.length]]); rf.push([x, hh + .9, z, ry, 0, [w, 1.8, d], 0, rc[(i * 7) % rc.length]]); }
  const box = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(Math.SQRT1_2 * 1.08, 1, 4, 1); cone.rotateY(Math.PI / 4);
  inst(par, box, M(0xffffff, { map: facade() }), hs, { cast: false }); inst(par, cone, M(0xffffff, { map: roofTiles('#ffffff', [1, 1], 621) }), rf, { cast: false }); inst(par, new THREE.IcosahedronGeometry(1, 1), M(0xffffff), tr, { cast: false }); }
// the Kuro Kabuto grown huge and propped on the plateau's edge: horned black fork, wrapped tips, thick bands to a leather pouch holding the green shot
function bigKabuto(scene, base) { const g = new THREE.Group(); g.position.set(...base); scene.add(g); const blk = M(0x1c1a20), wrap = M(0x8a5a32), gold = M(0xd8a838), band = M(0x6a4a2a);
  mesh(g, new THREE.CylinderGeometry(.13, .17, 1.3, 16), blk, 0, .65, 0, { ink: true }); [.3, .8].forEach(y => mesh(g, new THREE.TorusGeometry(.16, .04, 8, 20), gold, 0, y, 0, { rx: Math.PI / 2 }));
  const tips = []; [-1, 1].forEach(sd => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(sd * .7, 1.45, 0), new THREE.Vector3(sd * 1.05, 2.1, 0), new THREE.Vector3(sd * .95, 2.75, 0)]); mesh(g, new THREE.TubeGeometry(c, 40, .12, 12), blk, 0, 0, 0, { ink: true });
    mesh(g, new THREE.ConeGeometry(.12, .45, 12), blk, sd * .87, 2.95, 0, { rz: sd * .35, ink: true }); for (let k = 0; k < 5; k++) mesh(g, new THREE.TorusGeometry(.14, .045, 8, 16), wrap, sd * (1.03 - k * .012), 2.25 + k * .09, 0, { rx: Math.PI / 2 + .1 }); mesh(g, new THREE.ConeGeometry(.07, .3, 10), blk, sd * 1.12, 1.8, 0, { rz: -sd * 1.2 }); tips.push(new THREE.Vector3(base[0] + sd * 1.0, base[1] + 2.4, base[2])); });
  const seg = new THREE.CylinderGeometry(1, 1, 1, 10), bands = [0, 1].map(() => mesh(scene, seg, band, 0, 0, 0, { cast: false })), pouch = mesh(scene, new THREE.SphereGeometry(.34, 18, 12), wrap, 0, 0, 0, { s: [1.1, .9, .45] });
  const ballT = tex(256, 256, (x, w, h) => { x.fillStyle = '#4aa83a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8f4d8'; x.lineWidth = 7; for (let j = 0; j < 5; j++) { x.beginPath(); for (let i = 0; i <= 64; i++) { const xx = i / 64 * w, yy = 26 + j * 50 + Math.sin(i / 64 * Math.PI * 6) * 12; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } }, null);
  const ball = mesh(scene, new THREE.SphereGeometry(.3, 24, 18), M(0xffffff, { map: ballT }), 0, 0, 0, { ink: true }), ghosts = [0, 1, 2, 3].map(k => { const m = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0xb8ff90, transparent: true, opacity: .35 - k * .07 })); scene.add(m); return m; });
  const all = [g, ...bands, pouch, ball, ...ghosts], setSeg = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(.055, d.length(), .055); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const ev = (v, t, dflt) => { if (v == null) return dflt; if (typeof v === 'number') return v; const k = v.k; if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), e = u * u * (3 - 2 * u); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * e; } return k[k.length - 1][1]; };
  return (sh, lt) => { const ro = sh.o.rig; all.forEach(m => m.visible = !!ro); if (!ro) return; const pull = ev(ro.pull, lt, 0), fly = ev(ro.fly, lt, -1), P = new THREE.Vector3(base[0], base[1] + 1.25, base[2] + .25 + pull * 1.35);
    tips.forEach((tp, i) => setSeg(bands[i], tp, P)); pouch.position.copy(P); pouch.position.z += .08;
    const to = new THREE.Vector3(...(ro.to || [base[0], base[1] + 4, base[2] - 120])), at = f => P.clone().lerp(to, Math.max(0, f)).add(new THREE.Vector3(0, Math.sin(Math.max(0, f) * Math.PI) * 3, 0));
    if (fly < 0) { ball.position.copy(P); ball.position.z -= .05; ghosts.forEach(m => m.visible = false); } else { ball.position.copy(at(fly)); ghosts.forEach((m, k) => { m.position.copy(at(fly - (k + 1) * .012)); m.visible = fly > .01; }); } }; }
// ===== the old King's Plateau by day: yellow boulders, the Birdcage strings overhead, the town and the colosseum below, the new palace on Flower Hill far off
function oldPlateauSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8e8f4, 60, 260);
  skyDome(scene, [[0, '#3a82d0'], [.55, '#8ac4ee'], [.85, '#dcecf6'], [1, '#ffffff']], { p: [30, 40, -100], s: 60, col: 'rgba(255,250,235,1)', disc: 4, discCol: 0xfffaf0 });
  lights(scene, { sky: 0xf0f6ff, ground: 0x8a7a5a, hemi: .9, sunCol: 0xfff2dc, sun: 1.8, sunP: [16, 26, 12], box: 30 });
  const rk = [M(0xd8b860), M(0xc8a450), M(0xe0c878)], r = rnd(171); mesh(scene, new THREE.CylinderGeometry(8, 14, 40, 24), M(0xffffff, { map: stones('#c8a860', 5, [6, 3], 172) }), 0, -20, 0, { ink: true });
  for (let i = 0; i < 12; i++) { const a = Math.PI * (.15 + 1.7 * r()), d = 5 + r() * 2.5, sz = .8 + r() * 1.6; if (Math.sin(a) < -.5) continue; mesh(scene, new THREE.DodecahedronGeometry(sz, 1), rk[i % 3], Math.cos(a) * d, sz * .4, Math.sin(a) * d, { ink: true, s: [1.3, .9, 1.1], rx: r(), ry: r() }); }
  // the ledge Usopp props the Kabuto on, the town 30 m below, the King's Plateau across the city with the colosseum at its foot and the aqueduct behind
  mesh(scene, new THREE.DodecahedronGeometry(1.2, 1), rk[0], 0, -.35, -6.6, { ink: true, s: [1.9, .45, 1.0] });
  const city = new THREE.Group(); city.position.set(0, -30, -90); scene.add(city);
  townBelow(city, { w: 520, d: 520, cz: 40, avoid: [[-35, -30, 22], [-8, -6, 17], [0, 90, 22]] }); kingsPlateau(city, -35, -30, .9); colosseum(city, -8, -6, 14, 10); aqueduct(city, -30, -62, 260, 30, .25);
  // the Birdcage: strings fanning down over the island from a point high above
  const bc = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }); for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, top = new THREE.Vector3(-30, 160, -140), bot = new THREE.Vector3(-30 + Math.cos(a) * 220, -30, -140 + Math.sin(a) * 160); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([top, bot]), bc)); }
  clouds(scene, [[-60, 40, -170, 60], [60, 50, -190, 70]], '#ffffff', '#d8e4f0'); godRays(scene, [16, 26, 12], [0, 0, -10], 8, 0xfff4e0, .05, 174);
  const rig = bigKabuto(scene, [0, -.1, -6.6]); clouds(scene, [[-40, 14, 90, 50], [50, 20, 110, 60], [0, 6, 70, 40]], '#ffffff', '#d8e4f0');
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf6, rim: 'rgba(255,240,220,.7)', rimDir: 1, update(t, sh, lt) { rig(sh, lt); } };
}

export const OPSETS = { mirro: mirroSet, snackroom: snackSet, chateau: chateauSet, wedding: weddingSet, dressrosa: dressrosaSet, toyroom: toyroomSet, plateau: plateauSet, palaceroom: palaceRoomSet, void: voidSet, palacegarden: palaceGardenSet, toyhouse: toyHouseSet, officerroom: officerRoomSet, underport: underportSet, oldplateau: oldPlateauSet };
