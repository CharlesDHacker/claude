// Deterministic effects (state is a pure function of time): fire, explosions, smoke, sparks, arcs, rain, lightning, water.
import * as THREE from 'three';
import { rng } from './tex.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function radialTex(stops, size = 128) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [a, col] of stops) g.addColorStop(a, col); x.fillStyle = g; x.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function puffTex(seed = 1) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const R = rng(seed); for (let i = 0; i < 26; i++) { const px = 128 + (R() - .5) * 120, py = 128 + (R() - .5) * 120, r = 30 + R() * 50; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } const m = x.getImageData(0, 0, 256, 256); for (let i = 0; i < 256 * 256; i++) { const xx = i % 256 - 128, yy = (i / 256 | 0) - 128; m.data[i * 4 + 3] *= Math.max(0, 1 - Math.hypot(xx, yy) / 128); } x.putImageData(m, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let TX = null; const tx = () => TX || (TX = { glow: radialTex([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]), puff: puffTex(3), puff2: puffTex(9), spark: radialTex([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,240,200,.9)'], [1, 'rgba(255,200,120,0)']], 64) });
const fireCol = a => { const c = new THREE.Color(); if (a < .2) c.setRGB(1, .95, .7); else if (a < .5) c.setRGB(1, .62 - (a - .2) * .6, .2); else c.setRGB(.9 - (a - .5) * .8, .25, .08); return c; };
function sprite(map, add, col = 0xffffff, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add })); return s; }

// ---- fire: a burning area (rect w x d) ----
export function fire(scene, pos, o = {}) {
  const g = new THREE.Group(); g.position.copy(pos); scene.add(g);
  const N = o.n ?? 40, w = o.w ?? 1, d = o.d ?? 1, h = o.h ?? 1.6, R = rng(o.seed ?? 5);
  const P = []; for (let i = 0; i < N; i++) { const s = sprite(tx().puff2, true); g.add(s); P.push({ s, x: (R() - .5) * w, z: (R() - .5) * d, ph: R(), life: .6 + R() * .5, sz: .5 + R() * .6 }); }
  const S = []; if (o.smoke !== false) for (let i = 0; i < (o.ns ?? 14); i++) { const s = sprite(tx().puff, false, 0x1c1a1a, .55); g.add(s); S.push({ s, x: (R() - .5) * w, z: (R() - .5) * d, ph: R(), life: 2.2 + R(), sz: 1 + R() }); }
  const L = new THREE.PointLight(0xff8a3a, o.light ?? 30, o.dist ?? 12, 2); L.position.set(0, h * .4, 0); g.add(L);
  const sc = o.scale ?? 1;
  return { g, objs: [g], update(t, k = 1) { g.visible = k > .01;
      for (const p of P) { const a = ((t / p.life + p.ph) % 1); const y = a * h * sc; const wob = Math.sin(t * 7 + p.ph * 20) * .08 * sc;
        p.s.position.set(p.x * (1 - a * .6) * sc + wob, y, p.z * (1 - a * .6) * sc); const z = p.sz * sc * (1 - a * .55) * k; p.s.scale.set(z, z * 1.3, 1); p.s.material.color.copy(fireCol(a)).multiplyScalar(2.6); p.s.material.opacity = Math.sin(Math.PI * Math.min(1, a * 1.2)) * .85; p.s.material.rotation = p.ph * 6 + a; }
      for (const p of S) { const a = ((t / p.life + p.ph) % 1); p.s.position.set(p.x * sc + Math.sin(t + p.ph * 9) * .3 * a, h * sc * (.6 + a * 2.2), p.z * sc); const z = p.sz * sc * (.6 + a * 1.6) * k; p.s.scale.set(z, z, 1); p.s.material.opacity = .5 * Math.sin(Math.PI * a) * k; p.s.material.rotation = p.ph * 6 + a * .8; }
      L.intensity = (o.light ?? 30) * k * (.8 + .2 * Math.sin(t * 23) * Math.sin(t * 13.7)); } };
}

// ---- explosion at t0 ----
export function explosion(scene, pos, t0, o = {}) {
  const g = new THREE.Group(); g.position.copy(pos); scene.add(g); const R = rng(o.seed ?? 7); const S = o.size ?? 3;
  const balls = []; for (let i = 0; i < (o.n ?? 34); i++) { const s = sprite(i % 2 ? tx().puff : tx().puff2, true); g.add(s); const d = V(R() - .5, R() * .8 - .1, R() - .5).normalize(); balls.push({ s, d, sp: .5 + R() * .7, sz: .6 + R() * .7, ph: R() }); }
  const smoke = []; for (let i = 0; i < (o.ns ?? 18); i++) { const s = sprite(tx().puff, false, 0x221e1c, .8); g.add(s); const d = V(R() - .5, R() * .9, R() - .5).normalize(); smoke.push({ s, d, sp: .3 + R() * .5, sz: .8 + R() * .8, ph: R() }); }
  const deb = []; const dm = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: .8 }); for (let i = 0; i < (o.nd ?? 26); i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.05 + R() * .12, .03 + R() * .06, .05 + R() * .15), dm); g.add(m); const d = V(R() - .5, .4 + R(), R() - .5).normalize().multiplyScalar(5 + R() * 9); deb.push({ m, v: d, r: V(R() * 9, R() * 9, R() * 9) }); }
  const sparks = []; for (let i = 0; i < 40; i++) { const s = sprite(tx().spark, true, 0xffc060); g.add(s); sparks.push({ s, v: V(R() - .5, R() * .9, R() - .5).normalize().multiplyScalar(6 + R() * 10) }); }
  const flash = sprite(tx().glow, true, 0xfff0d0); g.add(flash);
  const L = new THREE.PointLight(0xffa050, 0, (o.dist ?? 40) * S / 3, 1.6); L.position.set(0, S * .3, 0); g.add(L);
  const linger = o.linger ?? true;
  return { g, objs: [g], t0, update(t) {
      const a = t - t0; g.visible = a > 0; if (a <= 0) { L.intensity = 0; return; }
      const grow = 1 - Math.exp(-a * 5);
      for (const b of balls) { const life = 1.6 + b.ph; const k = Math.min(1, a / life); const r = S * (.25 + .75 * grow) * b.sp; b.s.position.copy(b.d).multiplyScalar(r).add(V(0, S * .25 * k + a * .6, 0)); const z = S * b.sz * (.4 + .9 * grow); b.s.scale.set(z, z, 1);
        const hot = Math.max(0, 1 - a / (.9 + b.ph * .6)); b.s.material.color.copy(fireCol(1 - hot)).multiplyScalar(1 + 3 * hot); b.s.material.opacity = Math.min(1, hot * 1.4 + (linger ? .25 : 0)) * (linger ? 1 : Math.max(0, 1 - a / 3)); b.s.material.rotation = b.ph * 6 + a * .3; }
      for (const b of smoke) { const r = S * (.4 + 1.1 * grow) * b.sp; b.s.position.copy(b.d).multiplyScalar(r).add(V(0, S * .4 + a * .9, 0)); const z = S * b.sz * (.6 + 1.2 * grow + a * .15); b.s.scale.set(z, z, 1); b.s.material.opacity = Math.min(.85, a * 1.5) * (linger ? 1 : Math.max(0, 1 - a / 5)); b.s.material.rotation = b.ph * 6 + a * .2; }
      for (const d of deb) { d.m.position.copy(d.v).multiplyScalar(a).add(V(0, -4.9 * a * a, 0)); if (d.m.position.y + pos.y < 0) d.m.position.y = -pos.y + .03; d.m.rotation.set(d.r.x * a, d.r.y * a, d.r.z * a); }
      for (const s of sparks) { const p = s.v.clone().multiplyScalar(a).add(V(0, -4.9 * a * a, 0)); s.s.position.copy(p); const z = .12 * Math.max(0, 1 - a / 1.4); s.s.scale.set(z, z, 1); }
      const fl = Math.exp(-a * 6); flash.scale.setScalar(S * 4 * (.5 + grow)); flash.material.opacity = fl;
      L.intensity = (o.light ?? 400) * (fl * 1.5 + .25 * Math.exp(-a * .8)) * (.85 + .15 * Math.sin(a * 30)); } };
}

// ---- sparks fountain (burst list or continuous window) ----
export function sparks(scene, pos, o = {}) {
  const g = new THREE.Group(); g.position.copy(pos); scene.add(g); const R = rng(o.seed ?? 2); const N = o.n ?? 60;
  const P = []; for (let i = 0; i < N; i++) { const s = sprite(tx().spark, true, o.col ?? 0xffd890); g.add(s); P.push({ s, v: V((R() - .5) * 2, R() * 1.6 + (o.up ?? .3), (R() - .5) * 2).multiplyScalar(o.speed ?? 2.5), ph: R(), life: .4 + R() * .5 }); }
  const L = new THREE.PointLight(o.lightCol ?? 0xffd8a0, 0, 6, 2); g.add(L);
  return { g, objs: [g], update(t, on = 1) { let any = 0; for (const p of P) { const a = ((t / p.life + p.ph) % 1) * p.life; const q = p.v.clone().multiplyScalar(a).add(V(0, -4.9 * a * a, 0)); if (q.y + pos.y < (o.floor ?? 0)) q.y = (o.floor ?? 0) - pos.y; p.s.position.copy(q); const z = (o.size ?? .05) * (1 - a / p.life) * on; p.s.scale.set(z, z, 1); any += on; } L.intensity = (o.light ?? 6) * on * (.6 + .4 * Math.sin(t * 40)); g.visible = on > .01; } };
}

// ---- electric arc between two (moving) points ----
export function arc(scene, o = {}) {
  const N = 14; const geo = new THREE.BufferGeometry(); const arr = new Float32Array(N * 3 * 3); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mats = [new THREE.LineBasicMaterial({ color: new THREE.Color(.7, .85, 1).multiplyScalar(6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })];
  const line = new THREE.LineSegments(geo, mats[0]); line.frustumCulled = false; scene.add(line);
  const glowS = sprite(tx().glow, true, 0x9fd0ff); scene.add(glowS);
  const L = new THREE.PointLight(0xa8d0ff, 0, 10, 2); scene.add(L);
  return { objs: [line, glowS], update(t, a, b, on = 1) { line.visible = glowS.visible = on > 0; if (!on) { L.intensity = 0; return; } const R = rng(Math.floor(t * 30) * 7 + 3); let k = 0;
      for (let br = 0; br < 3; br++) { let prev = a.clone(); for (let i = 1; i <= N / 3 * 3 / 3 + 3; i++) { if (k >= N * 3) break; const u = i / (N / 3 + 3); const p = a.clone().lerp(b, u).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(.25 * Math.sin(Math.PI * u) * (1 + br * .4))); arr.set([prev.x, prev.y, prev.z, p.x, p.y, p.z], k * 3); k += 2; prev = p; } }
      for (; k < N * 3; k++) arr.set([a.x, a.y, a.z], k * 3); geo.attributes.position.needsUpdate = true;
      glowS.position.copy(a).lerp(b, .5); glowS.scale.setScalar(a.distanceTo(b) * 1.2 + .4); glowS.material.opacity = .5 * on * (.6 + .4 * R()); L.position.copy(glowS.position); L.intensity = 12 * on * (.5 + R()); } };
}

// ---- rain around the camera ----
export function rain(scene, o = {}) {
  const N = o.n ?? 2600, R = rng(9); const geo = new THREE.PlaneGeometry(.008, .55); const m = new THREE.MeshBasicMaterial({ color: 0xaab8cc, transparent: true, opacity: o.op ?? .35, depthWrite: false, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, m, N); im.frustumCulled = false; scene.add(im); const P = []; for (let i = 0; i < N; i++) P.push([R() * 2 - 1, R() * 2 - 1, R(), R()]);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1);
  return { objs: [im], update(t, cam) { const c = cam.position; const yaw = Math.atan2(cam.position.x - c.x, 1); q.setFromEuler(new THREE.Euler(0, cam.rotation.y, .12)); const rad = o.r ?? 10;
      for (let i = 0; i < N; i++) { const p = P[i]; const y = ((p[2] - t * (o.speed ?? 1.4)) % 1 + 1) % 1; M4.compose(V(c.x + p[0] * rad, c.y + (y - .4) * 10, c.z + p[1] * rad), q, s); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; } };
}
// ---- lightning bolt in the sky + flash value ----
export function lightning(scene, o = {}) {
  const geo = new THREE.BufferGeometry(); const arr = new Float32Array(40 * 3); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: new THREE.Color(.85, .9, 1).multiplyScalar(8), transparent: true, blending: THREE.AdditiveBlending, fog: false })); line.frustumCulled = false; scene.add(line);
  const times = o.times || [];
  return { objs: [line], flash(t) { let f = 0; for (const s of times) { const a = t - s; if (a > 0 && a < .6) f = Math.max(f, Math.exp(-a * 9) + .5 * Math.exp(-Math.abs(a - .18) * 30)); } return f; },
    update(t) { const f = this.flash(t); line.visible = f > .3; if (!line.visible) return; const s = times.find(s => t - s > 0 && t - s < .6) || 0; const R = rng(Math.floor(s * 100) + 1); const top = V(...(o.at || [20, 60, -80])); let p = top.clone(); for (let i = 0; i < 40; i++) { arr.set([p.x, p.y, p.z], i * 3); p = p.clone().add(V((R() - .5) * 4, -1.5 - R(), (R() - .5) * 2)); } geo.attributes.position.needsUpdate = true; } };
}
// ---- spreading water ----
export function puddle(scene, pos, o = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const R = rng(o.seed ?? 4);
  for (let i = 0; i < 18; i++) { const px = 128 + (R() - .5) * 140, py = 128 + (R() - .5) * 140, r = 30 + R() * 50; const gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(.8, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.MeshPhysicalMaterial({ color: 0xc8d8e8, roughness: .02, metalness: .1, transmission: 0, transparent: true, opacity: .55, alphaMap: t, envMapIntensity: 2.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); me.rotation.x = -Math.PI / 2; me.position.copy(pos); me.position.y += .004; me.receiveShadow = true; scene.add(me);
  return { objs: [me], mesh: me, update(k, sx = o.w ?? 2, sz = o.d ?? 1.5) { me.visible = k > .01; me.scale.set(Math.max(.01, sx * k), Math.max(.01, sz * k), 1); } };
}
export function smokeColumn(scene, pos, o = {}) { return fire(scene, pos, { ...o, n: 0, ns: o.ns ?? 20, light: 0, smoke: true }); }
