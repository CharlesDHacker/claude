// JP22 sets: Momotaro, the Peach Boy.
// farmhouse: the old couple's home inside: wooden floor and tatami, a sunken hearth with a hanging kettle, beams, a shoji wall glowing
//   with afternoon light, a low table with a cutting board (the peach sits on it at (0, .62, -.6)).
// peachRoad: a mountain path in autumn: a winding dirt road, maples and pines, far blue mountains, golden afternoon.
// oniIsle: Onigashima: a craggy island across a dark violet sea, a great stone oni-face gate with glowing eyes, torches, red storm sky.
// classroom: a Meiji-era schoolroom: wooden desks, a blackboard with 桃太郎 chalked on it, paper windows, a teacher's desk.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, ctex, grass, glowTex } from './sets3d.js';
import { ground, stones, woodGrain, planks, tatami, water, rockTex } from './drawtex.js';
import { lightPool, torii, lanternString } from './kit.js';
import { maple } from './kit18.js';

const spr = (par, tex, s, op = 1, add = true, sy) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } : { transparent: true, depthWrite: false, fog: false }))); m.scale.set(s, sy || s, 1); par.add(m); return m; };
const shojiTex = (lit) => ctex(512, 512, (x, w, h) => { x.fillStyle = lit ? '#fff4d8' : '#e8dcc0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a4a2a'; x.lineWidth = 10; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); } for (let j = 0; j <= 6; j++) { x.beginPath(); x.moveTo(0, j * h / 6); x.lineTo(w, j * h / 6); x.stroke(); } }, [3, 1]);

// ===== farmhouse interior
function farmhouseSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a2414, 14, 40); scene.background = new THREE.Color(0x2a1a10);
  lights(scene, { sky: 0xffe0b8, ground: 0x4a3020, hemi: 1.15, sunCol: 0xffd090, sun: 2.0, sunP: [-6, 6, 2], box: 14, fill: [0xff8a40, .6, [0, 1.2, -1.6]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: planks('#7a5434', 6, [8, 8], 2201) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(5, 3), M(0xffffff, { map: tatami('#c8b46a', [2, 1], 2202) }), 0, .01, -.6, { rx: -Math.PI / 2, cast: false });
  const wd = M(0xffffff, { map: woodGrain('#6a4a2a', [3, 1], 2203) });
  mesh(scene, new THREE.BoxGeometry(14, 5, .2), M(0xffffff, { map: woodGrain('#8a6a44', [4, 2], 2204) }), 0, 2.5, -4, { ink: true });
  mesh(scene, new THREE.PlaneGeometry(4.4, 2.4), M(0xffffff, { map: shojiTex(true), emissive: 0x4a3a20 }), -2.6, 1.6, -3.88, { cast: false, ink: true });
  for (let i = -2; i <= 2; i++) mesh(scene, new THREE.BoxGeometry(.25, 5, .25), wd, i * 3, 2.5, -3.8, { ink: true }); mesh(scene, new THREE.BoxGeometry(14, .3, .3), wd, 0, 4.2, -3.6, { ink: true }); mesh(scene, new THREE.BoxGeometry(.3, .3, 10), wd, 0, 4.4, 0, { ink: true });
  // the hearth: a sunken square of ash with a hanging iron kettle and embers
  const hz = 1.6, hx = 2.2; mesh(scene, new THREE.BoxGeometry(1.3, .08, 1.3), wd, hx, .04, hz, { ink: true }); mesh(scene, new THREE.BoxGeometry(1.1, .06, 1.1), M(0x6a6460), hx, .06, hz, { cast: false });
  mesh(scene, new THREE.CylinderGeometry(.015, .015, 3.4, 5), M(0x3a2a1a), hx, 2.6, hz); mesh(scene, new THREE.SphereGeometry(.26, 16, 10), M(0x2a2624), hx, .9, hz, { s: [1, .8, 1], ink: true });
  const ember = spr(scene, glowTex('rgba(255,130,40,1)'), 1.4, .6); ember.position.set(hx, .2, hz); const el = new THREE.PointLight(0xff8a40, 4, 6, 1.6); el.position.set(hx, .5, hz); scene.add(el);
  // the low table with a cutting board (the peach goes on it)
  mesh(scene, new THREE.BoxGeometry(1.8, .12, 1.0), wd, 0, .46, -.6, { ink: true }); [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]].forEach(([x, z]) => mesh(scene, new THREE.BoxGeometry(.1, .42, .1), wd, x, .22, -.6 + z * .9));
  mesh(scene, new THREE.BoxGeometry(1.0, .06, .7), M(0xffffff, { map: woodGrain('#d8b888', [1, 1], 2205) }), 0, .55, -.6, { ink: true });
  [[-4.4, -3.4], [4.6, -3.2]].forEach(([x, z], i) => { mesh(scene, new THREE.CylinderGeometry(.35, .4, .8, 12), M(i ? 0x8a5a3a : 0x5a4a3a), x, .4, z, { ink: true }); });
  godRays(scene, [-2.6, 3, -3.8], [1, -1, 2], 6, 0xffe0b0, .08, 2206); const dust = particles(scene, 60, [-4, 4, .3, 3.5, -3, 2], 0xfff0c8, .05, 2207, { hover: true, twinkle: true });
  const smoke = particles(scene, 24, [hx - .3, hx + .3, 1, 3.5, hz - .3, hz + .3], 0xd8d0c8, .5, 2208, { fall: -.4, dx: .15, op: .25 });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e0, rim: 'rgba(255,190,120,.6)', rimDir: -1, update(T) { dust(T); smoke(T); el.intensity = 3.6 + Math.sin(T * 13) * .5; ember.material.opacity = .5 + Math.sin(T * 9) * .1; } };
}
// ===== road: an autumn mountain path
function roadSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf2c898, 30, 150);
  skyDome(scene, [[0, '#3a6ac8'], [.5, '#8ab8e8'], [.82, '#f6d4a0'], [1, '#ffe2b8']], { p: [30, 16, -90], s: 50, col: 'rgba(255,220,160,1)', disc: 4, discCol: 0xfff0d0 });
  lights(scene, { sky: 0xfff0d0, ground: 0x7a6a4a, hemi: 1.25, sunCol: 0xffc890, sun: 2.3, sunP: [24, 14, -20], box: 30, fill: [0x9ab0ff, .45, [-10, 6, 16]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#8a9a4a', { pebbles: 300, scribbles: 80, patches: 40 }, [20, 20], 2210) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const path = new THREE.Shape(); path.moveTo(-1.4, 12); path.bezierCurveTo(-1.6, 4, 1.8, -2, .6, -10); path.bezierCurveTo(-.4, -18, 3, -26, 2, -40); path.lineTo(3.2, -40); path.bezierCurveTo(4.2, -26, .8, -18, 1.8, -10); path.bezierCurveTo(3, -2, -.2, 4, 1.4, 12); path.closePath();
  const pg = new THREE.ShapeGeometry(path, 24); pg.rotateX(Math.PI / 2); mesh(scene, pg, M(0xffffff, { map: ground('#c8a878', { pebbles: 400, scribbles: 30 }, [4, 4], 2211), side: THREE.DoubleSide }), 0, .01, 0, { cast: false });
  [[-4, -2], [4.5, -5], [-5, -9], [6, -12], [-3.5, -16], [5, 2]].forEach(([x, z], i) => maple(scene, x, z, 1.0 + (i % 3) * .15, 2212 + i, ['#e87a2a', '#f2a83a', '#d8442c', '#c86a2a']));
  for (let i = 0; i < 14; i++) { const r = rnd(2220 + i); pine(scene, (i % 2 ? 1 : -1) * (8 + r() * 10), -6 - i * 4, 1.3 + r() * .6, 2230 + i); }
  [[-60, -160, 46], [10, -180, 60], [70, -170, 50]].forEach(([x, z, s], i) => { const m = mesh(scene, new THREE.ConeGeometry(s, s * .7, 5), M(i % 2 ? 0x6a7ab0 : 0x7a8ac0), x, s * .32, z, { cast: false }); });
  rocks(scene, 14, [-8, 8, -20, 6], 2240, 0x8a8478); grass(scene, 300, [-12, 12, -24, 10], 2241, [0x7a9a44, 0x8aaa4a, 0x6a8a3a], .45);
  const lv = particles(scene, 80, [-6, 6, 0, 6, -10, 6], 0xffffff, .14, 2242, { map: glowTex('rgba(240,130,50,1)'), fall: .5, dx: .7, wind: .3 }); clouds(scene, [[-50, 40, -150, 50], [40, 50, -160, 60]], '#ffffff', '#f2c8b0');
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4e8, rim: 'rgba(255,200,140,.6)', rimDir: 1, update(T) { lv(T); } };
}
// ===== oniIsle: the demon island
const gateTex = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#5a5258'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(30,20,30,.5)'; x.lineWidth = 6; for (let k = 0; k < 20; k++) { x.beginPath(); x.moveTo(Math.random() * w, Math.random() * h); x.lineTo(Math.random() * w, Math.random() * h); x.stroke(); } }, null);
function oniIsleSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a1a2a, 20, 120);
  skyDome(scene, [[0, '#12060e'], [.45, '#4a1428'], [.75, '#a8302a'], [1, '#f2783a']], { p: [-20, 6, -90], s: 50, col: 'rgba(255,120,60,1)' });
  lights(scene, { sky: 0xff9a7a, ground: 0x2a1020, hemi: 1.15, sunCol: 0xff8a50, sun: 1.9, sunP: [-20, 8, -40], box: 34, fill: [0x7a60d8, .5, [8, 6, 14]] });
  const wt = water('#3a2a5a', [20, 20], 2250); mesh(scene, new THREE.PlaneGeometry(300, 300), M(0xffffff, { map: wt }), 0, -.2, 0, { rx: -Math.PI / 2, cast: false });
  const rk = M(0xffffff, { map: stones('#5a4a52', 5, [4, 4], 2251) }); mesh(scene, new THREE.CylinderGeometry(14, 18, 1.4, 14), rk, 0, .5, -10, { ink: true, cast: false }); mesh(scene, new THREE.PlaneGeometry(26, 14), M(0xffffff, { map: ground('#6a5a5e', { pebbles: 400, scribbles: 50 }, [6, 4], 2252) }), 0, 1.22, -8, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(10, 12), M(0xffffff, { map: ground('#7a6a6a', { pebbles: 300 }, [3, 3], 2253) }), 0, .02, 3, { rx: -Math.PI / 2, cast: false });   // the landing beach in front
  for (let i = 0; i < 9; i++) { const r = rnd(2254 + i), x = (i % 2 ? 1 : -1) * (5 + r() * 8), z = -14 - r() * 10, h = 5 + r() * 8; mesh(scene, new THREE.ConeGeometry(2 + r() * 2, h, 5), rk, x, h / 2 + 1, z, { ink: true, ry: r() * 3 }); }
  // the great oni-face gate
  const gt = new THREE.Group(); gt.position.set(0, 1.2, -12); scene.add(gt); const gs = M(0xffffff, { map: gateTex() });
  mesh(gt, new THREE.BoxGeometry(9, 7, 2), gs, 0, 3.5, 0, { ink: true }); mesh(gt, new THREE.BoxGeometry(3, 3.6, 2.2), M(0x120a10), 0, 1.8, 0); [-1, 1].forEach(sd => { mesh(gt, new THREE.ConeGeometry(.8, 3.4, 6), M(0xf2e6c8), sd * 3.2, 8.4, 0, { rz: -sd * .35, ink: true }); });
  const eyes = [-1, 1].map(sd => { const e = spr(gt, glowTex('rgba(255,210,60,1)'), 2.2, .9); e.position.set(sd * 2.1, 5.2, 1.2); return e; });
  mesh(gt, new THREE.BoxGeometry(5, .5, .3), M(0xf2e6c8), 0, 3.9, 1.05, { ink: true }); for (let k = 0; k < 6; k++) mesh(gt, new THREE.ConeGeometry(.22, .6, 4), M(0xf2e6c8), -2 + k * .8, 3.5, 1.1, { rx: Math.PI, ink: true });
  const fires = [[-4, -7], [4, -7], [-6, -3], [6, -3]].map(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.08, .1, 2, 6), M(0x3a2a1a), x, 2.2, z, { ink: true }); const f = spr(scene, glowTex('rgba(255,150,50,1)'), 1.4, .9); f.position.set(x, 3.3, z); const l = new THREE.PointLight(0xff8a40, 3, 8, 1.6); l.position.set(x, 3.3, z); scene.add(l); return [f, l]; });
  clouds(scene, [[-50, 40, -150, 60], [40, 46, -160, 70]], '#a83a3a', '#2a0a1a'); const emb = particles(scene, 140, [-10, 10, 0, 10, -16, 6], 0xff9a40, .07, 2260, { fall: -.6, dx: .3, add: true, twinkle: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xffe8e0, rim: 'rgba(255,130,80,.75)', rimDir: -1,
    update(T) { wt.offset.set(T * .03, T * .02); emb(T); eyes.forEach(e => e.material.opacity = .7 + Math.sin(T * 3) * .25); fires.forEach(([f, l], i) => { const k = .8 + .2 * Math.sin(T * (11 + i)); f.scale.setScalar(1.3 * k); l.intensity = 3 * k; }); } };
}
// ===== classroom: Meiji-era school
const boardTex = () => ctex(1024, 512, (x, w, h) => { x.fillStyle = '#1e3a2e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a4a2a'; x.lineWidth = 28; x.strokeRect(0, 0, w, h);
  x.fillStyle = 'rgba(240,240,230,.92)'; x.font = 'bold 150px serif'; x.textAlign = 'center'; x.fillText('桃太郎', w / 2, h * .48); x.font = '60px serif'; x.fillText('尋常小學讀本', w / 2, h * .78);
  x.strokeStyle = 'rgba(240,240,230,.6)'; x.lineWidth = 6; x.beginPath(); x.arc(w * .14, h * .4, 60, 0, 7); x.stroke(); }, null);
function classroomSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x4a3a2a, 14, 40); scene.background = new THREE.Color(0x3a2a1e);
  lights(scene, { sky: 0xfff0d8, ground: 0x5a4a3a, hemi: 1.2, sunCol: 0xfff0d0, sun: 1.9, sunP: [8, 7, 2], box: 14, fill: [0x9ab0ff, .4, [-4, 4, 6]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: planks('#8a6a48', 8, [10, 10], 2270) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(14, 5, .2), M(0xffffff, { map: woodGrain('#c8b088', [4, 2], 2271) }), 0, 2.5, -4, { ink: true });
  mesh(scene, new THREE.PlaneGeometry(4.6, 2.3), M(0xffffff, { map: boardTex() }), 0, 2.4, -3.88, { cast: false, ink: true });
  mesh(scene, new THREE.BoxGeometry(.2, 5, 10), M(0xffffff, { map: woodGrain('#c8b088', [2, 2], 2272) }), 6, 2.5, 0, { ink: true }); mesh(scene, new THREE.PlaneGeometry(6, 2.2), M(0xffffff, { map: shojiTex(true), emissive: 0x3a3020 }), 5.88, 2.2, 0, { ry: -Math.PI / 2, cast: false });
  const wd = M(0xffffff, { map: woodGrain('#6a4a2a', [2, 1], 2273) });
  for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) { const x = c * 1.9, z = .4 + r * 1.6; mesh(scene, new THREE.BoxGeometry(1.2, .08, .6), wd, x, .62, z, { ink: true }); mesh(scene, new THREE.BoxGeometry(1.1, .58, .06), wd, x, .3, z - .28, { ink: true }); }
  mesh(scene, new THREE.BoxGeometry(1.6, .9, .8), wd, -3.2, .45, -2.6, { ink: true }); godRays(scene, [6, 3, 0], [-2, -1, 0], 6, 0xfff0d0, .08, 2274);
  const dust = particles(scene, 60, [-4, 5, .3, 3.5, -3, 4], 0xfff0c8, .05, 2275, { hover: true, twinkle: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4ea, rim: 'rgba(255,230,190,.55)', rimDir: 1, update(T) { dust(T); } };
}
export const SETS22 = { farmhouse: farmhouseSet, peachRoad: roadSet, oniIsle: oniIsleSet, classroom: classroomSet };
