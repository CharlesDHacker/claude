// Motion capture on paper actors (clips from tools/bvh2mo.py, bundled in mocap/clips.js as window.MOCAP).
// Actor field:  mo: [[t, clip, {from, to, speed, loop, mirror, blend, travel, turn}], ...]
//   t      shot-local start time; the entry plays until the next one starts (a crossfade of `blend` s, default .25)
//   from   seconds into the clip (default .05, skipping the calibration T-pose); `to` stops (holds) there
//   speed  playback rate (1 = real time); loop: wrap between from and to
//   mirror swap left and right (a left-handed punch, a run to the other side)
//   travel 0..1 scale of the clip's own ground travel (0 = run on the spot); turn 0..1 scale of its turning
// The actor is moved by the clip's real ground travel and turned by its real change of facing, from its own `p` and
// numeric `face` (radians, 0 = facing +z). Sets A.__mo = { P: joints (leg-length units, y up, facing +z), J } for paper2D.
const J = 21, SWAP = [0, 5, 6, 7, 8, 1, 2, 3, 4, 9, 10, 11, 12, 17, 18, 19, 20, 13, 14, 15, 16];
const clipOf = n => (window.MOCAP || {})[n];

function frameAt(c, ct, o) { const n = c.n, fps = c.fps, t0 = o.from ?? .05, t1 = Math.min(o.to ?? (n - 1) / fps, (n - 1) / fps);
  let u = ct; if (o.loop && t1 > t0) { u = t0 + (((u - t0) % (t1 - t0)) + (t1 - t0)) % (t1 - t0); } u = Math.max(0, Math.min(t1, u));
  const f = u * fps, a = Math.floor(f), b = Math.min(a + 1, n - 1), w = f - a, P = new Float32Array(J * 3), pa = c.pose[a], pb = c.pose[b];
  for (let k = 0; k < J * 3; k++) P[k] = pa[k] + (pb[k] - pa[k]) * w;
  const ra = c.root[a], rb = c.root[b], root = [ra[0] + (rb[0] - ra[0]) * w, ra[1] + (rb[1] - ra[1]) * w, ra[2] + (rb[2] - ra[2]) * w];
  if (o.mirror) { const Q = new Float32Array(J * 3); for (let j = 0; j < J; j++) { const s = SWAP[j]; Q[j * 3] = -P[s * 3]; Q[j * 3 + 1] = P[s * 3 + 1]; Q[j * 3 + 2] = P[s * 3 + 2]; } return { P: Q, root, u }; }
  return { P, root, u }; }

// ground travel (leg units, in the frame of the facing at `from`) and turn between two clip times
function delta(c, o, ca, cb) { const A = frameAt(c, ca, o), B = frameAt(c, cb, o), y0 = A.root[2], dx = B.root[0] - A.root[0], dz = B.root[1] - A.root[1];
  let lx = Math.cos(-y0) * dx + Math.sin(-y0) * dz, lz = -Math.sin(-y0) * dx + Math.cos(-y0) * dz, dy = B.root[2] - A.root[2]; if (o.mirror) { lx = -lx; dy = -dy; }
  return [lx * (o.travel ?? 1), lz * (o.travel ?? 1), dy * (o.turn ?? 1)]; }

export function moApply(A, L, lt, camPos) { if (!L || !L.length || !window.MOCAP) return;
  const S = (window.PAPER || {})[A.c] || {}, legM = (A.h || 1.7) * ((S.legH || 470) - 24) / 1000;
  let yaw = typeof A.face === 'number' ? A.face : camPos ? Math.atan2(camPos.x - A.p[0], camPos.z - A.p[2]) : 0, ox = 0, oz = 0, cur = null, prev = null;
  for (let i = 0; i < L.length; i++) { const [t, name, o0] = L[i], o = o0 || {}, c = clipOf(name); if (!c || lt < t) break;
    const tEnd = i + 1 < L.length && L[i + 1][0] <= lt ? L[i + 1][0] : lt, from = o.from ?? .05, ct = from + (tEnd - t) * (o.speed ?? 1);
    // a loop travels by whole cycles plus the part cycle; a clip held past its end stops travelling
    let d; if (o.loop && o.to != null && o.to > from) { const per = o.to - from, cyc = Math.floor((ct - from) / per), one = delta(c, o, from, o.to - 1e-3), part = delta(c, o, from, from + (ct - from) - cyc * per);
      d = [one[0] * cyc + part[0], one[1] * cyc + part[1], one[2] * cyc + part[2]]; } else d = delta(c, o, from, ct);
    ox += (Math.cos(yaw) * d[0] + Math.sin(yaw) * d[1]) * legM; oz += (-Math.sin(yaw) * d[0] + Math.cos(yaw) * d[1]) * legM;
    prev = cur; cur = { c, o, ct, t, i }; if (tEnd === lt) { yaw += d[2]; break; } yaw += d[2]; }
  if (!cur) return;
  let F = frameAt(cur.c, cur.ct, cur.o).P; const bl = cur.o.blend ?? .25, age = lt - cur.t;
  if (prev && age < bl) { const po = prev.o, pct = (po.from ?? .05) + (cur.t - prev.t) * (po.speed ?? 1) + age * (po.speed ?? 1), G = frameAt(prev.c, pct, po).P, w = age / bl, e = w * w * (3 - 2 * w);
    for (let k = 0; k < J * 3; k++) F[k] = G[k] + (F[k] - G[k]) * e; }
  A.p = [A.p[0] + ox, A.p[1], A.p[2] + oz]; A.face = yaw; A.__mo = { P: F, J };
}
