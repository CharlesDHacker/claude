// OP08 sets for the great naval-fortress war, in the same drawn-3D look as the other sets:
//  plaza:  the fortress plaza: a big stone square, the execution tower (a stone base with a wooden scaffold and the
//          platform on top), the HQ keep behind it (brush-lettered sign, castle top, peaks with lookout pagodas), the
//          sea walls, and ranks of navy soldiers. o.mode 'calm', 'war' (smoke columns, fires, cracked ground, debris,
//          magma pools), 'grim' (the death scene: overcast, darker, heavy smoke).
//  top:    standing on the execution platform itself, the plaza and the bay far below.
//  bay:    the frozen bay in front of the fortress: an ice sheet with cracks, pirate ships frozen in place, the big
//          white flagship with a whale-head bow.
//  banaro: a desert island town at night: a burned-out square, fires and embers.
//  skyfall: high above the fortress, clouds, the bay and the plaza small below.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, particles, mist, clouds, ctex, inst } from './sets3d.js';
import { ground, planks, rockTex, stones, roofTiles, woodGrain } from './drawtex.js';
import { ship, sea, sky, sailTex } from './laboonsets.js';

const WHITE = 0xf2f0ea;
const banner = (txt, bg, fg) => ctex(512, 128, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = 'bold 96px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4); }, null);
// a ranked crowd of tiny marines: white body, skin head, white cap with a blue band
function marines(par, list) { if (!list.length) return; const P = (f) => list.map(([x, z, ry, s = 1]) => f(x, z, ry, s));
  inst(par, new THREE.CapsuleGeometry(1, 1, 4, 8), M(0xf4f2ec), P((x, z, ry, s) => [x, .75 * s, z, ry, 0, [.3 * s, .35 * s, .2 * s]]), { cast: true });
  inst(par, new THREE.CylinderGeometry(1, 1, 1, 8), M(0x2a3448), P((x, z, ry, s) => [x, .3 * s, z, ry, 0, [.2 * s, .6 * s, .14 * s]]), { cast: false });
  inst(par, new THREE.SphereGeometry(1, 10, 8), M(0xe8bc94), P((x, z, ry, s) => [x, 1.32 * s, z, ry, 0, .17 * s]), { cast: false });
  inst(par, new THREE.CylinderGeometry(1, 1.05, 1, 10), M(0xf8f6f0), P((x, z, ry, s) => [x, 1.47 * s, z, ry, 0, [.19 * s, .09 * s, .19 * s]]), { cast: false });
  inst(par, new THREE.CylinderGeometry(1, 1, 1, 10), M(0x2a5ab0), P((x, z, ry, s) => [x, 1.42 * s, z, ry, 0, [.195 * s, .035 * s, .195 * s]]), { cast: false });
  inst(par, new THREE.BoxGeometry(1, 1, 1), M(0x2a5ab0), P((x, z, ry, s) => [x, 1.06 * s, z + .05 * s, ry, 0, [.3 * s, .1 * s, .22 * s]]), { cast: false });
  inst(par, new THREE.BoxGeometry(1, 1, 1), M(0xc8ccd4), P((x, z, ry, s) => [x + .3 * s, 1.1 * s, z, ry, 0, [.03 * s, .9 * s, .03 * s], .3]), { cast: false }); }
function ranks(x0, x1, z0, z1, dx, dz, seed, skip) { const r = rnd(seed), L = []; for (let z = z0; z >= z1; z -= dz) for (let x = x0; x <= x1; x += dx) { const px = x + (r() - .5) * dx * .5, pz = z + (r() - .5) * dz * .4; if (skip && skip(px, pz)) continue; L.push([px, pz, (r() - .5) * .6, .95 + r() * .12]); } return L; }
// the execution tower: a stone plinth, a wooden scaffold and the platform at y = H with railings; the prisoner kneels at (x, H, z)
export const TOWER = { x: 0, z: -26, H: 14 };
function tower(par, o = {}) { const { x, z, H } = TOWER, g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); occAdd({ obj: g, c: [x, H / 2, z], r: 3, tall: true });
  const stone = M(0xffffff, { map: stones('#c8c2b6', 6, [2, 3], 801) }), wood = M(0xffffff, { map: woodGrain('#6a4428', [1, 2], 802) }), dark = M(0x2a1e16);
  mesh(g, new THREE.BoxGeometry(9, 5, 7), stone, 0, 2.5, 0, { ink: 1.004 }); mesh(g, new THREE.BoxGeometry(9.6, .5, 7.6), stone, 0, 5.2, 0, { ink: 1.004 });
  [[-3, -2.2], [3, -2.2], [-3, 2.2], [3, 2.2]].forEach(([px, pz]) => mesh(g, new THREE.BoxGeometry(.6, H - 5.2, .6), wood, px, 5.2 + (H - 5.2) / 2, pz, { ink: 1.02 }));
  for (let y = 7; y < H - .5; y += 2.4) { [-2.2, 2.2].forEach(pz => mesh(g, new THREE.BoxGeometry(6.6, .3, .3), wood, 0, y, pz, { ink: 1.03 })); [-3, 3].forEach(px => mesh(g, new THREE.BoxGeometry(.3, .3, 4.8), wood, px, y, 0, { ink: 1.03 })); }
  mesh(g, new THREE.BoxGeometry(8, .5, 5.6), M(0xffffff, { map: planks('#8a5a34', 8, [2, 1], 803) }), 0, H - .25, 0, { ink: 1.01 });
  for (let i = 0; i <= 16; i++) { const px = -4 + i * .5; [-2.8, 2.8].forEach(pz => mesh(g, new THREE.BoxGeometry(.1, .9, .1), dark, px, H + .45, pz)); } [-2.8, 2.8].forEach(pz => mesh(g, new THREE.BoxGeometry(8, .12, .16), wood, 0, H + .9, pz, { ink: 1.04 }));
  // the Navy banner hanging off the front of the platform
  mesh(g, new THREE.PlaneGeometry(4, 1), M(0xffffff, { map: banner('MARINE', '#f4f2ec', '#2a5ab0'), side: THREE.DoubleSide }), 0, H - 1.1, 2.86, { cast: false });
  if (o.broken) { mesh(g, new THREE.BoxGeometry(3, .5, 2.4), wood, 3.4, 5.8, 4, { rz: .4, rx: .2, ink: 1.02 }); mesh(g, new THREE.BoxGeometry(.6, 5, .6), wood, -4.2, 6.4, 3.2, { rz: -.9, ink: 1.02 }); }
  return g; }
// the brush-lettered navy sign painted across the keep: two big black characters with a small wave emblem between
const navySign = () => ctex(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#16141a'; x.font = 'bold 220px "IPAGothic", "WenQuanYi Zen Hei Mono", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('海', w * .2, h / 2 + 8); x.fillText('軍', w * .8, h / 2 + 8);
  x.lineWidth = 16; x.strokeStyle = '#16141a'; x.lineCap = 'round'; [-1, 1].forEach(s => { x.beginPath(); x.arc(w / 2 + s * 46, h / 2, 40, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : Math.PI); x.stroke(); }); }, null);
// a rocky peak with a small red lookout pagoda and a white flag on top
function peak(g, x, z, H, seed) { const rock = M(0xffffff, { map: rockTex('#b8b4b8', [2, 3], seed) }), r = rnd(seed);
  for (let i = 0; i < 4; i++) mesh(g, new THREE.DodecahedronGeometry(1, 1), rock, x + (r() - .5) * 8, H * (.25 + i * .18), z + (r() - .5) * 6, { s: [14 - i * 2.6, H * .32, 12 - i * 2.2], ink: 1.01 });
  const top = H * .25 + 3 * H * .18 + H * .3, red = M(0xb8282a), dark = M(0x2e3442);
  mesh(g, new THREE.BoxGeometry(6, 4, 6), red, x, top + 2, z, { ink: 1.02 }); const rg = new THREE.CylinderGeometry(.1, 1, 1, 4, 1); rg.rotateY(Math.PI / 4); mesh(g, rg, dark, x, top + 5.4, z, { s: [6.4, 2.8, 6.4], ink: 1.02 });
  mesh(g, new THREE.CylinderGeometry(.15, .15, 9, 6), M(0x5a4a3a), x + 2, top + 8, z); mesh(g, new THREE.PlaneGeometry(5, 2.4), M(0xf4f2ec, { side: THREE.DoubleSide }), x + 4.5, top + 11, z, { cast: false }); }
// the HQ fortress: a massive white keep with the brush-lettered sign, a castle top of dark curved roofs with red railings,
// rocky peaks with lookout pagodas left and right, and white sea walls studded with round fittings
function hq(par, z = -125, S = 1.9) { const g = new THREE.Group(); g.position.set(0, 0, z); g.scale.setScalar(S); par.add(g);
  const wall = M(0xf2f0ea), trim = M(0xdcd8ce), roof = M(0xffffff, { map: roofTiles('#3a4458', [4, 2], 812) }), win = M(0x2a3448), red = M(0xb8282a), eave = M(0x2a303c);
  const tiers = [[0, 13, 0, 70, 26, 24], [0, 33, -2, 44, 14, 20], [0, 46, -4, 32, 10, 16], [0, 56, -5, 20, 8, 12]];
  tiers.forEach(([x, y, zz, w, h, d], i) => { mesh(g, new THREE.BoxGeometry(w, h, d), wall, x, y, zz, { ink: 1.003 });
    if (i === 0) { for (let k = 0; k < 10; k++) mesh(g, new THREE.PlaneGeometry(2.6, 5), win, -w / 2 + (k + .5) * w / 10, y - h / 2 + 4, zz + d / 2 + .52, { cast: false });
      mesh(g, new THREE.PlaneGeometry(52, 13), M(0xffffff, { map: navySign(), transparent: true }), 0, y + 5, zz + d / 2 + .55, { cast: false }); return; }
    for (let k = 0; k <= 6; k++) mesh(g, new THREE.BoxGeometry(.9, h, .6), red, -w / 2 + k * w / 6, y, zz + d / 2 + .2, { cast: false });
    for (let k = 0; k < 6; k++) mesh(g, new THREE.PlaneGeometry(w / 10, h * .4), win, -w / 2 + (k + .5) * w / 6, y + h * .1, zz + d / 2 + .52, { cast: false });
    mesh(g, new THREE.BoxGeometry(w + 1.6, 1.1, d + 1.6), red, x, y - h / 2 + .55, zz, { ink: 1.01 }); });
  tiers.forEach(([x, y, zz, w, h, d], i) => { const ry = y + h / 2; mesh(g, new THREE.BoxGeometry(w * 1.12, .9, d * 1.12), eave, 0, ry + .45, zz, { ink: 1.01 });
    const rg = new THREE.CylinderGeometry(.1, 1, 1, 4, 1); rg.rotateY(Math.PI / 4); mesh(g, rg, roof, 0, ry + 2.4, zz, { s: [w * .76, 3.6, d * .76], ink: 1.003 });
    [-1, 1].forEach(s => mesh(g, new THREE.ConeGeometry(.8, 3, 5), eave, s * w * .56, ry + 1.2, zz + d * .56, { rz: s * -1.1 })); });
  mesh(g, new THREE.ConeGeometry(1.2, 4, 6), M(0xd8b04a, { metalness: .6, roughness: .4 }), 0, 66, -5);
  peak(g, -58, -14, 70, 815); peak(g, 60, -18, 62, 816); peak(g, -40, -30, 46, 817);
  const ball = M(0xd8dade), seaWall = M(0xffffff, { map: stones('#e8e6e0', 3, [6, 2], 813) });
  [-1, 1].forEach(s => { const w = new THREE.Group(); w.position.set(s * 85, 0, 16); w.rotation.y = s * -.45; g.add(w); mesh(w, new THREE.BoxGeometry(80, 30, 4), seaWall, 0, 15, 0, { ink: 1.002 });
    for (let k = 0; k < 9; k++) mesh(w, new THREE.SphereGeometry(1.6, 12, 10), ball, -36 + k * 9, 31.2, 0, { ink: 1.03 }); }); }
// smoke columns and drifting fires for the war
function war(par, mode, seed) { const r = rnd(seed), ups = []; const n = mode === 'grim' ? 9 : 6;
  const cols = []; for (let i = 0; i < n; i++) { const x = (r() - .5) * 90, z = -20 - r() * 60; for (let k = 0; k < 6; k++) cols.push([x + (r() - .5) * 4 + k * .8, 2 + k * 5, z, 5 + k * 2.2]); }
  ups.push(mist(par, cols, mode === 'grim' ? 'rgba(54,48,54,1)' : 'rgba(84,78,78,1)', mode === 'grim' ? .7 : .6));
  ups.push(particles(par, 160, [-30, 30, 0, 10, -40, 6], 0xff8a2a, .14, seed + 1, { rise: .5, dx: .5, op: .85 }));
  ups.push(particles(par, 80, [-20, 20, 0, 8, -20, 6], 0x3a3434, .25, seed + 2, { rise: .3, dx: .8, op: .5 }));
  // cracks and rubble on the plaza, magma pools glowing
  const rub = []; for (let i = 0; i < 70; i++) rub.push([(r() - .5) * 60, .15, -4 - r() * 40, r() * 6, r(), [.4 + r() * 1.2, .3 + r() * .5, .4 + r()], 0, [0xb8b2a6, 0x8a847a, 0xc8c2b6][i % 3]]);
  inst(par, new THREE.DodecahedronGeometry(1, 0), M(0xffffff), rub, { cast: true });
  const hot = M(0xff5a14, { emissive: 0xff3a0a, emissiveIntensity: 1.2 }); [[-14, -18, 4], [12, -30, 5], [-6, -40, 3], [20, -12, 2.5]].forEach(([x, z, s]) => mesh(par, new THREE.CircleGeometry(s, 20), hot, x, .03, z, { rx: -Math.PI / 2, cast: false, s: [1, .6, 1] }));
  return ups; }

function plazaSet(o = {}) { occReset(); const mode = o.mode || 'calm', scene = new THREE.Scene();
  const grim = mode === 'grim', fogC = grim ? 0x8a8488 : mode === 'war' ? 0xc8c0b8 : 0xd8e6f2;
  scene.fog = new THREE.Fog(fogC, grim ? 30 : 50, grim ? 220 : 340);
  if (grim) skyDome(scene, [[0, '#4a4650'], [.5, '#6a646c'], [.85, '#9a8a84'], [1, '#c8a890']], { p: [40, 40, -200], s: 60, col: 'rgba(255,200,160,1)' }); else sky(scene);
  lights(scene, grim ? { sky: 0xc8c0c8, ground: 0x5a4a4a, hemi: 1.0, sunCol: 0xffd0a8, sun: 1.3, sunP: [12, 18, 14], box: 40 } : { sky: 0xf2f8ff, ground: 0x8a8070, hemi: 1.12, sunCol: 0xfff0d8, sun: 1.9, sunP: [-14, 24, 14], box: 40 });
  if (!grim) clouds(scene, [[-120, 70, -330, 110], [60, 95, -360, 130], [170, 70, -320, 100]], '#ffffff', '#d4e2f2');
  const tiles = M(0xffffff, { map: ground(grim ? '#a8a29a' : '#cfc9bd', { patches: 60, pebbles: 120, scribbles: mode === 'calm' ? 20 : 140 }, [10, 10], 821) });
  mesh(scene, new THREE.PlaneGeometry(240, 240), tiles, 0, 0, -60, { rx: -Math.PI / 2, cast: false });
  // flagstone grid lines
  const lines = []; for (let i = -30; i <= 30; i++) { lines.push([i * 2.4, .01, -30, 0, -Math.PI / 2, [.04, 90, 1], 0, 0xa8a296]); } inst(scene, new THREE.PlaneGeometry(1, 1), M(0xffffff), lines, { cast: false });
  tower(scene, { broken: o.broken }); hq(scene);
  const skip = (x, z) => Math.abs(x) < 5.5 && z > -31;
  if (o.crowd !== false) marines(scene, ranks(-40, 40, -34, -70, 1.3, 1.5, 823).concat(ranks(-40, -4, -9, -31, 1.1, 1.3, 824, skip)).concat(ranks(4, 40, -9, -31, 1.1, 1.3, 825, skip)));
  const ups = mode === 'calm' ? [particles(scene, 30, [-14, 14, 0, 8, -10, 6], 0xffffff, .05, 826, { rise: .1, dx: .3, op: .35 })] : war(scene, mode, 827);
  scene.userData.occ = occReset();
  return { scene, tint: grim ? 0xf2e4dc : mode === 'war' ? 0xfff2e8 : 0xfffaf4, rim: grim ? 'rgba(255,190,150,.7)' : 'rgba(255,244,222,.85)', rimDir: -1, shade: grim ? 'rgba(50,40,60,.45)' : 'rgba(80,90,140,.3)', update(t) { ups.forEach(f => f(t)); } }; }

// on top of the execution platform: the tower drawn at the origin, so the platform floor sits at y = 0
function topSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8e6f2, 60, 360); sky(scene);
  lights(scene, { sky: 0xf2f8ff, ground: 0x8a8070, hemi: 1.12, sunCol: 0xfff0d8, sun: 1.9, sunP: [-14, 24, 14], box: 20 });
  clouds(scene, [[-120, 50, -330, 110], [60, 75, -360, 130], [170, 50, -320, 100]], '#ffffff', '#d4e2f2');
  const root = new THREE.Group(); root.position.set(-TOWER.x, -TOWER.H, -TOWER.z); scene.add(root);
  mesh(root, new THREE.PlaneGeometry(260, 260), M(0xffffff, { map: ground('#cfc9bd', { patches: 60, pebbles: 120, scribbles: 30 }, [10, 10], 821) }), 0, 0, -60, { rx: -Math.PI / 2, cast: false });
  tower(root, {}); hq(root); marines(root, ranks(-40, 40, -34, -60, 1.4, 1.6, 823).concat(ranks(-40, -10, 0, -30, 1.3, 1.5, 824)).concat(ranks(10, 40, 0, -30, 1.3, 1.5, 825)));
  const wt = sea(root, '#2a7ac8', -1, 600); wt.offset.set(0, 0);
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf4, rim: 'rgba(255,244,222,.85)', rimDir: -1, shade: 'rgba(80,90,140,.3)', update(t) {} }; }

// the frozen bay: an ice sheet, frozen pirate ships, the white flagship with a whale-head bow
function bayFigurehead(par, x, z, s) { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(s); par.add(g); const wh = M(0xf4f2ec);
  mesh(g, new THREE.SphereGeometry(2.4, 20, 14), wh, 6.6, 2.4, 0, { s: [1.3, .9, .9], ink: 1.02 }); [-1, 1].forEach(sd => mesh(g, new THREE.SphereGeometry(.28, 10, 8), M(0x141018), 7.6, 3.1, sd * 1.5));
  mesh(g, new THREE.BoxGeometry(3.4, .14, 3.6), M(0x8a2a2a), 7.4, 1.6, 0); return g; }
function baySet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8e6f2, 60, 420); sky(scene);
  lights(scene, { sky: 0xf2f8ff, ground: 0x8aa0c0, hemi: 1.15, sunCol: 0xfff4e0, sun: 1.8, sunP: [-14, 24, 14], box: 40 });
  clouds(scene, [[-120, 60, -330, 110], [40, 95, -360, 130], [170, 70, -320, 100]], '#ffffff', '#cfe0f2');
  const ice = M(0xffffff, { map: ground('#dceef8', { patches: 50, pebbles: 0, scribbles: 260 }, [8, 8], 831), roughness: .3 });
  mesh(scene, new THREE.PlaneGeometry(400, 400), ice, 0, 0, -100, { rx: -Math.PI / 2, cast: false });
  const r = rnd(832), ch = []; for (let i = 0; i < 60; i++) ch.push([(r() - .5) * 80, .5 * r(), -10 - r() * 70, r() * 6, r(), [.6 + r() * 1.5, .4 + r(), .6 + r() * 1.5], 0, 0xcfe8f6]); inst(scene, new THREE.DodecahedronGeometry(1, 0), M(0xffffff, { transparent: true, opacity: .9 }), ch, { cast: true });
  const sh = [ship(scene, 14, -30, { sail: 'skull', flag: 1, ry: -.6, y: -.8, wood: '#5a3a24' }), ship(scene, -18, -40, { sail: 'skull', flag: 1, ry: .5, y: -.8, wood: '#4a3020' }), ship(scene, 30, -55, { sail: 'skull', flag: 1, ry: -.3, y: -.8 })];
  // the white flagship, bigger, front and centre-left
  const md = new THREE.Group(); md.position.set(-6, 0, -22); md.rotation.y = .35; scene.add(md); ship(md, 0, 0, { sail: 'skull', flag: 1, wood: '#f0ece2', trim: 0x8a2a2a, s: 1.7, y: -1.2 }); bayFigurehead(md, 0, 0, 1.7);
  // the fortress walls and HQ far behind
  const back = new THREE.Group(); back.position.set(0, 0, -120); scene.add(back); hq(back, 0, 1.2);
  if (o.war) { const ups = war(scene, 'war', 833); scene.userData.occ = occReset(); return { scene, tint: 0xfff4ec, rim: 'rgba(255,244,222,.85)', rimDir: -1, shade: 'rgba(80,90,140,.3)', update(t) { ups.forEach(f => f(t)); } }; }
  scene.userData.occ = occReset(); return { scene, tint: 0xfaf8ff, rim: 'rgba(255,244,222,.85)', rimDir: -1, shade: 'rgba(80,100,150,.3)', update(t) {} }; }

// a desert island town at night: a burned-out square
function banaroSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a2028, 10, 90);
  skyDome(scene, [[0, '#0e0c16'], [.5, '#241c2a'], [.85, '#5a2a24'], [1, '#8a3a1e']], { p: [30, 50, -200], s: 30, col: 'rgba(255,220,200,1)' });
  lights(scene, { sky: 0x8a7090, ground: 0x3a1e18, hemi: .8, sunCol: 0xff9a5a, sun: 1.5, sunP: [10, 12, 10], box: 22 });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#5a4a44', { patches: 60, pebbles: 120, scribbles: 120 }, [8, 8], 841) }), 0, 0, -40, { rx: -Math.PI / 2, cast: false });
  const r = rnd(842), wall = M(0xffffff, { map: stones('#8a7a6e', 6, [2, 2], 843) });
  for (let i = 0; i < 12; i++) { const x = (r() - .5) * 50, z = -8 - r() * 40, h = 2 + r() * 6; mesh(scene, new THREE.BoxGeometry(3 + r() * 4, h, 3 + r() * 3), wall, x, h / 2, z, { ry: r() * 3, ink: 1.01 }); }
  const ups = [particles(scene, 200, [-16, 16, 0, 9, -20, 6], 0xff8a2a, .12, 844, { rise: .6, dx: .5, op: .9 }), mist(scene, [[-8, 3, -14, 12], [10, 4, -20, 14], [0, 6, -30, 20]], 'rgba(90,60,60,1)', .45)];
  const hot = M(0xff7a1a, { emissive: 0xff5a0a, emissiveIntensity: 1.4 }); for (let i = 0; i < 8; i++) mesh(scene, new THREE.ConeGeometry(.6 + r() * .6, 1.6 + r() * 1.4, 7), hot, (r() - .5) * 30, .8, -6 - r() * 30, { cast: false });
  scene.userData.occ = occReset(); return { scene, tint: 0xffe8dc, rim: 'rgba(255,150,90,.85)', rimDir: 1, shade: 'rgba(40,20,50,.5)', update(t) { ups.forEach(f => f(t)); } }; }

// high above the fortress for the falling battleship
function skyfallSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8e6f2, 80, 600); sky(scene);
  lights(scene, { sky: 0xf2f8ff, ground: 0x8a8070, hemi: 1.2, sunCol: 0xfff0d8, sun: 1.6, sunP: [-14, 24, 14], box: 40 });
  clouds(scene, [[-40, 10, -60, 50], [50, -5, -90, 60], [-70, -20, -120, 70], [20, 25, -40, 30], [-20, -30, -40, 40]], '#ffffff', '#d4e2f2');
  const root = new THREE.Group(); root.position.set(0, -230, -90); scene.add(root);
  mesh(root, new THREE.PlaneGeometry(300, 300), M(0xffffff, { map: ground('#cfc9bd', { patches: 60, pebbles: 60, scribbles: 60 }, [10, 10], 821) }), 0, 0, -40, { rx: -Math.PI / 2, cast: false }); tower(root, {}); hq(root);
  const wt = sea(root, '#2a7ac8', -.5, 800);
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf4, rim: 'rgba(255,244,222,.85)', rimDir: -1, shade: 'rgba(80,90,140,.3)', update(t) {} }; }

export const OP08SETS = {
  plaza: () => plazaSet({ mode: 'calm' }), plazaWar: () => plazaSet({ mode: 'war' }), plazaGrim: () => plazaSet({ mode: 'grim', broken: 1 }), plazaEmpty: () => plazaSet({ mode: 'war', crowd: false, broken: 1 }),
  top: () => topSet({}), bay: () => baySet({}), bayWar: () => baySet({ war: 1 }), banaro: () => banaroSet({}), skyfall: () => skyfallSet(),
};
