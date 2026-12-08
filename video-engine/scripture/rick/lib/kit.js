// Building blocks for sets: meshes with shadows, rooms, lights, glass, signs, furniture.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { std, toTex, T, signCanvas, rng } from './tex.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = h => new THREE.Color(h);
export function mat(o = {}, opt) { // o: color, rough, metal, map (canvas set from T), rep, bump, emissive, env
  const p = { color: o.color ?? 0xffffff, roughness: o.rough ?? .8, metalness: o.metal ?? 0 };
  if (o.tex) { const tx = o.tex; p.map = toTex(tx.c, o.rep || [1, 1]); if (o.bump !== 0) { p.bumpMap = toTex(tx.b, o.rep || [1, 1], false); p.bumpScale = o.bump ?? 1.2; } }
  if (o.map) p.map = o.map;
  if (o.emissive !== undefined) { p.emissive = C(o.emissive); p.emissiveIntensity = o.ei ?? 1; if (o.emap) p.emissiveMap = o.emap; }
  if (o.transparent) { p.transparent = true; p.opacity = o.opacity ?? .5; p.depthWrite = o.depthWrite ?? false; }
  if (o.side) p.side = o.side;
  const m = o.phys ? new THREE.MeshPhysicalMaterial({ ...p, ...(o.phys === true ? {} : o.phys) }) : std(p, opt);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  if (o.alphaTest) { m.alphaTest = o.alphaTest; }
  return m;
}
export function mesh(g, m, x = 0, y = 0, z = 0, o = {}) {
  const me = new THREE.Mesh(g, m); me.position.set(x, y, z);
  if (o.ry) me.rotation.y = o.ry; if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz;
  me.castShadow = o.cast ?? true; me.receiveShadow = o.recv ?? true; if (o.parent) o.parent.add(me); return me;
}
export const box = (p, w, h, d, m, x, y, z, o = {}) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, { parent: p, ...o });
export const rbox = (p, w, h, d, r, m, x, y, z, o = {}) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m, x, y, z, { parent: p, ...o });
export const cyl = (p, rt, rb, h, m, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 24, 1, o.open || false), m, x, y, z, { parent: p, ...o });
export const sph = (p, r, m, x, y, z, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg || 24, o.seg2 || 16), m, x, y, z, { parent: p, ...o });
export function group(p, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (p) p.add(g); return g; }
// planar quad (no shadows) for floors/walls with tiled textures
export function plane(p, w, h, m, x, y, z, o = {}) { const g = new THREE.PlaneGeometry(w, h, o.sx || 1, o.sy || 1); return mesh(g, m, x, y, z, { parent: p, cast: false, ...o }); }

export function envMap(renderer, scene, intensity = 1) {
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(renderer), .04).texture; scene.environment = env; pm.dispose();
  scene.environmentIntensity = intensity; return env;
}
// standard interior: returns scene, key light (shadow), hemi
export function interior(renderer, o = {}) {
  const scene = new THREE.Scene(); scene.background = C(o.bg ?? 0x101014);
  envMap(renderer, scene);
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xbcc6d8, o.ground ?? 0x403020, o.hemi ?? .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.keyCol ?? 0xfff0dc, o.key ?? 2.2); const dir = (o.keyDir ? V(...o.keyDir) : V(-.4, .8, .45)).normalize();
  sun.position.copy(dir).multiplyScalar(40); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; const R = o.shadowR ?? 7; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 90; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = o.soft ?? 4;
  scene.add(sun); scene.add(sun.target);
  if (o.fog) scene.fog = new THREE.FogExp2(C(o.fog[0]), o.fog[1]);
  return { scene, sun, sunDir: dir, hemi };
}
// soft area-ish practical light: point light + glowing bulb mesh
export function bulb(p, x, y, z, col = 0xffd9a0, I = 3, dist = 8, r = .05, glow = 4) {
  const l = new THREE.PointLight(col, I, dist, 2); l.position.set(x, y, z); p.add(l);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(glow) })); m.position.set(x, y, z); p.add(m);
  return l;
}
export function glow(p, w, h, col, I, x, y, z, o = {}) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), map: o.map || null, side: THREE.DoubleSide, toneMapped: o.toneMapped ?? true }); const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, z); if (o.ry) me.rotation.y = o.ry; if (o.rx) me.rotation.x = o.rx; p.add(me); return me; }
export function glass(p, w, h, x, y, z, o = {}) { const m = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0xdfe9f0, roughness: .05, metalness: 0, transparent: true, opacity: o.opacity ?? .18, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide }); const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, z); if (o.ry) me.rotation.y = o.ry; p.add(me); return me; }
export function textTex(w, h, draw, emissive) { const c = signCanvas(w, h, draw); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// room shell: floor, walls (skip some), ceiling, skirting, crown
export function room(p, o) {
  const { w, d, h } = o; const x = o.x || 0, z = o.z || 0; const skip = o.skip || [];
  const g = group(p, x, 0, z);
  const fl = plane(g, w, d, o.floor, 0, 0, 0, { rx: -Math.PI / 2 }); fl.receiveShadow = true;
  if (o.ceil) { const c = plane(g, w, d, o.ceil, 0, h, 0, { rx: Math.PI / 2 }); c.receiveShadow = true; }
  const walls = { n: [0, h / 2, -d / 2, 0, w], s: [0, h / 2, d / 2, Math.PI, w], w: [-w / 2, h / 2, 0, Math.PI / 2, d], e: [w / 2, h / 2, 0, -Math.PI / 2, d] };
  const out = {};
  for (const k in walls) { if (skip.includes(k)) continue; const [wx, wy, wz, ry, len] = walls[k];
    const wm = (o.wallMats && o.wallMats[k]) || o.wall;
    const me = mesh(new THREE.BoxGeometry(len, h, .12), wm, wx + Math.sin(ry) * -.06, wy, wz + Math.cos(ry) * -.06, { parent: g, ry }); me.castShadow = o.wallShadow ?? false; out[k] = me;
    if (o.skirt) { const s = mesh(new THREE.BoxGeometry(len, .12, .03), o.skirt, wx + Math.sin(ry) * .015, .06, wz + Math.cos(ry) * .015, { parent: g, ry }); }
    if (o.crown) { mesh(new THREE.BoxGeometry(len, .08, .05), o.crown, wx + Math.sin(ry) * .025, h - .04, wz + Math.cos(ry) * .025, { parent: g, ry }); }
    if (o.wainscot) { mesh(new THREE.BoxGeometry(len, o.wainscot.h, .03), o.wainscot.m, wx + Math.sin(ry) * .015, o.wainscot.h / 2, wz + Math.cos(ry) * .015, { parent: g, ry }); mesh(new THREE.BoxGeometry(len, .04, .05), o.wainscot.rail || o.wainscot.m, wx + Math.sin(ry) * .025, o.wainscot.h, wz + Math.cos(ry) * .025, { parent: g, ry }); }
  }
  return { g, walls: out };
}

// cylinder between two points
export function rod(p, a, b, r, m, o = {}) { const d = b.clone().sub(a); const L = d.length(); const me = mesh(new THREE.CylinderGeometry(r, r, L, o.seg || 10), m, 0, 0, 0, { parent: p, ...o }); me.position.copy(a).lerp(b, .5); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me; }
// tube along points
export function tube(p, pts, r, m, o = {}) { const cu = new THREE.CatmullRomCurve3(pts); return mesh(new THREE.TubeGeometry(cu, o.seg || 40, r, 8, false), m, 0, 0, 0, { parent: p, ...o }); }

// ---------------- common furniture ----------------
export function chair(p, x, z, ry, m, mLeg) {
  const g = group(p, x, 0, z, ry);
  rbox(g, .46, .06, .44, .02, m, 0, .46, 0);
  rbox(g, .46, .5, .05, .02, m, 0, .74, -.2);
  for (const [a, b] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) cyl(g, .018, .016, .46, mLeg || m, a, .23, b, { seg: 8 });
  return g;
}
export function table(p, w, d, h, x, z, ry, m, mLeg) {
  const g = group(p, x, 0, z, ry);
  rbox(g, w, .05, d, .015, m, 0, h - .025, 0);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, .05, h - .05, .05, mLeg || m, a * (w / 2 - .06), (h - .05) / 2, b * (d / 2 - .06));
  return g;
}
// soft cushioned seat (theater / lobby) with cup-holder armrests
export function theaterSeat(p, x, z, ry, mFab, mArm, mMetal, o = {}) {
  const g = group(p, x, 0, z, ry);
  rbox(g, .5, .14, .5, .05, mFab, 0, .44, .02);              // cushion
  rbox(g, .5, .62, .12, .05, mFab, 0, .82, -.24, {});        // back
  rbox(g, .54, .7, .06, .02, mArm, 0, .74, -.31);            // back shell
  for (const s of [-1, 1]) {
    const a = group(g, s * .29, 0, 0);
    box(a, .07, .55, .5, mArm, 0, .3, -.02);
    rbox(a, .1, .05, .55, .02, mArm, 0, .62, 0);
    // cup holder ring
    const ring = mesh(new THREE.TorusGeometry(.045, .008, 8, 20), mMetal, 0, .64, .2, { parent: a, rx: Math.PI / 2 });
    cyl(a, .04, .035, .08, mMetal, 0, .6, .2, { open: true });
  }
  return g;
}
// poster lightbox with canvas art
export function lightbox(p, w, h, x, y, z, ry, tex, frameM, I = 1.4) {
  const g = group(p, x, y, z, ry);
  rbox(g, w + .12, h + .12, .08, .02, frameM, 0, 0, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: I, roughness: .3 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.z = .042; g.add(me);
  return g;
}
export function rng2(s) { return rng(s); }
