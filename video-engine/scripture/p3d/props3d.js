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
const PM = (o) => new THREE.MeshToonMaterial({ color: o.color ?? 0xffffff, map: o.map || null, side: o.side ?? THREE.FrontSide, emissive: o.emissive ?? 0x000000, emissiveMap: o.emissiveMap || null, transparent: !!o.transparent, gradientMap: GRAD2 });
const GRAD2 = (() => { const d = new Uint8Array([120, 120, 120, 255, 215, 215, 215, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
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

const diamondWrap = (bg = '#16141c', fg = '#f2ece0') => once('dw' + bg + fg, () => tex(128, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(w / 2, y + 8); g.lineTo(w - 10, y + 32); g.lineTo(w / 2, y + 56); g.lineTo(10, y + 32); g.closePath(); g.fill(); } }, { rep: [2, 2] }));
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
// round tsuba (Wado-style): a disc with a raised rim and a ring of small petal openings
function roundTsubaGeo(R = .04) { const sh = new THREE.Shape(); sh.absarc(0, 0, R, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); [[-.011, -.004], [.013, -.004], [.016, 0], [.013, .004], [-.011, .004]].forEach((q, i) => i ? hole.lineTo(...q) : hole.moveTo(...q)); hole.closePath(); sh.holes.push(hole);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, p = new THREE.Path(); p.absellipse(Math.cos(a) * R * .68, Math.sin(a) * R * .68, .0042, .0075, 0, Math.PI * 2, false, a); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: true, bevelThickness: .0018, bevelSize: .0015, bevelSegments: 3, curveSegments: 40 }); g.translate(0, 0, -.002); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2); return g; }
// cross tsuba (Shusui-style): four rounded lobes in an X
function crossTsubaGeo(R = .046) { const sh = new THREE.Shape(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, r = R * (.62 + .38 * Math.pow(Math.abs(Math.cos(2 * a + Math.PI / 2)), .6)); const x = Math.cos(a) * r, y = Math.sin(a) * r * .9; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const hole = new THREE.Path(); [[-.011, -.004], [.013, -.004], [.016, 0], [.013, .004], [-.011, .004]].forEach((q, i) => i ? hole.lineTo(...q) : hole.moveTo(...q)); hole.closePath(); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth: .005, bevelEnabled: true, bevelThickness: .0018, bevelSize: .0015, bevelSegments: 3, curveSegments: 40 }); g.translate(0, 0, -.0025); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2); return g; }
// Zoro's three swords (Thriller Bark era). Colours are first-pass and get tuned against reference images.
const ZSW = { wado: { wrap: '#f4f2ec', wrapFg: '#c8c4bc', cord: '#f6f4ee', tsuba: 'round', tsubaCol: '#d8b048', saya: '#f2efe8', sageo: '#e8e4da' },
  kitetsu: { wrap: '#7a1418', wrapFg: '#e2b24a', cord: '#9a1c20', tsuba: 'oval', tsubaCol: '#c8a050', saya: '#8a1a1c', sageo: '#c8a050' },
  shusui: { wrap: '#1c1418', wrapFg: '#8a2026', cord: '#2a1a1e', tsuba: 'cross', tsubaCol: '#2a2228', saya: '#141016', sageo: '#8a2026', blade: 'black' } };
const zsword = k => (p, o = {}) => katana(p, Object.assign({}, ZSW[k], o));
function katana(par, o = {}) { const g = new THREE.Group(); par.add(g); const L = .66 * (o.len || 1);
  const steelEdge = PM({ map: hamonTex(), metalness: .7, roughness: .3, clearcoat: .4, clearcoatRoughness: .15, envMapIntensity: 1.3 }), steelJi = PM({ map: steelTex(), color: 0xc8d0dc, metalness: .85, roughness: .3, envMapIntensity: 1.4 }), steelMune = PM({ color: 0xd0d6e0, metalness: .85, roughness: .32, envMapIntensity: 1.4 });
  const copper = PM({ color: 0xd89a58, metalness: 1, roughness: .32 }), brass = PM({ color: 0xc8a050, metalness: 1, roughness: .38 }), iron = PM({ color: 0x3a3230, metalness: .7, roughness: .6 }), silk = PM({ color: new THREE.Color(o.cord || '#1c1a26'), roughness: .7, sheen: 1, sheenColor: new THREE.Color('#5a5a7a') });
  // grip (tsuka): oval core of rayskin, crossing cord, menuki, fuchi and kashira
  const gl = .25, rx = .0165, rz = .012, core = new THREE.CylinderGeometry(1, 1, gl, 28); core.scale(rx, 1, rz); add(g, core, PM({ map: diamondWrap(o.wrap || '#16141c', o.wrapFg || '#f2ece0') }), 0, .045 - gl / 2, 0, { ink: .003 });
  [-1, 1].forEach(s => add(g, new THREE.SphereGeometry(.009, 14, 10), PM({ color: 0xe0b44a, metalness: 1, roughness: .3 }), 0, -.07, s * rz * 1.05, { s: [1.4, 2.2, .45] }));
  add(g, lathe([[rx * 1.1, 0], [rx * 1.15, .014], [rx * 1.05, .018]], 28), brass, 0, .03, 0, { s: [1, 1, rz / rx] });
  add(g, lathe([[0, -.012], [rx * .7, -.011], [rx * 1.08, -.004], [rx * 1.12, .006], [rx * 1.06, .01]], 28), brass, 0, .045 - gl, 0, { s: [1, 1, rz / rx], ink: .0015 });
  // seppa + tsuba + seppa, habaki
  [.05, .059].forEach(y => add(g, new THREE.CylinderGeometry(.024, .024, .0025, 28), brass, 0, y, 0, { s: [1, 1, .62] }));
  const tsuM = o.tsubaCol ? PM({ color: new THREE.Color(o.tsubaCol) }) : iron; add(g, o.tsuba === 'cross' ? crossTsubaGeo() : o.tsuba === 'round' ? roundTsubaGeo() : o.tsuba === 'oval' ? tsubaGeo(.038) : tsubaGeo(), tsuM, 0, .0545, 0, { ink: .0015 });
  const hb = new THREE.CylinderGeometry(.018, .02, .03, 6, 1); hb.scale(1, 1, .45); add(g, hb, copper, -.002, .076, 0, { ink: .0012 });
  if (o.sheathed) { // saya: clear-lacquered scabbard following the blade's curve, horn mouth, kurikata knob with the sageo cord, end cap
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(-.028 * Math.pow(u, 1.5) * (o.len || 1), .062 + u * (L + .04), 0)); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .021, 20); tg.scale(1, 1, .58); add(g, tg, PM({ map: lacq(o.saya || '#16101a'), roughness: .35, clearcoat: 1, clearcoatRoughness: .08 }), 0, 0, 0, { ink: .0018 });
    add(g, new THREE.CylinderGeometry(.0215, .0215, .012, 24), PM({ color: 0x1a1414, roughness: .25, clearcoat: 1 }), 0, .068, 0, { s: [1, 1, .6] });
    const tip = pts[24]; add(g, new THREE.SphereGeometry(.0215, 18, 12), brass, tip.x, tip.y, 0, { s: [1, .7, .6] });
    add(g, new THREE.TorusGeometry(.009, .004, 8, 16), PM({ color: 0x1a1414, roughness: .3 }), .0, .14, .012, { r: [0, Math.PI / 2, 0] });
    const cord = []; for (let i = 0; i <= 20; i++) { const u = i / 20; cord.push(new THREE.Vector3(Math.sin(u * 3) * .03, .14 - u * .18, .016 + Math.sin(u * 6) * .01)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 60, .0035, 6), PM({ color: new THREE.Color(o.sageo || '#2a4aa8'), roughness: .6, sheen: 1 }), 0, 0, 0);
    return g; }
  const bg = bladeGeo(L, o); const blk = o.blade === 'black' ? [PM({ map: hamonTex(), color: 0x4a4650 }), PM({ color: 0x1a1820 }), PM({ color: 0x24222a })] : null; const blade = new THREE.Mesh(bg, blk || [steelEdge, steelJi, steelMune]); blade.position.y = .062; blade.castShadow = true; g.add(blade); blade.add(new THREE.Mesh(bg, ink(.0025)));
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

// ================= MASKS (reference style: chunky toon shapes, bold outline, simple painted features) =================
// a soft pillow-like plate: a 2D outline extruded with a deep rounded bevel, then cupped so it hugs a face
function plate(shape, depth = .012, bevel = .022, cup = 2.2, seg = 8) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .9, bevelSegments: seg, curveSegments: 32 }); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) - (x * x + y * y * .4) * cup); } g.computeVertexNormals(); return g; }
const capTex = (w, h, bx, by, draw) => { const t = tex(512, 512, (c, W, H) => draw(c, W, H)); t.repeat.set(1 / bx, 1 / by); t.offset.set(.5, .5); return t; };
// kitsune: a white shield-shaped face with two pointed ears, red eye wedges, black slit eyes, whisker marks, a red forehead flame
function foxMask(par, o = {}) { const g = new THREE.Group(); par.add(g); const S = new THREE.Shape(), W = .11, H = .14;
  S.moveTo(0, -H); S.quadraticCurveTo(W * .55, -H * .75, W * .85, -H * .1); S.quadraticCurveTo(W, H * .3, W * .95, H * .55); S.lineTo(W * 1.02, H * 1.05); S.lineTo(W * .55, H * .72); S.quadraticCurveTo(0, H * .82, -W * .55, H * .72); S.lineTo(-W * 1.02, H * 1.05); S.lineTo(-W * .95, H * .55); S.quadraticCurveTo(-W, H * .3, -W * .85, -H * .1); S.quadraticCurveTo(-W * .55, -H * .75, 0, -H);
  const paint = capTex(512, 512, 2 * W * 1.1, 2 * H * 1.1, (c, w, h) => { const X = x => w / 2 + x / (W * 1.1) * w / 2, Y = y => h / 2 - y / (H * 1.1) * h / 2; c.fillStyle = o.col || '#fbf7f0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d42a22'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(X(s * W * .2), Y(H * .2)); c.lineTo(X(s * W * .78), Y(H * .42)); c.lineTo(X(s * W * .62), Y(H * .1)); c.closePath(); c.fill(); c.beginPath(); c.moveTo(X(s * W * .85), Y(H * .95)); c.lineTo(X(s * W * .62), Y(H * .7)); c.lineTo(X(s * W * .8), Y(H * .62)); c.closePath(); c.fill(); });
    c.strokeStyle = '#1a1214'; c.lineWidth = 12; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(X(s * W * .2), Y(H * .14)); c.quadraticCurveTo(X(s * W * .45), Y(H * .24), X(s * W * .66), Y(H * .16)); c.stroke(); });
    c.strokeStyle = '#d42a22'; c.lineWidth = 7; [-1, 1].forEach(s => [0, 1, 2].forEach(k => { c.beginPath(); c.moveTo(X(s * W * .3), Y(-H * (.32 + k * .1))); c.lineTo(X(s * W * .7), Y(-H * (.26 + k * .12))); c.stroke(); }));
    c.fillStyle = '#d42a22'; c.beginPath(); c.moveTo(X(0), Y(H * .62)); c.quadraticCurveTo(X(-W * .12), Y(H * .45), X(0), Y(H * .32)); c.quadraticCurveTo(X(W * .12), Y(H * .45), X(0), Y(H * .62)); c.fill();
    c.fillStyle = '#1a1214'; c.beginPath(); c.ellipse(X(0), Y(-H * .62), 16, 11, 0, 0, 7); c.fill(); });
  const geo = plate(S, .01, .02, 2.4); add(g, geo, PM({ map: paint }), 0, 0, 0, { ink: .004 });
  [-1, 1].forEach(s => { const c = []; for (let i = 0; i <= 8; i++) c.push(new THREE.Vector3(s * (W * .9 + i * .008), -i * .004, -.02 - i * .012)); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 16, .004, 6), PM({ color: 0xd42a22 }), 0, 0, 0, { ink: .002 }); });
  return g; }
// tengu: a round red dome, thick angular dark-red brows in a V, a blocky faceted nose, glowing eye hollows, a raised frown
function tenguMask(par, o = {}) { const g = new THREE.Group(); par.add(g); const red = PM({ color: 0xd8281e }), dark = PM({ color: 0x8a1610 });
  const dome = new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(Math.PI / 2); dome.scale(.15, .17, .06); add(g, dome, red, 0, 0, 0, { ink: .005 });
  // glowing eyes: soft pink-violet discs sunk under the brows
  const glowT = tex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffd0f0'); gr.addColorStop(.45, '#d070c8'); gr.addColorStop(1, 'rgba(120,30,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(.042, 24), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false })); e.position.set(s * .058, .012, .059); e.rotation.y = s * .35; g.add(e); });
  // brows: angular slabs forming a V
  [-1, 1].forEach(s => { const b = new THREE.Shape(); b.moveTo(0, 0); b.lineTo(s * .1, .05); b.lineTo(s * .11, .025); b.lineTo(s * .01, -.025); b.closePath(); const bg = new THREE.ExtrudeGeometry(b, { depth: .018, bevelEnabled: true, bevelThickness: .006, bevelSize: .005, bevelSegments: 2 }); add(g, bg, dark, s * .012, .05, .046, { r: [-.15, s * .3, 0], s: [1, .85, 1], ink: .003 }); });
  // nose: a faceted wedge pointing forward and down
  const ng = new THREE.CylinderGeometry(.02, .05, .15, 4, 1); ng.rotateY(Math.PI / 4); ng.scale(1, 1, .7); ng.translate(0, .075, 0); const nm = new THREE.MeshToonMaterial({ color: 0xe0301f, gradientMap: GRAD2, flatShading: true });
  add(g, ng, nm, 0, .03, .052, { r: [Math.PI - .62, 0, 0], ink: .004 });
  // mouth: a raised frowning arch
  const ma = new THREE.TorusGeometry(.05, .009, 8, 24, Math.PI * .8); add(g, ma, dark, 0, -.125, .044, { r: [-.5, 0, Math.PI * .1], ink: .003 });
  [[-.07, .1], [.05, -.05]].forEach(([x, y]) => { const h = new THREE.Mesh(new THREE.CircleGeometry(.012, 12), new THREE.MeshBasicMaterial({ color: 0xffe0d8, transparent: true, opacity: .7 })); h.position.set(x, y, .06); g.add(h); });
  return g; }
// oni: the same pillow plate in pale gold with horns, glaring gold eyes and a fanged snarl
function oniMask(par, o = {}) { const g = new THREE.Group(); par.add(g); const S = new THREE.Shape(), W = .12, H = .15; S.moveTo(0, -H); S.quadraticCurveTo(W, -H * .9, W, 0); S.quadraticCurveTo(W, H, 0, H); S.quadraticCurveTo(-W, H, -W, 0); S.quadraticCurveTo(-W, -H * .9, 0, -H);
  const paint = capTex(512, 512, 2 * W * 1.1, 2 * H * 1.1, (c, w, h) => { const X = x => w / 2 + x / (W * 1.1) * w / 2, Y = y => h / 2 - y / (H * 1.1) * h / 2; c.fillStyle = o.col || '#efe2c2'; c.fillRect(0, 0, w, h);
    [-1, 1].forEach(s => { c.fillStyle = '#e0a830'; c.beginPath(); c.ellipse(X(s * W * .42), Y(H * .18), 52, 26, s * .4, 0, 7); c.fill(); c.strokeStyle = '#1a1214'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#1a1214'; c.beginPath(); c.arc(X(s * W * .4), Y(H * .18), 13, 0, 7); c.fill();
      c.strokeStyle = '#8a1a14'; c.lineWidth = 16; c.beginPath(); c.moveTo(X(s * W * .1), Y(H * .38)); c.lineTo(X(s * W * .7), Y(H * .55)); c.stroke(); });
    c.fillStyle = '#7a1210'; c.beginPath(); c.moveTo(X(-W * .55), Y(-H * .45)); c.quadraticCurveTo(X(0), Y(-H * .95), X(W * .55), Y(-H * .45)); c.quadraticCurveTo(X(0), Y(-H * .58), X(-W * .55), Y(-H * .45)); c.fill();
    c.fillStyle = '#ffffff'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(X(s * W * .38), Y(-H * .5)); c.lineTo(X(s * W * .3), Y(-H * .75)); c.lineTo(X(s * W * .22), Y(-H * .52)); c.fill(); }); });
  add(g, plate(S, .01, .02, 2.0), PM({ map: paint }), 0, 0, 0, { ink: .004 });
  [-1, 1].forEach(s => add(g, new THREE.ConeGeometry(.022, .12, 16), PM({ color: 0xe8d8b0 }), s * .08, .17, .0, { r: [-.2, 0, -s * .35], ink: .003 })); return g; }

// ================= HATS (drawn-world toon finish) =================
const strawTex = (base = '#f2c84a') => once('st' + base, () => tex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,90,20,.6)'; g.lineWidth = 2; for (let y = 3; y < h; y += 7) { g.beginPath(); for (let x = 0; x <= w; x += 7) g.lineTo(x, y + ((x / 7) % 2) * 3); g.stroke(); } }, { rep: [4, 1] }));
function strawHat(par) { const g = new THREE.Group(); par.add(g); const st = TM(0xffffff, { map: strawTex(), side: THREE.DoubleSide });
  add(g, lathe([[.0, .0], [.16, .0], [.25, -.012], [.33, -.03], [.345, -.036], [.34, -.042], [.25, -.02], [.16, -.008]], 48), st, 0, 0, 0, { ink: .004 });
  add(g, lathe([[.17, 0], [.172, .06], [.165, .11], [.12, .155], [0, .17]], 40), st, 0, 0, 0, { ink: .004 }); add(g, new THREE.CylinderGeometry(.173, .174, .04, 40, 1, true), TM(0xd8302a, { side: THREE.DoubleSide }), 0, .025, 0, { ink: .002 }); return g; }
function cowboyHat(par, o = {}) { const g = new THREE.Group(); par.add(g); const m = TM(o.col || 0xe8742a, { side: THREE.DoubleSide });
  add(g, lathe([[0, 0], [.17, 0], [.26, .02], [.33, .07], [.34, .08], [.32, .07], [.25, .012], [.17, -.006]], 48), m, 0, 0, 0, { s: [1, 1, .82], ink: .004 });
  add(g, lathe([[.17, 0], [.165, .09], [.14, .17], [.07, .18], [0, .16]], 40), m, 0, 0, 0, { s: [1, 1, .82], ink: .004 }); add(g, new THREE.CylinderGeometry(.168, .17, .035, 40, 1, true), TM(0x2a1a14, { side: THREE.DoubleSide }), 0, .02, 0, { s: [1, 1, .82] }); return g; }

export const PROPS3D = { wado: zsword('wado'), kitetsu: zsword('kitetsu'), shusui: zsword('shusui'), wadoS: (p, o) => zsword('wado')(p, Object.assign({ sheathed: true }, o)), kitetsuS: (p, o) => zsword('kitetsu')(p, Object.assign({ sheathed: true }, o)), shusuiS: (p, o) => zsword('shusui')(p, Object.assign({ sheathed: true }, o)), katana, sword: katana, sheathed: (p, o) => katana(p, Object.assign({}, o, { sheathed: true })), spear, axe, foxMask, tenguMask, oniMask, strawHat, cowboyHat };

// ================= ONE PIECE props (toon) =================
// Mogura: Katakuri's trident, a long black shaft with a gold collar and three thick prongs
function mogura(par, o = {}) { const g = new THREE.Group(); par.add(g); const blk = PM({ color: 0x1e1a22 }), gold = PM({ color: 0xd8a838 }), steel = PM({ color: 0xc8ccd8 });
  add(g, new THREE.CylinderGeometry(.028, .03, 2.2, 16), blk, 0, .4, 0, { ink: .004 }); [1.5, 1.46].forEach(y => add(g, new THREE.CylinderGeometry(.04, .04, .03, 16), gold, 0, y, 0, { ink: .003 }));
  add(g, new THREE.BoxGeometry(.3, .05, .05), steel, 0, 1.55, 0, { ink: .004 }); [-1, 0, 1].forEach(k => { add(g, new THREE.CylinderGeometry(.018, .026, .32, 10), steel, k * .13, 1.72 + (k ? 0 : .06), 0, { ink: .004 }); add(g, new THREE.ConeGeometry(.032, .1, 10), steel, k * .13, 1.92 + (k ? 0 : .06), 0, { ink: .004 }); });
  return g; }
// a glazed donut with sprinkles
function donut(par, o = {}) { const g = new THREE.Group(); par.add(g); add(g, new THREE.TorusGeometry(.06, .032, 16, 28), PM({ color: 0xd8a060 }), 0, 0, 0, { r: [Math.PI / 2, 0, 0], ink: .003 });
  const ic = new THREE.TorusGeometry(.06, .033, 12, 28, Math.PI * 2); ic.scale(1, 1, .7); add(g, ic, PM({ color: new THREE.Color(o.icing || '#f27aa8') }), 0, .012, 0, { r: [Math.PI / 2, 0, 0] });
  const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(o.seed || 3); for (let i = 0; i < 16; i++) { const a = r() * 6.28, rr = .045 + r() * .03; add(g, new THREE.BoxGeometry(.012, .004, .004), PM({ color: [0xffffff, 0x5ac8f0, 0xf2d24a, 0x7ad86a][i % 4] }), Math.cos(a) * rr, .036, Math.sin(a) * rr, { r: [0, r() * 3, 0] }); } return g; }
// Usopp's Kabuto: a big dark-green beetle-horn slingshot with gold fittings and a pale band
function kabuto(par, o = {}) { const g = new THREE.Group(); par.add(g); const blk = PM({ color: 0x1c1a1e }), gold = PM({ color: 0xd8a838 }), band = PM({ color: 0xe8e0d0 }), pouch = PM({ color: 0x8a6a3a });
  add(g, new THREE.CylinderGeometry(.022, .026, 1.25, 16), blk, 0, -.25, 0, { ink: .004 }); [-.8, -.2, .3].forEach(y => add(g, new THREE.CylinderGeometry(.03, .03, .03, 14), gold, 0, y, 0, { ink: .003 }));
  const horn = new THREE.TorusGeometry(.26, .03, 12, 32, Math.PI * .9); [-1, 1].forEach(sd => { add(g, horn, blk, sd * .02, .58, 0, { r: [0, sd > 0 ? 0 : Math.PI, sd > 0 ? -.05 : .05], ink: .004 }); add(g, new THREE.ConeGeometry(.034, .14, 12), blk, sd * .27, .72, 0, { r: [0, 0, -sd * 2.6], ink: .004 }); });
  add(g, new THREE.TorusGeometry(.26, .018, 8, 28, Math.PI), blk, 0, .5, 0, { r: [Math.PI, 0, 0], ink: .003 });
  for (let k = 0; k < 4; k++) add(g, new THREE.CylinderGeometry(.004, .004, .55, 6), band, -.24 + k * .16, .4, .02, { r: [0, 0, (k - 1.5) * .12] }); add(g, new THREE.SphereGeometry(.05, 12, 10), pouch, 0, .14, .03, { ink: .003 }); return g; }
// the Tatababasco: a glossy, angry-red round chili with a curled green stem
function tatab(par, o = {}) { const g = new THREE.Group(); par.add(g); add(g, new THREE.SphereGeometry(.05, 18, 14), PM({ color: 0xd8202a }), 0, .05, 0, { ink: .003 }); add(g, new THREE.TorusGeometry(.02, .007, 8, 14, Math.PI), PM({ color: 0x3a8a2a }), 0, .1, 0, { r: [0, 0, .5] }); return g; }
// Law's Kikoku: a long nodachi in a black sheath dotted with white crosses, a red-wrapped hilt and a fluffy white guard
function kikoku(par, o = {}) { const g = new THREE.Group(); par.add(g); const blk = PM({ color: 0x1c1e22 }), wht = PM({ color: 0xf2f0ea }), red = PM({ color: 0xc8282c });
  add(g, new THREE.CylinderGeometry(.022, .026, 1.7, 14), blk, 0, -.55, 0, { ink: .004 }); for (let k = 0; k < 9; k++) { const y = -1.3 + k * .16; add(g, new THREE.BoxGeometry(.05, .012, .05), wht, 0, y, 0); add(g, new THREE.BoxGeometry(.012, .05, .05), wht, 0, y, 0); }
  add(g, new THREE.TorusGeometry(.05, .03, 10, 18), wht, 0, .33, 0, { r: [Math.PI / 2, 0, 0], ink: .003 }); add(g, new THREE.CylinderGeometry(.024, .024, .42, 12), red, 0, .55, 0, { ink: .003 }); for (let k = 0; k < 8; k++) add(g, new THREE.TorusGeometry(.026, .006, 6, 12), PM({ color: 0x8a1a1a }), 0, .37 + k * .05, 0, { r: [Math.PI / 2, 0, k * .4] }); add(g, new THREE.SphereGeometry(.028, 10, 8), wht, 0, .78, 0); return g; }
// Kaido's kanabo (Hassaikai): a long eight-sided black iron club thickening toward the head, rows of studs and spikes, a banded grip and a ring at the butt
function kanabo(par, o = {}) { const g = new THREE.Group(); par.add(g); const iron = PM({ color: 0x24222a }), stud = PM({ color: 0x8a8894 }), band = PM({ color: 0xb8a060 });
  add(g, new THREE.CylinderGeometry(.034, .03, .5, 8), iron, 0, 0, 0, { ink: .004 }); [-.2, -.05, .1].forEach(y => add(g, new THREE.CylinderGeometry(.04, .04, .03, 8), band, 0, y, 0, { ink: .003 }));
  add(g, new THREE.TorusGeometry(.05, .014, 8, 16), band, 0, -.28, 0, { r: [Math.PI / 2, 0, 0], ink: .003 });
  add(g, new THREE.CylinderGeometry(.085, .045, 1.35, 8), iron, 0, .92, 0, { ink: .004 }); add(g, new THREE.CylinderGeometry(.06, .085, .08, 8), iron, 0, 1.63, 0, { ink: .004 });
  for (let r = 0; r < 7; r++) for (let k = 0; k < 8; k++) { const y = .45 + r * .18, rr = .045 + (.085 - .045) * (y - .25) / 1.35, a = k / 8 * Math.PI * 2 + (r % 2) * .4, sp = r % 2 === 0;
    add(g, sp ? new THREE.ConeGeometry(.018, .07, 6) : new THREE.SphereGeometry(.016, 8, 6), stud, Math.cos(a) * rr, y, Math.sin(a) * rr, { r: [0, -a, -Math.PI / 2], ink: .002 }); }
  return g; }
// a round fruit with swirl marks (devil fruits, apples): o.col, o.swirl
function fruit(par, o = {}) { const g = new THREE.Group(); par.add(g); const c = PM({ color: new THREE.Color(o.col || '#e45c96') }), d = PM({ color: new THREE.Color(o.swirl || '#a8306a') });
  add(g, new THREE.SphereGeometry(.085, 24, 18), c, 0, .085, 0, { ink: .004 });
  [[0, .1, .07, .03], [.045, .06, .055, .022], [-.045, .065, .055, .02]].forEach(([x, y, z, r]) => add(g, new THREE.TorusGeometry(r, .006, 8, 20), d, x, y, z, { r: [0, Math.atan2(x, z), 0] }));
  add(g, new THREE.CylinderGeometry(.007, .009, .05, 8), PM({ color: 0x3a5a24 }), 0, .18, 0, { r: [0, 0, .3] }); add(g, new THREE.SphereGeometry(.03, 10, 6), PM({ color: 0x5aa03a }), .03, .19, 0, { s: [1.4, .4, .8], r: [0, 0, -.4] }); return g; }
Object.assign(PROPS3D, { mogura, donut, kabuto, tatab, kikoku, kanabo, fruit });
// Kuma's Bible: a thick black hardback with cream page edges, a gold cross on the cover and a red ribbon marker
function bible(par, o = {}) { const g = new THREE.Group(); par.add(g); const W = .13, H = .18, D = .045, cov = PM({ color: new THREE.Color(o.col || '#1a1618'), roughness: .55, clearcoat: .3 }), pg = PM({ color: 0xf0e6cc, roughness: .9 }), gold = PM({ color: 0xe0b44a, metalness: 1, roughness: .3 });
  add(g, new THREE.BoxGeometry(W, H, D), cov, 0, H / 2, 0, { ink: .003 }); add(g, new THREE.BoxGeometry(W * .96, H * .96, D * .8), pg, .006, H / 2, 0);
  add(g, new THREE.BoxGeometry(.014, .08, .004), gold, 0, H * .55, D / 2 + .001); add(g, new THREE.BoxGeometry(.05, .014, .004), gold, 0, H * .6, D / 2 + .001);
  add(g, new THREE.BoxGeometry(.008, .05, .002), PM({ color: 0xb02028 }), .03, -.018, 0); return g; }
Object.assign(PROPS3D, { bible });
// OP07: Brook's violin (body, neck, scroll, strings), the Tone Dial shell that holds the Rumbar Pirates' last song,
// and Luffy's paint brush for the Jolly Roger on Laboon's head.
function violin(par, o = {}) { const g = new THREE.Group(); par.add(g); const wood = PM({ color: 0xb8541e, roughness: .35, clearcoat: .6 }), dark = PM({ color: 0x1a1214, roughness: .5 });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.09, 0, .1, .1, .06, .13); sh.bezierCurveTo(.05, .15, .05, .17, .065, .19); sh.bezierCurveTo(.09, .24, .05, .3, 0, .3); sh.bezierCurveTo(-.05, .3, -.09, .24, -.065, .19); sh.bezierCurveTo(-.05, .17, -.05, .15, -.06, .13); sh.bezierCurveTo(-.1, .1, -.09, 0, 0, 0);
  add(g, new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelSize: .008, bevelThickness: .006, bevelSegments: 2 }), wood, 0, 0, -.02, { ink: .003 });
  add(g, new THREE.BoxGeometry(.022, .17, .016), dark, 0, .38, .025, { ink: .002 }); add(g, new THREE.CylinderGeometry(.022, .022, .03, 12), wood, 0, .48, .02, { r: [0, 0, Math.PI / 2], ink: .002 });
  add(g, new THREE.BoxGeometry(.03, .14, .01), dark, 0, .08, .03); add(g, new THREE.BoxGeometry(.04, .006, .012), PM({ color: 0xe8d8b0 }), 0, .14, .035);
  for (let k = -1.5; k <= 1.5; k++) add(g, new THREE.BoxGeometry(.0015, .36, .0015), PM({ color: 0xe8e4dc, metalness: .8 }), k * .005, .27, .042);
  if (o.bow !== false) { const bw = new THREE.Group(); bw.position.set(.03, .12, .07); bw.rotation.z = -1.1; g.add(bw); add(bw, new THREE.CylinderGeometry(.005, .005, .6, 6), PM({ color: 0x5a2a16 }), 0, 0, 0); add(bw, new THREE.BoxGeometry(.002, .58, .006), PM({ color: 0xf2eee4 }), .012, 0, 0); }
  return g; }
function toneDial(par, o = {}) { const g = new THREE.Group(); par.add(g); const shell = PM({ color: 0xf0d8b8, roughness: .5, clearcoat: .4 }), rim = PM({ color: 0xd8907a, roughness: .5 });
  for (let k = 0; k < 7; k++) { const r = .06 - k * .007; add(g, new THREE.TorusGeometry(r, .022 - k * .002, 10, 20), k % 2 ? rim : shell, 0, .05 + k * .012, 0, { r: [Math.PI / 2, 0, 0], ink: .002 }); }
  add(g, new THREE.ConeGeometry(.018, .05, 10), shell, 0, .14, 0, { ink: .002 }); add(g, new THREE.CylinderGeometry(.014, .014, .03, 10), PM({ color: 0x3a3a44, metalness: .6 }), 0, .02, .06, { r: [Math.PI / 2, 0, 0] }); return g; }
function paintBrush(par, o = {}) { const g = new THREE.Group(); par.add(g); add(g, new THREE.CylinderGeometry(.03, .03, 1.1, 8), PM({ color: 0x8a5a2e }), 0, .3, 0, { ink: .003 });
  add(g, new THREE.CylinderGeometry(.05, .04, .1, 10), PM({ color: 0x9a9a9e, metalness: .7 }), 0, .88, 0); add(g, new THREE.ConeGeometry(.08, .28, 12), PM({ color: 0xf6f2ea }), 0, 1.06, 0, { ink: .003 }); return g; }
Object.assign(PROPS3D, { violin, toneDial, paintBrush });
// a long pole weapon: a red-brown spiral-wrapped shaft with gold fittings and a broad curved blade
function bisento(par, o = {}) { const g = new THREE.Group(); par.add(g); const pole = PM({ color: 0x7a3422, roughness: .5, clearcoat: .3 }), gold = PM({ color: 0xd8b04a, metalness: 1, roughness: .3 }), steel = PM({ color: 0xd8dee8, metalness: 1, roughness: .18 });
  add(g, new THREE.CylinderGeometry(.03, .03, 1.9, 10), pole, 0, .45, 0, { ink: .003 }); [-.48, 1.3, 1.38].forEach(y => add(g, new THREE.CylinderGeometry(.04, .04, .05, 10), gold, 0, y, 0, { ink: .002 }));
  const sh = new THREE.Shape(); sh.moveTo(-.03, 0); sh.lineTo(.05, 0); sh.quadraticCurveTo(.2, .2, .16, .5); sh.quadraticCurveTo(.1, .68, -.02, .78); sh.quadraticCurveTo(.04, .45, -.03, .2); sh.closePath();
  add(g, new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }), steel, 0, 1.4, -.009, { ink: .003 });
  add(g, new THREE.BoxGeometry(.012, .05, .02), gold, .02, 1.42, 0); return g; }
Object.assign(PROPS3D, { bisento });
