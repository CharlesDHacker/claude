// Drum Island (OP03), built to the scenery playbook as drawn 3D sets: ink-lined snowy pines, the flat-topped Drum Rockies
// with the castle on the tallest peak as the landmark, snow drifts and rocks at the characters' feet, falling snow,
// smoking chimneys, lamp pools, and one colour key per place.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex, inst, glowTex } from './sets3d.js';
import { ground, stones, planks, woodGrain, roofTiles, bark, foliage, rockTex } from './drawtex.js';
import { plaster, crate, barrel, lightPool } from './kit.js';

const snowTex = (seed, rep = [10, 10], base = '#eaf0fa') => ground(base, { patches: 26, pebbles: 30, scribbles: 70 }, rep, seed);
const flake = ctex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, null);

// a snow-laden pine: bark trunk, four drawn foliage tiers, each capped with snow (pink in the finale)
function snowPine(par, x, z, s = 1, seed = 1, cap = 0xf4f8ff, occ = true) { const r = rnd(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6; par.add(g);
  if (occ) occAdd({ obj: g, c: [x, 2.6 * s, z], r: 1.6 * s, tall: true });
  mesh(g, new THREE.CylinderGeometry(.14, .26, 2.2, 8), M(0xffffff, { map: bark('#5a3a2a', [1, 1], seed) }), 0, 1.1, 0, { ink: true });
  const lv = M(0xffffff, { map: foliage(['#2e5a46', '#285240', '#356a4c'][seed % 3], [2, 1], seed) }), sn = M(cap);
  for (let i = 0; i < 4; i++) { const rr = 1.55 - i * .32, hh = 1.5 - i * .18, y = 1.3 + i * .95;
    mesh(g, new THREE.ConeGeometry(rr, hh, 9), lv, 0, y + hh / 2, 0, { ink: 1.05, ry: r() });
    mesh(g, new THREE.ConeGeometry(rr * .78, hh * .62, 9), sn, 0, y + hh * .72, 0, { ry: r(), cast: false }); }
  return g; }
// distant pine wall: instanced cones, dark green with white tops
function pineBelt(par, n, area, seed, cap = 0xeef4ff, avoid = []) { const r = rnd(seed), dk = [], tp = [];
  for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue; const s = 1.6 + r() * 2.2;
    dk.push([x, s * 1.6, z, r() * 6, 0, [s, s * 3.2, s], 0, [0x2a5040, 0x30584a, 0x264a3c][i % 3]]); tp.push([x, s * 2.55, z, r() * 6, 0, [s * .62, s * 1.5, s * .62], 0, cap]); }
  const cone = new THREE.ConeGeometry(1, 1, 7); inst(par, cone, M(0xffffff), dk, { cast: false }); inst(par, cone, M(0xffffff), tp, { cast: false }); }
function snowRock(par, x, z, s = 1, seed = 1, cap = 0xf4f8ff) { const r = rnd(seed); const m = mesh(par, new THREE.DodecahedronGeometry(s, 1), M(0xffffff, { map: rockTex('#7a8094', [1, 1], seed) }), x, s * .35, z, { ink: true, s: [1.3, .8, 1.1], ry: r() * 6 });
  mesh(par, new THREE.SphereGeometry(s * 1.02, 14, 8, 0, Math.PI * 2, 0, Math.PI * .32), M(cap), x, s * .38, z, { s: [1.28, .9, 1.08], cast: false }); occAdd({ obj: m, c: [x, s * .4, z], r: s }); return m; }
function drifts(par, list, cap = 0xf2f6fe) { const mat = M(cap); list.forEach(([x, z, s]) => mesh(par, new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat, x, -.02, z, { s: [s * 1.6, s * .45, s], cast: false, ink: 1.02 })); }
// a flat-topped Drum Rockie, snow cap with drips; the tallest carries the castle
function rockie(par, x, z, R, H, seed, castle = false, cap = 0xf4f8ff) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const r = rnd(seed);
  mesh(g, new THREE.CylinderGeometry(R, R * 1.12, H, 40, 6), M(0xffffff, { map: rockTex('#6e7a9a', [8, 4], seed) }), 0, H / 2, 0, { ink: 1.01 });
  const sn = M(cap); mesh(g, new THREE.CylinderGeometry(R * 1.04, R * 1.02, H * .05, 40), sn, 0, H, 0, { cast: false });
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + r() * .2, l = H * (.05 + r() * .14); mesh(g, new THREE.ConeGeometry(R * .09, l, 6), sn, Math.cos(a) * R * 1.01, H - l / 2, Math.sin(a) * R * 1.01, { rx: Math.PI, cast: false }); }
  if (castle) { const st = M(0xffffff, { map: stones('#c8c4d8', 5, [3, 2], seed + 1) }), rf = M(0xffffff, { map: roofTiles('#4a5a9a', [2, 2], seed + 2) }), s = R * .22;
    mesh(g, new THREE.BoxGeometry(s * 3, s * 2, s * 2.4), st, 0, H + s, 0, { ink: true });
    [[-1.6, 0, 2.6, .55], [1.6, 0, 2.6, .55], [0, 0, 4.2, .7], [-.8, -.9, 3.2, .45], [.9, -.8, 3.0, .45]].forEach(([tx, tz, th, tr]) => { mesh(g, new THREE.CylinderGeometry(s * tr, s * tr, s * th, 16), st, tx * s, H + s * th / 2, tz * s, { ink: true }); mesh(g, new THREE.SphereGeometry(s * tr * 1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), rf, tx * s, H + s * th, tz * s, { ink: true }); mesh(g, new THREE.ConeGeometry(s * .08, s * .7, 6), rf, tx * s, H + s * th + s * tr * 1.2, tz * s); }); }
  return g; }
function snowfall(scene, n, col, size, seed, box = [-14, 14, 0, 10, -12, 8], o = {}) { return particles(scene, n, box, col, size, seed, Object.assign({ map: flake, fall: .7, dx: .5, wind: .35 }, o)); }
function range(scene, cap, avoidCastle) { // the landmark: Drum Rockies across the horizon, castle on the tallest
  rockie(scene, -20, -240, 26, 120, 501, !avoidCastle, cap); rockie(scene, -95, -300, 34, 85, 502, false, cap); rockie(scene, 70, -280, 30, 95, 503, false, cap); rockie(scene, 150, -330, 40, 70, 504, false, cap); rockie(scene, -170, -260, 28, 60, 505, false, cap); }

// ===== the forest (day): white, pine green and gold; low sun from the upper right through the trees
function forestSet(o = {}) { occReset(); const scene = new THREE.Scene(), fogC = o.fog || 0xdce6f4; scene.fog = new THREE.Fog(fogC, 26, 420);
  skyDome(scene, o.sky || [[0, '#5a8ad0'], [.45, '#9cc0ea'], [.8, '#f4e6d2'], [1, '#fff4e0']], o.sun === false ? null : { p: [90, 70, -200], s: 120, col: 'rgba(255,236,200,1)' });
  lights(scene, Object.assign({ sky: 0xffe2c2, ground: 0x7a5ab0, hemi: 1.05, sunCol: 0xffe0b8, sun: 1.9, sunP: [14, 18, 6], box: 26 }, o.light || {}));
  const cap = o.cap || 0xf4f8ff; mesh(scene, new THREE.PlaneGeometry(700, 700), M(0xffffff, { map: snowTex(611, [60, 60], o.ground) }), 0, 0, -200, { rx: -Math.PI / 2, cast: false });
  range(scene, cap); clouds(scene, [[-120, 70, -320, 90], [80, 90, -340, 110], [200, 60, -300, 80]], o.cloudTop || '#ffffff', o.cloudBelly || '#c8d4ec');
  pineBelt(scene, 520, [-140, 140, -150, -24], 612, cap); pineBelt(scene, 90, [-40, 40, -24, -9], 613, cap, [[o.cx || 0, 0, 7]]);
  const cx = o.cx || 0; // hero pines framing the clearing, with overhanging tops filling the upper third
  [[-5.6, -3.4, 1.3], [-9.5, -6, 1.6], [5.4, -3.8, 1.25], [9.6, -6.5, 1.7], [-2.2, -8.5, 1.4], [2.8, -9.5, 1.5], [-13, -3, 1.5], [13, -3.2, 1.6], [-7.5, -11, 1.6], [7, -12, 1.7], [0, -14, 1.8], [-16, -9, 1.7], [16, -9, 1.7]].forEach(([x, z, s], i) => snowPine(scene, cx + x, z, s, 620 + i, cap));
  [[-3.4, -2.2, .45], [3.6, -2.6, .55], [-6.8, -1.2, .5], [6.6, -1.4, .4], [1.2, -4.6, .7], [-1.4, -5.2, .4]].forEach(([x, z, s], i) => snowRock(scene, cx + x, z, s, 640 + i, cap));
  drifts(scene, [[-4.4, -1.4, 1.0], [4.6, -1.8, 1.2], [0, -3.2, 1.4], [-8, -.5, 1.3], [8.2, -.6, 1.1], [-2.6, 2.6, .8], [3, 2.8, .9]].map(([x, z, s]) => [cx + x, z, s]), cap);
  const ups = []; if (o.rays !== false) godRays(scene, [cx + 14, 16, -10], [cx - 2, 0, 2], 9, o.rayCol || 0xfff0c8, o.rays ?? .06, 631);
  ups.push(snowfall(scene, o.n || 420, o.snowCol || 0xffffff, o.size || .07, 632, [cx - 12, cx + 12, 0, 9, -10, 6]));
  if (o.snow2) ups.push(snowfall(scene, 260, o.snow2, .13, 633, [cx - 12, cx + 12, 0, 9, -10, 6], { fall: .55 }));
  if (o.glow) mist(scene, [[cx - 6, 3, -14, 14], [cx + 7, 4, -18, 16], [cx, 6, -30, 24]], o.glow, .3);
  scene.userData.occ = occReset(); return { scene, tint: o.tint || 0xfff8f2, rim: o.rim || 'rgba(255,236,200,.8)', rimDir: 1, shade: o.shade || 'rgba(80,90,150,.32)', update(t) { ups.forEach(f => f(t)); } }; }

// ===== the blizzard climb: blue-grey cliff wall, heavy driving snow, cold light
function cliffSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8a98b8); scene.fog = new THREE.Fog(0x9aa8c8, 8, 70);
  skyDome(scene, [[0, '#4a5a80'], [.6, '#8a98b8'], [1, '#c8d0e0']]);
  lights(scene, { sky: 0xf2d6c4, ground: 0x5a4698, hemi: 1.05, sunCol: 0xffdcc0, sun: 1.3, sunP: [-10, 16, 8], box: 22, target: [-6, 0, 0] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: snowTex(651, [24, 24], '#dde4f2') }), -6, 0, -40, { rx: -Math.PI / 2, cast: false });
  const rk = M(0xffffff, { map: rockTex('#6a7290', [3, 3], 652) }), r = rnd(653);
  for (let i = 0; i < 16; i++) { const x = -22 + i * 2.6 + r() * 1.2, h = 7 + r() * 9, w = 2.6 + r() * 2; mesh(scene, new THREE.BoxGeometry(w, h, 3 + r() * 2), rk, x, h / 2 - .3, -5.5 - r() * 2.5, { ink: 1.01, ry: (r() - .5) * .5, rz: (r() - .5) * .12 }); mesh(scene, new THREE.BoxGeometry(w * 1.04, .35, 2.4), M(0xeef2fa), x, h - .2, -4.8 - r() * 2, { cast: false }); }
  for (let i = 0; i < 10; i++) { const x = -20 + i * 3.6 + r(), s = .8 + r() * 1.6; mesh(scene, new THREE.ConeGeometry(.12, s, 5), M(0xdcecff), x, 4 + r() * 3, -3.6, { rx: Math.PI, cast: false }); }
  [[-9.4, -1.6, .6], [-3.2, -2, .5], [-7.8, 1.4, .35], [-1.6, -.6, .4], [-12, -.4, .7]].forEach(([x, z, s], i) => snowRock(scene, x, z, s, 660 + i));
  drifts(scene, [[-8.6, -2.6, 1.4], [-4.2, -2.8, 1.6], [-11, 1.6, 1], [-2, 2.4, 1.1]]);
  [[-14, -9, 1.3], [-17, -4, 1.5], [3, -9, 1.4], [5, -4.5, 1.2]].forEach(([x, z, s], i) => snowPine(scene, x, z, s, 670 + i));
  rockie(scene, -10, -90, 18, 60, 671, true);
  const ups = [snowfall(scene, 1400, 0xffffff, .075, 672, [-18, 6, 0, 9, -8, 6], { fall: 1.6, wind: 2.2, dx: .2 }), snowfall(scene, 300, 0xeef4ff, .16, 673, [-18, 6, 0, 9, -2, 5], { fall: 2.0, wind: 2.8, dx: .2 })];
  mist(scene, [[-6, 1.4, -3, 12], [-14, 2, -6, 14], [0, 2, -6, 12]], 'rgba(220,230,250,1)', .28);
  scene.userData.occ = occReset(); return { scene, tint: 0xdde4f6, rim: 'rgba(210,225,255,.7)', rimDir: -1, shade: 'rgba(60,70,130,.36)', update(t) { ups.forEach(f => f(t)); } }; }

// ===== the village: plaster houses under snow-loaded roofs, smoking chimneys, lamps; warm day or blue night with lit windows
const winTex = (lit) => ctex(128, 160, (x, w, h) => { x.fillStyle = '#3a2416'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); if (lit) { g.addColorStop(0, '#ffe8a8'); g.addColorStop(1, '#ffb04a'); } else { g.addColorStop(0, '#9ab8e0'); g.addColorStop(1, '#4a6a9a'); }
  x.fillStyle = g; x.fillRect(12, 12, w - 24, h - 24); x.fillStyle = '#3a2416'; x.fillRect(w / 2 - 5, 12, 10, h - 24); x.fillRect(12, h / 2 - 5, w - 24, 10); if (!lit) { x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(20, h * .45); x.lineTo(46, 18); x.lineTo(56, 18); x.lineTo(30, h * .45); x.fill(); } }, null);
function house(scene, x, z, w, hh, d, col, roofCol, lit, seed, ups) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); occAdd({ obj: g, c: [x, hh / 2, z], r: Math.max(w, d) * .55 });
  mesh(g, new THREE.BoxGeometry(w, hh, d), M(0xffffff, { map: plaster(col) }), 0, hh / 2, 0, { ink: 1.01 });
  const tri = new THREE.Shape(); tri.moveTo(-d / 2 - .45, 0); tri.lineTo(d / 2 + .45, 0); tri.lineTo(0, d * .55); tri.closePath(); const pg = new THREE.ExtrudeGeometry(tri, { depth: w + .5, bevelEnabled: false }); pg.translate(0, 0, -(w + .5) / 2); pg.rotateY(Math.PI / 2);
  mesh(g, pg, M(0xffffff, { map: roofTiles(roofCol, [1, 1], seed) }), 0, hh, 0, { ink: 1.01 }); const sg = pg.clone(); mesh(g, sg, M(0xf6f9ff), 0, hh + .14, 0, { s: [1.0, .9, .94], cast: false });
  for (let k = 0; k < 8; k++) mesh(g, new THREE.ConeGeometry(.05, .25 + (k * 37 % 10) / 20, 5), M(0xdcecff), -w / 2 + .3 + k * (w - .6) / 7, hh - .12, d / 2 + .42, { rx: Math.PI, cast: false });
  const wm = lit ? new THREE.MeshBasicMaterial({ map: winTex(true) }) : M(0xffffff, { map: winTex(false) }), nw = Math.max(1, Math.round(w / 1.6));
  for (let k = 0; k < nw; k++) { const wx = -w / 2 + (k + .5) * w / nw; if (k === (nw >> 1) && nw > 1) { mesh(g, new THREE.BoxGeometry(.9, 1.6, .06), M(0x5a3420), wx, .8, d / 2 + .03, { ink: true }); continue; } mesh(g, new THREE.PlaneGeometry(.7, .9), wm, wx, hh * .55, d / 2 + .02, { cast: false }); mesh(g, new THREE.BoxGeometry(.82, .08, .14), M(0xf6f9ff), wx, hh * .55 - .5, d / 2 + .06, { cast: false }); }
  mesh(g, new THREE.BoxGeometry(.5, 1.4, .5), M(0xffffff, { map: stones('#8a7a6a', 3, [1, 1], seed) }), w * .28, hh + d * .4, -d * .15, { ink: true });
  ups.push(particles(scene, 26, [x + w * .28 - .2, x + w * .28 + .2, hh + d * .4 + .8, hh + d * .4 + 5, z - d * .15 - .2, z - d * .15 + .2], lit ? 0x8a90a8 : 0xe8ecf4, .9, seed, { rise: .45, dx: .35, op: .35 }));
  if (lit) lightPool(scene, x, z + d / 2 + 1.2, 1.8, 'rgba(255,190,110,1)', .4); return g; }
function lamp(scene, x, z, lit) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); occAdd({ obj: g, c: [x, 1.6, z], r: .4, tall: true }); const iron = M(0x2a2e3a);
  mesh(g, new THREE.CylinderGeometry(.05, .08, 3.0, 8), iron, 0, 1.5, 0, { ink: true }); mesh(g, new THREE.BoxGeometry(.32, .42, .32), new THREE.MeshBasicMaterial({ color: lit ? 0xffd890 : 0xfff4dc }), 0, 3.2, 0); mesh(g, new THREE.ConeGeometry(.3, .22, 4), iron, 0, 3.52, 0, { ry: Math.PI / 4, ink: true });
  mesh(g, new THREE.BoxGeometry(.34, .06, .34), M(0xf4f8ff), 0, 3.66, 0, { cast: false });
  if (lit) { lightPool(scene, x, z, 2.2, 'rgba(255,196,120,1)', .5); const p = new THREE.PointLight(0xffb870, 6, 7, 1.6); p.position.set(x, 3.0, z); scene.add(p); } }
function villageSet(night) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x1a2240 : 0xe8e0e4, night ? 14 : 30, night ? 300 : 420);
  if (night) skyDome(scene, [[0, '#0a1028'], [.5, '#1c2a5a'], [.85, '#3a4a80'], [1, '#5a6aa0']], { p: [-60, 80, -220], s: 70, col: 'rgba(220,230,255,1)', disc: 9, discCol: 0xf4f0dc });
  else skyDome(scene, [[0, '#5a8ad0'], [.5, '#a8c4ea'], [.85, '#f8dcc8'], [1, '#ffe8d4']], { p: [-80, 60, -200], s: 110, col: 'rgba(255,224,190,1)' });
  lights(scene, night ? { sky: 0x8a78c0, ground: 0x3a2868, hemi: .95, sunCol: 0xc8c0ff, sun: .8, sunP: [-10, 18, 6], box: 26 } : { sky: 0xffe0c0, ground: 0x7e5cae, hemi: 1.05, sunCol: 0xffd8ac, sun: 1.8, sunP: [-14, 16, 8], box: 26 });
  mesh(scene, new THREE.PlaneGeometry(700, 700), M(0xffffff, { map: snowTex(681, [60, 60], night ? '#c8d0ea' : '#eef0f8') }), 0, 0, -200, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(40, 3.2), M(0xffffff, { map: stones(night ? '#8a8aa8' : '#b8aca0', 3, [12, 1], 682) }), 1, .01, .2, { rx: -Math.PI / 2, cast: false });
  range(scene, night ? 0xdde4fa : 0xf4f8ff); if (!night) clouds(scene, [[-120, 70, -320, 90], [90, 85, -340, 110]], '#ffffff', '#e0c8d0'); else clouds(scene, [[-120, 80, -320, 90], [90, 95, -340, 110]], '#5a6a9a', '#2a3460');
  pineBelt(scene, 420, [-140, 140, -150, -30], 683, night ? 0xdde4fa : 0xf4f8ff);
  const ups = [], pal = ['#f2e2c4', '#e8c8b0', '#dce4ec', '#f0d8d8', '#e6dcc0'], rc = ['#8a3a2a', '#4a5a8a', '#6a4a3a', '#3a6a5a', '#9a5a3a'];
  [[-12.5, -6, 4.2, 3.0, 3.4], [-7.6, -5.6, 3.6, 2.6, 3.2], [-3.2, -6.2, 4.4, 3.4, 3.6], [1.6, -5.8, 3.8, 2.8, 3.2], [6.2, -6.2, 4.4, 3.2, 3.6], [10.8, -5.8, 3.8, 2.6, 3.2], [15.2, -6.4, 4.2, 3.2, 3.4],
   [-10, -12.5, 4.4, 3.6, 3.6], [-3.6, -13, 4.0, 4.0, 3.4], [3.4, -12.6, 4.4, 3.4, 3.6], [10, -13, 4.2, 3.8, 3.6], [-16, -13, 4, 3, 3.4], [16.4, -12.6, 4, 3.2, 3.4]]
    .forEach(([x, z, w, h, d], i) => house(scene, x, z, w, h, d, pal[i % 5], rc[i % 5], night, 690 + i, ups));
  [-10, -5.4, -.6, 4, 8.6, 13].forEach(x => lamp(scene, x, -3.2, night));
  [[-9, -3.6], [-4.6, -3.8], [3.4, -3.6], [7.4, -3.9], [12, -3.6]].forEach(([x, z], i) => i % 2 ? barrel(scene, x, z, .55) : crate(scene, x, z, .55, i));
  [[-11.4, -3.8, .4], [5.2, -3.8, .35], [-1.6, -3.8, .3]].forEach(([x, z, s], i) => snowRock(scene, x, z, s, 700 + i));
  drifts(scene, [[-6.6, -3.6, .9], [-.2, -3.9, 1.0], [9.8, -3.7, .9], [-13, -2.4, 1.2], [15, -2.6, 1.2], [-7, 2.8, 1.0], [6, 3, 1.1]]);
  [[-19, -8, 1.6], [19.5, -8.5, 1.7], [-18, -3, 1.4], [18.6, -2.6, 1.5]].forEach(([x, z, s], i) => snowPine(scene, x, z, s, 710 + i));
  const bt = new THREE.LineBasicMaterial({ color: 0x3a3040 }); [[-12.5, -7.6], [-3.2, 1.6], [6.2, 10.8]].forEach(([a, b], i) => { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(a + (b - a) * u, 3.9 - Math.sin(u * Math.PI) * .7, -4.2)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), bt));
    pts.forEach((p, k) => { if (k % 2) mesh(scene, new THREE.ConeGeometry(.12, .26, 3), night ? new THREE.MeshBasicMaterial({ color: [0xffc060, 0xff8a6a, 0xa8e0ff][k % 3] }) : M([0xd8443a, 0xf0c040, 0x4a8ad8][k % 3]), p.x, p.y - .16, p.z, { rx: Math.PI, cast: false }); }); });
  ups.push(snowfall(scene, night ? 500 : 320, 0xffffff, .07, 720, [-12, 16, 0, 9, -10, 6]));
  if (night) mist(scene, [[-6, 2, -8, 12], [8, 2, -9, 12]], 'rgba(120,140,220,1)', .18);
  scene.userData.occ = occReset();
  return night ? { scene, tint: 0xc8d0f4, rim: 'rgba(255,190,120,.75)', rimDir: 1, shade: 'rgba(30,30,90,.42)', update(t) { ups.forEach(f => f(t)); } }
    : { scene, tint: 0xfff4ec, rim: 'rgba(255,220,180,.8)', rimDir: -1, shade: 'rgba(90,80,150,.3)', update(t) { ups.forEach(f => f(t)); } }; }

// ===== Hiriluk's hut: amber firelight, pine-plank walls, shelves of flasks, his skull-and-blossom flag, the blizzard at the window
const flagTex = () => ctex(512, 340, (x, w, h) => { x.fillStyle = '#1a1a22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ece0'; x.beginPath(); x.arc(w / 2, h * .42, 70, 0, 7); x.fill(); x.fillRect(w / 2 - 44, h * .5, 88, 60);
  x.fillStyle = '#1a1a22'; x.beginPath(); x.arc(w / 2 - 26, h * .42, 18, 0, 7); x.arc(w / 2 + 26, h * .42, 18, 0, 7); x.fill(); x.fillRect(w / 2 - 30, h * .66, 8, 22); x.fillRect(w / 2 - 6, h * .66, 8, 22); x.fillRect(w / 2 + 18, h * .66, 8, 22);
  x.strokeStyle = '#f2ece0'; x.lineWidth = 22; x.beginPath(); x.moveTo(w * .22, h * .2); x.lineTo(w * .78, h * .9); x.moveTo(w * .78, h * .2); x.lineTo(w * .22, h * .9); x.stroke();
  x.fillStyle = '#ff9ac0'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; x.beginPath(); x.ellipse(w / 2 + Math.cos(a) * 22, 40 + Math.sin(a) * 22, 16, 11, a, 0, 7); x.fill(); } x.fillStyle = '#ffe070'; x.beginPath(); x.arc(w / 2, 40, 8, 0, 7); x.fill(); }, null);
function hutSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1018); scene.fog = new THREE.Fog(0x2a1a18, 12, 30);
  lights(scene, { sky: 0xffd8b0, ground: 0x4a2c5a, hemi: .8, sunCol: 0xffc890, sun: 1.0, sunP: [6, 10, 8], box: 12, flat: true });
  const wood = M(0xffffff, { map: planks('#8a5a34', 6, [4, 2], 741) }), wall = M(0xffffff, { map: woodGrain('#7a4e2e', [8, 2], 742) }), dk = M(0x4a2a1a);
  mesh(scene, new THREE.PlaneGeometry(20, 14), wood, 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(20, 7), wall, 0, 3.5, -3.4, { cast: false }); [-6.5, 5.5].forEach(x => mesh(scene, new THREE.PlaneGeometry(10, 7), wall, x, 3.5, 1.6, { ry: x < 0 ? Math.PI / 2 : -Math.PI / 2, cast: false }));
  for (let k = 0; k < 6; k++) mesh(scene, new THREE.BoxGeometry(20, .26, .3), dk, 0, 4.6, -3 + k * 1.3, { ink: true, cast: false }); mesh(scene, new THREE.PlaneGeometry(20, 14), M(0x3a2216), 0, 4.75, 0, { rx: Math.PI / 2, cast: false });
  // the window: blizzard outside, frost on the panes
  const win = ctex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a3a6a'); g.addColorStop(1, '#6a7ab0'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc((i * 73) % w, (i * 41) % h, 1 + i % 3, 0, 7); x.fill(); } x.fillStyle = '#4a2a1a'; x.fillRect(w / 2 - 7, 0, 14, h); x.fillRect(0, h / 2 - 7, w, 14); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, h - 26, w, 26); }, null);
  mesh(scene, new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: win }), -2.4, 2.4, -3.38, { cast: false }); mesh(scene, new THREE.BoxGeometry(1.8, .12, .25), dk, -2.4, 1.56, -3.3, { ink: true });
  // the fireplace and its glow
  const st = M(0xffffff, { map: stones('#8a7a70', 5, [2, 2], 743) }); mesh(scene, new THREE.BoxGeometry(2.4, 2.2, .9), st, 3.2, 1.1, -3.0, { ink: true }); mesh(scene, new THREE.BoxGeometry(1.3, 1.0, .2), M(0x160c08), 3.2, .6, -2.55, { cast: false }); mesh(scene, new THREE.BoxGeometry(2.7, .16, 1.1), dk, 3.2, 2.25, -2.95, { ink: true });
  mesh(scene, new THREE.BoxGeometry(1.0, 2.6, .7), st, 3.2, 3.5, -3.1, { ink: true });
  const fire = new THREE.PointLight(0xff9a4a, 14, 12, 1.4); fire.position.set(3.2, .8, -2.0); scene.add(fire); lightPool(scene, 3.2, -1.6, 2.6, 'rgba(255,150,70,1)', .55);
  const flames = particles(scene, 60, [2.75, 3.65, .2, 1.0, -2.7, -2.5], 0xffa040, .25, 744, { rise: .9, dx: .1, add: true });
  // shelves of flasks and books, his flag, the table of experiments
  const glassC = [0x8ae0c8, 0xf08aa8, 0xa8c8ff, 0xffd070, 0xc8a0ff];
  [[-4.6, 1.3], [-4.6, 2.3], [-.4, 2.0], [-.4, 3.0]].forEach(([x, y], j) => { mesh(scene, new THREE.BoxGeometry(2.2, .08, .4), dk, x, y, -3.18, { ink: true }); for (let k = 0; k < 7; k++) { const kx = x - .9 + k * .3; if ((k + j) % 3 === 0) mesh(scene, new THREE.BoxGeometry(.12, .34, .26), M([0x8a2a2a, 0x2a4a7a, 0x4a6a2a][(k + j) % 3]), kx, y + .21, -3.15, { ink: true }); else { mesh(scene, new THREE.SphereGeometry(.1, 10, 8), M(glassC[(k + j) % 5], { emissive: glassC[(k + j) % 5], emissiveIntensity: .25 }), kx, y + .14, -3.15, { ink: true }); mesh(scene, new THREE.CylinderGeometry(.03, .03, .14, 6), M(glassC[(k + j) % 5]), kx, y + .28, -3.15); } } });
  mesh(scene, new THREE.PlaneGeometry(1.5, 1.0), M(0xffffff, { map: flagTex() }), .9, 3.6, -3.36, { cast: false });
  const tb = new THREE.Group(); tb.position.set(-4.3, 0, -1.6); scene.add(tb); occAdd({ obj: tb, c: [-4.3, .5, -1.6], r: 1.0 }); mesh(tb, new THREE.BoxGeometry(1.6, .1, .9), wood, 0, .85, 0, { ink: true }); [[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]].forEach(([a, b]) => mesh(tb, new THREE.BoxGeometry(.08, .85, .08), dk, a, .42, b));
  [[-.4, 0xf08aa8], [0, 0x8ae0c8], [.4, 0xffd070]].forEach(([a, c]) => { mesh(tb, new THREE.CylinderGeometry(.08, .12, .3, 10), M(c, { emissive: c, emissiveIntensity: .3 }), a, 1.05, 0, { ink: true }); });
  mesh(scene, new THREE.CylinderGeometry(.5, .5, .1, 24), M(0xffffff, { map: woodGrain('#6a3a1a') }), 3.6, .05, .4, { cast: false });
  const lamp2 = new THREE.PointLight(0xffd09a, 4, 8, 1.6); lamp2.position.set(-1, 3.8, 0); scene.add(lamp2); mesh(scene, new THREE.SphereGeometry(.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), -1, 3.9, 0); mesh(scene, new THREE.CylinderGeometry(.01, .01, .8, 4), dk, -1, 4.35, 0);
  const dust = particles(scene, 80, [-5, 5, .3, 4, -3, 3], 0xffd8a0, .05, 745, { hover: true, add: true, op: .6 });
  scene.userData.occ = occReset(); return { scene, tint: 0xffe4c8, rim: 'rgba(255,170,90,.85)', rimDir: 1, shade: 'rgba(90,40,60,.38)', update(t) { flames(t); dust(t); fire.intensity = 13 + Math.sin(t * 13) * 1.5 + Math.sin(t * 7.3) * 1.2; } }; }


// ===== Drum Castle (night): the courtyard on the summit. A crenellated curtain wall and gatehouse, a cluster of round towers with snow-heavy domes,
// lit windows, Wapol's purple banners, torches throwing warm pools on the snow, the moon behind the keep, clouds and far peaks below the parapet.
const bannerTex = () => ctex(256, 512, (x, w, h) => { x.fillStyle = '#4a2a8a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * .86); x.lineTo(w / 2, h); x.lineTo(0, h * .86); x.closePath(); x.fill();
  x.strokeStyle = '#e8c048'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#e8c048'; x.beginPath(); x.moveTo(w * .22, h * .48); x.lineTo(w * .22, h * .3); x.lineTo(w * .36, h * .4); x.lineTo(w * .5, h * .24); x.lineTo(w * .64, h * .4); x.lineTo(w * .78, h * .3); x.lineTo(w * .78, h * .48); x.closePath(); x.fill();
  x.fillRect(w * .2, h * .5, w * .6, h * .05); x.fillStyle = '#f2eee6'; x.beginPath(); x.arc(w / 2, h * .66, 26, 0, 7); x.fill(); }, null);
function tower(par, x, z, R, H, st, cap, win, seed) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const r = rnd(seed);
  mesh(g, new THREE.CylinderGeometry(R, R * 1.06, H, 28), st, 0, H / 2, 0, { ink: 1.012 });
  mesh(g, new THREE.CylinderGeometry(R * 1.12, R * 1.12, .5, 28), st, 0, H + .25, 0, { ink: 1.02 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; mesh(g, new THREE.BoxGeometry(R * .32, .5, .4), st, Math.cos(a) * R * 1.05, H + .72, Math.sin(a) * R * 1.05, { ry: -a, cast: false }); }
  mesh(g, new THREE.SphereGeometry(R * .92, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), cap, 0, H + .4, 0, { s: [1, 1.15, 1], ink: 1.02 });
  mesh(g, new THREE.CylinderGeometry(.05, .05, R * .9, 6), M(0x3a3040), 0, H + .4 + R * 1.25, 0); const fl = mesh(g, new THREE.PlaneGeometry(.9, .5), M(0x5a2a9a, { side: THREE.DoubleSide }), .45, H + .4 + R * 1.55, 0, { cast: false });
  for (let j = 0; j < Math.floor(H / 3); j++) { const a = Math.PI / 2 + (r() - .5) * .9, y = 2.2 + j * 2.8; mesh(g, new THREE.PlaneGeometry(.5, .8), win, Math.cos(a) * R * 1.01, y, Math.sin(a) * R * 1.01, { ry: Math.PI / 2 - a, cast: false }); }
  return g; }
function torch(scene, x, y, z, ups, ri = 0) { mesh(scene, new THREE.CylinderGeometry(.05, .03, .5, 8), M(0x3a2a20), x, y, z, { rx: .35, ink: true }); const L = new THREE.PointLight(0xffa04a, 4, 7, 1.6); L.position.set(x, y + .5, z + .4); scene.add(L);
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,170,70,1)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fl.position.set(x, y + .36, z + .1); fl.scale.setScalar(.7); scene.add(fl);
  ups.push(particles(scene, 18, [x - .07, x + .07, y + .2, y + .7, z + .05, z + .15], 0xffb050, .16, 900 + ri, { rise: .8, dx: .04, dz: .02, add: true }));
  ups.push(t => { const k = 1 + Math.sin(t * 11 + ri) * .12 + Math.sin(t * 6.7 + ri * 2) * .08; L.intensity = 4 * k; fl.scale.setScalar(.7 * k); }); }
function castleSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1c2244, 16, 160); const ups = [];
  skyDome(scene, [[0, '#070a1e'], [.45, '#141a44'], [.78, '#2e2e66'], [1, '#5a4a80']], { p: [-30, 60, -150], s: 70, col: 'rgba(220,230,255,1)', disc: 7, discCol: 0xf4f2e4 });
  lights(scene, { sky: 0x8a90d0, ground: 0x3a2a68, hemi: 1.0, sunCol: 0xc8d0ff, sun: .9, sunP: [-8, 16, 10], box: 26 });
  const st = M(0xffffff, { map: stones('#8e8aa8', 6, [4, 2], 901) }), st2 = M(0xffffff, { map: stones('#84809e', 5, [2, 3], 902) }), cap = M(0xf2f6ff), win = new THREE.MeshBasicMaterial({ color: 0xffc870 }), dkw = M(0x1a1626);
  mesh(scene, new THREE.PlaneGeometry(700, 700), M(0xffffff, { map: snowTex(903, [60, 60], '#c8d0ea') }), 0, 0, -200, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(30, 12), M(0xffffff, { map: stones('#8a88a4', 8, [10, 4], 904) }), 1, .01, -2, { rx: -Math.PI / 2, cast: false });
  // curtain wall with crenellations, the gatehouse in the middle
  const wz = -8, wh = 5.2; mesh(scene, new THREE.BoxGeometry(34, wh, 1.4), st, 1, wh / 2, wz, { ink: 1.004 }); mesh(scene, new THREE.BoxGeometry(34, .35, 1.7), cap, 1, wh + .1, wz, { cast: false });
  for (let x = -15.5; x <= 17.5; x += 1.1) mesh(scene, new THREE.BoxGeometry(.6, .7, 1.4), st, x, wh + .45, wz + .05, { cast: false });
  const gx = 3; mesh(scene, new THREE.BoxGeometry(5.4, 8, 2.4), st2, gx, 4, wz + .4, { ink: 1.01 }); [-1, 1].forEach(sx => tower(scene, gx + sx * 3.1, wz + .6, 1.25, 9, st2, cap, win, 910 + sx));
  const arch = new THREE.Shape(); arch.moveTo(-1.3, 0); arch.lineTo(-1.3, 2.6); arch.absarc(0, 2.6, 1.3, Math.PI, 0, true); arch.lineTo(1.3, 0); arch.closePath();
  mesh(scene, new THREE.ShapeGeometry(arch), dkw, gx, 0, wz + 1.62, { cast: false }); const bars = M(0x3a3030); for (let k = -3; k <= 3; k++) mesh(scene, new THREE.BoxGeometry(.07, 3.6, .07), bars, gx + k * .36, 1.8, wz + 1.66, { cast: false }); for (let k = 0; k < 4; k++) mesh(scene, new THREE.BoxGeometry(2.6, .07, .07), bars, gx, .6 + k * .9, wz + 1.67, { cast: false });
  mesh(scene, new THREE.BoxGeometry(5.6, .35, 2.6), cap, gx, 8.15, wz + .4, { cast: false }); for (let k = -2; k <= 2; k++) mesh(scene, new THREE.BoxGeometry(.6, .7, .5), st2, gx + k * 1.1, 8.6, wz + 1.5, { cast: false });
  mesh(scene, new THREE.PlaneGeometry(2.0, 1.2), M(0xffffff, { map: bannerTex() }), gx, 6.4, wz + 1.62, { rz: Math.PI / 2, cast: false });
  [-11, -6, 10.5, 15].forEach((x, i) => mesh(scene, new THREE.PlaneGeometry(1.3, 2.6), M(0xffffff, { map: bannerTex(), side: THREE.DoubleSide }), x, 3.4, wz + .72, { cast: false }));
  // the keep and its towers behind the wall: tall drums of stone with snow domes, warm windows
  [[-8.5, -13, 1.6, 10], [-2.5, -16, 2.2, 15], [4.5, -19, 3.4, 21], [11, -15, 2.0, 13], [16, -12, 1.5, 9], [-14, -12, 1.4, 8], [0.5, -24, 2.6, 26], [9, -24, 1.8, 18]].forEach(([x, z, R, H], i) => tower(scene, x, z, R, H, i % 2 ? st : st2, cap, win, 920 + i));
  mesh(scene, new THREE.BoxGeometry(16, 11, 6), st2, 3.5, 5.5, -17, { ink: 1.006 }); mesh(scene, new THREE.BoxGeometry(16.4, .5, 6.4), cap, 3.5, 11.2, -17, { cast: false });
  for (let k = 0; k < 7; k++) mesh(scene, new THREE.PlaneGeometry(.7, 1.1), win, -3.4 + k * 2.3, 8, -13.98, { cast: false });
  // low side parapets running toward camera; over them the clouds below and the far Drum Rockies
  [[-11, 1], [15, -1]].forEach(([x, sx]) => { mesh(scene, new THREE.BoxGeometry(1, 1.3, 16), st, x, .65, 0, { ink: 1.01 }); mesh(scene, new THREE.BoxGeometry(1.2, .25, 16.2), cap, x, 1.4, 0, { cast: false }); for (let z = -7.5; z <= 7.5; z += 1.2) mesh(scene, new THREE.BoxGeometry(1, .5, .6), st, x, 1.55, z, { cast: false }); });
  clouds(scene, [[-90, -6, -120, 80], [80, -8, -140, 90], [-160, -4, -60, 80], [160, -5, -40, 80]], '#4a5a8a', '#1a2246'); range(scene, 0xc8d0ea, true);
  // torches by the gate and along the wall, warm pools on the snow
  [[gx - 1.9, 2.4, wz + 1.65], [gx + 1.9, 2.4, wz + 1.65], [-6.2, 2.6, wz + .72], [11.5, 2.6, wz + .72], [-1.2, 2.6, wz + .72], [7.4, 2.6, wz + .72]].forEach(([x, y, z], i) => { torch(scene, x, y, z, ups, i); lightPool(scene, x, z + 1.2, 2.0, 'rgba(255,160,80,1)', .25); });
  // snow: drifts at the wall foot, rocks, falling flakes, stars
  drifts(scene, [[-9, -6.8, 1.1], [-4, -7, .9], [8.6, -6.9, 1.0], [13.4, -6.7, 1.2], [-9.6, 3, 1.0], [13.8, 3.2, 1.1], [.2, -6.9, .7]]);
  [[-7.6, -5.6, .45], [10.2, -5.2, .4]].forEach(([x, z, s], i) => snowRock(scene, x, z, s, 930 + i));
  ups.push(snowfall(scene, 520, 0xffffff, .07, 940, [-12, 16, 0, 10, -9, 6]));
  ups.push(particles(scene, 260, [-250, 250, 30, 200, -290, -200], 0xffffff, .9, 941, { hover: true, twinkle: true, op: .85 }));
  mist(scene, [[-6, 2, -8, 12], [10, 2, -9, 12]], 'rgba(120,140,220,1)', .14);
  scene.userData.occ = occReset();
  return { scene, tint: 0xd0d8f8, rim: 'rgba(255,180,110,.8)', rimDir: 1, shade: 'rgba(30,30,90,.42)', update(t) { ups.forEach(f => f(t)); } }; }

export const DRUMSETS = {
  dcastle: castleSet,
  dforest: () => forestSet(),
  dcliff: cliffSet,
  dvillage: () => villageSet(false),
  dnight: () => villageSet(true),
  dpink: () => forestSet({ cap: 0xffb8d6, ground: '#f8dcea', fog: 0x4a3a6a, sky: [[0, '#0e1230'], [.5, '#2a2a60'], [.85, '#7a4a8a'], [1, '#c87aa8']], sun: false, rays: false,
    light: { sky: 0xffc8e0, ground: 0x6a4a7a, hemi: 1.0, sunCol: 0xffb8d8, sun: 1.2, sunP: [-10, 16, 8] }, snowCol: 0xffb0d0, snow2: 0xff7ab0, n: 1000, size: .085,
    glow: 'rgba(255,140,190,1)', tint: 0xffe6f0, rim: 'rgba(255,170,210,.9)', shade: 'rgba(110,40,110,.34)', cloudTop: '#8a5a9a', cloudBelly: '#3a2a5a' }),
  dhut: hutSet,
};
