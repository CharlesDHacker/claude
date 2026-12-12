// MR01 sets: the cinema lobby (posters that swallow the hosts), the Glade, the Maze, the lift cage, the abandoned lab, the scorched world.
// Original layouts built from the story's descriptions; no film sets copied.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, occAdd, lights, skyDome, godRays, particles, mist, clouds, ctex, inst, glowTex, grass, rocks, pine } from './sets3d.js';
import { ground, stones, planks, woodGrain, foliage, sand, bark } from './drawtex.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lightPool, crate, barrel, sack } from './kit.js';
import { PROPS3D } from './props3d.js';

// keyframe / tween evaluator for set options (same shapes as the generator's A() and K())
const ease = (e, x) => e === 'lin' ? x : e === 'i' ? x * x : e === 'o' ? 1 - (1 - x) * (1 - x) : x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function V(v, lt, d = 0) { if (v == null) return d; if (typeof v !== 'object' || Array.isArray(v)) return v;
  if ('a' in v) { const x = Math.min(1, Math.max(0, (lt - v.t0) / ((v.t1 - v.t0) || 1e-6))); return v.a + (v.b - v.a) * ease(v.e, x); }
  if (v.k) { const k = v.k; if (lt <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (lt < k[i + 1][0]) { const x = (lt - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * ease(v.e, x); } return k[k.length - 1][1]; } return d; }
const opt = (sh, key) => (sh && sh.o && sh.o[key]) ?? null;
const basic = (map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map, toneMapped: false }, o));

// ---------- textures ----------
const carpet = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#4a1422'; x.fillRect(0, 0, w, h); const r = rnd(81);
  for (let i = 0; i < 60; i++) { x.strokeStyle = ['#c8963a', '#2a6a72', '#7a2a3a'][i % 3]; x.lineWidth = 6; x.beginPath(); const cx = r() * w, cy = r() * h; x.arc(cx, cy, 14 + r() * 26, r() * 6, r() * 6 + 3.5); x.stroke(); }
  for (let i = 0; i < 90; i++) { x.fillStyle = ['#e8b84a', '#3aa0a8'][i % 2]; const cx = r() * w, cy = r() * h; x.save(); x.translate(cx, cy); x.rotate(r() * 6); x.fillRect(-6, -2, 12, 4); x.restore(); } }, [10, 8]);
const panelTex = (base, line) => ctex(256, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 8; x.strokeRect(18, 18, w - 36, h * .62); x.strokeRect(18, h * .7, w - 36, h * .26); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(24, 24, 30, h * .6); }, [1, 1]);
const _con = {}; const concrete = (seed, rep) => { const b = _con[seed % 4] || (_con[seed % 4] = concrete0(seed % 4, [1, 1])); const t = b.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.needsUpdate = true; return t; }; const concrete0 = (seed, rep) => ctex(512, 512, (x, w, h) => { x.fillStyle = '#7a7c78'; x.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < .5 ? '40,42,40' : '170,172,166'},${.05 + r() * .1})`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
  x.strokeStyle = 'rgba(40,40,40,.35)'; x.lineWidth = 3; for (let y = 0; y < h; y += 128) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } for (let xx = 0; xx < w; xx += 256) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, h); x.stroke(); }
  for (let i = 0; i < 18; i++) { const sx = r() * w, sy = r() * h; x.strokeStyle = 'rgba(30,30,28,.3)'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, sy); let px = sx, py = sy; for (let k = 0; k < 6; k++) { px += (r() - .5) * 30; py += 10 + r() * 20; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 40; i++) { const sx = r() * w; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(50,46,40,0)'); g.addColorStop(1, 'rgba(50,46,40,.18)'); x.fillStyle = g; x.fillRect(sx, r() * h * .5, 4 + r() * 10, h); } }, rep);
const _ivy = {}; const ivyTex = (seed) => _ivy[seed % 6] || (_ivy[seed % 6] = ivyTex0(seed % 6)); const ivyTex0 = (seed) => ctex(256, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); const r = rnd(seed); const cols = ['#2e5a2a', '#3e6e32', '#4a7a3a', '#26482a', '#5a8a42'];
  for (let s = 0; s < 6; s++) { let cx = 30 + r() * (w - 60); for (let y = 0; y < h; y += 6) { cx += (r() - .5) * 6; const sp = 18 + Math.sin(y * .02 + s) * 14 + r() * 10; for (let k = 0; k < 2; k++) { x.fillStyle = cols[(r() * cols.length) | 0]; x.beginPath(); x.ellipse(cx + (r() - .5) * sp * 2, y, 6 + r() * 7, 4 + r() * 5, r() * 3, 0, 7); x.fill(); } } } }, [1, 1]);
const wireTex = () => ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#8a8e90'; x.lineWidth = 5; for (let i = -w; i < w * 2; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); } }, [4, 4]);
const shaftTex = () => ctex(256, 512, (x, w, h) => { x.fillStyle = '#2a2c2e'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3e40'; for (let y = 0; y < h; y += 64) x.fillRect(0, y, w, 10); x.fillStyle = 'rgba(200,120,40,.5)'; for (let y = 32; y < h; y += 128) for (let k = 0; k < w; k += 40) x.fillRect(k, y, 20, 8); }, [2, 6]);
const screenTex = (kind) => ctex(512, 320, (x, w, h) => { x.fillStyle = kind === 'map' ? '#06140c' : '#081420'; x.fillRect(0, 0, w, h);
  if (kind === 'map') { x.strokeStyle = '#3ae87a'; x.lineWidth = 6; const r = rnd(91); for (let i = 0; i < 16; i++) { const a = r() * w, b = r() * h; x.strokeRect(a, b, 40 + r() * 120, 30 + r() * 80); } }
  else { x.fillStyle = '#3aa8e8'; for (let i = 0; i < 14; i++) x.fillRect(30, 30 + i * 18, 80 + (i * 53) % 340, 8); x.strokeStyle = '#3aa8e8'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 40; i++) x.lineTo(260 + i * 6, 200 + Math.sin(i * .7) * 40); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1); }, null);
const scanTex = () => ctex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(120,200,255,.16)'; for (let y = 0; y < h; y += 6) x.fillRect(0, y, w, 2); }, [1, 8]);
const spiralTex = () => ctex(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); for (let a = 0; a < 6; a++) { x.rotate(Math.PI / 3); x.beginPath(); for (let i = 0; i < 120; i++) { const t = i / 120, r = t * w * .5, an = t * 7; x.lineTo(Math.cos(an) * r, Math.sin(an) * r); } x.strokeStyle = a % 2 ? 'rgba(140,255,170,.9)' : 'rgba(255,255,255,.85)'; x.lineWidth = 18; x.stroke(); }
  const g = x.createRadialGradient(0, 0, 0, 0, 0, w * .5); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(180,255,200,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); }, null);
const winTex = (seed) => ctex(256, 512, (x, w, h) => { x.fillStyle = '#5a4a44'; x.fillRect(0, 0, w, h); const r = rnd(seed); for (let yy = 16; yy < h; yy += 40) for (let xx = 14; xx < w; xx += 36) { x.fillStyle = r() < .3 ? '#1a1414' : r() < .5 ? '#3a2e2a' : '#2a2220'; x.fillRect(xx, yy, 22, 26); } x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) x.fillRect(r() * w, r() * h, 30 + r() * 60, 40 + r() * 100); }, [1, 1]);

// ---------- props ----------
function posterBox(par, x, z, kind, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  const tx = ctex(600, 900, (c, w, h) => window.posterArt(c, w, h, kind), null); const mat = basic(tx); mat.color = new THREE.Color(1, 1, 1);
  mesh(g, new RoundedBoxGeometry(1.86, 2.66, .14, 3, .03), M(0xc8963a), 0, 1.95, 0, { ink: 1.02 }); const p = mesh(g, new THREE.PlaneGeometry(1.64, 2.44), mat, 0, 1.95, .075, { cast: false });
  [-1, 1].forEach(s => mesh(g, new THREE.SphereGeometry(.05, 10, 8), basic(null, { color: 0xfff0c0 }), s * .82, 3.34, .1, { cast: false })); return { g, mat, plane: p }; }
function stanchion(par, x, z) { mesh(par, new THREE.CylinderGeometry(.18, .2, .05, 20), M(0xc8963a), x, .025, z); mesh(par, new THREE.CylinderGeometry(.03, .03, .95, 10), M(0xd8a848), x, .5, z); mesh(par, new THREE.SphereGeometry(.06, 12, 10), M(0xe8b84a), x, 1, z); }
function rope(par, a, b, col = 0x9a1a2a) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, .92 - Math.sin(t * Math.PI) * .22, a[2] + (b[2] - a[2]) * t)); } mesh(par, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .035, 8), M(col), 0, 0, 0); }
function popcornMachine(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  mesh(g, new RoundedBoxGeometry(.9, .8, .6, 3, .04), M(0xc8242a), 0, 1.4, 0, { ink: 1.03 }); mesh(g, new THREE.BoxGeometry(.84, .72, .56), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .25, roughness: .05 }), 0, 2.16, 0);
  const pop = new THREE.SphereGeometry(.05, 6, 5), r = rnd(83), L = []; for (let i = 0; i < 140; i++) L.push([(r() - .5) * .76, 1.84 + r() * .26, (r() - .5) * .5, r() * 6, 0, 1]); inst(g, pop, M(0xfff2c8), L);
  mesh(g, new RoundedBoxGeometry(.96, .12, .66, 2, .03), M(0xe8b84a), 0, 2.56, 0, { ink: 1.03 }); const lamp = new THREE.PointLight(0xffc060, 3, 3); lamp.position.set(0, 2.3, .2); g.add(lamp); return g; }
function vineCurtain(par, x, y0, z, h, ry, seed) { const r = rnd(seed); for (let i = 0; i < 7; i++) { const vx = x + (r() - .5) * 2.4, len = h * (.4 + r() * .6), pts = []; for (let k = 0; k <= 8; k++) pts.push(new THREE.Vector3(vx + Math.sin(k + i) * .1, y0 - len * k / 8, z)); mesh(par, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .03, 5), M(0x3e5a2a), 0, 0, 0, { cast: false }); } }

// a giant wall slab with ivy on both faces; long axis along x (ry rotates it)
function bigWall(par, x, z, len, h, thick, ry, seed, ivy = true) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  const tx = concrete(seed, [Math.max(1, len / 8), h / 8]); mesh(g, new THREE.BoxGeometry(len, h, thick), M(0xffffff, { map: tx }), 0, h / 2, 0, { cast: true });
  mesh(g, new THREE.BoxGeometry(len + .2, .5, thick + .3), M(0x6a6c68), 0, h - .25, 0, { cast: false });
  if (ivy) { const r = rnd(seed + 7); const n = Math.max(1, Math.round(len / 3.2)); for (let i = 0; i < n; i++) [-1, 1].forEach(sd => { if (r() < .25) return; const w = 1.8 + r() * 2.6, ih = h * (.45 + r() * .55), ix = -len / 2 + (i + .5) * (len / n) + (r() - .5); const m = new THREE.MeshToonMaterial({ map: ivyTex(seed * 31 + i * 2 + (sd > 0)), transparent: true, alphaTest: .4, side: THREE.DoubleSide });
      mesh(g, new THREE.PlaneGeometry(w, ih), m, ix, h - ih / 2, sd * (thick / 2 + .03), { ry: sd > 0 ? 0 : Math.PI, cast: false }); }); }
  return g; }

// ===================== LOBBY =====================
// Hosts stand around x 0, z -1.5 facing +z. Back wall (posters) at z -5. Concessions on the right (x +8..+11), theater doors on the left.
function lobbySet(center = 'maze') { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a1018, 18, 60); skyDome(scene, [[0, '#1a0a10'], [1, '#2a1018']], null);
  lights(scene, { sky: 0xffd8c0, ground: 0x3a1420, hemi: 1.1, sunCol: 0xffe0b0, sun: 1.3, sunP: [3, 10, 8], box: 16, flat: true });
  mesh(scene, new THREE.PlaneGeometry(40, 30), M(0xffffff, { map: carpet() }), 0, 0, 5, { rx: -Math.PI / 2, cast: false });
  const wallM = M(0xffffff, { map: panelTex('#5a1622', '#3a0c16') }); wallM.map.wrapS = THREE.RepeatWrapping; wallM.map.repeat.set(14, 1);
  mesh(scene, new THREE.BoxGeometry(40, 5.2, .3), wallM, 0, 2.6, -5.2); mesh(scene, new THREE.BoxGeometry(40, .25, .4), M(0xc8963a), 0, .12, -5.0); mesh(scene, new THREE.BoxGeometry(40, .2, .4), M(0xc8963a), 0, 4.0, -5.0);
  [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 5.2, 30), wallM, sd * 13, 2.6, 8));
  mesh(scene, new THREE.PlaneGeometry(40, 30), M(0x1e0a10), 0, 5.2, 5, { rx: Math.PI / 2, cast: false });
  for (let x = -10; x <= 10; x += 4) for (let z = -2; z <= 12; z += 5) { mesh(scene, new THREE.CircleGeometry(.22, 20), basic(null, { color: 0xfff0d0 }), x, 5.18, z, { rx: Math.PI / 2, cast: false }); }
  // posters: the Maze Runner one dead centre, others along the wall, each with a pool of light on the carpet
  const posters = {}; [[-8, 'karaoke'], [-4, 'space'], [0, center], [4, center === 'maze' ? 'donut' : 'maze'], [8, 'cowboy']].forEach(([x, k], i) => { posters[i === 2 ? 'center' : k] = posterBox(scene, x, -4.98, k); lightPool(scene, x, -3.8, 1.6, 'rgba(255,220,170,1)', .25);
    [-1, 1].forEach(s => { const sc = new THREE.PointLight(0xffd8a0, 1.2, 4); sc.position.set(x + s * 1.2, 3.6, -4.6); scene.add(sc); }); });
  // ropes in front of every poster but the middle one (the gap Kernel walks through)
  [[-9.4, -6.6], [-5.4, -2.6], [2.6, 5.4], [6.6, 9.4]].forEach(([a, b]) => { stanchion(scene, a, -3.4); stanchion(scene, b, -3.4); rope(scene, [a, 0, -3.4], [b, 0, -3.4]); });
  // concessions: counter, glass case, popcorn machine, glowing menu board
  const cg = new THREE.Group(); cg.position.set(10.4, 0, 4); scene.add(cg); mesh(cg, new RoundedBoxGeometry(1.4, 1.1, 8, 3, .05), M(0x2a0c14), 0, .55, 0, { ink: 1.01 }); mesh(cg, new THREE.BoxGeometry(1.5, .08, 8.1), M(0xc8963a), 0, 1.14, 0);
  mesh(cg, new THREE.BoxGeometry(1.0, .5, 3), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .2, roughness: .05 }), 0, 1.44, -1.6); const cand = rnd(84), CL = []; for (let i = 0; i < 40; i++) CL.push([(cand() - .5) * .8, 1.26 + cand() * .1, -1.6 + (cand() - .5) * 2.6, cand() * 6, 0, 1, 0, [0xd8342a, 0x3a8ad8, 0xe8b84a, 0x4ab84a][i % 4]]); inst(cg, new THREE.BoxGeometry(.14, .08, .22), M(0xffffff), CL);
  popcornMachine(scene, 11.6, 6.2, -Math.PI / 2);
  const menu = ctex(512, 256, (x, w, h) => { x.fillStyle = '#140a0e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd86a'; x.font = '900 48px Inter, sans-serif'; x.fillText('POPCORN', 30, 70); x.fillText('SODA', 30, 140); x.fillText('CANDY', 30, 210); x.fillStyle = '#ff6a8a'; x.fillText('$5', 380, 70); x.fillText('$3', 380, 140); x.fillText('$2', 380, 210); }, null);
  mesh(scene, new THREE.PlaneGeometry(3.2, 1.6), basic(menu), 12.8, 3.6, 4, { ry: -Math.PI / 2, cast: false });
  // the theater doors on the left with a lit sign, and a marquee strip over the posters
  [-1, 1].forEach(s => mesh(scene, new RoundedBoxGeometry(1.3, 2.6, .2, 3, .04), M(0x7a1a26), -12.8, 1.3, 4 + s * .68, { ry: Math.PI / 2, ink: 1.02 }));
  const sign = ctex(512, 128, (x, w, h) => { x.fillStyle = '#100608'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd86a'; x.font = '900 72px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('THEATER 3', w / 2, 92); }, null); mesh(scene, new THREE.PlaneGeometry(2.2, .55), basic(sign), -12.82, 3.1, 4, { ry: Math.PI / 2, cast: false });
  const marq = ctex(1024, 128, (x, w, h) => { x.fillStyle = '#100608'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 80px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('★ NOW SHOWING ★', w / 2, 96); for (let i = 10; i < w; i += 28) { x.fillStyle = '#ffd86a'; x.beginPath(); x.arc(i, 10, 6, 0, 7); x.arc(i, h - 10, 6, 0, 7); x.fill(); } }, null);
  mesh(scene, new THREE.PlaneGeometry(6, .75), basic(marq), 0, 4.55, -5.0, { cast: false });
  // a bench and a trash can for scale
  mesh(scene, new RoundedBoxGeometry(2.4, .45, .7, 2, .06), M(0x2a0c14), -7, .45, 3, { ink: 1.03 }); mesh(scene, new THREE.CylinderGeometry(.3, .26, .9, 18), M(0x2a2a2e), 7.6, .45, -3.6, { ink: 1.04 });
  // the swirl portal that opens in the Maze Runner poster (o.vortex 0..1)
  const vor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: spiralTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); vor.position.set(0, 1.95, -4.8); scene.add(vor);
  const vl = new THREE.PointLight(0x9affb8, 0, 9); vl.position.set(0, 2, -3.6); scene.add(vl);
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff4ee, rim: 'rgba(255,200,160,.5)', rimDir: 1, update(t, sh, lt) { const k = V(opt(sh, 'vortex'), lt, 0); vor.visible = k > .01; vor.scale.setScalar(.2 + k * 2.6); vor.rotation.z = -t * 3.2; vl.intensity = k * 14;
    posters.center.mat.color.setScalar(1 + k * .8); } };
}

// ===================== THE GLADE =====================
// A square field, walls 24 m tall at x/z = ±32 (3 m thick), a door gap 6 m wide in the middle of each wall. The lift hatch at the centre (0,0).
// The homestead at (-12, -9), the bonfire at (-5, 9), crops at (+14, +12), the woods in the north-east corner. The hosts' perch: the top of the south wall (y 24, z 32).
// mode: 'day' | 'dusk' | 'night'.  o.doors 0 open .. 1 shut (all four gaps).  o.hatch 0 shut .. 1 open.  o.attack: grievers inside at night (actors do that).
const GW = 32, GH = 24;
function gladeSet(mode) { occReset(); const night = mode === 'night', dusk = mode === 'dusk', scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x0c1424 : dusk ? 0xd89a7a : 0xb8d0d8, night ? 30 : 60, night ? 140 : 220);
  skyDome(scene, night ? [[0, '#02040c'], [.6, '#0a1428'], [1, '#1a2840']] : dusk ? [[0, '#2a3a6a'], [.5, '#a86a7a'], [.8, '#f0a070'], [1, '#ffd0a0']] : [[0, '#3a7ac8'], [.55, '#8ab8e0'], [1, '#d8ecf2']], night ? null : { p: dusk ? [80, 30, -120] : [40, 90, -60], s: 70, col: dusk ? 'rgba(255,170,110,1)' : 'rgba(255,250,220,1)' });
  lights(scene, night ? { sky: 0x5a7ac8, ground: 0x101828, hemi: 1.0, sunCol: 0x9ab8ff, sun: 1.3, sunP: [-30, 60, 20], box: 50 } : dusk ? { sky: 0xffc8a8, ground: 0x4a3a3a, hemi: 1.2, sunCol: 0xffa870, sun: 2.1, sunP: [50, 26, -40], box: 50 } : { sky: 0xdcecff, ground: 0x6a7a4a, hemi: 1.4, sunCol: 0xfff2d8, sun: 2.4, sunP: [30, 60, -20], box: 50 });
  mesh(scene, new THREE.PlaneGeometry(GW * 2, GW * 2), M(0xffffff, { map: ground(night ? '#2e4228' : '#5e7e3a', { pebbles: 400, scribbles: 80, patches: 40 }, [10, 10], 601) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(400, 400), M(night ? 0x141c18 : 0x4a5a3a), 0, -.05, 0, { rx: -Math.PI / 2, cast: false });
  grass(scene, 1400, [-GW + 2, GW - 2, -GW + 2, GW - 2], 602, night ? [0x34502e, 0x3e5a36] : [0x7aa04a, 0x8ab056, 0x6a9040], .3);
  // the four walls, each split around its door gap, plus the sliding door slabs and a rim of maze walls beyond (seen from the wall top)
  const doors = []; [[0, -GW, 0], [0, GW, 0], [-GW, 0, Math.PI / 2], [GW, 0, Math.PI / 2]].forEach(([x, z, ry], i) => { const seg = (GW * 2 + 3 - 6) / 2, off = 3 + seg / 2;
    [-1, 1].forEach(sd => { const dx = Math.cos(ry) * sd * off, dz = -Math.sin(ry) * sd * off; bigWall(scene, x + dx, z + dz, seg, GH, 3, ry, 610 + i * 2 + (sd > 0)); });
    [-1, 1].forEach(sd => { const d = bigWall(scene, x, z, 3.2, GH, 2.6, ry, 640 + i * 2 + (sd > 0), false); d.userData = { x, z, ry, sd }; doors.push(d); }); });
  // the maze continues past every door: corridor walls running outward, a far wall with a turn, so a gap never shows open sky
  [[0, -GW, 0, -1], [0, GW, 0, 1], [-GW, 0, 1, -1], [GW, 0, 1, 1]].forEach(([x, z, vert, sg], i) => { const out = (d) => vert ? [x + sg * d, z] : [x, z + sg * d], side = (d, l) => vert ? [x + sg * d, l] : [l, z + sg * d], ryS = vert ? 0 : Math.PI / 2, ryF = vert ? Math.PI / 2 : 0;
    [-1, 1].forEach(sd => { const [a, b] = side(12.5, sd * 4.2); bigWall(scene, a, b, 22, GH, 2, ryS, 900 + i * 4 + (sd > 0)); });
    const [fa, fb] = out(24.6); bigWall(scene, fa, fb, 30, GH, 2, ryF, 902 + i * 4);
    [-1, 1].forEach(sd => { const [a, b] = side(18, sd * 12); bigWall(scene, a, b, 14, GH, 2, ryF, 903 + i * 4 + (sd > 0)); }); });
  const r = rnd(650); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = GW + 8 + r() * 40, len = 8 + r() * 20; bigWall(scene, Math.cos(a) * d, Math.sin(a) * d, len, GH, 2.4, (r() < .5 ? 0 : Math.PI / 2), 660 + i, true); }
  // the lift hatch: two steel doors flush with the ground in a concrete frame
  mesh(scene, new THREE.BoxGeometry(4.4, .2, 4.4), M(0x6a6c6a), 0, .05, 0, { cast: false }); const hatch = [-1, 1].map(sd => { const h = new THREE.Group(); h.position.set(sd * 2, .16, 0); scene.add(h); mesh(h, new THREE.BoxGeometry(2, .08, 4), M(0xffffff, { map: wireTex() }), -sd * 1, 0, 0, { cast: false }); mesh(h, new THREE.BoxGeometry(2, .06, 4), M(0x3a3e40), -sd * 1, -.06, 0, { cast: false }); return h; });
  const pit = mesh(scene, new THREE.BoxGeometry(3.8, .1, 3.8), basic(null, { color: 0x050505 }), 0, .02, 0, { cast: false });
  // the homestead: a two-storey log frame with plank floors, ladders, and a patched canvas roof
  const hs = new THREE.Group(); hs.position.set(-12, 0, -9); hs.rotation.y = .3; scene.add(hs); const logM = M(0xffffff, { map: bark('#6a4a30', [1, 3], 671) }), plM = M(0xffffff, { map: planks('#9a7448', 5, [2, 2], 672) });
  [[-3, -2], [3, -2], [-3, 2], [3, 2], [0, -2], [0, 2]].forEach(([x, z]) => mesh(hs, new THREE.CylinderGeometry(.18, .22, 7.6, 10), logM, x, 3.8, z, { rz: (x * .01) }));
  [2.8, 5.6].forEach(y => mesh(hs, new THREE.BoxGeometry(6.6, .2, 4.6), plM, 0, y, 0)); mesh(hs, new THREE.ConeGeometry(4.6, 2.2, 4), M(0xc8b898), 0, 8.6, 0, { ry: Math.PI / 4, s: [1.1, 1, .8] });
  for (let i = 0; i < 9; i++) mesh(hs, new THREE.BoxGeometry(.12, .9, .12), logM, -3 + i * .75, 6.1, 2.2); [[-3.3, 0], [3.3, 0]].forEach(([x]) => mesh(hs, new THREE.BoxGeometry(.1, 2.8, .6), logM, x, 1.4, 1.2, { rz: .2 }));
  occAdd({ obj: hs, c: [-12, 3, -9], r: 4.5, tall: true });
  // bonfire with log seats, tents and hammocks, the "slammer" pit cage near the homestead, crates of supplies by the lift
  const fire = new THREE.Group(); fire.position.set(-5, 0, 9); scene.add(fire); for (let i = 0; i < 5; i++) mesh(fire, new THREE.CylinderGeometry(.1, .12, 1.4, 8), logM, Math.cos(i * 1.26) * .3, .3, Math.sin(i * 1.26) * .3, { rz: .9, ry: i * 1.26 }); rocks(fire, 14, [-1, 1, -1, 1], 673, 0x5a5654);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,150,50,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); flame.position.set(0, 1, 0); flame.scale.setScalar(night ? 3.2 : 1.6); fire.add(flame);
  const fl = new THREE.PointLight(0xff9a40, night ? 40 : 0, 26); fl.position.set(0, 1.6, 0); fire.add(fl); [0, 1.6, 3.2, 4.6].forEach(a => mesh(fire, new THREE.CylinderGeometry(.25, .25, 2.2, 10), logM, Math.cos(a) * 3.2, .25, Math.sin(a) * 3.2, { rz: Math.PI / 2, ry: -a }));
  [[6, -14, .2], [9, -10, -.4], [-20, 6, .6], [-22, 12, .1], [16, -2, 1.2]].forEach(([x, z, ry]) => mesh(scene, new THREE.ConeGeometry(1.4, 1.6, 4), M(0xb8a878), x, .8, z, { ry: ry + Math.PI / 4, s: [1, 1, 1.4], ink: 1.03 }));
  const slam = new THREE.Group(); slam.position.set(-5, 0, -16); scene.add(slam); mesh(slam, new THREE.CylinderGeometry(1.6, 1.6, .1, 20), M(0x2a2018), 0, .03, 0); for (let i = 0; i < 10; i++) mesh(slam, new THREE.CylinderGeometry(.05, .05, 3.2, 6), logM, -1.5 + i * .33, .1, 0, { rx: Math.PI / 2 });
  [[2.6, 2.4], [3.2, 1.6], [-2.8, 2.6]].forEach(([x, z], i) => crate(scene, x, z, .6, i)); barrel(scene, 3.4, -2.6, .7); sack(scene, -3, -2.4, .5);
  // crops: rows of green and the woods in the NE corner
  for (let i = 0; i < 7; i++) { const L = []; for (let k = 0; k < 18; k++) L.push([8 + k * .7, .25, 8 + i * 1.6, k, 0, .6 + (k % 3) * .15]); inst(scene, new THREE.SphereGeometry(.4, 8, 6), M(night ? 0x2e4a2a : 0x5a8a3a), L); mesh(scene, new THREE.PlaneGeometry(13, .9), M(0x5a4030), 14, .02, 8 + i * 1.6, { rx: -Math.PI / 2, cast: false }); }
  const tr = rnd(680); for (let i = 0; i < 34; i++) pine(scene, 14 + tr() * 15, -16 - tr() * 14, .9 + tr() * .8, 680 + i);
  for (let i = 0; i < 10; i++) pine(scene, -28 + tr() * 8, 18 + tr() * 10, .8 + tr() * .6, 720 + i);
  // torches on posts around the homestead (lit at night)
  const torches = [[-8, -4], [-16, -5], [-9, -14], [-2, 4]].map(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.06, .08, 2.2, 8), logM, x, 1.1, z); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,170,70,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); s.position.set(x, 2.3, z); s.scale.setScalar(night ? 1.4 : 0); scene.add(s); return s; });
  if (!night) clouds(scene, [[-60, 70, -150, 50], [70, 80, -170, 60], [10, 90, 160, 50]], dusk ? '#ffd0b0' : '#ffffff', dusk ? '#c88aa0' : '#c8d8e8');
  else { const st = particles(scene, 300, [-150, 150, 60, 140, -150, 150], 0xffffff, .5, 690, {}); }
  const dust = particles(scene, 120, [-20, 20, .5, 6, -20, 20], night ? 0xa8c8ff : 0xfff6d0, .08, 691, { fall: -.05, dx: .3 });
  const embers = particles(scene, 60, [-5.6, -4.4, .6, 5, 8.4, 9.6], 0xffa040, .07, 692, { fall: -.6, dx: .2, add: true });
  scene.userData.occ = occReset();
  return { scene, block: [[0, 0, 0], [-12, -9, 4.2], [-5, 9, 1.0], [-5, -16, 1.7]].filter(b => b[2] > 0), tint: night ? 0xdce6ff : 0xffffff, rim: night ? 'rgba(160,190,255,.6)' : 'rgba(255,240,210,.6)', rimDir: 1,
    update(t, sh, lt) { dust(t); embers(t); flame.scale.setScalar((night ? 3.0 : 1.5) * (1 + .12 * Math.sin(t * 13) + .08 * Math.sin(t * 7.3))); fl.intensity = (night ? 40 : 0) * (1 + .15 * Math.sin(t * 11));
      const dk = V(opt(sh, 'doors'), lt, night ? 1 : 0); doors.forEach(d => { const { x, z, ry, sd } = d.userData, o = sd * (1.6 + (1 - dk) * 3.4); d.position.set(x + Math.cos(ry) * o, 0, z - Math.sin(ry) * o); });
      const hk = V(opt(sh, 'hatch'), lt, 0); hatch.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * hk * 1.75; }); pit.visible = hk > .02; } };
}

// ===================== THE MAZE =====================
// A long corridor along z (x = 0, width 6.4, walls 24 m), side openings, a cross corridor at z -40, a crushing pair of walls at z -64 (o.crush 0 open .. 1 shut),
// vines down the walls, and the exit hatch at the far end (z -120, o.exit 0 shut .. 1 open). mode: 'day' | 'night' | 'dawn'.
function mazeSet(mode) { occReset(); const night = mode === 'night', dawn = mode === 'dawn', scene = new THREE.Scene(); scene.fog = new THREE.Fog(night ? 0x0a1220 : dawn ? 0xc8b8a8 : 0xa8b8b8, night ? 12 : 30, night ? 70 : 140);
  skyDome(scene, night ? [[0, '#02040c'], [1, '#14203a']] : dawn ? [[0, '#5a7ab8'], [.6, '#e8a890'], [1, '#ffd8b0']] : [[0, '#4a82c8'], [1, '#c8dce8']], null);
  lights(scene, night ? { sky: 0x4a6ab8, ground: 0x0a1018, hemi: .9, sunCol: 0x8aa8ff, sun: 1.4, sunP: [6, 60, -10], box: 40, target: [0, 0, -40] } : { sky: dawn ? 0xffd0b8 : 0xe0ecff, ground: 0x4a5040, hemi: 1.3, sunCol: dawn ? 0xffb888 : 0xfff2dc, sun: 2.3, sunP: [10, 60, -30], box: 40, target: [0, 0, -40] });
  mesh(scene, new THREE.PlaneGeometry(200, 300), M(0xffffff, { map: stones(night ? '#4a4e4a' : '#8a8c84', 3, [20, 30], 701) }), 0, 0, -60, { rx: -Math.PI / 2, cast: false });
  const W = 3.2 + 1.0; // corridor half-width to wall centre (walls 2 m thick)
  const side = (sd, z0, z1, seed) => bigWall(scene, sd * W, (z0 + z1) / 2, Math.abs(z1 - z0), GH, 2, Math.PI / 2, seed);
  // left wall pieces (gaps at -24..-18, -40 cross, -88..-82); right wall pieces (gaps at -10..-4, -40 cross, -100..-94)
  [[20, -18], [-24, -36.8], [-43.2, -82], [-88, -125]].forEach(([a, b], i) => side(-1, a, b, 710 + i)); [[20, -4], [-10, -36.8], [-43.2, -60], [-68, -94], [-100, -125]].forEach(([a, b], i) => side(1, a, b, 720 + i));
  // the cross corridor at z -40, and walls beyond each side opening so the maze keeps going
  [-1, 1].forEach(sd => { bigWall(scene, sd * 23.2, -36.2, 36, GH, 2, 0, 730 + (sd > 0)); bigWall(scene, sd * 23.2, -43.8, 36, GH, 2, 0, 732 + (sd > 0)); });
  [[-12, -21, 0], [12, -7, 0], [-12, -85, 0], [12, -97, 0]].forEach(([x, z], i) => { bigWall(scene, x, z - 4, 16, GH, 2, 0, 740 + i); bigWall(scene, x, z + 4, 16, GH, 2, 0, 744 + i); });
  bigWall(scene, 0, -126, 14, GH, 2, 0, 750); bigWall(scene, 0, 22, 14, GH, 2, 0, 751);
  // the crushing walls: two slabs that close from the right opening at -60..-68
  const crushR = bigWall(scene, 0, -64, 8, GH, 6.4, Math.PI / 2, 761);
  // vines hanging down both walls along the corridor, a few fallen stones
  for (let z = 14; z > -120; z -= 6.5) { vineCurtain(scene, -W + 1.05, GH, z, GH * .8, 0, 770 + z | 0); } for (let z = 10; z > -120; z -= 7.5) vineCurtain(scene, W - 1.05, GH, z, GH * .7, 0, 790 + z | 0);
  rocks(scene, 60, [-2.6, 2.6, -120, 18], 702, 0x6a6a66);
  // the exit: a steel hatch with a lit keypad and a red frame, set in the far wall
  const ex = new THREE.Group(); ex.position.set(0, 0, -124.8); scene.add(ex); mesh(ex, new THREE.BoxGeometry(4.8, 5, .3), M(0x8a1a1a), 0, 2.5, 0); const door = mesh(ex, new THREE.BoxGeometry(4, 4.4, .4), M(0x4a5058), 0, 2.2, .2);
  const lit = mesh(ex, new THREE.PlaneGeometry(3.9, 4.3), basic(null, { color: 0xeaffff }), 0, 2.2, .05, { cast: false }); const pad = ctex(256, 256, (x, w, h) => { x.fillStyle = '#101418'; x.fillRect(0, 0, w, h); x.fillStyle = '#3ae87a'; x.font = '900 40px Inter'; for (let i = 0; i < 9; i++) x.fillText(String(i + 1), 40 + (i % 3) * 70, 70 + Math.floor(i / 3) * 70); }, null);
  mesh(ex, new THREE.PlaneGeometry(.8, .8), basic(pad), 2.9, 1.6, .2, { cast: false }); const exl = new THREE.PointLight(0xdaffff, 0, 30); exl.position.set(0, 2.4, 2); ex.add(exl);
  const glowRed = new THREE.PointLight(0xff3a2a, 6, 8); glowRed.position.set(0, 4.8, 1); ex.add(glowRed);
  if (!night) godRays(scene, [10, 60, -30], [0, 0, -40], 6, dawn ? 0xffc8a0 : 0xfff6e0, .06, 703);
  const dust = particles(scene, 160, [-3, 3, .3, 10, -110, 15], night ? 0x9ab8ff : 0xfff6d8, .06, 704, { fall: -.03, dx: .2 });
  const ms = mist(scene, night ? [[0, 2, -20, 10], [0, 2, -50, 12], [0, 2, -90, 12]] : [[0, 3, -60, 18], [0, 3, -110, 20]], night ? 'rgba(80,110,170,1)' : 'rgba(255,248,236,1)', night ? .22 : .14);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: night ? 0xc8d6ff : 0xffffff, rim: night ? 'rgba(140,170,255,.65)' : 'rgba(255,244,220,.55)', rimDir: 1,
    update(t, sh, lt) { dust(t); ms(t); const c = V(opt(sh, 'crush'), lt, 0); crushR.position.set((1 - c) * (W + 1 + 3.2), 0, -64); crushR.visible = opt(sh, 'crush') != null;
      const e = V(opt(sh, 'exit'), lt, 0); door.position.y = 2.2 + e * 4.6; exl.intensity = e * 60; lit.visible = e > .02; glowRed.intensity = 6 * (1 - e) * (.6 + .4 * Math.sin(t * 6)); } };
}

// ===================== THE LIFT CAGE =====================
// A 3.2 m square steel cage rising up a dark shaft. o.rise: shaft scroll speed. o.open 0..1: the roof doors open onto daylight.
function boxSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x080606, 4, 18); skyDome(scene, [[0, '#000000'], [1, '#080606']], null);
  lights(scene, { sky: 0x8a5a4a, ground: 0x0a0606, hemi: .5, sunCol: 0xffe6c8, sun: .6, sunP: [0, 12, 2], box: 6, flat: true });
  mesh(scene, new THREE.BoxGeometry(3.4, .2, 3.4), M(0x3a3c3e), 0, -.1, 0); const wire = new THREE.MeshToonMaterial({ map: wireTex(), transparent: true, alphaTest: .4, side: THREE.DoubleSide });
  [[0, -1.6, 0], [-1.6, 0, Math.PI / 2], [1.6, 0, Math.PI / 2]].forEach(([x, z, ry]) => mesh(scene, new THREE.PlaneGeometry(3.2, 3.2), wire, x, 1.6, z, { ry, cast: false }));
  [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([x, z]) => mesh(scene, new THREE.BoxGeometry(.12, 3.4, .12), M(0x5a5e60), x, 1.7, z));
  const shaftM = M(0xffffff, { map: shaftTex() }); [[0, -3.2, 0], [-3.2, 0, Math.PI / 2], [3.2, 0, Math.PI / 2]].forEach(([x, z, ry]) => mesh(scene, new THREE.PlaneGeometry(6.4, 40), shaftM, x, 10, z, { ry, cast: false }));
  [[-.9, -.9, .9], [.8, -1, .7], [-1, .2, .6], [.3, -1.1, .5]].forEach(([x, z, s], i) => crate(scene, x, z, s, i)); barrel(scene, 1.0, .4, .7); sack(scene, -.4, -.4, .5);
  const red = new THREE.PointLight(0xff2a1a, 8, 8); red.position.set(1.2, 3, -1.2); scene.add(red); const redS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,40,30,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); redS.position.set(1.4, 3.2, -1.5); redS.scale.setScalar(.8); scene.add(redS);
  const sky = new THREE.PointLight(0xfff6e0, 0, 20); sky.position.set(0, 6, 0); scene.add(sky); const roof = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 1.6, 3.4, 0); scene.add(g); mesh(g, new THREE.BoxGeometry(1.6, .1, 3.2), M(0xffffff, { map: wireTex() }), -sd * .8, 0, 0); return g; });
  const shaftOpen = mesh(scene, new THREE.PlaneGeometry(3.2, 3.2), basic(null, { color: 0xeaf4ff }), 0, 3.9, 0, { rx: Math.PI / 2, cast: false });
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xffe8e0, rim: 'rgba(255,90,70,.6)', rimDir: 1, update(t, sh, lt) { const rs = V(opt(sh, 'rise'), lt, 1.6); shaftM.map.offset.y = (t * rs * .08) % 1; red.intensity = 8 * (Math.sin(t * 6) > 0 ? 1 : .25); redS.visible = Math.sin(t * 6) > 0;
    const op = V(opt(sh, 'open'), lt, 0); roof.forEach((g, i) => g.rotation.z = (i ? -1 : 1) * op * 1.7); sky.intensity = op * 30; shaftOpen.visible = op > .02; } };
}

// ===================== THE LAB =====================
// mode 'dead': dark, flickering, papers and chairs knocked over, a big video screen on the back wall (z -6; the scientist stands in its recess at z -6.6)
// mode 'office': the final scene, a dim control room full of monitors showing maze maps
function labSet(mode) { occReset(); const office = mode === 'office', scene = new THREE.Scene(); scene.fog = new THREE.Fog(office ? 0x06101a : 0x0e1418, 10, 36); skyDome(scene, [[0, '#040608'], [1, '#0a0e12']], null);
  lights(scene, { sky: office ? 0x6a9ad8 : 0xa8c0c8, ground: 0x101418, hemi: office ? .7 : .9, sunCol: office ? 0x8ab8ff : 0xe0f0ff, sun: office ? .7 : 1.0, sunP: [2, 10, 6], box: 14, flat: true });
  mesh(scene, new THREE.PlaneGeometry(30, 24), M(0xffffff, { map: ctex(256, 256, (x, w, h) => { x.fillStyle = office ? '#1a2028' : '#c8ccc8'; x.fillRect(0, 0, w, h); x.strokeStyle = office ? '#0e1218' : '#9a9e9a'; x.lineWidth = 3; for (let i = 0; i <= w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, [10, 8]) }), 0, 0, 2, { rx: -Math.PI / 2, cast: false });
  const pan = M(0xffffff, { map: panelTex(office ? '#1e2630' : '#dfe4e2', office ? '#141a22' : '#b8bebc') }); pan.map.wrapS = THREE.RepeatWrapping; pan.map.repeat.set(10, 1);
  mesh(scene, new THREE.BoxGeometry(30, 4.6, .3), pan, 0, 2.3, -7); [-1, 1].forEach(sd => mesh(scene, new THREE.BoxGeometry(.3, 4.6, 24), pan, sd * 10, 2.3, 4)); mesh(scene, new THREE.PlaneGeometry(30, 24), M(office ? 0x0e1218 : 0x9a9e9c), 0, 4.6, 2, { rx: Math.PI / 2, cast: false });
  // ceiling light strips (flicker in the dead lab)
  const strips = []; for (let x = -6; x <= 6; x += 4) for (let z = -4; z <= 8; z += 4) strips.push(mesh(scene, new THREE.BoxGeometry(1.6, .06, .3), basic(null, { color: office ? 0x6a8ab8 : 0xf0f8ff }), x, 4.55, z, { cast: false }));
  // desks with monitors
  const r = rnd(801); [[-6, -2], [-2.6, -3], [3, -2.6], [6.4, -1.2], [-6.6, 2.6], [6.6, 3.2], [-3, 4], [3.4, 5]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (r() - .5) * .8; scene.add(g);
    mesh(g, new RoundedBoxGeometry(2.2, .08, 1, 2, .02), M(office ? 0x2a3038 : 0xe8ecea), 0, .78, 0, { ink: 1.02 }); [-1, 1].forEach(s => mesh(g, new THREE.BoxGeometry(.06, .78, .9), M(0x5a6068), s * 1.04, .39, 0));
    for (let k = 0; k < (office ? 2 : 1); k++) { mesh(g, new THREE.BoxGeometry(.7, .46, .06), M(0x1a1e22), -.4 + k * .8, 1.14, -.3); mesh(g, new THREE.PlaneGeometry(.62, .38), basic(screenTex(office || i % 2 ? 'map' : 'data')), -.4 + k * .8, 1.14, -.265, { cast: false }); }
    if (!office && i % 3 === 0) mesh(scene, new THREE.CylinderGeometry(.25, .25, .06, 14), M(0x3a3e44), x + 1.2, .3, z + 1, { rx: Math.PI / 2 - .2, rz: .6 }); occAdd({ obj: g, c: [x, .8, z], r: 1.2 }); });
  if (!office) { const PL = []; for (let i = 0; i < 70; i++) PL.push([(r() - .5) * 16, .012, (r() - .5) * 12 + 1, r() * 6, 0, 1]); inst(scene, new THREE.PlaneGeometry(.3, .4).rotateX(-Math.PI / 2), M(0xf4f4ee), PL);
    [[-4, 1.6], [2, .6], [5, 2], [-1, -1]].forEach(([x, z], i) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.set(0, i, Math.PI / 2 * (i % 2)); scene.add(c); mesh(c, new THREE.BoxGeometry(.5, .08, .5), M(0x2a2e34), 0, .5, 0); mesh(c, new THREE.CylinderGeometry(.04, .04, .5, 6), M(0x5a6068), 0, .25, 0); }); }
  // glass partitions (one cracked) and the big screen on the back wall
  mesh(scene, new THREE.BoxGeometry(.06, 3, 5), new THREE.MeshPhysicalMaterial({ color: 0xb8e0f0, transparent: true, opacity: .14, roughness: .1 }), -8, 1.5, 1);
  const scr = new THREE.Group(); scr.position.set(0, 0, -6.84); scene.add(scr); mesh(scr, new THREE.BoxGeometry(5.4, 3.2, .2), M(0x1a1e22), 0, 2.4, 0);
  const back = mesh(scr, new THREE.PlaneGeometry(5, 2.8), basic(null, { color: office ? 0x0a1a10 : 0x123a5a }), 0, 2.4, -.11 + .22, { cast: false });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), new THREE.MeshBasicMaterial({ map: scanTex(), transparent: true, depthWrite: false, toneMapped: false })); scan.position.set(0, 2.4, .9); scr.add(scan);
  if (!office) mesh(scene, new RoundedBoxGeometry(5.6, 1.3, .6, 2, .04), M(0x2a3038), 0, .65, -6.3, { ink: 1.02 });
  const scrL = new THREE.PointLight(office ? 0x3ae87a : 0x7ac8ff, 6, 10); scrL.position.set(0, 2.4, 1.6); scr.add(scrL);
  if (office) { for (let i = 0; i < 12; i++) { const x = -4.5 + (i % 6) * 1.8, y = 1.6 + Math.floor(i / 6) * 1.3; mesh(scene, new THREE.PlaneGeometry(1.6, 1.0), basic(screenTex('map')), x, y, -6.8, { cast: false }); } back.visible = false; scan.visible = false; scr.visible = false; }
  const dust = particles(scene, 80, [-8, 8, .5, 4.4, -6, 10], office ? 0x6a9ad8 : 0xdde8f0, .04, 802, { fall: -.02, dx: .1 });
  scene.userData.occ = occReset();
  return { scene, block: [], tint: office ? 0xc8d8ff : 0xe8f2f4, rim: office ? 'rgba(80,220,140,.5)' : 'rgba(150,210,255,.5)', rimDir: 1,
    update(t, sh, lt) { dust(t); if (!office) strips.forEach((s, i) => s.visible = (Math.sin(t * (7 + i) + i * 3) > -.85) || i % 3); scan.material.map.offset.y = (t * .4) % 1; const v = V(opt(sh, 'screen'), lt, 1); scrL.intensity = 6 * v; back.material.color.set(v > .5 ? 0x123a5a : 0x050608); } };
}

// ===================== THE SCORCHED WORLD =====================
// Orange haze, dunes, ruined towers; a helicopter flies along x (o.heli: x position, o.heliY height).
function scorchSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd88a50, 40, 260);
  skyDome(scene, [[0, '#7a3a2a'], [.5, '#d87a4a'], [.8, '#f2b070'], [1, '#ffd8a0']], { p: [-60, 40, -180], s: 120, col: 'rgba(255,200,120,1)', disc: 9, discCol: 0xfff0c0 });
  lights(scene, { sky: 0xffc8a0, ground: 0x6a3a20, hemi: 1.3, sunCol: 0xffb070, sun: 2.4, sunP: [-60, 40, -100], box: 80 });
  mesh(scene, new THREE.PlaneGeometry(800, 800), M(0xffffff, { map: sand('#d8965a', [30, 30], 901) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const r = rnd(902); for (let i = 0; i < 26; i++) mesh(scene, new THREE.SphereGeometry(20 + r() * 30, 16, 10), M(0xffffff, { map: sand(i % 2 ? '#c8864a' : '#e0a066', [4, 4], 903 + i) }), (r() - .5) * 500, -14 - r() * 6, -60 - r() * 200, { s: [2.2, .5, 1.2], cast: false });
  for (let i = 0; i < 30; i++) { const h = 20 + r() * 60, w = 8 + r() * 10, x = (r() - .5) * 360, z = -90 - r() * 160; const m = mesh(scene, new THREE.BoxGeometry(w, h, w), M(0xffffff, { map: winTex(910 + i) }), x, h / 2 - 6, z, { rz: (r() - .5) * .18, rx: (r() - .5) * .1 });
    for (let k = 0; k < 4; k++) mesh(scene, new THREE.BoxGeometry(w * .3, 4 + r() * 8, w * .3), M(0x4a3a34), x + (r() - .5) * w * .7, h - 6 + 1, z + (r() - .5) * w * .7, { rz: r() - .5 }); }
  rocks(scene, 80, [-60, 60, -60, 20], 904, 0x8a5a3a);
  // the helicopter
  const heli = new THREE.Group(); scene.add(heli); const hm = M(0x3a4044); mesh(heli, new THREE.CapsuleGeometry(1.4, 3, 8, 16), hm, 0, 0, 0, { rz: Math.PI / 2, ink: 1.03 }); mesh(heli, new THREE.CylinderGeometry(.3, .5, 6, 10), hm, -4.4, .5, 0, { rz: Math.PI / 2 + .1 });
  mesh(heli, new THREE.BoxGeometry(.2, 1.6, .9), hm, -7.2, 1.1, 0); mesh(heli, new THREE.SphereGeometry(1.2, 16, 10), new THREE.MeshPhysicalMaterial({ color: 0x8ab8d8, roughness: .1, metalness: .2 }), 2.2, .3, 0, { s: [1, .8, .9] });
  [-1, 1].forEach(s => mesh(heli, new THREE.BoxGeometry(4.6, .14, .14), M(0x2a2a2e), 0, -1.7, s * 1.1)); const rot = new THREE.Group(); rot.position.set(0, 1.6, 0); heli.add(rot); [0, Math.PI / 2].forEach(a => mesh(rot, new THREE.BoxGeometry(13, .06, .4), M(0x1a1a1e), 0, 0, 0, { ry: a }));
  const blur = new THREE.Mesh(new THREE.CircleGeometry(6.5, 32), new THREE.MeshBasicMaterial({ color: 0x2a2a2e, transparent: true, opacity: .25, depthWrite: false })); blur.rotation.x = -Math.PI / 2; rot.add(blur);
  const dust = particles(scene, 300, [-80, 80, 0, 30, -100, 40], 0xf2c08a, .3, 905, { fall: .02, dx: 1.2, wind: .8 }); const ms = mist(scene, [[-40, 8, -80, 60], [40, 8, -120, 70]], 'rgba(255,200,150,1)', .25);
  scene.userData.occ = occReset();
  return { scene, block: [], tint: 0xfff0e0, rim: 'rgba(255,190,120,.6)', rimDir: -1, update(t, sh, lt) { dust(t); ms(t); heli.position.set(V(opt(sh, 'heli'), lt, 0), V(opt(sh, 'heliY'), lt, 30), V(opt(sh, 'heliZ'), lt, -20)); heli.rotation.y = V(opt(sh, 'heliRy'), lt, 0); heli.rotation.z = -.08; rot.rotation.y = t * 22; } };
}

// ---------- hand props for the paper rig (built along +y from the grip, in metres at a 1.4 m figure scale) ----------
const PB = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c }, o));
Object.assign(PROPS3D, {
  spearM: (par) => { const g = new THREE.Group(); par.add(g); const s = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, 1.5, 8), PB(0x8a6a44)); s.position.y = .35; g.add(s); const tip = new THREE.Mesh(new THREE.ConeGeometry(.04, .2, 6), PB(0xb8bcc0)); tip.position.y = 1.2; g.add(tip); const w = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .08, 8), PB(0x3a2a1a)); w.position.y = 1.08; g.add(w); return g; },
  syringe: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .14, 12), new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, transparent: true, opacity: .7, roughness: .1 })); b.position.y = .08; g.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .1, 10), PB(0x3ac8e8, { emissive: 0x1a6a8a })); l.position.y = .08; g.add(l); const n = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .07, 6), PB(0xc8ccd0)); n.position.y = .18; g.add(n); const p = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .06, 6), PB(0x3a3a44)); p.position.y = -.02; g.add(p); return g; },
  note: (par) => { const g = new THREE.Group(); par.add(g); const n = new THREE.Mesh(new THREE.PlaneGeometry(.12, .16), new THREE.MeshToonMaterial({ map: ctex(128, 170, (x, w, h) => { x.fillStyle = '#f6f0dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a3a'; for (let i = 0; i < 5; i++) x.fillRect(14, 30 + i * 24, 70 + (i * 17) % 30, 6); }, null), side: THREE.DoubleSide })); n.position.y = .1; g.add(n); return g; },
  device: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new RoundedBoxGeometry(.12, .16, .05, 2, .01), PB(0x4a5058)); b.position.y = .08; g.add(b); const l = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4a2a })); l.position.set(0, .12, .028); g.add(l); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.08, .05), new THREE.MeshBasicMaterial({ color: 0x3ae87a })); sc.position.set(0, .06, .027); g.add(sc); return g; },
  pistol: (par) => { const g = new THREE.Group(); par.add(g); const gr = new THREE.Mesh(new THREE.BoxGeometry(.03, .09, .03), PB(0x2a2a2e)); gr.position.y = .03; g.add(gr); const sl = new THREE.Mesh(new THREE.BoxGeometry(.034, .16, .04), PB(0x3a3a40)); sl.position.set(0, .1, .01); sl.rotation.x = 0; g.add(sl); return g; },
  stinger: (par) => { const g = new THREE.Group(); par.add(g); const s = new THREE.Mesh(new THREE.ConeGeometry(.035, .36, 8), PB(0xd8dcd0)); s.position.y = .2; g.add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), PB(0x4a5048)); b.position.y = .02; g.add(b); return g; },
  flashlight: (par) => { const g = new THREE.Group(); par.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.02, .026, .2, 12), PB(0x2a2a2e)); b.position.y = .1; g.add(b); const l = new THREE.Mesh(new THREE.CircleGeometry(.024, 12), new THREE.MeshBasicMaterial({ color: 0xffffe0 })); l.position.y = .201; l.rotation.x = -Math.PI / 2; g.add(l); return g; },
});

export const MRSETS = { lobby: () => lobbySet('maze'), lobbyQ: () => lobbySet('quiet'), lobbyH: () => lobbySet('home'), gladeDay: () => gladeSet('day'), gladeDusk: () => gladeSet('dusk'), gladeNight: () => gladeSet('night'),
  mazeDay: () => mazeSet('day'), mazeNight: () => mazeSet('night'), mazeDawn: () => mazeSet('dawn'), box: boxSet, lab: () => labSet('dead'), office: () => labSet('office'), scorch: scorchSet };
