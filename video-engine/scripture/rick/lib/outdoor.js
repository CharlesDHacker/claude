// Outdoor building blocks: skies (day / dusk / night / storm), ground, houses, trees, vehicles, poles.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { T, std, toTex, rng, gen, fbm, leafCanvas, live } from './tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, glow, glass, textTex, rod, tube } from './kit.js';

// ---------------- skies ----------------
function gradientSky(top, mid, bot, stars = 0, seed = 3) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C(top) }, mid: { value: C(mid) }, bot: { value: C(bot) }, stars: { value: stars } },
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 top,mid,bot; uniform float stars; varying vec3 vP; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){ float y=vP.y; vec3 c= y>0.? mix(mid,top,pow(clamp(y,0.,1.),.55)) : mix(mid,bot,clamp(-y*4.,0.,1.));
      vec3 q=floor(vP*420.); float s=step(.9965,h(q))*smoothstep(.05,.3,y)*stars; c+=vec3(s)*(.5+.5*h(q+1.));
      gl_FragColor=vec4(c,1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), m); s.renderOrder = -1; return s;
}
export function outdoor(renderer, preset = 'day', o = {}) {
  const scene = new THREE.Scene(); U_cloud.v = 0;
  const P = {
    day: { sun: [-.55, .72, .42], sunCol: 0xfff0da, sunI: 3.1, hemi: [0xbfd6ff, 0x6b5f4a, .6], fog: [0xc8d6e6, 30, 220], sky: { turb: 3.2, ray: 1.1 }, amb: [.36, .4, .5], sunC: [.92, .84, .7], rim: [.1, .12, .16], cloud: 1, exposure: 1 },
    dusk: { sun: [-.8, .07, -.6], sunCol: 0xff9a50, sunI: 2.4, hemi: [0x6a70a8, 0x3a2420, .45], fog: [0x8a6a7a, 80, 600], sky: { turb: 6, ray: 2.2, mie: .005 }, amb: [.32, .3, .42], sunC: [1, .62, .36], rim: [.4, .22, .1], cloud: 0, exposure: 1.05 },
    paris: { sun: [.5, .62, .6], sunCol: 0xfff2dc, sunI: 3.2, hemi: [0xc6dcff, 0x7a6a52, .65], fog: [0xcad8e8, 40, 260], sky: { turb: 2.6, ray: 1.0 }, amb: [.38, .41, .5], sunC: [.95, .86, .72], rim: [.12, .12, .14], cloud: 1, exposure: 1 },
    night: { sun: [.4, .8, .45], sunCol: 0x9fb4ff, sunI: .55, hemi: [0x2a3a66, 0x14100c, .45], fog: [0x0c1220, 20, 160], grad: [0x050a1a, 0x1a2648, 0x0a0c12], stars: 1, amb: [.15, .17, .26], sunC: [.32, .38, .58], rim: [.1, .14, .3], cloud: 0, exposure: 1.15 },
    storm: { sun: [.3, .85, .4], sunCol: 0x8a9ac8, sunI: .45, hemi: [0x26304a, 0x101010, .4], fog: [0x161c26, 12, 90], grad: [0x0b0f18, 0x1e2534, 0x0c0e12], stars: 0, amb: [.14, .16, .22], sunC: [.3, .34, .48], rim: [.1, .12, .2], cloud: 0, exposure: 1.2 },
  }[preset];
  const sunDir = V(...P.sun).normalize();
  if (P.grad) { scene.add(gradientSky(...P.grad, P.stars)); const pm = new THREE.PMREMGenerator(renderer); const es = new THREE.Scene(); es.add(gradientSky(...P.grad, 0)); es.add(new THREE.HemisphereLight(P.hemi[0], P.hemi[1], 1)); scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .6; }
  else {
    const mk = () => { const s = new Sky(); s.scale.setScalar(4500); const u = s.material.uniforms; u.turbidity.value = P.sky.turb; u.rayleigh.value = P.sky.ray; u.mieCoefficient.value = P.sky.mie ?? .0035; u.mieDirectionalG.value = .82; u.sunPosition.value.copy(sunDir); return s; };
    scene.add(mk()); const es = new THREE.Scene(); es.add(mk()); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .02).texture;
  }
  const sun = new THREE.DirectionalLight(P.sunCol, P.sunI); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; const R = o.shadowR ?? 9; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 120; sun.shadow.bias = -.0003; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(...P.hemi); scene.add(hemi);
  scene.fog = new THREE.Fog(P.fog[0], P.fog[1], P.fog[2]);
  return { scene, sun, sunDir, hemi, P, cloud: P.cloud, exposure: P.exposure,
    charLight: (p, t) => ({ dir: sunDir, amb: P.amb, sun: P.sunC, rim: P.rim, cloud: 1 }) };
}
const U_cloud = { v: 0 };

// clouds as soft sprites
export function cloudSprites(scene, n = 9, tint = '#ffffff', seed = 11, y = [45, 115]) {
  const R = rng(seed);
  const cc = document.createElement('canvas'); cc.width = 512; cc.height = 256; const cx = cc.getContext('2d');
  for (let i = 0; i < 70; i++) { const x = 70 + R() * 370, yy = 100 + R() * 90 - Math.sin((x - 60) / 380 * Math.PI) * 50, r = 25 + R() * 45; const g = cx.createRadialGradient(x, yy - r * .3, r * .1, x, yy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(240,244,250,.6)'); g.addColorStop(1, 'rgba(220,228,240,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, yy, r, 0, 7); cx.fill(); }
  cx.globalCompositeOperation = 'source-atop'; const cg = cx.createLinearGradient(0, 120, 0, 240); cg.addColorStop(0, 'rgba(150,165,190,0)'); cg.addColorStop(1, 'rgba(150,165,190,.35)'); cx.fillStyle = cg; cx.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(cc); tex.colorSpace = THREE.SRGBColorSpace;
  const out = [];
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: C(tint), fog: false, depthWrite: false, opacity: .9 })); const a = -1.4 + i * (2.8 / n) + R() * .2; sp.position.set(Math.sin(a) * 380, y[0] + R() * (y[1] - y[0]), -Math.cos(a) * 380); sp.scale.set(180 + R() * 120, 70 + R() * 40, 1); scene.add(sp); out.push(sp); }
  return out;
}

// ---------------- ground ----------------
export const M = {
  road: (rep = [15, 2]) => mat({ tex: T.asphalt(), rep, rough: .93, bump: 2.2, env: .6 }),
  walk: (rep = [20, 1]) => mat({ tex: T.concrete(), rep, rough: .9, bump: 1.6, env: .6 }),
  lawn: (rep = [30, 10]) => mat({ tex: T.grassGround(), rep, rough: 1, bump: 0 }),
  dirt: (rep = [10, 10]) => mat({ tex: T.dirt(), rep, rough: 1, bump: 1.5 }),
  gravel: (rep = [10, 10]) => mat({ tex: T.gravel(), rep, rough: .95, bump: 2 }),
};
export function grass(scene, area, n, seed = 1, y = .02, hue = .24) { // area: fn(R)->[x,z] or {x0,x1,z0,z1}
  const R = rng(seed);
  const g = new THREE.BufferGeometry(), seg = 4, pos = [], idx = []; for (let i = 0; i <= seg; i++) { const t = i / seg, w = .5 * (1 - t) ** .9 * .022, bend = t * t * .25; pos.push(-w, t, bend, w, t, bend); } for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = live(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), { sway: .045 });
  const im = new THREE.InstancedMesh(g, m, n); const Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < n; i++) { const [x, z] = typeof area === 'function' ? area(R) : [area.x0 + R() * (area.x1 - area.x0), area.z0 + R() * (area.z1 - area.z0)]; const h = .07 + R() * .1;
    e.set((R() - .5) * .5, R() * 6.28, (R() - .5) * .5); q.setFromEuler(e); Mx.compose(V(x, y, z), q, V(1, h, 1)); im.setMatrixAt(i, Mx); col.setHSL(hue + R() * .07, .45 + R() * .25, .16 + R() * .16); im.setColorAt(i, col); }
  im.receiveShadow = true; scene.add(im); return im;
}

// ---------------- trees ----------------
export function tree(scene, x, z, s = 1, seed = 1, o = {}) {
  const R = rng(seed);
  const barkM = mat({ tex: T.bark(), rep: [2, 3], rough: .95, bump: 4 });
  const leafM = live(new THREE.MeshStandardMaterial({ map: toTex(leafCanvas(o.hue ?? 95, seed % 3 + 4), [1, 1]), alphaTest: .5, side: THREE.DoubleSide, roughness: .75, color: o.tint ?? 0xffffff }));
  const t = group(scene, x, 0, z); t.scale.setScalar(s);
  cyl(t, .13, .22, 3.2, barkM, 0, 1.6, 0, { seg: 16 });
  for (let b = 0; b < 6; b++) { const a = b / 6 * 6.28 + R(); const br = cyl(t, .04, .09, 1.6, barkM, Math.cos(a) * .45, 2.6 + R() * .6, Math.sin(a) * .45, { seg: 8 }); br.rotation.set(Math.sin(a) * .8, 0, -Math.cos(a) * .8); }
  const fol = group(t, 0, 3.5, 0);
  const NL = o.leaves ?? 1200, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(.9, .9), leafM, NL); const Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < NL; i++) { const cl = Math.floor(R() * 7), ca = cl / 7 * 6.28; const cc = V(Math.cos(ca) * 1.1, (cl % 3) * .5 - .2, Math.sin(ca) * 1.1); const d = V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(Math.cbrt(R()) * 1.15); e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); Mx.compose(cc.add(d), q, V(1, 1, 1).multiplyScalar(.8 + R() * .5)); leaves.setMatrixAt(i, Mx); col.setHSL(0, 0, .75 + R() * .35); leaves.setColorAt(i, col); }
  leaves.castShadow = true; leaves.receiveShadow = true; fol.add(leaves); t.userData.fol = fol; t.userData.leaves = leaves;
  return t;
}
export function pine(scene, x, z, s = 1, seed = 1) {
  const R = rng(seed); const t = group(scene, x, 0, z); t.scale.setScalar(s);
  cyl(t, .1, .18, 2.2, mat({ tex: T.bark(), rep: [1, 2], rough: .95, bump: 3 }), 0, 1.1, 0, { seg: 10 });
  const nm = mat({ color: 0x1f3a24, rough: .9 });
  for (let i = 0; i < 5; i++) { const y = 1.4 + i * 1.0, r = 1.6 - i * .28; const c = mesh(new THREE.ConeGeometry(r, 1.7, 10, 1), nm, (R() - .5) * .1, y, (R() - .5) * .1, { parent: t }); c.rotation.y = R() * 3; }
  return t;
}

// ---------------- house (parametric) ----------------
export function house(scene, x, z, ry = 0, o = {}) {
  const w = o.w ?? 10, d = o.d ?? 8, h = o.h ?? 3.2;
  const g = group(scene, x, 0, z, ry);
  const sid = mat({ tex: T.siding(o.col ?? '#a9b8a6', 11, 'h' + (o.col || '')), rep: [w / 2.2, h / 3], rough: .8, bump: 3 });
  const trim = mat({ color: o.trim ?? 0xf4f2ec, rough: .6 });
  const wall = box(g, w, h, d, sid, 0, h / 2 + .3, 0);
  box(g, w + .1, .32, d + .1, mat({ tex: T.plainConcrete(), rep: [4, 1], rough: .9 }), 0, .16, 0);
  const roofM = mat({ tex: T.planks(o.roof ?? '#3a3634', 14, 'shingle'), rep: [w / 2, 3], rough: .9, bump: 2 });
  const rs = new THREE.Shape(); rs.moveTo(-d / 2 - .5, 0); rs.lineTo(d / 2 + .5, 0); rs.lineTo(0, o.pitch ?? 2.3); rs.closePath();
  const roof = mesh(new THREE.ExtrudeGeometry(rs, { depth: w + 1, bevelEnabled: false }), roofM, -w / 2 - .5, h + .3, 0, { parent: g, ry: Math.PI / 2 });
  box(g, w + 1, .22, .08, trim, 0, h + .3, d / 2 + .5);
  const glassM = new THREE.MeshStandardMaterial({ color: 0x223040, roughness: .06, metalness: .9, envMapIntensity: 1.3, emissive: C(o.winGlow ?? 0x000000), emissiveIntensity: o.winGlow ? 1 : 0 });
  const wins = [];
  const mkWin = (wx, wy, ww, wh) => { const wg = group(g, wx, wy, d / 2 + .02); const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM); wg.add(gl); wins.push(gl);
    const fr = (a, b, px, py) => box(wg, a, b, .08, trim, px, py, .03); fr(ww + .2, .1, 0, wh / 2 + .05); fr(ww + .3, .12, 0, -wh / 2 - .06); fr(.1, wh, -ww / 2 - .05, 0); fr(.1, wh, ww / 2 + .05, 0); fr(.05, wh, 0, 0); fr(ww, .05, 0, 0);
    if (!o.winGlow) { const cu = mesh(new THREE.PlaneGeometry(ww * .3, wh * .9), mat({ color: 0xe9e1cf, rough: 1 }), -ww * .32, 0, -.06, { parent: wg, cast: false }); } };
  const nw = Math.max(2, Math.round(w / 2.8));
  for (let i = 0; i < nw; i++) { const wx = -w / 2 + (i + .5) * w / nw; if (Math.abs(wx - (o.doorX ?? 1)) < 1.1) continue; mkWin(wx, 2.0, 1.3, 1.25); }
  box(g, 1.0, 2.1, .08, mat({ color: o.door ?? 0x7a2e26, rough: .45 }), o.doorX ?? 1, 1.37, d / 2 + .03);
  sph(g, .035, mat({ color: 0xc9a24a, metal: 1, rough: .25 }), (o.doorX ?? 1) + .38, 1.3, d / 2 + .1);
  // porch step
  box(g, 1.6, .16, .6, mat({ tex: T.plainConcrete(), rep: [1, 1], rough: .9 }), o.doorX ?? 1, .08, d / 2 + .3);
  g.userData.wins = wins; g.userData.glassM = glassM;
  return g;
}
export function picketFence(scene, x0, x1, z, o = {}) {
  const woodM = mat({ tex: T.wood('#ece8df', 'fence'), rep: [8, 1], rough: .68, bump: 1, env: .7 });
  const ps = new THREE.Shape(); const pw = .085, ph = 1.0; ps.moveTo(-pw / 2, 0); ps.lineTo(pw / 2, 0); ps.lineTo(pw / 2, ph - .06); ps.lineTo(0, ph); ps.lineTo(-pw / 2, ph - .06); ps.closePath();
  const pg = new THREE.ExtrudeGeometry(ps, { depth: .02, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
  const N = Math.floor((x1 - x0) / .15); const im = new THREE.InstancedMesh(pg, woodM, N); const R = rng(5), Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) { e.set((R() - .5) * .02, (R() - .5) * .03, (R() - .5) * .025); q.setFromEuler(e); Mx.compose(V(x0 + i * .15, 0, z), q, V(1, .97 + R() * .05, 1)); im.setMatrixAt(i, Mx); }
  im.castShadow = im.receiveShadow = true; scene.add(im);
  for (const y of [.25, .75]) box(scene, x1 - x0, .08, .035, woodM, (x0 + x1) / 2, y, z - .04);
  return im;
}
export function streetLamp(scene, x, z, ry = 0, on = false) {
  const g = group(scene, x, 0, z, ry); const m = mat({ color: 0x2a2d30, metal: .6, rough: .45 });
  cyl(g, .06, .09, 5.2, m, 0, 2.6, 0, { seg: 12 }); const arm = box(g, .08, .08, 1.3, m, 0, 5.15, .6);
  const head = rbox(g, .32, .14, .55, .04, m, 0, 5.08, 1.2);
  const lens = glow(g, .26, .45, on ? 0xffd9a0 : 0xcfd2d6, on ? 4 : .6, 0, 5.0, 1.2, { rx: Math.PI / 2 });
  if (on) { const l = new THREE.SpotLight(0xffcf96, 40, 22, .9, .5, 1.6); l.position.set(0, 4.95, 1.2); l.target.position.set(0, 0, 1.6); g.add(l, l.target); }
  return g;
}
export function powerPole(scene, x, z, ry = 0, h = 9) {
  const g = group(scene, x, 0, z, ry);
  const wood = mat({ tex: T.wood('#5a4632', 'pole'), rep: [1, 4], rough: .9, bump: 1.5 });
  cyl(g, .13, .17, h, wood, 0, h / 2, 0, { seg: 14 });
  box(g, 2.4, .14, .14, wood, 0, h - .5, 0);
  const ins = mat({ color: 0x6b8a7a, rough: .25 });
  const tops = [-1.05, 0, 1.05].map(xx => { cyl(g, .05, .07, .18, ins, xx, h - .34, 0, { seg: 10 }); return V(xx, h - .24, 0); });
  cyl(g, .24, .24, .7, mat({ color: 0x7e868c, metal: .7, rough: .4 }), .32, h - 1.6, 0, { seg: 16 });
  g.userData.tops = tops; g.updateMatrixWorld();
  return g;
}
// sagging wire between two world points
export function wire(scene, a, b, sag = .5, r = .012, m) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(a.clone().lerp(b, u).add(V(0, -sag * Math.sin(Math.PI * u), 0))); } return tube(scene, pts, r, m || mat({ color: 0x15171a, rough: .5 }), { seg: 32, cast: true }); }

// ---------------- vehicles ----------------
function paint(col, o = {}) { return new THREE.MeshPhysicalMaterial({ color: C(col), roughness: o.rough ?? .34, metalness: o.metal ?? .3, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: o.env ?? .75 }); }
const tyreM = () => mat({ color: 0x141414, rough: .9 });
function wheel(p, x, y, z, r = .33, w = .22, rimCol = 0xb8bcc0) {
  const g = group(p, x, y, z);
  const t = mesh(new THREE.TorusGeometry(r * .78, r * .24, 12, 28), tyreM(), 0, 0, 0, { parent: g }); t.rotation.y = Math.PI / 2; t.scale.z = w / (r * .48);
  const rim = cyl(g, r * .6, r * .6, w * .9, mat({ color: rimCol, metal: .9, rough: .3 }), 0, 0, 0, { seg: 20 }); rim.rotation.z = Math.PI / 2;
  const hub = cyl(g, r * .2, r * .2, w * .95, mat({ color: 0x333333, metal: .6, rough: .4 }), 0, 0, 0, { seg: 12 }); hub.rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const s = box(g, w * .92, r * .1, r * .42, mat({ color: rimCol, metal: .9, rough: .3 }), 0, 0, 0); s.rotation.x = i / 5 * Math.PI * 2; s.position.set(0, Math.cos(i / 5 * 6.28) * r * .3, Math.sin(i / 5 * 6.28) * r * .3); }
  return g;
}
// sedan along +z (front), width x
export function car(scene, x, z, ry = 0, o = {}) {
  const g = group(scene, x, 0, z, ry); const L = 4.4, W = 1.78;
  const body = paint(o.col ?? 0x2a4a7a);
  const side = new THREE.Shape(); // profile in (z,y): rear at -L/2
  const pts = [[-2.2, .32], [-2.25, .55], [-2.18, .86], [-1.9, .92], [-1.25, .95], [-.95, 1.38], [.45, 1.4], [1.05, .98], [2.0, .86], [2.22, .7], [2.2, .32]];
  side.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) side.lineTo(a, b); side.closePath();
  const bg = new THREE.ExtrudeGeometry(side, { depth: W - .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 4, curveSegments: 8 });
  const bm = mesh(bg, body, (W - .16) / 2, 0, 0, { parent: g, ry: -Math.PI / 2 });
  // glass greenhouse (slightly inset dark glass)
  const gs = new THREE.Shape(); const gp = [[-1.18, .97], [-.92, 1.34], [.42, 1.36], [.98, .99]]; gs.moveTo(gp[0][0], gp[0][1]); for (const [a, b] of gp.slice(1)) gs.lineTo(a, b); gs.closePath();
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x0c1218, roughness: .05, metalness: .2, transparent: true, opacity: .82, envMapIntensity: 1.5 });
  const gm = mesh(new THREE.ExtrudeGeometry(gs, { depth: W - .06, bevelEnabled: false }), glassM, (W - .06) / 2, .005, 0, { parent: g, ry: -Math.PI / 2, cast: false });
  // pillars
  const pil = mat({ color: 0x111111, rough: .5 });
  for (const zz of [-.15, .2]) box(g, W - .02, .36, .06, pil, 0, 1.16, zz);
  // wheels
  for (const [wx, wz] of [[-.78, 1.38], [.78, 1.38], [-.78, -1.35], [.78, -1.35]]) wheel(g, wx, .33, wz);
  // wheel arches (dark)
  // lights
  const hl = glow(g, .34, .12, 0xfff4dc, o.lights ? 6 : 1.2, .55, .72, 2.29, {}); const hl2 = glow(g, .34, .12, 0xfff4dc, o.lights ? 6 : 1.2, -.55, .72, 2.29, {});
  glow(g, .3, .1, 0xff2a20, o.lights ? 4 : 1.2, .6, .78, -2.33, { ry: Math.PI }); glow(g, .3, .1, 0xff2a20, o.lights ? 4 : 1.2, -.6, .78, -2.33, { ry: Math.PI });
  const chrome = mat({ color: 0xd0d4d8, metal: 1, rough: .2 });
  rbox(g, W + .04, .16, .2, .06, mat({ color: 0x1a1a1a, rough: .6 }), 0, .38, 2.22); rbox(g, W + .04, .16, .2, .06, mat({ color: 0x1a1a1a, rough: .6 }), 0, .4, -2.25);
  box(g, .9, .14, .04, mat({ color: 0x0a0a0a, rough: .4 }), 0, .6, 2.31);
  // mirrors, handles, door seams
  for (const s of [-1, 1]) { rbox(g, .14, .1, .18, .03, body, s * (W / 2 + .06), 1.0, .85); for (const zz of [.35, -.6]) box(g, .02, .03, .16, chrome, s * (W / 2 + .005), .9, zz); box(g, .01, .5, .01, pil, s * (W / 2 + .002), .68, -.05); box(g, .01, .5, .01, pil, s * (W / 2 + .002), .68, -1.05); box(g, .01, .5, .01, pil, s * (W / 2 + .002), .68, .95); }
  if (o.lights) { for (const s of [-1, 1]) { const l = new THREE.SpotLight(0xfff1d6, 30, 30, .45, .5, 1.5); l.position.set(s * .55, .72, 2.3); l.target.position.set(s * .7, 0, 12); g.add(l, l.target); } }
  g.userData = { glassM, body, L, W, interior: V(0, .55, -.1) };
  // interior hints: seats + steering wheel (visible through glass)
  const seatM = mat({ color: 0x2a2624, rough: .85 });
  for (const s of [-1, 1]) { rbox(g, .5, .5, .12, .05, seatM, s * .42, .95, -.35, { cast: false }); rbox(g, .5, .12, .5, .05, seatM, s * .42, .55, -.05, { cast: false }); }
  rbox(g, 1.3, .55, .12, .05, seatM, 0, .95, -1.15, { cast: false });
  const sw = mesh(new THREE.TorusGeometry(.17, .022, 8, 24), mat({ color: 0x111111, rough: .5 }), .42, .98, .42, { parent: g }); sw.rotation.x = -1.1;
  box(g, W - .2, .25, .35, mat({ color: 0x1c1c1c, rough: .7 }), 0, .9, .75, { cast: false });
  return g;
}
// city bus along +z (front)
export function bus(scene, x, z, ry = 0, o = {}) {
  const g = group(scene, x, 0, z, ry); const L = 11.5, W = 2.5, H = 3.0;
  const body = paint(o.col ?? 0xf2f2ee, { metal: .2, rough: .4 });
  const stripe = paint(o.stripe ?? 0x1e5aa8, { metal: .2 });
  rbox(g, W, H - .35, L, .18, body, 0, .35 + (H - .35) / 2, 0);
  rbox(g, W + .01, .35, L - .1, .08, stripe, 0, .75, 0);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x101820, roughness: .04, metalness: .3, envMapIntensity: 1.6, transparent: true, opacity: .9 });
  for (const s of [-1, 1]) { const gl = mesh(new THREE.PlaneGeometry(L - 1.6, 1.05), glassM, s * (W / 2 + .006), 2.15, -.4, { parent: g, ry: s * Math.PI / 2, cast: false });
    for (let i = 0; i < 7; i++) box(g, .03, 1.1, .08, mat({ color: 0x111111 }), s * (W / 2 + .01), 2.15, -4.9 + i * 1.5); }
  // windscreen + destination sign
  const ws = mesh(new THREE.PlaneGeometry(W - .2, 1.5), glassM, 0, 2.0, L / 2 + .005, { parent: g, cast: false });
  const signT = textTex(512, 96, (c, w, h) => { c.fillStyle = '#080808'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb300'; c.font = '900 60px Nunito'; c.textAlign = 'center'; c.fillText(o.sign ?? '42 DOWNTOWN', w / 2, 70); });
  glow(g, W - .5, .32, 0xffffff, 1.4, 0, 2.95, L / 2 + .01, { map: signT });
  // lights
  for (const s of [-1, 1]) { glow(g, .3, .18, 0xfff4dc, o.lights ? 6 : 1.5, s * .9, .7, L / 2 + .01); glow(g, .22, .3, 0xff2a20, 2, s * 1.0, .9, -L / 2 - .01, { ry: Math.PI }); }
  if (o.lights) for (const s of [-1, 1]) { const l = new THREE.SpotLight(0xfff1d6, 40, 35, .5, .5, 1.5); l.position.set(s * .9, .7, L / 2 + .1); l.target.position.set(s * .9, 0, L / 2 + 12); g.add(l, l.target); }
  rbox(g, W + .05, .3, .3, .08, mat({ color: 0x222222, rough: .6 }), 0, .4, L / 2 - .05);
  // door
  box(g, .02, 2.2, 1.2, glassM, W / 2 + .012, 1.45, L / 2 - 1.4);
  for (const [wz] of [[L / 2 - 2.4], [-L / 2 + 2.4]]) for (const s of [-1, 1]) wheel(g, s * (W / 2 - .3), .5, wz, .5, .3, 0x9aa0a6);
  // mirrors
  for (const s of [-1, 1]) { rod(g, V(s * W / 2, 2.6, L / 2 - .2), V(s * (W / 2 + .35), 2.4, L / 2 + .2), .02, mat({ color: 0x111111 })); rbox(g, .1, .35, .2, .03, mat({ color: 0x111111 }), s * (W / 2 + .38), 2.2, L / 2 + .22); }
  g.userData = { L, W };
  return g;
}
// locomotive + cars along +z
export function train(scene, x, z, ry = 0, o = {}) {
  const g = group(scene, x, 0, z, ry);
  const red = paint(o.col ?? 0x8a1c1c, { metal: .3, rough: .45 }), gr = mat({ color: 0x2a2c2e, metal: .5, rough: .5 }), yel = paint(0xe8b020, { metal: .2 });
  const loco = group(g, 0, 0, 0);
  rbox(loco, 3.0, 3.2, 14, .2, red, 0, 1.0 + 1.6 + .3, -7);
  rbox(loco, 3.05, .4, 14.2, .1, yel, 0, 1.6, -7);
  rbox(loco, 3.0, 1.6, 2.2, .3, red, 0, 3.3, -.6);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x0c1218, roughness: .04, metalness: .2, envMapIntensity: 1.5 });
  mesh(new THREE.PlaneGeometry(2.4, .8), glassM, 0, 3.6, .51, { parent: loco, cast: false });
  box(loco, 3.2, .9, 15, gr, 0, .75, -7);
  for (let i = 0; i < 6; i++) wheel(loco, 1.35, .48, -1.5 - i * 2.2, .45, .2, 0x3a3a3a), wheel(loco, -1.35, .48, -1.5 - i * 2.2, .45, .2, 0x3a3a3a);
  const head = glow(loco, .5, .5, 0xfff6e0, 12, 0, 2.6, .55); const head2 = glow(loco, .3, .3, 0xfff6e0, 10, .9, 1.6, .55); const head3 = glow(loco, .3, .3, 0xfff6e0, 10, -.9, 1.6, .55);
  const L = new THREE.SpotLight(0xfff3dc, 120, 80, .35, .4, 1.2); L.position.set(0, 2.6, 1); L.target.position.set(0, 0, 40); loco.add(L, L.target);
  // cowcatcher
  const cc = new THREE.Shape(); cc.moveTo(-1.5, 0); cc.lineTo(1.5, 0); cc.lineTo(1.2, .7); cc.lineTo(-1.2, .7); cc.closePath(); mesh(new THREE.ExtrudeGeometry(cc, { depth: .5, bevelEnabled: false }), yel, 0, .1, .3, { parent: loco, rx: -.5 });
  for (let k = 0; k < (o.cars ?? 3); k++) { const cz = -16 - k * 15.5; rbox(g, 3.0, 3.2, 15, .15, mat({ color: 0x555a5e, metal: .5, rough: .5 }), 0, 2.4, cz - 7.5); box(g, 3.2, .9, 15, gr, 0, .75, cz - 7.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) wheel(g, s * 1.35, .48, cz - 1.5 - i * 3.6, .45, .2, 0x3a3a3a); }
  g.userData = { lights: [head, head2, head3], spot: L };
  return g;
}
// airliner along +x (nose), centred at wing root
export function airliner(scene, x, y, z, ry = 0, o = {}) {
  const g = group(scene, x, y, z, ry);
  const white = paint(0xf4f5f6, { metal: .15, rough: .35 }), blue = paint(o.livery ?? 0x1d3f8a, { metal: .2 }), grey = mat({ color: 0xb8bec4, metal: .5, rough: .4 });
  const L = 36, R = 1.95;
  // fuselage lathe (axis y) rotated to x
  const prof = []; for (let i = 0; i <= 40; i++) { const u = i / 40; const xx = -L / 2 + u * L; let r = R; if (u < .12) r = R * Math.pow(Math.sin(u / .12 * Math.PI / 2), .6) * (.25 + .75 * u / .12) ; if (u > .8) r = R * (1 - .72 * Math.pow((u - .8) / .2, 1.4)); prof.push(new THREE.Vector2(Math.max(.05, r), xx)); }
  // livery texture: windows row + cheatline
  const liv = textTex(2048, 256, (c, w, h) => { c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3f8a'; c.fillRect(0, h * .56, w, h * .16); c.fillStyle = '#c8202c'; c.fillRect(0, h * .73, w, h * .04);
    c.fillStyle = '#1a2230'; for (let i = 0; i < 70; i++) { const xx = w * (.16 + i * .0094); if (Math.abs(xx - w * .55) < 20) continue; c.beginPath(); c.roundRect(xx, h * .38, 11, 22, 5); c.fill(); }
  });
  liv.wrapS = THREE.ClampToEdgeWrapping;
  const fusM = new THREE.MeshPhysicalMaterial({ map: liv, roughness: .3, metalness: .15, clearcoat: .8, envMapIntensity: 1.2 });
  const lg = new THREE.LatheGeometry(prof, 48);
  // remap uv: u around, v along -> texture x along length, y around (top = 0)
  const uv = lg.attributes.uv, pos = lg.attributes.position; for (let i = 0; i < uv.count; i++) { const along = (pos.getY(i) + L / 2) / L; const ang = Math.atan2(pos.getZ(i), pos.getX(i)); uv.setXY(i, along, .5 + .5 * Math.cos(ang)); }
  const fus = mesh(lg, fusM, 0, 0, 0, { parent: g, rz: -Math.PI / 2 }); fus.rotation.y = 0;
  // cockpit windows
  const cw = mat({ color: 0x0b1018, rough: .05, metal: .6 }); for (const s of [-1, 1]) { const w1 = box(g, .5, .32, .02, cw, L / 2 - 2.6, .75, s * 1.05); w1.rotation.y = s * .5; }
  // wings
  const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.lineTo(-4.5, 0); ws.lineTo(-9.5, 16); ws.lineTo(-7.8, 16.4); ws.closePath();
  for (const s of [-1, 1]) { const wg = mesh(new THREE.ExtrudeGeometry(ws, { depth: .35, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 2 }), white, 3, -.9, 0, { parent: g, rx: s * Math.PI / 2 }); wg.scale.z = 1; if (s < 0) wg.rotation.x = -Math.PI / 2;
    // engine
    const eg = group(g, 1.5, -1.9, s * 5.6); const nac = cyl(eg, .95, .85, 3.8, grey, 0, 0, 0, { seg: 24 }); nac.rotation.z = Math.PI / 2; const inl = mesh(new THREE.TorusGeometry(.92, .12, 10, 28), mat({ color: 0xdddddd, metal: .7, rough: .3 }), 1.9, 0, 0, { parent: eg }); inl.rotation.y = Math.PI / 2; const fan = cyl(eg, .82, .82, .05, mat({ color: 0x15161a, metal: .5 }), 1.8, 0, 0); fan.rotation.z = Math.PI / 2; box(eg, 1.6, .9, .15, white, -.4, .75, 0); }
  // tail fin + stabilisers
  const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.lineTo(5.2, 0); ts.lineTo(1.4, 6.4); ts.lineTo(-.4, 6.4); ts.closePath();
  mesh(new THREE.ExtrudeGeometry(ts, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08 }), blue, -L / 2 + 1.3, 1.2, -.15, { parent: g });
  const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(3.4, 0); hs.lineTo(.8, 6); hs.lineTo(-.4, 6); hs.closePath();
  for (const s of [-1, 1]) { const h = mesh(new THREE.ExtrudeGeometry(hs, { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06 }), white, -L / 2 + 1.8, .4, 0, { parent: g, rx: s * Math.PI / 2 }); if (s < 0) h.rotation.x = -Math.PI / 2; }
  // gear
  if (o.gear !== false) for (const [gx, gz] of [[L / 2 - 4, 0], [0, 2.2], [0, -2.2]]) { rod(g, V(gx, -1.2, gz), V(gx, -2.9, gz), .1, grey); for (const s of [-1, 1]) { const w = cyl(g, .45, .45, .35, tyreM(), gx + s * .3, -3.0, gz, { seg: 20 }); w.rotation.x = Math.PI / 2; } }
  // nav + beacon lights
  const nav = [glow(g, .25, .25, 0xff2020, 6, 2, -.8, 16.6, { rx: Math.PI / 2 }), glow(g, .25, .25, 0x20ff40, 6, 2, -.8, -16.6, { rx: Math.PI / 2 })];
  g.userData = { L, nav };
  return g;
}
