// Paris street, sunny: cobbled road along x (z in [-4,4]), stone sidewalk north (z -4.2..-7.4), six-storey cream facades,
// café with awning + tables, overhead trolley wires, a big hanging sign over the sidewalk (pivot group 'sign'), tower silhouette.
import * as THREE from 'three';
import { T, rng, gen, fbm, once } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, glow, textTex, rod, chair, table } from '../lib/kit.js';
import { outdoor, cloudSprites, M, tree, bus, car, wire } from '../lib/outdoor.js';

function facadeTex(seed) { // canvas texture for a Haussmann-style block: 6 floors, balconies, shutters
  const W = 1024, H = 1536, R = rng(seed);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const stone = ['#e9dcc0', '#e4d6b8', '#efe3c9'][seed % 3];
  x.fillStyle = stone; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < .5 ? '90,80,60' : '255,250,240'},${R() * .08})`; x.fillRect(R() * W, R() * H, 2 + R() * 6, 1 + R() * 3); }
  x.strokeStyle = 'rgba(120,100,70,.25)'; x.lineWidth = 2; for (let y = 0; y < H; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  const floors = 6, fh = H / (floors + .7), cols = 4, cw = W / cols;
  for (let f = 0; f < floors; f++) { const y0 = H - (f + 1) * fh;
    x.fillStyle = 'rgba(80,60,40,.25)'; x.fillRect(0, y0 + fh - 10, W, 10); x.fillStyle = 'rgba(255,250,235,.6)'; x.fillRect(0, y0 + fh - 14, W, 4);
    for (let k = 0; k < cols; k++) { const wx = k * cw + cw * .25, ww = cw * .5, wy = y0 + fh * .18, wh = fh * (f === 0 ? .78 : .62);
      if (f === 0) { x.fillStyle = k % 2 ? '#2a3a32' : '#3a2a22'; x.fillRect(wx - 10, wy, ww + 20, wh); x.fillStyle = 'rgba(180,210,230,.35)'; x.fillRect(wx, wy + 10, ww, wh - 20); continue; }
      x.fillStyle = 'rgba(70,55,40,.35)'; x.fillRect(wx - 8, wy - 8, ww + 16, wh + 16);
      const g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#5a6a78'); g.addColorStop(1, '#22303a'); x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(wx + 4, wy + 4, ww * .3, wh - 8);
      x.strokeStyle = '#f2eee4'; x.lineWidth = 6; x.strokeRect(wx, wy, ww, wh); x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.moveTo(wx, wy + wh * .4); x.lineTo(wx + ww, wy + wh * .4); x.stroke();
      // shutters
      x.fillStyle = ['#6a7a6a', '#5a6a7a', '#8a7a68'][seed % 3]; for (const s of [-1, 1]) { const sx = s < 0 ? wx - ww * .36 : wx + ww + 2; x.fillRect(sx, wy, ww * .34, wh); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; for (let yy = wy; yy < wy + wh; yy += 8) { x.beginPath(); x.moveTo(sx, yy); x.lineTo(sx + ww * .34, yy); x.stroke(); } }
      // pediment
      x.fillStyle = 'rgba(255,250,235,.7)'; x.fillRect(wx - 14, wy - 18, ww + 28, 8); x.fillStyle = 'rgba(80,60,40,.3)'; x.fillRect(wx - 14, wy - 10, ww + 28, 3);
      // balcony railings on floors 2 and 5
      if (f === 1 || f === 4) { x.strokeStyle = '#1a1a1a'; x.lineWidth = 3; const by = wy + wh - fh * .15; x.strokeRect(f === 4 ? 4 : wx - 16, by, f === 4 ? W - 8 : ww + 32, fh * .15); for (let bx = (f === 4 ? 4 : wx - 16); bx < (f === 4 ? W - 4 : wx + ww + 16); bx += 12) { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, by + fh * .15); x.stroke(); x.beginPath(); x.arc(bx + 6, by + fh * .075, 4, 0, 7); x.stroke(); } }
    } }
  // mansard roof band
  x.fillStyle = '#5a6470'; x.fillRect(0, 0, W, fh * .7); for (let k = 0; k < cols; k++) { x.fillStyle = '#e9e4d8'; x.fillRect(k * cw + cw * .35, fh * .15, cw * .3, fh * .45); x.fillStyle = '#34404c'; x.fillRect(k * cw + cw * .4, fh * .22, cw * .2, fh * .33); }
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, fh * .7, W, 6);
  return c;
}
function cobbleTex() { return once('cobbles', () => gen(1024, (u, v, px, py) => {
  const n = 16, gx = u * n, gy = v * n * 1.6; const row = Math.floor(gy), off = row % 2 ? .5 : 0; const fx = (gx + off) % 1, fy = gy % 1;
  const ex = Math.min(fx, 1 - fx), ey = Math.min(fy, 1 - fy) * .62; const e = Math.min(ex, ey);
  const id = Math.floor(gx + off) * 31 + row * 17; const tone = .5 + .12 * Math.sin(id * 12.9898) + .05 * fbm(u, v, 30, 2);
  const groove = e < .07 ? .35 + e * 4 : 1; const c = tone * groove; const h = e < .07 ? e * 6 : .5 + .5 * Math.min(1, e * 4) - .08 * fbm(u, v, 50, 2);
  return [c * .92, c * .88, c * .84, h]; })); }

export function buildParis(renderer, opt = {}) {
  const O = outdoor(renderer, 'paris', { shadowR: 12 }); const { scene, sun, sunDir } = O;
  cloudSprites(scene, 10, '#ffffff', 17);
  // ground
  plane(scene, 200, 8, mat({ tex: cobbleTex(), rep: [50, 2], rough: .7, bump: 3, env: .8 }), 0, -.12, 0, { rx: -Math.PI / 2 });
  for (const s of [-1, 1]) rbox(scene, 200, .2, .3, .04, mat({ tex: T.stone('#c8c0b0', 'curb'), rep: [80, .2], rough: .8 }), 0, -.1, s * 4.1);
  const walkM = mat({ tex: T.tiles('#bdb6a8', '#8a8478', 3, 'pav'), rep: [60, 1.2], rough: .85, bump: 1.5 });
  plane(scene, 200, 3.4, walkM, 0, 0, -5.8, { rx: -Math.PI / 2 }); plane(scene, 200, 3.4, walkM, 0, 0, 5.8, { rx: -Math.PI / 2 });
  // facades, north + south
  const blocks = [];
  for (let i = -6; i <= 6; i++) { const w = 11, x = i * w; for (const side of [-1, 1]) { const ft = new THREE.CanvasTexture(facadeTex(i + 20 + (side > 0 ? 7 : 0))); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
    const b = group(scene, x, 0, side * 7.5 + side * 4, side < 0 ? 0 : Math.PI);
    box(b, w - .04, 21, 8, new THREE.MeshStandardMaterial({ color: 0xe4d8c0, roughness: .9 }), 0, 10.5, -4, { cast: true });
    mesh(new THREE.PlaneGeometry(w - .04, 21), new THREE.MeshStandardMaterial({ map: ft, roughness: .85 }), 0, 10.5, .01, { parent: b, cast: false });
    // continuous balcony slabs (real geometry for shadows)
    for (const fl of [2, 5]) box(b, w - .1, .12, .6, mat({ color: 0xe8dcc4, rough: .8 }), 0, 21 - (6 - fl + 1) * 21 / 6.7 - .2 + 21 / 6.7 * .82, .3);
    box(b, w, .6, .5, mat({ color: 0xe8dcc4, rough: .8 }), 0, 3.8, .25); blocks.push(b); } }
  // café on the north side at x in [-6,-1]: awning, tables, chairs
  const aw = group(scene, -3.5, 3.2, -7.4);
  const awT = textTex(1024, 128, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f2efe6' : '#a8202a'; c.fillRect(i * w / 16, 0, w / 16, h); } c.fillStyle = '#a8202a'; c.fillRect(0, h * .78, w, h * .22); c.fillStyle = '#f2efe6'; c.font = '900 22px Nunito'; c.textAlign = 'center'; c.fillText('CAFÉ DES LUMIÈRES', w / 2, h * .95); });
  const awn = mesh(new THREE.PlaneGeometry(5.4, 1.9), new THREE.MeshStandardMaterial({ map: awT, roughness: .8, side: THREE.DoubleSide }), 0, -.45, .85, { parent: aw }); awn.rotation.x = -1.05;
  const cm = mat({ color: 0x2a2a2a, metal: .6, rough: .4 }), wick = mat({ tex: T.fabric('#8a6a3a', 'wick'), rep: [2, 2], rough: .9 });
  const caf = [[-5.4, -6.4], [-3.8, -6.5], [-2.2, -6.4]];
  for (const [x, z] of caf) { const g = group(scene, x, 0, z); cyl(g, .32, .32, .03, mat({ color: 0xd8d4cc, rough: .3, env: 1 }), 0, .74, 0, { seg: 24 }); cyl(g, .025, .025, .72, cm, 0, .37, 0, { seg: 8 }); cyl(g, .2, .2, .02, cm, 0, .01, 0); for (const s of [-1, 1]) chair(scene, x + s * .55, z, s * Math.PI / 2 * -1, wick, cm); cyl(g, .035, .03, .09, mat({ color: 0xf4f4f0, rough: .3 }), .1, .8, .05, { seg: 12 }); }
  // trees in grates along the south sidewalk, lamps
  const trees = [-16, -4, 8, 20].map((x, i) => tree(scene, x, 6.2, 1.1, i + 40, { hue: 90 }));
  for (const x of [-10, 2, 14]) { const g = group(scene, x, 0, -4.6); const lm = mat({ color: 0x1e2a24, metal: .5, rough: .5 }); cyl(g, .07, .12, 4.2, lm, 0, 2.1, 0, { seg: 12 }); rbox(g, .32, .5, .32, .05, mat({ color: 0xfff6e0, rough: .4 }), 0, 4.4, 0); cyl(g, .22, .18, .1, lm, 0, 4.7, 0, { seg: 12 }); }
  // overhead trolley wires across the street + the falling-wire hook point
  const wM = mat({ color: 0x1a1a1a, metal: .5, rough: .5 });
  for (const x of [-24, -12, 0, 12, 24]) wire(scene, V(x, 7.6, -7.4), V(x, 7.6, 7.4), .5, .015, wM);
  const wires = []; for (const z of [-1.2, -.6]) wires.push(wire(scene, V(-80, 6.4, z), V(80, 6.4, z), 0, .012, wM));
  for (let x = -72; x <= 72; x += 12) for (const z of [-1.2, -.6]) rod(scene, V(x, 6.4, z), V(x, 7.15, z * 1.4), .006, wM);
  // big hanging sign over the north sidewalk (pivot at its top bar). Original artwork, no real brand.
  const sign = group(scene, 4.2, 5.6, -5.2);
  const sT = textTex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d3a6a'); g.addColorStop(1, '#10203e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c048'; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#f4ecd8'; c.font = '900 120px Nunito'; c.textAlign = 'center'; c.fillText('GRAND', w / 2, h * .42); c.fillText('MAGASIN', w / 2, h * .72); c.fillStyle = '#e8c048'; c.font = '900 44px Nunito'; c.fillText('★  DEPUIS 1898  ★', w / 2, h * .9); });
  const sframe = mat({ color: 0x2a2a2a, metal: .7, rough: .4 });
  const sPanel = group(sign, 0, 0, 0);
  rbox(sPanel, 3.6, 1.8, .14, .04, sframe, 0, -1.15, 0);
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(3.4, 1.62), new THREE.MeshStandardMaterial({ map: sT, roughness: .5, emissive: 0xffffff, emissiveMap: sT, emissiveIntensity: .12 }), 0, -1.15, s * .075, { parent: sPanel, ry: s > 0 ? 0 : Math.PI });
  for (const s of [-1, 1]) rod(sPanel, V(s * 1.4, -.25, 0), V(s * 1.4, 0, 0), .025, sframe);
  // brackets on the facade
  box(scene, 4.2, .12, .12, sframe, 4.2, 5.62, -5.2); for (const s of [-1, 1]) rod(scene, V(4.2 + s * 1.9, 5.62, -5.2), V(4.2 + s * 1.9, 6.8, -7.45), .03, sframe);
  // street furniture: kiosk column + bollards
  const kio = group(scene, 10, 0, -5.4); cyl(kio, .55, .55, 3, mat({ color: 0x2a4a3a, rough: .6 }), 0, 1.5, 0, { seg: 24 }); const kp = textTex(512, 256, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8202a'; c.fillRect(10, 10, w / 2 - 20, h - 20); c.fillStyle = '#204a8a'; c.fillRect(w / 2 + 10, 10, w / 2 - 20, h - 20); c.fillStyle = '#fff'; c.font = '900 40px Nunito'; c.fillText('OPÉRA', 30, 80); c.fillText('JAZZ', w / 2 + 30, 80); });
  mesh(new THREE.CylinderGeometry(.57, .57, 1.6, 24, 1, true), new THREE.MeshStandardMaterial({ map: kp, roughness: .8 }), 0, 1.6, 0, { parent: kio }); const dome = sph(kio, .62, mat({ color: 0x2a4a3a, rough: .5 }), 0, 3.05, 0); dome.scale.y = .5;
  for (let x = -30; x < 30; x += 2.4) cyl(scene, .06, .07, .9, mat({ color: 0x2a3028, rough: .5, metal: .4 }), x, .45, -4.45, { seg: 8 });
  // tower silhouette far down the street (generic lattice tower)
  const tw = group(scene, -210, 0, -40); const twM = new THREE.MeshStandardMaterial({ color: 0x6a5c4c, roughness: .9, fog: true });
  const legs = 4; for (let i = 0; i < legs; i++) { const a = i / legs * Math.PI * 2 + Math.PI / 4; const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20, y = u * 150, r = 28 * Math.pow(1 - u, 2.2) + 1.4; pts.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 2.2, 6), twM, 0, 0, 0, { parent: tw }); }
  for (const [y, r] of [[30, 16], [58, 8.5], [110, 3.5]]) box(tw, r * 2.2, 2.4, r * 2.2, twM, 0, y, 0);
  cyl(tw, .6, 1.2, 24, twM, 0, 160, 0, { seg: 8 });
  const theBus = bus(scene, -60, 1.9, Math.PI / 2, { col: 0xeaf0e8, stripe: 0x1e7a4a, sign: '38 GARE DU NORD' });
  const cars = [car(scene, -22, 2.2, Math.PI / 2, { col: 0x7a8a9a }), car(scene, 30, -2.2, -Math.PI / 2, { col: 0x3a2a2a })];
  return { scene, sun, sunDir, noDepth: [], cloud: O.cloud, exposure: O.exposure, bloom: .22, bloomThr: 2.6, aperture: .0006, grade: { vig: .3, sat: 1.05 }, sign, sPanel, theBus, wires, cars, trees,
    charLight: O.charLight, update(t) { trees.forEach((tr, i) => { tr.userData.fol.rotation.z = Math.sin(t * 1.1 + i) * .012; }); } };
}
