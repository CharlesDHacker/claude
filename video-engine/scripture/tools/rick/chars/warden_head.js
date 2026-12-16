// The poison warden's HEAD, painted in code (HTML5 Canvas 2D in headless Chromium) at the level of abstraction of
// docs/ref/kael/surgeon_parts_sheet.jpg, which is our identity: a wide round chibi head, NO nose, no creases, flat colour with
// one gentle gradient per shape, edge lights as flat lighter stripes, one very thick plum-black outline round every shape and
// only a few thin inner lines. Drawn in the shared sheet space of the other warden parts, in its assembled rest position.
//   node tools/rick/chars/warden_head.js OUT_DIR
// writes head_{neutral,talk,shout,blink}.png (+ NAME_sheet.json), rig_sheet.json and preview.png (the four heads on green)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node warden_head.js OUT_DIR'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const PAINT = async () => {
  // ------------------------------------------------------------------ sheet space (shared with the body, arms and wings)
  const CX = 1300;                                   // drawing x is measured from the figure's centre line
  const TOP = 200, FEET = 2200;                      // cap top and ground: the character is 2000 px tall
  const HS = .76, HEADY = 531;                       // the head is drawn in its own space (origin on the eye line), then scaled
  const BDY = -30;
  const PIV = { head: [0, 724], arm_l: [-448, 955 + BDY], arm_r: [448, 955 + BDY], wings: [0, 1150 + BDY] };
  const INK = '#180a1f', OUTW = 18, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const THIN = 6;                                    // inner lines: a third of the outer outline
  const L = {};                                      // layers by part name: {c, x0, y0}

  // ------------------------------------------------------------------ helpers
  const SS = 2;                                      // painted at twice the size and reduced at the end: clean edges on clipped shapes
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
  const rad = (g, x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const fill = (g, p, style) => { g.fillStyle = style; g.fill(p); };
  const stroke = (g, p, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
  function inside(g, clip, fn) { g.save(); g.clip(clip); fn(); g.restore(); }
  function soft(g, p, col, blur) { g.save(); g.filter = `blur(${blur * SS}px)`; g.fillStyle = col; g.fill(p); g.restore(); }
  // A brush stroke along a curve with a width that changes along it (widths are spread evenly along the stroke). Returns the
  // filled outline and the two offset edges, so a tapering form (a horn) can be built from its centre line.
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
  // an edge light the way the style sheet does it: a FLAT lighter stripe just inside one edge of a shape (the edge points are part
  // of the shape's outline), never a soft glow
  function stripe(g, clip, pts, w, col) { inside(g, clip, () => fill(g, ribbon(pts, [0, 2 * w, 2 * w, 2 * w, 0], 14, false).p, col)); }

  // ------------------------------------------------------------------ palette: rich colour, darks in navy and plum
  const K = {
    navy: ['#2d3559', '#1d2238'],                    // the cap and horns: the coat's dark navy, one gentle gradient
    peak: ['#1e2340', '#141829'], edge: '#5f6b9c',    // the cap's peak; the flat edge stripe
    hair: '#170a1e',                                  // hair and beard: one flat plum-black, as on the style sheet
    skin: ['#f8dbad', '#f5d3a6', '#e9b99a', '#d99f8c'], shade: 'rgba(168,92,92,.34)',
    white: ['#ffffff', '#dedbee'], gold: ['#ffd640', '#f0ad12'], tear: '#86cef4', mouth: '#4b1229',
  };

  // ================================================================== HEAD (head space: origin on the eye line, scaled by HS)
  const T = OUTW / HS, t = THIN / HS;                // the thick outline and the thin inner line, in head units
  // a shape with the thick outline OUTSIDE its edge, so every shape carries the same even contour and the fill is never eaten
  function solid(g, p, style) { stroke(g, p, 2 * T); fill(g, p, style); }
  function headBase() {
    const g = mk('head', 640, 20, 1960, 960);
    g.translate(0, HEADY); g.scale(HS, HS);
    // ---- horns: two big chunky shapes sweeping out and up, two white stripes at the base, a flat edge stripe on top
    const HORN = { r: [[250, -206], [346, -292], [448, -336], [546, -364], [616, -420], [648, -508]], l: [[-250, -212], [-350, -299], [-454, -346], [-554, -378], [-626, -438], [-654, -530]] };
    for (const sx of [1, -1]) {
      const h = ribbon(sx > 0 ? HORN.r : HORN.l, [156, 146, 126, 98, 60, 12], 16), n = h.C.length - 1, up = sx > 0 ? h.A : h.B;
      solid(g, h.p, lin(g, sx * 280, -220, sx * 640, -480, [[0, K.navy[1]], [1, K.navy[0]]]));
      inside(g, h.p, () => {
        for (const [u0, u1] of [[.15, .235], [.315, .395]]) {
          const i0 = Math.round(u0 * n), i1 = Math.round(u1 * n), st = new Path2D();
          const mid = i => { const tx = h.C[i + 1][0] - h.C[i - 1][0], ty = h.C[i + 1][1] - h.C[i - 1][1], tl = Math.hypot(tx, ty); return [(h.A[i][0] + h.B[i][0]) / 2 + tx / tl * 16, (h.A[i][1] + h.B[i][1]) / 2 + ty / tl * 16]; };
          const E = (a, b) => [a[0] * 1.2 - b[0] * .2, a[1] * 1.2 - b[1] * .2];
          st.moveTo(...E(h.A[i0], h.B[i0])); for (let i = i0; i <= i1; i++) st.lineTo(...E(h.A[i], h.B[i]));
          st.quadraticCurveTo(...mid(i1), ...E(h.B[i1], h.A[i1])); for (let i = i1; i >= i0; i--) st.lineTo(...E(h.B[i], h.A[i]));
          st.quadraticCurveTo(...mid(i0), ...E(h.A[i0], h.B[i0])); st.closePath();
          fill(g, st, lin(g, h.A[i0][0], h.A[i0][1], h.B[i0][0], h.B[i0][1], sx > 0 ? [[0, K.white[0]], [1, K.white[1]]] : [[0, K.white[1]], [1, K.white[0]]]));
        }
      });
      stripe(g, h.p, up.slice(Math.round(.46 * n), n - 3), 9 / HS, K.edge);
    }
    // ---- hair and beard: ONE flat dark shape framing the face, its lower edge a row of uneven round scallops
    const jaw = a => [384 * Math.cos(a * D2R), 52 + 348 * Math.sin(a * D2R)];
    const VA = [-14, 6, 23, 43, 61, 81, 99, 119, 136, 157, 174, 194], beard = [];                      // the valleys between scallops, in degrees round the jaw
    VA.forEach((a, i) => {
      const v = jaw(a); beard.push([v[0], v[1], 1]);
      if (i < VA.length - 1) { const am = (a + VA[i + 1]) / 2, q = jaw(am), b = 25 + [0, 4, -2, 3, 5, -1, 4, -2, 5, 0, 3][i]; beard.push([q[0] + Math.cos(am * D2R) * b, q[1] + Math.sin(am * D2R) * b]); }
    });
    const hair = P([...beard, [-360, -150], [-318, -252], [0, -290], [318, -252], [360, -150]]);
    solid(g, hair, K.hair);
    // ---- simple pointed ears
    const SKIN = rad(g, 0, -120, 462, [[0, K.skin[0]], [.5, K.skin[1]], [.79, K.skin[2]], [1, K.skin[3]]]);
    for (const sx of [1, -1]) {
      const d = sx < 0 ? 6 : 0;
      solid(g, P(flip([[350, -60], [402, -90 - d], [468, -114 - d, 1], [448, -32], [402, 32], [350, 44]], sx)), lin(g, 0, -116, 0, 44, [[0, K.skin[0]], [1, K.skin[2]]]));
      brush(g, flip([[388, 6], [408, -38], [434, -74 - d]], sx), [t, t, t]);
    }
    // ---- the face: a wide round shape, one soft gradient (lighter above, pinker toward the jaw)
    const faceR = [[0, -160], [160, -152], [256, -104], [294, -12], [302, 96], [278, 202], [218, 276], [118, 320], [0, 332]];
    const face = P(sym(faceR));
    fill(g, face, SKIN);
    inside(g, face, () => {
      soft(g, P([[-300, -176], [0, -122], [300, -176], [300, -128], [0, -74], [-300, -128]]), K.shade, 10);          // the one soft shadow: under the cap's peak
    });
    for (const [x, y, hw, tip] of [[-136, 262, 34, -116], [-70, 272, 33, -64], [-3, 276, 35, -2], [64, 271, 33, 59], [131, 260, 34, 113]]) fill(g, P([[x - hw, 356, 1], [tip, y, 1], [x + hw, 356, 1]]), K.hair);   // the beard's edge on the chin: five bold spikes following the jaw
    // ---- the peaked cap: a wide crown, a gold strap, a short peak, one bold winged badge; it sits a degree off level
    g.save(); g.translate(0, -200); g.rotate(-.02); g.translate(0, 200);
    const crown = P([[0, -436], [150, -431], [264, -406], [322, -362], [320, -316], [288, -264], [266, -210, 1], [0, -194], [-264, -212, 1], [-286, -266], [-316, -320], [-318, -366], [-260, -409], [-146, -432]]);
    solid(g, crown, lin(g, 0, -436, 0, -200, [[0, K.navy[0]], [1, K.navy[1]]]));
    stripe(g, crown, [[-286, -266], [-316, -320], [-318, -366], [-260, -409], [-146, -432], [0, -436], [150, -431]], 9 / HS, K.edge);
    const peak = P([[-262, -208, 1], [0, -192], [262, -208, 1], [296, -164], [162, -120], [0, -108], [-162, -120], [-296, -164]]);
    solid(g, peak, lin(g, 0, -200, 0, -110, [[0, K.peak[0]], [1, K.peak[1]]]));
    stripe(g, peak, [[-268, -146], [-162, -120], [0, -108], [162, -120], [268, -146]], 7 / HS, K.edge);
    { const strap = P([[-264, -214], [0, -198], [264, -214]], false); stroke(g, strap, 18 + 2 * t * 1.3); stroke(g, strap, 18, lin(g, 0, -224, 0, -190, [[0, K.gold[0]], [1, K.gold[1]]])); }
    { const by = -322, GOLD = lin(g, 0, by - 60, 0, by + 46, [[0, K.gold[0]], [1, K.gold[1]]]), w = t * 1.3;          // the badge: a disc between two simple wings
      for (const sx of [1, -1]) { const wing = P(flip([[26, by - 28], [104, by - 46], [186, by - 62, 1], [168, by - 20], [140, by - 24, 1], [124, by + 6], [98, by, 1], [80, by + 26], [26, by + 26]], sx)); stroke(g, wing, 2 * w); fill(g, wing, GOLD); }
      const d = ell(0, by, 47); stroke(g, d, 2 * w); fill(g, d, GOLD);
      fill(g, ell(0, by, 30), K.navy[1]); fill(g, rrect(-5.5, by - 21, 11, 42, 3), K.gold[0]); fill(g, rrect(-16, by - 12, 32, 11, 3), K.gold[0]);
    }
    g.restore();
    return g;
  }
  // ---- the four faces: eyes and mouth over the same head. No nose, no creases: eyes, brows, tear marks, one mouth.
  function faceOn(g, kind) {
    for (const sx of [1, -1]) {
      const cx = sx * 140, cy = 10 + (sx < 0 ? 3 : 0), rx = sx > 0 ? 57 : 55, ry = sx > 0 ? 54 : 56, rot = -sx * .14;   // round, but not compass-drawn, and not twins
      // the flat blue tear mark hanging from the eye
      const tear = P(flip([[84, cy + 40, 1], [136, cy + 50, 1], [118, cy + 88], [101, cy + 112, 1], [88, cy + 84]], sx));
      stroke(g, tear, 2 * t); fill(g, tear, K.tear);
      if (kind === 'blink') {
        const shut = []; for (let k = 0; k <= 6; k++) { const u = k / 6; shut.push([cx - sx * 62 + sx * 124 * u, cy + 18 + 28 * Math.sin(Math.PI * u) + 10 * (1 - u)]); }
        brush(g, shut, [T * .75, T, T, T * .75]);                                                                      // shut: one thick curved stroke
      } else {
        const eye = ell(cx, cy, rx, ry, rot);
        stroke(g, eye, 2 * t); fill(g, eye, lin(g, 0, cy - ry, 0, cy + ry, [[0, K.white[0]], [.55, K.white[0]], [1, K.white[1]]]));
        const lid = []; for (let k = 0; k <= 8; k++) { const a = (196 + k * 18.5) * D2R, c = Math.cos(a) * (rx - 2), q = Math.sin(a) * (ry - 2); lid.push([cx + c * Math.cos(rot) - q * Math.sin(rot), cy + c * Math.sin(rot) + q * Math.cos(rot)]); }
        brush(g, lid, [T * .4, T, T * 1.05, T, T * .4]);                                                               // one thick upper-lid stroke over the round eye
        fill(g, ell(cx - sx * 4, cy + 4, sx > 0 ? 16 : 15.5, 16), INK);                                                // a small dark pupil
      }
      brush(g, sx > 0 ? [[238, -92], [150, -70], [58, -22]] : [[-234, -88], [-148, -62], [-60, -19]], [T * 1.05, T * 1.2, T * 1.2, T * 1.05]);   // a thick angry brow
    }
    if (kind === 'shout' || kind === 'talk') {
      const big = kind === 'shout';
      const pts = big ? [[-112, 140], [0, 130], [114, 140], [146, 186], [124, 236], [0, 248], [-122, 236], [-144, 186]] : [[-82, 168], [0, 160], [84, 168], [104, 204], [80, 238], [0, 246], [-78, 238], [-102, 204]];
      const mo = P(pts), lw = T * .85; fill(g, mo, K.mouth);
      inside(g, mo, () => {                                                                                            // a row of plain white pointed teeth, base to base along the upper edge
        const n = big ? 6 : 5, x0 = pts[0][0] + 8, x1 = pts[2][0] - 8, w = (x1 - x0) / n, h = big ? 48 : 36, tp = new Path2D();
        const top = x => pts[1][1] + (pts[0][1] - pts[1][1]) * (x / pts[2][0]) ** 2 + lw / 2 - 1;                     // the inner edge of the mouth's outline
        tp.moveTo(x0, top(x0) - 40);
        for (let i = 0; i < n; i++) { const xa = x0 + i * w; tp.lineTo(xa, top(xa)); tp.lineTo(xa + w / 2, top(xa + w / 2) + h); }
        tp.lineTo(x1, top(x1)); tp.lineTo(x1, top(x1) - 40); tp.closePath(); fill(g, tp, '#ffffff');
      });
      stroke(g, mo, lw);
    } else {
      brush(g, [[-92, 220], [-52, 204], [4, 200], [56, 203], [94, 217]], [T * .8, T, T, T, T * .8]);                  // shut: one thick stern stroke
    }
  }
  const names = ['head_neutral', 'head_talk', 'head_shout', 'head_blink'];
  for (const nm of names) { const g = headBase(); faceOn(g, nm.slice(5)); L[nm] = L.head; delete L.head; reduce(nm); }

  // ------------------------------------------------------------------ crop (one box for the four heads), preview, export
  function bbox(c) {
    const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 + 1, y1 + 1];
  }
  let hb = null;
  for (const nm of names) { const q = bbox(L[nm].c); hb = hb ? [Math.min(hb[0], q[0]), Math.min(hb[1], q[1]), Math.max(hb[2], q[2]), Math.max(hb[3], q[3])] : q; }
  for (const nm of names) {
    const l = L[nm], c = new OffscreenCanvas(hb[2] - hb[0], hb[3] - hb[1]); c.getContext('2d').drawImage(l.c, -hb[0], -hb[1]);
    L[nm] = { c, x0: l.x0 + hb[0], y0: l.y0 + hb[1] };
  }
  const W = L[names[0]].c.width, H = L[names[0]].c.height, pc = new OffscreenCanvas(W * 4 + 200, H + 80), pg = pc.getContext('2d');
  pg.fillStyle = '#00ff00'; pg.fillRect(0, 0, pc.width, pc.height); names.forEach((nm, i) => pg.drawImage(L[nm].c, 40 + i * (W + 40), 40));
  const b64 = async c => {
    const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
    return btoa(s);
  };
  const out = { parts: [], extra: [['preview', await b64(pc)]], rig: null };
  for (const nm of names) out.parts.push([nm, await b64(L[nm].c), { sheet_x0: L[nm].x0, sheet_y0: L[nm].y0, scale: 1 }]);
  const pv = n => ({ pivot: [PIV[n][0] + CX, PIV[n][1]], at: [PIV[n][0] + CX, PIV[n][1]] });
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
