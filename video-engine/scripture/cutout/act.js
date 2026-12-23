// Moves cut-out figures between key poses: small wind-up, overshoot, settle. Faces switch behind a blink; lips follow the voice.
import { CAST, POSE } from './cast.js';
export const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), lerp = (a, b, k) => a + (b - a) * k;
export const spring = (u, f = 11, d = 8) => u < -.1 ? 0 : u < 0 ? -.07 * Math.sin(Math.PI * (u + .1) / .1) : 1 - Math.exp(-d * u) * Math.cos(f * u);
const mix = (a, b, k) => a == null ? b : b == null ? a : typeof a == 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : k > .4 ? b : a;
const pose = (who, k) => ({ ...(typeof k.pose == 'string' ? POSE[k.pose](CAST[who].B) : k.pose || {}), tilt: 0, lean: 0, hx: 0, hy: 0, dx: 0, dy: 0, ...k });
function blend(a, b, k) { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { if (q == 'face' || q == 'at' || q == 'pose') continue; const x = a[q], y = b[q];
  if (q == 'L' || q == 'R') { o[q] = {}; for (const r of new Set([...Object.keys(x || {}), ...Object.keys(y || {})])) o[q][r] = r == 'e' || r == 'h' ? mix(x[r], y[r], k) : r == 'rot' && x[r] != null && y[r] != null ? lerp(x[r], y[r], k) : k > .4 ? y[r] : x[r]; }
  else o[q] = mix(x, y, k); } return o; }
// keys: [{ at, pose, face, tilt, lean, hx, hy, dx, dy, paw, wag, ear, soft }]   talk: 0..1 now
export function act(who, keys, t, talk = 0, seed = 0) { if (!Array.isArray(keys)) keys = [{ at: 0, ...keys }];
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1].at - .1) i++;
  const b = pose(who, keys[i]), a = i ? pose(who, keys[i - 1]) : b, u = t - keys[i].at, k = i ? (keys[i].soft ? ease(u / keys[i].soft) : spring(u)) : 1, p = blend(a, b, k);
  const pop = i && !keys[i].soft ? Math.exp(-7 * Math.max(0, u)) * Math.sin(16 * Math.max(0, u)) : 0, wind = i && !keys[i].soft && u < 0 ? Math.sin(Math.PI * (u + .1) / .1) : 0;
  const br = Math.sin(t * 2.3 + seed); p.sy = 1 + .055 * pop * (keys[i].pop ?? 1) - .03 * wind + .006 * br; p.t = t + seed;
  p.tilt += .018 * Math.sin(t * 1.7 + seed) + talk * .022 * Math.sin(t * 13 + seed); p.lean += .008 * Math.sin(t * 1.3 + seed); p.hy += br * 1.5 - talk * 6;
  if (p.L) { p.L = { ...p.L, h: [p.L.h[0] + 2 * Math.sin(t * 2 + seed), p.L.h[1] + 2.5 * br] }; p.R = { ...p.R, h: [p.R.h[0] + 2 * Math.sin(t * 2.2 + seed + 1), p.R.h[1] + 2.5 * br - talk * 4] }; }
  const f = { ...((k > .4 ? b : a).face || {}) }, sw = i && b.face?.eyes != a.face?.eyes && u > -.03 && u < .05, bl = (t * .37 + seed * .31) % 1 < .035; if ((sw || bl) && f.eyes != 'happy') f.blink = 1;
  if (talk > .1) { f.mouth = 'talk'; f.open = talk; } p.face = f; return p; }
