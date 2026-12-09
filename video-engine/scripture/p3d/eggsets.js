// OP04 Vegapunk sets: the Egghead lab (pastel future lab), Punk Records (the giant brain), the Mother Flame chamber,
// the Lulusia Kingdom island (and what happens to it), Egghead island from outside, a town square for the broadcast, and a One Piece world globe.
// Shot options read here (animated values like the engine's): o.brainS, o.brainPulse, o.flameK, o.steal, o.strike, o.gone, o.sink, o.holo
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, particles, mist, clouds, ctex, inst, glowTex } from './sets3d.js';
import { ground, stones, water, roofTiles, cloud as cloudTex } from './drawtex.js';

const E = { lin: x => x, io: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, o: x => 1 - Math.pow(1 - x, 3), i: x => x * x * x };
const cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
export function av(v, lt, d = 0) { if (v == null) return d; if (typeof v !== 'object' || Array.isArray(v)) return v; if (v.osc) { const [c, a, hz, ph] = v.osc; return c + a * Math.sin(lt * hz * Math.PI * 2 + (ph || 0)); }
  if (v.k) { const K = v.k, f = E[v.e || 'io']; if (lt <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (lt <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], f((lt - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; }
  if ('a' in v) { const k = cl((lt - (v.t0 || 0)) / ((v.t1 ?? 1) - (v.t0 || 0))); return lerp(v.a, v.b, (E[v.e || 'io'])(k)); } return d; }
const Glow = (col, op = 1) => new THREE.SpriteMaterial({ map: glowTex(col), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op, fog: false });
const Emi = (c, i = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });

// ---------- textures ----------
const hexFloor = (base, line, rep) => ctex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 3; const r = 32, dx = r * 1.5, dy = r * Math.sqrt(3);
  for (let i = -1; i < w / dx + 1; i++) for (let j = -1; j < h / dy + 1; j++) { const cx = i * dx, cy = j * dy + (i % 2 ? dy / 2 : 0); x.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.stroke(); } }, rep);
const gridTex = (base, line, rep) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); x.globalAlpha = .4; x.lineWidth = 2; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); }, rep);
// lab screens: a chart, a DNA helix, a brain scan, an apple logo with PUNK, a world map, code
function screenTex(kind, seed) { return ctex(512, 320, (x, w, h) => { const r = rnd(seed); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e2a4a'); g.addColorStop(1, '#0a1a34'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(120,230,255,.25)'; x.lineWidth = 1; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = '#7ef0ff'; x.fillStyle = '#7ef0ff';
  if (kind === 'chart') { x.beginPath(); for (let i = 0; i <= 12; i++) x.lineTo(30 + i * 38, 250 - i * 14 - r() * 50); x.stroke(); x.fillStyle = '#ff8ac8'; for (let i = 0; i < 8; i++) x.fillRect(40 + i * 56, 290 - (40 + r() * 120), 30, 40 + r() * 120); }
  if (kind === 'dna') { for (let i = 0; i < 40; i++) { const y = 20 + i * 7, a = i * .35; x.fillStyle = '#7ef0ff'; x.beginPath(); x.arc(256 + Math.sin(a) * 90, y, 7, 0, 7); x.fill(); x.fillStyle = '#ff8ac8'; x.beginPath(); x.arc(256 - Math.sin(a) * 90, y, 7, 0, 7); x.fill(); if (i % 3 === 0) { x.lineWidth = 3; x.beginPath(); x.moveTo(256 + Math.sin(a) * 90, y); x.lineTo(256 - Math.sin(a) * 90, y); x.stroke(); } } }
  if (kind === 'brain') { x.strokeStyle = '#ff9ad0'; x.lineWidth = 7; x.beginPath(); x.ellipse(256, 160, 150, 105, 0, 0, 7); x.stroke(); x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(140 + i * 28, 80 + r() * 30); x.bezierCurveTo(120 + i * 30, 140, 170 + i * 26, 170, 140 + i * 30, 240); x.stroke(); } x.fillStyle = '#7ef0ff'; x.font = '900 34px Nunito, sans-serif'; x.fillText('NOMI NOMI', 160, 300); }
  if (kind === 'apple') { x.fillStyle = '#ff4a5a'; x.beginPath(); x.arc(220, 150, 80, 0, 7); x.arc(292, 150, 80, 0, 7); x.fill(); x.fillStyle = '#5ad05a'; x.beginPath(); x.ellipse(290, 50, 40, 18, -.5, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 64px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('PUNK', 256, 300); }
  if (kind === 'map') { x.fillStyle = 'rgba(126,240,255,.5)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(40 + r() * 430, 40 + r() * 240, 10 + r() * 30, 8 + r() * 20, r() * 3, 0, 7); x.fill(); } x.strokeStyle = '#ff6a6a'; x.lineWidth = 10; x.beginPath(); x.moveTo(256, 0); x.lineTo(256, h); x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 160); x.lineTo(w, 160); x.stroke(); }
  if (kind === 'code') { x.font = '700 22px monospace'; for (let i = 0; i < 12; i++) { x.fillStyle = ['#7ef0ff', '#ff8ac8', '#ffd23f'][i % 3]; x.fillText('> ' + Array.from({ length: 6 + (r() * 14 | 0) }, () => '01#@=+*'[(r() * 7) | 0]).join(''), 24, 32 + i * 24); } }
  if (kind === 'flame') { const gg = x.createRadialGradient(256, 170, 10, 256, 170, 140); gg.addColorStop(0, '#fff6c8'); gg.addColorStop(.4, '#ffb13a'); gg.addColorStop(1, 'rgba(255,80,20,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.font = '900 34px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('MOTHER FLAME', 256, 300); }
  }, null); }

// ---------- the Egghead lab ----------
function labSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf2e8ff, 18, 60); const ups = [];
  skyDome(scene, [[0, '#9ad8ff'], [.6, '#cfe8ff'], [1, '#ffe8f6']], null);
  lights(scene, { sky: 0xf4f0ff, ground: 0xb898d8, hemi: 1.0, sunCol: 0xfff0e4, sun: 1.6, sunP: [6, 14, 12], box: 16, flat: false });
  mesh(scene, new THREE.PlaneGeometry(60, 60), M(0xffffff, { map: hexFloor('#f6f2fa', '#c8d8f0', [10, 10]) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  // curved back wall with panels and screens, and a big egg-shaped window in the middle
  const wall = M(0xffffff, { map: gridTex('#fbf6fa', '#e8d6ee', [14, 3]), side: THREE.BackSide });
  mesh(scene, new THREE.CylinderGeometry(10, 10, 9, 48, 1, true, -Math.PI * .5, Math.PI), wall, 0, 4.5, 2, { cast: false, ry: Math.PI });
  const win = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), Emi(0xbfe6ff)); win.scale.set(2.2, 3.0, .1); win.position.set(0, 4.4, -7.85); scene.add(win);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 8, 40), M(0xff8ac8)); rim.scale.set(2.25, 3.05, 1); rim.position.set(0, 4.4, -7.8); scene.add(rim);
  const sky2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.6), new THREE.MeshBasicMaterial({ map: cloudTex('#ffffff', '#cfe6ff', 77), transparent: true, toneMapped: false, fog: false })); sky2.position.set(.3, 4.2, -7.8); scene.add(sky2);
  const kinds = ['chart', 'dna', 'brain', 'apple', 'map', 'code', 'flame', 'chart'], scr = [];
  kinds.forEach((k, i) => { const a = -1.25 + i * (2.5 / (kinds.length - 1)); if (Math.abs(a) < .32) return; const x = Math.sin(a) * 9.7, z = 2 - Math.cos(a) * 9.7, y = 3.2 + (i % 2) * 1.6;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: screenTex(k, 300 + i), toneMapped: false, fog: false })); m.position.set(x, y, z); m.lookAt(0, y, 2); scene.add(m); scr.push(m);
    const fr = mesh(scene, new THREE.BoxGeometry(2.6, 1.7, .08), M(0xe8e2f0), x, y, z, { cast: false }); fr.lookAt(0, y, 2); fr.translateZ(-.06); });
  // benches with flasks and glowing liquids
  const bench = M(0xffffff), top = M(0xd8f0ff), liq = [0x7ef0ff, 0xff8ac8, 0xffd23f, 0x9aff8a];
  [[-4.4, -3.2, .5], [4.4, -3.2, -.5], [-5.2, 1.0, .9], [5.2, 1.0, -.9]].forEach(([x, z, ry], i) => { mesh(scene, new THREE.BoxGeometry(2.6, .9, .9), bench, x, .45, z, { ry, ink: 1.02 }); mesh(scene, new THREE.BoxGeometry(2.8, .1, 1.0), top, x, .95, z, { ry });
    for (let k = 0; k < 3; k++) { const fx = x + (k - 1) * .7 * Math.cos(ry), fz = z - (k - 1) * .7 * Math.sin(ry); mesh(scene, new THREE.CylinderGeometry(.06, .06, .3, 10), new THREE.MeshToonMaterial({ color: 0xffffff, transparent: true, opacity: .5 }), fx, 1.25, fz);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10), Emi(liq[(i + k) % 4])); b.position.set(fx, 1.1, fz); scene.add(b); const s = new THREE.Sprite(Glow('rgba(160,240,255,1)', .5)); s.position.set(fx, 1.15, fz); s.scale.setScalar(.9); scene.add(s); } });
  // floating hologram rings and a hovering egg drone
  const rings = []; [[-3, 3.4, -4, .8, 0x7ef0ff], [3.4, 2.6, -4.6, .6, 0xff8ac8], [0, 7.2, -5, 1.2, 0x7ef0ff]].forEach(([x, y, z, r, c]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 48), Emi(c)); t.position.set(x, y, z); scene.add(t); rings.push(t);
    const t2 = new THREE.Mesh(new THREE.TorusGeometry(r * .7, .02, 6, 40), Emi(c)); t2.position.set(x, y, z); scene.add(t2); rings.push(t2); });
  const drone = new THREE.Group(); scene.add(drone); mesh(drone, new THREE.SphereGeometry(.35, 20, 14), M(0xffffff), 0, 0, 0, { s: [1, 1.25, 1], ink: 1.04 }); const eye = new THREE.Mesh(new THREE.CircleGeometry(.12, 20), Emi(0x7ef0ff)); eye.position.set(0, .05, .34); drone.add(eye);
  // ceiling light strips
  for (let i = -2; i <= 2; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.15, .06, 8), Emi(0xffffff)); s.position.set(i * 2.2, 8.8, -2); scene.add(s); }
  const motes = particles(scene, 160, [-9, 9, .3, 8, -8, 4], 0x9af4ff, .07, 401, { hover: true, add: true });
  ups.push((t, sh, lt) => { rings.forEach((r, i) => { r.rotation.x = t * (.4 + i * .1); r.rotation.y = t * (.6 - i * .07); }); drone.position.set(2.6 + Math.sin(t * .7) * .6, 3.4 + Math.sin(t * 1.9) * .2, -2.4); drone.rotation.y = Math.sin(t * .8) * .6; motes(t); scr.forEach((m, i) => m.material.color.setScalar(.85 + .15 * Math.sin(t * 6 + i * 2))); });
  scene.userData.occ = occReset(); return { scene, tint: 0xffffff, rim: 'rgba(170,240,255,.85)', rimDir: 1, shade: 'rgba(90,70,150,.26)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- Punk Records: the giant brain ----------
function brainGeo() { const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 11 + Math.sin(v.y * 7) * 2) * Math.sin(v.y * 9 + Math.cos(v.z * 8) * 2) * Math.sin(v.z * 10 + v.x * 3), fis = Math.exp(-Math.pow(v.x / .06, 2)) * .14 * (v.y > -.2 ? 1 : 0);
    const k = 1 + n * .055 - fis; v.multiplyScalar(k); v.y *= .82; v.z *= 1.12; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
const gyriTex = () => ctex(1024, 512, (x, w, h) => { x.fillStyle = '#f4a2bc'; x.fillRect(0, 0, w, h); const r = rnd(55); x.lineCap = 'round';
  for (let i = 0; i < 160; i++) { let px = r() * w, py = r() * h, a = r() * 6; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { a += (r() - .5) * 1.6; px += Math.cos(a) * 14; py += Math.sin(a) * 14; x.lineTo(px, py); } x.strokeStyle = 'rgba(170,60,100,.55)'; x.lineWidth = 6; x.stroke(); x.strokeStyle = 'rgba(255,220,232,.45)'; x.lineWidth = 2; x.stroke(); } }, null);
function recordsSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1030, 14, 60); const ups = [];
  skyDome(scene, [[0, '#04081c'], [.6, '#0a1840'], [1, '#1a2a6a']], null);
  lights(scene, { sky: 0x8ab0ff, ground: 0x2a1a4a, hemi: .9, sunCol: 0xffd0ea, sun: 1.3, sunP: [5, 12, 9], box: 14 });
  mesh(scene, new THREE.PlaneGeometry(80, 80), M(0xffffff, { map: gridTex('#0e1838', '#3ad0ff', [30, 30]), emissive: 0x0a1a3a }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const brain = new THREE.Group(); brain.position.set(0, 4.6, -4); scene.add(brain);
  const bm = new THREE.MeshToonMaterial({ color: 0xffffff, map: gyriTex(), emissive: 0x9a2a5e, gradientMap: null });
  const bmesh = new THREE.Mesh(brainGeo(), bm); bmesh.castShadow = true; brain.add(bmesh); const ink = new THREE.Mesh(bmesh.geometry, new THREE.MeshBasicMaterial({ color: 0x2a0818, side: THREE.BackSide })); ink.scale.setScalar(1.025); brain.add(ink);
  const halo = new THREE.Sprite(Glow('rgba(255,120,200,1)', .55)); halo.scale.setScalar(9); brain.add(halo);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 24), new THREE.MeshToonMaterial({ color: 0xbff0ff, transparent: true, opacity: .14, depthWrite: false })); brain.add(glass);
  // cables down to the floor and orbiting data rings
  const cab = M(0x3a4060); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, pts = [new THREE.Vector3(Math.cos(a) * .9, 4.0, -4 + Math.sin(a) * .9), new THREE.Vector3(Math.cos(a) * 2.6, 1.6, -4 + Math.sin(a) * 2.6), new THREE.Vector3(Math.cos(a) * 4.2, 0, -4 + Math.sin(a) * 4.2)];
    mesh(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .09, 8), cab, 0, 0, 0, { ink: false }); const tip = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), Emi(0x3ad0ff)); tip.position.copy(pts[2]); scene.add(tip); }
  const orb = []; [[3.0, 0x3ad0ff], [3.6, 0xff6ac8], [4.3, 0x3ad0ff]].forEach(([r, c], i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .035, 6, 80), Emi(c)); t.rotation.x = Math.PI / 2 + (i - 1) * .3; brain.add(t); orb.push(t); });
  // floating data panels
  const pan = []; for (let i = 0; i < 10; i++) { const r = rnd(500 + i), a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .75), new THREE.MeshBasicMaterial({ map: screenTex(['chart', 'dna', 'code', 'map', 'brain'][i % 5], 520 + i), transparent: true, opacity: .8, toneMapped: false, fog: false, side: THREE.DoubleSide }));
    m.userData = { a, r: 5.6 + r() * 1.2, y: 2 + r() * 5 }; scene.add(m); pan.push(m); }
  const data = particles(scene, 260, [-10, 10, 0, 10, -14, 4], 0x7ef0ff, .08, 503, { rise: .8, add: true, dx: .05, dz: .05 });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, S = av(o.brainS, lt, 1), pu = av(o.brainPulse, lt, 0); bmesh.scale.setScalar(S * 2.4 * (1 + .015 * Math.sin(t * 3) + pu * .05 * Math.max(0, Math.sin(t * 7)))); ink.scale.copy(bmesh.scale).multiplyScalar(1.025); glass.scale.setScalar(S * 2.6); glass.visible = S > 1.2;
    halo.scale.setScalar(9 * S); brain.rotation.y = t * .12; brain.position.y = 4.6 + Math.sin(t * .8) * .15; orb.forEach((r, i) => r.rotation.z = t * (.3 + i * .15) * (i % 2 ? -1 : 1));
    pan.forEach((m, i) => { const a = m.userData.a + t * .08; m.position.set(Math.cos(a) * m.userData.r, m.userData.y + Math.sin(t + i) * .2, -4 + Math.sin(a) * m.userData.r); m.lookAt(0, m.userData.y, -4); }); data(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xf0f4ff, rim: 'rgba(120,220,255,.9)', rimDir: -1, shade: 'rgba(20,20,80,.4)', noDrawn: false, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- the Mother Flame chamber ----------
function flameSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a0c10, 12, 50); const ups = [];
  skyDome(scene, [[0, '#0c0608'], [.6, '#2a1012'], [1, '#5a2414']], null);
  lights(scene, { sky: 0xffb890, ground: 0x2a1018, hemi: .7, sunCol: 0xffa060, sun: 1.0, sunP: [-6, 12, 8], box: 14 });
  mesh(scene, new THREE.PlaneGeometry(60, 60), M(0xffffff, { map: gridTex('#2a2026', '#5a3a30', [24, 24]) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const cap = new THREE.Group(); cap.position.set(0, 0, -2.5); scene.add(cap); const metal = M(0x8a8a98);
  mesh(cap, new THREE.CylinderGeometry(1.7, 1.9, .7, 32), metal, 0, .35, 0, { ink: 1.02 }); mesh(cap, new THREE.CylinderGeometry(1.7, 1.5, .6, 32), metal, 0, 4.4, 0, { ink: 1.02 });
  [[1.75, .75], [1.75, 4.1]].forEach(([r, y]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .06, 8, 48), Emi(0xffb13a)); t.rotation.x = Math.PI / 2; t.position.y = y; cap.add(t); });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 3.4, 40, 1, true), new THREE.MeshToonMaterial({ color: 0xffe8c8, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 2.4; cap.add(glass);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; mesh(cap, new THREE.BoxGeometry(.16, 3.6, .16), metal, Math.cos(a) * 1.5, 2.4, Math.sin(a) * 1.5); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 16), Emi(0xfff2c0)); core.position.y = 2.4; cap.add(core);
  const fl = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(Glow(['rgba(255,240,190,1)', 'rgba(255,170,60,1)', 'rgba(255,100,30,1)'][i % 3], .9)); s.position.y = 2.4; cap.add(s); fl.push(s); }
  const pl = new THREE.PointLight(0xff9a40, 30, 14, 1.6); pl.position.set(0, 2.4, -1.5); scene.add(pl);
  // the stolen piece (a small flame that drifts out)
  const piece = new THREE.Group(); scene.add(piece); const pc = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), Emi(0xfff0b0)); piece.add(pc); const ps = new THREE.Sprite(Glow('rgba(255,170,60,1)', .9)); ps.scale.setScalar(1.4); piece.add(ps);
  // pipes and machines around the walls
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4, x = Math.sin(a) * 9, z = -2.5 - Math.cos(a) * 9; mesh(scene, new THREE.BoxGeometry(1.6, 3 + (i % 3), 1.2), M(0x4a4048), x, (3 + (i % 3)) / 2, z, { ry: -a, ink: 1.02 });
    const l = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), Emi(i % 2 ? 0xffb13a : 0x7ef0ff)); l.position.set(x, 2, z); l.lookAt(0, 2, -2.5); l.translateZ(.62); scene.add(l); }
  const embers = particles(scene, 140, [-6, 6, 0, 7, -8, 3], 0xffa040, .09, 601, { rise: .9, add: true });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.flameK, lt, 1), st = av(o.steal, lt, 0); fl.forEach((s, i) => { const f = 1 + .25 * Math.sin(t * (7 + i) + i * 2); s.scale.setScalar((1.6 + i * .5) * f * k); });
    core.scale.setScalar(k * (1 + .08 * Math.sin(t * 11))); pl.intensity = 30 * k * (1 + .15 * Math.sin(t * 13)); piece.visible = st > .01; piece.position.set(lerp(0, 2.6, E.io(cl(st))), 2.4 + Math.sin(st * Math.PI) * .9, lerp(-2.5, 1.2, E.io(cl(st)))); ps.scale.setScalar(1.4 * (1 + .2 * Math.sin(t * 14))); embers(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e4, rim: 'rgba(255,170,90,.95)', rimDir: -1, shade: 'rgba(60,10,20,.42)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- a kingdom on an island at sea (Lulusia) ----------
function townOn(par, r0, n, seed, castle) { const r = rnd(seed), wall = [0xf2e6d0, 0xe8d8c0, 0xf6ecdc, 0xe0d0b8], roofC = [0xc8463a, 0x3a6ab8, 0xd88a3a, 0x4a8a5a];
  const bx = [], rf = []; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 1.2 + r() * r0, x = Math.cos(a) * d, z = Math.sin(a) * d, s = .6 + r() * .5; bx.push([x, s * .5, z, r() * 6, 0, [s, s, s * .9], 0, wall[i % 4]]); rf.push([x, s + s * .3, z, r() * 6, 0, [s * .8, s * .6, s * .8], 0, roofC[i % 4]]); }
  inst(par, new THREE.BoxGeometry(1, 1, 1), M(0xffffff), bx); inst(par, new THREE.ConeGeometry(.9, 1, 4), M(0xffffff), rf);
  if (castle) { const st = M(0xf0e8dc); mesh(par, new THREE.BoxGeometry(2.2, 2.4, 2.2), st, 0, 1.2, 0, { ink: 1.02 }); [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => { mesh(par, new THREE.CylinderGeometry(.45, .5, 3.4, 14), st, x, 1.7, z, { ink: 1.03 }); mesh(par, new THREE.ConeGeometry(.6, 1.1, 14), M(0x3a6ab8), x, 3.95, z); });
    mesh(par, new THREE.CylinderGeometry(.6, .7, 4.6, 16), st, 0, 2.3, 0, { ink: 1.03 }); mesh(par, new THREE.ConeGeometry(.85, 1.6, 16), M(0xc8463a), 0, 5.4, 0); const fl = mesh(par, new THREE.PlaneGeometry(.7, .4), M(0xffd23f, { side: THREE.DoubleSide }), .35, 6.4, 0); mesh(par, new THREE.CylinderGeometry(.02, .02, 1.2), M(0x3a2a22), 0, 6.3, 0); } }
function islandSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe6ff, 30, 150); const ups = [];
  skyDome(scene, [[0, '#4a8ad8'], [.6, '#9acaf2'], [1, '#e8f4ff']], { p: [40, 40, -120], s: 50, col: 'rgba(255,250,220,1)', disc: 4, discCol: 0xfffaf0 });
  lights(scene, { sky: 0xe8f4ff, ground: 0x3a6a8a, hemi: 1.2, sunCol: 0xfff0d8, sun: 2.2, sunP: [16, 20, 10], box: 26 });
  const sea = mesh(scene, new THREE.PlaneGeometry(400, 400), M(0xffffff, { map: water('#2a7ac8', [40, 40], 701) }), 0, -.1, 0, { rx: -Math.PI / 2, cast: false });
  const isl = new THREE.Group(); scene.add(isl);
  mesh(isl, new THREE.CylinderGeometry(9, 10.5, 1.2, 40), M(0xe8d49c), 0, -.3, 0, { cast: false }); mesh(isl, new THREE.CylinderGeometry(8, 8.8, .6, 40), M(0xffffff, { map: ground('#6aa84a', { patches: 20, scribbles: 40 }, [4, 4], 702) }), 0, .3, 0, { cast: false });
  const town = new THREE.Group(); town.position.y = .6; isl.add(town); townOn(town, 6, 46, 703, true);
  // the strike: a column of light from the sky, then a crater full of sea
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 120, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); beam.position.y = 60; scene.add(beam);
  const flare = new THREE.Sprite(Glow('rgba(255,240,200,1)', 0)); flare.scale.setScalar(40); flare.position.y = 2; scene.add(flare);
  const crater = new THREE.Mesh(new THREE.RingGeometry(3, 11.5, 48), new THREE.MeshToonMaterial({ color: 0x2a2224, transparent: true, opacity: 0 })); crater.rotation.x = -Math.PI / 2; crater.position.y = .02; scene.add(crater);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(10.8, 48), M(0xffffff, { map: water('#1a5aa0', [6, 6], 705), transparent: true, opacity: 0 })); hole.rotation.x = -Math.PI / 2; hole.position.y = .05; scene.add(hole);
  const cl1 = clouds(scene, [[-40, 18, -70, 22], [30, 22, -90, 26], [70, 16, -60, 18], [-80, 20, -40, 20]], '#ffffff', '#d8e6f8');
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.strike, lt, 0), g = av(o.gone, lt, 0); beam.material.opacity = k * .85; beam.scale.set(.5 + k * 5, 1, .5 + k * 5); flare.material.opacity = Math.min(1, k * .9) * .55 * (1 - g * .7); flare.scale.setScalar(10 + k * 26);
    isl.visible = g < .98; isl.position.y = -g * 2.2; isl.scale.setScalar(1 - g * .25); crater.material.opacity = Math.min(1, g * 2) * .9; hole.material.opacity = cl(g * 1.6 - .2); sea.material.map.offset.set(t * .01, t * .006); });
  scene.userData.occ = occReset(); return { scene, tint: 0xffffff, rim: 'rgba(255,240,210,.8)', rimDir: 1, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- Egghead from outside: a futuristic island under a giant egg ----------
function eggheadSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf4e6ff, 40, 220); const ups = [];
  skyDome(scene, [[0, '#6ab0f0'], [.55, '#b8dcff'], [.85, '#ffd8ee'], [1, '#fff0e0']], { p: [-50, 50, -140], s: 60, col: 'rgba(255,240,220,1)' });
  lights(scene, { sky: 0xf4f0ff, ground: 0x6a7ab8, hemi: 1.3, sunCol: 0xfff0e0, sun: 2.0, sunP: [-14, 22, 14], box: 40 });
  const sea = mesh(scene, new THREE.PlaneGeometry(500, 500), M(0xffffff, { map: water('#3a8ad0', [50, 50], 801) }), 0, -.1, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.CylinderGeometry(22, 25, 2, 48), M(0xe8f0f8), 0, 0, -30, { cast: false, ink: 1.01 });
  // the egg on its tall stem (Punk Records lives in the egg)
  const egg = new THREE.Group(); egg.position.set(0, 0, -30); scene.add(egg);
  mesh(egg, new THREE.CylinderGeometry(2.2, 4, 18, 24), M(0xf6f0fa), 0, 9, 0, { ink: 1.02 }); const shell = mesh(egg, new THREE.SphereGeometry(9, 48, 32), M(0xfff8f0), 0, 26, 0, { s: [1, 1.32, 1], ink: 1.012 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(9.05, .35, 10, 64), Emi(0x7ef0ff)); band.rotation.x = Math.PI / 2; band.position.y = 24; egg.add(band);
  const crack = new THREE.Mesh(new THREE.SphereGeometry(9.1, 48, 16, 0, Math.PI * 2, 0, .55), new THREE.MeshToonMaterial({ color: 0xff8ac8, emissive: 0x501030 })); crack.scale.y = 1.32; crack.position.y = 26; egg.add(crack);
  // towers in pastel colours with glowing windows, and floating rings
  const r = rnd(802), tc = [0xff8ac8, 0x7ec8ff, 0xffd23f, 0xb8f0c8, 0xd8b8ff, 0xffffff];
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 8 + r() * 12, x = Math.cos(a) * d, z = -30 + Math.sin(a) * d, h = 3 + r() * 9; if (Math.abs(x) < 6 && z > -26) continue;
    mesh(scene, r() < .5 ? new THREE.CylinderGeometry(.9, 1.1, h, 16) : new THREE.BoxGeometry(1.8, h, 1.8), M(tc[i % 6]), x, h / 2 + 1, z, { ink: 1.03 }); mesh(scene, new THREE.SphereGeometry(1.05, 16, 10, 0, 6.3, 0, 1.6), M(0xffffff), x, h + 1, z); }
  const hr = []; [[0, 42, -30, 6], [0, 46, -30, 4]].forEach(([x, y, z, rr]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(rr, .12, 8, 64), Emi(0x7ef0ff)); t.position.set(x, y, z); scene.add(t); hr.push(t); });
  const cl1 = clouds(scene, [[-60, 30, -120, 30], [50, 36, -140, 34], [90, 22, -80, 22], [-90, 18, -60, 22]], '#ffffff', '#ffd8ee');
  ups.push((t) => { hr.forEach((h, i) => { h.rotation.x = Math.PI / 2 + Math.sin(t * .5 + i) * .2; h.rotation.z = t * (.3 + i * .2); }); sea.material.map.offset.set(t * .008, t * .005); });
  scene.userData.occ = occReset(); return { scene, tint: 0xffffff, rim: 'rgba(255,230,240,.8)', rimDir: -1, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- a town square for the worldwide broadcast ----------
function squareSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe8c8b0, 30, 120); const ups = [];
  skyDome(scene, [[0, '#3a4a8a'], [.5, '#8a7ab0'], [.85, '#f0a888'], [1, '#ffd8a8']], { p: [0, 14, -120], s: 70, col: 'rgba(255,200,150,1)' });
  lights(scene, { sky: 0xffe0c8, ground: 0x5a4a6a, hemi: 1.15, sunCol: 0xffc898, sun: 1.8, sunP: [-10, 14, 16], box: 24 });
  mesh(scene, new THREE.PlaneGeometry(120, 120), M(0xffffff, { map: stones('#d8c8b0', 8, [14, 14], 901) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const wall = [0xf2e0c8, 0xe8c8b0, 0xf6e8d8, 0xd8b8a0], roofC = ['#b8463a', '#4a5a9a', '#c88a3a'];
  for (let i = 0; i < 14; i++) { const a = Math.PI * (.12 + i * .055) + Math.PI, d = 14, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d - 2, h = 4 + (i % 3) * 1.4;
    mesh(scene, new THREE.BoxGeometry(3.2, h, 3), M(wall[i % 4]), x, h / 2, z, { ry: -a, ink: 1.02 }); mesh(scene, new THREE.ConeGeometry(2.4, 1.8, 4), M(0xffffff, { map: roofTiles(roofC[i % 3], [1, 1], 910 + i) }), x, h + .9, z, { ry: -a + .78 });
    for (let k = 0; k < 2; k++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(.6, .8), Emi(0xffd890)); wn.position.set(x, 1.8 + k * 1.6, z); wn.lookAt(0, 1.8 + k * 1.6, 6); wn.translateZ(1.56); scene.add(wn); } }
  // a big projection frame in the sky over the square (the broadcast plays inside it)
  const fr = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 4), Emi(0x7ef0ff)); fr.rotation.z = Math.PI / 4; fr.scale.set(7.4, 9.6, 1); fr.position.set(0, 9, -12); scene.add(fr);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 13.4), new THREE.MeshBasicMaterial({ color: 0x3ad0ff, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); scr.position.set(0, 9, -12.2); scene.add(scr);
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(10.4, .25), new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); scan.position.set(0, 9, -12.1); scene.add(scan);
  const dust = particles(scene, 90, [-10, 10, .5, 8, -14, 6], 0xffe0b0, .08, 920, { hover: true });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.holo, lt, 1); fr.visible = scr.visible = scan.visible = k > .01; scr.material.opacity = .16 * k * (1 + .2 * Math.sin(t * 17)); scan.position.y = 2.5 + ((t * 3) % 13); dust(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4ec, rim: 'rgba(255,210,170,.8)', rimDir: -1, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ---------- the world (One Piece style): blue sea, the Red Line around it, the Grand Line band, islands; the sea rises over it ----------
const worldTex = (sunk) => ctex(2048, 1024, (x, w, h) => { const r = rnd(1001); x.fillStyle = '#2a7ad0'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 200; i++) { x.beginPath(); x.arc(r() * w, r() * h, 20 + r() * 60, 0, 7); x.fill(); }
  // calm belts and the Grand Line
  x.fillStyle = 'rgba(160,220,255,.35)'; x.fillRect(0, h * .44, w, h * .12); x.fillStyle = 'rgba(20,70,140,.35)'; x.fillRect(0, h * .4, w, h * .04); x.fillRect(0, h * .56, w, h * .04);
  // the Red Line: a continuous red-brown continent band pole to pole
  [.25, .75].forEach(u => { x.fillStyle = '#b8483a'; x.beginPath(); for (let j = 0; j <= 40; j++) { const y = j / 40 * h; x.lineTo(u * w + Math.sin(j * .9) * 14 - 26, y); } for (let j = 40; j >= 0; j--) { const y = j / 40 * h; x.lineTo(u * w + Math.sin(j * .9 + 1) * 14 + 26, y); } x.fill(); x.strokeStyle = '#6a2a22'; x.lineWidth = 4; x.stroke(); });
  // islands
  for (let i = 0; i < 70; i++) { const px = r() * w, py = h * .1 + r() * h * .8, s = 8 + r() * 26; x.fillStyle = r() < .7 ? '#5ab04a' : '#e8d49c'; x.beginPath(); x.ellipse(px, py, s, s * (.5 + r() * .6), r() * 3, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.stroke(); } }, null);
function globeSet() { occReset(); const scene = new THREE.Scene(); const ups = [];
  skyDome(scene, [[0, '#02040c'], [.5, '#060c24'], [1, '#101a44']], null);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x101830, 1.1)); const sun = new THREE.DirectionalLight(0xfff4e8, 2.4); sun.position.set(-8, 6, 10); scene.add(sun);
  const stars = particles(scene, 500, [-80, 80, -50, 60, -120, -30], 0xffffff, .3, 1002, { hover: true, twinkle: true });
  const earth = new THREE.Group(); earth.position.set(0, 3.2, -2); scene.add(earth);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 48), new THREE.MeshToonMaterial({ map: worldTex() })); earth.add(ball);
  const seaShell = new THREE.Mesh(new THREE.SphereGeometry(3.02, 64, 48), new THREE.MeshToonMaterial({ color: 0x1a5ab0, transparent: true, opacity: 0 })); earth.add(seaShell);
  const atmo = new THREE.Sprite(Glow('rgba(120,190,255,1)', .5)); atmo.scale.setScalar(9.5); earth.add(atmo);
  const ink = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshBasicMaterial({ color: 0x0a1020, side: THREE.BackSide })); ink.scale.setScalar(1.02); earth.add(ink);
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.sink, lt, 0); ball.rotation.y = t * .12; seaShell.material.opacity = k * .92; seaShell.scale.setScalar(1 + k * .006 * (1 + Math.sin(t * 3))); stars(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xffffff, rim: 'rgba(160,210,255,.9)', rimDir: -1, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

export const EGGSETS = { elab: labSet, precords: recordsSet, mflame: flameSet, lulusia: islandSet, egghead: eggheadSet, square: squareSet, globe: globeSet };
