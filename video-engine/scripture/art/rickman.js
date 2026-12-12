// "Rick's clips" style base person with the anime creator's arms.
//   Head: hand-drawn wobbly oval, off-white, one soft shade crescent, thick plum ink, always front-on (style rule).
//   Body: a narrow dark bean (the clothes are the body) with a heavier ink edge on one side.
//   Legs: short noodle tubes with small oval shoes.
//   Arms (the creator's): thick tubes of one width that bend as one smooth curve (no hard elbow), round mitten fists.
// window.rickMan(g, o) draws with the feet at (0, 0), y down, 1 px = 1 canvas unit; o.R = head radius in px (default 100).
//   o.P  = mocap joints (Float32Array(63), leg-length units, y up, facing +z; see p3d/mocap.js) or omitted for a stand
//   o.yaw = how far the body is turned from the camera (radians, 0 = facing the camera)
//   o.look = colours { skin, shirt, pants, shoe, sleeve }, o.expr = 'neutral' | 'worried' | 'angry' | 'shout' | 'grin'
(function () {
  const INK = '#1b1622';
  // default standing pose in mocap units (hips at 1 leg length)
  const STAND = (() => { const J = [[0, 1, 0], [.1, 1, 0], [.11, .52, .02], [.11, .05, 0], [.12, 0, .12], [-.1, 1, 0], [-.11, .52, .02], [-.11, .05, 0], [-.12, 0, .12],
    [0, 1.35, 0], [0, 1.62, 0], [0, 1.72, 0], [0, 1.9, 0], [.2, 1.56, 0], [.27, 1.25, .02], [.29, .98, .05], [.29, .92, .06], [-.2, 1.56, 0], [-.27, 1.25, .02], [-.29, .98, .05], [-.29, .92, .06]];
    return Float32Array.from(J.flat()); })();
  const jt = (P, j) => [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // wobbly closed shape through polar radius r(a)
  function blob(g, cx, cy, rx, ry, wob, rot = 0) { g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; let k = 1; wob.forEach(([n, amp, ph]) => k += amp * Math.cos(n * a + ph));
      const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k, X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
  // ink with a brush feel: a darker, heavier copy offset to the lower right, then the fill, then a thin top-left line
  function inked(g, shape, fill, w) { g.save(); g.translate(w * .35, w * .45); shape(); g.fillStyle = INK; g.fill(); g.lineWidth = w * 1.4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore();
    shape(); g.fillStyle = fill; g.fill(); g.lineWidth = w * .8; g.strokeStyle = INK; g.stroke(); }

  // several shapes drawn as ONE silhouette: all brush-ink copies first, then all outlines, then all fills (inner lines vanish)
  function merge(g, shapes, fills, w) {
    shapes.forEach(sh => { g.save(); g.translate(w * .35, w * .45); sh(); g.fillStyle = INK; g.fill(); g.lineWidth = w * 1.4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore(); });
    shapes.forEach(sh => { sh(); g.lineWidth = w * .8; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); });
    shapes.forEach((sh, i) => { sh(); g.fillStyle = fills[i]; g.fill(); }); }
  // a tube of constant width along a smooth curve through a, b, c (the noodle limb); round ends
  function tube(g, a, b, c, w, fill, bow = .18) {
    // control point so the quadratic passes through b at t = .5, pushed out a little more for the rubber-hose bow
    const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], q = [2 * b[0] - m[0], 2 * b[1] - m[1]], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const nx = -(c[1] - a[1]) / L, ny = (c[0] - a[0]) / L, side = Math.sign((b[0] - m[0]) * nx + (b[1] - m[1]) * ny) || 1;
    q[0] += nx * side * bow * L * .25; q[1] += ny * side * bow * L * .25;
    const path = () => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(q[0], q[1], c[0], c[1]); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.save(); g.translate(w * .1, w * .14); path(); g.strokeStyle = INK; g.lineWidth = w + w * .42; g.stroke(); g.restore();
    path(); g.strokeStyle = INK; g.lineWidth = w + w * .26; g.stroke(); path(); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    // cel shade and rim along the side of the tube that faces away from the key light (light from the upper left)
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * q[0] + u * u * c[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * q[1] + u * u * c[1];
      const tx = 2 * (1 - u) * (q[0] - a[0]) + 2 * u * (c[0] - q[0]), ty = 2 * (1 - u) * (q[1] - a[1]) + 2 * u * (c[1] - q[1]), tl = Math.hypot(tx, ty) || 1; let nx = -ty / tl, ny = tx / tl;
      if (nx * .8 + ny * .6 < 0) { nx = -nx; ny = -ny; } pts.push([x, y, nx, ny]); }
    const band = (off, lw, col) => { g.beginPath(); pts.forEach(([x, y, nx, ny], i) => { const X = x + nx * off * w, Y = y + ny * off * w; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = col; g.lineWidth = lw * w; g.stroke(); };
    band(.29, .38, 'rgba(30,14,46,.14)'); band(.43, .07, RIM.limb); }
  let RIM = { col: 'rgba(160,215,255,.75)', limb: 'rgba(160,215,255,.38)' };

  let OFF = null;
  function rimShape(g, shapeFn, d) { if (typeof document === 'undefined') return; const W = g.canvas.width, H = g.canvas.height;
    if (!OFF || OFF.width !== W || OFF.height !== H) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(g.getTransform());
    shapeFn(o); o.fillStyle = RIM.col; o.fill(); o.globalCompositeOperation = 'destination-out'; o.translate(-d * .7, -d); shapeFn(o); o.fillStyle = '#000'; o.fill(); o.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OFF, 0, 0); g.restore(); }
  function limb(g, a, b, c, w0, w1, fill, fillet = .45) {
    const sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], len = v => Math.hypot(v[0], v[1]) || 1e-6;
    const v1 = sub2(b, a), v2 = sub2(c, b), L1 = len(v1), L2 = len(v2), d1 = [v1[0] / L1, v1[1] / L1], d2 = [v2[0] / L2, v2[1] / L2], r = fillet * Math.min(L1, L2);
    const e0 = [b[0] - d1[0] * r, b[1] - d1[1] * r], e1 = [b[0] + d2[0] * r, b[1] + d2[1] * r], C = [];
    for (let i = 0; i < 6; i++) { const u = i / 6; C.push([a[0] + (e0[0] - a[0]) * u, a[1] + (e0[1] - a[1]) * u]); }
    for (let i = 0; i < 8; i++) { const u = i / 8; C.push([(1 - u) * (1 - u) * e0[0] + 2 * u * (1 - u) * b[0] + u * u * e1[0], (1 - u) * (1 - u) * e0[1] + 2 * u * (1 - u) * b[1] + u * u * e1[1]]); }
    for (let i = 0; i <= 6; i++) { const u = i / 6; C.push([e1[0] + (c[0] - e1[0]) * u, e1[1] + (c[1] - e1[1]) * u]); }
    let S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + len(sub2(C[i], C[i - 1])));
    const T = S[S.length - 1] || 1, P = C.map((p, i) => { const q0 = C[Math.max(0, i - 1)], q1 = C[Math.min(C.length - 1, i + 1)], t = sub2(q1, q0), tl = len(t);
      return { x: p[0], y: p[1], nx: -t[1] / tl, ny: t[0] / tl, w: w0 + (w1 - w0) * S[i] / T }; });
    const shape = x => { x.beginPath(); P.forEach((p, i) => { const X = p.x + p.nx * p.w / 2, Y = p.y + p.ny * p.w / 2; i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
      const pe = P[P.length - 1], ae = Math.atan2(pe.ny, pe.nx); x.arc(pe.x, pe.y, pe.w / 2, ae, ae - Math.PI, true);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; x.lineTo(p.x - p.nx * p.w / 2, p.y - p.ny * p.w / 2); }
      const ps = P[0], as = Math.atan2(-ps.ny, -ps.nx); x.arc(ps.x, ps.y, ps.w / 2, as, as - Math.PI, true); x.closePath(); };
    inked(g, () => shape(g), fill, w0 * .1);
    // cel shade and a faint rim on the side away from the light, both inside the outline
    g.save(); shape(g); g.clip(); const side = P.map(p => (p.nx * .8 + p.ny * .6 < 0 ? -1 : 1));
    const band = (off, lw, col) => { g.beginPath(); P.forEach((p, i) => { const X = p.x + side[i] * p.nx * off * p.w, Y = p.y + side[i] * p.ny * off * p.w; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = col; g.lineWidth = lw * w0; g.lineCap = 'round'; g.stroke(); };
    band(.32, .36, 'rgba(30,14,46,.14)'); band(.46, .08, RIM.limb); g.restore();
    return P; }
  function mitten(g, p, dir, r, fill) { const a = Math.atan2(dir[1], dir[0]);
    inked(g, () => blob(g, p[0] + Math.cos(a) * r * .55, p[1] + Math.sin(a) * r * .55, r * 1.05, r * .9, [[3, .05, 1], [2, .04, 0]], a), fill, r * .26);
    // thumb nub
    const t = [p[0] + Math.cos(a - 1.3) * r * .8, p[1] + Math.sin(a - 1.3) * r * .8]; inked(g, () => blob(g, t[0], t[1], r * .38, r * .3, [], a - 1.3), fill, r * .2); }

  function face(g, R, expr, t, noMouth) { const E = { neutral: [0, .15, .12], worried: [.8, -.55, .3], angry: [-.8, -.35, .38], shout: [-.6, -.1, .9], grin: [.1, .6, .45] }[expr] || [0, .15, .12];
    const [brow, smile, open] = E, blink = (t * 1.3 % 3.7) < .12 ? 1 : 0;
    g.lineCap = 'round'; g.fillStyle = INK; g.strokeStyle = INK;
    [[-.3, -.02, 1], [.28, -.04, -1]].forEach(([ex, ey, s]) => { const x = ex * R, y = ey * R, tilt = -s * brow * .05 * R;
      // eye: a black half-oval hanging under a thick lid line that tilts with the brow
      if (!blink) { g.beginPath(); g.ellipse(x, y + R * .05, R * .1, R * .13, 0, 0, Math.PI); g.fill(); }
      g.beginPath(); g.moveTo(x - R * .17, y + (s > 0 ? -tilt : tilt) * .6); g.lineTo(x + R * .17, y + (s > 0 ? tilt : -tilt) * .6); g.lineWidth = R * .07; g.stroke();
      // heavy wedge brow: thick at the inner end (toward the nose), thin at the outer end
      const ix = x + s * R * .16, ox = x - s * R * .2, iy = y - R * .25 - brow * R * .12, oy = y - R * .3 + brow * R * .05;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ix, iy - R * .055); g.quadraticCurveTo(ix + s * R * .03, iy, ix, iy + R * .045); g.closePath(); g.fill(); });
    if (noMouth) return;
    // wide crescent mouth with a row of tooth tiles along the top lip; smile < 0 turns the corners down
    const my = R * .45, mw = R * (.32 + open * .2), mo = R * open * .34, cy = my - smile * R * .2, top = my + smile * R * .06, bot = Math.max(cy, top) + mo * 2 + R * .08 + smile * R * .1;
    g.beginPath(); g.moveTo(-mw, cy); g.quadraticCurveTo(0, top * 2 - (cy + top) / 2, mw, cy); g.quadraticCurveTo(0, bot, -mw, cy); g.closePath();
    g.fillStyle = '#1f1a2c'; g.fill(); g.lineWidth = R * .05; g.stroke();
    g.save(); g.clip(); const n = 5; for (let i = 0; i < n; i++) { const x0 = -mw + i * mw * 2 / n; g.beginPath(); g.roundRect(x0 + R * .012, Math.min(cy, top) - R * .02, mw * 2 / n - R * .024, R * .1 + Math.abs(cy - top), R * .02); g.fillStyle = '#fbf8f0'; g.fill(); }
    if (open > .5) { g.beginPath(); g.ellipse(0, bot - mo * .3, mw * .45, mo * .45, 0, 0, Math.PI * 2); g.fillStyle = '#d84a5c'; g.fill(); } g.restore();
    if (expr === 'worried' || expr === 'shout') { g.fillStyle = '#a8dcf8'; [[.8, -.38], [.9, -.12]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x * R, y * R + (t * 60 % 20), R * .055, R * .085, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = R * .02; g.strokeStyle = INK; g.stroke(); }); }
    if (expr === 'angry') { g.strokeStyle = '#e8402a'; g.lineWidth = R * .05; const vx = R * .5, vy = -R * .6; [[0, 1], [1, 0]].forEach(() => 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; g.beginPath(); g.moveTo(vx + Math.cos(a) * R * .04, vy + Math.sin(a) * R * .04); g.quadraticCurveTo(vx + Math.cos(a + .5) * R * .1, vy + Math.sin(a + .5) * R * .1, vx + Math.cos(a) * R * .14, vy + Math.sin(a) * R * .14); g.stroke(); } } }

  // closed, bored mouth (no teeth): a flat line with a full lower lip; used by expr 'bored' and 'stern'
  function flatMouth(g, R, frown, lip) { const my = R * .48, mw = R * .3; g.lineCap = 'round'; g.strokeStyle = INK;
    g.beginPath(); g.moveTo(-mw, my + frown * R * .06); g.quadraticCurveTo(0, my - frown * R * .05, mw, my + frown * R * .06); g.lineWidth = R * .06; g.stroke();
    g.beginPath(); g.moveTo(-mw * .55, my + R * .09); g.quadraticCurveTo(0, my + R * .17, mw * .55, my + R * .09); g.lineWidth = R * .035; g.strokeStyle = lip || INK; g.stroke(); }

  window.rickMan = function (g, o = {}) {
    const ST = (o.style && window.RICK_LOOKS[o.style]) || {}; if (ST.draw) return ST.draw(g, o, o.P || ST.pose || STAND); RIM.limb = ST.noRim ? 'rgba(0,0,0,0)' : 'rgba(160,215,255,.38)'; const R = o.R || 100, Pm = o.P || ST.pose || STAND, yaw = o.yaw || 0, t = o.t || 0;
    const C = Object.assign({ skin: '#f6e6da', head: null, shirt: '#3a4a6a', pants: '#2a2630', shoe: '#1b1622', sleeve: null }, ST.look || {}, o.look || {});
    const legK = o.legK || ST.legK || 1, bodyK = o.bodyK || ST.bodyK || 1, armK = o.armK || ST.armK || 1, swK = o.shoulderW || ST.shoulderW || 0, wwK = o.waistW || ST.waistW || .55, armW = o.armW || ST.armW || .4;
    // project a mocap joint: turn by yaw, keep x and y (orthographic), y down; scale so a leg length = legL px
    const legL = 2.1 * R * legK, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const pr = p => [(p[0] * cy + p[2] * sy) * legL, -p[1] * legL], pz = p => -p[0] * sy + p[2] * cy;
    const J = j => jt(Pm, j);
    // rescale the mocap skeleton to the toon proportions: keep each bone's direction, set its length
    const hip = J(0), bodyLen = 2.05 * R * bodyK / legL, U = R / legL;
    const chain = (a, b, c, L1, L2) => { const A = J(a), B = add(A, mul(nrm(sub(J(b), A)), L1)), Cc = add(B, mul(nrm(sub(J(c), J(b))), L2)); return [A, B, Cc]; };
    const legStyle = o.legs || ST.legs || 'pants', legW = (o.legW || ST.legW || .34), stickW = ST.stickW || .28;
    // leg centres: clothed legs nearly touch (a small gap); bare stick legs stand a little apart under the shorts or skirt
    const side = nrm(sub(J(13), J(17))), hipX = swK ? (legW / 2 + (legStyle === 'pants' ? .05 : .12)) * U - .1 : 0;
    const legs = [[1, 2, 3, 1], [5, 6, 7, -1]].map(([a, b, c, k]) => { const o2 = mul(side, k * hipX), [A, B, Cc] = chain(a, b, c, .5, .5); return { A: add(A, o2), B: add(B, o2), C: add(Cc, o2), toe: add(J(c + 1), o2) }; });
    const up = nrm(sub(J(10), J(0))), neck = add(hip, mul(up, bodyLen)), headUp = nrm(sub(J(12), J(10)));
    const sh = [-1, 1].map(k => add(add(neck, mul(up, -.3 * U)), mul(side, k * (swK ? swK - .14 : .5) * U)));
    const arms = [[17, 18, 19], [13, 14, 15]].map(([a, b, c], i) => { const A = sh[i], B = add(A, mul(nrm(sub(J(b), J(a))), 1.2 * armK * bodyK * U)), Cc = add(B, mul(nrm(sub(J(c), J(b))), 1.1 * armK * bodyK * U)); return { A, B, C: Cc, i }; });
    // ground the lowest foot at y = 0
    const lowY = Math.min(...legs.map(l => Math.min(l.C[1], l.toe[1] ?? 9)), hip[1]);
    const footDrop = legStyle === 'pants' ? legW * .5 * R : 0;
    g.save(); g.translate(0, lowY * legL - .1 * R - footDrop);
    const P2 = pr, depth = x => pz(x.B), byDepth = L => L.slice().sort((a, b) => depth(a) - depth(b));
    const drawLeg = l => { const a = P2(l.A), b = P2(l.B), c = P2(l.C);
      if (legStyle === 'pants') tube(g, a, b, c, legW * R, C.pants, .1);
      else { // bare stick legs (skin), then shorts over the top part of the thigh
        tube(g, a, b, c, stickW * R, C.skin, .1);
        if (legStyle === 'shorts') { const k = ST.shortsK || .55, e = [a[0] + (b[0] - a[0]) * k * 2, a[1] + (b[1] - a[1]) * k * 2], m2 = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2]; tube(g, a, m2, e, legW * R, C.pants, 0);
          if (ST.cuff) { g.save(); g.strokeStyle = ST.cuff; g.lineWidth = R * .1; g.beginPath(); g.moveTo(e[0] - legW * R * .45, e[1]); g.lineTo(e[0] + legW * R * .45, e[1]); g.stroke(); g.restore(); } } } const f = P2(l.toe), d = [f[0] - c[0], f[1] - c[1]], dl = Math.hypot(d[0], d[1]) || 1;
      const out = Math.sign(c[0] - P2(hip)[0]) * .35, dx = Math.max(-1, Math.min(1, d[0] / (legL * .1) + out)); void dl; shoe(c, dx); };
    const shoe = (c, dx) => { const ad = Math.abs(dx), L = R * (.24 + .14 * ad) * (ST.shoeK || 1), cx = c[0] + dx * R * .16, sole = c[1] + R * .17 + footDrop, h = R * .27 * Math.sqrt(ST.shoeK || 1), toeR = h * .95, heelR = h * (.95 - .75 * ad);
      const l = cx - L, r = cx + L, rl = dx < 0 ? toeR : heelR, rr = dx < 0 ? heelR : toeR; void 0;
      inked(g, () => { g.beginPath(); g.roundRect(l, sole - h, r - l, h, [rl, rr, R * .04, R * .04]); }, C.shoe, R * .05);
      // the sole: a thin lighter strip along the flat bottom
      g.save(); g.beginPath(); g.roundRect(l + R * .02, sole - R * .07, r - l - R * .04, R * .05, R * .02); g.fillStyle = ST.sole || 'rgba(255,255,255,.28)'; g.fill(); g.restore(); };
    const drawArm = a => { const p = [P2(a.A), P2(a.B), P2(a.C)], d2 = [p[2][0] - p[1][0], p[2][1] - p[1][1]], w0 = armW * R, w1 = armW * R * (ST.armTaper ?? .78);
      limb(g, p[0], p[1], p[2], w0, w1, C.sleeve || C.shirt, o.elbow ?? ST.elbow ?? .45);
      if (o.pockets ?? ST.pockets) return; // the hand is inside the pocket, hidden behind the body's hip
      const dl = Math.hypot(d2[0], d2[1]) || 1, u = [d2[0] / dl, d2[1] / dl];
      if (ST.cuff2) { g.save(); g.lineCap = 'butt'; const c0 = [p[2][0] - u[0] * w1 * .35, p[2][1] - u[1] * w1 * .35];
        g.strokeStyle = INK; g.lineWidth = w1 * .5; g.beginPath(); g.moveTo(c0[0] - u[1] * w1 * .62, c0[1] + u[0] * w1 * .62); g.lineTo(c0[0] + u[1] * w1 * .62, c0[1] - u[0] * w1 * .62); g.stroke();
        g.strokeStyle = ST.cuff2; g.lineWidth = w1 * .34; g.stroke(); g.restore(); }
      mitten(g, p[2], d2, (o.fist || ST.fist || armW * .62) * R, C.skin); };
    // body frame shared with the style hooks
    const hb = P2(add(hip, mul(up, -.06))), nb = P2(neck), ang = Math.atan2(nb[0] - hb[0], -(nb[1] - hb[1])), mid = [(hb[0] + nb[0]) / 2 + .08 * R, (hb[1] + nb[1]) / 2], bl = Math.hypot(nb[0] - hb[0], nb[1] - hb[1]);
    const nar = 1 - .22 * Math.abs(Math.sin(yaw)), bw = (swK || .62 * (ST.bodyW || 1)) * R * nar, ww = wwK * R * nar;
    const I = { R, yaw, t, C, mid, ang, bl, bw, nb, hb, sh: sh.map(P2), feet: legs.map(l => P2(l.C)), turn: Math.sin(yaw), INK, inked, blob, tube, merge };
    const L2 = byDepth(legs), A2 = byDepth(arms);
    { const fy = Math.max(...legs.map(l => P2(l.C)[1])) + R * .17 + footDrop, fx = (P2(legs[0].C)[0] + P2(legs[1].C)[0]) / 2, fw = Math.abs(P2(legs[0].C)[0] - P2(legs[1].C)[0]) / 2 + R * .7;
      const sg = 'rgba(10,6,20,.28)';
      g.save(); g.translate(fx, fy); g.scale(1, .22); g.translate(-fx, -fy); g.fillStyle = sg; g.beginPath(); g.arc(fx, fy, fw, 0, Math.PI * 2); g.fill(); g.restore(); }
    if (ST.back) ST.back(g, I);
    const nz = pz(neck), front = a => pz(a.C) - nz > .08 || (Math.abs(Math.sin(yaw)) > .5 && pz(a.A) - nz > .03);
    arms.filter(a => !front(a)).forEach(drawArm); drawLeg(L2[0]); drawLeg(L2[1]);
    const cd = (o.coatDrop ?? ST.coatDrop ?? 0) * R;
    const bodyPath = x => { x.beginPath(); x.save(); x.translate(mid[0], mid[1]); x.rotate(ang);
      if (!swK) x.roundRect(-bw, -bl / 2 - .05 * R, bw * 2, bl + .1 * R, [bw * .9, bw * .9, bw * .7, bw * .7]);
      else if (ST.torso === 'block') { // tapered block: broad round shoulders narrowing to the waist
        const T = -bl / 2 - .05 * R, B = bl / 2 + .05 * R, r1 = R * .32, r2 = R * .14;
        x.moveTo(-bw + r1, T); x.lineTo(bw - r1, T); x.quadraticCurveTo(bw, T, bw, T + r1); x.quadraticCurveTo(bw * .97, (T + B) * .5, ww, B - r2); x.quadraticCurveTo(ww, B, ww - r2, B);
        x.lineTo(-ww + r2, B); x.quadraticCurveTo(-ww, B, -ww, B - r2); x.quadraticCurveTo(-bw * .97, (T + B) * .5, -bw, T + r1); x.quadraticCurveTo(-bw, T, -bw + r1, T); x.closePath(); }
      else { // the Rick bean at the wide proportions: round shoulders, softly bulging sides, a round bottom, a touch lopsided
        const T = -bl / 2 - .05 * R, B = bl / 2 + .08 * R + cd, wt = bw * .9, wb = Math.max(ww, bw * .96), rt = Math.min(bw * .75, bl * .4), rb = Math.min(wb * .8, bl * .45);
        x.moveTo(0, T); x.bezierCurveTo(wt * .6, T - R * .02, wt, T + rt * .1, wt, T + rt); x.bezierCurveTo(wt * 1.04, (T + B) * .5 - R * .1, wb * 1.03, B - rb * 1.2, wb, B - rb);
        x.bezierCurveTo(wb * .98, B - rb * .2, wb * .55, B + R * .02, 0, B); x.bezierCurveTo(-wb * .58, B + R * .02, -wb * 1.0, B - rb * .25, -wb * .99, B - rb);
        x.bezierCurveTo(-wb, B - rb * 1.2, -wt * 1.02, (T + B) * .5 - R * .1, -wt * .98, T + rt); x.bezierCurveTo(-wt * .98, T + rt * .1, -wt * .62, T - R * .03, 0, T); x.closePath(); }
      x.restore(); };
    if (ST.merged) { bodyPath(g); g.fillStyle = C.shirt; g.fill(); g.lineWidth = R * (ST.bodyLineW || .035); g.strokeStyle = ST.bodyLine || 'rgba(60,45,100,.45)'; g.lineJoin = 'round'; g.stroke(); }
    else inked(g, () => bodyPath(g), C.shirt, R * .065);
    g.save(); bodyPath(g); g.clip(); g.globalAlpha = ST.merged ? .08 : .16; g.translate(mid[0], mid[1]); g.rotate(ang); g.beginPath(); g.ellipse(bw * 1.05, bl * .08, bw * .55, bl * .75, 0, 0, Math.PI * 2); g.fillStyle = '#1a0c2a'; g.fill(); g.restore();
    if (ST.body) { g.save(); bodyPath(g); g.clip(); g.translate(mid[0], mid[1]); g.rotate(ang); ST.body(g, Object.assign(I, { cd })); g.restore(); }
    if (!ST.merged && !ST.noRim) rimShape(g, bodyPath, R * .09);
    arms.filter(front).sort((a, b) => pz(a.C) - pz(b.C)).forEach(drawArm);
    if (ST.shoulders) ST.shoulders(g, I);
    // head: always front-on, tilted a little with the neck
    const hc = P2(add(neck, mul(headUp, (1.0 + (ST.headLift || 0)) * U))), tilt = Math.max(-.35, Math.min(.35, Math.atan2(hc[0] - nb[0], -(hc[1] - nb[1]))));
    g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt * .6);
    if (ST.hairBack) ST.hairBack(g, I);
    const W = [[4, .028, Math.PI], [3, .02, Math.PI / 2], [5, .006, .9]], hf = C.head || ['#fdf7f1', '#efe1d8', '#e4d3cb'];
    const headP = x => { if (ST.headShape === 'squircle') { x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a);
        const X = Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.5) * R, Y = Math.sign(s2) * Math.pow(Math.abs(s2), 2 / 2.5) * R * 1.0; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); } else blob(x, 0, 0, R, R * 1.04, W); };
    inked(g, () => headP(g), hf[0], R * .065);
    g.save(); headP(g); g.clip(); g.globalAlpha = .55; g.beginPath(); g.ellipse(.42 * R, .22 * R, .75 * R, .95 * R, 0, 0, Math.PI * 2); g.fillStyle = hf[2]; g.fill(); g.restore();
    if (!ST.noRim) rimShape(g, headP, R * .07);
    const ex = o.expr || ST.expr || 'neutral';
    if (ex === 'bored' || ex === 'stern') { face(g, R, ex === 'stern' ? 'angry' : 'neutral', t, 1); flatMouth(g, R, ex === 'stern' ? .6 : .2, ST.lip); }
    else face(g, R, ex, t);
    if (ST.head) ST.head(g, I);
    g.restore(); g.restore();
  };

  // Character looks. Keys are visual descriptions only (no franchise names).
  window.RICK_LOOKS = window.RICK_LOOKS || {};
  // the tall curly-haired admiral: big black curls, patterned sleep mask pushed up on the forehead, white vest suit
  // with purple buttons, purple shirt sleeves, yellow tie, long white coat worn like a cape with gold fringe epaulettes
  const POCKETS = (() => { const P = Float32Array.from(STAND); const set = (j, v) => { P[j * 3] = v[0]; P[j * 3 + 1] = v[1]; P[j * 3 + 2] = v[2]; };
    set(14, [.31, 1.26, -.06]); set(15, [.27, .99, -.04]); set(16, [.26, .95, -.04]); set(18, [-.31, 1.26, -.06]); set(19, [-.27, .99, -.04]); set(20, [-.26, .95, -.04]); return P; })();
  // look target: docs/design/iceSuit_target.webp (the user's improved sheet)
  window.RICK_LOOKS.iceSuit = {
    look: { head: ['#86563a', '#86563a', '#6d4329'], skin: '#7a4a2e', shirt: '#ebeaf2', sleeve: '#3d2463', pants: '#ebeaf2', shoe: '#26222c' },
    headShape: 'squircle', headLift: .22, noRim: 1, torso: 'block', merged: 1, bodyLine: '#1b1622', bodyLineW: .05,
    legK: 1.3, bodyK: .95, armK: 1.12, shoulderW: 1.0, waistW: .98, armW: .5, armTaper: .96, elbow: .5, fist: .4, legW: .7, shoeK: 1.4,
    pockets: 0, expr: 'bored', lip: '#4a2a1c', sole: 'rgba(255,255,255,.1)',
    back(g, I) { // long coat worn as a cape: white front edges, dark inside, tall pointed stand-up collar; one outline
      const { R, sh, feet, nb } = I, y0 = nb[1] + R * .1, yb = Math.max(feet[0][1], feet[1][1]) - R * .25, cx = (sh[0][0] + sh[1][0]) / 2, hw = Math.abs(sh[1][0] - sh[0][0]) / 2 + R * .55, bw2 = hw + R * .75;
      const cape = () => { g.beginPath(); g.moveTo(cx - hw + R * .3, y0 - R * .1); g.quadraticCurveTo(cx - hw - R * .05, y0, cx - hw - R * .05, y0 + R * .4); g.lineTo(cx - bw2, yb);
        g.quadraticCurveTo(cx, yb + R * .12, cx + bw2, yb); g.lineTo(cx + hw + R * .05, y0 + R * .4); g.quadraticCurveTo(cx + hw + R * .05, y0, cx + hw - R * .3, y0 - R * .1); g.closePath(); };
      I.merge(g, [cape], ['#ebeaf2'], R * .06);
      // dark inside of the coat between the two white front edges
      const e = R * .42; g.fillStyle = '#1f1d2b'; g.beginPath(); g.moveTo(cx - hw + e * .6, y0 + R * .3); g.lineTo(cx - bw2 + e, yb - R * .04);
      g.quadraticCurveTo(cx, yb + R * .1, cx + bw2 - e, yb - R * .04); g.lineTo(cx + hw - e * .6, y0 + R * .3); g.closePath(); g.fill();
      g.strokeStyle = '#1b1622'; g.lineWidth = R * .04; g.stroke();
      // soft grey fold on each white edge
      g.strokeStyle = 'rgba(120,115,150,.45)'; g.lineWidth = R * .05; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(cx + k * (hw + R * .02), y0 + R * .6); g.lineTo(cx + k * (bw2 - R * .18), yb - R * .1); g.stroke(); }); },
    body(g, I) { // vest frame: origin at its middle, y down; clipped to the vest outline
      const { R, bl, bw } = I, top = -bl / 2 - .05 * R, bot = bl / 2 + .05 * R, ln = (c, w) => { g.strokeStyle = c; g.lineWidth = w * R; g.lineCap = 'round'; g.lineJoin = 'round'; };
      g.fillStyle = 'rgba(150,145,175,.35)'; g.fillRect(bw * .55, top, bw, bot - top); // light cel side
      // purple shirt V, yellow tie, white shirt-collar points
      g.fillStyle = '#3d2463'; g.beginPath(); g.moveTo(-R * .34, top); g.lineTo(R * .34, top); g.lineTo(0, top + R * .5); g.closePath(); g.fill();
      g.fillStyle = '#e8c23a'; g.beginPath(); g.moveTo(-R * .06, top + R * .04); g.lineTo(R * .06, top + R * .04); g.lineTo(R * .09, top + R * .36); g.lineTo(0, top + R * .46); g.lineTo(-R * .09, top + R * .36); g.closePath(); g.fill(); ln('#1b1622', .025); g.stroke();
      [-1, 1].forEach(k => { g.fillStyle = '#f4f3f8'; g.beginPath(); g.moveTo(k * R * .34, top); g.lineTo(k * R * .12, top + R * .28); g.lineTo(k * R * .46, top + R * .18); g.closePath(); g.fill(); ln('#1b1622', .025); g.stroke();
        ln('rgba(40,30,60,.55)', .03); g.beginPath(); g.moveTo(k * R * .46, top + R * .18); g.lineTo(k * R * .04, top + R * .62); g.stroke(); });
      // seam, pointed vest hem, buttons
      ln('rgba(40,30,60,.45)', .025); g.beginPath(); g.moveTo(0, top + R * .62); g.lineTo(0, bot - R * .2); g.stroke();
      g.beginPath(); g.moveTo(-bw, bot - R * .32); g.lineTo(-R * .05, bot - R * .12); g.moveTo(R * .05, bot - R * .12); g.lineTo(bw, bot - R * .32); g.stroke();
      g.fillStyle = '#2a1c44'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, top + R * (.78 + i * .32), R * .055, 0, Math.PI * 2); g.fill(); } },
    shoulders(g, I) { // big gold epaulettes: an oval pad with a long flared fringe hanging over the sleeve
      const { R, sh, INK } = I; sh.forEach(([x, y], k) => { const s2 = k ? 1 : -1, cx = x + s2 * R * .32, cy = y - R * .14, t = R * .44, bt = R * .6, h = R * .62;
        const fr = () => { g.beginPath(); g.moveTo(cx - t, cy); g.lineTo(cx + t, cy); g.lineTo(cx + bt, cy + h);
          for (let i = 12; i >= 0; i--) { const fx = cx - bt + i / 12 * bt * 2; g.lineTo(fx, cy + h + (i % 2 ? R * .05 : 0)); } g.closePath(); };
        fr(); g.fillStyle = '#d6a628'; g.fill();
        g.save(); fr(); g.clip(); g.strokeStyle = '#a07a18'; g.lineWidth = R * .025; for (let i = 0; i <= 12; i++) { const u = i / 12; g.beginPath(); g.moveTo(cx - t + u * t * 2, cy); g.lineTo(cx - bt + u * bt * 2, cy + h + R * .06); g.stroke(); } g.restore();
        fr(); g.lineWidth = R * .04; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
        g.beginPath(); g.ellipse(cx, cy, R * .52, R * .22, 0, 0, Math.PI * 2); g.fillStyle = '#efc94a'; g.fill(); g.lineWidth = R * .045; g.stroke();
        g.beginPath(); g.ellipse(cx - R * .08, cy - R * .04, R * .25, R * .055, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(255,240,170,.65)'; g.fill(); }); },
    hairBack(g, I) { // a big round afro of small tight curls around the top and sides of the head
      const { R } = I, r = rnd(5); g.fillStyle = '#16131b'; g.beginPath(); g.ellipse(0, -R * .3, R * 1.42, R * 1.3, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 40; i++) { const a = Math.PI * 2 * i / 40, d = 1 + r() * .06; g.beginPath(); g.arc(Math.cos(a) * R * 1.4 * d, -R * .3 + Math.sin(a) * R * 1.28 * d, R * (.15 + r() * .06), 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#24202b'; g.lineWidth = R * .03; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, d = .55 + r() * .8, x = Math.cos(a) * R * 1.3 * d, y = -R * .3 + Math.sin(a) * R * 1.2 * d;
        if (Math.abs(x) < R * .9 && y > -R * .9) continue; g.beginPath(); g.arc(x, y, R * .06, r() * 6, r() * 6 + 3); g.stroke(); }
      // the coat's tall stand-up collar, in front of the hair and behind the head (neck sits at (0, R) here)
      I.merge(g, [-1, 1].map(k => () => { g.beginPath(); g.moveTo(k * R * .5, R * 1.15); g.lineTo(k * R * 1.0, R * .18); g.quadraticCurveTo(k * R * 1.32, R * .62, k * R * 1.28, R * 1.22); g.closePath(); }), ['#ebeaf2', '#ebeaf2'], R * .06);
      g.fillStyle = 'rgba(150,145,175,.45)'; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(k * R * .78, R * .7); g.lineTo(k * R * 1.0, R * .24); g.lineTo(k * R * 1.16, R * .85); g.closePath(); g.fill(); }); },
    head(g, I) { // hair over the top of the head, then the patterned sleep mask band on the forehead
      const { R, INK } = I, r = rnd(13);
      g.save(); g.beginPath(); g.rect(-R * 1.2, -R * 1.3, R * 2.4, R * .72); g.clip(); g.fillStyle = '#16131b'; g.beginPath(); g.ellipse(0, -R * .3, R * 1.42, R * 1.3, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#24202b'; g.lineWidth = R * .03; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = (r() - .5) * R * 2, y = -R * (.65 + r() * .55); g.beginPath(); g.arc(x, y, R * .07, r() * 6, r() * 6 + 3.5); g.stroke(); } g.restore();
      const band = () => { g.beginPath(); g.moveTo(-R * 1.0, -R * .58); g.lineTo(R * 1.0, -R * .58); g.lineTo(R * .99, -R * .28); g.lineTo(-R * .99, -R * .28); g.closePath(); };
      band(); g.fillStyle = '#5a8a5c'; g.fill();
      g.save(); band(); g.clip(); g.strokeStyle = '#2f5a3a'; g.lineWidth = R * .03; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(i * R * .17, -R * .6); g.lineTo(i * R * .17 + R * .32, -R * .26); g.moveTo(i * R * .17, -R * .26); g.lineTo(i * R * .17 + R * .32, -R * .6); g.stroke(); }
      [-.24, .24].forEach(x => { g.beginPath(); g.moveTo(x * R - R * .18, -R * .43); g.quadraticCurveTo(x * R, -R * .58, x * R + R * .18, -R * .43); g.quadraticCurveTo(x * R, -R * .28, x * R - R * .18, -R * .43); g.fillStyle = '#f3f3ea'; g.fill(); g.lineWidth = R * .03; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(x * R, -R * .43, R * .045, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }); g.restore();
      band(); g.lineWidth = R * .05; g.strokeStyle = INK; g.stroke(); }
  };
  // a plain kid at the measured kid proportions: round torso block a bit wider than the head, shorts over bare stick legs
  window.RICK_LOOKS.kidVest = {
    look: { shirt: '#c8323a', pants: '#2f5fb0', skin: '#f1d3b0', shoe: '#c79a5a' },
    legK: 1.0, bodyK: 1.0, shoulderW: .9, waistW: .98, armW: .34, fist: .23, legs: 'shorts', legW: .62, stickW: .24, shortsK: .5, cuff: '#e8e2d4', expr: 'grin'
  };

  // ---------------------------------------------------------------------------------------------------------------
  // The admiral in the white suit, TRACED from the user's sheet (docs/design/iceSuit_target.webp). Every number below
  // was measured on that drawing in units of the head half-width R, origin between the feet on the ground, y down.
  // Torso, cape, collar and head are fixed shapes in the upper-body frame; arms and legs follow the mocap joints.
  (function () {
    const K = { ink: '#1a1522', skin: '#875d45', skinSh: '#6f4b38', hair: '#16151c', hairHi: '#2c2b38', band: '#7c9c7f', bandLn: '#4a684e',
      white: '#e3e0eb', whiteSh: '#c4bed2', shirt: '#3a2852', tie: '#e5c049', button: '#2f2547', sleeve: '#3d2652', sleeveSh: '#2f1d42',
      fist: '#835a43', fistSh: '#6a4635', pants: '#e2dfea', pantsSh: '#c2bccf', shoe: '#24202c', capeIn: '#22212f', gold: '#e6c35a', goldSh: '#c99d38', goldLn: '#9c7624' };
    const ln = (g, w, c = K.ink) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; };
    const poly = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    // "rich" finish: every shape gets a soft core shadow on the side away from the key light (upper left) and a cool rim on
    // the lit edge, both as blurred inner shadows clipped to the shape (no hard bands, no gradients across the figure)
    let RICH = 0, RR = 100;
    function innerShade(g, path, col, dx, dy, blur) { g.save(); path(); g.clip(); path(); g.rect(-1e5, -1e5, 2e5, 2e5);
      g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = '#000'; g.fill('evenodd'); g.restore(); }
    function finish(g, path) { if (!RICH) return; const d = RR * .16;
      innerShade(g, path, 'rgba(40,20,70,.38)', -d, -d * .5, RR * .22);   // core shadow on the right / lower side
      innerShade(g, path, 'rgba(150,200,255,.55)', d * .5, d * .35, RR * .05); }  // thin cool rim on the upper-left edge
    const shape = (g, path, fill, w) => { path(); g.fillStyle = fill; g.fill(); finish(g, path); if (w) { ln(g, w); g.stroke(); } };
    // a straight-ish limb (two segments, soft joint) of width w0 -> w1, drawn as one outlined shape
    function seg2(g, a, b, c, w0, w1, fill, shade, lw) {
      const pts = [], N = 14, q = [b[0], b[1]];
      for (let i = 0; i <= N; i++) { const u = i / N; const x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * q[0] + u * u * c[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * q[1] + u * u * c[1]; pts.push([x, y]); }
      // make the curve pass near b: blend the quadratic toward the polyline a-b-c
      for (let i = 0; i <= N; i++) { const u = i / N, pl = u < .5 ? [a[0] + (b[0] - a[0]) * u * 2, a[1] + (b[1] - a[1]) * u * 2] : [b[0] + (c[0] - b[0]) * (u - .5) * 2, b[1] + (c[1] - b[1]) * (u - .5) * 2]; pts[i] = [pts[i][0] * .45 + pl[0] * .55, pts[i][1] * .45 + pl[1] * .55]; }
      const L = [], Rr = [];
      pts.forEach((p, i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)], tx = p1[0] - p0[0], ty = p1[1] - p0[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl, w = (w0 + (w1 - w0) * i / N) / 2;
        L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]); });
      const path = () => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); const e = pts[N], ee = Rr[N]; g.lineTo(ee[0], ee[1]); for (let i = N; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); };
      path(); g.fillStyle = fill; g.fill();
      if (shade) { g.save(); path(); g.clip(); g.beginPath(); pts.forEach((p, i) => { const r = Rr[i], x = p[0] * .25 + r[0] * .75, y = p[1] * .25 + r[1] * .75; i ? g.lineTo(x, y) : g.moveTo(x, y); }); ln(g, (w0 + w1) * .25, shade); g.stroke(); g.restore(); }
      path(); ln(g, lw); g.stroke(); return pts;
    }
    // closed path through points, every corner rounded (radius r px, capped by the edge lengths) -> soft, appealing shapes
    const rpoly = (g, P, r) => { const n = P.length; g.beginPath(); const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const s0 = m(P[n - 1], P[0]); g.moveTo(s0[0], s0[1]);
      for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], pr = P[(i - 1 + n) % n], rr = Math.min(r, Math.hypot(q[0] - p[0], q[1] - p[1]) * .45, Math.hypot(p[0] - pr[0], p[1] - pr[1]) * .45); g.arcTo(p[0], p[1], q[0], q[1], rr); } g.closePath(); };
    // a rounded limb: tapered, softly bowed, round caps at both ends
    function limb2(g, a, b, c, w0, w1, fill, shade, lw, bow) {
      const N = 16, pts = [];
      for (let i = 0; i <= N; i++) { const u = i / N, pl = u < .5 ? [a[0] + (b[0] - a[0]) * u * 2, a[1] + (b[1] - a[1]) * u * 2] : [b[0] + (c[0] - b[0]) * (u - .5) * 2, b[1] + (c[1] - b[1]) * (u - .5) * 2];
        const q = [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]]; pts.push([q[0] * .5 + pl[0] * .5, q[1] * .5 + pl[1] * .5]); }
      const L = [], Rr = [], W = [];
      pts.forEach((p, i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)], tx = p1[0] - p0[0], ty = p1[1] - p0[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl, u = i / N;
        const w = (w0 + (w1 - w0) * u) / 2 * (1 + bow * Math.sin(Math.PI * Math.min(1, u * 1.1))); W.push(w); L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]); });
      const ang = (i, k) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)]; return Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + k; };
      const path = () => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.arc(pts[N][0], pts[N][1], W[N], ang(N, -Math.PI / 2), ang(N, Math.PI / 2));
        for (let i = N; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.arc(pts[0][0], pts[0][1], W[0], ang(0, Math.PI / 2), ang(0, Math.PI * 1.5)); g.closePath(); };
      path(); g.fillStyle = fill; g.fill(); finish(g, path);
      if (shade) { g.save(); path(); g.clip(); g.beginPath(); pts.forEach((p, i) => { const r = Rr[i], x = p[0] * .2 + r[0] * .8, y = p[1] * .2 + r[1] * .8; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = (w0 + w1) * .22; g.strokeStyle = shade; g.lineCap = 'round'; g.stroke(); g.restore(); }
      path(); ln(g, lw); g.stroke(); return pts;
    }
    window.RICK_LOOKS.iceSuit.draw = function (g, o, Pm) {
      RICH = o.rich ? 1 : 0; RR = o.R || 100;
      const R = o.R || 100, ex = o.expr || 'bored', lw = R * (o.rich ? .05 : .06), thin = R * .028, yaw = o.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw), t = o.t || 0;
      const J = j => [Pm[j * 3], Pm[j * 3 + 1], Pm[j * 3 + 2]];
      const dir = (a, b) => { const A = J(a), B = J(b), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1; return [(d[0] * cy + d[2] * sy) / l, -d[1] / l, (-d[0] * sy + d[2] * cy) / l]; };
      const S = v => v * R;
      const legs = [[1, 2, 3], [5, 6, 7]].map(([a, b, c]) => { const side = J(a)[0] >= J(0)[0] ? 1 : -1, d1 = dir(a, b), d2 = dir(b, c);
        const k = [side * .52 + d1[0] * 1.5, d1[1] * 1.5], an = [k[0] + d2[0] * 1.45, k[1] + d2[1] * 1.45]; return { side, k, an, z: d1[2] }; });
      const drop = Math.max(...legs.map(l => l.an[1])), hipY = -.41 - drop, br = Math.sin(t * 2.2) * .02; // breathing bob
      const T = (x, y) => [S(x), S(y + hipY + 3.36 + (y < -3.4 ? br * (y + 3.4) / -3 : 0))];
      const sp = dir(0, 10), lean = Math.max(-.35, Math.min(.35, Math.atan2(sp[0], -sp[1])));
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      g.fillStyle = 'rgba(20,20,32,.45)'; g.beginPath(); g.ellipse(0, -S(.06), S(2.3), S(.22), 0, 0, Math.PI * 2); g.fill();
      const up = () => { const [hx, hy] = T(0, -3.36); g.translate(hx, hy); g.rotate(lean); g.translate(-hx, -hy); };
      // cape: bowed outer edges, round bottom corners; white front edges with a dark inside
      g.save(); up();
      const cape = () => { g.beginPath(); g.moveTo(...T(-1.5, -5.5)); g.quadraticCurveTo(...T(-2.05, -5.3), ...T(-2.1, -4.6)); g.quadraticCurveTo(...T(-2.55, -2.6), ...T(-2.78, -1.15));
        g.quadraticCurveTo(...T(-2.82, -.82), ...T(-2.45, -.8)); g.quadraticCurveTo(...T(0, -.35), ...T(2.45, -.8)); g.quadraticCurveTo(...T(2.82, -.82), ...T(2.78, -1.15));
        g.quadraticCurveTo(...T(2.55, -2.6), ...T(2.1, -4.6)); g.quadraticCurveTo(...T(2.05, -5.3), ...T(1.5, -5.5)); g.closePath(); };
      shape(g, cape, K.white, lw);
      shape(g, () => { g.beginPath(); g.moveTo(...T(-1.55, -4.95)); g.quadraticCurveTo(...T(-1.95, -2.8), ...T(-2.18, -.9)); g.quadraticCurveTo(...T(0, -.3), ...T(2.18, -.9)); g.quadraticCurveTo(...T(1.95, -2.8), ...T(1.55, -4.95)); g.closePath(); }, K.capeIn, thin);
      ln(g, S(.05), 'rgba(150,145,175,.45)'); [-1, 1].forEach(k => { g.beginPath(); g.moveTo(...T(k * 1.95, -4.4)); g.quadraticCurveTo(...T(k * 2.3, -2.6), ...T(k * 2.5, -1.1)); g.stroke(); });
      g.restore();
      // trousers: tapered, softly bowed, round hems; round dome shoes
      legs.sort((a, b) => a.z - b.z).forEach(l => { const h = T(l.side * .52, -3.5);
        const K2 = [h[0] + S(l.k[0] - l.side * .52), h[1] + S(l.k[1]) + S(.14)], A2 = [h[0] + S(l.an[0] - l.side * .52), h[1] + S(l.an[1]) + S(.14)];
        limb2(g, h, K2, A2, S(.9), S(.78), K.pants, K.pantsSh, lw, .05);
        const fx = A2[0] + l.side * S(.08), fy = A2[1] + S(.12);
        shape(g, () => { g.beginPath(); g.moveTo(fx - S(.62), fy + S(.3)); g.bezierCurveTo(fx - S(.66), fy - S(.22), fx + S(.66), fy - S(.22), fx + S(.62), fy + S(.3)); g.quadraticCurveTo(fx, fy + S(.38), fx - S(.62), fy + S(.3)); g.closePath(); }, K.shoe, lw);
        g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(fx - S(.18), fy - S(.02), S(.22), S(.07), -.2, 0, Math.PI * 2); g.fill(); });
      g.save(); up();
      // afro: a round cloud of small bumps
      const hc = T(0, -6.72);
      const cloud = () => { g.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, x = hc[0] + Math.cos(a) * S(1.62), y = hc[1] - S(.42) + Math.sin(a) * S(1.26);
          if (!i) g.moveTo(x, y); else { const b2 = (i - .5) / n * Math.PI * 2; g.quadraticCurveTo(hc[0] + Math.cos(b2) * S(1.78), hc[1] - S(.42) + Math.sin(b2) * S(1.4), x, y); } } g.closePath(); };
      shape(g, cloud, K.hair, lw);
      g.save(); cloud(); g.clip(); ln(g, S(.03), 'rgba(70,68,88,.5)'); const rr = rnd(9); for (let i = 0; i < 16; i++) { const a = rr() * Math.PI * 2, d = .6 + rr() * .4, x = hc[0] + Math.cos(a) * S(1.62) * d, y = hc[1] - S(.42) + Math.sin(a) * S(1.26) * d; g.beginPath(); g.arc(x, y, S(.11), a + 1, a + 3.4); g.stroke(); } g.restore();
      // collar points: curved blades beside the jaw
      [-1, 1].forEach(k => { shape(g, () => { g.beginPath(); g.moveTo(...T(k * .55, -5.68)); g.quadraticCurveTo(...T(k * 1.05, -5.95), ...T(k * 1.3, -6.5)); g.quadraticCurveTo(...T(k * 1.22, -5.85), ...T(k * 1.0, -5.45)); g.quadraticCurveTo(...T(k * .8, -5.5), ...T(k * .55, -5.68)); g.closePath(); }, K.white, lw);
        g.fillStyle = K.whiteSh; g.beginPath(); g.moveTo(...T(k * .85, -5.78)); g.quadraticCurveTo(...T(k * 1.1, -6.0), ...T(k * 1.26, -6.38)); g.quadraticCurveTo(...T(k * 1.18, -5.95), ...T(k * 1.04, -5.7)); g.closePath(); g.fill(); });
      // vest: round shoulders, gently bowed sides, round bottom corners, curved hem with a soft point
      const vest = () => { g.beginPath(); g.moveTo(...T(0, -5.76)); g.lineTo(...T(.62, -5.76)); g.quadraticCurveTo(...T(1.08, -5.74), ...T(1.08, -5.3));
        g.quadraticCurveTo(...T(1.14, -4.5), ...T(1.06, -3.75)); g.quadraticCurveTo(...T(1.04, -3.5), ...T(.8, -3.48)); g.quadraticCurveTo(...T(.3, -3.42), ...T(0, -3.3));
        g.quadraticCurveTo(...T(-.3, -3.42), ...T(-.8, -3.48)); g.quadraticCurveTo(...T(-1.04, -3.5), ...T(-1.06, -3.75)); g.quadraticCurveTo(...T(-1.14, -4.5), ...T(-1.08, -5.3));
        g.quadraticCurveTo(...T(-1.08, -5.74), ...T(-.62, -5.76)); g.closePath(); };
      vest(); g.fillStyle = K.white; g.fill(); finish(g, vest);
      g.save(); vest(); g.clip(); g.fillStyle = K.whiteSh; g.beginPath(); g.moveTo(...T(.72, -5.8)); g.quadraticCurveTo(...T(.84, -4.5), ...T(.7, -3.3)); g.lineTo(...T(1.3, -3.3)); g.lineTo(...T(1.3, -5.8)); g.closePath(); g.fill();
      g.fillStyle = K.shirt; g.beginPath(); g.moveTo(...T(-.42, -5.82)); g.lineTo(...T(.42, -5.82)); g.quadraticCurveTo(...T(.1, -5.4), ...T(0, -5.1)); g.quadraticCurveTo(...T(-.1, -5.4), ...T(-.42, -5.82)); g.fill();
      [-1, 1].forEach(k => { g.fillStyle = K.white; rpoly(g, [T(k * .42, -5.78), T(k * .14, -5.5), T(k * .28, -5.42), T(k * .05, -5.1), T(k * .6, -5.5)], S(.06)); g.fill(); ln(g, thin); g.stroke(); });
      g.fillStyle = K.tie; rpoly(g, [T(-.09, -5.7), T(.09, -5.7), T(.06, -5.56), T(.12, -5.22), T(0, -5.08), T(-.12, -5.22), T(-.06, -5.56)], S(.04)); g.fill(); ln(g, thin); g.stroke();
      ln(g, thin, 'rgba(60,50,85,.5)'); g.beginPath(); g.moveTo(...T(.04, -5.06)); g.quadraticCurveTo(...T(.06, -4.2), ...T(.02, -3.36)); g.stroke();
      g.fillStyle = K.button; [-4.85, -4.5, -4.17, -3.84].forEach(y => { g.beginPath(); g.arc(...T(.13, y), S(.058), 0, Math.PI * 2); g.fill(); });
      g.restore(); vest(); ln(g, lw); g.stroke();
      // arms: round shoulder caps, soft taper and bow; round fists with curled fingers
      const arms = [[13, 14, 15], [17, 18, 19]].map(([a, b, c]) => { const side = J(a)[0] >= J(0)[0] ? 1 : -1, d1 = dir(a, b), d2 = dir(b, c); return { side, d1, d2, z: (d1[2] + d2[2]) / 2 }; });
      arms.sort((a, b) => a.z - b.z).forEach(A => { const sh = T(A.side * 1.3, -5.3), el = [sh[0] + S(A.d1[0] * 1.25), sh[1] + S(A.d1[1] * 1.25)], wr = [el[0] + S(A.d2[0] * 1.15), el[1] + S(A.d2[1] * 1.15)];
        limb2(g, sh, el, wr, S(.6), S(.5), K.sleeve, K.sleeveSh, lw, .06);
        const dl = Math.hypot(A.d2[0], A.d2[1]) || 1, ux = A.d2[0] / dl, uy = A.d2[1] / dl, fc = [wr[0] + ux * S(.24), wr[1] + uy * S(.24)], fa = Math.atan2(uy, ux);
        const fist = () => { g.beginPath(); g.ellipse(fc[0], fc[1], S(.41), S(.39), fa, 0, Math.PI * 2); };
        shape(g, fist, K.fist, lw);
        g.save(); fist(); g.clip(); g.fillStyle = K.fistSh; g.beginPath(); g.arc(fc[0] + A.side * S(.22), fc[1] + S(.16), S(.3), 0, Math.PI * 2); g.fill(); g.restore();
        ln(g, thin * 1.3); g.beginPath(); g.arc(fc[0] - A.side * S(.1), fc[1] + S(.04), S(.15), -.3, 2.8); g.stroke();
        g.beginPath(); g.moveTo(fc[0] + A.side * S(.05), fc[1] + S(.2)); g.quadraticCurveTo(fc[0] + A.side * S(.18), fc[1] + S(.28), fc[0] + A.side * S(.3), fc[1] + S(.16)); g.stroke(); });
      // epaulettes: round pad, fringe that flares and swings a little
      [-1, 1].forEach(k => { const c = T(k * 1.32, -5.52), sw = Math.sin(t * 3 + k) * .03;
        const fr = () => { g.beginPath(); g.moveTo(...T(k * .9, -5.48)); g.quadraticCurveTo(...T(k * 1.32, -5.56), ...T(k * 1.76, -5.48)); g.quadraticCurveTo(...T(k * 1.88 + sw, -5.2), ...T(k * 1.9 + sw, -4.88));
          for (let i = 0; i <= 14; i++) { const x = k * (1.9 - i / 14 * 1.06) + sw, y = -4.86 + (i % 2 ? -.05 : .02); g.lineTo(...T(x, y)); } g.quadraticCurveTo(...T(k * .84, -5.2), ...T(k * .9, -5.48)); g.closePath(); };
        fr(); g.fillStyle = K.goldSh; g.fill(); g.save(); fr(); g.clip(); ln(g, S(.03), K.goldLn); for (let i = 0; i <= 16; i++) { const u = i / 16; g.beginPath(); g.moveTo(...T(k * (.9 + u * .86), -5.5)); g.quadraticCurveTo(...T(k * (.88 + u * .95), -5.1), ...T(k * (.84 + u * 1.06) + sw, -4.8)); g.stroke(); } g.restore();
        fr(); ln(g, thin * 1.4); g.stroke();
        shape(g, () => { g.beginPath(); g.ellipse(c[0], c[1], S(.54), S(.22), k * .18, 0, Math.PI * 2); }, K.gold, lw);
        g.fillStyle = 'rgba(255,240,180,.55)'; g.beginPath(); g.ellipse(c[0] - k * S(.08), c[1] - S(.06), S(.28), S(.06), k * .18, 0, Math.PI * 2); g.fill(); });
      // head: round (slightly wide jaw), darker right side, face, sleep mask
      const head = () => { g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a), n = s2 > 0 ? 2.35 : 2.15;
          const x = hc[0] + Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * S(1.0), y = hc[1] + Math.sign(s2) * Math.pow(Math.abs(s2), 2 / n) * S(.98); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      shape(g, head, K.skin, 0);
      g.save(); head(); g.clip(); g.fillStyle = K.skinSh; g.beginPath(); g.moveTo(...T(.32, -7.8)); g.quadraticCurveTo(...T(.16, -6.5), ...T(.5, -5.6)); g.lineTo(...T(1.2, -5.6)); g.lineTo(...T(1.2, -7.8)); g.closePath(); g.fill();
      g.fillStyle = K.hair; g.beginPath(); g.moveTo(...T(-1.2, -8.3)); g.lineTo(...T(1.2, -8.3)); g.lineTo(...T(1.2, -7.2)); g.quadraticCurveTo(...T(0, -7.45), ...T(-1.2, -7.2)); g.closePath(); g.fill(); g.restore();
      head(); ln(g, lw); g.stroke();
      const brow = ex === 'bored' ? [0, 0] : ex === 'stern' || ex === 'angry' ? [.1, -.03] : ex === 'worried' ? [-.08, .04] : [0, 0];
      g.fillStyle = K.ink; [-1, 1].forEach(k => { const ix = k * .12, ox = k * .5; rpoly(g, [T(ox, -6.77), T(ix, -6.75 + brow[0]), T(ix, -6.66 + brow[0]), T(ox, -6.69 + brow[1])], S(.03)); g.fill();
        ln(g, S(.05)); g.beginPath(); g.moveTo(...T(k * .15, -6.58)); g.quadraticCurveTo(...T(k * .3, -6.6), ...T(k * .45, -6.57)); g.stroke();
        g.beginPath(); g.ellipse(...T(k * .3, -6.56), S(.085), S(.09), 0, 0, Math.PI); g.fill();
        if (brow[0] > .05) { ln(g, S(.025)); g.beginPath(); g.moveTo(...T(k * .06, -6.92)); g.lineTo(...T(k * .14, -6.8)); g.stroke(); } });
      ln(g, S(.045)); g.beginPath(); g.moveTo(...T(-.28, -6.16)); g.quadraticCurveTo(...T(-.05, ex === 'stern' || ex === 'angry' ? -6.22 : -6.14), ...T(.18, -6.17)); g.stroke();
      ln(g, S(.03), '#5c3a28'); g.beginPath(); g.moveTo(...T(-.14, -6.07)); g.quadraticCurveTo(...T(-.04, -6.02), ...T(.06, -6.07)); g.stroke();
      const band = () => { g.beginPath(); g.moveTo(...T(-1.03, -7.32)); g.quadraticCurveTo(...T(0, -7.5), ...T(1.03, -7.32)); g.quadraticCurveTo(...T(1.07, -7.1), ...T(1.02, -6.9)); g.quadraticCurveTo(...T(0, -7.05), ...T(-1.02, -6.9)); g.quadraticCurveTo(...T(-1.07, -7.1), ...T(-1.03, -7.32)); g.closePath(); };
      band(); g.fillStyle = K.band; g.fill(); g.save(); band(); g.clip(); ln(g, S(.03), K.bandLn);
      for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(...T(i * .24, -7.55)); g.lineTo(...T(i * .24 + .55, -6.85)); g.moveTo(...T(i * .24, -6.85)); g.lineTo(...T(i * .24 + .55, -7.55)); g.stroke(); }
      [-1, 1].forEach(k => { g.fillStyle = '#9fb7a0'; g.beginPath(); g.ellipse(...T(k * .35, -7.18), S(.21), S(.14), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f4f2ea'; g.beginPath(); g.ellipse(...T(k * .35, -7.18), S(.13), S(.08), 0, 0, Math.PI * 2); g.fill();
        ln(g, S(.025)); g.stroke(); g.fillStyle = K.ink; g.beginPath(); g.arc(...T(k * .35, -7.18), S(.035), 0, Math.PI * 2); g.fill(); });
      g.restore(); band(); ln(g, lw); g.stroke();
      g.restore(); g.restore();
    };
  })();
})();
