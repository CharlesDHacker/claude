// One Piece prototype sets (Whole Cake Island). Built to the scenery playbook: colour key, landmark, overhead dressing, foot props, air.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex } from './sets3d.js';
import { ground, stones, planks } from './drawtex.js';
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

export const OPSETS = { mirro: mirroSet, snackroom: snackSet, chateau: chateauSet, wedding: weddingSet };
