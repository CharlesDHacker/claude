// AN01 sets and effects: the spinning sphere (visual descriptions only, see docs/ref/an01/cast.md).
// The sphere is a 3D effect any AN01 set can show, driven per shot by o.sphere (shot-local seconds):
//   o.sphere = [{ p: [x, y, z] | keys, r: radius, t0, t1, mode: 'plain' | 'wind' | 'dark' | 'wobbly', grow: seconds, spin: k }]
//   keys for p: {"k": [[t, [x, y, z]], ...]} (linear between keys)
// Training props: o.props = [{ kind: 'water' | 'rubber' | 'balloon', p, r, pop: t, inside: true (balloon holds a sphere) }]
// Stone: o.grind = { p, t0, t1 } (a boulder the sphere drills into: grit flies out, a crater grows)
// Sets: field (training clearing, day), quarry (rock canyon, dusk), roofNight (village roofs, moon, a beast on the horizon),
// beast (red night, a giant fox-like silhouette charging a dark ball), plain (open grassland at sunset for the wind sphere),
// ward (a hospital room), dusk (the clearing at sunset, a memory).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, ctex, grass, glowTex } from './sets3d.js';
import { ground, stones, woodGrain, foliage } from './drawtex.js';

const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
function spr(par, tex, s, op = 1, add = true) { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? ADD : { transparent: true, depthWrite: false }))); m.scale.set(s, s, 1); par.add(m); return m; }
// strand textures: a ball of tangled light lines, brighter in the middle, faded at the rim
const strandTex = (seed, col) => ctex(512, 512, (x, w, h) => { const r = rnd(seed), c = w / 2; x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 170; i++) { const a = r() * Math.PI, rx = 80 + r() * 160, ry = rx * (.25 + r() * .7), ox = (r() - .5) * 60, oy = (r() - .5) * 60, a0 = r() * 6.28, a1 = a0 + .8 + r() * 2.6;
    x.save(); x.translate(c + ox, c + oy); x.rotate(a); x.strokeStyle = i % 9 ? col : 'rgba(255,255,255,.9)'; x.globalAlpha = .25 + r() * .5; x.lineWidth = 1.5 + r() * 4; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, a0, a1); x.stroke(); x.restore(); }
  x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(c, c, c * .55, c, c, c * .98); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, null);
// the wind sphere: a flat ring of wind with four long curved blades
const bladeTex = () => ctex(1024, 1024, (x, w) => { const c = w / 2; x.translate(c, c); for (let k = 0; k < 4; k++) { x.save(); x.rotate(k * Math.PI / 2);
    const g = x.createLinearGradient(0, -60, 0, -470); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(200,230,255,0)'); x.fillStyle = g;
    x.beginPath(); x.moveTo(-40, -60); x.quadraticCurveTo(-30, -300, 160, -470); x.quadraticCurveTo(40, -280, 50, -60); x.closePath(); x.fill(); x.restore(); }
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.stroke(); x.lineWidth = 5; x.strokeStyle = 'rgba(210,240,255,.6)'; x.beginPath(); x.arc(0, 0, 215, 0, 7); x.stroke(); }, null);
const keyed = (v, lt) => { if (!v || !v.k) return v; const K = v.k; if (lt <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (lt < K[i + 1][0]) { const u = (lt - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1].map((a, j) => a + (K[i + 1][1][j] - a) * u); } return K[K.length - 1][1]; };

function makeSphere(scene, idx) { const g = new THREE.Group(); scene.add(g); g.visible = false;
  const pal = { plain: ['rgba(30,90,210,1)', 'rgba(120,190,255,.9)', 0x9ad8ff], dark: ['rgba(150,60,220,1)', 'rgba(90,20,140,.9)', 0x8a40e0] };
  const L = {}; Object.entries(pal).forEach(([k, [c1, c2]]) => { L[k] = [strandTex(31 + idx * 7, c1), strandTex(47 + idx * 7, c2), strandTex(63 + idx * 7, k === 'dark' ? 'rgba(220,180,255,.7)' : 'rgba(190,230,255,.7)')]; });
  const bodyT = (c0, c1, c2) => ctex(256, 256, (x, w) => { const c = w / 2, gr = x.createRadialGradient(c * .8, c * .75, 4, c, c, c * .97); gr.addColorStop(0, c0); gr.addColorStop(.6, c1); gr.addColorStop(.97, c2); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); }, null);
  const BODY = { plain: bodyT('rgba(150,225,255,1)', 'rgba(60,140,240,1)', 'rgba(25,70,190,1)'), dark: bodyT('rgba(200,150,255,.95)', 'rgba(90,30,150,.92)', 'rgba(30,8,60,.9)') };
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0x6aaef0, fog: false })); body.renderOrder = 5; g.add(body);
  const bodyHi = spr(g, BODY.plain, 1, .35, true);
  const halo = spr(g, glowTex('rgba(60,140,255,1)'), 3.2, .28), s1 = spr(g, L.plain[0], 2.1, .9, false), s2 = spr(g, L.plain[1], 1.9, .45), s3 = spr(g, L.plain[2], 1.6, .3), core = spr(g, glowTex('rgba(150,240,255,1)'), .9, .6);
  // 3D strands for parallax: thin tubes on random great circles
  const r = rnd(80 + idx), arcs = new THREE.Group(); g.add(arcs); const amat = new THREE.MeshBasicMaterial(Object.assign({ color: 0x7ab8ff, opacity: .45 }, ADD));
  for (let i = 0; i < 26; i++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), a0 = r() * 6.28, n = 14, pts = [];
    for (let k = 0; k <= n; k++) { const a = a0 + k / n * (1.2 + r() * 1.8), rr = .42 + r() * .04; pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0).applyQuaternion(q)); }
    arcs.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, .006, 4), amat)); }
  const blades = spr(g, bladeTex(), 5.2, 0), ring = spr(g, glowTex('rgba(220,240,255,1)'), 6, 0);
  const light = new THREE.PointLight(0x8ad0ff, 0, 7, 1.6); g.add(light);
  [halo, s1, s2, s3, core, bodyHi].forEach(m => { m.renderOrder = 6; m.material.depthTest = false; }); arcs.children.forEach(m => { m.renderOrder = 6; m.material.depthTest = false; });
  return { g, update(cfg, lt, T) { if (!cfg || lt < (cfg.t0 ?? 0) || lt > (cfg.t1 ?? 99)) { g.visible = false; light.intensity = 0; return; } g.visible = true;
    const p = keyed(cfg.p, lt), mode = cfg.mode || 'plain', P = mode === 'dark' ? L.dark : L.plain, grow = cfg.grow ? Math.min(1, (lt - (cfg.t0 ?? 0)) / cfg.grow) : 1, e = 1 - Math.pow(1 - grow, 3);
    const wob = mode === 'wobbly' ? 1 + .12 * Math.sin(T * 23) * Math.sin(T * 7) : 1, R = (cfg.r || .25) * e * wob, sp = cfg.spin || 1;
    g.position.set(p[0], p[1], p[2]); [s1, s2, s3].forEach((s, i) => { s.material.map = P[i]; }); body.material.color.set(mode === 'dark' ? 0x4a1878 : 0x6aaef0); body.scale.setScalar(R * .98); bodyHi.material.map = mode === 'dark' ? BODY.dark : BODY.plain; bodyHi.scale.setScalar(R * 1.6);
    s1.scale.setScalar(R * 4.2); s2.scale.setScalar(R * 3.8 * (1 + .04 * Math.sin(T * 31))); s3.scale.setScalar(R * 3.3); core.scale.setScalar(R * (1.25 + .15 * Math.sin(T * 41)));
    halo.scale.setScalar(R * 6); halo.material.color.set(mode === 'dark' ? 0x9a50ff : 0x9ad8ff); core.material.color.set(mode === 'dark' ? 0xd0a0ff : 0xffffff);
    s1.material.rotation = T * 9 * sp; s2.material.rotation = -T * 13 * sp; s3.material.rotation = T * 21 * sp; arcs.scale.setScalar(R * 2.1); arcs.rotation.set(T * 7 * sp, T * 11 * sp, T * 5 * sp);
    const wind = mode === 'wind'; blades.material.opacity = wind ? .95 : 0; ring.material.opacity = wind ? .35 : 0; blades.scale.setScalar(R * 13); ring.scale.setScalar(R * 12); blades.material.rotation = -T * 26;
    light.intensity = (mode === 'dark' ? 5 : 6) * e; light.color.set(mode === 'dark' ? 0xa050ff : 0x8ad0ff); } };
}
// training props: water balloon (wobbles, bursts into a splash), rubber ball (bulges, pops), plain balloon (bulges but holds)
function makeProps(scene) { const pool = [], splashT = glowTex('rgba(150,200,255,1)');
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); scene.add(g); g.visible = false;
    const sc = new THREE.Group(); g.add(sc);      // body, knot and their ink shells scale together
    const body = mesh(sc, new THREE.SphereGeometry(1, 28, 20), new THREE.MeshToonMaterial({ color: 0x4a9ae8, transparent: true, opacity: .85 }), 0, 0, 0, { ink: true });
    const knot = mesh(sc, new THREE.ConeGeometry(.12, .22, 10), new THREE.MeshToonMaterial({ color: 0x4a9ae8 }), 0, -1.08, 0, { rx: Math.PI, ink: true });
    const drops = []; for (let k = 0; k < 18; k++) drops.push(spr(g, splashT, .2, 0, true)); pool.push({ g, sc, body, knot, drops }); }
  return (list, lt, T) => pool.forEach((o, i) => { const c = (list || [])[i]; if (!c) { o.g.visible = false; return; } o.g.visible = true; const p = keyed(c.p, lt), r = c.r || .14; o.g.position.set(p[0], p[1], p[2]);
    const col = c.kind === 'rubber' ? 0xe8402e : c.kind === 'balloon' ? 0xf4a6c4 : 0x4a9ae8; o.body.material.color.set(col); o.knot.material.color.set(col); o.body.material.opacity = c.kind === 'rubber' ? 1 : c.kind === 'balloon' ? .45 : .85;
    const pop = c.pop ?? 99, x = lt - pop, chaos = c.kind === 'balloon' ? .06 : Math.min(.35, Math.max(0, (lt - (c.t0 || 0)) * .12));
    const bx = 1 + chaos * Math.sin(T * 37 + i) + chaos * .6 * Math.sin(T * 53), by = 1 + chaos * Math.sin(T * 29 + 1), bz = 1 + chaos * Math.sin(T * 41 + 2);
    if (x < 0) { o.sc.visible = true; o.sc.scale.set(r * bx, r * by, r * bz); o.drops.forEach(d => d.material.opacity = 0); }
    else { o.sc.visible = false; o.drops.forEach((d, k) => { const a = k / 18 * 6.28, v = .6 + (k % 3) * .3, tt = Math.min(x, .8); d.position.set(Math.cos(a) * v * tt * 1.6, Math.sin(a) * v * tt * 1.4 - 2 * tt * tt, Math.sin(a * 2) * .3 * tt); d.material.opacity = Math.max(0, .9 - x * 1.3); d.material.color.set(c.kind === 'rubber' ? 0xff8a6a : 0x9ad0ff); }); } });
}
// a boulder the sphere drills into: grit sprays out of the contact point and a dark crater spreads
function makeGrind(scene) { const g = new THREE.Group(); scene.add(g); g.visible = false; const rock = mesh(g, new THREE.DodecahedronGeometry(1.1, 0), M(0x9a8878), 0, 1.0, 0, { s: [1.2, 1, .8], ink: true });
  const crater = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: .85 })); g.add(crater);
  const grit = []; const gt = glowTex('rgba(210,190,160,1)'); for (let k = 0; k < 40; k++) grit.push(spr(g, gt, .08, 0, false));
  return (cfg, lt) => { if (!cfg) { g.visible = false; return; } g.visible = true; g.position.set(...cfg.p); const u = Math.max(0, Math.min(1, (lt - cfg.t0) / ((cfg.t1 ?? cfg.t0 + 1.2) - cfg.t0)));
    crater.position.set(0, 1.0, .9); crater.scale.setScalar(.2 + u * 1.2); crater.material.opacity = lt > cfg.t0 ? .85 : 0;
    grit.forEach((s, k) => { const ph = (lt * 2.2 + k / 40) % 1, a = k * 2.4; s.position.set(Math.cos(a) * ph * 1.4, 1.0 + Math.sin(a) * ph * 1.0 - ph * ph * .8, .9 + ph * 1.2); s.material.opacity = lt > cfg.t0 && lt < (cfg.t1 ?? 99) ? (1 - ph) * .9 : 0; s.scale.setScalar(.05 + (k % 4) * .025); }); };
}
function effects(scene) { const sph = [makeSphere(scene, 0), makeSphere(scene, 1)], props = makeProps(scene), grind = makeGrind(scene);
  return (T, sh, lt) => { const o = (sh && sh.o) || {}, L = Array.isArray(o.sphere) ? o.sphere : o.sphere ? [o.sphere] : []; sph.forEach((s, i) => s.update(L[i], lt, T)); props(o.props, lt, T); grind(o.grind, lt); }; }

const leaf = c => ctex(64, 64, (x) => { x.fillStyle = c; x.beginPath(); x.ellipse(32, 32, 26, 11, .6, 0, 7); x.fill(); x.strokeStyle = 'rgba(30,60,20,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(12, 46); x.lineTo(52, 18); x.stroke(); }, null);
function trees(scene, n, seed, area, cols) { const r = rnd(seed), lf = cols.map((c, i) => M(0xffffff, { map: foliage(c, seed + i) })), bark = M(0xffffff, { map: woodGrain('#5a3e2a', [1, 2], seed + 9) });
  for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]), h = 4 + r() * 3; const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    mesh(g, new THREE.CylinderGeometry(.18, .32, h, 8), bark, 0, h / 2, 0, { ink: true }); [[0, h + .4, 1.9], [-.9, h - .4, 1.4], [.9, h - .2, 1.5], [0, h - 1.2, 1.6]].forEach(([fx, fy, fs], k) => mesh(g, new THREE.IcosahedronGeometry(fs, 1), lf[(i + k) % lf.length], fx, fy, (k - 1.5) * .3, { s: [1, .8, 1], ink: true })); } }
function posts(scene, list) { const wd = M(0xffffff, { map: woodGrain('#8a6440', [1, 2], 512) }); list.forEach(([x, z, h]) => { mesh(scene, new THREE.CylinderGeometry(.22, .24, h, 10), wd, x, h / 2, z, { ink: true }); mesh(scene, new THREE.TorusGeometry(.25, .04, 6, 16), M(0x3a2a1e), x, h * .7, z, { rx: Math.PI / 2 }); }); }

// ===== field: the training clearing. Key: bright green, warm sun, blue sky; landmark: three wooden posts; air: falling leaves.
function fieldSet(dusk) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(dusk ? 0xf0a070 : 0xcfe6f6, 30, 120);
  skyDome(scene, dusk ? [[0, '#3a3a8a'], [.45, '#d86a5a'], [.8, '#f6b25a'], [1, '#ffd890']] : [[0, '#2a7ad8'], [.5, '#7ac0ee'], [.85, '#d8eef8'], [1, '#eef8ff']], { p: dusk ? [20, 8, -80] : [-30, 30, -80], s: 50, col: dusk ? 'rgba(255,170,90,1)' : 'rgba(255,240,200,1)', disc: 4, discCol: dusk ? 0xffc080 : 0xfff8e0 });
  lights(scene, dusk ? { sky: 0xffc8a0, ground: 0x5a4a6a, hemi: 1.2, sunCol: 0xffa060, sun: 2.4, sunP: [20, 10, -30], box: 30, fill: [0x8a70d8, .5, [0, 6, 20]] }
                     : { sky: 0xeaf6ff, ground: 0x6a8a5a, hemi: 1.3, sunCol: 0xfff0d0, sun: 2.5, sunP: [-20, 26, -20], box: 30, fill: [0xb0d0ff, .45, [10, 8, 20]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground(dusk ? '#7a8a4a' : '#7aa84a', { pebbles: 400, scribbles: 60 }, [20, 20], 520) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  grass(scene, 900, [-12, 12, -14, 8], 521, dusk ? [0x6a7a3a, 0x7a8a44, 0x5a6a32] : [0x5a9a3a, 0x6aaa44, 0x4a8a32], .4);
  posts(scene, [[-2.4, -4, 1.6], [0, -4.6, 1.8], [2.4, -4, 1.6]]); trees(scene, 22, 530, [-20, 20, -30, -9], ['#3a8a3a', '#2f7a34', '#4a9a44']);
  rocks(scene, 14, [-10, 10, -12, -4], 531, 0x8a8a80);
  clouds(scene, [[-40, 34, -110, 60], [40, 40, -120, 70]], dusk ? '#ffb88a' : '#ffffff', dusk ? '#c86a6a' : '#c8dcf4'); godRays(scene, dusk ? [20, 8, -30] : [-20, 26, -20], [0, 0, 4], 10, dusk ? 0xffb070 : 0xfff0c0, .07, 532);
  const lv = particles(scene, 140, [-7, 7, 0, 7, -10, 8], 0xffffff, .16, 533, { map: leaf(dusk ? '#d88a3a' : '#6aaa3a'), fall: .5, dx: .8, wind: .2 }), fx = effects(scene);
  scene.userData.occ = occReset();
  return { scene, tint: dusk ? 0xffe8d8 : 0xffffff, rim: dusk ? 'rgba(255,170,110,.7)' : 'rgba(255,240,200,.6)', rimDir: -1, update(T, sh, lt) { lv(T); fx(T, sh, lt); } };
}
// ===== quarry: a rock canyon at dusk. Key: warm stone, violet shadow; landmark: tall cliff walls; air: dust.
function quarrySet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8a080, 24, 100);
  skyDome(scene, [[0, '#3a4a8a'], [.5, '#c87a6a'], [.85, '#f2b27a'], [1, '#ffd8a0']], null);
  lights(scene, { sky: 0xffd0b0, ground: 0x5a4a5a, hemi: 1.2, sunCol: 0xffb070, sun: 2.4, sunP: [16, 14, -10], box: 30, fill: [0x7a70d8, .5, [0, 6, 18]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#b08a6a', { pebbles: 900, scribbles: 50 }, [20, 20], 540) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const st = M(0xffffff, { map: stones('#a88a70', 3, [2, 2], 541) }), r = rnd(542);
  for (let i = 0; i < 40; i++) { const sd = i % 2 ? 1 : -1, z = -30 + (i >> 1) * 2.6; mesh(scene, new THREE.DodecahedronGeometry(2.4 + r() * 2, 0), st, sd * (6 + r() * 3), 1.5 + r() * 5, z, { ry: r() * 3, ink: true }); }
  rocks(scene, 30, [-5, 5, -20, 4], 543, 0x9a8a78);
  const dust = particles(scene, 200, [-6, 6, 0, 5, -14, 8], 0xf0d0b0, .08, 544, { fall: .1, dx: .5, wind: .4 }), fx = effects(scene);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff0e4, rim: 'rgba(255,190,130,.7)', rimDir: 1, update(T, sh, lt) { dust(T); fx(T, sh, lt); } };
}
// ===== roofNight: village rooftops under a full moon; the giant beast's silhouette rages on the horizon, fires glow.
const beastTex = () => ctex(1024, 640, (x, w, h) => { x.fillStyle = '#0c0608';
  x.beginPath(); x.moveTo(250, 640); x.quadraticCurveTo(230, 380, 380, 300); x.quadraticCurveTo(420, 180, 520, 170); x.lineTo(560, 70); x.lineTo(600, 165); x.lineTo(650, 90); x.lineTo(670, 190);
  x.quadraticCurveTo(760, 230, 740, 330); x.quadraticCurveTo(820, 420, 800, 640); x.closePath(); x.fill();
  for (let k = 0; k < 9; k++) { const a = -2.6 + k * .32; x.beginPath(); x.moveTo(330, 420); x.quadraticCurveTo(330 + Math.cos(a) * 260, 420 + Math.sin(a) * 260, 330 + Math.cos(a - .3) * 380, 420 + Math.sin(a - .3) * 330); x.lineWidth = 46 - k * 2; x.strokeStyle = '#0c0608'; x.lineCap = 'round'; x.stroke(); }
  [[585, 245], [660, 250]].forEach(([ex, ey]) => { const g = x.createRadialGradient(ex, ey, 2, ex, ey, 26); g.addColorStop(0, '#fff0c0'); g.addColorStop(.4, '#ff5a2a'); g.addColorStop(1, 'rgba(255,40,20,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(ex, ey, 26, 14, 0, 0, 7); x.fill(); }); }, null);
function roofSet(red) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(red ? 0x3a0c10 : 0x141a34, 20, 110);
  skyDome(scene, red ? [[0, '#080206'], [.5, '#3a0a14'], [.8, '#9a2a1a'], [1, '#e86a2a']] : [[0, '#04060e'], [.55, '#101838'], [.85, '#2a2a5a'], [1, '#6a4a6a']], null);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,250,230,1)'), fog: false, depthWrite: false, transparent: true })); moon.position.set(14, 26, -90); moon.scale.setScalar(36); scene.add(moon);
  lights(scene, red ? { sky: 0xff7a5a, ground: 0x1a0608, hemi: 1.0, sunCol: 0xff8a50, sun: 1.6, sunP: [0, 12, -40], box: 30, fill: [0x6a3aa8, .5, [0, 4, 12]] }
                    : { sky: 0x8aa0f0, ground: 0x141830, hemi: 1.2, sunCol: 0xc8d8ff, sun: 1.8, sunP: [14, 26, -40], box: 30, fill: [0xff9050, .5, [0, 3, 8]] });
  const tile = M(0x3a3448), wall = M(0xe8dcc8), r = rnd(550);
  for (let i = 0; i < 46; i++) { const x = (r() - .5) * 60, z = -6 - r() * 50, w = 3 + r() * 4, h = 2 + r() * 4; mesh(scene, new THREE.BoxGeometry(w, h, w), wall, x, h / 2 - 1, z, { ink: true }); mesh(scene, new THREE.ConeGeometry(w * .8, 1.4, 4), tile, x, h - .3, z, { ry: Math.PI / 4, ink: true }); }
  mesh(scene, new THREE.BoxGeometry(14, .4, 8), tile, 0, -.2, 1, { ink: true });
  const bst = new THREE.Sprite(new THREE.SpriteMaterial({ map: beastTex(), fog: false, depthWrite: false, transparent: true, opacity: red ? 1 : .9 })); bst.position.set(-6, 12, -70); bst.scale.set(64, 40, 1); scene.add(bst);
  const fires = particles(scene, 300, [-30, 30, 0, 6, -60, -10], 0xff7a3a, .25, 551, { fall: -.8, dx: .3, wind: .3 }), ms = mist(scene, [[-10, 1, -30, 20], [12, 1, -40, 20]], red ? 'rgba(200,60,40,1)' : 'rgba(80,90,150,1)', .25), fx = effects(scene);
  scene.userData.occ = occReset();
  return { scene, tint: red ? 0xffc8b8 : 0xc8d4ff, rim: red ? 'rgba(255,120,80,.8)' : 'rgba(170,190,255,.7)', rimDir: 1, update(T, sh, lt) { fires(T); ms(T); fx(T, sh, lt); bst.position.y = 12 + Math.sin(T * 1.3) * .6; } };
}
// ===== plain: open grassland at sunset for the wind sphere's blast. ward: a bright hospital room.
function wardSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe8eef2); scene.fog = new THREE.Fog(0xe8eef2, 14, 40);
  lights(scene, { sky: 0xffffff, ground: 0x8a9aaa, hemi: 1.4, sunCol: 0xfff4e0, sun: 1.8, sunP: [-6, 8, 4], box: 20, fill: [0xd0e0ff, .5, [4, 4, 8]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: ground('#d8d0c4', { pebbles: 0, scribbles: 10 }, [8, 8], 560) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(14, 6, .2), M(0xf2f2ee), 0, 3, -4, { ink: true }); mesh(scene, new THREE.BoxGeometry(3.2, 2, .1), M(0x9ad0f0), 2.2, 3.2, -3.85, { ink: true });
  mesh(scene, new THREE.BoxGeometry(2.2, .5, 1.1), M(0xf8f8f8), -1.2, .55, -2.6, { ink: true }); mesh(scene, new THREE.BoxGeometry(2.2, .3, 1.1), M(0x8ab8e0), -1.2, .9, -2.6, { ink: true });
  const fx = effects(scene); scene.userData.occ = occReset();
  return { scene, tint: 0xffffff, rim: 'rgba(255,255,255,.5)', rimDir: -1, update(T, sh, lt) { fx(T, sh, lt); } };
}
function plainSet() { const S = fieldSet(true); return S; }

export const SETSAN01 = { anField: () => fieldSet(false), anDusk: () => fieldSet(true), anQuarry: quarrySet, anRoof: () => roofSet(false), anBeast: () => roofSet(true), anWard: wardSet, anPlain: plainSet };
