// The poison warden, painted in code (HTML5 Canvas 2D in headless Chromium) as cut-out puppet parts.
// A huge man in a black double-breasted greatcoat, staff cap, horns, beard and bat wings, drawn in the chunky
// cartoon look of the surgeon parts sheet (docs/ref/kael/surgeon_parts_sheet.jpg): big head, thick dark outer
// outline, thinner inner lines, soft airbrushed gradients, flat drawn shapes.
//   node tools/rick/chars/warden_b.js OUT_DIR
// Writes the parts (all in one shared "sheet pixel" space, in their assembled rest positions), a NAME_sheet.json per
// part, rig_sheet.json, preview.png and poses.png.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT_DIR = process.argv[2];
if (!OUT_DIR) { console.error('usage: node warden_b.js OUT_DIR'); process.exit(1); }
fs.mkdirSync(OUT_DIR, { recursive: true });

// ------------------------------------------------------------------------------------------------------------------
// THE STYLE TARGET, MEASURED. Numbers taken from docs/ref/kael/surgeon_parts_sheet.jpg (864 x 1152) with small Python
// scripts: parts split on the green, the head seated on the collar the way the creator's frame shows it, ink found by
// marching inward along the silhouette normal, shading read as the darkest and lightest 5% of each fill.
// ------------------------------------------------------------------------------------------------------------------
const SURGEON = {
  figure_h: 999,             // assembled height in sheet px (hat top to soles)
  head_share: 0.382,         // hat top..chin / figure height
  head_w: 0.92,              // widest hair-and-face width / head height
  hat_w: 1.06,               // hat band width / head height
  jaw_exp: 2.2,              // superellipse exponent of the lower head outline (2 = ellipse; fuller above 2)
  jaw_half: 0.85,            // width half-way down the jaw / widest width  (full cheeks)
  chin_w: 0.55,              // width just above the chin / widest width    (a broad soft chin)
  outline: 6.75 / 999,       // median outer ink width / figure height  (0.0177 of the head height)
  inner: 0.62,               // inner contour width / outer outline; creases go down to 0.4
  sleeve: 0.093,             // sleeve thickness / figure height
  hand_open: 0.34,           // open hand, wrist to fingertip / head height (its width: 0.81 of that)
  fist: 0.22,                // fist height / head height
  finger: 0.135,             // finger width / open hand height
  ink: '#100a21',            // median ink colour: a violet navy, never pure black
  // luminance of the darkest 5% and lightest 5% of a fill, relative to its median colour
  shade: { cloth: [0.62, 1.31], skin: [0.82, 1.15], white: [0.76, 1.08], black: [0.26, 2.15], flat: [0.9, 1.07] },
  black: ['#3e3e4a', '#1d1c29', '#0f0114'],    // light / base / dark of his black shoes: blue charcoal, not grey
  skin: ['#f7d6a9', '#e1b597', '#c58c80'],     // lights go yellow, shadows go red
  white: ['#fbfbfc', '#e9e7ef', '#b1abcc'],    // shadows on white go violet
};

// ------------------------------------------------------------------------------------------------------------------
// THE WARDEN, BUILT FROM THOSE NUMBERS. He is a giant, so the body is given more room than the surgeon's (the brief
// asks for a head of 30-36% of the height; the surgeon's is 38%) and the sleeves are 15% thicker.
// ------------------------------------------------------------------------------------------------------------------
const H = 2000;                                        // cap top to soles, in sheet px
const HEAD = Math.round(0.325 * H);                    // cap top to chin
const OUT = Math.round(SURGEON.outline * 1.25 * H);    // outer outline: the measured weight, a quarter heavier for a figure twice the size on screen
const INL = Math.round(OUT * SURGEON.inner * 10) / 10; // inner contours
const FINE = Math.round(OUT * 0.36 * 10) / 10;         // creases, wraps, small details
const SLEEVE = Math.round(SURGEON.sleeve * 1.075 * H); // sleeve thickness at the shoulder (it widens to the cuff)
const HAND = Math.round(SURGEON.hand_open * 1.4 * HEAD);    // open hand, cuff to fingertip: the design's hands are 1.4x the surgeon's share
const FINGER = Math.round(SURGEON.finger * 1.5 * HAND);     // chunkier fingers than the surgeon's: wrapped, and a giant's
const HEADW = Math.round(SURGEON.head_w * HEAD);       // target width of hair and beard
const W = 2300, HC = 2290, CX = 1150, TOP = 190;       // sheet size; the character's centre line; the y of the cap top
const PIV = { head: [0, 672], arm_l: [-365, 775], arm_r: [365, 775], wings: [0, 900], feet: [0, H] };   // local to (CX, TOP)

const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
// light / base / dark of a base colour from the measured ratios; lights lean to a warm tint, shadows to the ink's violet
function ramp(base, kind, warm = '#fff0c4', cool = SURGEON.ink, wl = .14, wd = .2) {
  const [kd, kl] = SURGEON.shade[kind], c = hex2rgb(base);
  return [mixc(rgb2hex(c.map(v => v * kl)), warm, wl), base, mixc(rgb2hex(c.map(v => v * kd)), cool, wd)];
}
const C = {
  coat: ['#4a5273', '#262b40', '#12121f'],                      // black cloth = deep blue charcoal (measured: lights 2.15x, darks 0.26x of the base)
  sleeve: ['#4d5678', '#282d44', '#131321'],
  collar: ['#55607f', '#2c3249', '#151625'],
  hair: ['#444a70', '#1f1e33', '#0f0d1c'],
  cap: ['#4b5274', '#232538', '#100f1c'],
  horn: ['#4f5676', '#24253a', '#11101c'],
  wing: ['#423e6c', '#262142', '#151028'],
  boot: ['#474b66', '#1e1e2e', '#0f0d1a'],
  trouser: ['#5a607c', '#383c52', '#1f2032'],
  tie: ['#66709a', '#3a4060', '#1c1e32'],
  rimline: '#8f98b8',                                           // the pale edge light drawn along collar and lapel edges
  skin: ramp('#e6bf8e', 'skin', '#ffe9b8', '#9a3d38', .3, .3),
  skinline: '#5b2e2c',
  maroon: ramp('#99304f', 'cloth', '#ff9aa6', '#2a0a2a', .16, .3),
  maroonDeep: ramp('#6f1f3c', 'cloth', '#ff9aa6', '#2a0a2a', .1, .3),
  yellow: ['#ffe680', '#f7c62c', '#d08f10'],
  gold: ['#fdf3ba', '#ecd47a', '#b9953f'],
  brown: ramp('#96592f', 'cloth', '#ffd9a0', '#2a0a14', .2, .25),
  brass: ['#fbe9a0', '#dcb548', '#9a701c'],
  button: ['#c9cde2', '#8f94ab', '#5d6078'],
  cuff: ['#cfcde2', '#a9a6c2', '#77748f'],
  hand: ['#bcd8ee', '#8db0d0', '#5c7ea6'],
  handline: '#2a3a60',
  white: SURGEON.white,
  ring: ['#a2648e', '#7f4672', '#57294f'],
  tear: ['#9adcff', '#5aaeea', '#2f78c0'],
  lip: ['#f0b48c', '#d68f69', '#a8623f'],
  mouth: ['#8a2a40', '#521630', '#2a0a1c'],
  tongue: ['#ff8fa0', '#e2607c', '#b53e5c'],
  tooth: ['#ffffff', '#f4f0e6', '#cfc6c4'],
};

// ==================================================================================================================
// Everything below runs in the page.
// ==================================================================================================================
const PAINT = async (K) => {
  const { W, HC, CX, TOP, OUT, INL, FINE, INK, C, PIV, H, HEAD, SLEEVE, HAND, FINGER, HEADW, JAW } = K;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  // ---------------------------------------------------------------- helpers
  function mk() { const c = new OffscreenCanvas(W, HC), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, CX, TOP); g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g]; }
  let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // control points of the bezier segment from b to c of a Catmull-Rom curve; a point flagged [x, y, 1] is a sharp corner
  function ctrl(pts, i, closed) {
    const n = pts.length, b = pts[i], c = pts[(i + 1) % n];
    const a = (b[2] || (!closed && i === 0)) ? b : pts[(i - 1 + n) % n], d = (c[2] || (!closed && i + 2 > n - 1)) ? c : pts[(i + 2) % n];
    return [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c];
  }
  function path(pts, closed = true) {
    const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const [, c1, c2, c] = ctrl(pts, i, closed); p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], c[0], c[1]); }
    if (closed) p.closePath(); return p;
  }
  function sample(pts, closed = false, per = 16) {         // points along the same curve
    const out = [], n = pts.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [b, c1, c2, c] = ctrl(pts, i, closed);
      for (let k = 0; k < per; k++) { const t = k / per, u = 1 - t; out.push([u * u * u * b[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * c[0], u * u * u * b[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * c[1]]); }
    }
    if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]); return out;
  }
  function even(poly, count) {                              // resample a polyline to evenly spaced points
    const L = [0]; for (let i = 1; i < poly.length; i++) L.push(L[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const tot = L[L.length - 1], out = []; let j = 0;
    for (let k = 0; k < count; k++) { const s = tot * k / (count - 1); while (j < L.length - 2 && L[j + 1] < s) j++; const t = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); out.push([poly[j][0] + (poly[j + 1][0] - poly[j][0]) * t, poly[j][1] + (poly[j + 1][1] - poly[j][1]) * t]); }
    return out;
  }
  function sides(cl, wf) {                                  // offset a centre line to both sides by half the width wf(t)
    const n = cl.length, Lf = [], Rt = [];
    for (let k = 0; k < n; k++) {
      const a = cl[Math.max(0, k - 1)], b = cl[Math.min(n - 1, k + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, w = wf(k / (n - 1)) / 2;
      Lf.push([cl[k][0] - ty / tl * w, cl[k][1] + tx / tl * w]); Rt.push([cl[k][0] + ty / tl * w, cl[k][1] - tx / tl * w]);
    }
    return [Lf, Rt];
  }
  function ribbon(cl, wf, t0 = 0, t1 = 1) {                 // a band along a centre line (all of it, or the stretch t0..t1)
    const n = cl.length, i0 = Math.round(t0 * (n - 1)), i1 = Math.round(t1 * (n - 1)), [Lf, Rt] = sides(cl, wf), p = new Path2D();
    p.moveTo(Lf[i0][0], Lf[i0][1]); for (let k = i0 + 1; k <= i1; k++) p.lineTo(Lf[k][0], Lf[k][1]);
    for (let k = i1; k >= i0; k--) p.lineTo(Rt[k][0], Rt[k][1]); p.closePath(); return p;
  }
  function brush(g, pts, w0, wm, w1, col = INK) {           // an inked brush stroke: width w0 -> wm (middle) -> w1, round ends
    const cl = even(sample(pts, false, 14), 48), wf = t => t < .5 ? w0 + (wm - w0) * Math.sin(t * Math.PI) : w1 + (wm - w1) * Math.sin(t * Math.PI);
    g.fillStyle = col; g.fill(ribbon(cl, wf));
    g.beginPath(); g.arc(cl[0][0], cl[0][1], w0 / 2, 0, TAU); g.fill(); g.beginPath(); g.arc(cl[47][0], cl[47][1], w1 / 2, 0, TAU); g.fill();
  }
  const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
  const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const moved = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };
  const M = (x, y, rotDeg = 0, sx = 1, sy = 1) => new DOMMatrix().translate(x, y).rotate(rotDeg).scale(sx, sy);
  const lin = (g, a, b, c, d, st) => { const q = g.createLinearGradient(a, b, c, d); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const rad = (g, x, y, r, st, x0 = x, y0 = y) => { const q = g.createRadialGradient(x0, y0, 0, x, y, r); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const three = (t, a = 0, b = .5, c = 1) => [[a, t[0]], [b, t[1]], [c, t[2]]];
  const fill = (g, p, style) => { g.fillStyle = style; g.fill(p); };
  const ink = (g, p, w = INL, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
  function inside(g, clip, fn) { g.save(); g.clip(clip); fn(); g.restore(); }
  function soft(g, p, col, blur) { g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fill(p); g.restore(); }             // airbrush: call inside a clip
  function softLine(g, p, col, w, blur) { g.save(); g.filter = `blur(${blur}px)`; g.strokeStyle = col; g.lineWidth = w; g.stroke(p); g.restore(); }
  function edge(g, shape, dx, dy, col, blur = 0) {          // inside a shape: the band its edge leaves when the shape is slid by (dx, dy) = an edge light or an edge shadow
    g.save(); g.clip(shape); const p = new Path2D(); p.rect(-4000, -4000, 8000, 8000); p.addPath(shape, new DOMMatrix().translate(dx, dy));
    g.filter = blur ? `blur(${blur}px)` : 'none'; g.fillStyle = col; g.fill(p, 'evenodd'); g.restore();
  }
  const rgba = (hex, a) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };
  const mir = pts => pts.map(([x, y, c]) => [-x, y, c]).reverse();
  const sym = half => [...half, ...mir(half).slice(1, -1)];  // a half outline (top centre, down the right side, bottom centre) made whole
  const flip = (pts, s) => pts.map(([x, y, c]) => [s * x, y, c]);
  const LIGHT = [-.62, -.78];                                // the light comes from the upper left, as on the surgeon sheet

  // the outer outline: the finished part's silhouette grown by w and laid underneath, a touch heavier on the shadow side
  function outlined(c, w) {
    const s = new OffscreenCanvas(c.width, c.height), sg = s.getContext('2d'); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, c.width, c.height);
    const o = new OffscreenCanvas(c.width, c.height), g = o.getContext('2d'), n = 56;
    for (const r of [w, w * .5]) for (let i = 0; i < n; i++) { const a = i / n * TAU; g.drawImage(s, Math.cos(a) * r + w * .1, Math.sin(a) * r + w * .14); }
    g.drawImage(c, 0, 0); return o;
  }
  function bbox(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0, i = y * c.width * 4 + 3; x < c.width; x++, i += 4) if (d[i] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1];
  }
  function crop(c, [x0, y0, x1, y1], grain = true) {        // cut to a box; a +-1 level grain keeps the long dark gradients from banding
    const o = new OffscreenCanvas(x1 - x0, y1 - y0), g = o.getContext('2d'); g.drawImage(c, -x0, -y0);
    if (grain) { const im = g.getImageData(0, 0, o.width, o.height), d = im.data; let s = 12345;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { s = (s * 1103515245 + 12345) >>> 0; const v = ((s >>> 16) & 255) / 255 * 2.6 - 1.3; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
      g.putImageData(im, 0, 0); }
    return o;
  }
  async function png(c) { const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return btoa(s); }

  // small things used on several parts ------------------------------------------------------------------------------
  // a square badge: yellow frame, black field, a yellow mark
  function badge(g, x, y, size, rot, mark) {
    g.save(); g.translate(x, y); g.rotate(rot * DEG); const h = size / 2, fr = rrect(-h, -h, size, size, size * .16);
    ink(g, fr, INL * 1.5); fill(g, fr, lin(g, -h, -h, h, h, three(C.yellow, 0, .5, 1)));
    inside(g, fr, () => { edge(g, fr, 5, 6, 'rgba(255,250,210,.75)', 2); edge(g, fr, -5, -6, rgba(C.yellow[2], .7), 3); });
    const q = size * .7, inr = rrect(-q / 2, -q / 2, q, q, size * .08); fill(g, inr, lin(g, -h, -h, h, h, [[0, '#2c2c40'], [1, '#12101c']])); ink(g, inr, FINE * .8);
    g.lineCap = 'butt'; g.strokeStyle = lin(g, -h, -h, h, h, [[0, C.yellow[0]], [1, C.yellow[1]]]);
    const u = q / 2;
    if (mark === 'cross') { g.lineWidth = size * .12; g.beginPath(); g.moveTo(.02 * u, -.72 * u); g.lineTo(-.04 * u, .74 * u); g.moveTo(-.6 * u, -.2 * u); g.lineTo(.62 * u, -.28 * u); g.stroke(); }
    if (mark === 'fork') { g.lineWidth = size * .115; g.beginPath(); g.moveTo(-.62 * u, -.26 * u); g.lineTo(.62 * u, -.3 * u); g.moveTo(0, -.72 * u); g.lineTo(-.02 * u, -.05 * u); g.quadraticCurveTo(-.1 * u, .45 * u, -.56 * u, .7 * u); g.moveTo(-.02 * u, -.05 * u); g.quadraticCurveTo(.12 * u, .42 * u, .58 * u, .66 * u); g.stroke(); }
    if (mark === 'hook') { g.lineWidth = size * .13; g.beginPath(); g.moveTo(-.3 * u, -.7 * u); g.lineTo(-.3 * u, .1 * u); g.moveTo(-.62 * u, .12 * u); g.quadraticCurveTo(.5 * u, -.05 * u, .5 * u, .74 * u); g.stroke(); }
    g.restore(); g.lineCap = 'round';
  }
  // a round button with a soft cast shadow
  function button(g, x, y, r, tone, shadow = true) {
    if (shadow) soft(g, ell(x + r * .22, y + r * .32, r * 1.05, r * 1.02), 'rgba(6,6,16,.55)', r * .3);
    const b = ell(x, y, r, r * .97, .2); ink(g, b, FINE * 2 + 2); fill(g, b, rad(g, x, y, r * 1.5, three(tone, 0, .55, 1), x - r * .4, y - r * .45));
    inside(g, b, () => { edge(g, b, -r * .2, -r * .26, rgba(tone[2], .8), r * .16); edge(g, b, r * .12, r * .16, 'rgba(255,255,255,.5)', r * .1); });
  }

  // ==================================================================================================================
  // WINGS  (behind everything)
  // ==================================================================================================================
  function paintWings() {
    const [c, g] = mk();
    for (const s of [-1, 1]) {
      g.save(); if (s < 0) { g.translate(0, 900); g.rotate(-.022); g.translate(0, -900); }       // the two wings are not mirror images
      const k = s < 0 ? 1.03 : 1;
      const tips = [[1072, 1228 * k], [756, 1390 * k], [444, 1438]], wrist = [628, 398];
      const pts = flip([[40, 770], [190, 652], [370, 524], [530, 412], [672, 296, 1],
        [694, 424], [766, 566], [884, 764], [1000, 984], [tips[0][0], tips[0][1], 1],
        [992, 1100], [908, 1058], [824, 1098], [774, 1226], [tips[1][0], tips[1][1], 1],
        [704, 1248], [626, 1178], [538, 1190], [470, 1292], [tips[2][0], tips[2][1], 1],
        [398, 1300], [322, 1210], [200, 1180], [40, 1200]], s);
      const shape = path(pts);
      ink(g, shape, INL); fill(g, shape, lin(g, s * 100, 320, s * 950, 1420, three(C.wing, 0, .45, 1)));
      inside(g, shape, () => {
        soft(g, path(flip([[0, 700], [420, 420], [700, 300], [760, 520], [300, 800]], s)), rgba(C.wing[0], .55), 60);    // the lit shoulder of the wing
        for (const [i, t] of tips.entries()) {                                                                             // membrane: a soft fold shadow under each finger bone
          const mid = [(wrist[0] + t[0]) / 2 + 26 - i * 10, (wrist[1] + t[1]) / 2 - 18];
          const bone = flip([wrist, mid, t], s), cl = even(sample(bone, false, 14), 40);
          soft(g, moved(ribbon(cl, u => 90 - 30 * u), M(-s * 34, 30)), rgba(C.wing[2], .75), 26);
          soft(g, moved(ribbon(cl, u => 46 - 18 * u), M(s * 30, -22)), rgba(C.wing[0], .28), 22);
        }
        edge(g, shape, 10, 14, rgba(C.wing[0], .8), 6); edge(g, shape, 5, 8, rgba(C.rimline, .3), 2);
        soft(g, path(flip([[0, 1000], [400, 1150], [500, 1500], [0, 1500]], s)), rgba(C.wing[2], .7), 50);
      });
      for (const [i, t] of tips.entries()) {                                                                               // the finger bones
        const mid = [(wrist[0] + t[0]) / 2 + 26 - i * 10, (wrist[1] + t[1]) / 2 - 18];
        inside(g, shape, () => { brush(g, flip([wrist, mid, t], s), 20, 15, 5, INK); brush(g, flip([wrist, mid, t], s), 9, 7, 2, C.wing[0]); });
      }
      inside(g, shape, () => brush(g, flip([[120, 716], [372, 540], [560, 410], [660, 318]], s), 16, 22, 6, rgba(C.wing[0], .55)));   // the arm bone along the top edge
      g.restore();
    }
    return c;
  }

  // ==================================================================================================================
  // BODY  (legs, boots, coat, collars, tie, cord, belt, buttons; no arms, no head)
  // ==================================================================================================================
  const SR = SLEEVE / 2;                                    // radius of the arm's shoulder cap
  const beltY = x => 1298 + 15 * (1 - (x / 570) ** 2);      // the belt sags a little over the belly
  function paintBody() {
    const [c, g] = mk(); const [px, py] = PIV.arm_r;
    // ---- legs and boots, tucked under the hem
    for (const s of [-1, 1]) {
      const leg = path(flip([[100, 1600], [368, 1600], [364, 1722], [350, 1800], [314, 1832], [160, 1834], [122, 1806], [106, 1730]], s));
      ink(g, leg, INL); fill(g, leg, lin(g, s * 90 - 120, 1640, s * 350 + 60, 1840, three(C.trouser, 0, .5, 1)));
      inside(g, leg, () => {
        soft(g, ell(s * 230, 1680, 210, 60), 'rgba(8,8,20,.85)', 22);                                                       // the coat's shadow on the trousers
        soft(g, ell(s * 210 - 56, 1776, 50, 40), rgba(C.trouser[0], .6), 18);
        brush(g, flip([[262, 1752], [306, 1794], [326, 1826]], s), 3, FINE, 2, rgba(INK, .8)); brush(g, flip([[160, 1762], [140, 1800], [134, 1826]], s), 3, FINE, 2, rgba(INK, .8));
        brush(g, flip([[214, 1780], [226, 1808], [222, 1830]], s), 2, FINE * .8, 1.5, rgba(INK, .6));
        edge(g, leg, 8, 8, rgba(C.trouser[0], .5), 3);
      });
      const bd = s < 0 ? 10 : 0, boot = path(flip([[146, 1808], [322 + bd * .4, 1802], [322 + bd * .4, 1874], [334 + bd, 1922], [374 + bd, 1950 + bd * .2], [416 + bd * 1.6, 1976], [424 + bd * 1.8, 2000, 1], [134 + bd * .4, 2000, 1], [130 + bd * .4, 1934], [140, 1870]], s));
      ink(g, boot, INL); fill(g, boot, lin(g, s * 220 - 140, 1810, s * 220 + 140, 2000, three(C.boot, 0, .45, 1)));
      inside(g, boot, () => {
        soft(g, ell(s * 232, 1806, 124, 22), 'rgba(4,4,12,.8)', 10);                                                       // under the trouser leg
        soft(g, ell(s * 226 - 50, 1896, 17, 58), rgba(C.boot[0], .8), 10);                                                 // a soft gloss down the shaft
        soft(g, path(flip([[316, 1944], [366, 1960], [404, 1982], [344, 1976]], s)), rgba(C.boot[0], .65), 7);             // and on the toe
        brush(g, flip([[324, 1926], [300, 1940], [286, 1962]], s), 2, FINE * .9, 1.5, rgba(INK, .75));                     // the crease where the foot bends
        edge(g, boot, 7, 8, rgba(C.boot[0], .55), 3);
      });
      brush(g, flip([[140, 1988], [266, 1990], [418, 1990]], s), 4, 6, 4, rgba(INK, .9));                                  // the sole
    }
    // ---- the coat: a big bell, the shoulders a little larger than the arms' caps so the arms sit inside them
    const sh = []; for (let a = -120; a <= 6; a += 21) sh.push([px + (SR + 9) * Math.cos(a * DEG), py + (SR + 9) * Math.sin(a * DEG)]);
    const coatHalf = [[0, 646], [130, 650], [240, 664], ...sh, [494, 900], [522, 1080], [552, 1290], [580, 1470], [594, 1590], [586, 1654], [480, 1684], [250, 1700], [0, 1706]];
    const coatPts = sym(coatHalf); coatPts.forEach(p => { if (p[0] < 0) { p[0] -= 5; p[1] += p[1] > 1500 ? 6 : 0; } });           // the left side sits a hair wider and lower
    const coat = path(coatPts);
    ink(g, coat, INL); fill(g, coat, lin(g, -440, 680, 500, 1720, three(C.coat, 0, .42, 1)));
    const frontPts = [[26, 1066], [34, 1240], [30, 1410], [38, 1560], [44, 1706]], front = path(frontPts, false);               // the edge of the overlapping front
    inside(g, coat, () => {
      soft(g, ell(-180, 990, 230, 190), rgba(C.coat[0], .55), 90);                                                          // chest light
      soft(g, ell(-170, 1500, 230, 140), rgba(C.coat[0], .4), 90);                                                          // belly light under the belt
      soft(g, path([[330, 680], [620, 680], [640, 1720], [400, 1720], [340, 1300]]), rgba(C.coat[2], .8), 70);              // the side turning away from the light
      for (const s of [-1, 1]) soft(g, path(flip([[205, 880], [270, 860], [318, 1066], [304, 1300], [300, 1540], [236, 1540], [246, 1300], [262, 1066]], s)), 'rgba(6,6,16,.6)', 26);   // the arms' soft shadows on the coat
      soft(g, path([[26, 1066], [70, 1066], [84, 1710], [44, 1710]]), 'rgba(6,6,16,.6)', 14);                               // shadow beside the front edge
      // soft folds in the skirt, fanning from the belt
      for (const [x0, x1, w, a] of [[-340, -388, 30, .5], [-120, -138, 24, .32], [214, 240, 30, .5], [410, 456, 26, .4]]) soft(g, path([[x0 - w * .3, 1376], [x0 + w * .3, 1376], [x1 + w, 1720], [x1 - w, 1720]]), `rgba(6,6,16,${a})`, 18);
      for (const [x0, x1] of [[-256, -288], [100, 116], [318, 354]]) soft(g, path([[x0 - 6, 1400], [x0 + 6, 1400], [x1 + 22, 1710], [x1 - 22, 1710]]), rgba(C.coat[0], .3), 16);
      soft(g, path([[-640, 1366], [640, 1366], [640, 1404], [-640, 1408]]), 'rgba(6,6,16,.5)', 16);                         // the belt's shadow
      edge(g, coat, 12, 16, rgba(C.coat[0], .75), 7);                                                                       // edge light, upper left
      ink(g, front, FINE * 1.3);
      for (const [x0, y0, x1, y1, bd] of [[-330, 1392, -390, 1660, -10], [-118, 1400, -138, 1610, 6], [226, 1396, 258, 1650, 10], [420, 1400, 478, 1630, 12]]) brush(g, [[x0, y0], [(x0 + x1) / 2 + bd, (y0 + y1) / 2], [x1, y1]], FINE * 1.2, FINE * .9, 1.2, rgba(INK, .85));
      softLine(g, path(frontPts.slice(0, 4).map(([x, y]) => [x - 7, y]), false), rgba(C.rimline, .5), 4, 2);                // a pale edge on the front flap
      softLine(g, path([[-600, 1634], [-486, 1666], [-250, 1682], [14, 1688]], false), rgba(C.rimline, .42), 4, 2);         // and along the hem, either side of the front edge
      softLine(g, path([[52, 1688], [250, 1682], [482, 1664], [592, 1634]], false), rgba(C.rimline, .3), 4, 2);
    });
    // ---- the maroon inner collar, the tie and the collar badges
    const vx = y => 354 - .668 * (y - 585);                                                                                 // the edge where the black collar meets the maroon
    const vee = path([[-390, 580], [390, 580], [vx(760) + 22, 760], [vx(940) + 24, 940], [20, 1088, 1], [-vx(940) - 24, 940], [-vx(760) - 22, 760]]);
    fill(g, vee, lin(g, 0, 760, 0, 1090, three(C.maroonDeep, 0, .5, 1)));
    for (const s of [-1, 1]) {                                                                                              // the two collar leaves
      const leaf = path(flip([[22, 742], [360, 578], [vx(740) + 8, 740], [vx(880) + 8, 880], [102, 966, 1], [76, 906], [44, 842], [26, 796]], s));
      ink(g, leaf, FINE * 1.4); fill(g, leaf, lin(g, s * 200 - 200, 680, s * 200 + 160, 980, three(C.maroon, 0, .5, 1)));
      inside(g, leaf, () => { soft(g, ell(s * 130 - 40, 880, 70, 60), rgba(C.maroon[0], .5), 26); edge(g, leaf, -6 * s - 3, -8, rgba(C.maroonDeep[2], .55), 6); });
    }
    const knot = path([[-38, 772, 1], [38, 770, 1], [30, 832, 1], [-27, 836, 1]]), blade = path([[-25, 830, 1], [28, 828, 1], [42, 920], [54, 1000, 1], [12, 1062, 1], [-40, 1002, 1], [-36, 920]]);
    for (const [p, y0, y1] of [[blade, 826, 1064], [knot, 768, 838]]) {
      ink(g, p, INL * .8); fill(g, p, lin(g, -50, y0, 50, y1, three(C.tie, 0, .4, 1)));
      inside(g, p, () => { edge(g, p, 7, 5, rgba(C.tie[0], .8), 3); soft(g, ell(26, (y0 + y1) / 2 + 30, 18, 90), rgba(C.tie[2], .8), 10); });
    }
    brush(g, [[-12, 840], [-4, 874], [-2, 904]], 2, FINE, 1.5, rgba(INK, .8));                                              // the dimple under the knot
    inside(g, vee, () => soft(g, ell(0, 742, 340, 80), 'rgba(20,4,24,.7)', 26));                                            // the head's shadow on the collar
    badge(g, -114, 862, 78, -32, 'cross'); badge(g, 118, 858, 78, 33, 'fork');
    // ---- the gold cord: two loops from the shoulder to under the lapel
    const cordA = [[-236, 850], [-268, 930], [-258, 1014], [-214, 1084], [-150, 1098], [-104, 1072], [-90, 1048]], cordB = [[-222, 862], [-244, 924], [-234, 990], [-196, 1040], [-146, 1052], [-116, 1036], [-104, 1022]];
    inside(g, coat, () => { for (const cd of [cordA, cordB]) softLine(g, moved(path(cd, false), M(7, 12)), 'rgba(4,4,12,.6)', 24, 8); });
    for (const cd of [cordA, cordB]) {
      const CW = 23, p = path(cd, false), cl = even(sample(cd, false, 14), 34), band = ribbon(cl, () => CW);
      ink(g, p, CW + FINE * 2.6); g.strokeStyle = lin(g, -300, 860, -80, 1100, three(C.gold, 0, .5, 1)); g.lineWidth = CW; g.stroke(p);
      inside(g, band, () => {
        softLine(g, moved(p, M(4, 5)), rgba(C.gold[2], .7), 10, 3); softLine(g, moved(p, M(-3, -4)), 'rgba(255,255,240,.7)', 5, 2);
        for (let k = 1; k < 33; k++) {                                                                                      // the twist of the rope
          const a = cl[k - 1], b = cl[k + 1], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty), nx = -ty / tl, ny = tx / tl, q = cl[k], ux = tx / tl, uy = ty / tl;
          g.strokeStyle = rgba('#6b5220', .85); g.lineWidth = FINE * .75; g.beginPath(); g.moveTo(q[0] + nx * 13 - ux * 7, q[1] + ny * 13 - uy * 7); g.lineTo(q[0] - nx * 13 + ux * 7, q[1] - ny * 13 + uy * 7); g.stroke();
        }
      });
    }
    // ---- the big turned-up collar and the lapels (viewer's right lapel lies on top)
    for (const s of [-1, 1]) {
      const d = s < 0 ? 7 : 0;
      const collar = path(flip([[vx(585), 585, 1], [452, 528], [566 + d, 436 - d, 1], [550, 560], [490, 700], [384, 800], [262, 838 + d, 1], [vx(772), 772, 1], [vx(680), 680]], s));
      const lapel = path(flip([[vx(766) + 2, 766, 1], [258, 828, 1], [240, 846, 1], [272, 886 + d, 1], [200, 980], [100, 1050], [s > 0 ? -26 : 12, 1086, 1], [vx(990), 990], [vx(880), 880]], s));
      for (const [p, tone, hi] of [[lapel, C.collar, 0], [collar, C.collar, 1]]) {
        inside(g, coat, () => soft(g, moved(p, M(6, 20)), 'rgba(4,4,12,.6)', 14));                                          // its shadow on the coat
        ink(g, p, INL); fill(g, p, lin(g, s * 300 - 160, 500, s * 300 + 120, 1090, three(tone, 0, .45, 1)));
        inside(g, p, () => {
          if (hi) soft(g, ell(s * 470 - 30, 560, 70, 110), rgba(tone[0], .7), 34);
          edge(g, p, 9 * s, 4, rgba(C.maroonDeep[2], .5), 6);                                                               // turn of the cloth along the inner edge
          softLine(g, p, rgba(C.rimline, .95), INL + 9, 1.2);                                                               // the pale edge light just inside the line
          ink(g, p, INL);
        });
      }
    }
    // ---- the belt: brown plates with dark gaps, and a brass buckle
    const bt = [], bb = []; for (let x = -630; x <= 630; x += 70) { bt.push([x, beltY(x) - 32]); bb.push([x, beltY(x) + 32]); }
    const belt = path([...bt, ...bb.reverse()].map((p, i) => [...p, (i === 0 || i === bt.length - 1 || i === bt.length || i === 2 * bt.length - 1) ? 1 : 0]));
    inside(g, coat, () => {
      ink(g, belt, INL); fill(g, belt, '#1b1220');
      const plates = []; for (let x = 96; x < 620; x += 114) plates.push([x, x + 90]); for (let x = -84; x > -630; x -= 114) plates.push([x - 90, x]);
      for (const [a, b] of plates) {
        const p = path([[a, beltY(a) - 26, 1], [(a + b) / 2, beltY((a + b) / 2) - 26.5], [b, beltY(b) - 26, 1], [b, beltY(b) + 26, 1], [(a + b) / 2, beltY((a + b) / 2) + 27], [a, beltY(a) + 26, 1]]);
        fill(g, p, lin(g, a, beltY(a) - 30, b, beltY(a) + 30, three(C.brown, 0, .4, 1)));
        inside(g, p, () => { edge(g, p, 4, 6, rgba(C.brown[0], .9), 2.5); edge(g, p, -5, -7, rgba(C.brown[2], .8), 4); }); ink(g, p, FINE);
      }
      soft(g, path([[350, 1240], [660, 1240], [660, 1380], [350, 1380]]), 'rgba(6,6,16,.45)', 40);
    });
    { const bx = 4, by = beltY(0) + 1, fr = rrect(bx - 84, by - 52, 168, 104, 16), hole = rrect(bx - 56, by - 27, 112, 54, 8);
      inside(g, coat, () => soft(g, moved(fr, M(5, 10)), 'rgba(4,4,12,.6)', 9));
      ink(g, fr, INL); fill(g, fr, lin(g, bx - 84, by - 52, bx + 84, by + 52, three(C.brass, 0, .5, 1)));
      inside(g, fr, () => { edge(g, fr, 6, 7, 'rgba(255,252,220,.85)', 2.5); edge(g, fr, -6, -8, rgba(C.brass[2], .85), 4); });
      fill(g, hole, lin(g, bx - 60, by - 30, bx + 60, by + 30, three(C.brown, 0, .4, 1))); inside(g, hole, () => edge(g, hole, 7, 9, 'rgba(20,6,10,.6)', 4)); ink(g, hole, FINE * 1.2);
      const prong = rrect(bx - 62, by - 9, 50, 18, 7); ink(g, prong, FINE * 2); fill(g, prong, lin(g, 0, by - 9, 0, by + 9, three(C.brass, 0, .5, 1))); }
    // ---- two columns of round grey buttons
    inside(g, coat, () => { for (const [i, y] of [1146, 1228, 1434, 1556].entries()) for (const s of [-1, 1]) button(g, s * (196 + (y - 1130) * .05) + (s < 0 ? -2 : 6) + (i % 2) * 3, y + (s > 0 ? 4 : 0), 28, C.button); });
    return c;
  }

  // ==================================================================================================================
  // ARMS  (each hangs at rest from a round cap centred on its pivot)
  // ==================================================================================================================
  const wrapLine = (g) => { g.strokeStyle = rgba(C.handline, .9); g.lineWidth = FINE * .8; };
  // a finger or thumb: a wrapped capsule from a root point; built along +y, then turned
  function finger(g, rx, ry, angDeg, len, w, lx, k0 = 0) {
    const r = w / 2, loc = new Path2D(); loc.moveTo(-r, -10); loc.lineTo(-r * .93, len - r); loc.arc(0, len - r, r * .93, Math.PI, 0, true); loc.lineTo(r, -10); loc.closePath();
    const p = moved(loc, M(rx, ry, angDeg));
    ink(g, p, FINE * 1.7); fill(g, p, C.hand[1]);
    g.save(); g.translate(rx, ry); g.rotate(angDeg * DEG); g.clip(loc);
    g.fillStyle = lin(g, r * lx, 0, -r * lx, 0, [[0, C.hand[0]], [.5, C.hand[1]], [1, C.hand[1]]]); g.fillRect(-r - 2, -12, w + 4, len + 14);
    soft(g, rrect(-lx * r * .52 - r * .5, -12, r, len + 12, 4), rgba(C.hand[2], .85), 5);                                   // a soft shadow strip down the far side
    soft(g, ell(0, len, r * 1.2, r * .6), rgba(C.hand[2], .5), 7);
    wrapLine(g); let k = k0;
    for (let y = 22 + (Math.abs(rx) * 7 % 9); y < len - r * .5; y += 26 + (k % 3) * 3, k++) { const t = (k % 2 ? 1 : -1) * 2.5; g.beginPath(); g.moveTo(-r - 2, y - t); g.quadraticCurveTo(0, y + 10, r + 2, y + t); g.stroke(); }
    g.restore(); ink(g, p, FINE * 1.1);
  }
  function paintArm(s) {
    const [c, g] = mk(); const [px, py] = PIV[s > 0 ? 'arm_r' : 'arm_l'];
    g.translate(px, py); g.rotate(-s * (s > 0 ? 12 : 13) * DEG); g.scale(s, 1);                     // local frame: the pivot is the origin, +y down the arm, -x toward the body
    const lx = -s;                                                                    // where the light is, in the local x direction
    const R = SR, cap = []; for (let a = 180; a <= 360; a += 22.5) cap.push([R * Math.cos(a * DEG), R * Math.sin(a * DEG)]);
    const BEND = (s > 0 ? 12 : 11) * DEG, EL = 300, fore = ([x, y, k]) => { if (y <= EL) return [x, y, k]; const t = Math.min(1, (y - EL) / 90) * BEND, dx = x, dy = y - EL; return [dx * Math.cos(t) - dy * Math.sin(t), EL + dx * Math.sin(t) + dy * Math.cos(t), k]; };   // the forearm swings in a little
    const sleeve = path([...cap, [R + 14, 100], [R + 19, 205], [R + 14, 312], [R + 19, 400], [R + 27, 505, 1], [-R - 20, 505, 1], [-R - 12, 410], [-R - 3, 322], [-R + 6, 215], [-R + 2, 100]].map(fore));
    const foreOn = () => { g.save(); g.translate(0, EL); g.rotate(BEND); g.translate(0, -EL); };
    // ---- the hand first (the cuff covers its wrist)
    const HL = HAND, FW = FINGER, hw = R + 14;
    foreOn();
    const shadeBack = (back, y0) => {
      inside(g, back, () => { soft(g, ell(-lx * 80, y0 + 110, 76, 70), rgba(C.hand[2], .6), 24); soft(g, ell(0, y0 + 20, 170, 22), rgba(C.hand[2], .9), 9);   // the cuff's shadow
        wrapLine(g); for (const y of [y0 + 62, y0 + 96, y0 + 130]) { g.beginPath(); g.moveTo(-hw - 20, y + 5); g.quadraticCurveTo(0, y + 18, hw + 24, y - 3); g.stroke(); } });
    };
    if (s > 0) {                                                                      // open hand: four spread fingers and the thumb
      finger(g, -hw + 10, 640, 46, HL * .5, FW * 1.14, lx, 1);                        // thumb, toward the body
      const back = path([[-hw + 4, 560], [hw, 560], [hw + 12, 650], [hw + 2, 730], [70, 752], [0, 757], [-70, 752], [-hw - 4, 726], [-hw - 8, 650]]);
      ink(g, back, FINE * 2.2); fill(g, back, lin(g, lx * hw, 560, -lx * hw, 760, three(C.hand, 0, .45, 1))); shadeBack(back, 580); ink(g, back, FINE * 1.1);
      const fs = [[-96, 716, 9, HL * .5, FW], [-33, 728, 3, HL * .585, FW * 1.04], [32, 728, -3, HL * .54, FW], [95, 714, -11, HL * .42, FW * .9]];
      for (const [i, [fx, fy, a, len, w]] of fs.entries()) finger(g, fx, fy, a, len, w, lx, i);
    } else {                                                                          // a loose fist: the back of the hand, four curled fingers, the thumb across them
      const fist = path([[-hw + 2, 560], [hw, 560], [hw + 16, 650], [hw + 14, 756], [118, 812], [90, 832], [63, 816, 1], [34, 840], [4, 821, 1], [-26, 840], [-56, 819, 1], [-84, 832], [-112, 810], [-hw - 10, 750], [-hw - 8, 650]]);
      ink(g, fist, FINE * 2.2); fill(g, fist, lin(g, lx * hw, 560, -lx * hw, 840, three(C.hand, 0, .45, 1))); shadeBack(fist, 580);
      inside(g, fist, () => {
        soft(g, ell(0, 842, 150, 26), rgba(C.hand[2], .85), 12);                                                             // the curled fingers turn under
        for (const [x, y] of [[63, 816], [4, 821], [-56, 819]]) brush(g, [[x, y + 4], [x - 2, y - 34], [x + 3, y - 66]], FINE * 1.3, FINE * 1.1, 1.5, INK);   // between the fingers
        brush(g, [[-hw - 6, 744], [-50, 756], [40, 755], [hw + 16, 740]], 2, FINE * .9, 2, rgba(C.handline, .9));            // the row of knuckles
        wrapLine(g); for (const [x0, x1, y] of [[66, 140, 790], [8, 60, 798], [-52, 2, 798], [-120, -60, 790]]) { g.beginPath(); g.moveTo(x0, y - 2); g.quadraticCurveTo((x0 + x1) / 2, y + 9, x1, y - 3); g.stroke(); }
      });
      ink(g, fist, FINE * 1.1);
      finger(g, -hw + 14, 628, -13, 178, FW * 1.16, lx, 1);                           // the thumb lies down the inner side, over the fingers
    }
    g.restore();
    // ---- the sleeve: flat cloth with drawn folds
    ink(g, sleeve, INL); fill(g, sleeve, lin(g, lx * (R + 40), -80, -lx * (R + 70), 520, three(C.sleeve, 0, .5, 1)));
    inside(g, sleeve, () => {
      soft(g, ell(lx * 30, -10, 80, 70), rgba(C.sleeve[0], .3), 40);                                                         // light on the shoulder
      soft(g, ell(0, 264, 150, 22), 'rgba(6,6,16,.7)', 12);                                                                  // the armband's shadow
      foreOn(); soft(g, ell(0, 500, 170, 26), 'rgba(6,6,16,.6)', 14); g.restore();
      // elbow creases: drawn folds, not a rounded tube
      soft(g, path([[-R - 14, 300], [10, 330], [44, 374], [-R - 14, 354]]), 'rgba(6,6,16,.55)', 12);
      brush(g, [[-R - 2, 318], [-40, 334], [22, 368]], 3, FINE * 1.2, 1.5, rgba(INK, .9));
      brush(g, [[-R - 4, 374], [-58, 382], [-18, 404]], 2.5, FINE, 1.5, rgba(INK, .8));
      brush(g, [[R + 16, 336], [78, 352], [50, 382]], 2.5, FINE, 1.5, rgba(INK, .75));
      soft(g, path([[-R - 8, 394], [-20, 406], [-R - 10, 444]]), rgba(C.sleeve[0], .32), 12);
      edge(g, sleeve, -10 * lx, 11, rgba(C.sleeve[0], .8), 2); edge(g, sleeve, -5 * lx, 6, rgba(C.rimline, .4), 1.5);        // a clear strip of light along the lit edge
    });
    // ---- the maroon armband and its badge
    const b0 = R + 13, b1 = R + 20, band = path([[-b0 - 1, 98, 1], [-40, 108], [40, 109], [b0 + 5, 96, 1], [b1 + 6, 166], [b1 + 5, 236, 1], [40, 252], [-40, 251], [-b1 + 2, 240, 1], [-b0 - 5, 168]]);
    ink(g, band, INL); fill(g, band, lin(g, lx * b1, 100, -lx * b1, 250, three(C.maroon, 0, .45, 1)));
    inside(g, band, () => {
      soft(g, path([[-lx * 40, 90], [-lx * 160, 90], [-lx * 160, 262], [-lx * 72, 262]]), rgba(C.maroonDeep[2], .65), 22);
      soft(g, ell(lx * 66, 150, 50, 50), rgba(C.maroon[0], .5), 24);
      softLine(g, path([[-b1 - 8, 222], [-40, 234], [40, 235], [b1 + 10, 219]], false), rgba(C.maroonDeep[2], .9), FINE, .6);   // the hem seam
      edge(g, band, 0, 9, rgba(C.maroon[0], .7), 4);
    });
    { g.save(); g.scale(s, 1); badge(g, s * 8, 170, 90, s > 0 ? 4 : -5, s > 0 ? 'cross' : 'hook'); g.restore(); }             // marks are not mirrored
    // ---- the grey cuff with two black buttons down its outer side
    foreOn();
    const cw = R + 25, cuff = path([[-cw + 6, 466, 1], [-40, 460], [40, 459], [cw + 2, 464, 1], [cw + 10, 535], [cw + 9, 598, 1], [40, 613], [-40, 613], [-cw - 1, 601, 1], [-cw - 2, 535]]);
    ink(g, cuff, INL); fill(g, cuff, lin(g, lx * cw, 460, -lx * cw, 620, three(C.cuff, 0, .5, 1)));
    inside(g, cuff, () => {
      soft(g, path([[-lx * 30, 450], [-lx * 180, 450], [-lx * 180, 630], [-lx * 56, 630]]), rgba(C.cuff[2], .9), 16);         // its shaded third
      soft(g, ell(0, 616, 160, 16), rgba(C.cuff[2], .8), 8);
      edge(g, cuff, 0, 8, 'rgba(255,255,255,.65)', 3);
      for (const [x, y, a] of [[-86, 500, .5], [-72, 494, .5], [-12, 580, -.3], [4, 584, -.3], [20, 498, .4]]) brush(g, [[x, y], [x + 5 * Math.cos(a), y + 9], [x + 3, y + 20]], 1.5, FINE * .75, 1.2, rgba('#3a3656', .8));   // little crease ticks
    });
    for (const [x, y] of [[cw - 50, 504], [cw - 45, 562]]) button(g, x, y, 16, ['#4a4f6c', '#262840', '#15141f'], false);
    g.restore();
    return c;
  }

  // ==================================================================================================================
  // HEAD  (cap, horns, hair, ears, beard, face) in four expressions on one identical outline
  // ==================================================================================================================
  const EYE = [108, 420];
  const hairGrad = g => lin(g, -300, 180, 320, 780, three(C.hair, 0, .4, 1));
  function horn(g, s) {
    const d = s < 0 ? 1 : 0;
    const cl = even(sample(flip([[186, 252], [212, 166], [270, 98 - d * 4], [358, 68], [444, 48 + d * 6], [510, -8], [548 - d * 10, -94 + d * 8]], s), false, 16), 90);
    const wf = t => 126 * Math.pow(1 - Math.pow(t, 1.7), .9) + .5, shape = ribbon(cl, wf);
    ink(g, shape, INL); fill(g, shape, lin(g, s * 200, 40, s * 320, 260, three(C.horn, 0, .5, 1)));
    inside(g, shape, () => {
      const [Lf, Rt] = sides(cl, wf), up = s > 0 ? Rt : Lf, lo = s > 0 ? Lf : Rt;                                           // upper and lower edge of the horn
      const upl = new Path2D(); upl.moveTo(up[4][0], up[4][1]); for (let k = 5; k < 86; k++) upl.lineTo(up[k][0], up[k][1]);
      const lol = new Path2D(); lol.moveTo(lo[4][0], lo[4][1]); for (let k = 5; k < 86; k++) lol.lineTo(lo[k][0], lo[k][1]);
      softLine(g, lol, rgba(C.horn[2], .7), 40, 12); softLine(g, moved(upl, M(0, 13)), rgba(C.horn[0], .9), 9, 2.5);
      for (const [a, b] of [[.14, .23], [.305, .39]]) {                                                                     // two white stripes at the base
        const st = ribbon(cl, t => wf(t) + 6, a, b);
        fill(g, st, lin(g, s * 180, 60, s * 330, 250, three(C.white, 0, .45, 1)));
        inside(g, st, () => { softLine(g, lol, rgba(C.white[2], .95), 46, 7); });
        ink(g, st, FINE * 1.3);
      }
    });
  }
  function paintHeadBase() {
    const [c, g] = mk();
    for (const s of [-1, 1]) horn(g, s);
    // ---- hair and beard as one dark mass: two rounded lobes of hair on top, the beard a broad rounded jaw (measured exponent) with a tufted edge
    const a = HEADW / 2 + 36, yw = 548, dep = 216, n = JAW, nT = 15, tuft = [];
    const at = (ph) => [a * Math.sign(Math.cos(ph)) * Math.pow(Math.abs(Math.cos(ph)), 2 / n), yw + dep * Math.pow(Math.sin(ph), 2 / n)];
    const cusp = []; for (let k = 0; k <= nT; k++) cusp.push(Math.PI * (k + (k > 0 && k < nT ? (rnd() - .5) * .2 : 0)) / nT);
    const nrm = ph => [Math.cos(ph), Math.sin(ph) * 1.05];
    for (let k = 0; k <= nT; k++) {                                            // each tuft: a valley, a full curve out to a point that droops, straight back in
      const q = at(cusp[k]); tuft.push([q[0], q[1], 1]);
      if (k < nT) {
        const pa = cusp[k], pb = cusp[k + 1], right = (pa + pb) / 2 < Math.PI / 2, f = right ? .7 : .3, o = 23 + rnd() * 9;
        const tp = at(pa + (pb - pa) * f), bp = at(pa + (pb - pa) * (1 - f) * (right ? 1.1 : .9)), tn = nrm(pa + (pb - pa) * f), bn = nrm(pa + (pb - pa) * (1 - f));
        const tip = [tp[0] + tn[0] * o, tp[1] + tn[1] * o + 7, 1], bul = [bp[0] + bn[0] * o * .66, bp[1] + bn[1] * o * .66];
        if (right) tuft.push(bul, tip); else tuft.push(tip, bul);
      }
    }
    const lobeR = [[0, 196], [112, 170], [208, 178], [270, 220], [300, 288], [298, 364], [304, 438], [a - 6, 500]];
    const lobeL = [[-(a - 4), 500], [-308, 436], [-302, 360], [-306, 284], [-274, 214], [-210, 174], [-112, 168]];
    const mass = path([...lobeR, ...tuft, ...lobeL]);
    ink(g, mass, INL); fill(g, mass, hairGrad(g));
    // ---- the pointed ears
    const ears = [];
    for (const s of [-1, 1]) {
      const d = s < 0 ? 5 : 0;
      const ear = path(flip([[210, 366], [264, 334], [316, 304], [358 + d, 272 - d, 1], [343, 338], [316, 402], [274, 448], [216, 466]], s)); ears.push(ear);
      ink(g, ear, INL); fill(g, ear, lin(g, s * 220, 300, s * 350, 450, [[0, s < 0 ? C.skin[0] : C.skin[1]], [.6, C.skin[1]], [1, C.skin[2]]]));
      inside(g, ear, () => {
        const inner = path(flip([[246, 388], [282, 352], [330 + d, 310, 1], [312, 374], [278, 416], [248, 432]], s));
        fill(g, inner, lin(g, s * 240, 320, s * 320, 440, [[0, C.skin[2]], [1, '#a96a52']])); ink(g, inner, FINE * .9, C.skinline);
        soft(g, ell(s * 216, 410, 34, 70), rgba('#8a4a40', .6), 14); edge(g, ear, -5, -7, rgba(C.skin[2], .6), 4);
      });
    }
    // ---- the face: a wide stern man's face, full in the cheek, broad in the chin
    const face = path(sym([[0, 212], [150, 220], [224, 300], [234, 420], [228, 512], [198, 594], [132, 652], [0, 682]]));
    fill(g, face, rad(g, -20, 440, 340, [[0, C.skin[0]], [.55, C.skin[1]], [1, C.skin[2]]], -76, 400));
    inside(g, face, () => {
      soft(g, ell(0, 250, 250, 50), rgba('#7a3a34', .5), 24);                                                              // the cap and hair shade the brow
      soft(g, path([[150, 350], [244, 350], [244, 684], [80, 684], [150, 580]]), rgba(C.skin[2], .6), 30);                  // the far cheek turns from the light
      soft(g, ell(-138, 512, 66, 54), 'rgba(255,238,204,.5)', 28);                                                          // light on the near cheek
      soft(g, ell(0, 672, 140, 26), rgba('#8a4038', .5), 16);
    });
    // ---- front hair: a widow's peak and a lock down each side of the face; then the beard over the jaw, jagged points climbing onto the chin
    const fin = [[184, 594, 1], [208, 516], [216, 424], [210, 340], [186, 270], [136, 234], [62, 248], [0, 300, 1], [-62, 250], [-138, 236], [-188, 272], [-212, 342], [-217, 424], [-210, 516], [-186, 594, 1]];
    const jag = [[184, 594, 1], [168, 626], [144, 656, 1], [108, 628, 1], [72, 670, 1], [38, 632, 1], [4, 676, 1], [-32, 630, 1], [-66, 672, 1], [-104, 634, 1], [-144, 654, 1], [-170, 626], [-186, 594, 1]];
    const frontHair = path([...fin, [-258, 594], [-272, 430], [-258, 250], [0, 200], [258, 250], [272, 430], [258, 594]]);
    const beardFront = path([...jag, [-258, 594], [-170, 735], [0, 752], [170, 735], [258, 594]]);
    fill(g, frontHair, hairGrad(g)); fill(g, beardFront, hairGrad(g));
    // all the hair is shaded in one pass, kept off the face and the ears
    const win = path([...fin, ...jag.slice(1, -1).reverse()]);
    g.save(); g.clip(mass); { const holes = new Path2D(); holes.rect(-3000, -3000, 6000, 6000); holes.addPath(win); for (const e of ears) holes.addPath(moved(e, M(0, 0))); g.clip(holes, 'evenodd'); }
    {
      soft(g, ell(-214, 236, 70, 50), rgba(C.hair[0], .7), 30); soft(g, ell(232, 232, 46, 40), rgba(C.hair[0], .35), 26);    // sheen on the lobes
      soft(g, ell(-270, 600, 56, 120), rgba(C.hair[0], .5), 36);                                                             // and down the lit side of the beard
      soft(g, path([[150, 520], [380, 480], [380, 800], [40, 800]]), rgba(C.hair[2], .85), 46);
      soft(g, ell(0, 250, 250, 50), 'rgba(6,5,16,.8)', 20);                                                                  // under the cap's brim
      soft(g, ell(0, 700, 150, 40), rgba(C.hair[0], .22), 26);
      edge(g, mass, 11, 14, rgba(C.hair[0], .7), 6);
      for (let k = 1; k < nT; k++) {                                                                                         // thin creases between the tufts
        const q = tuft[3 * k], ph = cusp[k], ix = -Math.cos(ph), iy = -Math.sin(ph), L = 30 + rnd() * 26, bend = (rnd() - .5) * 20;
        brush(g, [[q[0], q[1]], [q[0] + ix * L * .5 + iy * bend * .4, q[1] + iy * L * .5 - ix * bend * .4], [q[0] + ix * L, q[1] + iy * L]], FINE * 1.4, FINE, 1.2, rgba(INK, .9));
        if (k % 2) brush(g, [[q[0] + ix * 8 - iy * 9, q[1] + iy * 8 + ix * 9], [q[0] + ix * L * .7 - iy * 12, q[1] + iy * L * .7 + ix * 12]], 2.5, 3, 1, rgba(C.hair[0], .55));
      }
      brush(g, [[206, 306], [230, 372], [234, 440], [228, 516], [213, 570]], 2, 7, 2, rgba('#a9aecb', .7)); brush(g, [[-208, 308], [-232, 374], [-236, 440], [-230, 516], [-215, 570]], 2, 8, 2, rgba('#a9aecb', .95));   // the pale shine down each lock
      brush(g, [[-284, 330], [-290, 400], [-284, 470]], 3, 7, 2, rgba(C.hair[0], .6)); brush(g, [[284, 346], [288, 400], [284, 452]], 2, 5, 2, rgba(C.hair[0], .35));
    }
    g.restore();
    ink(g, path(fin, false), FINE * 1.5); ink(g, path(jag, false), FINE * 1.5);
    // ---- the nose (the same in every expression): long, drawn with a shadow plane and thin lines
    inside(g, face, () => {
      soft(g, path([[8, 404], [36, 474], [54, 524], [20, 540], [4, 492]]), rgba('#a8563c', .42), 9);
      soft(g, ell(4, 552, 58, 10), rgba('#8a4038', .45), 7);
    });
    brush(g, [[20, 410], [25, 466], [36, 502], [50, 524], [40, 540]], 2.5, FINE * 1.15, FINE, C.skinline);
    brush(g, [[40, 540], [17, 534], [0, 546], [-17, 534], [-38, 540]], FINE, FINE * 1.3, FINE, C.skinline);
    brush(g, [[-38, 540], [-48, 524], [-36, 504]], FINE, FINE, 2, C.skinline);
    brush(g, [[-18, 414], [-20, 452]], 2, FINE * .9, 1.5, rgba(C.skinline, .7));
    // ---- the staff cap: tilted a little, a gold winged badge, a glossy peak
    g.save(); g.translate(0, 170); g.rotate(-2.2 * DEG); g.scale(1.05, 1); g.translate(0, -170);
    const crown = path(sym([[0, 0], [114, 9], [190, 44], [208, 86, 1], [172, 138], [156, 180, 1], [0, 196]]));
    ink(g, crown, INL); fill(g, crown, lin(g, -200, 0, 200, 200, three(C.cap, 0, .45, 1)));
    inside(g, crown, () => {
      soft(g, ell(-110, 54, 90, 40), rgba(C.cap[0], .6), 30); soft(g, ell(0, 164, 220, 30), 'rgba(4,4,12,.7)', 14);
      soft(g, path([[90, 0], [230, 20], [230, 200], [130, 200]]), rgba(C.cap[2], .7), 30);
      edge(g, crown, 9, 12, rgba(C.cap[0], .85), 5);
    });
    const peak = path([[-166, 162, 1], [-86, 176], [0, 184], [86, 176], [166, 160, 1], [138, 208], [76, 238], [0, 250], [-76, 239], [-140, 210]]);
    ink(g, peak, INL); fill(g, peak, lin(g, -160, 164, 150, 252, three(C.cap, 0, .5, 1)));
    inside(g, peak, () => {
      soft(g, path([[-136, 190], [-58, 208], [-30, 234], [-108, 226]]), 'rgba(205,215,245,.85)', 7);                        // the gloss on the peak
      soft(g, ell(60, 234, 90, 16), rgba(C.cap[2], .8), 8); edge(g, peak, 6, 8, rgba(C.cap[0], .8), 3);
    });
    const cordCap = [[-162, 162], [-86, 174], [0, 181], [86, 174], [162, 160]];
    brush(g, cordCap, 12, 14, 12, INK); brush(g, cordCap, 5, 6.5, 5, C.gold[1]); brush(g, cordCap.map(([x, y]) => [x, y - 1.6]), 1.5, 2.2, 1.5, C.gold[0]);
    // the badge: a disc between two wings, three dots over it
    g.save(); g.translate(0, -8);
    for (const s of [-1, 1]) {
      const wing = path(flip([[22, 78], [64, 58], [118, 44, 1], [94, 72], [112, 78, 1], [84, 96], [96, 108, 1], [56, 120], [22, 118]], s));
      ink(g, wing, FINE * 2.4); fill(g, wing, lin(g, s * 20, 44, s * 110, 124, three(C.gold, 0, .5, 1)));
      inside(g, wing, () => { brush(g, flip([[34, 92], [70, 82], [98, 72]], s), 2, FINE * .8, 1.5, rgba('#6b5220', .9)); brush(g, flip([[34, 106], [64, 101], [84, 96]], s), 2, FINE * .8, 1.5, rgba('#6b5220', .9)); });
    }
    const disc = ell(0, 96, 32, 31); ink(g, disc, FINE * 2.4); fill(g, disc, rad(g, 0, 96, 44, three(C.gold, 0, .55, 1), -9, 86));
    g.strokeStyle = '#3a2c14'; g.lineWidth = FINE * 1.1; g.stroke(ell(0, 96, 19, 18.5)); g.lineCap = 'butt'; g.lineWidth = FINE * 1.25; g.beginPath(); g.moveTo(0, 83); g.lineTo(-1, 110); g.moveTo(-11, 93); g.lineTo(11, 92); g.stroke(); g.lineCap = 'round';
    for (const [x, y] of [[-23, 50], [0, 43], [23, 49]]) { const dt = ell(x, y, 5.6, 5.6); ink(g, dt, FINE * 1.6); fill(g, dt, C.gold[0]); }
    g.restore(); g.restore();
    // ---- on the face in every expression: the dusky rings round the eyes and the blue tear lines
    for (const s of [-1, 1]) {
      const ex = s * EYE[0], ey = EYE[1] + (s > 0 ? -2 : 0), ring = ell(ex, ey, 49, 47, s * -.1);
      const tear = path(flip([[70, 458, 1], [87, 464, 1], [76, 498], [61, 532, 1], [61, 494]], s));
      ink(g, tear, FINE * 1.6); fill(g, tear, lin(g, 0, 458, 0, 530, three(C.tear, 0, .5, 1)));
      brush(g, flip([[96, 468], [89, 490], [81, 508]], s), 5, 6, 2, INK); brush(g, flip([[96, 468], [89, 490], [81, 508]], s), 2.2, 3, 1, C.tear[0]);
      ink(g, ring, FINE * 1.8); fill(g, ring, rad(g, ex, ey, 60, three(C.ring, 0, .6, 1), ex - 14, ey - 16));
      inside(g, ring, () => soft(g, ell(ex, ey - 40, 60, 22), 'rgba(40,14,50,.6)', 9));
    }
    return c;
  }
  // the parts that change: eyes, brows, mouth
  function features(g, ex) {
    const open = ex !== 'blink', angry = ex === 'shout' ? 1 : ex === 'talk' ? .6 : .4;
    for (const s of [-1, 1]) {
      const x = s * EYE[0], y = EYE[1] + (s > 0 ? -2 : 0);
      if (open) {
        const wh = ell(x, y + 1, 36, 34.5);
        ink(g, wh, FINE * 2); fill(g, wh, rad(g, x, y, 46, [[0, '#ffffff'], [.6, '#f4f2fa'], [1, '#cfcae2']], x - 8, y + 10));
        inside(g, wh, () => soft(g, ell(x, y - 36, 48, 20), 'rgba(70,48,112,.55)', 7));                                     // the brow's shade on the eye
        fill(g, ell(x - s * 1, y + 3, 10.5, 11), '#17122a'); fill(g, ell(x - s * 1 - 3.5, y - 1.5, 3.2, 3.2), 'rgba(255,255,255,.92)');   // a small hard pupil
      } else {
        const lid = ell(x, y + 1, 36, 34.5); ink(g, lid, FINE * 2); fill(g, lid, lin(g, 0, y - 34, 0, y + 36, [[0, C.skin[1]], [1, C.skin[0]]]));
        inside(g, lid, () => soft(g, ell(x, y - 30, 48, 22), 'rgba(90,40,70,.5)', 8));
        brush(g, [[x - 35, y + 4], [x - 14, y + 18], [x + 12, y + 19], [x + 35, y + 5]], 5, 9.5, 5, INK);                   // the shut lid: one plain heavy line
      }
      // angry brows: plain wedges, heavy toward the middle and low there
      const lift = (1 - angry) * 8;
      brush(g, [[x + s * 68, y - 62 + lift * .4], [x + s * 8, y - 52 + lift * .6], [x - s * 62, y - 22 - angry * 5 + lift * .3]], 5, 14, 15, INK);
    }
    brush(g, [[-14, 372], [-10, 388], [-14, 402]], 1.5, FINE * .9, 1.5, C.skinline); brush(g, [[14, 370], [11, 387], [16, 400]], 1.5, FINE * .9, 1.5, C.skinline);   // frown lines
    // ---- mouth
    const lipFill = (p, y0, y1) => { ink(g, p, FINE * 2); fill(g, p, lin(g, -60, y0, 40, y1, three(C.lip, 0, .5, 1))); };
    g.save(); g.translate(2, -26); g.rotate(-.012); g.scale(1.08, 1);                                                       // the mouth shapes below were drawn 26 px lower and a little narrower
    if (ex === 'neutral' || ex === 'blink') {
      const lips = path([[-96, 620, 1], [-48, 604], [0, 607], [48, 603], [98, 618, 1], [50, 627], [0, 630], [-48, 628]]);
      lipFill(lips, 598, 632); inside(g, lips, () => soft(g, ell(10, 633, 84, 8), rgba(C.lip[2], .8), 4));
      brush(g, [[-97, 621], [-48, 610], [0, 612], [48, 609], [99, 619]], 5, 9, 5, INK);                                     // the shut line, corners down
      brush(g, [[-42, 648], [0, 652], [42, 647]], 1.5, FINE * .8, 1.5, rgba(C.skinline, .7));
    } else {
      const big = ex === 'shout';
      const outer = big ? path([[-104, 592, 1], [-52, 577], [0, 584], [52, 576], [106, 590, 1], [98, 626], [78, 652], [32, 662], [-30, 663], [-76, 653], [-97, 627]])
                        : path([[-92, 602, 1], [-46, 591], [0, 596], [46, 590], [94, 600, 1], [84, 626], [60, 641], [22, 646], [-22, 647], [-60, 642], [-84, 627]]);
      const inner = big ? path([[-86, 600, 1], [-44, 590], [0, 596], [44, 589], [88, 598, 1], [81, 623], [64, 642], [26, 649], [-26, 650], [-62, 643], [-80, 624]])
                        : path([[-76, 608, 1], [-40, 601], [0, 605], [40, 600], [78, 606, 1], [70, 622], [50, 631], [18, 635], [-18, 636], [-50, 632], [-70, 623]]);
      lipFill(outer, big ? 577 : 590, big ? 663 : 647);
      inside(g, outer, () => edge(g, outer, 4, 6, 'rgba(255,226,196,.55)', 2));
      fill(g, inner, rad(g, 0, big ? 622 : 618, 94, three(C.mouth, 0, .6, 1)));
      inside(g, inner, () => {
        const tg = big ? ell(4, 651, 56, 23) : ell(2, 641, 46, 13); fill(g, tg, lin(g, 0, big ? 628 : 628, 0, big ? 652 : 641, three(C.tongue, 0, .5, 1))); ink(g, tg, FINE * .8, rgba('#6a1834', .9));
        // pointed teeth: a row hanging from the top, and for the shout a row standing along the bottom
        const th = big ? 26 : 16, n1 = 5, w1 = big ? 32 : 28, yT = x => (big ? 594 : 603) + 3 * Math.cos(x / 30);
        const up = [[-96, 566, 1], [96, 566, 1]];
        for (let k = n1 - 1; k >= 0; k--) { const x = (k - (n1 - 1) / 2) * w1 + 1; up.push([x + w1 / 2, yT(x + w1 / 2) + 3, 1], [x + (k % 2 ? 1.5 : -1), yT(x) + th + (k === 2 ? 2 : 0), 1]); }
        up.push([-(n1 / 2) * w1 + 1, yT(-80) + 3, 1]);
        const upp = path(up); fill(g, upp, lin(g, 0, 590, 0, 630, three(C.tooth, 0, .4, 1))); ink(g, upp, FINE * .9);
        if (big) { const lo = [[-86, 680, 1]], n2 = 4, w2 = 32;
          for (let k = 0; k < n2; k++) { const x = (k - (n2 - 1) / 2) * w2 - 1; lo.push([x - w2 / 2, 649, 1], [x + (k % 2 ? -1.5 : 1), 627 - (k === 1 ? 2 : 0), 1]); }
          lo.push([(n2 / 2) * w2 - 1, 649, 1], [86, 680, 1]); const lop = path(lo); fill(g, lop, lin(g, 0, 624, 0, 652, three(C.tooth, 0, .5, 1))); ink(g, lop, FINE * .9); }
        soft(g, ell(0, big ? 594 : 602, 94, 7), 'rgba(30,6,20,.45)', 4);
      });
      ink(g, inner, FINE * 1.5);
    }
    g.restore();
  }

  // ==================================================================================================================
  // build, outline, cut, compose
  // ==================================================================================================================
  const grow = OUT - INL / 2;                                 // each shape's own line already puts half an inner line outside it
  const done = {};                                            // name -> { c: canvas cut to its box, x0, y0 }
  const put = (name, full, box) => { const b = box || bbox(full); done[name] = { c: crop(full, b), x0: b[0], y0: b[1] }; };
  put('wings', outlined(paintWings(), grow));
  put('body', outlined(paintBody(), grow));
  put('arm_l', outlined(paintArm(-1), grow));
  put('arm_r', outlined(paintArm(1), grow));
  const headBase = outlined(paintHeadBase(), grow), hbox = bbox(headBase);
  for (const ex of ['neutral', 'talk', 'shout', 'blink']) {
    const c = new OffscreenCanvas(W, HC), g = c.getContext('2d'); g.drawImage(headBase, 0, 0); g.setTransform(1, 0, 0, 1, CX, TOP); g.lineJoin = 'round'; g.lineCap = 'round';
    features(g, ex); put('head_' + ex, c, hbox);
  }
  // the cap's top (for the rig): the first opaque row of the head near the centre line
  let capTop = TOP; { const hd = done.head_neutral, d = hd.c.getContext('2d').getImageData(CX - hd.x0 - 40, 0, 80, hd.c.height).data; outer: for (let y = 0; y < hd.c.height; y++) for (let x = 0; x < 80; x++) if (d[(y * 80 + x) * 4 + 3] > 128) { capTop = y + hd.y0; break outer; } }
  function compose(spec, bg = '#5a82aa') {
    const c = new OffscreenCanvas(W, HC), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, HC);
    for (const [name, deg, pivot] of spec) { const p = done[name]; g.save(); if (deg) { const px = CX + pivot[0], py = TOP + pivot[1]; g.translate(px, py); g.rotate(deg * DEG); g.translate(-px, -py); } g.drawImage(p.c, p.x0, p.y0); g.restore(); }
    return c;
  }
  const preview = compose([['wings'], ['body'], ['arm_l'], ['arm_r'], ['head_shout']]);
  const poses = compose([['wings'], ['body'], ['arm_l', 25, PIV.arm_l], ['arm_r', -150, PIV.arm_r], ['head_talk', 6, PIV.head]]);
  const out = { parts: {}, capTop };
  for (const [k, v] of Object.entries(done)) out.parts[k] = { b64: await png(v.c), x0: v.x0, y0: v.y0, w: v.c.width, h: v.c.height };
  out.preview = await png(preview); out.poses = await png(poses);
  return out;
};

(async () => {
  const br = await chromium.launch(), pg = await br.newPage();
  pg.on('console', m => console.log('[page]', m.text())); pg.on('pageerror', e => console.error('[page error]', e.message));
  const K = { W, HC, CX, TOP, OUT, INL, FINE, INK: SURGEON.ink, C, PIV, H, HEAD, SLEEVE, HAND, FINGER, HEADW, JAW: SURGEON.jaw_exp };
  const res = await pg.evaluate(PAINT, K);
  await br.close();
  const save = (name, b64) => fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(b64, 'base64'));
  for (const [k, p] of Object.entries(res.parts)) {
    save(k + '.png', p.b64);
    fs.writeFileSync(path.join(OUT_DIR, k + '_sheet.json'), JSON.stringify({ sheet_x0: p.x0, sheet_y0: p.y0, scale: 1 }));
  }
  save('preview.png', res.preview); save('poses.png', res.poses);
  const at = k => [CX + PIV[k][0], TOP + PIV[k][1]], joint = k => ({ pivot: at(k), at: at(k) });
  const rig = { head: joint('head'), arm_l: joint('arm_l'), arm_r: joint('arm_r'), wings: joint('wings'), char: { feet: at('feet'), top: res.capTop, height: 2.4 } };
  fs.writeFileSync(path.join(OUT_DIR, 'rig_sheet.json'), JSON.stringify(rig));
  console.log('painted', OUT_DIR, Object.keys(res.parts).length, 'parts; outline', OUT, 'px, inner', INL, 'px, fine', FINE, 'px; head', HEAD, 'of', H);
})().catch(e => { console.error(e); process.exit(1); });
