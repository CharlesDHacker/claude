// AN01 cast, hand-painted in code (Canvas 2D in headless Chromium) at the level of abstraction of our house style
// (docs/style-guide.md, docs/ref/kael/surgeon_parts_sheet.jpg): a big chibi head straight on the collar, one very thick
// plum-black outline round every part, a few thin inner lines, flat colour with one gentle gradient per shape, no nose, eyes
// under one heavy lid stroke, chunky flat hands. Visual descriptions only (docs/ref/an01/cast.md); the keys are
// orangeKid, orangeTeen, yellowFather, whiteSage, maskedTeacher, blondeHealer.
//   node tools/rick/chars/an01_cast.js OUT_DIR [key,key,...]
// writes OUT_DIR/<key>/ NAME.png parts (hair_back, head_<expr>, body, arm_l, arm_r) + parts.json (each part's top-left in a
// shared 2400 x 2400 sheet, centre line x = 1200, soles y = 2252, pivots), and OUT_DIR/design_<key>.png, OUT_DIR/lineup.png.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT_DIR = process.argv[2], ONLY = (process.argv[3] || '').split(',').filter(Boolean), STYLE = process.env.STYLE || 'our';
if (!OUT_DIR) { console.error('usage: node an01_cast.js OUT_DIR [keys]'); process.exit(1); }
const FONT = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'fonts', 'nunito-900.ttf')).toString('base64');

const PAINT = async ({ FONT, ONLY, STYLE }) => {
  const OUR = STYLE === 'our';     // our channel look (the warden, the rubber hero): flat colour, hard cel shadow, rim light, sticker border
  const CX = 1200, SS = 2, TAU = Math.PI * 2, D2R = Math.PI / 180, INK = '#221033', OUT = OUR ? 16 : 21, THIN = 7, HS = OUR ? .8 : 1;
  // ------------------------------------------------------------------ shared drawing kit (same as the lorekeeper painter)
  function segs(pts, closed = true, k = .34) {
    const n = pts.length, S = [], U = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, l]; };
    const tan = i => { const p = pts[i]; if (p[2]) return null; if (!closed && (i === 0 || i === n - 1)) return null;
      const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n], u1 = U(a, p), u2 = U(p, c), tx = u1[0] + u2[0], ty = u1[1] + u2[1], l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l]; };
    for (let i = 0; i < (closed ? n : n - 1); i++) { const b = pts[i], c = pts[(i + 1) % n], Ln = U(b, c)[2], tb = tan(i), tc = tan((i + 1) % n);
      let c1 = tb && [b[0] + tb[0] * Ln * k, b[1] + tb[1] * Ln * k], c2 = tc && [c[0] - tc[0] * Ln * k, c[1] - tc[1] * Ln * k];
      if (!c1 && !c2) { c1 = [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3]; c2 = [b[0] + (c[0] - b[0]) * 2 / 3, b[1] + (c[1] - b[1]) * 2 / 3]; }
      else if (!c1) c1 = [b[0] + (c2[0] - b[0]) * .45, b[1] + (c2[1] - b[1]) * .45]; else if (!c2) c2 = [c[0] + (c1[0] - c[0]) * .45, c[1] + (c1[1] - c[1]) * .45];
      S.push([b, c1, c2, c]); }
    return S;
  }
  function P(pts, closed = true, k = .34) { const S = segs(pts, closed, k), p = new Path2D(); p.moveTo(S[0][0][0], S[0][0][1]); for (const [, c1, c2, e] of S) p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); if (closed) p.closePath(); return p; }
  const mirX = pts => pts.map(([x, y, c]) => [-x, y, c]);
  const sym = half => [...half, ...mirX(half).reverse().slice(1, -1)];
  const side = (pts, s) => s > 0 ? pts : mirX(pts).reverse();
  const ell = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r * D2R, 0, TAU); return p; };
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const shape = (g, p, fill, w = OUT) => { g.fillStyle = fill; g.fill(p); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(p); } };
  const inside = (g, p, fn) => { g.save(); g.clip(p); fn(); g.restore(); };
  const line = (g, pts, w = THIN, col = INK, k = .34) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(P(pts, false, k)); };
  function cloud(g, cs, fill) { g.strokeStyle = INK; g.lineWidth = OUT * 2; for (const [x, y, r] of cs) g.stroke(ell(x, y, r)); g.fillStyle = fill; for (const [x, y, r] of cs) g.fill(ell(x, y, r)); }
  const mixc = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const tri = (c, k) => [mixc(c, '#ffffff', k), c, mixc(c, '#1a0c30', k * 1.2)];          // light, base, dark of one colour
  const grad = (g, c, x0, y0, x1, y1, k = .22) => { if (OUR) return c; const [l, m, d] = tri(c, k); return lin(g, x0, y0, x1, y1, [[0, l], [.5, m], [1, d]]); };

  // ------------------------------------------------------------------ spiky hair: a crown of sharp locks (tips are sharp corners)
  // locks: [angle deg (0 = right, -90 = up), length, half-width at the base], around a centre (cx, cy) with base radius r
  function spikes(cx, cy, r, locks, sx = 1, sy = 1) {
    const pts = [];
    locks.forEach(([a, len, w]) => { const A = a * D2R, b0 = A - w / r, b1 = A + w / r, tipA = A + (len > 0 ? 0 : 0);
      pts.push([cx + Math.cos(b0) * r * sx, cy + Math.sin(b0) * r * sy, 1]); pts.push([cx + Math.cos(tipA) * (r + len) * sx, cy + Math.sin(tipA) * (r + len) * sy, 1]); pts.push([cx + Math.cos(b1) * r * sx, cy + Math.sin(b1) * r * sy, 1]); });
    pts.push([cx + r * .7 * sx, cy + r * .9 * sy, 1], [cx - r * .7 * sx, cy + r * .9 * sy, 1]);
    return pts;
  }
  // ------------------------------------------------------------------ the face (shared construction, Kael's wide chibi face)
  const FACE = sym([[0, 430], [215, 452], [360, 548], [430, 700], [446, 870], [420, 1010], [336, 1124], [186, 1196], [0, 1215]]);
  const EX = ['neutral', 'blink', 'talk', 'grin', 'shout', 'shock', 'determined', 'sad', 'smug'];
  function eyeOur(g, S, s, ex, cx, cy) {
    if (ex === 'blink' || (ex === 'grin' && S.happyArc)) { line(g, [[cx - 66, cy + 4], [cx, cy - 18], [cx + 66, cy + 4]], 24, INK); return; }
    const w = ex === 'shock' ? 64 : 58, h = ex === 'shock' ? 60 : 46, sc = ell(cx, cy + 6, w, h); g.fillStyle = '#fffaf2'; g.fill(sc);
    inside(g, sc, () => { const pr = ex === 'shock' ? 16 : 26; g.fillStyle = mixc(S.iris, '#0a0420', .55); g.fill(ell(cx - s * 6, cy + 12, pr * 1.15, pr * 1.45)); g.fillStyle = '#ffffff'; g.fill(ell(cx - s * 14, cy, pr * .34));
      const lid = ex === 'smug' ? .55 : ex === 'determined' ? .42 : ex === 'sad' ? .38 : (S.eye.lid || 0) * .6 + .08; g.fillStyle = S.skin; g.fillRect(cx - w - 4, cy + 6 - h - 4, w * 2 + 8, 2 * h * lid); });
    g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(sc);
    const lid = ex === 'smug' ? .55 : ex === 'determined' ? .42 : ex === 'sad' ? .38 : (S.eye.lid || 0) * .6 + .08, yl = cy + 6 - h + 2 * h * lid, tl = ex === 'sad' ? -s * 16 : ex === 'shock' ? 0 : s * 12;
    line(g, [[cx - w - 12, yl - tl], [cx + w + 12, yl + tl]], 24, INK);
    if (S.lash) line(g, [[cx + s * (w + 6), yl + s * tl], [cx + s * (w + 34), yl - 22]], 12, INK);
  }
  function eye(g, S, s, ex, cx, cy) {
    if (OUR) return eyeOur(g, S, s, ex, cx, cy);
    const E = S.eye; if (S.hideEye === s) return;
    const closed = ex === 'blink' || ex === 'grin' && S.happyArc;
    if (closed) { line(g, [[cx - E.rx, cy + 10], [cx, cy - (ex === 'grin' ? 34 : 6)], [cx + E.rx, cy + 10]], 22, INK); return; }
    const big = ex === 'shock' ? 1.12 : 1, rx = E.rx * big, ry = E.ry * big, sc = ell(cx, cy, rx, ry);
    g.fillStyle = '#fffaf2'; g.fill(sc);
    inside(g, sc, () => {
      g.fillStyle = 'rgba(80,60,140,.2)'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * .5);
      const ir = ex === 'shock' ? E.ir * .7 : E.ir, ix = cx - s * 6, iy = cy + 8;
      g.fillStyle = lin(g, 0, iy - ir, 0, iy + ir, [[0, mixc(S.iris, '#0a0420', .45)], [1, mixc(S.iris, '#ffffff', .35)]]); g.fill(ell(ix, iy, ir, ir * 1.05));
      g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(ell(ix, iy, ir, ir * 1.05));
      g.fillStyle = INK; g.fill(ell(ix, iy, ir * .48, ir * .52));
      g.fillStyle = '#ffffff'; g.fill(ell(ix - ir * .36, iy - ir * .4, ir * .3)); g.fill(ell(ix + ir * .36, iy + ir * .42, ir * .13));
      const lid = ex === 'smug' ? .42 : ex === 'determined' ? .3 : ex === 'sad' ? .28 : (E.lid || 0);
      if (lid) { g.fillStyle = S.skin; g.fillRect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, 2 * ry * lid + 4); }
    });
    g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(sc);
    const lid = ex === 'smug' ? .42 : ex === 'determined' ? .3 : ex === 'sad' ? .28 : (E.lid || 0);
    if (lid) { const yl = cy - ry + 2 * ry * lid, tilt = ex === 'determined' ? s * 14 : ex === 'sad' ? -s * 12 : 0; line(g, [[cx - rx - 10, yl - 6 - tilt], [cx, yl + 4], [cx + rx + 10, yl - 6 + tilt]], 22, INK); }
    else { g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 200 * D2R, 340 * D2R); g.stroke(); }
    if (S.lash) line(g, [[cx + s * rx * .9, cy - ry * .55], [cx + s * (rx + 30), cy - ry * .9]], 14, INK);
  }
  function brows(g, S, ex) {
    const B = { neutral: [0, 0], blink: [0, 0], talk: [-6, -10], grin: [-10, -14], shout: [24, -36], shock: [-40, -44], determined: [28, -18], sad: [-28, 16], smug: [10, -24] }[ex] || [0, 0];
    [-1, 1].forEach(s => { if (S.hideEye === s) return; const y = (S.browY || 690) + (OUR ? 70 : 0), [di, dO] = s < 0 && ex === 'smug' ? [-18, -30] : B;
      if (OUR) { const bp = P([[s * 96, y + di + 14, 1], [s * 260, y + dO - 6, 1], [s * 270, y + dO + 26, 1], [s * 100, y + di + 40, 1]], true, 0); g.fillStyle = S.brow; g.fill(bp); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(bp); return; }
      line(g, [[s * 100, y + di + 6], [s * 186, y + (di + dO) / 2 - 12], [s * 272, y + dO + 8]], S.browW || 20, S.brow); });
  }
  function mouth(g, S, ex) {
    const my = 1092;
    if (S.mask) return;
    const M = '#4a1530', T = '#f47a8c';
    if (ex === 'grin' || ex === 'talk' || ex === 'shout') {
      const w = ex === 'shout' ? 120 : ex === 'grin' ? 150 : 96, h = ex === 'shout' ? 120 : ex === 'grin' ? 86 : 62;
      const mp = ex === 'grin' ? P([[-w, my - 26], [-w * .35, my - 6], [w * .35, my - 6], [w, my - 26], [w * .7, my + h * .6], [0, my + h], [-w * .7, my + h * .6]]) : ell(0, my + h * .35, w * .62, h * .62);
      g.fillStyle = M; g.fill(mp);
      inside(g, mp, () => { g.fillStyle = T; g.fill(ell(0, my + h * .95, w * .6, h * .45)); if (ex !== 'talk') { g.fillStyle = '#fffaf0'; g.fillRect(-w, my - 40, w * 2, 34); line(g, [[-w, my - 6], [w, my - 6]], THIN); } });
      g.strokeStyle = INK; g.lineWidth = 16; g.stroke(mp);
      if (S.fang && ex !== 'talk') { const f = P([[46, my - 8, 1], [74, my - 8, 1], [60, my + 22, 1]], true, 0); shape(g, f, '#fffaf0', THIN); }
    } else if (ex === 'shock') { const mp = ell(0, my + 18, 46, 56); g.fillStyle = M; g.fill(mp); g.strokeStyle = INK; g.lineWidth = 16; g.stroke(mp); }
    else if (ex === 'determined') { const mp = P([[-96, my], [96, my - 10], [84, my + 40], [-84, my + 44]]); g.fillStyle = '#fffaf0'; g.fill(mp); line(g, [[-90, my + 20], [90, my + 14]], THIN); for (const x of [-40, 0, 40]) line(g, [[x, my - 2], [x, my + 40]], 5); g.strokeStyle = INK; g.lineWidth = 16; g.stroke(mp); }
    else if (ex === 'sad') line(g, [[-80, my + 30], [0, my + 6], [80, my + 30]], 16);
    else if (ex === 'smug') line(g, [[-70, my + 20], [20, my + 30], [100, my - 10]], 16);
    else line(g, [[-84, my + 4], [0, my + 30], [84, my + 4]], 16);
  }
  // ------------------------------------------------------------------ characters
  const PIV = { head: [0, 1180], arm_l: [-262, 1250], arm_r: [262, 1250] };
  const SPEC = {
    orangeKid: { skin: '#ffd8b0', iris: '#2f86e8', hair: '#ffd23a', brow: '#d89a10', eye: { rx: 80, ry: 86, ir: 54 }, whiskers: 1, fang: 0,
      band: { cloth: '#25459e', plate: '#c9ccd6', tail: 1 }, hairStyle: 'kid', suit: { body: '#ff8a1c', yoke: '#2a56c8', fur: '#fffaf2', zip: 1, legs: '#ff8a1c', shoe: '#2a56c8', toes: 1 }, height: 1.4 },
    orangeTeen: { skin: '#ffd8b0', iris: '#2f86e8', hair: '#ffd23a', brow: '#d89a10', eye: { rx: 76, ry: 80, ir: 50, lid: .12 }, whiskers: 1,
      band: { cloth: '#1c1c28', plate: '#c9ccd6', tail: 1 }, hairStyle: 'teen', suit: { body: '#ff8a1c', yoke: '#1e1e2a', collar: '#1e1e2a', zip: 1, legs: '#ff8a1c', shoe: '#1e1e2a', toes: 1 }, height: 1.72 },
    yellowFather: { skin: '#ffdcc0', iris: '#3a8ae8', hair: '#ffd23a', brow: '#d89a10', eye: { rx: 72, ry: 74, ir: 46, lid: .18 },
      band: { cloth: '#24305a', plate: '#c9ccd6' }, hairStyle: 'father', suit: { shirt: '#26346a', vest: '#6f9a5c', coat: '#fffaf2', flames: '#e8402e', legs: '#26346a', shoe: '#26346a', wraps: '#f2ede4', toes: 1 }, height: 1.8 },
    whiteSage: { skin: '#f6d2b0', iris: '#5a3a24', hair: '#f6f4f8', brow: '#d8d4e0', eye: { rx: 70, ry: 70, ir: 40, lid: .22 }, sageLines: 1, browW: 26,
      band: { cloth: '#6a7080', plate: '#c9ccd6', horn: 1 }, hairStyle: 'sage', suit: { robe: '#4f8a4e', vest: '#d8342e', legs: '#4f8a4e', shoe: '#9a6a3a', geta: 1, toes: 1 }, height: 1.95, wide: 1.25 },
    maskedTeacher: { skin: '#f6d8bc', iris: '#2a2a32', hair: '#e6e8ee', brow: '#a8acb8', eye: { rx: 66, ry: 64, ir: 40, lid: .38 }, mask: '#25305e', hideEye: -1,
      band: { cloth: '#24305a', plate: '#c9ccd6', slant: 1 }, hairStyle: 'teacher', suit: { shirt: '#25305e', vest: '#6f9a5c', legs: '#25305e', shoe: '#25305e', wraps: '#f2ede4', toes: 1 }, height: 1.8 },
    blondeHealer: { skin: '#ffe0c8', iris: '#a87a3a', hair: '#f6d464', brow: '#c89a30', eye: { rx: 72, ry: 76, ir: 46, lid: .14 }, lash: 1, diamond: '#9a52e0', lips: '#e0706a',
      hairStyle: 'healer', suit: { top: '#b4b6c4', coat: '#4f9a62', legs: '#2a2c44', shoe: '#2a2c44', sash: '#2a2c44' }, height: 1.72 },
  };
  const L = {};
  function mk(key, name, x0, y0, x1, y1) { const c = new OffscreenCanvas((x1 - x0) * SS, (y1 - y0) * SS), g = c.getContext('2d'); g.setTransform(SS, 0, 0, SS, -x0 * SS, -y0 * SS); g.lineJoin = 'round'; g.lineCap = 'round'; (L[key] = L[key] || {})[name] = { c, x0, y0 }; g.translate(CX, 0); return g; }
  function reduce(key, name) { const l = L[key][name], c = new OffscreenCanvas(l.c.width / SS, l.c.height / SS), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(l.c, 0, 0, c.width, c.height); l.c = OUR ? finish(c) : c; }
  function sil(c, col) { const t = new OffscreenCanvas(c.width, c.height), g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, t.width, t.height); return t; }
  function edgeBand(c, dx, dy, col) { const t = sil(c, col), g = t.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.drawImage(sil(c, '#000'), dx, dy); return t; }
  function ring(c, r, col) { const t = new OffscreenCanvas(c.width, c.height), g = t.getContext('2d'), s = sil(c, col); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; g.drawImage(s, Math.cos(a) * r, Math.sin(a) * r); } return t; }
  function finish(c) {
    const pad = 24, o = new OffscreenCanvas(c.width + pad * 2, c.height + pad * 2), g = o.getContext('2d'), base = new OffscreenCanvas(o.width, o.height); base.getContext('2d').drawImage(c, pad, pad);
    g.drawImage(ring(base, 21, '#f6e2b0'), 0, 0); g.drawImage(ring(base, 7, '#1a0c28'), 0, 0); g.drawImage(base, 0, 0);
    g.globalAlpha = .38; g.globalCompositeOperation = 'source-atop'; g.drawImage(edgeBand(base, -34, -30, '#2a1648'), 0, 0);       // hard cel shadow on the lower right
    g.globalAlpha = .7; g.drawImage(edgeBand(base, 12, 10, '#fff2cc'), 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';   // warm rim on the upper left
    return o;
  }

  // hair behind the head (the big spiky mass) and the fringe in front, per style
  function hairBack(g, S) {
    const H = S.hair, st = S.hairStyle;
    let locks;
    if (st === 'kid') locks = [[-206, 250, 150], [-178, 330, 170], [-150, 400, 175], [-122, 440, 175], [-94, 460, 175], [-66, 440, 175], [-38, 400, 170], [-10, 330, 160], [18, 240, 140]];
    else if (st === 'teen') locks = [[-206, 260, 150], [-178, 350, 170], [-150, 420, 175], [-122, 460, 175], [-94, 480, 175], [-66, 460, 175], [-38, 420, 170], [-10, 350, 160], [18, 250, 140]];
    else if (st === 'father') locks = [[-204, 240, 150], [-176, 320, 170], [-148, 380, 170], [-120, 410, 170], [-92, 420, 172], [-64, 400, 170], [-36, 360, 168], [-8, 290, 160], [18, 210, 140]];
    else if (st === 'sage') locks = [[-212, 320, 160], [-184, 400, 175], [-156, 460, 180], [-128, 490, 180], [-100, 500, 182], [-72, 490, 180], [-44, 460, 178], [-16, 400, 170], [12, 310, 150]];
    else if (st === 'teacher') locks = [[-204, 170, 140], [-176, 240, 160], [-148, 320, 170], [-120, 400, 172], [-92, 470, 174], [-64, 530, 174], [-36, 560, 170], [-8, 520, 160], [20, 400, 150], [44, 270, 130]];
    if (st === 'healer') {     // two low tails tied at the nape, falling forward over the shoulders
      for (const s of [-1, 1]) { const tl = P(side([[300, 900], [420, 980], [470, 1180], [452, 1420], [400, 1600, 1], [352, 1420], [330, 1200], [280, 1020]], s)); shape(g, tl, grad(g, H, s * 300, 900, s * 460, 1600)); inside(g, tl, () => { line(g, side([[350, 1000], [410, 1200], [400, 1420]], s), THIN, mixc(H, '#7a4a10', .4)); }); const tie = ell(s * 330, 980, 44, 34, s * 30); shape(g, tie, S.suit.coat, 12); }
      const back = P(sym([[0, 250], [250, 280], [420, 380], [500, 560], [500, 760], [470, 940], [420, 1010], [0, 990]])); shape(g, back, grad(g, H, -300, 260, 300, 1000));
      return;
    }
    const pts = spikes(0, 780, 390, locks, 1.05, 1.0), hp = P(pts, true, .2);
    shape(g, hp, grad(g, H, -400, 300, 400, 900, .28));
    inside(g, hp, () => { for (const [a, len] of locks.filter((_, i) => i % 2)) { const A = a * D2R; line(g, [[Math.cos(A) * 300, 780 + Math.sin(A) * 300], [Math.cos(A) * (390 + len * .6), 780 + Math.sin(A) * (390 + len * .6)]], THIN, mixc(H, '#7a4a10', .35)); } });
    if (st === 'sage') {      // the mane: long spiky locks down the back to the waist, behind the shoulders
      const mane = P([[-380, 900], [-520, 1200], [-470, 1300, 1], [-560, 1500], [-440, 1560, 1], [-480, 1760, 1], [-300, 1640, 1], [-200, 1800, 1], [0, 1600], [200, 1800, 1], [300, 1640, 1], [480, 1760, 1], [440, 1560, 1], [560, 1500], [470, 1300, 1], [520, 1200], [380, 900]], true, .2);
      shape(g, mane, grad(g, H, -500, 900, 500, 1800, .25)); inside(g, mane, () => { for (const x of [-360, -160, 160, 360]) line(g, [[x * .8, 1000], [x, 1400], [x * 1.1, 1650]], THIN, '#b8b4c8'); });
    }
    if (S.band && S.band.tail) { const tl = P([[-420, 640], [-560, 700], [-640, 820, 1], [-600, 720], [-520, 690, 1], [-640, 690, 1], [-560, 640], [-430, 600]], true, .2); shape(g, tl, grad(g, S.band.cloth, -640, 600, -420, 820)); }
  }
  function fringe(g, S) {        // the front locks over the forehead (painted on the head, above the face)
    const H = S.hair, st = S.hairStyle, fill = grad(g, H, -300, 380, 300, 760, .22);
    const cap = P([[-440, 720], [-450, 520], [-300, 400], [0, 360], [300, 400], [450, 520], [440, 720], [300, 620], [0, 600], [-300, 620]]);
    let fr;
    if (st === 'kid') fr = [[-440, 560], [-400, 860, 1], [-320, 650], [-210, 830, 1], [-140, 650], [-40, 820, 1], [20, 650], [120, 840, 1], [180, 650], [280, 820, 1], [330, 640], [410, 870, 1], [440, 560]];
    else if (st === 'teen') fr = [[-440, 560], [-410, 900, 1], [-320, 650], [-210, 840, 1], [-140, 650], [-40, 830, 1], [20, 650], [120, 850, 1], [180, 650], [280, 830, 1], [330, 640], [420, 910, 1], [440, 560]];
    else if (st === 'father') fr = [[-440, 560], [-470, 980, 1], [-380, 760], [-300, 900, 1], [-250, 660], [-130, 780, 1], [-60, 640], [40, 790, 1], [110, 650], [230, 800, 1], [290, 660], [360, 920, 1], [400, 760], [470, 1000, 1], [450, 560]];
    else if (st === 'sage') fr = [[-440, 560], [-520, 1100, 1], [-400, 780], [-330, 950, 1], [-260, 640], [-150, 720, 1], [-60, 620], [60, 720, 1], [150, 630], [270, 740, 1], [330, 660], [420, 980, 1], [400, 780], [520, 1120, 1], [450, 560]];
    else if (st === 'teacher') fr = [[-440, 600], [-420, 760, 1], [-340, 640], [-240, 740, 1], [-160, 620], [-40, 700, 1], [40, 600], [160, 690, 1], [240, 600], [380, 640, 1], [450, 540]];
    else if (st === 'healer') fr = [[-450, 560], [-480, 1000, 1], [-410, 800], [-330, 690], [-200, 660], [-60, 700], [-10, 600, 1], [60, 690], [220, 660], [340, 700], [410, 800], [480, 1010, 1], [450, 560]];
    const dome = [[460, 600], [478, 470], [340, 350], [0, 300], [-340, 350], [-478, 470]];
    const frp = P([...fr.map(([x, y]) => [x, y, 1]), ...dome], true, .2);
    shape(g, frp, fill, 0); g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(P(fr.map(([x, y]) => [x, y, 1]), false, .2));
    inside(g, frp, () => { g.fillStyle = 'rgba(255,255,255,.32)'; g.fill(ell(-150, 420, 150, 34, -12)); for (const [x0, y0, x1, y1] of [[-300, 470, -330, 640], [-80, 420, -90, 600], [160, 430, 190, 620], [330, 480, 360, 640]]) line(g, [[x0, y0], [x1, y1]], THIN, mixc(H, '#7a4a10', .35)); });
  }
  function band(g, S) {
    if (!S.band) return; const B = S.band, sl = B.slant ? 1 : 0;
    const bp = P([[-470, 600 - sl * 40, 1], [470, 600 + sl * 120, 1], [462, 700 + sl * 130, 1], [-462, 690 - sl * 30, 1]], true, 0);
    shape(g, bp, grad(g, B.cloth, 0, 600, 0, 700), 16);
    const px = sl ? -40 : 0, py = sl ? 640 : 648, pp = new Path2D(); pp.roundRect(px - 190, py - 62, 380, 124, 26);
    shape(g, pp, lin(g, 0, py - 62, 0, py + 62, [[0, '#f4f6fa'], [.55, B.plate], [1, '#8a90a0']]), 16);
    inside(g, pp, () => { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(px - 170, py - 50, 160, 14); line(g, [[px - 70, py + 12], [px + 70, py + 12]], THIN, '#7a8090'); });
    for (const dx of [-160, 160]) { g.fillStyle = '#6a7080'; g.fill(ell(px + dx, py, 12)); }
    if (B.horn) { const hp = P([[-60, 590, 1], [0, 420, 1], [60, 590, 1]], true, .2); shape(g, hp, lin(g, 0, 420, 0, 590, [[0, '#f4f6fa'], [1, '#9aa0b0']]), 14); }
    if (sl) { g.save(); g.clip(P([[-60, 700], [440, 720], [440, 980], [-60, 980]])); g.restore(); }
  }
  function paintHead(key, S, ex) {
    const g = mk(key, 'head_' + ex, CX - 640, 200, CX + 640, 1290); g.translate(0, 1180); g.scale(HS, HS); g.translate(0, -1180);
    const fp = P(FACE); shape(g, fp, lin(g, -200, 520, 240, 1220, [[0, mixc(S.skin, '#ffffff', .25)], [.5, S.skin], [1, mixc(S.skin, '#b0603a', .25)]]));
    inside(g, fp, () => {
      if (!OUR) for (const s of [-1, 1]) { g.globalAlpha = .45; g.fillStyle = '#ff8f8a'; g.fill(ell(s * 320, 1040, 66, 34)); g.globalAlpha = 1; }
      if (S.whiskers) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(g, [[s * 250, 990 + k * 38], [s * 370, 980 + k * 44 + (k - 1) * 8]], 8, '#8a4a34');
      if (S.sageLines) for (const s of [-1, 1]) { line(g, [[s * 190, 940], [s * 196, 1060], [s * 186, 1150]], 18, '#d02a2a'); }
      if (S.diamond) { const d = P([[0, 556, 1], [34, 606, 1], [0, 656, 1], [-34, 606, 1]], true, 0); shape(g, d, S.diamond, 8); }
    });
    // ears
    for (const s of [-1, 1]) { const ep = ell(s * 440, 880, 54, 80); shape(g, ep, S.skin, 16); }
    shape(g, fp, 'rgba(0,0,0,0)');
    const cy = 880; for (const s of [-1, 1]) eye(g, S, s, ex, s * 186, cy);
    brows(g, S, ex); mouth(g, S, ex);
    if (S.mask) { const mp = P([[-452, 900], [-200, 940], [0, 930], [200, 940], [452, 900], [430, 1050], [330, 1150], [180, 1210], [0, 1230], [-180, 1210], [-330, 1150], [-430, 1050]]); shape(g, mp, grad(g, S.mask, -300, 900, 300, 1220)); line(g, [[-30, 950], [0, 1060], [30, 1150]], THIN, mixc(S.mask, '#ffffff', .25)); }
    if (S.lips && !['grin', 'talk', 'shout', 'shock', 'determined'].includes(ex)) line(g, [[-40, 1100], [0, 1112], [40, 1100]], 10, S.lips);
    fringe(g, S); band(g, S);
    if (S.band && S.band.slant) { const cover = P([[-470, 740], [-60, 760], [-50, 900], [-470, 920]]); }
    reduce(key, 'head_' + ex);
  }
  // body, by outfit
  function paintBody(key, S) {
    const g = mk(key, 'body', CX - 560, 1080, CX + 560, 2300), U = S.suit, W = S.wide || 1, sc = x => x * W;
    // legs and feet
    for (const s of [-1, 1]) {
      const lp = P(side([[sc(36), 1660], [sc(214), 1660], [sc(206), 1900], [sc(196), 2140], [sc(52), 2140], [sc(44), 1900]], s));
      shape(g, lp, grad(g, U.legs, s * 30, 1660, s * 220, 2140, .16));
      inside(g, lp, () => { line(g, side([[sc(120), 1760], [sc(136), 1880], [sc(118), 2000]], s), THIN, mixc(U.legs, '#1a0c30', .35)); if (U.wraps) { g.fillStyle = U.wraps; g.fillRect(-400, 2030, 800, 110); for (const y of [2060, 2096]) line(g, [[-400, y], [400, y + 12]], 5, '#bdb6a8'); } });
      const fp = P(side([[sc(30), 2120], [sc(214), 2120], [sc(236), 2190], [sc(304), 2214], [sc(312), 2252], [sc(24), 2252]], s));
      if (U.toes && !OUR) { const skin = P(side([[sc(40), 2150], [sc(210), 2150], [sc(290), 2200], [sc(300), 2236], [sc(36), 2236]], s)); shape(g, skin, S.skin, 16); for (const dx of [200, 240, 270]) line(g, side([[sc(dx), 2206], [sc(dx), 2234]], s), 5, '#c0805a'); }
      if (OUR) { const sh = ell(s * sc(150), 2206, sc(150), 50); shape(g, sh, U.geta ? '#8a5a30' : U.shoe, 16); continue; }
      const sole = P(side([[sc(24), 2226], [sc(316), 2226], [sc(316), 2256], [sc(24), 2256]], s), true, .1); shape(g, sole, U.geta ? '#8a5a30' : U.shoe, 14);
      const strap = P(side([[sc(60), 2132], [sc(200), 2132], [sc(220), 2176], [sc(70), 2176]], s)); shape(g, strap, U.shoe, 12);
      if (U.geta) { for (const dx of [80, 240]) { const tb = new Path2D(); tb.rect(s > 0 ? sc(dx) : -sc(dx) - 40, 2252, 40, 30); shape(g, tb, '#7a4a24', 10); } }
    }
    // torso: per outfit, square shoulders, collar straight under the head
    const TOR = sym([[0, 1150], [sc(170), 1156], [sc(276), 1190], [sc(300), 1290], [sc(296), 1520], [sc(270), 1700], [0, 1712]]);
    const tp = P(TOR);
    if (U.robe) {                  // the sage: green robe to the shins, red vest over it
      const robe = P(sym([[0, 1150], [sc(200), 1156], [sc(300), 1200], [sc(320), 1500], [sc(340), 1900], [sc(220), 1950], [0, 1900]]));
      shape(g, robe, grad(g, U.robe, -300, 1150, 300, 1950)); inside(g, robe, () => { line(g, [[0, 1300], [0, 1900]], THIN, mixc(U.robe, '#1a0c30', .4)); for (const s of [-1, 1]) line(g, [[s * sc(160), 1600], [s * sc(200), 1760], [s * sc(220), 1920]], THIN, mixc(U.robe, '#1a0c30', .4)); });
      for (const s of [-1, 1]) { const v = P(side([[sc(60), 1170], [sc(280), 1196], [sc(300), 1290], [sc(290), 1560], [sc(120), 1580], [sc(90), 1300]], s)); shape(g, v, grad(g, U.vest, s * 60, 1170, s * 300, 1580)); inside(g, v, () => line(g, side([[sc(150), 1320], [sc(170), 1480]], s), THIN, mixc(U.vest, '#1a0c30', .35))); }
      const belt = new Path2D(); belt.rect(-sc(310), 1560, sc(620), 56); shape(g, belt, '#2a2a34', 14);
    } else if (U.coat && U.flames) {   // the father: navy shirt, green flak vest, white short-sleeved coat with red flames
      shape(g, tp, grad(g, U.shirt, -300, 1150, 300, 1700));
      const vest = P(sym([[0, 1160], [sc(150), 1170], [sc(230), 1210], [sc(236), 1560], [sc(214), 1640], [0, 1650]]));
      shape(g, vest, grad(g, U.vest, -240, 1160, 240, 1650)); inside(g, vest, () => { line(g, [[0, 1190], [0, 1650]], THIN, mixc(U.vest, '#1a0c30', .4)); for (const s of [-1, 1]) for (const y of [1330, 1450]) { const pk = new Path2D(); pk.roundRect(s > 0 ? 40 : -190, y, 150, 96, 14); shape(g, pk, mixc(U.vest, '#ffffff', .06), 10); line(g, [[s > 0 ? 40 : -190, y + 30], [s > 0 ? 190 : -40, y + 30]], 5); } });
      const coll = P(sym([[0, 1170], [sc(110), 1140], [sc(200), 1170], [sc(190), 1230], [0, 1240]])); shape(g, coll, grad(g, U.vest, 0, 1140, 0, 1240), 14);
      for (const s of [-1, 1]) {       // the coat: two long open panels from the shoulders to the knees
        const cp = P(side([[sc(200), 1160], [sc(300), 1180], [sc(330), 1300], [sc(350), 1700], [sc(370), 1980, 1], [sc(214), 1980, 1], [sc(236), 1600], [sc(236), 1240]], s));
        shape(g, cp, lin(g, s * 200, 1160, s * 360, 1980, [[0, '#ffffff'], [.6, U.coat], [1, '#e6dfd4']]));
        inside(g, cp, () => { g.fillStyle = U.flames; const fl = []; for (let k = 0; k <= 6; k++) { const x = s * (sc(214) + k * sc(26)); fl.push([x, 1980], [x + s * sc(13), 1840 - (k % 2) * 60 - Math.sin(k) * 30, 1]); } fl.push([s * sc(380), 1980], [s * sc(380), 2000], [s * sc(200), 2000]); g.fill(P(fl, true, .25)); line(g, side([[sc(270), 1300], [sc(290), 1600], [sc(300), 1900]], s), THIN, '#d4ccc0'); });
      }
    } else if (U.vest) {            // the masked teacher: navy shirt and green flak vest
      shape(g, tp, grad(g, U.shirt, -300, 1150, 300, 1700));
      const vest = P(sym([[0, 1150], [sc(170), 1160], [sc(250), 1200], [sc(260), 1560], [sc(240), 1640], [0, 1650]]));
      shape(g, vest, grad(g, U.vest, -240, 1160, 240, 1650)); inside(g, vest, () => { line(g, [[0, 1190], [0, 1650]], THIN, mixc(U.vest, '#1a0c30', .4)); for (const s of [-1, 1]) for (const y of [1320, 1450]) { const pk = new Path2D(); pk.roundRect(s > 0 ? 40 : -200, y, 160, 100, 14); shape(g, pk, mixc(U.vest, '#ffffff', .06), 10); line(g, [[s > 0 ? 40 : -200, y + 32], [s > 0 ? 200 : -40, y + 32]], 5); } });
      const coll = P(sym([[0, 1176], [sc(120), 1140], [sc(220), 1170], [sc(210), 1236], [0, 1246]])); shape(g, coll, grad(g, U.vest, 0, 1140, 0, 1240), 14);
    } else if (U.coat) {            // the healer: grey crossed top under a long open green coat, dark sash
      const top = P(sym([[0, 1150], [sc(170), 1156], [sc(270), 1190], [sc(284), 1500], [sc(250), 1700], [0, 1712]])); shape(g, top, grad(g, U.top, -280, 1150, 280, 1700));
      inside(g, top, () => { g.fillStyle = S.skin; g.fill(P([[-120, 1150, 1], [120, 1150, 1], [0, 1330, 1]], true, 0)); line(g, [[-120, 1150], [0, 1330], [120, 1150]], THIN); g.fillStyle = U.sash; g.fillRect(-400, 1540, 800, 80); });
      for (const s of [-1, 1]) { const cp = P(side([[sc(130), 1160], [sc(290), 1180], [sc(320), 1300], [sc(340), 1700], [sc(360), 2000, 1], [sc(200), 2000, 1], [sc(214), 1600], [sc(160), 1240]], s)); shape(g, cp, grad(g, U.coat, s * 130, 1160, s * 360, 2000)); inside(g, cp, () => line(g, side([[sc(240), 1300], [sc(270), 1600], [sc(290), 1900]], s), THIN, mixc(U.coat, '#1a0c30', .35))); }
    } else {                        // the kid and the teen: an orange zip-up jacket with contrast shoulders
      shape(g, tp, grad(g, U.body, -300, 1150, 300, 1700, .2));
      inside(g, tp, () => {
        g.fillStyle = U.yoke; g.fill(P(sym([[0, 1100], [sc(320), 1100], [sc(320), 1300], [sc(200), 1330], [0, 1320]])));
        line(g, sym([[0, 1320], [sc(200), 1330], [sc(320), 1300]]).slice(0, 5), THIN);
        if (U.zip) { g.fillStyle = '#f4f2ee'; g.fillRect(-14, 1180, 28, 530); for (let y = 1200; y < 1700; y += 26) line(g, [[-12, y], [12, y]], 4, '#9a9aa4'); const pl = new Path2D(); pl.roundRect(-18, 1330, 36, 64, 10); shape(g, pl, '#e8e6ea', 8); }
        g.fillStyle = 'rgba(160,60,0,.22)'; g.fill(ell(0, 1170, 280, 70));
        for (const s of [-1, 1]) line(g, side([[sc(160), 1480], [sc(200), 1560], [sc(190), 1660]], s), THIN, mixc(U.body, '#7a3000', .45));
        g.fillStyle = mixc(U.body, '#7a3000', .25); g.fillRect(-400, 1640, 800, 80); line(g, [[-400, 1640], [400, 1640]], THIN);
      });
      g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(tp);
      if (U.fur) cloud(g, [[-230, 1176, 70], [-150, 1196, 74], [-60, 1206, 76], [30, 1206, 76], [120, 1200, 74], [210, 1180, 72], [270, 1150, 56], [-290, 1150, 56]], U.fur);
      if (U.collar) { const cl = P(sym([[0, 1170], [sc(120), 1140], [sc(220), 1146], [sc(220), 1220], [0, 1236]])); shape(g, cl, grad(g, U.collar, 0, 1140, 0, 1230), 16); }
    }
    reduce(key, 'body');
  }
  function paintArmOur(key, S, name, s, hand) {
    const g = mk(key, name, CX - 640, 1120, CX + 640, 1900), U = S.suit, W = S.wide || 1, x0 = s * 262 * W;
    const col = U.robe ? U.robe : U.coat && U.flames ? U.shirt : U.vest && !U.flames ? U.shirt : U.coat ? U.coat : U.body;
    const sl = new Path2D(); sl.roundRect(x0 - 74, 1196, 148, 470, 64); shape(g, sl, col);
    inside(g, sl, () => {
      if (U.yoke) { g.fillStyle = U.yoke; g.fillRect(x0 - 90, 1180, 180, 150); line(g, [[x0 - 80, 1330], [x0 + 80, 1330]], THIN); }
      if (U.coat && U.flames) { g.fillStyle = U.coat; g.fillRect(x0 - 90, 1180, 180, 230); g.fillStyle = U.flames; g.fill(P([[x0 - 80, 1410, 1], [x0 - 50, 1340, 1], [x0 - 20, 1400, 1], [x0 + 10, 1330, 1], [x0 + 40, 1396, 1], [x0 + 74, 1350, 1], [x0 + 80, 1410, 1]], true, 0)); line(g, [[x0 - 80, 1410], [x0 + 80, 1410]], THIN); }
      const cuff = U.robe ? '#2a2a34' : U.body ? mixc(U.body, '#7a3000', .25) : mixc(col, '#1a0c30', .3); g.fillStyle = cuff; g.fillRect(x0 - 90, 1590, 180, 90); line(g, [[x0 - 80, 1590], [x0 + 80, 1590]], THIN);
    });
    const hd = new Path2D(); hd.roundRect(x0 - 84, 1630, 168, 150, 70); shape(g, hd, S.skin);
    inside(g, hd, () => line(g, [[x0 - 40, 1700], [x0 + 40, 1700]], 6, mixc(S.skin, '#8a4a30', .4)));
    reduce(key, name);
  }
  function paintArm(key, S, name, s, hand) {
    if (OUR) return paintArmOur(key, S, name, s, hand);
    const g = mk(key, name, CX - 640, 1120, CX + 640, 1900), U = S.suit, W = S.wide || 1, sk = lin(g, 0, 1590, 0, 1790, [[0, S.skin], [1, mixc(S.skin, '#b0603a', .25)]]);
    const ox = 262 * W - 262;
    const handP = () => {
      if (hand === 'fist') { const hp = P(side([[ox + 236, 1640], [ox + 330, 1626], [ox + 412, 1650], [ox + 430, 1730], [ox + 398, 1800], [ox + 316, 1816], [ox + 248, 1780], [ox + 230, 1710]], s)); shape(g, hp, sk); inside(g, hp, () => { for (const d of [0, 50, 100]) line(g, side([[ox + 272 + d, 1766], [ox + 280 + d, 1796], [ox + 270 + d, 1818]], s), THIN, '#b9704c'); line(g, side([[ox + 238, 1716], [ox + 300, 1702], [ox + 360, 1712]], s), THIN, '#b9704c'); }); }
      else { for (const [dx, len, a] of [[-64, 100, 12], [-20, 120, 4], [26, 116, -5], [68, 92, -14]]) { g.save(); g.translate(s * (ox + 330 + dx), 1744); g.rotate(s * a * D2R); const f = new Path2D(); f.roundRect(-25, 0, 50, len, 25); shape(g, f, sk); g.restore(); }
        const th = P(side([[ox + 244, 1680], [ox + 196, 1712], [ox + 196, 1782], [ox + 240, 1790]], s)); shape(g, th, sk);
        const pm = P(side([[ox + 240, 1640], [ox + 410, 1640], [ox + 430, 1730], [ox + 404, 1786], [ox + 326, 1802], [ox + 254, 1780], [ox + 232, 1716]], s)); shape(g, pm, sk); }
    };
    handP();
    const col = U.robe ? U.robe : U.coat && U.flames ? U.shirt : U.vest && !U.flames ? U.shirt : U.coat ? U.coat : U.body;
    const sl = P(side([[ox + 196, 1220], [ox + 300, 1196], [ox + 356, 1250], [ox + 392, 1420], [ox + 432, 1660], [ox + 220, 1680], [ox + 224, 1440], [ox + 196, 1300]], s));
    shape(g, sl, lin(g, s * (ox + 200), 1200, s * (ox + 430), 1660, s > 0 ? [[0, col], [1, mixc(col, '#1a0c30', .25)]] : [[0, mixc(col, '#ffffff', .2)], [1, col]]), 0);
    inside(g, sl, () => {
      if (U.yoke) { g.fillStyle = U.yoke; g.fill(P(side([[ox + 150, 1150], [ox + 420, 1150], [ox + 420, 1330], [ox + 150, 1350]], s))); line(g, side([[ox + 180, 1346], [ox + 420, 1326]], s), THIN); }
      if (U.coat && U.flames) { g.fillStyle = U.coat; g.fill(P(side([[ox + 150, 1150], [ox + 440, 1150], [ox + 440, 1400], [ox + 150, 1430]], s))); line(g, side([[ox + 180, 1426], [ox + 440, 1396]], s), THIN); g.fillStyle = U.flames; g.fill(P(side([[ox + 180, 1426], [ox + 240, 1340, 1], [ox + 290, 1420], [ox + 340, 1330, 1], [ox + 400, 1404], [ox + 440, 1360, 1], [ox + 440, 1400]], s), true, .25)); }
      const cuff = U.robe ? '#2a2a34' : U.body ? mixc(U.body, '#7a3000', .25) : mixc(col, '#1a0c30', .3); g.fillStyle = cuff; g.fill(P(side([[ox + 200, 1600], [ox + 450, 1580], [ox + 450, 1700], [ox + 200, 1700]], s))); line(g, side([[ox + 210, 1600], [ox + 450, 1580]], s), THIN);
      line(g, side([[ox + 250, 1440], [ox + 300, 1460], [ox + 340, 1440]], s), THIN, mixc(col, '#1a0c30', .4));
    });
    g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(sl);
    reduce(key, name);
  }
  const out = { chars: {} };
  const png = async c => { const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(s); };
  await new FontFace('lab', `url(data:font/ttf;base64,${FONT})`).load().then(f => self.fonts ? self.fonts.add(f) : document.fonts.add(f)).catch(() => {});
  const label = (g, t, x, y, sz = 34, col = '#3a2440') => { g.font = `${sz}px lab, sans-serif`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(t, x, y); };
  function figure(g, key, ox, oy, k, head, o = {}) {
    const LL = L[key], put = (name, deg = 0, piv = null) => { const l = LL[name], pd = OUR ? 24 : 0; g.save(); g.translate(ox, oy); g.scale(k, k); if (deg && piv) { g.translate(piv[0], piv[1]); g.rotate(deg * D2R); g.translate(-piv[0], -piv[1]); } g.drawImage(l.c, l.x0 - CX - pd, l.y0 - pd); g.restore(); };
    g.fillStyle = 'rgba(70,40,90,.17)'; g.beginPath(); g.ellipse(ox, oy + 2256 * k, 420 * k, 46 * k, 0, 0, TAU); g.fill();
    if (!o.headOnly) { put('hair_back', o.ht || 0, PIV.head); put('body'); put('arm_l', o.al || 0, [PIV.arm_l[0] * (SPEC[key].wide || 1), PIV.arm_l[1]]); put('arm_r', o.ar || 0, [PIV.arm_r[0] * (SPEC[key].wide || 1), PIV.arm_r[1]]); } else put('hair_back');
    put(head, o.ht || 0, PIV.head);
  }
  const keys = Object.keys(SPEC).filter(k => !ONLY.length || ONLY.includes(k));
  for (const key of keys) { const S = SPEC[key];
    { const g = mk(key, 'hair_back', CX - 900, -220, CX + 900, 1900); g.translate(0, 1180); g.scale(HS, HS); g.translate(0, -1180); hairBack(g, S); reduce(key, 'hair_back'); }
    for (const ex of EX) paintHead(key, S, ex);
    paintBody(key, S); paintArm(key, S, 'arm_l', -1, 'open'); paintArm(key, S, 'arm_r', 1, 'fist');
    const W = 1800, H = 1500, c = new OffscreenCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#efe3d0'; g.fillRect(0, 0, W, H);
    figure(g, key, 420, 40, .56, 'head_neutral'); figure(g, key, 1060, 40, .56, 'head_grin', { ar: -150, al: 20 });
    ['neutral', 'talk', 'shout', 'shock', 'determined', 'smug'].forEach((ex, i) => { const x = 1460 + (i % 2) * 220 - 110, y = 60 + Math.floor(i / 2) * 440; figure(g, key, x + 110, y - 110, .22, 'head_' + ex, { headOnly: 1 }); label(g, ex, x + 110, y + 230, 24); });
    out.chars[key] = { design: await png(c), parts: {} };
    for (const [n, l] of Object.entries(L[key])) out.chars[key].parts[n] = { png: await png(l.c), x0: l.x0 - (OUR ? 24 : 0), y0: l.y0 - (OUR ? 24 : 0) };
  }
  out.piv = PIV; out.spec = Object.fromEntries(keys.map(k => [k, { height: SPEC[k].height, wide: SPEC[k].wide || 1 }]));
  return out;
};

(async () => {
  const b = await chromium.launch(), pg = await b.newPage();
  pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('page error:', e.message));
  const res = await pg.evaluate(PAINT, { FONT, ONLY, STYLE });
  for (const [key, C] of Object.entries(res.chars)) {
    const d = path.join(OUT_DIR, key); fs.mkdirSync(d, { recursive: true }); const parts = {};
    for (const [n, p] of Object.entries(C.parts)) { fs.writeFileSync(path.join(d, n + '.png'), Buffer.from(p.png, 'base64')); parts[n] = { x0: p.x0, y0: p.y0 }; }
    const W = res.spec[key].wide; fs.writeFileSync(path.join(d, 'parts.json'), JSON.stringify({ parts, pivots: { head: [1200, 1180], arm_l: [1200 - 262 * W, 1250], arm_r: [1200 + 262 * W, 1250] }, feet: [1200, 2252], top: 380, height: res.spec[key].height }, null, 1));
    fs.writeFileSync(path.join(OUT_DIR, 'design_' + key + '.png'), Buffer.from(C.design, 'base64'));
  }
  await b.close(); console.log('painted', Object.keys(res.chars).join(', '));
})();
