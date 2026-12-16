// MR03 sets (Home Alone): the snowy street with the family's big brick house, the treehouse and the zip line; the inside of the house
// (two-storey hall with the staircase, the tree, the dinner table); the neighbour's house next door (furniture under sheets); the attic; the plane;
// the airport desk; the snowy road with the polka band's van; the church. Original layouts built from the story; no film sets copied.
// Every set takes o.things: a list of loose animated props {k, p:[x,y,z], r:[rx,ry,rz], s} (any value can be an A() tween or K() keys),
// so traps (a falling iron, swinging paint cans, a glowing door handle, a flame) are staged per shot.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, particles, ctex, inst, glowTex, pine } from './sets3d.js';
import { planks, woodGrain } from './drawtex.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lightPool } from './kit.js';
import { PROPS3D } from './props3d.js';

const ease = (e, x) => e === 'lin' ? x : e === 'i' ? x * x : e === 'o' ? 1 - (1 - x) * (1 - x) : x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function V(v, lt, d = 0) { if (v == null) return d; if (typeof v !== 'object' || Array.isArray(v)) return v;
  if ('a' in v) { const x = Math.min(1, Math.max(0, (lt - v.t0) / ((v.t1 - v.t0) || 1e-6))); return v.a + (v.b - v.a) * ease(v.e, x); }
  if (v.k) { const k = v.k; if (lt <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (lt < k[i + 1][0]) { const x = (lt - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * ease(v.e, x); } return k[k.length - 1][1]; }
  return d; }
const opt = (sh, key) => (sh && sh.o && sh.o[key]) ?? null;
const basic = (map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map, toneMapped: false }, o));
const sprite = (col, s, x, y, z, par) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(col), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s); par.add(m); return m; };
const PB = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c }, o));

// ---------- textures ----------
const snowTex = (seed = 1) => ctex(512, 512, (x, w, h) => { x.fillStyle = '#eef3f8'; x.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 500; i++) { x.fillStyle = r() < .5 ? 'rgba(170,190,215,.18)' : 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 30, 3 + r() * 10, r() * 3, 0, 7); x.fill(); } }, [20, 20]);
const brickTex = (base = '#8a3a2c') => ctex(256, 256, (x, w, h) => { x.fillStyle = '#d8ccbc'; x.fillRect(0, 0, w, h); const r = rnd(9); for (let row = 0; row < 16; row++) for (let c = -1; c < 5; c++) { const bx = c * 64 + (row % 2) * 32, by = row * 16; x.fillStyle = base; x.globalAlpha = .85 + r() * .15; x.fillRect(bx + 2, by + 2, 60, 12); } x.globalAlpha = 1; }, [4, 3]);
const sidingTex = (base, line) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 22) { x.fillStyle = line; x.fillRect(0, y, w, 3); } }, [3, 2]);
const paperTex = (base, stripe) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 32) { x.fillStyle = stripe; x.fillRect(i, 0, 10, h); } x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 60; i++) x.fillRect((i * 37) % w, (i * 71) % h, 6, 6); }, [6, 2]);
const asphalt = () => ctex(512, 128, (x, w, h) => { x.fillStyle = '#4a4c52'; x.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.07)'; x.fillRect(r() * w, r() * h, 2, 2); } x.fillStyle = '#e8c85a'; for (let i = 0; i < w; i += 64) x.fillRect(i, h / 2 - 2, 36, 4); }, [10, 1]);
const carpetTex = (base) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 2000; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)'; x.fillRect(r() * w, r() * h, 2, 2); } }, [6, 6]);
const glassTex = (seed) => ctex(256, 512, (x, w, h) => { const r = rnd(seed), cols = ['#c83a3a', '#2a6ac8', '#e8b83a', '#3a9a5a', '#8a3ac8']; for (let i = 0; i < 40; i++) { x.fillStyle = cols[Math.floor(r() * 5)]; x.beginPath(); x.moveTo(r() * w, r() * h); x.lineTo(r() * w, r() * h); x.lineTo(r() * w, r() * h); x.fill(); } x.strokeStyle = '#1a1414'; x.lineWidth = 6; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(r() * w, 0); x.lineTo(r() * w, h); x.stroke(); } x.fillStyle = '#1a1414'; x.fillRect(0, 0, w, 10); }, null);
const tvTex = () => ctex(256, 192, (x, w, h) => { x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3a44'; x.fillRect(20, 30, w - 40, h - 60); x.fillStyle = '#111'; x.beginPath(); x.ellipse(w * .35, h * .5, 26, 46, 0, 0, 7); x.fill(); x.fillRect(w * .55, h * .42, 70, 10); x.fillStyle = 'rgba(200,220,255,.14)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1); }, null);
const boardTex = () => ctex(512, 320, (x, w, h) => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, w, h); x.font = '700 30px monospace'; x.fillStyle = '#ffd86a'; x.fillText('DEPARTURES', 20, 40); [['CHICAGO', 'FULL'], ['CHICAGO', 'FULL'], ['NEW YORK', 'FULL'], ['DALLAS', 'FULL'], ['SCRANTON', 'BOARDING']].forEach(([c, s], i) => { x.fillStyle = '#f2f2ea'; x.fillText(c, 20, 96 + i * 48); x.fillStyle = s === 'FULL' ? '#ff5a4a' : '#6aff8a'; x.fillText(s, 330, 96 + i * 48); }); }, null);
const signTex = (txt, bg, fg) => ctex(512, 128, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = '900 68px Inter, sans-serif'; x.textAlign = 'center'; x.fillText(txt, w / 2, 90); }, null);

// ---------- hand props for the paper rig (built along +y from the grip) ----------
Object.assign(PROPS3D, {
  shovel: (par) => { const g = new THREE.Group(); par.add(g); const s = new THREE.Mesh(new THREE.CylinderGeometry(.018, .02, 1.2, 8), PB(0x8a6a44)); s.position.y = .3; g.add(s); const b = new THREE.Mesh(new THREE.BoxGeometry(.32, .36, .03), PB(0x5a6a7a)); b.position.y = .98; g.add(b); return g; },
  bbgun: (par) => { const g = new THREE.Group(); par.add(g); const st = new THREE.Mesh(new THREE.BoxGeometry(.04, .2, .06), PB(0x7a4a2a)); st.position.y = -.05; g.add(st); const br = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .5, 8), PB(0x2a2a2e)); br.position.y = .28; g.add(br); return g; },
  blowtorch: (par) => { const g = new THREE.Group(); par.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .18, 12), PB(0xc83a2a)); c.position.y = .06; g.add(c); const n = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .14, 8), PB(0xb8b8b0)); n.position.y = .22; g.add(n);
    const f = new THREE.Mesh(new THREE.ConeGeometry(.04, .26, 10), new THREE.MeshBasicMaterial({ color: 0x6ab8ff, transparent: true, opacity: .85 })); f.position.y = .42; g.add(f); return g; },
  crowbar: (par) => { const g = new THREE.Group(); par.add(g); const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .6, 6), PB(0x3a3a3e)); s.position.y = .25; g.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 6, 10, 3.2), PB(0x3a3a3e)); h.position.y = .55; g.add(h); return g; },
  pizzaSlice: (par) => { const g = new THREE.Group(); par.add(g); const s = new THREE.Mesh(new THREE.ConeGeometry(.09, .2, 3), PB(0xf2c860)); s.scale.z = .15; s.position.y = .1; g.add(s); return g; },
  spider: (par) => { const g = new THREE.Group(); par.add(g); spiderMesh(g, .7); g.position.y = .05; return g; },
  wreath: (par) => { const g = new THREE.Group(); par.add(g); const w = new THREE.Mesh(new THREE.TorusGeometry(.1, .035, 8, 18), PB(0x2a7a3a)); w.position.y = .1; g.add(w); return g; },
});
function spiderMesh(g, s = 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(.05 * s, 12, 10), PB(0x2a1e18)); b.scale.set(1.2, .7, 1); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.032 * s, 10, 8), PB(0x3a2a20)); h.position.x = .06 * s; g.add(h);
  for (let i = 0; i < 8; i++) { const sd = i < 4 ? 1 : -1, a = (i % 4 - 1.5) * .45; const l = new THREE.Mesh(new THREE.CylinderGeometry(.006 * s, .006 * s, .14 * s, 5), PB(0x2a1e18)); l.position.set(Math.sin(a) * .04 * s, .02 * s, sd * .07 * s); l.rotation.set(sd * 1.0, 0, a); g.add(l); } }

// ---------- loose animated props (o.things) ----------
const BUILD = {
  iron: (p) => { const g = new THREE.Group(); p.add(g); const b = new THREE.Mesh(new RoundedBoxGeometry(.28, .1, .14, 2, .03), PB(0xd8dce0)); g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 6, 12, Math.PI), PB(0x3a7ac8)); h.position.y = .05; g.add(h); return g; },
  paintCan: (p) => { const g = new THREE.Group(); p.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .26, 16), PB(0xd8d8dc)); g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(.132, .132, .1, 16), PB(0x3a6ac8)); g.add(l);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 4, 4), PB(0x8a7a5a)); rope.position.y = 2.13; g.add(rope); return g; },
  knob: (p) => { const g = new THREE.Group(); p.add(g); const k = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff6a2a, toneMapped: false })); g.add(k); g.add(sprite('rgba(255,110,40,1)', .5, 0, 0, .02, g)); return g; },
  flame: (p) => { const g = new THREE.Group(); p.add(g); const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .9, toneMapped: false })); c.position.y = .2; g.add(c); g.add(sprite('rgba(255,150,60,1)', 1.2, 0, .2, 0, g)); return g; },
  spider: (p) => { const g = new THREE.Group(); p.add(g); spiderMesh(g, 2.2); return g; },
  ornaments: (p) => { const g = new THREE.Group(); p.add(g); const r = rnd(77); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshPhysicalMaterial({ color: [0xd83a3a, 0x3a8ad8, 0xe8c040, 0x3ab85a][i % 4], metalness: .6, roughness: .2 })); b.position.set((r() - .5) * .9, .05, (r() - .5) * .5); g.add(b); } return g; },
  ice: (p) => { const g = new THREE.Group(); p.add(g); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshPhysicalMaterial({ color: 0xcce8ff, transparent: true, opacity: .55, roughness: .05 })); s.rotation.x = -Math.PI / 2; g.add(s); return g; },
  shovel: (p) => { const g = new THREE.Group(); p.add(g); PROPS3D.shovel(g); return g; },
  burst: (p) => { const g = new THREE.Group(); p.add(g); g.add(sprite('rgba(255,240,200,1)', 1, 0, 0, 0, g)); return g; },
  cutout: (p) => { const g = new THREE.Group(); p.add(g); const t = ctex(128, 256, (x, w, h) => { x.fillStyle = '#c8a46a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a3a'; x.beginPath(); x.arc(w / 2, 50, 30, 0, 7); x.fill(); x.fillRect(30, 80, 68, 120); x.fillRect(34, 200, 22, 56); x.fillRect(72, 200, 22, 56); }, null);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.0), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide, transparent: true, alphaTest: .1 })); m.position.y = .5; g.add(m); return g; },
  pizza: (p) => { const g = new THREE.Group(); p.add(g); const bx = new THREE.Mesh(new THREE.BoxGeometry(.5, .04, .5), PB(0xe8dcc4)); g.add(bx); const pz = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .03, 24), PB(0xf2c860)); pz.position.y = .03; g.add(pz); return g; },
  puddle: (p) => { const g = new THREE.Group(); p.add(g); const s = new THREE.Mesh(new THREE.CircleGeometry(.6, 20), new THREE.MeshPhysicalMaterial({ color: 0x6a9ac8, transparent: true, opacity: .75, roughness: .05 })); s.rotation.x = -Math.PI / 2; g.add(s); return g; },
  milk: (p) => { const g = new THREE.Group(); p.add(g); const s = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), PB(0xfafaf6)); s.rotation.x = -Math.PI / 2; s.scale.set(1.6, 1, 1); g.add(s); return g; },
};
function thingsLayer(scene) { const pool = {}; return (sh, lt) => { Object.values(pool).forEach(arr => arr.forEach(m => m.visible = false)); const list = opt(sh, 'things') || []; const used = {};
  list.forEach(T => { const k = T.k; used[k] = (used[k] || 0) + 1; const arr = pool[k] = pool[k] || []; let m = arr[used[k] - 1]; if (!m) { m = BUILD[k](scene); arr.push(m); }
    m.visible = V(T.on, lt, 1) > .5; const p = T.p || [0, 0, 0], r = T.r || [0, 0, 0]; m.position.set(V(p[0], lt), V(p[1], lt), V(p[2], lt)); m.rotation.set(V(r[0], lt), V(r[1], lt), V(r[2], lt)); m.scale.setScalar(V(T.s, lt, 1)); }); }; }

// ---------- pieces ----------
// a snowy pitched roof as a triangular prism (ridge along x), with a snow cap
function gable(par, w, d, h, col, x, y, z, snow = true) { const s = new THREE.Shape(); s.moveTo(-d / 2 - .4, 0); s.lineTo(0, h); s.lineTo(d / 2 + .4, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w + .6, bevelEnabled: false }); geo.translate(0, 0, -(w + .6) / 2); const r = mesh(par, geo, M(col), x, y, z, { ry: Math.PI / 2, ink: 1.01 });
  if (snow) { const s2 = new THREE.Shape(); s2.moveTo(-d / 2 - .45, -.02); s2.lineTo(0, h + .02); s2.lineTo(d / 2 + .45, -.02); s2.lineTo(d / 2 + .2, .18); s2.lineTo(0, h - .25); s2.lineTo(-d / 2 - .2, .18); s2.closePath();
    const g2 = new THREE.ExtrudeGeometry(s2, { depth: w + .7, bevelEnabled: false }); g2.translate(0, .12, -(w + .7) / 2); mesh(par, g2, M(0xf6f9fc), x, y, z, { ry: Math.PI / 2, cast: false }); } return r; }
let LITW = null;
function windowBox(par, x, y, z, w, h, lit, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); mesh(g, new THREE.BoxGeometry(w + .2, h + .2, .12), M(0xf4f2ec), 0, 0, 0, { cast: false });
  const glass = mesh(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: lit ? 0xffd890 : 0x2a3448 }), 0, 0, .07, { cast: false }); if (lit && LITW) LITW.push(glass); mesh(g, new THREE.BoxGeometry(.06, h, .03), M(0xf4f2ec), 0, 0, .09, { cast: false }); mesh(g, new THREE.BoxGeometry(w, .06, .03), M(0xf4f2ec), 0, 0, .09, { cast: false });
  [-1, 1].forEach(sd => mesh(g, new THREE.BoxGeometry(.35, h + .2, .06), M(0x2a3a2a), sd * (w / 2 + .3), 0, .02, { cast: false })); return glass; }
function lightString(par, a, b, n, store) { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI * 6) * .03, z = a[2] + (b[2] - a[2]) * k;
  const col = ['rgba(255,70,60,1)', 'rgba(80,255,110,1)', 'rgba(255,220,80,1)', 'rgba(90,170,255,1)'][i % 4]; mesh(par, new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(col.replace('rgba', 'rgb').replace(',1)', ')')) }), x, y, z, { cast: false }); store.push(sprite(col, .45, x, y, z + .02, par)); } }
function xmasTree(par, x, z, s = 1, store) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); mesh(g, new THREE.CylinderGeometry(.08, .1, .4, 8), M(0x5a3a22), 0, .2, 0);
  [[1.0, 1.1, .5], [.8, 1.0, 1.2], [.6, .9, 1.85], [.38, .7, 2.4]].forEach(([r, h, y]) => mesh(g, new THREE.ConeGeometry(r, h, 14), M(0x2a6a3a), 0, y, 0, { ink: 1.03 }));
  const st = mesh(g, new THREE.OctahedronGeometry(.14), new THREE.MeshBasicMaterial({ color: 0xffe070 }), 0, 2.85, 0, { cast: false }); const r = rnd(31 + x);
  for (let i = 0; i < 26; i++) { const y = .4 + r() * 2.2, rad = (1 - (y - .3) / 2.5) * .95, a = r() * 7; const col = ['rgba(255,70,60,1)', 'rgba(255,220,80,1)', 'rgba(90,170,255,1)', 'rgba(255,255,255,1)'][i % 4];
    mesh(g, new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshPhysicalMaterial({ color: [0xd83a3a, 0xe8c040, 0x3a8ad8, 0xf0f0f0][i % 4], metalness: .5, roughness: .25 }), Math.cos(a) * rad, y, Math.sin(a) * rad, { cast: false }); if (store) store.push(sprite(col, .35, Math.cos(a) * rad * s + x, y * s, Math.sin(a) * rad * s + z, par)); }
  for (let i = 0; i < 5; i++) mesh(g, new RoundedBoxGeometry(.32, .24, .32, 2, .03), M([0xc83a3a, 0x3a6ac8, 0xe8c040, 0x3a9a5a, 0xf0e8dc][i]), Math.cos(i * 1.3) * .7, .12, Math.sin(i * 1.3) * .7, { ry: i, ink: 1.03 });
  occAdd({ obj: g, c: [x, 1.4 * s, z], r: 1.1 * s, tall: true }); return g; }
function snowPine(par, x, z, s, seed) { pine(par, x, z, s, seed); const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); [[1.5, 2.2], [1.1, 3.4], [.7, 4.4]].forEach(([r, y]) => mesh(g, new THREE.ConeGeometry(r * s * .9, .5 * s, 10), M(0xf4f8fc), 0, y * s, 0, { cast: false })); }
function van(par, x, z, ry, col, sign) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); mesh(g, new RoundedBoxGeometry(5.2, 2.0, 2.1, 3, .2), M(col), 0, 1.35, 0, { ink: 1.02 }); mesh(g, new RoundedBoxGeometry(1.4, 1.1, 2.0, 3, .15), M(col), 2.9, .95, 0, { ink: 1.02 });
  mesh(g, new THREE.PlaneGeometry(1.0, .7), new THREE.MeshBasicMaterial({ color: 0x3a4a5a }), 3.61, 1.2, 0, { ry: Math.PI / 2, cast: false }); [[-1.7, 1], [1.8, 1], [-1.7, -1], [1.8, -1]].forEach(([wx, s]) => mesh(g, new THREE.CylinderGeometry(.42, .42, .3, 16), M(0x1a1a1c), wx, .42, s * 1.0, { rx: Math.PI / 2 }));
  for (let i = 0; i < 3; i++) [-1, 1].forEach(s => mesh(g, new THREE.PlaneGeometry(1.0, .6), new THREE.MeshBasicMaterial({ color: 0x3a4a5a }), -1.8 + i * 1.3, 1.75, s * 1.06, { ry: s < 0 ? Math.PI : 0, cast: false }));
  if (sign) [-1, 1].forEach(s => mesh(g, new THREE.PlaneGeometry(3.2, .7), basic(signTex(sign, '#d8a83a', '#3a1a10')), -.6, 1.0, s * 1.07, { ry: s < 0 ? Math.PI : 0, cast: false }));
  mesh(g, new THREE.BoxGeometry(5.0, .12, 1.9), M(0xf4f8fc), 0, 2.42, 0, { cast: false }); return g; }

// ===================== THE STREET + THE HOUSE =====================
// The family's house at (0,0,-8): brick, two storeys + an attic dormer, front face at z -3.5, the door at x 0, icy front steps z -3.4..-2.2.
// The walk runs from the steps to the street (street along x at z 9..15). Next door (where they corner Kevin) at x +18; old Marley's house across the street at z +26.
// The treehouse in a big oak at (10, -1); the zip line runs from the attic dormer to it. Snow falls in every mode.
// mode: 'day' | 'night' | 'dawn'.  o.vans 0/1 (two airport vans at the kerb), o.bvan 0/1 (the burglars' van), o.party 0/1 (silhouettes dancing in the lit windows), o.zip 0/1.
function streetSet(mode) { occReset(); const night = mode === 'night', dawn = mode === 'dawn', scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x141c34 : dawn ? 0xe8d4d8 : 0xd8e2ec, night ? 30 : 40, night ? 110 : 160);
  skyDome(scene, night ? [[0, '#05081a'], [.6, '#111a3a'], [1, '#243058']] : dawn ? [[0, '#6a7ab0'], [.5, '#d8a8c0'], [1, '#ffe0c8']] : [[0, '#8a9ab8'], [.6, '#c0cad8'], [1, '#e8eef4']], null);
  lights(scene, night ? { sky: 0x6a7ad8, ground: 0x1a2238, hemi: 1.0, sunCol: 0xa8b8ff, sun: 1.0, sunP: [-20, 40, 30], box: 40 } : dawn ? { sky: 0xffe0e8, ground: 0x8a8aa0, hemi: 1.3, sunCol: 0xffd0b0, sun: 1.8, sunP: [-40, 20, 30], box: 40 } : { sky: 0xe8f0ff, ground: 0x9aa8b8, hemi: 1.5, sunCol: 0xfff4e8, sun: 1.6, sunP: [20, 40, 30], box: 40 });
  mesh(scene, new THREE.PlaneGeometry(260, 260), M(0xffffff, { map: snowTex(3) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(260, 6), M(0xffffff, { map: asphalt() }), 0, .02, 12, { rx: -Math.PI / 2, cast: false }); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(260, .15, .6), M(0xe8eef4), 0, .07, 12 + sd * 3.3, { cast: false }));
  mesh(scene, new THREE.PlaneGeometry(2.4, 11.6), M(0xb8c0ca), 0, .025, 3.6, { rx: -Math.PI / 2, cast: false });
  const glows = [], lit = night || dawn; LITW = [];
  // the house
  const hs = new THREE.Group(); hs.position.set(0, 0, -8); scene.add(hs); const brick = M(0xffffff, { map: brickTex() });
  mesh(hs, new THREE.BoxGeometry(14, 6.6, 9), brick, 0, 3.3, 0, { ink: 1.01 }); mesh(hs, new THREE.BoxGeometry(14.3, .25, 9.3), M(0xf4f2ec), 0, 3.3, 0, { cast: false }); gable(hs, 14, 9, 3.4, 0x3a2a2a, 0, 6.6, 0);
  // dormer (the attic window) and chimney
  const dm = new THREE.Group(); dm.position.set(3.5, 6.6, 3.2); hs.add(dm); mesh(dm, new THREE.BoxGeometry(1.8, 1.8, 1.6), M(0xf4f2ec), 0, .9, 0, { ink: 1.02 }); gable(dm, 1.8, 1.8, .8, 0x3a2a2a, 0, 1.8, 0);
  windowBox(dm, 0, .95, .82, .9, .9, lit); mesh(hs, new THREE.BoxGeometry(1.0, 3.2, 1.0), brick, -4.6, 8.4, -1.2, { ink: 1.02 });
  [[-4.2, 1.9], [4.2, 1.9], [-4.2, 4.9], [-1.4, 4.9], [1.4, 4.9], [4.2, 4.9], [-1.9, 1.9], [1.9, 1.9]].forEach(([x, y], i) => { if (Math.abs(x) < 1.5 && y < 3) return; windowBox(hs, x, y, 4.52, 1.1, 1.4, lit && i !== 5); });
  mesh(hs, new THREE.BoxGeometry(1.4, 2.5, .14), M(0xf4f2ec), 0, 1.25 + .6, 4.5); mesh(hs, new THREE.BoxGeometry(1.1, 2.2, .16), M(0x6a1a1e), 0, 1.1 + .6, 4.53, { ink: 1.02 });
  const wr = new THREE.Mesh(new THREE.TorusGeometry(.26, .08, 8, 20), M(0x2a7a3a)); wr.position.set(0, 2.3, 4.64); hs.add(wr); mesh(hs, new THREE.SphereGeometry(.05, 8, 6), M(0xd8b040), .38, 1.6, 4.64, { cast: false });
  for (let i = 0; i < 3; i++) mesh(hs, new THREE.BoxGeometry(3 - i * .3, .2, .4), M(0xc8ccd0), 0, .5 - i * .2, 4.75 + i * .4, { cast: false });
  mesh(hs, new THREE.BoxGeometry(3.4, .12, 1.4), M(0xe8eef4), 0, .62, 5.0, { cast: false }); [-1.5, 1.5].forEach(x => mesh(hs, new THREE.CylinderGeometry(.1, .1, 2.7, 10), M(0xf4f2ec), x, 1.95, 5.5)); mesh(hs, new THREE.BoxGeometry(3.6, .22, 1.6), M(0xf4f2ec), 0, 3.35, 5.0);
  lightString(hs, [-7, 6.5, 4.6], [7, 6.5, 4.6], 30, glows); lightString(hs, [-1.6, 3.2, 5.8], [1.6, 3.2, 5.8], 9, glows);
  occAdd({ obj: hs, c: [0, 4, -8], r: 7.5, tall: true });
  // party silhouettes in the lit ground-floor windows
  const party = []; [[-4.2, 1.9], [4.2, 1.9], [-1.9, 1.9], [1.9, 1.9]].forEach(([x, y], i) => { const t = ctex(64, 128, (c, w, h) => { c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(32, 26, 16, 0, 7); c.fill(); c.fillRect(16, 42, 32, 60); c.fillRect(18, 100, 10, 28); c.fillRect(36, 100, 10, 28); }, null);
    const m = mesh(scene, new THREE.PlaneGeometry(.5, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true }), x, y - .1, -3.44, { cast: false }); party.push([m, x, i]); });
  // next door (+18) and two more down the street, Marley's across the road
  [[18, -7, 0xc8d0d8, 0x5a6a7a], [-19, -7, 0xe8dcc0, 0x6a4a3a], [36, -6, 0xd8c8b8, 0x4a3a3a], [-36, -6, 0xb8c8c0, 0x3a4a4a]].forEach(([x, z, wall, roofC], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    mesh(g, new THREE.BoxGeometry(11, 6, 8), M(0xffffff, { map: sidingTex('#' + wall.toString(16).padStart(6, '0'), 'rgba(0,0,0,.12)') }), 0, 3, 0, { ink: 1.01 }); gable(g, 11, 8, 3, roofC, 0, 6, 0);
    [[-3, 1.8], [3, 1.8], [-3, 4.5], [3, 4.5]].forEach(([wx, wy]) => windowBox(g, wx, wy, 4.02, 1.0, 1.2, false)); mesh(g, new THREE.BoxGeometry(1.1, 2.2, .14), M(0x3a3a4a), 0, 1.1, 4.06); occAdd({ obj: g, c: [x, 3, z], r: 6.5, tall: true }); });
  const mh = new THREE.Group(); mh.position.set(-2, 0, 27); mh.rotation.y = Math.PI; scene.add(mh); mesh(mh, new THREE.BoxGeometry(10, 5.6, 8), M(0xffffff, { map: sidingTex('#6a6a70', 'rgba(0,0,0,.2)') }), 0, 2.8, 0, { ink: 1.01 }); gable(mh, 10, 8, 3, 0x2a2a30, 0, 5.6, 0);
  [[-2.8, 1.8], [2.8, 1.8], [-2.8, 4.3], [2.8, 4.3]].forEach(([wx, wy], i) => windowBox(mh, wx, wy, 4.02, 1.0, 1.2, (night || dawn) && i === 0));
  // the oak with the treehouse, and the zip line from the dormer
  const oak = new THREE.Group(); oak.position.set(10.5, 0, -1); scene.add(oak); mesh(oak, new THREE.CylinderGeometry(.4, .6, 8, 10), M(0x4a3628), 0, 4, 0, { ink: 1.03 });
  [[1.2, 6.5, .5, .6], [-1.1, 7, -.4, -.7], [.3, 8, .8, .3]].forEach(([dx, y, dz, rz]) => mesh(oak, new THREE.CylinderGeometry(.12, .22, 3, 8), M(0x4a3628), dx, y, dz, { rz, ink: 1.03 }));
  mesh(oak, new THREE.BoxGeometry(2.8, .2, 2.4), M(0x7a5a3a), 0, 4.4, .2); const th = new THREE.Group(); th.position.set(0, 4.5, .2); oak.add(th); mesh(th, new THREE.BoxGeometry(2.0, 1.5, 1.8), M(0xffffff, { map: planks('#8a6440', 4, [1, 1], 41) }), 0, .75, 0, { ink: 1.02 }); gable(th, 2.0, 1.8, .9, 0x5a3a2a, 0, 1.5, 0);
  mesh(th, new THREE.PlaneGeometry(.8, 1.0), new THREE.MeshBasicMaterial({ color: 0x1a1210 }), -1.01, .6, 0, { ry: -Math.PI / 2, cast: false }); for (let i = 0; i < 9; i++) mesh(oak, new THREE.BoxGeometry(.5, .06, .1), M(0x7a5a3a), 0, .5 + i * .45, .55, { cast: false });
  occAdd({ obj: oak, c: [10.5, 4, -1], r: 2.2, tall: true });
  const zipA = new THREE.Vector3(3.5, 8.0, -4.0), zipB = new THREE.Vector3(9.6, 5.6, -.8); const zl = zipA.distanceTo(zipB); const zip = mesh(scene, new THREE.CylinderGeometry(.015, .015, zl, 4), M(0x2a2a2a), (zipA.x + zipB.x) / 2, (zipA.y + zipB.y) / 2, (zipA.z + zipB.z) / 2, { cast: false });
  zip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), zipB.clone().sub(zipA).normalize());
  // yard dressing: snow pines, a snowman, bushes under the windows, lamp posts along the street
  const r = rnd(501); for (let i = 0; i < 24; i++) { const sd = r() < .5 ? -1 : 1, x = sd * (8 + r() * 40), z = -20 - r() * 20; snowPine(scene, x, z, .9 + r() * .6, 510 + i); }
  for (let i = 0; i < 8; i++) { const x = -40 + i * 11 + r() * 3, z = 20 + r() * 3; if (Math.abs(x + 2) < 7) continue; snowPine(scene, x, z, .8 + r() * .5, 540 + i); }
  const sm = new THREE.Group(); sm.position.set(-6.5, 0, 3.6); scene.add(sm); [[.6, .55], [.45, 1.4], [.32, 2.05]].forEach(([rr, y]) => mesh(sm, new THREE.SphereGeometry(rr, 16, 12), M(0xf8fbff), 0, y, 0, { ink: 1.03 })); mesh(sm, new THREE.ConeGeometry(.05, .3, 8), M(0xe87a2a), 0, 2.05, .4, { rx: Math.PI / 2 }); mesh(sm, new THREE.TorusGeometry(.33, .07, 6, 16), M(0xc83a3a), 0, 1.75, 0, { rx: Math.PI / 2 });
  [-5.5, 5.5].forEach(x => { for (let k = 0; k < 3; k++) mesh(scene, new THREE.SphereGeometry(.6, 10, 8), M(0x2a5a3a), x + (k - 1) * 1.1, .45, -3.0, { s: [1, .7, 1], ink: 1.03 }); });
  const lamps = []; [-24, -8, 8, 24].forEach(x => { mesh(scene, new THREE.CylinderGeometry(.08, .1, 4.4, 8), M(0x2a2a30), x, 2.2, 8.6); const b = mesh(scene, new THREE.SphereGeometry(.22, 12, 10), new THREE.MeshBasicMaterial({ color: night ? 0xffe0a0 : 0xd8d8d0 }), x, 4.5, 8.6, { cast: false }); if (night) { lamps.push(sprite('rgba(255,220,150,1)', 3, x, 4.5, 8.7, scene)); lightPool(scene, x, 9, 3, 'rgba(255,210,130,1)', .35); } });
  const vans = new THREE.Group(); scene.add(vans); van(vans, -4.6, 10.2, 0, 0xf2f2ee); van(vans, 3.6, 10.2, 0, 0xf2f2ee);
  const bvan = new THREE.Group(); scene.add(bvan); van(bvan, -12, 10.4, Math.PI, 0x3a4a3a);
  const litW = LITW; LITW = null;
  const siren = [sprite('rgba(255,60,60,1)', 3.2, 0, 0, 0, scene), sprite('rgba(70,120,255,1)', 3.2, 0, 0, 0, scene)];
  const cop = new THREE.Group(); scene.add(cop); { const c = new THREE.Group(); c.position.set(6.5, 0, 11.6); cop.add(c); mesh(c, new RoundedBoxGeometry(4.4, .9, 1.9, 3, .2), M(0x1e2a4a), 0, .75, 0, { ink: 1.02 }); mesh(c, new RoundedBoxGeometry(2.4, .7, 1.7, 3, .2), M(0xf0f0f0), -.2, 1.5, 0, { ink: 1.02 });
    [-1.4, 1.4].forEach(x => [-1, 1].forEach(sz => mesh(c, new THREE.CylinderGeometry(.36, .36, .26, 14), M(0x1a1a1c), x, .36, sz * .9, { rx: Math.PI / 2 }))); mesh(c, new THREE.BoxGeometry(.8, .14, .3), M(0x8a8a8a), -.2, 1.92, 0); }
  const pud = []; [[18, -2.2], [36, -1.2], [-19, -2.2]].forEach(([x, z]) => pud.push(mesh(scene, new THREE.CircleGeometry(2.4, 24), new THREE.MeshPhysicalMaterial({ color: 0x6a9ac8, transparent: true, opacity: .75, roughness: .05 }), x, .04, z, { rx: -Math.PI / 2, s: [1.6, 1, 1], cast: false })));
  const snow = particles(scene, 900, [-30, 30, 0, 14, -16, 22], 0xffffff, .13, 502, { fall: .9, dx: .6, dz: .4 });
  if (night) { const moon = sprite('rgba(230,240,255,1)', 18, -30, 40, -80, scene); }
  scene.userData.occ = occReset();
  return { scene, block: [], tint: night ? 0xdde4ff : 0xffffff, rim: night ? 'rgba(160,190,255,.55)' : 'rgba(255,255,255,.6)', rimDir: 1, things: thingsLayer(scene),
    update(t, sh, lt) { snow(t); this.things(sh, lt); vans.visible = V(opt(sh, 'vans'), lt, 0) > .5; bvan.visible = V(opt(sh, 'bvan'), lt, 0) > .5; bvan.position.x = V(opt(sh, 'bvanX'), lt, 0); zip.visible = V(opt(sh, 'zip'), lt, 1) > .5;
      const dk = V(opt(sh, 'dark'), lt, 0); litW.forEach(m => m.material.color.setHex(dk > .5 ? 0x1a2236 : 0xffd890)); glows.forEach(g => g.visible = dk < .5); lamps.forEach(g => g.visible = dk < .5);
      const sp = V(opt(sh, 'siren'), lt, 0); cop.visible = sp > .5; siren.forEach((m, i) => { m.visible = sp > .5; m.position.set(6.1 + i * .6, 2.1, 11.6); m.material.opacity = (Math.sin(t * 9 + i * Math.PI) > 0 ? 1 : .15); });
      pud.forEach(m => m.visible = V(opt(sh, 'puddles'), lt, 0) > .5);
      const pt = V(opt(sh, 'party'), lt, 0); party.forEach(([m, x, i]) => { m.visible = pt > .5; m.position.x = x + Math.sin(t * 3 + i * 2) * .25; m.position.y = 1.8 + Math.abs(Math.sin(t * 5 + i)) * .08; });
      glows.forEach((g, i) => g.material.opacity = .6 + .4 * Math.sin(t * 2 + i)); } };
}

// ===================== INSIDE THE HOUSE =====================
// A two-storey hall, 16 x 12. Back wall z -5, side walls x ±8, open toward +z (the camera side). The staircase climbs along the back wall from x +1 (bottom, z -4.3)
// to x -5.6 (top, y 3.4), with a landing balcony at y 3.4 over x < -5.6. The Christmas tree at (5.2, -2.8), the TV on the right wall, the dining table at (-3, 1.4), the couch at (3.2, 1.6).
// variant: 'home' (day, warm) | 'night' (lit by the tree, lamps) | 'next' (the empty house next door: grey, furniture under sheets, dark).
// o.pizza (dinner on the table), o.train (toy train circling the tree with cardboard people), o.tv (the TV glows), o.things.
function houseInSet(variant) { occReset(); const next = variant === 'next', night = variant === 'night' || next, scene = new THREE.Scene(); scene.fog = new THREE.Fog(next ? 0x1a1e24 : night ? 0x2a1a14 : 0xf0e0c8, 18, 50);
  skyDome(scene, [[0, night ? '#0a0a10' : '#f0e4d0'], [1, night ? '#140e0c' : '#f8ecd8']], null);
  lights(scene, next ? { sky: 0xa8b8e8, ground: 0x3a3e48, hemi: 1.15, sunCol: 0xb8c8f0, sun: 1.2, sunP: [4, 8, 10], box: 14, flat: true } : night ? { sky: 0xffc89a, ground: 0x3a2418, hemi: .75, sunCol: 0xffc890, sun: .9, sunP: [4, 8, 10], box: 14, flat: true } : { sky: 0xfff2e0, ground: 0x8a6a4a, hemi: 1.3, sunCol: 0xfff0d8, sun: 1.6, sunP: [6, 10, 12], box: 14 });
  mesh(scene, new THREE.PlaneGeometry(16, 14), M(0xffffff, { map: planks(next ? '#6a645c' : '#9a6a44', 10, [4, 4], 601) }), 0, 0, 1.5, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(7, 4), M(0xffffff, { map: carpetTex(next ? '#5a5a5a' : '#8a2a2a') }), 2.6, .01, 1.0, { rx: -Math.PI / 2, cast: false });
  const wallM = M(0xffffff, { map: next ? paperTex('#7a8478', '#6e786c') : paperTex('#e8d4b0', '#dcc49c') }); mesh(scene, new THREE.BoxGeometry(16, 7, .3), wallM, 0, 3.5, -5.15); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 7, 14), wallM, sd * 8.15, 3.5, 1.5));
  mesh(scene, new THREE.PlaneGeometry(16, 14), M(next ? 0x3a3e42 : 0xf0e6d4), 0, 7, 1.5, { rx: Math.PI / 2, cast: false }); mesh(scene, new THREE.BoxGeometry(16, .25, .32), M(0xf4f0e8), 0, .12, -4.98, { cast: false });
  // the staircase: steps from x 1.0 up to x -5.6, with a banister on the open side
  const wood = M(0xffffff, { map: woodGrain(next ? '#5a5048' : '#6a3e22', [1, 1], 602) }), N = 12; for (let i = 0; i < N; i++) { const x = 1.0 - i * .55, y = (i + 1) * (3.4 / N); mesh(scene, new THREE.BoxGeometry(.55, y, 1.3), wood, x, y / 2, -4.35, { ink: 1.01 }); mesh(scene, new THREE.BoxGeometry(.58, .05, 1.34), M(next ? 0x6a6a6a : 0x8a2a2a), x, y + .02, -4.35, { cast: false }); }
  for (let i = 0; i <= N; i += 2) { const x = 1.0 - i * .55, y = (i + 1) * (3.4 / N); mesh(scene, new THREE.CylinderGeometry(.03, .03, 1.0, 6), M(0xf4f0e8), x, y + .5, -3.72); }
  const rail = new THREE.Vector3(1.0, 1.3, -3.72), rail2 = new THREE.Vector3(1.0 - N * .55, 3.4 + 1.0, -3.72); const rl = rail.distanceTo(rail2); const rm = mesh(scene, new THREE.CylinderGeometry(.05, .05, rl, 6), wood, (rail.x + rail2.x) / 2, (rail.y + rail2.y) / 2, -3.72); rm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rail2.clone().sub(rail).normalize());
  mesh(scene, new THREE.BoxGeometry(2.6, .25, 3.0), wood, -6.8, 3.3, -3.6); mesh(scene, new THREE.BoxGeometry(2.6, 1.0, .08), M(0xf4f0e8), -6.8, 3.9, -2.1, { cast: false });
  // dining table with chairs (left front)
  const dt = new THREE.Group(); dt.position.set(-3.2, 0, 1.4); scene.add(dt); mesh(dt, new THREE.BoxGeometry(3.2, .1, 1.4), wood, 0, .8, 0, { ink: 1.02 }); [[-1.4, -.55], [1.4, -.55], [-1.4, .55], [1.4, .55]].forEach(([x, z]) => mesh(dt, new THREE.BoxGeometry(.1, .8, .1), wood, x, .4, z));
  if (!next) mesh(dt, new THREE.BoxGeometry(3.3, .02, 1.5), M(0xf0ece4), 0, .86, 0, { cast: false }); [[-1, -1.1], [0, -1.1], [1, -1.1]].forEach(([x, z]) => { mesh(dt, new THREE.BoxGeometry(.5, .08, .5), wood, x, .48, z); mesh(dt, new THREE.BoxGeometry(.5, .7, .08), wood, x, .85, z - .22); });
  const pizza = new THREE.Group(); dt.add(pizza); [[-.8, 0], [.2, .1], [1.0, -.1]].forEach(([x, z]) => { const b = BUILD.pizza(pizza); b.position.set(x, .9, z); }); for (let i = 0; i < 5; i++) mesh(pizza, new THREE.CylinderGeometry(.05, .04, .16, 10), M(0xfafafa), -1.3 + i * .6, .98, .45, { cast: false });
  occAdd({ obj: dt, c: [-3.2, .6, 1.4], r: 1.8 });
  // living room: couch, armchair, side lamps, fireplace (right wall), TV
  const couchC = next ? 0xe8e8e4 : 0x3a5a7a; const cc = new THREE.Group(); cc.position.set(3.2, 0, 1.8); scene.add(cc); mesh(cc, new RoundedBoxGeometry(2.8, .5, 1.0, 3, .12), M(couchC), 0, .35, 0, { ink: 1.02 }); mesh(cc, new RoundedBoxGeometry(2.8, .8, .3, 3, .1), M(couchC), 0, .75, .45, { ink: 1.02 }); [-1, 1].forEach(sd => mesh(cc, new RoundedBoxGeometry(.3, .6, 1.0, 3, .1), M(couchC), sd * 1.4, .55, 0, { ink: 1.02 }));
  occAdd({ obj: cc, c: [3.2, .5, 1.8], r: 1.5 });
  const fp = new THREE.Group(); fp.position.set(7.9, 0, -1.0); scene.add(fp); mesh(fp, new THREE.BoxGeometry(.6, 1.6, 2.4), M(0xffffff, { map: brickTex('#7a3a2c') }), 0, .8, 0, { ink: 1.02 }); mesh(fp, new THREE.BoxGeometry(.62, .9, 1.2), new THREE.MeshBasicMaterial({ color: next ? 0x111111 : 0x2a1008 }), -.02, .55, 0, { cast: false });
  const fire = next ? null : sprite('rgba(255,150,60,1)', 1.2, -.4, .5, 0, fp); mesh(fp, new THREE.BoxGeometry(.8, .12, 2.6), wood, -.1, 1.65, 0); for (let i = 0; i < 4; i++) mesh(fp, new THREE.BoxGeometry(.05, .35, .2), M([0xc83a3a, 0x3a8a4a][i % 2]), -.35, 1.45, -.9 + i * .6, { cast: false });
  const tv = new THREE.Group(); tv.position.set(7.6, 0, 2.6); scene.add(tv); mesh(tv, new RoundedBoxGeometry(.9, 1.0, 1.4, 3, .08), M(0x3a2a22), 0, .5, 0, { ink: 1.02 }); mesh(tv, new RoundedBoxGeometry(.8, .8, 1.1, 3, .08), M(0x2a2a2c), 0, 1.4, 0, { ink: 1.02 }); const scr = mesh(tv, new THREE.PlaneGeometry(.9, .62), basic(tvTex()), -.41, 1.42, 0, { ry: -Math.PI / 2, cast: false });
  const glows = []; if (!next) xmasTree(scene, 5.2, -2.8, 1.25, glows); else { [[5.2, -2.8], [-6, -1]].forEach(([x, z]) => mesh(scene, new RoundedBoxGeometry(1.6, 1.2, 1.4, 3, .3), M(0xeceae4), x, .6, z, { ink: 1.02 })); }
  [[-7.2, -2.2], [7.2, 4.6]].forEach(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.04, .04, 1.4, 6), M(0x3a3a3a), x, .7, z); mesh(scene, new THREE.CylinderGeometry(.18, .26, .3, 12, 1, true), M(next ? 0x8a8a8a : 0xf0e0b0, { side: THREE.DoubleSide }), x, 1.5, z); if (!next) glows.push(sprite('rgba(255,220,150,1)', 1.2, x, 1.45, z, scene)); });
  // big front windows on the left wall (night: dark blue with falling snow beyond)
  [[-1.5, 2.0], [3.5, 2.0]].forEach(([z, y]) => { mesh(scene, new THREE.BoxGeometry(.1, 2.0, 1.4), M(0xf4f0e8), -8.0, y, z, { cast: false }); mesh(scene, new THREE.PlaneGeometry(1.2, 1.8), new THREE.MeshBasicMaterial({ color: night ? 0x1a2448 : 0xd8e8f4 }), -7.94, y, z, { ry: Math.PI / 2, cast: false }); });
  // the toy train loop round the tree, carrying cardboard people
  const train = new THREE.Group(); train.position.set(5.2, 0, -2.8); scene.add(train); mesh(train, new THREE.TorusGeometry(1.7, .03, 4, 48), M(0x6a6a6a), 0, .03, 0, { rx: Math.PI / 2, cast: false }); const cars = []; for (let i = 0; i < 4; i++) { const c = new THREE.Group(); train.add(c); mesh(c, new RoundedBoxGeometry(.4, .22, .26, 2, .04), M([0xc83a3a, 0x3a6ac8, 0xe8c040, 0x3a9a5a][i]), 0, .14, 0); if (i > 0) { const co = BUILD.cutout(c); co.position.y = .22; co.scale.setScalar(1.4); } cars.push(c); }
  const flood = mesh(scene, new THREE.PlaneGeometry(16, 14), new THREE.MeshPhysicalMaterial({ color: 0x5a8ab8, transparent: true, opacity: .7, roughness: .05 }), 0, .05, 1.5, { rx: -Math.PI / 2, cast: false });
  const tvL = new THREE.PointLight(0x9ab8ff, 0, 6); tvL.position.set(6.8, 1.5, 2.6); scene.add(tvL);
  const treeL = new THREE.PointLight(0xffb070, night && !next ? 10 : 0, 10); treeL.position.set(5, 2.4, -1.4); scene.add(treeL); const lampL = new THREE.PointLight(next ? 0xa8c0ff : 0xffd8a0, night ? 8 : 0, 12); lampL.position.set(-3, 3, 2); scene.add(lampL);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: next ? 0xd8e0f0 : 0xfff2e4, rim: night ? 'rgba(255,190,120,.5)' : 'rgba(255,236,200,.6)', rimDir: 1, things: thingsLayer(scene),
    update(t, sh, lt) { this.things(sh, lt); pizza.visible = V(opt(sh, 'pizza'), lt, 0) > .5; const fl = V(opt(sh, 'flood'), lt, 0); flood.visible = fl > .01; flood.position.y = .02 + fl * .3; train.visible = V(opt(sh, 'train'), lt, 0) > .5; cars.forEach((c, i) => { const a = -t * .9 - i * .26; c.position.set(Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7); c.rotation.y = -a; });
      const tvOn = V(opt(sh, 'tv'), lt, 0); scr.material.color.setScalar(.25 + tvOn * (.75 + .25 * Math.sin(t * 13))); tvL.intensity = tvOn * 6 * (.8 + .2 * Math.sin(t * 9)); if (fire) fire.scale.setScalar(1.1 + .15 * Math.sin(t * 9));
      glows.forEach((g, i) => g.material.opacity = .65 + .35 * Math.sin(t * 2 + i)); } };
}

// ===================== THE ATTIC =====================
// A narrow room under the roof: slanted ceiling, one small bed at (0, -1.2) along x, boxes, a round window on the back wall. mode 'night' (storm: o.storm flashes) | 'day'.
function atticSet(mode) { occReset(); const day = mode === 'day', scene = new THREE.Scene(); scene.fog = new THREE.Fog(day ? 0xe8dcc8 : 0x101420, 8, 26); skyDome(scene, [[0, day ? '#d8c8b0' : '#080a12'], [1, day ? '#e8dcc8' : '#0e1018']], null);
  lights(scene, day ? { sky: 0xfff0d8, ground: 0x6a5040, hemi: 1.1, sunCol: 0xfff0d0, sun: 1.4, sunP: [-2, 4, -6], box: 8, flat: true } : { sky: 0x8a9ad8, ground: 0x1a1a24, hemi: .55, sunCol: 0xa8b8ff, sun: .7, sunP: [-2, 5, -6], box: 8, flat: true });
  mesh(scene, new THREE.PlaneGeometry(10, 8), M(0xffffff, { map: planks('#8a6a4a', 8, [3, 3], 701) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); const wM = M(0xffffff, { map: planks('#a8845a', 6, [3, 1], 702) });
  mesh(scene, new THREE.BoxGeometry(10, 2.3, .2), wM, 0, 1.15, -2.6); mesh(scene, new THREE.BoxGeometry(10, .2, 4.4), wM, 0, 3.2, -.8, { rx: -.507 });
  for (let x = -4; x <= 4; x += 1.6) mesh(scene, new THREE.BoxGeometry(.14, .2, 4.4), M(0x6a4a30), x, 3.05, -.75, { rx: -.507, cast: false });
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.2, 3.4, 5), wM, sd * 4.4, 1.7, 0));
  const win = mesh(scene, new THREE.CircleGeometry(.4, 24), new THREE.MeshBasicMaterial({ color: day ? 0xd8eaf8 : 0x1a2440 }), 0, 1.45, -2.48, { cast: false }); mesh(scene, new THREE.TorusGeometry(.42, .05, 6, 24), M(0xf4f0e8), 0, 1.45, -2.46, { cast: false });
  const bed = new THREE.Group(); bed.position.set(0, 0, -1.3); scene.add(bed); mesh(bed, new THREE.BoxGeometry(2.1, .45, 1.0), M(0x6a4a3a), 0, .23, 0, { ink: 1.02 }); mesh(bed, new RoundedBoxGeometry(2.0, .18, .95, 2, .06), M(0x6a8ab8), 0, .54, 0, { ink: 1.02 }); mesh(bed, new RoundedBoxGeometry(.45, .14, .6, 2, .06), M(0xf4f0e8), -.75, .66, 0);
  const r = rnd(703); for (let i = 0; i < 8; i++) mesh(scene, new THREE.BoxGeometry(.5 + r() * .3, .4 + r() * .3, .5), M(0xc8a878), (r() < .5 ? -1 : 1) * (2.4 + r() * 1.4), .25, -1.8 + r() * 1.6, { ry: r(), ink: 1.03 });
  const flash = new THREE.PointLight(0xc8d8ff, 0, 20); flash.position.set(0, 1.5, -3.5); scene.add(flash); const lamp = new THREE.PointLight(0xffd8a0, day ? 0 : 3, 6); lamp.position.set(1.4, 1.2, -.8); scene.add(lamp);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: day ? 0xfff4e4 : 0xc8d0f0, rim: day ? 'rgba(255,236,200,.5)' : 'rgba(150,170,255,.5)', rimDir: 1, things: thingsLayer(scene),
    update(t, sh, lt) { this.things(sh, lt); const st = V(opt(sh, 'storm'), lt, 0); const f = st * (Math.sin(t * 2.7) > .93 ? 1 : 0); flash.intensity = f * 60; win.material.color.setRGB(.1 + f * .8, .14 + f * .8, .25 + f * .7); } };
}

// ===================== THE PLANE =====================
// A cabin looking down the aisle (aisle along z at x 0). Seats in rows every 1.0 m from z -6 to z +2; window seats at x ±1.55. Night outside. Kate sits in the window seat at (-1.55, .6).
function planeSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a2e3a, 10, 34); skyDome(scene, [[0, '#0a0e18'], [1, '#12182a']], null);
  lights(scene, { sky: 0xe8ecff, ground: 0x5a5a6a, hemi: 1.35, sunCol: 0xfff0e0, sun: 1.1, sunP: [0, 8, 8], box: 10, flat: true });
  mesh(scene, new THREE.PlaneGeometry(5, 22), M(0xffffff, { map: carpetTex('#4a4e6e') }), 0, 0, -2, { rx: -Math.PI / 2, cast: false });
  const wall = M(0xe8e6e0); [-1, 1].forEach(sd => { mesh(scene, new THREE.BoxGeometry(.2, 2.8, 22), wall, sd * 2.4, 1.4, -2); for (let z = -12; z <= 8; z += 1.0) { mesh(scene, new RoundedBoxGeometry(.06, .42, .3, 2, .1), new THREE.MeshBasicMaterial({ color: 0x0c1428 }), sd * 2.28, 1.35, z, { cast: false }); } });
  mesh(scene, new THREE.BoxGeometry(5, .2, 22), M(0xf0eee8), 0, 2.7, -2); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(1.0, .34, 22), M(0xdcdad4), sd * 1.85, 2.38, -2, { ink: 1.01 }));
  for (let z = -12; z <= 8; z += 2) mesh(scene, new THREE.PlaneGeometry(.6, .2), new THREE.MeshBasicMaterial({ color: 0xfff4d8 }), 0, 2.59, z, { rx: Math.PI / 2, cast: false });
  for (let z = -10; z <= 3; z += 1.0) [-1, 1].forEach(sd => [.55, 1.1, 1.65].forEach(dx => { if (z === 1 && sd < 0) return; const x = sd * (dx + .1); const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    mesh(g, new RoundedBoxGeometry(.5, .14, .5, 2, .05), M(0x2a4a8a), 0, .5, 0, { ink: 1.02 }); mesh(g, new RoundedBoxGeometry(.5, .8, .14, 2, .05), M(0x2a4a8a), 0, .95, -.26, { ink: 1.02 }); mesh(g, new THREE.BoxGeometry(.5, .14, .16), M(0xf0eee8), 0, 1.38, -.26, { cast: false }); }));
  const cab = new THREE.PointLight(0xfff0dc, 14, 14); cab.position.set(0, 2.2, 2); scene.add(cab);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xf4f4ff, rim: 'rgba(220,225,255,.5)', rimDir: 1, things: thingsLayer(scene), update(t, sh, lt) { this.things(sh, lt); } };
}

// ===================== THE AIRPORT DESK (Paris) =====================
// A long check-in counter along x at z -2 (agent behind at z -2.8), the departures board above (all FULL), queue posts, a big window with a grey sky. Kate stands at (0, -1.2).
function airportSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8dce4, 16, 50); skyDome(scene, [[0, '#a8b0c0'], [1, '#d8dce4']], null);
  lights(scene, { sky: 0xf0f4ff, ground: 0x8a8a90, hemi: 1.3, sunCol: 0xffffff, sun: 1.2, sunP: [4, 10, 10], box: 14, flat: true });
  mesh(scene, new THREE.PlaneGeometry(30, 20), M(0xffffff, { map: carpetTex('#b8bcc4') }), 0, 0, 2, { rx: -Math.PI / 2, cast: false }); mesh(scene, new THREE.BoxGeometry(30, 6, .3), M(0xe8eaee), 0, 3, -5);
  mesh(scene, new THREE.PlaneGeometry(14, 3), new THREE.MeshBasicMaterial({ color: 0xc8d0dc }), 0, 4.0, -4.84, { cast: false }); for (let x = -7; x <= 7; x += 1.75) mesh(scene, new THREE.BoxGeometry(.08, 3, .06), M(0x6a6e76), x, 4.0, -4.8, { cast: false });
  mesh(scene, new RoundedBoxGeometry(9, 1.1, .8, 3, .06), M(0x2a3a6a), 0, .55, -2, { ink: 1.01 }); mesh(scene, new THREE.BoxGeometry(9.1, .06, .9), M(0xf0f0f0), 0, 1.12, -2);
  mesh(scene, new THREE.PlaneGeometry(4, 2.5), basic(boardTex()), 0, 2.9, -2.6, { cast: false }); mesh(scene, new THREE.BoxGeometry(4.2, 2.7, .1), M(0x1a1a1e), 0, 2.9, -2.7);
  [-4, -2, 2, 4].forEach(x => mesh(scene, new THREE.CylinderGeometry(.04, .06, 1.0, 8), M(0xb8b8bc), x, .5, 1.2)); mesh(scene, new THREE.BoxGeometry(8, .06, .03), M(0x2a3a8a), 0, .9, 1.2, { cast: false });
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xffffff, rim: 'rgba(255,255,255,.5)', rimDir: 1, things: thingsLayer(scene), update(t, sh, lt) { this.things(sh, lt); } };
}

// ===================== THE ROAD HOME =====================
// A snowy two-lane road along x at night, the polka band's van driving +x (o.vanX animates its x), pines both sides, a road sign.
function roadSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x141a30, 20, 90); skyDome(scene, [[0, '#05081a'], [.6, '#101a38'], [1, '#202c50']], null);
  lights(scene, { sky: 0x7a8ad8, ground: 0x1a2238, hemi: 1.0, sunCol: 0xa8b8ff, sun: .9, sunP: [-20, 40, 30], box: 30 });
  mesh(scene, new THREE.PlaneGeometry(300, 200), M(0xffffff, { map: snowTex(7) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); mesh(scene, new THREE.PlaneGeometry(300, 8), M(0xffffff, { map: asphalt() }), 0, .02, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(801); for (let i = 0; i < 60; i++) { const sd = r() < .5 ? -1 : 1, x = -80 + r() * 160, z = sd * (8 + r() * 30); snowPine(scene, x, z, .8 + r() * .7, 810 + i); }
  mesh(scene, new THREE.CylinderGeometry(.05, .05, 2.4, 6), M(0x8a8a8a), 6, 1.2, -5); mesh(scene, new THREE.PlaneGeometry(2.4, 1.0), basic(signTex('CHICAGO 600', '#2a6a3a', '#ffffff')), 6, 2.6, -4.97, { cast: false });
  const v = new THREE.Group(); scene.add(v); van(v, 0, 0, 0, 0xe8e0d0, 'POLKA BAND'); const hl = [sprite('rgba(255,240,200,1)', 2.4, 3.7, 1.0, .7, v), sprite('rgba(255,240,200,1)', 2.4, 3.7, 1.0, -.7, v)];
  const beam = new THREE.SpotLight(0xfff0d0, 40, 30, .5, .6); beam.position.set(3.8, 1, 0); v.add(beam); v.add(beam.target); beam.target.position.set(14, 0, 0);
  const snow = particles(scene, 900, [-30, 30, 0, 12, -14, 14], 0xffffff, .13, 802, { fall: 1.2, dx: .6, dz: .4, wind: -3 });
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xdde4ff, rim: 'rgba(160,190,255,.55)', rimDir: 1, things: thingsLayer(scene),
    update(t, sh, lt) { snow(t); this.things(sh, lt); v.position.x = V(opt(sh, 'vanX'), lt, 0); v.position.y = Math.abs(Math.sin(t * 9)) * .03; } };
}

// ===================== THE CHURCH =====================
// Pews in two banks (|x| 0.9..4.6) every 1.4 m from z -6 to z +4, aisle along x 0, the altar at z -9 with candles, tall stained-glass windows on both side walls.
// Kevin sits on a front-ish pew at (1.6, -1.6); Marley sits beside him. Warm candlelight; a choir loft glow behind the camera.
function churchSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a1e18, 14, 40); skyDome(scene, [[0, '#1a1210'], [1, '#2a1e18']], null);
  lights(scene, { sky: 0xffd8b0, ground: 0x3a2418, hemi: .9, sunCol: 0xffd8a8, sun: 1.0, sunP: [3, 10, 8], box: 14, flat: true });
  mesh(scene, new THREE.PlaneGeometry(14, 24), M(0xffffff, { map: planks('#6a4630', 10, [4, 6], 901) }), 0, 0, -2, { rx: -Math.PI / 2, cast: false }); mesh(scene, new THREE.PlaneGeometry(1.6, 24), M(0xffffff, { map: carpetTex('#8a1e24') }), 0, .01, -2, { rx: -Math.PI / 2, cast: false });
  const stone = M(0xd8ccb8); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.4, 9, 24), stone, sd * 6, 4.5, -2)); mesh(scene, new THREE.BoxGeometry(14, 9, .4), stone, 0, 4.5, -12);
  [-1, 1].forEach(sd => { for (let z = -8; z <= 2; z += 3.4) { mesh(scene, new THREE.PlaneGeometry(1.4, 3.6), basic(glassTex(900 + z * 7 + sd)), sd * 5.78, 3.6, z, { ry: -sd * Math.PI / 2, cast: false }); mesh(scene, new THREE.SphereGeometry(.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), basic(glassTex(950 + z), {}), sd * 5.79, 5.4, z, { s: [.01, .9, 1], cast: false }); } });
  const wood = M(0xffffff, { map: woodGrain('#5a3420', [1, 1], 902) }); for (let z = -6; z <= 4; z += 1.4) [-1, 1].forEach(sd => { const g = new THREE.Group(); g.position.set(sd * 2.75, 0, z); scene.add(g); mesh(g, new THREE.BoxGeometry(3.7, .1, .5), wood, 0, .48, 0, { ink: 1.02 }); mesh(g, new THREE.BoxGeometry(3.7, .7, .08), wood, 0, .85, .26, { ink: 1.02 }); [-1.8, 1.8].forEach(x => mesh(g, new THREE.BoxGeometry(.1, .9, .6), wood, x, .45, .05)); });
  mesh(scene, new THREE.BoxGeometry(5, .4, 3), stone, 0, .2, -10); mesh(scene, new RoundedBoxGeometry(2.4, 1.0, .9, 2, .05), M(0xf0ece4), 0, .9, -10.2, { ink: 1.02 }); mesh(scene, new THREE.BoxGeometry(.12, 1.6, .12), M(0xd8b040), 0, 2.6, -11.5); mesh(scene, new THREE.BoxGeometry(.9, .12, .12), M(0xd8b040), 0, 3.0, -11.5);
  const flames = []; [-1.6, -1, 1, 1.6].forEach(x => { mesh(scene, new THREE.CylinderGeometry(.04, .04, .4, 8), M(0xf8f4ec), x, 1.6, -10.2); flames.push(sprite('rgba(255,200,110,1)', .5, x, 1.86, -10.2, scene)); });
  for (let z = -6; z <= 4; z += 2.8) [-1, 1].forEach(sd => { mesh(scene, new THREE.CylinderGeometry(.03, .03, .5, 6), M(0xf8f4ec), sd * 5.6, 2.0, z); flames.push(sprite('rgba(255,200,110,1)', .45, sd * 5.6, 2.3, z, scene)); });
  const warm = new THREE.PointLight(0xffb870, 20, 16); warm.position.set(0, 3, -8); scene.add(warm); const fill = new THREE.PointLight(0xffd8a8, 10, 16); fill.position.set(0, 4, 3); scene.add(fill);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xffecd8, rim: 'rgba(255,190,120,.55)', rimDir: 1, things: thingsLayer(scene), update(t, sh, lt) { this.things(sh, lt); flames.forEach((f, i) => f.scale.setScalar(.45 + .06 * Math.sin(t * 11 + i))); } };
}

export const HASETS = { streetDay: () => streetSet('day'), streetNight: () => streetSet('night'), streetDawn: () => streetSet('dawn'), houseDay: () => houseInSet('home'), houseNight: () => houseInSet('night'),
  nextDoor: () => houseInSet('next'), attic: () => atticSet('night'), atticDay: () => atticSet('day'), plane: planeSet, airport: airportSet, road: roadSet, church: churchSet };
