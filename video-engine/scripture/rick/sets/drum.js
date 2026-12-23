// OP03 Drum Island sets for the Rick-style engine: snowy pine forest, the village (day / night), the blizzard cliff and the
// pink-snow finale. Landmark: the flat-topped Drum Rockies with the castle on the tallest. Falling snow everywhere.
import * as THREE from 'three';
import { mat, box, cyl, sph, group, mesh, glow, V, C } from '../lib/kit.js';
import { T, rng } from '../lib/tex.js';
import { outdoor, house, streetLamp } from '../lib/outdoor.js';

function snowPine(p, x, z, s, seed, cap) { const R = rng(seed), g = group(p, x, 0, z); g.scale.setScalar(s); g.rotation.y = R() * 6;
  cyl(g, .1, .2, 2.0, mat({ tex: T.bark(), rep: [1, 2], rough: .95, bump: 3 }), 0, 1.0, 0, { seg: 10 });
  const nm = mat({ color: 0x1c3a28, rough: .9 }), sn = mat({ color: cap, rough: .8 });
  for (let i = 0; i < 5; i++) { const y = 1.3 + i * .9, r = 1.5 - i * .27; mesh(new THREE.ConeGeometry(r, 1.5, 11), nm, 0, y + .75, 0, { parent: g });
    mesh(new THREE.ConeGeometry(r * .8, .7, 11), sn, (R() - .5) * .08, y + 1.15, (R() - .5) * .08, { parent: g, cast: false }); }
  return g; }
function rockie(p, x, z, Rr, H, castle, cap) { const g = group(p, x, 0, z);
  cyl(g, Rr, Rr * 1.12, H, mat({ tex: T.stone('#7c8296', 'rk'), rep: [10, 6], rough: .95, bump: 3 }), 0, H / 2, 0, { seg: 40, cast: false });
  const sn = mat({ color: cap, rough: .8 }); cyl(g, Rr * 1.03, Rr * 1.03, H * .04, sn, 0, H, 0, { seg: 40, cast: false });
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, l = H * (.06 + (k * 37 % 11) / 70); mesh(new THREE.ConeGeometry(Rr * .1, l, 6), sn, Math.cos(a) * Rr * 1.01, H - l / 2, Math.sin(a) * Rr * 1.01, { parent: g, rx: Math.PI, cast: false }); }
  if (castle) { const s = Rr * .2, st = mat({ tex: T.stone('#c8c4d0', 'cs'), rep: [2, 2], rough: .8 }), rf = mat({ color: 0x3a4a8a, rough: .5 });
    box(g, s * 3, s * 2, s * 2.4, st, 0, H + s, 0, { cast: false });
    [[-1.6, 0, 2.6, .55], [1.6, 0, 2.6, .55], [0, 0, 4.2, .7], [-.8, -.9, 3.2, .45], [.9, -.8, 3, .45]].forEach(([tx, tz, th, tr]) => { cyl(g, s * tr, s * tr, s * th, st, tx * s, H + s * th / 2, tz * s, { cast: false }); mesh(new THREE.SphereGeometry(s * tr * 1.15, 16, 10, 0, 6.283, 0, Math.PI / 2), rf, tx * s, H + s * th, tz * s, { parent: g, cast: false }); }); }
  return g; }
function snowfall(scene, n, col, size, o = {}) {
  const R = rng(o.seed || 5), g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), B = []; for (let i = 0; i < n; i++) B.push([R() * 2 - 1, R(), R() * 2 - 1, R() * 6, .5 + R() * .5]);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 1, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.PointsMaterial({ color: col, size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .95, fog: false }); const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const W = o.w || 9, Hh = o.h || 7, fall = o.fall || .8, wind = o.wind || .3;
  return { objs: [pts], update(t, cam) { const cx = cam ? cam.x : 0, cz = cam ? cam.z - W * .6 : 0;
    for (let i = 0; i < n; i++) { const [bx, by, bz, ph, sp] = B[i]; const y = (((by * Hh - t * fall * sp) % Hh) + Hh) % Hh; P[i * 3] = cx + bx * W + Math.sin(t * .9 + ph) * .3 + ((t * wind) % (2 * W)) * 0; P[i * 3 + 1] = y - .2; P[i * 3 + 2] = cz + bz * W + Math.cos(t * .7 + ph) * .25; P[i * 3] += Math.sin(t * .4 + ph) * wind; }
    g.attributes.position.needsUpdate = true; } }; }
export function reindeer(p, x, z, ry, o = {}) { const g = group(p, x, 0, z, ry); g.scale.setScalar(o.s || 1); const fur = mat({ color: o.fur || 0x8a5a34, rough: .9 }), dk = mat({ color: 0x3a2618, rough: .9 }), ant = mat({ color: 0xd8b890, rough: .8 });
  sph(g, .42, fur, 0, 1.05, 0, { s: [.75, .7, 1.45] }); sph(g, .2, mat({ color: 0xe8dcc8, rough: .9 }), 0, .95, .38, { s: [1, .9, 1] });
  const neck = cyl(g, .13, .17, .6, fur, 0, 1.45, .5); neck.rotation.x = .55; const hd = group(g, 0, 1.72, .72); sph(hd, .17, fur, 0, 0, .05, { s: [.85, .85, 1.3] });
  sph(hd, .06, mat({ color: o.blue ? 0x3a7ad8 : 0x2a1a14, rough: .3 }), 0, -.03, .27); for (const sd of [-1, 1]) { sph(hd, .028, dk, sd * .09, .05, .15); const e = sph(hd, .07, fur, sd * .14, .1, -.02, { s: [.5, 1.3, .4] }); e.rotation.z = sd * .9;
    const pts = [V(sd * .06, .12, 0), V(sd * .2, .38, -.05), V(sd * .26, .62, -.12)]; mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, .025, 6), ant, 0, 0, 0, { parent: hd }); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sd * .2, .38, -.05), V(sd * .34, .46, .04)]), 6, .02, 6), ant, 0, 0, 0, { parent: hd }); }
  const legs = [[-.17, .45], [.17, .45], [-.17, -.42], [.17, -.42]].map(([lx, lz]) => { const lg = group(g, lx, .85, lz); cyl(lg, .05, .04, .8, fur, 0, -.4, 0, { seg: 8 }); cyl(lg, .05, .05, .07, dk, 0, -.8, 0, { seg: 8 }); return lg; });
  sph(g, .08, mat({ color: 0xf0e8d8 }), 0, 1.2, -.6);
  g.userData.walk = (t, k = 1) => { legs.forEach((lg, i) => { lg.rotation.x = Math.sin(t * 7 + (i === 0 || i === 3 ? 0 : Math.PI)) * .45 * k; }); g.position.y = Math.abs(Math.sin(t * 7)) * .04 * k; };
  return g; }

// kind: forest | village | cliff ; night ; pink
export function buildDrum(renderer, o = {}) {
  const night = !!o.night || !!o.pink, pink = !!o.pink, kind = o.kind || 'forest';
  const S = outdoor(renderer, night ? 'night' : 'day', { shadowR: 10 }); const { scene } = S;
  const cap = pink ? 0xffc4dc : 0xf4f7fc;
  if (kind === 'cliff') { scene.fog = new THREE.Fog(0xa8b4cc, 6, 60); S.sun.intensity = 1.6; S.sun.color.set(0xdfe6ff); }
  else if (!night) { scene.fog = new THREE.Fog(0xdde6f2, 40, 420); S.sun.color.set(0xffe2bc); }
  if (pink) { S.hemi.color.set(0xff9ac8); S.hemi.intensity = .9; scene.fog = new THREE.Fog(0x3a2648, 30, 300); }
  const snowM = mat({ tex: T.plaster(pink ? '#f6dbe8' : night ? '#d6def0' : '#f2f5fa', 'snow' + (+night) + (+pink)), rep: [60, 60], rough: .92, bump: 1.5 });
  mesh(new THREE.PlaneGeometry(800, 800), snowM, 0, 0, -200, { parent: scene, rx: -Math.PI / 2, cast: false });
  // landmark
  rockie(scene, -24, -230, 26, 115, true, cap); rockie(scene, -110, -290, 34, 85, false, cap); rockie(scene, 75, -270, 30, 95, false, cap); rockie(scene, 160, -320, 40, 70, false, cap); rockie(scene, -190, -250, 28, 60, false, cap);
  const R = rng(kind.length * 31 + (+night));
  // distant pine wall
  for (let i = 0; i < 160; i++) { const x = (R() - .5) * 220, z = -40 - R() * 110; snowPine(scene, x, z, 2.2 + R() * 2, 900 + i, cap); }
  const lamps = [];
  if (kind === 'forest') {
    for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, d = 5.5 + R() * 24; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > -2 && Math.abs(x) < 9) continue; snowPine(scene, x, z, .9 + R() * .9, 300 + i, cap); }
    for (let i = 0; i < 14; i++) { const x = (R() - .5) * 14, z = -2.5 - R() * 5; const s = .2 + R() * .45; const r = sph(scene, s, mat({ tex: T.stone('#7a8090', 'rk2'), rep: [1, 1], rough: .9, bump: 3 }), x, s * .3, z, { s: [1.3, .8, 1.1] }); sph(scene, s * 1.02, mat({ color: cap, rough: .8 }), x, s * .42, z, { s: [1.25, .5, 1.05], cast: false }); }
  } else if (kind === 'village') {
    const cols = ['#c9b79a', '#b9a3a0', '#a9b4c0', '#c8a88a', '#b8c0a8'];
    [[-15, -11, 8], [-5.5, -12, 7], [3.5, -11.5, 8], [13, -12, 8], [-11, -24, 9], [1, -25, 9], [12, -24, 8]].forEach(([x, z, w], i) => { const h = house(scene, x, z, 0, { w, d: 6, h: 3.2 + (i % 3) * .6, col: cols[i % 5], roof: '#dfe6f0', winGlow: night ? 0xffa850 : 0, door: 0x5a3020 });
      box(h, w + 1.1, .25, 6.6, mat({ color: cap, rough: .8 }), 0, 3.5 + (i % 3) * .6 + 2.4, 0, { cast: false }).visible = false; });
    [-9, -1, 7, 15].forEach(x => lamps.push(streetLamp(scene, x, -6, Math.PI, night)));
    for (let i = 0; i < 18; i++) { const x = (R() - .5) * 40, z = -7.5 - R() * 3; if (R() < .5) box(scene, .6, .6, .6, mat({ tex: T.planks('#8a5a34', 4, 'cr'), rep: [1, 1], rough: .8 }), x, .3, z, { ry: R() }); }
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, x = (R() < .5 ? -1 : 1) * (22 + R() * 14), z = -4 - R() * 20; snowPine(scene, x, z, 1 + R(), 500 + i, cap); }
  } else if (kind === 'cliff') {
    const rk = mat({ tex: T.stone('#6a7088', 'cl'), rep: [3, 3], rough: .95, bump: 4 });
    for (let i = 0; i < 18; i++) { const x = -14 + i * 1.8 + R(), h = 8 + R() * 10, w = 2.4 + R() * 1.8; box(scene, w, h, 3, rk, x, h / 2 - .4, -6 - R() * 2.5, { ry: (R() - .5) * .5 }); box(scene, w * 1.02, .3, 2.6, mat({ color: cap, rough: .8 }), x, h - .3, -5.6 - R() * 2, { cast: false }); }
    for (let i = 0; i < 8; i++) snowPine(scene, -12 + i * 4 + R() * 2, -3.6 - R() * 2, .8 + R() * .5, 700 + i, cap);
  }
  const sf = snowfall(scene, kind === 'cliff' ? 2400 : pink ? 1800 : 900, pink ? 0xffa6cc : 0xffffff, kind === 'cliff' ? .05 : .055, { fall: kind === 'cliff' ? 1.8 : .7, wind: kind === 'cliff' ? 1.6 : .3, seed: 7 });
  const sf2 = pink ? snowfall(scene, 600, 0xff6aa8, .09, { fall: .5, seed: 9 }) : null;
  let glowL = null; if (pink) { glowL = new THREE.PointLight(0xff7ab8, 30, 40, 1.4); glowL.position.set(0, 8, -6); scene.add(glowL); }
  const noDepth = [...sf.objs, ...(sf2 ? sf2.objs : [])];
  return { ...S, noDepth, bloom: night ? .55 : .3, bloomThr: night ? .85 : .95, exposure: kind === 'cliff' ? 1.0 : night ? 1.25 : 1.05, aperture: .0008,
    grade: pink ? { vig: .45, tint: [1.08, .86, 1.0, .25], sat: 1.1 } : night ? { vig: .5, tint: [.88, .92, 1.1, .2] } : kind === 'cliff' ? { vig: .5, tint: [.9, .95, 1.1, .3], sat: .8 } : { vig: .35, tint: [1.05, 1.0, .95, .12] },
    update(t, ctx) { const c = ctx && ctx.camPos; sf.update(t, c); if (sf2) sf2.update(t, c); },
    charLight: pink ? () => ({ dir: V(-.3, .7, .6).normalize(), amb: [.36, .26, .36], sun: [1, .7, .85], rim: [.4, .2, .35], cloud: 1 }) : S.charLight };
}
