// The poison warden, painted in code (HTML5 Canvas 2D in headless Chromium) as puppet parts in the chunky parts-sheet style of
// docs/ref/kael/surgeon_parts_sheet.jpg: a big wide head straight on the collar, a massive coat, thick sleeves, big drawn hands,
// one THICK dark outline round every part, thinner inner lines, soft gradient shading (the black cloth is blue-charcoal with
// edge lights, never flat black). Every part is drawn in ONE shared space ("sheet pixels") in its assembled rest position.
//   node tools/rick/chars/warden_a.js OUT_DIR
// writes wings / body / arm_l / arm_r / head_{neutral,talk,shout,blink}.png (+ NAME_sheet.json), rig_sheet.json, preview.png, poses.png
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node warden_a.js OUT_DIR'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const PAINT = async () => {
  // ------------------------------------------------------------------ sheet space
  const SW = 2600, SH = 2300, CX = 1300;            // the sheet; drawing x is measured from the figure's centre line
  const TOP = 200, FEET = 2200;                     // cap top and ground: the character is 2000 px tall
  const HS = .76, HEADY = 531;                       // the head is drawn in its own space (origin on the eye line), then scaled
  const BDY = -30;                                   // the torso sits this much higher than first drawn: longer legs
  const PIV = { head: [0, 724], arm_l: [-448, 990 + BDY], arm_r: [448, 990 + BDY], wings: [0, 1150 + BDY] };
  const ARM_REST = { l: 5 * Math.PI / 180, r: 3 * Math.PI / 180 };   // the arms hang a little outward, not quite alike
  const INK = '#120e1f', OUTW = 18, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const THIN = 6, MED = 9;                          // inner line weights (the outer outline is 18)
  const L = {};                                     // layers by part name: {c, x0, y0}

  // ------------------------------------------------------------------ helpers
  const SS = 2;                                     // everything is painted at twice the size and reduced at the end: clean edges on clipped shapes
  function mk(name, x0, y0, x1, y1) {
    const c = new OffscreenCanvas((x1 - x0) * SS, (y1 - y0) * SS), g = c.getContext('2d');
    g.setTransform(SS, 0, 0, SS, (CX - x0) * SS, -y0 * SS); g.lineJoin = 'round'; g.lineCap = 'round';
    L[name] = { c, x0, y0 }; return g;
  }
  function reduce(name) {
    const l = L[name], c = new OffscreenCanvas(l.c.width / SS, l.c.height / SS), g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(l.c, 0, 0, c.width, c.height); l.c = c;
  }
  // A smooth curve through points. [x, y] is a smooth point, [x, y, 1] a sharp corner. Tangents bisect the two neighbours and the
  // handles are a fixed share of each chord, which keeps unevenly spaced points from wobbling.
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
  function sample(pts, closed = false, per = 14, k = .34) {
    const S = segs(pts, closed, k), out = [];
    S.forEach(([a, b, c, d], si) => {
      for (let j = (si ? 1 : 0); j <= per; j++) {
        const t = j / per, m = 1 - t;
        out.push([m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]);
      }
    });
    return out;
  }
  const mir = pts => pts.map(([x, y, c]) => [-x, y, c]).reverse();
  const sym = half => [...half, ...mir(half).slice(1, -1)];      // a half outline from the centre top to the centre bottom, mirrored
  const flip = (pts, sx) => sx > 0 ? pts : pts.map(([x, y, c]) => [-x, y, c]);
  const ell = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
  const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const lin = (g, a, b, c, d, st) => { const q = g.createLinearGradient(a, b, c, d); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const rad = (g, x, y, r, st, x2 = x, y2 = y) => { const q = g.createRadialGradient(x2, y2, 0, x, y, r); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const g3 = (g, a, b, c, d, cols) => lin(g, a, b, c, d, [[0, cols[0]], [.5, cols[1]], [1, cols[2]]]);
  const fill = (g, p, style) => { g.fillStyle = style; g.fill(p); };
  const stroke = (g, p, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
  function inside(g, clip, fn) { g.save(); g.clip(clip); fn(); g.restore(); }
  function soft(g, p, col, blur) { g.save(); g.filter = `blur(${blur * SS}px)`; g.fillStyle = col; g.fill(p); g.restore(); }
  // A brush stroke along a curve with a width that changes along it (widths are spread evenly along the stroke). Returns the
  // filled outline and the two offset edges, so a tapering form (a horn, a finger) can be built from its centre line.
  function ribbon(pts, widths, per = 14, caps = true) {
    const C = sample(pts, false, per), n = C.length - 1, A = [], B = [];
    const wAt = u => { const f = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(f)), t = f - i; const s = t * t * (3 - 2 * t); return widths[i] + (widths[i + 1] - widths[i]) * s; };
    for (let i = 0; i <= n; i++) {
      const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, w = wAt(i / n) / 2;
      A.push([C[i][0] + ty / tl * w, C[i][1] - tx / tl * w]); B.push([C[i][0] - ty / tl * w, C[i][1] + tx / tl * w]);
    }
    const p = new Path2D(); p.moveTo(A[0][0], A[0][1]); A.forEach(q => p.lineTo(q[0], q[1]));
    if (caps && wAt(1) > .5) p.arc(C[n][0], C[n][1], wAt(1) / 2, Math.atan2(A[n][1] - C[n][1], A[n][0] - C[n][0]), Math.atan2(B[n][1] - C[n][1], B[n][0] - C[n][0]));
    for (let i = n; i >= 0; i--) p.lineTo(B[i][0], B[i][1]);
    if (caps && wAt(0) > .5) p.arc(C[0][0], C[0][1], wAt(0) / 2, Math.atan2(B[0][1] - C[0][1], B[0][0] - C[0][0]), Math.atan2(A[0][1] - C[0][1], A[0][0] - C[0][0]));
    p.closePath(); return { p, A, B, C };
  }
  const brush = (g, pts, widths, col = INK, per = 14) => fill(g, ribbon(pts, widths, per).p, col);
  // an edge light: a lighter band just inside a shape's edge (the edge points are part of the shape's outline)
  function rim(g, clip, pts, w, col, a = 1) { inside(g, clip, () => { g.globalAlpha = a; fill(g, ribbon(pts, [0, 2 * w, 2 * w, 2 * w, 0], 14, false).p, col); g.globalAlpha = 1; }); }
  // faint paint grain over what is already drawn: breaks up banding in the long dark gradients
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const grainTile = (() => {
    const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = rnd() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 1.5 + rnd() * 4; }
    g.putImageData(d, 0, 0); return c;
  })();
  function grain(name) {
    const g = L[name].c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = g.createPattern(grainTile, 'repeat'); g.fillRect(0, 0, L[name].c.width, L[name].c.height); g.restore();
  }
  // The thick outer outline: the part's own silhouette, grown evenly by OUTW, laid under the paint. One outline round the whole
  // part whatever shapes it is built from, exactly like the single contour round a cluster on the style sheet.
  function outlineRing(c, r = OUTW) {
    const w = c.width, h = c.height, s = new OffscreenCanvas(w, h), sg = s.getContext('2d');
    for (let i = 0; i < 3; i++) sg.drawImage(c, 0, 0);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, w, h);
    const grow = (src, rr) => {                                         // grown in two half steps: after the first, no tip is thin enough to leave gaps
      const o = new OffscreenCanvas(w, h), og = o.getContext('2d'), N = 72;
      for (let i = 0; i < N; i++) { const a = i / N * TAU; og.drawImage(src, Math.cos(a) * rr, Math.sin(a) * rr); }
      og.drawImage(src, 0, 0); return o;
    };
    return grow(grow(s, r / 2), r / 2);
  }
  function finish(name, ring) {
    const l = L[name], o = new OffscreenCanvas(l.c.width, l.c.height), og = o.getContext('2d');
    og.drawImage(ring || outlineRing(l.c), 0, 0); og.drawImage(l.c, 0, 0); l.c = o;
  }

  // ------------------------------------------------------------------ palette (light comes from the upper left)
  const K = {
    coat: ['#37406a', '#232742', '#141424'], lapel: ['#424969', '#2a2e46', '#18192a'], wing: ['#37344f', '#211d31', '#13101e'], rim: '#7f88ab',
    maroon: ['#b23f62', '#8b2c4c', '#5c1b35'], gold: ['#ffe58a', '#f4bd30', '#b57c18'], cord: ['#f7e9ae', '#dcc26c', '#9a8040'],
    belt: ['#b27439', '#885424', '#492a13'], btn: ['#d3d8e6', '#9aa1b6', '#646b83'], cuff: ['#dddbec', '#b3b1ca', '#817f9d'],
    hand: ['#c3d3e5', '#97adc6', '#6b82a0'], skin: ['#f8e0b6', '#eac596', '#c99a72'], hair: ['#363851', '#1f1f31', '#121120'],
    horn: ['#3f4260', '#232438', '#131321'], white: ['#ffffff', '#e9eaf4', '#b7bad3'], line2: '#2a3150',
  };

  // ================================================================== WINGS
  {
    const g = mk('wings', 200, 360, 2400, 1900);
    g.translate(0, BDY);
    const outline = [[230, 905], [420, 715], [655, 452, 1], [706, 560], [812, 690], [912, 916], [990, 1190, 1], [884, 1196], [806, 1300], [820, 1540, 1], [716, 1430], [640, 1492], [658, 1764, 1], [548, 1590], [410, 1510], [250, 1490]];
    const bones = [[[640, 556], [800, 742], [916, 976], [982, 1176]], [[640, 556], [726, 880], [798, 1250], [818, 1524]], [[640, 556], [640, 1000], [646, 1440], [657, 1748]]];
    for (const sx of [1, -1]) {
      g.save(); if (sx < 0) { g.translate(0, 16); g.scale(-1, 1); g.rotate(-.02); }
      const lit = sx < 0;                                                // the wing on the light's side
      const w = P(outline);
      fill(g, w, lin(g, 300, 500, 900, 1700, [[0, lit ? '#3a3c5a' : K.wing[0]], [.5, K.wing[1]], [1, K.wing[2]]]));
      inside(g, w, () => {
        soft(g, P([[884, 1196], [806, 1300], [820, 1540], [780, 1330], [770, 1150]]), 'rgba(8,7,18,.55)', 26);      // the membrane darkens into each arch
        soft(g, P([[716, 1430], [640, 1492], [658, 1764], [600, 1520], [640, 1350]]), 'rgba(8,7,18,.55)', 26);
        soft(g, P([[548, 1590], [410, 1510], [250, 1490], [300, 1380], [520, 1430]]), 'rgba(8,7,18,.5)', 26);
        soft(g, P([[300, 900], [480, 730], [650, 560], [760, 760], [560, 900]]), 'rgba(96,102,150,.28)', 40);         // light on the shoulder of the wing
        for (const b of bones) {                                                                                      // finger bones: a raised ridge with a shadow under it
          soft(g, ribbon(b.map(([x, y]) => [x + 10, y + 6]), [34, 26, 14, 4]).p, 'rgba(6,6,16,.5)', 9);
          fill(g, ribbon(b, [26, 20, 13, 5]).p, lit ? '#474a6c' : '#3a3c5a');
        }
        fill(g, ribbon([[236, 936], [430, 748], [640, 556]], [40, 34, 26]).p, lit ? '#474a6c' : '#3a3c5a');
        for (const b of bones) brush(g, b.map(([x, y]) => [x + 11, y + 3]), [2, 5, 4, 1]);
        brush(g, [[250, 956], [440, 770], [640, 580]], [2, 5, 5, 2]);
      });
      rim(g, w, [[230, 905], [420, 715], [655, 452]], 9, lit ? '#8790b4' : '#6a7194');
      rim(g, w, lit ? [[655, 452], [706, 560], [812, 690], [912, 916], [990, 1190]] : [[990, 1190], [884, 1196], [806, 1300], [812, 1420]], 7, '#6a7194', .8);
      g.restore();
    }
  }

  // ================================================================== BODY
  {
    const g = mk('body', 640, 540, 1960, 2280);
    // ---- grey trousers tucked into black boots (behind the coat), toes turned out
    for (const sx of [1, -1]) {
      const d = sx < 0 ? 6 : 0;                                                                                      // the two legs are not twins
      const tr = P(flip([[66, 1760], [280, 1760], [304 + d, 1880], [308 + d, 1984], [280, 2040], [236, 2054], [124, 2054], [84, 2038], [58, 1980], [60, 1880]], sx));
      fill(g, tr, lin(g, sx * 180 - 150, 1840, sx * 180 + 150, 2060, [[0, '#5b607c'], [.5, '#40445c'], [1, '#2a2c40']]));
      inside(g, tr, () => {
        soft(g, rrect(sx > 0 ? 20 : -340, 1730, 320, 166, 20), 'rgba(8,8,20,.8)', 24);                               // the coat's shadow
        soft(g, ell(sx * 180 + 96, 1990, 50, 90), 'rgba(8,8,20,.45)', 20);
        soft(g, ell(sx * 180 - 70, 1990, 34, 60), 'rgba(170,178,220,.28)', 16);
        brush(g, flip([[128, 2050], [150, 2000], [146, 1936]], sx), [3, 7, 2]); brush(g, flip([[232, 2050], [218, 2006], [226, 1952]], sx), [3, 6, 2]);   // gathers above the boot
        brush(g, flip([[180, 2052], [182, 2022]], sx), [3, 5, 1.5]);
      });
      rim(g, tr, sx > 0 ? [[60, 1880], [58, 1980], [84, 2038]] : [[-304 - d, 1880], [-308 - d, 1984], [-280, 2040]], 7, '#9299ba', .85);
      stroke(g, tr, THIN);
      const bt = flip([[92, 2034, 1], [180, 2046], [268, 2034, 1], [272, 2098], [302, 2122], [350 + d, 2148], [374 + d, 2178], [372 + d, 2200, 1], [96, 2200, 1], [90, 2110]], sx), boot = P(bt);
      fill(g, boot, lin(g, sx * 200 - 140, 2040, sx * 200 + 140, 2200, [[0, '#3e4260'], [.45, '#222437'], [1, '#101019']]));
      inside(g, boot, () => {
        soft(g, P(flip([[80, 2020], [280, 2020], [280, 2062], [180, 2076], [80, 2062]], sx)), 'rgba(6,6,16,.65)', 10);  // under the trouser's hem
        fill(g, P(sx > 0 ? [[230, 2128], [300, 2140], [344, 2164], [300, 2168], [240, 2152]] : [[-352, 2160], [-304, 2134], [-250, 2124], [-262, 2146], [-310, 2160]]), 'rgba(150,160,210,.38)');   // a clean shine on the toe
        fill(g, rrect(sx > 0 ? 60 : -400, 2178, 340, 30, 0), '#0b0a13');                                             // sole
      });
      rim(g, boot, sx > 0 ? [[90, 2110], [91, 2070], [92, 2034]] : [[-272, 2098], [-302, 2122], [-350 - d, 2148], [-374 - d, 2178]], 7, '#8088aa', .85);
      if (sx > 0) rim(g, boot, [[272, 2098], [302, 2122], [350, 2148]], 5, '#8088aa', .45);
      stroke(g, boot, THIN);
      brush(g, flip([[92, 2034], [180, 2046], [268, 2034]], sx), [MED, MED, MED]);                                     // the boot's top edge
      brush(g, flip([[96, 2178], [230, 2180], [372 + d, 2177]], sx), [4, 5, 4]);
    }
    // ---- the coat: one massive shape, a touch asymmetric, full round shoulders under the arms
    g.translate(0, BDY);
    const coatR = [[0, 815], [220, 825], [400, 858], [492, 905], [522, 990], [508, 1150], [490, 1350], [480, 1480], [488, 1580], [500, 1720], [492, 1812], [460, 1872], [230, 1888], [0, 1892]];
    const coatL = [[-232, 1894], [-466, 1879], [-496, 1816], [-503, 1720], [-490, 1580], [-482, 1480], [-492, 1350], [-509, 1150], [-523, 992], [-493, 907], [-400, 860], [-220, 825]];
    const coat = P([...coatR, ...coatL]);
    fill(g, coat, lin(g, -430, 880, 430, 1900, [[0, K.coat[0]], [.42, K.coat[1]], [1, K.coat[2]]]));
    const beltTop = x => 1462 + 23 * (1 - (x / 490) ** 2) - x * .012, BH = 66;
    const lapelPts = sx => flip([[130, 636], [372, 630], [530, 658, 1], [474, 786], [400, 880], [308, 962, 1], [322, 1014, 1], [236, 1096], [6, 1196, 1], [140, 1090], [236, 975], [290, 890], [330, 800], [282, 706]], sx);
    inside(g, coat, () => {
      soft(g, ell(-170, 1290, 210, 190), 'rgba(120,130,190,.2)', 60);                                                 // light on the chest
      soft(g, ell(-210, 1720, 150, 190), 'rgba(110,120,180,.12)', 60);
      soft(g, ell(260, 1760, 260, 230), 'rgba(5,5,14,.5)', 60);                                                       // the far lower side falls into shadow
      for (const sx of [1, -1]) {                                                                                     // the arms' shadows down the sides
        soft(g, P(flip([[340, 900], [540, 880], [520, 1760], [400, 1800], [366, 1300]], sx)), 'rgba(5,5,14,.6)', 22);
        soft(g, P(lapelPts(sx).map(([x, y]) => [x, y + 26])), 'rgba(5,5,14,.6)', 14);                                 // the lapels' shadows
      }
      soft(g, P([[-490, beltTop(-490) + BH - 8], [0, beltTop(0) + BH - 8], [490, beltTop(490) + BH - 8], [490, beltTop(490) + BH + 26], [0, beltTop(0) + BH + 30], [-490, beltTop(-490) + BH + 26]]), 'rgba(5,5,14,.6)', 11);
      soft(g, P([[-250, 1888], [0, 1895], [250, 1888], [490, 1842], [490, 1920], [-490, 1920], [-490, 1842]]), 'rgba(5,5,14,.5)', 26);   // toward the hem
      // long folds in the skirt of the coat, each a soft shadow with a drawn line and a light edge
      for (const [pts, w] of [[[[-292, 1556], [-310, 1710], [-330, 1868]], 7], [[[268, 1560], [288, 1710], [304, 1860]], 7], [[[-120, 1590], [-128, 1730], [-122, 1882]], 5]]) {
        soft(g, ribbon(pts.map(([x, y]) => [x + 20, y]), [10, 46, 54]).p, 'rgba(5,5,14,.42)', 14);
        brush(g, pts, [1, w, w * .8, 2]);
        brush(g, pts.map(([x, y]) => [x - 8, y + 16]), [0, 3.5, 3.5, 0], 'rgba(127,136,171,.4)');
      }
      // the overlapping front edge of the double-breasted coat
      const front = [[8, 1196], [22, 1330], [30, 1462], [34, 1620], [36, 1760], [30, 1892]];
      soft(g, ribbon(front.map(([x, y]) => [x + 16, y]), [20, 30, 30, 30]).p, 'rgba(5,5,14,.5)', 10);
      brush(g, front, [3, 6, 6, 6, 5]);
      brush(g, front.map(([x, y]) => [x - 7, y]), [0, 3.5, 4, 4, 3], 'rgba(127,136,171,.55)');
    });
    rim(g, coat, [[-400, 860], [-493, 907], [-523, 992], [-509, 1150], [-492, 1350], [-482, 1480], [-490, 1580], [-503, 1720], [-496, 1816], [-466, 1879]], 9, K.rim);
    rim(g, coat, [[-466, 1879], [-232, 1894], [0, 1892]], 5, K.rim, .45);
    rim(g, coat, [[220, 825], [400, 858], [492, 905]], 7, K.rim, .7); rim(g, coat, [[-220, 825], [-400, 860]], 8, K.rim);

    // ---- buttons: two columns of round grey ones
    const BTN = [[-150, 1314], [153, 1310], [-153, 1400], [150, 1404], [-152, 1636], [151, 1640], [-149, 1752], [153, 1748]];
    for (const [x, y] of BTN) {
      soft(g, ell(x + 7, y + 10, 30), 'rgba(4,4,12,.7)', 7);
      const b = ell(x, y, 28); fill(g, b, rad(g, x, y, 34, [[0, K.btn[0]], [.55, K.btn[1]], [1, K.btn[2]]], x - 9, y - 10)); stroke(g, b, THIN);
      g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4.5; g.beginPath(); g.arc(x, y, 17, -2.6, -1.5); g.stroke();
      g.strokeStyle = 'rgba(70,76,100,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 17, .3, 1.5); g.stroke(); g.restore();
    }

    // ---- belt: dark strap, lighter leather segments, a brass buckle with a prong
    {
      const xs = [-486, -360, -240, -120, 0, 120, 240, 360, 484];
      const strap = P([...xs.map(x => [x, beltTop(x)]), ...xs.slice().reverse().map(x => [x, beltTop(x) + BH])]);
      const sg = g3(g, 0, 1462, 0, 1552, [K.belt[1], K.belt[2], '#341c0c']);
      inside(g, coat, () => {
        fill(g, strap, sg);
        for (const sx of [1, -1]) for (const [a, b] of [[104, 180], [200, 276], [296, 372], [392, 466]]) {
          const xa = sx * a, xb = sx * b, sgm = P([[xa, beltTop(xa) + 10, 1], [xb, beltTop(xb) + 10, 1], [xb, beltTop(xb) + BH - 10, 1], [xa, beltTop(xa) + BH - 10, 1]]);
          g.lineJoin = 'round'; stroke(g, sgm, 8, '#2e1808'); fill(g, sgm, g3(g, 0, beltTop(xa) + 8, 0, beltTop(xa) + BH - 6, K.belt)); stroke(g, sgm, 2.5, 'rgba(46,24,8,.8)');
          inside(g, sgm, () => brush(g, [[Math.min(xa, xb) + 6, beltTop(xa) + 17], [Math.max(xa, xb) - 6, beltTop(xb) + 17]], [0, 4, 4, 0], 'rgba(255,214,150,.55)'));
        }
        for (const sx of [1, -1]) soft(g, P(flip([[350, 1440], [520, 1440], [520, 1570], [380, 1570]], sx)), 'rgba(5,5,14,.45)', 18);
        stroke(g, strap, MED);
      });
      g.save(); g.translate(2, beltTop(0) + BH / 2); g.rotate(-.025);
      soft(g, rrect(-80, -50, 176, 122, 16), 'rgba(4,4,12,.55)', 8);
      const fr = new Path2D(); fr.roundRect(-86, -58, 172, 116, 18); fr.roundRect(-58, -32, 116, 64, 8);
      inside(g, rrect(-58, -32, 116, 64, 8), () => { fill(g, rrect(-70, -24, 140, 48, 0), g3(g, 0, -24, 0, 24, K.belt)); soft(g, rrect(-70, -40, 140, 22, 0), 'rgba(40,20,6,.6)', 6); brush(g, [[-60, -13], [60, -13]], [3, 4, 3], 'rgba(255,214,150,.5)'); });
      g.fillStyle = lin(g, -86, -58, 86, 58, [[0, K.gold[0]], [.45, K.gold[1]], [1, K.gold[2]]]); g.fill(fr, 'evenodd');
      stroke(g, rrect(-86, -58, 172, 116, 18), MED); stroke(g, rrect(-58, -32, 116, 64, 8), THIN);
      brush(g, [[-74, -44], [-30, -47], [40, -47]], [0, 5, 5, 0], 'rgba(255,250,220,.8)');
      const pr = rrect(-66, -9, 76, 18, 9); fill(g, pr, g3(g, 0, -9, 0, 9, K.gold)); stroke(g, pr, THIN * .8);
      g.restore();
    }

    // ---- the maroon inner collar with its two badges, and the tie
    const maroon = P(sym([[0, 660], [280, 660], [340, 790], [300, 900], [250, 985], [150, 1100], [0, 1210]]));
    fill(g, maroon, lin(g, -300, 680, 260, 1180, [[0, K.maroon[0]], [.5, K.maroon[1]], [1, K.maroon[2]]]));
    inside(g, maroon, () => {
      for (const sx of [1, -1]) {                                                                                    // the shirt front under the collar's turned edge: a tone darker
        const front = P(flip([[30, 952, 1], [180, 1052, 1], [150, 1100], [40, 1190], [20, 1010]], sx));
        fill(g, front, lin(g, 0, 940, 0, 1180, [[0, '#6a1f3c'], [1, '#4c152c']]));
        soft(g, ribbon(flip([[30, 966], [180, 1066]], sx), [26, 26]).p, 'rgba(34,6,24,.55)', 9);
        brush(g, flip([[26, 950], [100, 998], [182, 1053]], sx), [THIN, THIN, 3], '#2c0b1c');
        brush(g, flip([[40, 948], [108, 992], [180, 1041]], sx), [0, 3.5, 0], 'rgba(255,160,180,.4)');
      }
      soft(g, ell(0, 850, 330, 110), 'rgba(34,6,26,.75)', 30);                                                        // the head's shadow on the collar
      soft(g, ell(-290, 760, 50, 110), 'rgba(255,150,170,.22)', 26);
    });
    function badge(g, s, glyph) {                                                                                     // a yellow square badge: frame, black field, a yellow dagger emblem
      soft(g, rrect(-s / 2 + 5, -s / 2 + 8, s, s, s * .16), 'rgba(20,4,16,.55)', 6);
      const o = rrect(-s / 2, -s / 2, s, s, s * .17); fill(g, o, lin(g, -s / 2, -s / 2, s / 2, s / 2, [[0, K.gold[0]], [.5, K.gold[1]], [1, K.gold[2]]])); stroke(g, o, THIN);
      const f = rrect(-s / 2 + s * .14, -s / 2 + s * .14, s * .72, s * .72, s * .08); fill(g, f, lin(g, 0, -s / 2, 0, s / 2, [[0, '#2a2940'], [1, '#141322']])); stroke(g, f, 3, '#6b4a10');
      const u = s / 100, gy = lin(g, 0, -30 * u, 0, 30 * u, [[0, K.gold[0]], [1, K.gold[1]]]);
      fill(g, P([[-7 * u, -12 * u, 1], [7 * u, -12 * u, 1], [5 * u, 14 * u], [0, 28 * u, 1], [-5 * u, 14 * u]]), gy);                                // blade
      fill(g, P([[-4 * u, -28 * u, 1], [4 * u, -28 * u, 1], [4 * u, -12 * u, 1], [-4 * u, -12 * u, 1]]), gy);                                        // grip
      fill(g, glyph ? ribbon([[-23 * u, -8 * u], [0, -15 * u], [23 * u, -8 * u]], [7 * u, 8 * u, 7 * u], 10).p : rrect(-23 * u, -17 * u, 46 * u, 8 * u, 3 * u), gy);   // guard
      brush(g, [[-s / 2 + 9, -s / 2 + 7], [s / 2 - 16, -s / 2 + 7]], [0, 3.5, 3.5, 0], 'rgba(255,255,235,.75)');
    }
    for (const [x, y, r, gl] of [[-182, 944, -.4, 0], [185, 946, .42, 1]]) { g.save(); g.translate(x, y); g.rotate(r); badge(g, 94, gl); g.restore(); }
    {
      const blade = P([[-31, 960, 1], [31, 960, 1], [52, 1046], [68, 1108], [10, 1192, 1], [-60, 1106], [-48, 1046]]);
      fill(g, blade, lin(g, -60, 950, 60, 1190, [[0, '#3a3f5c'], [.5, '#252840'], [1, '#161726']]));
      inside(g, blade, () => { soft(g, rrect(-70, 944, 140, 44, 0), 'rgba(5,5,14,.7)', 12); soft(g, P([[20, 964], [70, 1108], [10, 1192], [30, 1100]]), 'rgba(5,5,14,.45)', 10); });
      rim(g, blade, [[-31, 960], [-48, 1046], [-60, 1106], [10, 1192]], 6, K.rim, .8); stroke(g, blade, THIN);
      const knot = P([[-46, 886, 1], [46, 886, 1], [33, 964], [0, 971], [-33, 964]]);
      fill(g, knot, lin(g, -40, 886, 40, 970, [[0, '#444a6a'], [1, '#1f2135']])); inside(g, knot, () => soft(g, rrect(-60, 862, 120, 56, 0), 'rgba(5,5,14,.75)', 12));
      rim(g, knot, [[-46, 886], [-39, 926], [-33, 964]], 5, K.rim, .8); stroke(g, knot, THIN);
    }

    // ---- the black turned-up collar and lapels, one shape each side, over the maroon
    for (const sx of [1, -1]) {
      const pts = lapelPts(sx), lp = P(pts);
      fill(g, lp, lin(g, sx * 520 - 120, 620, sx * 100 + 80, 1190, [[0, sx < 0 ? K.lapel[0] : '#383e5c'], [.5, K.lapel[1]], [1, K.lapel[2]]]));
      inside(g, lp, () => {
        soft(g, ell(sx * 160, 720, 170, 120), 'rgba(5,5,14,.6)', 34);                                                 // behind the head
        soft(g, P(flip([[308, 962], [322, 1014], [236, 1096], [240, 1010]], sx)), 'rgba(5,5,14,.3)', 12);
        if (sx < 0) soft(g, ell(-440, 745, 60, 90), 'rgba(130,140,200,.25)', 26);
      });
      // edge lights on the edges that face the light (upper left)
      if (sx < 0) { rim(g, lp, flip([[372, 630], [530, 658], [474, 786], [400, 880], [308, 962]], sx), 9, K.rim); rim(g, lp, flip([[322, 1014], [236, 1096], [6, 1196]], sx), 7, K.rim, .85); }
      else { rim(g, lp, [[282, 706], [330, 800], [290, 890], [236, 975], [140, 1090], [6, 1196]], 8, K.rim, .9); rim(g, lp, [[130, 636], [372, 630], [530, 658]], 8, K.rim, .85); rim(g, lp, [[308, 962], [322, 1014]], 5, K.rim, .6); }
      stroke(g, lp, MED);
      brush(g, flip([[308, 962], [278, 972], [252, 990]], sx), [MED, 6, 2]);                                           // the notch seam between collar and lapel
    }

    // ---- the pale gold cord, looped twice from his right shoulder across the chest to a hook
    {
      const loops = [[[-400, 816], [-362, 892], [-324, 990], [-304, 1110], [-246, 1228], [-146, 1278], [-56, 1232]], [[-380, 808], [-330, 876], [-280, 956], [-234, 1046], [-178, 1118], [-112, 1168], [-58, 1208]]];
      for (const lp of loops) { g.save(); g.filter = `blur(${7 * SS}px)`; stroke(g, P(lp.map(([x, y]) => [x + 5, y + 13]), false), 24, 'rgba(4,4,12,.6)'); g.restore(); }
      for (const lp of loops) {
        const p = P(lp, false); stroke(g, p, 32); stroke(g, p, 21, lin(g, -400, 800, -40, 1260, [[0, K.cord[0]], [.5, K.cord[1]], [1, K.cord[2]]]));
        const C = sample(lp, false, 9); g.save(); g.lineCap = 'butt';
        for (let i = 2; i < C.length - 1; i += 2) {                                                                   // the twist of the rope
          const tx = C[i + 1][0] - C[i - 1][0], ty = C[i + 1][1] - C[i - 1][1], tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux;
          g.strokeStyle = 'rgba(120,96,40,.85)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(C[i][0] + nx * 9.5 - ux * 7, C[i][1] + ny * 9.5 - uy * 7); g.lineTo(C[i][0] - nx * 9.5 + ux * 7, C[i][1] - ny * 9.5 + uy * 7); g.stroke();
        }
        g.restore();
        brush(g, lp.map(([x, y]) => [x - 5, y - 4]), [0, 3.5, 3.5, 3.5, 0], 'rgba(255,252,225,.65)');
      }
      for (const [x, y, r] of [[-392, 812, 24], [-50, 1220, 21]]) { soft(g, ell(x + 4, y + 8, r), 'rgba(4,4,12,.5)', 6); const kn = ell(x, y, r, r * .9, -.4); fill(g, kn, rad(g, x, y, r * 1.2, [[0, K.cord[0]], [.6, K.cord[1]], [1, K.cord[2]]], x - 7, y - 8)); stroke(g, kn, THIN); }
    }
  }

  // ================================================================== ARMS (arm space: origin on the shoulder pivot, +y down the arm)
  function hatch(g, clip, lines, col = K.line2, w = 4.5) { inside(g, clip, () => lines.forEach(l => brush(g, l, [1.5, w, w, 1.5], col))); }
  const handPaint = g => lin(g, -120, 540, 130, 810, [[0, K.hand[0]], [.5, K.hand[1]], [1, K.hand[2]]]);
  function digit(g, f, HG) {                                              // one finger: thin dark edge, flat fill, a soft shadow side and a light side
    stroke(g, f.p, 9, K.line2); fill(g, f.p, HG);
    inside(g, f.p, () => { soft(g, ribbon(f.C.map(([x, y]) => [x + 17, y + 4]), [16, 16, 14]).p, 'rgba(70,92,132,.5)', 7); soft(g, ribbon(f.C.map(([x, y]) => [x - 14, y - 4]), [10, 10, 8]).p, 'rgba(236,244,255,.5)', 6); });
  }
  function wraps(g, f, us, bow = 7) {                                     // bandage turns across a finger
    const n = f.C.length - 1, ls = [];
    for (const u of us) { const i = Math.max(1, Math.round(u * n)), a = f.A[i], b = f.B[i], q = f.C[Math.min(n, i + 1)], r = f.C[i - 1], tx = q[0] - r[0], ty = q[1] - r[1], tl = Math.hypot(tx, ty); ls.push([[a[0] * 1.1 - b[0] * .1, a[1] * 1.1 - b[1] * .1], [(a[0] + b[0]) / 2 + tx / tl * bow, (a[1] + b[1]) / 2 + ty / tl * bow], [b[0] * 1.1 - a[0] * .1, b[1] * 1.1 - a[1] * .1]]); }
    hatch(g, f.p, ls);
  }
  function openHand(g, T) {                                               // T: the side of the thumb (toward the body)
    const HG = handPaint(g);
    const palm = P([[-86, 536], [86, 536], [98, 606], [97, 662], [62, 688], [0, 694], [-62, 688], [-97, 662], [-98, 606]]);
    const F = [[-T * 67, 116, -T * 13, 44], [-T * 23, 148, -T * 5, 47], [T * 22, 160, T * 2, 49], [T * 66, 140, T * 9, 48]];       // little finger first, index last
    const fingers = F.map(([x, len, a, w]) => { const s = Math.sin(a * D2R), c = Math.cos(a * D2R); return ribbon([[x, 648], [x + s * len * .5 - c * 2 * Math.sign(a), 648 + c * len * .5], [x + s * len, 648 + c * len]], [w, w, w * .97, w * .82]); });
    const thumb = ribbon([[T * 60, 592], [T * 108, 626], [T * 131, 668], [T * 137, 716]], [64, 58, 52, 43]);
    digit(g, thumb, HG); fingers.forEach(f => digit(g, f, HG));
    fill(g, palm, HG);                                                                                               // the back of the hand covers the roots of the fingers
    inside(g, palm, () => { soft(g, rrect(-120, 520, 240, 50, 0), 'rgba(40,56,96,.6)', 12); soft(g, ell(70, 640, 36, 70), 'rgba(70,92,132,.35)', 16); soft(g, ell(-46, 620, 44, 50), 'rgba(236,244,255,.4)', 18); });
    hatch(g, palm, [[[-104, 584], [0, 599], [104, 582]], [[-104, 620], [0, 636], [104, 618]]]);
    brush(g, [[-97, 660], [-62, 687], [0, 693], [62, 687], [97, 660]], [2, 5, 5, 5, 2], K.line2);                       // the wrap's edge along the knuckles     // wraps across the back of the hand
    fingers.forEach((f, k) => wraps(g, f, k === 0 ? [.4, .7] : [.36, .58, .8]));
    wraps(g, thumb, [.55, .8], 6);
  }
  function fistHand(g, T) {
    const HG = handPaint(g);
    const back = P([[-88, 536], [88, 536], [101, 606], [104, 670], [84, 702], [0, 710], [-84, 702], [-104, 670], [-101, 606]]);
    const stubs = [[-T * 70, 754, 46], [-T * 24, 770, 48], [T * 23, 774, 49], [T * 69, 762, 48]].map(([x, yb, w]) => ({ x, yb, C: [[x, 700], [x, yb - 20]], p: P([[x - w / 2, 686], [x + w / 2, 686], [x + w / 2 + 2, yb - 26], [x + w / 2 - 12, yb - 3], [x, yb], [x - w / 2 + 12, yb - 3], [x - w / 2 - 2, yb - 26]]) }));
    for (const s of stubs) { digit(g, s, HG); hatch(g, s.p, [[[s.x - 30, s.yb - 34], [s.x, s.yb - 25], [s.x + 30, s.yb - 35]]]); }
    const thumb = ribbon([[T * 56, 604], [T * 104, 640], [T * 119, 692], [T * 100, 742]], [60, 58, 52, 44]);
    digit(g, thumb, HG); wraps(g, thumb, [.52, .78], 6);
    fill(g, back, HG);
    inside(g, back, () => { soft(g, rrect(-120, 520, 240, 50, 0), 'rgba(40,56,96,.6)', 12); soft(g, ell(74, 640, 36, 80), 'rgba(70,92,132,.35)', 16); soft(g, ell(-46, 620, 44, 50), 'rgba(236,244,255,.4)', 18); });
    hatch(g, back, [[[-108, 584], [0, 599], [108, 582]], [[-108, 622], [0, 638], [108, 620]]]);
    brush(g, [[-104, 668], [-84, 701], [0, 709], [84, 701], [104, 668]], [2, 5, 5, 5, 2], K.line2);                     // the wrap's edge along the knuckles
  }
  for (const side of ['l', 'r']) {
    const sx = side === 'l' ? -1 : 1, [px, py] = PIV['arm_' + side], o = sx;                                          // o: the outer side of this arm
    const g = mk('arm_' + side, sx < 0 ? 560 : 1560, 820, sx < 0 ? 1040 : 2040, 1860);
    g.translate(px, py); g.rotate(-sx * ARM_REST[side]);
    // sleeve: thick, a full round cap on the pivot, then a relaxed curve (the elbow a little out), never a straight tube
    const bend = y => o * 24 * Math.sin(Math.PI * Math.max(0, Math.min(470, y)) / 470);
    const sl = [[0, -104], [o * 76, -72], [o * 105, 0], [bend(120) + o * 104, 120], [bend(240) + o * 101, 240], [bend(350) + o * 102, 350], [bend(444) + o * 107, 444], [bend(450), 451],
      [bend(444) - o * 103, 444], [bend(350) - o * 99, 350], [bend(240) - o * 98, 240], [bend(120) - o * 102, 120], [-o * 104, 0], [-o * 74, -74]];
    const sleeve = P(sl);
    fill(g, sleeve, lin(g, -40, -110, 40, 460, [[0, '#3a4060'], [.5, '#2b2f49'], [1, '#222539']]));
    const edgeL = (sx < 0 ? sl.slice(0, 7) : [sl[0], ...sl.slice(8).reverse()]).map(([x, y]) => [x, y]);
    inside(g, sleeve, () => {
      soft(g, rrect(-130, 254, 260, 26, 0), 'rgba(5,5,14,.55)', 9);                                                   // under the armband
      soft(g, rrect(-130, 398, 260, 30, 0), 'rgba(5,5,14,.35)', 12);
      fill(g, ribbon(edgeL.map(([x, y]) => [x + 30, y + 8]).slice(1), [0, 9, 10, 9, 0], 14, false).p, 'rgba(150,160,205,.13)');   // a second, fainter band inside the edge light
    });
    rim(g, sleeve, edgeL, 11, '#7780a6');
    // armband with the square badge
    const c = bend(200), band = P([[c - o * 110, 142, 1], [c, 153], [c + o * 116, 140, 1], [c + o * 118, 246, 1], [c, 260], [c - o * 110, 250, 1]]);
    fill(g, band, lin(g, c - 120, 142, c + 120, 260, [[0, K.maroon[0]], [.55, K.maroon[1]], [1, K.maroon[2]]]));
    inside(g, band, () => { soft(g, ribbon([[c + 118, 140], [c + 122, 252]], [50, 50]).p, 'rgba(40,8,28,.5)', 14); brush(g, [[c - 104, 155], [c, 165], [c + 104, 153]], [0, 4, 4, 0], 'rgba(255,170,190,.45)'); });
    stroke(g, band, MED);
    g.save(); g.translate(c + sx * 3, 201); g.rotate(sx * .035); badge(g, 88, 0); g.restore();
    // the forearm's end: cuff and hand swing back in toward the body
    g.save(); g.translate(bend(444), 430); g.rotate(o * 4.5 * D2R); g.translate(0, -430);
    // the hand first, so the cuff sits over the wrist
    g.save(); g.translate(0, 506); g.rotate(side === 'r' ? -.03 : .04); g.scale(1.1, 1.1); g.translate(0, -540);
    if (side === 'r') openHand(g, -sx); else fistHand(g, -sx);
    g.restore();
    // grey cuff with two black buttons
    const cuff = P([[-o * 119, 422, 1], [0, 432], [o * 123, 420, 1], [o * 127, 524, 1], [0, 538], [-o * 122, 528, 1]]);
    fill(g, cuff, lin(g, -120, 420, 120, 540, [[0, K.cuff[0]], [.6, K.cuff[1]], [1, K.cuff[2]]]));
    inside(g, cuff, () => {
      soft(g, rrect(78, 400, 80, 160, 0), 'rgba(96,92,130,.55)', 16);                                                 // the far side, a tone darker
      soft(g, rrect(-130, 410, 260, 24, 0), 'rgba(40,40,80,.4)', 8);
      brush(g, [[-104, 516], [0, 528], [104, 514]], [0, 4, 4, 0], 'rgba(255,255,255,.5)');
    });
    stroke(g, cuff, MED);
    for (const [bx, by] of [[-30, 480], [30, 477]]) {
      const b = ell(bx, by, 17); fill(g, b, rad(g, bx, by, 19, [[0, '#3a3c58'], [1, '#12111c']], bx - 5, by - 6)); stroke(g, b, 4);
      g.save(); g.strokeStyle = 'rgba(200,206,235,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 9.5, -2.7, -1.6); g.stroke(); g.restore();
    }
    for (const l of [[[-88, 456], [-74, 450]], [[-86, 468], [-72, 462]], [[80, 500], [94, 494]], [[82, 512], [92, 507]]]) brush(g, l, [1.5, 3.5, 1.5], 'rgba(60,56,92,.8)');
    g.restore();
  }

  // ================================================================== HEAD (head space: origin on the eye line, scaled by HS)
  const t = THIN / HS, m = MED / HS;
  const zig = [[186, 284], [152, 338, 1], [121, 304, 1], [91, 352, 1], [60, 314, 1], [30, 358, 1], [0, 318, 1]];
  const faceR = [[62, -114], [146, -126], [218, -104], [252, -50], [264, 44], [258, 150], [234, 234]];
  const facePts = [[0, -78, 1], ...faceR, ...zig, ...mir(zig).slice(1), ...mir(faceR)];
  function headBase() {
    const g = mk('head', 660, 20, 1940, 960);
    g.translate(0, HEADY); g.scale(HS, HS);
    // ---- horns: black, sweeping out and up, two white stripes at the base
    for (const sx of [1, -1]) {
      const cl = sx > 0 ? [[278, -212], [334, -300], [414, -360], [504, -388], [586, -420], [640, -498]] : [[-278, -212], [-337, -303], [-420, -365], [-512, -396], [-596, -432], [-646, -514]];
      const h = ribbon(cl, [124, 118, 102, 80, 48, 3], 16, false), n = h.C.length - 1;
      const up = sx > 0 ? h.A : h.B, lo = sx > 0 ? h.B : h.A;                                                         // upper and lower edges
      fill(g, h.p, lin(g, sx * 334 - 80, -440, sx * 454 + 60, -260, [[0, K.horn[0]], [.5, K.horn[1]], [1, K.horn[2]]]));
      inside(g, h.p, () => {
        soft(g, ribbon(lo.slice(8, n - 6).map(([x, y]) => [x, y - 6]), [40, 34, 20]).p, 'rgba(5,5,14,.55)', 12);
        for (const [u0, u1] of [[.13, .215], [.3, .385]]) {
          const i0 = Math.round(u0 * n), i1 = Math.round(u1 * n), st = new Path2D();
          const mid = i => { const tx = h.C[i + 1][0] - h.C[i - 1][0], ty = h.C[i + 1][1] - h.C[i - 1][1], tl = Math.hypot(tx, ty); return [(h.A[i][0] + h.B[i][0]) / 2 + tx / tl * 20, (h.A[i][1] + h.B[i][1]) / 2 + ty / tl * 20]; };
          const E = (a, b) => [a[0] * 1.2 - b[0] * .2, a[1] * 1.2 - b[1] * .2];
          st.moveTo(...E(h.A[i0], h.B[i0])); for (let i = i0; i <= i1; i++) st.lineTo(...E(h.A[i], h.B[i]));
          st.quadraticCurveTo(...mid(i1), ...E(h.B[i1], h.A[i1])); for (let i = i1; i >= i0; i--) st.lineTo(...E(h.B[i], h.A[i]));
          st.quadraticCurveTo(...mid(i0), ...E(h.A[i0], h.B[i0])); st.closePath();
          fill(g, st, lin(g, up[i0][0], up[i0][1], lo[i0][0], lo[i0][1], [[0, K.white[0]], [.55, K.white[1]], [1, K.white[2]]])); stroke(g, st, t * .9);
        }
      });
      rim(g, h.p, up.slice(6, n - 2), 6 / HS, K.rim, .9);
    }
    // ---- hair and beard: one black mass with a tufted edge round the jaw
    const HG = lin(g, -280, -300, 280, 400, [[0, K.hair[0]], [.45, K.hair[1]], [1, K.hair[2]]]);
    const hair = P(sym([[0, -268], [215, -268], [308, -228], [338, -130], [344, 0], [340, 130], [322, 242], [270, 334], [156, 398], [0, 422]]));
    fill(g, hair, HG);
    const contour = sample([[342, 80], [334, 190], [306, 284], [248, 354], [142, 404], [0, 424], [-142, 404], [-248, 354], [-306, 284], [-334, 190], [-342, 80]], false, 12);
    { const N = 9, n = contour.length - 1;                                                                           // tufts lean down and overlap like shingles
      for (let k = 0; k < N; k++) {
        const u = (k + .5) / N, i = Math.round(u * n), c = contour[i], a = contour[Math.max(0, i - 3)], b = contour[Math.min(n, i + 3)];
        let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl; const nx = ty, ny = -tx;
        const len = 50 + 8 * Math.sin(k * 2.4 + 1), wd = 70 + 6 * Math.cos(k * 1.7), dx = nx * .8, dy = ny * .8 + .5, dl = Math.hypot(dx, dy), ox = dx / dl, oy = dy / dl;
        fill(g, P([[c[0] - tx * wd - nx * 16, c[1] - ty * wd - ny * 16], [c[0] - tx * wd * .45 + ox * len * .6, c[1] - ty * wd * .45 + oy * len * .6], [c[0] + ox * len + tx * wd * .15, c[1] + oy * len + ty * wd * .15, 1], [c[0] + tx * wd * .75 + ox * len * .15, c[1] + ty * wd * .75 + oy * len * .15], [c[0] + tx * wd - nx * 16, c[1] + ty * wd - ny * 16]]), HG);
      }
    }
    inside(g, hair, () => {
      soft(g, ell(-300, -120, 36, 120), 'rgba(120,128,190,.32)', 20);                                                 // sheen on the lit side
      soft(g, ell(-230, 280, 60, 80), 'rgba(120,128,190,.22)', 26);
      soft(g, ell(240, 276, 110, 130), 'rgba(4,4,12,.5)', 34);
      soft(g, rrect(-360, -280, 720, 70, 0), 'rgba(4,4,12,.6)', 16);                                                  // under the cap
      for (const [pts, a] of [[[[-302, -190], [-322, -90], [-320, 40]], .5], [[[-292, 170], [-266, 276], [-208, 350]], .4], [[[-170, 356], [-100, 390], [-12, 404]], .3], [[[306, -180], [324, -80], [322, 40]], .22]]) brush(g, pts, [0, 5, 5, 0], `rgba(132,140,186,${a})`);
      for (const pts of [[[-236, 284], [-200, 334], [-146, 370]], [[234, 288], [198, 338], [142, 374]], [[-44, 372], [0, 386], [46, 372]]]) brush(g, pts, [1, 5, 1], 'rgba(6,5,14,.7)');
    });
    // ---- pointed ears
    for (const sx of [1, -1]) {
      const ear = P(flip([[240, -36], [282, -92], [370, -154, 1], [354, -56], [320, 30], [284, 72], [244, 80]], sx));
      fill(g, ear, lin(g, sx * 252 - 30, -140, sx * 346 + 30, 70, [[0, K.skin[0]], [.6, K.skin[1]], [1, K.skin[2]]]));
      inside(g, ear, () => {
        const inner = P(flip([[270, -30], [298, -74], [340, -112], [330, -52], [306, 10], [280, 40]], sx));
        fill(g, inner, lin(g, 0, -110, 0, 50, [[0, '#d09a70'], [1, '#b87e5c']])); soft(g, P(flip([[270, -30], [298, -74], [318, -86], [292, -20], [280, 40]], sx)), 'rgba(120,60,50,.4)', 6);
        brush(g, flip([[274, -26], [300, -72], [338, -108]], sx), [2, 5, 2], 'rgba(96,48,44,.85)');
      });
      stroke(g, ear, m);
    }
    // ---- the face showing inside the hair: a widow's peak above, the beard's zigzag below the mouth
    const face = P(facePts);
    fill(g, face, rad(g, -20, 60, 430, [[0, K.skin[0]], [.5, '#f1d0a2'], [.8, K.skin[1]], [1, K.skin[2]]], -76, 10));
    inside(g, face, () => {
      soft(g, P([[-280, -140], [0, -120], [280, -140], [280, -62], [130, -54], [0, -32], [-130, -54], [-280, -62]]), 'rgba(132,74,78,.5)', 16);     // the brim's shadow over the brow
      for (const sx of [1, -1]) soft(g, P(flip([[30, -6], [112, -42], [206, -74], [214, -110], [30, -84]], sx)), 'rgba(150,86,78,.3)', 9);          // heavy brow ridges
      soft(g, ell(266, 130, 56, 190), 'rgba(176,104,84,.42)', 22); soft(g, ell(-270, 140, 38, 170), 'rgba(176,104,84,.25)', 20);                    // the cheeks turning under the hair
      soft(g, P([...zig.map(([x, y]) => [x, y - 4]), ...mir(zig).slice(1).map(([x, y]) => [x, y - 4]), [-220, 370], [220, 370]]), 'rgba(150,84,70,.45)', 12);   // the beard's shadow on the chin
      soft(g, ell(-156, 120, 62, 50), 'rgba(255,244,222,.5)', 22); soft(g, ell(150, 116, 50, 40), 'rgba(255,244,222,.25)', 20);                      // cheek lights
      soft(g, P([[16, -10], [40, 70], [62, 130], [36, 152], [22, 70]]), 'rgba(170,100,80,.42)', 9);                                                   // the nose's shadow side
      soft(g, ell(4, 164, 56, 12), 'rgba(160,90,76,.45)', 8);
    });
    stroke(g, face, m);
    for (const sx of [1, -1]) brush(g, flip([[262, 100], [250, 190], [212, 262]], sx), [0, 9, 9, 0], sx < 0 ? 'rgba(150,156,196,.55)' : 'rgba(110,116,160,.35)');   // grey light on the whiskers by the cheek
    // nose and frown lines
    brush(g, [[18, -4], [21, 58], [25, 102], [53, 128], [47, 147], [21, 147], [0, 154], [-21, 147], [-47, 147], [-53, 128], [-25, 102], [-20, 58], [-17, 6]], [3, 7, 7.5, 9, 9, 8, 8, 8, 9, 8, 5.5, 4.5, 2], '#4a241f', 10);   // a long nose: two bridge lines down to broad wings
    brush(g, [[-10, -50], [-7, -24]], [3, 7, 3], '#4a241f'); brush(g, [[11, -52], [8, -27]], [3, 7, 3], '#4a241f');
    // ---- the staff cap: crown, band, glossy peak, winged gold badge; it sits a degree off level
    g.save(); g.translate(0, -200); g.rotate(-.022); g.translate(0, 200);
    const crown = P([[0, -436], [130, -430], [236, -410], [288, -382], [296, -356], [262, -300], [236, -264], [223, -238], [0, -230], [-222, -238], [-234, -264], [-259, -300], [-292, -358], [-285, -384], [-234, -412], [-128, -431]]);
    fill(g, crown, lin(g, -240, -436, 220, -230, [[0, '#484e70'], [.5, '#2a2e46'], [1, '#181929']]));
    inside(g, crown, () => {
      soft(g, ell(-130, -396, 130, 40), 'rgba(140,150,210,.3)', 22); soft(g, rrect(-290, -262, 580, 40, 0), 'rgba(4,4,12,.6)', 12);
      brush(g, [[-270, -368], [-150, -402], [0, -412], [150, -402], [272, -366]], [0, 4.5, 5, 5, 4.5, 0], 'rgba(127,136,171,.6)');   // the piping round the top
      soft(g, ell(214, -320, 60, 70), 'rgba(4,4,12,.45)', 20);
    });
    rim(g, crown, [[-222, -238], [-234, -264], [-259, -300], [-292, -358], [-285, -384], [-234, -412], [-128, -431], [0, -436]], 7 / HS, K.rim, .9);
    stroke(g, crown, m);
    const peak = P([[-234, -200], [0, -186], [234, -200], [260, -164, 1], [148, -130], [0, -118], [-148, -130], [-260, -164, 1]]);
    fill(g, peak, lin(g, -220, -200, 180, -110, [[0, '#3b4060'], [.4, '#1b1c2c'], [1, '#0b0b13']]));
    inside(g, peak, () => { soft(g, P([[-214, -176], [-46, -166], [66, -162], [-34, -148], [-190, -156]]), 'rgba(170,180,235,.45)', 7); brush(g, [[-222, -158], [-136, -137], [0, -126], [136, -137]], [0, 4, 5, 4, 0], 'rgba(127,136,171,.7)'); soft(g, rrect(-260, -204, 520, 26, 0), 'rgba(4,4,12,.7)', 6); });
    stroke(g, peak, m);
    const band = P([[-223, -242, 1], [0, -233], [223, -242, 1], [235, -192, 1], [0, -176], [-235, -192, 1]]);
    fill(g, band, lin(g, -220, -240, 220, -180, [[0, '#2c2f47'], [1, '#12121d']])); stroke(g, band, m);
    { const cordp = P([[-228, -208], [0, -194], [228, -208]], false); stroke(g, cordp, 18); stroke(g, cordp, 9, lin(g, -220, 0, 220, 0, [[0, K.gold[0]], [.5, K.gold[1]], [1, K.gold[2]]]));
      for (const sx of [1, -1]) { const b = ell(sx * 227, -209, 12); fill(g, b, rad(g, sx * 227, -209, 14, [[0, K.gold[0]], [1, K.gold[2]]], sx * 227 - 4, -213)); stroke(g, b, t * .8); } }
    { const by = -326, GW = lin(g, 0, by - 50, 0, by + 20, [[0, K.gold[0]], [1, K.gold[1]]]);                         // badge: a disc between three-feather wings, three studs above
      for (const sx of [1, -1]) for (let k = 2; k >= 0; k--) {
        const f = ribbon([[sx * 24, by - 8 + k * 11], [sx * (84 - k * 7), by - 26 + k * 15], [sx * (152 - k * 27), by - 52 + k * 25]], [23, 24, 4]);
        stroke(g, f.p, t * 1.4); fill(g, f.p, GW);
      }
      const d = ell(0, by, 38); stroke(g, d, t * 1.5); fill(g, d, rad(g, 0, by, 40, [[0, K.gold[0]], [.7, K.gold[1]], [1, K.gold[2]]], -10, by - 11));
      fill(g, ell(0, by, 25), '#1b1a2b'); fill(g, P([[-5, by - 5, 1], [5, by - 5, 1], [0, by + 16, 1]]), K.gold[0]); fill(g, rrect(-2.6, by - 16, 5.2, 12, 1), K.gold[0]); fill(g, rrect(-11, by - 9, 22, 5, 2), K.gold[0]);
      for (const [x, y] of [[-36, by - 66], [0, by - 76], [36, by - 66]]) fill(g, ell(x, y, 5.5), K.gold[0]);
    }
    g.restore();
    return g;
  }
  // ---- the four faces: eyes and mouth over the same head
  function faceOn(g, kind) {
    const LN = '#4a241f';
    for (const sx of [1, -1]) {
      const cx = sx * 113, cy = 2, low = sx < 0 ? 3 : 0;                                                              // one brow sits a hair lower
      const browPts = [[sx * 30, 2 + low], [sx * 108, -33 + low], [sx * 188, -62 + low]];
      const bs = sample(browPts, false, 10), under = new Path2D();
      under.moveTo(bs[0][0], bs[0][1]); bs.forEach(q => under.lineTo(q[0], q[1])); under.lineTo(sx * 210, 90); under.lineTo(sx * 10, 90); under.closePath();
      inside(g, under, () => {                                                                                        // the brow cuts across the top of the eye: a glare
        const ring = ell(cx, cy, 55, 53); fill(g, ring, rad(g, cx, cy, 56, [[0, '#a8708e'], [.7, '#94607e'], [1, '#774868']])); stroke(g, ring, t);
        const eye = ell(cx, cy, 40);
        if (kind === 'blink') {
          fill(g, eye, lin(g, 0, cy - 40, 0, cy + 40, [[0, '#d9ac80'], [1, '#e9c79a']])); stroke(g, eye, t);
          brush(g, [[cx - 37, cy + 6], [cx, cy + 21], [cx + 37, cy + 6]], [5, 11, 5]);
          brush(g, [[cx - 30, cy - 12], [cx, cy - 4], [cx + 30, cy - 12]], [0, 3.5, 0], 'rgba(120,70,60,.6)');
        } else {
          fill(g, eye, rad(g, cx, cy + 6, 43, [[0, '#ffffff'], [.7, '#f6f5fb'], [1, '#d9d8e8']]));
          inside(g, eye, () => soft(g, ell(cx, cy - 38, 56, 24), 'rgba(70,50,110,.55)', 8));
          stroke(g, eye, t * 1.1);
          fill(g, ell(cx, cy + 4, 14), '#17122a'); fill(g, ell(cx - 4.5, cy - 1, 3.6), 'rgba(255,255,255,.9)');
        }
      });
      brush(g, browPts, [21, 16, 5]);                                                                                 // thin angry brows, heavy at the nose
      const tear = ribbon([[sx * 90, 54], [sx * 79, 92], [sx * 70, 134]], [7, 17, 12, 2]);                            // the bluish teardrop line under each eye
      stroke(g, tear.p, t * 1.2, '#2c3a5c'); fill(g, tear.p, lin(g, 0, 54, 0, 134, [[0, '#b5e0f6'], [1, '#6fb0dc']]));
    }
    for (const sx of [1, -1]) { brush(g, flip([[66, 140], [98, 172], [124, 212]], sx), [2, 6, 2], LN); brush(g, flip([[180, 70], [192, 118], [186, 164]], sx), [1.5, 4.5, 1.5], 'rgba(74,36,31,.5)'); }   // the folds beside the mouth, gaunt cheek lines
    if (kind === 'shout' || kind === 'talk') {
      const big = kind === 'shout';
      const lipO = big ? [[-78, 178], [0, 172], [80, 178], [122, 212], [140, 268], [70, 287], [0, 290], [-70, 287], [-138, 268], [-120, 212]] : [[-68, 198], [0, 193], [70, 198], [102, 222], [110, 256], [56, 269], [0, 271], [-56, 269], [-108, 256], [-100, 222]];
      const lipI = big ? [[-63, 194], [0, 188], [65, 194], [104, 224], [118, 266], [0, 274], [-116, 266], [-102, 224]] : [[-56, 212], [0, 207], [58, 212], [86, 230], [92, 252], [0, 258], [-90, 252], [-84, 230]];
      const lo = P(lipO), li = P(lipI);
      fill(g, lo, lin(g, 0, lipO[1][1], 0, lipO[6][1], [[0, '#e19a6c'], [1, '#c97a52']])); stroke(g, lo, t * 1.2);
      fill(g, li, lin(g, 0, lipI[1][1], 0, lipI[5][1], [[0, '#3c0d1c'], [1, '#6c1c30']]));
      inside(g, li, () => {
        const ty = lipI[5][1];
        fill(g, ell(4, ty + 4, big ? 78 : 56, big ? 31 : 17), lin(g, 0, ty - 26, 0, ty + 10, [[0, '#f08aa0'], [1, '#d2607c']]));                       // tongue
        const tooth = (x, y, w, h) => { const p = P([[x - w / 2, y, 1], [x + w / 2, y, 1], [x + w * .12, y + h * .7], [x, y + h, 1], [x - w * .12, y + h * .7]]); fill(g, p, lin(g, 0, y, 0, y + h, [[0, '#e9e5ee'], [1, '#ffffff']])); stroke(g, p, 3.6); };
        if (big) { [[-47, 195, 29, 36], [-16, 191, 29, 39], [16, 191, 29, 39], [48, 195, 29, 36]].forEach(a => tooth(...a)); [[-75, 274, 31, -33], [-25, 277, 31, -36], [25, 277, 31, -36], [75, 274, 31, -33]].forEach(a => tooth(...a)); }
        else [[-42, 212, 26, 23], [-14, 209, 26, 25], [14, 209, 26, 25], [43, 212, 26, 23]].forEach(a => tooth(...a));
      });
      stroke(g, li, t);
    } else {
      brush(g, [[-110, 246], [-62, 224], [0, 217], [62, 224], [110, 247]], [5, 11, 13, 11, 5]);                       // shut, corners pulled down
      brush(g, [[-40, 254], [0, 259], [40, 254]], [2, 5, 2], LN);
    }
  }
  for (const kind of ['neutral', 'talk', 'shout', 'blink']) {
    const g = headBase(); faceOn(g, kind); L['head_' + kind] = L.head; delete L.head;
  }

  // ------------------------------------------------------------------ outline, crop, composites, export
  const names = ['wings', 'body', 'arm_l', 'arm_r', 'head_neutral', 'head_talk', 'head_shout', 'head_blink'];
  let headRing = null;
  for (const nm of names) { reduce(nm); grain(nm); }
  for (const nm of names) {
    if (nm.startsWith('head_')) { headRing = headRing || outlineRing(L[nm].c); finish(nm, headRing); } else finish(nm);
  }
  function bbox(c) {
    const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1];
  }
  let hb = null;
  for (const nm of names.filter(n => n.startsWith('head_'))) { const q = bbox(L[nm].c); hb = hb ? [Math.min(hb[0], q[0]), Math.min(hb[1], q[1]), Math.max(hb[2], q[2]), Math.max(hb[3], q[3])] : q; }
  for (const nm of names) {
    const l = L[nm], b = nm.startsWith('head_') ? hb : bbox(l.c);
    const c = new OffscreenCanvas(b[2] - b[0], b[3] - b[1]); c.getContext('2d').drawImage(l.c, -b[0], -b[1]);
    L[nm] = { c, x0: l.x0 + b[0], y0: l.y0 + b[1] };
  }
  const piv = n => [PIV[n][0] + CX, PIV[n][1]];
  function compose(order, bg) {
    const c = new OffscreenCanvas(SW, SH), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, SW, SH);
    for (const [nm, pv, deg] of order) {
      const l = L[nm]; g.save();
      if (deg) { const [px, py] = piv(pv); g.translate(px, py); g.rotate(deg * D2R); g.translate(-px, -py); }
      g.drawImage(l.c, l.x0, l.y0); g.restore();
    }
    return c;
  }
  const extra = {
    preview: compose([['wings'], ['body'], ['arm_l'], ['arm_r'], ['head_shout']], '#5a82aa'),
    poses: compose([['wings'], ['body'], ['arm_l', 'arm_l', 25], ['arm_r', 'arm_r', -150], ['head_talk', 'head', 6]], '#5a82aa'),
  };
  const b64 = async c => {
    const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
    return btoa(s);
  };
  const out = { parts: [], extra: [], rig: null };
  for (const nm of names) out.parts.push([nm, await b64(L[nm].c), { sheet_x0: L[nm].x0, sheet_y0: L[nm].y0, scale: 1 }]);
  for (const [nm, c] of Object.entries(extra)) out.extra.push([nm, await b64(c)]);
  const pv = n => ({ pivot: piv(n), at: piv(n) });
  out.rig = { head: pv('head'), arm_l: pv('arm_l'), arm_r: pv('arm_r'), wings: pv('wings'), char: { feet: [CX, FEET], top: TOP, height: 2.4 } };
  return out;
};

(async () => {
  const br = await chromium.launch(); const pg = await br.newPage();
  pg.on('console', msg => { if (!/willReadFrequently/.test(msg.text())) console.log('[page]', msg.text()); });
  pg.on('pageerror', e => console.error('[page error]', e.message));
  const res = await pg.evaluate(PAINT);
  await br.close();
  for (const [k, b, meta] of res.parts) { fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(b, 'base64')); fs.writeFileSync(path.join(OUT, k + '_sheet.json'), JSON.stringify(meta)); }
  for (const [k, b] of res.extra) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(b, 'base64'));
  fs.writeFileSync(path.join(OUT, 'rig_sheet.json'), JSON.stringify(res.rig));
  console.log('painted', OUT, res.parts.length, 'parts');
})();
