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
  const RIM = { col: 'rgba(160,215,255,.75)', limb: 'rgba(160,215,255,.38)' };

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
    inked(g, () => shape(g), fill, w0 * .16);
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
    const ST = (o.style && window.RICK_LOOKS[o.style]) || {}, R = o.R || 100, Pm = o.P || ST.pose || STAND, yaw = o.yaw || 0, t = o.t || 0;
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
    const I = { R, yaw, t, C, mid, ang, bl, bw, nb, hb, sh: sh.map(P2), feet: legs.map(l => P2(l.C)), turn: Math.sin(yaw), INK, inked, blob, tube };
    const L2 = byDepth(legs), A2 = byDepth(arms);
    { const fy = Math.max(...legs.map(l => P2(l.C)[1])) + R * .17 + footDrop, fx = (P2(legs[0].C)[0] + P2(legs[1].C)[0]) / 2, fw = Math.abs(P2(legs[0].C)[0] - P2(legs[1].C)[0]) / 2 + R * .7;
      const sg = g.createRadialGradient(fx, fy, 0, fx, fy, fw); sg.addColorStop(0, 'rgba(10,6,20,.42)'); sg.addColorStop(1, 'rgba(10,6,20,0)');
      g.save(); g.translate(fx, fy); g.scale(1, .22); g.translate(-fx, -fy); g.fillStyle = sg; g.beginPath(); g.arc(fx, fy, fw, 0, Math.PI * 2); g.fill(); g.restore(); }
    if (ST.back) ST.back(g, I);
    const nz = pz(neck), front = a => pz(a.C) - nz > .14 || (Math.abs(Math.sin(yaw)) > .5 && pz(a.A) - nz > .03);
    arms.filter(a => !front(a)).forEach(drawArm); drawLeg(L2[0]); drawLeg(L2[1]);
    const bodyPath = x => { x.beginPath(); x.save(); x.translate(mid[0], mid[1]); x.rotate(ang);
      if (!swK) x.roundRect(-bw, -bl / 2 - .05 * R, bw * 2, bl + .1 * R, [bw * .9, bw * .9, bw * .7, bw * .7]);
      else if (ST.torso === 'block') { // tapered block: broad round shoulders narrowing to the waist
        const T = -bl / 2 - .05 * R, B = bl / 2 + .05 * R, r1 = R * .32, r2 = R * .14;
        x.moveTo(-bw + r1, T); x.lineTo(bw - r1, T); x.quadraticCurveTo(bw, T, bw, T + r1); x.quadraticCurveTo(bw * .97, (T + B) * .5, ww, B - r2); x.quadraticCurveTo(ww, B, ww - r2, B);
        x.lineTo(-ww + r2, B); x.quadraticCurveTo(-ww, B, -ww, B - r2); x.quadraticCurveTo(-bw * .97, (T + B) * .5, -bw, T + r1); x.quadraticCurveTo(-bw, T, -bw + r1, T); x.closePath(); }
      else { // the Rick bean at the wide proportions: round shoulders, softly bulging sides, a round bottom, a touch lopsided
        const T = -bl / 2 - .05 * R, B = bl / 2 + .08 * R, wt = bw * .9, wb = Math.max(ww, bw * .96), rt = Math.min(bw * .75, bl * .4), rb = Math.min(wb * .8, bl * .45);
        x.moveTo(0, T); x.bezierCurveTo(wt * .6, T - R * .02, wt, T + rt * .1, wt, T + rt); x.bezierCurveTo(wt * 1.04, (T + B) * .5 - R * .1, wb * 1.03, B - rb * 1.2, wb, B - rb);
        x.bezierCurveTo(wb * .98, B - rb * .2, wb * .55, B + R * .02, 0, B); x.bezierCurveTo(-wb * .58, B + R * .02, -wb * 1.0, B - rb * .25, -wb * .99, B - rb);
        x.bezierCurveTo(-wb, B - rb * 1.2, -wt * 1.02, (T + B) * .5 - R * .1, -wt * .98, T + rt); x.bezierCurveTo(-wt * .98, T + rt * .1, -wt * .62, T - R * .03, 0, T); x.closePath(); }
      x.restore(); };
    inked(g, () => bodyPath(g), C.shirt, R * .065);
    g.save(); bodyPath(g); g.clip(); g.globalAlpha = .16; g.translate(mid[0], mid[1]); g.rotate(ang); g.beginPath(); g.ellipse(bw * 1.05, bl * .08, bw * .55, bl * .75, 0, 0, Math.PI * 2); g.fillStyle = '#1a0c2a'; g.fill(); g.restore();
    if (ST.body) { g.save(); g.translate(mid[0], mid[1]); g.rotate(ang); ST.body(g, I); g.restore(); }
    rimShape(g, bodyPath, R * .09);
    arms.filter(front).sort((a, b) => pz(a.C) - pz(b.C)).forEach(drawArm);
    if (ST.shoulders) ST.shoulders(g, I);
    // head: always front-on, tilted a little with the neck
    const hc = P2(add(neck, mul(headUp, 1.0 * U))), tilt = Math.max(-.35, Math.min(.35, Math.atan2(hc[0] - nb[0], -(hc[1] - nb[1]))));
    g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt * .6);
    if (ST.hairBack) ST.hairBack(g, I);
    const W = [[4, .028, Math.PI], [3, .02, Math.PI / 2], [5, .006, .9]], hf = C.head || ['#fdf7f1', '#efe1d8', '#e4d3cb'];
    inked(g, () => blob(g, 0, 0, R, R * 1.04, W), (() => { const gr = g.createRadialGradient(-.3 * R, -.35 * R, 0, -.3 * R, -.35 * R, 1.5 * R); gr.addColorStop(0, hf[0]); gr.addColorStop(1, hf[1]); return gr; })(), R * .065);
    g.save(); blob(g, 0, 0, R, R * 1.04, W); g.clip(); g.globalAlpha = .55; g.beginPath(); g.ellipse(.42 * R, .22 * R, .75 * R, .95 * R, 0, 0, Math.PI * 2); g.fillStyle = hf[2]; g.fill(); g.restore();
    rimShape(g, x => blob(x, 0, 0, R, R * 1.04, W), R * .07);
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
    set(14, [.36, 1.3, -.08]); set(15, [.17, 1.04, -.02]); set(16, [.16, 1.0, -.02]); set(18, [-.36, 1.3, -.08]); set(19, [-.17, 1.04, -.02]); set(20, [-.16, 1.0, -.02]); return P; })();
  window.RICK_LOOKS.iceSuit = {
    look: { head: ['#a5714f', '#7a4b31', '#5f3824'], skin: '#8a5a3c', shirt: '#f4f2f7', sleeve: '#4a2f86', pants: '#f4f2f7', shoe: '#4a3f58', },
    legK: 1.15, bodyK: 1.1, armK: 1.08, shoulderW: 1.08, waistW: 1.12, armW: .36, legW: .62, fist: .25, shoeK: 1.25, pockets: 1, armBow: .08, pose: POCKETS, expr: 'bored', lip: '#3a2018',
    back(g, I) { // the coat hanging from the shoulders like a cape, flaring out behind the legs
      const { R, sh, feet, nb, INK, inked } = I, y0 = nb[1] + R * .05, yb = Math.max(feet[0][1], feet[1][1]) - R * .35, l = Math.min(sh[0][0], sh[1][0]) - R * .6, r = Math.max(sh[0][0], sh[1][0]) + R * .6;
      inked(g, () => { g.beginPath(); g.moveTo(l + R * .5, y0 - R * .05); g.quadraticCurveTo(l, y0, l - R * .05, y0 + R * .5); g.bezierCurveTo(l - R * .3, y0 + R * 1.5, l - R * .5, yb - R, l - R * .45, yb); g.quadraticCurveTo((l + r) / 2, yb + R * .25, r + R * .55, yb);
        g.bezierCurveTo(r + R * .5, yb - R, r + R * .3, y0 + R * 1.5, r + R * .05, y0 + R * .5); g.quadraticCurveTo(r, y0, r - R * .5, y0 - R * .05); g.closePath(); }, '#eeeef4', R * .065);
      g.save(); g.globalAlpha = .5; g.fillStyle = '#c9c6dc'; g.beginPath(); g.moveTo(r - R * .1, y0 + R * .3); g.bezierCurveTo(r + R * .45, y0 + R * 1.3, r + R * .6, yb - R, r + R * .5, yb - R * .02); g.lineTo(r + R * .05, yb); g.closePath(); g.fill(); g.restore();
      // the open coat's shaded inside, behind the legs, so the white trousers read against it (as in the reference)
      g.fillStyle = '#4b4f68'; g.beginPath(); g.moveTo(l + R * .35, y0 + R * .5); g.bezierCurveTo(l - R * .1, y0 + R * 1.4, l - R * .3, yb - R, l - R * .2, yb - R * .06);
      g.quadraticCurveTo((l + r) / 2, yb + R * .14, r + R * .2, yb - R * .06); g.bezierCurveTo(r + R * .3, yb - R, r + R * .1, y0 + R * 1.4, r - R * .35, y0 + R * .5); g.closePath(); g.fill();
      g.save(); g.strokeStyle = 'rgba(120,115,160,.45)'; g.lineWidth = R * .05; g.lineCap = 'round';
      [[l, -1], [r, 1]].forEach(([x, k]) => [.25, .5].forEach(f => { g.beginPath(); g.moveTo(x - k * R * f * .3, y0 + R * (.7 + f)); g.quadraticCurveTo(x + k * R * (.1 + f * .2), (y0 + yb) / 2 + R * f, x + k * R * f * .5, yb - R * .15); g.stroke(); }));
      g.restore();
      // the coat's high collar standing up behind the neck on both sides of the head
      [-1, 1].forEach(k => inked(g, () => { const x = nb[0] + k * R * .45; g.beginPath(); g.moveTo(x, nb[1] + R * .2); g.quadraticCurveTo(x + k * R * .75, nb[1] - R * .2, x + k * R * .85, nb[1] - R * 1.15);
        g.lineTo(x + k * R * .45, nb[1] - R * .8); g.quadraticCurveTo(x - k * R * .05, nb[1] - R * .2, x - k * R * .1, nb[1] + R * .1); g.closePath(); }, '#e4e3ee', R * .055));
      void INK; },
    body(g, I) { // drawn in the body's frame (origin at its middle, y down the spine)
      const { R, bl, bw, INK } = I, top = -bl / 2 - .05 * R;
      // purple shirt collar and the yellow tie in the vest's V
      g.fillStyle = '#4a2f86'; g.beginPath(); g.moveTo(-bw * .55, top + R * .05); g.lineTo(0, top + R * .55); g.lineTo(bw * .55, top + R * .05); g.quadraticCurveTo(0, top - R * .02, -bw * .55, top + R * .05); g.fill();
      g.lineWidth = R * .04; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#e9d64a'; g.beginPath(); g.moveTo(-R * .07, top + R * .07); g.lineTo(R * .07, top + R * .07); g.lineTo(R * .1, top + R * .5); g.lineTo(0, top + R * .62); g.lineTo(-R * .1, top + R * .5); g.closePath(); g.fill(); g.stroke();
      // vest seam and purple buttons down the front
      g.strokeStyle = 'rgba(27,22,34,.55)'; g.lineWidth = R * .03; g.beginPath(); g.moveTo(0, top + R * .6); g.lineTo(0, bl / 2 - R * .1); g.stroke();
      g.fillStyle = '#4a2f86'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(R * .1, top + R * (.8 + i * .38), R * .05, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.moveTo(-bw * .7, top + R * .45); g.lineTo(-bw * .9, top + R * .3); g.moveTo(bw * .7, top + R * .45); g.lineTo(bw * .9, top + R * .3); g.stroke(); },
    shoulders(g, I) { // gold fringe epaulettes on top of the shoulders
      const { R, sh, INK } = I; sh.forEach(([x, y], k) => { const s = k ? 1 : -1, cx = x + s * R * .3, cy = y - R * .14;
        g.strokeStyle = '#c9a42a'; g.lineWidth = R * .05; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const fx = cx - R * .4 + i * R * .09; g.beginPath(); g.moveTo(fx, cy); g.quadraticCurveTo(fx + s * R * .03, cy + R * .3, fx + s * R * .06, cy + R * .48); g.stroke(); }
        I.inked(g, () => { g.beginPath(); g.ellipse(cx, cy, R * .48, R * .16, s * .2, 0, Math.PI * 2); }, '#f0d65a', R * .05);
        g.strokeStyle = INK; g.lineWidth = R * .03; g.beginPath(); g.moveTo(cx - R * .2, cy + R * .4); g.lineTo(cx + R * .25, cy + R * .4); g.globalAlpha = 0; g.stroke(); g.globalAlpha = 1; }); },
    hairBack(g, I) { // a big mass of tight black curls around the top and sides of the head
      const { R, INK } = I, r = rnd(7); g.fillStyle = INK;
      for (let i = 0; i < 34; i++) { const a = Math.PI * (.95 + 1.1 * i / 33), d = R * (1.02 + r() * .22); g.beginPath(); g.arc(Math.cos(a) * d * 1.08, Math.sin(a) * d * 1.05 + R * .05, R * (.2 + r() * .1), 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#2a2236'; for (let i = 0; i < 14; i++) { const a = Math.PI * (1.0 + i / 14), d = R * 1.12; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, R * .07, 0, Math.PI * 2); g.fill(); } },
    head(g, I) { // curls over the hairline, then the sleep mask band pushed up on the forehead
      const { R, INK } = I, r = rnd(11); g.fillStyle = INK;
      for (let i = 0; i < 11; i++) { const x = -R * .82 + i * R * .164, y = -R * (.86 - .2 * Math.abs(x / R) ** 2); g.beginPath(); g.arc(x, y - r() * R * .05, R * (.15 + r() * .05), 0, Math.PI * 2); g.fill(); }
      const band = () => { g.beginPath(); g.moveTo(-R * 1.02, -R * .5); g.quadraticCurveTo(0, -R * .78, R * 1.02, -R * .5); g.lineTo(R * 1.0, -R * .28); g.quadraticCurveTo(0, -R * .52, -R * 1.0, -R * .28); g.closePath(); };
      band(); g.fillStyle = '#7fa889'; g.fill(); g.lineWidth = R * .05; g.strokeStyle = INK; g.stroke();
      g.save(); band(); g.clip(); g.fillStyle = '#3f6a52';
      // the mask's printed pattern: a pair of drawn eyes and little zig-zags
      [-.32, .32].forEach(x => { g.beginPath(); g.ellipse(x * R, -R * .5, R * .16, R * .07, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#eaf2ec'; g.beginPath(); g.ellipse(x * R, -R * .5, R * .07, R * .035, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3f6a52'; });
      g.strokeStyle = '#3f6a52'; g.lineWidth = R * .03; for (const x of [-.85, -.68, .68, .85]) { g.beginPath(); g.moveTo(x * R, -R * .55); g.lineTo(x * R + R * .05, -R * .45); g.lineTo(x * R + R * .1, -R * .55); g.stroke(); }
      g.restore(); }
  };
  // a plain kid at the measured kid proportions: round torso block a bit wider than the head, shorts over bare stick legs
  window.RICK_LOOKS.kidVest = {
    look: { shirt: '#c8323a', pants: '#2f5fb0', skin: '#f1d3b0', shoe: '#c79a5a' },
    legK: 1.0, bodyK: 1.0, shoulderW: .9, waistW: .98, armW: .34, fist: .23, legs: 'shorts', legW: .62, stickW: .24, shortsK: .5, cuff: '#e8e2d4', expr: 'grin'
  };
})();
