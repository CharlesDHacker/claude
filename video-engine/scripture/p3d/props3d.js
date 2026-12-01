// Realistic 3D weapons and masks for the 2D paper-doll characters. Built procedurally in full detail:
//   katana: a true shinogi-zukuri blade (ridged cross-section, curvature, kissaki), temper line and polish, copper habaki, seppa,
//           a pierced iron tsuba, fuchi and kashira, rayskin grip under a crossing silk wrap with menuki, and a clear-lacquered saya with kurikata and sageo
//   masks:  sculpted shells (brow ridges, eye sockets, cheekbones, muzzle) with painted lacquer, thickness rims, real ears / nose / horns / hair strands
// PBR materials with an environment map so metal and lacquer reflect; a thin ink outline keeps them sitting in the drawn world.
// Convention: held weapons have the grip centre at the origin with the blade along +y; masks face +z; hats sit on y=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MATS = []; let ENV = null;
export function setPropEnv(t) { ENV = t; MATS.forEach(m => { m.envMap = t; m.needsUpdate = true; }); }
const PM = (o) => { const m = new THREE.MeshPhysicalMaterial(Object.assign({ envMapIntensity: .9 }, o)); if (ENV) m.envMap = ENV; MATS.push(m); return m; };
const GRAD = (() => { const d = new Uint8Array([95, 95, 95, 255, 190, 190, 190, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const TM = (col, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: col, gradientMap: GRAD }, o));
const inkM = {}; const ink = k => inkM[k] || (inkM[k] = (() => { const m = new THREE.MeshBasicMaterial({ color: 0x15101a, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${k.toFixed(4)};`); }; m.customProgramCacheKey = () => 'pink' + k; return m; })());
function add(par, geo, mat, x = 0, y = 0, z = 0, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s); m.castShadow = true; par.add(m); if (o.ink) m.add(new THREE.Mesh(geo, ink(o.ink))); return m; }
const tex = (w, h, draw, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g, w, h); const t = new THREE.CanvasTexture(c); if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.rep) t.repeat.set(...o.rep); t.anisotropy = 8; return t; };
const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const cache = {}; const once = (k, f) => cache[k] || (cache[k] = f());
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ================= KATANA =================
// the blade's polish: a frosted white hardened edge (ha) with a wavy choji temper line, dark burnished ji above it, fine forging grain
const hamonTex = () => once('hamon', () => tex(256, 1024, (g, w, h) => { const r = rnd(7); g.fillStyle = '#7e8896'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(200,210,225,.12)'; g.lineWidth = 1; for (let i = 0; i < 90; i++) { g.beginPath(); const x0 = r() * w; for (let y = 0; y <= h; y += 16) g.lineTo(x0 + Math.sin(y * .01 + i) * 12, y); g.stroke(); }
  const edge = y => w * (.36 + .06 * Math.sin(y * .045) + .03 * Math.sin(y * .13 + 1) + .02 * Math.sin(y * .31)); const gr = g.createLinearGradient(0, 0, w * .5, 0); gr.addColorStop(0, '#f4f7fa'); gr.addColorStop(1, '#e2e8ef');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= h; y += 4) g.lineTo(edge(y), y); g.lineTo(0, h); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); for (let y = 0; y <= h; y += 4) g.lineTo(edge(y) + 2, y); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 400; i++) { const y = r() * h, x = edge(y) + (r() - .2) * 18; g.fillRect(x, y, 1.5, 1.5); } }));
const steelTex = () => once('steel', () => tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5a6270'); gr.addColorStop(.5, '#a8b2c0'); gr.addColorStop(1, '#6a7280'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
const rayskin = () => once('ray', () => tex(128, 128, (g, w, h) => { g.fillStyle = '#efe8da'; g.fillRect(0, 0, w, h); const r = rnd(11); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 2 + r() * 3; g.fillStyle = `rgba(255,255,250,${.6 + r() * .4})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,140,120,.4)'; g.lineWidth = 1; g.stroke(); } }, { rep: [2, 4] }));
const lacq = (col, fleck) => once('lq' + col, () => tex(128, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rnd(3); g.fillStyle = fleck || 'rgba(255,230,180,.08)'; for (let i = 0; i < 300; i++) g.fillRect(r() * w, r() * h, 1.5, 1.5); }));

// blade: a sectioned sweep. Each facet strip gets its own vertices so ridges stay crisp; groups: 0 = ha/hira with temper line, 1 = shinogi-ji, 2 = mune
function bladeGeo(L, o = {}) { const N = 72, pos = [], uv = [], idx = [[], [], []], sori = o.sori ?? .028, W0 = o.w ?? .031, T0 = o.t ?? .0075;
  const at = u => { let w = W0 * (1 - .28 * u), t = T0 * (1 - .4 * u), cx = -sori * Math.pow(u, 1.5), shift = 0; const ky = .9; if (u > ky) { const k = (u - ky) / (1 - ky); const f = Math.sqrt(Math.max(0, 1 - k * k)); w *= Math.max(.02, f); t *= Math.max(.05, f); shift = W0 * .3 * k * k; } return { w, t, cx: cx - shift, y: u * L }; };
  // section points (a = across, + toward the edge; b = thickness)
  const sec = s => [[s.w * .5, 0], [-s.w * .12, s.t * .5], [-s.w * .5, s.t * .34], [-s.w * .54, 0], [-s.w * .5, -s.t * .34], [-s.w * .12, -s.t * .5]];
  const strips = [[5, 0, 0], [0, 1, 0], [1, 2, 1], [4, 5, 1], [2, 3, 2], [3, 4, 2]];
  strips.forEach(([p, q, grp]) => { const base = pos.length / 3; for (let i = 0; i <= N; i++) { const u = i / N, s = at(u), P = sec(s); [p, q].forEach((k, j) => { pos.push(s.cx + P[k][0], s.y, P[k][1]); uv.push(grp === 0 ? (k === 0 ? 0 : 1) : j, u); }); }
    for (let i = 0; i < N; i++) { const a = base + i * 2; idx[grp].push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const all = []; idx.forEach((list, gi) => { g.addGroup(all.length, list.length, gi); all.push(...list); }); g.setIndex(all); g.computeVertexNormals(); return g; }
// ito: two crossing silk cords spiralling down the grip leave diamond windows of rayskin
function wrapGeo(len, rx, rz, turns = 6) { const geos = []; [1, -1].forEach(dir => [0, Math.PI].forEach(ph => { const pts = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = ph + dir * u * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rx * 1.04, -u * len, Math.sin(a) * rz * 1.04)); }
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, .0034, 5); tg.scale(1, 1, 1); geos.push(tg); })); return mergeGeometries(geos); }
// tsuba: a lobed (mokko) iron guard with the blade slot, two side holes and pierced wave openings, bevelled edges
function tsubaGeo(R = .043) { const sh = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = R * (1 - .07 * Math.pow(Math.cos(a * 2), 8)); const x = Math.cos(a) * r, y = Math.sin(a) * r * .86; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const hole = (pts) => { const p = new THREE.Path(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); sh.holes.push(p); };
  hole([[-.011, -.004], [.013, -.004], [.016, 0], [.013, .004], [-.011, .004]]);
  [-1, 1].forEach(s => { const p = new THREE.Path(); p.absellipse(s * .019, 0, .0045, .008, 0, Math.PI * 2); sh.holes.push(p); });
  [-1, 1].forEach(s => { const p = new THREE.Path(); p.moveTo(s * .025, .018); p.quadraticCurveTo(s * .035, .026, s * .032, .008); p.quadraticCurveTo(s * .029, .016, s * .025, .018); sh.holes.push(p); const p2 = new THREE.Path(); p2.moveTo(s * .025, -.018); p2.quadraticCurveTo(s * .035, -.026, s * .032, -.008); p2.quadraticCurveTo(s * .029, -.016, s * .025, -.018); sh.holes.push(p2); });
  const g = new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0012, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -.002); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2); return g; }
function katana(par, o = {}) { const g = new THREE.Group(); par.add(g); const L = .66 * (o.len || 1);
  const steelEdge = PM({ map: hamonTex(), metalness: .7, roughness: .3, clearcoat: .4, clearcoatRoughness: .15, envMapIntensity: 1.3 }), steelJi = PM({ map: steelTex(), color: 0xc8d0dc, metalness: .85, roughness: .3, envMapIntensity: 1.4 }), steelMune = PM({ color: 0xd0d6e0, metalness: .85, roughness: .32, envMapIntensity: 1.4 });
  const copper = PM({ color: 0xd89a58, metalness: 1, roughness: .32 }), brass = PM({ color: 0xc8a050, metalness: 1, roughness: .38 }), iron = PM({ color: 0x3a3230, metalness: .7, roughness: .6 }), silk = PM({ color: new THREE.Color(o.cord || '#1c1a26'), roughness: .7, sheen: 1, sheenColor: new THREE.Color('#5a5a7a') });
  // grip (tsuka): oval core of rayskin, crossing cord, menuki, fuchi and kashira
  const gl = .25, rx = .0165, rz = .012, core = new THREE.CylinderGeometry(1, 1, gl, 28); core.scale(rx, 1, rz); add(g, core, PM({ map: rayskin(), roughness: .55 }), 0, .045 - gl / 2, 0, { ink: .0018 });
  const wg = wrapGeo(gl - .02, rx, rz, 6.5); add(g, wg, silk, 0, .035, 0);
  [-1, 1].forEach(s => add(g, new THREE.SphereGeometry(.009, 14, 10), PM({ color: 0xe0b44a, metalness: 1, roughness: .3 }), 0, -.07, s * rz * 1.05, { s: [1.4, 2.2, .45] }));
  add(g, lathe([[rx * 1.1, 0], [rx * 1.15, .014], [rx * 1.05, .018]], 28), brass, 0, .03, 0, { s: [1, 1, rz / rx] });
  add(g, lathe([[0, -.012], [rx * .7, -.011], [rx * 1.08, -.004], [rx * 1.12, .006], [rx * 1.06, .01]], 28), brass, 0, .045 - gl, 0, { s: [1, 1, rz / rx], ink: .0015 });
  // seppa + tsuba + seppa, habaki
  [.05, .059].forEach(y => add(g, new THREE.CylinderGeometry(.024, .024, .0025, 28), brass, 0, y, 0, { s: [1, 1, .62] }));
  add(g, tsubaGeo(), iron, 0, .0545, 0, { ink: .0015 });
  const hb = new THREE.CylinderGeometry(.018, .02, .03, 6, 1); hb.scale(1, 1, .45); add(g, hb, copper, -.002, .076, 0, { ink: .0012 });
  if (o.sheathed) { // saya: clear-lacquered scabbard following the blade's curve, horn mouth, kurikata knob with the sageo cord, end cap
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(-.028 * Math.pow(u, 1.5) * (o.len || 1), .062 + u * (L + .04), 0)); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .021, 20); tg.scale(1, 1, .58); add(g, tg, PM({ map: lacq(o.saya || '#16101a'), roughness: .35, clearcoat: 1, clearcoatRoughness: .08 }), 0, 0, 0, { ink: .0018 });
    add(g, new THREE.CylinderGeometry(.0215, .0215, .012, 24), PM({ color: 0x1a1414, roughness: .25, clearcoat: 1 }), 0, .068, 0, { s: [1, 1, .6] });
    const tip = pts[24]; add(g, new THREE.SphereGeometry(.0215, 18, 12), brass, tip.x, tip.y, 0, { s: [1, .7, .6] });
    add(g, new THREE.TorusGeometry(.009, .004, 8, 16), PM({ color: 0x1a1414, roughness: .3 }), .0, .14, .012, { r: [0, Math.PI / 2, 0] });
    const cord = []; for (let i = 0; i <= 20; i++) { const u = i / 20; cord.push(new THREE.Vector3(Math.sin(u * 3) * .03, .14 - u * .18, .016 + Math.sin(u * 6) * .01)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 60, .0035, 6), PM({ color: new THREE.Color(o.sageo || '#2a4aa8'), roughness: .6, sheen: 1 }), 0, 0, 0);
    return g; }
  const bg = bladeGeo(L, o); const blade = new THREE.Mesh(bg, [steelEdge, steelJi, steelMune]); blade.position.y = .062; blade.castShadow = true; g.add(blade); blade.add(new THREE.Mesh(bg, ink(.0012)));
  return g; }

// ================= POLEARMS / AXE / PISTOL (same PBR treatment) =================
const woodT = (col = '#7a4a2a') => once('wd' + col, () => tex(128, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rnd(5); g.strokeStyle = 'rgba(30,14,6,.35)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { g.beginPath(); const x0 = r() * w; for (let y = 0; y <= h; y += 12) g.lineTo(x0 + Math.sin(y * .02 + i) * 6, y); g.stroke(); } }));
function spear(par, o = {}) { const g = new THREE.Group(); par.add(g); const L = 1.5 * (o.len || 1), steel = PM({ color: 0xc8d0dc, metalness: 1, roughness: .2 }), brass = PM({ color: 0xc8a050, metalness: 1, roughness: .35 });
  add(g, new THREE.CylinderGeometry(.015, .017, L, 20), PM({ map: lacq('#3a1612'), roughness: .3, clearcoat: 1 }), 0, L * .25, 0, { ink: .0015 });
  [L * .74, L * .725].forEach(y => add(g, new THREE.CylinderGeometry(.019, .019, .02, 20), brass, 0, y, 0)); add(g, lathe([[0, 0], [.018, 0], [.019, .02], [.012, .04]], 20), brass, 0, -L * .25 - .04, 0);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.024, .06, .016, .16); sh.lineTo(0, .27); sh.lineTo(-.016, .16); sh.quadraticCurveTo(-.024, .06, 0, 0); const hg = new THREE.ExtrudeGeometry(sh, { depth: .002, bevelEnabled: true, bevelThickness: .005, bevelSize: .004, bevelSegments: 3 }); hg.translate(0, 0, -.001);
  add(g, hg, steel, 0, L * .75, 0, { ink: .0012 }); if (o.tassel !== false) { const geos = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, c = []; for (let k = 0; k <= 8; k++) c.push(new THREE.Vector3(Math.cos(a) * (.016 + k * .004), -k * .012, Math.sin(a) * (.016 + k * .004))); geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 10, .0016, 4)); } add(g, mergeGeometries(geos), PM({ color: 0xc8302a, roughness: .8, sheen: 1 }), 0, L * .72, 0); }
  return g; }
function axe(par, o = {}) { const g = new THREE.Group(); par.add(g); add(g, new THREE.CylinderGeometry(.018, .022, .8, 20), PM({ map: woodT(), roughness: .7 }), 0, .26, 0, { ink: .0015 }); add(g, new THREE.CylinderGeometry(.022, .022, .16, 20), PM({ color: 0x3a2014, roughness: .8 }), 0, -.02, 0);
  const sh = new THREE.Shape(); sh.moveTo(0, -.05); sh.lineTo(.06, -.07); sh.quadraticCurveTo(.2, -.12, .22, .0); sh.quadraticCurveTo(.24, .14, .2, .2); sh.quadraticCurveTo(.16, .1, .06, .08); sh.lineTo(0, .06); sh.lineTo(-.08, .02); sh.lineTo(-.08, -.01); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .008, bevelSize: .01, bevelSegments: 4, curveSegments: 20 }); hg.translate(0, 0, -.006); add(g, hg, PM({ color: 0xb8c0cc, metalness: 1, roughness: .25 }), 0, .58, 0, { ink: .0015 }); return g; }

// ================= MASKS =================
// a sculpted shell: a square grid mapped to an oval, domed, then shaped by gaussian features; vertex colours darken the hollows
function shellGeo(a, b, depth, feats, taper = () => 1, res = 96) { const g = new THREE.PlaneGeometry(2, 2, res, res), p = g.attributes.position, col = [];
  const F = (x, y) => feats.reduce((s, [cx, cy, sx, sy, amp]) => s + amp * Math.exp(-((x - cx) ** 2) / (2 * sx * sx) - ((y - cy) ** 2) / (2 * sy * sy)), 0);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), x0 = u * Math.sqrt(1 - v * v / 2), y0 = v * Math.sqrt(1 - u * u / 2), r2 = Math.min(1, x0 * x0 + y0 * y0), f = F(x0, y0) * Math.pow(1 - r2, .35);
    p.setXYZ(i, x0 * a * taper(y0), y0 * b, depth * Math.pow(1 - r2, .55) + f * depth); const shade = .78 + .22 * Math.min(1, Math.max(0, .5 + F(x0, y0) * .9)); col.push(shade, shade, shade); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
function maskBuild(par, a, b, depth, feats, taper, paint, o = {}) { const g = new THREE.Group(); par.add(g); const geo = shellGeo(a, b, depth, feats, taper);
  add(g, geo, PM({ map: paint, color: 0xc8c2b8, vertexColors: true, roughness: o.rough ?? .45, clearcoat: o.coat ?? .35, clearcoatRoughness: .3, envMapIntensity: .45, side: THREE.FrontSide }), 0, 0, 0, { ink: .0025 });
  add(g, geo, PM({ color: 0x2a2018, roughness: .8, side: THREE.BackSide }), 0, 0, -.004);
  // the rim: the shell's edge thickened into a rolled lip
  const pts = []; for (let i = 0; i <= 96; i++) { const t = i / 96 * Math.PI * 2, x = Math.cos(t), y = Math.sin(t); pts.push(new THREE.Vector3(x * a * taper(y), y * b, 0)); }
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, .0045, 8, true), PM({ color: new THREE.Color(o.rim || '#f2ece0'), roughness: .4, clearcoat: .6 }), 0, 0, 0); return g; }
// kitsune: white lacquer, pointed chin, raised muzzle and nose, red flame markings and gold lines, slit eyes, upright ears with red inner
function foxMask(par, o = {}) { const a = .13, b = .16, d = .06, R = (x, y) => [x, y];
  const paint = tex(1024, 1024, (c, w, h) => { const X = u => (u * .5 + .5) * w, Y = v => (.5 - v * .5) * h; const gr = c.createRadialGradient(w / 2, h * .4, 50, w / 2, h / 2, w * .6); gr.addColorStop(0, '#fffdf8'); gr.addColorStop(1, '#efe6d6'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d42a22'; c.fillStyle = '#d42a22'; c.lineCap = 'round';
    [-1, 1].forEach(s => { c.lineWidth = 26; c.beginPath(); c.moveTo(X(s * .14), Y(.06)); c.bezierCurveTo(X(s * .3), Y(.3), X(s * .58), Y(.28), X(s * .72), Y(.05)); c.stroke(); c.lineWidth = 12; c.beginPath(); c.moveTo(X(s * .2), Y(-.04)); c.bezierCurveTo(X(s * .4), Y(.12), X(s * .6), Y(.1), X(s * .66), Y(-.08)); c.stroke();
      c.strokeStyle = '#c8a040'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(s * .16), Y(.12)); c.bezierCurveTo(X(s * .32), Y(.36), X(s * .58), Y(.36), X(s * .76), Y(.1)); c.stroke(); c.strokeStyle = '#d42a22';
      c.fillStyle = '#1a1214'; c.beginPath(); c.ellipse(X(s * .36), Y(.02), 46, 11, s * .28, 0, 7); c.fill(); c.fillStyle = '#d42a22';
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(X(s * (.22 + k * .07)), Y(-.42 - k * .03), 7, 0, 7); c.fill(); } c.lineWidth = 9; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(X(s * .3), Y(-.25 - k * .07)); c.lineTo(X(s * .62), Y(-.2 - k * .1)); c.stroke(); } });
    c.beginPath(); c.moveTo(X(0), Y(.36)); c.bezierCurveTo(X(-.12), Y(.5), X(-.04), Y(.66), X(0), Y(.74)); c.bezierCurveTo(X(.04), Y(.66), X(.12), Y(.5), X(0), Y(.36)); c.fill();
    c.fillStyle = '#1a1214'; c.beginPath(); c.ellipse(X(0), Y(-.58), 26, 18, 0, 0, 7); c.fill(); c.strokeStyle = '#1a1214'; c.lineWidth = 6; c.beginPath(); c.moveTo(X(0), Y(-.62)); c.lineTo(X(0), Y(-.72)); c.moveTo(X(-.1), Y(-.78)); c.quadraticCurveTo(X(0), Y(-.72), X(.1), Y(-.78)); c.stroke(); });
  const g = maskBuild(par, a, b, d, [[0, -.38, .24, .42, .95], [0, -.62, .1, .1, .35], [-.36, .02, .14, .1, -.35], [.36, .02, .14, .1, -.35], [-.32, .2, .2, .08, .28], [.32, .2, .2, .08, .28], [-.5, -.32, .18, .16, .18], [.5, -.32, .18, .16, .18], [0, .5, .3, .2, .12]],
    y => y < 0 ? 1 - .48 * y * y : 1, paint);
  [-1, 1].forEach(s => { const e = new THREE.Group(); e.position.set(s * a * .62, b * .78, .01); e.rotation.set(-.15, 0, -s * .38); g.add(e); const cg = new THREE.ConeGeometry(.048, .12, 40, 6, true); cg.scale(1, 1, .5); cg.translate(0, .06, 0);
    const pp = cg.attributes.position; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i); pp.setZ(i, pp.getZ(i) + Math.pow(y / .12, 2) * .02); } cg.computeVertexNormals();
    add(e, cg, PM({ color: 0xd2ccc2, roughness: .45, clearcoat: .35, envMapIntensity: .45, side: THREE.DoubleSide }), 0, 0, 0, { ink: .0018 }); const ci = cg.clone(); ci.scale(.62, .78, .7); add(e, ci, PM({ color: 0xd42a22, roughness: .4, clearcoat: .6, side: THREE.DoubleSide }), 0, .006, .012); });
  // the cords that tie it on
  [-1, 1].forEach(s => { const c = []; for (let i = 0; i <= 10; i++) c.push(new THREE.Vector3(s * (a + i * .006), -.01 - i * .004, -i * .01)); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 20, .003, 6), PM({ color: 0xd42a22, roughness: .7 }), 0, 0, 0); }); return g; }
// tengu: deep red lacquer with carved brow ridges, sunken eyes, high cheekbones, a long curving nose, and real white hair brows and beard
function tenguMask(par, o = {}) { const a = .145, b = .18, d = .075;
  const paint = tex(1024, 1024, (c, w, h) => { const X = u => (u * .5 + .5) * w, Y = v => (.5 - v * .5) * h; c.fillStyle = '#c4241c'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(X(-.2), Y(.3), 40, w / 2, h / 2, w * .6); gr.addColorStop(0, 'rgba(255,140,110,.35)'); gr.addColorStop(1, 'rgba(60,0,0,.35)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,10,8,.6)'; c.lineWidth = 8; [[-.6, .45, -.15, .62], [.15, .62, .6, .45], [-.5, -.2, -.3, -.55], [.5, -.2, .3, -.55]].forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(X(x0), Y(y0)); c.quadraticCurveTo(X((x0 + x1) / 2), Y((y0 + y1) / 2 + .06), X(x1), Y(y1)); c.stroke(); });
    [-1, 1].forEach(s => { c.fillStyle = '#e8b830'; c.beginPath(); c.ellipse(X(s * .36), Y(.1), 64, 40, s * -.15, 0, 7); c.fill(); c.strokeStyle = '#1a0a08'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#1a0a08'; c.beginPath(); c.arc(X(s * .34), Y(.1), 22, 0, 7); c.fill(); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(X(s * .34) - 7, Y(.1) - 8, 6, 0, 7); c.fill(); });
    c.strokeStyle = '#1a0a08'; c.lineWidth = 12; c.beginPath(); c.moveTo(X(-.3), Y(-.62)); c.quadraticCurveTo(X(0), Y(-.72), X(.3), Y(-.62)); c.stroke(); });
  const g = maskBuild(par, a, b, d, [[-.36, .32, .3, .1, .7], [.36, .32, .3, .1, .7], [-.36, .1, .16, .12, -.55], [.36, .1, .16, .12, -.55], [-.52, -.16, .16, .18, .45], [.52, -.16, .16, .18, .45], [0, -.6, .3, .14, .25], [0, .62, .4, .14, .2]], y => y < -.3 ? 1 - .25 * (y + .3) ** 2 : 1, paint);
  // the nose: a tapering tube that rises as it reaches forward
  const ng = new THREE.CylinderGeometry(.012, .036, .26, 36, 40); ng.translate(0, .13, 0); const pp = ng.attributes.position; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i), k = y / .26; pp.setZ(i, pp.getZ(i) - k * k * .05); } ng.computeVertexNormals();
  add(g, ng, PM({ color: 0xc4241c, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }), 0, -.02, d * .9, { r: [Math.PI / 2 - .2, 0, 0], ink: .0018 }); add(g, new THREE.SphereGeometry(.0125, 20, 14), PM({ color: 0xc4241c, roughness: .3, clearcoat: 1 }), 0, .03, d * .9 + .255);
  // hair: brows sweeping up and out, a moustache and a long beard, each a few dozen fine curved strands
  const strands = (n, f, seed) => { const r = rnd(seed), geos = []; for (let i = 0; i < n; i++) { const pts = f(r(), r(), r()); geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 12, .0022 + r() * .0012, 4)); } return mergeGeometries(geos); };
  const hairM = PM({ color: 0xd8d2c4, roughness: .8, envMapIntensity: .4 });
  [-1, 1].forEach(s => add(g, strands(46, (u, v, w2) => { const x0 = s * (.02 + u * .1), y0 = .065 + v * .012, L = .06 + w2 * .05; return [[x0, y0, d * .95], [x0 + s * L * .5, y0 + L * .35, d * .9], [x0 + s * L, y0 + L * .5 - w2 * .02, d * .75]]; }, s > 0 ? 3 : 5), hairM));
  add(g, strands(90, (u, v, w2) => { const x0 = (u - .5) * .2, y0 = -.1 - v * .03, L = .1 + w2 * .12; return [[x0, y0, d * .7 - v * .02], [x0 * 1.15, y0 - L * .4, d * .55], [x0 * 1.25 + (w2 - .5) * .02, y0 - L, d * .35]]; }, 9), hairM);
  return g; }
// hannya-style oni: pale gold-lacquered face, glaring gold eyes, open snarl with fangs, ringed curving horns
function oniMask(par, o = {}) { const a = .14, b = .18, d = .07;
  const paint = tex(1024, 1024, (c, w, h) => { const X = u => (u * .5 + .5) * w, Y = v => (.5 - v * .5) * h; c.fillStyle = o.col || '#ece0c4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,80,40,.45)'; c.lineWidth = 7; [[-.5, .5, -.12, .3], [.12, .3, .5, .5]].forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(X(x0), Y(y0)); c.quadraticCurveTo(X((x0 + x1) / 2), Y(y0 + .1), X(x1), Y(y1)); c.stroke(); });
    [-1, 1].forEach(s => { c.fillStyle = '#d8a830'; c.beginPath(); c.ellipse(X(s * .34), Y(.12), 66, 34, s * .35, 0, 7); c.fill(); c.strokeStyle = '#2a140a'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#1a0a08'; c.beginPath(); c.arc(X(s * .32), Y(.12), 18, 0, 7); c.fill(); });
    c.fillStyle = '#6a0e0c'; c.beginPath(); c.moveTo(X(-.48), Y(-.46)); c.quadraticCurveTo(X(0), Y(-.98), X(.48), Y(-.46)); c.quadraticCurveTo(X(0), Y(-.6), X(-.48), Y(-.46)); c.fill();
    c.fillStyle = '#fffaf0'; for (let i = 0; i < 7; i++) { const x = -.36 + i * .12; c.beginPath(); c.moveTo(X(x - .05), Y(-.52)); c.lineTo(X(x), Y(-.6)); c.lineTo(X(x + .05), Y(-.52)); c.fill(); } [-1, 1].forEach(s => { c.beginPath(); c.moveTo(X(s * .3), Y(-.5)); c.lineTo(X(s * .26), Y(-.72)); c.lineTo(X(s * .22), Y(-.52)); c.fill(); }); });
  const g = maskBuild(par, a, b, d, [[-.34, .3, .28, .1, .6], [.34, .3, .28, .1, .6], [-.34, .1, .15, .1, -.45], [.34, .1, .15, .1, -.45], [-.5, -.15, .15, .2, .4], [.5, -.15, .15, .2, .4], [0, -.05, .1, .16, .35], [0, -.62, .34, .14, -.25]], y => y < -.4 ? 1 - .3 * (y + .4) ** 2 : 1, paint, { coat: .9 });
  [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(s * (.08 + u * .07 - u * u * .02), .13 + u * .17, .02 - u * u * .1)); } const c = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(c, 60, 1, 18);
    const p = tg.attributes.position, sp = c.getSpacedPoints(60); for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 19), cpt = sp[Math.min(60, k)], r = (.018 * (1 - k / 66)) * (1 + .12 * Math.max(0, Math.sin(k * 1.6))); const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); }
    const hg = new THREE.TubeGeometry(c, 60, .016, 18); const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const k = Math.floor(i / 19) / 60, q = c.getPointAt(Math.min(1, k)), v = new THREE.Vector3(hp.getX(i), hp.getY(i), hp.getZ(i)).sub(q), sc = (1 - k * .85) * (1 + .1 * Math.max(0, Math.sin(k * 40))); hp.setXYZ(i, q.x + v.x * sc, q.y + v.y * sc, q.z + v.z * sc); } hg.computeVertexNormals();
    add(g, hg, PM({ color: 0xc8b890, roughness: .45, clearcoat: .4, envMapIntensity: .5 }), 0, 0, 0, { ink: .0015 }); }); return g; }

// ================= HATS (drawn-world toon finish) =================
const strawTex = (base = '#f2c84a') => once('st' + base, () => tex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,90,20,.6)'; g.lineWidth = 2; for (let y = 3; y < h; y += 7) { g.beginPath(); for (let x = 0; x <= w; x += 7) g.lineTo(x, y + ((x / 7) % 2) * 3); g.stroke(); } }, { rep: [4, 1] }));
function strawHat(par) { const g = new THREE.Group(); par.add(g); const st = TM(0xffffff, { map: strawTex(), side: THREE.DoubleSide });
  add(g, lathe([[.0, .0], [.16, .0], [.25, -.012], [.33, -.03], [.345, -.036], [.34, -.042], [.25, -.02], [.16, -.008]], 48), st, 0, 0, 0, { ink: .004 });
  add(g, lathe([[.17, 0], [.172, .06], [.165, .11], [.12, .155], [0, .17]], 40), st, 0, 0, 0, { ink: .004 }); add(g, new THREE.CylinderGeometry(.173, .174, .04, 40, 1, true), TM(0xd8302a, { side: THREE.DoubleSide }), 0, .025, 0, { ink: .002 }); return g; }
function cowboyHat(par, o = {}) { const g = new THREE.Group(); par.add(g); const m = TM(o.col || 0xe8742a, { side: THREE.DoubleSide });
  add(g, lathe([[0, 0], [.17, 0], [.26, .02], [.33, .07], [.34, .08], [.32, .07], [.25, .012], [.17, -.006]], 48), m, 0, 0, 0, { s: [1, 1, .82], ink: .004 });
  add(g, lathe([[.17, 0], [.165, .09], [.14, .17], [.07, .18], [0, .16]], 40), m, 0, 0, 0, { s: [1, 1, .82], ink: .004 }); add(g, new THREE.CylinderGeometry(.168, .17, .035, 40, 1, true), TM(0x2a1a14, { side: THREE.DoubleSide }), 0, .02, 0, { s: [1, 1, .82] }); return g; }

export const PROPS3D = { katana, sword: katana, sheathed: (p, o) => katana(p, Object.assign({}, o, { sheathed: true })), spear, axe, foxMask, tenguMask, oniMask, strawHat, cowboyHat };
