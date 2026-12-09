// 2D-puppet quadrupeds (reindeer) and in-world FX emitters for the puppet renderer.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// keys.path [[t,x,z]...], keys.yaw [[t,yaw]], keys.graze [[t,0|1]], mood: 'calm'|'angry'
export class Deer {
  constructor(name, look, o = {}) { this.name = name; this.look = look; this.o = o; this.noShadow = true; const K = o.keys || {}; this.path = K.path || [[0, o.x || 0, o.z || 0]]; this.yaw = K.yaw || [[0, o.yaw || 0]]; this.graze = K.graze || [[0, 0]]; this.mood = o.mood || 'calm'; }
  at(t) { const P = this.path; if (t <= P[0][0]) return [P[0][1], P[0][2], 0]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (t > b[0]) continue; const k = (t - a[0]) / (b[0] - a[0]); const sp = Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, sp]; } const l = P[P.length - 1]; return [l[1], l[2], 0]; }
  key(K, t) { let v = K[0][1]; for (let i = 0; i < K.length; i++) { if (t >= K[i][0]) { v = K[i][1]; const n = K[i + 1]; if (n && t > n[0] - .3) v = v + (n[1] - v) * ss(n[0] - .3, n[0], t); } } return v; }
  pose(t) { const [x, z, sp] = this.at(t); const yaw = this.key(this.yaw, t), s = this.look.s || 1; const fwd = V(Math.sin(yaw), 0, Math.cos(yaw)), left = V(Math.cos(yaw), 0, -Math.sin(yaw));
    const walk = Math.min(1, sp / .4), dist = this.walkDist(t); const bob = Math.abs(Math.sin(dist * 4.5)) * .03 * walk * s;
    return { kind: 'deer', look: this.look, pelvis: V(x, 1.0 * s + bob, z), fwd, left, walk, walkPh: dist * 4.5 / s, headDown: this.key(this.graze, t), mood: this.mood, actor: this }; }
  walkDist(t) { let d = 0; const P = this.path; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; const L = Math.hypot(b[1] - a[1], b[2] - a[2]); if (t >= b[0]) d += L; else if (t > a[0]) d += L * (t - a[0]) / (b[0] - a[0]); } return d + (this.o.ph || 0); }
  rootAt(t) { const [x, z] = this.at(t); return [x, z]; }
  floorAt() { return 0; }
}
// FX emitter: list of {t, type, pos:[x,y,z], size, life, col}
export class FX { constructor(list) { this.list = list; this.noShadow = true; } pose() { return {}; }
  fxAt(t) { return this.list.filter(f => t >= f.t && t <= f.t + (f.life || .4)).map((f, i) => ({ kind: 'fx', type: f.type, pos: V(...f.pos), pelvis: V(...f.pos), age: t - f.t, life: f.life || .4, size: f.size || .5, col: f.col, seed: i * 7, rot: f.rot || 0 })); } }
