// Egghead: the Labophase city and Punk Records on its cloud.
// A dense, saturated toy city of retro-future towers built from a small kit (saucer towers, glass garden domes, stacked blocks,
// rockets, UFO saucers, ringed tiers, a cone spire with a gold star), big signs, gold coin-ring chains, palms, the purple flask
// tower with its smoke and spiral rail, and high above, the cracked lilac egg of Punk Records sitting on a cumulus cloud.
// Stage: characters stand on a pastel tiled plaza around the origin (x -3..3, z -1..6); a railing at z -4.4; the city drops 3 units behind it.
// Shot options (animated values): o.spin (coin-ring spin speed, default 1), o.orbit (data-block orbit speed, default 1), o.glow (sign glow, default 1)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, clouds, ctex, glowTex } from './sets3d.js';

const E = { lin: x => x, io: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, o: x => 1 - Math.pow(1 - x, 3), i: x => x * x * x };
const cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
function av(v, lt, d = 0) { if (v == null) return d; if (typeof v !== 'object' || Array.isArray(v)) return v; if (v.osc) { const [c, a, hz, ph] = v.osc; return c + a * Math.sin(lt * hz * Math.PI * 2 + (ph || 0)); }
  if (v.k) { const K = v.k, f = E[v.e || 'io']; if (lt <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (lt <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], f((lt - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; }
  if ('a' in v) { const k = cl((lt - (v.t0 || 0)) / ((v.t1 ?? 1) - (v.t0 || 0))); return lerp(v.a, v.b, (E[v.e || 'io'])(k)); } return d; }
const Glow = (col, op = 1) => new THREE.SpriteMaterial({ map: glowTex(col), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op, fog: false });
const Emi = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
const INKM = new THREE.MeshBasicMaterial({ color: 0x1a1230, side: THREE.BackSide });
const PI = Math.PI;

// ---------- palette ----------
const C = { teal: 0x22c4b8, sky: 0x58b8f4, blue: 0x3a72e0, navy: 0x2a3a8a, orange: 0xff8a2a, pink: 0xff78b8, magenta: 0xe24aa0, purple: 0x8e56dc, lilac: 0xc8a2f2,
  cream: 0xfff0d2, yellow: 0xffd23a, red: 0xe8403a, green: 0x58cc58, mint: 0x8ff0cc, white: 0xf6f6ff, gold: 0xffbe2e };
const BODY = [C.teal, C.sky, C.orange, C.pink, C.purple, C.cream, C.yellow, C.mint, C.white, C.blue, C.lilac];
const hex = c => '#' + new THREE.Color(c).getHexString();
const shade = (c, k) => { const q = new THREE.Color(c); q.multiplyScalar(k); return q.getHex(); };

// ---------- text textures: drawn now with a fallback font, redrawn once the web fonts are in ----------
const REDRAW = []; let redrawn = false;
function ttex(w, h, draw, rep) { const t = ctex(w, h, draw, rep); REDRAW.push(() => { const c = t.image, x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; }); return t; }
const F = (wt, px, fam = 'Nunito') => `${wt} ${px}px ${fam}, 'DejaVu Sans', sans-serif`;

// ---------- surface textures (cached, then cloned with their own repeat) ----------
const TX = {};
function surf(kind, base, win) { const key = kind + base + win; if (!TX[key]) TX[key] = ctex(128, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
    if (kind === 'port') { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 100, w, 10); x.fillStyle = win; x.strokeStyle = '#2a2040'; x.lineWidth = 5; x.beginPath(); x.arc(64, 52, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(56, 44, 7, 0, 7); x.fill(); }
    if (kind === 'grid') { x.fillStyle = win; x.strokeStyle = 'rgba(30,20,60,.55)'; x.lineWidth = 3; [[14, 16], [70, 16], [14, 72], [70, 72]].forEach(([a, b]) => { x.fillRect(a, b, 44, 40); x.strokeRect(a, b, 44, 40); }); x.fillStyle = 'rgba(255,255,255,.5)'; [[18, 20], [74, 20], [18, 76], [74, 76]].forEach(([a, b]) => x.fillRect(a, b, 10, 30)); }
    if (kind === 'band') { x.fillStyle = win; x.fillRect(0, 34, w, 60); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 40, w, 8); x.fillStyle = 'rgba(30,20,60,.4)'; x.fillRect(0, 90, w, 4); }
    if (kind === 'candy') { x.fillStyle = win; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 32 + 64, h); x.lineTo(i * 64 + 64, h); x.fill(); } }
    if (kind === 'tiles') { const cols = base.split('|'); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = cols[(i + j * 2) % cols.length]; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = win; x.lineWidth = 4; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.5)'; [[8, 8], [72, 72]].forEach(([a, b]) => { x.beginPath(); x.arc(a + 10, b + 10, 5, 0, 7); x.fill(); }); }
    if (kind === 'grnd') { x.strokeStyle = win; x.lineWidth = 3; x.strokeRect(1, 1, w - 2, h - 2); x.globalAlpha = .5; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, h); x.moveTo(0, 64); x.lineTo(w, 64); x.stroke(); x.globalAlpha = 1; }
  }, null);
  return TX[key]; }
function stex(kind, base, win, rx, ry) { const t = surf(kind, base, win).clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; }
const MC = {}; const Mc = c => MC[c] || (MC[c] = M(c));   // shared flat toon materials per colour

// ---------- piece helpers ----------
let INK = true;   // ink hulls on near pieces only (the drawn pass already lines the far city)
const P = (g, geo, mat, x, y, z, o = {}) => mesh(g, geo, typeof mat === 'number' ? Mc(mat) : mat, x, y, z, Object.assign({ ink: INK ? 1.03 : 0 }, o));
const G = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
// shared geometries
const GEO = { cyl: new THREE.CylinderGeometry(1, 1, 1, 28), cylL: new THREE.CylinderGeometry(1, 1, 1, 14), sph: new THREE.SphereGeometry(1, 28, 18), hemi: new THREE.SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI / 2),
  box: new THREE.BoxGeometry(1, 1, 1), tor: new THREE.TorusGeometry(1, .12, 10, 40), torT: new THREE.TorusGeometry(1, .05, 6, 40), cone: new THREE.ConeGeometry(1, 1, 24), ico: new THREE.IcosahedronGeometry(1, 2) };
const glassMat = new THREE.MeshToonMaterial({ color: 0xd8f6ff, transparent: true, opacity: .26, depthWrite: false, emissive: 0x6ac8ff, emissiveIntensity: .25, side: THREE.DoubleSide });
const goldMat = M(C.gold, { emissive: 0x6a3a00, emissiveIntensity: .35 });

// a lens-shaped saucer disc with a rim
function saucer(g, x, y, z, R, col, rim = C.white) { P(g, GEO.sph, col, x, y, z, { s: [R, R * .2, R] }); mesh(g, GEO.tor, Mc(rim), x, y, z, { rx: PI / 2, s: [R * .98, R * .98, R * 1.2], cast: false }); }
// a glass dome holding a tiny green garden with mini houses and trees
function gardenDome(g, x, y, z, R, seed, base = C.yellow) { const r = rnd(seed);
  P(g, GEO.cyl, base, x, y - R * .08, z, { s: [R * 1.12, R * .16, R * 1.12] }); mesh(g, GEO.tor, Mc(C.orange), x, y - R * .08, z, { rx: PI / 2, s: [R * 1.12, R * 1.12, R * .9], cast: false });
  mesh(g, GEO.hemi, Mc(C.green), x, y, z, { s: [R * .96, R * .22, R * .96] });
  const hc = [C.pink, C.white, C.sky, C.orange, C.lilac, C.cream];
  for (let i = 0; i < 4; i++) { const a = r() * PI * 2, d = R * (.15 + r() * .5), hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d, s = R * (.13 + r() * .08);
    mesh(g, GEO.box, Mc(hc[i % 6]), hx, y + R * .18 + s * .5, hz, { s: [s, s * (1 + r()), s], ry: r() * 3 }); mesh(g, new THREE.ConeGeometry(.8, .7, 4), Mc([C.red, C.blue, C.teal][i % 3]), hx, y + R * .18 + s * (1.3 + r() * .4), hz, { s: s * 1.1, ry: PI / 4 }); }
  for (let i = 0; i < 4; i++) { const a = r() * PI * 2, d = R * (.2 + r() * .55); mesh(g, GEO.ico, Mc(i % 2 ? 0x3aa84a : 0x6ad85a), x + Math.cos(a) * d, y + R * .3, z + Math.sin(a) * d, { s: R * (.1 + r() * .08) }); }
  const gl = mesh(g, GEO.hemi, glassMat, x, y - R * .02, z, { s: R, cast: false, recv: false }); gl.renderOrder = 2;
  mesh(g, GEO.tor, Mc(C.white), x, y, z, { rx: PI / 2, s: [R, R, R * .6], cast: false });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,255,1)'), transparent: true, opacity: .35, depthWrite: false })); sp.position.set(x - R * .4, y + R * .6, z + R * .5); sp.scale.setScalar(R * .7); g.add(sp); }
// a 5-point star
const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? .42 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: true, bevelThickness: .12, bevelSize: .08, bevelSegments: 1 }); g.translate(0, 0, -.125); return g; })();

// ---------- the tower kit ----------
// cylinder shaft with saucer rings, topped by a glass garden dome or a coloured cap with an antenna ball
function saucerTower(par, x, z, o) { const r = rnd(o.seed || 1), g = G(par, x, o.y0 ?? -3, z), h = o.h, R = o.r, col = o.col;
  P(g, GEO.cyl, shade(col, .8), 0, .4, 0, { s: [R * 1.35, .8, R * 1.35] });
  P(g, GEO.cyl, M(0xffffff, { map: stex('port', hex(col), '#9ff0ff', 6, Math.max(1, Math.round(h / 2))) }), 0, h / 2, 0, { s: [R, h, R] });
  const nr = o.rings ?? 2; for (let i = 0; i < nr; i++) { const yy = h * (.45 + .5 * i / Math.max(1, nr)), sc = R * (2.2 + r() * .8); saucer(g, 0, yy, 0, sc, o.ringCol || BODY[(o.seed + i * 3) % BODY.length], i % 2 ? C.yellow : C.white); }
  if (o.top === 'dome') gardenDome(g, 0, h + .15, 0, R * 2.4, (o.seed || 1) + 50, o.domeBase || C.yellow);
  else { P(g, GEO.hemi, o.cap || C.teal, 0, h, 0, { s: R * 1.5 }); P(g, GEO.cylL, C.white, 0, h + R * 1.5 + .4, 0, { s: [.08, .8, .08] }); P(g, GEO.sph, o.ball || C.red, 0, h + R * 1.5 + .9, 0, { s: .3 }); saucer(g, 0, h + .1, 0, R * 1.9, o.ringCol2 || C.orange); }
  return g; }
// stacked offset blocks with window grids
function blockTower(par, x, z, o) { const r = rnd(o.seed || 2), g = G(par, x, o.y0 ?? -3, z); let y = 0; const cols = o.cols || [C.orange, 0xffa040, C.yellow, 0xff7a30];
  for (let i = 0; i < o.n; i++) { const w = o.w * (.75 + r() * .5), d = o.w * (.75 + r() * .4), hh = o.w * (.7 + r() * .5), ox = (r() - .5) * o.w * .5, oz = (r() - .5) * o.w * .4, c = cols[i % cols.length];
    P(g, GEO.box, M(0xffffff, { map: stex('grid', hex(c), '#ffe9b0', Math.max(1, Math.round(w / 1.4)), Math.max(1, Math.round(hh / 1.4))) }), ox, y + hh / 2, oz, { s: [w, hh, d] }); y += hh; }
  if (o.cap !== false) { P(g, GEO.box, C.cream, 0, y + .2, 0, { s: [o.w * .6, .4, o.w * .6] }); P(g, GEO.cylL, C.white, 0, y + 1, 0, { s: [.06, 1.4, .06] }); P(g, GEO.sph, C.pink, 0, y + 1.8, 0, { s: .22 }); }
  g.userData.top = y; return g; }
// rocket-shaped tower with fins and portholes
const rocketGeo = (() => { const pts = [[0, 0], [1.0, 0], [1.05, .15], [1.0, .55], [.95, .72], [.78, .86], [.48, .95], [0, 1.0]].map(([a, b]) => new THREE.Vector2(a, b)); return new THREE.LatheGeometry(pts, 32); })();
function rocketTower(par, x, z, o) { const g = G(par, x, o.y0 ?? -3, z), h = o.h, R = o.r;
  P(g, rocketGeo, M(0xffffff, { map: stex('band', hex(o.col), hex(o.band || C.white), 1, Math.max(2, Math.round(h / 3))) }), 0, 0, 0, { s: [R, h, R] });
  P(g, GEO.cone, o.nose || C.orange, 0, h * 1.0 + R * .35, 0, { s: [R * .5, R * 1.0, R * .5] });
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, f = P(g, new THREE.BoxGeometry(.18, 1, 1), o.fin || C.red, Math.cos(a) * R * 1.05, h * .12, Math.sin(a) * R * 1.05, { s: [1, h * .24, R * .9], ry: -a }); }
  for (let k = 0; k < 3; k++) { const yy = h * (.35 + k * .17); const pm = mesh(g, new THREE.CircleGeometry(R * .26, 24), Emi(0x9ff0ff), 0, yy, R * 1.02 + .02, { cast: false }); mesh(g, GEO.tor, Mc(C.white), 0, yy, R * 1.0, { s: [R * .28, R * .28, R * .3], cast: false }); }
  return g; }
// UFO saucer building: lens body, coloured or glass dome, belly pod, glowing porthole ring
function ufo(par, x, y, z, R, o = {}) { const g = G(par, x, y, z);
  P(g, GEO.sph, o.col || C.cream, 0, 0, 0, { s: [R, R * .28, R] }); mesh(g, GEO.tor, Mc(o.rim || C.orange), 0, 0, 0, { rx: PI / 2, s: [R * .99, R * .99, R * 1.6], cast: false });
  mesh(g, GEO.torT, Emi(0x9ff6ff), 0, R * .12, 0, { rx: PI / 2, s: [R * .78, R * .78, R * 2], cast: false });
  P(g, GEO.hemi, o.belly || C.sky, 0, -R * .12, 0, { s: [R * .45, -R * .35, R * .45] });
  if (o.glass) gardenDome(g, 0, R * .18, 0, R * .62, o.seed || 7, o.col || C.cream); else { P(g, GEO.hemi, o.dome || C.teal, 0, R * .16, 0, { s: R * .55 }); P(g, GEO.sph, C.red, 0, R * .72, 0, { s: R * .09 }); }
  return g; }
// ringed tower: stacked tiers with overhanging discs, optional VEGA PUNK band sign
function ringTower(par, x, z, o) { const g = G(par, x, o.y0 ?? -3, z); let y = 0; const R = o.r;
  for (let i = 0; i < o.n; i++) { const hh = o.tier * (i === 0 ? 1.4 : 1), rr = R * (1 - i * .12);
    P(g, GEO.cyl, M(0xffffff, { map: stex(i % 2 ? 'grid' : 'port', hex(o.cols[i % o.cols.length]), '#a8f0ff', Math.round(rr * 4), 1) }), 0, y + hh / 2, 0, { s: [rr, hh, rr] }); y += hh;
    P(g, GEO.cyl, o.disc[i % o.disc.length], 0, y + .15, 0, { s: [rr * 1.45, .3, rr * 1.45] }); y += .3; }
  P(g, GEO.hemi, o.cap || C.blue, 0, y, 0, { s: R * .8 }); P(g, GEO.sph, C.yellow, 0, y + R * .8 + .3, 0, { s: .35 });
  if (o.band) bandSign(g, 0, o.band, 0, R * .98, 1.3, o.bandCol);
  g.userData.top = y; return g; }
// a red cone spire with a gold ring and a gold star
function coneSpire(par, x, y0, z, h, o = {}) { const g = G(par, x, y0, z), R = h * .14;
  P(g, GEO.cone, o.col || C.red, 0, h / 2, 0, { s: [R, h, R] });
  const ring = mesh(g, GEO.tor, goldMat, 0, h * .42, 0, { rx: PI / 2 - .12, s: [R * 2.2, R * 2.2, R * 2.6], ink: 1.04 });
  const st = mesh(g, starGeo, goldMat, 0, h + R * 1.1, 0, { s: R * 1.2, ink: 1.05 }); g.userData.star = st; return g; }
// a VEGA PUNK band sign wrapped around a tower (a scrolling glowing ring)
const bandTex = (bg, fg) => ttex(1024, 96, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 6, w, 5); x.fillRect(0, h - 11, w, 5);
  x.font = F(900, 58); x.textBaseline = 'middle'; x.fillStyle = fg; x.strokeStyle = 'rgba(30,10,50,.65)'; x.lineWidth = 6; ['VEGA PUNK', '★', 'VEGA PUNK', '★'].forEach((s, i) => { const cx = [130, 380, 640, 890][i]; x.textAlign = 'center'; x.strokeText(s, cx, h / 2 + 3); x.fillText(s, cx, h / 2 + 3); }); }, null);
const BANDS = [];
function bandSign(g, x, y, z, R, hh, bg = '#ff5aa8') { const t = bandTex(bg, '#ffffff'); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1, 1);
  const m = mesh(g, new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), Emi(0xffffff, { map: t }), x, y, z, { s: [R * 1.18, hh, R * 1.18], cast: false }); BANDS.push(t);
  mesh(g, GEO.tor, Mc(C.yellow), x, y + hh / 2, z, { rx: PI / 2, s: [R * 1.18, R * 1.18, .8], cast: false }); mesh(g, GEO.tor, Mc(C.yellow), x, y - hh / 2, z, { rx: PI / 2, s: [R * 1.18, R * 1.18, .8], cast: false }); return m; }

// ---------- palms: two instanced meshes (bent trunk, frond crown) plus their ink ----------
const palmGeo = (() => { const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector3(Math.sin(k * 1.4) * .9 * k, k * 6, 0)); }
  const trunk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .22, 7, false);
  const fr = []; for (let i = 0; i < 8; i++) { const lf = new THREE.SphereGeometry(1, 10, 6); lf.scale(1.7, .12, .42); lf.translate(1.55, 0, 0); lf.rotateZ(-.35 - (i % 2) * .25); lf.rotateY(i * PI / 4 + (i % 2) * .3); fr.push(lf); }
  fr.push(new THREE.SphereGeometry(.42, 10, 8)); const crown = mergeGeometries(fr.map(f => f.toNonIndexed ? f.toNonIndexed() : f)); crown.translate(Math.sin(1.4) * .9, 6, 0); return { trunk, crown }; })();
function instInk(par, geo, mat, list, ink = 1.04) { const im = new THREE.InstancedMesh(geo, mat, list.length), ik = ink ? new THREE.InstancedMesh(geo, INKM, list.length) : null, d = new THREE.Object3D();
  list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(p[4] || 0, p[3] || 0, p[6] || 0); const s = p[5] ?? 1; Array.isArray(s) ? d.scale.set(...s) : d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    if (p[7] != null) im.setColorAt(i, new THREE.Color(p[7])); if (ik) { d.scale.multiplyScalar(ink); d.updateMatrix(); ik.setMatrixAt(i, d.matrix); } });
  im.castShadow = im.receiveShadow = true; par.add(im); if (ik) par.add(ik); return im; }
function palms(par, list) { // list: [x, y, z, scale, ry]
  instInk(par, palmGeo.trunk, M(0xc89058), list.map(p => [p[0], p[1], p[2], p[4] ?? 0, 0, p[3]]));
  instInk(par, palmGeo.crown, M(0xffffff), list.map((p, i) => [p[0], p[1], p[2], p[4] ?? 0, 0, p[3], 0, [0x3cc04a, 0x5ad84a, 0x2eb060][i % 3]]), 1.03); }

// ---------- signs ----------
const vegaTex = () => ttex(768, 512, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); g.addColorStop(0, '#d8fff6'); g.addColorStop(.6, '#7ef0e0'); g.addColorStop(1, '#2ab8b0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(20,120,140,.35)'; x.lineWidth = 2; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 250, h / 2 + Math.sin(a) * 170); x.lineTo(w / 2 + Math.cos(a) * 330, h / 2 + Math.sin(a) * 230); x.stroke(); }
  x.save(); x.translate(w / 2, h / 2 + 10); x.transform(1, 0, -.18, 1, 0, 0); x.font = F(900, 220); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 26; x.strokeStyle = '#1a3a6a'; x.strokeText('VEGA', 0, 0); x.fillStyle = '#ffffff'; x.fillText('VEGA', 0, 0); x.lineWidth = 6; x.strokeStyle = '#3ad0e0'; x.strokeText('VEGA', 0, 0); x.restore(); }, null);
function vegaSign(par, x, y, z, s, ry = 0) { const g = G(par, x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
  const ov = mesh(g, new THREE.CircleGeometry(1, 48), Emi(0xffffff, { map: vegaTex() }), 0, 0, .06, { s: [1.6, 1.05, 1], cast: false }); mesh(g, new THREE.CylinderGeometry(1, 1, .3, 48), Mc(C.gold), 0, 0, -.1, { rx: PI / 2, s: [1.68, 1, 1.12], ink: 1.03 });
  mesh(g, GEO.tor, goldMat, 0, 0, .1, { s: [1.64, 1.09, 1.3], ink: 1.03 }); const gl = new THREE.Sprite(Glow('rgba(120,255,240,1)', .55)); gl.position.z = .3; gl.scale.set(5.2, 3.6, 1); g.add(gl); g.userData.glow = gl; return g; }
const padTex = () => ctex(512, 256, (x, w, h) => { x.fillStyle = '#ff5ab0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(70, 105, 120, 40); x.fillRect(110, 65, 40, 120); x.strokeStyle = '#3a1a50'; x.lineWidth = 6; x.strokeRect(70, 105, 120, 40); x.strokeRect(110, 65, 40, 120);
  [[370, 95, '#7a3ad8'], [430, 140, '#7a3ad8'], [330, 150, '#3ad0e0'], [390, 195, '#3ad0e0']].forEach(([a, b, c]) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, 26, 0, 7); x.fill(); x.stroke(); });
  x.fillStyle = '#ffd0f0'; x.fillRect(220, 160, 30, 12); x.fillRect(265, 160, 30, 12); }, null);
function controllerSign(par, x, y, z, s, ry = 0) { const g = G(par, x, y, z); g.rotation.y = ry; g.scale.setScalar(s); const sh = new THREE.Shape(); const W = 2, H = 1, r = .45;
  sh.moveTo(-W + r, -H); sh.lineTo(W - r, -H); sh.quadraticCurveTo(W, -H, W, -H + r); sh.lineTo(W, H - r); sh.quadraticCurveTo(W, H, W - r, H); sh.lineTo(-W + r, H); sh.quadraticCurveTo(-W, H, -W, H - r); sh.lineTo(-W, -H + r); sh.quadraticCurveTo(-W, -H, -W + r, -H);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 2 }); geo.translate(0, 0, -.25); mesh(g, geo, Mc(0xd23a90), 0, 0, 0, { ink: 1.03 });
  mesh(g, new THREE.PlaneGeometry(3.9, 1.95), M(0xffffff, { map: padTex(), emissive: 0x401030, emissiveIntensity: .4 }), 0, 0, .39, { cast: false }); mesh(g, GEO.box, Mc(C.purple), 0, H + .25, -.1, { s: [1.4, .4, .4] }); return g; }
// headphones over a telescope: the big sculpture on a column
function headphoneSculpture(par, x, y0, z, s) { const g = G(par, x, y0, z); g.scale.setScalar(s);
  P(g, GEO.cyl, C.navy, 0, 2.5, 0, { s: [.8, 5, .8] }); P(g, GEO.cyl, C.yellow, 0, 5.1, 0, { s: [1.3, .4, 1.3] }); const t = G(g, 0, 6.2, 0); t.rotation.set(-.35, .45, .18);
  P(t, GEO.cyl, C.blue, 0, 0, 0, { rx: PI / 2, s: [1.25, 5.4, 1.25] }); P(t, GEO.cyl, C.navy, 0, 0, -2.9, { rx: PI / 2, s: [.9, .8, .9] });
  P(t, GEO.cyl, 0xd83040, 0, 0, 2.9, { rx: PI / 2, s: [1.55, .7, 1.55] }); mesh(t, new THREE.CircleGeometry(1.25, 32), M(0x6ae86a, { emissive: 0x1a8a3a, emissiveIntensity: .5 }), 0, 0, 3.27, { cast: false }); mesh(t, new THREE.CircleGeometry(.5, 24), Emi(0xd8ffd8), -.35, .35, 3.29, { cast: false });
  const band = P(t, new THREE.TorusGeometry(1.9, .32, 10, 32, PI), 0xd83040, 0, .4, .6, { ry: PI / 2 }); [-1, 1].forEach(sd => { P(t, GEO.cyl, C.yellow, 0, .4, .6 + sd * 1.9, { rx: PI / 2, s: [.62, .5, .62] }); P(t, GEO.cyl, 0xd83040, 0, .4, .6 + sd * 1.9 + sd * .3, { rx: PI / 2, s: [.8, .35, .8] }); });
  return g; }

// ---------- Punk Records: the cracked lilac egg ----------
function eggShellGeo(R, seed) { const r = rnd(seed), NU = 72, NV = 26, pos = [], uv = [], idx = [], cut = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, a = u * PI * 2, front = Math.max(0, Math.cos(a - PI / 2)); const tooth = (i % 6 < 3 ? (i % 6) / 3 : (6 - i % 6) / 3); cut.push(PI * (.17 + .2 * front) + tooth * .5 + (i % 6 === 0 ? r() * .12 : 0)); }
  cut[NU] = cut[0];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const a = i / NU * PI * 2, th = lerp(cut[i], PI, j / NV); const rr = Math.sin(th) * R, y = Math.cos(th) * R * (Math.cos(th) > 0 ? 1.32 : 1.05);
    pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); uv.push(i / NU, j / NV); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const A = i * (NV + 1) + j, B = A + NV + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const shellTex = () => ctex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dcc2ff'); g.addColorStop(1, '#9a6ad8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 6, 0, 5, h); }, null);
const innerTex = () => ctex(256, 256, (x, w, h) => { x.fillStyle = '#2a1650'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(190,140,255,.55)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, [6, 3]);
const recTex = () => ttex(1024, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = F(500, 112, 'Garamond'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = 'rgba(30,10,70,.85)'; x.strokeText('PUNK RECORDS', w / 2, h / 2 + 6); x.fillStyle = '#f4f0ff'; x.fillText('PUNK RECORDS', w / 2, h / 2 + 6); }, null);
const ogTex = () => ttex(2048, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#3a78ff'; const L = (a, b) => { x.fillRect(a, 26, b - a, 13); x.fillRect(a, 54, b - a, 13); }; L(0, 880); L(1170, w);
  for (let i = 0; i < 3; i++) { x.save(); x.translate(820 + i * 22, 48); x.transform(1, 0, -.5, 1, 0, 0); x.fillRect(-6, -26, 10, 52); x.restore(); x.save(); x.translate(1190 + i * 22, 48); x.transform(1, 0, -.5, 1, 0, 0); x.fillRect(-6, -26, 10, 52); x.restore(); }
  x.font = F(900, 74); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ØG6', w / 2, h / 2 + 4); x.fillRect(910, 30, 40, 9); x.fillRect(910, 54, 40, 9); x.fillRect(1100, 30, 40, 9); x.fillRect(1100, 54, 40, 9); }, null);

// ---------- the set ----------
function eggCity() { occReset(); BANDS.length = 0; REDRAW.length = 0; redrawn = false; const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe6ff, 90, 330); const ups = [];
  skyDome(scene, [[0, '#1e6cd6'], [.38, '#3c96ec'], [.62, '#7cc4f6'], [.82, '#c4e8ff'], [1, '#e6f6ff']], { p: [60, 120, -160], s: 90, col: 'rgba(255,250,230,1)' });
  lights(scene, { sky: 0xeaf4ff, ground: 0x9aa4e0, hemi: 1.25, sunCol: 0xfff2dc, sun: 2.0, sunP: [16, 30, 22], target: [0, 0, -6], box: 26 });
  clouds(scene, [[-90, 40, -200, 70], [70, 30, -210, 80], [150, 60, -170, 60], [-160, 70, -150, 64], [0, 140, -230, 70], [-60, 120, -190, 54], [110, 110, -200, 60], [-130, 24, -120, 50], [140, 20, -110, 46], [30, 170, -160, 56], [-30, 200, -120, 60]], '#ffffff', '#cfe2ff');
  const r = rnd(4242);

  // --- ground: the city floor 3 units below the plaza, teal grid ---
  mesh(scene, new THREE.PlaneGeometry(600, 600), M(0xffffff, { map: stex('grnd', '#5ad8c8', 'rgba(255,255,255,.55)', 160, 160) }), 0, -3, 0, { rx: -PI / 2, cast: false });
  // --- the plaza: pastel tiles, terrace wall, railing, planters, lamps ---
  INK = true;
  mesh(scene, new THREE.BoxGeometry(22, 3, 16), M(0xffffff, { map: stex('tiles', '#ffa8cc|#ffe08a|#8ee8cc|#9cd0ff', '#8a6ad0', 11, 8) }), 0, -1.5, 2.6, { cast: false });
  mesh(scene, new THREE.BoxGeometry(22.1, 1, 16.1), Mc(C.teal), 0, -2.4, 2.6, { cast: false }); mesh(scene, new THREE.BoxGeometry(22.2, .25, 16.2), Mc(C.yellow), 0, -.15, 2.6, { cast: false });
  const plz = mesh(scene, new THREE.PlaneGeometry(22, 16), M(0xffffff, { map: stex('tiles', '#ffa8cc|#ffe08a|#8ee8cc|#9cd0ff', '#8a6ad0', 11, 8) }), 0, .002, 2.6, { rx: -PI / 2, cast: false });
  { const L = []; for (let x = -10.8; x <= 10.81; x += .9) L.push([x, .55, -4.5, 0, 0, [.07, 1.1, .07]]); instInk(scene, GEO.cylL, Mc(C.white), L, 1.15);
    [[1.12, C.teal, .11], [.62, C.pink, .06]].forEach(([y, c, t]) => mesh(scene, GEO.cylL, Mc(c), 0, y, -4.5, { rz: PI / 2, s: [t, 21.6, t], ink: 1.12 }));
    [-10.8, 10.8].forEach(x => { mesh(scene, GEO.cylL, Mc(C.teal), x, 1.12, 2.6, { rx: PI / 2, s: [.11, 14.2, .11], ink: 1.12 }); const L2 = []; for (let z = -4.5; z <= 9.6; z += .9) L2.push([x, .55, z, 0, 0, [.07, 1.1, .07]]); instInk(scene, GEO.cylL, Mc(C.white), L2, 1.15); }); }
  const planter = (x, z, s, flower, palm) => { const g = G(scene, x, 0, z); g.scale.setScalar(s); occAdd({ obj: g, c: [x, .8 * s, z], r: 1.1 * s });
    mesh(g, GEO.cyl, Mc(C.cream), 0, .35, 0, { s: [.9, .7, .9], ink: 1.04 }); mesh(g, GEO.tor, Mc(flower === C.pink ? C.teal : C.pink), 0, .62, 0, { rx: PI / 2, s: [.92, .92, .8], cast: false }); mesh(g, GEO.ico, Mc(0x4ac04a), 0, .9, 0, { s: [.8, .5, .8], ink: 1.04 });
    for (let k = 0; k < 5; k++) { const a = k * 1.26; mesh(g, GEO.sph, Mc(k % 2 ? flower : C.yellow), Math.cos(a) * .55, 1.18 + (k % 2) * .1, Math.sin(a) * .55, { s: .15 }); } };
  [[-4.6, -3.2, 1, C.pink], [4.6, -3.2, 1, C.orange], [-7.5, 1.5, 1.2, C.purple], [7.5, 1.5, 1.2, C.pink], [-6, 6.5, 1, C.orange], [6, 6.5, 1, C.purple], [-9.2, -2.8, 1.1, C.yellow], [9.2, -2.8, 1.1, C.pink]].forEach(([x, z, s, f]) => planter(x, z, s, f));
  palms(scene, [[-9.2, 1.1, -2.8, .62, .6], [9.2, 1.1, -2.8, .66, 2.4], [-8.8, 0, 4.5, .55, -.4], [8.6, 0, 4.2, .58, 3.6]]);
  const lamp = (x, z) => { const g = G(scene, x, 0, z); occAdd({ obj: g, c: [x, 1.5, z], r: .6 }); mesh(g, GEO.cylL, Mc(C.navy), 0, 1.3, 0, { s: [.07, 2.6, .07], ink: 1.2 }); mesh(g, GEO.tor, Mc(C.yellow), 0, 2.7, 0, { rx: PI / 2 + .2, s: .4, ink: 1.1 });
    mesh(g, GEO.sph, Emi(0xfff6c8), 0, 2.85, 0, { s: .24, cast: false }); const s = new THREE.Sprite(Glow('rgba(255,240,180,1)', .6)); s.position.y = 2.85; s.scale.setScalar(1.4); g.add(s); mesh(g, GEO.cylL, Mc(C.teal), 0, .1, 0, { s: [.3, .2, .3] }); };
  lamp(-3.8, -3.9); lamp(3.8, -3.9); lamp(-8.5, 8); lamp(8.5, 8);
  // a small ring-on-a-stick sculpture and a mini cone spire at the plaza corners
  { const g = G(scene, 6.4, 0, -3.8); occAdd({ obj: g, c: [6.4, 1.2, -3.8], r: .8 }); mesh(g, GEO.cylL, Mc(C.yellow), 0, 1.2, 0, { s: [.08, 2.4, .08], ink: 1.2 }); mesh(g, GEO.tor, Mc(C.green), 0, 1.6, 0, { rx: PI / 2, s: [.5, .5, 1.5], ink: 1.08 }); mesh(g, GEO.sph, Mc(C.purple), 0, 2.55, 0, { s: .24, ink: 1.06 }); mesh(g, GEO.cyl, Mc(C.navy), 0, .1, 0, { s: [.4, .2, .4] }); }
  coneSpire(scene, -6.4, 0, -3.7, 2.8, {});

  // --- the near ring: hero towers 8-16 units behind the plaza ---
  const spinners = [], floaters = [], stars = [];
  // VEGA tower: candy-striped column, yellow saucer, glass garden dome, gold ring and star; the big oval VEGA sign on its front
  { const g = G(scene, -2.8, -3, -14); P(g, GEO.cyl, C.cream, 0, .6, 0, { s: [2.4, 1.2, 2.4] }); P(g, GEO.cyl, M(0xffffff, { map: stex('candy', '#fff6ec', '#e8403a', 3, 4) }), 0, 8.5, 0, { s: [1.05, 15, 1.05] });
    saucer(g, 0, 6.5, 0, 2.6, C.orange, C.yellow); saucer(g, 0, 15.8, 0, 3.4, C.yellow, C.orange); gardenDome(g, 0, 16.2, 0, 2.8, 11, C.yellow);
    P(g, GEO.cylL, C.red, 0, 19.6, 0, { s: [.12, 1.5, .12] }); const rg = mesh(g, GEO.tor, goldMat, 0, 20.1, 0, { rx: PI / 2, s: [1.1, 1.1, 1.6], ink: 1.05 }); spinners.push(rg); const st = mesh(g, starGeo, goldMat, 0, 21.2, 0, { s: .9, ink: 1.05 }); stars.push(st);
    bandSign(g, 0, 18.1, 0, 2.7, 1.1, '#ff5aa8'); }
  const vg = vegaSign(scene, 2.4, 7.4, -15.2, 1.75, -.12);
  { const g = G(scene, 2.4, -3, -15.8); P(g, GEO.cyl, C.navy, 0, 4.4, 0, { s: [.35, 8.8, .35] }); P(g, GEO.cyl, C.teal, 0, .5, 0, { s: [1.6, 1, 1.6] }); }
  // left: stacked orange blocks with the giant game-controller sign, and a teal saucer tower
  const bt = blockTower(scene, -7.6, -12, { n: 6, w: 3.2, seed: 21 }); controllerSign(scene, -6.6, 6.6, -9.9, 1.35, .25);
  saucerTower(scene, -12.5, -10, { h: 14, r: 1.1, col: C.teal, rings: 3, top: 'dome', seed: 3, domeBase: C.orange });
  rocketTower(scene, -4.8, -8.6, { h: 7.5, r: 1.15, col: 0x46c46a, band: C.white, nose: C.orange, fin: C.yellow });
  // right: the headphone/telescope sculpture, a big garden dome on a yellow saucer, a ringed VEGA PUNK tower
  headphoneSculpture(scene, 8.6, -3, -13.5, 1.15);
  saucerTower(scene, 5.4, -9.2, { h: 6, r: .9, col: C.navy, rings: 1, top: 'dome', seed: 5, ringCol: C.yellow, domeBase: C.yellow });
  ringTower(scene, 13.2, -11, { n: 4, r: 2.2, tier: 3.2, cols: [C.white, C.cream, C.white, C.sky], disc: [C.sky, C.blue], cap: C.blue, band: 11, bandCol: '#2a9ae8' });
  rocketTower(scene, 10.2, -7.6, { h: 6.5, r: .95, col: C.pink, band: C.white, nose: C.yellow, fin: C.purple });
  coneSpire(scene, -10.2, -3, -7.2, 9, {});
  // side flanks so close and street shots stay busy at the frame edges
  saucerTower(scene, -16, -3, { h: 12, r: 1, col: C.purple, rings: 2, seed: 8, cap: C.pink, ball: C.yellow });
  blockTower(scene, 16.5, -3.5, { n: 5, w: 3, seed: 22, cols: [C.sky, C.teal, C.white, C.blue] });
  ufo(scene, -16, -3 + 12.5, -3, 3, { col: C.cream, rim: C.orange, dome: C.teal });
  ringTower(scene, -14.5, 6, { n: 3, r: 1.8, tier: 2.6, cols: [C.pink, C.white], disc: [C.yellow, C.orange], cap: C.purple, band: 6, bandCol: '#9a5ae8' });
  saucerTower(scene, 15, 5, { h: 9, r: 1, col: C.orange, rings: 2, top: 'dome', seed: 9, domeBase: C.teal });

  // --- mid ring: 18-40 units ---
  INK = false;
  const mid = [[-18, -22], [-10, -24], [-3, -28], [6, -24], [14, -22], [22, -18], [-24, -14], [26, -30], [-20, -34], [-9, -38], [11, -36], [20, -40], [-28, -26], [30, -16], [3, -40]];
  mid.forEach(([x, z], i) => { const k = i % 6, h = 9 + r() * 12, col = BODY[(i * 3 + 1) % BODY.length];
    if (k === 0) saucerTower(scene, x, z, { h, r: 1.1 + r() * .5, col, rings: 2, top: 'dome', seed: 30 + i, domeBase: [C.yellow, C.orange, C.pink][i % 3] });
    else if (k === 1) blockTower(scene, x, z, { n: 4 + (i % 3), w: 3 + r(), seed: 30 + i, cols: i % 2 ? [C.orange, C.yellow, 0xffa040] : [C.pink, C.lilac, C.white] });
    else if (k === 2) rocketTower(scene, x, z, { h: h * .8, r: 1.3 + r() * .4, col, band: C.white, nose: [C.red, C.orange, C.yellow][i % 3], fin: [C.yellow, C.purple, C.red][i % 3] });
    else if (k === 3) ringTower(scene, x, z, { n: 3 + (i % 2), r: 2 + r() * .6, tier: 3, cols: [C.white, col], disc: [C.sky, C.pink, C.yellow], cap: [C.blue, C.purple, C.teal][i % 3], band: i % 2 ? 7 : null });
    else if (k === 4) saucerTower(scene, x, z, { h, r: 1.2, col, rings: 3, seed: 30 + i, cap: [C.teal, C.pink, C.orange][i % 3], ball: C.red });
    else { const g = ufo(scene, x, -3 + h, z, 3.4 + r(), { col: C.cream, rim: [C.orange, C.pink, C.teal][i % 3], glass: i % 2 === 0, seed: 60 + i, dome: C.sky }); P(scene, GEO.cyl, col, x, -3 + h / 2, z, { s: [.8, h, .8] }); } });
  // floating UFO saucers
  [[-14, 15, -30, 3.2, true], [16, 18, -34, 3.6, false], [-26, 22, -52, 4, false], [30, 15, -46, 3.4, true], [-6, 26, -46, 2.6, false], [9, 11, -20, 2, false]].forEach(([x, y, z, R, gls], i) => {
    const g = ufo(scene, x, y, z, R, { col: [C.cream, C.white, C.yellow][i % 3], rim: [C.orange, C.teal, C.pink][i % 3], belly: [C.sky, C.lilac, C.teal][i % 3], glass: gls, seed: 80 + i, dome: [C.teal, C.pink, C.orange][i % 3] });
    const sp = new THREE.Sprite(Glow('rgba(160,240,255,1)', .35)); sp.position.y = -R * .4; sp.scale.set(R * 1.4, R * .8, 1); g.add(sp); floaters.push([g, y, i]); });

  // --- the purple flask tower (PUNK), its smoke and the spiral rail ---
  const FX = 0, FZ = -68, FY = -3, FS = 1.5;
  { const g = G(scene, FX, FY, FZ); g.scale.setScalar(FS); const pts = [[0, 0], [7.4, 0], [7.6, 1.2], [7.4, 2.4], [7.2, 3.6], [8.6, 4.4], [9.6, 7], [9.8, 10], [9.2, 13], [7.6, 15.6], [5, 17.6], [2.8, 18.8], [2.2, 20], [2.1, 23.4], [2.7, 23.8], [2.8, 24.6], [2.0, 24.9], [0, 24.9]].map(([a, b]) => new THREE.Vector2(a, b));
    P(g, new THREE.LatheGeometry(pts, 48), M(C.purple, { emissive: 0x2a0a50, emissiveIntensity: .25 }), 0, 0, 0, { ink: 1.012 });
    P(g, GEO.cyl, M(0xffffff, { map: stex('port', '#5a3aa8', '#ffd0ff', 12, 1) }), 0, 1.8, 0, { s: [7.65, 3.6, 7.65] }); mesh(g, GEO.tor, Mc(C.lilac), 0, 3.7, 0, { rx: PI / 2, s: [8.4, 8.4, 3], cast: false });
    const pk = ttex(1024, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = F(800, 120, 'Garamond'); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#efe0ff'; x.strokeStyle = '#3a1a6a'; x.lineWidth = 8; ['P', 'U', 'N', 'K'].forEach((c, i) => { x.strokeText(c, 330 + i * 120, h / 2 + 6); x.fillText(c, 330 + i * 120, h / 2 + 6); }); }, null);
    mesh(g, new THREE.CylinderGeometry(9.75, 9.75, 3, 64, 1, true), new THREE.MeshBasicMaterial({ map: pk, transparent: true, depthWrite: false, toneMapped: false }), 0, 12.6, 0, { cast: false, ry: PI });
    mesh(g, GEO.torT, Mc(C.lilac), 0, 23.6, 0, { rx: PI / 2, s: [2.6, 2.6, 4], cast: false }); }
  // spiral rail from the flask neck up to the cloud
  const railPts = []; for (let i = 0; i <= 80; i++) { const k = i / 80, a = k * PI * 2.6 + .6, rr = 4.2 + k * 6; railPts.push(new THREE.Vector3(FX + Math.cos(a) * rr + k * 8, FY + 24.5 * FS + k * 22, FZ + Math.sin(a) * rr * .8 - k * 6)); }
  const railC = new THREE.CatmullRomCurve3(railPts); mesh(scene, new THREE.TubeGeometry(railC, 240, .16, 6, false), M(0xd8f080), 0, 0, 0, { cast: false });
  { const L = []; for (let i = 0; i < 90; i++) { const k = i / 89, p = railC.getPointAt(k), tg = railC.getTangentAt(k); L.push([p.x, p.y, p.z, Math.atan2(tg.x, tg.z), 0, [.7, .1, .16], 0, i % 2 ? C.yellow : 0x8ad860]); } instInk(scene, GEO.box, M(0xffffff), L, 0); }
  // rising smoke: puffs drifting up from the neck into a column that feeds the cloud
  const smokeN = 34, smokeIM = new THREE.InstancedMesh(GEO.ico, M(0xffffff, { emissive: 0x8a96b8, emissiveIntensity: .35 }), smokeN); scene.add(smokeIM); const sd = new THREE.Object3D();
  const smokeUp = t => { for (let i = 0; i < smokeN; i++) { const k = ((i / smokeN) + t * .025) % 1, y = FY + 25 * FS + k * 22, s = .9 + k * 2.4 + Math.sin(i * 7.3) * .3; sd.position.set(FX + Math.sin(i * 2.1 + t * .3) * (1 + k * 3), y, FZ + Math.cos(i * 1.7) * (1 + k * 2)); sd.scale.setScalar(s * (k < .08 ? k / .08 : 1)); sd.rotation.set(i, i * 2, 0); sd.updateMatrix(); smokeIM.setMatrixAt(i, sd.matrix); } smokeIM.instanceMatrix.needsUpdate = true; };
  smokeUp(0); ups.push(t => smokeUp(t));

  // --- far city: dense instanced skyline (boxes, cylinders, dome caps, saucer caps) and a hazy blue backdrop ---
  { const BX = [], CY = [], DM = [], SC = [], WIN = [];
    const busy = [[-2.8, -14, 5], [8.6, -13.5, 4], [-7.6, -12, 4], [FX, FZ, 13], [-12.5, -10, 3], [13.2, -11, 4], [5.4, -9.2, 3], ...mid.map(([x, z]) => [x, z, 4.5])];
    const free = (x, z, m = 0) => busy.every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br + m);
    for (let i = 0; i < 520; i++) { const a = -PI * .5 + (r() - .5) * PI * 1.9, d = 18 + Math.pow(r(), .7) * 85, x = Math.sin(a) * d * 1.25, z = -Math.cos(a) * d - 4; if (z > -14 && Math.abs(x) < 20) continue; if (!free(x, z)) continue;
      const near = d < 40, h = (near ? 3 : 5) + r() * (near ? 9 : 16), w = 1.6 + r() * 2.6, c = BODY[(r() * BODY.length) | 0], t = r();
      if (t < .45) { BX.push([x, -3 + h / 2, z, r() * 3, 0, [w, h, w * (.7 + r() * .5)], 0, c]); if (r() < .5) DM.push([x, -3 + h, z, 0, 0, [w * .5, w * .45, w * .5], 0, BODY[(r() * BODY.length) | 0]]); }
      else { CY.push([x, -3 + h / 2, z, 0, 0, [w * .5, h, w * .5], 0, c]); if (r() < .55) SC.push([x, -3 + h * (.6 + r() * .4), z, 0, 0, [w * 1.2, w * .22, w * 1.2], 0, BODY[(r() * BODY.length) | 0]]); DM.push([x, -3 + h, z, 0, 0, [w * .55, w * .5, w * .55], 0, BODY[(r() * BODY.length) | 0]]); } }
    const wt = stex('grid', '#ffffff', '#bfe8ff', 2, 3);
    instInk(scene, GEO.box, M(0xffffff, { map: wt }), BX, 0); instInk(scene, GEO.cylL, M(0xffffff, { map: stex('port', '#ffffff', '#a8eeff', 4, 3) }), CY, 0); instInk(scene, GEO.hemi, M(0xffffff), DM, 0); instInk(scene, GEO.sph, M(0xffffff), SC, 0);
    // hazy skyline wall far back
    const HZ = []; for (let i = 0; i < 90; i++) { const x = -150 + i * 3.4 + r() * 2, z = -120 - r() * 30, h = 10 + r() * 26; HZ.push([x, -3 + h / 2, z, 0, 0, [3 + r() * 4, h, 4], 0, [0x8aa8e0, 0x9ab4ea, 0x7a98d8][i % 3]]); }
    instInk(scene, GEO.box, M(0xffffff, { fog: true }), HZ, 0); }
  // palms through the city
  { const L = []; for (let i = 0; i < 46; i++) { const a = (r() - .5) * PI * 1.6, d = 13 + r() * 45, x = Math.sin(a) * d * 1.2, z = -Math.cos(a) * d - 3; if (z > -6 && Math.abs(x) < 12) continue; L.push([x, -3, z, .7 + r() * .5, r() * 6]); }
    L.push([3.5, -3, -7.5, .75, 1], [-2.8, -3, -7.2, .7, 4], [7.2, -3, -6.8, .8, 2], [-13.5, -3, -5, .9, 5]); palms(scene, L); }

  // --- gold coin-ring chains swooping between towers ---
  const chains = [[[-12.5, 14.5, -10], [-6, 9, -14], [-2.8, 20, -14]], [[-2.8, 19, -14], [5, 14, -16], [13.2, 17.5, -11]], [[-30, 12, -30], [-14, 18, -30], [-6, 26, -46], [12, 22, -40], [30, 15, -46]],
    [[-20, 30, -60], [-6, 34, -55], [FX, 26, FZ + 4]], [[13.2, 17, -11], [20, 20, -25], [16, 18, -34]], [[-16, 10, -3], [-14, 13, -18], [-12.5, 14, -10]], [[4, 32, -58], [16, 36, -66], [30, 40, -74]]];
  const coins = []; chains.forEach(ch => { const cv = new THREE.CatmullRomCurve3(ch.map(p => new THREE.Vector3(...p))), n = Math.round(cv.getLength() / 1.15); for (let i = 0; i <= n; i++) { const k = i / n, p = cv.getPointAt(k), tg = cv.getTangentAt(k); coins.push([p, Math.atan2(tg.x, tg.z) + PI / 2, coins.length]); } });
  const coinIM = new THREE.InstancedMesh(new THREE.TorusGeometry(.42, .1, 8, 24), goldMat, coins.length); coinIM.castShadow = true; scene.add(coinIM); const cd = new THREE.Object3D();
  const coinUp = (t, sp) => { coins.forEach(([p, ry, i]) => { cd.position.set(p.x, p.y + Math.sin(t * 1.5 + i * .35) * .12, p.z); cd.rotation.set(0, ry + t * 1.6 * sp + i * .25, 0); cd.updateMatrix(); coinIM.setMatrixAt(i, cd.matrix); }); coinIM.instanceMatrix.needsUpdate = true; };
  coinUp(0, 1);

  // --- Punk Records: cumulus cloud layer, the cracked lilac egg, palms on top, data blocks orbiting, the ØG6 line ---
  const PR = new THREE.Vector3(0, 87, -86), CY0 = 62;
  { const L = []; const cm = M(0xffffff, { emissive: 0x9ab0d8, emissiveIntensity: .3, fog: false });
    for (let i = 0; i < 150; i++) { const a = r() * PI * 2, q = Math.sqrt(r()), x = Math.cos(a) * q * 52, z = PR.z + Math.sin(a) * q * 26, c = 1 - q; const s = 6 + c * 9 + r() * 4;
      L.push([x, CY0 - 3 + c * 4 + r() * 2, z, r() * 6, 0, [s * 1.15, s * .5, s], 0, r() < .3 ? 0xeef4ff : 0xffffff]); }
    for (let i = 0; i < 40; i++) { const a = r() * PI * 2, x = Math.cos(a) * (40 + r() * 16), z = PR.z + Math.sin(a) * (18 + r() * 10); L.push([x, CY0 - 4 + r() * 5, z, r() * 6, 0, [4 + r() * 4, 3 + r() * 2, 4 + r() * 3], 0, 0xffffff]); }
    for (let i = 0; i < 8; i++) { const k = i / 8; L.push([FX + Math.sin(i * 2.4) * (2 + k * 3), CY0 - 4 - (1 - k) * 6, FZ - 4 - k * 6, r() * 6, 0, 3.5 + k * 4, 0, 0xffffff]); }
    instInk(scene, GEO.ico, cm, L, 0); }
  const egg = G(scene, PR.x, PR.y, PR.z); const ER = 16;
  mesh(egg, eggShellGeo(ER, 77), M(0xffffff, { map: shellTex(), side: THREE.FrontSide, fog: false, emissive: 0x3a1a6a, emissiveIntensity: .18 }), 0, 0, 0, { ink: 1.012 });
  mesh(egg, eggShellGeo(ER * .985, 77), M(0xffffff, { map: innerTex(), side: THREE.BackSide, fog: false, emissive: 0x2a1060, emissiveIntensity: .6 }), 0, 0, 0, { cast: false });
  { const rec = recTex(); const m = mesh(egg, new THREE.CylinderGeometry(ER * 1.02, ER * 1.02, 4.4, 48, 1, true, -PI * .32, PI * .64), new THREE.MeshBasicMaterial({ map: rec, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.FrontSide }), 0, 2, 0, { cast: false, ry: 0 });
    mesh(egg, new THREE.CylinderGeometry(ER * 1.005, ER * 1.005, 5.6, 48, 1, true, -PI * .34, PI * .68), new THREE.MeshBasicMaterial({ color: 0x1a1048, transparent: true, opacity: .8, fog: false }), 0, 2, 0, { cast: false }); }
  // the core building inside the crack, little domes on the cloud
  { const g = G(egg, 0, -6, 0); P(g, GEO.cyl, C.white, 0, 3, 0, { s: [3, 6, 3] }); saucer(g, 0, 6, 0, 5, C.red, C.white); P(g, GEO.hemi, C.cream, 0, 6.6, 0, { s: 3 }); P(g, GEO.sph, C.red, 0, 10, 0, { s: .8 });
    [[-8, 0, 6], [7, 0, 7], [-11, 0, -2], [10, 0, -4]].forEach(([x, y, z], i) => { P(g, GEO.cyl, C.white, x, 1, z, { s: [.8, 2, .8] }); P(g, GEO.hemi, [C.red, C.sky, C.pink, C.teal][i], x, 2, z, { s: 1.5 }); }); }
  palms(scene, [[-14, CY0 + 3, PR.z + 12, 1.3, 1], [-9, CY0 + 4, PR.z + 15, 1.1, 3], [10, CY0 + 4, PR.z + 15, 1.2, 4], [15, CY0 + 3, PR.z + 11, 1.4, 2], [-20, CY0 + 2, PR.z + 6, 1.2, 5], [20, CY0 + 2, PR.z + 5, 1.2, 0], [4, CY0 + 5, PR.z + 17, .9, 2.5], [-4, CY0 + 5, PR.z + 17, .9, .5]]);
  const og = mesh(scene, new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.MeshBasicMaterial({ map: ogTex(), transparent: true, depthWrite: false, toneMapped: false, fog: false }), 0, CY0 - 6, PR.z, { cast: false, ry: PI, s: [58, 5, 35] }); og.renderOrder = 3;
  // data blocks: blue tetromino clusters orbiting the egg's crown
  const blocks = G(scene, PR.x, PR.y + 12, PR.z); { const BL = [], shapes = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]]];
    for (let c = 0; c < 44; c++) { const a = c / 44 * PI * 2 + r() * .15, rr = 19 + r() * 6, y = Math.sin(a * 2) * 3 + (r() - .5) * 4, sh = shapes[(r() * 5) | 0], s = 1.3 + r() * .6, ry = -a + PI / 2;
      sh.forEach(([u, v], k) => { const lx = (u - 1) * s, ly = v * s; BL.push([Math.cos(a) * rr + Math.cos(ry) * lx, y + ly, Math.sin(a) * rr - Math.sin(ry) * lx, ry, 0, s * .94, 0, k % 2 ? 0x3a86e8 : 0x58a8f4]); });
      if (r() < .5) BL.push([Math.cos(a) * rr, y + 3 * s, Math.sin(a) * rr, ry, 0, s * .6, 0, 0x9ad0ff]); }
    instInk(blocks, GEO.box, M(0xffffff, { fog: false, emissive: 0x1a3a8a, emissiveIntensity: .35 }), BL, 1.06); }

  // --- flying cars and drones crossing the sky ---
  const cars = [[C.red, 16, -22, .9, 0], [C.yellow, 24, -38, -.7, 40], [C.pink, 12, -16, .6, 80], [C.teal, 30, -60, -.5, 20]].map(([c, y, z, sp, off]) => { const g = G(scene, 0, y, z);
    mesh(g, new THREE.CapsuleGeometry(.5, 1.4, 6, 12), Mc(c), 0, 0, 0, { rz: PI / 2, ink: 1.06 }); mesh(g, GEO.hemi, glassMat, .2, .25, 0, { s: [.6, .5, .45] }); mesh(g, GEO.cylL, Mc(C.white), -.3, -.45, 0, { rz: PI / 2, s: [.12, 2.2, .12] });
    const fl = new THREE.Sprite(Glow('rgba(140,240,255,1)', .8)); fl.position.set(-1.3 * Math.sign(sp), 0, 0); fl.scale.setScalar(1.1); g.add(fl); if (sp < 0) g.rotation.y = PI; return [g, y, sp, off]; });

  // --- per-frame motion ---
  ups.push((t, sh, lt) => { const o = (sh && sh.o) || {}, sp = av(o.spin, lt, 1), ob = av(o.orbit, lt, 1), gk = av(o.glow, lt, 1);
    if (!redrawn && document.fonts && document.fonts.check(F(900, 76, 'Nunito'))) { redrawn = true; REDRAW.forEach(f => f()); }
    coinUp(t, sp); spinners.forEach((m, i) => m.rotation.z = t * (1.2 + i * .3)); stars.forEach((m, i) => m.rotation.y = t * .9 + i);
    floaters.forEach(([g, y, i]) => { g.position.y = y + Math.sin(t * .9 + i * 1.7) * .7; g.rotation.y = t * .25 * (i % 2 ? 1 : -1); g.rotation.z = Math.sin(t * .7 + i) * .04; });
    blocks.rotation.y = t * .05 * ob; blocks.position.y = PR.y + 12 + Math.sin(t * .6) * .6;
    BANDS.forEach((tx, i) => tx.offset.x = t * .04 * (i % 2 ? 1 : -1));
    vg.userData.glow.material.opacity = (.45 + .15 * Math.sin(t * 3)) * gk;
    cars.forEach(([g, y, s, off]) => { const span = 140, k = (((t * s * 7 + off) % span) + span) % span - span / 2; g.position.x = k; g.position.y = y + Math.sin(t * 1.3 + off) * .4; });
    egg.rotation.y = Math.sin(t * .1) * .03; });

  scene.userData.occ = occReset();
  return { scene, tint: 0xffffff, rim: 'rgba(255,240,220,.8)', rimDir: 1, update(t, sh, lt) { ups.forEach(f => f(t, sh, lt)); } }; }

export const EGGCITY = { egghead: eggCity };
