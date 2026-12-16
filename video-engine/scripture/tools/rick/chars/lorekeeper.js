// The lorekeeper: an ORIGINAL host character for the game-lore series (our own design, not taken from any game or show),
// painted in code with HTML5 Canvas 2D in headless Chromium at the level of abstraction of our house style
// (docs/style-guide.md): a big chibi head, one very thick plum-black outline round every part, a few thin inner lines, flat
// colour with one gentle gradient per shape, no nose, an eye under one heavy lid stroke, chunky flat hands.
// The design: a kid who digs up lore. An open book worn as a roof-shaped hat (teal cover, cream pages, gold corners, a
// coral ribbon bookmark), two big curly purple puffs, huge round glasses, a gap-toothed grin, a mustard coat with a
// pointed hem, striped socks, coral boots, and a quill as tall as they are.
//   node tools/rick/chars/lorekeeper.js OUT_DIR
// writes every part as NAME.png + NAME_sheet.json in one shared 2400 x 2400 sheet space (centre line x = 1200, soles
// y = 2252), rig_sheet.json for tools/rick/cutout_scene.py, and preview.png, on_dark.png, zoom_head.png, design_sheet.png, phone.png.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT_DIR = process.argv[2];
if (!OUT_DIR) { console.error('usage: node lorekeeper.js OUT_DIR'); process.exit(1); }
fs.mkdirSync(OUT_DIR, { recursive: true });
const FONT = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'fonts', 'nunito-900.ttf')).toString('base64');

const PAINT = async (FONT) => {
  const CX = 1200, SS = 2, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const INK = '#221033', OUT = 21, THIN = 7;
  const C = {
    skinL: '#ffd3a8', skin: '#f5ba8a', skinD: '#e29c6e', skinLine: '#b96a48', blush: '#ff8f8a', freckle: '#c9784f',
    hairL: '#a678e6', hair: '#7d4cc4', hairD: '#532c93',
    coatL: '#ffdc60', coat: '#f7bd2c', coatD: '#e0951a', coatLine: '#b06c10', rim: '#fff2a8',
    cream: '#fff3d6', creamD: '#ecd9ac', page: '#fff8e4', pageD: '#ead7a8', pageLine: '#cdb684',
    tealL: '#62dccf', teal: '#22b3aa', tealD: '#14847f',
    coralL: '#ff8a72', coral: '#f2584a', coralD: '#c4363a',
    gold: '#ffd23c', goldD: '#e09a1c',
    plumL: '#54407c', plum: '#33254f', plumD: '#231736',
    white: '#fffaf0', mouth: '#4a1530', tongue: '#f47a8c', sole: '#3a1c36',
  };
  const PIV = { head: [0, 1180], arm_l: [-250, 1236], arm_r: [250, 1236] };
  const L = {};
  function mk(name, x0, y0, x1, y1) {
    const c = new OffscreenCanvas((x1 - x0) * SS, (y1 - y0) * SS), g = c.getContext('2d');
    g.setTransform(SS, 0, 0, SS, -x0 * SS, -y0 * SS); g.lineJoin = 'round'; g.lineCap = 'round';
    L[name] = { c, x0, y0 }; return g;
  }
  function reduce(name) {
    const l = L[name], c = new OffscreenCanvas(l.c.width / SS, l.c.height / SS), g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(l.c, 0, 0, c.width, c.height); l.c = c;
  }
  // a smooth curve through points; [x, y, 1] is a sharp corner
  function segs(pts, closed = true, k = .34) {
    const n = pts.length, S = [];
    const U = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, l]; };
    const tan = i => {
      const p = pts[i]; if (p[2]) return null;
      if (!closed && (i === 0 || i === n - 1)) return null;
      const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n], u1 = U(a, p), u2 = U(p, c);
      const tx = u1[0] + u2[0], ty = u1[1] + u2[1], l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l];
    };
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const b = pts[i], c = pts[(i + 1) % n], Ln = U(b, c)[2], tb = tan(i), tc = tan((i + 1) % n);
      let c1 = tb && [b[0] + tb[0] * Ln * k, b[1] + tb[1] * Ln * k], c2 = tc && [c[0] - tc[0] * Ln * k, c[1] - tc[1] * Ln * k];
      if (!c1 && !c2) { c1 = [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3]; c2 = [b[0] + (c[0] - b[0]) * 2 / 3, b[1] + (c[1] - b[1]) * 2 / 3]; }
      else if (!c1) c1 = [b[0] + (c2[0] - b[0]) * .45, b[1] + (c2[1] - b[1]) * .45];
      else if (!c2) c2 = [c[0] + (c1[0] - c[0]) * .45, c[1] + (c1[1] - c[1]) * .45];
      S.push([b, c1, c2, c]);
    }
    return S;
  }
  function P(pts, closed = true, k = .34) {
    const S = segs(pts, closed, k), p = new Path2D(); p.moveTo(S[0][0][0], S[0][0][1]);
    for (const [, c1, c2, e] of S) p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]);
    if (closed) p.closePath(); return p;
  }
  function sample(pts, per = 16, k = .34) {
    const S = segs(pts, false, k), out = [];
    S.forEach(([a, b, c, d], si) => {
      for (let j = (si ? 1 : 0); j <= per; j++) {
        const t = j / per, m = 1 - t;
        out.push([m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]);
      }
    });
    return out;
  }
  const mirX = pts => pts.map(([x, y, c]) => [-x, y, c]);
  const sym = half => [...half, ...mirX(half).reverse().slice(1, -1)];      // half outline: centre top ... centre bottom
  const side = (pts, s) => s > 0 ? pts : mirX(pts).reverse();
  const ell = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r * D2R, 0, TAU); return p; };
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const shape = (g, p, fill, w = OUT) => { g.fillStyle = fill; g.fill(p); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(p); } };
  const inside = (g, p, fn) => { g.save(); g.clip(p); fn(); g.restore(); };
  const line = (g, pts, w = THIN, col = INK, k = .34) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(P(pts, false, k)); };
  function taper(g, pts, w0, w1, col) {                 // a brush stroke that changes width from w0 to w1
    const q = sample(pts), n = q.length, A = [], B = [];
    q.forEach(([x, y], i) => {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const w = (w0 + (w1 - w0) * i / (n - 1)) / 2; A.push([x - dy / l * w, y + dx / l * w]); B.push([x + dy / l * w, y - dx / l * w]);
    });
    const p = new Path2D(); p.moveTo(...A[0]); A.forEach(v => p.lineTo(...v)); B.reverse().forEach(v => p.lineTo(...v)); p.closePath();
    g.fillStyle = col; g.fill(p);
  }
  function cloud(g, cs, fill, extra) {                  // one fluffy shape from many circles: ink all, then fill all
    g.strokeStyle = INK; g.lineWidth = OUT * 2;
    for (const [x, y, r] of cs) g.stroke(ell(x, y, r)); if (extra) g.stroke(extra);
    g.fillStyle = fill; for (const [x, y, r] of cs) g.fill(ell(x, y, r)); if (extra) g.fill(extra);
  }
  const arc = (g, x, y, r, a0, a1, w = THIN, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a0 * D2R, a1 * D2R); g.stroke(); };

  // ------------------------------------------------------------------ the two curly puffs (behind the head)
  function paintPuffs() {
    const g = mk('hair_back', CX - 760, 620, CX + 760, 1180); g.translate(CX, 0);
    for (const s of [-1, 1]) {
      const cs = [[478, 900, 124], [396, 822, 80], [474, 786, 88], [566, 818, 86], [610, 902, 82], [572, 990, 86], [482, 1022, 84], [396, 980, 78]].map(([x, y, r]) => [s * x, y, r]);
      cloud(g, cs, lin(g, s * 478 - 150, 760, s * 478 + 150, 1060, [[0, C.hairL], [.45, C.hair], [1, C.hairD]]));
      for (const [x, y, r, a0, a1] of [[486, 884, 50, 190, 30], [560, 950, 32, 300, 150], [420, 960, 28, 100, 320]]) arc(g, s * x, y, r, a0, a1, THIN, C.hairD);
    }
    reduce('hair_back');
  }

  // ------------------------------------------------------------------ the head: face, fringe, glasses, eyes, brows, mouth
  const FACE = sym([[0, 430], [215, 452], [360, 548], [430, 700], [446, 870], [420, 1010], [336, 1124], [186, 1196], [0, 1215]]);
  const UNDER = [[-560, 606], [-420, 530], [-210, 410], [0, 340], [210, 410], [420, 530], [560, 606]];     // the hat's underside, for its shadow on the hair
  const EYES = {
    neutral: { rx: 78, ry: 84, ir: 50, pr: 26, dx: 0, dy: 6 },
    grin: { rx: 78, ry: 84, ir: 52, pr: 27, dx: 0, dy: 0, low: .24 },
    wow: { rx: 84, ry: 94, ir: 40, pr: 18, dx: 0, dy: 0, open: 1 },
    blink: { closed: 1 },
    fluster: { rx: 80, ry: 86, ir: 34, pr: 14, dx: 0, dy: 4, open: 1 },
    smug: { rx: 78, ry: 84, ir: 50, pr: 26, dx: 20, dy: 14, lid: .42 },
  };
  const BROWS = { neutral: [[0, 0], [0, 0]], grin: [[-14, -8], [-14, -8]], wow: [[-46, -40], [-46, -40]], blink: [[-6, 0], [-6, 0]], fluster: [[-42, 8], [-42, 8]], smug: [[12, -2], [-48, -30]] };
  function drawEye(g, s, e) {
    const cx = s * 186, cy = 894;
    if (e.closed) { line(g, [[cx - 76, cy + 16], [cx, cy - 36], [cx + 76, cy + 16]], 22, INK); return; }
    const sc = ell(cx, cy, e.rx, e.ry);
    g.fillStyle = C.white; g.fill(sc);
    inside(g, sc, () => {
      g.fillStyle = 'rgba(110,80,170,.22)'; g.fillRect(cx - e.rx, cy - e.ry, e.rx * 2, e.ry * .48);      // the lid's shadow on the eye
      const ix = cx + e.dx - s * 8, iy = cy + e.dy;
      g.fillStyle = lin(g, 0, iy - e.ir, 0, iy + e.ir, [[0, C.tealD], [1, C.tealL]]); g.fill(ell(ix, iy, e.ir, e.ir * 1.06));
      g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(ell(ix, iy, e.ir, e.ir * 1.06));
      g.fillStyle = INK; g.fill(ell(ix, iy, e.pr, e.pr * 1.1));
      g.fillStyle = '#ffffff'; g.fill(ell(ix - e.ir * .36, iy - e.ir * .42, e.ir * .3)); g.fill(ell(ix + e.ir * .36, iy + e.ir * .4, e.ir * .13));
      if (e.lid) { g.fillStyle = C.skin; g.fillRect(cx - e.rx - 4, cy - e.ry - 4, e.rx * 2 + 8, 2 * e.ry * e.lid + 4); }
      if (e.low) { const yl = cy + e.ry - 2 * e.ry * e.low, ck = ell(cx, yl + e.ry * 1.3, e.rx * 1.6, e.ry * 1.3); g.fillStyle = C.skin; g.fill(ck); g.strokeStyle = C.skinLine; g.lineWidth = THIN; g.stroke(ck); }
    });
    g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(sc);
    if (e.lid) { const yl = cy - e.ry + 2 * e.ry * e.lid; line(g, [[cx - e.rx - 8, yl - 6], [cx, yl + 6], [cx + e.rx + 8, yl - 6]], 22, INK); }
    else { g.strokeStyle = INK; g.lineWidth = e.open ? 15 : 22; g.beginPath(); g.ellipse(cx, cy, e.rx, e.ry, 0, 198 * D2R, 342 * D2R); g.stroke(); }
  }
  function mouth(g, ex) {
    const tooth = (x) => { const t = P([[x, 1112, 1], [x + 40, 1110, 1], [x + 38, 1140], [x + 20, 1150], [x + 2, 1140]]); g.fillStyle = C.white; g.fill(t); g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(t); };
    if (ex === 'grin') {
      const top = [[-156, 1058], [-56, 1076], [56, 1076], [156, 1058]], bot = [[156, 1058], [144, 1130], [60, 1170], [-60, 1170], [-144, 1130], [-156, 1058]];
      const mp = P([...top, ...bot.slice(1, -1)]);
      g.fillStyle = C.mouth; g.fill(mp);
      inside(g, mp, () => {
        g.fillStyle = C.tongue; g.fill(ell(0, 1182, 100, 50)); line(g, [[0, 1150], [0, 1176]], THIN, '#d2526c');
        const tp = P([[-170, 1040, 1], [170, 1040, 1], [150, 1106], [0, 1122], [-150, 1106]]); g.fillStyle = C.white; g.fill(tp); g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(tp);
        g.fillStyle = C.mouth; g.fill(P([[-10, 1092, 1], [10, 1092, 1], [7, 1130, 1], [-7, 1130, 1]], true, 0)); line(g, [[-10, 1094], [-9, 1122]], 5); line(g, [[10, 1094], [9, 1122]], 5);
      });
      g.strokeStyle = INK; g.lineWidth = 16; g.stroke(mp);
      line(g, [[-176, 1040], [-160, 1058]], 12); line(g, [[176, 1040], [160, 1058]], 12);
    } else if (ex === 'wow') {
      const mp = ell(0, 1112, 58, 62); g.fillStyle = C.mouth; g.fill(mp);
      inside(g, mp, () => { g.fillStyle = C.tongue; g.fill(ell(0, 1166, 52, 34)); g.fillStyle = C.white; g.fillRect(-36, 1040, 72, 34); line(g, [[-36, 1074], [36, 1074]], THIN); });
      g.strokeStyle = INK; g.lineWidth = 16; g.stroke(mp);
    } else if (ex === 'fluster') {
      line(g, [[-112, 1106], [-68, 1088], [-22, 1112], [22, 1088], [68, 1112], [112, 1090]], 15, INK);
    } else if (ex === 'smug') {
      tooth(30); line(g, [[-78, 1102], [10, 1124], [84, 1110], [128, 1070]], 16, INK); line(g, [[128, 1070], [146, 1058]], 12, INK);
    } else {
      tooth(14); line(g, [[-106, 1084], [-40, 1116], [44, 1116], [106, 1084]], 16, INK); line(g, [[-120, 1072], [-106, 1084]], 12); line(g, [[120, 1072], [106, 1084]], 12);
    }
  }
  function paintHead(name, ex) {
    const g = mk(name, CX - 560, 300, CX + 560, 1260); g.translate(CX, 0);
    const fp = P(FACE);
    shape(g, fp, lin(g, -200, 520, 240, 1220, [[0, C.skinL], [.5, C.skin], [1, C.skinD]]));
    inside(g, fp, () => {
      for (const s of [-1, 1]) {
        g.globalAlpha = ex === 'fluster' ? .95 : .62; g.fillStyle = C.blush; g.fill(ell(s * 326, 1048, 64, 36)); g.globalAlpha = 1;
        g.fillStyle = C.freckle; for (const [dx, dy] of [[-24, -6], [2, 8], [26, -8]]) g.fill(ell(s * 326 + dx, 1046 + dy, 6));
      }
    });
    // the hair: a cap that tucks up into the hat, and a fringe of curls on the forehead
    const cap = P([[-400, 620], [-404, 500], [-236, 392], [0, 346], [236, 392], [404, 500], [400, 620], [240, 580], [0, 560], [-240, 580]]);
    const fr = [[-356, 600, 84], [-226, 556, 92], [-80, 534, 96], [74, 538, 94], [220, 560, 92], [352, 604, 82]];
    cloud(g, fr, lin(g, -300, 380, 300, 700, [[0, C.hairL], [.5, C.hair], [1, C.hairD]]), cap);
    const all = new Path2D(); all.addPath(cap); fr.forEach(([x, y, r]) => all.addPath(ell(x, y, r)));
    inside(g, all, () => {
      g.fillStyle = 'rgba(46,16,104,.42)'; const sh = new Path2D(); sh.moveTo(-600, 300); UNDER.forEach(([x, y]) => sh.lineTo(x, y + 52)); sh.lineTo(600, 300); sh.closePath(); g.fill(sh);
      for (const [x, y, r, a0, a1] of [[-226, 566, 46, 30, 170], [74, 548, 48, 20, 160], [352, 610, 38, 40, 180], [-80, 540, 50, 200, 330]]) arc(g, x, y, r, a0, a1, THIN, C.hairD);
    });
    // glasses arms, eyes, lenses, frames
    for (const s of [-1, 1]) line(g, [[s * 330, 876], [s * 440, 862]], 14, C.plum);
    const E = EYES[ex]; for (const s of [-1, 1]) drawEye(g, s, E);
    for (const s of [-1, 1]) {
      const cx = s * 186, cy = 884, lp = ell(cx, cy, 146, 148);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(lp);
      inside(g, lp, () => { g.fillStyle = 'rgba(255,255,255,.55)'; const q = new Path2D(); q.moveTo(cx - 150, cy - 56); q.lineTo(cx - 74, cy - 150); q.lineTo(cx - 46, cy - 150); q.lineTo(cx - 150, cy - 18); q.closePath(); g.fill(q); });
      g.strokeStyle = C.plum; g.lineWidth = 18; g.stroke(lp);
    }
    line(g, [[-44, 860], [0, 842], [44, 860]], 16, C.plum);
    const B = BROWS[ex]; [-1, 1].forEach((s, i) => { const [di, dO] = B[i], y = 694; line(g, [[s * 104, y + di + 6], [s * 188, y + (di + dO) / 2 - 12], [s * 272, y + dO + 8]], 20, C.plum); });
    mouth(g, ex);
    if (ex === 'fluster') { const dp = P([[-392, 716, 1], [-364, 772], [-392, 802], [-420, 772]]); shape(g, dp, '#c8f0ff', THIN); }
    reduce(name);
  }

  // ------------------------------------------------------------------ the hat: an open book worn like a roof
  function paintHat() {
    const g = mk('hat', CX - 760, 150, CX + 760, 1020); g.translate(CX, 0);
    const rb = P([[438, 560, 1], [470, 690], [448, 810], [470, 948, 1], [504, 906, 1], [540, 952, 1], [522, 810], [544, 690], [508, 560, 1]]);
    shape(g, rb, lin(g, 440, 560, 540, 950, [[0, C.coralL], [.4, C.coral], [1, C.coralD]]));
    inside(g, rb, () => line(g, [[452, 764], [490, 782], [530, 762]], THIN, C.coralD));
    const loose = P([[-338, 470, 1], [-236, 524, 1], [-318, 556, 1]], true, .1); shape(g, loose, C.page, 14);     // one page slipping out
    for (const s of [-1, 1]) {
      const top = [[0, 232], [210, 300], [430, 420], [585, 512], [672, 500]].map(([x, y]) => [s * x, y]);
      const slab = P([[0, 232, 1], [210, 300], [430, 420], [585, 512], [672, 500, 1], [650, 598, 1], [560, 606], [420, 530], [210, 410], [0, 340, 1]].map(([x, y, c]) => [s * x, y, c]));
      g.fillStyle = lin(g, 0, 300, 0, 620, [[0, C.page], [1, C.pageD]]); g.fill(slab);
      inside(g, slab, () => {
        for (const d of [58, 80]) line(g, top.map(([x, y]) => [x, y + d]), 5, C.pageLine);
        line(g, [[s * 604, 540], [s * 628, 600]], 5, C.pageLine);
        const tp = P(top, false);
        g.strokeStyle = INK; g.lineWidth = 2 * 34 + 2 * THIN; g.stroke(tp);
        g.strokeStyle = s < 0 ? lin(g, -672, 0, 0, 0, [[0, C.teal], [1, C.tealL]]) : lin(g, 0, 0, 672, 0, [[0, C.teal], [1, C.tealD]]); g.lineWidth = 2 * 34; g.stroke(tp);
        g.strokeStyle = C.gold; g.stroke(P([[s * 566, 502], [s * 585, 512], [s * 672, 500]], false));
        line(g, [[s * 566, 470], [s * 556, 548]], THIN, INK);
      });
      g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(slab);
    }
    const sp = P([[-92, 306], [-78, 236], [0, 204], [78, 236], [92, 306], [58, 350], [0, 360], [-58, 350]]);       // the spine, seen end-on
    shape(g, sp, lin(g, -90, 210, 90, 360, [[0, C.teal], [1, C.tealD]]), 0);
    inside(g, sp, () => { g.fillStyle = C.gold; g.fillRect(-120, 238, 240, 18); g.fillRect(-120, 314, 240, 18); for (const y of [238, 256, 314, 332]) line(g, [[-120, y], [120, y]], 5, INK); });
    g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(sp);
    reduce('hat');
  }

  // ------------------------------------------------------------------ the body: striped socks, boots, shorts, the coat
  const COAT = sym([[0, 1150], [130, 1152], [238, 1196], [300, 1292], [326, 1480], [352, 1694, 1], [264, 1652], [176, 1722, 1], [88, 1660], [0, 1728, 1]]);
  function paintBody() {
    const g = mk('body', CX - 480, 1100, CX + 480, 2300); g.translate(CX, 0);
    for (const s of [-1, 1]) {
      const lp = P(side([[40, 1690], [204, 1690], [198, 1850], [184, 2010], [48, 2010], [44, 1850]], s));
      g.fillStyle = C.cream; g.fill(lp);
      inside(g, lp, () => { g.fillStyle = C.teal; for (const y of [1800, 1904]) g.fillRect(-300, y, 600, 52); });
      g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(lp);
      const bp = P(side([[22, 1980], [208, 1980], [216, 2096], [288, 2158], [304, 2224], [284, 2252], [26, 2252], [18, 2150]], s));
      shape(g, bp, lin(g, 0, 1980, 0, 2250, [[0, C.coral], [1, C.coralD]]), 0);
      inside(g, bp, () => {
        g.fillStyle = C.cream; g.fillRect(-340, 1960, 680, 74); line(g, [[s * 6, 2034], [s * 230, 2034]], THIN, INK);
        const tc = ell(s * 258, 2212, 74, 64); g.fillStyle = C.cream; g.fill(tc); g.strokeStyle = INK; g.lineWidth = THIN; g.stroke(tc);
        g.fillStyle = C.sole; g.fillRect(-340, 2222, 680, 40); line(g, [[s * 6, 2222], [s * 320, 2222]], THIN, INK);
      });
      g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(bp);
    }
    const sh = P(sym([[0, 1560], [250, 1560], [258, 1690], [240, 1782], [34, 1782], [0, 1724, 1]]));
    shape(g, sh, lin(g, 0, 1560, 0, 1790, [[0, C.plumL], [1, C.plum]]));
    const cp = P(COAT);
    shape(g, cp, lin(g, -260, 1160, 260, 1720, [[0, C.coatL], [.5, C.coat], [1, C.coatD]]), 0);
    inside(g, cp, () => {
      g.fillStyle = 'rgba(150,70,10,.28)'; g.fill(ell(0, 1168, 270, 78));                              // the head's shadow
      taper(g, [[-262, 1262], [-300, 1420], [-322, 1570], [-334, 1664]], 16, 10, C.rim);              // a light band down the lit edge
      line(g, [[0, 1306], [0, 1716]], THIN, C.coatLine);
      const pk = P([[112, 1470, 1], [232, 1470, 1], [236, 1570], [174, 1596], [112, 1570]]);         // a pocket with a rolled note in it
      const nt = P([[146, 1410, 1], [200, 1404, 1], [206, 1480, 1], [150, 1486, 1]], true, .1); shape(g, nt, C.page, THIN); g.fillStyle = C.coral; g.fillRect(140, 1438, 72, 14);
      shape(g, pk, C.coat, 0); g.strokeStyle = C.coatLine; g.lineWidth = THIN; g.stroke(pk);
    });
    g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(cp);
    for (const s of [-1, 1]) {                              // a round cream collar in two lobes, and a gold clasp
      const cl = P(side([[8, 1172, 1], [70, 1150], [204, 1166], [236, 1238], [172, 1302], [72, 1298], [8, 1238]], s));
      shape(g, cl, lin(g, 0, 1150, 0, 1300, [[0, C.cream], [1, C.creamD]]), 12);
    }
    const cs = ell(0, 1262, 30); shape(g, cs, lin(g, -30, 1232, 30, 1292, [[0, C.gold], [1, C.goldD]]), 10); g.fillStyle = C.plum; g.fill(ell(0, 1262, 9));
    reduce('body');
  }

  // ------------------------------------------------------------------ arms: a bell sleeve with a turned cream cuff and a chunky hand
  function paintArm(name, s, hand) {
    const g = mk(name, CX - 600, 1120, CX + 600, 1860); g.translate(CX, 0);
    const sk = lin(g, 0, 1590, 0, 1780, [[0, C.skin], [1, C.skinD]]);
    if (hand === 'fist') {
      const hp = P(side([[250, 1600], [330, 1588], [404, 1606], [422, 1680], [392, 1746], [318, 1762], [256, 1730], [240, 1664]], s));
      shape(g, hp, sk);
      inside(g, hp, () => { for (const d of [0, 46, 92]) line(g, side([[284 + d, 1716], [290 + d, 1742], [282 + d, 1764]], s), THIN, C.skinLine); line(g, side([[248, 1672], [300, 1660], [356, 1668]], s), THIN, C.skinLine); });
    } else {
      for (const [dx, len, a] of [[-62, 92, 12], [-20, 112, 4], [24, 108, -5], [64, 84, -14]]) {
        g.save(); g.translate(s * (330 + dx), 1700); g.rotate(s * a * D2R); const f = new Path2D(); f.roundRect(-23, 0, 46, len, 23); shape(g, f, sk); g.restore();
      }
      const th = P(side([[256, 1640], [214, 1668], [212, 1730], [252, 1740]], s)); shape(g, th, sk);
      const pm = P(side([[250, 1600], [400, 1600], [418, 1680], [394, 1736], [324, 1752], [262, 1730], [242, 1670]], s)); shape(g, pm, sk);
    }
    const sl = P(side([[206, 1212], [286, 1196], [344, 1248], [380, 1420], [424, 1620], [232, 1640], [230, 1440], [204, 1300]], s));
    shape(g, sl, lin(g, s * 210, 1200, s * 420, 1620, s > 0 ? [[0, C.coat], [1, C.coatD]] : [[0, C.coat], [1, C.coatL]]), 0);
    inside(g, sl, () => {
      g.fillStyle = lin(g, 0, 1550, 0, 1640, [[0, C.cream], [1, C.creamD]]); const cf = new Path2D(); cf.moveTo(s * 200, 1568); cf.lineTo(s * 450, 1544); cf.lineTo(s * 450, 1700); cf.lineTo(s * 200, 1700); cf.closePath(); g.fill(cf);
      line(g, [[s * 200, 1568], [s * 450, 1544]], THIN, INK);
      if (s < 0) taper(g, [[-322, 1246], [-366, 1400], [-396, 1530]], 14, 9, C.rim);
      line(g, side([[250, 1400], [292, 1424], [330, 1408]], s), THIN, C.coatLine);
    });
    g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(sl);
    reduce(name);
  }

  // ------------------------------------------------------------------ the quill: as tall as the keeper
  function paintQuill() {
    const g = mk('quill', CX - 240, 200, CX + 240, 2290); g.translate(CX, 0);
    const sh = P([[-13, 1380, 1], [13, 1380, 1], [11, 2150, 1], [-11, 2150, 1]], true, 0); shape(g, sh, lin(g, -13, 0, 13, 0, [[0, C.cream], [1, C.creamD]]), 14);
    const nb = P([[-27, 2128, 1], [27, 2128, 1], [21, 2192], [0, 2264, 1], [-21, 2192]]); shape(g, nb, lin(g, -27, 2128, 27, 2260, [[0, C.gold], [1, C.goldD]]), 14); line(g, [[0, 2190], [0, 2250]], 5);
    const vp = [[0, 236, 1], [74, 330], [128, 520], [140, 740], [132, 800, 1], [84, 838, 1], [130, 880], [112, 1080], [78, 1260], [40, 1400], [14, 1470, 1], [-14, 1470, 1], [-56, 1400], [-104, 1230], [-140, 1050, 1], [-96, 1010, 1], [-152, 960], [-164, 720], [-132, 470], [-66, 316]];
    const vane = P(vp);
    shape(g, vane, lin(g, -160, 300, 160, 1400, [[0, C.tealL], [.5, C.teal], [1, C.tealD]]), 0);
    inside(g, vane, () => {
      for (let y = 470; y < 1400; y += 150) for (const s of [-1, 1]) line(g, [[0, y], [s * 70, y - 70], [s * 150, y - 110]], THIN, C.tealD);
      taper(g, [[0, 262], [0, 1470]], 8, 22, C.cream);
    });
    g.strokeStyle = INK; g.lineWidth = OUT; g.stroke(vane);
    reduce('quill');
  }

  paintPuffs(); for (const ex of Object.keys(EYES)) paintHead('head_' + ex, ex);
  paintHat(); paintBody(); paintArm('arm_l', -1, 'fist'); paintArm('arm_r', 1, 'open'); paintQuill();

  // ------------------------------------------------------------------ previews
  await new FontFace('lab', `url(data:font/ttf;base64,${FONT})`).load().then(f => self.fonts ? self.fonts.add(f) : document.fonts.add(f)).catch(() => {});
  function figure(g, ox, oy, k, head, o = {}) {          // an assembled figure: sheet point (CX, 0) lands at (ox, oy), scale k
    const put = (name, deg = 0, piv = null) => {
      const l = L[name]; g.save(); g.translate(ox, oy); g.scale(k, k);
      if (deg && piv) { g.translate(piv[0], piv[1]); g.rotate(deg * D2R); g.translate(-piv[0], -piv[1]); }
      g.drawImage(l.c, l.x0 - CX, l.y0); g.restore();
    };
    if (!o.noShadow) { g.fillStyle = o.dark ? 'rgba(0,0,0,.3)' : 'rgba(70,40,90,.17)'; g.beginPath(); g.ellipse(ox, oy + 2256 * k, 420 * k, 46 * k, 0, 0, TAU); g.fill(); }
    if (!o.headOnly) {
      put('hair_back', o.ht || 0, PIV.head); put('body');
      if (o.quill) { g.save(); g.translate(ox, oy); g.scale(k, k); g.translate(o.quill[0], o.quill[1]); g.rotate((o.quill[2] || 0) * D2R); g.translate(0, -1700); g.drawImage(L.quill.c, L.quill.x0 - CX, L.quill.y0); g.restore(); }
      put('arm_l', o.al || 0, PIV.arm_l); put('arm_r', o.ar || 0, PIV.arm_r);
    } else put('hair_back');
    put(head, o.ht || 0, PIV.head); put('hat', (o.ht || 0) + (o.hat || 0), PIV.head);
  }
  const png = async c => { const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(s); };
  const label = (g, t, x, y, sz = 34, col = '#3a2440', al = 'center') => { g.font = `${sz}px lab, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); };
  const HOLD = { quill: [-420, 1646, -5], al: 12 };
  const out = { parts: {} };
  {
    const c = new OffscreenCanvas(2000, 1300), g = c.getContext('2d'); g.fillStyle = '#efe3d0'; g.fillRect(0, 0, 2000, 1300);
    figure(g, 480, 20, .54, 'head_grin', HOLD); figure(g, 1420, 20, .54, 'head_wow', { ar: -100, hat: -5 });
    out.preview = await png(c);
  }
  {
    const c = new OffscreenCanvas(900, 1300), g = c.getContext('2d'); g.fillStyle = '#1b2550'; g.fillRect(0, 0, 900, 1300); figure(g, 480, 20, .54, 'head_neutral', { ...HOLD, dark: 1 }); out.on_dark = await png(c);
  }
  {
    const c = new OffscreenCanvas(1500, 1160), g = c.getContext('2d'); g.fillStyle = '#efe3d0'; g.fillRect(0, 0, 1500, 1160); figure(g, 750, -120, 1, 'head_grin', { headOnly: 1, noShadow: 1 }); out.zoom_head = await png(c);
  }
  let sheet;
  {
    const W = 1600, H = 2280, c = new OffscreenCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#efe3d0'; g.fillRect(0, 0, W, H);
    label(g, 'THE LOREKEEPER', 60, 92, 64, '#33254f', 'left'); label(g, 'our own host for the game-lore series', 62, 136, 30, '#7d4cc4', 'left');
    figure(g, 440, 110, .5, 'head_grin', HOLD); figure(g, 1150, 110, .5, 'head_wow', { ar: -100, hat: -5 });
    label(g, 'digs up the lore', 440, 1300, 30); label(g, '"wait, WHAT?!"', 1150, 1300, 30);
    [['head_neutral', 'NEUTRAL'], ['head_grin', 'GRIN'], ['head_wow', 'WOW'], ['head_smug', 'SMUG'], ['head_fluster', 'FLUSTERED'], ['head_blink', 'BLINK']].forEach(([n, t], i) => {
      const x = 280 + (i % 3) * 520, y = 1310 + Math.floor(i / 3) * 420; figure(g, x, y, .32, n, { headOnly: 1, noShadow: 1 }); label(g, t, x, y + 440, 28);
    });
    const sw = [C.coat, C.hair, C.teal, C.coral, C.cream, C.skin, C.plum, INK]; sw.forEach((col, i) => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(60 + i * 96, 2196, 76, 50, 12); g.fill(); g.stroke(); });
    label(g, 'thick plum outline, flat colour, one gradient per shape', W - 60, 2232, 26, '#7a6a80', 'right');
    out.design_sheet = await png(c); sheet = c;
  }
  { const c = new OffscreenCanvas(360, 513), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(sheet, 0, 0, 360, 513); out.phone = await png(c); }
  for (const k of Object.keys(L)) out.parts[k] = { png: await png(L[k].c), x0: L[k].x0, y0: L[k].y0 };
  out.piv = PIV; return out;
};

(async () => {
  const b = await chromium.launch(), pg = await b.newPage();
  pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('page error:', e.message));
  const res = await pg.evaluate(PAINT, FONT);
  const save = (n, b64) => fs.writeFileSync(path.join(OUT_DIR, n), Buffer.from(b64, 'base64'));
  for (const [k, p] of Object.entries(res.parts)) { save(k + '.png', p.png); fs.writeFileSync(path.join(OUT_DIR, k + '_sheet.json'), JSON.stringify({ sheet_x0: p.x0, sheet_y0: p.y0, scale: 1 })); }
  for (const n of ['preview', 'on_dark', 'zoom_head', 'design_sheet', 'phone']) save(n + '.png', res[n]);
  const at = k => [1200 + res.piv[k][0], res.piv[k][1]], j = k => ({ pivot: at(k), at: at(k) });
  fs.writeFileSync(path.join(OUT_DIR, 'rig_sheet.json'), JSON.stringify({ head: j('head'), hat: j('head'), hair_back: j('head'), arm_l: j('arm_l'), arm_r: j('arm_r'), char: { feet: [1200, 2252], top: 204, height: 1.5 } }, null, 1));
  await b.close(); console.log('painted', Object.keys(res.parts).length, 'parts into', OUT_DIR);
})();
