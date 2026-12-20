// AV01 sets ("Zib's Time Tours 1: Vikings never wore horns").
// fjord: a Viking village at dusk on a fjord: turf-roofed longhouses, a dragon-prowed longship with a striped sail at the shore,
//   steep dark mountains across violet water, a bonfire and torches, smoke and embers, an orange-to-navy sky.
// museum: a museum hall at night: a dark polished floor, one glass case on a plinth lit by a hard spotlight (the helmet stands
//   in it at y = 1.05, z = -.6), rope barriers on brass posts, framed pictures and a placard on the back wall.
// atelier: an 1820s painter's studio: plank floor, plaster walls, a tall arched north window with cold light, canvases leaning,
//   a table of paint pots and brushes, a plaster bust, a warm candle.
// operaStage: an 1876 opera stage: a gold proscenium arch, red velvet curtains, a painted backdrop of rocky peaks under a stormy
//   sky, gas footlights along the stage lip (z = 2.2), spotlight beams, and rows of red seats for the audience in front (z 3.4 .. 8).
// bronzeBog: a Bronze Age ceremony about 900 BC: a misty heath with dark bog pools under a big moon, a ring of standing stones,
//   a roaring bonfire at the back, carved wooden posts with bronze discs, sparks and mist.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, ctex, grass, glowTex } from './sets3d.js';
import { ground, stones, woodGrain, planks, water, rockTex, thatch } from './drawtex.js';
import { lightPool } from './kit.js';

const spr = (par, tex, s, op = 1, add = true, sy) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } : { transparent: true, depthWrite: false, fog: false }))); m.scale.set(s, sy || s, 1); par.add(m); return m; };
const fire = (par, x, y, z, s, seed) => { const f = spr(par, glowTex('rgba(255,150,50,1)'), 1.6 * s, .95); f.position.set(x, y + .5 * s, z); const c = spr(par, glowTex('rgba(255,236,170,1)'), .8 * s, .9); c.position.set(x, y + .35 * s, z);
  const l = new THREE.PointLight(0xff8a40, 4 * s, 9 * s, 1.5); l.position.set(x, y + .8 * s, z); par.add(l); return T => { const k = .85 + .15 * Math.sin(T * (11 + seed)) + .06 * Math.sin(T * 23 + seed); f.scale.setScalar(1.6 * s * k); c.scale.setScalar(.8 * s * (1.1 - k * .1)); l.intensity = 4 * s * k; }; };
const torch = (par, x, z, h = 2.0, seed = 1) => { mesh(par, new THREE.CylinderGeometry(.05, .07, h, 6), M(0x3a2a1a), x, h / 2, z, { ink: true }); return fire(par, x, h - .3, z, .55, seed); };

// ===== fjord: the Viking village at dusk
const turfTex = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#4e6a32'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = ['#5e7a3a', '#3e5a2a', '#6a8a44', '#7a6a3a'][k % 4]; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 2 + Math.random() * 10); } }, [3, 2]);
const sailTex = () => ctex(256, 256, (x, w, h) => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#f2e6c8' : '#c8302e'; x.fillRect(i * w / 6, 0, w / 6, h); } x.fillStyle = 'rgba(80,40,20,.15)'; for (let k = 0; k < 60; k++) x.fillRect(Math.random() * w, Math.random() * h, 2, 18); }, null);
function longhouse(par, x, z, L = 6, ry = 0, seed = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const W = 3.0, wallH = 1.3;
  mesh(g, new THREE.BoxGeometry(L, wallH, W), M(0xffffff, { map: planks('#6a4a2e', 10, [2, 1], 3101 + seed) }), 0, wallH / 2, 0, { ink: true });
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - .35, 0); sh.lineTo(0, 1.9); sh.lineTo(W / 2 + .35, 0); sh.lineTo(W / 2 + .15, -.1); sh.lineTo(-W / 2 - .15, -.1); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: L + .5, bevelEnabled: false }); rg.translate(0, 0, -(L + .5) / 2); const rm = mesh(g, rg, M(0xffffff, { map: turfTex() }), 0, wallH, 0, { ry: Math.PI / 2, ink: true });
  [-1, 1].forEach(sd => { const gab = new THREE.Shape(); gab.moveTo(-W / 2, 0); gab.lineTo(0, 1.8); gab.lineTo(W / 2, 0); gab.closePath(); mesh(g, new THREE.ShapeGeometry(gab), M(0xffffff, { map: planks('#5a3e26', 6, [1, 1], 3111 + seed), side: THREE.DoubleSide }), sd * (L / 2 + .01), wallH, 0, { ry: Math.PI / 2 });
    // crossed carved gable boards ending in dragon heads
    [-1, 1].forEach(s2 => mesh(g, new THREE.BoxGeometry(.1, 1.2, .14), M(0x3a2414), sd * (L / 2 + .3), wallH + 2.15, s2 * .22, { rx: s2 * .5, ink: true })); });
  mesh(g, new THREE.BoxGeometry(.8, 1.0, .06), M(0x2a1a10), 0, .5, W / 2 + .02); const glow = spr(g, glowTex('rgba(255,170,80,1)'), 1.4, .45); glow.position.set(0, .6, W / 2 + .1);
  const smoke = particles(par, 16, [x - .3, x + .3, wallH + 2, wallH + 5, z - .3, z + .3], 0xb8b0b8, .7, 3120 + seed, { fall: -.35, dx: .2, op: .25 }); return smoke; }
function longship(par, x, z, s = 1, ry = 0) { const g = new THREE.Group(); g.position.set(x, -.05, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g);
  const hs = new THREE.Shape(); hs.moveTo(-4.2, 1.6); hs.quadraticCurveTo(-3.8, .1, -2, 0); hs.lineTo(2, 0); hs.quadraticCurveTo(3.8, .1, 4.2, 1.6); hs.lineTo(3.7, 1.0); hs.quadraticCurveTo(2.8, .7, 2, .7); hs.lineTo(-2, .7); hs.quadraticCurveTo(-2.8, .7, -3.7, 1.0); hs.closePath();
  const wood = M(0xffffff, { map: planks('#7a5430', 5, [2, 1], 3130) }); [-1, 1].forEach(sd => mesh(g, new THREE.ExtrudeGeometry(hs, { depth: .08, bevelEnabled: false }), wood, 0, 0, sd * .55 - .04, { ink: true }));
  mesh(g, new THREE.BoxGeometry(4.4, .1, 1.1), wood, 0, .25, 0); for (let k = 0; k < 8; k++) [-1, 1].forEach(sd => { const sh = new THREE.Mesh(new THREE.CircleGeometry(.24, 18), M(k % 2 ? 0xc8302e : 0xf2c83a)); sh.position.set(-2.1 + k * .6, .55, sd * .62); sh.rotation.y = sd > 0 ? 0 : Math.PI; g.add(sh); });
  // dragon head prow and a curled tail
  const head = new THREE.Group(); head.position.set(4.25, 1.75, 0); g.add(head); mesh(head, new THREE.SphereGeometry(.22, 12, 8), M(0x6a4422), .1, .1, 0, { s: [1.4, .8, .7], ink: true }); mesh(head, new THREE.ConeGeometry(.06, .35, 5), M(0xf2e6c8), -.05, .32, 0, { rz: .4 });
  mesh(head, new THREE.SphereGeometry(.05, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd040 }), .22, .16, .12); mesh(g, new THREE.TorusGeometry(.25, .06, 6, 12, Math.PI * 1.4), M(0x6a4422), -4.3, 1.85, 0, { ink: true });
  mesh(g, new THREE.CylinderGeometry(.06, .08, 4.2, 6), M(0x5a3a1a), 0, 2.4, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.04, .04, 3.0, 6), M(0x5a3a1a), 0, 4.0, 0, { rz: Math.PI / 2 });
  const sail = mesh(g, new THREE.PlaneGeometry(2.8, 2.2, 8, 4), M(0xffffff, { map: sailTex(), side: THREE.DoubleSide }), 0, 2.85, .1, { cast: true }); return T => { const p = sail.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i); p.setZ(i, .25 * (1 - Math.abs(v) / 1.1) * (1 + .1 * Math.sin(T * 2 + u))); } p.needsUpdate = true; g.rotation.z = Math.sin(T * .8) * .015; }; }
function fjordSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x6a4a7a, 26, 140);
  skyDome(scene, [[0, '#141a3e'], [.42, '#4a3a7a'], [.72, '#d8645a'], [.86, '#f2a85a'], [1, '#ffd08a']], { p: [-30, 8, -110], s: 60, col: 'rgba(255,170,90,1)', disc: 5, discCol: 0xffd8a0 });
  lights(scene, { sky: 0xffc8a8, ground: 0x2a2440, hemi: 1.05, sunCol: 0xffa070, sun: 1.9, sunP: [-24, 9, -30], box: 30, fill: [0x7a8aff, .55, [10, 6, 14]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#6a7a3e', { pebbles: 300, scribbles: 90, patches: 50 }, [20, 20], 3140) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const path = new THREE.Shape(); path.moveTo(-1.5, 10); path.bezierCurveTo(-1, 3, 1.4, -2, .4, -7); path.lineTo(2.4, -7); path.bezierCurveTo(3, -2, .8, 3, 1.5, 10); path.closePath(); const pg = new THREE.ShapeGeometry(path, 20); pg.rotateX(Math.PI / 2);
  mesh(scene, pg, M(0xffffff, { map: ground('#8a7050', { pebbles: 400, scribbles: 30 }, [3, 3], 3141), side: THREE.DoubleSide }), 0, .01, 0, { cast: false });
  const wt = water('#3a3a7a', [16, 16], 3142); mesh(scene, new THREE.PlaneGeometry(300, 120), M(0xffffff, { map: wt, emissive: 0x1a1030 }), 0, -.08, -68, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(300, 3), M(0xffffff, { map: ground('#7a6a50', { pebbles: 500 }, [30, 1], 3143) }), 0, -.02, -8.4, { rx: -Math.PI / 2, cast: false });
  const rk = M(0xffffff, { map: rockTex() }); [[-40, -70, 26, 34], [-14, -90, 22, 40], [16, -80, 24, 30], [44, -66, 28, 38], [-70, -60, 30, 26], [70, -60, 22, 30]].forEach(([x, z, r, h], i) => mesh(scene, new THREE.ConeGeometry(r, h, 6), i % 2 ? M(0x4a4a6a) : M(0x3a3a5a), x, h / 2 - 1, z, { ry: i, cast: false }));
  [[-26, -50, 3], [24, -46, 3]].forEach(([x, z, s]) => { for (let k = 0; k < 8; k++) pine(scene, x + (k % 4) * 3 - 4, z + Math.floor(k / 4) * 3, s * .6, 3150 + k); });
  const sm = [longhouse(scene, -5.2, -2.2, 7, .12, 1), longhouse(scene, 5.6, -3.6, 6, -.25, 2), longhouse(scene, -9, -9, 6, .4, 3)];
  const ship = longship(scene, 2.6, -10.4, 1.15, .1);
  [[-3, 3], [3.4, 2.6], [-1.6, -5.4], [4.2, -6.6]].forEach(([x, z], i) => { const r = rnd(3160 + i); mesh(scene, new THREE.CylinderGeometry(.34, .3, .7, 12), M(0xffffff, { map: planks('#8a5a34', 6, [1, 1], 3161 + i) }), x, .35, z, { ink: true }); });
  for (let k = 0; k < 6; k++) mesh(scene, new THREE.BoxGeometry(.12, 1.1, .12), M(0x5a3e26), -7.5 + k * .55, .55, 3.6, { ink: true }); mesh(scene, new THREE.BoxGeometry(3.0, .1, .08), M(0x5a3e26), -6.1, .9, 3.6);
  // the bonfire and torches
  const pit = new THREE.Group(); pit.position.set(-.6, 0, -4.4); scene.add(pit); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mesh(pit, new THREE.DodecahedronGeometry(.2), M(0x6a6460), Math.cos(a) * .7, .1, Math.sin(a) * .7, { ink: true }); }
  for (let k = 0; k < 4; k++) mesh(pit, new THREE.CylinderGeometry(.06, .06, 1.1, 5), M(0x3a2414), 0, .3, 0, { rz: .9, ry: k * .8 });
  const fx = [fire(scene, -.6, .1, -4.4, 1.6, 1), torch(scene, -2.8, 1.2, 2.2, 2), torch(scene, 3.0, .6, 2.2, 3), torch(scene, 1.4, -8, 2.0, 4)]; lightPool(scene, -.6, -4.4, 4, 'rgba(255,150,70,1)', .4);
  const emb = particles(scene, 120, [-3, 2, .5, 7, -6, -3], 0xff9a40, .07, 3170, { fall: -.8, dx: .3, add: true, twinkle: true }); const smoke = particles(scene, 30, [-1.2, 0, 1.5, 7, -5, -3.8], 0x9a90a0, .9, 3171, { fall: -.4, dx: .3, op: .2 });
  mist(scene, [[-20, 1, -30, 8], [18, 1.2, -34, 9], [0, .8, -40, 10]], 'rgba(220,180,220,1)', .18); clouds(scene, [[-60, 40, -150, 60], [40, 50, -160, 70], [0, 34, -170, 50]], '#f2a88a', '#4a3a6a');
  scene.userData.occ = occReset(); return { scene, tint: 0xffeee0, rim: 'rgba(255,150,90,.7)', rimDir: -1, update(T) { wt.offset.set(T * .02, T * .01); fx.forEach(f => f(T)); ship(T); emb(T); smoke(T); sm.forEach(s => s(T)); } };
}
// ===== museum: the glass case at night
const placTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#1e1a22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a050'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#f2e6c8'; x.textAlign = 'center';
  x.font = 'bold 50px Georgia, serif'; x.fillText('VIKING HELMET', w / 2, 100); x.font = '34px Georgia, serif'; x.fillText('Norway  ·  10th century', w / 2, 150); x.fillText('found 1943', w / 2, 196); }, null);
const frameTex = (seed) => ctex(256, 320, (x, w, h) => { const r = rnd(seed); x.fillStyle = ['#3a4a6a', '#6a3a2a', '#2a4a3a'][seed % 3]; x.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) { x.fillStyle = `rgba(${200 + r() * 55},${150 + r() * 80},${100 + r() * 60},.5)`; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 40, r() * 3, 0, 7); x.fill(); }
  x.strokeStyle = '#c8a050'; x.lineWidth = 22; x.strokeRect(0, 0, w, h); }, null);
function museumSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0e0a14, 10, 34); scene.background = new THREE.Color(0x0a0810);
  lights(scene, { sky: 0x9aa0c8, ground: 0x140e18, hemi: .55, sunCol: 0xfff0d0, sun: 2.6, sunP: [.5, 9, 2.5], box: 8, fill: [0x6a7aff, .4, [-4, 3, 5]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: planks('#3a2a22', 10, [10, 10], 3201), emissive: 0x08060a }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(18, 7, .3), M(0xffffff, { map: stones('#3a3442', 6, [4, 2], 3202) }), 0, 3.5, -4.2, { ink: true }); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 7, 14), M(0x2a2432), sd * 7, 3.5, 0, { ink: true }));
  mesh(scene, new THREE.BoxGeometry(18, .4, .4), M(0x6a5a3a), 0, .2, -4.0); [[-4.4, 2.6], [4.4, 2.6], [-2.4, 2.8], [2.4, 2.8]].forEach(([x, y], i) => { mesh(scene, new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshBasicMaterial({ map: frameTex(i + 1), color: 0x8a8a9a }), x, y, -4.03, { cast: false }); });
  mesh(scene, new THREE.PlaneGeometry(1.4, .7), new THREE.MeshBasicMaterial({ map: placTex() }), 1.35, 1.3, -.15, { cast: false, ry: -.2 }); mesh(scene, new THREE.CylinderGeometry(.03, .03, 1.1, 6), M(0x2a2430), 1.35, .55, -.2);
  // the plinth and the glass case
  mesh(scene, new THREE.BoxGeometry(1.1, 1.0, 1.1), M(0x1e1a24), 0, .5, -.6, { ink: true }); mesh(scene, new THREE.BoxGeometry(1.16, .06, 1.16), M(0xc8a050), 0, 1.0, -.6);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide }); mesh(scene, new THREE.BoxGeometry(1.06, 1.1, 1.06), glass, 0, 1.58, -.6, { cast: false });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 1.1, 1.06)), new THREE.LineBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: .55 })); edges.position.set(0, 1.58, -.6); scene.add(edges);
  const glint = spr(scene, glowTex('rgba(220,240,255,1)'), .5, .5); glint.position.set(-.4, 2.0, -.06);
  // a hard spotlight from above
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 5.5, 32, 1, true), new THREE.MeshBasicMaterial({ map: ctex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, null), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  cone.position.set(0, 4.3, -.6); scene.add(cone); lightPool(scene, 0, -.6, 2.2, 'rgba(255,236,190,1)', .5); const sp = new THREE.SpotLight(0xfff0d0, 30, 12, .45, .5, 1.2); sp.position.set(0, 7, -.6); sp.target.position.set(0, 1, -.6); scene.add(sp); scene.add(sp.target);
  // rope barriers on brass posts
  [-1.6, 1.6].forEach(x => { mesh(scene, new THREE.CylinderGeometry(.05, .05, .95, 8), M(0xd8a840), x, .48, .8, { ink: true }); mesh(scene, new THREE.SphereGeometry(.08, 8, 6), M(0xd8a840), x, .98, .8); mesh(scene, new THREE.CylinderGeometry(.2, .22, .05, 12), M(0xd8a840), x, .03, .8); });
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.6, .9, .8), new THREE.Vector3(0, .55, .8), new THREE.Vector3(1.6, .9, .8)), 16, .035, 6), M(0x9a1e2a)); scene.add(rope);
  const dust = particles(scene, 70, [-1, 1, .8, 5.5, -1.4, .2], 0xfff0d0, .035, 3210, { hover: true, twinkle: true, add: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xf0f0ff, rim: 'rgba(160,190,255,.6)', rimDir: 1, update(T) { dust(T); glint.material.opacity = .35 + .25 * Math.max(0, Math.sin(T * 1.3)); } };
}
// ===== atelier: an 1820s painter's studio
const winTex = () => ctex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cfe0f2'); g.addColorStop(1, '#8aa8c8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(w * .3, h * .3, 60, 22, 0, 0, 7); x.fill();
  x.strokeStyle = '#4a3424'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(i * w / 3, 0); x.lineTo(i * w / 3, h); x.stroke(); } for (let j = 1; j < 5; j++) { x.beginPath(); x.moveTo(0, j * h / 5); x.lineTo(w, j * h / 5); x.stroke(); } }, null);
const leanTex = (seed) => ctex(256, 200, (x, w, h) => { const r = rnd(seed); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#6a7aa8', '#c88a5a', '#5a7a5a'][seed % 3]); g.addColorStop(1, ['#2a3a5a', '#6a3a2a', '#2a3a2a'][seed % 3]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 5; k++) { x.fillStyle = `rgba(30,20,30,.5)`; x.beginPath(); x.moveTo(r() * w, h); x.lineTo(r() * w, h * (.3 + r() * .4)); x.lineTo(r() * w, h); x.fill(); } x.strokeStyle = '#8a6a3a'; x.lineWidth = 14; x.strokeRect(0, 0, w, h); }, null);
function atelierSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a2e2a, 12, 36); scene.background = new THREE.Color(0x2a2220);
  lights(scene, { sky: 0xd8e4ff, ground: 0x4a3a2e, hemi: 1.0, sunCol: 0xd8e8ff, sun: 2.0, sunP: [-7, 7, 1], box: 12, fill: [0xffa860, .7, [3, 1.6, 1]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: planks('#7a5a3e', 8, [10, 10], 3301) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(16, 6, .2), M(0xffffff, { map: stones('#c8b8a0', 8, [4, 2], 3302) }), 0, 3, -4, { ink: true }); mesh(scene, new THREE.BoxGeometry(.2, 6, 12), M(0xd8c8b0), -6, 3, 0, { ink: true });
  mesh(scene, new THREE.PlaneGeometry(2.0, 4.0), M(0xffffff, { map: winTex(), emissive: 0x8aa0c0 }), -2.8, 2.9, -3.88, { cast: false }); godRays(scene, [-2.8, 4.5, -3.8], [0, -1, 2], 7, 0xd8e8ff, .07, 3303);
  [[2.2, 3.2, -3.86, 1], [3.9, 2.4, -3.86, 2], [-5.86, 2.6, -1.2, 3]].forEach(([x, y, z, s], i) => mesh(scene, new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: leanTex(s), color: 0xcccccc }), x, y, z, { ry: i === 2 ? Math.PI / 2 : 0, cast: false }));
  [[-4.6, -3.2, .3], [4.8, -3.0, -.3], [5.2, -2.6, -.5]].forEach(([x, z, r], i) => mesh(scene, new THREE.BoxGeometry(1.2, 1.4, .06), M(0xffffff, { map: leanTex(i + 4) }), x, .7, z, { rx: -.12, ry: r, ink: true }));
  const wd = M(0xffffff, { map: woodGrain('#6a4a2a', [2, 1], 3304) }); mesh(scene, new THREE.BoxGeometry(1.6, .08, .8), wd, 3.2, .82, -1.4, { ink: true }); [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]].forEach(([x, z]) => mesh(scene, new THREE.BoxGeometry(.08, .8, .08), wd, 3.2 + x, .4, -1.4 + z));
  [[2.8, -1.4, 0xc8302e], [3.0, -1.2, 0x3a6ac8], [3.25, -1.5, 0xf2c83a], [3.5, -1.3, 0x2a8a4a]].forEach(([x, z, c]) => { mesh(scene, new THREE.CylinderGeometry(.07, .07, .14, 10), M(0xe8e0d0), x, .93, z, { ink: true }); mesh(scene, new THREE.CylinderGeometry(.065, .065, .02, 10), M(c), x, 1.0, z); });
  mesh(scene, new THREE.CylinderGeometry(.08, .06, .22, 8), M(0x8a6a4a), 3.8, .97, -1.5, { ink: true }); for (let k = 0; k < 4; k++) mesh(scene, new THREE.CylinderGeometry(.012, .012, .5, 4), M(0x5a3a1a), 3.8 + (k - 1.5) * .03, 1.25, -1.5, { rz: (k - 1.5) * .15 });
  mesh(scene, new THREE.CylinderGeometry(.3, .35, 1.0, 10), M(0xe8e4dc), -4.4, .5, -1.6, { ink: true }); mesh(scene, new THREE.SphereGeometry(.26, 16, 12), M(0xf2eee6), -4.4, 1.3, -1.6, { ink: true }); mesh(scene, new THREE.CylinderGeometry(.12, .22, .3, 10), M(0xf2eee6), -4.4, 1.05, -1.6);
  mesh(scene, new THREE.CylinderGeometry(.04, .04, .2, 8), M(0xf6f0e0), 4.0, .96, -1.2); const cf = spr(scene, glowTex('rgba(255,190,100,1)'), .5, .9); cf.position.set(4.0, 1.12, -1.2); const cl = new THREE.PointLight(0xffa860, 2, 5, 1.6); cl.position.set(4.0, 1.3, -1.1); scene.add(cl);
  const dust = particles(scene, 70, [-4, 1, .4, 4.5, -3.5, 1], 0xf0f4ff, .04, 3305, { hover: true, twinkle: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff4ec, rim: 'rgba(200,220,255,.6)', rimDir: -1, update(T) { dust(T); const k = .85 + .15 * Math.sin(T * 9); cf.scale.setScalar(.5 * k); cl.intensity = 2 * k; } };
}
// ===== operaStage: 1876
const curtainTex = () => ctex(512, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(i * w / 16, 0, (i + 1) * w / 16, 0); g.addColorStop(0, '#5a0a14'); g.addColorStop(.5, '#c8202e'); g.addColorStop(1, '#5a0a14'); x.fillStyle = g; x.fillRect(i * w / 16, 0, w / 16 + 1, h); } }, [2, 1]);
const backdropTex = () => ctex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a2a5a'); g.addColorStop(.55, '#8a5a8a'); g.addColorStop(1, '#e8a86a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(40,30,60,.6)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(k * 200, 90 + (k % 2) * 30, 160, 40, 0, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,240,200,.8)'; x.lineWidth = 6; x.beginPath(); x.moveTo(600, 60); x.lineTo(560, 150); x.lineTo(600, 150); x.lineTo(550, 260); x.stroke();
  x.fillStyle = '#3a2a3a'; x.beginPath(); x.moveTo(0, h); x.lineTo(120, 220); x.lineTo(240, 330); x.lineTo(380, 180); x.lineTo(520, 340); x.lineTo(700, 200); x.lineTo(860, 320); x.lineTo(1024, 240); x.lineTo(1024, h); x.fill();
  x.fillStyle = '#5a4050'; x.beginPath(); x.moveTo(0, h); x.lineTo(200, 380); x.lineTo(420, 440); x.lineTo(640, 360); x.lineTo(900, 430); x.lineTo(1024, 400); x.lineTo(1024, h); x.fill();
  const rb = ['#e84a4a', '#f2a83a', '#f2e04a', '#5ac85a', '#4a8ae8', '#8a5ae8']; rb.forEach((c, i) => { x.strokeStyle = c; x.globalAlpha = .55; x.lineWidth = 12; x.beginPath(); x.arc(760, 520, 300 - i * 12, Math.PI * 1.08, Math.PI * 1.6); x.stroke(); }); x.globalAlpha = 1; }, null);
function operaStageSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x140a10, 14, 40); scene.background = new THREE.Color(0x0e060a);
  lights(scene, { sky: 0xffd8b8, ground: 0x2a1418, hemi: .8, sunCol: 0xfff0c8, sun: 2.2, sunP: [2, 9, 6], box: 12, fill: [0xff9a50, .9, [0, .4, 3]] });
  mesh(scene, new THREE.BoxGeometry(14, .6, 6), M(0xffffff, { map: planks('#8a5a34', 10, [6, 3], 3401) }), 0, -.3, -.8, { cast: false }); mesh(scene, new THREE.BoxGeometry(14, .6, .1), M(0x2a1410), 0, -.3, 2.21);
  mesh(scene, new THREE.PlaneGeometry(40, 30), M(0x2a1418), 0, -.6, 10, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: backdropTex(), color: 0xdddddd }), 0, 3, -3.6, { cast: false });
  const gold = M(0xd8a840), red = M(0xffffff, { map: curtainTex() }); mesh(scene, new THREE.BoxGeometry(.6, 7, .6), gold, -5.3, 3.5, 2.0, { ink: true }); mesh(scene, new THREE.BoxGeometry(.6, 7, .6), gold, 5.3, 3.5, 2.0, { ink: true }); mesh(scene, new THREE.BoxGeometry(11.2, .7, .6), gold, 0, 6.8, 2.0, { ink: true });
  mesh(scene, new THREE.TorusGeometry(.5, .12, 8, 20), gold, 0, 6.6, 2.35, { ink: true });
  [-1, 1].forEach(sd => { const c = mesh(scene, new THREE.PlaneGeometry(2.2, 6.6, 1, 1), red, sd * 4.1, 3.4, 1.7, { cast: false }); mesh(scene, new THREE.CylinderGeometry(.06, .06, .6, 6), gold, sd * 3.3, 2.2, 1.75, { rz: Math.PI / 2 }); });
  const val = new THREE.Shape(); val.moveTo(-5, 0); for (let k = 0; k < 10; k++) val.quadraticCurveTo(-4.5 + k, -.45, -4 + k, 0); val.lineTo(5, .9); val.lineTo(-5, .9); val.closePath(); mesh(scene, new THREE.ShapeGeometry(val), red, 0, 5.6, 1.72, { cast: false });
  // gas footlights along the stage lip
  const fl = []; for (let k = 0; k < 11; k++) { const x = -5 + k; mesh(scene, new THREE.BoxGeometry(.3, .12, .18), M(0x3a2a1a), x, .06, 2.05); const s = spr(scene, glowTex('rgba(255,210,130,1)'), .5, .8); s.position.set(x, .2, 2.05); fl.push(s); }
  const fp = new THREE.PointLight(0xffc880, 6, 8, 1.4); fp.position.set(0, .4, 2.6); scene.add(fp);
  const beams = godRays(scene, [0, 9, 6], [0, 0, 0], 4, 0xfff0d0, .06, 3402); lightPool(scene, 0, 0, 2.6, 'rgba(255,236,200,1)', .35);
  // rows of red velvet seats for the audience
  const seat = M(0x8a1a24), seatB = M(0x5a0e14); for (let r = 0; r < 5; r++) for (let c = -6; c <= 6; c++) { const x = c * .72 + (r % 2) * .36, z = 3.6 + r * 1.05, y = -.6 + r * .12; if (Math.abs(x) < .4) continue; mesh(scene, new THREE.BoxGeometry(.6, .12, .5), seat, x, y + .45, z); mesh(scene, new THREE.BoxGeometry(.6, .7, .1), seatB, x, y + .75, z + .25, { ink: true }); }
  const dust = particles(scene, 90, [-4, 4, .5, 6, -2, 2], 0xfff0d0, .04, 3403, { hover: true, twinkle: true, add: true });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e8, rim: 'rgba(255,200,140,.7)', rimDir: 1, update(T) { dust(T); fl.forEach((s, i) => s.material.opacity = .7 + .15 * Math.sin(T * 7 + i * 1.7)); } };
}
// ===== bronzeBog: a Bronze Age ceremony
function bronzeBogSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a2240, 16, 80);
  skyDome(scene, [[0, '#060a1e'], [.5, '#15204a'], [.85, '#3a3a6a'], [1, '#6a5a7a']], { p: [24, 30, -100], s: 40, col: 'rgba(200,220,255,1)', disc: 6, discCol: 0xf2f0e0 });
  lights(scene, { sky: 0x8aa0e0, ground: 0x141020, hemi: .9, sunCol: 0xb8c8ff, sun: 1.3, sunP: [14, 16, -20], box: 24, fill: [0xff8a40, 1.0, [0, 2, -4]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#4a4a3a', { pebbles: 200, scribbles: 120, patches: 60 }, [20, 20], 3501) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const wt = water('#1a2a4a', [4, 4], 3502); [[-4.5, 1.5, 2.2, 1.2], [4.2, .2, 1.8, 1.0], [-2, -9, 4, 2], [6, -10, 3, 1.6]].forEach(([x, z, a, b]) => { const m = mesh(scene, new THREE.CircleGeometry(1, 32), M(0xffffff, { map: wt, emissive: 0x0a1020 }), x, .02, z, { rx: -Math.PI / 2, cast: false }); m.scale.set(a, b, 1); });
  const st = M(0xffffff, { map: rockTex() }); for (let k = 0; k < 9; k++) { const a = Math.PI * (.95 + k / 8 * 1.1), r = 6.2, x = Math.cos(a) * r, z = -4.5 + Math.sin(a) * r * .7, h = 1.6 + (k % 3) * .5; mesh(scene, new THREE.BoxGeometry(.7, h, .5), st, x, h / 2, z, { ry: a, rz: (k % 2 - .5) * .1, ink: true }); }
  [[-3.2, -3.4], [3.0, -3.6]].forEach(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.14, .18, 3.2, 8), M(0xffffff, { map: woodGrain('#5a3a22', [1, 2], 3503) }), x, 1.6, z, { ink: true }); const d = mesh(scene, new THREE.CylinderGeometry(.32, .32, .05, 20), M(0xd8a845, { emissive: 0x3a2410 }), x, 3.0, z + .16, { rx: Math.PI / 2, ink: true }); });
  mesh(scene, new THREE.SphereGeometry(6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a4030), 10, -2.5, -22, { s: [1.6, .6, 1], cast: false });
  const pit = new THREE.Group(); pit.position.set(0, 0, -5.2); scene.add(pit); for (let k = 0; k < 6; k++) mesh(pit, new THREE.CylinderGeometry(.08, .08, 1.6, 5), M(0x3a2414), 0, .5, 0, { rz: .7, ry: k * 1.05 });
  const big = fire(scene, 0, .1, -5.2, 2.3, 5); lightPool(scene, 0, -5.2, 5, 'rgba(255,140,60,1)', .45); grass(scene, 260, [-12, 12, -16, 8], 3504, [0x5a5a3a, 0x6a6a44, 0x4a4a32], .5);
  const emb = particles(scene, 160, [-2, 2, .5, 9, -7, -3.4], 0xffa040, .08, 3505, { fall: -1.0, dx: .4, add: true, twinkle: true }); const smk = particles(scene, 30, [-1, 1, 2, 9, -6, -4.4], 0x7a7088, 1.1, 3506, { fall: -.5, dx: .4, op: .18 });
  mist(scene, [[-8, .5, -2, 6], [8, .6, -4, 7], [0, .4, 4, 6], [-14, .8, -14, 9], [14, .8, -12, 9]], 'rgba(170,190,240,1)', .2);
  scene.userData.occ = occReset(); return { scene, tint: 0xe8ecff, rim: 'rgba(255,150,80,.75)', rimDir: -1, update(T) { big(T); emb(T); smk(T); wt.offset.set(T * .01, 0); } };
}
export const SETSAV01 = { fjord: fjordSet, museum: museumSet, atelier: atelierSet, operaStage: operaStageSet, bronzeBog: bronzeBogSet };
