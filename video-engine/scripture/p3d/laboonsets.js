// OP07 sets, from the user's references.
//  capes:   the Twin Capes: a flat salmon-pink rock where people stand, Crocus's white lighthouse with the green cupola, his deck
//           chair and parasol, pink islets in a bright blue sea, and the Red Line rising behind with the canal waterfall.
//           o.ship sails a ship out to sea ('rumbar').
//  redline: right under the Red Line for the ramming shots: the pink boulder cliff runs along the left of frame, the canal
//           waterfall pouring down it, sea in front.
//  deck:    a pirate ship's deck: planks, rails, mast, rope rigging, barrels. o.mode 'rumbar' (day), 'florian' (night fog,
//           a broken mast and torn sail: the crew wiped out), 'sunny' (the Straw Hats' lawn deck and straw-hat flag).
//  sea:     open sea with one ship ('rumbar', 'sunny' or 'ghost' drifting in the Florian fog).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, particles, mist, clouds, ctex, inst } from './sets3d.js';
import { ground, planks, rockTex, water as waterTex, foliage, roofTiles, woodGrain } from './drawtex.js';
import { barrel, crate } from './kit.js';

const PINK = ['#e8a0a0', '#de8e92', '#f0b0aa', '#d47e86'];
const rockM = (i = 0, seed = 1) => M(0xffffff, { map: rockTex(PINK[i % 4], [1, 1], 700 + seed) });
function sea(scene, col, y = -1.2, size = 900) { const wt = waterTex(col, [60, 60]); mesh(scene, new THREE.PlaneGeometry(size, size), M(0xffffff, { map: wt }), 0, y, -size / 2 + 60, { rx: -Math.PI / 2, cast: false }); return wt; }
// a pile of rounded pink boulders
function islet(par, x, z, s = 1, seed = 1, y = -1.2) { const r = rnd(seed), L = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 1.6 * s; L.push([x + Math.cos(a) * d, y + r() * 1.2 * s, z + Math.sin(a) * d * .7, r() * 6, r(), [s * (1 + r()), s * (.7 + r() * .6), s * (1 + r() * .6)], 0, [0xf0b0aa, 0xe8a0a0, 0xd88a90][i % 3]]); }
  inst(par, new THREE.IcosahedronGeometry(1, 1), M(0xffffff, { map: rockTex('#e8a0a0', [1, 1], 710 + seed) }), L, { cast: true }); }
// the Red Line: a huge wall of pink boulders. axis 'z' = a wall facing +z at depth z0; axis 'x' = a wall facing +x at x0
function redWall(par, o) { const r = rnd(o.seed || 720), L = [], n = o.n || 340, cols = [0xf6c0b4, 0xeeaaa6, 0xe49a9c, 0xf8ccc0, 0xd88c90];
  const body = o.axis === 'z' ? mesh(par, new THREE.BoxGeometry(o.len, o.h, 30), rockM(1, 2), o.c || 0, o.h / 2 - 2, o.z0 - 15, {}) : mesh(par, new THREE.BoxGeometry(30, o.h, o.len), rockM(1, 2), o.x0 - 15, o.h / 2 - 2, o.c || 0, {});
  for (let i = 0; i < n; i++) { const u = r() - .5, v = Math.pow(r(), 1.25), rad = (o.rad || 6) * (.55 + r() * .9) * (1.2 - v * .4), along = (o.c || 0) + u * o.len, y = -2 + v * o.h;
    const p = o.axis === 'z' ? [along, y, o.z0 + rad * .3 - r() * 2] : [o.x0 + rad * .3 - r() * 2, y, along]; L.push([p[0], p[1], p[2], r() * 6, r(), [rad * 1.2, rad * .8, rad], 0, cols[i % 5]]); }
  inst(par, new THREE.IcosahedronGeometry(1, 1), M(0xffffff, { map: rockTex('#e8a0a0', [2, 2], 730) }), L, { cast: true });
  // green tufts on the ledges
  const G = []; for (let i = 0; i < (o.tufts || 30); i++) { const u = r() - .5, y = 2 + r() * o.h * .7, along = (o.c || 0) + u * o.len, rr = 1 + r() * 1.6; G.push(o.axis === 'z' ? [along, y, o.z0 + 3, 0, 0, [rr, rr * .6, rr], 0, 0x4a9a44] : [o.x0 + 3, y, along, 0, 0, [rr, rr * .6, rr], 0, 0x4a9a44]); }
  inst(par, new THREE.IcosahedronGeometry(1, 1), M(0xffffff, { map: foliage('#4aa040', [1, 1], 731) }), G, { cast: false }); return body; }
// the canal pouring down the Red Line: a streaked pale-blue sheet with a foam skirt where it meets the sea
const fallTex = ctex(256, 512, (x, w, h) => { const r = rnd(741); x.fillStyle = '#9ad4f0'; x.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { x.strokeStyle = r() < .5 ? 'rgba(255,255,255,.75)' : 'rgba(110,180,220,.6)'; x.lineWidth = 2 + r() * 6; const xx = r() * w; x.beginPath(); x.moveTo(xx, r() * h); x.lineTo(xx + (r() - .5) * 6, r() * h); x.stroke(); } }, [1, 3]);
function waterfall(par, x, y0, z, w, h, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .95 })); m.position.set(x, y0 + h / 2, z); m.rotation.y = ry; par.add(m);
  const fm = mist(par, [[x - Math.cos(ry) * w * .3, y0 + 1, z + Math.sin(ry) * w * .3, w * .8], [x + Math.cos(ry) * w * .3, y0 + 1.5, z - Math.sin(ry) * w * .3, w * .9]], 'rgba(255,255,255,1)', .55); return t => { fallTex.offset.y = t * .6; fm(t); }; }
function lighthouse(par, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, 5 * s, z], r: 1.6 * s, tall: true });
  const wh = M(0xf4f2ec), dark = M(0x2a3a4a), gr = M(0x4a9a7a);
  mesh(g, new THREE.CylinderGeometry(.85, 1.2, 8, 24), wh, 0, 4, 0, { ink: 1.01 }); [[2.6, .2], [4.6, -.3], [6.4, .1]].forEach(([y, a]) => mesh(g, new THREE.BoxGeometry(.3, .5, .1), dark, Math.sin(a) * 1.0, y, Math.cos(a) * 1.0, { ry: a }));
  mesh(g, new THREE.CylinderGeometry(1.25, 1.25, .2, 24), wh, 0, 8.1, 0, { ink: 1.02 }); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; mesh(g, new THREE.CylinderGeometry(.03, .03, .5, 5), dark, Math.cos(a) * 1.2, 8.45, Math.sin(a) * 1.2); }
  mesh(g, new THREE.TorusGeometry(1.2, .03, 5, 24), dark, 0, 8.7, 0, { rx: Math.PI / 2 }); mesh(g, new THREE.CylinderGeometry(.75, .75, 1.2, 16), M(0xfff2c0, { emissive: 0x6a5a20 }), 0, 8.8, 0, { ink: 1.02 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; mesh(g, new THREE.BoxGeometry(.06, 1.2, .06), gr, Math.cos(a) * .76, 8.8, Math.sin(a) * .76); }
  mesh(g, new THREE.SphereGeometry(.85, 20, 12, 0, 6.29, 0, Math.PI / 2), gr, 0, 9.4, 0, { ink: 1.03 }); mesh(g, new THREE.ConeGeometry(.08, .6, 8), dark, 0, 10.5, 0);
  // Crocus's little house at its foot
  mesh(g, new THREE.BoxGeometry(2.4, 1.8, 2), wh, 2.2, .9, .2, { ink: 1.01 }); const tri = new THREE.Shape(); tri.moveTo(-1.4, 0); tri.lineTo(1.4, 0); tri.lineTo(0, 1); tri.closePath(); const pg = new THREE.ExtrudeGeometry(tri, { depth: 2.2, bevelEnabled: false }); pg.translate(0, 0, -1.1);
  mesh(g, pg, M(0xffffff, { map: roofTiles('#5aa882', [1, 1], 751) }), 2.2, 1.8, .2, { ink: 1.02 }); mesh(g, new THREE.PlaneGeometry(.6, 1), dark, 2.2, .5, 1.21, { cast: false }); return g; }
function deckChair(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const wh = M(0xf6f6f2), cl = M(0xd8eef8);
  [-.3, .3].forEach(dx => { mesh(g, new THREE.BoxGeometry(.05, .05, 1.4), wh, dx, .3, 0, { ink: 1.05 }); mesh(g, new THREE.BoxGeometry(.05, .9, .05), wh, dx, .65, -.6, { rx: -.4, ink: 1.05 }); });
  mesh(g, new THREE.BoxGeometry(.6, .04, 1.3), cl, 0, .34, .05); mesh(g, new THREE.BoxGeometry(.6, .8, .04), cl, 0, .72, -.55, { rx: -.4 });
  const pole = mesh(g, new THREE.CylinderGeometry(.03, .03, 2.6, 6), wh, .55, 1.3, -.4); const um = mesh(g, new THREE.ConeGeometry(1.2, .5, 12, 1, true), M(0xf6f6f2, { side: THREE.DoubleSide }), .55, 2.5, -.4, { ink: 1.02 }); return g; }
// a three-masted ship: hull, stern castle, masts, square sails. sail: 'plain' | 'skull' | 'straw' | 'torn'. lion: the Sunny's head.
const sailTex = (kind) => ctex(256, 256, (x, w, h) => { x.fillStyle = kind === 'torn' ? '#c8c0b0' : '#f4eee0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,100,80,.35)'; x.lineWidth = 3; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(k * w / 5, 0); x.lineTo(k * w / 5, h); x.stroke(); }
  if (kind === 'skull' || kind === 'straw') { const cx = w / 2, cy = h * .5; x.fillStyle = '#141018'; x.beginPath(); x.arc(cx, cy, 40, 0, 7); x.fill(); x.fillRect(cx - 26, cy + 20, 52, 26); x.strokeStyle = '#141018'; x.lineWidth = 14; x.beginPath(); x.moveTo(cx - 70, cy - 40); x.lineTo(cx + 70, cy + 60); x.moveTo(cx + 70, cy - 40); x.lineTo(cx - 70, cy + 60); x.stroke();
    x.fillStyle = '#f4eee0'; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * 15, cy - 2, 10, 12, 0, 0, 7); x.fill(); });
    if (kind === 'straw') { x.fillStyle = '#f0c844'; x.beginPath(); x.ellipse(cx, cy - 34, 62, 12, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, cy - 40, 36, 22, 0, Math.PI, 0); x.fill(); x.fillStyle = '#d42a2a'; x.fillRect(cx - 35, cy - 44, 70, 8); } }
  if (kind === 'torn') { x.globalCompositeOperation = 'destination-out'; const r = rnd(9); for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(r() * w, r() * h); for (let j = 0; j < 5; j++) x.lineTo(r() * w, r() * h); x.fill(); } } }, null);
function ship(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, o.y ?? -1.2, z); g.rotation.y = o.ry || 0; g.scale.setScalar(o.s || 1); par.add(g);
  const wood = M(0xffffff, { map: woodGrain(o.wood || '#7a4a2a', [1, 1], 760) }), trim = M(o.trim || 0xe8c870), dark = M(0x2a1a12);
  const hs = new THREE.Shape(); hs.moveTo(-5, 1.8); hs.lineTo(5.6, 1.8); hs.quadraticCurveTo(5.2, .2, 3.6, -1); hs.lineTo(-3.6, -1); hs.quadraticCurveTo(-5, 0, -5.4, 2.6); hs.lineTo(-5, 2.6); hs.closePath();
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 3, bevelEnabled: true, bevelSize: .2, bevelThickness: .2 }); hg.translate(0, 0, -1.5); mesh(g, hg, wood, 0, 0, 0, { ink: 1.01 });
  mesh(g, new THREE.BoxGeometry(2.4, 1.4, 3.1), wood, -4, 2.5, 0, { ink: 1.01 }); mesh(g, new THREE.BoxGeometry(10.8, .12, 3.3), trim, 0, 1.85, 0);
  for (let k = 0; k < 5; k++) mesh(g, new THREE.CircleGeometry(.16, 10), dark, -2 + k * 1.3, 1, 1.72, { cast: false });
  const sm = M(0xffffff, { map: sailTex(o.sail || 'plain'), side: THREE.DoubleSide, transparent: o.sail === 'torn', alphaTest: .3 }), pm = M(0xffffff, { map: sailTex('plain'), side: THREE.DoubleSide });
  [[-1.8, 7.5, 1], [1.4, 9, 1.2], [4.2, 6, .8]].forEach(([mx, mh, ss], i) => { const brk = o.sail === 'torn' && i === 1 ? .55 : 1; mesh(g, new THREE.CylinderGeometry(.12, .16, mh * brk, 8), wood, mx, 1.8 + mh * brk / 2, 0, { ink: 1.04 });
    if (brk < 1) return; const sg = new THREE.PlaneGeometry(3.4 * ss, 3 * ss, 6, 4); const P = sg.attributes.position; for (let k = 0; k < P.count; k++) P.setZ(k, Math.cos(P.getX(k) / (3.4 * ss) * 2.4) * .35 * ss); sg.computeVertexNormals();
    mesh(g, sg, i === 1 ? sm : pm, mx + .1, 1.8 + mh * .62, .2, { ry: Math.PI / 2 - .25 }); mesh(g, new THREE.CylinderGeometry(.06, .06, 3.8 * ss, 6), wood, mx, 1.8 + mh * .62 + 1.6 * ss, 0, { rx: Math.PI / 2 }); });
  if (o.flag) { const ft = ctex(128, 96, (x2, w, h) => { x2.fillStyle = '#141018'; x2.fillRect(0, 0, w, h); x2.fillStyle = '#f4eee0'; x2.beginPath(); x2.arc(w / 2, h / 2, 20, 0, 7); x2.fill(); }, null); mesh(g, new THREE.PlaneGeometry(1.4, 1), M(0xffffff, { map: ft, side: THREE.DoubleSide }), 1.4, 1.8 + 9.5, .7, { ry: Math.PI / 2 }); }
  if (o.lion) { mesh(g, new THREE.SphereGeometry(1.0, 16, 12), M(0xf2c84a), 6.2, 2.8, 0, { ink: 1.03 }); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; mesh(g, new THREE.ConeGeometry(.3, .9, 6), M(0xe8862a), 6.0, 2.8 + Math.sin(a) * 1.05, Math.cos(a) * 1.05, { rx: a, ink: 1.04 }); } }
  return t => { g.position.y = (o.y ?? -1.2) + Math.sin(t * 1.1 + x) * .12; g.rotation.z = Math.sin(t * .9 + z) * .025; }; }

function sky(scene, night) { if (night) skyDome(scene, [[0, '#14121e'], [.5, '#2a2638'], [.85, '#4a4458'], [1, '#5a5468']], { p: [40, 60, -200], s: 40, col: 'rgba(230,236,255,1)' });
  else skyDome(scene, [[0, '#2a7ad8'], [.45, '#5aa4ea'], [.85, '#b8dcf4'], [1, '#e8f4fa']], { p: [-60, 80, -220], s: 100, col: 'rgba(255,250,232,1)' }); }

function capesSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe6f6, 80, 1100); sky(scene);
  lights(scene, { sky: 0xf2f8ff, ground: 0x7a8ab0, hemi: 1.15, sunCol: 0xfff4dc, sun: 1.9, sunP: [-14, 22, 12], box: 30 });
  const wt = sea(scene, '#2a7ac8'); clouds(scene, [[-120, 60, -330, 110], [40, 95, -360, 130], [170, 70, -320, 100], [-30, 40, -200, 60]], '#ffffff', '#cfe0f2');
  // the flat pink rock everyone stands on
  // the pink rock ledge everyone stands on: shifted left, so open water starts to the right of x = 4 and beyond z = -8
  if (!o.noRock) { mesh(scene, new THREE.CylinderGeometry(7.5, 9, 2.4, 28), rockM(0, 3), -5, -1.2, -2, { ink: 1.004, s: [1.25, 1, .8] }); mesh(scene, new THREE.CircleGeometry(7.4, 28), M(0xffffff, { map: ground('#eaa6a2', { patches: 30, pebbles: 80, scribbles: 30 }, [4, 4], 761) }), -5, .005, -2, { rx: -Math.PI / 2, s: [1.25, .8, 1], cast: false });
    islet(scene, -15, -1, 1.1, 1, -.4); islet(scene, 11, -9, 1.0, 2, -.4); islet(scene, -9, -10, 1.3, 3, -.2); lighthouse(scene, -6.6, -5.4, .9); deckChair(scene, -9.5, -3.2, .4); }
  else { islet(scene, -14, -18, 3.2, 11, -.6); lighthouse(scene, -14, -18, .9); islet(scene, 12, -12, 1.2, 2, -.4); }
  // far islets, then the Red Line across the back with the canal pouring down it
  islet(scene, -40, -60, 4, 4); islet(scene, 30, -70, 5, 5); islet(scene, 70, -90, 4, 6); islet(scene, -80, -95, 6, 7);
  redWall(scene, { axis: 'z', z0: -430, len: 1100, h: 120, rad: 13, n: 900, seed: 762 }); const wf = waterfall(scene, 60, -1.2, -418, 30, 123, 0);
  const ups = [particles(scene, 30, [-14, 14, 0, 8, -10, 6], 0xffffff, .06, 763, { rise: .1, dx: .3, op: .45 })];
  const sh = o.ship ? ship(scene, o.shipX ?? 14, o.shipZ ?? -36, { sail: o.ship === 'sunny' ? 'straw' : 'skull', drift: o.drift ?? 0, flag: 1, lion: o.ship === 'sunny', ry: o.shipRy ?? -.2 }) : null;
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf4, rim: 'rgba(255,246,226,.85)', rimDir: -1, shade: 'rgba(70,90,150,.3)', update(t) { wt.offset.set(t * .01, t * .016); wf(t); ups.forEach(f => f(t)); if (sh) sh(t); } }; }

function redlineSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe6f6, 50, 320); sky(scene);
  lights(scene, { sky: 0xf2f8ff, ground: 0x7a8ab0, hemi: 1.15, sunCol: 0xfff4dc, sun: 1.9, sunP: [16, 24, 14], box: 30 });
  const wt = sea(scene, '#2a74c0', -1.2); clouds(scene, [[30, 60, -280, 100], [140, 80, -300, 120], [80, 40, -180, 60]], '#ffffff', '#cfe0f2');
  // the cliff along the left of frame, receding far into the distance, and the canal pouring down it
  redWall(scene, { axis: 'x', x0: o.x0 ?? -7, c: -60, len: 260, h: 140, rad: 2.6, n: 1600, seed: 771, tufts: 90 }); const wf = waterfall(scene, (o.x0 ?? -7) + 1.2, -1.2, -34, 16, 142, Math.PI / 2);
  islet(scene, 16, -30, 3, 8); islet(scene, 34, -60, 4, 9); islet(scene, 8, -14, 1.2, 10, -.6);
  const ups = [particles(scene, 50, [-6, 10, 0, 6, -10, 6], 0xffffff, .07, 772, { rise: .16, dx: .3, op: .5 })];
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf4, rim: 'rgba(255,246,226,.85)', rimDir: 1, shade: 'rgba(70,90,150,.3)', update(t) { wt.offset.set(t * .012, t * .02); wf(t); ups.forEach(f => f(t)); } }; }

// a ship's deck. o.mode: 'rumbar' | 'florian' | 'sunny'
function deckSet(o = {}) { occReset(); const mode = o.mode || 'rumbar', night = mode === 'florian', scene = new THREE.Scene();
  scene.fog = night ? new THREE.Fog(0x3a3448, 6, 46) : new THREE.Fog(0xd8eaf6, 40, 300); sky(scene, night);
  lights(scene, night ? { sky: 0x8a90c0, ground: 0x2a2234, hemi: .9, sunCol: 0xc8d4ff, sun: 1.0, sunP: [10, 20, 8], box: 22 } : { sky: 0xf6f8ff, ground: 0x8a7a6a, hemi: 1.1, sunCol: 0xfff0d8, sun: 1.9, sunP: [-12, 20, 12], box: 22 });
  const wt = sea(scene, night ? '#1a2238' : '#2a74c0', -2.4); if (!night) clouds(scene, [[-90, 60, -300, 100], [60, 80, -320, 120], [160, 60, -280, 80]], '#ffffff', '#d4e2f2');
  const deckMap = mode === 'sunny' ? ground('#5aa84a', { patches: 40, pebbles: 0, scribbles: 200 }, [6, 4], 781) : planks(night ? '#5a4a42' : '#a8784a', 10, [3, 2], 782);
  mesh(scene, new THREE.BoxGeometry(18, .5, 10), M(0xffffff, { map: deckMap }), 0, -.25, -1.5, { cast: false });
  mesh(scene, new THREE.BoxGeometry(18.4, 2.4, 10.4), M(0xffffff, { map: woodGrain(night ? '#3a2a22' : '#6a4026', [4, 1], 783) }), 0, -1.7, -1.5, { cast: false });
  // rails: posts and a top rail along the back and sides
  const wood = M(0xffffff, { map: woodGrain(night ? '#4a3a30' : '#8a5a34', [1, 1], 784) }), L = [];
  for (let i = 0; i <= 36; i++) L.push([-9 + i * .5, .5, -6.3, 0, 0, [1, 1, 1], 0, night ? 0x4a3a30 : 0x8a5a34]); [-1, 1].forEach(s => { for (let i = 0; i <= 18; i++) L.push([s * 9, .5, -6.3 + i * .5, 0, 0, [1, 1, 1], 0, night ? 0x4a3a30 : 0x8a5a34]); });
  inst(scene, new THREE.CylinderGeometry(.06, .07, 1, 6), M(0xffffff), L, { cast: true }); mesh(scene, new THREE.BoxGeometry(18.2, .14, .26), wood, 0, 1.05, -6.3, { ink: 1.03 }); [-1, 1].forEach(s => mesh(scene, new THREE.BoxGeometry(.26, .14, 9.2), wood, s * 9, 1.05, -1.7, { ink: 1.03 }));
  // mast, yard and sail high up, rope rigging (ratlines) from the mast down to the back rail
  const mastH = night ? 9 : 22; mesh(scene, new THREE.CylinderGeometry(.32, .42, mastH, 12), wood, 3.2, mastH / 2, -3.2, { ink: 1.02 }); occAdd({ obj: scene.children[scene.children.length - 1], c: [3.2, 4, -3.2], r: .6, tall: true });
  if (night) { const sp = mesh(scene, new THREE.CylinderGeometry(.22, .32, 7, 10), wood, 6.5, .9, -2.0, { rz: 1.35, ink: 1.02 }); }
  else { mesh(scene, new THREE.CylinderGeometry(.12, .12, 9, 8), wood, 3.2, 12, -3.2, { rz: Math.PI / 2, ink: 1.03 }); const sg = new THREE.PlaneGeometry(8.4, 6, 8, 4), P = sg.attributes.position; for (let k = 0; k < P.count; k++) P.setZ(k, Math.cos(P.getX(k) / 8.4 * 2.6) * .7); sg.computeVertexNormals();
    mesh(scene, sg, M(0xffffff, { map: sailTex(mode === 'sunny' ? 'straw' : 'plain'), side: THREE.DoubleSide }), 3.2, 15.3, -2.9); }
  const rope = M(night ? 0x3a3028 : 0x6a5236), top = night ? 7 : 11;
  const seg = (a, b, r2) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2, d.length(), 4), rope); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); scene.add(m); };
  [-1, 1].forEach(s => { const bx = 3.2 + s * 4.5, foot = u => new THREE.Vector3(bx - s * u * 1.2, 1.05, -6.3), head = u => new THREE.Vector3(3.2 + s * u * .3, top, -3.4);
    for (let k = 0; k <= 6; k++) seg(foot(k / 6), head(k / 6), .03);
    for (let j = 1; j < 10; j++) { const v = j / 10; seg(foot(0).lerp(head(0), v), foot(1).lerp(head(1), v), .022); } });
  barrel(scene, -6.8, -5.2, .9); barrel(scene, -6.0, -5.5, .8); crate(scene, 7.2, -5.0, .9, .3); crate(scene, 7.6, -4.0, .7, -.2); barrel(scene, -7.6, -4.2, .8);
  const ups = []; if (night) { ups.push(mist(scene, [[-6, 1, -4, 10], [6, 1.5, -5, 12], [0, 2, -10, 16], [-10, 1, 0, 8], [10, 1, 1, 8]], 'rgba(170,160,200,1)', .32)); ups.push(particles(scene, 60, [-9, 9, 0, 6, -7, 3], 0x9affc8, .07, 785, { rise: .08, dx: .2, op: .5 }));
    const deb = []; const r = rnd(786); for (let i = 0; i < 10; i++) deb.push([(r() - .5) * 14, .1, -5 + r() * 6, r() * 6, 0, [.6 + r(), .12, .2], 0, 0x4a3a30]); inst(scene, new THREE.BoxGeometry(1, 1, 1), M(0xffffff), deb, { cast: true }); }
  else ups.push(particles(scene, 30, [-9, 9, 0, 6, -7, 3], 0xffffff, .05, 787, { rise: .1, dx: .3, op: .4 }));
  if (mode === 'sunny') { mesh(scene, new THREE.CylinderGeometry(.55, .55, .4, 16), M(0xf2c84a), -6.5, .2, 1.2, { ink: 1.03 }); }
  scene.userData.occ = occReset(); return { scene, tint: night ? 0xd8d4f0 : 0xfffaf2, rim: night ? 'rgba(180,200,255,.6)' : 'rgba(255,244,222,.85)', rimDir: -1, shade: night ? 'rgba(40,30,70,.45)' : 'rgba(80,90,140,.3)', update(t) { wt.offset.set(t * .012, t * .02); ups.forEach(f => f(t)); } }; }

function seaSet(o = {}) { occReset(); const kind = o.ship || 'rumbar', night = kind === 'ghost', scene = new THREE.Scene(); scene.fog = night ? new THREE.Fog(0x3a3448, 10, 70) : new THREE.Fog(0xcfe6f6, 60, 400); sky(scene, night);
  lights(scene, night ? { sky: 0x8a90c0, ground: 0x2a2234, hemi: .9, sunCol: 0xc8d4ff, sun: 1.0, sunP: [10, 20, 8], box: 30 } : { sky: 0xf2f8ff, ground: 0x7a8ab0, hemi: 1.15, sunCol: 0xfff4dc, sun: 1.9, sunP: [-14, 22, 12], box: 30 });
  const wt = sea(scene, night ? '#1a2238' : '#2a7ac8'); if (!night) clouds(scene, [[-120, 60, -330, 110], [40, 95, -360, 130], [170, 70, -320, 100]], '#ffffff', '#cfe0f2');
  const sh = ship(scene, o.x ?? 0, o.z ?? -6, { sail: kind === 'sunny' ? 'straw' : kind === 'ghost' ? 'torn' : 'skull', flag: kind !== 'ghost', lion: kind === 'sunny', ry: o.ry ?? -.35, drift: o.drift || 0, wood: night ? '#3a2a22' : kind === 'sunny' ? '#8a5a2e' : '#6a4026' });
  const ups = [sh]; if (night) ups.push(mist(scene, [[-10, 1, -8, 18], [10, 2, -12, 20], [0, 1, 2, 14], [-18, 2, -20, 24], [18, 2, -24, 24]], 'rgba(170,160,200,1)', .38));
  if (o.redline) { redWall(scene, { axis: 'z', z0: -430, len: 1100, h: 120, rad: 13, n: 900, seed: 762 }); }
  scene.userData.occ = occReset(); return { scene, tint: night ? 0xd8d4f0 : 0xfffaf4, rim: 'rgba(255,246,226,.8)', rimDir: -1, shade: 'rgba(60,70,130,.35)', update(t) { wt.offset.set(t * .012, t * .02); ups.forEach(f => f(t)); } }; }

export { ship, sea, sky, islet, sailTex };
export const LABOONSETS = {
  capes: () => capesSet({}), capesShip: () => capesSet({ ship: 'rumbar', shipX: 6, shipZ: -30, shipRy: -.1, noRock: 1 }), redline: () => redlineSet({}),
  rumbardeck: () => deckSet({ mode: 'rumbar' }), florian: () => deckSet({ mode: 'florian' }), sunnydeck: () => deckSet({ mode: 'sunny' }),
  searumbar: () => seaSet({ ship: 'rumbar', drift: 1.2 }), seaghost: () => seaSet({ ship: 'ghost', drift: .3 }), seasunny: () => seaSet({ ship: 'sunny', drift: 1.0, redline: 1, ry: .35 }),
};
