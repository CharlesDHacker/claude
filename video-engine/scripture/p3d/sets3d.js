// 3D sets for the hybrid look: dense, lit, layered environments (three.js). Each builder returns { scene, update(t, sh, lt), tint, rim, rimDir }.
import * as THREE from 'three';
import { woodGrain, planks, stones, roofTiles, ground, bark, foliage, rockTex, tatami, water as waterTex, bronze, cloud } from './drawtex.js';

// ---------- helpers ----------
let OCC = [];   // decor objects/instances that the engine may hide when they block the camera's view of the subject
export const occReset = () => { const o = OCC; OCC = []; return o; };
export const occAdd = o => OCC.push(o);
export const rnd = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export function ctex(w, h, draw, rep, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
// hard cel steps: shadow, mid, lit
const GRAD = (() => { const d = new THREE.DataTexture(new Uint8Array([118, 118, 118, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); d.needsUpdate = true; d.minFilter = d.magFilter = THREE.NearestFilter; return d; })();
export const M = (color, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GRAD }, o));
const INK = new THREE.MeshBasicMaterial({ color: 0x1a110c, side: THREE.BackSide });
export function mesh(par, geo, mat, x, y, z, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; par.add(m);
  if (o.ink) { const e = new THREE.Mesh(geo, INK); e.position.copy(m.position); e.rotation.copy(m.rotation); e.scale.copy(m.scale).multiplyScalar(o.ink === true ? 1.035 : o.ink); par.add(e); } return m; }
export function inst(par, geo, mat, list, o = {}) { const im = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D();
  list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(p[4] || 0, p[3] || 0, p[6] || 0); const s = p[5] ?? 1; Array.isArray(s) ? d.scale.set(...s) : d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (p[7] != null) im.setColorAt(i, new THREE.Color(p[7])); });
  im.castShadow = o.cast !== false; im.receiveShadow = true; par.add(im); if (o.occ) { const base = []; for (let i = 0; i < list.length; i++) { const m = new THREE.Matrix4(); im.getMatrixAt(i, m); base.push(m); } OCC.push({ im, base, pts: list.map(p => [p[0], p[1] + (o.occH || 1) / 2, p[2]]), r: o.occ }); } return im; }
export function skyDome(scene, stops, sun) { const t = ctex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }, null);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(m);
  if (sun) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(sun.col), blending: THREE.AdditiveBlending, fog: false, depthWrite: false, transparent: true })); s.position.set(...sun.p); s.scale.setScalar(sun.s); scene.add(s);
    if (sun.disc) { const d = new THREE.Mesh(new THREE.CircleGeometry(sun.disc, 48), new THREE.MeshBasicMaterial({ color: sun.discCol || 0xfff0c8, fog: false })); d.position.set(...sun.p); d.lookAt(0, 2, 0); scene.add(d); } } return m; }
const _gl = {}; export function glowTex(col = 'rgba(255,220,170,1)') { if (_gl[col]) return _gl[col]; return (_gl[col] = ctex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, col); g.addColorStop(.25, col.replace(/[\d.]+\)$/, '.45)')); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }, null)); }
export function godRays(scene, from, to, n, col = 0xffd8a0, op = .09, seed = 3) { const r = rnd(seed), grp = new THREE.Group(); const tx = ctex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.35, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); }, null);
  const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), len = dir.length(); dir.normalize();
  for (let i = 0; i < n; i++) { const w = .6 + r() * 1.8, m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: tx, color: col, transparent: true, opacity: op * (.5 + r()), blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    const off = new THREE.Vector3((r() - .5) * 14, (r() - .5) * 3, (r() - .5) * 14); m.position.copy(new THREE.Vector3(...from).add(new THREE.Vector3(...to)).multiplyScalar(.5).add(off));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); m.rotateY(r() * Math.PI); grp.add(m); } scene.add(grp); return grp; }
export function particles(scene, n, box, col, size, seed, opt = {}) { const r = rnd(seed), g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = box[0] + r() * (box[1] - box[0]); base[i * 4 + 1] = box[2] + r() * (box[3] - box[2]); base[i * 4 + 2] = box[4] + r() * (box[5] - box[4]); base[i * 4 + 3] = r() * 10; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const mat = new THREE.PointsMaterial({ color: col, size, map: opt.map || glowTex(), transparent: true, depthWrite: false, blending: opt.add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: opt.op ?? .95 });
  const pts = new THREE.Points(g, mat); scene.add(pts); const H = box[3] - box[2];
  return t => { for (let i = 0; i < n; i++) { const b = i * 4, ph = base[b + 3]; { const Wx = box[1] - box[0]; let xx = base[b] + (opt.wind || 0) * t; if (opt.wind) xx = box[0] + (((xx - box[0]) % Wx) + Wx) % Wx; P[i * 3] = xx + Math.sin(t * (opt.sway || .9) + ph) * (opt.dx || .4); } P[i * 3 + 1] = opt.rise ? box[2] + ((base[b + 1] - box[2] + t * opt.rise) % H + H) % H : opt.hover ? base[b + 1] + Math.sin(t * 1.3 + ph) * .3 : box[2] + (((base[b + 1] - box[2] - t * (opt.fall ?? .5)) % H) + H) % H; P[i * 3 + 2] = base[b + 2] + Math.cos(t * .7 + ph) * (opt.dz || .3); }
    g.attributes.position.needsUpdate = true; if (opt.twinkle) mat.opacity = .6 + .4 * Math.sin(t * 3); }; }
const petalTex = ctex(64, 64, x => { x.fillStyle = '#ffd0dc'; x.beginPath(); x.ellipse(32, 32, 22, 14, .5, 0, 7); x.fill(); x.fillStyle = '#f6a8bc'; x.beginPath(); x.ellipse(36, 34, 10, 6, .5, 0, 7); x.fill(); }, null);
export const leafTex = ctex(64, 64, x => { x.fillStyle = '#c8682a'; x.beginPath(); x.ellipse(32, 32, 24, 11, .8, 0, 7); x.fill(); x.strokeStyle = '#8a3a14'; x.lineWidth = 2; x.beginPath(); x.moveTo(14, 46); x.lineTo(50, 18); x.stroke(); }, null);
export function mist(scene, list, col = 'rgba(255,236,214,1)', op = .22) { const tx = glowTex(col); const sp = list.map(([x, y, z, s]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y, z); m.scale.set(s * 2.4, s, 1); scene.add(m); return [m, x]; });
  return t => sp.forEach(([m, x], i) => { m.position.x = x + Math.sin(t * .15 + i) * 2.5; }); }
// drawn clouds hung in the sky (outlined, light tops, shaded bellies)
export function clouds(scene, list, top, belly) { list.forEach(([x, y, z, s], i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloud(top, belly, 300 + i), transparent: true, fog: false, depthWrite: false })); m.position.set(x, y, z); m.scale.set(s, s / 2, 1); scene.add(m); }); }
// ground textures
function noiseTex(base, specks, n, seed, rep, size = 512, extra) { return ctex(size, size, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let i = 0; i < n; i++) { const c = specks[(r() * specks.length) | 0]; x.fillStyle = c; const s = 1 + r() * 5; x.beginPath(); x.ellipse(r() * w, r() * h, s, s * (.5 + r() * .6), r() * 3, 0, 7); x.fill(); } if (extra) extra(x, w, h, r); }, rep); }
// a Japanese roof: a thin curved shell with upturned eaves, plus gable walls
export function roof(par, w, d, h, mat, wall, x, y, z, ry = 0) { const s = new THREE.Shape(), e = .16; s.moveTo(-d / 2 - .5, -.25); s.quadraticCurveTo(-d / 4, h * .22, 0, h); s.quadraticCurveTo(d / 4, h * .22, d / 2 + .5, -.25); s.lineTo(d / 2 + .5, -.25 + e); s.quadraticCurveTo(d / 4, h * .22 + e, 0, h + e); s.quadraticCurveTo(-d / 4, h * .22 + e, -d / 2 - .5, -.25 + e); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w + 1, bevelEnabled: false }); g.translate(0, 0, -(w + 1) / 2); const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; par.add(grp);
  const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true; grp.add(m);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.3, .3, .34), M(0x24242c)); ridge.position.y = h + .2; ridge.castShadow = true; grp.add(ridge);
  [-1, 1].forEach(sd => { const tri = new THREE.Shape(); tri.moveTo(-d / 2 + .2, 0); tri.quadraticCurveTo(-d / 4, h * .2, 0, h - .05); tri.quadraticCurveTo(d / 4, h * .2, d / 2 - .2, 0); tri.closePath(); const gm = new THREE.Mesh(new THREE.ShapeGeometry(tri), wall); gm.position.x = sd * (w / 2 - .1); gm.rotation.y = Math.PI / 2; gm.receiveShadow = true; grp.add(gm);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(.18, .7, 6), M(0x24242c)); fin.position.set(sd * (w / 2 + .6), h + .45, 0); fin.rotation.z = -sd * .5; grp.add(fin); }); return grp; }
const tileTex = roofTiles('#4e5470', [1, 1]);
const woodTex = planks('#8a5a34', 4, [1, 1]), pillarTex = woodGrain('#c4442c', [1, 1]), stoneTex = stones('#b8b0a0', 3, [2, 1]), lanternTex = stones('#aaa496', 2, [1, 1]);
const barkTex = bark('#7a4e36', [2, 2]), pineTex = foliage('#3a7048', [2, 1]), sakuraTex = foliage('#f2acc2', [2, 1], 21), bushTex = foliage('#4a8048', [2, 1], 22), canopyTex = foliage('#3e7a44', [3, 2], 23), rockT = rockTex();
export function stoneLantern(par, x, z, s = 1, lit = true) { const st = M(0xffffff, { map: lanternTex }), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); OCC.push({ obj: g, c: [x, 1.1 * s, z], r: .7 * s });
  mesh(g, new THREE.CylinderGeometry(.42, .5, .22, 8), st, 0, .11, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.12, .16, .9, 8), st, 0, .66, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.36, .3, .18, 6), st, 0, 1.18, 0, { ink: true });
  mesh(g, new THREE.BoxGeometry(.46, .42, .46), st, 0, 1.48, 0, { ink: true }); if (lit) { const w = mesh(g, new THREE.BoxGeometry(.3, .26, .48), new THREE.MeshBasicMaterial({ color: 0xffc070 }), 0, 1.48, 0, { cast: false }); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,190,110,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .8 })); gl.position.set(0, 1.48, 0); gl.scale.setScalar(1.6); g.add(gl); }
  mesh(g, new THREE.ConeGeometry(.56, .42, 6), st, 0, 1.9, 0, { ink: true }); mesh(g, new THREE.SphereGeometry(.1, 8, 6), st, 0, 2.15, 0); return g; }
export function pine(par, x, z, s = 1, seed = 1) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); OCC.push({ obj: g, c: [x, 2.5 * s, z], r: 1.8 * s, tall: true }); mesh(g, new THREE.CylinderGeometry(.16, .3, 5, 8), M(0xffffff, { map: barkTex }), 0, 2.5, 0, { rz: (r() - .5) * .2, ink: true });
  const needles = M(0xffffff, { map: pineTex }); for (let i = 0; i < 6; i++) { const y = 2.4 + i * .55, a = r() * 6.28, rr = .5 + r() * .8; mesh(g, new THREE.SphereGeometry(1.1 - i * .1, 10, 6), needles, Math.cos(a) * rr, y, Math.sin(a) * rr, { s: [1.5, .45, 1.2], ink: 1.06 }); } return g; }
export function sakuraTree(par, x, z, s = 1, seed = 2) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); OCC.push({ obj: g, c: [x, 2.4 * s, z], r: 2.0 * s, tall: true }); const bark = M(0xffffff, { map: barkTex });
  mesh(g, new THREE.CylinderGeometry(.18, .32, 3, 8), bark, 0, 1.5, 0, { ink: true }); for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(); mesh(g, new THREE.CylinderGeometry(.06, .12, 1.8, 6), bark, Math.cos(a) * .55, 3.1, Math.sin(a) * .55, { rz: Math.cos(a) * .7, rx: Math.sin(a) * .7 }); }
  const pinks = [0xf4b4c6, 0xf8cad6, 0xe898b0, 0xfbd8e0]; for (let i = 0; i < 9; i++) { const a = r() * 6.28, rr = r() * 1.5; mesh(g, new THREE.IcosahedronGeometry(.7 + r() * .45, 1), M([0xffffff, 0xfff0f4, 0xf6dce4, 0xffffff][i % 4], { map: sakuraTex }), Math.cos(a) * rr, 3.4 + r() * 1.1, Math.sin(a) * rr, { ink: 1.04 }); } return g; }
export function rocks(par, n, area, seed, col = 0x8a867c) { const r = rnd(seed), L = []; for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]), s = .12 + r() * .45; L.push([x, s * .3, z, r() * 6, 0, [s * 1.3, s * .8, s], 0, r() < .5 ? 0xffffff : 0xd4d0c8]); }
  return inst(par, new THREE.DodecahedronGeometry(1, 0), M(col, { map: rockT }), L, { occ: .6, occH: .4 }); }
export function grass(par, n, area, seed, cols = [0x5a7a3a, 0x6e8a44, 0x4e6a32], h = .35) { const r = rnd(seed), L = [], g = new THREE.ConeGeometry(.05, 1, 3); g.translate(0, .5, 0); for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]);
  for (let k = 0; k < 4; k++) L.push([x + (r() - .5) * .2, 0, z + (r() - .5) * .2, r() * 6, (r() - .5) * .5, [1, h * (.6 + r()), 1], (r() - .5) * .5, cols[(r() * cols.length) | 0]]); } return inst(par, g, M(0xffffff), L, { cast: false, occ: .35, occH: .4 }); }
export function bushes(par, list, col = 0x3e6a3a) { list.forEach(([x, z, s]) => { const g = new THREE.Group(); par.add(g); OCC.push({ obj: g, c: [x, .45 * s, z], r: 1.1 * s }); for (let k = 0; k < 3; k++) mesh(g, new THREE.IcosahedronGeometry(.6 * s, 1), M(k % 2 ? 0xffffff : 0xe0f0d8, { map: bushTex }), x + (k - 1) * .5 * s, .45 * s, z + (k % 2) * .3 * s, { ink: 1.05 }); }); }
export function lights(scene, o) { scene.add(new THREE.HemisphereLight(o.sky, o.ground, o.hemi ?? 1.0)); const sun = new THREE.DirectionalLight(o.sunCol, o.sun ?? 2.2); sun.position.set(...o.sunP); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0003; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
  const b = o.box || 22; Object.assign(sun.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 140 }); if (o.target) sun.target.position.set(...o.target); scene.add(sun, sun.target); if (o.fill) { const f = new THREE.DirectionalLight(o.fill[0], o.fill[1]); f.position.set(...o.fill[2]); scene.add(f); }
  // cinematic lighting: a cool sky-bounce fill opposite the key, and a warm back/rim light so forms separate from the background
  if (!o.flat) { const sp = o.sunP; const fill = new THREE.DirectionalLight(o.sky, (o.sun ?? 2.2) * .22); fill.position.set(-sp[0], sp[1] * .5, sp[2]); scene.add(fill); const rim = new THREE.DirectionalLight(o.sunCol, (o.sun ?? 2.2) * .35); rim.position.set(sp[0] * .3, sp[1] * .8, -Math.abs(sp[2]) - 20); scene.add(rim); }
  return sun; }

// ---------- the temple bell ----------
export function makeBell() { const g = new THREE.Group(); const pts = [[0, 2.3], [.3, 2.28], [.5, 2.18], [.58, 2.0], [.6, 1.6], [.62, .6], [.66, .2], [.72, .02], [.7, 0], [.6, .05]].reverse().map(([x, y]) => new THREE.Vector2(x, y));   // bottom-up so the faces point outward (the ink hull stays behind)
  const mat = M(0xffffff, { map: bronze(), emissive: 0x000000 }); /* drawn bronze: flat cel colour, inked bands, painted shine */ const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat); b.castShadow = b.receiveShadow = true; g.add(b);
  [.3, 1.0, 1.75].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(.63, .035, 8, 48), mat); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); });
  for (let a = 0; a < 4; a++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const ang = a * Math.PI / 2 + (i - 1) * .18 + .4, n = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat); n.position.set(Math.cos(ang) * .615, 1.85 + j * .14, Math.sin(ang) * .615); g.add(n); }
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.18, .06, 8, 20), mat); hook.position.y = 2.45; g.add(hook); const ink = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), INK); ink.scale.setScalar(1.03); g.add(ink); g.userData.mat = mat; return g; }

// ---------- the serpent (Kiyohime transformed): a tapered scaled tube rebuilt along a path each frame, with a dragon-like head ----------
const scaleTex = ctex(256, 256, (x, w, h) => { x.fillStyle = '#9ad8b4'; x.fillRect(0, 0, w, h); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const cx = i * 32 + (j % 2) * 16, cy = j * 32; const g = x.createLinearGradient(cx, cy - 16, cx, cy + 16); g.addColorStop(0, '#d8f6e4'); g.addColorStop(1, '#58a884');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 17, 0, Math.PI); x.fill(); x.strokeStyle = '#2a5a46'; x.lineWidth = 3; x.stroke(); } }, [24, 2]);
// Kaido's dragon: blue scales over a gold belly band (one turn of the texture around the tube)
const kaidoTex = ctex(256, 256, (x, w, h) => { x.fillStyle = '#2a64c8'; x.fillRect(0, 0, w, h); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const cx = i * 32 + (j % 2) * 16, cy = j * 32; const g = x.createLinearGradient(cx, cy - 16, cx, cy + 16); g.addColorStop(0, '#8ac8ff'); g.addColorStop(1, '#2a5ab8');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 17, 0, Math.PI); x.fill(); x.strokeStyle = '#0e2a5a'; x.lineWidth = 3; x.stroke(); }
  x.fillStyle = '#f2c44a'; x.fillRect(0, h * .42, w, h * .2); x.strokeStyle = '#a8761a'; x.lineWidth = 5; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, h * .42); x.lineTo(i * 32, h * .62); x.stroke(); } }, [30, 1]);
export function makeSerpent(par, style) { const KD = style === 'kaido'; const grp = new THREE.Group(); par.add(grp); const mat = M(0xffffff, { map: KD ? kaidoTex : scaleTex, emissive: KD ? 0x0a1a3a : 0x0c2a1c }); let body = null, ink = null;
  const head = new THREE.Group(); grp.add(head); const hm = M(KD ? 0x3a7ae0 : 0xb8ecd0);
  if (KD) { // a proper eastern dragon head: long flat snout, heavy brow ridges, open jaws lined with teeth, nostrils, a white beard
    const skull = new THREE.Group(); head.add(skull); const bm = M(0x2a64c8), lm = M(0x8ac8ff), tm = M(0xf6f0e2), red = M(0xc83a3a);
    mesh(skull, new THREE.SphereGeometry(.5, 20, 14), bm, 0, .08, -.1, { s: [1.05, .78, 1.1], ink: 1.06 });
    mesh(skull, new THREE.BoxGeometry(.62, .3, 1.15), bm, 0, .02, .75, { ink: 1.04 }); mesh(skull, new THREE.SphereGeometry(.32, 14, 10), bm, 0, .05, 1.32, { s: [1, .55, .6], ink: 1.06 });
    [-1, 1].forEach(s => { mesh(skull, new THREE.SphereGeometry(.08, 10, 8), M(0x10204a), s * .14, .18, 1.42, { cast: false });
      mesh(skull, new THREE.SphereGeometry(.16, 10, 8), M(0x1e4aa0), s * .26, .34, .32, { s: [1, .55, 1.8], ry: s * .2, ink: 1.06 });
      for (let k = 0; k < 6; k++) mesh(skull, new THREE.ConeGeometry(.035, .14, 6), tm, s * .26, -.18, .45 + k * .17, { rx: Math.PI, ink: 1.1 }); });
    const jw = new THREE.Group(); jw.position.set(0, -.15, .1); head.add(jw); mesh(jw, new THREE.BoxGeometry(.54, .14, 1.2), bm, 0, -.05, .6, { ink: 1.05 }); mesh(jw, new THREE.BoxGeometry(.42, .04, 1.05), red, 0, .03, .6);
    [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) mesh(jw, new THREE.ConeGeometry(.035, .13, 6), tm, s * .22, .08, .3 + k * .18, { ink: 1.1 }); });
    for (let k = 0; k < 6; k++) mesh(jw, new THREE.ConeGeometry(.07, .5, 6), M(0xf2eee6), (k - 2.5) * .08, -.3, .3 + Math.abs(k - 2.5) * .05, { rx: Math.PI + .5, ink: 1.08 });
    head.userData.jaw = jw; // golden antlers, long whiskers, a purple mane of flame-fins
    [-1, 1].forEach(s => { const ant = new THREE.Group(); ant.position.set(s * .26, .4, -.3); ant.rotation.set(-1.15, 0, -s * .35); ant.scale.setScalar(.7); head.add(ant); const gm = M(0xe8b84a);
      mesh(ant, new THREE.CylinderGeometry(.04, .07, 1.3, 8), gm, 0, .65, 0, { ink: 1.1 }); [[.35, .7], [.65, -.6], [.95, .6]].forEach(([y, a]) => mesh(ant, new THREE.CylinderGeometry(.025, .045, .5, 6), gm, Math.sin(a) * .2, y + .2, 0, { rz: -a, ink: 1.1 }));
      const wc = new THREE.CatmullRomCurve3([[s * .25, -.15, .95], [s * .9, -.3, .7], [s * 1.5, -.1, -.1], [s * 2.0, -.5, -.9], [s * 2.3, -.2, -1.6]].map(p => new THREE.Vector3(...p)));
      mesh(head, new THREE.TubeGeometry(wc, 30, .03, 6, false), M(0xe8e4d8), 0, 0, 0, {}); });
    for (let k = 0; k < 7; k++) mesh(head, new THREE.ConeGeometry(.1, .7, 6), M(0x8a5ad8, { emissive: 0x2a1060 }), 0, .35 - k * .06, -.4 - k * .22, { rx: -1.7 - k * .05, ink: 1.08 }); }
  if (!KD) { mesh(head, new THREE.SphereGeometry(.55, 20, 14), hm, 0, 0, 0, { s: [1, .8, 1.5], ink: 1.06 }); mesh(head, new THREE.SphereGeometry(.38, 16, 12), hm, 0, -.12, .62, { s: [1, .6, 1.3], ink: 1.06 }); }
  const jaw = KD ? head.userData.jaw : mesh(head, new THREE.SphereGeometry(.34, 14, 10), M(0xc84a4a), 0, -.34, .5, { s: [1, .35, 1.3] });
  [-1, 1].forEach(s => { if (!KD) mesh(head, new THREE.ConeGeometry(.08, .9, 8), M(0xf2e6c8), s * .3, .55, -.3, { rx: -.8, rz: -s * .35, ink: 1.1 }); const e = mesh(head, new THREE.SphereGeometry(KD ? .08 : .11, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd23a }), s * (KD ? .4 : .36), KD ? .24 : .18, KD ? .3 : .42, { cast: false });
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,200,60,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); gl.position.copy(e.position); gl.scale.setScalar(KD ? .28 : .7); head.add(gl);
    for (let k = 0; k < 4; k++) mesh(head, new THREE.ConeGeometry(.06, .5, 5), M(KD ? 0x8a5ad8 : 0xd8323a), s * (.2 + k * .05), .25 - k * .12, -.55 - k * .18, { rx: -1.9, rz: s * .9 }); });
  const N = 220, RS = 12; function setPath(points, rMax = .55, tail = .06) { const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))); const geo = new THREE.TubeGeometry(curve, N, 1, RS, false); const pos = geo.attributes.position;
    for (let i = 0; i <= N; i++) { const u = i / N, c = curve.getPointAt(u), rr = tail + (rMax - tail) * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI / 2), .6) * (u > .92 ? 1 - (u - .92) * 3 : 1);
      for (let j = 0; j <= RS; j++) { const k = i * (RS + 1) + j; pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * rr, c.y + (pos.getY(k) - c.y) * rr, c.z + (pos.getZ(k) - c.z) * rr); } }
    pos.needsUpdate = true; geo.computeVertexNormals(); if (body) { body.geometry.dispose(); body.geometry = geo; ink.geometry = geo; } else { body = new THREE.Mesh(geo, mat); body.castShadow = true; grp.add(body); ink = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x0e1c16, side: THREE.BackSide })); ink.scale.setScalar(1.0); grp.add(ink); }
    const p1 = curve.getPointAt(1), p0 = curve.getPointAt(.985); head.position.copy(p1); head.lookAt(p1.clone().add(p1.clone().sub(p0))); head.scale.setScalar(rMax / .55 * (KD ? 1.35 : 1.15)); }
  return { grp, setPath, jaw, mat }; }

// ---------- sets ----------
export const SETS = {
  // Dojo-ji temple at dusk: gravel courtyard, bell tower with the great bronze bell, main hall up the steps, pines, sakura, lanterns, god-rays, petals
  temple() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe8a884, 34, 120);
    skyDome(scene, [[0, '#2a3664'], [.35, '#6e5a86'], [.62, '#e48a6a'], [.8, '#f8c88a'], [1, '#f8dcae']], { p: [-30, 9, -60], s: 60, col: 'rgba(255,210,150,1)', disc: 3.2, discCol: 0xfff2cc });
    lights(scene, { sky: 0xffd6b8, ground: 0x48406a, hemi: 1.05, sunCol: 0xffb47a, sun: 2.4, sunP: [-22, 14, -30], box: 26, fill: [0x8aa0ff, .35, [14, 8, 20]] });
    const gravel = ground('#c8b89a', { pebbles: 700, scribbles: 90, patches: 18 }, [16, 16], 11);
    mesh(scene, new THREE.PlaneGeometry(160, 160), M(0xffffff, { map: gravel }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
    const flag = stones('#d0c4ac', 1, [1, 1], 12);
    for (let z = 22; z > -8; z -= 1.15) mesh(scene, new THREE.BoxGeometry(1.5 + Math.sin(z * 2) * .1, .08, 1.0), M(0xffffff, { map: flag }), Math.sin(z * .4) * .15, .04, z, { ry: Math.sin(z) * .04 });
    // moss patches and scattered leaves on the gravel
    inst(scene, new THREE.CircleGeometry(1, 10), M(0xffffff), Array.from({ length: 40 }, (_, i) => { const r = rnd(500 + i); return [(r() - .5) * 40, .012, (r() - .4) * 50, 0, -Math.PI / 2, [.6 + r() * 1.6, .4 + r(), 1], 0, r() < .5 ? 0x6a8244 : 0x7a8e4e]; }), { cast: false });
    rocks(scene, 60, [-18, 18, -12, 30], 13); grass(scene, 260, [-20, 20, -14, 32], 14);
    // bell tower (shoro) on a stone base
    const tower = new THREE.Group(); scene.add(tower); mesh(tower, new THREE.BoxGeometry(4.6, .6, 4.6), M(0xffffff, { map: stoneTex }), 0, .3, 0, { ink: true });
    for (let k = 0; k < 3; k++) mesh(tower, new THREE.BoxGeometry(2.2, .2, .5), M(0xffffff, { map: lanternTex }), 0, .1 + k * .2 - .1, 2.6 + k * .4 - .8 + .8, { ink: true });
    const pil = M(0xffffff, { map: pillarTex }); [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]].forEach(([x, z]) => { mesh(tower, new THREE.CylinderGeometry(.16, .19, 4.4, 12), pil, x, 2.8, z, { ink: true }); mesh(tower, new THREE.CylinderGeometry(.3, .3, .22, 12), M(0x6a665e), x, .7, z); });
    [-1.7, 1.7].forEach(z => mesh(tower, new THREE.BoxGeometry(4.0, .24, .26), pil, 0, 4.7, z, { ink: true })); [-1.7, 1.7].forEach(x => mesh(tower, new THREE.BoxGeometry(.26, .24, 4.0), pil, x, 4.7, 0, { ink: true }));
    mesh(tower, new THREE.BoxGeometry(.3, .3, 4.2), M(0x4a3026), 0, 4.95, 0, { ink: true }); roof(tower, 4.6, 4.8, 1.7, M(0xffffff, { map: tileTex }), M(0x6a4030), 0, 5.15, 0);
    const bell = makeBell(); bell.position.set(0, 2.45, 0); tower.add(bell);
    // main hall up a flight of steps
    const hall = new THREE.Group(); hall.position.set(0, 0, -15); scene.add(hall); mesh(hall, new THREE.BoxGeometry(16, 1.4, 10), M(0xffffff, { map: stones('#b4ac9c', 2, [6, 1], 31) }), 0, .7, 0, { ink: true });
    for (let k = 0; k < 6; k++) mesh(hall, new THREE.BoxGeometry(5, .24, .5), M(0xffffff, { map: lanternTex }), 0, .12 + k * .24, 5.2 + (5 - k) * .5, { ink: true });
    for (let i = 0; i < 7; i++) mesh(hall, new THREE.CylinderGeometry(.24, .26, 4.2, 12), pil, -6.6 + i * 2.2, 3.5, 4.2, { ink: true });
    const shoji = ctex(256, 256, (x, w, h) => { x.fillStyle = '#f6e4b8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a22'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); } for (let j = 0; j <= 6; j++) { x.beginPath(); x.moveTo(0, j * h / 6); x.lineTo(w, j * h / 6); x.stroke(); } }, [6, 1]);
    mesh(hall, new THREE.BoxGeometry(14, 3.8, .2), new THREE.MeshToonMaterial({ map: shoji, gradientMap: GRAD, emissive: 0x8a5a20, emissiveIntensity: .6 }), 0, 3.3, 3.2);
    mesh(hall, new THREE.BoxGeometry(14.6, .5, 8.8), M(0x5a3a26), 0, 5.55, 0, { ink: true }); roof(hall, 16, 12, 4.4, M(0xffffff, { map: tileTex }), M(0x6a4030), 0, 5.8, 0);
    // lanterns along the approach, trees, bushes, a pagoda roof peeking, distant mountains
    [[-2.6, 14], [2.6, 14], [-2.6, 7], [2.6, 7], [-3.4, -6], [3.4, -6]].forEach(([x, z], i) => stoneLantern(scene, x, z, 1, true));
    [[-9, 6, 1.3, 1], [9.5, 3, 1.2, 2], [-12, -6, 1.5, 3], [12, -9, 1.4, 4], [-7, 18, 1.1, 5], [10, 16, 1.2, 6], [-15, 12, 1.6, 7], [16, 22, 1.4, 8]].forEach(([x, z, s, sd]) => pine(scene, x, z, s, sd));
    [[-5.5, 2, 1.0, 9], [6, 10, 1.1, 10], [-6, 12, .95, 11], [5.2, -3, 1.2, 12]].forEach(([x, z, s, sd]) => sakuraTree(scene, x, z, s, sd));
    bushes(scene, [[-4.5, 5, 1], [4.6, 4, 1.1], [-8, 10, 1.3], [8, 12, 1.2], [-7.5, -3, 1.4], [7.6, -4, 1.3], [-3.8, 18, 1], [4.2, 20, 1.1]]);
    for (let i = 0; i < 9; i++) mesh(scene, new THREE.ConeGeometry(10 + (i % 3) * 5, 12 + (i % 2) * 7, 7), M(i % 2 ? 0x4a4676 : 0x5a5486), -50 + i * 13, 4, -70 - (i % 3) * 8, { ink: false, cast: false });
    godRays(scene, [-22, 16, -30], [6, -2, 10], 9, 0xffd2a0, .085, 5); clouds(scene, [[-60, 38, -150, 70], [30, 52, -170, 80], [90, 30, -130, 56], [-110, 60, -120, 60]], '#ffe2c4', '#e8949a');
    const pet = particles(scene, 420, [-14, 14, 0, 9, -10, 26], 0xffffff, .16, 21, { map: petalTex, fall: .55, dx: .6, wind: .25 });
    const ms = mist(scene, [[-10, 1.2, -8, 7], [12, 1.5, -12, 8], [0, 1, -24, 10], [-16, 2, 4, 6]], 'rgba(255,226,200,1)', .18);
    scene.userData.occ = occReset(); const bellLight = new THREE.PointLight(0xffc890, 5, 9, 1.6); bellLight.position.set(1.6, 2.2, 2.6); scene.add(bellLight);
    for (let i = 0; i < 9; i++) { const x = -6.4 + i * 1.6, l = mesh(scene, new THREE.SphereGeometry(.24, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff6a3a }), x, 4.9, -10.6, { s: [1, 1.3, 1], cast: false }); const gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,140,80,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .8 })); gs.position.copy(l.position); gs.scale.setScalar(1.6); scene.add(gs); }
    return { scene, bell, tint: 0xfff0e6, rim: 'rgba(255,190,130,.55)', rimDir: -1, update(t) { pet(t); ms(t); } };
  },
  // the innkeeper's house at night: tatami, glowing shoji, andon lamps, a gold screen, a hanging scroll, a moonlit garden through an open door
  inn() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1424); lights(scene, { sky: 0x7a6a8a, ground: 0x2a2030, hemi: .55, sunCol: 0x9ab4ff, sun: 1.2, sunP: [14, 10, -2], box: 10 });
    const tat = tatami('#cfbe7c', [4, 4]);
    mesh(scene, new THREE.PlaneGeometry(14, 14), M(0xffffff, { map: tat }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
    const wood = M(0xffffff, { map: woodGrain('#8a5a34', [3, 1], 41) }), dark = M(0xffffff, { map: woodGrain('#4a2c1c', [1, 1], 42) }), shoji = ctex(256, 256, (x, w, h) => { x.fillStyle = '#fff0c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a2e1a'; x.lineWidth = 7; for (let i = 0; i <= 3; i++) { x.beginPath(); x.moveTo(i * w / 3, 0); x.lineTo(i * w / 3, h); x.stroke(); } for (let j = 0; j <= 5; j++) { x.beginPath(); x.moveTo(0, j * h / 5); x.lineTo(w, j * h / 5); x.stroke(); } }, [4, 1]);
    mesh(scene, new THREE.BoxGeometry(12, 3.4, .2), new THREE.MeshToonMaterial({ map: shoji, gradientMap: GRAD, emissive: 0xffb050, emissiveIntensity: .55 }), 0, 1.7, -5, { cast: false });
    mesh(scene, new THREE.BoxGeometry(.2, 3.4, 10), wood, -6, 1.7, 0); mesh(scene, new THREE.BoxGeometry(12.4, .4, .4), dark, 0, 3.5, -4.9, { ink: true }); for (let i = 0; i < 5; i++) mesh(scene, new THREE.BoxGeometry(.3, 3.4, .3), dark, -6 + i * 3, 1.7, -4.85, { ink: true });
    for (let i = 0; i < 6; i++) mesh(scene, new THREE.BoxGeometry(12.4, .22, .3), dark, 0, 3.6, -4 + i * 1.8);
    const scroll = ctex(128, 384, (x, w, h) => { x.fillStyle = '#efe2c4'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a4a6a'; x.beginPath(); x.moveTo(10, 300); x.lineTo(50, 160); x.lineTo(80, 230); x.lineTo(118, 120); x.lineTo(118, 300); x.fill(); x.fillStyle = '#c8323c'; x.beginPath(); x.arc(84, 70, 16, 0, 7); x.fill(); x.fillStyle = '#5a3a22'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14); }, null);
    mesh(scene, new THREE.PlaneGeometry(.9, 2.4), new THREE.MeshToonMaterial({ map: scroll, gradientMap: GRAD }), -5.85, 2, -1.5, { ry: Math.PI / 2, cast: false });
    const gold = ctex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f2d27a'); g.addColorStop(1, '#c8962e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#2e4a3a'; x.lineWidth = 10; x.beginPath(); x.moveTo(40, 220); x.bezierCurveTo(120, 60, 200, 200, 300, 90); x.stroke(); x.fillStyle = '#2e5a3a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(60 + i * 30, 120 + Math.sin(i) * 40, 16, 8, i, 0, 7); x.fill(); } for (let i = 1; i < 6; i++) { x.fillStyle = 'rgba(90,60,20,.4)'; x.fillRect(i * w / 6, 0, 3, h); } }, null);
    const scr = new THREE.Group(); scr.position.set(-3.2, 0, -3.6); scene.add(scr); for (let i = 0; i < 4; i++) mesh(scr, new THREE.BoxGeometry(.9, 1.8, .05), new THREE.MeshToonMaterial({ map: gold, gradientMap: GRAD }), i * .86, .9, (i % 2) * .25, { ry: (i % 2 ? .4 : -.4) });
    mesh(scene, new THREE.BoxGeometry(1.8, .35, 1.1), M(0x3a2216), 1.6, .3, -1.2, { ink: true }); [[1.2, -1.2], [1.9, -1.0]].forEach(([x, z]) => mesh(scene, new THREE.CylinderGeometry(.08, .06, .12, 12), M(0xe8e2d4), x, .54, z));
    const lamps = [[-4.6, -3.8], [4.4, -3.6], [5.2, 2.5]].map(([x, z]) => { mesh(scene, new THREE.BoxGeometry(.5, .9, .5), new THREE.MeshBasicMaterial({ color: 0xffd290 }), x, .75, z, { cast: false }); mesh(scene, new THREE.BoxGeometry(.56, .06, .56), dark, x, 1.22, z);
      const L = new THREE.PointLight(0xffb060, 9, 9, 1.6); L.position.set(x, 1.1, z); scene.add(L); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,180,90,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .7 })); s.position.set(x, .8, z); s.scale.setScalar(2.2); scene.add(s); return L; });
    // moonlit garden through the open side: bamboo, a lantern, moon
    const gard = new THREE.Group(); gard.position.set(9, 0, 0); scene.add(gard); mesh(gard, new THREE.PlaneGeometry(14, 20), M(0x2a3a3a), 2, 0, 0, { rx: -Math.PI / 2, cast: false });
    for (let i = 0; i < 26; i++) { const r = rnd(70 + i); mesh(gard, new THREE.CylinderGeometry(.06, .07, 8, 6), M(0x4a7a5a), r() * 6, 4, -8 + r() * 16); } stoneLantern(gard, 1.5, -2, 1, true);
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(220,230,255,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); moon.position.set(22, 9, -6); moon.scale.setScalar(10); scene.add(moon);
    const motes = particles(scene, 90, [-5, 5, .3, 3, -4, 4], 0xffd8a0, .05, 31, { hover: true, add: true, op: .7 });
    scene.userData.occ = occReset(); return { scene, tint: 0xffe2c4, rim: 'rgba(150,180,255,.5)', rimDir: 1, update(t) { motes(t); lamps.forEach((L, i) => L.intensity = 8.5 + Math.sin(t * 9 + i * 2) * .8); } };
  },
  // the road to Kumano: a dirt road between giant cedars, ferns, jizo statues, roots, god-rays and falling leaves at sunset
  road() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd88a5a, 18, 85); skyDome(scene, [[0, '#4a3a64'], [.5, '#c8705a'], [.8, '#f2a66a'], [1, '#f6c88e']], { p: [10, 8, -60], s: 50, col: 'rgba(255,190,120,1)' });
    lights(scene, { sky: 0xffc8a0, ground: 0x3a3048, hemi: .9, sunCol: 0xffa060, sun: 2.4, sunP: [14, 10, -30], box: 24 });
    const dirt = ground('#a07a52', { pebbles: 260, scribbles: 120, leaves: 50, leafCols: ['#d8742e', '#b4521e', '#e8a03a'] }, [.5, 14], 51);
    mesh(scene, new THREE.PlaneGeometry(4.2, 120), M(0xffffff, { map: dirt }), 0, .01, -20, { rx: -Math.PI / 2, cast: false });
    const forestFloor = ground('#56703a', { tufts: 520, leaves: 140, leafCols: ['#d8742e', '#b4521e', '#e8a03a'], patches: 22 }, [16, 16], 52); mesh(scene, new THREE.PlaneGeometry(160, 160), M(0xffffff, { map: forestFloor }), 0, 0, -20, { rx: -Math.PI / 2, cast: false });
    const r = rnd(53), trunks = []; for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, x = sd * (3.2 + r() * 14), z = 20 - r() * 90; trunks.push([x, 9, z, r() * 6, 0, [1 + r() * .8, 1, 1 + r() * .8]]); }
    inst(scene, new THREE.CylinderGeometry(.42, .6, 18, 10), M(0xffffff, { map: barkTex }), trunks, { occ: 1.0, occH: 4, tall: true });
    inst(scene, new THREE.IcosahedronGeometry(3.2, 1), M(0xffffff, { map: canopyTex }), trunks.map(p => [p[0], 15 + r() * 4, p[2], r() * 6, 0, [1.3, .7, 1.3]]));
    const fernG = new THREE.PlaneGeometry(1, .6); fernG.translate(0, .3, 0); const fernT = ctex(128, 64, (x, w, h) => { x.strokeStyle = '#5a8a44'; x.lineWidth = 3; x.beginPath(); x.moveTo(4, h - 4); x.quadraticCurveTo(w / 2, 4, w - 4, h * .4); x.stroke(); for (let i = 1; i < 14; i++) { const px = 4 + i * 8, py = h - 4 - i * 3.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 4, py - 12); x.moveTo(px, py); x.lineTo(px + 6, py + 8); x.stroke(); } }, null);
    const fernM = new THREE.MeshToonMaterial({ map: fernT, gradientMap: GRAD, transparent: true, alphaTest: .3, side: THREE.DoubleSide }); const ferns = []; for (let i = 0; i < 200; i++) { const sd = i % 2 ? 1 : -1; ferns.push([sd * (2.3 + r() * 6), 0, 20 - r() * 70, r() * 6, 0, .8 + r() * 1.2]); } inst(scene, fernG, fernM, ferns, { cast: false, occ: .7, occH: .6 });
    rocks(scene, 70, [-9, 9, -50, 20], 54, 0x7a766a); grass(scene, 300, [-10, 10, -50, 20], 55, [0x5a7a3a, 0x7a8a44, 0x8a7a3a], .45);
    [[-2.6, 6], [2.7, -6], [-2.8, -18]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mesh(g, new THREE.CapsuleGeometry(.22, .4, 4, 10), M(0xffffff, { map: lanternTex }), 0, .45, 0, { ink: true }); mesh(g, new THREE.SphereGeometry(.2, 12, 10), M(0xffffff, { map: lanternTex }), 0, .98, 0, { ink: true });
      mesh(g, new THREE.ConeGeometry(.3, .34, 12, 1, true), new THREE.MeshToonMaterial({ color: 0xc8323a, gradientMap: GRAD, side: THREE.DoubleSide }), 0, .66, .02, { rx: Math.PI }); });
    godRays(scene, [14, 18, -30], [-4, -2, 4], 12, 0xffc890, .09, 56); clouds(scene, [[-40, 46, -160, 70], [50, 40, -150, 60], [0, 62, -190, 90]], '#ffd2b0', '#d88a8a');
    const lv = particles(scene, 260, [-8, 8, 0, 8, -30, 16], 0xffffff, .18, 57, { map: leafTex, fall: .6, dx: .8, wind: -.2 });
    const ms = mist(scene, [[-6, 1, -20, 8], [6, 1.4, -30, 9], [0, 1, -40, 12]], 'rgba(255,214,180,1)', .2);
    scene.userData.occ = occReset(); return { scene, tint: 0xffe8d8, rim: 'rgba(255,170,90,.6)', rimDir: 1, update(t) { lv(t); ms(t); } };
  },
  // the Hidaka river at night: moonlit water, reeds, rocks, a ferry boat at a wooden pier, mist, fireflies
  river() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1c2a48, 22, 95); skyDome(scene, [[0, '#060a1c'], [.5, '#14224a'], [.85, '#3a4a7a'], [1, '#5a6a92']], { p: [-12, 16, -60], s: 46, col: 'rgba(200,220,255,1)', disc: 3.4, discCol: 0xf4f6ff });
    lights(scene, { sky: 0x8aa0e0, ground: 0x10182a, hemi: .75, sunCol: 0xaac4ff, sun: 1.6, sunP: [-12, 16, -40], box: 26 });
    const stars = new THREE.BufferGeometry(), sp = []; const r = rnd(61); for (let i = 0; i < 500; i++) { const a = r() * 6.28, e = .15 + r() * 1.2; sp.push(Math.cos(a) * 250 * Math.cos(e), 250 * Math.sin(e), Math.sin(a) * 250 * Math.cos(e)); }
    stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, fog: false, sizeAttenuation: false })));
    const nrm = ctex(256, 256, (x, w, h) => { const im = x.createImageData(w, h), rr = rnd(62); for (let i = 0; i < w * h; i++) { const v = Math.sin((i % w) * .12 + Math.sin(Math.floor(i / w) * .08) * 3) * 40; im.data[i * 4] = 128 + v + rr() * 20; im.data[i * 4 + 1] = 128 + v * .6; im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); }, [18, 18], false);
    const wt = waterTex('#2a4a82', [14, 14]), water = M(0xffffff, { map: wt });
    mesh(scene, new THREE.PlaneGeometry(200, 200), water, 0, -.05, 0, { rx: -Math.PI / 2, cast: false });
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 60), new THREE.MeshBasicMaterial({ map: glowTex('rgba(220,230,255,1)'), transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glint.rotation.x = -Math.PI / 2; glint.rotation.z = .2; glint.position.set(-4, .02, -30); scene.add(glint);
    const bank = ground('#4a6040', { tufts: 600, pebbles: 120, patches: 20 }, [8, 1.4], 63); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(80, .6, 14), M(0xffffff, { map: bank }), 0, .1, sd * 16, { cast: false }));
    const reedG = new THREE.ConeGeometry(.03, 1, 3); reedG.translate(0, .5, 0); const reeds = []; for (let i = 0; i < 700; i++) { const sd = i % 2 ? 1 : -1; reeds.push([(r() - .5) * 60, .3, sd * (9.4 + r() * 2.8), r() * 6, (r() - .5) * .4, [1, 1 + r() * 1.4, 1], (r() - .5) * .3, r() < .5 ? 0x5a7a4a : 0x7a8a54]); } inst(scene, reedG, M(0xffffff), reeds, { cast: false, occ: .35, occH: 1.2 });
    rocks(scene, 40, [-25, 25, 7, 11], 64, 0x5a5e66); rocks(scene, 40, [-25, 25, -11, -7], 65, 0x5a5e66);
    const pier = new THREE.Group(); pier.position.set(3, 0, 8); scene.add(pier); mesh(pier, new THREE.BoxGeometry(2.2, .14, 6), M(0xffffff, { map: woodTex }), 0, .55, -2.5, { ink: true }); for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => mesh(pier, new THREE.CylinderGeometry(.1, .1, 1.6, 8), M(0xffffff, { map: woodGrain('#5a3a24', [1, 1], 44) }), sd * 1, .1, -i * 1.8, { ink: true }));
    stoneLantern(pier, -1.4, .4, .7, true);
    const boat = new THREE.Group(); boat.position.set(1.0, .08, 2.8); scene.add(boat); const hs = new THREE.Shape(); hs.moveTo(-2.6, .5); hs.quadraticCurveTo(-2.2, -.2, -1.4, -.3); hs.lineTo(1.6, -.3); hs.quadraticCurveTo(2.5, -.1, 2.9, .6); hs.lineTo(-2.6, .5);
    const hull = new THREE.ExtrudeGeometry(hs, { depth: 1.1, bevelEnabled: false }); hull.translate(0, 0, -.55); mesh(boat, hull, M(0xffffff, { map: woodTex }), 0, 0, 0, { ink: true }); mesh(boat, new THREE.CylinderGeometry(.04, .04, 3.4, 6), M(0x4a3020), -1.8, 1.4, 0, { rz: .35 });
    clouds(scene, [[-50, 40, -150, 70], [40, 56, -170, 80], [100, 34, -120, 56]], '#5a6a9a', '#2a3460'); const fire = particles(scene, 80, [-12, 12, .4, 2.6, -8, 12], 0xc8ff9a, .08, 66, { hover: true, add: true, twinkle: true });
    const ms = mist(scene, [[-10, .6, -4, 9], [10, .8, -10, 10], [0, .5, -20, 12], [-14, .7, 6, 8]], 'rgba(180,200,240,1)', .2);
    scene.userData.occ = occReset(); return { scene, boat, water, tint: 0xd6e0ff, rim: 'rgba(170,200,255,.6)', rimDir: -1, update(t) { wt.offset.set(t * .012, t * .02); fire(t); ms(t); boat.position.y = .08 + Math.sin(t * 1.3) * .05; boat.rotation.z = Math.sin(t * 1.1) * .03; } };
  },
};
