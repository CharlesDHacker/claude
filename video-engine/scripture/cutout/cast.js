// Our own cast, built on the cut-out painter. One standard lean build for everybody; `big` only for visibly big people.
import { INK, shape, flip, ell, join, strip, curve, card, line, brush, glow, hand, face, faceTop, strands, gloss } from './core.js';

export const STD = { neck: 34, sh: 68, belly: 79, top: 84, hip: 306, legX: 37, legW: 28, foot: 612, shY: 128 };
export const BIG = { neck: 48, sh: 128, belly: 166, top: 78, hip: 372, legX: 66, legW: 45, foot: 612, shY: 142 };

// ---- body pieces
export function legs(c, B, col, o = {}) {
  const sp = o.spread ?? 8, w = B.legW, y0 = B.hip - 34, yk = o.short || B.foot - 25, st = c.STANCE || [0, 0], ln = c.LEAN || 0;
  c.save(); if (ln) c.transform(1, 0, ln, 1, -ln * B.hip, 0);
  for (const s of [-1, 1]) {
    const x0 = s * B.legX, x1 = s * (B.legX + sp) + st[s > 0 ? 1 : 0], X = y => x0 + (x1 - x0) * (y - y0) / (B.foot - y0);
    // shoe: a flat wedge with the toe outwards
    const f = o.shoe || '#241a38', fy = B.foot, xa = X(fy);
    const shoe = shape(flip([[-w * .86, fy - 40, 1], [w * .86, fy - 40, 1], [w * 1.12, fy - 27, 1], [w * 1.86, fy - 15], [w * 2.12, fy, 1], [-w * 1.02, fy, 1]], s).map(p => [p[0] + xa, p[1], p[2]]));
    if (o.short) { const sk = strip([[X(yk - 20), yk - 20], [X(fy - 26), fy - 26]], () => 12.5); card(c, shape(sk.pts), o.skin, { band: 6, edge: .6 }); }
    card(c, shoe, f, { band: 5, edge: .5, detail: d => { if (o.sole) { d.fillStyle = o.sole; d.fillRect(-300, fy - 6, 600, 9); } line(d, flip([[w * 1.02, fy - 30], [w * .86, fy - 5]], s).map(p => [p[0] + xa, p[1]]), 3); } });
    const top = w * 1.12, bot = o.short ? w * 1.28 : w * (o.flare || .98);
    const leg = shape([[x0 - top, y0, 1], [x0 + top, y0, 1], [X(yk) + bot, yk + (s > 0 ? 3 : -1), 1], [X(yk) - bot, yk + (s > 0 ? -1 : 3), 1]]);
    card(c, leg, col, { band: 10, edge: .8, top: [B.hip - 20, B.hip + 90, .6], detail: d => {
      d.globalAlpha = .28; d.fillStyle = '#fff'; d.beginPath(); d.moveTo(x0 + top * .35, y0); d.lineTo(x0 + top * .7, y0); d.lineTo(X(yk) + bot * .62, yk); d.lineTo(X(yk) + bot * .34, yk); d.fill(); d.globalAlpha = 1; // pressed crease facet
      if (o.jean) { line(d, [[X(yk) - bot, yk - 11], [X(yk) + bot, yk - 10]], 2.6, INK, .6); line(d, [[x0 + s * top * .72, y0], [X(yk) + s * bot * .72, yk]], 2.2, INK, .45); }
      if (o.leg) o.leg(d, s, X, yk); } });
  }
  c.restore();
}
export const bean = B => [[-B.neck, B.top - 14, 1], [B.neck, B.top - 14, 1], [B.sh * .86, B.top + 17], [B.sh + 4, B.top + 52], [B.belly - 1, (B.top + B.hip) / 2 + 12], [B.belly, B.hip - 44], [B.belly * .74, B.hip - 7], [0, B.hip + 5], [-B.belly * .74, B.hip - 7], [-B.belly, B.hip - 44], [-B.belly + 1, (B.top + B.hip) / 2 + 12], [-B.sh - 4, B.top + 52], [-B.sh * .86, B.top + 17]];
export const box = (B, y = B.hip + 14, w = B.belly + 3) => [[-B.neck - 4, B.top - 14, 1], [B.neck + 4, B.top - 14, 1], [B.sh * .9, B.top + 14], [B.sh + 8, B.top + 40], [w - 3, (B.top + y) / 2], [w, y, 1], [4, y + 5, 1], [-w, y - 2, 1], [-w + 3, (B.top + y) / 2], [-B.sh - 8, B.top + 40], [-B.sh * .9, B.top + 14]];

// ---- sleeves. The cloth is its own card, wider than the arm, cut open at the end; the wrist comes out of the hole.
// a = {e:[x,y], h:[x,y], hand, rot}; k = kind
export function arm(c, B, s, a, k) {
  const S0 = [s * (B.sh + 3), B.shY - 2], E = a.e, H = a.h, skin = k.skin, r = k.r || 1;
  const dx = H[0] - E[0], dy = H[1] - E[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, ang = Math.atan2(ux, -uy);
  const f1 = [E[0] + ux * L * .5, E[1] + uy * L * .5];
  const bend = Math.acos(Math.max(-1, Math.min(1, ((E[0] - S0[0]) * ux + (E[1] - S0[1]) * uy) / Math.hypot(E[0] - S0[0], E[1] - S0[1]))));
  const doHand = () => hand(c, H[0], H[1], a.hand || 'fist', k.glove || skin, a.side ?? -s, a.rot ?? (Math.abs(ang) > 2 ? (ang > 0 ? ang - Math.PI : ang + Math.PI) : ang), (k.hk || 1));
  const down = uy; // hanging or raised
  if (k.type == 'short') { // bare arm out of a wide, square cut short sleeve
    const w = (k.aw || 21); const b = strip([S0, E, H], t => w * (1.06 - .22 * t));
    card(c, shape(b.pts), skin, { band: 9, edge: .8 }); if (bend > .7) line(c, [[E[0] - s * w * .9, E[1] - 4], [E[0] - s * w * .3, E[1] + 3]], 3);
    if (k.glove) { const g = strip([[E[0] + dx * .62, E[1] + dy * .62], H], () => (k.aw || 21) * 1.12); card(c, shape(g.pts), k.glove, { band: 6, edge: .5 }); }
    doHand(); if (k.len === 0) return; // bare arm, no sleeve
    const q = k.len || .62, M = [S0[0] + (E[0] - S0[0]) * q, S0[1] + (E[1] - S0[1]) * q], z = strip([[S0[0] - s * 3, S0[1] - 14], M], t => (k.w || 31) * (.84 + .36 * t));
    card(c, shape(z.pts), k.col, { band: 9, edge: .8, detail: d => { if (k.trim) { const n = z.L.length; line(d, [z.L[n - 5], z.R[n - 5]], 5, k.trim); } line(d, [z.L[z.L.length - 3], z.R[z.R.length - 3]], 2.4, INK, .5); } });
    return;
  }
  // long sleeves
  const w = k.w || 30, cuffAt = k.type == 'bell' ? .74 : k.type == 'hood' ? .78 : .72, C = [E[0] + ux * L * cuffAt, E[1] + uy * L * cuffAt];
  const wrist = strip([[C[0] - ux * 14, C[1] - uy * 14], H], () => 12.5);
  const hang = [-uy, ux], hs = hang[1] >= 0 ? 1 : -1, low = Math.abs(hang[1]); // side of the sleeve that faces the ground
  let wl, wr; // half widths: left / right of travel. right normal = (-uy, ux)
  if (k.type == 'bell') { const d = 46 + 46 * low, up = 25; const lo = t => w * .92 + d * Math.max(0, (t - .34) / .66) ** 1.25, hi = t => w * .92 + (up - w * .92 + (1 - low) * 26) * Math.max(0, (t - .3) / .7); wl = hs > 0 ? hi : lo; wr = hs > 0 ? lo : hi; }
  else if (k.type == 'hood') { const p = t => w * (.98 + .16 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + (t > .8 ? .1 * (1 - (t - .8) / .2) : 0)); wl = wr = p; }
  else { const p = t => w * (.95 + .1 * Math.sin(Math.PI * t) + .46 * Math.max(0, (t - .5) / .5) ** 1.2); wl = wr = p; } // open, straight cut
  // shoulder starts a little above the body line so its square corner shows
  const A = [S0[0] - s * 5, S0[1] - 16], sharp = bend > 2.15;
  let P, end, cloth;
  const capAt = (l, r2, c0) => { // dark hole + wrist
    const cx = (l[0] + r2[0]) / 2, cy = (l[1] + r2[1]) / 2, hw = Math.hypot(l[0] - r2[0], l[1] - r2[1]) / 2; return [cx, cy, hw, Math.atan2(l[1] - r2[1], l[0] - r2[0])]; };
  if (!sharp) { const z = strip([A, [(A[0] + E[0]) / 2 + s * 9, (A[1] + E[1]) / 2 - 3], E, f1, C], wl, wr); P = shape(z.pts); end = [z.L[z.L.length - 1], z.R[z.R.length - 1]]; cloth = z; }
  else { const u = strip([A, [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2], E], t => wl(t * .45) * (1 - .3 * Math.max(0, t - .7) / .3), t => wr(t * .45) * (1 - .3 * Math.max(0, t - .7) / .3));
    const v = strip([E, f1, C], t => wl(.45 + t * .55) * (.7 + .3 * Math.min(1, t / .25)), t => wr(.45 + t * .55) * (.7 + .3 * Math.min(1, t / .25)));
    u.pts.forEach(p => { if (p === u.L[u.L.length - 1] || p === u.R[u.R.length - 1]) p[2] = 0; }); P = join(shape(u.pts), shape(v.pts), ell(E[0], E[1], w * 1.03)); end = [v.L[v.L.length - 1], v.R[v.R.length - 1]]; cloth = v; }
  const [cx, cy, hw, ca] = capAt(...end);
  const cuffFront = down > -.2;
  const hole = ell(cx, cy, hw, k.type == 'hood' ? 9 : 13, ca);
  // back rim of the opening, wrist, hand, then the cloth over the wrist
  if (k.type != 'hood') { card(c, hole, k.lining || '#2a1c3c', { sh: .6, edge: .5, rim: .5 }); }
  card(c, shape(wrist.pts), k.under || skin, { band: 6, edge: .3, rim: .4 });
  if (cuffFront || k.type == 'hood') doHand();
  card(c, P, k.col, { band: 11, edge: 1, detail: d => {
    if (k.pat) k.pat(d);
    // folds: tapered ink wedges on the inside of the elbow, and drag lines from the shoulder
    const ix = -s, n = bend > .35 ? 1 : .6; const I = [E[0] + ix * w * .95, E[1] - 2];
    if (sharp) { const nx = -uy, ny = ux, q = ((A[0] - E[0]) * nx + (A[1] - E[1]) * ny) > 0 ? 1 : -1, j = [E[0] + nx * q * w * .9 + ux * w * .5, E[1] + ny * q * w * .9 + uy * w * .5];
      brush(d, [j, [E[0] + nx * q * w * .2 + ux * 4, E[1] + ny * q * w * .2 + uy * 4], [E[0] - nx * q * w * .35, E[1] - ny * q * w * .35]], 8, INK, .95, 1, 0);
      brush(d, [[j[0] + ux * 16, j[1] + uy * 16], [j[0] + ux * 24 - nx * q * 18, j[1] + uy * 24 - ny * q * 18]], 5, INK, .8, 1, 0); }
    else { brush(d, [[I[0], I[1] - 6], [E[0] + ix * w * .2, E[1] + 2], [E[0] - ix * w * .25, E[1] - 5]], 6.5 * n, INK, .9, 1, 0);
      brush(d, [[I[0] + ux * 18, I[1] + uy * 18 - 2], [E[0] + ix * w * .35 + ux * 16, E[1] + uy * 16 + 2]], 4.6 * n, INK, .75, 1, 0); }
    if (k.type == 'open' || k.type == 'bell') { const m = cloth.mid, j = m.length, L1 = cloth.L, R1 = cloth.R, q = 3; if (k.trim) { const n = k.trimB || 3; d.fillStyle = k.trim; d.beginPath(); for (let i = j - 1 - n; i < j; i++) d.lineTo(...L1[i]); for (let i = j - 1; i >= j - 1 - n; i--) d.lineTo(...R1[i]); d.closePath(); d.fill(); line(d, [L1[j - 1 - n], m[j - 1 - n], R1[j - 1 - n]], 3.4); } else line(d, [L1[j - 3], R1[j - 3]], 2.6, INK, .55);
      brush(d, [[m[j - 2][0] + (L1[j - 2][0] - m[j - 2][0]) * .3, m[j - 2][1] + (L1[j - 2][1] - m[j - 2][1]) * .3], [m[j - 9][0] + (L1[j - 9][0] - m[j - 9][0]) * .2, m[j - 9][1] + (L1[j - 9][1] - m[j - 9][1]) * .2]], 4.5, INK, .55, 1, 0); }
    if (k.type == 'hood') { const m = cloth.mid, j = m.length - 5; for (const v of [-.62, -.1, .5]) { const g = (q, z) => { const Q = z > 0 ? cloth.L[q] : cloth.R[q], a = Math.abs(z); return [m[q][0] + (Q[0] - m[q][0]) * a, m[q][1] + (Q[1] - m[q][1]) * a]; }; brush(d, [g(m.length - 1, v), g(j - 3, v * .7)], 5, INK, .7, 1, 0); } }
  } });
  if (k.type == 'open' || k.type == 'bell') { // near lip of the cuff: shows the cloth has an inside
    if (!cuffFront) { card(c, hole, k.lining || '#2a1c3c', { sh: .5, edge: 0, rim: 0, lw: 5 }); const wr2 = strip([[C[0], C[1]], H], () => 12.5); card(c, shape(wr2.pts), k.under || skin, { band: 6, edge: .3, rim: .3 }); }
  }
  if (k.type == 'hood') { const cf = strip([[C[0] - ux * 5, C[1] - uy * 5], [C[0] + ux * 13, C[1] + uy * 13]], () => w * .74); card(c, shape(cf.pts), k.cuff || k.col, { band: 6, edge: .6, rim: .6, detail: d => { for (let i = -2; i < 3; i++) { const nx = -uy, ny = ux; line(d, [[C[0] - ux * 5 + nx * i * 8, C[1] - uy * 5 + ny * i * 8], [C[0] + ux * 13 + nx * i * 8, C[1] + uy * 13 + ny * i * 8]], 2.2, INK, .5); } } }); }
  if (!cuffFront && k.type != 'hood') doHand();
}

export const HEAD = [[-101, -8], [-92, -56], [-54, -92], [2, -101], [58, -91], [95, -52], [103, -4], [91, 48], [52, 84], [0, 95], [-54, 84], [-92, 46]];
export function head(c, skin, F, f, o = {}) {
  globalThis.HEADS?.push(c.getTransform());
  card(c, shape(HEAD), skin, { lw: 7, edge: 1.15, band: 13, detail: o.under, over: d => { const T = (f.turn || 0) * 40; for (const s of [-1, 1]) glow(d, T + s * 63, 40, 27, `rgba(${F.blush || '244,92,92'},.62)`, .7); } });
  if (o.beard) o.beard(c); face(c, { ...f, skin }, F); if (o.over) o.over(c);
}

// ---------------------------------------------------------------- the cast
const J = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y1, 1]];
export const CAST = {
  // Nick: the normal guy. Red hoodie, jeans, white trainers.
  nick: { B: STD, skin: '#f6d3b0', F: { iris: '#5d86b8', brow: '#4a2a1a' },
    draw(c, p) { const { B, skin } = this, red = '#d8262f';
      card(c, shape([[-60, 60], [-82, 92], [-70, 126, 1], [70, 126, 1], [84, 92], [62, 60], [0, 48]]), '#a3182a', { edge: .9 }); // hood behind the head
      legs(c, B, '#2f5fae', { jean: 1, shoe: '#f1ede4', sole: '#d8262f' });
      const T = bean(B); 
      const body = () => { card(c, shape([[-B.belly * .94, B.hip - 30, 1], [B.belly * .94, B.hip - 30, 1], [B.belly * .84, B.hip + 13, 1], [0, B.hip + 20], [-B.belly * .84, B.hip + 11, 1]]), '#b01c2b', { edge: .8, detail: d => { for (let i = -6; i < 7; i++) line(d, [[i * 12, B.hip - 12], [i * 11.4, B.hip + 22]], 2.4, INK, .5); } });
        card(c, shape(T), red, { top: [80, 176, .6], detail: d => {
          const P = shape([[-40, 222, 1], [40, 222, 1], [58, 262, 1], [54, 292], [0, 298], [-54, 292], [-58, 262, 1]]); d.fillStyle = '#c21f2c'; d.fill(P); d.strokeStyle = INK; d.lineWidth = 3.6; d.lineJoin = 'miter'; d.stroke(P); line(d, [[-36, 228], [36, 228]], 1.8, INK, .5);
          brush(d, [[74, 200], [48, 208], [36, 204]], 5, INK, .6, 1, 0); brush(d, [[-78, 214], [-60, 218]], 5, INK, .6, 1, 0); } });
        // collar of the hood wraps the neck as two soft folds
        card(c, shape([[-62, 74], [-40, 92], [0, 122, 1], [-8, 142], [-46, 128], [-74, 100]]), red, { edge: .5, rim: .4 }); card(c, shape([[62, 74], [40, 92], [0, 122, 1], [10, 142], [48, 128], [76, 100]]), red, { edge: .3, rim: .8 });
        for (const s of [-1, 1]) { const x = s * 17; card(c, shape([[x - 3.6, 132, 1], [x + 3.6, 132, 1], [x + s * 4 + 3.6, 182 + s * 5, 1], [x + s * 4 - 3.6, 182 + s * 5, 1]]), '#fff4e2', { lw: 4, edge: .25, rim: .25, band: 2 }); } };
      const S = { type: 'hood', col: red, cuff: '#b01c2b', skin, w: 28 };
      this.arms(c, p, S, body); this.head(c, p); },
    hair(c, front) { const h = '#6b3a22';
      if (!front) return card(c, shape([[-106, 6], [-108, -52], [-66, -104], [0, -114], [68, -102], [108, -50], [107, 8]]), '#4a2616', {});
      card(c, shape([[-108, 14, 1], [-112, -34], [-98, -76], [-104, -100, 1], [-70, -104], [-58, -134, 1], [-22, -126], [10, -148, 1], [32, -130], [74, -132, 1], [78, -108], [108, -92, 1], [106, -50], [112, 6, 1], [92, -16], [88, -48, 1], [66, -28, 1], [52, -56, 1], [20, -30, 1], [2, -58, 1], [-28, -32, 1], [-44, -58, 1], [-70, -30, 1], [-82, -46, 1], [-90, -8]]), h, { lw: 7, detail: d => { strands(d, [18, -138], [[-96, -26], [-66, -40], [-28, -40], [6, -62], [38, -40], [70, -42], [100, -20]]); gloss(d, [[-74, -84], [-40, -104], [0, -112]], 10, '#e8a56e', .8); gloss(d, [[20, -112], [40, -108]], 8, '#e8a56e', .8); } }); } },

  // Mara: courier pilot. Long teal hair, mustard jacket with wide open cuffs, dark turtleneck.
  mara: { B: STD, skin: '#ffdcc4', F: { iris: '#c07a16', brow: '#0f4d55', browW: 7 },
    draw(c, p) { const { B, skin } = this, y = '#eda520';
      this.hair(c, 0); legs(c, B, '#3a3560', { shoe: '#7a3b22', sole: '#2a1626', leg: (d, s, X, k) => { d.fillStyle = '#7a3b22'; d.fillRect(X(k) - 60, k - 58, 120, 80); line(d, [[X(k) - 50, k - 58], [X(k) + 50, k - 56]], 4); line(d, [[X(k) - 50, k - 34], [X(k) + 50, k - 32]], 2.4, INK, .6); } });
      const body = () => {
        card(c, shape(bean(B)), '#2b2745', { top: [84, 170, .5], detail: d => { for (let i = 0; i < 9; i++) line(d, [[-70, 190 + i * 13], [0, 195 + i * 13], [70, 190 + i * 13]], 2, '#8d84c4', .25); } });
        card(c, shape([[-37, 64, 1], [37, 64, 1], [42, 104], [0, 116], [-42, 104]]), '#38325a', { edge: .5, rim: .5, top: [70, 112, .7], detail: d => line(d, [[-42, 92], [0, 103], [42, 92]], 3, INK, .7) });
        // cropped jacket: two loose fronts that do not follow the body
        for (const s of [-1, 1]) card(c, shape(flip([[34, 88, 1], [62, 96], [84, 128], [93, 200], [97, 262, 1], [44, 274, 1], [38, 200], [24, 140, 1]], s)), y, { top: [90, 170, .4], detail: d => { d.fillStyle = '#5c2c1e'; d.fillRect(-120, 246, 240, 40); line(d, flip([[30, 249], [100, 239]], s), 4); for (let i = 0; i < 6; i++) line(d, flip([[46 + i * 10, 250 - i], [47 + i * 10, 276]], s), 2, INK, .5); brush(d, flip([[90, 186], [68, 196], [58, 192]], s), 5, INK, .7, 1, 0); const k = flip([[60, 186, 1], [82, 180, 1], [84, 206, 1], [62, 212, 1]], s); if (s > 0) { d.fillStyle = '#d2434f'; d.fill(shape(k)); d.strokeStyle = INK; d.lineWidth = 3; d.stroke(shape(k)); } } });
        for (const s of [-1, 1]) card(c, shape(flip([[30, 78], [58, 82], [76, 108], [62, 128], [44, 136], [26, 156, 1], [22, 124]], s)), '#f7ead0', { edge: .5, rim: .5, detail: d => { for (let i = 0; i < 7; i++) line(d, flip([[34 + (i * 23) % 30, 90 + i * 8], [40 + (i * 23) % 30, 94 + i * 8]], s), 2.4, '#a98a5e', .8); } }); };
      this.arms(c, p, { type: 'open', col: y, lining: '#7a3b22', trim: '#5c2c1e', skin, w: 28, under: '#2b2745' }, body); this.head(c, p); },
    hair(c, front) { const h = '#17a39a';
      if (!front) { card(c, shape([[-104, -40], [-118, 40], [-116, 130], [-124, 214, 1], [-96, 236, 1], [-84, 214, 1], [-66, 244, 1], [-50, 200], [0, 170], [52, 200], [66, 250, 1], [86, 218, 1], [100, 240, 1], [126, 206, 1], [116, 120], [120, 30], [104, -44], [0, -106]]), '#0e7378', { detail: d => { strands(d, [0, -120], [[-110, 220], [-80, 230], [-58, 236], [60, 240], [84, 226], [110, 220]], INK, .5, .3); } }); return; }
      card(c, shape([[-112, 74, 1], [-117, 0], [-108, -58], [-62, -112], [0, -124], [64, -112], [110, -58], [118, 0], [113, 78, 1], [98, 60, 1], [92, -8], [72, -36, 1], [38, -22, 1], [10, -52, 1], [-20, -20, 1], [-52, -44, 1], [-80, -10, 1], [-94, -14], [-98, 58, 1]]), h, { lw: 7, detail: d => { strands(d, [6, -124], [[-106, 50], [-86, -14], [-54, -48], [-20, -30], [8, -58], [38, -34], [72, -42], [106, 50]]); gloss(d, [[-84, -62], [-44, -88], [4, -96]], 11, '#c8fff0', .75); gloss(d, [[26, -95], [52, -88]], 8, '#c8fff0', .75); } });
      card(c, shape([[52, -98, 1], [84, -112, 1], [92, -84, 1], [62, -72, 1]]), '#ff7a3c', { lw: 5, edge: .4, rim: .5 }); } },

  // Voss: night detective. Long green coat hanging open, shirt and tie, grey side part, moustache.
  voss: { B: STD, skin: '#e9b98f', F: { iris: '#3f7d58', brow: '#3b3a48', browW: 11 },
    draw(c, p) { const { B, skin } = this, g = '#2e6b57';
      card(c, shape([[-84, 150, 1], [84, 150, 1], [112, 516, 1], [60, 522, 1], [0, 508], [-62, 522, 1], [-114, 514, 1]]), '#173a35', { edge: .9 }); // inside of the coat back
      legs(c, B, '#3a2f4a', { shoe: '#5a3322', sole: '#1c1222' });
      const body = () => {
        card(c, shape(box(B, B.hip + 2, 72)), '#f4efe6', { top: [84, 160, .55], detail: d => { d.fillStyle = '#5a3322'; d.fillRect(-90, B.hip - 18, 180, 30); line(d, [[-90, B.hip - 18], [90, B.hip - 18]], 3.4); d.fillStyle = '#e8b53a'; d.fillRect(-11, B.hip - 17, 22, 18); d.strokeStyle = INK; d.lineWidth = 3; d.strokeRect(-11, B.hip - 17, 22, 18); } });
        card(c, shape([[-10, 98, 1], [10, 98, 1], [15, 122, 1], [17, 226, 1], [0, 250, 1], [-16, 226, 1], [-13, 122, 1]]), '#c2352e', { edge: .4, rim: .4, band: 5, detail: d => { line(d, [[-16, 120], [16, 122]], 3); for (let i = 0; i < 4; i++) line(d, [[-18, 150 + i * 26], [18, 134 + i * 26]], 5, '#f0c25a', .9); } });
        for (const s of [-1, 1]) { // coat front: one long loose panel, wider at the hem than the body
          card(c, shape(flip([[26, 84, 1], [62, 92], [84, 118], [92, 230], [104, 380], [118, 506, 1], [66, 518, 1], [58, 380], [48, 250], [30, 150, 1]], s)), g, { top: [84, 190, .5], detail: d => { brush(d, flip([[96, 262], [70, 274], [60, 268]], s), 5, INK, .6, 1, 0); const k = shape(flip([[58, 310, 1], [96, 300, 1], [102, 330, 1], [62, 342, 1]], s)); d.fillStyle = '#26584a'; d.fill(k); d.strokeStyle = INK; d.lineWidth = 3.4; d.stroke(k); brush(d, flip([[84, 514], [80, 430], [78, 380]], s), 6, INK, .6, 1, 0); line(d, flip([[62, 508], [120, 496]], s), 2.4, INK, .5); } });
          card(c, shape(flip([[24, 72, 1], [52, 78, 1], [82, 122, 1], [58, 134, 1], [70, 152, 1], [36, 208, 1], [22, 130]], s)), '#3b8169', { edge: .55, rim: .55, band: 7 }); } };
      this.arms(c, p, { type: 'open', col: g, lining: '#173a35', trim: '#3b8169', trimB: 5, skin, w: 29, under: '#f4efe6' }, body); this.head(c, p); },
    beard(c) { card(c, shape([[-40, 52], [-22, 34], [0, 40, 1], [24, 33], [42, 50], [48, 60, 1], [22, 56], [0, 52], [-22, 57], [-47, 62, 1]]), '#6d6c80', { lw: 5, edge: .35, rim: 0, band: 4 }); },
    hair(c, front) { const h = '#6d6c80'; if (!front) return card(c, shape([[-108, 20], [-108, -50], [0, -112], [108, -50], [108, 22]]), '#45445a', {});
      card(c, shape([[-108, 30, 1], [-115, -30], [-96, -84], [-52, -120], [14, -132], [78, -116], [112, -70], [115, -18], [109, 28, 1], [96, 10, 1], [92, -34], [70, -62], [20, -50], [-34, -60, 1], [-70, -24, 1], [-84, -30, 1], [-92, 8, 1]]), h, { lw: 7, detail: d => { strands(d, [-36, -122], [[-98, 0], [-78, -36], [-40, -60], [20, -54], [70, -66], [100, -20]], INK, .5, .34); gloss(d, [[-10, -100], [36, -108], [74, -90]], 11, '#dfe2f2', .75); } }); } },

  // Oro: temple elder. Plum robe with big hanging sleeves, sash, long white beard.
  oro: { B: STD, skin: '#d99f72', F: { iris: '#6b3a1c', brow: '#f4f1ea', browW: 13 },
    draw(c, p) { const { B, skin } = this, r = '#7b3aa6';
      legs(c, B, '#4a2a6a', { shoe: '#c98a4a', sole: '#5a3322' });
      const body = () => {
        card(c, shape([[-38, 70, 1], [38, 70, 1], [66, 102], [80, 150], [86, 300], [100, 450], [112, 560, 1], [60, 568], [4, 562, 1], [-58, 570], [-114, 556, 1], [-101, 450], [-87, 300], [-80, 150], [-66, 102]]), r, { top: [84, 190, .6], detail: d => {
          d.fillStyle = '#e9b23e'; d.fill(shape([[-140, 530, 1], [0, 540], [140, 530, 1], [140, 600, 1], [-140, 600, 1]])); line(d, [[-130, 530], [0, 540], [130, 530]], 4);
          d.fillStyle = '#f0e6d2'; d.fill(shape([[-34, 70, 1], [0, 160, 1], [36, 70, 1]])); const l = [[44, 74, 1], [4, 178], [-30, 270, 1], [-52, 270, 1], [-14, 168], [18, 80, 1]]; d.fillStyle = '#e9b23e'; const q = shape(l); d.fill(q); d.strokeStyle = INK; d.lineWidth = 4; d.stroke(q); line(d, [[-36, 74], [2, 162]], 4);
          brush(d, [[-30, 556], [-26, 440], [-34, 350]], 6, INK, .65, 1, 0); brush(d, [[42, 556], [40, 460], [32, 370]], 6, INK, .65, 1, 0); brush(d, [[84, 545], [76, 480]], 5, INK, .6, 1, 0); } });
        card(c, shape([[-87, 268, 1], [87, 264, 1], [91, 308, 1], [0, 318], [-91, 312, 1]]), '#26406e', { edge: .6, rim: .5, detail: d => { line(d, [[-90, 282], [0, 290], [90, 278]], 2.4, '#8fb4e8', .6); line(d, [[-90, 298], [0, 305], [90, 294]], 2.4, '#8fb4e8', .6); } });
        card(c, shape([[14, 300, 1], [38, 298, 1], [50, 400, 1], [38, 392, 1], [26, 404, 1]]), '#26406e', { edge: .5, rim: .5, band: 5 }); card(c, shape([[8, 278], [40, 272], [46, 306], [14, 312]]), '#355a98', { edge: .4, rim: .5, band: 5 }); };
      this.arms(c, p, { type: 'bell', col: r, lining: '#3a1658', trim: '#e9b23e', skin, w: 29 }, body); this.head(c, p); },
    beard(c) { card(c, shape([[-94, 14, 1], [-78, 40], [-44, 40], [-22, 32], [0, 40, 1], [22, 32], [46, 40], [80, 40], [95, 12, 1], [98, 60], [74, 104], [52, 128, 1], [38, 122, 1], [26, 158, 1], [6, 142, 1], [-8, 176, 1], [-26, 140, 1], [-42, 146, 1], [-56, 112, 1], [-78, 100], [-97, 60]]), '#f4f1ea', { edge: .7, rim: 0, detail: d => { strands(d, [0, 34], [[-84, 70], [-54, 104], [-26, 134], [-8, 164], [22, 144], [48, 116], [82, 70]], '#6a5a86', .6, .1); } }); },
    hair(c, front) { if (!front) return; for (const s of [-1, 1]) card(c, shape(flip([[90, -44, 1], [112, -36], [124, -6, 1], [110, 4], [118, 30, 1], [94, 26, 1]], s)), '#f4f1ea', { lw: 6, edge: .6, rim: .6 }); gloss(c, [[-34, -74], [0, -84], [30, -80]], 11, '#ffe9cf', .7); } },

  // Bram: the blacksmith. Really is a big man, so he gets the big build.
  bram: { B: BIG, skin: '#efb48c', F: { iris: '#4a7a9a', brow: '#b8481a', browW: 14 }, big: 1,
    draw(c, p) { const { B, skin } = this;
      legs(c, B, '#4b4a63', { shoe: '#3a2430', sole: '#1c1222', spread: 6 });
      const body = () => {
        card(c, shape(bean(B)), '#e9dfc8', { band: 16, top: [84, 200, .55], detail: d => { for (const s of [-1, 1]) brush(d, flip([[150, 190], [118, 204], [104, 198]], s), 6, INK, .6, 1, 0); } });
        for (const s of [-1, 1]) card(c, shape(flip([[56, 88, 1], [80, 98, 1], [74, 176, 1], [50, 176, 1]], s)), '#5c3320', { edge: .4, rim: .4, band: 5 });
        card(c, shape([[-82, 166, 1], [82, 166, 1], [100, 214, 1], [146, 262], [150, 350], [140, 452, 1], [0, 462], [-140, 450, 1], [-150, 350], [-146, 262], [-100, 214, 1]]), '#8a4a26', { band: 14, detail: d => { line(d, [[-76, 176], [76, 176]], 2.2, '#f0c08a', .7); const P = shape([[-62, 300, 1], [62, 300, 1], [58, 372, 1], [0, 380], [-58, 372, 1]]); d.fillStyle = '#74391c'; d.fill(P); d.strokeStyle = INK; d.lineWidth = 4; d.stroke(P); line(d, [[0, 300], [0, 380]], 3); brush(d, [[-120, 448], [-112, 400]], 6, INK, .6, 1, 0); brush(d, [[100, 450], [104, 396]], 6, INK, .6, 1, 0); for (const s of [-1, 1]) { d.fillStyle = '#e8b53a'; const q = ell(s * 64, 184, 8); d.fill(q); d.strokeStyle = INK; d.lineWidth = 3; d.stroke(q); } } }); };
      this.arms(c, p, { type: 'short', col: '#e9dfc8', skin, w: 45, aw: 34, hk: 1.32, len: .6 }, body); c.save(); c.translate(0, -6); c.scale(1.04, 1.04); this.head(c, p); c.restore(); },
    beard(c) { card(c, shape([[-101, -14, 1], [-88, 16], [-62, 34], [-26, 28], [0, 38, 1], [28, 28], [64, 34], [90, 14], [102, -14, 1], [108, 44], [84, 96], [56, 112, 1], [36, 108, 1], [16, 134, 1], [-4, 114, 1], [-26, 130, 1], [-42, 108, 1], [-64, 112, 1], [-86, 92], [-108, 44]]), '#d9602a', { edge: .8, rim: 0, detail: d => { strands(d, [0, 24], [[-92, 50], [-64, 96], [-28, 118], [12, 122], [54, 100], [92, 50]], INK, .5, .1); gloss(d, [[52, 58], [74, 46]], 8, '#ffc48a', .7); } }); },
    hair(c, front) { if (!front) return; card(c, shape([[-106, -6, 1], [-111, -40], [-88, -88], [-44, -110], [2, -114], [48, -110], [92, -86], [112, -38], [107, -4, 1], [60, -40], [0, -48], [-60, -40]]), '#c8353a', { lw: 7, detail: d => { for (let i = 0; i < 14; i++) { d.fillStyle = '#ffe9cf'; d.fill(ell(-92 + (i % 5) * 44 + (i / 5 | 0) * 20, -94 + (i / 5 | 0) * 21 + Math.abs(i % 5 - 2) * 6, 5)); } line(d, [[-106, -20], [-58, -54], [0, -62], [58, -54], [108, -18]], 3, INK, .6); } }); card(c, shape([[96, -44, 1], [132, -66, 1], [128, -38, 1], [142, -20, 1], [102, -22, 1]]), '#c8353a', { lw: 6, edge: .5, rim: .5 }); } },

  // Pip: skater. Tee with big square short sleeves, shorts, bare stick legs, cap backwards.
  pip: { B: { ...STD, foot: 590 }, skin: '#a8683f', F: { iris: '#2a160e', brow: '#1c1018' },
    draw(c, p) { const { B, skin } = this;
      legs(c, B, '#e2792b', { short: 452, skin, shoe: '#2fb4c8', sole: '#fff', spread: 12, leg: (d, s, X, k) => { line(d, [[X(k) - 50, k - 9], [X(k) + 50, k - 8]], 2.4, INK, .5); line(d, [[X(k) + s * 24, 290], [X(k) + s * 27, k]], 7, '#fff', .9); } });
      const body = () => { card(c, shape(box(B, B.hip + 24, 86)), '#f5f0e4', { top: [84, 176, .55], detail: d => { d.fillStyle = '#23a26b'; d.fillRect(-120, 196, 240, 26); d.fillStyle = '#e8453c'; d.fillRect(-120, 222, 240, 13); line(d, [[-100, 196], [100, 196]], 3); line(d, [[-100, 235], [100, 235]], 3); line(d, [[-100, B.hip + 12], [100, B.hip + 15]], 2.4, INK, .5); brush(d, [[84, 268], [56, 278]], 5, INK, .6, 1, 0); brush(d, [[-86, 282], [-52, 290]], 5, INK, .6, 1, 0); } });
        card(c, shape([[-38, 76, 1], [-26, 96], [0, 106], [26, 96], [38, 76, 1], [46, 84, 1], [30, 110], [0, 122], [-30, 110], [-46, 84, 1]]), '#23a26b', { lw: 4, edge: .3, rim: .3, band: 3 }); };
      this.arms(c, p, { type: 'short', col: '#f5f0e4', trim: '#23a26b', skin, w: 35, aw: 18.5, len: .8 }, body); this.head(c, p); },
    hair(c, front) { if (!front) return card(c, shape([[-107, 30, 1], [-113, -20], [-92, -70], [92, -70], [113, -20], [107, 32, 1], [90, 52], [-90, 52]]), '#1c1018', {});
      card(c, shape([[-104, 34, 1], [-113, -10], [-106, -50], [106, -50], [114, -10], [105, 34, 1], [94, 8, 1], [84, -22, 1], [58, -4, 1], [40, -26, 1], [14, -6, 1], [-8, -28, 1], [-36, -4, 1], [-58, -26, 1], [-80, -2, 1], [-94, 8, 1]]), '#2a1620', { lw: 6, detail: d => strands(d, [0, -90], [[-96, 10], [-58, -30], [-8, -34], [40, -32], [94, 10]], '#8a5a4a', .7) });
      card(c, shape([[-113, -34, 1], [-108, -74], [-64, -118], [0, -130], [66, -118], [109, -74], [114, -34, 1], [58, -48], [0, -52], [-58, -48]]), '#2fb4c8', { lw: 7, detail: d => { strands(d, [0, -130], [[-62, -46], [0, -50], [62, -46]], INK, .6, .1); line(d, [[-112, -46], [-58, -61], [0, -65], [58, -61], [112, -46]], 3, INK, .7); const q = shape([[-24, -52], [-20, -78], [0, -88], [20, -78], [24, -52]]); d.fillStyle = '#2a1620'; d.fill(q); d.strokeStyle = INK; d.lineWidth = 3.4; d.stroke(q); gloss(d, [[-80, -80], [-52, -102], [-24, -112]], 10, '#d8fbff', .8); } }); } },
};
export function setup(C) { const k = C.key;
  C.arms = function (c, p, S, body) { const b = this.big, A = [p.L, p.R]; [-1, 1].forEach((s, i) => { if (A[i].back || (S.type == 'short' && !A[i].front)) arm(c, this.B, s, A[i], S); }); body(); [-1, 1].forEach((s, i) => { if (!A[i].back && !A[i].top && !(S.type == 'short' && !A[i].front)) arm(c, this.B, s, A[i], S); }); this._late = () => [-1, 1].forEach((s, i) => { if (A[i].top) arm(c, this.B, s, A[i], S); }); };
  C.head = function (c, p) { c.save(); c.translate(0, 88); c.rotate((p.tilt || 0)); c.translate(p.hx || 0, -88 + (p.hy || 0)); if (!C.ownBack) { c.save(); c.rotate(-(p.sw || 0)); this.hair(c, 0); c.restore(); } head(c, this.skin, this.F, p.face || {}, { beard: this.beard && (d => { d.save(); d.translate((p.face?.turn || 0) * (k == 'voss' ? 40 : 8), 0); this.beard(d); d.restore(); }) }); this.hair(c, 1); faceTop(c, p.face || {}, this.F, this.skin); c.restore(); this._late(); }; }
CAST.mara.ownBack = 1; for (const k in CAST) { CAST[k].key = k; setup(CAST[k]); }

// ---- poses (screen left arm = L, right arm = R)
export const POSE = {
  hang: B => ({ L: { e: [-B.sh - 31, 216], h: [-B.sh - 22, 322] }, R: { e: [B.sh + 31, 216], h: [B.sh + 22, 322] } }),
  big: B => ({ L: { e: [-B.belly - 40, 262], h: [-B.belly - 8, 366], front: 1 }, R: { e: [B.belly + 40, 262], h: [B.belly + 8, 366], front: 1 } }),
  pocket: B => ({ L: { e: [-B.sh - 48, 212], h: [-B.sh - 24, 316] }, R: { e: [B.sh + 62, 214], h: [38, 252], rot: -1.2, side: -1 } }),
  hips: B => ({ L: { e: [-B.sh - 72, 210], h: [-B.belly + 6, 284], side: 1 }, R: { e: [B.sh + 72, 210], h: [B.belly - 8, 284], side: -1 } }),
  point: B => ({ L: { e: [-B.sh - 80, 206], h: [-B.belly + 8, 282], side: 1 }, R: { e: [B.sh + 74, 196], h: [B.sh + 64, 60], hand: 'point', rot: .12, side: 1 } }),
  wave: B => ({ L: { e: [-B.sh - 30, 214], h: [-B.sh - 24, 316] }, R: { e: [B.sh + 72, 184], h: [B.sh + 84, 52], hand: 'open', rot: .18, side: 1 } }),
  shrug: B => ({ L: { e: [-B.sh - 52, 236], h: [-B.sh - 104, 168], hand: 'open', rot: -.7, side: -1 }, R: { e: [B.sh + 52, 236], h: [B.sh + 104, 168], hand: 'open', rot: .7, side: 1 } }),
  cheer: B => ({ L: { e: [-B.sh - 66, 92], h: [-B.sh - 52, -40], side: -1, rot: -.1 }, R: { e: [B.sh + 66, 92], h: [B.sh + 52, -40], side: 1, rot: .1 } }),
  clasp: B => ({ L: { e: [-B.sh - 56, 236], h: [-22, 252], rot: 1.3, side: 1 }, R: { e: [B.sh + 56, 236], h: [20, 246], rot: -1.3, side: -1 } }),
  think: B => ({ L: { e: [-B.sh - 60, 230], h: [2, 262], rot: 1.3, side: 1 }, R: { e: [B.sh + 58, 226], h: [40, 112], rot: -.4, side: 1, top: 1 } }),
};
export function draw(c, who, pose, o = {}) { const C = CAST[who], p = { ...(typeof pose == 'string' ? POSE[pose](C.B) : pose), ...o }; c.save(); const l = c.LEAN = p.lean || 0; c.STANCE = p.stance; if (l) c.transform(1, 0, -l, 1, l * C.B.hip, 0); C.draw(c, p); c.restore(); }
