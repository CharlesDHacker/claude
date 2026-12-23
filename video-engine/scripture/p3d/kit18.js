// JP18 kit: Heian Kyoto (earthen walls, cypress-bark roofs, the wooden Modoribashi, willows, a shinden interior with a lacquered chest,
// oil lamps, folding screens, bamboo blinds), present-day Kyoto (the concrete Modoribashi over the sunken Horikawa canal, two-storey houses,
// utility poles and wires, parked bicycles, autumn maples) and Kitano Tenmangu (ema racks, the reclining stone ox).
import * as THREE from 'three';
import { M, mesh, inst, rnd, glowTex, occAdd, roof } from './sets3d.js';
import { planks, woodGrain, stones, roofTiles, mixc, thatch, foliage, bark as barkTex, tatami } from './drawtex.js';
import { plaster, lattice, lanternString, lightPool } from './kit.js';

const tx = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const INK = '#1c120c'; const cache = {}; const once = (k, f) => cache[k] || (cache[k] = f());
const sag = (a, b, n, droop) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * droop, a[2] + (b[2] - a[2]) * k); });
const rope = (par, pts, r = .02, col = 0x1c1a22) => mesh(par, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 4, r, 4), M(col), 0, 0, 0, { cast: false });

// ---------- textures ----------
// cypress-bark (hiwada) roofing: dense brown layers with ink edges
export const hiwada = (base = '#6a4632') => once('hw' + base, () => tx(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(41);
  for (let y = 0; y < h; y += 16) { x.fillStyle = mixc(base, y % 32 ? '#2a1a12' : '#a8806a', .22); x.fillRect(0, y, w, 7); x.strokeStyle = mixc(base, INK, .6); x.lineWidth = 2; x.beginPath(); x.moveTo(0, y + 15); for (let xx = 0; xx <= w; xx += 24) x.lineTo(xx, y + 15 + (r() - .5) * 3); x.stroke(); }
  x.strokeStyle = 'rgba(255,230,200,.18)'; x.lineWidth = 2; for (let i = 0; i < 90; i++) { const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10 + r() * 20, py + (r() - .5) * 2); x.stroke(); } }));
// Heian earthen wall: ochre plaster with the five white lines of rank, a stone footing
const tsuijiTex = () => once('ts', () => tx(512, 256, (x, w, h) => { x.fillStyle = '#d8b884'; x.fillRect(0, 0, w, h); const r = rnd(42);
  x.fillStyle = 'rgba(120,80,40,.16)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 50, 10 + r() * 16, 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(80,50,26,.5)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { let px = r() * w, py = r() * h * .7; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * 24; py += 8 + r() * 12; x.lineTo(px, py); } x.stroke(); }
  for (let k = 0; k < 5; k++) { x.fillStyle = '#f6ecd6'; x.fillRect(0, 30 + k * 22, w, 8); x.strokeStyle = INK; x.lineWidth = 1.5; x.strokeRect(-2, 30 + k * 22, w + 4, 8); }
  x.fillStyle = '#8a8478'; x.fillRect(0, h - 40, w, 40); x.strokeStyle = INK; x.lineWidth = 3; for (let xx = 0; xx < w; xx += 64) x.strokeRect(xx, h - 40, 64, 40); }, [2, 1]));
// concrete: grey with stains and form lines
const concrete = (base = '#b8b4ac') => once('cc' + base, () => tx(512, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(43);
  x.fillStyle = 'rgba(70,70,80,.12)'; for (let i = 0; i < 20; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 14, 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(40,40,50,.45)'; x.lineWidth = 2; for (let xx = 0; xx < w; xx += 128) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, h); x.stroke(); } x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }));
// modern Kyoto house facade: plaster, aluminium sash windows, a sliding door, a little roof of grey tiles above the ground floor
const houseFace = (base, seed) => once('hf' + base + seed, () => tx(512, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(90,70,60,.1)'; for (let i = 0; i < 10; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 50, 8 + r() * 14, 0, 0, 7); x.fill(); }
  const win = (x0, y0, ww, hh, lit) => { x.fillStyle = '#c8ccd2'; x.fillRect(x0 - 6, y0 - 6, ww + 12, hh + 12); x.fillStyle = lit ? '#ffd890' : '#4a5a72'; x.fillRect(x0, y0, ww, hh); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(x0 + 6, y0 + 6, ww * .3, hh - 12);
    x.strokeStyle = '#8a9098'; x.lineWidth = 5; x.beginPath(); x.moveTo(x0 + ww / 2, y0); x.lineTo(x0 + ww / 2, y0 + hh); x.stroke(); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(x0 - 6, y0 - 6, ww + 12, hh + 12); };
  win(60, 50, 150, 110, r() < .5); win(300, 50, 150, 110, r() < .4); if (r() < .6) { x.fillStyle = '#e8e8ea'; x.fillRect(300, 170, 150, 10); for (let i = 0; i < 9; i++) x.fillRect(306 + i * 17, 120, 4, 50); }
  x.fillStyle = '#4a4e5a'; x.fillRect(0, 230, w, 26); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(-2, 230, w + 4, 26);
  win(50, 300, 170, 120, r() < .5); x.fillStyle = '#9aa0a8'; x.fillRect(290, 290, 170, 222); x.fillStyle = '#d8dce0'; x.fillRect(300, 300, 70, 200); x.fillRect(380, 300, 70, 200); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(290, 290, 170, 222);
  x.fillStyle = '#f2ead4'; x.fillRect(250, 330, 30, 44); x.strokeRect(250, 330, 30, 44); x.fillStyle = '#2a2a2a'; x.font = '700 16px serif'; x.fillText('表', 258, 358);
  x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }));
// a bamboo blind (sudare / misu) with green silk edging
const misuTex = () => once('misu', () => tx(256, 256, (x, w, h) => { x.fillStyle = '#c8a868'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5) { x.fillStyle = y % 10 ? '#b8965a' : '#d8bc80'; x.fillRect(0, y, w, 3); } x.strokeStyle = 'rgba(60,40,20,.6)'; x.lineWidth = 2; [w * .25, w * .5, w * .75].forEach(xx => { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, h); x.stroke(); });
  x.fillStyle = '#2a5a3a'; x.fillRect(0, 0, w, 18); x.fillRect(0, 0, 12, h); x.fillRect(w - 12, 0, 12, h); x.fillStyle = '#e8c45a'; for (let xx = 10; xx < w; xx += 28) x.fillRect(xx, 6, 10, 6); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }));
// gold folding-screen panels with drawn clouds and pines
const byobuTex = () => once('byobu', () => tx(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f2d27a'); g.addColorStop(1, '#d4a840'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,248,220,.75)'; [[80, 50], [300, 70], [420, 40]].forEach(([cx, cy]) => { for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(cx + k * 30, cy + (k % 2) * 8, 40, 14, 0, 0, 7); x.fill(); } });
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 9; x.beginPath(); x.moveTo(180, h); x.quadraticCurveTo(170, 150, 220, 110); x.quadraticCurveTo(260, 90, 330, 100); x.stroke(); x.fillStyle = '#2e5a3a'; [[230, 104], [290, 92], [340, 100], [200, 140]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 44, 16, 0, 0, 7); x.fill(); });
  x.strokeStyle = '#2a5a8a'; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 220); x.quadraticCurveTo(140, 190, 260, 226); x.quadraticCurveTo(380, 250, w, 210); x.stroke(); x.strokeStyle = '#3a2214'; x.lineWidth = 6; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); x.stroke(); } x.lineWidth = 10; x.strokeRect(0, 0, w, h); }));
// black lacquer with gold maki-e vines
const lacquer = (gold = true) => once('lq' + gold, () => tx(256, 256, (x, w, h) => { x.fillStyle = '#1a1214'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 0, w, h * .16);
  if (gold) { x.strokeStyle = '#d8b04a'; x.lineWidth = 4; x.beginPath(); x.moveTo(10, h * .8); x.bezierCurveTo(w * .3, h * .4, w * .6, h * .9, w - 10, h * .3); x.stroke(); x.fillStyle = '#e8c45a'; for (let i = 0; i < 9; i++) { const u = i / 8; x.beginPath(); x.ellipse(10 + u * (w - 20), h * (.8 - Math.sin(u * 3.1) * .3), 9, 5, u * 3, 0, 7); x.fill(); } }
  x.strokeStyle = '#c8a040'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8); }));
// ema: rows of small wooden prayer plaques
const emaTex = () => once('ema', () => tx(512, 256, (x, w, h) => { x.fillStyle = '#5a3a22'; x.fillRect(0, 0, w, h); const r = rnd(44);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 12; i++) { const px = 8 + i * 42 + (row % 2) * 12, py = 10 + row * 62; x.fillStyle = mixc('#e8cc98', '#ffffff', r() * .3); x.beginPath(); x.moveTo(px, py + 12); x.lineTo(px + 17, py); x.lineTo(px + 34, py + 12); x.lineTo(px + 34, py + 52); x.lineTo(px, py + 52); x.closePath(); x.fill();
    x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); x.fillStyle = r() < .5 ? '#c8342a' : '#2a2a2a'; x.fillRect(px + 8, py + 22, 18, 3); x.fillRect(px + 6, py + 32, 22, 3); x.fillRect(px + 10, py + 42, 14, 3); } }));

// ---------- trees ----------
// autumn maple (momiji): grey trunk, layered round canopies in red, orange and gold
export function maple(par, x, z, s = 1, seed = 1, cols = ['#d8442c', '#e8742a', '#f2a83a', '#c83234']) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, 2.2 * s, z], r: 2 * s, tall: true });
  const bk = M(0xffffff, { map: barkTex('#5a4a44', [1, 2], 300 + seed) }); mesh(g, new THREE.CylinderGeometry(.14, .26, 2.6, 8), bk, 0, 1.3, 0, { rz: (r() - .5) * .2, ink: true });
  for (let k = 0; k < 4; k++) { const a = k * 1.7 + r(); mesh(g, new THREE.CylinderGeometry(.05, .1, 1.6, 6), bk, Math.cos(a) * .5, 2.6, Math.sin(a) * .5, { rz: Math.cos(a) * .8, rx: Math.sin(a) * .8 }); }
  for (let i = 0; i < 10; i++) { const a = r() * 6.28, rr = r() * 1.5; mesh(g, new THREE.IcosahedronGeometry(.6 + r() * .45, 1), M(0xffffff, { map: foliage(cols[i % cols.length], [2, 2], 310 + seed * 7 + i) }), Math.cos(a) * rr, 2.9 + r() * 1.1 - rr * .25, Math.sin(a) * rr, { s: [1, .75, 1], ink: 1.04 }); } return g; }
// weeping willow: a leaning trunk and long hanging strands that sway
export function willow(par, x, z, s = 1, seed = 1) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, 2.5 * s, z], r: 2 * s, tall: true });
  const bk = M(0xffffff, { map: barkTex('#3e3430', [1, 2], 320 + seed) }); mesh(g, new THREE.CylinderGeometry(.16, .3, 3.6, 8), bk, 0, 1.8, 0, { rz: .12, ink: true });
  const crown = mesh(g, new THREE.IcosahedronGeometry(1.4, 1), M(0xffffff, { map: foliage('#4a7a4a', [2, 2], 330 + seed) }), .2, 3.9, 0, { s: [1.3, .6, 1.3], ink: 1.03 });
  const fol = M(0xffffff, { map: foliage('#5a8a52', [1, 3], 340 + seed) }), strands = [];
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, rr = .6 + r() * 1.2, L = 1.6 + r() * 1.6, sg = new THREE.Group(); sg.position.set(.2 + Math.cos(a) * rr, 4.0, Math.sin(a) * rr); g.add(sg);
    mesh(sg, new THREE.CylinderGeometry(.08, .03, L, 4), fol, 0, -L / 2, 0, { cast: false }); strands.push([sg, r() * 6]); }
  return t => strands.forEach(([sg, ph]) => { sg.rotation.z = Math.sin(t * 1.1 + ph) * .12; sg.rotation.x = Math.cos(t * .9 + ph) * .08; }); }

// ---------- Heian architecture ----------
// tsuiji: earthen wall with a little tiled roof cap, along x (ry rotates)
export function tsuiji(par, x, z, len, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; par.add(g); const H = o.h || 2.4;
  const t = tsuijiTex().clone(); t.needsUpdate = true; t.repeat.set(len / 5, 1); mesh(g, new THREE.BoxGeometry(len, H, .7), M(0xffffff, { map: t }), 0, H / 2, 0, { ink: 1.01 });
  roof(g, len + .2, 1.4, .35, M(0xffffff, { map: roofTiles(o.tile || '#4a4e5a', [len / 3, 1], 45) }), M(0x5a4030), 0, H, 0); return g; }
// a Heian mansion behind the wall: raised floor, vermilion posts, white walls, a big cypress-bark roof
export function shinden(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; g.scale.setScalar(o.s || 1); par.add(g); const w = o.w || 9, d = o.d || 6;
  mesh(g, new THREE.BoxGeometry(w, .8, d), M(0xffffff, { map: planks('#7a5a3a', 2, [2, 1], 46) }), 0, .4, 0, { ink: true });
  for (let i = 0; i <= 5; i++) mesh(g, new THREE.CylinderGeometry(.14, .15, 2.6, 10), M(0xffffff, { map: woodGrain(o.post || '#c8442c', [1, 1], 47) }), -w / 2 + .3 + i * (w - .6) / 5, 2.1, d / 2 - .2, { ink: true });
  mesh(g, new THREE.BoxGeometry(w - .6, 2.4, d - .8), M(0xffffff, { map: plaster('#f2ead6') }), 0, 2.0, -.2, { ink: 1.01 });
  mesh(g, new THREE.BoxGeometry(w - 1, 1.2, .08), M(0xffffff, { map: misuTex() }), 0, 2.6, d / 2 - .55);
  roof(g, w + 1.6, d + 2, 2.4, M(0xffffff, { map: hiwada() }), M(0x4a3020), 0, 3.4, 0); return g; }
// yotsuashi-mon: a four-legged gate with a cypress-bark roof, set into a wall facing +z
export function heianGate(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; par.add(g); occAdd({ obj: g, c: [x, 1.8, z], r: 2, tall: true }); const wood = M(0xffffff, { map: woodGrain('#8a6a4a', [1, 1], 48) });
  [[-1.3, .5], [1.3, .5], [-1.3, -.5], [1.3, -.5]].forEach(([px, pz]) => mesh(g, new THREE.CylinderGeometry(.13, .14, 3, 10), wood, px, 1.5, pz, { ink: true })); mesh(g, new THREE.BoxGeometry(3.2, .22, 1.4), wood, 0, 3.0, 0, { ink: true });
  [-1, 1].forEach(sd => mesh(g, new THREE.BoxGeometry(1.15, 2.7, .1), M(0xffffff, { map: planks('#6a4a32', 6, [1, 1], 49) }), sd * .62, 1.4, 0, { ry: sd * .5, ink: true }));
  roof(g, 3.8, 2.6, 1.1, M(0xffffff, { map: hiwada() }), M(0x4a3020), 0, 3.1, 0); return g; }
// the city seen from above: blocks of walls and roofs in a grid (instanced so it stays cheap), with a hole around (cx, cz)
export function heianCity(par, area, seed = 1, hole = [0, 0, 0]) { const r = rnd(seed), roofs = [], walls = [];
  for (let x = area[0]; x < area[1]; x += 7) for (let z = area[2]; z < area[3]; z += 7) { if (Math.hypot(x - hole[0], z - hole[1]) < hole[2]) continue; if (r() < .18) continue; const w = 4 + r() * 2.5, d = 3.5 + r() * 2, h = 1.6 + r() * .8; const px = x + (r() - .5) * 1.5, pz = z + (r() - .5) * 1.5;
    walls.push([px, h / 2, pz, 0, [w, h, d]]); roofs.push([px, h + 1.0, pz, r() < .5 ? Math.PI / 4 : Math.PI / 4 + Math.PI / 2, [w * .78, 1.0, d * .78]]); }
  const wm = M(0xffffff, { map: plaster('#e8dcc4') }), rm = M(0xffffff, { map: hiwada('#5a3e2e') });
  const box = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(1, 2, 4); const put = (geo, mat, list) => { const im = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D(); list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[3], 0); d.scale.set(...p[4]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = false; im.receiveShadow = true; par.add(im); return im; };
  put(box, wm, walls); put(cone, rm, roofs); }

// ---------- the bridges ----------
// the Heian Modoribashi: a plank bridge with a gentle hump along z, railings with bronze giboshi caps, piers into the water
export function heianBridge(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, o.y || 0, z); par.add(g); const L = o.len || 12, W = o.w || 3.6, H = o.h || .5, wood = M(0xffffff, { map: woodGrain('#8a6a4a', [1, 1], 50) }), dark = M(0xffffff, { map: woodGrain('#5a4030', [1, 1], 51) });
  const yAt = zz => Math.cos(zz / L * Math.PI) * H; const n = 24;
  for (let i = 0; i < n; i++) { const z0 = -L / 2 + (i + .5) * L / n, sl = -Math.sin(z0 / L * Math.PI) * H * Math.PI / L; mesh(g, new THREE.BoxGeometry(W, .12, L / n + .02), M(0xffffff, { map: planks(i % 2 ? '#9a7652' : '#8a6a48', 1, [1, 1], 52 + (i % 3)) }), 0, yAt(z0), z0, { rx: Math.atan(sl), ink: 1.06 }); }
  [-1, 1].forEach(sd => { const pts = []; for (let i = 0; i <= 16; i++) { const zz = -L / 2 + i * L / 16; pts.push(new THREE.Vector3(sd * (W / 2 - .05), yAt(zz) + .95, zz)); } const c = new THREE.CatmullRomCurve3(pts);
    mesh(g, new THREE.TubeGeometry(c, 40, .06, 6), wood, 0, 0, 0, { ink: 1.3 }); mesh(g, new THREE.TubeGeometry(c, 40, .045, 6), wood, 0, -.45, 0, { ink: 1.3 });
    for (let i = 0; i <= 8; i++) { const zz = -L / 2 + i * L / 8, main = i % 4 === 0; mesh(g, new THREE.CylinderGeometry(main ? .1 : .07, main ? .11 : .08, main ? 1.25 : 1.0, 8), wood, sd * (W / 2 - .05), yAt(zz) + (main ? .62 : .5), zz, { ink: true });
      if (main) { const gb = M(0xffffff, { map: woodGrain('#a8885a', [1, 1], 53), emissive: 0x1a1006 }); mesh(g, new THREE.SphereGeometry(.13, 10, 8), gb, sd * (W / 2 - .05), yAt(zz) + 1.32, zz, { s: [1, 1.2, 1], ink: true }); mesh(g, new THREE.ConeGeometry(.06, .16, 8), gb, sd * (W / 2 - .05), yAt(zz) + 1.5, zz); } } });
  for (let i = 0; i <= 4; i++) { const zz = -L / 2 + 1 + i * (L - 2) / 4; [-1, 1].forEach(sd => mesh(g, new THREE.CylinderGeometry(.16, .18, 3, 8), dark, sd * W * .35, yAt(zz) - 1.6, zz, { ink: true })); mesh(g, new THREE.BoxGeometry(W, .18, .22), dark, 0, yAt(zz) - .2, zz, { ink: true }); }
  return g; }
// today's Modoribashi: a short concrete bridge with stone-faced parapets and name posts, along z
export function modernBridge(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const L = o.len || 7, W = o.w || 7;
  mesh(g, new THREE.BoxGeometry(W, .5, L), M(0xffffff, { map: concrete('#a8a49c') }), 0, -.25, 0, { ink: 1.01, cast: false });
  mesh(g, new THREE.PlaneGeometry(W - 1.6, L), M(0xffffff, { map: stones('#8a8884', 6, [2, 3], 54) }), 0, .012, 0, { rx: -Math.PI / 2, cast: false });
  const pt = M(0xffffff, { map: stones('#c8c0b0', 2, [2, 1], 55) });
  [-1, 1].forEach(sd => { mesh(g, new THREE.BoxGeometry(.4, .9, L), pt, sd * (W / 2 - .2), .45, 0, { ink: 1.02 }); mesh(g, new THREE.BoxGeometry(.5, .1, L + .1), M(0xd8d0c0), sd * (W / 2 - .2), .95, 0, { ink: 1.02 });
    [-1, 1].forEach(e => { mesh(g, new THREE.BoxGeometry(.55, 1.3, .55), pt, sd * (W / 2 - .2), .65, e * L / 2, { ink: 1.03 });
      if (e > 0) { const sign = tx(128, 256, (c, w, h) => { c.fillStyle = '#3a3634'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2ead6'; c.font = '900 46px serif'; c.textAlign = 'center'; ['一', '條', '戻', '橋'].forEach((ch, k) => c.fillText(ch, w / 2, 52 + k * 52)); c.strokeStyle = '#c8b890'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); });
        mesh(g, new THREE.PlaneGeometry(.34, .68), new THREE.MeshToonMaterial({ map: sign }), sd * (W / 2 - .2), .7, e * L / 2 + .28, { cast: false }); } }); });
  return g; }
// the Horikawa: a sunken canal along x with stone embankments, a strip of path at the bottom and shallow water
export function canal(par, x0, x1, z, w, depth, waterMat) { const L = x1 - x0, cx = (x0 + x1) / 2; const st = M(0xffffff, { map: stones('#9a968c', 5, [L / 4, 1], 56) });
  [-1, 1].forEach(sd => mesh(par, new THREE.BoxGeometry(L, depth, .4), st, cx, -depth / 2, z + sd * (w / 2 + .2), { cast: false, ink: 1.003 }));
  mesh(par, new THREE.PlaneGeometry(L, w * .35), M(0xffffff, { map: stones('#b0a894', 3, [L / 3, 1], 57) }), cx, -depth + .05, z + w * .32, { rx: -Math.PI / 2, cast: false });
  const wt = mesh(par, new THREE.PlaneGeometry(L, w * .65), waterMat, cx, -depth + .02, z - w * .17, { rx: -Math.PI / 2, cast: false }); return wt; }

// ---------- present-day street furniture ----------
export function modernHouse(par, x, z, w = 5, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; par.add(g); const d = 6, h = 5.2; occAdd({ obj: g, c: [x, 2.5, z], r: 2.5 });
  mesh(g, new THREE.BoxGeometry(w, h, d), M(0xffffff, { map: houseFace(o.wall || '#e8dcc8', o.seed || 1) }), 0, h / 2, -d / 2, { ink: 1.01 });
  roof(g, w, d + .6, 1.2, M(0xffffff, { map: roofTiles(o.tile || '#4a4e5a', [1, 1], 58) }), M(0x4a4a52), 0, h, -d / 2);
  roof(g, w, 1.0, .3, M(0xffffff, { map: roofTiles(o.tile || '#4a4e5a', [1, 1], 59) }), M(0x4a4a52), 0, 2.45, .4);
  mesh(g, new THREE.BoxGeometry(.8, .5, .3), M(0xf2f2ee), w * .32, 3.2, .16, { ink: true }); [[-w * .4, .3], [-w * .25, .28]].forEach(([px, s]) => { mesh(g, new THREE.CylinderGeometry(s * .6, s * .5, s, 10), M(0x9a5a3a), px, s / 2, .3, { ink: true }); mesh(g, new THREE.IcosahedronGeometry(s * .7, 0), M(0xffffff, { map: foliage('#4a8a4a', [1, 1], 60) }), px, s + .2, .3, { ink: 1.05 }); });
  return g; }
// utility pole: concrete column, cross-arms, insulators, a transformer can and a street sign; returns the wire anchor point
export function utilityPole(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); occAdd({ obj: g, c: [x, 3.5, z], r: .5, tall: true });
  mesh(g, new THREE.CylinderGeometry(.13, .18, 8, 10), M(0xffffff, { map: concrete('#c8c4bc') }), 0, 4, 0, { ink: true }); [6.6, 7.4].forEach(y => { mesh(g, new THREE.BoxGeometry(1.8, .1, .1), M(0x5a5a60), 0, y, 0, { ink: true }); [-.8, -.3, .3, .8].forEach(px => mesh(g, new THREE.CylinderGeometry(.04, .05, .16, 6), M(0xe8e8ea), px, y + .12, 0)); });
  if (o.trans) mesh(g, new THREE.CylinderGeometry(.28, .28, .8, 12), M(0x8a9098), .4, 5.8, 0, { ink: true }); for (let k = 0; k < 6; k++) mesh(g, new THREE.BoxGeometry(.12, .03, .03), M(0xe8c040), 0, 1.6 + k * .5, .15);
  const sign = tx(64, 256, (c, w, h) => { c.fillStyle = '#2a4a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 34px sans-serif'; c.textAlign = 'center'; (o.sign || '上京区').split('').forEach((ch, k) => c.fillText(ch, w / 2, 50 + k * 44)); });
  mesh(g, new THREE.PlaneGeometry(.22, .9), new THREE.MeshToonMaterial({ map: sign }), 0, 2.6, .19, { cast: false }); return [x, 7.4, z]; }
export function wires(par, pts, droop = .5) { for (let i = 0; i < pts.length - 1; i++) [-.8, -.3, .3, .8].forEach((dx, k) => rope(par, sag([pts[i][0] + dx, pts[i][1] + (k % 2) * -.8, pts[i][2]], [pts[i + 1][0] + dx, pts[i + 1][1] + (k % 2) * -.8, pts[i + 1][2]], 10, droop + k * .1), .015)); }
// parked bicycle (mamachari): wheels, frame, basket, saddle
export function bicycle(par, x, z, ry = 0, col = 0x2a6ac8) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const fr = M(col), blk = M(0x1a1a1e);
  [-.5, .5].forEach(px => { mesh(g, new THREE.TorusGeometry(.32, .035, 6, 20), blk, px, .34, 0, { ink: 1.2 }); mesh(g, new THREE.CylinderGeometry(.02, .02, .64, 4), M(0xb8b8c0), px, .34, 0, { rz: Math.PI / 2 }); });
  const tube = (a, b, r = .03) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0); mesh(g, new THREE.CylinderGeometry(r, r, v.length(), 6), fr, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, { rz: Math.atan2(v.y, v.x) - Math.PI / 2, ink: 1.3 }); };
  tube([-.5, .34], [-.05, .36]); tube([-.05, .36], [-.12, .8]); tube([-.05, .36], [.35, .78]); tube([.35, .78], [.5, .34]); tube([-.5, .34], [-.12, .78]); tube([.35, .78], [.3, 1.0]);
  mesh(g, new THREE.BoxGeometry(.24, .06, .1), blk, -.14, .84, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(.5, .04, .04), M(0xb8b8c0), .3, 1.02, 0, { ry: Math.PI / 2 }); mesh(g, new THREE.BoxGeometry(.3, .22, .3), M(0xb8b8c0, { wireframe: false }), .52, .9, 0, { ink: 1.05 }); return g; }
// ema rack at a shrine
export function emaRack(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); occAdd({ obj: g, c: [x, 1, z], r: 1.2 }); const wood = M(0xffffff, { map: woodGrain('#6a4a32', [1, 1], 61) });
  [-1.1, 1.1].forEach(px => mesh(g, new THREE.BoxGeometry(.12, 2.0, .12), wood, px, 1.0, 0, { ink: true })); mesh(g, new THREE.BoxGeometry(2.4, 1.1, .06), M(0xffffff, { map: emaTex() }), 0, 1.3, .02, { ink: 1.02 });
  roof(g, 2.6, .7, .25, M(0xffffff, { map: hiwada() }), M(0x4a3020), 0, 2.0, 0); return g; }
// the reclining stone ox of Kitano Tenmangu (messenger of Sugawara no Michizane)
export function stoneOx(par, x, z, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); const st = M(0xffffff, { map: stones('#7a7670', 2, [1, 1], 62) }), bronze = M(0xffffff, { map: stones('#5a5048', 1, [1, 1], 63) });
  mesh(g, new THREE.BoxGeometry(1.6, .3, .9), st, 0, .15, 0, { ink: true }); mesh(g, new THREE.SphereGeometry(.5, 14, 10), bronze, 0, .62, 0, { s: [1.5, .8, .9], ink: 1.04 }); mesh(g, new THREE.SphereGeometry(.26, 12, 10), bronze, .78, .74, .05, { s: [1.2, .9, .9], ink: 1.05 });
  [-1, 1].forEach(sd => mesh(g, new THREE.ConeGeometry(.05, .3, 6), bronze, .82, 1.0, sd * .18, { rz: sd * .5, rx: sd * .6 })); mesh(g, new THREE.SphereGeometry(.12, 8, 6), M(0xd8b878), .98, .7, .05, { ink: 1.1 }); return g; }

// ---------- Tsuna's house: interior furniture ----------
// karabitsu: a lacquered chest on six legs, gold corner fittings, red cords, a lid hinged at the back. Returns { g, lid(a) }.
export function karabitsu(par, x, y, z, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = o.ry || 0; g.scale.setScalar(o.s || 1); par.add(g);
  const lq = M(0xffffff, { map: lacquer(true) }), lq0 = M(0xffffff, { map: lacquer(false) }), gold = M(0xe8c050, { emissive: 0x2a1a00 }), red = M(0xb8241e), W = 1.3, D = .8, H = .62;
  mesh(g, new THREE.BoxGeometry(W, H, D), lq, 0, .2 + H / 2, 0, { ink: 1.02 }); mesh(g, new THREE.BoxGeometry(W - .1, .02, D - .1), M(0x8a1a16), 0, .2 + H - .005, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]].forEach(([sx, sz]) => { mesh(g, new THREE.BoxGeometry(.1, .3, .08), lq0, sx * (W / 2 - .12), .1, sz * (D / 2 - .02), { ink: true }); mesh(g, new THREE.BoxGeometry(.12, .04, .1), gold, sx * (W / 2 - .12), .02, sz * (D / 2 - .02)); });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => mesh(g, new THREE.BoxGeometry(.12, .12, .12), gold, sx * W / 2, .26, sz * D / 2, { ink: true }));
  [-1, 1].forEach(sx => { mesh(g, new THREE.TorusGeometry(.07, .015, 6, 12), gold, sx * (W / 2 + .01), .2 + H * .6, 0, { ry: Math.PI / 2 }); mesh(g, new THREE.ConeGeometry(.05, .22, 8), red, sx * (W / 2 + .03), .2 + H * .6 - .16, 0, { rx: Math.PI }); });
  const lid = new THREE.Group(); lid.position.set(0, .2 + H, -D / 2); g.add(lid); mesh(lid, new THREE.BoxGeometry(W + .06, .14, D + .06), lq, 0, .07, D / 2, { ink: 1.03 }); mesh(lid, new THREE.BoxGeometry(W + .1, .04, D + .1), gold, 0, .14, D / 2);
  const cord = mesh(g, new THREE.TorusGeometry(.12, .02, 6, 16), red, 0, .2 + H + .1, D / 2 + .05, { ry: 0 });
  const glow = new THREE.PointLight(0xff5a3a, 0, 3, 1.5); glow.position.set(0, .2 + H + .2, 0); g.add(glow);
  return { g, lid: (a, gl = 0) => { lid.rotation.x = -a; cord.visible = a < .05; glow.intensity = gl * 6; } }; }
// todai: a standing oil lamp (a flame in a dish on a thin stand) with a warm light and pool
export function todai(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const blk = M(0x1a1214);
  mesh(g, new THREE.CylinderGeometry(.18, .22, .06, 12), blk, 0, .03, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.025, .025, 1.3, 6), blk, 0, .68, 0, { ink: 1.3 }); mesh(g, new THREE.CylinderGeometry(.12, .06, .05, 12), blk, 0, 1.34, 0, { ink: true });
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,200,110,1)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.set(0, 1.44, 0); fl.scale.set(.5, .6, 1); g.add(fl);
  const L = new THREE.PointLight(0xffa850, o.i ?? 5, 7, 1.6); L.position.set(0, 1.5, 0); g.add(L); lightPool(par, x, z, 1.3, 'rgba(255,190,110,1)', .3);
  return t => { const f = 1 + Math.sin(t * 13 + x) * .06 + Math.sin(t * 7.3) * .05; fl.scale.set(.5 * f, .62 * f, 1); L.intensity = (o.i ?? 5) * f; }; }
// byobu: six-panel gold folding screen standing in a zigzag
export function byobu(par, x, z, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, .8, z], r: 1.6 }); const tex = byobuTex();
  for (let i = 0; i < 6; i++) { const t2 = tex.clone(); t2.needsUpdate = true; t2.repeat.set(1 / 6, 1); t2.offset.set(i / 6, 0); const p = mesh(g, new THREE.BoxGeometry(.6, 1.6, .03), M(0xffffff, { map: t2 }), -1.5 + i * .58, .8, (i % 2) * .22, { ry: (i % 2 ? .35 : -.35), ink: 1.02 }); } return g; }
// kicho: a curtain stand (T-bar with hanging silk panels)
export function kicho(par, x, z, ry = 0, col = '#c8a0c8') { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const blk = M(0x1a1214);
  mesh(g, new THREE.BoxGeometry(.6, .08, .3), blk, 0, .04, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.025, .025, 1.6, 6), blk, 0, .84, 0); mesh(g, new THREE.CylinderGeometry(.02, .02, 1.4, 6), blk, 0, 1.6, 0, { rz: Math.PI / 2 });
  const silk = tx(128, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 20; y < h; y += 40) for (let xx = 10; xx < w; xx += 36) { c.beginPath(); c.arc(xx + (y / 40 % 2) * 18, y, 8, 0, 7); c.fill(); } c.fillStyle = '#3a2a4a'; c.fillRect(w / 2 - 4, 0, 8, h); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); });
  [-.35, .35].forEach(px => mesh(g, new THREE.PlaneGeometry(.68, 1.45), new THREE.MeshToonMaterial({ map: silk, side: THREE.DoubleSide }), px, .86, 0, { cast: false })); return g; }
export { misuTex, lacquer, hiwada as hiwadaTex, concrete, tsuijiTex };
