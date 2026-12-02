// Hand-drawn surface textures for the 3D sets: every surface carries illustrated linework (ink outlines, grain strokes,
// painted shine), flat cel colour underneath. This is what makes the 3D world read as "drawn" rather than rendered.
import * as THREE from 'three';

const rnd = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function tex(w, h, draw, rep, seed = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; draw(x, w, h, rnd(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
// colour helpers
const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const mixc = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const inkOf = base => mixc(base, '#160c08', .72), hiOf = base => mixc(base, '#fff8e8', .45), shOf = base => mixc(base, '#2a1e3a', .25);
// a hand-drawn stroke: wobbly polyline whose width swells and tapers
function stroke(x, pts, w, col, r, wob = 1.2) { x.strokeStyle = col; for (let i = 0; i < pts.length - 1; i++) { const k = i / (pts.length - 1), ww = w * (.55 + .45 * Math.sin(Math.PI * k) + (r() - .5) * .2);
    x.lineWidth = Math.max(.6, ww); x.beginPath(); x.moveTo(pts[i][0] + (r() - .5) * wob, pts[i][1] + (r() - .5) * wob); x.lineTo(pts[i + 1][0] + (r() - .5) * wob, pts[i + 1][1] + (r() - .5) * wob); x.stroke(); } }
const seg = (x0, y0, x1, y1, n = 6) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
// wrapped draw: repeat a shape at the tile edges so the texture tiles seamlessly
function wrapDraw(w, h, cx, cy, rad, f) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (cx + dx > -rad && cx + dx < w + rad && cy + dy > -rad && cy + dy < h + rad) f(cx + dx, cy + dy); }

// ---- wood: vertical grain (pillars) or planks across (floors, pier, boat) ----
export const woodGrain = (base = '#9a3a24', rep = [1, 1], seed = 3) => tex(256, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const xx = r() * w; const pts = []; for (let y = 0; y <= h; y += 32) pts.push([xx + Math.sin(y * .02 + i) * 6, y]); stroke(x, pts, 2 + r() * 2, inkOf(base) + 'aa', r); }
  for (let i = 0; i < 5; i++) { const xx = r() * w; stroke(x, seg(xx, r() * h, xx + 2, r() * h, 4), 4, hiOf(base) + '88', r); }
  for (let i = 0; i < 3; i++) { const cx = r() * w, cy = r() * h; x.strokeStyle = inkOf(base); x.lineWidth = 2.5; x.beginPath(); x.ellipse(cx, cy, 5, 12, 0, 0, 7); x.stroke(); } }, rep, seed);
export const planks = (base = '#8a5a34', n = 4, rep = [1, 1], seed = 4) => tex(512, 512, (x, w, h, r) => { const ph = h / n;
  for (let j = 0; j < n; j++) { const c = mixc(base, j % 2 ? '#000000' : '#ffffff', .06 + r() * .05); x.fillStyle = c; x.fillRect(0, j * ph, w, ph);
    for (let k = 0; k < 3; k++) { const y = j * ph + ph * (.25 + r() * .5), pts = []; for (let xx = 0; xx <= w; xx += 64) pts.push([xx, y + Math.sin(xx * .015 + k * 2) * 5]); stroke(x, pts, 1.6 + r() * 1.4, inkOf(base) + '99', r); }
    stroke(x, seg(0, j * ph + 5, w, j * ph + 5, 8), 3, hiOf(base) + 'aa', r); stroke(x, seg(0, j * ph, w, j * ph, 8), 5, inkOf(base), r);
    for (let s = 0; s < 2; s++) { const xx = r() * w; stroke(x, seg(xx, j * ph, xx + (r() - .5) * 6, (j + 1) * ph, 3), 3.5, inkOf(base), r); x.fillStyle = inkOf(base); x.beginPath(); x.arc(xx + 10, j * ph + ph / 2, 3, 0, 7); x.fill(); } } }, rep, seed);
// ---- stone: irregular blocks with wobbly ink outlines, a light top edge and a shaded bottom edge ----
export const stones = (base = '#b4ac9c', rows = 4, rep = [1, 1], seed = 5) => tex(512, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const rh = h / rows;
  for (let j = 0; j < rows; j++) { let xx = (j % 2) * -60; while (xx < w) { const bw = 90 + r() * 90, c = mixc(base, r() < .5 ? '#ffffff' : '#3a3040', r() * .12), y0 = j * rh, x0 = xx;
      x.fillStyle = c; x.fillRect(x0 + 4, y0 + 4, bw - 8, rh - 8); x.fillStyle = shOf(c); x.fillRect(x0 + 4, y0 + rh - 16, bw - 8, 12);
      stroke(x, seg(x0 + 10, y0 + 9, x0 + bw - 14, y0 + 9, 5), 3, hiOf(c), r); const pts = [[x0 + 3, y0 + 3], [x0 + bw - 3, y0 + 3], [x0 + bw - 3, y0 + rh - 3], [x0 + 3, y0 + rh - 3], [x0 + 3, y0 + 3]];
      stroke(x, pts.flatMap((p, i) => i ? seg(pts[i - 1][0], pts[i - 1][1], p[0], p[1], 4).slice(1) : [p]), 4.5, inkOf(base), r, 2.2);
      if (r() < .35) { const cx = x0 + r() * bw, cy = y0 + r() * rh; stroke(x, [[cx, cy], [cx + 12, cy + 8], [cx + 18, cy + 20]], 2, inkOf(base), r); } xx += bw; } } }, rep, seed);
// ---- roof tiles: rows of round tiles, each drawn with an ink edge and a light ridge ----
export const roofTiles = (base = '#4a4e62', rep = [1, 1], seed = 6) => tex(512, 512, (x, w, h, r) => { x.fillStyle = shOf(base); x.fillRect(0, 0, w, h); const cols = 12, cw = w / cols;
  for (let i = 0; i < cols; i++) { const x0 = i * cw; x.fillStyle = base; x.fillRect(x0 + 6, 0, cw - 12, h); stroke(x, seg(x0 + cw * .38, 0, x0 + cw * .38, h, 10), 5, hiOf(base), r); stroke(x, seg(x0 + 5, 0, x0 + 5, h, 10), 4, inkOf(base), r); stroke(x, seg(x0 + cw - 5, 0, x0 + cw - 5, h, 10), 4, inkOf(base), r); }
  for (let j = 0; j < 6; j++) stroke(x, seg(0, j * h / 6, w, j * h / 6, 12), 4, inkOf(base), r); }, rep, seed);
// ---- ground: flat colour with drawn pebbles / tufts / leaves (sparse, illustrated, not noise) ----
export const ground = (base, o = {}, rep = [1, 1], seed = 7) => tex(1024, 1024, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < (o.patches || 14); i++) { const cx = r() * w, cy = r() * h, rx = 60 + r() * 140, ry = rx * (.4 + r() * .4); wrapDraw(w, h, cx, cy, rx, (X, Y) => { x.fillStyle = mixc(base, r() < .5 ? '#ffffff' : '#20183a', .07); x.beginPath(); x.ellipse(X, Y, rx, ry, r(), 0, 7); x.fill(); }); }
  const ink = inkOf(base); for (let i = 0; i < (o.pebbles || 0); i++) { const cx = r() * w, cy = r() * h, s = 4 + r() * 9, c = mixc(base, r() < .5 ? '#ffffff' : '#3a3040', .12 + r() * .2);
    wrapDraw(w, h, cx, cy, 20, (X, Y) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, s, s * .65, r(), 0, 7); x.fill(); if (s > 7) { x.strokeStyle = ink; x.lineWidth = 2; x.stroke(); } x.fillStyle = hiOf(c); x.beginPath(); x.ellipse(X - s * .25, Y - s * .25, s * .35, s * .2, 0, 0, 7); x.fill(); }); }
  for (let i = 0; i < (o.tufts || 0); i++) { const cx = r() * w, cy = r() * h, c = o.tuftCol || mixc(base, '#1a3a12', .45); wrapDraw(w, h, cx, cy, 30, (X, Y) => { for (let k = -2; k <= 2; k++) stroke(x, [[X + k * 3, Y], [X + k * 6 + (r() - .5) * 4, Y - 14 - r() * 10]], 2.4, c, r, .6); }); }
  for (let i = 0; i < (o.leaves || 0); i++) { const cx = r() * w, cy = r() * h, c = o.leafCols[(r() * o.leafCols.length) | 0], a = r() * 6; wrapDraw(w, h, cx, cy, 20, (X, Y) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, 11, 5, 0, 0, 7); x.fill(); x.strokeStyle = inkOf(c); x.lineWidth = 1.6; x.stroke(); x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.stroke(); x.restore(); }); }
  for (let i = 0; i < (o.scribbles || 0); i++) { const cx = r() * w, cy = r() * h; wrapDraw(w, h, cx, cy, 30, (X, Y) => stroke(x, [[X, Y], [X + 10, Y - 3], [X + 18, Y + 2], [X + 26, Y - 1]], 1.8, ink + '88', r)); } }, rep, seed);
// ---- bark: vertical wobbly ink lines with light strokes ----
export const bark = (base = '#5a3a2a', rep = [2, 2], seed = 8) => tex(256, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const xx = r() * w, pts = []; for (let y = -20; y <= h + 20; y += 40) pts.push([xx + Math.sin(y * .03 + i) * 8 + (r() - .5) * 4, y]); stroke(x, pts, 3 + r() * 3, inkOf(base), r); }
  for (let i = 0; i < 10; i++) { const xx = r() * w, y = r() * h; stroke(x, seg(xx, y, xx + 2, y + 60 + r() * 80, 4), 4, hiOf(base) + '99', r); } }, rep, seed);
// ---- foliage: scalloped leaf clumps, each with an ink rim and a light upper edge ----
export const foliage = (base = '#2e5a3a', rep = [2, 2], seed = 9) => tex(512, 512, (x, w, h, r) => { x.fillStyle = shOf(base); x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, s = 22 + r() * 26, c = mixc(base, '#ffffff', r() * .14); wrapDraw(w, h, cx, cy, s * 1.4, (X, Y) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k < 5; k++) x.arc(X + (k - 2) * s * .4, Y + Math.abs(k - 2) * s * .18, s * .45, Math.PI, 0); x.fill();
      x.strokeStyle = inkOf(base); x.lineWidth = 2.6; x.beginPath(); for (let k = 0; k < 5; k++) x.arc(X + (k - 2) * s * .4, Y + Math.abs(k - 2) * s * .18, s * .45, Math.PI * 1.05, -.05); x.stroke();
      x.strokeStyle = hiOf(c); x.lineWidth = 3; x.beginPath(); x.arc(X - s * .3, Y - s * .05, s * .3, Math.PI * 1.2, Math.PI * 1.6); x.stroke(); }); } }, rep, seed);
// ---- rock: grey with cracks and a light facet stroke ----
export const rockTex = (base = '#8a867c', rep = [1, 1], seed = 10) => tex(256, 256, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = shOf(base); x.fillRect(0, h * .62, w, h * .38);
  for (let i = 0; i < 5; i++) { const cx = r() * w, cy = r() * h, pts = [[cx, cy]]; for (let k = 0; k < 3; k++) pts.push([pts[k][0] + (r() - .5) * 40, pts[k][1] + 14 + r() * 16]); stroke(x, pts, 3, inkOf(base), r); }
  for (let i = 0; i < 4; i++) { const cx = r() * w, cy = r() * h * .5; stroke(x, seg(cx, cy, cx + 30 + r() * 30, cy - 6, 3), 4, hiOf(base), r); } }, rep, seed);
// ---- tatami: woven lines, cloth borders ----
export const tatami = (base = '#c8b878', rep = [4, 4], seed = 11) => tex(512, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let y = 6; y < h; y += 9) stroke(x, seg(0, y, w, y, 10), 1.4, inkOf(base) + '55', r, .6); x.fillStyle = '#2e3a2a'; x.fillRect(0, 0, w, 20); x.fillRect(0, h / 2 - 10, w, 20);
  [0, 20, h / 2 - 10, h / 2 + 10].forEach(y => stroke(x, seg(0, y, w, y, 10), 3, '#120c08', r)); for (let i = 0; i < 40; i += 1) { const xx = i * w / 40; x.fillStyle = '#c8b46a'; x.fillRect(xx, 8, 4, 4); x.fillRect(xx, h / 2 - 2, 4, 4); } }, rep, seed);
// ---- water: flat blue with drawn ripple strokes (light) and wave lines (dark) ----
export const water = (base = '#1e3a6a', rep = [10, 10], seed = 12) => tex(512, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const cx = r() * w, cy = r() * h, L = 30 + r() * 50; wrapDraw(w, h, cx, cy, L, (X, Y) => stroke(x, [[X - L / 2, Y], [X - L / 4, Y - 4], [X, Y], [X + L / 4, Y - 4], [X + L / 2, Y]], 3, mixc(base, '#06122a', .5), r, .4)); }
  for (let i = 0; i < 46; i++) { const cx = r() * w, cy = r() * h, L = 14 + r() * 26; wrapDraw(w, h, cx, cy, L, (X, Y) => stroke(x, [[X - L / 2, Y + 2], [X, Y - 3], [X + L / 2, Y + 2]], 2.6, mixc(base, '#d8ecff', .65), r, .3)); } }, rep, seed);
// ---- bronze bell: flat bronze, raised bands drawn in ink, painted white shine streaks, patina hatching ----
export const bronze = (seed = 13) => tex(1024, 512, (x, w, h, r) => { const base = '#a07444'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  // v: 0 = bottom lip, 1 = crown. Shade the lower lip, panels between bands
  x.fillStyle = mixc(base, '#3a2440', .28); x.fillRect(0, h * .9, w, h * .1); for (let i = 0; i < 26; i++) { const cx = r() * w, cy = h * (.2 + r() * .7), s2 = 10 + r() * 26; x.fillStyle = 'rgba(90,130,104,.35)'; x.beginPath(); x.ellipse(cx, cy, s2, s2 * .5, 0, 0, 7); x.fill(); } /* verdigris patina */ const ink = '#2a160a';
  [.06, .14, .43, .5, .76, .82].forEach(v => stroke(x, seg(0, h * (1 - v), w, h * (1 - v), 16), 5, ink, r, 1.5));
  for (let k = 0; k < 4; k++) { const u = (k + .125) * w / 4; [-10, 10].forEach(d => stroke(x, seg(u + d, h * (1 - .82), u + d, h * (1 - .14), 10), 4, ink, r, 1.5)); }
  for (let i = 0; i < 60; i++) { const xx = r() * w, y = h * (1 - .14) - r() * h * .25; stroke(x, [[xx, y], [xx + 8, y + 10]], 2, ink + '66', r); }
  // painted shine on the camera-left flank (u near 0.9 faces the camera's left), and a smaller one opposite
  [[.9, 1, 22], [.935, .55, 10], [.12, .45, 9]].forEach(([u, len, wd]) => { const xx = u * w; x.globalAlpha = .9; stroke(x, seg(xx, h * .2, xx + 4, h * (.2 + .6 * len), 8), wd, '#fff4d8', r, .8); x.globalAlpha = 1; }); }, null, seed);
// ---- drawn clouds for the sky: puffy outline, light top, shaded belly ----
export function cloud(top = '#ffe6cc', belly = '#e8a0a0', seed = 14) { return tex(512, 256, (x, w, h, r) => { const P = []; const n = 5 + ((r() * 3) | 0);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), s = 34 + Math.sin(k * Math.PI) * 40 + r() * 12; P.push([80 + k * 352 + (r() - .5) * 16, 176 - s * .9 - Math.sin(k * Math.PI) * 22, s]); }
  const shape = () => { x.beginPath(); P.forEach(([cx, cy, s]) => { x.moveTo(cx + s, cy); x.arc(cx, cy, s, 0, 7); }); x.moveTo(440, 186); x.ellipse(256, 186, 190, 30, 0, 0, 7); };
  x.save(); x.lineWidth = 12; x.strokeStyle = '#3a2a3e'; shape(); x.stroke(); x.fillStyle = top; shape(); x.fill(); x.clip(); x.fillStyle = belly; x.beginPath(); x.ellipse(256, 222, 260, 52, 0, 0, 7); x.fill(); x.restore();
  x.strokeStyle = '#fffaf0'; x.lineWidth = 6; P.slice(1, -1).forEach(([cx, cy, s]) => { x.beginPath(); x.arc(cx, cy, s * .68, Math.PI * 1.15, Math.PI * 1.6); x.stroke(); }); }, null, seed); }

// ---- thatch: straw bundles in rows, ink strokes ----
export const thatch = (base = '#c8a45a', rep = [2, 1], seed = 15) => tex(512, 512, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let j = 0; j < 6; j++) { const y0 = j * h / 6; x.fillStyle = mixc(base, '#5a3a14', .25); x.fillRect(0, y0 + h / 6 - 14, w, 14);
    for (let i = 0; i < 70; i++) { const xx = r() * w; stroke(x, [[xx, y0 + 4], [xx + (r() - .5) * 8, y0 + h / 6 - 6]], 2 + r() * 1.5, r() < .5 ? mixc(base, '#5a3a14', .5) : mixc(base, '#fff4c8', .35), r, .5); }
    stroke(x, seg(0, y0 + h / 6 - 2, w, y0 + h / 6 - 2, 12), 4, inkOf(base), r); } }, rep, seed);
// ---- sand: warm, with drawn shells, little pebbles and wind ripples ----
export const sand = (base = '#f0d49c', rep = [12, 12], seed = 16) => tex(1024, 1024, (x, w, h, r) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, L = 40 + r() * 60; wrapDraw(w, h, cx, cy, L, (X, Y) => stroke(x, [[X - L / 2, Y], [X, Y - 5], [X + L / 2, Y]], 2.2, mixc(base, '#8a6a3a', .35), r, .4)); }
  for (let i = 0; i < 90; i++) { const cx = r() * w, cy = r() * h, s = 5 + r() * 6, c = ['#f6e6d2', '#f2c6b0', '#e8d8f0'][i % 3]; wrapDraw(w, h, cx, cy, 20, (X, Y) => { x.fillStyle = c; x.beginPath(); x.moveTo(X - s, Y + s * .4); x.quadraticCurveTo(X, Y - s * 1.2, X + s, Y + s * .4); x.closePath(); x.fill(); x.strokeStyle = inkOf(base); x.lineWidth = 1.6; x.stroke(); for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(X, Y + s * .3); x.lineTo(X + k * s * .6, Y - s * .5); x.stroke(); } }); }
  for (let i = 0; i < 260; i++) { const cx = r() * w, cy = r() * h; x.fillStyle = mixc(base, r() < .5 ? '#8a6a3a' : '#ffffff', .3); x.beginPath(); x.ellipse(cx, cy, 2 + r() * 3, 1.5 + r() * 2, r(), 0, 7); x.fill(); } }, rep, seed);
// ---- foam strip for the shoreline ----
export const foam = (seed = 17) => tex(1024, 128, (x, w, h, r) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 32; i++) { const xx = i * w / 32; x.lineTo(xx, 50 + Math.sin(i * 1.7) * 18 + r() * 10); } x.lineTo(w, h); x.closePath(); x.fill();
  x.strokeStyle = '#7ac0d8'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 32; i++) { const xx = i * w / 32; x[i ? 'lineTo' : 'moveTo'](xx, 50 + Math.sin(i * 1.7) * 18); } x.stroke(); for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * w, 30 + r() * 30, 3 + r() * 4, 0, 7); x.fill(); } }, [6, 1], seed);
// ---- kelp blade with a midrib, transparent background ----
export const kelp = (base = '#4a9a5a', seed = 18) => tex(128, 512, (x, w, h, r) => { x.clearRect(0, 0, w, h); const pts = []; for (let y = h; y >= 0; y -= 32) pts.push([w / 2 + Math.sin(y * .02) * 18, y]);
  x.fillStyle = base; x.beginPath(); pts.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](px - 22 * (py / h + .3), py)); for (let i = pts.length - 1; i >= 0; i--) x.lineTo(pts[i][0] + 22 * (pts[i][1] / h + .3), pts[i][1]); x.closePath(); x.fill(); x.strokeStyle = inkOf(base); x.lineWidth = 4; x.stroke();
  stroke(x, pts, 2.4, mixc(base, '#e8ffe0', .4), r, .5); }, null, seed);
// ---- fish (for schools) and a gull, transparent ----
export const fishTex = (col = '#f2a03a', seed = 19) => tex(128, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = col; x.beginPath(); x.ellipse(56, 32, 40, 18, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(96, 32); x.lineTo(124, 12); x.lineTo(124, 52); x.closePath(); x.fill();
  x.strokeStyle = '#1c120c'; x.lineWidth = 4; x.beginPath(); x.ellipse(56, 32, 40, 18, 0, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(34, 28, 6, 0, 7); x.fill(); x.fillStyle = '#1c120c'; x.beginPath(); x.arc(33, 28, 3, 0, 7); x.fill(); x.strokeStyle = mixc(col, '#ffffff', .5); x.lineWidth = 3; x.beginPath(); x.moveTo(50, 22); x.quadraticCurveTo(62, 18, 74, 24); x.stroke(); }, null, seed);
export const gullTex = () => tex(128, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#2a2430'; x.lineWidth = 7; x.beginPath(); x.moveTo(8, 34); x.quadraticCurveTo(36, 8, 64, 34); x.quadraticCurveTo(92, 8, 120, 34); x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.stroke(); }, null, 20);
// ---- drawn smoke puff (white, ink rim) ----
export const puff = (seed = 21) => tex(256, 256, (x, w, h, r) => { x.clearRect(0, 0, w, h); const P = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; P.push([128 + Math.cos(a) * 46, 128 + Math.sin(a) * 40, 44 + r() * 16]); } P.push([128, 128, 62]);
  const sh = () => { x.beginPath(); P.forEach(([cx, cy, s]) => { x.moveTo(cx + s, cy); x.arc(cx, cy, s, 0, 7); }); }; x.lineWidth = 8; x.strokeStyle = 'rgba(120,130,150,.9)'; sh(); x.stroke(); x.fillStyle = '#ffffff'; sh(); x.fill(); x.save(); sh(); x.clip(); x.fillStyle = 'rgba(200,210,230,.8)'; x.beginPath(); x.ellipse(150, 190, 110, 50, 0, 0, 7); x.fill(); x.restore(); }, null, seed);
