// Scenery kit: reusable hand-drawn props that do the jobs the reference creator's sets always do (docs/04-scenery-playbook.md):
//   OVERHEAD dressing that fills the top third (bunting, lantern strings, shimenawa, banners, branches)
//   FOOT props that ground characters (crates, barrels, sacks, rubble, leaf piles, puddles)
//   ARCHITECTURE modules that repeat into streets (machiya townhouse, fence, torii, stone steps)
//   LANDMARK silhouettes for the deep background (pagoda, castle keep, mountain)
//   LIGHT POOLS: warm circles on the ground under every lamp
import * as THREE from 'three';
import { M, mesh, inst, rnd, glowTex, occAdd, roof } from './sets3d.js';
import { planks, woodGrain, stones, roofTiles, mixc } from './drawtex.js';

const tx = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const INKC = '#1c120c';
const cache = {}; const once = (k, f) => cache[k] || (cache[k] = f());

// ---------- drawn textures for the kit ----------
// plaster wall with a dark timber frame and a few cracks
const plaster = (base = '#efe2c8') => once('pl' + base, () => tx(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(7);
  x.fillStyle = mixc(base, '#7a5a40', .12); for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 60, 12 + r() * 20, r(), 0, 7); x.fill(); }
  x.strokeStyle = mixc(base, INKC, .6); x.lineWidth = 2; for (let i = 0; i < 6; i++) { let px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * 30; py += 10 + r() * 14; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = '#4a2e1c'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18); x.fillRect(0, 0, 18, h); x.fillRect(w - 18, 0, 18, h); x.strokeStyle = INKC; x.lineWidth = 5; x.strokeRect(9, 9, w - 18, h - 18); }));
// koshi lattice (vertical slats) for townhouse fronts
const lattice = (base = '#a8602e') => once('la' + base, () => tx(256, 256, (x, w, h) => { x.fillStyle = mixc(base, '#2a1408', .62); x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const xx = i * w / 8 + 3; x.fillStyle = base; x.fillRect(xx, 0, w / 8 - 9, h); x.fillStyle = mixc(base, '#ffe0b0', .4); x.fillRect(xx + 3, 0, 4, h); x.strokeStyle = INKC; x.lineWidth = 2.5; x.strokeRect(xx, -2, w / 8 - 9, h + 4); }
  x.fillStyle = base; x.fillRect(0, h * .48, w, 14); x.strokeStyle = INKC; x.strokeRect(0, h * .48, w, 14); }, [2, 1]));
// noren shop curtain: split cloth with a white crest
const noren = (col = '#2a3e6a', seed = 1) => once('no' + col + seed, () => tx(256, 200, (x, w, h) => { const r = rnd(seed); for (let i = 0; i < 3; i++) { x.fillStyle = col; x.fillRect(i * w / 3 + 3, 0, w / 3 - 6, h - 4); x.strokeStyle = INKC; x.lineWidth = 4; x.strokeRect(i * w / 3 + 3, 0, w / 3 - 6, h - 4); }
  x.strokeStyle = '#f6efe0'; x.lineWidth = 9; x.beginPath(); x.arc(w / 2, h * .45, 34, 0, 7); x.stroke(); x.beginPath(); const k = r(); if (k < .5) { x.moveTo(w / 2 - 20, h * .45); x.lineTo(w / 2 + 20, h * .45); x.moveTo(w / 2, h * .45 - 20); x.lineTo(w / 2, h * .45 + 20); } else { x.arc(w / 2, h * .45, 14, 0, 7); } x.stroke(); }));
// paper lantern: red with ribs, black bands, glowing
const chochin = (col = '#e0402e') => once('ch' + col, () => tx(128, 160, (x, w, h) => { x.fillStyle = col; x.beginPath(); x.ellipse(w / 2, h / 2, w * .46, h * .42, 0, 0, 7); x.fill(); x.fillStyle = mixc(col, '#fff2c0', .45); x.beginPath(); x.ellipse(w / 2 - 10, h / 2 - 6, w * .2, h * .26, 0, 0, 7); x.fill();
  x.strokeStyle = mixc(col, INKC, .55); x.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { x.beginPath(); x.ellipse(w / 2, h / 2 + i * h * .1, w * .46 * Math.sqrt(1 - (i / 4.2) ** 2), 4, 0, 0, Math.PI); x.stroke(); }
  x.fillStyle = '#1c1410'; x.fillRect(w * .2, h * .06, w * .6, 12); x.fillRect(w * .2, h * .88, w * .6, 12); x.strokeStyle = INKC; x.lineWidth = 4; x.beginPath(); x.ellipse(w / 2, h / 2, w * .46, h * .42, 0, 0, 7); x.stroke(); }));
// pennant / shide paper / banner cloth
const flatCol = (col) => once('fc' + col, () => tx(64, 64, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = mixc(col, '#ffffff', .3); x.fillRect(0, 0, w, 8); }));
const banner = (col = '#c83a2e', seed = 2) => once('bn' + col + seed, () => tx(128, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ead4'; x.fillRect(0, 0, w, 40); x.fillRect(10, 60, w - 20, h - 100);
  x.strokeStyle = '#1c1410'; x.lineWidth = 11; for (let k = 0; k < 4; k++) { const y = 100 + k * 95; x.beginPath(); x.moveTo(30 + r() * 10, y); x.lineTo(98 - r() * 10, y + r() * 8); x.moveTo(64, y - 20); x.lineTo(60 + r() * 8, y + 50); if (r() < .6) { x.moveTo(36, y + 34); x.lineTo(92, y + 30); } x.stroke(); }
  x.strokeStyle = INKC; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }));
// cloth tarp / sack
const sackTex = () => once('sack', () => tx(128, 128, (x, w, h) => { x.fillStyle = '#c8a878'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,30,.5)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(0, i * 8); x.lineTo(w, i * 8 + 3); x.stroke(); } }));

// ---------- props ----------
const sag = (a, b, n, droop) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * droop, a[2] + (b[2] - a[2]) * k); });
function rope(par, pts, r = .025, col = 0x2a1a10) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 4, r, 5); return mesh(par, g, M(col), 0, 0, 0, { cast: false }); }
// triangle pennants (festival bunting) between two points
export function bunting(par, a, b, o = {}) { const n = o.n || 14, pts = sag(a, b, n, o.droop ?? .6); rope(par, pts); const cols = o.cols || ['#e0402e', '#f2c84a', '#3a8ac8', '#f4ead4', '#5aa04a'];
  const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.16, 0, 0), new THREE.Vector3(.16, 0, 0), new THREE.Vector3(0, -.34, 0)]); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, .5, 0], 2)); g.computeVertexNormals();
  for (let i = 1; i < n; i++) { const p = pts[i], m = mesh(par, g, new THREE.MeshToonMaterial({ map: flatCol(cols[i % cols.length]), side: THREE.DoubleSide }), p.x, p.y, p.z, { cast: false }); m.lookAt(p.x + (b[2] - a[2]), p.y, p.z - (b[0] - a[0])); } }
// shimenawa: thick twisted straw rope with zigzag shide papers
export function shimenawa(par, a, b, o = {}) { const pts = sag(a, b, 10, o.droop ?? .25); rope(par, pts, o.r || .09, 0xc8a85a); rope(par, pts.map(p => p.clone().add(new THREE.Vector3(0, .05, 0))), (o.r || .09) * .55, 0xa8883a);
  const zz = new THREE.Shape(); zz.moveTo(-.06, 0); zz.lineTo(.06, 0); zz.lineTo(.06, -.12); zz.lineTo(-.02, -.12); zz.lineTo(-.02, -.24); zz.lineTo(.06, -.24); zz.lineTo(.06, -.36); zz.lineTo(-.06, -.36); zz.lineTo(-.06, -.26); zz.lineTo(.02, -.26); zz.lineTo(.02, -.14); zz.lineTo(-.06, -.14); zz.closePath();
  const sg = new THREE.ShapeGeometry(zz); for (let i = 2; i < 10; i += 2) { const p = pts[i], m = mesh(par, sg, new THREE.MeshToonMaterial({ color: 0xfaf6ec, side: THREE.DoubleSide }), p.x, p.y - .08, p.z, { cast: false }); m.lookAt(p.x + (b[2] - a[2]), p.y - .08, p.z - (b[0] - a[0])); } }
// a string of glowing paper lanterns
export function lanternString(par, a, b, o = {}) { const n = o.n || 6, pts = sag(a, b, n + 1, o.droop ?? .4); rope(par, pts); const glows = [];
  for (let i = 1; i <= n; i++) { const p = pts[i], L = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10), new THREE.MeshBasicMaterial({ map: chochin(o.col || '#e0402e') })); L.scale.set(1, 1.3, 1); L.position.set(p.x, p.y - .22, p.z); par.add(L);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,150,90,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .7 })); s.position.copy(L.position); s.scale.setScalar(1.2); par.add(s); glows.push(s); }
  return t => glows.forEach((s, i) => s.material.opacity = .62 + .12 * Math.sin(t * 7 + i * 1.7)); }
// nobori: tall vertical banner on a pole
export function nobori(par, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; par.add(g); occAdd({ obj: g, c: [x, 1.6, z], r: .45 });
  mesh(g, new THREE.CylinderGeometry(.03, .03, 3.4, 6), M(0x4a3020), 0, 1.7, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.02, .02, .55, 6), M(0x4a3020), .28, 3.25, 0, { rz: Math.PI / 2 });
  const f = mesh(g, new THREE.PlaneGeometry(.55, 2.2), new THREE.MeshToonMaterial({ map: banner(o.col, o.seed), side: THREE.DoubleSide }), .3, 2.1, 0, { cast: true }); return t => { f.rotation.y = Math.sin(t * 1.6 + x) * .18; }; }
// foot props: crates, barrels, sacks, rubble
export function crate(par, x, z, s = .5, ry = 0) { occAdd({ obj: mesh(par, new THREE.BoxGeometry(s, s, s), M(0xffffff, { map: planks('#b07a48', 3, [1, 1], 61) }), x, s / 2, z, { ry, ink: 1.04 }), c: [x, s / 2, z], r: s }); }
export function barrel(par, x, z, s = .5) { const m = mesh(par, new THREE.CylinderGeometry(s * .42, s * .38, s, 14), M(0xffffff, { map: woodGrain('#8a5a34', [2, 1], 62) }), x, s / 2, z, { ink: 1.04 }); [.22, .78].forEach(v => mesh(par, new THREE.TorusGeometry(s * .42, .018, 6, 20), M(0x2a2420), x, s * v, z, { rx: Math.PI / 2, cast: false })); occAdd({ obj: m, c: [x, s / 2, z], r: s }); }
export function sack(par, x, z, s = .45) { mesh(par, new THREE.SphereGeometry(s * .5, 10, 8), M(0xffffff, { map: sackTex() }), x, s * .38, z, { s: [1, .8, .9], ink: 1.05 }); }
export function rubble(par, x, z, n = 8, seed = 1, spread = .8) { const r = rnd(seed); const L = []; for (let i = 0; i < n; i++) L.push([x + (r() - .5) * spread * 2, .05, z + (r() - .5) * spread, r() * 6, r(), .05 + r() * .12, 0, r() < .5 ? 0xc8beac : 0xa89e8c]); inst(par, new THREE.DodecahedronGeometry(1, 0), M(0xffffff, { map: stones('#b8b0a0', 2, [1, 1], 63) }), L, { cast: true }); }
// a warm light pool on the ground under a lamp (drawn as a soft-edged flat ellipse, additive)
export function lightPool(par, x, z, r = 1.6, col = 'rgba(255,190,110,1)', op = .35) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: glowTex(col), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); par.add(m); return m; }
// architecture: a two-storey machiya townhouse facing +z (front at z), width w
export function machiya(par, x, z, w = 4, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; par.add(g); const d = 5, h1 = 2.6, h2 = 1.8;
  mesh(g, new THREE.BoxGeometry(w, h1 + h2, d), M(0xffffff, { map: plaster(o.wall) }), 0, (h1 + h2) / 2, -d / 2, { ink: 1.01 });
  mesh(g, new THREE.BoxGeometry(w * .86, h1 * .78, .12), M(0xffffff, { map: lattice() }), 0, h1 * .42, .02);
  if (o.noren !== false) { const n = mesh(g, new THREE.PlaneGeometry(w * .34, .75), new THREE.MeshToonMaterial({ map: noren(o.norenCol, o.seed || 1), side: THREE.DoubleSide }), -w * .18, h1 * .7, .2, { cast: false }); }
  mesh(g, new THREE.BoxGeometry(w * .6, .5, .1), M(0xffffff, { map: lattice('#c07a3a') }), 0, h1 + h2 * .5, .03);
  roof(g, w, 1.6, .55, M(0xffffff, { map: roofTiles(o.tile || '#46609a', [1, 1], 64) }), M(0x6a4030), 0, h1, .55);
  roof(g, w, d + .6, 1.3, M(0xffffff, { map: roofTiles(o.tile || '#46609a', [1, 1], 65) }), M(0x6a4030), 0, h1 + h2, -d / 2);
  if (o.sign) mesh(g, new THREE.BoxGeometry(.4, 1.3, .08), M(0xffffff, { map: banner('#2a1a10', o.seed || 3) }), w * .34, h1 * .65, .3, { ink: true });
  if (o.lamp) { lanternString(g, [-w / 2 + .3, h1 + .05, .7], [w / 2 - .3, h1 + .05, .7], { n: 3, droop: .1 }); lightPool(par, x, z + 1.2, 1.5); }
  return g; }
// a street of machiya on both sides of a road running along -z (one-point perspective), returns updaters
export function street(par, o = {}) { const r = rnd(o.seed || 9), ups = []; const W = o.width || 6, n = o.n || 6; let z = o.z0 ?? 6;
  const walls = ['#fbeed2', '#f6dcb4', '#fff2dc', '#f2d2a8'], norens = ['#2a58a8', '#c8342a', '#2a8a52', '#7a3aa0'];
  for (let i = 0; i < n; i++) { const w = 3.4 + r() * 1.6; [-1, 1].forEach(sd => machiya(par, sd * (W / 2 + 2.5), z - w / 2, w, { ry: -sd * Math.PI / 2, wall: walls[(i + (sd > 0)) % 4], norenCol: norens[(i * 2 + (sd > 0)) % 4], seed: i * 2 + (sd > 0) + 1, sign: r() < .5 }));
    if (i % 2 === 0) ups.push(bunting(par, [-W / 2 - .4, 3.6, z - w / 2], [W / 2 + .4, 3.6, z - w / 2 - .6], { droop: .5 }) || (() => {}));
    else ups.push(lanternString(par, [-W / 2 - .4, 3.3, z - w / 2], [W / 2 + .4, 3.3, z - w / 2], { n: 5, droop: .35 }));
    z -= w + .2; } return t => ups.forEach(u => u && u(t)); }
// torii gate
export function torii(par, x, z, s = 1, col = 0xd8442c) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, 2.2 * s, z], r: 2 * s, tall: true }); const m = M(col);
  [-1.4, 1.4].forEach(px => { mesh(g, new THREE.CylinderGeometry(.16, .19, 4, 12), m, px, 2, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.24, .24, .3, 12), M(0x2a2420), px, .15, 0, { ink: true }); });
  mesh(g, new THREE.BoxGeometry(3.6, .2, .3), m, 0, 3.3, 0, { ink: true }); const top = new THREE.Shape(); top.moveTo(-2.3, 0); top.quadraticCurveTo(0, -.22, 2.3, 0); top.lineTo(2.25, .26); top.quadraticCurveTo(0, .04, -2.25, .26); top.closePath();
  const tg = new THREE.ExtrudeGeometry(top, { depth: .36, bevelEnabled: false }); tg.translate(0, 0, -.18); mesh(g, tg, M(0x2a2420), 0, 3.95, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(4.4, .16, .4), m, 0, 3.8, 0, { ink: true }); return g; }
// five-storey pagoda silhouette for the deep background
export function pagoda(par, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); const wall = M(0xc8442c), tiles = M(0xffffff, { map: roofTiles('#3e4258', [1, 1], 66) });
  for (let i = 0; i < 5; i++) { const w = 3.2 - i * .42, y = i * 1.7; mesh(g, new THREE.BoxGeometry(w, 1.3, w), wall, 0, y + .65, 0, { ink: true }); roof(g, w + .2, w + 1.2, .5, tiles, M(0x6a4030), 0, y + 1.3, 0); roof(g, w + .2, w + 1.2, .5, tiles, M(0x6a4030), 0, y + 1.3, 0, Math.PI / 2); }
  mesh(g, new THREE.CylinderGeometry(.06, .1, 2.6, 8), M(0xc8a040), 0, 9.9, 0, { ink: true }); for (let k = 0; k < 6; k++) mesh(g, new THREE.TorusGeometry(.18, .04, 6, 14), M(0xc8a040), 0, 9.2 + k * .26, 0, { rx: Math.PI / 2 }); return g; }
// foreground framing: big drawn leaves on a branch, placed near the camera at a frame edge (see engine o.fg)
export const fgLeafTex = () => once('fgl', () => tx(512, 512, (x, w, h) => { x.strokeStyle = '#3a2416'; x.lineWidth = 16; x.beginPath(); x.moveTo(0, h * .2); x.quadraticCurveTo(w * .5, h * .3, w, h * .1); x.stroke(); const r = rnd(5);
  for (let i = 0; i < 9; i++) { const px = 40 + i * 52, py = h * .2 + Math.sin(i) * 20 + 30, a = .6 + r() * .9, L = 110 + r() * 60; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = ['#3e7a3e', '#4e8e44', '#2e6234'][i % 3]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -L * .28, L, 0); x.quadraticCurveTo(L * .5, L * .28, 0, 0); x.fill();
    x.strokeStyle = INKC; x.lineWidth = 5; x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(4, 0); x.lineTo(L - 10, 0); x.stroke(); x.strokeStyle = '#8ac878'; x.lineWidth = 4; x.beginPath(); x.moveTo(L * .2, -L * .1); x.quadraticCurveTo(L * .5, -L * .2, L * .75, -L * .1); x.stroke(); x.restore(); } }));
