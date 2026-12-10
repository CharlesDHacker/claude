// OP06 sets, from the user's references.
//  thrillerbark: the morning after Moria: a field of pale grey stone rubble and broken slabs, dark trees behind, blue sky with
//                soft clouds; o.blood spreads the dark-red pool and splatter around the centre (the "nothing happened" spot).
//  sorbet:       the Sorbet Kingdom church: cobblestone church with a bell tower, a round white dome with cross openings and a
//                cross on top, a small side chapel with a club window, a riveted green metal house, palms, green metal gates
//                and fences, jungle hills, bright tropical sky.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex, inst } from './sets3d.js';
import { ground, stones, roofTiles, bark, foliage, rockTex } from './drawtex.js';
import { lightPool } from './kit.js';

// ---------- shared: hand-drawn trees ----------
function bigTree(par, x, z, s = 1, seed = 1, col = '#2e5a3a') { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); occAdd({ obj: g, c: [x, 3 * s, z], r: 2 * s, tall: true });
  mesh(g, new THREE.CylinderGeometry(.22, .4, 3.4, 8), M(0xffffff, { map: bark('#4a3428', [1, 2], seed) }), 0, 1.7, 0, { ink: true });
  const lv = M(0xffffff, { map: foliage(col, [2, 2], seed) }); for (let k = 0; k < 6; k++) mesh(g, new THREE.IcosahedronGeometry(1.2 + r() * .6, 1), lv, (r() - .5) * 2.4, 3.6 + r() * 1.8, (r() - .5) * 1.6, { ink: 1.03, ry: r() * 6 });
  return g; }
function palm(par, x, z, s = 1, seed = 1, lean = .15) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.z = lean; par.add(g); occAdd({ obj: g, c: [x, 4 * s, z], r: 1.4 * s, tall: true });
  const tr = M(0xffffff, { map: bark('#c8a868', [1, 6], seed) }); for (let k = 0; k < 9; k++) mesh(g, new THREE.CylinderGeometry(.2 - k * .007, .24 - k * .007, .8, 10), tr, Math.sin(k * .2) * k * .03, .4 + k * .78, 0, { ink: true });
  const fr = M(0xffffff, { map: foliage('#4aa040', [1, 1], seed), side: THREE.DoubleSide }), top = 7.2;
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + r() * .3, L = 2.4 + r() * .8, f = new THREE.Group(); f.position.set(.4, top, 0); f.rotation.set(0, a, 0); g.add(f);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(L * .5, .45, L, -.5); sh.quadraticCurveTo(L * .5, -.1, 0, 0); const geo = new THREE.ShapeGeometry(sh, 10);
    const leaf = mesh(f, geo, fr, 0, 0, 0, { rx: Math.PI / 2 - .2 - r() * .3, cast: true }); leaf.rotation.order = 'YXZ'; leaf.rotation.z = -.35 - r() * .35; }
  mesh(g, new THREE.SphereGeometry(.35, 10, 8), M(0x6a5a2a), .4, top - .2, 0); return g; }

// ===== Thriller Bark courtyard
const rubbleTex = (seed) => ground('#b8bcc4', { patches: 40, pebbles: 120, scribbles: 60 }, [30, 30], seed);
const bloodTex = ctex(512, 512, (x, w, h) => { const r = rnd(77); x.clearRect(0, 0, w, h);
  // dried, patchy pools (dark maroon), smears and spatter rings, mostly near the centre
  for (let k = 0; k < 34; k++) { const a = r() * 6.28, d = Math.pow(r(), 1.3) * w * .4, cx = w / 2 + Math.cos(a) * d, cy = h / 2 + Math.sin(a) * d * .9, rr = 8 + r() * (44 - d / 8);
    x.fillStyle = `rgba(${86 + r() * 40 | 0},${16 + r() * 12 | 0},${24 + r() * 12 | 0},${.45 + r() * .3})`; x.beginPath(); x.ellipse(cx, cy, rr * (1 + r() * 1.5), rr, a, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(90,18,26,.5)'; x.lineCap = 'round'; for (let k = 0; k < 16; k++) { const a = r() * 6.28, d0 = w * (.08 + r() * .1), d1 = d0 + w * (.08 + r() * .2); x.lineWidth = 4 + r() * 10; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * d0, h / 2 + Math.sin(a) * d0); x.lineTo(w / 2 + Math.cos(a) * d1, h / 2 + Math.sin(a) * d1); x.stroke(); }
  for (let k = 0; k < 160; k++) { const a = r() * 6.28, d = w * (.15 + r() * .33); x.fillStyle = `rgba(100,20,28,${.35 + r() * .4})`; x.beginPath(); x.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 1.5 + r() * 5, 0, 7); x.fill(); } }, null);
function slab(par, x, z, w, d, h, seed, tilt = 0) { const r = rnd(seed), m = mesh(par, new THREE.BoxGeometry(w, h, d), M(0xffffff, { map: stones('#c8ccd4', 2, [w / 2, 1], seed) }), x, h / 2 - .05 + Math.abs(tilt) * w * .3, z, { ink: 1.01, ry: r() * 6, rz: tilt, rx: (r() - .5) * .2 });
  occAdd({ obj: m, c: [x, h / 2, z], r: Math.max(w, d) * .5 }); return m; }
function tbSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd4dce8, 30, 260);
  skyDome(scene, [[0, '#4a7ac8'], [.5, '#8ab0e0'], [.85, '#d8e2ee'], [1, '#eef0f2']], { p: [60, 70, -200], s: 90, col: 'rgba(255,246,230,1)' });
  lights(scene, { sky: 0xeef2ff, ground: 0x6a5a8a, hemi: 1.1, sunCol: 0xfff0dc, sun: 1.7, sunP: [12, 18, 10], box: 26 });
  mesh(scene, new THREE.PlaneGeometry(500, 500), M(0xffffff, { map: rubbleTex(801) }), 0, 0, -150, { rx: -Math.PI / 2, cast: false });
  clouds(scene, [[-90, 60, -260, 80], [70, 75, -280, 100], [180, 55, -240, 70]], '#ffffff', '#c8d0e4');
  // the treeline behind, dark green
  const r = rnd(802); for (let i = 0; i < 26; i++) bigTree(scene, -40 + i * 3.2 + r() * 1.5, -18 - r() * 8, 1.3 + r() * .8, 810 + i, ['#2a4a34', '#30553a', '#26442e'][i % 3]);
  for (let i = 0; i < 6; i++) bigTree(scene, (i % 2 ? 1 : -1) * (10 + i * 2.5), -8 - i, 1.4, 840 + i, '#2e5038');
  // ruins: broken wall lines and tilted slabs everywhere, big chunks framing the clear centre
  const wall = M(0xffffff, { map: stones('#bcc0c8', 4, [4, 1], 850) });
  [[-12, -9, 8, 2.4, .1], [6, -11, 10, 1.8, -.06], [-3, -14, 6, 3.2, 0], [14, -7, 5, 1.4, .3]].forEach(([x, z, L, h, ry], i) => { const g = mesh(scene, new THREE.BoxGeometry(L, h, .9), wall, x, h / 2, z, { ink: 1.01, ry });
    for (let k = 0; k < 5; k++) mesh(scene, new THREE.BoxGeometry(.9 + r() * .8, .5 + r() * .9, .9), wall, x - L / 2 + r() * L, h + .2 + r() * .3, z, { ink: 1.02, ry: ry + r() * .4, rz: (r() - .5) * .5 }); });
  const S = [[-4.6, -2.4, 2.2, 1.6, .5, .25], [4.4, -2.8, 2.6, 1.8, .6, -.3], [-7.4, -.6, 3, 2, .7, .15], [7.6, -1, 2.4, 2.2, .5, -.2], [-2.4, -5.6, 2.8, 1.8, .6, .1], [2.8, -6.2, 3.2, 2, .7, -.12],
    [-9.6, -4.6, 3.6, 2.2, .8, .3], [10, -5, 3, 2.4, .7, -.25], [-5.8, 2.6, 1.6, 1.2, .4, .2], [6.2, 2.8, 1.8, 1.3, .45, -.25], [0, -9, 3.6, 2.4, .9, .05], [-13, -1.5, 3, 2.2, .8, .2], [13.4, -1.6, 3, 2, .8, -.2]];
  S.forEach(([x, z, w, d, h, t], i) => slab(scene, x, z, w, d, h, 860 + i, t));
  const L = []; for (let i = 0; i < 260; i++) { const x = (r() - .5) * 40, z = -14 + r() * 20; if (Math.hypot(x, z) < 2.2 || (Math.abs(x) < 3.5 && z > -1)) continue; const s = (z > 0 ? .08 + r() * .14 : .12 + r() * .45); L.push([x, s * .3, z, r() * 6, r(), [s * 1.4, s * .7, s], 0, [0xd0d4dc, 0xb8bcc6, 0xa4a8b4][i % 3]]); }
  inst(scene, new THREE.DodecahedronGeometry(1, 0), M(0xffffff, { map: rockTex('#c4c8d0', [1, 1], 880) }), L, { cast: true });
  if (o.blood) { mesh(scene, new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: bloodTex, transparent: true, depthWrite: false, opacity: o.blood }), 0, .02, 0, { rx: -Math.PI / 2, cast: false });
    mesh(scene, new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: bloodTex, transparent: true, depthWrite: false, opacity: o.blood * .7 }), -4, .025, -3, { rx: -Math.PI / 2, rz: 1.3, cast: false }); }
  const ups = [particles(scene, 140, [-10, 10, 0, 6, -10, 4], 0xe8ecf4, .05, 890, { rise: .12, dx: .2, op: .35 })];
  mist(scene, [[-8, 2, -16, 16], [9, 2, -18, 18]], 'rgba(230,236,246,1)', .2);
  scene.userData.occ = occReset(); return { scene, tint: 0xf6f8ff, rim: 'rgba(255,244,226,.8)', rimDir: 1, shade: 'rgba(70,80,130,.32)', update(t) { ups.forEach(f => f(t)); } }; }

// ===== Sorbet Kingdom church
const cobble = (seed, base = '#d8c4a4') => ctex(512, 512, (x, w, h) => { const r = rnd(seed); x.fillStyle = '#8a7a6a'; x.fillRect(0, 0, w, h); const cols = ['#e8d4b4', '#d8b894', '#c8a888', '#e0c8a8', '#c4b4a4', '#d8c8b8', '#e8c098'];
  for (let y = 0; y < h + 30; y += 30) for (let xx = (y / 30 % 2) * 18; xx < w + 40; xx += 40 + r() * 8) { x.fillStyle = cols[(r() * cols.length) | 0]; x.beginPath(); x.ellipse(xx, y, 17 + r() * 4, 12 + r() * 2, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(60,40,30,.55)'; x.lineWidth = 2.5; x.stroke(); } }, [2, 2]);
const metal = (seed, base = '#8a9a88') => ctex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,50,40,.6)'; x.lineWidth = 5; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * h / 4); x.lineTo(w, k * h / 4); x.stroke(); x.beginPath(); x.moveTo(k * w / 4, 0); x.lineTo(k * w / 4, h); x.stroke(); }
  x.fillStyle = 'rgba(230,236,226,.85)'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 16; j++) { x.beginPath(); x.arc(j * w / 16, i * h / 4 + 8, 4, 0, 7); x.fill(); x.beginPath(); x.arc(i * w / 4 + 8, j * h / 16, 4, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 0, w, h * .1); }, [1, 1]);
const domeTex = ctex(512, 256, (x, w, h) => { x.fillStyle = '#ece6da'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(160,150,130,.25)'; for (let k = 0; k < 40; k++) { x.beginPath(); x.arc((k * 97) % w, (k * 53) % h, 6 + k % 9, 0, 7); x.fill(); }
  x.fillStyle = '#2a1e1a'; [w * .2, w * .28, w * .7, w * .78].forEach(cx => { x.fillRect(cx - 5, h * .45, 10, 60); x.fillRect(cx - 18, h * .52, 36, 10); }); }, null);
function church(par, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); occAdd({ obj: g, c: [x, 4, z], r: 4.5, tall: true });
  const cb = M(0xffffff, { map: cobble(901) }), trim = M(0xd8784a), roofM = M(0xffffff, { map: roofTiles('#8a6a8a', [2, 2], 902) }), dark = M(0x2a1e1a);
  // nave
  mesh(g, new THREE.BoxGeometry(5.4, 4.2, 8), cb, 0, 2.1, -3.4, { ink: 1.005 });
  const tri = new THREE.Shape(); tri.moveTo(-3.2, 0); tri.lineTo(3.2, 0); tri.lineTo(0, 2.6); tri.closePath(); const pg = new THREE.ExtrudeGeometry(tri, { depth: 8.4, bevelEnabled: false }); pg.translate(0, 0, -4.2);
  mesh(g, pg, roofM, 0, 4.2, -3.4, { ink: 1.01 });
  // facade with the clover-cross panel and arched door
  mesh(g, new THREE.BoxGeometry(5.6, 4.4, .4), cb, 0, 2.2, .6, { ink: 1.005 }); mesh(g, new THREE.BoxGeometry(5.8, .25, .6), trim, 0, 4.4, .6);
  mesh(g, new THREE.CylinderGeometry(.75, .75, 2.1, 20, 1, false, 0, Math.PI), dark, 0, 1.05, .82, { rx: 0, ry: Math.PI / 2, s: [1, 1, .1] }); mesh(g, new THREE.BoxGeometry(1.5, 1.2, .1), dark, 0, .6, .82);
  mesh(g, new THREE.BoxGeometry(1.6, 1.8, .14), M(0xf2ece2), 0, 2.9, .85, { ink: 1.02 }); mesh(g, new THREE.CylinderGeometry(.55, .55, .16, 24), M(0xf2ece2), 0, 3.6, .86, { rx: Math.PI / 2, ink: 1.02 });
  [-.15, .15].forEach(dx => mesh(g, new THREE.BoxGeometry(.1, .6, .05), dark, dx, 2.7, .95));
  // bell tower, open bell cage, white dome with cross openings, cross on top
  mesh(g, new THREE.BoxGeometry(2.2, 3.6, 2.2), cb, 0, 6.0, -.6, { ink: 1.005 }); mesh(g, new THREE.BoxGeometry(2.5, .3, 2.5), trim, 0, 7.9, -.6, { ink: 1.01 });
  [-.45, .45].forEach(dx => { mesh(g, new THREE.BoxGeometry(.24, 1.3, .1), dark, dx, 6.3, .52); mesh(g, new THREE.BoxGeometry(.6, .24, .1), dark, dx, 6.6, .52); });
  [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]].forEach(([dx, dz]) => mesh(g, new THREE.CylinderGeometry(.08, .08, 1.0, 8), M(0x8a8a8a), dx, 8.55, -.6 + dz));
  mesh(g, new THREE.SphereGeometry(.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * .6), M(0xd8a040, { emissive: 0x3a2a08 }), 0, 8.75, -.6, { ink: 1.04 });
  mesh(g, new THREE.SphereGeometry(1.5, 32, 20), M(0xffffff, { map: domeTex }), 0, 9.9, -.6, { s: [1, 1.05, 1], ink: 1.02 });
  const cr = M(0xc8705a); mesh(g, new THREE.BoxGeometry(.2, 1.8, .2), cr, 0, 12.1, -.6, { ink: 1.04 }); mesh(g, new THREE.BoxGeometry(1.2, .2, .2), cr, 0, 12.5, -.6, { ink: 1.04 });
  // side chapel with the club window
  const ch = new THREE.Group(); ch.position.set(4.2, 0, -1.4); g.add(ch); mesh(ch, new THREE.BoxGeometry(2.4, 2.6, 3), cb, 0, 1.3, 0, { ink: 1.01 });
  const t2 = new THREE.Shape(); t2.moveTo(-1.5, 0); t2.lineTo(1.5, 0); t2.lineTo(0, 1.8); t2.closePath(); const p2 = new THREE.ExtrudeGeometry(t2, { depth: 3.2, bevelEnabled: false }); p2.translate(0, 0, -1.6); p2.rotateY(Math.PI / 2);
  mesh(ch, new THREE.BoxGeometry(2.6, 1.6, .2), M(0xe8dcc8), 0, 3.3, 1.45, { ink: 1.02, s: [1, 1, 1] }); mesh(ch, p2, roofM, 0, 2.6, 0, { ink: 1.01, ry: Math.PI / 2 });
  [[-.18, 0], [.18, 0], [0, .28]].forEach(([dx, dy]) => mesh(ch, new THREE.CircleGeometry(.18, 16), dark, dx, 3.2 + dy, 1.56, { cast: false }));
  [-.45, .45].forEach(dx => mesh(ch, new THREE.PlaneGeometry(.4, 1.0), dark, dx, 1.2, 1.51, { cast: false }));
  // ivy
  const iv = M(0xffffff, { map: foliage('#4a8a3a', [1, 1], 905) }); [[-2.4, 4.4, .7], [2.2, 4.2, .8], [-1.4, 4.5, .6], [1.9, 3.2, .5]].forEach(([dx, dy, s]) => mesh(g, new THREE.IcosahedronGeometry(s, 1), iv, dx, dy, .8, { s: [1.4, .6, .5], ink: 1.04 }));
  return g; }
function metalHouse(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); occAdd({ obj: g, c: [x, 3, z], r: 3, tall: true });
  const mt = M(0xffffff, { map: metal(911) }), mt2 = M(0xffffff, { map: metal(912, '#7a8a7a') }), dark = M(0x2a302a);
  mesh(g, new THREE.BoxGeometry(4.2, 4.2, 3.6), mt, 0, 2.1, 0, { ink: 1.008 });
  const tri = new THREE.Shape(); tri.moveTo(-2.5, 0); tri.lineTo(2.5, 0); tri.lineTo(0, 3.4); tri.closePath(); const pg = new THREE.ExtrudeGeometry(tri, { depth: 4.0, bevelEnabled: false }); pg.translate(0, 0, -2);
  mesh(g, pg, M(0xffffff, { map: roofTiles('#6a6a60', [2, 2], 913) }), 0, 4.2, 0, { ink: 1.01 }); mesh(g, new THREE.BoxGeometry(3.4, 2.4, .2), mt2, 0, 5.1, 1.8, { ink: 1.02 });
  [-1.4, -.5, .4, 1.3].forEach(dx => mesh(g, new THREE.PlaneGeometry(.45, .7), dark, dx, 3.3, 1.82, { cast: false }));
  mesh(g, new THREE.BoxGeometry(1.1, 2.0, .12), mt2, -.6, 1.0, 1.84, { ink: 1.02 }); mesh(g, new THREE.CylinderGeometry(.16, .16, 2.2, 10), mt2, 2.3, 1.6, .6, { ink: 1.04 });
  mesh(g, new THREE.CylinderGeometry(.42, .38, 1.0, 16), M(0x3a4a5a), 1.4, .5, 2.4, { ink: 1.03 }); return g; }
function fence(par, x0, x1, z, h = 1.3) { const bar = M(0x4a5a4a), n = Math.round((x1 - x0) / .32); const L = [];
  for (let i = 0; i <= n; i++) L.push([x0 + i * (x1 - x0) / n, h / 2, z, 0, 0, [1, 1, 1], 0, 0x4a5a4a]);
  inst(par, new THREE.CylinderGeometry(.035, .035, h, 6), M(0xffffff), L, { cast: true }); [h * .1, h * .9].forEach(y => mesh(par, new THREE.BoxGeometry(x1 - x0, .07, .07), bar, (x0 + x1) / 2, y, z));
  [x0, x1].forEach(px => mesh(par, new THREE.BoxGeometry(.4, h + .4, .4), M(0x9aa89a), px, (h + .4) / 2, z, { ink: 1.03 })); }
function gate(par, x, z) { const mt = M(0xffffff, { map: metal(921, '#8aa08e') }); [-1, 1].forEach(s => mesh(par, new THREE.BoxGeometry(1.4, 1.5, .12), mt, x + s * .72, .8, z, { ink: 1.02 })); }
function sorbetSet(o = {}) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8ecf6, 40, 320);
  skyDome(scene, [[0, '#3a8ad8'], [.45, '#7ab8ea'], [.85, '#cce6f4'], [1, '#eaf4f6']], { p: [-50, 80, -200], s: 110, col: 'rgba(255,248,226,1)' });
  lights(scene, { sky: 0xfff2dc, ground: 0x6a8a5a, hemi: 1.1, sunCol: 0xfff0cc, sun: 2.0, sunP: [-12, 20, 12], box: 28 });
  mesh(scene, new THREE.PlaneGeometry(500, 500), M(0xffffff, { map: ground('#6aa84a', { patches: 40, pebbles: 20, scribbles: 120 }, [40, 40], 931) }), 0, 0, -150, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(4, 16), M(0xffffff, { map: ground('#c8b494', { patches: 20, pebbles: 60, scribbles: 20 }, [2, 8], 932) }), 0, .01, -1, { rx: -Math.PI / 2, cast: false });
  clouds(scene, [[-100, 70, -300, 100], [60, 90, -320, 120], [180, 70, -280, 90]], '#ffffff', '#d4e0ee');
  // jungle hills
  const hm = M(0xffffff, { map: foliage('#3a7a3a', [8, 3], 933) }); [[-60, -90, 40, 22], [10, -110, 50, 26], [80, -95, 44, 20], [-120, -120, 50, 30], [150, -130, 50, 28]].forEach(([x, z, R, H]) => mesh(scene, new THREE.SphereGeometry(R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm, x, 0, z, { s: [1, H / R, .6], cast: false }));
  const r = rnd(934); for (let i = 0; i < 30; i++) bigTree(scene, -50 + i * 3.4 + r() * 2, -24 - r() * 14, 1.4 + r() * .8, 940 + i, ['#3a7a3a', '#448a40', '#2e6a34'][i % 3]);
  church(scene, o.cx ?? 1.5, -9); metalHouse(scene, -7.5, -8.4, .15);
  palm(scene, -10.6, -10, 1.1, 951, .12); palm(scene, 10.4, -11.5, 1.15, 952, -.1); palm(scene, -13, -4, .95, 953, .2); palm(scene, 13.5, -5, 1.0, 954, -.18);
  fence(scene, -5, -1.5, -4.6); gate(scene, 0, -4.6); fence(scene, 1.5, 9, -4.6);
  const ups = [particles(scene, 60, [-10, 10, 1, 6, -8, 4], 0xfff8e0, .05, 960, { rise: .08, dx: .2, op: .4 })];
  godRays(scene, [-16, 18, -6], [2, 0, 2], 7, 0xfff4d0, .05, 961);
  scene.userData.occ = occReset(); return { scene, tint: 0xfffaf0, rim: 'rgba(255,240,200,.85)', rimDir: -1, shade: 'rgba(70,90,120,.3)', update(t) { ups.forEach(f => f(t)); } }; }

export const KUMASETS = { thrillerbark: () => tbSet({}), tbblood: () => tbSet({ blood: .85 }), sorbet: () => sorbetSet({}) };
