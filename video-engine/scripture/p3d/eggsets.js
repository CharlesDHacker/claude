// OP04 Vegapunk sets: the Egghead lab (pastel future lab), Punk Records (the giant brain), the Mother Flame chamber,
// the Lulusia Kingdom island (and what happens to it), Egghead island from outside, a town square for the broadcast, and a One Piece world globe.
// Shot options read here (animated values like the engine's): o.brainS, o.brainPulse, o.flameK, o.steal, o.strike, o.gone, o.sink, o.holo
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, particles, mist, clouds, ctex, inst, glowTex, roof } from './sets3d.js';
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
// ---------- the Mother Flame reactor (from the anime still): a giant circular vault in a dark machine hall, pistons radiating from its rim,
// a pink glass core with the small flame inside, numbered machine housings either side and a hazard-striped catwalk in front ----------
const plateTex = (txt, base = '#c8c0d0', ink = '#3a2440') => ctex(256, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = ink; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = ink; x.font = '900 76px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4); [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); }); }, null);
const hazardTex = () => ctex(256, 64, (x, w, h) => { x.fillStyle = '#1a1420'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8b432'; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 16, h); x.lineTo(i * 32 + 48, 0); x.lineTo(i * 32 + 32, 0); x.fill(); } }, [6, 1]);
const panelTex = (base, line, rep) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 5; x.strokeRect(4, 4, w - 8, h - 8); x.strokeRect(4, 4, w / 2 - 4, h / 2 - 4); x.fillStyle = line; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(14 + i * (w - 28) / 3, 14 + j * (h - 28) / 3, 4, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, 0, w, h * .4); }, rep);
const coreTex = () => ctex(512, 512, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#ffd2f0'); g.addColorStop(.6, '#ff5ac8'); g.addColorStop(1, '#a01a78'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; [.62, .82].forEach(k => { x.beginPath(); x.arc(w / 2, h / 2, w / 2 * k, 0, 7); x.stroke(); }); }, null);
function flameSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x140c22, 14, 46); const ups = [];
  skyDome(scene, [[0, '#06040c'], [.6, '#120a22'], [1, '#22123a']], null);
  lights(scene, { sky: 0x8a7ac8, ground: 0x1a1028, hemi: .75, sunCol: 0xd8a8ff, sun: .7, sunP: [-6, 14, 10], box: 16 });
  const dark = M(0x26223a), steel = M(0x4a4664), pinkM = M(0x7a4a72), brass = M(0x9a7a6a), CY = 4.6, CZ = -7.5;
  // floor: grated deck, a hazard-striped catwalk edge, rails
  mesh(scene, new THREE.PlaneGeometry(60, 60), M(0xffffff, { map: panelTex('#2a2438', '#191426', [30, 30]) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(12, .12, .6), M(0xffffff, { map: hazardTex() }), 0, .06, -4.2, { cast: false });
  // back wall of machinery
  mesh(scene, new THREE.PlaneGeometry(60, 30), M(0xffffff, { map: panelTex('#2a2640', '#17121f', [12, 6]) }), 0, 15, CZ - 1.4, { cast: false });
  // the vault: outer ring, ring plate with two bolt circles, radial clamps
  const V = new THREE.Group(); V.position.set(0, CY, CZ); scene.add(V);
  mesh(V, new THREE.CylinderGeometry(4.6, 4.6, .9, 64), dark, 0, 0, -.2, { rx: Math.PI / 2, ink: 1.015 });
  mesh(V, new THREE.CylinderGeometry(4.0, 4.0, .5, 64), pinkM, 0, 0, .2, { rx: Math.PI / 2, ink: 1.015 });
  mesh(V, new THREE.CylinderGeometry(2.6, 2.6, .5, 48), M(0x9a6a90), 0, 0, .45, { rx: Math.PI / 2, ink: 1.02 });
  [[3.7, 24, .16], [2.25, 14, .13]].forEach(([r, n, s]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; mesh(V, new THREE.CylinderGeometry(s, s, .3, 10), brass, Math.cos(a) * r, Math.sin(a) * r, .55, { rx: Math.PI / 2 }); } });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .13; const b = mesh(V, new THREE.BoxGeometry(.5, .8, .5), M(0x6a4a68), Math.cos(a) * 3.15, Math.sin(a) * 3.15, .6, { rz: a, ink: 1.04 }); }
  mesh(V, new THREE.TorusGeometry(1.75, .16, 10, 48), M(0xc890b8), 0, 0, .75, { ink: 1.04 });
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.62, 48), new THREE.MeshBasicMaterial({ map: coreTex(), toneMapped: false, fog: false })); const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ map: ctex(128, 160, (x, w, h) => { x.fillStyle = '#c83ad8'; x.strokeStyle = '#6a0a7a'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 8); x.bezierCurveTo(70, 40, 110, 50, 104, 100); x.bezierCurveTo(100, 140, 28, 150, 24, 104); x.bezierCurveTo(20, 70, 48, 60, 44, 30); x.bezierCurveTo(56, 50, 60, 60, 64, 8); x.fill(); x.stroke(); x.fillStyle = '#ffb8f0'; x.beginPath(); x.ellipse(64, 112, 18, 24, 0, 0, 7); x.fill(); }, null), transparent: true, toneMapped: false, fog: false })); flame.position.set(0, CY, CZ + .8); scene.add(flame); glass.position.z = .72; V.add(glass);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), M(0xffffff, { map: plateTex('S-108') })); plate.position.set(0, 4.95, -.1); V.add(plate);
  const plate2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .5), M(0xffffff, { map: plateTex('A&Mu', '#e8a8d0', '#6a1a48') })); plate2.position.set(.7, 3.35, .48); V.add(plate2);
  // pistons radiating from the rim toward the camera side, each with collars and a darker cap
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .31, dx = Math.cos(a), dy = Math.sin(a), len = 6 + (i % 3) * 1.6, P = new THREE.Group(); P.position.set(dx * 4.4, dy * 4.4, -.1); P.rotation.z = a - Math.PI / 2; P.rotateX(-.35); V.add(P);
    mesh(P, new THREE.CylinderGeometry(.55, .6, len, 20), steel, 0, len / 2, 0, { ink: 1.03 }); mesh(P, new THREE.CylinderGeometry(.85, .85, 1.0, 20), dark, 0, len - .2, 0, { ink: 1.03 });
    [.8, len * .45, len * .7].forEach(y => mesh(P, new THREE.CylinderGeometry(.68, .68, .22, 20), i % 2 ? pinkM : brass, 0, y, 0)); }
  // housings at the foot of the vault with number plates and gauges; pipes along the floor
  [[-4.4, '06', 1], [4.6, '11', -1]].forEach(([x, n, s]) => { mesh(scene, new THREE.BoxGeometry(2.4, 3.2, 2.0), M(0xb8a0c8), x, 1.6, CZ + 2.4, { ink: 1.03 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), M(0xffffff, { map: plateTex(n) })); pl.position.set(x, 2.5, CZ + 3.42); scene.add(pl);
    for (let k = 0; k < 3; k++) { const gg = mesh(scene, new THREE.CylinderGeometry(.22, .22, .1, 16), M(0xf2ece0), x - .6 + k * .6, 1.4, CZ + 3.42, { rx: Math.PI / 2 }); const nd = new THREE.Mesh(new THREE.CircleGeometry(.12, 12), Emi(k === 1 ? 0xff4a7a : 0x7ef0ff)); nd.position.set(x - .6 + k * .6, 1.4, CZ + 3.48); scene.add(nd); }
    for (let k = 0; k < 3; k++) mesh(scene, new THREE.CylinderGeometry(.22, .22, 14, 12), k % 2 ? steel : dark, x + s * (1.6 + k * .55), .25 + k * .05, CZ + 6, { rx: Math.PI / 2 }); });
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 3.2; mesh(scene, new THREE.CylinderGeometry(.35, .35, 18, 14), i % 2 ? steel : dark, x * 1.6, 9 + (i % 3), CZ - .9, { rz: Math.PI / 2 * (i % 2), ink: 1.03 }); }
  // the flame: a small pink flame inside the core (sprites), the pink light that fills the hall
  const fl = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(Glow(['rgba(255,240,250,1)', 'rgba(255,120,220,1)', 'rgba(190,60,255,1)'][i % 3], .9)); s.position.set(0, CY, CZ + 1.0); scene.add(s); fl.push(s); }
  const halo = new THREE.Sprite(Glow('rgba(255,90,200,1)', .35)); halo.position.set(0, CY, CZ + .9); scene.add(halo);
  const pl = new THREE.PointLight(0xff5ac8, 14, 16, 1.8); pl.position.set(0, CY, CZ + 4.5); const pl2 = new THREE.PointLight(0xff4ab8, 6, 6, 2); pl2.position.set(0, CY, CZ + 1.4); scene.add(pl2); scene.add(pl);
  // the stolen piece (a small pink flame that drifts out of the core)
  const piece = new THREE.Group(); scene.add(piece); const pc = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), Emi(0xff6ad8)); piece.add(pc); const ps = new THREE.Sprite(Glow('rgba(255,90,220,1)', .95)); ps.scale.setScalar(1.4); piece.add(ps);
  const motes = particles(scene, 160, [-8, 8, 0, 9, -8, 3], 0xff8ad8, .08, 601, { rise: .5, add: true });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.flameK, lt, 1), st = av(o.steal, lt, 0); fl.forEach((s, i) => { const f = 1 + .22 * Math.sin(t * (7 + i) + i * 2); s.scale.setScalar((.5 + i * .28) * f * (.6 + .4 * k)); s.position.y = CY + .1 * Math.sin(t * 5 + i); });
    halo.scale.setScalar(4.2 * k * (1 + .06 * Math.sin(t * 9))); pl.intensity = 14 * k * (1 + .12 * Math.sin(t * 13)); glass.material.color.setScalar(.55 + .25 * Math.min(1.3, k)); flame.scale.set(1 + .08 * Math.sin(t * 9), 1 + .12 * Math.sin(t * 7 + 1), 1); flame.material.opacity = Math.min(1, k);
    piece.visible = st > .01; piece.position.set(lerp(0, 2.4, E.io(cl(st))), CY + lerp(0, -2.4, E.io(cl(st))) + Math.sin(st * Math.PI) * .9, lerp(CZ + 1, 1.0, E.io(cl(st)))); ps.scale.setScalar(1.4 * (1 + .2 * Math.sin(t * 14))); motes(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xf4ecff, rim: 'rgba(255,120,220,.95)', rimDir: -1, shade: 'rgba(40,10,50,.42)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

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
// ---------- a harbour-town plaza at dusk where the world watches the broadcast: real houses (gables, windows, shutters, doors, chimneys, awnings),
// a fountain, market stalls, bunting and street lamps; a giant Den Den Mushi on a stage projects Vegapunk onto a framed screen in the sky ----------
const facadeTex = (wall, trim, shut, seed, floors = 2) => ctex(512, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = wall; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 60; i++) x.fillRect(r() * w, r() * h, 20 + r() * 50, 6 + r() * 10);
  x.strokeStyle = trim; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); const fh = h / (floors + .4);
  for (let f = 0; f < floors; f++) for (let c = 0; c < 2; c++) { const cx = w * (.28 + c * .44), cy = h - fh * (f + 1) + fh * .2, ww = 92, hh = 120; if (f === 0 && c === 1) continue;
    x.fillStyle = shut; x.fillRect(cx - ww / 2 - 34, cy, 30, hh); x.fillRect(cx + ww / 2 + 4, cy, 30, hh); x.fillStyle = '#ffd890'; x.fillRect(cx - ww / 2, cy, ww, hh); x.fillStyle = 'rgba(255,170,80,.5)'; x.fillRect(cx - ww / 2, cy + hh * .55, ww, hh * .45);
    x.strokeStyle = '#3a2a22'; x.lineWidth = 8; x.strokeRect(cx - ww / 2, cy, ww, hh); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + hh); x.moveTo(cx - ww / 2, cy + hh / 2); x.lineTo(cx + ww / 2, cy + hh / 2); x.stroke(); x.fillStyle = trim; x.fillRect(cx - ww / 2 - 10, cy + hh, ww + 20, 14);
    x.fillStyle = '#c8463a'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(cx - 30 + k * 20, cy + hh + 4, 9, 0, 7); x.fill(); } }
  const dx = w * .72; x.fillStyle = '#6a4228'; x.beginPath(); x.roundRect(dx - 48, h - 190, 96, 190, [48, 48, 0, 0]); x.fill(); x.strokeStyle = '#3a2214'; x.lineWidth = 8; x.stroke(); x.fillStyle = '#e8c070'; x.beginPath(); x.arc(dx + 28, h - 95, 7, 0, 7); x.fill(); }, null);
const screenTex2 = () => ctex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,150,220,.55)'); g.addColorStop(1, 'rgba(20,80,160,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,250,255,.10)'; for (let y = 0; y < h; y += 6) x.fillRect(0, y, w, 2); }, null);
function denDen(par, x, y, z, s) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); par.add(g);
  mesh(g, new THREE.CapsuleGeometry(.55, 1.8, 8, 16), M(0x9ad05a), 0, .5, .2, { rz: Math.PI / 2, ink: 1.04 });
  const shellT = ctex(256, 256, (c, w, h) => { c.fillStyle = '#e8a050'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a4a1a'; c.lineWidth = 12; c.beginPath(); for (let a = 0; a < 18; a += .1) { const r = 6 + a * 6.5; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.stroke(); }, null);
  mesh(g, new THREE.SphereGeometry(1.0, 32, 20), M(0xffffff, { map: shellT }), -.3, 1.35, 0, { ink: 1.03 });
  const head = new THREE.Group(); head.position.set(1.05, .95, .25); g.add(head); mesh(head, new THREE.SphereGeometry(.5, 20, 14), M(0x9ad05a), 0, 0, 0, { ink: 1.04 });
  [-.18, .18].forEach(dz => { mesh(head, new THREE.CylinderGeometry(.06, .07, .7, 8), M(0x9ad05a), .1, .5, dz, { rz: -.25 }); mesh(head, new THREE.SphereGeometry(.13, 12, 10), M(0xffffff), .2, .85, dz); mesh(head, new THREE.SphereGeometry(.07, 10, 8), M(0x1a1418), .3, .87, dz); });
  mesh(head, new THREE.TorusGeometry(.2, .05, 8, 16, Math.PI), M(0x3a2a22), .42, -.12, 0, { ry: Math.PI / 2, rx: Math.PI }); return g; }
function squareSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x8a6a8a, 34, 110); const ups = [];
  skyDome(scene, [[0, '#2a3270'], [.45, '#6a5aa0'], [.8, '#e8907a'], [1, '#ffcf98']], { p: [-30, 10, -110], s: 60, col: 'rgba(255,190,140,1)' });
  lights(scene, { sky: 0xffd8c0, ground: 0x4a3a5a, hemi: 1.05, sunCol: 0xffb888, sun: 1.7, sunP: [-12, 12, 14], box: 26 });
  mesh(scene, new THREE.PlaneGeometry(140, 140), M(0xffffff, { map: stones('#c8b49c', 10, [18, 18], 901) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(940), walls = ['#f2dcc0', '#e8c4a8', '#f6e6d2', '#d8e0e8', '#f0d0d0', '#e0e8cc'], trims = ['#ffffff', '#f6ead8'], shuts = ['#3a6ab8', '#4a8a5a', '#b8463a', '#2a8a8a'], roofs = ['#b8463a', '#4a5a9a', '#c88a3a', '#7a4a6a'];
  // two rows of houses framing the plaza, plus a back row
  const houses = []; for (let i = 0; i < 9; i++) houses.push([-9 - (i % 2) * .4, -14 + i * 3.4, Math.PI / 2]); for (let i = 0; i < 9; i++) houses.push([9 + (i % 2) * .4, -14 + i * 3.4, -Math.PI / 2]); for (let i = 0; i < 6; i++) houses.push([-8 + i * 3.3, -17.5, 0]);
  houses.forEach(([x, z, ry], i) => { const hgt = 4.4 + (i % 3) * 1.3, wd = 3.2, dp = 3.4, fl = hgt > 5.5 ? 3 : 2, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const fm = M(0xffffff, { map: facadeTex(walls[i % 6], trims[i % 2], shuts[i % 4], 950 + i, fl) }); mesh(g, new THREE.BoxGeometry(wd, hgt, dp), fm, 0, hgt / 2, 0, { ink: 1.015 });
    roof(g, wd, dp, 1.6, M(0xffffff, { map: roofTiles(roofs[i % 4], [1, 1], 970 + i) }), M(new THREE.Color(walls[i % 6]).getHex()), 0, hgt, 0, Math.PI / 2);
    if (i % 2) mesh(g, new THREE.BoxGeometry(.5, 1.4, .5), M(0xa86a4a), .8, hgt + 1.2, -.6, { ink: 1.04 });
    if (i % 3 === 0) { const aw = ctex(128, 64, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : ['#c8463a', '#3a6ab8', '#4a8a5a'][i % 3]; c.fillRect(k * 16, 0, 16, h); } }, null); mesh(g, new THREE.BoxGeometry(wd * .9, .08, 1.1), M(0xffffff, { map: aw }), 0, 2.6, dp / 2 + .5, { rx: .35 }); } });
  // fountain in the middle-back, stalls, bunting and lamps
  mesh(scene, new THREE.CylinderGeometry(2.4, 2.6, .7, 32), M(0xe8dcc8), 0, .35, -7, { ink: 1.02 }); const pool = mesh(scene, new THREE.CylinderGeometry(2.15, 2.15, .1, 32), M(0x5aaad8, { emissive: 0x102a3a }), 0, .66, -7, { cast: false });
  mesh(scene, new THREE.CylinderGeometry(.3, .5, 2.2, 16), M(0xe8dcc8), 0, 1.4, -7, { ink: 1.04 }); mesh(scene, new THREE.CylinderGeometry(1.0, .6, .3, 24), M(0xe8dcc8), 0, 2.4, -7, { ink: 1.03 });
  [[-6, -3, 0], [6.2, -4, 1], [-6.4, -10, 2], [6, -11, 0]].forEach(([x, z, c]) => { mesh(scene, new THREE.BoxGeometry(2.2, .9, 1.2), M(0xa87a4a), x, .45, z, { ink: 1.03 }); const aw = ctex(128, 64, (cc, w, h) => { for (let k = 0; k < 8; k++) { cc.fillStyle = k % 2 ? '#fff6e8' : ['#d8463a', '#3a7ab8', '#e8a030'][c]; cc.fillRect(k * 16, 0, 16, h); } }, null);
    mesh(scene, new THREE.BoxGeometry(2.6, .1, 1.6), M(0xffffff, { map: aw }), x, 2.2, z, { rx: .12 }); [-1.1, 1.1].forEach(dx => mesh(scene, new THREE.CylinderGeometry(.05, .05, 2.2, 6), M(0x6a4a2a), x + dx, 1.1, z + .5));
    for (let k = 0; k < 5; k++) mesh(scene, new THREE.SphereGeometry(.16, 10, 8), M([0xe84a3a, 0xf2b43a, 0x8ad05a, 0xff8a4a][k % 4]), x - .8 + k * .4, 1.0, z); });
  for (let j = 0; j < 2; j++) { const z = -1 + j * 4, pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(-8.6 + u * 17.2, 6.4 - Math.sin(u * Math.PI) * 1.0, z)); }
    const cv = new THREE.CatmullRomCurve3(pts); scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 32, .025, 4), M(0x3a2a22)));
    for (let k = 1; k < 16; k++) { const p = cv.getPoint(k / 16), f = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), M([0xe84a3a, 0xf2d23a, 0x3a8ad8, 0x5ab04a][(k + j) % 4], { side: THREE.DoubleSide })); f.position.copy(p).add(new THREE.Vector3(0, -.22, 0)); f.rotation.x = Math.PI; scene.add(f); } }
  [[-7.6, 1], [7.6, 1], [-7.6, -6], [7.6, -6]].forEach(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.08, .12, 3.6, 8), M(0x2a2a34), x, 1.8, z); const lp = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 10), Emi(0xffe0a0)); lp.position.set(x, 3.7, z); scene.add(lp); const gl = new THREE.Sprite(Glow('rgba(255,210,140,1)', .6)); gl.scale.setScalar(1.8); gl.position.copy(lp.position); scene.add(gl); });
  // the broadcast: a stage with a giant Den Den Mushi projecting a beam up into a framed screen over the plaza
  mesh(scene, new THREE.BoxGeometry(5, .8, 3), M(0x8a5a3a, { map: panelTex('#8a5a3a', '#5a3a22', [2, 1]) }), 0, .4, -12.5, { ink: 1.02 }); const snail = denDen(scene, 0, .8, -12.5, 1.15);
  const SY = 9.4, SZ = -13.2, frame = new THREE.Group(); frame.position.set(0, SY, SZ); scene.add(frame);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(8, 10.6), new THREE.MeshBasicMaterial({ map: screenTex2(), transparent: true, depthWrite: false, toneMapped: false, fog: false })); frame.add(scr);
  [[0, 5.45, 8.5, .35], [0, -5.45, 8.5, .35], [-4.15, 0, .35, 11.2], [4.15, 0, .35, 11.2]].forEach(([x, y, w, h]) => mesh(frame, new THREE.BoxGeometry(w, h, .3), M(0x2a3a5a, { emissive: 0x0a2a4a }), x, y, 0, { ink: 1.03 }));
  [[-4.15, 5.45], [4.15, 5.45], [-4.15, -5.45], [4.15, -5.45]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 10), Emi(0x7ef0ff)); c.position.set(x, y, .1); frame.add(c); });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(8, .2), new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); scan.position.z = .05; frame.add(scan);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.4, .25, 6.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9af0ff, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); beam.position.set(.9, 4.9, -12.9); scene.add(beam);
  const dust = particles(scene, 110, [-9, 9, .5, 9, -16, 6], 0xffe0b0, .08, 920, { hover: true });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.holo, lt, 1); frame.visible = beam.visible = k > .01; scr.material.opacity = k * (.92 + .08 * Math.sin(t * 23)); beam.material.opacity = .14 * k * (1 + .2 * Math.sin(t * 9)); scan.position.y = -5.2 + ((t * 3.2) % 10.4); pool.material.emissive.setHex(0x102a3a); dust(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4ec, rim: 'rgba(255,200,160,.85)', rimDir: -1, screen: { y: SY, z: SZ }, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }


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
