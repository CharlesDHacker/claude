// JP18 sets: Watanabe no Tsuna and Ibaraki-doji. Built to docs/04-scenery-playbook.md (colour key, landmark, overhead, foot props, air).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, stoneLantern, grass, rocks, roof, ctex } from './sets3d.js';
import { ground, stones, water as waterTex, planks, woodGrain, tatami, foliage, roofTiles } from './drawtex.js';
import { torii, pagoda, nobori, crate, barrel, sack, lightPool, shimenawa, lanternString, palaceGate, lampPost, vending, plaster, lattice } from './kit.js';
import { maple, willow, tsuiji, shinden, heianGate, heianCity, heianBridge, modernBridge, canal, modernHouse, utilityPole, wires, bicycle, emaRack, stoneOx, karabitsu, todai, byobu, kicho, misuTex, hiwadaTex } from './kit18.js';

const streak = (() => { let t; return () => t || (t = ctex(16, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(210,225,255,0)'); g.addColorStop(1, 'rgba(210,225,255,1)'); x.fillStyle = g; x.fillRect(6, 0, 4, h); }, null)); })();
const mapleLeaf = (col) => ctex(64, 64, (x) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(80,20,10,.7)'; x.lineWidth = 2; x.stroke(); }, null);
function moonDisc(scene, p, s, col = 0xfff6dc) { const tx = ctex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .5); g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(.38, 'rgba(255,248,224,1)'); g.addColorStop(.42, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(200,190,170,.35)'; [[110, 100, 18], [150, 140, 12], [120, 150, 9]].forEach(([cx, cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }); x.strokeStyle = 'rgba(120,100,80,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, w * .2, 0, 7); x.stroke(); }, null);
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, fog: false, depthWrite: false })); m.position.set(...p); m.scale.set(s, s, 1); scene.add(m); return m; }

// ===== present-day Ichijo Modoribashi. Key: dusk violet sky, warm plaster, maple red/orange, grey stone; accent: vending-machine and lamp light.
// The street runs along z over the bridge (the hosts stand at z~0); the sunken Horikawa canal runs along x under it; houses, poles and wires line both sides.
function kyotoSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe8a890, 40, 150);
  skyDome(scene, [[0, '#3a3a7a'], [.42, '#7a5a9a'], [.68, '#e88a7a'], [.86, '#f8c08a'], [1, '#fde0b0']], { p: [0, 12, -90], s: 70, col: 'rgba(255,200,150,1)', disc: 4, discCol: 0xfff0c8 });
  lights(scene, { sky: 0xffd8c8, ground: 0x5a4a7a, hemi: 1.3, sunCol: 0xffb07a, sun: 2.1, sunP: [-14, 12, -40], box: 30, fill: [0xb8c8ff, .5, [8, 8, 20]] });
  const road = M(0xffffff, { map: ground('#8a8690', { pebbles: 300, scribbles: 30, patches: 12, leaves: 40, leafCols: ['#d8442c', '#f2a83a', '#c83234'] }, [40, 20], 401) });
  [[-1, 0], [1, 0]].forEach(([sd]) => mesh(scene, new THREE.PlaneGeometry(200, 96), road, 0, 0, sd * 51.4, { rx: -Math.PI / 2, cast: false }));
  [-1, 1].forEach(sd => mesh(scene, new THREE.PlaneGeometry(1.6, 200), M(0xffffff, { map: stones('#b8b0a4', 2, [1, 60], 402) }), sd * 4.3, .01, 0, { rx: -Math.PI / 2, cast: false }));
  for (let z = -60; z < 40; z += 3) mesh(scene, new THREE.PlaneGeometry(.12, 1.4), M(0xf2f2ee), 0, .012, z, { rx: -Math.PI / 2, cast: false });
  const wt = waterTex('#3a5a6a', [20, 2]); canal(scene, -100, 100, 0, 6, 2.6, M(0xffffff, { map: wt })); modernBridge(scene, 0, 0, { len: 6.4, w: 8 });
  const walls = ['#ece0cc', '#e2d4bc', '#f2e8d6', '#d8ccb8', '#efe4d0'];
  for (let i = 0; i < 9; i++) [-1, 1].forEach(sd => { const z = 7 + i * 5.6 - 56 * (i > 4 ? 0 : 0), zz = sd > 0 ? -6 - i * 5.8 : -6.4 - i * 5.6; modernHouse(scene, sd * 8.2, zz - 2.6, 5.2, { ry: -sd * Math.PI / 2, wall: walls[(i + (sd > 0)) % 5], seed: 410 + i * 2 + (sd > 0), tile: i % 3 ? '#4a4e5a' : '#5a5a66' }); });
  for (let i = 0; i < 3; i++) [-1, 1].forEach(sd => modernHouse(scene, sd * 8.2, 6 + i * 5.8 + 2.6, 5.2, { ry: -sd * Math.PI / 2, wall: walls[(i + 2 + (sd > 0)) % 5], seed: 440 + i * 2 + (sd > 0) }));
  const poleA = [-1, 1].map(sd => [6, -8, -22, -36, -50].map((z, i) => utilityPole(scene, sd * 5.4, z, { trans: i === 1, sign: sd > 0 ? '堀川通' : '上京区' }))); poleA.forEach(p => wires(scene, p, .5)); wires(scene, [poleA[0][1], poleA[1][1]], .7); wires(scene, [poleA[0][3], poleA[1][3]], .7);
  [[-5.2, 3.6], [5.2, -3.6], [-5.2, -14], [5.2, -26]].forEach(([x, z]) => { lampPost(scene, x, z); lightPool(scene, x * .85, z, 1.5, 'rgba(255,210,150,1)', .3); });
  vending(scene, 5.6, -10.6, -Math.PI / 2); vending(scene, 5.6, -11.5, -Math.PI / 2, 0x2a6ad8); lightPool(scene, 4.8, -11, 1.3, 'rgba(220,240,255,1)', .25);
  [[-5.0, -9, .3, 0x2a6ac8], [-5.0, -9.8, .25, 0xc8342a], [-4.9, -10.6, .35, 0xe8e8e8], [4.9, 4.6, -.2, 0x3a8a4a]].forEach(([x, z, ry, c]) => bicycle(scene, x, z, Math.PI / 2 + ry, c));
  [[-3.5, 4.6], [3.6, -4.5]].forEach(([x, z], i) => { crate(scene, x, z, .4, i); sack(scene, x + .4, z + .2, .35); });
  [[-6, 2.2, 1.0, 1], [6.2, -2.4, 1.1, 2], [-9, -2.2, 1.05, 3], [10, 2.4, .95, 4], [-14, 2.6, 1.1, 5], [15, -2.6, 1.0, 6], [-20, -2.4, 1.0, 7], [21, 2.2, 1.1, 8]].forEach(([x, z, s, sd]) => maple(scene, x, z, s, 400 + sd));
  // the landmark: the hills to the north with a pagoda silhouette and a temple roof, at the end of the street
  for (let i = 0; i < 9; i++) mesh(scene, new THREE.SphereGeometry(18 + (i % 3) * 6, 14, 10), M(0xffffff, { map: foliage(i % 2 ? '#7a5a6a' : '#8a6a72', [3, 2], 450 + i) }), -70 + i * 18, -6, -100 - (i % 2) * 10, { s: [1.3, .7, 1], cast: false });
  pagoda(scene, 5, -78, 1.8); for (let i = 0; i < 5; i++) maple(scene, -16 + i * 7, -66 - (i % 2) * 4, 1.4, 460 + i, ['#c84a3a', '#d87a3a', '#b8443a']);
  clouds(scene, [[-46, 56, -170, 44], [30, 70, -190, 52], [78, 48, -150, 36], [-96, 62, -150, 40]], '#ffd8c8', '#b88aa8');
  godRays(scene, [-14, 12, -40], [2, -2, 6], 8, 0xffd0a0, .06, 470);
  const leaves = [particles(scene, 140, [-8, 8, 0, 8, -30, 10], 0xffffff, .2, 471, { map: mapleLeaf('#d8442c'), fall: .55, dx: .9, wind: .25 }), particles(scene, 100, [-8, 8, 0, 8, -30, 10], 0xffffff, .18, 472, { map: mapleLeaf('#f2a83a'), fall: .5, dx: .8, wind: .2 })];
  const ms = mist(scene, [[-8, 1.5, -40, 10], [8, 1.5, -50, 12]], 'rgba(255,214,200,1)', .16);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff0ea, rim: 'rgba(255,190,150,.55)', rimDir: -1, update(t) { wt.offset.set(t * .03, 0); leaves.forEach(l => l(t)); ms(t); } };
}

// ===== Heian-kyo, a thousand years ago. Key (rain): ink navy, moonlit blue-grey, wet ochre walls; accent: one warm lantern and the moon.
// (dusk): violet and amber, for the aunt's visit. The road runs along z over the wooden Modoribashi; the river runs along x under it.
function heianSet(mode) { occReset(); const rain = mode === 'rain', scene = new THREE.Scene(); scene.fog = new THREE.Fog(rain ? 0x1e2a44 : 0x8a6a7a, rain ? 18 : 30, rain ? 110 : 140);
  if (rain) skyDome(scene, [[0, '#060a1a'], [.45, '#121e3a'], [.8, '#2a3a5e'], [1, '#3e4e72']], null);
  else skyDome(scene, [[0, '#2a2a5a'], [.45, '#6a4a7a'], [.75, '#d8806a'], [1, '#f2b880']], { p: [20, 10, -90], s: 60, col: 'rgba(255,190,140,1)' });
  lights(scene, rain ? { sky: 0x8aa0e0, ground: 0x1a2240, hemi: 1.3, sunCol: 0xb8ccff, sun: 1.7, sunP: [-16, 26, -30], box: 34, fill: [0xffa060, .35, [4, 3, 8]] } : { sky: 0xffd0b8, ground: 0x4a3a5a, hemi: 1.2, sunCol: 0xffa070, sun: 2.0, sunP: [20, 10, -40], box: 34, fill: [0xa0b0ff, .4, [-8, 8, 20]] });
  const moon = rain ? moonDisc(scene, [-30, 40, -120], 26) : null;
  mesh(scene, new THREE.PlaneGeometry(200, 97), M(0xffffff, { map: ground(rain ? '#6a6058' : '#a88a6a', { pebbles: 500, scribbles: 50, patches: 20 }, [16, 8], 501) }), 0, 0, 51.5, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(200, 97), M(0xffffff, { map: ground(rain ? '#6a6058' : '#a88a6a', { pebbles: 500, scribbles: 50, patches: 20 }, [16, 8], 502) }), 0, 0, -51.5, { rx: -Math.PI / 2, cast: false });
  // the river: sunken between grassy, rocky banks
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(200, 1.6, 1.5), M(0xffffff, { map: stones(rain ? '#5a5a5e' : '#8a8078', 3, [40, 1], 503) }), 0, -.8, sd * 3.7, { rx: sd * .5, cast: false, ink: 1.003 }));
  const wt = waterTex(rain ? '#1e3050' : '#4a5a7a', [30, 2]); mesh(scene, new THREE.PlaneGeometry(200, 7), M(0xffffff, { map: wt }), 0, -1.1, 0, { rx: -Math.PI / 2, cast: false });
  rocks(scene, 40, [-30, 30, -3.4, 3.4], 504, 0x6a6a70); grass(scene, 200, [-40, 40, -6, 6], 505, rain ? [0x3a5a3a, 0x4a6a44] : [0x6a8a4a, 0x7a9a54], .5);
  heianBridge(scene, 0, 0, { len: 12, w: 3.6, h: .5, y: .1 });
  // the road beyond: earthen walls both sides, gates, mansions behind them (one-point perspective toward the landmark pagoda)
  [-1, 1].forEach(sd => { [[-8, -26], [8, 28]].forEach(([z0, z1]) => { const L = Math.abs(z1 - z0), zc = (z0 + z1) / 2; tsuiji(scene, sd * 5.5, zc, L, { ry: Math.PI / 2, h: 2.3 }); });
    tsuiji(scene, sd * 5.5, -44, 30, { ry: Math.PI / 2, h: 2.3 }); heianGate(scene, sd * 5.4, -22, { ry: -sd * Math.PI / 2 }); heianGate(scene, sd * 5.4, 14, { ry: -sd * Math.PI / 2 });
    [-14, -32, -50, 18].forEach((z, i) => shinden(scene, sd * 13, z, { ry: -sd * Math.PI / 2, w: 10, d: 7, post: i % 2 ? '#a8442c' : '#c8542c' })); });
  heianCity(scene, [-80, 80, -90, 80], 506, [0, 0, 14]);
  pagoda(scene, 0, -82, 2.2); [[-6, -2, 1.1, 1], [6.5, 2.4, 1.0, 2], [-7, 2.6, 1.0, 3], [7, -2.6, 1.15, 4], [-14, -3, 1.2, 5], [15, 3, 1.1, 6]].forEach(([x, z, s, sd]) => { const u = willow(scene, x, z, s, 510 + sd); WIL.push(u); });
  for (let i = 0; i < 10; i++) { const r = rnd(520 + i); pine(scene, (i % 2 ? 1 : -1) * (9 + r() * 4), -60 + i * 12, 1.2 + r() * .5, 530 + i); }
  [[-2.4, 7.2], [2.4, -7.2]].forEach(([x, z]) => { stoneLantern(scene, x, z, .8, true); lightPool(scene, x, z, 1.6, 'rgba(255,180,100,1)', rain ? .4 : .25); });
  [[-3.4, 9], [3.2, 10.5], [-3.6, -10]].forEach(([x, z], i) => { barrel(scene, x, z, .55); sack(scene, x + .4, z + .3, .4); if (i === 1) crate(scene, x - .5, z, .45, 2); });
  const wl = WIL.splice(0); let rainU = null, rainP = null;
  if (rain) { rainU = particles(scene, 1600, [-16, 16, 0, 16, -30, 14], 0xffffff, .55, 540, { map: streak(), fall: 18, dx: .1, wind: -1.2, op: .7 }); rainP = scene.children[scene.children.length - 1]; clouds(scene, [[-40, 46, -130, 70], [30, 52, -140, 80], [-10, 60, -150, 60], [80, 44, -120, 70]], '#4a5a7a', '#1a2440'); }
  else clouds(scene, [[-50, 50, -160, 50], [40, 60, -170, 60], [90, 44, -140, 44]], '#ffd0b8', '#a87a9a');
  const ms = mist(scene, rain ? [[-10, .6, 0, 14], [10, .8, -2, 14], [0, 1.2, -30, 18]] : [[-10, 1, -30, 12], [10, 1, -40, 12]], rain ? 'rgba(140,160,210,1)' : 'rgba(255,210,190,1)', rain ? .3 : .16);
  const flies = rain ? null : particles(scene, 60, [-6, 6, .5, 3, -10, 10], 0xffe8a0, .1, 541, { hover: true, add: true, twinkle: true });
  scene.userData.occ = occReset();
  return { scene, rain: rainP, tint: rain ? 0xd8e2ff : 0xfff0ea, rim: rain ? 'rgba(170,200,255,.6)' : 'rgba(255,190,140,.55)', rimDir: rain ? -1 : 1,
    update(t) { wt.offset.set(t * .04, 0); wl.forEach(u => u(t)); rainU && rainU(t); ms(t); flies && flies(t); if (moon) moon.material.opacity = .9 + Math.sin(t * .4) * .1; } };
}
const WIL = [];

// ===== Kitano shrine at night: Tsuna lands on the roof of the corridor. Key: midnight blue, cypress-bark brown, vermilion posts, a huge moon.
// The corridor roof runs along x at z=0, ridge at y~4.6; the main hall behind (z=-14); pines and plum trees; lanterns below.
function kitanoNightSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a2444, 24, 120);
  skyDome(scene, [[0, '#050818'], [.5, '#101c3a'], [.82, '#2a3a64'], [1, '#4a5a86']], null); const moon = moonDisc(scene, [8, 30, -90], 44);
  lights(scene, { sky: 0x9ab0f0, ground: 0x1a2240, hemi: 1.35, sunCol: 0xc8d8ff, sun: 1.9, sunP: [8, 30, -60], box: 30, fill: [0xffa060, .4, [0, 3, 8]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#7a7268', { pebbles: 700, scribbles: 40 }, [20, 20], 601) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const red = M(0xffffff, { map: woodGrain('#c8442c', [1, 1], 602) }), hw = M(0xffffff, { map: hiwadaTex() });
  for (let i = -6; i <= 6; i++) [-1.2, 1.2].forEach(pz => mesh(scene, new THREE.CylinderGeometry(.14, .15, 3.2, 10), red, i * 2.4, 1.6, pz, { ink: true }));
  mesh(scene, new THREE.BoxGeometry(31, .3, 2.8), red, 0, 3.25, 0, { ink: true }); mesh(scene, new THREE.BoxGeometry(31, 1.2, .1), M(0xffffff, { map: lattice('#c8442c') }), 0, 2.4, -1.1);
  roof(scene, 32, 4.4, 1.3, hw, M(0x4a3020), 0, 3.4, 0);
  const hall = new THREE.Group(); hall.position.set(0, 0, -14); scene.add(hall); mesh(hall, new THREE.BoxGeometry(18, 1.2, 10), M(0xffffff, { map: stones('#8a8478', 2, [6, 1], 603) }), 0, .6, 0, { ink: true });
  for (let i = 0; i < 8; i++) mesh(hall, new THREE.CylinderGeometry(.26, .28, 4.4, 12), red, -7.7 + i * 2.2, 3.4, 4.4, { ink: true }); mesh(hall, new THREE.BoxGeometry(16, 3.8, .2), M(0xffffff, { map: lattice('#e8b84a') }), 0, 3.2, 4.0);
  roof(hall, 20, 13, 5.2, hw, M(0x4a3020), 0, 5.6, 0); mesh(hall, new THREE.BoxGeometry(14, .3, .3), M(0xe8c050), 0, 10.9, 0);
  palaceGate(scene, 0, 14, 1.2, { tile: '#4a3a32' });
  [[-6, 5], [6, 5], [-6, 9], [6, 9], [-10, -5], [10, -5]].forEach(([x, z]) => { stoneLantern(scene, x, z, 1, true); lightPool(scene, x, z, 1.8, 'rgba(255,180,100,1)', .35); });
  for (let i = 0; i < 12; i++) { const r = rnd(610 + i); pine(scene, (i % 2 ? 1 : -1) * (18 + r() * 10), -30 + i * 5, 1.4 + r() * .6, 620 + i); }
  lanternString(scene, [-14, 3.0, 1.4], [14, 3.0, 1.4], { n: 11, droop: .2, col: '#f2d27a' });
  heianCity(scene, [-90, 90, -90, 90], 630, [0, 0, 26]);
  clouds(scene, [[-40, 34, -110, 60], [40, 40, -120, 70], [-90, 30, -80, 60]], '#5a6a8a', '#1a2440');
  const rainU = particles(scene, 900, [-14, 14, 0, 14, -10, 12], 0xffffff, .5, 640, { map: streak(), fall: 16, dx: .1, wind: -1, op: .55 }), rainP = scene.children[scene.children.length - 1];
  const ms = mist(scene, [[-14, 2, -6, 14], [14, 2, -8, 14]], 'rgba(150,170,220,1)', .22);
  scene.userData.occ = occReset();
  return { scene, rain: rainP, tint: 0xdce4ff, rim: 'rgba(180,205,255,.6)', rimDir: 1, update(t) { rainU(t); ms(t); } };
}

// ===== Tsuna's house: the main room of a Heian mansion. Key: lamplight amber, lacquer black and gold, vermilion posts, indigo shadows.
// The chest sits at the centre (z=-1); the open side with bamboo blinds faces +z; the ceiling is exposed beams at y~3.6 (the demon breaks through it).
function tsunaHouseSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x140c14); scene.fog = new THREE.Fog(0x1a1018, 14, 40);
  lights(scene, { sky: 0xffc890, ground: 0x2a1a2a, hemi: .9, sunCol: 0xffc890, sun: 1.0, sunP: [6, 10, 10], box: 12, fill: [0x8a90ff, .35, [-6, 4, 8]] });
  mesh(scene, new THREE.PlaneGeometry(30, 30), M(0xffffff, { map: planks('#5a3a26', 10, [3, 3], 701) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  [[-2.6, -2.6], [2.6, -2.6]].forEach(([x, z]) => mesh(scene, new THREE.BoxGeometry(2.0, .1, 3.6), M(0xffffff, { map: tatami('#c8b878', [1, 2], 702) }), x, .05, z, { ink: true }));
  const red = M(0xffffff, { map: woodGrain('#b8442c', [1, 1], 703) });
  [[-4.5, -5], [0, -5], [4.5, -5], [-4.5, 3.5], [4.5, 3.5], [-4.5, -.8], [4.5, -.8]].forEach(([x, z]) => mesh(scene, new THREE.CylinderGeometry(.18, .2, 4, 12), red, x, 2, z, { ink: true }));
  mesh(scene, new THREE.BoxGeometry(9.4, 4, .2), M(0xffffff, { map: plaster('#e8dcc0') }), 0, 2, -5.2, { ink: 1.01 });
  mesh(scene, new THREE.BoxGeometry(5, 2.6, .1), M(0xffffff, { map: misuTex() }), 0, 2.4, -5.05);
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.2, 4, 9), M(0xffffff, { map: plaster('#e2d4b8') }), sd * 4.7, 2, -.8, { ink: 1.01 }));
  [-2.6, 0, 2.6].forEach(x => { const m = mesh(scene, new THREE.BoxGeometry(2.4, 1.5, .06), M(0xffffff, { map: misuTex() }), x, 3.15, 3.5); });
  // ceiling: beams and boards (the roof the demon breaks)
  for (let i = -4; i <= 4; i++) mesh(scene, new THREE.BoxGeometry(.2, .24, 9.4), M(0xffffff, { map: woodGrain('#3a2a22', [1, 1], 704) }), i * 1.15, 3.9, -.8, { ink: true });
  mesh(scene, new THREE.BoxGeometry(9.6, .1, 9.6), M(0xffffff, { map: planks('#4a3428', 12, [1, 1], 705) }), 0, 4.06, -.8, { cast: false });
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(9.6, .3, .3), M(0xffffff, { map: woodGrain('#3a2a22', [1, 1], 706) }), 0, 3.85, sd * 3.6 - .8, { ink: true }));
  const chest = karabitsu(scene, 0, 0, -1.2, { s: 1.1 });
  byobu(scene, -2.8, -4.2, .15, 1.05); kicho(scene, 3.2, -3.4, -.4, '#8a5a9a'); kicho(scene, -3.8, 1.6, .6, '#c87a5a');
  const lamps = [[-3.6, -2.2], [3.4, -1.0], [-1.6, 2.4], [2.2, 2.8]].map(([x, z]) => todai(scene, x, z, { i: 4.5 }));
  const rack = new THREE.Group(); rack.position.set(3.8, 0, -4.4); scene.add(rack); mesh(rack, new THREE.BoxGeometry(.9, .1, .3), M(0x1a1214), 0, .05, 0, { ink: true }); [-.35, .35].forEach(px => mesh(rack, new THREE.BoxGeometry(.06, .7, .06), M(0x1a1214), px, .4, 0, { ink: true }));
  mesh(rack, new THREE.CylinderGeometry(.035, .035, 1.2, 6), M(0x1a1214), 0, .62, .06, { rz: Math.PI / 2 - .1, ink: 1.4 }); mesh(rack, new THREE.BoxGeometry(.06, .07, .07), M(0xe8c050), -.42, .58, .06);
  [[-1.9, 1.2, '#7a3a5a'], [1.6, 1.4, '#3a4a7a']].forEach(([x, z, c]) => { mesh(scene, new THREE.BoxGeometry(.7, .08, .7), M(0xffffff, { map: tatami(c, [1, 1], 707) }), x, .04, z, { ink: true }); });
  const dust = particles(scene, 120, [-4, 4, .3, 3.6, -5, 3], 0xffd8a0, .05, 708, { hover: true, add: true, dx: .4 });
  scene.userData.occ = occReset();
  return { scene, tint: 0xffe8d8, rim: 'rgba(255,180,110,.6)', rimDir: 1,
    update(t, sh, lt) { lamps.forEach(u => u(t)); dust(t); const sp = (sh && sh.o.sp) || {}; const av = v => (v && typeof v === 'object' && 'a' in v) ? (lt <= v.t0 ? v.a : lt >= v.t1 ? v.b : v.a + (v.b - v.a) * ((lt - v.t0) / (v.t1 - v.t0))) : v; chest.lid(av(sp.lid ?? 0), av(sp.glow ?? 0)); } };
}

// ===== present-day Kitano Tenmangu in autumn. Key: vermilion, gold, maple red, pine green, pale stone; accent: lantern gold.
// The stone path runs along z toward the Romon gate (landmark) and the hall beyond; visitors, a shrine maiden, the reclining ox.
function kitanoTodaySet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf6d8c0, 40, 150);
  skyDome(scene, [[0, '#4a8ad8'], [.5, '#8ac0e8'], [.8, '#f6d8b0'], [1, '#ffe8c8']], { p: [-30, 20, -80], s: 60, col: 'rgba(255,226,180,1)', disc: 4, discCol: 0xfff4d8 });
  lights(scene, { sky: 0xffe8d0, ground: 0x6a6a8a, hemi: 1.3, sunCol: 0xffd0a0, sun: 2.3, sunP: [-20, 18, -20], box: 30, fill: [0xb0c8ff, .45, [10, 8, 20]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#d8ccb4', { pebbles: 900, scribbles: 40, leaves: 70, leafCols: ['#d8442c', '#f2a83a', '#c83234'] }, [20, 20], 801) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(4, 60), M(0xffffff, { map: stones('#c8c0b0', 8, [1, 12], 802) }), 0, .01, -6, { rx: -Math.PI / 2, cast: false });
  palaceGate(scene, 0, -18, 1.35, { tile: '#4a3a32' }); shimenawa(scene, [-2.2, 4.4, -17.2], [2.2, 4.4, -17.2], { r: .08 });
  const hall = new THREE.Group(); hall.position.set(0, 0, -34); scene.add(hall); const red = M(0xffffff, { map: woodGrain('#c8442c', [1, 1], 803) });
  mesh(hall, new THREE.BoxGeometry(16, 1, 8), M(0xffffff, { map: stones('#a8a090', 2, [6, 1], 804) }), 0, .5, 0, { ink: true }); for (let i = 0; i < 7; i++) mesh(hall, new THREE.CylinderGeometry(.24, .26, 4, 12), red, -6.6 + i * 2.2, 3, 3.6, { ink: true });
  mesh(hall, new THREE.BoxGeometry(14, 3.4, .2), M(0xffffff, { map: lattice('#e8b84a') }), 0, 2.8, 3.2); roof(hall, 18, 11, 4.6, M(0xffffff, { map: hiwadaTex() }), M(0x4a3020), 0, 5, 0);
  torii(scene, 0, 8, 1.4, 0x6a6a72);
  [[-2.8, 4], [2.8, 4], [-2.8, -2], [2.8, -2], [-2.8, -8], [2.8, -8], [-2.8, -13], [2.8, -13]].forEach(([x, z]) => stoneLantern(scene, x, z, 1, true));
  stoneOx(scene, -4.2, 1.2, .5, 1); stoneOx(scene, 4.6, -5, -2.6, .9); emaRack(scene, 5.2, 1.5, -.5); emaRack(scene, -5.4, -6, .6);
  [[-7, 2, 1.2, 1], [7, -1, 1.3, 2], [-8, -10, 1.4, 3], [8, -12, 1.3, 4], [-6, -22, 1.5, 5], [6.5, -24, 1.4, 6], [-11, -4, 1.3, 7], [11, 5, 1.2, 8]].forEach(([x, z, s, sd]) => maple(scene, x, z, s, 810 + sd));
  for (let i = 0; i < 8; i++) { const r = rnd(820 + i); pine(scene, (i % 2 ? 1 : -1) * (14 + r() * 6), -40 + i * 6, 1.4 + r() * .5, 830 + i); }
  [-1, 1].forEach(sd => [2, -6, -12].forEach((z, i) => nobori(scene, sd * 3.6, z, { col: ['#c8342a', '#f2f2ea', '#2a4a8a'][i], seed: 840 + i + (sd > 0) * 3, ry: sd * -.3 })));
  lanternString(scene, [-3.4, 3.6, -16.4], [3.4, 3.6, -16.4], { n: 7, droop: .3, col: '#f2d27a' }); lanternString(scene, [-3.6, 3.4, 4], [3.6, 3.4, 4.5], { n: 6, droop: .4, col: '#e84a3a' });
  [[-3.4, 6.2], [3.5, -4.5]].forEach(([x, z], i) => { crate(scene, x, z, .4, i); barrel(scene, x + .3, z - .6, .5); });
  clouds(scene, [[-50, 50, -160, 50], [40, 66, -180, 60], [90, 40, -140, 40]], '#ffffff', '#c8dcf4'); godRays(scene, [-20, 18, -20], [2, -2, 4], 10, 0xffe0b0, .07, 850);
  const leaves = [particles(scene, 160, [-7, 7, 0, 7, -26, 10], 0xffffff, .2, 851, { map: mapleLeaf('#d8442c'), fall: .5, dx: .9, wind: .2 }), particles(scene, 120, [-7, 7, 0, 7, -26, 10], 0xffffff, .18, 852, { map: mapleLeaf('#f2b83a'), fall: .45, dx: .8, wind: .15 })];
  const ms = mist(scene, [[-8, 1.5, -28, 10], [8, 1.5, -32, 10]], 'rgba(255,236,214,1)', .14);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff4ea, rim: 'rgba(255,214,160,.6)', rimDir: -1, update(t) { leaves.forEach(l => l(t)); ms(t); } };
}

export const SETS18 = { kyoto: kyotoSet, heianRain: () => heianSet('rain'), heianDusk: () => heianSet('dusk'), kitanoNight: kitanoNightSet, tsunaHouse: tsunaHouseSet, kitano: kitanoTodaySet };
