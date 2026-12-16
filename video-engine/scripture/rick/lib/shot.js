// Shot helpers: camera paths, orbit cams, handheld drift, timing helpers.
import * as THREE from 'three';
import { ss, cl, mix } from './char.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function cr(a, b, c, d, u) { const u2 = u * u, u3 = u2 * u; return .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); }
// keys: [t, [px,py,pz], [tx,ty,tz], fov?] -> smooth spline with eased ends
export function pathCam(keys, o = {}) {
  return t => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const k = j => keys[Math.max(0, Math.min(keys.length - 1, j))];
    let u = keys.length < 2 ? 0 : cl((t - k(i)[0]) / ((k(i + 1)[0] - k(i)[0]) || 1));
    if (o.ease !== false) u = u * u * (3 - 2 * u) * (o.easeW ?? 1) + u * (1 - (o.easeW ?? 1));
    const f = (n, c) => cr(k(i - 1)[n][c], k(i)[n][c], k(i + 1)[n][c], k(i + 2)[n][c], u);
    const pos = V(f(1, 0), f(1, 1), f(1, 2)), tgt = V(f(2, 0), f(2, 1), f(2, 2));
    const fov = mix(k(i)[3] ?? o.fov ?? 38, k(i + 1)[3] ?? o.fov ?? 38, u);
    const hh = o.hand ?? .006; pos.x += Math.sin(t * .9 + 1) * hh + Math.sin(t * 2.3) * hh * .3; pos.y += Math.sin(t * 1.3 + 2) * hh * .8; tgt.x += Math.sin(t * .7) * hh * .5;
    const out = { pos, tgt, fov, roll: (o.roll || 0) + Math.sin(t * .6) * hh * .4 };
    if (o.shake) { const s = o.shake(t); if (s > 0) { pos.x += (Math.sin(t * 71) + Math.sin(t * 43)) * s * .5; pos.y += (Math.sin(t * 63 + 1) + Math.sin(t * 37)) * s * .5; out.roll += Math.sin(t * 51) * s * .6; } }
    if (o.focus) out.focus = o.focus(t, pos);
    if (o.aperture !== undefined) out.aperture = o.aperture;
    return out;
  };
}
// orbit a (possibly moving) point: keys [t, dist, az, h, fov]
export function orbitCam(at, keys, o = {}) {
  return t => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const k = j => keys[Math.max(0, Math.min(keys.length - 1, j))];
    let u = keys.length < 2 ? 0 : cl((t - k(i)[0]) / ((k(i + 1)[0] - k(i)[0]) || 1)); u = u * u * (3 - 2 * u);
    const g = n => cr(k(i - 1)[n], k(i)[n], k(i + 1)[n], k(i + 2)[n], u);
    const F = typeof at === 'function' ? at(t) : at.clone();
    const d = g(1), az = g(2), h = g(3), fov = k(i)[4] !== undefined ? mix(k(i)[4], k(i + 1)[4] ?? k(i)[4], u) : (o.fov ?? 38);
    const pos = F.clone().add(V(Math.sin(az) * d, h, Math.cos(az) * d));
    const hh = o.hand ?? .006; pos.x += Math.sin(t * .9 + 1) * hh; pos.y += Math.sin(t * 1.3 + 2) * hh * .8;
    const out = { pos, tgt: F.clone().add(V(0, o.tgtY || 0, 0)), fov, roll: Math.sin(t * .6) * hh * .4 };
    if (o.shake) { const s = o.shake(t); if (s > 0) { pos.x += (Math.sin(t * 71) + Math.sin(t * 43)) * s * .5; pos.y += (Math.sin(t * 63 + 1) + Math.sin(t * 37)) * s * .5; out.roll += Math.sin(t * 51) * s * .6; } }
    return out;
  };
}
export const pulse = (t, a, d = .3) => { const x = t - a; return x < 0 ? 0 : Math.exp(-x / d); };
export const win = (t, a, b, e = .15) => ss(a, a + e, t) * (1 - ss(b - e, b, t));
export { ss, cl, mix };
