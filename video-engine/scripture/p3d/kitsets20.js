// JP20 sets: the moon princess from the bamboo (Tale of the Bamboo Cutter) and Mount Fuji.
// Moods: the grove is gold-green dusk with one shining stalk; the cottage warm afternoon; the palace bright vermilion day;
// the sea violet storm; the palace night is deep blue under an enormous moon with the moon people's cloud coming down; the
// summit is cold night with a fire and a smoke column climbing to the moon; Fuji today is a sunset lake view.
// Per-shot options: o.glow (0..1, the shining stalk), o.cloud = {p: [x, y, z] | {k: [[t, [x, y, z]], ...]}, s} (the moon
// people's cloud), o.fire = 1 (the summit fire burning the letter and the potion; smoke rises).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, ctex, grass, glowTex } from './sets3d.js';
import { ground, stones, woodGrain, foliage, cloud as cloudTex } from './drawtex.js';
import { torii, lanternString, lightPool, nobori, lattice } from './kit.js';
import { shinden, maple, hiwadaTex } from './kit18.js';

const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
const spr = (par, tex, s, op = 1, add = true, sy) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? ADD : { transparent: true, depthWrite: false, fog: false }))); m.scale.set(s, sy || s, 1); par.add(m); return m; };
const keyed = (v, lt) => { if (!v || !v.k) return v; const K = v.k; if (lt <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (lt < K[i + 1][0]) { const u = (lt - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u); return K[i][1].map((a, j) => a + (K[i + 1][1][j] - a) * e); } return K[K.length - 1][1]; };
const moonTex = () => ctex(512, 512, (x, w) => { const c = w / 2, R = c * .5;   // a crisp flat-cartoon moon: a cream disc with soft craters and a clean rim (the haze is a separate faint glow sprite)
  const g = x.createRadialGradient(c - R * .25, c - R * .25, R * .1, c, c, R); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#f6e8c0'); x.fillStyle = g; x.beginPath(); x.arc(c, c, R, 0, 7); x.fill();
  x.fillStyle = 'rgba(214,196,160,.55)'; [[220, 220, 30], [296, 262, 22], [236, 300, 15], [304, 204, 12], [270, 318, 9]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
  x.strokeStyle = 'rgba(190,160,110,.9)'; x.lineWidth = 6; x.beginPath(); x.arc(c, c, R - 3, 0, 7); x.stroke(); }, null);
// bamboo: a green stalk with node rings and a few leaf sprays near the top
const leafTex = () => ctex(256, 128, (x) => { x.fillStyle = '#4a9a3a'; for (let k = 0; k < 7; k++) { x.save(); x.translate(128, 120); x.rotate(-1.3 + k * .42); x.beginPath(); x.ellipse(0, -60, 10, 56, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,50,20,.7)'; x.lineWidth = 3; x.stroke(); x.restore(); } }, null);
function stalk(par, x, z, h, r, mat, ring, lt) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); mesh(g, new THREE.CylinderGeometry(r, r * 1.06, h, 10), mat, 0, h / 2, 0, { ink: true });
  for (let y = .9; y < h; y += 1.1 + (x * 7 % .3)) mesh(g, new THREE.TorusGeometry(r * 1.02, r * .12, 5, 12), ring, 0, y, 0, { rx: Math.PI / 2 });
  for (let k = 0; k < 3; k++) { const s = spr(g, lt, 2.2, 1, false, 1.1); s.position.set((k - 1) * .5, h - .6 - k * 1.4, 0); s.material.rotation = (k - 1) * .6; }
  return g; }
function grove(scene, seed, area, n, glow) { const r = rnd(seed), mat = M(0x6aa84a), ring = M(0x3a6a2a), lt = leafTex();
  for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); if (Math.abs(x) < 1.2 && z > -3.5 && z < 3) continue; stalk(scene, x, z, 8 + r() * 5, .1 + r() * .06, mat, ring, lt); } }

// ===== bamboo: the grove at golden dusk; o.glow lights the shining stalk at (0, 0, -2)
function bambooSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8c08a, 14, 70);
  skyDome(scene, [[0, '#4a7a9a'], [.5, '#b8c88a'], [.85, '#f6d890'], [1, '#ffe8b0']], null);
  lights(scene, { sky: 0xfff0c0, ground: 0x4a6a3a, hemi: 1.2, sunCol: 0xffd080, sun: 2.0, sunP: [-14, 12, -20], box: 24, fill: [0xa0d0a0, .4, [0, 6, 12]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#8a8a4a', { pebbles: 200, scribbles: 50, leaves: 300, leafCols: ['#b8a84a', '#8a9a3a', '#c8b05a'] }, [20, 20], 2001) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  grove(scene, 2002, [-14, 14, -26, 6], 150);
  const gs = stalk(scene, 0, -2, 7, .16, new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), M(0xd8b040), leafTex()); const halo = spr(gs, glowTex('rgba(255,230,140,1)'), 3, 0); halo.position.y = 1.2; const core = spr(gs, glowTex('rgba(255,255,230,1)'), 1, 0); core.position.y = 1.0;
  const gl = new THREE.PointLight(0xffe080, 0, 8, 1.4); gl.position.set(0, 1.2, -1.6); scene.add(gl);
  godRays(scene, [-14, 12, -20], [0, 0, 2], 10, 0xffe0a0, .07, 2003);
  const fl = particles(scene, 120, [-6, 6, .3, 3, -8, 4], 0xfff0a0, .08, 2004, { fall: -.05, dx: .3, wind: .1, twinkle: 1 }), ms = mist(scene, [[-6, .8, -8, 10], [6, .8, -10, 10]], 'rgba(255,240,200,1)', .18);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff6e0, rim: 'rgba(255,220,140,.7)', rimDir: -1, update(T, sh, lt) { fl(T); ms(T); const gv = (sh && sh.o && sh.o.glow) || 0, k = gv * (.85 + .15 * Math.sin(T * 6)); halo.material.opacity = .8 * k; core.material.opacity = k; gl.intensity = 7 * k; gs.children[0].material.color.setRGB(.42 + .58 * gv, .66 + .3 * gv, .29 + .3 * gv); } };
}
// ===== hut: the cutter's cottage in warm afternoon light
function hutSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf0d8b0, 30, 110);
  skyDome(scene, [[0, '#4a8ad8'], [.5, '#9ac8ea'], [.85, '#f6dcb0'], [1, '#ffecc8']], { p: [-30, 24, -80], s: 50, col: 'rgba(255,230,180,1)', disc: 4, discCol: 0xfff4d8 });
  lights(scene, { sky: 0xfff0d0, ground: 0x6a7a5a, hemi: 1.3, sunCol: 0xffd8a0, sun: 2.3, sunP: [-20, 16, -6], box: 26, fill: [0xb0c8ff, .4, [10, 6, 16]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#a8a06a', { pebbles: 500, scribbles: 50 }, [20, 20], 2010) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const h = new THREE.Group(); h.position.set(0, 0, -6); scene.add(h); const wd = M(0xffffff, { map: woodGrain('#8a6a44', [2, 1], 2011) }), straw = M(0xffffff, { map: woodGrain('#c8a85a', [4, 1], 2012) });
  mesh(h, new THREE.BoxGeometry(6, 2.6, 4), wd, 0, 1.3, 0, { ink: true }); mesh(h, new THREE.BoxGeometry(1.2, 1.8, .1), M(0x2a1e16), 0, .9, 2.02);
  const roofG = new THREE.ConeGeometry(4.6, 2.6, 4); roofG.rotateY(Math.PI / 4); mesh(h, roofG, straw, 0, 3.9, 0, { s: [1.05, 1, .8], ink: true });
  for (let i = -6; i <= 6; i++) mesh(scene, new THREE.CylinderGeometry(.06, .06, 1.2, 6), M(0x7aa84a), i * .6, .6, -2.6, { ink: true });
  mesh(scene, new THREE.BoxGeometry(7.4, .06, .06), M(0x5a8a3a), 0, 1.0, -2.6); mesh(scene, new THREE.BoxGeometry(7.4, .06, .06), M(0x5a8a3a), 0, .5, -2.6);
  grove(scene, 2013, [-24, 24, -40, -12], 70); maple(scene, 5, -4, 1.1, 2014, ['#e87a2a', '#f2a83a', '#d8442c', '#c86a2a']);
  const lv = particles(scene, 80, [-6, 6, 0, 6, -8, 6], 0xffffff, .12, 2015, { map: leafTex(), fall: .4, dx: .6, wind: .2 }); scene.userData.occ = occReset();
  return { scene, tint: 0xfff6ea, rim: 'rgba(255,220,160,.6)', rimDir: -1, update(T) { lv(T); } };
}
// ===== court / courtNight: the palace courtyard. Night: an enormous full moon, the moon people's cloud (o.cloud)
function courtSet(night) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x0c1430 : 0xf6dcc0, 30, 140);
  skyDome(scene, night ? [[0, '#02040e'], [.55, '#0a1640'], [.85, '#1a2a66'], [1, '#3a4a8a']] : [[0, '#3a84d8'], [.5, '#86c0ea'], [.85, '#f6dcb0'], [1, '#ffeccc']], null);
  let moon = null; if (night) { moon = spr(scene, moonTex(), 46, 1, false); moon.position.set(0, 22, -80); spr(scene, glowTex('rgba(200,220,255,1)'), 80, .16).position.set(0, 22, -82); }
  lights(scene, night ? { sky: 0x8aa0f0, ground: 0x141830, hemi: 1.25, sunCol: 0xd8e4ff, sun: 1.9, sunP: [0, 22, -60], box: 30, fill: [0xff9a50, .5, [0, 3, 8]] }
                      : { sky: 0xffe8d0, ground: 0x6a6a8a, hemi: 1.3, sunCol: 0xffd0a0, sun: 2.3, sunP: [-20, 18, -10], box: 30, fill: [0xb0c8ff, .45, [10, 8, 20]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground(night ? '#7a7e8a' : '#e8e2d4', { pebbles: 1400, scribbles: 30 }, [20, 20], 2020) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  shinden(scene, 0, -16, { w: 14, d: 8, s: 1.2 }); [-1, 1].forEach(sd => shinden(scene, sd * 15, -8, { w: 8, d: 6, s: 1.0, ry: sd * -Math.PI / 2 }));
  for (let i = 0; i < 8; i++) { const r = rnd(2021 + i); pine(scene, (i % 2 ? 1 : -1) * (9 + r() * 6), -30 + i * 4, 1.4 + r() * .4, 2030 + i); }
  lanternString(scene, [-6, 3.6, -8], [6, 3.6, -8], { n: 8, droop: .3, col: night ? '#f2c87a' : '#f2d27a' });
  if (!night) { clouds(scene, [[-50, 50, -160, 50], [40, 66, -180, 60]], '#ffffff', '#c8dcf4'); godRays(scene, [-20, 18, -10], [2, -2, 4], 10, 0xffe0b0, .07, 2040); }
  // the moon people's cloud: a glowing platform of puffs with a beam of light under it
  const cloudG = new THREE.Group(); scene.add(cloudG); cloudG.visible = false;
  for (let k = 0; k < 5; k++) { const s = spr(cloudG, cloudTex('#ffffff', '#c8d4ff', 2070 + k), 3.4, 1, false, 1.7); s.position.set((k - 2) * 1.3, Math.sin(k * 1.7) * .25, Math.cos(k * 2.3) * .3); }
  spr(cloudG, glowTex('rgba(230,240,255,1)'), 6, .28).position.set(0, .2, -.6);
  const beam = spr(cloudG, glowTex('rgba(200,220,255,1)'), 5, .5, true, 14); beam.position.y = -6; const clight = new THREE.PointLight(0xd8e8ff, 0, 30, 1.2); cloudG.add(clight);
  const motes = particles(scene, night ? 220 : 120, [-10, 10, 0, 10, -20, 8], night ? 0xd8e4ff : 0xfff0c0, .08, 2041, { fall: -.05, dx: .3, wind: .1, twinkle: night ? 1 : 0 });
  scene.userData.occ = occReset();
  return { scene, tint: night ? 0xd0dcff : 0xfff4ea, rim: night ? 'rgba(200,220,255,.8)' : 'rgba(255,214,160,.6)', rimDir: 1,
    update(T, sh, lt) { motes(T); const c = sh && sh.o && sh.o.cloud; cloudG.visible = !!c; if (c) { const p = keyed(c.p, lt); cloudG.position.set(p[0], p[1], p[2]); cloudG.scale.setScalar(c.s || 1); clight.intensity = 3; beam.material.opacity = .35 + .1 * Math.sin(T * 2); } if (moon) moon.material.rotation = Math.sin(T * .1) * .02; } };
}
// ===== sea: a violet storm at sea with a small boat pitching in the waves
const waveTex = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(220,230,255,.55)'; x.lineWidth = 5; for (let r = 0; r < 16; r++) { x.beginPath(); for (let k = 0; k <= 32; k++) { const xx = k * 16, yy = r * 32 + 10 + Math.sin(k * .8 + r) * 6; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } }, [16, 16]);
function seaSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a1e44, 12, 70);
  skyDome(scene, [[0, '#0a0618'], [.45, '#2a1648'], [.8, '#5a3a78'], [1, '#8a6aa0']], null);
  lights(scene, { sky: 0x8a70c8, ground: 0x10081a, hemi: 1.1, sunCol: 0xb8a0ff, sun: 1.4, sunP: [10, 30, -40], box: 30, fill: [0x6a4ac8, .5, [0, 4, 10]] });
  const sea = mesh(scene, new THREE.PlaneGeometry(200, 200, 80, 80), M(0xffffff, { map: waveTex() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const pos = sea.geometry.attributes.position, base = pos.array.slice();
  const boat = new THREE.Group(); scene.add(boat); const wd = M(0xffffff, { map: woodGrain('#7a5030', [2, 1], 2050) });
  mesh(boat, new THREE.BoxGeometry(3.2, .7, 1.2), wd, 0, .35, 0, { ink: true }); mesh(boat, new THREE.CylinderGeometry(.06, .06, 3.2, 6), wd, 0, 2, 0, { ink: true });
  const sail = mesh(boat, new THREE.PlaneGeometry(1.6, 2), M(0xe8dcc0, { side: THREE.DoubleSide }), .1, 2.2, 0, { ink: true });
  clouds(scene, [[-40, 26, -90, 70], [30, 30, -100, 80]], '#4a3a6a', '#140c24');
  const rain = particles(scene, 900, [-14, 14, 0, 14, -16, 10], 0xd8d0ff, .5, 2051, { fall: 15, dx: .2, wind: -2, op: .5 }), bolt = new THREE.AmbientLight(0xd8d0ff, 0); scene.add(bolt);
  scene.userData.occ = occReset();
  return { scene, tint: 0xd8d0ff, rim: 'rgba(190,170,255,.7)', rimDir: 1, update(T) { rain(T); const f = T % 2.7; bolt.intensity = f < .07 || (f > .14 && f < .2) ? 3 : 0;
    for (let i = 0; i < pos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pos.array[i * 3 + 2] = Math.sin(x * .35 + T * 1.6) * .5 + Math.cos(y * .3 + T * 1.1) * .4; } pos.needsUpdate = true;
    boat.position.set(0, .2 + Math.sin(T * 1.6) * .45, -4); boat.rotation.set(Math.sin(T * 1.3) * .25, 0, Math.sin(T * 1.7) * .3); sail.rotation.y = Math.sin(T * 2) * .2; } };
}
// ===== fuji: the summit at night (o.fire burns the letter and the potion; a smoke column climbs to the moon)
// fujiToday: the mountain at sunset across a still lake, a torii in the water
const fujiMesh = (par, x, z, s, snow) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); const prof = [[0, 0], [10, 0], [7, 1.6], [4.6, 3.4], [2.6, 5.0], [1.3, 6.0], [.9, 6.2], [0, 6.25]].map(([a, b]) => new THREE.Vector2(a, b));
  mesh(g, new THREE.LatheGeometry(prof, 48), M(0x4a5a8a), 0, 0, 0, { ink: 1.01 }); const cap = [[0, 4.1], [3.3, 4.1], [2.6, 5.0], [1.3, 6.0], [.9, 6.2], [0, 6.27]].map(([a, b]) => new THREE.Vector2(a, b)); mesh(g, new THREE.LatheGeometry(cap, 48), M(snow), 0, .01, 0); return g; };
function fujiSet(today) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(today ? 0xf0a070 : 0x0c1430, today ? 60 : 30, today ? 260 : 340);
  skyDome(scene, today ? [[0, '#3a3a8a'], [.45, '#d86a5a'], [.8, '#f6b25a'], [1, '#ffd890']] : [[0, '#02040e'], [.55, '#0a1640'], [.85, '#1a2a66'], [1, '#3a4a8a']], null);
  const moon = spr(scene, today ? glowTex('rgba(255,200,120,1)') : moonTex(), today ? 40 : 30, 1, !today); moon.position.set(today ? -26 : 14, today ? 16 : 30, -100);
  lights(scene, today ? { sky: 0xffc8a0, ground: 0x5a4a6a, hemi: 1.2, sunCol: 0xffa060, sun: 2.2, sunP: [-26, 10, -40], box: 30, fill: [0x8a70d8, .5, [0, 6, 20]] }
                      : { sky: 0x8aa0f0, ground: 0x141830, hemi: 1.2, sunCol: 0xd8e4ff, sun: 1.6, sunP: [14, 30, -60], box: 30, fill: [0xff8a40, .7, [0, 2, 6]] });
  let fire = null, smoke = null;
  if (today) { fujiMesh(scene, 0, -150, 9, 0xfbfaff); mesh(scene, new THREE.PlaneGeometry(400, 300), new THREE.MeshBasicMaterial({ color: 0xe8906a, transparent: true, opacity: .9 }), 0, .01, -40, { rx: -Math.PI / 2, cast: false });
    mesh(scene, new THREE.PlaneGeometry(60, 20), M(0xffffff, { map: ground('#6a6a4a', { pebbles: 300 }, [8, 4], 2060) }), 0, .02, 4, { rx: -Math.PI / 2, cast: false }); torii(scene, 6, -14, 1.6, 0xd8442c);
    for (let i = 0; i < 6; i++) pine(scene, (i % 2 ? 1 : -1) * (6 + i), 2 - i, 1.2, 2061 + i);
    clouds(scene, [[-60, 30, -160, 70], [60, 36, -170, 80]], '#ffb88a', '#c86a6a'); }
  else { fujiMesh(scene, 0, -140, 8, 0xdce4ff); spr(scene, glowTex('rgba(120,150,230,1)'), 140, .12).position.set(0, 30, -150); const st = M(0xffffff, { map: stones('#5a5a6a', 3, [2, 2], 2062) });
    mesh(scene, new THREE.CylinderGeometry(9, 12, 2, 16), st, 0, -1, -2, { ink: true }); rocks(scene, 26, [-8, 8, -9, 4], 2063, 0x5a5a6a);
    const fg = new THREE.Group(); fg.position.set(0, 0, -2.4); scene.add(fg); const lg = M(0xffffff, { map: woodGrain('#4a2e1e', [1, 1], 2064) }); for (let i = 0; i < 6; i++) mesh(fg, new THREE.CylinderGeometry(.07, .08, 1.3, 6), lg, 0, .3, 0, { rz: .9, ry: i * 1.05, ink: true });
    const ft = ctex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(.35, 'rgba(255,170,50,1)'); g.addColorStop(.75, 'rgba(230,70,30,.8)'); g.addColorStop(1, 'rgba(200,40,20,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(w * .5, 0); x.bezierCurveTo(w * .9, h * .4, w, h * .8, w * .5, h); x.bezierCurveTo(0, h * .8, w * .1, h * .4, w * .5, 0); x.fill(); }, null);
    fire = { g: fg, f: [0, 1, 2].map(i => { const s = spr(fg, ft, .9, 0, true, 1.8); s.position.set((i - 1) * .18, .9, 0); return s; }), l: new THREE.PointLight(0xff9a50, 0, 10, 1.6), glow: spr(fg, glowTex('rgba(255,150,60,1)'), 5, 0) }; fire.l.position.set(0, 1.4, 0); fg.add(fire.l); fire.glow.position.y = 1;
    const st2 = [0, 1, 2].map(i => cloudTex('#c8ccdc', '#8a90b0', 2090 + i)); smoke = []; for (let k = 0; k < 16; k++) smoke.push([spr(scene, st2[k % 3], 1, 0, false), k]); }
  const motes = particles(scene, 160, [-10, 10, 0, 10, -20, 8], today ? 0xfff0c0 : 0xd8e4ff, .08, 2065, { fall: -.05, dx: .3, wind: .1, twinkle: 1 });
  scene.userData.occ = occReset();
  return { scene, tint: today ? 0xffe8d8 : 0xd0dcff, rim: today ? 'rgba(255,170,110,.7)' : 'rgba(255,170,100,.75)', rimDir: -1,
    update(T, sh, lt) { motes(T); if (!fire) return; const on = !!(sh && sh.o && sh.o.fire), fk = on ? Math.min(1, lt * 1.5) : 0;
      fire.f.forEach((f, i) => { const k = Math.sin(T * (11 + i * 3) + i) * .5 + .5; f.scale.set((.7 + .2 * k) * fk, (1.5 + .6 * k) * fk, 1); f.material.opacity = fk; }); fire.l.intensity = (6 + 2 * Math.sin(T * 17)) * fk; fire.glow.material.opacity = .45 * fk;
      smoke.forEach(([s, k]) => { const ph = ((T * .06 + k / 16) % 1), y = 1.6 + ph * 26; s.position.set(Math.sin(ph * 5 + T * .3) * (.3 + ph * 2.5) + Math.sin(k * 2.3) * .2 * (1 + ph * 3), y, -2.4 - ph * 30); s.scale.set(1.4 + ph * 7, (1.4 + ph * 7) * .62, 1); s.material.opacity = on ? Math.min(1, ph * 10) * (1 - ph) * .7 : 0; }); } };
}

export const SETS20 = { bamboo: bambooSet, hut: hutSet, court: () => courtSet(false), courtNight: () => courtSet(true), stormSea: seaSet, fujiNight: () => fujiSet(false), fujiToday: () => fujiSet(true) };
