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
    // a soft shade along one side of the tube for roundness
    g.save(); path(); g.strokeStyle = 'rgba(40,20,50,.16)'; g.lineWidth = w * .35; g.translate(0, 0); g.stroke(); g.restore(); }

  function mitten(g, p, dir, r, fill) { const a = Math.atan2(dir[1], dir[0]);
    inked(g, () => blob(g, p[0] + Math.cos(a) * r * .55, p[1] + Math.sin(a) * r * .55, r * 1.05, r * .9, [[3, .05, 1], [2, .04, 0]], a), fill, r * .26);
    // thumb nub
    const t = [p[0] + Math.cos(a - 1.3) * r * .8, p[1] + Math.sin(a - 1.3) * r * .8]; inked(g, () => blob(g, t[0], t[1], r * .38, r * .3, [], a - 1.3), fill, r * .2); }

  function face(g, R, expr, t) { const E = { neutral: [0, .15, .12], worried: [.8, -.55, .3], angry: [-.8, -.35, .38], shout: [-.6, -.1, .9], grin: [.1, .6, .45] }[expr] || [0, .15, .12];
    const [brow, smile, open] = E, blink = (t * 1.3 % 3.7) < .12 ? 1 : 0;
    g.lineCap = 'round'; g.fillStyle = INK; g.strokeStyle = INK;
    [[-.3, -.02, 1], [.28, -.04, -1]].forEach(([ex, ey, s]) => { const x = ex * R, y = ey * R, tilt = -s * brow * .05 * R;
      // eye: a black half-oval hanging under a thick lid line that tilts with the brow
      if (!blink) { g.beginPath(); g.ellipse(x, y + R * .05, R * .1, R * .13, 0, 0, Math.PI); g.fill(); }
      g.beginPath(); g.moveTo(x - R * .17, y + (s > 0 ? -tilt : tilt) * .6); g.lineTo(x + R * .17, y + (s > 0 ? tilt : -tilt) * .6); g.lineWidth = R * .07; g.stroke();
      // heavy wedge brow: thick at the inner end (toward the nose), thin at the outer end
      const ix = x + s * R * .16, ox = x - s * R * .2, iy = y - R * .25 - brow * R * .12, oy = y - R * .3 + brow * R * .05;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ix, iy - R * .055); g.quadraticCurveTo(ix + s * R * .03, iy, ix, iy + R * .045); g.closePath(); g.fill(); });
    // wide crescent mouth with a row of tooth tiles along the top lip; smile < 0 turns the corners down
    const my = R * .45, mw = R * (.32 + open * .2), mo = R * open * .34, cy = my - smile * R * .2, top = my + smile * R * .06, bot = Math.max(cy, top) + mo * 2 + R * .08 + smile * R * .1;
    g.beginPath(); g.moveTo(-mw, cy); g.quadraticCurveTo(0, top * 2 - (cy + top) / 2, mw, cy); g.quadraticCurveTo(0, bot, -mw, cy); g.closePath();
    g.fillStyle = '#1f1a2c'; g.fill(); g.lineWidth = R * .05; g.stroke();
    g.save(); g.clip(); const n = 5; for (let i = 0; i < n; i++) { const x0 = -mw + i * mw * 2 / n; g.beginPath(); g.roundRect(x0 + R * .012, Math.min(cy, top) - R * .02, mw * 2 / n - R * .024, R * .1 + Math.abs(cy - top), R * .02); g.fillStyle = '#fbf8f0'; g.fill(); }
    if (open > .5) { g.beginPath(); g.ellipse(0, bot - mo * .3, mw * .45, mo * .45, 0, 0, Math.PI * 2); g.fillStyle = '#d84a5c'; g.fill(); } g.restore();
    if (expr === 'worried' || expr === 'shout') { g.fillStyle = '#a8dcf8'; [[.8, -.38], [.9, -.12]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x * R, y * R + (t * 60 % 20), R * .055, R * .085, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = R * .02; g.strokeStyle = INK; g.stroke(); }); }
    if (expr === 'angry') { g.strokeStyle = '#e8402a'; g.lineWidth = R * .05; const vx = R * .5, vy = -R * .6; [[0, 1], [1, 0]].forEach(() => 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; g.beginPath(); g.moveTo(vx + Math.cos(a) * R * .04, vy + Math.sin(a) * R * .04); g.quadraticCurveTo(vx + Math.cos(a + .5) * R * .1, vy + Math.sin(a + .5) * R * .1, vx + Math.cos(a) * R * .14, vy + Math.sin(a) * R * .14); g.stroke(); } } }

  window.rickMan = function (g, o = {}) {
    const R = o.R || 100, Pm = o.P || STAND, yaw = o.yaw || 0, t = o.t || 0, C = Object.assign({ skin: '#f6e6da', shirt: '#3a4a6a', pants: '#2a2630', shoe: '#1b1622', sleeve: null }, o.look || {});
    // project a mocap joint: turn by yaw, keep x and y (orthographic), y down; scale so a leg length = legL px
    const legL = 2.1 * R, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const pr = p => [(p[0] * cy + p[2] * sy) * legL, -p[1] * legL], pz = p => -p[0] * sy + p[2] * cy;
    const J = j => jt(Pm, j);
    // rescale the mocap skeleton to the toon proportions: keep each bone's direction, set its length
    const hip = J(0), bodyLen = 2.05 * R / legL;
    const chain = (a, b, c, L1, L2) => { const A = J(a), B = add(A, mul(nrm(sub(J(b), A)), L1)), Cc = add(B, mul(nrm(sub(J(c), J(b))), L2)); return [A, B, Cc]; };
    const legs = [[1, 2, 3], [5, 6, 7]].map(([a, b, c]) => { const [A, B, Cc] = chain(a, b, c, .5, .5); return { A, B, C: Cc, toe: J(c + 1) }; });
    const up = nrm(sub(J(10), J(0))), neck = add(hip, mul(up, bodyLen)), headUp = nrm(sub(J(12), J(10)));
    const side = nrm(sub(J(13), J(17)));
    const sh = [-1, 1].map(k => add(add(neck, mul(up, -.3 * R / legL)), mul(side, k * .5 * R / legL)));
    const arms = [[17, 18, 19], [13, 14, 15]].map(([a, b, c], i) => { const A = sh[i], B = add(A, mul(nrm(sub(J(b), J(a))), .5)), Cc = add(B, mul(nrm(sub(J(c), J(b))), .46)); return { A, B, C: Cc, dir: nrm(sub(J(c), J(b))) }; });
    // ground the lowest foot at y = 0
    const lowY = Math.min(...legs.map(l => Math.min(l.C[1], l.toe[1] ?? 9)), hip[1]);
    g.save(); g.translate(0, -(-lowY) * legL - .1 * R);
    const P2 = p => pr(p);
    // draw order: the far arm and leg first (by depth), body, near leg, near arm, head
    const depth = x => pz(x.B), byDepth = L => L.slice().sort((a, b) => depth(a) - depth(b));
    const drawLeg = l => { const a = P2(l.A), b = P2(l.B), c = P2(l.C); tube(g, a, b, c, .34 * R, C.pants, .1); const f = P2(l.toe), d = [f[0] - c[0], f[1] - c[1]], dl = Math.hypot(d[0], d[1]) || 1;
      inked(g, () => blob(g, c[0] + d[0] / dl * R * .14, c[1] + R * .03, R * .26, R * .13, [[2, .05, 0]], Math.atan2(d[1], d[0]) * .3), C.shoe, R * .05); };
    const drawArm = a => { const p = [P2(a.A), P2(a.B), P2(a.C)], d2 = [p[2][0] - p[1][0], p[2][1] - p[1][1]]; tube(g, p[0], p[1], p[2], .4 * R, C.sleeve || C.shirt, .35); mitten(g, p[2], d2, .25 * R, C.skin); };
    const L2 = byDepth(legs), A2 = byDepth(arms);
    drawArm(A2[0]); drawLeg(L2[0]);
    // the bean body from the hips to the neck, leaning with the spine
    const hb = P2(add(hip, mul(up, -.06))), nb = P2(neck), ang = Math.atan2(nb[0] - hb[0], -(nb[1] - hb[1])), mid = [(hb[0] + nb[0]) / 2, (hb[1] + nb[1]) / 2], bl = Math.hypot(nb[0] - hb[0], nb[1] - hb[1]);
    const bw = .62 * R * (1 - .22 * Math.abs(Math.sin(yaw)));
    drawLeg(L2[1]);
    inked(g, () => { g.beginPath(); g.save(); g.translate(mid[0] + .08 * R, mid[1]); g.rotate(ang); g.roundRect(-bw, -bl / 2 - .05 * R, bw * 2, bl + .1 * R, [bw * .9, bw * .9, bw * .7, bw * .7]); g.restore(); }, C.shirt, R * .065);
    // a shade blob down one side of the body
    g.save(); g.globalAlpha = .22; g.translate(mid[0] + .08 * R, mid[1]); g.rotate(ang); g.beginPath(); g.ellipse(bw * .55, 0, bw * .38, bl * .45, 0, 0, Math.PI * 2); g.fillStyle = '#0c0814'; g.fill(); g.restore();
    drawArm(A2[1]);
    // head: always front-on, tilted a little with the neck
    const hc = P2(add(neck, mul(headUp, 1.0 * R / legL))), tilt = Math.max(-.35, Math.min(.35, Math.atan2(hc[0] - nb[0], -(hc[1] - nb[1]))));
    g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt * .6);
    const W = [[4, .028, Math.PI], [3, .02, Math.PI / 2], [5, .006, .9]];
    inked(g, () => blob(g, 0, 0, R, R * 1.04, W), (() => { const gr = g.createRadialGradient(-.3 * R, -.35 * R, 0, -.3 * R, -.35 * R, 1.5 * R); gr.addColorStop(0, '#fdf7f1'); gr.addColorStop(1, '#efe1d8'); return gr; })(), R * .065);
    g.save(); blob(g, 0, 0, R, R * 1.04, W); g.clip(); g.globalAlpha = .55; g.beginPath(); g.ellipse(.42 * R, .22 * R, .75 * R, .95 * R, 0, 0, Math.PI * 2); g.fillStyle = '#e4d3cb'; g.fill(); g.restore();
    face(g, R, o.expr || 'neutral', t);
    g.restore(); g.restore();
  };
})();
