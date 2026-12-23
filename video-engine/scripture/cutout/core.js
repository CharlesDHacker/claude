// Cut-out character painter (2D canvas). Every body part is a thick paper card:
// a dark card edge on the lower left, a bright edge on the upper right, a bold ink line,
// a hard shadow band plus a soft airbrush on the face. Units: head is about 205 wide, head centre = (0,0).
export const INK = '#120c22';
const EDGE = [-9, 6], RIM = [4, -3.4];

// closed shape. point = [x, y] (round) or [x, y, 1] (scissor corner)
export function shape(pts, open) {
  const n = pts.length, p = new Path2D();
  if (!open) { let a = 0; for (let i = 0; i < n; i++) { const q = pts[(i + 1) % n]; a += pts[i][0] * q[1] - q[0] * pts[i][1]; } if (a < 0) pts = pts.slice().reverse(); }
  const g = i => open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n];
  const t = i => { if (g(i)[2]) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (open ? n - 1 : n); i++) { const a = g(i), b = g(i + 1), u = t(i), v = t(i + 1); p.bezierCurveTo(a[0] + u[0], a[1] + u[1], b[0] - v[0], b[1] - v[1], b[0], b[1]); }
  if (!open) p.closePath();
  return p;
}
export const flip = (pts, s) => s > 0 ? pts : pts.map(p => [-p[0], p[1], p[2]]);
export const ell = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, 7); return p; };
export const join = (...ps) => { const p = new Path2D(); ps.forEach(q => p.addPath(q)); return p; };

export function curve(sp, n = 26) { // smooth line through points
  const o = [], m = sp.length - 1, g = i => sp[Math.max(0, Math.min(m, i))];
  for (let k = 0; k <= n; k++) {
    const f = k / n * m, i = Math.min(m - 1, Math.floor(f)), t = f - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = j =>
      .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    o.push([h(0), h(1)]);
  }
  return o;
}
// cloth or limb strip along a line; wl / wr = half width on each side as a function of 0..1
export function strip(sp, wl, wr = wl, cut = 1) {
  const c = curve(sp), n = c.length - 1, L = [], R = [];
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, t = i / n, e = i == 0 || i == n ? cut : 0;
    L.push([p[0] + nx * wl(t), p[1] + ny * wl(t), e]); R.push([p[0] - nx * wr(t), p[1] - ny * wr(t), e]); });
  return { pts: [...L, ...R.slice().reverse()], L, R, mid: c };
}

let TMP, GR; function grain(c) { if (!GR) { const g = document.createElement('canvas'); g.width = g.height = 256; const x = g.getContext('2d'), d = x.createImageData(256, 256); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s / 2147483647 * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } x.putImageData(d, 0, 0); GR = g; } return c.createPattern(GR, 'repeat'); }

// the card. o: lw line, edge/rim sizes, sh shadow strength, band width, top (head shadow depth), detail(c)
export function card(c, path, col, o = {}) {
  const lw = o.lw ?? 6, e = o.edge ?? 1, r = o.rim ?? 1, L = c.light || {}, rimc = o.rimc || L.rim || '#fff3dc', sh = (o.sh ?? 1) * (L.sh ?? 1), X = c.FL || 1;
  c.lineJoin = 'miter'; c.miterLimit = 3; c.lineCap = 'round';
  if (r) { c.save(); c.translate(RIM[0] * r * X, RIM[1] * r); c.fillStyle = c.strokeStyle = rimc; c.lineWidth = lw; c.fill(path); c.stroke(path); c.restore(); }
  c.fillStyle = c.strokeStyle = o.ink || INK; c.lineWidth = lw;
  if (e) for (let k = 6; k > 0; k--) { c.save(); c.translate(EDGE[0] * e * X * k / 6, EDGE[1] * e * k / 6); c.fill(path); c.stroke(path); c.restore(); }
  c.stroke(path);
  c.save(); c.clip(path);
  const B = [-3000, -3000, 6000, 6000];
  c.fillStyle = col; c.fillRect(...B);
  if (o.detail) { c.save(); o.detail(c); c.restore(); }
  const inv = (dx, dy, fill, blur, op) => { // everything outside the shifted card, as a tint
    const m = c.getTransform(), W = c.canvas.width, H = c.canvas.height; if (!TMP) TMP = document.createElement('canvas').getContext('2d');
    if (TMP.canvas.width != W || TMP.canvas.height != H) { TMP.canvas.width = W; TMP.canvas.height = H; }
    const t = TMP; t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'copy'; t.fillStyle = fill; t.fillRect(0, 0, W, H);
    t.setTransform(m); t.translate(dx * X, dy); t.globalCompositeOperation = 'destination-out'; t.fillStyle = '#000'; t.fill(path);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = op; if (blur) c.filter = `blur(${blur * Math.hypot(m.a, m.b)}px)`; c.drawImage(t.canvas, 0, 0); c.restore(); };
  const b = o.band ?? 11;
  if (sh) {
    inv(b, -b * .55, `rgba(${L.dark || '74,48,118'},${.5 * sh})`, .4, 'multiply');         // hard shadow band
    inv(b * 2.6, -b * 1.5, `rgba(${L.dark || '74,48,118'},${.42 * sh})`, b * 1.1, 'multiply'); // airbrush
    inv(-b * .9, b * .6, `rgba(${L.lite || '255,236,196'},${.34 * sh})`, b * .55, 'screen');   // light side
  }
  if (o.top) { const [y0, y1, a] = o.top, g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(30,14,66,${a ?? .55})`); g.addColorStop(1, 'rgba(30,14,66,0)'); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(...B); c.globalCompositeOperation = 'source-over'; }
  if (o.over) { c.save(); o.over(c); c.restore(); }
  c.globalCompositeOperation = 'overlay'; c.fillStyle = grain(c); c.fillRect(-900, -900, 1800, 1800);
  c.restore();
}
export function line(c, pts, w = 3, col = INK, a = 1) { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(shape(pts, 1)); c.restore(); }
// brush stroke: fat in the middle, thin ends
export function brush(c, pts, w, col = INK, a = 1, t0 = 0, t1 = 0) { const s = strip(pts, t => w / 2 * Math.max(t < .5 ? t0 : t1, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .6)); c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(shape(s.pts.map(p => [p[0], p[1]]))); c.restore(); }
export function glow(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

// ---------------------------------------------------------------- hands (a round card with creases)
export function hand(c, x, y, kind, skin, s, rot = 0, k = 1) {
  c.save(); c.translate(x, y);
  const R = pts => pts.map(p => { const a = Math.cos(rot), b = Math.sin(rot), X = p[0] * s * k, Y = p[1] * k; return [X * a - Y * b, X * b + Y * a, p[2]]; });
  const o = { lw: 5, edge: .55, rim: .6, band: 7 };
  if (kind == 'fist') { card(c, shape(R([[-27, -20], [-4, -30], [22, -24], [32, -2], [27, 20], [6, 31], [-20, 26], [-31, 6]])), skin, o);
    line(c, R([[-26, -2], [-12, -9], [-1, -3], [-4, 8], [-17, 10]]), 3.2); line(c, R([[8, 27], [9, 18]]), 2.6); line(c, R([[20, 21], [19, 12]]), 2.6); line(c, R([[-4, 28], [-3, 20]]), 2.6); }
  if (kind == 'point') { card(c, join(shape(R([[-27, -10], [-27, -60], [-17, -72], [-6, -64], [-3, -14]])), shape(R([[-27, -16], [-4, -26], [22, -21], [31, 0], [25, 21], [4, 30], [-20, 25], [-31, 6]]))), skin, o);
    line(c, R([[-26, 2], [-9, -8], [5, -3], [2, 9], [-14, 13]]), 3.2); line(c, R([[-4, -24], [-3, -8]]), 2.8); line(c, R([[9, -23], [10, -9]]), 2.6); line(c, R([[20, -20], [21, -7]]), 2.6); }
  if (kind == 'open') { const f = (a, l, w = 8.5) => shape(R([[Math.sin(a - .3) * 18, -Math.cos(a - .3) * 18], [Math.sin(a) * l - w * Math.cos(a), -Math.cos(a) * l - w * Math.sin(a)], [Math.sin(a) * (l + 7), -Math.cos(a) * (l + 7)], [Math.sin(a) * l + w * Math.cos(a), -Math.cos(a) * l + w * Math.sin(a)], [Math.sin(a + .3) * 18, -Math.cos(a + .3) * 18]]));
    card(c, join(f(-.62, 50), f(-.2, 58), f(.22, 57), f(.64, 49), f(-1.4, 40, 9.5), shape(R([[-24, -20], [0, -27], [23, -20], [28, 4], [18, 25], [-4, 30], [-22, 20], [-29, 0]]))), skin, o);
    line(c, R([[-14, 2], [-6, 10], [6, 11]]), 2.6); }
  c.restore();
}

// ---------------------------------------------------------------- face. f: {eyes, brow, mouth, turn, iris}
export function face(c, f, F = {}) {
  const T = f.turn || 0, sq = 1 - Math.abs(T) * .22;
  c.save(); c.translate(T * 40, F.dy || 0);
  const at = (s, fn) => { c.save(); const P = F.eyeAt?.[s > 0 ? 1 : 0]; if (P) { c.translate(P[0], P[1]); c.scale(s * P[2], P[3] ?? P[2]); } else { c.translate(s * 43 * sq, 8); c.scale(s * (s * T > 0 ? sq * .92 : 1), 1); } fn(); c.restore(); }; // inside: +x points outward
  const fm = f.fm ?? 1, pop = fm >= 1 ? 1 : .35 + .65 * (1 + 2.2 * (fm - 1) ** 3 + 1.2 * (fm - 1) ** 2), tm = f.t || 0; // fm: 0..1 while a new expression opens up
  for (const s of [-1, 1]) at(s, () => {
    let e = f.blink >= 1 ? 'closed' : f.eyes || 'calm'; if (e == 'wink') e = s > 0 ? 'happy' : 'calm'; if (e == 'twitch') e = s > 0 ? 'squint' : 'wide';
    c.save(); if (f.eyes != f.from?.eyes) c.scale(1, pop); if (f.blink > 0 && f.blink < 1) c.scale(1 + .06 * f.blink, 1 - f.blink * .75);
    newEyes(c, e, f, F, s, tm);
    if (e == 'calm' || e == 'sharp' || e == 'lash') {
      const up = e == 'sharp' ? 5 : e == 'lash' ? 8 : 2, h = e == 'lash' ? 19 : e == 'sharp' ? 11 : 12.5, w = e == 'lash' ? 25 : 23;
      const lid = [[-w, 6 + up * .5], [-12, -h * .55], [6, -h * .72 - up * .3], [w, -up * .8]];
      const eye = shape([[-w, 6 + up * .5, 1], [-12, -h * .55], [6, -h * .72 - up * .3], [w, -up * .8, 1], [13, h * .72], [-9, h * .78]]);
      c.save(); c.fillStyle = '#fffaf0'; c.fill(eye); c.clip(eye);
      c.scale(s, 1); const lx = (f.look || 0) * 7, ly = f.lookY || 0;
      c.fillStyle = INK; const z = e == 'lash' ? 1 : .86; c.translate(lx, ly); c.scale(z, z); c.translate(-lx, -ly); c.fill(ell(lx, ly, 13.5, 15.5)); c.fillStyle = F.iris || '#7a4a22'; c.fill(ell(lx, ly + 1, 10.5, 12.5)); c.fillStyle = INK; c.fill(ell(lx, ly, 5.5, 7)); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(ell(lx, ly + 8, 7, 4)); c.fillStyle = '#fff'; c.fill(ell(lx - 5, ly - 5, 3.6)); c.restore();
      brush(c, lid, e == 'lash' ? 9.5 : 11, INK, 1, .35, .7); line(c, [[-9, h * .82], [4, h * .86], [15, h * .66]], 2.4);
      if (e == 'lash') { line(c, [[w - 3, -5], [w + 9, -13]], 4); line(c, [[w - 10, -11], [w - 3, -22]], 3.6); line(c, [[8, -15], [11, -24]], 3); }
      
    }
    if (e == 'kid') {
      const p = shape([[-24, 9], [-21, -12], [-3, -25], [17, -20], [25, -2], [18, 19], [0, 26], [-17, 22]]); c.fillStyle = '#fffaf0'; c.fill(p); c.save(); c.clip(p); c.scale(s, 1); const lx = (f.look || 0) * 9 + 1, ly = (f.lookY || 0) + 1;
      c.fillStyle = INK; c.fill(ell(lx, ly, 17, 20)); c.fillStyle = F.iris || '#7a4a22'; c.fill(ell(lx, ly + 2, 13.5, 16)); c.fillStyle = INK; c.fill(ell(lx, ly, 8.5, 11)); c.fillStyle = 'rgba(255,205,140,.55)'; c.fill(ell(lx, ly + 12, 9, 5)); c.fillStyle = '#fff'; c.fill(ell(lx - 6, ly - 7, 5.4, 6)); c.fill(ell(lx + 6, ly + 6, 2.6)); c.restore();
      brush(c, [[-26, 6], [-20, -16], [-2, -27], [18, -22], [28, -4]], 9.5, INK, 1, .35, .8); line(c, [[-12, 24], [2, 27], [15, 21]], 2.6); line(c, [[25, -9], [35, -17]], 4); line(c, [[17, -20], [24, -31]], 3.6);
    }
    if (F.liner && e != 'squint') brush(c, e == 'happy' || e == 'closed' ? [[22, 6], [34, -1], [46, -12]] : [[16, -10], [30, -10], [44, -24]], 7, F.liner, 1, .9, 0);
    if (e == 'happy') brush(c, [[-22, 8], [-12, -8], [0, -12], [12, -8], [22, 8]], 8.5, INK, 1, .7, .7);
    if (e == 'closed') { brush(c, [[-22, -2], [-10, 7], [4, 9], [23, 1]], 8, INK, 1, .5, .7); line(c, [[20, 2], [27, -2]], 3.4); }
    if (e == 'squint') { line(c, [[22, -15, 1], [-18, 0, 1], [20, 14, 1]], 8.5); }
    if (e == 'wide') { c.fillStyle = '#fffaf0'; const p = ell(0, 0, 22, 25); c.fill(p); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(p); c.fillStyle = INK; c.fill(ell((f.look || 0) * 8 * s, 1, 6.5, 8)); }
    c.restore();
    brow1(c, f, F, s);
  });
  if (F.after) F.after(c, f); if (F.noMouth) { c.restore(); if (f.fx) faceFx(c, f, tm, 0); return; }
  const m = f.mouth || 'line'; c.translate(T * 5 + (F.mx || 0), 54); if (f.mouth != f.from?.mouth && m != 'talk' && fm < 1) c.scale(1.12 - .12 * pop, pop);
  newMouths(c, m, f, tm);
  if (m == 'talk') { // keeps the mood (mood: 1 happy .. -1 cross) and the vowel (vw: 1 wide 'ee' .. -1 round 'oo')
    const o = Math.max(.12, f.open ?? .6), md = f.mood || 0, v = f.vw || 0, w = (25 - 4 * o) * (1 + .2 * v + .08 * Math.abs(md)), h = (8 + 26 * o) * (1 - .16 * v), k = md * -6, p = shape([[-w, -7 + k, 1], [0, -4 + md * 3], [w, -8 + k, 1], [w * (md < -.5 ? 1.12 : .72), h * (md < -.5 ? .92 : .6), md < -.5 ? 1 : 0], [0, h], [-w * (md < -.5 ? 1.12 : .72), h * (md < -.5 ? .94 : .6), md < -.5 ? 1 : 0]]); c.fillStyle = '#5a1024'; c.fill(p); c.save(); c.clip(p); c.fillStyle = '#ff6f7d'; c.fill(ell(1, h, 15, 9)); c.fillStyle = '#fff'; if (v > -.5) c.fillRect(-40, -24, 80, 24 + 3 * o); c.restore(); c.strokeStyle = INK; c.lineWidth = 5.5; c.lineJoin = 'round'; c.stroke(p); }
  if (m == 'line') line(c, [[-11, 0], [0, -1.5], [12, 0]], 5.5);
  if (m == 'smile') { brush(c, [[-22, -5], [-8, 5], [8, 5], [22, -6]], 6.5, INK, 1, .6, .6); }
  if (m == 'smirk') brush(c, [[-18, 3], [0, 5], [15, 0], [25, -10]], 6.5, INK, 1, .4, .7);
  if (m == 'frown') brush(c, [[-19, 6], [-6, -2], [8, -2], [20, 7]], 6.5, INK, 1, .6, .6);
  if (m == 'grin' || m == 'shout') { const h = m == 'shout' ? 34 : 24, p = shape([[-31, -9, 1], [0, -5], [31, -11, 1], [21, h * .62], [0, h], [-20, h * .66]]); c.fillStyle = '#5a1024'; c.fill(p); c.save(); c.clip(p); c.fillStyle = '#ff6f7d'; c.fill(ell(2, h, 17, 11)); c.fillStyle = '#fff'; c.fill(shape([[-40, -20, 1], [40, -20, 1], [34, 1, 1], [0, 4], [-34, 2, 1]])); c.restore(); c.strokeStyle = INK; c.lineWidth = 5.5; c.lineJoin = 'round'; c.stroke(p); }
  if (m == 'grit') { const p = shape([[-32, -9, 1], [32, -12, 1], [31, 11, 1], [-30, 12, 1]]); c.fillStyle = '#fff'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 5.5; c.stroke(p); line(c, [[-30, 1], [31, 0]], 2.6); for (let i = -2; i < 3; i++) line(c, [[i * 11, -9], [i * 11, 10]], 2.6); }
  if (m == 'o') { const p = ell(0, 6, 12, 16); c.fillStyle = '#5a1024'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 5.5; c.stroke(p); }
  c.restore();
  if (f.fx) faceFx(c, f, tm, 0);
  if (f.rice) { [[-19, 48, .5], [17, 52, -.7], [-1, 67, 1.4], [37, 40, .3], [-39, 63, -.4], [27, 74, .9]].slice(0, Math.ceil(f.rice)).forEach(([x, y, r], i) => { const z = Math.min(1, f.rice - i); c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); const p = ell(0, 0, 7.5, 12.5); c.fillStyle = '#fffdf4'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(p); c.restore(); }); }
  }

function brow1(c, f, F, s, over) { const fm = f.fm ?? 1, tm = f.t || 0;
    const V = { flat: [[-24, -27], [2, -32], [27, -27]], angry: [[-29, -15], [0, -27], [28, -35]], up: [[-24, -36], [2, -45], [28, -34]], sad: [[-24, -40], [2, -33], [27, -22]], one: s > 0 ? [[-24, -38], [2, -48], [28, -38]] : [[-26, -19], [0, -26], [27, -26]],
      worry: [[-26, -47], [0, -37], [28, -21]], fury: [[-34, -9], [-2, -25], [29, -43]], low: [[-26, -20], [2, -22], [27, -20]], high: [[-25, -50], [2, -60], [28, -47]], doubt: s > 0 ? [[-26, -44], [2, -56], [29, -42]] : [[-29, -13], [0, -21], [28, -25]], wavy: [[-26, -30 + 3 * Math.sin(tm * 30)], [0, -36 - 4 * Math.sin(tm * 30)], [28, -27 + 3 * Math.sin(tm * 30)]] };
    let B = V[f.brow || 'flat']; const P0 = V[f.from?.brow]; if (B && P0 && fm < 1) { const q = 1 + 2.7 * (fm - 1) ** 3 + 1.7 * (fm - 1) ** 2; B = B.map((p, n) => [p[0], P0[n][1] + (p[1] - P0[n][1]) * q]); }
    if (B && over) { c.save(); brush(c, B, (F.browW || 9) + 9, over, 1, .85, .6); c.restore(); }
    if (B) brush(c, B, F.browW || 9, F.brow || INK, 1, .75, .35);
}
// after the hair: brows show through a fringe (light edge), and the marks that float around the head
export function faceTop(c, f, F, skin) { const T = f.turn || 0, sq = 1 - Math.abs(T) * .22; if (F.fringe && f.brow && f.brow != 'flat' && f.brow != 'up') { c.save(); c.translate(T * 40, F.dy || 0); for (const s of [-1, 1]) { c.save(); c.translate(s * 43 * sq, 8); c.scale(s, 1); brow1(c, f, F, s, skin); c.restore(); } c.restore(); } if (f.fx) faceFx(c, f, f.t || 0, 1); }
// ---- more eyes, mouths and marks (2026-12-23). All in the same thick ink. Names are used by EMO in act.js
function newEyes(c, e, f, F, s, t) { const lx = (f.look || 0) * 7 * s, ly = f.lookY || 0, white = (p, lw = 5) => { c.fillStyle = '#fffaf0'; c.fill(p); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(p); };
  const iris = (x, y, r) => { c.fillStyle = INK; c.fill(ell(x, y, r, r * 1.14)); c.fillStyle = F.iris || '#7a4a22'; c.fill(ell(x, y + 1, r * .78, r * .92)); c.fillStyle = INK; c.fill(ell(x, y, r * .42, r * .52)); c.fillStyle = '#fff'; c.fill(ell(x - r * .36 * s, y - r * .38, r * .28)); };
  if (e == 'half' || e == 'bored' || e == 'smug') { const lid = e == 'bored' ? 1 : e == 'smug' ? -3 : -4, p = shape([[-24, 2, 1], [-12, -13], [8, -15], [25, -2, 1], [14, 14], [-10, 15]]); c.save(); white(p, 3); c.clip(p); iris(lx * 1.3, ly + 4, 12); c.fillStyle = f.skin || '#f6d3b0'; c.fillRect(-40, -40, 80, 40 + lid); c.restore(); line(c, [[-27, lid + (e == 'smug' ? 4 : 0)], [28, lid - (e == 'smug' ? 3 : 0)]], 10); line(c, [[-9, 17], [4, 18], [15, 15]], 2.6); }
  if (e == 'shock') { const j = Math.sin(t * 47 + s) * 1.6, p = ell(0, -2, 26, 31); white(p, 5.5); c.fillStyle = INK; c.fill(ell(lx + j, ly - 1, 4.2, 5)); line(c, [[-15, 34], [0, 38], [15, 34]], 2.6); }
  if (e == 'blank') white(ell(0, 0, 23, 24), 5.5);
  if (e == 'dot') { c.fillStyle = INK; c.fill(ell(lx * .6, ly, 7, 9)); }
  if (e == 'glare') { const p = shape([[-26, -4, 1], [26, -20, 1], [21, 9], [2, 16], [-18, 11]]); c.save(); white(p, 3); c.clip(p); iris(lx - 3, ly + 1, 9.5); c.restore(); line(c, [[-30, -5], [29, -22]], 11.5); line(c, [[-12, 19], [6, 20], [18, 14]], 3); }
  if (e == 'teary') { const p = shape([[-24, 9], [-21, -12], [-3, -25], [17, -20], [25, -2], [18, 19], [0, 26], [-17, 22]]), w = Math.sin(t * 7 + s) * 1.6; c.save(); white(p, 3); c.clip(p); iris(lx, ly + 1 + w * .4, 18); c.fillStyle = 'rgba(150,215,255,.85)'; c.fill(shape([[-30, 15 + w], [-8, 11 - w], [10, 15 + w], [30, 11 - w], [30, 40, 1], [-30, 40, 1]])); c.fillStyle = '#fff'; c.fill(ell(7, 8 + w, 4)); c.restore(); brush(c, [[-26, 6], [-20, -16], [-2, -27], [18, -22], [28, -4]], 9.5, INK, 1, .35, .8); }
  if (e == 'star' || e == 'heart') { const z = 1 + .1 * Math.sin(t * 11); c.save(); c.scale(s * z, z); const p = e == 'star' ? shape(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 13 : 28; return [Math.cos(a) * r, Math.sin(a) * r, 1]; })) : shape([[0, 26, 1], [-26, 0], [-24, -18], [-10, -22], [0, -10, 1], [10, -22], [24, -18], [26, 0]]); c.fillStyle = e == 'star' ? '#ffd23c' : '#ff3d62'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(p); c.fillStyle = '#fff'; c.fill(ell(-8, -8, 4.5)); c.restore(); }
  if (e == 'spiral') { white(ell(0, 0, 25, 26), 5); c.save(); c.rotate(t * 5 * s); line(c, Array.from({ length: 26 }, (_, i) => [Math.cos(i * .62) * i * .8, Math.sin(i * .62) * i * .8]), 4.4); c.restore(); }
  if (e == 'x') { line(c, [[-17, -17], [17, 17]], 9); line(c, [[17, -17], [-17, 17]], 9); }
  if (e == 'cry') { brush(c, [[-24, -4], [-10, 8], [6, 9], [25, -6]], 9, INK, 1, .6, .6); }
}
function newMouths(c, m, f, t) { const fill = (p, tongue, th = 1) => { c.fillStyle = '#5a1024'; c.fill(p); c.save(); c.clip(p); if (tongue) { c.fillStyle = '#ff6f7d'; c.fill(ell(...tongue)); } if (th) { c.fillStyle = '#fff'; c.fillRect(-60, -40, 120, 40 + th); } c.restore(); c.strokeStyle = INK; c.lineWidth = 5.5; c.lineJoin = 'round'; c.stroke(p); };
  if (m == 'wavy') line(c, Array.from({ length: 13 }, (_, i) => [-27 + i * 4.5, 2 + 5 * Math.sin(i * 1.55 + t * 14)]), 6);
  if (m == 'laugh') { const q = 3 * Math.sin(t * 26); fill(shape([[-38, -14, 1], [0, -8], [38, -16, 1], [28, 24 + q], [0, 38 + q], [-27, 25 + q]]), [2, 38 + q, 22, 14], -2); }
  if (m == 'yell') { const q = 2 * Math.sin(t * 40); fill(shape([[-24, -14, 1], [0, -18], [25, -15, 1], [33, 30 + q, 1], [0, 37 + q], [-32, 31 + q, 1]]), [0, 38, 20, 13], -8); }
  if (m == 'sob') { const q = 3 * Math.sin(t * 22); fill(shape([[-30, 24 + q], [-26, 2], [0, -11], [26, 1], [30, 23 + q], [14, 16 + q], [0, 13 + q], [-14, 17 + q]]), [0, 22, 14, 7], 0); }
  if (m == 'gasp') fill(ell(0, 12, 16, 27), [0, 36, 12, 8], 0);
  if (m == 'pout') { brush(c, [[-13, 5], [0, -4], [13, 5]], 7, INK, 1, .7, .7); line(c, [[-6, 14], [6, 14]], 3.4); }
  if (m == 'cat') { line(c, [[-24, -3], [-17, 6], [-7, 6], [0, -3, 1], [7, 6], [17, 6], [24, -3]], 5.6); }
  if (m == 'tongue') { brush(c, [[-25, -6], [-9, 5], [9, 5], [25, -7]], 7, INK, 1, .6, .6); const p = shape([[-2, 4, 1], [18, 1, 1], [20, 18], [10, 27], [0, 19]]); c.fillStyle = '#ff6f7d'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(p); line(c, [[9, 6], [10, 17]], 2.8); }
  if (m == 'side') brush(c, [[0, -4], [13, 0], [28, 6]], 7, INK, 1, .6, .7);
  if (m == 'ew') { const p = shape([[-28, 2, 1], [-10, -8], [8, -4], [28, -12, 1], [24, 10], [4, 14], [-18, 15]]); fill(p, [6, 18, 14, 9], -3); }
  if (m == 'evil') { const p = shape([[-44, -20, 1], [-20, -4], [0, -1], [20, -5], [46, -22, 1], [28, 14], [0, 22], [-27, 14]]); c.fillStyle = '#fff'; c.fill(p); c.save(); c.clip(p); for (let i = -4; i < 5; i++) line(c, [[i * 10, -24], [i * 9, 26]], 2.8); line(c, [[-44, -8], [-18, 7], [0, 10], [18, 7], [46, -9]], 3); c.restore(); c.strokeStyle = INK; c.lineWidth = 5.5; c.lineJoin = 'round'; c.stroke(p); }
  if (m == 'chatter') { const q = 3 * Math.sin(t * 38), z = Array.from({ length: 9 }, (_, i) => [-30 + i * 7.5, (i % 2 ? 5 : -4) + q * .5, 1]), p = shape([[-32, -11, 1], [32, -11, 1], [32, 13 + q, 1], [-32, 13 + q, 1]]); c.fillStyle = '#fff'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 5.5; c.stroke(p); line(c, z, 3.6); }
}
// marks around a face, in head units (head is about 200 wide, middle at 0,0). fx: string or list
export function faceFx(c, f, t, top) { const FRONT = ['sweat', 'spray', 'vein', 'steam', 'shine', 'hearts', 'stars', 'ask', 'bang'], L = [].concat(f.fx).filter(q => top == null || FRONT.includes(q) == !!top), has = q => L.includes(q), drop = (x, y, k, col = '#8fdcff') => { c.save(); c.translate(x, y); c.scale(k, k); const p = shape([[0, -18, 1], [11, 2], [8, 14], [0, 17], [-8, 14], [-11, 2]]); c.fillStyle = col; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke(p); c.fillStyle = '#fff'; c.fill(ell(-3, 5, 2.6, 4)); c.restore(); };
  if (has('gloom')) { c.save(); c.beginPath(); c.ellipse(0, -4, 100, 96, 0, 0, 7); c.clip(); const g = c.createLinearGradient(0, -95, 0, 20); g.addColorStop(0, 'rgba(40,30,110,.8)'); g.addColorStop(1, 'rgba(40,30,110,0)'); c.fillStyle = g; c.fillRect(-120, -110, 240, 140); for (let i = -4; i < 5; i++) line(c, [[i * 19 + 34, -80], [i * 19 + 34, -44 + 12 * Math.abs(i % 3)]], 3.4, '#2a2070', .8); c.restore(); }
  if (has('blush')) for (const s of [-1, 1]) { glow(c, s * 62, 40, 34, 'rgba(255,60,90,.95)', .9); for (let i = -1; i < 2; i++) line(c, [[s * 62 + i * 11 + 5, 33], [s * 62 + i * 11 - 4, 46]], 3.6, '#d02048'); }
  if (has('flush')) { c.save(); if (f.tint) c.clip(f.tint); else { c.beginPath(); c.ellipse(0, 0, 100, 95, 0, 0, 7); c.clip(); } c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 95, 0, -95); g.addColorStop(0, 'rgba(255,70,60,.75)'); g.addColorStop(1, 'rgba(255,70,60,.25)'); c.fillStyle = g; c.fillRect(-150, -120, 320, 240); c.restore(); }
  if (has('green')) { c.save(); if (f.tint) c.clip(f.tint); else { c.beginPath(); c.ellipse(0, 0, 100, 95, 0, 0, 7); c.clip(); } c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 95, 0, -95); g.addColorStop(0, 'rgba(120,205,110,.9)'); g.addColorStop(1, 'rgba(120,205,110,.15)'); c.fillStyle = g; c.fillRect(-150, -120, 320, 240); c.restore(); }
  if (has('tears')) for (const s of [-1, 1]) { const w = q => 3 * Math.sin(t * 16 + q); const p = shape([[s * 34 - 11, 22, 1], [s * 34 + 11, 22, 1], [s * 50 + 14 + w(1), 58], [s * 54 + 15 + w(2), 92], [s * 54 - 15 + w(3), 94], [s * 46 - 13 + w(4), 58]]); c.fillStyle = '#8fdcff'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke(p); const q = (t * 2.2) % 1; line(c, [[s * 42, 32 + q * 40], [s * 45, 46 + q * 40]], 4, '#fff'); }
  if (has('tear')) { const u = (t * .8) % 1; drop(60, 34 + 46 * u * u, .7 * Math.min(1, u * 6)); }
  if (has('sweat')) { const u = (t * 1.1) % 1; drop(88, -56 + 34 * u * u, 1.15 * Math.min(1, u * 7)); }
  if (has('spray')) for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1, s = i % 2 ? 1 : -1, a = .35 + .3 * (i >> 1); c.globalAlpha = 1 - u * u; drop(s * (95 + 80 * u * Math.cos(a)), -40 - 60 * u * Math.sin(a) * (i >> 1) + 60 * u * u, .7); c.globalAlpha = 1; }
  if (has('vein')) { c.save(); c.translate(70, -62); const z = 1 + .16 * Math.sin(t * 18); c.scale(z, z); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); const q = [[5, -21], [7, -8], [21, -6]]; line(c, q, 13); line(c, q, 7, '#ff3040'); c.restore(); } c.restore(); }
  if (has('steam')) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.globalAlpha = .95 * (1 - u); const p = ell(s * (112 + 66 * u), -22 - 26 * u, 10 + 17 * u); c.fillStyle = '#fff'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke(p); c.globalAlpha = 1; }
  if (has('shine')) for (const [x, y, q] of [[-104, -66, 0], [112, -30, 1.3], [84, -98, 2.4]]) { const z = Math.max(0, Math.sin(t * 5 + q)); if (z > .05) { c.save(); c.translate(x, y); c.scale(z, z); const p = shape(Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 6 : 24, a = i * Math.PI / 4; return [Math.sin(a) * r, -Math.cos(a) * r, 1]; })); c.fillStyle = '#fff4a8'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(p); c.restore(); } }
  if (has('hearts')) for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1, x = [-92, 100, 40][i] + 8 * Math.sin(t * 5 + i), y = -60 - 80 * u; c.save(); c.globalAlpha = 1 - u * u; c.translate(x, y); c.scale(.8, .8); const p = shape([[0, 26, 1], [-26, 0], [-24, -18], [-10, -22], [0, -10, 1], [10, -22], [24, -18], [26, 0]]); c.fillStyle = '#ff4f78'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(p); c.restore(); }
  if (has('stars')) for (let i = 0; i < 4; i++) { const a = t * 4.2 + i * Math.PI / 2, y = -104 + 17 * Math.sin(a), z = .8 + .25 * Math.sin(a); c.save(); c.translate(96 * Math.cos(a), y); c.scale(z, z); const p = shape(Array.from({ length: 10 }, (_, j) => { const b = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 8 : 18; return [Math.cos(b) * r, Math.sin(b) * r, 1]; })); c.fillStyle = '#ffd23c'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(p); c.restore(); }
  if (has('bubble')) { const z = .75 + .35 * Math.sin(t * 2.6); c.save(); c.translate(8, 32); c.scale(z, z); const p = ell(20, 3, 22); c.fillStyle = 'rgba(180,230,255,.75)'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke(p); c.fillStyle = '#fff'; c.fill(ell(10, -2, 4.5)); c.restore(); }
  if (has('drool')) { const l = 26 + 7 * Math.sin(t * 3), p = shape([[14, 60, 1], [28, 58, 1], [28, 64 + l], [21, 72 + l], [14, 64 + l]]); c.fillStyle = '#a8e4ff'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(p); }
  if (has('ask') || has('bang')) { c.save(); c.translate(98, -92 + 5 * Math.sin(t * 6)); c.rotate(.18); c.font = '76px Nun'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 17; const q = has('ask') ? '?' : '!'; c.strokeText(q, 0, 0); c.fillStyle = has('ask') ? '#ffd23c' : '#ff4a4a'; c.fillText(q, 0, 0); c.restore(); }
}

// strand lines fanning out from the crown + a glossy band. For use inside a hair card's detail
export function strands(c, crown, tips, col = INK, a = .45, bow = .18) { tips.forEach(t => { const mx = (crown[0] + t[0]) / 2, my = (crown[1] + t[1]) / 2, dx = t[0] - crown[0]; line(c, [crown, [mx + dx * bow, my - Math.abs(dx) * bow * .6], t], 2.8, col, a); }); }
export function gloss(c, pts, w = 9, col = '#fff6d8', a = .75) { brush(c, pts, w, col, a); }
