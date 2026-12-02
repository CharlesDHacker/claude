// MR02 sets (A Quiet Place): the farm (house, barn, grain silo, cornfield, sand paths, strings of warning bulbs), the abandoned store,
// the footbridge in the woods, the waterfall, the basement workshop, the bathroom, and the inside of the silo.
// Original layouts built from the story's descriptions; no film sets copied.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex, inst, glowTex, grass, rocks, pine } from './sets3d.js';
import { ground, planks, woodGrain, bark, water, sand, stones } from './drawtex.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lightPool, crate, barrel, sack } from './kit.js';
import { PROPS3D } from './props3d.js';

const ease = (e, x) => e === 'lin' ? x : e === 'i' ? x * x : e === 'o' ? 1 - (1 - x) * (1 - x) : x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function V(v, lt, d = 0) { if (v == null) return d; if (typeof v !== 'object' || Array.isArray(v)) return v;
  if ('a' in v) { const x = Math.min(1, Math.max(0, (lt - v.t0) / ((v.t1 - v.t0) || 1e-6))); return v.a + (v.b - v.a) * ease(v.e, x); }
  if (v.k) { const k = v.k; if (lt <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (lt < k[i + 1][0]) { const x = (lt - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * ease(v.e, x); } return k[k.length - 1][1]; } return d; }
const opt = (sh, key) => (sh && sh.o && sh.o[key]) ?? null;
const basic = (map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map, toneMapped: false }, o));
const sprite = (col, s, x, y, z, par) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(col), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s); par.add(m); return m; };

// ---------- textures ----------
const sidingTex = (base, line) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 22) { x.fillStyle = line; x.fillRect(0, y, w, 3); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, y + 3, w, 3); } const r = rnd(7); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(r() * w, r() * h, 20 + r() * 40, 4); } }, [1, 1]);
const corrTex = (base) => ctex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, base); g.addColorStop(.5, '#e8ecee'); g.addColorStop(1, base); for (let i = 0; i < w; i += 32) { x.fillStyle = g; x.save(); x.translate(i, 0); x.fillRect(0, 0, 32, h); x.restore(); } x.fillStyle = 'rgba(120,80,40,.18)'; const r = rnd(9); for (let i = 0; i < 18; i++) x.fillRect(r() * w, r() * h, 6, 30 + r() * 60); for (let y = 0; y < h; y += 64) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y, w, 3); } }, [1, 1]);
const concreteT = (base, rep, seed = 3) => ctex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; x.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); } x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 60; py += r() * 40; x.lineTo(px, py); } x.stroke(); } }, rep);
const tileTex = () => ctex(256, 256, (x, w, h) => { x.fillStyle = '#d8dcd8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8aca8'; x.lineWidth = 4; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } const r = rnd(5); for (let i = 0; i < 20; i++) { x.fillStyle = 'rgba(120,100,60,.12)'; x.fillRect(r() * w, r() * h, 30, 30); } }, [6, 3]);
const cornTex = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#d8a83a'; x.fillRect(0, 0, w, h); const r = rnd(21); for (let i = 0; i < 9000; i++) { x.fillStyle = ['#f0c858', '#c8922a', '#e8b848', '#b8822a'][i % 4]; x.beginPath(); x.ellipse(r() * w, r() * h, 3.5, 2.5, r() * 3, 0, 7); x.fill(); } }, [6, 6]);
const feedTex = (seed) => ctex(256, 192, (x, w, h) => { x.fillStyle = '#0a1210'; x.fillRect(0, 0, w, h); const r = rnd(seed); x.fillStyle = '#2a4a3a'; x.fillRect(0, h * .62, w, h * .38); for (let i = 0; i < 14; i++) { x.fillStyle = '#1a2e24'; x.fillRect(r() * w, h * .3 + r() * h * .3, 3, 40 + r() * 30); }
  x.fillStyle = '#3a5a4a'; x.fillRect(w * .3, h * .3, w * .3, h * .34); x.fillStyle = 'rgba(160,255,200,.1)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1); x.fillStyle = '#9affc8'; x.font = '14px monospace'; x.fillText('CAM ' + (seed % 6 + 1), 8, 18); }, null);

// ---------- props for held items ----------
const PB = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c }, o));
Object.assign(PROPS3D, {
  baby: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), PB(0xf2ece0)); b.scale.set(1, 1.5, .9); b.position.y = .14; g.add(b); const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), PB(0xf4d0b4)); f.position.set(0, .27, .05); g.add(f); const h = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10, 0, 6.3, 0, 1.6), PB(0xe8e0d0)); h.position.set(0, .29, .02); g.add(h); return g; },
  toyRocket: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .22, 12), PB(0xf4f4f0)); b.position.y = .12; g.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(.04, .08, 12), PB(0xd83a2a)); n.position.y = .27; g.add(n); [0, 2.1, 4.2].forEach(a => { const f = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, .01), PB(0x3a6ad8)); f.position.set(Math.cos(a) * .045, .04, Math.sin(a) * .045); f.rotation.y = -a; g.add(f); }); const l = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe080 })); l.position.set(0, .16, .04); g.add(l); return g; },
  shotgun: (par) => { const g = new THREE.Group(); par.add(g); const st = new THREE.Mesh(new THREE.BoxGeometry(.05, .26, .07), PB(0x6a4428)); st.position.y = -.06; g.add(st); const r = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, .06), PB(0x2a2a2e)); r.position.y = .16; g.add(r); const br = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .6, 10), PB(0x3a3a40)); br.position.y = .55; g.add(br); const pm = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .16, 10), PB(0x5a3a22)); pm.position.y = .42; g.add(pm); return g; },
  mic: (par) => { const g = new THREE.Group(); par.add(g); const h = new THREE.Mesh(new THREE.CylinderGeometry(.02, .016, .16, 12), PB(0x2a2a2e)); h.position.y = .08; g.add(h); const m = new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10), PB(0x8a8e94)); m.position.y = .19; g.add(m); return g; },
  lantern: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .16, 12), new THREE.MeshBasicMaterial({ color: 0xffd890 })); b.position.y = .1; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .03, 12), PB(0x3a3a3a)); c.position.y = .2; g.add(c); return g; },
  fishRod: (par) => { const g = new THREE.Group(); par.add(g); const r = new THREE.Mesh(new THREE.CylinderGeometry(.008, .016, 1.6, 6), PB(0x6a4a2a)); r.position.y = .7; g.add(r); return g; },
  flare: (par) => { const g = new THREE.Group(); par.add(g); const r = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .22, 8), PB(0xc83a2a)); r.position.y = .1; g.add(r); const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa060 })); f.position.y = .24; g.add(f); return g; },
});

// ---------- warning bulbs: a string of bulbs that glow red when o.red is on ----------
function bulbString(par, pts, n, store) { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); mesh(par, new THREE.TubeGeometry(curve, 40, .012, 5), M(0x1a1a1a), 0, 0, 0, { cast: false });
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + .5) / n); const b = mesh(par, new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd8d0c0 }), p.x, p.y - .06, p.z, { cast: false }); const s = sprite('rgba(255,40,30,1)', 0, p.x, p.y - .06, p.z, par); store.push([b, s]); } }

// ===================== THE FARM =====================
// House at (0,0,-12) facing +z; porch along its front; the sand path runs from the porch (z -6) south along x 0 to the field (z 30).
// Barn at (-16, -16). Grain silo at (16, -14) (radius 3, 13 m, ladder on its south side, hatch on top). Cornfield: x -40..40, z 10..60 except the path (|x| < 1.4) and a clearing round the truck at (7, 20).
// mode: 'day' | 'dusk' | 'night'. o.red 0..1 (warning bulbs + red porch light), o.fire 0..1 (signal fire on the silo), o.works: fireworks bursts [[t, x, y, z], ...] in local shot time.
function farmSet(mode) { occReset(); const night = mode === 'night', dusk = mode === 'dusk', scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x0a0e18 : dusk ? 0xd8a88a : 0xc8d4d8, night ? 26 : 50, night ? 110 : 200);
  skyDome(scene, night ? [[0, '#020308'], [.6, '#0a1020'], [1, '#1a2034']] : dusk ? [[0, '#3a3a6a'], [.5, '#b86a6a'], [.8, '#f0a060'], [1, '#ffd8a0']] : [[0, '#4a82c8'], [.55, '#9ac0e0'], [1, '#e0ecf0']], night ? null : { p: dusk ? [-90, 18, -120] : [40, 90, -60], s: 70, col: dusk ? 'rgba(255,170,100,1)' : 'rgba(255,250,220,1)' });
  lights(scene, night ? { sky: 0x4a6ab8, ground: 0x0a1018, hemi: .9, sunCol: 0x9ab0ff, sun: 1.1, sunP: [-30, 50, 30], box: 45 } : dusk ? { sky: 0xffc8a8, ground: 0x4a3a30, hemi: 1.1, sunCol: 0xffa060, sun: 2.0, sunP: [-60, 22, -40], box: 45 } : { sky: 0xdcecff, ground: 0x6a6a40, hemi: 1.3, sunCol: 0xfff0d0, sun: 2.3, sunP: [30, 60, 20], box: 45 });
  const r = rnd(301);
  mesh(scene, new THREE.PlaneGeometry(300, 300), M(0xffffff, { map: ground(night ? '#2a3424' : '#7a7a44', { pebbles: 300, scribbles: 60, patches: 40 }, [30, 30], 302) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  grass(scene, 1600, [-40, 40, -40, 8], 303, night ? [0x2e3a26, 0x36442c] : [0x9a9a4a, 0x8a8a3e, 0xa8a050], .4);
  // sand paths: house -> field, house -> barn, house -> silo
  const sandM = M(0xffffff, { map: sand(night ? '#8a8270' : '#e8d8b0', [2, 20], 304) }); mesh(scene, new THREE.PlaneGeometry(2.2, 44), sandM, 0, .02, 10, { rx: -Math.PI / 2, cast: false });
  [[-8, -8, 16, .35], [8, -8, 16, -.4]].forEach(([x, z, L, ry]) => mesh(scene, new THREE.PlaneGeometry(2, L), sandM, x, .021, z, { rx: -Math.PI / 2, rz: ry, cast: false }));
  // the farmhouse: two storeys of white siding, a pitched roof, a porch on posts, windows (lit at night)
  const hs = new THREE.Group(); hs.position.set(0, 0, -12); scene.add(hs); const sid = M(0xffffff, { map: sidingTex('#e8e4da', '#b8b4aa') }); sid.map.wrapS = sid.map.wrapT = THREE.RepeatWrapping; sid.map.repeat.set(3, 2);
  mesh(hs, new THREE.BoxGeometry(12, 6.4, 8), sid, 0, 3.2, 0, { ink: 1.01 }); const rf = M(0x3a3a40); [-1, 1].forEach(sd => mesh(hs, new THREE.BoxGeometry(13, .25, 5.4), rf, 0, 7.8, sd * 2.1, { rx: sd * .62 }));
  const gab = new THREE.Shape(); gab.moveTo(-6, 0); gab.lineTo(6, 0); gab.lineTo(0, 3.2); gab.closePath(); [-1, 1].forEach(sd => mesh(hs, new THREE.ShapeGeometry(gab), sid, sd * 6.01, 6.4, 0, { ry: sd * Math.PI / 2, cast: false }));
  mesh(hs, new THREE.BoxGeometry(12.4, .25, 3.2), M(0x6a5a4a), 0, .5, 5.4); mesh(hs, new THREE.BoxGeometry(12.6, .2, 3.4), M(0x4a4a50), 0, 3.4, 5.5, { rx: .12 }); for (let i = -6; i <= 6; i += 3) mesh(hs, new THREE.CylinderGeometry(.1, .1, 2.9, 8), M(0xe8e4dc), i, 1.95, 6.9);
  const winM = new THREE.MeshBasicMaterial({ color: night ? 0xffc870 : 0x3a4a5a }); [[-3.5, 1.9], [3.5, 1.9], [-3.5, 4.9], [0, 4.9], [3.5, 4.9]].forEach(([x, y]) => { mesh(hs, new THREE.BoxGeometry(1.2, 1.4, .1), M(0xf4f2ec), x, y, 4.02, { cast: false }); mesh(hs, new THREE.PlaneGeometry(1.0, 1.2), winM, x, y, 4.08, { cast: false }); });
  mesh(hs, new THREE.BoxGeometry(1.2, 2.3, .1), M(0x5a3a2a), 0, 1.65, 4.04); mesh(hs, new THREE.BoxGeometry(1.2, 1.2, 1.2), M(0x8a3a2a), 4.2, 7.6, -1.8);
  occAdd({ obj: hs, c: [0, 3, -12], r: 6.5, tall: true });
  // warning bulbs: along the porch, and on poles down the path into the field
  const bulbs = []; bulbString(hs, [[-6.2, 3.3, 6.9], [-3, 3.0, 7.0], [0, 3.3, 6.9], [3, 3.0, 7.0], [6.2, 3.3, 6.9]], 9, bulbs);
  for (let i = 0; i < 4; i++) { const z = -2 + i * 8; [-1.6, 1.6].forEach(x => mesh(scene, new THREE.CylinderGeometry(.06, .08, 3.2, 6), M(0x5a4a3a), x, 1.6, z)); bulbString(scene, [[-1.6, 3.1, z], [0, 2.75, z], [1.6, 3.1, z]], 3, bulbs); }
  const porchRed = new THREE.PointLight(0xff2a1a, 0, 30); porchRed.position.set(0, 3, -4.5); scene.add(porchRed);
  // the barn: red with white trim, big doors
  const bn = new THREE.Group(); bn.position.set(-17, 0, -17); bn.rotation.y = .3; scene.add(bn); mesh(bn, new THREE.BoxGeometry(10, 6, 12), M(0xffffff, { map: sidingTex('#a8342a', '#7a2018') }), 0, 3, 0, { ink: 1.01 });
  [-1, 1].forEach(sd => mesh(bn, new THREE.BoxGeometry(6.2, .25, 13), M(0x4a4a4e), sd * 2.6, 7.4, 0, { rz: -sd * .7 })); mesh(bn, new THREE.BoxGeometry(4.4, 4.2, .12), M(0x8a2a22), 0, 2.1, 6.02); [[-1.1, 1], [1.1, -1]].forEach(([x, s]) => { mesh(bn, new THREE.BoxGeometry(.14, 4.3, .14), M(0xf0ece4), x * 2, 2.15, 6.1); mesh(bn, new THREE.BoxGeometry(2.6, .14, .14), M(0xf0ece4), x, 2.1, 6.1, { rz: s * .9 }); });
  occAdd({ obj: bn, c: [-17, 3, -17], r: 6.5, tall: true });
  // the grain silo: corrugated cylinder, domed cap, ladder, a roof hatch; the signal fire sits on the cap
  const sl = new THREE.Group(); sl.position.set(16, 0, -14); scene.add(sl); const cm = M(0xffffff, { map: corrTex('#a8b0b4') }); cm.map.wrapS = THREE.RepeatWrapping; cm.map.repeat.set(6, 3);
  mesh(sl, new THREE.CylinderGeometry(3, 3, 13, 28, 1, true), cm, 0, 6.5, 0, { ink: 1.01 }); mesh(sl, new THREE.ConeGeometry(3.3, 2.2, 28), M(0x9aa2a6), 0, 14.1, 0); mesh(sl, new THREE.CylinderGeometry(3.05, 3.05, .3, 28), M(0x7a8286), 0, 13, 0);
  for (let y = .4; y < 14; y += .45) mesh(sl, new THREE.BoxGeometry(.6, .05, .05), M(0x5a5e60), 0, y, 3.12, { cast: false }); [-.3, .3].forEach(x => mesh(sl, new THREE.BoxGeometry(.05, 14, .05), M(0x5a5e60), x, 7, 3.14, { cast: false }));
  const fireG = new THREE.Group(); fireG.position.set(.8, 15.0, 1.4); sl.add(fireG); const fireS = sprite('rgba(255,140,50,1)', 0, 0, 0, 0, fireG); const fireL = new THREE.PointLight(0xff9a40, 0, 30); fireG.add(fireL);
  occAdd({ obj: sl, c: [16, 6, -14], r: 3.4, tall: true });
  // the cornfield: tall stalks with leaves, leaving the path and the truck clearing open
  const stalks = [], leaves = []; for (let i = 0; i < 2600; i++) { const x = -40 + r() * 80, z = 10 + r() * 50; if (Math.abs(x) < 1.5 || Math.hypot(x - 7, z - 20) < 4.2) continue; const h = 2.1 + r() * .7;
    stalks.push([x, h / 2, z, 0, (r() - .5) * .1, [1, h, 1], 0, night ? 0x2e3a22 : (r() < .5 ? 0x8a9a3a : 0x9aa648)]); for (let k = 0; k < 2; k++) leaves.push([x, h * (.45 + k * .25), z, r() * 6, .9, [1, 1, 1], 0, night ? 0x24301c : (r() < .5 ? 0x7a8a34 : 0xa8a84a)]); }
  inst(scene, new THREE.CylinderGeometry(.03, .04, 1, 5), M(0xffffff), stalks, { cast: false }); inst(scene, new THREE.PlaneGeometry(.9, .16), M(0xffffff, { side: THREE.DoubleSide }), leaves, { cast: false });
  // the truck: an old pickup in the clearing
  const tk = new THREE.Group(); tk.position.set(7, 0, 20); tk.rotation.y = -.5; scene.add(tk); const bodyM = M(0x5a6a7a); mesh(tk, new RoundedBoxGeometry(2.1, .5, 5, 3, .08), bodyM, 0, .75, 0, { ink: 1.02 }); mesh(tk, new RoundedBoxGeometry(2.1, .9, 1.4, 3, .1), bodyM, 0, .95, 1.8, { ink: 1.02 });
  [-1, 1].forEach(sd => mesh(tk, new THREE.BoxGeometry(.1, .6, 3.4), bodyM, sd * 1.0, 1.25, -.8, { ink: 1.02 })); mesh(tk, new THREE.BoxGeometry(2.1, .6, .1), bodyM, 0, 1.25, -2.5, { ink: 1.02 }); mesh(tk, new THREE.BoxGeometry(1.9, .04, 3.3), M(0x3a3e44), 0, 1.0, -.8, { cast: false }); mesh(tk, new RoundedBoxGeometry(1.9, .9, 1.7, 3, .12), bodyM, 0, 1.8, .7, { ink: 1.02 });
  mesh(tk, new THREE.PlaneGeometry(1.6, .6), new THREE.MeshBasicMaterial({ color: night ? 0x1a2230 : 0x8aa0b0 }), 0, 1.9, 1.56, { cast: false }); [[-1, 1.6], [1, 1.6], [-1, -1.6], [1, -1.6]].forEach(([x, z]) => mesh(tk, new THREE.CylinderGeometry(.42, .42, .3, 16), M(0x1a1a1c), x, .42, z, { rz: Math.PI / 2 }));
  occAdd({ obj: tk, c: [7, 1, 20], r: 2.6 });
  // trees, a fence, the moon
  for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = 46 + r() * 30; pine(scene, Math.cos(a) * d, Math.sin(a) * d - 10, 1 + r() * .6, 320 + i); }
  for (let i = 0; i < 12; i++) mesh(scene, new THREE.CylinderGeometry(.07, .07, 1.2, 6), M(0x6a5a44), -24 + i * 4, .6, 8.5); mesh(scene, new THREE.BoxGeometry(46, .08, .06), M(0x6a5a44), -2, 1.0, 8.5);
  if (night) { sprite('rgba(220,230,255,1)', 10, -40, 50, -100, scene); particles(scene, 260, [-140, 140, 50, 120, -140, 60], 0xffffff, .5, 330, {}); }
  else clouds(scene, [[-60, 60, -150, 50], [60, 70, -160, 60], [0, 80, 150, 50]], dusk ? '#ffd0b0' : '#ffffff', dusk ? '#c88aa0' : '#c8d8e8');
  const bugs = particles(scene, 80, [-12, 12, .5, 4, -6, 18], night ? 0xd8ff8a : 0xfff6d0, night ? .1 : .05, 331, { hover: true, add: night });
  const works = [], sparkT = glowTex('rgba(255,255,255,1)'), WCOL = [0xff6a8a, 0x8ad8ff, 0xffd060, 0xb08aff];
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); scene.add(g); const core = sprite('rgba(255,220,170,1)', 0, 0, 0, 0, g), sp = [];
    for (let k = 0; k < 36; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkT, color: WCOL[i], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); const a = k * 2.399, z = 1 - 2 * ((k + .5) / 36), rr = Math.sqrt(1 - z * z); m.userData.d = [Math.cos(a) * rr, z, Math.sin(a) * rr]; g.add(m); sp.push(m); }
    works.push({ g, core, sp }); }
  scene.userData.occ = occReset();
  return { scene, block: [[0, -12, 6.5], [-17, -17, 6.5], [16, -14, 3.4], [7, 20, 2.6]], tint: night ? 0xd8e0ff : 0xffffff, rim: night ? 'rgba(160,180,255,.55)' : 'rgba(255,236,200,.6)', rimDir: 1,
    update(t, sh, lt) { bugs(t); const red = V(opt(sh, 'red'), lt, 0), fl = red > .5 ? 1 : red * 2;
      bulbs.forEach(([b, s], i) => { b.material.color.setRGB(.85 + .15 * fl, .82 * (1 - fl) + .1 * fl, .76 * (1 - fl) + .08 * fl); s.scale.setScalar(fl * (1.1 + .1 * Math.sin(t * 6 + i))); });
      porchRed.intensity = fl * 60; const fi = V(opt(sh, 'fire'), lt, 0); fireS.scale.setScalar(fi * 4 * (1 + .12 * Math.sin(t * 13))); fireL.intensity = fi * 80;
      const W = opt(sh, 'works') || []; works.forEach((B, i) => { const w = W[i], k = w ? lt - w[0] : -1; B.g.visible = k >= 0 && k <= 1.8; if (!B.g.visible) return; B.g.position.set(w[1], w[2], w[3]);
        B.core.scale.setScalar(k < .3 ? 16 * (1 - k / .3) : 0); const R = 10 * (1 - Math.exp(-k * 3.2)), fade = Math.max(0, 1 - k / 1.8);
        B.sp.forEach(m => { const d = m.userData.d; m.position.set(d[0] * R, d[1] * R - k * k * 1.6, d[2] * R); m.scale.setScalar((.9 + .5 * Math.sin(t * 30 + d[0] * 9)) * fade * 2.6); m.material.opacity = fade; }); }); } };
}

// ===================== THE ABANDONED STORE =====================
// Aisles along z, shelves at x = ±2.2 and ±6, daylight from the front windows (z +8). The toy shelf: x -2.2, z -2.
function storeSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x8a8478, 10, 40); skyDome(scene, [[0, '#a8a090'], [1, '#c8c0b0']], null);
  lights(scene, { sky: 0xfff0d8, ground: 0x4a4038, hemi: 1.2, sunCol: 0xfff0d0, sun: 1.6, sunP: [4, 10, 16], box: 16 });
  mesh(scene, new THREE.PlaneGeometry(30, 30), M(0xffffff, { map: tileTex() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); mesh(scene, new THREE.PlaneGeometry(30, 30), M(0x8a8478), 0, 4, 0, { rx: Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(30, 4, .3), M(0xb8ae98), 0, 2, -9); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 4, 20), M(0xb8ae98), sd * 10, 2, 0));
  for (let x = -8; x <= 8; x += 4) { mesh(scene, new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ color: 0xfff4dc }), x, 2.2, 9.5, { ry: Math.PI, cast: false }); }
  const r = rnd(401), cols = [0xc83a2a, 0x3a6ab8, 0xe8b84a, 0x4a9a4a, 0xe8e4dc, 0x8a4ab8];
  [-6, -2.2, 2.2, 6].forEach((x, si) => { const g = new THREE.Group(); g.position.set(x, 0, -1); scene.add(g); mesh(g, new THREE.BoxGeometry(.9, 2.2, 10), M(0x8a8e90), 0, 1.1, 0, { ink: 1.01 }); [.35, .95, 1.55].forEach(y => mesh(g, new THREE.BoxGeometry(1.3, .06, 10), M(0xb8bcbe), 0, y, 0));
    const L = []; for (let i = 0; i < 70; i++) { if (r() < .45) continue; const side = r() < .5 ? -1 : 1, y = [.35, .95, 1.55][i % 3]; L.push([side * .5, y + .12, -4.6 + r() * 9.2, r() * .5, r() < .15 ? 1.3 : 0, [.18 + r() * .1, .24 + r() * .1, .14], 0, cols[(i + si) % 6]]); } inst(g, new THREE.BoxGeometry(1, 1, 1), M(0xffffff), L);
    occAdd({ obj: g, c: [x, 1, -1], r: 1.2 }); });
  const J = []; for (let i = 0; i < 40; i++) J.push([-8 + r() * 16, .06, -6 + r() * 12, r() * 6, r() * 1.5, [.2, .1, .14], 0, cols[i % 6]]); inst(scene, new THREE.BoxGeometry(1, 1, 1), M(0xffffff), J);
  godRays(scene, [0, 3.6, 9], [0, 0, 2], 5, 0xfff0d0, .1, 402); const dust = particles(scene, 120, [-8, 8, .3, 3.6, -6, 8], 0xfff6e0, .04, 403, { hover: true });
  scene.userData.occ = occReset();
  return { scene, block: [[-6, -1, 1.1], [-2.2, -1, 1.1], [2.2, -1, 1.1], [6, -1, 1.1]], tint: 0xffffff, rim: 'rgba(255,236,200,.6)', rimDir: 1, update(t) { dust(t); } };
}

// ===================== THE FOOTBRIDGE IN THE WOODS =====================
// A river runs along x at z 0 (5 m wide); a wooden footbridge crosses it along z (x 0, deck y .9). Pines all round. mode 'day' | 'dusk'.
function bridgeSet(mode) { occReset(); const dusk = mode === 'dusk', scene = new THREE.Scene(); scene.fog = new THREE.Fog(dusk ? 0xc8a08a : 0xb8c8c0, 18, 90);
  skyDome(scene, dusk ? [[0, '#3a3a6a'], [.6, '#c88a7a'], [1, '#f0b890']] : [[0, '#5a8ac0'], [.6, '#a8c8d8'], [1, '#e0ecec']], { p: [60, 50, -100], s: 50, col: 'rgba(255,240,210,1)' });
  lights(scene, dusk ? { sky: 0xffc8a8, ground: 0x3a3a30, hemi: 1.1, sunCol: 0xffb080, sun: 1.8, sunP: [40, 30, -30], box: 30 } : { sky: 0xdcecff, ground: 0x4a5a3a, hemi: 1.3, sunCol: 0xfff0d0, sun: 2.2, sunP: [30, 50, 20], box: 30 });
  [-1, 1].forEach(sd => mesh(scene, new THREE.PlaneGeometry(120, 60), M(0xffffff, { map: ground('#6a7a44', { pebbles: 200, scribbles: 40, patches: 30 }, [12, 6], 501 + sd) }), 0, 0, sd * 33, { rx: -Math.PI / 2, cast: false }));
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(120, 1.6, 1.4), M(0xffffff, { map: stones('#7a7468', 3, [40, 1], 503) }), 0, -.6, sd * 3.1, { rx: sd * .5, cast: false }));
  const wt = water('#3a5a6a', [20, 2], 504); mesh(scene, new THREE.PlaneGeometry(120, 6), M(0xffffff, { map: wt }), 0, -.9, 0, { rx: -Math.PI / 2, cast: false });
  const deck = new THREE.Group(); scene.add(deck); const pl = M(0xffffff, { map: planks('#8a6a48', 6, [1, 4], 505) }); mesh(deck, new THREE.BoxGeometry(1.8, .14, 9), pl, 0, .9, 0); [-.9, .9].forEach(x => { mesh(deck, new THREE.BoxGeometry(.08, .08, 9), M(0x6a4a30), x, 1.9, 0); for (let z = -4.4; z <= 4.4; z += 1.1) mesh(deck, new THREE.BoxGeometry(.08, 1.0, .08), M(0x6a4a30), x, 1.4, z); });
  [-2.2, 2.2].forEach(z => [-.8, .8].forEach(x => mesh(deck, new THREE.CylinderGeometry(.12, .14, 2.2, 8), M(0x5a4030), x, -.1, z)));
  const sandM = M(0xffffff, { map: sand('#e0d0a8', [2, 20], 506) }); [-1, 1].forEach(sd => mesh(scene, new THREE.PlaneGeometry(1.6, 40), sandM, 0, .02, sd * 24.4, { rx: -Math.PI / 2, cast: false }));
  const r = rnd(507); for (let i = 0; i < 70; i++) { const x = -40 + r() * 80, z = (r() < .5 ? -1 : 1) * (5 + r() * 30); if (Math.abs(x) < 3) continue; pine(scene, x, z, .9 + r() * .7, 510 + i); }
  rocks(scene, 40, [-30, 30, -3, 3], 508, 0x7a7670); grass(scene, 600, [-30, 30, -20, 20], 509, [0x6a8a4a, 0x7a9a54], .4);
  const motes = particles(scene, 80, [-10, 10, .5, 4, -10, 10], 0xfff6d0, .05, 511, { hover: true });
  scene.userData.occ = occReset();
  return { scene, tint: 0xffffff, rim: 'rgba(255,236,200,.6)', rimDir: 1, update(t) { motes(t); wt.offset.x = t * .05; } };
}

// ===================== THE WATERFALL =====================
// A cliff along x at z -10 (12 m tall), the fall at x 0 (6 m wide) into a pool (centre z -5), rocks to stand on at z 0..4. Lee and Marcus stand on the near shore.
function fallsSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xb8ccd0, 16, 80);
  skyDome(scene, [[0, '#5a8ac0'], [.6, '#a8c8d8'], [1, '#e0ecec']], { p: [40, 60, -100], s: 50, col: 'rgba(255,250,220,1)' });
  lights(scene, { sky: 0xdcecff, ground: 0x3a4a3a, hemi: 1.3, sunCol: 0xfff0d0, sun: 2.0, sunP: [20, 40, 30], box: 26 });
  mesh(scene, new THREE.PlaneGeometry(80, 40), M(0xffffff, { map: ground('#5a6a40', { pebbles: 300, scribbles: 40, patches: 20 }, [10, 5], 601) }), 0, 0, 12, { rx: -Math.PI / 2, cast: false });
  const cliffM = M(0xffffff, { map: stones('#6a6660', 4, [6, 2], 602) }); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(30, 14, 4), cliffM, sd * 18.5, 7, -12, { ink: 1.01 })); mesh(scene, new THREE.BoxGeometry(8, 2, 4), cliffM, 0, 13, -12);
  const ft = ctex(128, 512, (x, w, h) => { x.fillStyle = '#c8e0e8'; x.fillRect(0, 0, w, h); const r = rnd(603); for (let i = 0; i < 200; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.8)' : 'rgba(120,170,190,.5)'; x.fillRect(r() * w, r() * h, 2 + r() * 4, 20 + r() * 60); } }, [3, 2]);
  const fall = mesh(scene, new THREE.PlaneGeometry(7, 13), basic(ft, { transparent: true, opacity: .92 }), 0, 6.3, -10.1, { cast: false });
  const pt = water('#4a7a8a', [6, 3], 604); mesh(scene, new THREE.CircleGeometry(7, 32), M(0xffffff, { map: pt }), 0, .04, -5, { rx: -Math.PI / 2, cast: false });
  mist(scene, [[0, 1, -8, 6], [-2, 2, -7, 5], [2, 1.5, -6.5, 5]], 'rgba(255,255,255,1)', .35);
  rocks(scene, 30, [-8, 8, -2, 2], 605, 0x7a7670); rocks(scene, 20, [-12, 12, -9, -3], 606, 0x6a6660);
  const r = rnd(607); for (let i = 0; i < 40; i++) { const x = -30 + r() * 60, z = -14 - r() * 20; pine(scene, x, z, 1 + r() * .7, 610 + i); } for (let i = 0; i < 20; i++) { const x = (r() < .5 ? -1 : 1) * (10 + r() * 20), z = r() * 24; pine(scene, x, z, .9 + r() * .6, 650 + i); }
  const spray = particles(scene, 160, [-3.5, 3.5, 0, 4, -8, -3], 0xffffff, .12, 608, { rise: .8, dx: .4 });
  scene.userData.occ = occReset();
  return { scene, tint: 0xffffff, rim: 'rgba(255,240,220,.6)', rimDir: 1, update(t) { spray(t); ft.offset.y = t * 1.6; pt.offset.x = t * .04; } };
}

// ===================== THE BASEMENT =====================
// A concrete room 10 x 8, stairs down the west wall (x -4.2, rising toward z -3, the nail on the 4th step), the workbench + monitor wall on the north wall (z -3.8),
// the speaker and microphone on the bench at x 1.5, a mattress-padded corner (east). o.red 0..1, o.flood 0..1 (water up to .5 m), o.screech 0..1 (speaker pulses).
function basementSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x14100e, 8, 30); skyDome(scene, [[0, '#050404'], [1, '#0a0808']], null);
  lights(scene, { sky: 0xffd8b0, ground: 0x2a1e18, hemi: .55, sunCol: 0xffd8a0, sun: .9, sunP: [2, 6, 6], box: 10, flat: true });
  const cT = concreteT('#6a645c', [3, 2], 701); mesh(scene, new THREE.PlaneGeometry(14, 12), M(0xffffff, { map: cT }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.BoxGeometry(14, 3.2, .3), M(0xffffff, { map: concreteT('#7a746a', [3, 1], 702) }), 0, 1.6, -4.1); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 3.2, 12), M(0xffffff, { map: concreteT('#746e64', [3, 1], 703) }), sd * 5.2, 1.6, 0));
  mesh(scene, new THREE.PlaneGeometry(10.4, 12), M(0x3a2e26), 1.8, 3.2, 0, { rx: Math.PI / 2, cast: false }); mesh(scene, new THREE.PlaneGeometry(3.6, 7), M(0x3a2e26), -5.2, 3.2, 3.6, { rx: Math.PI / 2, cast: false }); for (let x = -3; x <= 4.5; x += 1.5) mesh(scene, new THREE.BoxGeometry(.18, .26, 12), M(0x5a4430), x, 3.07, 0);
  // stairs
  const st = new THREE.Group(); st.position.set(-4.2, 0, 1.2); scene.add(st); const wd = M(0xffffff, { map: planks('#8a6a48', 3, [1, 1], 704) }); for (let i = 0; i < 9; i++) mesh(st, new THREE.BoxGeometry(1.4, .08, .4), wd, 0, .3 + i * .32, -i * .36); [-.72, .72].forEach(x => mesh(st, new THREE.BoxGeometry(.08, .3, 3.8), M(0x5a4430), x, 1.6, -1.45, { rx: -.72 }));
  mesh(st, new THREE.ConeGeometry(.02, .12, 6), M(0xb8bcc0), .2, .3 + 3 * .32 + .1, -3 * .36, {});
  // workbench + electronics + the wall of monitors
  const wb = new THREE.Group(); wb.position.set(.8, 0, -3.3); scene.add(wb); mesh(wb, new THREE.BoxGeometry(5.2, .1, 1.1), M(0xffffff, { map: woodGrain('#7a5a3a', [2, 1], 705) }), 0, .95, 0); [[-2.4, -.4], [2.4, -.4], [-2.4, .4], [2.4, .4]].forEach(([x, z]) => mesh(wb, new THREE.BoxGeometry(.1, .95, .1), M(0x4a3a2a), x, .47, z));
  const r = rnd(706); for (let i = 0; i < 16; i++) mesh(wb, new THREE.BoxGeometry(.12 + r() * .2, .06, .1 + r() * .14), M([0xd8b48a, 0x3a3a3e, 0x5a8a5a, 0xb8b8b4][i % 4]), -2.2 + r() * 2.6, 1.03, -.3 + r() * .6, { cast: false });
  for (let i = 0; i < 8; i++) { const a = mesh(wb, new THREE.TorusGeometry(.05, .018, 6, 12, 4.2), M(0xd8b48a), -2 + (i % 4) * .3, 1.06, .1 + Math.floor(i / 4) * .2, { rx: Math.PI / 2 }); }
  const mon = []; for (let i = 0; i < 6; i++) { const x = -1.6 + (i % 3) * 1.25, y = 1.7 + Math.floor(i / 3) * .9; mesh(wb, new RoundedBoxGeometry(1.1, .82, .6, 2, .05), M(0x2a2a2c), x, y, -.25, { ink: 1.02 }); const sc = mesh(wb, new THREE.PlaneGeometry(.88, .64), basic(feedTex(710 + i)), x, y, .06, { cast: false }); mon.push(sc); }
  const spk = new THREE.Group(); spk.position.set(2.2, 1.0, 0); wb.add(spk); mesh(spk, new RoundedBoxGeometry(.6, .9, .5, 2, .04), M(0x1e1e20), 0, .45, 0, { ink: 1.02 }); const cone = mesh(spk, new THREE.CircleGeometry(.2, 20), M(0x3a3a3e), 0, .5, .26, { cast: false });
  const micS = new THREE.Group(); micS.position.set(1.4, 1.0, .3); wb.add(micS); mesh(micS, new THREE.CylinderGeometry(.08, .1, .04, 12), M(0x2a2a2e), 0, .02, 0); mesh(micS, new THREE.CylinderGeometry(.012, .012, .4, 6), M(0x5a5a5e), 0, .22, 0); mesh(micS, new THREE.SphereGeometry(.05, 12, 10), M(0x8a8e94), 0, .45, 0);
  occAdd({ obj: wb, c: [.8, 1.4, -3.3], r: 2.8 });
  // mattresses and pillows padding the east corner; a crib-box; a hanging bulb
  [[4.6, 1.2, -1, 1.6], [4.6, 1.2, 1.4, 1.6]].forEach(([x, y, z, h]) => mesh(scene, new RoundedBoxGeometry(.3, 2.4, 1.9, 3, .1), M(0xd8ccb8), x, y, z, { ink: 1.02 }));
  mesh(scene, new RoundedBoxGeometry(1.0, .6, .7, 3, .06), M(0x6a5a4a), 3.6, .3, 2.4, { ink: 1.02 }); mesh(scene, new THREE.BoxGeometry(.9, .06, .6), M(0x8a8478), 3.6, .64, 2.4);
  const bulb = mesh(scene, new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), .5, 2.7, 0, { cast: false }); mesh(scene, new THREE.CylinderGeometry(.005, .005, .5, 4), M(0x1a1a1a), .5, 2.97, 0, { cast: false });
  const warm = new THREE.PointLight(0xffd090, 18, 12); warm.position.set(.5, 2.5, 0); scene.add(warm); const redL = new THREE.PointLight(0xff2010, 0, 16); redL.position.set(0, 2.6, 1); scene.add(redL);
  const fT = water('#2a3a3a', [4, 3], 707); const flood = mesh(scene, new THREE.PlaneGeometry(10.4, 9), M(0xffffff, { map: fT, transparent: true, opacity: .8 }), 0, .01, 0, { rx: -Math.PI / 2, cast: false });
  const pulse = sprite('rgba(255,140,190,1)', 0, 3.0, 1.5, -3.0, scene);
  scene.userData.occ = occReset();
  return { scene, tint: 0xffeedd, rim: 'rgba(255,200,150,.5)', rimDir: 1,
    update(t, sh, lt) { const red = V(opt(sh, 'red'), lt, 0), fl = V(opt(sh, 'flood'), lt, 0), sc = V(opt(sh, 'screech'), lt, 0);
      redL.intensity = red * 40; warm.intensity = 18 * (1 - red * .7); bulb.material.color.setRGB(1, .88 * (1 - red) + .1, .6 * (1 - red) + .05);
      flood.visible = fl > .01; flood.position.y = fl * .5; fT.offset.x = t * .03; cone.scale.setScalar(1 + sc * .25 * Math.abs(Math.sin(t * 40)));
      pulse.scale.setScalar(sc * (2.5 + 1.5 * Math.abs(Math.sin(t * 18)))); mon.forEach((m, i) => { m.material.color.setScalar(.85 + .15 * Math.sin(t * 7 + i)); }); } };
}

// ===================== THE BATHROOM =====================
// A small tiled bathroom: the tub along the north wall (centre x 0, z -1.2), a window (night), a red bulb. o.red 0..1.
function bathSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x100c0c, 6, 20); skyDome(scene, [[0, '#050404'], [1, '#0a0808']], null);
  lights(scene, { sky: 0xb8c8ff, ground: 0x1a1414, hemi: .5, sunCol: 0x9ab0ff, sun: .6, sunP: [-3, 5, 4], box: 6, flat: true });
  mesh(scene, new THREE.PlaneGeometry(8, 8), M(0xffffff, { map: tileTex() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false }); const tw = M(0xffffff, { map: tileTex() });
  mesh(scene, new THREE.BoxGeometry(8, 3, .2), tw, 0, 1.5, -2.1); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.2, 3, 6), tw, sd * 2.6, 1.5, 0));
  mesh(scene, new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: 0x1a2440 }), -1.6, 2.0, -1.99, { cast: false });
  const tub = new THREE.Group(); tub.position.set(.2, 0, -1.25); scene.add(tub); mesh(tub, new RoundedBoxGeometry(2.0, .7, .95, 4, .2), M(0xf4f2ec), 0, .35, 0, { ink: 1.02 }); mesh(tub, new RoundedBoxGeometry(1.8, .1, .75, 2, .05), M(0x8a9a9a), 0, .62, 0, { cast: false });
  mesh(scene, new THREE.CylinderGeometry(.02, .02, 2.2, 6), M(0xb8bcc0), .2, 2.6, -1.7, { rz: Math.PI / 2 });
  const cur = mesh(scene, new THREE.PlaneGeometry(.45, 1.8), M(0xd8e0e0, { transparent: true, opacity: .55, side: THREE.DoubleSide }), 1.15, 1.65, -.75, { cast: false });
  const redL = new THREE.PointLight(0xff2010, 0, 10); redL.position.set(0, 2.6, .5); scene.add(redL); const bulb = mesh(scene, new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0x8a2020 }), 0, 2.8, .5, { cast: false });
  scene.userData.occ = occReset();
  return { scene, tint: 0xffeeee, rim: 'rgba(255,120,110,.4)', rimDir: 1, update(t, sh, lt) { const red = V(opt(sh, 'red'), lt, 0); redL.intensity = red * 30; bulb.material.color.setRGB(.5 + .5 * red, .1, .1); } };
}

// ===================== INSIDE THE SILO =====================
// A corrugated drum (radius 3), the corn surface at y o.corn (default 0), light falling from the hatch above. o.hatch 0..1 (a panel falls in).
function siloSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a140c, 6, 24); skyDome(scene, [[0, '#0a0806'], [1, '#14100a']], null);
  lights(scene, { sky: 0xffe0b0, ground: 0x3a2a10, hemi: .7, sunCol: 0xfff0d0, sun: 1.4, sunP: [1, 14, .5], box: 6, flat: true });
  const cm = M(0xffffff, { map: corrTex('#8a9094'), side: THREE.BackSide }); cm.map.wrapS = THREE.RepeatWrapping; cm.map.repeat.set(8, 3); mesh(scene, new THREE.CylinderGeometry(3.2, 3.2, 16, 32, 1, true), cm, 0, 6, 0, { cast: false });
  const ct = cornTex(); const corn = mesh(scene, new THREE.CircleGeometry(3.2, 32), M(0xffffff, { map: ct }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const mound = mesh(scene, new THREE.SphereGeometry(2.2, 24, 12, 0, 6.3, 0, 1.0), M(0xffffff, { map: ct }), 0, -1.6, -.5, { cast: false });
  godRays(scene, [0, 12, 0], [0, 0, 0], 4, 0xfff0c0, .14, 801); const dust = particles(scene, 140, [-2.6, 2.6, 0, 8, -2.6, 2.6], 0xffe8b0, .05, 802, { hover: true });
  const panel = mesh(scene, new THREE.BoxGeometry(1.2, .05, .9), M(0x7a8286), -1.3, 11, -1.4, {});
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff2e0, rim: 'rgba(255,220,150,.5)', rimDir: 1, update(t, sh, lt) { dust(t); const h = V(opt(sh, 'hatch'), lt, 0); panel.position.y = 11 - h * 10.6; panel.rotation.z = h * 2.4; panel.rotation.x = h * 1.1; ct.offset.y = V(opt(sh, 'flow'), lt, 0) * t * .02; } };
}

export const QPSETS = { farmDay: () => farmSet('day'), farmDusk: () => farmSet('dusk'), farmNight: () => farmSet('night'), store: storeSet, bridgeDay: () => bridgeSet('day'), bridgeDusk: () => bridgeSet('dusk'),
  falls: fallsSet, basement: basementSet, bath: bathSet, siloIn: siloSet };
