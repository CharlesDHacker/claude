// The poison warden's BODY, ARMS and WINGS, painted in code (HTML5 Canvas 2D in headless Chromium) as cut-out puppet parts,
// in OUR style: the look of the surgeon parts sheet (docs/ref/kael/surgeon_parts_sheet.jpg). That means:
//   - a very thick, even, plum-black outline round every part, and only a few thin inner lines;
//   - flat colour areas with ONE gentle gradient each; an edge light is a flat lighter STRIPE along one edge;
//   - few, bold, graphic details: flat button discs, flat badges, chunky flat hands with two or three curved lines;
//   - chibi build: a wide bell of a coat, short legs, thick sleeves, big hands; deep navy darks, never grey-black.
// No volume shading, no rim lights, no shine, no cloth wrinkles, no texture. The head is painted by another file and is
// placed on the head pivot (about 1.2x the first version's head), so the collar area is kept clean and readable.
//   node tools/rick/chars/warden_body.js OUT_DIR
// Writes wings.png, body.png, arm_l.png, arm_r.png (all in one shared "sheet pixel" space, in their assembled rest
// positions), a NAME_sheet.json per part, rig_sheet.json, preview.png and poses.png.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT_DIR = process.argv[2];
if (!OUT_DIR) { console.error('usage: node warden_body.js OUT_DIR'); process.exit(1); }
fs.mkdirSync(OUT_DIR, { recursive: true });

// ------------------------------------------------------------------------------------------------------------------
// Sizes. The sheet space is the first version's: the old cap top at y = TOP, the soles 2000 px below it, the centre
// line at x = CX. The new head is larger, so the figure's top is higher than TOP (see HEAD_K below).
// ------------------------------------------------------------------------------------------------------------------
const H = 2000;                                        // old cap top to soles, in sheet px
const W = 2300, HC = 2290, CX = 1150, TOP = 190;       // sheet size; the character's centre line; the y of the old cap top
const PIV = { head: [0, 672], arm_l: [-365, 775], arm_r: [365, 775], wings: [0, 900], feet: [0, H] };   // local to (CX, TOP)
const HEAD_K = 1.2;                                    // the separate head is about this much larger than the first version's
const OUT = 20;                                        // outer outline: about 2.4% of the new head's width, as on the surgeon sheet
const MID = 11;                                        // the line where one big shape lies on another (collar, armband, belt)
const FINE = 7;                                        // the few thin inner lines: about a third of the outline
const R = 108;                                         // half the sleeve's thickness = the radius of the arm's shoulder cap
const C = {
  ink: '#150d28',                                      // plum-black, never pure black
  coat: ['#2b3460', '#1b2040'],                        // "black" cloth = deep navy; top of the gradient, bottom of it
  collar: ['#323c6c', '#242b50'],
  sleeve: ['#2e3765', '#1e2444'],
  inside: '#14162a',                                   // the back of the collar, behind the neck
  trim: '#6170aa',                                     // the flat lighter stripe along coat edges (the surgeon coat's trim colour)
  fold: '#131629',
  wing: ['#3a2c66', '#261c48'], wingTrim: '#6a5aa8',
  trouser: ['#3e4363', '#2c304a'],
  boot: ['#23222f', '#17161f'], bootHi: '#4b4b5d',
  maroon: ['#9c3556', '#832b48'], shirt: ['#6c2340', '#591b34'],
  yellow: '#f6c531',
  gold: '#ead68c',
  brown: ['#9c6236', '#85522c'],
  button: '#9ba1ba',
  cuff: ['#bdbad5', '#a3a0c0'],
  hand: ['#b6cfe8', '#94afd3'],
  tie: ['#2b2f4b', '#1c1f34'],
  dot: '#1c1a2b',
};

// ==================================================================================================================
// Everything below runs in the page.
// ==================================================================================================================
const PAINT = async (K) => {
  const { W, HC, CX, TOP, OUT, MID, FINE, C, PIV, R } = K, INK = C.ink;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  // ---------------------------------------------------------------- helpers
  function mk() { const c = new OffscreenCanvas(W, HC), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, CX, TOP); g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g]; }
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
  const poly = (pts, closed = true) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) p.lineTo(pts[k][0], pts[k][1]); if (closed) p.closePath(); return p; };
  const band = (pts, w) => { const cl = even(sample(pts, false, 16), 60), [Lf, Rt] = sides(cl, () => w); return poly([...Lf, ...Rt.reverse()]); };   // a band of even width along a curve
  // the stretch of a closed outline between two of its points, as a polyline (for a stripe along that edge)
  const stretch = (pts, i0, i1) => poly(sample(pts, true, 16).slice(i0 * 16, i1 * 16 + 1), false);
  const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
  const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const moved = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };
  const M = (x, y, rotDeg = 0, sx = 1, sy = 1) => new DOMMatrix().translate(x, y).rotate(rotDeg).scale(sx, sy);
  // the one gentle gradient a flat area gets: from tone[0] at (x0, y0) to tone[1] at (x1, y1)
  const grad = (g, x0, y0, x1, y1, tone) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, tone[0]); q.addColorStop(1, tone[1]); return q; };
  const fill = (g, p, style) => { g.fillStyle = style; g.fill(p); };
  function inside(g, clip, fn) { g.save(); g.clip(clip); fn(); g.restore(); }
  // a shape laid on what is already painted: a dark line of width w round it (drawn only where it lies on paint, so the
  // part's silhouette stays exact for the outer outline), then its flat fill
  function over(g, p, style, w = MID) {
    if (w) { g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = INK; g.lineWidth = 2 * w; g.stroke(p); g.restore(); }
    g.fillStyle = style; g.fill(p);
  }
  // a flat lighter stripe just inside a shape, along one stretch of its edge
  function stripe(g, shape, edgePath, w, col) { g.save(); g.clip(shape); g.strokeStyle = col; g.lineWidth = 2 * w; g.lineCap = 'round'; g.stroke(edgePath); g.restore(); }
  // one of the few thin inner lines
  function line(g, pts, w = FINE, col = INK) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(path(pts, false)); g.restore(); }
  const mir = pts => pts.map(([x, y, c]) => [-x, y, c]).reverse();
  const sym = half => [...half, ...mir(half).slice(1, -1)];  // a half outline (top centre, down the right side, bottom centre) made whole
  const flip = (pts, s) => pts.map(([x, y, c]) => [s * x, y, c]);

  // the outer outline: the finished part's silhouette grown evenly by w and laid underneath
  function outlined(c, w) {
    const s = new OffscreenCanvas(c.width, c.height), sg = s.getContext('2d'); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, c.width, c.height);
    const o = new OffscreenCanvas(c.width, c.height), g = o.getContext('2d'), n = 72;
    for (const r of [w, w * .55]) for (let i = 0; i < n; i++) { const a = i / n * TAU; g.drawImage(s, Math.cos(a) * r, Math.sin(a) * r); }
    g.drawImage(c, 0, 0); return o;
  }
  function bbox(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0, i = y * c.width * 4 + 3; x < c.width; x++, i += 4) if (d[i] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1];
  }
  function crop(c, [x0, y0, x1, y1]) { const o = new OffscreenCanvas(x1 - x0, y1 - y0), g = o.getContext('2d'); g.drawImage(c, -x0, -y0); return o; }
  async function png(c) { const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return btoa(s); }

  // small things used on several parts ------------------------------------------------------------------------------
  // a square badge: a flat yellow square, a dark field, one bold yellow mark
  function badge(g, x, y, size, rot, mark) {
    g.save(); g.translate(x, y); g.rotate(rot * DEG); const h = size / 2;
    over(g, rrect(-h, -h, size, size, size * .17), C.yellow, FINE);
    const q = size * .68; fill(g, rrect(-q / 2, -q / 2, q, q, size * .08), C.dot);
    g.strokeStyle = C.yellow; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = size * .13; const u = q / 2; g.beginPath();
    if (mark === 'cross') { g.moveTo(0, -.7 * u); g.lineTo(0, .7 * u); g.moveTo(-.58 * u, -.2 * u); g.lineTo(.58 * u, -.2 * u); }
    if (mark === 'fork') { g.moveTo(-.58 * u, -.3 * u); g.lineTo(.58 * u, -.3 * u); g.moveTo(0, -.7 * u); g.lineTo(0, 0); g.lineTo(-.5 * u, .66 * u); g.moveTo(0, 0); g.lineTo(.5 * u, .66 * u); }
    if (mark === 'hook') { g.moveTo(-.3 * u, -.7 * u); g.lineTo(-.3 * u, .7 * u); g.moveTo(-.3 * u, -.05 * u); g.quadraticCurveTo(.5 * u, -.1 * u, .5 * u, .7 * u); }
    g.stroke(); g.restore();
  }

  // ==================================================================================================================
  // WINGS  (behind everything): two big flat shapes with a scalloped lower edge, two thin ribs each
  // ==================================================================================================================
  function paintWings() {
    const [c, g] = mk();
    for (const s of [-1, 1]) {
      g.save(); if (s < 0) { g.translate(0, 900); g.rotate(-.02); g.translate(0, -900); }                  // the two wings are not mirror images
      const k = s < 0 ? 1.03 : 1, wrist = [684, 356];
      const pts = flip([[30, 800], [250, 644], [476, 486], [wrist[0], wrist[1], 1],                       // the arm of the wing, rising from the back
        [750, 560], [878, 850], [1016, 1176 * k, 1],                                                      // the outer edge, down to the first point
        [936, 1122], [846, 1160], [792, 1274], [774, 1380 * k, 1],                                        // three scallops
        [704, 1290], [610, 1262], [514, 1324], [474, 1424, 1],
        [400, 1330], [300, 1282], [160, 1290], [30, 1320]], s);
      const shape = path(pts);
      fill(g, shape, grad(g, 0, 380, 0, 1420, C.wing));
      stripe(g, shape, stretch(pts, 0, 3), 15, C.wingTrim);                                               // a flat lighter stripe along the top edge
      inside(g, shape, () => { for (const [tx, ty] of [[774, 1380 * k], [474, 1424]]) line(g, flip([[wrist[0] - 16, wrist[1] + 50], [(wrist[0] + tx) / 2 + 20, (wrist[1] + ty) / 2 - 8], [tx, ty - 10]], s), FINE + 2); });   // two thin ribs
      g.restore();
    }
    return c;
  }

  // ==================================================================================================================
  // BODY  (legs, boots, coat, collars, tie, cord, belt, buttons; no arms, no head)
  // ==================================================================================================================
  const beltY = x => 1354 + 16 * (1 - (x / 600) ** 2);      // the belt sags a little over the belly
  function paintBody() {
    const [c, g] = mk(); const [px, py] = PIV.arm_r;
    // ---- short legs and plain boots, tucked under the hem
    for (const s of [-1, 1]) {
      const d = s < 0 ? 10 : 0;
      const boot = path(flip([[104, 1830, 1], [318, 1830, 1], [328, 1884], [376 + d, 1910], [434 + d, 1948], [452 + d, 1986], [440 + d, 2000, 1], [96, 2000, 1], [92, 1910]], s));
      fill(g, boot, grad(g, 0, 1850, 0, 2000, C.boot));
      inside(g, boot, () => { g.save(); g.filter = 'blur(5px)'; fill(g, ell(s * (378 + d), 1946, 36, 11, s * .5), C.bootHi); g.restore(); });   // the one small soft highlight
      const leg = path(flip([[92, 1640, 1], [334, 1640, 1], [344, 1800], [326, 1852], [218, 1864], [110, 1854], [84, 1800]], s));
      over(g, leg, grad(g, 0, 1740, 0, 1870, C.trouser), OUT);
    }
    // ---- the coat: one wide bell. The shoulders are a little larger than the arms' caps, so the arms sit inside them
    const sh = []; for (let a = -122; a <= 4; a += 21) sh.push([px + (R + 12) * Math.cos(a * DEG), py + (R + 12) * Math.sin(a * DEG)]);
    const coatHalf = [[0, 640], [140, 644], [250, 660], ...sh, [500, 900], [526, 1080], [558, 1290], [592, 1480], [614, 1630], [610, 1716], [560, 1750, 1], [300, 1760], [0, 1764]];
    const coatPts = sym(coatHalf); coatPts.forEach(p => { if (p[0] < 0) { p[0] -= 6; p[1] += p[1] > 1500 ? 7 : 0; } });           // the left side sits a hair wider and lower
    const coat = path(coatPts), nh = coatHalf.length, hem = stretch(coatPts, nh - 3, nh + 1);
    over(g, coat, grad(g, 0, 660, 0, 1760, C.coat), OUT);
    const fx = y => -24 - (y - 1118) * .016;                                                                                 // the front edge of the overlapping flap
    inside(g, coat, () => {
      stripe(g, coat, hem, 17, C.trim);                                                                                      // the hem's trim
      // the front edge: a trim stripe with a thin line beside it, as on the surgeon's coat fronts
      fill(g, poly([[fx(1100) + 2, 1100], [fx(1100) + 20, 1100], [fx(1780) + 20, 1780], [fx(1780) + 2, 1780]]), C.trim);
      line(g, [[fx(1100), 1100], [fx(1780), 1780]], FINE);
      // three thin straight fold lines in the skirt
      for (const [x0, y0, x1, y1] of [[-360, 1452, -404, 1722], [330, 1448, 366, 1700], [476, 1470, 524, 1650]]) line(g, [[x0, y0], [x1, y1]], FINE, C.fold);
    });
    // ---- inside the collar: its dark back, the maroon shirt, its two collar leaves with a badge each, the tie
    fill(g, path([[-430, 590, 1], [0, 556], [430, 590, 1], [430, 700, 1], [-430, 700, 1]]), C.inside);
    const shirt = path([[430, 600, 1], [366, 760], [280, 890], [156, 1016], [0, 1100, 1], [-156, 1016], [-280, 890], [-366, 760], [-430, 600, 1]]);
    fill(g, shirt, grad(g, 0, 700, 0, 1100, C.shirt));
    inside(g, shirt, () => {
      for (const s of [-1, 1]) {
        const leaf = path(flip([[14, 800, 1], [190, 650], [440, 590, 1], [370, 760], [290, 892, 1], [120, 1012, 1], [70, 930], [32, 856]], s));
        over(g, leaf, grad(g, 0, 700, 0, 1010, C.maroon), FINE);
      }
      fill(g, shirt, grad(g, 0, 600, 0, 900, ['rgba(34,8,40,.55)', 'rgba(34,8,40,0)']));                                      // the one soft shadow: under the chin
      const blade = path([[-30, 908, 1], [32, 906, 1], [54, 1010], [14, 1086, 1], [-46, 1012]]), knot = path([[-46, 842, 1], [46, 840, 1], [34, 914, 1], [-32, 916, 1]]);
      over(g, blade, grad(g, 0, 900, 0, 1090, C.tie), FINE); over(g, knot, C.tie[0], FINE);
      badge(g, -154, 912, 86, -30, 'cross'); badge(g, 156, 910, 86, 30, 'fork');
    });
    // ---- the shoulder cord: two plain pale-gold bands looping from the shoulder to under the collar's edge
    inside(g, coat, () => {
      for (const cd of [[[-292, 900], [-288, 1016], [-246, 1118], [-176, 1170], [-104, 1150], [-56, 1104]], [[-262, 900], [-256, 1000], [-216, 1072], [-160, 1100], [-112, 1084], [-84, 1056]]]) over(g, band(cd, 24), C.gold, FINE);
    });
    // ---- the big turned-up collar: one bold flap each side, running down into the lapel, a flat trim stripe along its outer edge
    for (const s of [-1, 1]) {                                                                                                // the viewer's right side lies on top
      const d = s < 0 ? 8 : 0, tipX = s > 0 ? -22 : -8;
      const flapPts = flip([[410, 596, 1], [484, 512], [578 + d, 426 - d, 1], [574, 560], [534, 700], [452, 800], [340, 880 + d], [230, 975 + d], [110, 1050], [tipX, 1118, 1], [140, 1010], [262, 884], [346, 756]], s);
      const flap = path(flapPts);
      over(g, flap, grad(g, 0, 430, 0, 1120, C.collar)); stripe(g, flap, stretch(flapPts, 1, 9), 15, C.trim);
    }
    // ---- the belt: a flat brown band with a few segment lines, and a flat yellow buckle
    inside(g, coat, () => {
      const bt = [], bb = []; for (let x = -650; x <= 650; x += 50) { bt.push([x, beltY(x) - 35]); bb.push([x, beltY(x) + 35]); }
      const belt = poly([...bt, ...bb.reverse()]);
      over(g, belt, grad(g, 0, 1316, 0, 1406, C.brown));
      inside(g, belt, () => { for (const x of [-516, -392, -268, -148, 152, 274, 394, 512]) line(g, [[x, beltY(x) - 40], [x, beltY(x) + 40]], FINE); });
      const by = beltY(0), fr = rrect(-90, by - 58, 180, 116, 20), hole = rrect(-52, by - 24, 104, 48, 9);
      over(g, fr, C.yellow); over(g, hole, C.brown[1], FINE); over(g, rrect(-58, by - 9, 62, 18, 8), C.yellow, FINE);
      // ---- two columns of flat grey button discs
      for (const [i, y] of [1246, 1486, 1614].entries()) for (const s of [-1, 1]) over(g, ell(s * (176 + (y - 1200) * .05) + (s < 0 ? -3 : 5), y + (s > 0 ? 4 : 0) + (i % 2) * 3, 33, 33), C.button, FINE);
    });
    return c;
  }

  // ==================================================================================================================
  // ARMS  (each hangs at rest from a full round cap centred on its pivot): a thick flat sleeve, a maroon armband with
  // a badge, a grey cuff with two dots, and a chunky hand (viewer's left: a relaxed fist; viewer's right: an open hand)
  // ==================================================================================================================
  function paintArm(s) {
    const [c, g] = mk(); const [px, py] = PIV[s > 0 ? 'arm_r' : 'arm_l'];
    g.translate(px, py); g.rotate(-s * (s > 0 ? 12 : 13) * DEG); g.scale(s, 1);                     // local frame: the pivot is the origin, +y down the arm, +x away from the body
    const n = 60, cl = even(sample([[0, 0], [6, 120], [2, 250], [-24, 370], [-48, 430]], false, 16), n), [Lf, Rt] = sides(cl, t => 2 * (R + 6 * t));
    const cap = []; for (let a = 180; a <= 360; a += 6) cap.push([R * Math.cos(a * DEG), R * Math.sin(a * DEG)]);
    const sleeve = poly([...cap, ...Rt.slice(1), ...Lf.slice(1).reverse()]);
    const end = cl[n - 1], tx = end[0] - cl[n - 2][0], ty = end[1] - cl[n - 2][1], th = Math.atan2(-tx, ty);
    const foreOn = () => { g.save(); g.translate(end[0], end[1]); g.rotate(th); };                // the forearm's frame: origin at the sleeve's end, +y on down the arm
    // ---- the hand first (the cuff covers its wrist)
    foreOn();
    const tone = grad(g, 0, 90, 0, 330, C.hand);
    if (s > 0) {                                                                      // open hand: four fat fingers and the thumb behind a round palm
      for (const [fx, a, len] of [[-87, 8, 176], [-29, 3, 204], [29, -3, 192], [87, -9, 156]]) fill(g, moved(rrect(-23, 0, 46, len, 23), M(fx, 172, a)), tone);
      fill(g, moved(rrect(-27, 0, 54, 150, 27), M(-84, 108, 40)), tone);              // the thumb, on the body's side
      over(g, ell(0, 152, 114, 96), tone, OUT * .7);
      line(g, [[-44, 196], [0, 212], [50, 196]], FINE);                               // one curved line across the palm
    } else {                                                                          // a relaxed fist: one chunky rounded shape, two curved lines
      fill(g, path([[0, 64], [100, 80], [140, 160], [136, 250], [80, 302], [-20, 310], [-106, 278], [-142, 190], [-110, 88]]), tone);
      line(g, [[-8, 176], [-52, 160], [-80, 194], [-52, 228], [-14, 218]], FINE);     // the thumb's curl
      line(g, [[-96, 262], [-30, 286], [50, 270]], FINE);                             // the fold of the fingers
    }
    g.restore();
    // ---- the sleeve: flat, one gentle gradient, a flat lighter stripe along its outer edge
    over(g, sleeve, grad(g, 0, -R, 0, 430, C.sleeve), OUT * .7);
    stripe(g, sleeve, poly([...cap.slice(21), ...Rt.slice(1, 50)], false), 15, C.trim);
    // ---- the maroon armband and its badge
    const bandPts = [[-R - 8, 92, 1], [0, 102], [R + 14, 92, 1], [R + 16, 214, 1], [0, 226], [-R - 8, 214, 1]];
    over(g, path(bandPts), grad(g, 0, 92, 0, 226, C.maroon));
    { g.save(); g.scale(s, 1); badge(g, s * 6, 158, 90, s > 0 ? 4 : -5, s > 0 ? 'cross' : 'hook'); g.restore(); }             // marks are not mirrored
    // ---- the grey cuff with two dark dots
    foreOn();
    over(g, rrect(-R - 28, -26, 2 * R + 56, 116, 26), grad(g, 0, -26, 0, 90, C.cuff), OUT * .7);
    for (const y of [8, 56]) fill(g, ell(R - 22, y, 14, 14), C.dot);
    g.restore();
    return c;
  }

  // ==================================================================================================================
  // build, outline, cut, compose
  // ==================================================================================================================
  const done = {};                                            // name -> { c: canvas cut to its box, x0, y0 }
  const put = (name, full) => { const b = bbox(full); done[name] = { c: crop(full, b), x0: b[0], y0: b[1] }; };
  put('wings', outlined(paintWings(), OUT));
  put('body', outlined(paintBody(), OUT));
  put('arm_l', outlined(paintArm(-1), OUT));
  put('arm_r', outlined(paintArm(1), OUT));
  function compose(spec, bg = '#00e000') {
    const c = new OffscreenCanvas(W, HC), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, HC);
    for (const [name, deg, pivot] of spec) { const p = done[name]; g.save(); if (deg) { const px = CX + pivot[0], py = TOP + pivot[1]; g.translate(px, py); g.rotate(deg * DEG); g.translate(-px, -py); } g.drawImage(p.c, p.x0, p.y0); g.restore(); }
    return c;
  }
  const preview = compose([['wings'], ['body'], ['arm_l'], ['arm_r']]);
  const poses = compose([['wings'], ['body'], ['arm_l', 25, PIV.arm_l], ['arm_r', -150, PIV.arm_r]]);
  const out = { parts: {} };
  for (const [k, v] of Object.entries(done)) out.parts[k] = { b64: await png(v.c), x0: v.x0, y0: v.y0, w: v.c.width, h: v.c.height };
  out.preview = await png(preview); out.poses = await png(poses);
  return out;
};

(async () => {
  const br = await chromium.launch(), pg = await br.newPage();
  pg.on('console', m => console.log('[page]', m.text())); pg.on('pageerror', e => console.error('[page error]', e.message));
  const res = await pg.evaluate(PAINT, { W, HC, CX, TOP, OUT, MID, FINE, C, PIV, R });
  await br.close();
  const save = (name, b64) => fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(b64, 'base64'));
  for (const [k, p] of Object.entries(res.parts)) {
    save(k + '.png', p.b64);
    fs.writeFileSync(path.join(OUT_DIR, k + '_sheet.json'), JSON.stringify({ sheet_x0: p.x0, sheet_y0: p.y0, scale: 1 }));
  }
  save('preview.png', res.preview); save('poses.png', res.poses);
  const at = k => [CX + PIV[k][0], TOP + PIV[k][1]], joint = k => ({ pivot: at(k), at: at(k) });
  // "top" is where the cap top of the separate, larger head lands when it is scaled about the head pivot (less the outline)
  const top = Math.round(TOP + PIV.head[1] * (1 - HEAD_K)) - OUT;
  const rig = { head: joint('head'), arm_l: joint('arm_l'), arm_r: joint('arm_r'), wings: joint('wings'), char: { feet: at('feet'), top, height: 2.4 } };
  fs.writeFileSync(path.join(OUT_DIR, 'rig_sheet.json'), JSON.stringify(rig));
  console.log('painted', OUT_DIR, Object.keys(res.parts).length, 'parts; outline', OUT, 'px, mid', MID, 'px, fine', FINE, 'px');
})().catch(e => { console.error(e); process.exit(1); });
