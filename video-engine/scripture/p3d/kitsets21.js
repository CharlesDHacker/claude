// JP21 sets: the kappa, the river imp with a dish of water on its head.
// sushiBar: a warm little sushi counter (cold open and the kappa-roll payoff). riverDusk: a village river at dusk with reeds,
// a willow, a plank bridge and fireflies; the water surface sits at y = WY so a kappa can rise out of it. underwater: murky green
// river water with light shafts, bubbles and weeds. village: a riverside farm in afternoon sun with a cucumber trellis.
// riverToday: a modern concrete riverbank with a railing, houses, poles and a kappa warning sign, at sunset.
// Per-shot options: o.ripple = [x, z] (rings spreading on the water from there), o.splash = t (a splash burst at o.ripple at shot time t).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, ctex, grass, glowTex } from './sets3d.js';
import { ground, stones, woodGrain, planks, water, thatch } from './drawtex.js';
import { lanternString, lightPool, hut, kelpForest, vending } from './kit.js';
import { willow, modernHouse, utilityPole, wires, bicycle } from './kit18.js';

export const WY = -.35;   // river water level
const spr = (par, tex, s, op = 1, add = true, sy) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } : { transparent: true, depthWrite: false, fog: false }))); m.scale.set(s, sy || s, 1); par.add(m); return m; };
// reeds: thin stalks with cattail heads, swaying
function reeds(par, n, area, seed) { const r = rnd(seed), g = new THREE.Group(); par.add(g); const st = M(0x5a8a3a), hd = M(0x6a4a2a), list = [];
  for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]), h = .9 + r() * .9, s = new THREE.Group(); s.position.set(x, WY + .05, z); g.add(s);
    mesh(s, new THREE.CylinderGeometry(.015, .02, h, 4), st, 0, h / 2, 0, { cast: false }); if (r() < .6) mesh(s, new THREE.CylinderGeometry(.04, .04, .22, 6), hd, 0, h - .05, 0, { cast: false }); list.push([s, r() * 6]); }
  return t => list.forEach(([s, p]) => { s.rotation.z = Math.sin(t * 1.3 + p) * .06; s.rotation.x = Math.cos(t * 1.1 + p) * .04; }); }
// ripple rings on the water at o.ripple
function rippler(par) { const g = new THREE.Group(); par.add(g); const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; g.add(m); return m; });
  const drops = particles(par, 60, [-.6, .6, 0, .2, -.6, .6], 0xe8f4ff, .09, 2190, {}); const dropP = par.children[par.children.length - 1]; dropP.visible = false;
  return (T, sh, lt) => { const o = sh && sh.o || {}; g.visible = !!o.ripple; dropP.visible = false; if (!o.ripple) return; g.position.set(o.ripple[0], WY + .02, o.ripple[1]);
    rings.forEach((m, i) => { const ph = (lt * .6 + i / 3) % 1; m.scale.setScalar(.2 + ph * 1.6); m.material.opacity = (1 - ph) * .7; });
    if (o.splash != null) { const k = lt - o.splash; if (k > 0 && k < 1.2) { dropP.visible = true; dropP.position.set(o.ripple[0], WY + k * 2.2 - k * k * 2.4, o.ripple[1]); dropP.scale.setScalar(.4 + k * 1.8); } } }; }

// ===== sushiBar: a little wooden counter, noren and menu tags on the back wall, warm lamps, steam
const menuTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a22'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
  const items = ['かっぱ巻', 'まぐろ', 'さけ', 'たまご', 'えび']; x.fillStyle = '#2a1e1a'; x.font = 'bold 44px serif'; x.textAlign = 'center';
  items.forEach((s, i) => { const cx = 50 + i * 103; x.save(); x.translate(cx, 30); for (let k = 0; k < s.length; k++) x.fillText(s[k], 0, 40 + k * 46); x.restore(); x.strokeStyle = 'rgba(90,58,34,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 50, 16); x.lineTo(cx + 50, h - 16); x.stroke(); });
  x.fillStyle = '#c8302e'; x.beginPath(); x.arc(50, 22, 10, 0, 7); x.fill(); }, null);
const norenTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#1e3a6a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ecde'; x.font = 'bold 120px serif'; x.textAlign = 'center'; x.fillText('寿司', w / 2, h * .62);
  x.strokeStyle = '#0e1e3a'; x.lineWidth = 6; [w / 3, 2 * w / 3].forEach(cx => { x.beginPath(); x.moveTo(cx, h * .1); x.lineTo(cx, h); x.stroke(); }); }, null);
function sushiSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a2418, 14, 40); scene.background = new THREE.Color(0x2a1a12);
  lights(scene, { sky: 0xffe0b8, ground: 0x4a3020, hemi: 1.2, sunCol: 0xffd8a0, sun: 1.6, sunP: [3, 8, 6], box: 14, fill: [0xff9a50, .6, [-4, 3, 4]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: planks('#6a4a30', 6, [8, 8], 2101) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const wall = M(0xffffff, { map: woodGrain('#8a6a48', [4, 2], 2102) }); mesh(scene, new THREE.BoxGeometry(16, 6, .3), wall, 0, 3, -3.2, { ink: true });
  mesh(scene, new THREE.PlaneGeometry(4.2, 2.1), M(0xffffff, { map: menuTex() }), -1.6, 3.6, -3.03, { cast: false, ink: true }); mesh(scene, new THREE.PlaneGeometry(3, 1.5), M(0xffffff, { map: norenTex(), side: THREE.DoubleSide }), 2.4, 3.7, -3.0, { cast: false });
  // the counter: a long pale-wood top on a dark base, a glass fish case, plates
  mesh(scene, new THREE.BoxGeometry(9, 1.0, 1.0), M(0xffffff, { map: woodGrain('#4a3020', [3, 1], 2103) }), 0, .5, -1.2, { ink: true }); mesh(scene, new THREE.BoxGeometry(9.2, .1, 1.3), M(0xffffff, { map: woodGrain('#e8cfa0', [4, 1], 2104) }), 0, 1.05, -1.1, { ink: true });
  const glass = new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: .25 }); mesh(scene, new THREE.BoxGeometry(4, .5, .5), glass, -1.8, 1.35, -1.35, { cast: false, ink: true });
  [[-3, 0xf27a5a], [-2.2, 0xfbe8d0], [-1.4, 0xd83a3a], [-.6, 0xf2c84a]].forEach(([x, c]) => mesh(scene, new THREE.BoxGeometry(.5, .14, .3), M(c), x, 1.2, -1.35, { ink: true }));
  lanternString(scene, [-5, 4.6, -2.2], [5, 4.6, -2.2], { n: 6, droop: .2, col: '#f2c87a' }); lightPool(scene, 0, 0, 3.2, 'rgba(255,190,110,1)', .25);
  const steam = particles(scene, 40, [1.5, 3.5, 1.2, 3, -1.6, -1], 0xffffff, .3, 2105, { fall: -.4, dx: .2, op: .35 });
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0e0, rim: 'rgba(255,200,140,.6)', rimDir: 1, update(T) { steam(T); } };
}
// ===== riverDusk / village: the river runs along x, banks rise either side; the near bank is where people stand (z > 2.4)
function riverBase(scene, o) { const wt = water(o.water, [24, 3], 2110); mesh(scene, new THREE.PlaneGeometry(200, 6.4), new THREE.MeshBasicMaterial({ map: wt, color: o.waterTint || 0xffffff }), 0, WY, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(200, 6.4), new THREE.MeshBasicMaterial({ color: 0x0a1a14 }), 0, WY - 1.2, 0, { rx: -Math.PI / 2, cast: false });
  [-1, 1].forEach(sd => { mesh(scene, new THREE.PlaneGeometry(200, 97), M(0xffffff, { map: ground(o.ground, { pebbles: 400, scribbles: 60, patches: 30 }, [16, 8], 2111 + sd) }), 0, 0, sd * 51.7, { rx: -Math.PI / 2, cast: false });
    mesh(scene, new THREE.BoxGeometry(200, .5, .7), M(0xffffff, { map: stones(o.stone, 3, [40, 1], 2113 + sd) }), 0, -.22, sd * 3.25, { rx: sd * .7, cast: false, ink: 1.003 }); });
  rocks(scene, 8, [-20, -4.5, -3.4, 3.4], 2115, 0x6a6a64); rocks(scene, 8, [4.5, 20, -3.4, 3.4], 2118, 0x6a6a64); grass(scene, 260, [-30, 30, -12, -3.6], 2116, o.grass, .5); grass(scene, 160, [-30, 30, 3.6, 12], 2117, o.grass, .5); return wt; }
function plankBridge(par, x, z, len) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const wd = M(0xffffff, { map: woodGrain('#7a5a3a', [3, 1], 2120) });
  mesh(g, new THREE.BoxGeometry(1.4, .12, len), wd, 0, .25, 0, { ink: true }); [-1, 1].forEach(sd => [-len / 2 + .3, 0, len / 2 - .3].forEach(zz => mesh(g, new THREE.CylinderGeometry(.06, .06, 1.6, 6), wd, sd * .6, -.4, zz, { ink: true }))); return g; }
function riverDuskSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a4a5a, 22, 90);
  skyDome(scene, [[0, '#1a2448'], [.45, '#3a4a7a'], [.75, '#c8786a'], [1, '#f2a870']], { p: [-30, 6, -90], s: 50, col: 'rgba(255,170,120,1)' });
  lights(scene, { sky: 0xffc8a8, ground: 0x2a3a3a, hemi: 1.2, sunCol: 0xffa070, sun: 1.8, sunP: [-30, 8, -40], box: 30, fill: [0x80a0ff, .45, [6, 6, 14]] });
  const wt = riverBase(scene, { water: '#5a8aa8', waterTint: 0xc8d0f0, ground: '#7a7a4a', stone: '#6a6a60', grass: [0x4a6a3a, 0x5a7a40, 0x3e5a30] }); plankBridge(scene, 3.2, 0, 6.4);
  const rd = reeds(scene, 70, [-9, 9, -3.1, -2.2], 2121), rd2 = reeds(scene, 40, [-9, -3.5, 2.2, 3.0], 2122);
  const wl = [willow(scene, -4.5, -4.2, 1.2, 2123), willow(scene, 6.5, 4.6, 1.0, 2124)];
  [[-10, -9], [-2, -12], [8, -10]].forEach(([x, z], i) => hut(scene, x, z, { s: .9 + i * .1, seed: 2125 + i }));
  for (let i = 0; i < 8; i++) { const r = rnd(2130 + i); pine(scene, -26 + i * 7.5, -24 - r() * 8, 1.4 + r() * .5, 2140 + i); }
  clouds(scene, [[-50, 40, -150, 50], [40, 50, -160, 60]], '#f2b8a0', '#7a6a9a');
  const flies = particles(scene, 70, [-6, 6, .2, 2.4, -3, 4], 0xfff0a0, .1, 2131, { hover: true, add: true, twinkle: true }); const ms = mist(scene, [[-6, .2, 0, 12], [6, .3, -1, 12]], 'rgba(200,210,240,1)', .18);
  const rp = rippler(scene); scene.userData.occ = occReset();
  return { scene, tint: 0xfff0ea, rim: 'rgba(255,180,130,.6)', rimDir: -1, update(T, sh, lt) { wt.offset.set(T * .05, 0); rd(T); rd2(T); wl.forEach(u => u(T)); flies(T); ms(T); rp(T, sh, lt); } };
}
// ===== underwater: murky green water, light shafts from the surface, bubbles, weeds, a stony bed
function underwaterSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1e4a3a, 3, 26); scene.background = new THREE.Color(0x163a2e);
  lights(scene, { sky: 0x9ae0c0, ground: 0x0a2018, hemi: 1.3, sunCol: 0xc8ffe0, sun: 1.4, sunP: [2, 20, 2], box: 20, fill: [0x4aa080, .5, [0, 2, 8]] });
  mesh(scene, new THREE.PlaneGeometry(80, 80), M(0xffffff, { map: stones('#4a5a44', 4, [10, 10], 2150) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const surf = mesh(scene, new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: 0x8ad8b0, transparent: true, opacity: .35, side: THREE.DoubleSide, map: water('#8ad8b0', [8, 8], 2151) }), 0, 6, 0, { rx: Math.PI / 2, cast: false });
  rocks(scene, 30, [-8, 8, -12, 3], 2152, 0x3a4a3a); kelpForest(scene, 40, [-8, 8, -10, 1], 2153, 2.4);
  godRays(scene, [0, 8, -2], [0, -2, 0], 9, 0xc8ffe0, .1, 2154);
  const bub = particles(scene, 120, [-4, 4, 0, 6, -4, 4], 0xe8fff4, .12, 2155, { fall: -1.2, dx: .2, op: .8 });
  scene.userData.occ = occReset(); return { scene, tint: 0xd8ffe8, rim: 'rgba(170,255,210,.5)', rimDir: 1, update(T) { bub(T); surf.material.map.offset.set(T * .03, T * .02); } };
}
// ===== village: the riverside farm in afternoon sun; a cucumber trellis of bamboo poles, vines and hanging cucumbers
function trellis(par, x, z, len, seed) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const r = rnd(seed), pole = M(0xc8b070), leaf = M(0x4a8a3a), cu = M(0x3a7a2a);
  for (let i = 0; i <= len; i++) { [-.3, .3].forEach(dz => mesh(g, new THREE.CylinderGeometry(.03, .03, 1.9, 5), pole, i - len / 2, .95, dz, { rz: dz * .3, ink: true })); }
  mesh(g, new THREE.CylinderGeometry(.025, .025, len, 5), pole, 0, 1.75, 0, { rz: Math.PI / 2, ink: true });
  for (let k = 0; k < len * 9; k++) { const lx = -len / 2 + r() * len, ly = .3 + r() * 1.4; mesh(g, new THREE.SphereGeometry(.13 + r() * .06, 6, 4), leaf, lx, ly, (r() - .5) * .5, { s: [1, .7, .4], ink: true }); }
  for (let k = 0; k < len * 4; k++) mesh(g, new THREE.CylinderGeometry(.035, .03, .32, 6), cu, -len / 2 + r() * len, .5 + r() * 1.0, (r() - .5) * .6, { ink: true });
  return g; }
function villageSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf0dcb0, 30, 110);
  skyDome(scene, [[0, '#3a80d0'], [.5, '#8ac0ea'], [.85, '#f6e0b0'], [1, '#fff0d0']], { p: [-30, 24, -80], s: 50, col: 'rgba(255,236,190,1)', disc: 4, discCol: 0xfff4d8 });
  lights(scene, { sky: 0xfff0d0, ground: 0x6a7a5a, hemi: 1.3, sunCol: 0xffe0b0, sun: 2.3, sunP: [-18, 18, 10], box: 30, fill: [0xb0c8ff, .45, [10, 6, 16]] });
  const wt = riverBase(scene, { water: '#4a9ac8', ground: '#a8a06a', stone: '#8a8478', grass: [0x6a9a4a, 0x7aaa54, 0x5a8a40] });
  [[-7, 9], [5.5, 9.5]].forEach(([x, z], i) => hut(scene, x, z, { s: 1.1, seed: 2160 + i })); trellis(scene, -4.6, 5.0, 3, 2162); trellis(scene, -4.6, 6.4, 3, 2163);
  [[-8, -8], [0, -10], [9, -9]].forEach(([x, z], i) => hut(scene, x, z, { s: .9, seed: 2164 + i })); const wl = [willow(scene, 8, 3.4, 1.0, 2167)];
  for (let i = 0; i < 8; i++) { const r = rnd(2170 + i); pine(scene, -26 + i * 7.5, -22 - r() * 8, 1.4 + r() * .5, 2180 + i); }
  clouds(scene, [[-50, 40, -150, 50], [40, 50, -160, 60]], '#ffffff', '#c8dcf4'); const rd = reeds(scene, 40, [-9, 9, -3.1, -2.2], 2168);
  const bf = particles(scene, 30, [-6, 6, .5, 2.5, 2, 8], 0xfff8d0, .08, 2169, { hover: true }); const rp = rippler(scene); scene.userData.occ = occReset();
  return { scene, tint: 0xfff6ea, rim: 'rgba(255,226,170,.55)', rimDir: -1, update(T, sh, lt) { wt.offset.set(T * .06, 0); wl.forEach(u => u(T)); rd(T); bf(T); rp(T, sh, lt); } };
}
// ===== riverToday: a modern concrete riverbank at sunset with a railing and a kappa warning sign
const signTex = () => ctex(512, 640, (x, w, h) => { x.fillStyle = '#f2c62a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a1a1a'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28);
  x.fillStyle = '#d8302e'; x.font = 'bold 92px sans-serif'; x.textAlign = 'center'; x.fillText('きけん!', w / 2, 130);
  // a cartoon kappa silhouette pulling at a ripple
  x.fillStyle = '#2a7a3a'; x.beginPath(); x.ellipse(w / 2, 330, 120, 112, 0, 0, 7); x.fill(); x.fillStyle = '#f2f6f0'; x.beginPath(); x.ellipse(w / 2, 232, 74, 22, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1a1a'; x.lineWidth = 8; x.stroke();
  x.fillStyle = '#ffffff'; [[-44, 316], [44, 316]].forEach(([dx, y]) => { x.beginPath(); x.arc(w / 2 + dx, y, 22, 0, 7); x.fill(); }); x.fillStyle = '#1a1a1a'; [[-40, 320], [48, 320]].forEach(([dx, y]) => { x.beginPath(); x.arc(w / 2 + dx, y, 10, 0, 7); x.fill(); });
  x.fillStyle = '#f2a02a'; x.beginPath(); x.moveTo(w / 2 - 34, 370); x.lineTo(w / 2 + 34, 370); x.lineTo(w / 2, 410); x.fill();
  x.strokeStyle = '#2a5aa8'; x.lineWidth = 10; [0, 1].forEach(k => { x.beginPath(); x.ellipse(w / 2, 470, 150 + k * 40, 26 + k * 8, 0, Math.PI, 2 * Math.PI, true); x.stroke(); });
  x.fillStyle = '#1a1a1a'; x.font = 'bold 76px sans-serif'; x.fillText('カッパに注意', w / 2, 590); }, null);
function riverTodaySet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd88a6a, 30, 120);
  skyDome(scene, [[0, '#2a2a6a'], [.45, '#8a4a8a'], [.75, '#f2785a'], [1, '#ffc078']], { p: [26, 8, -90], s: 60, col: 'rgba(255,170,110,1)' });
  lights(scene, { sky: 0xffc8a8, ground: 0x4a3a5a, hemi: 1.2, sunCol: 0xffa060, sun: 2.0, sunP: [26, 8, -40], box: 30, fill: [0x8a90ff, .45, [-8, 6, 14]] });
  const wt = water('#3a5a8a', [24, 3], 2190); mesh(scene, new THREE.PlaneGeometry(200, 6), M(0xffffff, { map: wt }), 0, WY - .4, -1, { rx: -Math.PI / 2, cast: false });
  const conc = M(0xffffff, { map: stones('#a8a4a0', 6, [30, 1], 2191) }); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(200, 1.3, .3), conc, 0, -.25, sd === 1 ? 2.1 : -4.1, { rx: sd * .5, ink: 1.002 }));
  mesh(scene, new THREE.PlaneGeometry(200, 40), M(0xffffff, { map: ground('#8a8680', { pebbles: 200, scribbles: 20 }, [20, 4], 2192) }), 0, 0, 22, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(200, 60), M(0xffffff, { map: ground('#7a8a5a', { pebbles: 200, scribbles: 40 }, [20, 6], 2193) }), 0, 0, -34.2, { rx: -Math.PI / 2, cast: false });
  const rail = M(0x6a8aa0); for (let x = -20; x <= 20; x += 1.6) mesh(scene, new THREE.CylinderGeometry(.03, .03, 1, 6), rail, x, .5, 2.3, { ink: true }); [.95, .55].forEach(y => mesh(scene, new THREE.CylinderGeometry(.025, .025, 40, 6), rail, 0, y, 2.3, { rz: Math.PI / 2, ink: true }));
  // the sign on a post by the railing
  const sg = new THREE.Group(); sg.position.set(-1.8, 0, 2.6); scene.add(sg); mesh(sg, new THREE.CylinderGeometry(.05, .05, 2.4, 8), M(0x8a8a8a), 0, 1.2, 0, { ink: true }); mesh(sg, new THREE.BoxGeometry(1.0, 1.25, .04), M(0xffffff, { map: signTex() }), 0, 2.2, .05, { ink: true });
  [[-9, -10], [-2, -11], [6, -10], [13, -11]].forEach(([x, z], i) => modernHouse(scene, x, z, 5, { seed: 2194 + i })); [[-6, 4.5], [6, 4.5]].forEach(([x, z]) => utilityPole(scene, x, z)); wires(scene, [[-6, 6.6, 4.5], [6, 6.6, 4.5], [18, 6.6, 4.5]], .4);
  bicycle(scene, 3.2, 3.2, .4); vending(scene, 8.5, 5.4, Math.PI, 0x2a6ac8); grass(scene, 120, [-30, 30, -8, -5], 2198, [0x5a7a3a, 0x6a8a44], .5);
  clouds(scene, [[-50, 40, -150, 50], [40, 50, -160, 60]], '#ffc8a8', '#9a6a9a'); const ms = mist(scene, [[0, .2, -1, 14]], 'rgba(255,210,190,1)', .12);
  scene.userData.occ = occReset(); return { scene, tint: 0xfff0ea, rim: 'rgba(255,170,110,.6)', rimDir: 1, update(T) { wt.offset.set(T * .05, 0); ms(T); } };
}

export const SETS21 = { sushiBar: sushiSet, riverDusk: riverDuskSet, underwater: underwaterSet, village: villageSet, riverToday: riverTodaySet };
