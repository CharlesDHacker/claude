// OP05 Beasts Pirates sets.
//   onigashima: the skull island at night from the sea (from the user's reference): a giant skull rock with burning eye sockets,
//               a huge katana planted beside it, a castle on top, strings of red lanterns, cherry trees, embers, a dark sea
//   livefloor:  the banquet hall inside the castle: red lacquer pillars, paper lanterns, gold screens, the crew's flag, a dais for Kaido
//   pyramid:    the crew's chain of command as a stepped stone pyramid under a burning sky; tier tops at y = 2 / 4 / 6 / 8
//               (Headliners / Tobi Roppo / All-Stars / Kaido); front edges at z = 10 / 7.5 / 5 / 3; the troops stand on the ground in front.
// Shot options: o.fall (0..1) the pyramid crumbles tier by tier from the top; o.eyes (0..1) skull eye glow; o.party (0..1) hall lantern sway
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, particles, mist, clouds, ctex, inst, glowTex, roof } from './sets3d.js';
import { ground, stones, water, roofTiles, woodGrain, planks, rockTex, tatami } from './drawtex.js';
import { av } from './eggsets.js';

const Glow = (col, op = 1) => new THREE.SpriteMaterial({ map: glowTex(col), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op, fog: false });
const Emi = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });
const glow = (par, x, y, z, s, col = 'rgba(255,150,80,1)', op = 1) => { const g = new THREE.Sprite(Glow(col, op)); g.position.set(x, y, z); g.scale.setScalar(s); par.add(g); return g; };

// the Beasts Pirates jolly roger: a skull with two curved horns over crossed bones, on black
const flagTex = (bg = '#141016') => ctex(512, 512, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.lineCap = 'round'; x.strokeStyle = '#f2ece0'; x.lineWidth = 46;
  x.beginPath(); x.moveTo(110, 120); x.lineTo(402, 420); x.moveTo(402, 120); x.lineTo(110, 420); x.stroke(); [[110, 120], [402, 420], [402, 120], [110, 420]].forEach(([a, b]) => { x.fillStyle = '#f2ece0'; x.beginPath(); x.arc(a - 14, b, 26, 0, 7); x.arc(a + 14, b, 26, 0, 7); x.fill(); });
  x.fillStyle = '#f2ece0'; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(256 + s * 60, 170); x.quadraticCurveTo(256 + s * 190, 140, 256 + s * 160, 40); x.quadraticCurveTo(256 + s * 140, 120, 256 + s * 40, 140); x.fill(); });
  x.beginPath(); x.arc(256, 240, 108, 0, 7); x.fill(); x.fillRect(196, 300, 120, 80); x.fillStyle = bg; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(256 + s * 44, 236, 30, 36, 0, 0, 7); x.fill(); });
  x.beginPath(); x.moveTo(256, 268); x.lineTo(240, 300); x.lineTo(272, 300); x.fill(); for (let i = 0; i < 4; i++) x.fillRect(206 + i * 28, 340, 8, 40); });

// a paper lantern: red body with black bands, glow
function lantern(par, x, y, z, s = 1, col = 0xd8302a) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); par.add(g);
  mesh(g, new THREE.SphereGeometry(.32, 14, 10), new THREE.MeshToonMaterial({ color: col, emissive: col, emissiveIntensity: .9 }), 0, 0, 0, { s: [1, 1.25, 1], cast: false });
  [-.36, .36].forEach(yy => mesh(g, new THREE.CylinderGeometry(.18, .18, .07, 12), M(0x1a1418), 0, yy, 0, { cast: false })); glow(g, 0, 0, 0, 2.2, 'rgba(255,120,60,1)', .7); return g; }
// a string of lanterns hanging along a sagging curve from a to b
function lanternString(par, a, b, n, sag, seed) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u)); }
  const c = new THREE.CatmullRomCurve3(pts); mesh(par, new THREE.TubeGeometry(c, 30, .03, 4), M(0x1a1418), 0, 0, 0, { cast: false }); const out = [];
  for (let i = 1; i < n; i++) { const p = c.getPointAt(i / n); out.push(lantern(par, p.x, p.y - .45, p.z, .8)); } return out; }
function sakura(par, x, z, s, seed) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g);
  mesh(g, new THREE.CylinderGeometry(.18, .32, 3, 8), M(0x3a2420), 0, 1.5, 0, { ink: 1.05 }); for (let i = 0; i < 7; i++) mesh(g, new THREE.IcosahedronGeometry(1 + r() * .6, 1), new THREE.MeshToonMaterial({ color: [0xf2a0c8, 0xe87ab0, 0xf8c0d8][i % 3], emissive: 0x401020 }), (r() - .5) * 3, 3.2 + r() * 1.4, (r() - .5) * 2.4, { ink: 1.04 }); }

// ================= ONIGASHIMA at night =================
function oniSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a1838, 40, 200); const ups = [];
  skyDome(scene, [[0, '#0e0a24'], [.45, '#2a1a4a'], [.75, '#6a2a4a'], [1, '#c8503a']], { p: [-60, 70, -180], s: 30, col: 'rgba(255,240,210,1)', disc: 5, discCol: 0xfff6e0 });
  lights(scene, { sky: 0x6a5aa8, ground: 0x2a1020, hemi: .75, sunCol: 0xa8b8ff, sun: 1.1, sunP: [-30, 40, 20], box: 40, fill: [0xff7a3a, .7, [10, 6, 30]] });
  const sea = mesh(scene, new THREE.PlaneGeometry(500, 500), M(0xffffff, { map: water('#1a1a40', [50, 50], 951) }), 0, -.1, 0, { rx: -Math.PI / 2, cast: false });
  const isl = new THREE.Group(); isl.position.set(0, 0, -45); scene.add(isl); const rk = M(0xffffff, { map: rockTex('#4a3a3e', [3, 3], 952) }), bone = M(0xe8dcc0);
  // the rock base and cliffs
  mesh(isl, new THREE.CylinderGeometry(26, 32, 8, 18), rk, 0, 2, 0, { ink: 1.01 }); [[-20, 6, 4, 10], [20, 5, 2, 11], [-12, 4, 12, 8], [14, 4, 12, 7]].forEach(([x, y, z, s]) => mesh(isl, new THREE.DodecahedronGeometry(s, 0), rk, x, y, z, { ink: 1.02 }));
  // the skull: a huge dome with eye sockets that burn, a nose hole and a row of teeth over the harbour mouth
  const sk = new THREE.Group(); sk.position.set(0, 14, 4); isl.add(sk); mesh(sk, new THREE.SphereGeometry(16, 32, 24), bone, 0, 4, -4, { s: [1, .95, .85], ink: 1.008 });
  mesh(sk, new THREE.BoxGeometry(20, 8, 10), bone, 0, -6, 2, { ink: 1.01 }); const eyes = [];
  [-1, 1].forEach(s => { mesh(sk, new THREE.SphereGeometry(4.4, 20, 14), M(0x1a0a0a), s * 6.2, 3, 8.6, { s: [1, 1.1, .5], cast: false }); const e = mesh(sk, new THREE.SphereGeometry(3.6, 20, 14), Emi(0xffb13a), s * 6.2, 3, 9.4, { s: [1, 1.05, .35], cast: false }); eyes.push(e, glow(sk, s * 6.2, 3, 12, 22, 'rgba(255,170,60,1)', .8)); });
  mesh(sk, new THREE.ConeGeometry(2, 3.4, 3), M(0x1a0a0a), 0, -2.2, 10.6, { rx: Math.PI, cast: false });
  for (let i = -4; i <= 4; i++) mesh(sk, new THREE.BoxGeometry(1.8, 3.2, 1.4), bone, i * 2.1, -8.6, 7.2, { ink: 1.04 });
  // the harbour mouth: a glowing arch under the teeth, a red bridge
  mesh(isl, new THREE.BoxGeometry(14, 6, 2), Emi(0xff7a2a), 0, 6, 12.4, { cast: false }); glow(isl, 0, 6, 16, 30, 'rgba(255,140,60,1)', .7);
  const br = new THREE.Group(); br.position.set(0, 1, 22); isl.add(br); mesh(br, new THREE.TorusGeometry(7, .4, 8, 30, Math.PI), M(0xc8302a), 0, -4, 0, { ink: 1.05 });
  for (let i = -6; i <= 6; i += 2) mesh(br, new THREE.CylinderGeometry(.12, .12, 1.4, 6), M(0xc8302a), i, Math.sqrt(Math.max(0, 49 - i * i)) - 3.3, 0);
  // the castle on top: three stacked roofs
  const cs = new THREE.Group(); cs.position.set(-5, 30, -6); isl.add(cs); const wall = M(0x2a2228), tile = M(0xffffff, { map: roofTiles('#3a2a3a', [3, 2], 953) });
  [[10, 4, 0], [7.5, 3.4, 4.2], [5, 3, 8]].forEach(([w, h, y]) => { mesh(cs, new THREE.BoxGeometry(w, h, w * .8), wall, 0, y + h / 2, 0, { ink: 1.02 }); roof(cs, w + 2, w * .8 + 2, 1.8, tile, M(0x5a1a1a), 0, y + h, 0);
    for (let k = -1; k <= 1; k++) mesh(cs, new THREE.PlaneGeometry(w * .18, h * .3), Emi(0xffc060), k * w * .3, y + h * .5, w * .4 + .02, { cast: false }); });
  // the giant katana planted in the rock to the right
  const kt = new THREE.Group(); kt.position.set(28, 6, 0); kt.rotation.z = -.12; isl.add(kt); mesh(kt, new THREE.BoxGeometry(2.4, 44, .5), M(0xd8dce8), 0, 22, 0, { ink: 1.01 }); mesh(kt, new THREE.BoxGeometry(5.5, 1.2, 3), M(0x1a1418), 0, 44.5, 0, { ink: 1.03 });
  mesh(kt, new THREE.CylinderGeometry(1, 1, 10, 10), M(0x2a1a3a), 0, 50.5, 0, { ink: 1.03 }); for (let k = 0; k < 6; k++) mesh(kt, new THREE.BoxGeometry(2.2, .5, 2.2), M(0xe8dcc0), 0, 46.5 + k * 1.5, 0, { ry: k * .7 });
  // lantern strings between the skull, the castle and the sword, and along the shore; cherry trees; torii
  lanternString(isl, [-22, 26, 8], [-5, 34, 0], 8, 3, 961); lanternString(isl, [6, 34, 0], [28, 40, 0], 8, 4, 962); lanternString(isl, [-24, 8, 22], [24, 8, 22], 14, 2.4, 963); lanternString(isl, [-18, 18, 14], [18, 18, 14], 12, 3, 964);
  [[-22, 9, 14, 2.2, 971], [-16, 8, 20, 1.8, 972], [18, 8, 18, 2, 973], [24, 8, 10, 2.4, 974], [-26, 8, 4, 2, 975]].forEach(([x, y, z, s, sd]) => { const g = new THREE.Group(); g.position.y = y - 2; isl.add(g); sakura(g, x, z, s, sd); });
  const tor = new THREE.Group(); tor.position.set(-14, 0, -12); scene.add(tor); [-3.2, 3.2].forEach(x => mesh(tor, new THREE.CylinderGeometry(.35, .4, 7, 10), M(0xc8302a), x, 3.5, 0, { ink: 1.05 })); mesh(tor, new THREE.BoxGeometry(9, .6, .7), M(0xc8302a), 0, 7, 0, { ink: 1.04 }); mesh(tor, new THREE.BoxGeometry(7.4, .4, .5), M(0x1a1418), 0, 5.8, 0);
  // the sea glows under the island; embers drift up; mist on the water
  glow(scene, 0, 1, -20, 70, 'rgba(255,110,50,1)', .35);
  const emb = particles(scene, 500, [-40, 40, 0, 40, -60, 10], 0xff9a3a, .25, 981, { rise: .8, dx: .4, add: true }); const ms = mist(scene, [[-30, 2, -10, 24], [30, 2, -18, 26], [0, 1.5, 0, 30]], 'rgba(160,110,170,1)', .22);
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.eyes, lt, 1); eyes.forEach((e, i) => { if (e.isSprite) e.material.opacity = .8 * k * (.85 + .15 * Math.sin(t * 3 + i)); else e.visible = k > .05; }); emb(t); ms(t); sea.material.map.offset.set(t * .006, t * .004); });
  scene.userData.occ = occReset(); return { scene, tint: 0xf0e0ff, rim: 'rgba(255,150,90,.85)', rimDir: 1, shade: 'rgba(30,10,40,.45)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ================= the LIVE FLOOR banquet hall =================
function hallSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a1a1a, 30, 90); const ups = [];
  skyDome(scene, [[0, '#1a0e10'], [1, '#3a1a18']]); lights(scene, { sky: 0xffb890, ground: 0x3a1a1a, hemi: .9, sunCol: 0xffc890, sun: 1.6, sunP: [8, 16, 14], box: 24, fill: [0xff6a3a, .6, [-12, 4, 10]] });
  mesh(scene, new THREE.PlaneGeometry(60, 60), M(0xffffff, { map: planks('#5a3424', 6, [8, 8], 991) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  for (let i = -2; i <= 2; i++) mesh(scene, new THREE.PlaneGeometry(4, 30), M(0xffffff, { map: tatami('#b8a868', [1, 6], 992 + i) }), i * 4.2, .01, -2, { rx: -Math.PI / 2, cast: false });
  // back wall: gold screens with a painted dragon swirl, the crew flag in the middle; side walls with shoji
  const gold = ctex(512, 256, (x, w, h) => { x.fillStyle = '#d8a838'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,70,20,.5)'; x.lineWidth = 3; for (let i = 0; i < w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    x.strokeStyle = 'rgba(40,70,140,.75)'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(20 + u * 470, 128 + Math.sin(u * 9) * 70); } x.stroke(); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(40 + i * 40, 40 + (i % 3) * 70, 26, 10, 0, 0, 7); x.fill(); } });
  mesh(scene, new THREE.PlaneGeometry(36, 9), M(0xffffff, { map: gold }), 0, 4.5, -14, { cast: false }); mesh(scene, new THREE.PlaneGeometry(6, 6), M(0xffffff, { map: flagTex() }), 0, 6.2, -13.9, { cast: false });
  const shoji = ctex(256, 256, (x, w, h) => { x.fillStyle = '#f2dca8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a2418'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); } for (let j = 0; j <= 6; j++) { x.beginPath(); x.moveTo(0, j * h / 6); x.lineTo(w, j * h / 6); x.stroke(); } });
  [-18, 18].forEach(x => mesh(scene, new THREE.PlaneGeometry(30, 9), new THREE.MeshToonMaterial({ map: shoji, emissive: 0x6a3a10, emissiveIntensity: .5 }), x, 4.5, 0, { ry: -Math.sign(x) * Math.PI / 2, cast: false }));
  mesh(scene, new THREE.PlaneGeometry(40, 30), M(0x2a1410), 0, 9, 0, { rx: Math.PI / 2, cast: false });
  // red pillars with black bases, beams
  for (let z = -12; z <= 8; z += 5) [-10, 10].forEach(x => { mesh(scene, new THREE.CylinderGeometry(.45, .5, 9, 12), M(0xb8282a), x, 4.5, z, { ink: 1.04 }); mesh(scene, new THREE.CylinderGeometry(.65, .65, .5, 12), M(0x1a1418), x, .25, z); });
  for (let z = -12; z <= 8; z += 5) mesh(scene, new THREE.BoxGeometry(21, .6, .6), M(0x5a2418), 0, 8.4, z, { ink: 1.03 });
  // the dais at the back with a big sake gourd and a cushion
  mesh(scene, new THREE.BoxGeometry(14, 1, 6), M(0xffffff, { map: woodGrain('#6a2a1a', [3, 1], 993) }), 0, .5, -10.5, { ink: 1.02 }); mesh(scene, new THREE.BoxGeometry(3, .5, 2), M(0x8a2a5a), 0, 1.25, -10.5, { ink: 1.04 });
  const gourd = new THREE.Group(); gourd.position.set(4, 1, -11); scene.add(gourd); mesh(gourd, new THREE.SphereGeometry(.9, 16, 12), M(0xc87a3a), 0, .9, 0, { ink: 1.04 }); mesh(gourd, new THREE.SphereGeometry(.6, 16, 12), M(0xc87a3a), 0, 2.2, 0, { ink: 1.05 }); mesh(gourd, new THREE.CylinderGeometry(.2, .4, .3, 10), M(0xc82a2a), 0, 1.6, 0);
  // low tables with dishes and sake cups down both sides
  for (let z = -6; z <= 6; z += 4) [-6.5, 6.5].forEach(x => { mesh(scene, new THREE.BoxGeometry(2.6, .5, 1.2), M(0x2a1410), x, .25, z, { ink: 1.04 }); for (let k = 0; k < 3; k++) mesh(scene, new THREE.CylinderGeometry(.18, .12, .14, 10), M([0xf2ece0, 0xc82a2a, 0x2a4a8a][k]), x - .8 + k * .8, .57, z); });
  // lanterns overhead
  const lans = []; for (let z = -11; z <= 9; z += 4) for (let x = -7; x <= 7; x += 3.5) lans.push(lantern(scene, x, 7.2 + (x % 2) * .2, z, 1.1)); const pl = new THREE.PointLight(0xff8a4a, 30, 30, 1.6); pl.position.set(0, 7, 0); scene.add(pl);
  const emb = particles(scene, 120, [-10, 10, 1, 8, -12, 8], 0xffc070, .12, 994, { rise: .3, dx: .2, add: true });
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, k = av(o.party, lt, .3); lans.forEach((l, i) => { l.rotation.z = Math.sin(t * 2 + i) * .12 * k; }); emb(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e0, rim: 'rgba(255,170,100,.9)', rimDir: -1, shade: 'rgba(50,15,10,.4)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

// ================= the chain of command: a stepped pyramid =================
export const TIERS = { y: [0, 2, 4, 6, 8], z: [12, 10, 7.5, 5, 3] };
function pyramidSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a1420, 40, 160); const ups = [];
  skyDome(scene, [[0, '#120a1a'], [.5, '#3a1430'], [.8, '#8a2a2a'], [1, '#e8642a']]);
  lights(scene, { sky: 0xd89ab8, ground: 0x3a1420, hemi: .85, sunCol: 0xffb07a, sun: 1.8, sunP: [14, 26, 24], box: 30, fill: [0x8a6aff, .5, [-20, 10, 10]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#3a2a2a', { pebbles: 400, scribbles: 60, patches: 10 }, [10, 10], 1001) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const st = M(0xffffff, { map: stones('#6a5a5a', 3, [4, 1], 1002) }), trim = M(0xd8a838), tiers = [];
  [[18, 20], [14, 15], [10, 10], [6, 6]].forEach(([w, d], i) => { const g = new THREE.Group(); scene.add(g); tiers.push(g); const y0 = TIERS.y[i], cz = TIERS.z[i + 1] - d / 2;
    mesh(g, new THREE.BoxGeometry(w, 2, d), st, 0, y0 + 1, cz, { ink: 1.01 }); mesh(g, new THREE.BoxGeometry(w + .1, .18, .2), trim, 0, y0 + 2, cz + d / 2, { ink: 1.05 });
    // steps up the middle of each tier front
    for (let k = 0; k < 4; k++) mesh(g, new THREE.BoxGeometry(2.4, .5 * (k + 1), .45), st, 0, y0 + .25 * (k + 1), cz + d / 2 + .45 * (4 - k) - .2, { ink: 1.03 });
    // braziers at the front corners
    [-1, 1].forEach(s => { const bx = s * (w / 2 - .8), bz = cz + d / 2 - .8; mesh(g, new THREE.CylinderGeometry(.5, .3, .8, 10), M(0x2a2228), bx, y0 + 2.4, bz, { ink: 1.05 }); glow(g, bx, y0 + 3.1, bz, 3, 'rgba(255,150,60,1)', .9);
      const fl = mesh(g, new THREE.ConeGeometry(.4, 1.1, 8), Emi(0xffa23a), bx, y0 + 3.2, bz, { cast: false }); ups.push(t => { fl.scale.y = .8 + .3 * Math.sin(t * 9 + bx); }); }); });
  // the top: Kaido's seat, the flag on a tall pole behind
  const top = tiers[3]; mesh(top, new THREE.BoxGeometry(3, 1.2, 2), M(0x6a2a1a), 0, TIERS.y[4] + .6, 1.2, { ink: 1.03 });
  mesh(top, new THREE.CylinderGeometry(.12, .12, 12, 8), M(0x2a1a14), 0, TIERS.y[4] + 6, -.5); const flag = mesh(top, new THREE.PlaneGeometry(6, 4.5, 12, 1), M(0xffffff, { map: flagTex(), side: THREE.DoubleSide }), 3.1, TIERS.y[4] + 9.6, -.5, { cast: false });
  const fp = flag.geometry.attributes.position, f0 = fp.array.slice(); ups.push(t => { for (let i = 0; i < fp.count; i++) { const x = f0[i * 3]; fp.array[i * 3 + 2] = Math.sin(t * 3 + x * 1.2) * .2 * (x + 3) / 6; } fp.needsUpdate = true; });
  // the skull island far behind, and embers
  const far = new THREE.Group(); far.position.set(-30, 0, -90); scene.add(far); mesh(far, new THREE.SphereGeometry(18, 20, 14), M(0x2a1a24), 0, 8, 0, { s: [1, .9, .7], cast: false }); [-1, 1].forEach(s => glow(far, s * 6, 12, 12, 10, 'rgba(255,160,60,1)', .8));
  const emb = particles(scene, 300, [-30, 30, 0, 26, -20, 20], 0xff9a3a, .2, 1003, { rise: .7, dx: .4, add: true }); const ms = mist(scene, [[-16, 1.5, 10, 14], [16, 1.5, 8, 14], [0, 1.2, 18, 18]], 'rgba(150,80,90,1)', .25);
  // o.fall: tiers drop, crack and tilt from the top down
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, f = av(o.fall, lt, 0); tiers.forEach((g, i) => { const k = Math.max(0, Math.min(1, f * 1.6 - (3 - i) * .2)); g.position.y = -k * k * (6 + i * 3); g.rotation.z = k * (i % 2 ? .12 : -.1); g.rotation.x = k * .08; }); emb(t); ms(t); });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0f0, rim: 'rgba(255,140,90,.85)', rimDir: 1, shade: 'rgba(40,10,20,.42)', update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

export const BEASTSETS = { onigashima: oniSet, livefloor: hallSet, pyramid: pyramidSet };
