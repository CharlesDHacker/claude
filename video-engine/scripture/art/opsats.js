// Vegapunk's six satellites, hand-drawn for tall 'draw' cards (see the header contract)
// Contract: window.drawShaka / drawLilith / drawEdison / drawPythagoras / drawAtlas / drawYork (g, o)
//   g: 2D context of a transparent 1400x1250 card. Feet at (o.x, o.y) = (700, 1180); top of the figure exactly 1000 px above the feet.
//   o: t, arms / arms2 / mix (pose blend), expr or exprs [[t, name]] against o.__lt, beats (shot-local stressed-word times), walk, flip, shake.
// Paper-doll look: thick #17111c ink, flat fills with a soft offset shade, and nothing ever fully still.
(function () {
  const K = '#17111c', LW = 7, PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const nrm = a => { while (a > PI) a -= TAU; while (a <= -PI) a += TAU; return a; };
  const at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  const tint = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v + (255 - v) * k); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  // rounded polygon
  const P = (g, pts, f = .2) => { const n = pts.length, m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; g.beginPath(); if (!f) { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); return; }
    const s0 = m(pts[0], pts[1], f); g.moveTo(s0[0], s0[1]); for (let i = 0; i < n; i++) { const c = pts[(i + 1) % n], a = m(pts[i], c, 1 - f), b = m(c, pts[(i + 2) % n], f); g.lineTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); } g.closePath(); };
  const ink = (g, col, w = LW) => { if (col) { g.fillStyle = col; g.fill(); } g.lineWidth = w; g.strokeStyle = K; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, TAU); };
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), a, 0, TAU); };
  // a flat fill with a soft shade on the far (lower-right) edge that follows the outline, then the ink line
  function blob(g, path, col, d = 14, w = LW, sk = .8) {
    path(); g.fillStyle = shade(col, sk); g.fill();
    g.save(); path(); g.clip(); g.translate(-d, -d * .45); path(); g.fillStyle = col; g.fill(); g.restore();
    path(); g.lineWidth = w; g.strokeStyle = K; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  const shine = (g, x, y, rx, ry, a = 0, al = .35) => { ell(g, x, y, rx, ry, a); g.fillStyle = `rgba(255,255,255,${al})`; g.fill(); };
  // a limb as an inked round-capped stroke (sleeves, legs, hoses), shaded on one side
  function limb(g, pts, w, col, sh = true) {
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); };
    g.lineCap = 'round'; g.lineJoin = 'round'; path(); g.strokeStyle = K; g.lineWidth = w + LW * 2; g.stroke();
    path(); g.strokeStyle = sh ? shade(col, .8) : col; g.lineWidth = w; g.stroke();
    if (sh) { g.save(); g.translate(-w * .13, -w * .06); path(); g.strokeStyle = col; g.lineWidth = w * .7; g.stroke(); g.restore(); } }
  // text that stays readable when the figure is mirrored
  function txt(g, R, s, x, y, size, col, o2 = {}) { g.save(); g.translate(x, y); if (o2.rot) g.rotate(o2.rot); g.scale(R.fl * (o2.sx || 1), 1);
    g.font = `${o2.w || 900} ${size}px ${o2.font || "'Inter Display', Inter, 'Arial Black', Arial, 'WenQuanYi Zen Hei', sans-serif"}`; g.textAlign = o2.align || 'center'; g.textBaseline = 'middle';
    if (o2.ol) { g.lineWidth = o2.ol; g.strokeStyle = o2.olc || K; g.lineJoin = 'round'; g.strokeText(s, 0, 0); } g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); }
  // scalloped cloud outline (fluffy hair, fur, beards)
  function cloud(g, cx, cy, rx, ry, n, bump, t, ph = 0, a0 = -PI / 2) { g.beginPath(); for (let k = 0; k <= n; k++) { const a = a0 + k / n * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!k) g.moveTo(x, y); else { const am = a0 + (k - .5) / n * TAU, b = bump * (1 + .18 * Math.sin(t * 2.1 + k * 1.7 + ph)); g.quadraticCurveTo(cx + Math.cos(am) * (rx + b), cy + Math.sin(am) * (ry + b), x, y); } } g.closePath(); }
  const swirl = (g, x, y, r, col, w = 5, turns = 1.6, rot = 0) => { g.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30, a = rot + u * turns * TAU, rr = r * (1 - u * .85); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  const ground = (g, w) => { ell(g, 0, 4, w, 20); g.fillStyle = 'rgba(20,10,24,.28)'; g.fill(); };

  // ---------------- poses: per arm [shoulder angle from straight down (+ = out / up), elbow bend (+ = outward, - = across the body)]; index 0 = the arm on the viewer's left ----------------
  // a few poses are solved with 2-bone IK against each character's own body (hands on the hips, the cheeks, the chin, crossed over the chest)
  function ik(S, T, L1, L2, sd, pref) {
    const vx = T[0] - S[0], vy = T[1] - S[1], d0 = Math.hypot(vx, vy) || 1, d = cl(d0, Math.abs(L1 - L2) + 2, L1 + L2 - 2), a0 = Math.atan2(sd * vx, vy);
    const al = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), Hx = S[0] + vx / d0 * d, Hy = S[1] + vy / d0 * d;
    const sol = [a0 + al, a0 - al].map(a => { const E = [S[0] + sd * Math.sin(a) * L1, S[1] + Math.cos(a) * L1], a2 = Math.atan2(sd * (Hx - E[0]), Hy - E[1]); return { a: nrm(a), b: nrm(a2 - a), E }; });
    const pick = pref === 'out' ? (sol[0].E[0] * sd > sol[1].E[0] * sd ? sol[0] : sol[1]) : (sol[0].E[1] > sol[1].E[1] ? sol[0] : sol[1]); return [pick.a, pick.b]; }
  function poseTable(C) { if (C.__PT) return C.__PT;
    const S = i => [(i ? 1 : -1) * C.sh[0], C.sh[1]], sdI = i => i ? 1 : -1, IK = (i, T, pref) => ik(S(i), T, C.L1, C.L2, sdI(i), pref || 'down');
    const id = [.12, -.25], fy = C.fy, fr = C.fr, hr = C.hr || 0, crossArm = i => IK(i, [-sdI(i) * C.chestW * .55, C.chestY + (i ? 18 : -14)]);
    return (C.__PT = Object.assign({ idle: [id, id], sad: [[.04, -.1], [.04, -.1]], wave: [[2.55, .4], id], point: [[1.5, -.05], id], cheer: [[2.65, .2], id], reach: [[1.65, -.1], id],
      present: [[.75, .75], [.75, .75]], offer: [[1.2, -.75], crossArm(1)], hold: [[.4, -1.25], id], claw: [[1.4, -.3], crossArm(1)],
      punch: [[1.6, 0], IK(1, [C.chestW * .35, C.chestY])], cross: [crossArm(0), crossArm(1)],
      hips: [IK(0, [-C.waistW, C.waistY], 'out'), IK(1, [C.waistW, C.waistY], 'out')], fists: [IK(0, [-C.chestW * .5, C.chestY - 40]), IK(1, [C.chestW * .5, C.chestY - 40])],
      temple: [IK(0, [-fr * 1.0 - hr * .5, fy - fr * .3], 'out'), crossArm(1)], chin: [IK(0, [-fr * .12, fy + fr * 1.0 + hr * .7]), IK(1, [-C.chestW * .3, C.chestY + 60])],
      cheeks: [IK(0, [-fr * .78 - hr * .6, fy + fr * .35 + hr * .4]), IK(1, [fr * .78 + hr * .6, fy + fr * .35 + hr * .4])], guard: [IK(0, [-fr * .45 - hr * .3, fy + fr * .75 + hr * .8]), IK(1, [fr * .5 + hr * .3, fy + fr * .6 + hr * .8])] }, C.over ? C.over(IK) : {})); }
  const HT = { idle: ['rest', 'rest'], sad: ['rest', 'rest'], wave: ['open', 'rest'], point: ['point', 'rest'], cheer: ['fist', 'rest'], reach: ['open', 'rest'], present: ['open', 'open'], offer: ['open', 'fist'],
    hold: ['open', 'rest'], claw: ['claw', 'fist'], punch: ['fist', 'fist'], cross: ['fist', 'fist'], hips: ['fist', 'fist'], fists: ['fist', 'fist'], temple: ['point', 'fist'], chin: ['fist', 'fist'], cheeks: ['open', 'open'], guard: ['fist', 'fist'] };
  const POSE_EX = { idle: 'neutral', wave: 'happy', point: 'neutral', cross: 'smug', hips: 'smile', cheer: 'happy', fists: 'fierce', punch: 'fierce', present: 'smile', offer: 'smile', reach: 'scared', hold: 'smile', claw: 'evil', temple: 'think', chin: 'think', sad: 'sad', cheeks: 'shock', guard: 'scared' };
  const EXMAP = { laugh: 'happy', excited: 'happy', love: 'happy', eat: 'happy', munch: 'happy', closed: 'smile', confident: 'smug', angry: 'fierce', furious: 'fierce', shout: 'fierce', determined: 'fierce', snarl: 'fierce', grit: 'fierce', battlecry: 'fierce',
    serious: 'neutral', dots: 'neutral', surprised: 'shock', worry: 'scared', yell: 'scared', hurt: 'scared', strain: 'fierce', cry: 'sad', tired: 'sad', sick: 'sad', confused: 'think', awkward: 'scared', embarrassed: 'smile' };

  // ---------------- the shared rig: pose blend, beats, expression, breathing, sway, walk ----------------
  function rig(o, C) {
    const t = o.t || 0, LT = o.__lt ?? t, ph = o.ph || 0, PT = poseTable(C);
    const nA = PT[o.arms] ? o.arms : 'idle', nB = o.arms2 ? (PT[o.arms2] ? o.arms2 : 'idle') : null, k = nB && o.mix != null ? eio(cl(o.mix)) : 0, pa = PT[nA], pb = nB ? PT[nB] : pa, name = k > .5 ? nB : nA;
    const wOf = n => (nA === n ? 1 - k : 0) + (nB === n ? k : 0);
    const Q = [0, 1].map(j => [lerp(pa[j][0], pb[j][0], k) + .05 * Math.sin(t * .9 + ph + j * 2.1) + .02 * Math.sin(t * 2.3 + j), lerp(pa[j][1], pb[j][1], k) + .07 * Math.sin(t * 1.3 + ph + j * 1.3) + .025 * Math.sin(t * 3.1 + j * 2)]);
    let beat = 0; (o.beats || []).forEach(b => { const d = LT - b; if (d > -.12 && d < .65) beat = Math.max(beat, d < .1 ? Math.sin((d + .12) / .22 * PI / 2) : Math.exp(-(d - .1) * 6.5)); });
    const big = wOf('idle') + wOf('sad') + wOf('hips') + wOf('cross') > .5 ? .55 : 1;
    Q[0][0] += .16 * beat * big; Q[0][1] -= .5 * beat * big; Q[1][1] -= .14 * beat;
    Q[0][1] += Math.sin(t * 9) * .4 * wOf('wave'); Q[0][0] += Math.sin(t * 7) * .1 * wOf('cheer');
    const wk = o.walk ? t * (o.walkRate || 8) : null;
    if (wk != null) { const calm = wOf('idle') + wOf('sad'); Q[0][0] += .22 * Math.sin(wk) * calm; Q[1][0] -= .22 * Math.sin(wk) * calm; }
    let ex = o.expr && o.expr !== 'auto' ? o.expr : null, exAge = 9;
    if (!ex && o.exprs && o.exprs.length) { let i = 0; while (i < o.exprs.length - 1 && LT >= o.exprs[i + 1][0]) i++; ex = o.exprs[i][1]; exAge = i ? LT - o.exprs[i][0] : 9; }
    if (!ex) ex = POSE_EX[name] || 'neutral'; ex = EXD[ex] ? ex : (EXMAP[ex] || 'neutral');
    const bp = (t * .27 + (C.blink || 0) + ph * .13) % 1, blink = bp < .04 ? 1 - Math.abs(bp / .04 - .5) * 2 : 0;
    const breath = Math.sin(t * 1.9 + ph);
    let bob = wk != null ? -Math.abs(Math.cos(wk)) * 14 : breath * 3; bob += 13 * beat;
    if ((ex === 'shock' || ex === 'scared') && exAge < .8) bob -= 26 * Math.sin(Math.min(1, exAge * 4) * PI);
    if (ex === 'happy') bob -= Math.abs(Math.sin(t * 8)) * 5;
    const sway = wk != null ? Math.sin(wk) * 5 : 7 * Math.sin(t * .55 + ph) + 3 * Math.sin(t * 1.35 + ph * 2);
    const lean = (o.lean || 0) * .6 + .012 * beat + (ex === 'sad' ? .025 : 0) + (ex === 'shock' && exAge < .8 ? -.05 * Math.exp(-exAge * 3) : 0);
    const nod = .1 * beat + (ex === 'sad' ? .07 : ex === 'think' ? -.04 : 0) + .015 * Math.sin(t * .8 + ph);
    const tilt = (o.tilt || 0) + (ex === 'think' ? .07 : 0) + (ex === 'smug' ? -.04 : 0);
    const ht = j => { const a = HT[nA] || HT.idle, b = nB ? HT[nB] || HT.idle : a; return (k > .5 ? b : a)[j]; };
    return { t, LT, ph, Q, name, beat, ex, exAge, blink, breath, bob, sway, lean, nod, tilt, wk, ht, fl: o.flip ? -1 : 1, shx: o.shake ? Math.sin(t * 50) * 8 * o.shake : 0,
      lift: i => wk != null ? Math.max(0, Math.sin(wk + i * PI)) * (C.lift || 40) : 0, swing: i => wk != null ? Math.cos(wk + i * PI) * 6 : 0 }; }
  function begin(g, o, R) { g.save(); g.translate(o.x + R.shx, o.y); g.scale(R.fl * (o.s || 1), o.s || 1); g.lineJoin = 'round'; g.lineCap = 'round'; }
  function upperT(g, R, hipY) { g.translate(R.sway * .35, R.bob); g.translate(0, hipY); g.rotate(R.lean + R.sway * .0008); g.translate(0, -hipY); }
  function headT(g, R, px, py, fn) { g.save(); g.translate(px, py + R.nod * 110); g.rotate(R.tilt); g.translate(-px, -py); fn(); g.restore(); }
  function armGeo(C, R, i) { const sd = i ? 1 : -1, a = R.Q[i][0], b = R.Q[i][1], S = [sd * C.sh[0], C.sh[1] + R.breath * 2], E = [S[0] + sd * Math.sin(a) * C.L1, S[1] + Math.cos(a) * C.L1], H = [E[0] + sd * Math.sin(a + b) * C.L2, E[1] + Math.cos(a + b) * C.L2];
    return { S, E, H, sd, ang: Math.atan2(Math.cos(a + b), sd * Math.sin(a + b)), ang1: Math.atan2(Math.cos(a), sd * Math.sin(a)), type: R.ht(i) }; }

  // ---------------- hands: rest (mitten), open, fist, point, claw; boxing gloves; robot fingers ----------------
  function hand(g, A, r, col, opt = {}) {
    const type = opt.boxing ? 'fist' : A.type, n = opt.fingers || 4, fw = r * (opt.fw || .34), dk = shade(col, .78);
    g.save(); g.translate(A.H[0], A.H[1]); g.rotate(A.ang); g.scale(1, A.sd); g.lineCap = 'round'; g.lineJoin = 'round';
    const poly = s => { g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let k = 1; k < s.length; k++) g.lineTo(s[k][0], s[k][1]); };
    if (type === 'fist' || type === 'point') {
      const segs = []; if (type === 'point') segs.push([[r * .5, -r * .3], [r * 1.65, -r * .34]]);
      segs.forEach(s => { poly(s); g.strokeStyle = K; g.lineWidth = fw + LW * 2; g.stroke(); });
      ell(g, r * .42, 0, r * .86, r * .74); ink(g, col); ell(g, r * .58, r * .12, r * .5, r * .4); g.fillStyle = 'rgba(30,10,30,.13)'; g.fill();
      segs.forEach(s => { poly(s); g.strokeStyle = col; g.lineWidth = fw; g.stroke(); });
      g.strokeStyle = 'rgba(23,17,28,.75)'; g.lineWidth = 3.5; for (let k = 0; k < 3; k++) { if (type === 'point' && k === 0) continue; g.beginPath(); g.moveTo(r * .95, -r * .42 + k * r * .32); g.quadraticCurveTo(r * 1.18, -r * .3 + k * r * .32, r * .98, -r * .14 + k * r * .32); g.stroke(); }
      ell(g, r * .35, r * .55, r * .48, r * .24, -.35); ink(g, col, 5);
      if (opt.boxing) { g.beginPath(); g.rect(-r * .55, -r * .62, r * .42, r * 1.24); ink(g, opt.cuff || dk, 5); }
    } else {
      const spread = type === 'rest' ? .1 : type === 'claw' ? .55 : .34, len = type === 'rest' ? .78 : 1.0, segs = [];
      for (let j = 0; j < n; j++) { const u = n > 1 ? j / (n - 1) - .5 : 0, a = u * 2 * spread - .06, b0 = [r * .5, u * r * .95], tip = [b0[0] + Math.cos(a) * r * len, b0[1] + Math.sin(a) * r * len];
        if (type === 'claw') segs.push([b0, at(b0, tip, .6), [tip[0] + r * .05, tip[1] + r * .32]]); else segs.push([b0, tip]); }
      const th = type === 'rest' ? [[r * .2, r * .35], [r * .75, r * .62]] : [[r * .15, r * .4], [r * .55, r * 1.0]];
      [...segs, th].forEach(s => { poly(s); g.strokeStyle = K; g.lineWidth = fw + LW * 2; g.stroke(); });
      ell(g, r * .3, 0, r * .66, r * .62); ink(g, col);
      [...segs, th].forEach(s => { poly(s); g.strokeStyle = col; g.lineWidth = fw; g.stroke(); });
      if (opt.seg) { g.strokeStyle = dk; g.lineWidth = 3; segs.forEach(s => { [.45, .75].forEach(u => { const q = at(s[0], s[s.length - 1], u); g.beginPath(); g.moveTo(q[0] - 2, q[1] - fw * .45); g.lineTo(q[0] + 2, q[1] + fw * .45); g.stroke(); }); }); }
      ell(g, r * .3, -r * .05, r * .3, r * .26); g.fillStyle = 'rgba(30,10,30,.1)'; g.fill();
    }
    g.restore(); }

  // ---------------- faces ----------------
  const EXD = { neutral: { eye: 'open', lid: 1, brow: [0, 0], mouth: 'line' }, smile: { eye: 'open', lid: .82, brow: [.2, .1], mouth: 'smile' }, happy: { eye: 'arc', brow: [.35, .15], mouth: 'grin', fx: ['blush'] },
    evil: { eye: 'open', lid: .62, slant: .45, brow: [-.9, .35], mouth: 'evil', fx: ['shadow'] }, smug: { eye: 'open', lid: .52, brow: [-.1, .35], asym: .3, mouth: 'smirk' },
    think: { eye: 'open', lid: .85, brow: [.5, -.1], asym: .45, mouth: 'pout', look: [.55, -.6] }, fierce: { eye: 'open', lid: .78, slant: .35, brow: [-.95, .2], mouth: 'shout' },
    scared: { eye: 'fear', lid: 1, brow: [.95, -.35], mouth: 'wavy', fx: ['sweat'] }, shock: { eye: 'wide', lid: 1, brow: [.9, .6], mouth: 'o', fx: ['lines'] },
    sad: { eye: 'open', lid: .7, droop: .35, brow: [.8, -.4], mouth: 'frown' } };
  function eye(g, R, X, x, y, ew, eh, s, F) {
    const lid = Math.min(X.lid ?? 1, F.lidMax ?? 1, 1 - R.blink), type = X.eye, lw = Math.max(5, ew * (F.lashW || .3)); g.lineCap = 'round'; g.strokeStyle = F.lashC || K;
    if (type === 'arc') { g.beginPath(); g.moveTo(x - ew, y + eh * .25); g.quadraticCurveTo(x, y - eh * 1.0, x + ew, y + eh * .25); g.lineWidth = lw; g.strokeStyle = F.arcC || F.lashC || K; g.stroke(); return; }
    if (lid < .16) { g.beginPath(); g.moveTo(x - ew, y + eh * .1); g.quadraticCurveTo(x, y + eh * .5, x + ew, y + eh * .1); g.lineWidth = lw; g.strokeStyle = F.arcC || F.lashC || K; g.stroke(); return; }
    const wide = type === 'wide' || type === 'fear', sx = wide ? 1.08 : 1, sy = wide ? 1.12 : 1, E = () => ell(g, x, y, ew * sx, eh * sy);
    E(); g.fillStyle = F.white || '#fff'; g.fill(); g.save(); E(); g.clip();
    const look = X.look || [0, 0], ir = wide ? .46 : (F.ir || .72), ix = x + look[0] * ew * .4 + (type === 'fear' ? Math.sin(R.t * 37) * 1.5 : 0), iy = y + look[1] * eh * .35 + eh * .1;
    ell(g, ix, iy, ew * ir, eh * ir); g.fillStyle = F.iris; g.fill(); if (!F.flatIris) { ell(g, ix, iy - eh * ir * .5, ew * ir * 1.05, eh * ir * .6); g.fillStyle = shade(F.iris, .62); g.fill(); }
    ell(g, ix, iy, ew * ir * .42, eh * ir * .45); g.fillStyle = K; g.fill();
    circ(g, ix - ew * ir * .35, iy - eh * ir * .4, ew * .24); g.fillStyle = '#fff'; g.fill(); circ(g, ix + ew * ir * .35, iy + eh * ir * .38, ew * .1); g.fill();
    const sl = (X.slant || 0) - (X.droop || 0), ly = y - eh * sy + (1 - lid) * 2 * eh * sy, d = sl * eh, yl = ly + s * d, yr = ly - s * d;
    if (lid < .99 || sl) { g.beginPath(); g.moveTo(x - ew * 1.3, y - eh * 2); g.lineTo(x + ew * 1.3, y - eh * 2); g.lineTo(x + ew * 1.3, yr); g.lineTo(x - ew * 1.3, yl); g.closePath(); g.fillStyle = F.skin; g.fill(); }
    g.restore(); E(); g.lineWidth = 3; g.strokeStyle = F.lashC || K; g.stroke();
    g.lineWidth = lw; g.beginPath(); if (lid < .99 || sl) { const k0 = .08; g.moveTo(x - ew * .96 * sx, lerp(yl, yr, k0)); g.lineTo(x + ew * .96 * sx, lerp(yl, yr, 1 - k0)); } else g.ellipse(x, y, ew * sx, eh * sy, 0, PI * 1.06, PI * 1.94); g.stroke();
    if (F.lash && lid > .6) { g.beginPath(); g.moveTo(x + s * ew * .92, y - eh * .45); g.lineTo(x + s * ew * 1.32, y - eh * .8); g.lineWidth = lw * .7; g.stroke(); } }
  function mouth(g, kind, x, y, w, F) {
    g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = F.mouthLine || K; g.lineWidth = Math.max(4.5, w * .16); const dark = F.mouthC || '#6e1a2a', tongue = '#f07a8a';
    if (kind === 'line') { g.beginPath(); g.moveTo(-w * .42, 0); g.quadraticCurveTo(0, w * .12, w * .42, 0); g.stroke(); }
    else if (kind === 'smile') { g.beginPath(); g.moveTo(-w * .6, -w * .1); g.quadraticCurveTo(0, w * .5, w * .6, -w * .1); g.stroke(); }
    else if (kind === 'frown') { g.beginPath(); g.moveTo(-w * .5, w * .22); g.quadraticCurveTo(0, -w * .25, w * .5, w * .22); g.stroke(); }
    else if (kind === 'smirk') { g.beginPath(); g.moveTo(-w * .55, w * .05); g.quadraticCurveTo(w * .15, w * .25, w * .62, -w * .28); g.stroke(); }
    else if (kind === 'pout') { g.beginPath(); g.moveTo(w * .05, w * .05); g.quadraticCurveTo(w * .3, -w * .15, w * .58, w * .08); g.stroke(); }
    else if (kind === 'wavy') { g.beginPath(); g.moveTo(-w * .6, 0); for (let k = 0; k < 4; k++) g.quadraticCurveTo(-w * .6 + (k + .5) * w * .3, (k % 2 ? 1 : -1) * w * .16, -w * .6 + (k + 1) * w * .3, 0); g.stroke(); }
    else if (kind === 'o') { ell(g, 0, w * .25, w * .34, w * .46); g.fillStyle = dark; g.fill(); g.stroke(); }
    else if (kind === 'grin') { g.beginPath(); g.moveTo(-w * .75, -w * .12); g.quadraticCurveTo(0, -w * .02, w * .75, -w * .12); g.quadraticCurveTo(w * .6, w * .95, 0, w * .95); g.quadraticCurveTo(-w * .6, w * .95, -w * .75, -w * .12); g.closePath(); g.fillStyle = dark; g.fill(); g.save(); g.clip(); ell(g, 0, w * .9, w * .5, w * .35); g.fillStyle = tongue; g.fill(); g.restore(); g.stroke(); }
    else if (kind === 'evil') { w *= 1.35; g.lineWidth = Math.max(4, w * .12); g.beginPath(); g.moveTo(-w, -w * .38); g.quadraticCurveTo(0, w * .12, w, -w * .38); g.quadraticCurveTo(w * .55, w * .85, 0, w * .85); g.quadraticCurveTo(-w * .55, w * .85, -w, -w * .38); g.closePath(); g.fillStyle = dark; g.fill();
      g.save(); g.clip(); g.beginPath(); g.moveTo(-w, -w * .5); g.quadraticCurveTo(0, w * .02, w, -w * .5); g.lineTo(w, -w * .1); g.quadraticCurveTo(0, w * .42, -w, -w * .1); g.closePath(); g.fillStyle = '#fff'; g.fill();
      g.strokeStyle = 'rgba(23,17,28,.6)'; g.lineWidth = 2; [-.45, 0, .45].forEach(u => { g.beginPath(); g.moveTo(u * w, -w * .3); g.lineTo(u * w, w * .3); g.stroke(); }); g.restore(); g.stroke(); }
    else if (kind === 'shout') { w *= 1.5; g.lineWidth = Math.max(4, w * .12); g.beginPath(); g.moveTo(-w * .7, -w * .15); g.lineTo(w * .7, -w * .15); g.quadraticCurveTo(w * .55, w * 1.0, 0, w * 1.0); g.quadraticCurveTo(-w * .55, w * 1.0, -w * .7, -w * .15); g.closePath(); g.fillStyle = dark; g.fill();
      g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-w, -w * .3, w * 2, w * .34); ell(g, 0, w * .95, w * .42, w * .3); g.fillStyle = tongue; g.fill(); g.restore(); g.stroke(); }
    g.restore(); }
  // an anime face: eyes, brows, mouth and the little effects. F holds this character's eye shape and colours.
  function face(g, R, cx, cy, r, F) {
    const X = EXD[R.ex] || EXD.neutral, ey = cy + (F.eyeY ?? 0) * r, gap = (F.gap || .42) * r, ew = (F.ew || .2) * r, eh = (F.eh || .25) * r, only = F.parts === 'brow';
    if (!only) {
    if ((X.fx || []).includes('blush') || F.blush) [-1, 1].forEach(s => { ell(g, cx + s * r * (F.blushX || .56), cy + r * (F.blushY || .3), r * .17, r * .09); g.fillStyle = 'rgba(240,100,130,.38)'; g.fill(); });
    if ((X.fx || []).includes('shadow') && F.clip) { g.save(); F.clip(); g.clip(); const gr = g.createLinearGradient(0, cy - r, 0, cy + r * .1); gr.addColorStop(0, 'rgba(60,20,80,.55)'); gr.addColorStop(1, 'rgba(60,20,80,0)'); g.fillStyle = gr; g.fillRect(cx - r * 1.5, cy - r * 1.5, r * 3, r * 1.7); g.restore(); }
    [-1, 1].forEach(s => eye(g, R, X, cx + s * gap, ey, ew, eh, s, F)); }
    if (F.brow !== false && F.parts !== 'nobrow') { const bw = Math.max(5, r * (F.browW || .07)); [-1, 1].forEach(s => { const x = cx + s * gap, asym = (X.asym || 0) * (s > 0 ? 1 : -.3), bi = (X.brow[0] + asym) * r * .14, bo = (X.brow[1] + asym) * r * .14, by = ey - eh - r * (F.browY || .14);
      g.beginPath(); g.moveTo(x - s * ew * .85, by - bi); g.quadraticCurveTo(x + s * ew * .1, by - (bi + bo) / 2 - r * .05, x + s * ew * 1.1, by - bo); g.lineWidth = bw; g.strokeStyle = F.browC || K; g.lineCap = 'round'; g.stroke(); }); }
    if (only) return;
    if (F.nose) { g.beginPath(); g.moveTo(cx + r * .02, cy + r * .22); g.lineTo(cx - r * .04, cy + r * .27); g.lineWidth = 3.5; g.strokeStyle = 'rgba(120,60,50,.6)'; g.stroke(); }
    if (F.mouth !== false) mouth(g, X.mouth, cx + (F.mx || 0) * r, cy + (F.my ?? .45) * r, r * (F.mw || .2), F);
    if ((X.fx || []).includes('sweat')) { const sx = cx + r * .92, sy = cy - r * .35 + Math.sin(R.t * 3) * 3; g.beginPath(); g.moveTo(sx, sy - r * .22); g.quadraticCurveTo(sx + r * .14, sy + r * .02, sx, sy + r * .1); g.quadraticCurveTo(sx - r * .14, sy + r * .02, sx, sy - r * .22); ink(g, '#9fdcff', 4); }
    if ((X.fx || []).includes('lines')) { g.strokeStyle = K; g.lineWidth = 6; g.lineCap = 'round'; [[-1.15, -.95, -1.4, -1.25], [-.6, -1.25, -.72, -1.6], [1.15, -.95, 1.4, -1.25], [.6, -1.25, .72, -1.6]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(cx + a * r, cy + b * r); g.lineTo(cx + c * r, cy + d * r); g.stroke(); }); } }
  // glowing visor eyes for the masked/robot satellites
  function ledEyes(g, R, cx, cy, gap, w, h) {
    const ex = R.ex, col = ex === 'evil' || ex === 'fierce' ? '#ff4d4d' : ex === 'scared' || ex === 'shock' ? '#ffe46a' : ex === 'happy' || ex === 'smile' ? '#7dffb6' : ex === 'sad' ? '#7aa2ff' : '#6ef2ff', bl = 1 - R.blink * .9;
    g.save(); g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    const look = ex === 'think' ? [w * .25, -h * .25] : [0, 0];
    [-1, 1].forEach(s => { g.save(); g.translate(cx + s * gap + look[0], cy + look[1]);
      if (ex === 'happy') { g.lineWidth = h * .45; g.beginPath(); g.moveTo(-w * .5, h * .3); g.quadraticCurveTo(0, -h * .95, w * .5, h * .3); g.stroke(); }
      else if (ex === 'smile') { g.scale(1, bl); g.beginPath(); g.ellipse(0, h * .2, w * .5, h * .7, 0, PI, 0); g.closePath(); g.fill(); }
      else if (ex === 'evil' || ex === 'fierce' || ex === 'sad') { const d = h * (ex === 'evil' ? .6 : ex === 'fierce' ? .45 : -.45); g.scale(1, bl); g.beginPath(); g.moveTo(s * w * .55, -h * .5 - d * .3); g.lineTo(-s * w * .55, -h * .5 + d); g.lineTo(-s * w * .5, h * .5); g.lineTo(s * w * .5, h * .5); g.closePath(); g.fill(); }
      else if (ex === 'smug') { g.beginPath(); g.roundRect(-w * .5, -h * .05, w, h * .55 * bl, h * .2); g.fill(); }
      else if (ex === 'think') { g.scale(1, bl); g.beginPath(); g.roundRect(-w * .5 * (s > 0 ? 1 : .7), -h * .5 * (s > 0 ? 1 : .55), w * (s > 0 ? 1 : .7), h * (s > 0 ? 1 : .55), h * .3); g.fill(); }
      else if (ex === 'scared') { circ(g, Math.sin(R.t * 40 + s) * 1.5, 0, h * .32); g.fill(); }
      else if (ex === 'shock') { circ(g, 0, 0, h * .6); g.lineWidth = h * .25; g.stroke(); circ(g, 0, 0, h * .14); g.fill(); }
      else { g.scale(1, bl); g.beginPath(); g.roundRect(-w * .5, -h * .5, w, h, h * .45); g.fill(); }
      g.restore(); });
    g.restore(); }
  const wob = (t, f, a, p = 0) => Math.sin(t * f + p) * a;

  // =====================================================================================
  // No.1 SHAKA "Good": tall, slim, long navy hooded coat with the yellow lightning trim, VEGA PUNK 01 on the hem, CAUTION down a sleeve,
  // round glass dome helmet with a visor, an "01" plate and an antenna, black boots
  // =====================================================================================
  const C_SHAKA = { hr: 30, sh: [116, -705], L1: 190, L2: 178, fy: -852, fr: 80, chestY: -615, chestW: 96, waistY: -485, waistW: 108, lift: 34, blink: .1 };
  window.drawShaka = (g, o) => {
    const C = C_SHAKA, R = rig(o, C), t = R.t, NAVY = '#223477', YEL = '#f4c51c', BOOT = '#1c2132', BLUE = '#4a8ee0';
    begin(g, o, R); ground(g, 150);
    // legs and boots under the coat
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), x = sd * 50 + R.swing(i) * .5, top = -330 + R.bob * .5;
      g.beginPath(); g.rect(x - 25, top, 50, 90); ink(g, '#1a1e30');
      blob(g, () => P(g, [[x - 30, -262 - lf], [x + 30, -262 - lf], [x + 31, -70 - lf], [x + 40, -38 - lf], [x + 40, -2 - lf], [x - 40, -2 - lf], [x - 40, -38 - lf], [x - 31, -70 - lf]], .25), BOOT);
      g.beginPath(); g.rect(x - 40, -16 - lf, 80, 14); g.fillStyle = '#0c0f18'; g.fill();
      g.strokeStyle = 'rgba(110,160,255,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 17, -245 - lf); g.lineTo(x - 18, -70 - lf); g.stroke(); g.strokeStyle = 'rgba(110,160,255,.3)'; g.beginPath(); g.moveTo(x - 30, -30 - lf); g.lineTo(x - 5, -24 - lf); g.stroke(); });
    g.save(); upperT(g, R, -450);
    // hood behind the dome
    blob(g, () => { g.beginPath(); g.moveTo(-104, -745); g.bezierCurveTo(-130, -850, -84, -918, 0, -918); g.bezierCurveTo(84, -918, 130, -850, 104, -745); g.closePath(); }, '#1b2a66', 12);
    // the coat
    const hem = -258, sw = wob(t, 1.3, 4, R.ph) + (R.wk != null ? Math.sin(R.wk) * 9 : 0) + R.beat * 4;
    const coat = () => P(g, [[-80, -752], [80, -752], [118, -728], [122, -640], [110, -520], [126 + sw * .3, -390], [142 + sw, hem], [-142 + sw, hem], [-126 + sw * .3, -390], [-110, -520], [-122, -640], [-118, -728]], .16);
    blob(g, coat, NAVY, 16);
    g.save(); coat(); g.clip();
    g.strokeStyle = BLUE; g.lineWidth = 9; g.beginPath(); g.moveTo(-130, -540); g.lineTo(-30, -400); g.stroke();
    const zz = [[28, -738], [32, -650], [58, -618], [54, -520], [76, -488], [72, -396], [94, -362], [96 + sw * .8, hem + 10]];
    const zpath = (dx) => { g.beginPath(); zz.forEach((p, k) => k ? g.lineTo(p[0] + dx, p[1]) : g.moveTo(p[0] + dx, p[1])); };
    g.lineJoin = 'miter'; zpath(0); g.strokeStyle = K; g.lineWidth = 26; g.stroke(); zpath(0); g.strokeStyle = YEL; g.lineWidth = 13; g.stroke(); zpath(-3); g.strokeStyle = '#ffe27a'; g.lineWidth = 3; g.stroke(); g.lineJoin = 'round';
    g.strokeStyle = 'rgba(10,14,40,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(4, -745); g.lineTo(8 + sw * .3, hem); g.stroke(); g.strokeStyle = YEL; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -740); g.lineTo(-3 + sw * .3, hem); g.stroke();
    txt(g, R, 'VEGA', -42 + sw * .5, -340, 30, '#f2f2f6', { sx: .82 }); txt(g, R, 'PUNK', 42 + sw * .5, -340, 30, '#f2f2f6', { sx: .82 }); txt(g, R, '01', -44 + sw * .7, -298, 38, '#f2f2f6', { sx: .8 });
    g.restore();
    // collar
    blob(g, () => P(g, [[-74, -790], [74, -790], [84, -742], [0, -722], [-84, -742]], .3), '#1b2a66', 8); g.strokeStyle = YEL; g.lineWidth = 4; g.beginPath(); g.moveTo(14, -786); g.lineTo(20, -730); g.stroke();
    // the dome head
    headT(g, R, 0, -775, () => {
      const hx = 0, hy = -852, r = 80;
      circ(g, hx, hy, r); g.fillStyle = 'rgba(160,210,240,.5)'; g.fill();
      blob(g, () => ell(g, hx, hy + 10, 56, 60), '#2a3048', 8);
      g.beginPath(); g.roundRect(hx - 50, hy - 14, 100, 36, 17); ink(g, '#070a14', 5); ledEyes(g, R, hx, hy + 4, 22, 26, 15);
      g.beginPath(); g.moveTo(hx - 30, hy + 44); g.lineTo(hx + 30, hy + 44); g.strokeStyle = 'rgba(120,140,190,.5)'; g.lineWidth = 4; g.stroke();
      ell(g, hx, hy + r - 8, 60, 14); ink(g, '#8b94aa', 6);
      circ(g, hx, hy, r); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 8; g.beginPath(); g.arc(hx, hy, r - 15, PI * 1.12, PI * 1.42); g.stroke(); circ(g, hx - r * .2, hy - r * .78, 5); g.fillStyle = '#fff'; g.fill();
      g.beginPath(); g.roundRect(hx - r - 8, hy - 22, 42, 34, 6); ink(g, '#1c2236', 5); txt(g, R, '01', hx - r + 13, hy - 4, 24, '#f4f4f8', { sx: .85 });
      // antenna with a spring wobble, rising from a small gear module on the right of the dome
      const tw = wob(t, 3.1, 5, R.ph) + R.beat * 6, ax = hx + r + 2, ay = hy - 10;
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + 6, (ay - 992) / 2 - 40, ax + 8 + tw, -992); g.strokeStyle = K; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#8890a6'; g.lineWidth = 4; g.stroke();
      circ(g, ax + 8 + tw, -992, 8); ink(g, '#9fe8ff', 5);
      circ(g, ax - 2, hy + 6, 20); ink(g, '#9aa2b4', 6); g.save(); g.translate(ax - 2, hy + 6); g.rotate(t * .9); g.strokeStyle = '#4a5268'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); } g.restore(); circ(g, ax - 2, hy + 6, 6); ink(g, '#c8ced8', 3);
    });
    // sleeves: arm 1 carries the CAUTION text and a round badge
    [1, 0].forEach(i => { const A = armGeo(C, R, i), W = at(A.E, A.H, .86);
      limb(g, [A.S, A.E, W], 62, '#2b3f8c');
      if (i === 1) { const m = at(A.S, A.E, .62); let rot = Math.atan2(A.E[1] - A.S[1], A.E[0] - A.S[0]); if (Math.cos(rot) < 0) rot += PI; txt(g, R, 'CAUTION', m[0], m[1], 22, '#f2f2f6', { rot, sx: .85 });
        const b = at(A.E, A.H, .4); circ(g, b[0], b[1], 15); ink(g, YEL, 5); circ(g, b[0], b[1], 6); g.fillStyle = K; g.fill(); }
      else { g.strokeStyle = BLUE; g.lineWidth = 6; const a1 = at(A.S, A.E, .55), a2 = at(A.E, A.H, .2); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.stroke(); }
      limb(g, [at(A.E, A.H, .8), W], 66, '#18245a', false); g.strokeStyle = YEL; g.lineWidth = 4; const c1 = at(A.E, A.H, .78); g.beginPath(); g.arc(c1[0], c1[1], 2, 0, TAU); g.stroke();
      hand(g, A, 30, '#232838'); });
    g.restore(); g.restore(); };

  // =====================================================================================
  // No.2 LILITH "Evil": short messy orange hair, headset with an antenna, puffy purple bomber with big sleeves,
  // pink bodysuit, tall purple boots, a red goggled helmet tucked under one arm
  // =====================================================================================
  const C_LIL = { hr: 30, sh: [128, -768], L1: 160, L2: 150, fy: -880, fr: 72, chestY: -700, chestW: 80, waistY: -598, waistW: 76, lift: 40, blink: .4 };
  window.drawLilith = (g, o) => {
    const C = C_LIL, R = rig(o, C), t = R.t, PUR = '#7c44cc', PURD = '#5a2aa0', PINK = '#f6c4d8', HAIR = '#f39a2c', SKIN = '#f8dcc8', BOOTC = '#6b3cc2';
    begin(g, o, R); ground(g, 130);
    // legs: pink bodysuit, then tall purple boots
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), hip = [sd * 42 + R.sway * .3, -528 + R.bob], kn = [sd * 46, -300 - lf * .6], an = [sd * 48 + R.swing(i), -50 - lf];
      limb(g, [hip, kn, an], 56, PINK);
      const x = an[0], top = kn[1] - 30;
      blob(g, () => P(g, [[kn[0] - 37, top], [kn[0] + 37, top], [x + 32, -70 - lf], [x + 40, -36 - lf], [x + 40, -2 - lf], [x - 40, -2 - lf], [x - 40, -36 - lf], [x - 32, -70 - lf]], .22), BOOTC);
      g.beginPath(); g.roundRect(kn[0] - 39, top - 6, 78, 22, 9); ink(g, '#b8a2ee', 5); g.beginPath(); g.rect(x - 40, -14 - lf, 80, 12); g.fillStyle = '#3a1e70'; g.fill();
      shine(g, kn[0] - 14, top + 120, 7, 70, .03, .4); });
    g.save(); upperT(g, R, -540);
    // bodysuit torso
    blob(g, () => P(g, [[-62, -790], [62, -790], [60, -700], [54, -610], [84, -540], [60, -500], [0, -485], [-60, -500], [-84, -540], [-54, -610], [-60, -700]], .25), PINK, 12);
    txt(g, R, 'PU', -16, -688, 26, '#e89ab8', { sx: .9 }); txt(g, R, '02', 14, -660, 30, '#e89ab8', { sx: .9 });
    // puffy cropped jacket panels with quilting
    const br = R.breath * 2;
    [-1, 1].forEach(sd => { const pan = () => P(g, [[sd * 46, -800], [sd * 150, -790 - br], [sd * 158, -700], [sd * 128, -612], [sd * 50, -612], [sd * 40, -700]], .3);
      blob(g, pan, PUR, 14); g.save(); pan(); g.clip(); g.strokeStyle = shade(PUR, .72); g.lineWidth = 4; [-740, -680].forEach(y => { g.beginPath(); g.moveTo(sd * 40, y); g.quadraticCurveTo(sd * 100, y + 12, sd * 165, y - 4); g.stroke(); }); g.restore();
      g.beginPath(); g.roundRect(sd > 0 ? 48 : -130, -626, 82, 24, 10); ink(g, PURD, 5); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { const x = (sd > 0 ? 56 : -122) + k * 13; g.beginPath(); g.moveTo(x, -622); g.lineTo(x, -606); g.stroke(); }
      g.strokeStyle = '#c8c8d0'; g.lineWidth = 4; g.beginPath(); g.moveTo(sd * 46, -790); g.lineTo(sd * 52, -628); g.stroke(); });
    // big puffy collar roll
    blob(g, () => { g.beginPath(); g.ellipse(0, -790, 112, 36, 0, PI * .98, PI * 2.02); g.lineTo(80, -772); g.quadraticCurveTo(0, -742, -80, -772); g.closePath(); }, PUR, 10);
    // head
    headT(g, R, 0, -800, () => {
      const hx = 0, hy = -878, r = 70, hw = wob(t, 2.1, 3, R.ph);
      // back hair: a messy, spiky mop
      const sp = k => wob(t, 2.3, 3, k);
      blob(g, () => P(g, [[-78, -835], [-100, -858 + sp(1)], [-90, -900], [-110, -926 + sp(2)], [-80, -944], [-86, -980 + sp(3)], [-46, -968], [-30, -998 + sp(4)], [0, -976], [30, -994 + sp(5)], [50, -966], [90, -974 + sp(6)], [80, -942], [108, -920 + sp(7)], [88, -890], [102, -856 + sp(8)], [80, -834]], .28), HAIR, 12);
      ell(g, hx, hy + 6, r * .9, r); g.fillStyle = SKIN; g.fill(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      ell(g, hx, hy + 6, r * .9, r); g.save(); g.clip(); g.fillStyle = 'rgba(200,110,90,.15)'; g.fillRect(hx + r * .45, hy - r, r, r * 2.2); g.restore();
      const LF = { iris: '#5c4c88', skin: SKIN, lash: true, gap: .38, ew: .19, eh: .24, my: .5, mw: .22, browC: '#b85e12', browY: .12, clip: () => ell(g, hx, hy + 6, r * .9, r) };
      face(g, R, hx, hy + 8, r, Object.assign({ parts: 'nobrow' }, LF));
      // side-swept bangs, one long strand falling over the eye
      blob(g, () => P(g, [[84, -880], [92, -936], [40, -970], [-20, -972], [-72, -952], [-90, -905], [-86, -846 + sp(9)], [-66, -838 + sp(10)], [-52, -874], [-36, -848 + sp(11)], [-18, -892], [0, -902], [14, -914], [30, -902], [48, -918], [64, -898], [76, -910], [84, -880]], .22), HAIR, 10);
      g.strokeStyle = shade(HAIR, .76); g.lineWidth = 4; [[-50, -955, -60, -870], [-10, -960, -30, -880], [40, -955, 30, -912]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 - 10, (b + d) / 2, c, d); g.stroke(); });
      face(g, R, hx, hy + 8, r, Object.assign({ parts: 'brow' }, LF));
      // headset: band, cups, mic and the antenna
      g.beginPath(); g.arc(hx, hy - 4, 86, PI * 1.1, PI * 1.9); g.strokeStyle = K; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#3a3440'; g.lineWidth = 6; g.stroke();
      [-1, 1].forEach(sd => { ell(g, sd * 74, hy + 4, 17, 25); ink(g, '#2a2630', 6); ell(g, sd * 76, hy + 4, 7, 12); g.fillStyle = '#7a7488'; g.fill(); });
      g.beginPath(); g.moveTo(-74, hy + 22); g.quadraticCurveTo(-66, hy + 58, -30, hy + 58); g.strokeStyle = K; g.lineWidth = 6; g.stroke(); circ(g, -28, hy + 58, 6); ink(g, '#2a2630', 3);
      const tw = wob(t, 3.3, 4, 1) + R.beat * 5; g.beginPath(); g.moveTo(80, hy - 14); g.quadraticCurveTo(84, -940, 86 + tw, -994); g.strokeStyle = K; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#4a4458'; g.lineWidth = 3; g.stroke(); circ(g, 86 + tw, -994, 6); ink(g, '#ff5a6a', 3);
    });
    // the red helmet: held under arm 1 when it hangs, clipped at the hip when that arm is busy
    const A1 = armGeo(C, R, 1), rest = [C.sh[0] + Math.sin(.12) * C.L1 + Math.sin(-.13) * C.L2, C.sh[1] + Math.cos(.12) * C.L1 + Math.cos(-.13) * C.L2], m = cl((Math.hypot(A1.H[0] - rest[0], A1.H[1] - rest[1]) - 40) / 120);
    const hp = at([A1.H[0] - 56, A1.H[1] - 50], [106, -548], m), hr = 64;
    blob(g, () => circ(g, hp[0], hp[1], hr), '#d8302c', 12); shine(g, hp[0] - 24, hp[1] - 30, 14, 9, -.6, .5);
    g.beginPath(); g.moveTo(hp[0] - hr * .92, hp[1] + 4); g.quadraticCurveTo(hp[0], hp[1] - 14, hp[0] + hr * .92, hp[1] + 4); g.lineTo(hp[0] + hr * .8, hp[1] + 30); g.quadraticCurveTo(hp[0], hp[1] + 18, hp[0] - hr * .8, hp[1] + 30); g.closePath(); ink(g, '#24202c', 5);
    [-1, 1].forEach(s => { circ(g, hp[0] + s * 22, hp[1] - 2, 17); ink(g, '#f2b21a', 5); circ(g, hp[0] + s * 22, hp[1] - 2, 10); g.fillStyle = '#7ad0f4'; g.fill(); circ(g, hp[0] + s * 22 - 3, hp[1] - 5, 3); g.fillStyle = '#fff'; g.fill(); });
    // puffy sleeves and black gloves
    [1, 0].forEach(i => { const A = i ? A1 : armGeo(C, R, 0), W = at(A.E, A.H, .84);
      limb(g, [A.S, A.E, W], 92, PUR);
      [at(A.S, A.E, .55), A.E, at(A.E, A.H, .45)].forEach((p, k) => { g.beginPath(); const n = Math.atan2(A.H[1] - A.S[1], A.H[0] - A.S[0]) + PI / 2; g.moveTo(p[0] + Math.cos(n) * 40, p[1] + Math.sin(n) * 40); g.quadraticCurveTo(p[0] + 8, p[1] + 10, p[0] - Math.cos(n) * 40, p[1] - Math.sin(n) * 40); g.strokeStyle = shade(PUR, .7); g.lineWidth = 4; g.stroke(); });
      { const c = at(A.E, A.H, .42), an = Math.atan2(A.H[1] - A.E[1], A.H[0] - A.E[0]), pf = 1 + .03 * Math.sin(t * 1.9 + i); blob(g, () => ell(g, c[0], c[1], C.L2 * .42, 58 * pf, an), PUR, 10);
        g.strokeStyle = shade(PUR, .7); g.lineWidth = 4; g.beginPath(); g.ellipse(c[0], c[1], C.L2 * .2, 50, an, -1.1, 1.1); g.stroke(); }
      const pt = at(A.S, A.E, .3); g.beginPath(); g.roundRect(pt[0] - 16, pt[1] - 12, 32, 24, 6); ink(g, '#f2c21a', 4);
      limb(g, [at(A.E, A.H, .78), W], 74, PURD, false); hand(g, A, 30, '#2a2430'); });
    g.restore(); g.restore(); };

  // =====================================================================================
  // No.3 EDISON "Thinking": tiny and round. Green hood with two long rabbit-ear tubes tipped with lenses, a black penguin face with goggle eyes,
  // green jacket with white panels and the 03 plate, a lavender pack, small grey robot hands and little green boots
  // =====================================================================================
  const C_ED = { hr: 26, sh: [148, -318], L1: 92, L2: 86, fy: -545, fr: 118, chestY: -285, chestW: 110, waistY: -215, waistW: 150, lift: 26, blink: .7 };
  window.drawEdison = (g, o) => {
    const C = C_ED, R = rig(o, C), t = R.t, GR = '#3ea23c', GRD = '#2a7a2b', WH = '#f2f2ee', LAV = '#b9a9ea';
    begin(g, o, R); ground(g, 150);
    // lavender pack peeking out behind
    g.save(); g.translate(R.sway * .35, R.bob); g.beginPath(); g.roundRect(-206, -372, 412, 214, 60); ink(g, LAV); g.beginPath(); g.roundRect(-196, -300, 30, 100, 12); g.fillStyle = shade(LAV, .85); g.fill(); g.restore();
    // grey robot legs and green boots
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), x = sd * 64 + R.swing(i) * .5;
      limb(g, [[sd * 60, -170 + R.bob], [x, -80 - lf]], 34, '#9aa0a8'); ell(g, x, -120 - lf * .5 + R.bob * .5, 22, 12); ink(g, '#7a8088', 5);
      blob(g, () => P(g, [[x - 38, -112 - lf], [x + 38, -112 - lf], [x + 42, -46 - lf], [x + 50, -4 - lf], [x - 50, -4 - lf], [x - 42, -46 - lf]], .3), '#86cf45', 10);
      g.beginPath(); g.roundRect(x - 40, -118 - lf, 80, 20, 8); ink(g, '#5aa02a', 5); g.beginPath(); g.rect(x - 50, -14 - lf, 100, 10); g.fillStyle = '#3e7a1e'; g.fill(); shine(g, x - 18, -70 - lf, 8, 18, 0, .45); });
    g.save(); upperT(g, R, -200);
    // jacket
    const jk = () => P(g, [[-120, -392], [120, -392], [160, -320], [178, -152], [-178, -152], [-160, -320]], .2);
    blob(g, jk, GR, 14); g.save(); jk(); g.clip();
    g.beginPath(); g.moveTo(-50, -392); g.lineTo(50, -392); g.lineTo(66, -150); g.lineTo(-66, -150); g.closePath(); ink(g, WH, 5);
    g.fillStyle = GR; g.fillRect(-7, -392, 14, 245); g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -385); g.lineTo(0, -152); g.stroke();
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 122, -330); g.lineTo(sd * 140, -152); g.strokeStyle = WH; g.lineWidth = 12; g.stroke(); });
    g.fillStyle = shade(GR, .8); g.fillRect(-180, -178, 360, 28); g.restore(); jk(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
    circ(g, -96, -290, 23); ink(g, '#f4c51c', 5); txt(g, R, '想', -96, -289, 26, '#3a2a10', { font: "'WenQuanYi Zen Hei', sans-serif", w: 700 });
    // the hood head, ear tubes behind it
    headT(g, R, 0, -380, () => {
      const hx = 0, hy = -560, r = 200;
      [-1, 1].forEach((sd, i) => { const base = [sd * 86, -728], a1 = .3 + wob(t, 2.1, .05, i * 1.7) + R.beat * .1, a2 = a1 + .12 + wob(t - .25, 2.1, .09, i * 1.7) + R.beat * .14,
          mid = [base[0] + sd * Math.sin(a1) * 125, base[1] - Math.cos(a1) * 125], tip = [mid[0] + sd * Math.sin(a2) * 121, mid[1] - Math.cos(a2) * 121];
        limb(g, [base, mid, tip], 56, GR); limb(g, [at(base, mid, .45), mid, at(mid, tip, .5)], 56, '#d8d6f4', false);
        [at(base, mid, .55), at(mid, tip, .3)].forEach(p => { ell(g, p[0], p[1], 30, 8, sd * a2 * .9); g.fillStyle = 'rgba(140,130,200,.6)'; g.fill(); });
        circ(g, tip[0], tip[1], 33); ink(g, GR); circ(g, tip[0] + sd * 8, tip[1] - 4, 18); ink(g, '#e8c84a', 5); circ(g, tip[0] + sd * 8, tip[1] - 4, 10); g.fillStyle = '#26323a'; g.fill(); circ(g, tip[0] + sd * 5, tip[1] - 8, 3.5); g.fillStyle = '#fff'; g.fill();
        circ(g, base[0], base[1] + 4, 30); ink(g, GRD, 6); });
      blob(g, () => circ(g, hx, hy, r), GR, 18);
      g.save(); circ(g, hx, hy, r); g.clip(); g.beginPath(); g.moveTo(-26, -770); g.lineTo(26, -770); g.lineTo(30, -640); g.lineTo(-30, -640); g.closePath(); g.fillStyle = WH; g.fill(); g.strokeStyle = K; g.lineWidth = 4; g.stroke(); g.restore();
      circ(g, 0, -700, 34); ink(g, GRD, 6); circ(g, 0, -700, 27); g.strokeStyle = '#f4c51c'; g.lineWidth = 3; g.stroke(); txt(g, R, '03', 0, -699, 30, WH, { sx: .9 });
      // side discs: a grey vent (left) and a gold gear (right), turning slowly
      [-1, 1].forEach(sd => { const dx = sd * 192, dy = hy + 6; circ(g, dx, dy, 64); ink(g, '#8f959e'); circ(g, dx, dy, 48); ink(g, sd < 0 ? '#c4c8ce' : '#e8cf72', 5);
        g.save(); g.translate(dx, dy); g.rotate(t * .7 * sd); g.strokeStyle = sd < 0 ? '#7a8088' : '#b08a2a'; g.lineWidth = 5; if (sd < 0) { for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-34, k * 13); g.lineTo(34, k * 13); g.stroke(); } } else { for (let k = 0; k < 8; k++) { g.rotate(PI / 4); g.beginPath(); g.moveTo(14, 0); g.lineTo(38, 0); g.stroke(); } circ(g, 0, 0, 14); ink(g, '#f4dc8a', 4); } g.restore(); });
      // black penguin face with goggle eyes and a beak
      const fy = -540; ell(g, hx, fy, 128, 108); ink(g, '#15131a', 8); g.beginPath(); g.ellipse(hx, fy, 128, 108, 0, PI * 1.1, PI * 1.9); g.strokeStyle = shade(GR, .7); g.lineWidth = 6; g.stroke();
      const X = EXD[R.ex]; [-1, 1].forEach(s => { circ(g, s * 48, fy - 18, 36); g.lineWidth = 9; g.strokeStyle = '#a7adb6'; g.stroke(); });
      face(g, R, hx, fy - 18, 115, { iris: '#15131a', skin: '#15131a', white: '#f8f8f4', lashC: '#15131a', arcC: '#f8f8f4', flatIris: true, ir: .55, gap: .42, ew: .24, eh: .26, brow: true, browC: '#c8ced6', browY: .1, browW: .05, mouth: false });
      const open = { happy: .8, shock: 1, scared: .5, fierce: .9, evil: .7 }[R.ex] || 0, by = fy + 42, bw = 30;
      g.beginPath(); g.moveTo(hx - bw, by - 6); g.quadraticCurveTo(hx, by - 18, hx + bw, by - 6); g.quadraticCurveTo(hx + 8, by + 18, hx, by + 22); g.quadraticCurveTo(hx - 8, by + 18, hx - bw, by - 6); g.closePath(); ink(g, '#f5b41e', 5);
      if (open) { g.beginPath(); g.moveTo(hx - bw * .8, by + 8); g.quadraticCurveTo(hx, by + 8 + open * 26, hx + bw * .8, by + 8); g.quadraticCurveTo(hx, by + 16 + open * 40, hx - bw * .8, by + 8); g.closePath(); ink(g, '#e8901a', 5); }
      if (R.ex === 'smug' || R.ex === 'evil') { g.beginPath(); g.moveTo(hx + 20, by + 12); g.quadraticCurveTo(hx + 40, by + 10, hx + 46, by - 6); g.strokeStyle = '#c8ced6'; g.lineWidth = 4; g.stroke(); }
      shine(g, -120, -650, 26, 12, -.7, .3);
    });
    // little green sleeves, white cuffs, grey robot hands
    [1, 0].forEach(i => { const A = armGeo(C, R, i), W = at(A.E, A.H, .82); limb(g, [A.S, A.E, W], 52, GR); limb(g, [at(A.E, A.H, .7), W], 56, WH, false); hand(g, A, 26, '#a6acb4', { fingers: 3, fw: .42, seg: true }); });
    g.restore(); g.restore(); };

  // =====================================================================================
  // No.4 PYTHAGORAS "Wisdom": a big round robot. Red-and-beige egg body with PUNK 04 and the 知 emblem, a small round head with goggles,
  // a wind-up key on top, an orange light, ribbed hose arms with big segmented yellow gloves, red boots
  // =====================================================================================
  const C_PY = { hr: 60, sh: [238, -592], L1: 160, L2: 150, fy: -805, fr: 62, chestY: -540, chestW: 150, waistY: -430, waistW: 262, lift: 22, blink: .2, over: () => ({ idle: [[.28, -.55], [.28, -.55]] }) };
  window.drawPythagoras = (g, o) => {
    const C = C_PY, R = rig(o, C), t = R.t, RED = '#d43a2e', BEI = '#ddd0a0', GREY = '#b6b0a0', YEL = '#f4b81c';
    begin(g, o, R); ground(g, 230);
    // hose legs and red boots
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), x = sd * 100 + R.swing(i) * .4; limb(g, [[sd * 86, -260 + R.bob], [x, -170 - lf]], 48, GREY);
      g.strokeStyle = 'rgba(60,55,45,.6)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const y = -245 + k * 20 + R.bob * (1 - k / 4) - lf * k / 4, xx = lerp(sd * 86, x, k / 4); g.beginPath(); g.moveTo(xx - 22, y); g.lineTo(xx + 22, y + 2); g.stroke(); }
      const fin = () => P(g, [[x + sd * 50, -186 - lf], [x + sd * 92, -214 - lf + wob(t, 2.4, 3, i)], [x + sd * 100, -150 - lf], [x + sd * 60, -118 - lf]], .3); blob(g, fin, RED, 8);
      blob(g, () => P(g, [[x - 62, -205 - lf], [x + 62, -205 - lf], [x + 66, -70 - lf], [x + 74, -2 - lf], [x - 74, -2 - lf], [x - 66, -70 - lf]], .22), RED, 14);
      g.beginPath(); g.roundRect(x - 66, -214 - lf, 132, 26, 10); ink(g, '#a82820', 5); g.beginPath(); g.rect(x - 74, -16 - lf, 148, 14); g.fillStyle = '#6a1a14'; g.fill(); shine(g, x - 30, -110 - lf, 10, 50, .05, .45); });
    g.save(); upperT(g, R, -300);
    // the back tank behind the right shoulder
    blob(g, () => { g.beginPath(); g.roundRect(150, -742, 120, 300, 40); }, '#cfc49a', 10); g.strokeStyle = 'rgba(90,80,50,.5)'; g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(240, -712 + k * 46); g.lineTo(268, -712 + k * 46); g.stroke(); }
    // egg body
    const egg = () => { g.beginPath(); g.moveTo(0, -768); g.bezierCurveTo(160, -768, 264, -630, 264, -440); g.bezierCurveTo(264, -300, 160, -228, 0, -228); g.bezierCurveTo(-160, -228, -264, -300, -264, -440); g.bezierCurveTo(-264, -630, -160, -768, 0, -768); g.closePath(); };
    blob(g, egg, RED, 22);
    g.save(); egg(); g.clip(); const belly = () => { g.beginPath(); g.ellipse(16, -392, 200, 182, 0, 0, TAU); };
    blob(g, belly, BEI, 18); g.beginPath(); g.ellipse(16, -392, 200, 182, 0, PI * 1.05, PI * 1.95); g.strokeStyle = '#a82820'; g.lineWidth = 8; g.stroke();
    for (let k = 0; k < 9; k++) { const a = PI * (1.1 + k * .1), x = 16 + Math.cos(a) * 175, y = -392 + Math.sin(a) * 158; circ(g, x, y, 6); ink(g, '#c8bb88', 3); }
    [[-150, -470], [-120, -320], [150, -330], [110, -250]].forEach(([x, y]) => { circ(g, x, y, 7); ink(g, '#c8bb88', 3); });
    g.restore();
    [-640, -622, -604].forEach(y => { g.beginPath(); g.roundRect(-150, y, 42, 9, 4); g.fillStyle = '#5a1410'; g.fill(); });
    txt(g, R, 'PUNK', -30, -668, 38, YEL, { rot: -.08, ol: 9, sx: .92 }); txt(g, R, '04', -24, -614, 58, YEL, { rot: -.08, ol: 10, sx: .92 });
    circ(g, -60, -440, 46); ink(g, '#c8302a', 6); circ(g, -60, -440, 38); g.strokeStyle = '#7a1a14'; g.lineWidth = 3; g.stroke(); txt(g, R, '知', -60, -438, 50, '#f2e6c0', { font: "'WenQuanYi Zen Hei', sans-serif", w: 700, ol: 4, olc: '#6a1410' });
    // orange light (pulsing) on the shoulder line
    { const pul = .5 + .5 * Math.sin(t * 4.2); g.beginPath(); g.roundRect(108, -760, 60, 18, 6); ink(g, '#8f8a7c', 5);
      g.save(); g.shadowColor = '#ff8a1a'; g.shadowBlur = 12 + pul * 26; g.beginPath(); g.arc(138, -762, 28, PI, 0); g.closePath(); g.fillStyle = `rgb(255,${130 + pul * 60 | 0},${30 + pul * 40 | 0})`; g.fill(); g.restore();
      g.beginPath(); g.arc(138, -762, 28, PI, 0); g.closePath(); g.lineWidth = LW; g.strokeStyle = K; g.stroke(); shine(g, 128, -775, 7, 10, -.4, .7); }
    // collar ring and shoulder sockets
    ell(g, 0, -752, 96, 28); ink(g, '#cfc4a0'); g.strokeStyle = 'rgba(90,80,50,.6)'; g.lineWidth = 4; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 24, -740); g.lineTo(k * 26, -728); g.stroke(); }
    // head with goggles and the wind-up key
    headT(g, R, 0, -760, () => {
      const hx = 0, hy = -808, r = 62, sp = t * 1.7, sx = Math.cos(sp);
      g.beginPath(); g.rect(-9, -936, 18, 70); ink(g, '#8f8a7c', 5);
      const loop = (dx) => { const rx = 32 * (.3 + .7 * Math.abs(sx)); ell(g, dx, -968, rx, 32); g.fillStyle = YEL; g.fill(); g.lineWidth = LW; g.strokeStyle = K; g.stroke(); ell(g, dx, -968, rx * .42, 13); g.fillStyle = '#7a5a10'; g.fill(); g.stroke(); };
      const order = sx > 0 ? [-1, 1] : [1, -1]; order.forEach(s => loop(s * 34 * (sx >= 0 ? .3 + .7 * sx : -.3 + .7 * sx))); g.beginPath(); g.roundRect(-14, -946, 28, 16, 5); ink(g, YEL, 5);
      blob(g, () => circ(g, hx, hy, r), '#e2d6a8', 12);
      face(g, R, hx, hy + 6, r, { iris: '#15131a', skin: '#e2d6a8', flatIris: true, ir: .78, gap: .38, ew: .2, eh: .24, lidMax: .72, browC: '#6a5a3a', browY: .06, browW: .08, my: .5, mw: .2 });
      g.beginPath(); g.moveTo(-r, hy - 28); g.quadraticCurveTo(0, hy - 50, r, hy - 28); g.strokeStyle = K; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#5a3a2a'; g.lineWidth = 8; g.stroke();
      [-1, 1].forEach(s => { circ(g, s * 26, hy - 40, 21); ink(g, '#d8482a', 6); circ(g, s * 26, hy - 40, 12); g.fillStyle = '#2a2a3a'; g.fill(); circ(g, s * 26 - 4, hy - 44, 4); g.fillStyle = '#fff'; g.fill(); });
    });
    // hose arms with red cuffs and big segmented yellow gloves
    [1, 0].forEach(i => { const A = armGeo(C, R, i), W = at(A.E, A.H, .9);
      limb(g, [A.S, A.E, W], 54, GREY); g.strokeStyle = 'rgba(60,55,45,.55)'; g.lineWidth = 3;
      [[A.S, A.E], [A.E, W]].forEach(([p, q]) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / 18), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; for (let k = 1; k < n; k++) { const c = at(p, q, k / n); g.beginPath(); g.moveTo(c[0] - nx * 24, c[1] - ny * 24); g.lineTo(c[0] + nx * 24, c[1] + ny * 24); g.stroke(); } });
      circ(g, A.S[0], A.S[1], 44); ink(g, '#a8a294'); circ(g, A.S[0], A.S[1], 30); ink(g, RED, 5);
      limb(g, [at(A.E, A.H, .76), A.H], 70, RED); hand(g, A, 60, YEL, { fw: .34, seg: true }); });
    g.restore(); g.restore(); };

  // =====================================================================================
  // No.5 ATLAS "Violence": a huge fluffy pink-and-white cloud of curly hair, a white woolly beard-collar, pink-red dress with PUNK 05 and a big yellow down-arrow,
  // red cape-pack, brown boxing-style gloves, pink-red boots, a fluffy tail
  // =====================================================================================
  const C_AT = { hr: 56, sh: [98, -612], L1: 118, L2: 108, fy: -748, fr: 88, chestY: -565, chestW: 80, waistY: -480, waistW: 100, lift: 34, blink: .55, over: IK => ({ idle: [IK(0, [-66, -520]), IK(1, [66, -520])] }) };
  window.drawAtlas = (g, o) => {
    const C = C_AT, R = rig(o, C), t = R.t, PK = '#f36f8c', HPK = '#f7a6c2', WH = '#f8f6f2', RED = '#d42a3c', SKIN = '#fbe3d2', GLV = '#8a5532', BOOTC = '#ee5476';
    begin(g, o, R); ground(g, 160);
    g.save(); g.translate(R.sway * .35, R.bob);
    // cape-pack flaring behind
    const fl = wob(t, 2.4, 9, R.ph) + R.beat * 10;
    [-1, 1].forEach(sd => blob(g, () => P(g, [[sd * 60, -650], [sd * 170, -600 + fl * .4], [sd * (238 + fl), -470], [sd * 196, -480], [sd * (210 + fl * .6), -405], [sd * 150, -440], [sd * 110, -410]], .18), RED, 12));
    g.beginPath(); g.roundRect(-112, -672, 224, 70, 26); ink(g, '#b81f30');
    // fluffy tail
    const ta = wob(t, 2.6, .22, 1) + R.beat * .2; g.save(); g.translate(70, -420); g.rotate(ta); [[0, 0, 36], [50, 10, 40], [100, 0, 40], [138, -30, 34], [150, -70, 26]].forEach(([x, y, r]) => { circ(g, x, y, r + LW); g.fillStyle = K; g.fill(); });
    [[0, 0, 36], [50, 10, 40], [100, 0, 40], [138, -30, 34], [150, -70, 26]].forEach(([x, y, r]) => { circ(g, x, y, r); g.fillStyle = '#ead2a4'; g.fill(); }); swirl(g, 100, -5, 22, '#c8a46a', 4, 1.3); swirl(g, 140, -50, 16, '#c8a46a', 4, 1.2); g.restore();
    g.restore();
    // legs and tall boots
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), x = sd * 64 + R.swing(i) * .5; limb(g, [[sd * 52, -400 + R.bob], [x, -300 - lf]], 48, SKIN);
      blob(g, () => P(g, [[x - 54, -340 - lf], [x + 54, -340 - lf], [x + 46, -80 - lf], [x + 54, -2 - lf], [x - 54, -2 - lf], [x - 46, -80 - lf]], .25), BOOTC, 14);
      g.beginPath(); g.roundRect(x - 50, -356 - lf, 100, 28, 12); ink(g, '#f7a64a', 5); g.beginPath(); g.rect(x - 54, -14 - lf, 108, 12); g.fillStyle = '#9a2440'; g.fill(); shine(g, x - 24, -220 - lf, 9, 80, 0, .45); });
    g.save(); upperT(g, R, -420);
    // dress with the down-arrow and PUNK 05
    const hw = wob(t, 1.6, 5, R.ph) + R.beat * 5, dress = () => P(g, [[-70, -640], [70, -640], [96, -590], [150, -440], [186 + hw, -378], [-186 + hw, -378], [-150, -440], [-96, -590]], .18);
    blob(g, dress, PK, 16); g.save(); dress(); g.clip();
    const arrow = () => { g.beginPath(); g.moveTo(-52, -640); g.lineTo(-12, -640); g.lineTo(-12, -482); g.lineTo(28, -482); g.lineTo(-32, -392); g.lineTo(-92, -482); g.lineTo(-52, -482); g.closePath(); };
    arrow(); ink(g, '#f6c51e', 6); g.fillStyle = '#e09a10'; g.fillRect(-22, -640, 10, 158);
    g.strokeStyle = '#d8507a'; g.lineWidth = 5; swirl(g, 80, -600, 22, '#fbd2de', 5, 1.4, 1); g.restore();
    txt(g, R, 'PUNK', 62 + hw * .3, -488, 30, '#f6c51e', { rot: .1, ol: 7, sx: .85 }); txt(g, R, '05', 70 + hw * .4, -444, 44, '#f6c51e', { rot: .1, ol: 8, sx: .85 });
    // head: the hair cloud, the beard-collar, the face, curly bangs and the antenna
    headT(g, R, 0, -640, () => {
      const hx = 0, hy = -748, r = 88, hb = wob(t, 2.2, 4, R.ph) + R.beat * 4;
      const cl1 = () => cloud(g, 0, -790 - hb * .5, 214, 168, 16, 46, t, R.ph);
      cl1(); g.fillStyle = WH; g.fill(); g.save(); cl1(); g.clip(); g.beginPath(); g.moveTo(-30, -1000); g.bezierCurveTo(30, -880, -60, -760, 20, -600); g.lineTo(300, -600); g.lineTo(300, -1000); g.closePath(); g.fillStyle = HPK; g.fill();
      g.fillStyle = 'rgba(120,40,90,.12)'; g.beginPath(); g.ellipse(80, -730, 180, 120, 0, 0, TAU); g.fill(); g.restore(); cl1(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      [[-150, -830, 30, '#dcd6e4'], [-110, -900, 24, '#dcd6e4'], [-170, -720, 22, '#dcd6e4'], [120, -900, 32, '#e57ea6'], [170, -800, 28, '#e57ea6'], [60, -930, 22, '#e57ea6'], [160, -700, 22, '#e57ea6']].forEach(([x, y, rr, c], k) => swirl(g, x, y - hb * .5, rr, c, 6, 1.5, t * .3 + k));
      const ax = 58, tw = wob(t, 3, 4, 2) + R.beat * 6; g.beginPath(); g.moveTo(ax, -930); g.quadraticCurveTo(ax + 4, -960, ax + 8 + tw, -990); g.strokeStyle = K; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#f6c51e'; g.lineWidth = 7; g.stroke(); circ(g, ax + 8 + tw, -992, 8); ink(g, '#f6c51e', 5);
      const bd = () => cloud(g, 0, -700, 116, 98, 14, 24, t, 2); bd(); ink(g, WH); g.save(); bd(); g.clip(); g.fillStyle = 'rgba(150,140,170,.18)'; g.fillRect(40, -800, 200, 260); g.restore();
      ell(g, hx, hy, r, r * .95); g.fillStyle = SKIN; g.fill(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      face(g, R, hx, hy + 6, r, { iris: '#3c9ee0', skin: SKIN, lash: true, gap: .4, ew: .25, eh: .3, ir: .76, my: .5, mw: .2, blush: true, browC: '#d86a92', browY: .1, clip: () => ell(g, hx, hy, r, r * .95) });
      cloud(g, 0, -832 - hb * .3, 100, 32, 10, 24, t, 5); g.fillStyle = WH; g.fill(); g.save(); cloud(g, 0, -832 - hb * .3, 100, 32, 10, 24, t, 5); g.clip(); g.fillStyle = HPK; g.fillRect(-8, -900, 200, 120); g.restore(); cloud(g, 0, -832 - hb * .3, 100, 32, 10, 24, t, 5); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      swirl(g, 40, -832 - hb * .3, 14, '#e57ea6', 5, 1.4, t * .4); swirl(g, -44, -830 - hb * .3, 13, '#dcd6e4', 5, 1.4, t * .4 + 2);
    });
    // white woolly sleeves and brown boxing gloves
    [1, 0].forEach(i => { const A = armGeo(C, R, i), W = at(A.E, A.H, .85); limb(g, [A.S, A.E, W], 60, WH);
      cloud(g, A.S[0], A.S[1] + 6, 36, 34, 8, 14, t, i); ink(g, WH, 5);
      hand(g, A, 56, GLV, { boxing: true, cuff: '#e8d8c0' }); });
    g.restore(); g.restore(); };

  // =====================================================================================
  // No.6 YORK "Greed": long wavy blonde hair with red goggles on top, cropped orange jacket with hazard-stripe cuffs, purple PUNK 06 crop top,
  // purple shorts, long legs with a cyan/black knee rig, huge orange boots, black gloves
  // =====================================================================================
  const C_YO = { hr: 34, sh: [112, -768], L1: 172, L2: 158, fy: -866, fr: 76, chestY: -705, chestW: 75, waistY: -592, waistW: 72, lift: 40, blink: .85 };
  window.drawYork = (g, o) => {
    const C = C_YO, R = rig(o, C), t = R.t, HAIR = '#f5d76a', HD = '#d8b03c', OR = '#f39a2c', PU = '#5b3db5', SKIN = '#f8dcc4', BOOTC = '#f0a028';
    begin(g, o, R); ground(g, 160);
    // long wavy hair behind everything
    g.save(); g.translate(R.sway * .35, R.bob + R.nod * 60);
    { const pts = [[-70, -985], [70, -985]]; const side = (sd) => { const q = []; for (let k = 0; k <= 8; k++) { const u = k / 8, y = -930 + u * 380, w = 120 + 40 * Math.sin(u * PI) + 14 * Math.sin(u * 9 + t * 2 + sd), sw = wob(t, 1.7, 10 * u, sd + u * 3); q.push([sd * (w + 10) + sw, y]); } return q; };
      const L = side(-1), Rr = side(1), tips = []; for (let k = 0; k <= 6; k++) { const x = lerp(Rr[8][0], L[8][0], k / 6), y = -540 + (k % 2 ? -40 : 10) + wob(t, 2, 6, k); tips.push([x, y]); }
      blob(g, () => P(g, [...pts, ...Rr, ...tips, ...L.reverse()], .3), HAIR, 16); g.strokeStyle = HD; g.lineWidth = 5; [-90, -50, 50, 90].forEach(x => { g.beginPath(); g.moveTo(x, -820); g.bezierCurveTo(x * 1.3 + wob(t, 2, 8, x), -720, x * .9, -650, x * 1.2, -570); g.stroke(); }); }
    g.restore();
    // legs, knee rig and huge boots
    [-1, 1].forEach((sd, i) => { const lf = R.lift(i), hip = [sd * 50 + R.sway * .3, -540 + R.bob], kn = [sd * 52, -340 - lf * .6], an = [sd * 66 + R.swing(i), -120 - lf];
      limb(g, [hip, kn, an], 54, SKIN);
      if (i === 0) { [at(hip, kn, .55), at(kn, an, .5)].forEach(p => { g.beginPath(); g.roundRect(p[0] - 34, p[1] - 14, 68, 28, 8); ink(g, '#1d1a22', 5); g.fillStyle = '#2fc6cf'; g.fillRect(p[0] - 30, p[1] - 4, 60, 8); });
        g.strokeStyle = K; g.lineWidth = 8; const a = at(hip, kn, .55), b = at(kn, an, .5); g.beginPath(); g.moveTo(a[0] - 26, a[1]); g.lineTo(kn[0] - 30, kn[1]); g.lineTo(b[0] - 26, b[1]); g.stroke(); g.strokeStyle = '#2fc6cf'; g.lineWidth = 3; g.stroke();
        circ(g, kn[0], kn[1], 30); ink(g, '#1d1a22'); shine(g, kn[0] - 8, kn[1] - 10, 9, 6, -.5, .5); circ(g, kn[0], kn[1], 12); ink(g, '#2fc6cf', 4); }
      const x = an[0];
      blob(g, () => P(g, [[x - 60, -312 - lf], [x + 60, -312 - lf], [x + 52, -90 - lf], [x + 64, -36 - lf], [x + 66, -2 - lf], [x - 66, -2 - lf], [x - 64, -36 - lf], [x - 52, -90 - lf]], .22), BOOTC, 16);
      ell(g, x, -312 - lf, 60, 16); ink(g, shade(BOOTC, .62), 6); g.beginPath(); g.rect(x - 66, -14 - lf, 132, 12); g.fillStyle = '#8a5010'; g.fill();
      g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 30, -290 - lf); g.lineTo(x - 26, -100 - lf); g.stroke(); circ(g, x + sd * 40, -180 - lf, 12); ink(g, '#c87818', 4); });
    g.save(); upperT(g, R, -560);
    // shorts, midriff, crop top
    blob(g, () => P(g, [[-90, -582], [90, -582], [96, -528], [34, -496], [-34, -496], [-96, -528]], .25), PU, 10);
    blob(g, () => P(g, [[-66, -700], [66, -700], [60, -620], [88, -578], [-88, -578], [-60, -620]], .3), SKIN, 10); g.beginPath(); g.arc(0, -606, 4, 0, PI); g.strokeStyle = 'rgba(150,80,60,.8)'; g.lineWidth = 3; g.stroke();
    blob(g, () => P(g, [[-84, -790], [84, -790], [80, -700], [70, -652], [-70, -652], [-80, -700]], .25), PU, 12);
    txt(g, R, 'PUNK', 0, -752, 24, '#f6c51e', { ol: 6, sx: .9 }); txt(g, R, '06', 0, -700, 56, '#f6c51e', { ol: 9, sx: .9 });
    // cropped orange jacket
    [-1, 1].forEach(sd => blob(g, () => P(g, [[sd * 58, -800], [sd * 146, -792 - R.breath * 2], [sd * 150, -706], [sd * 128, -656], [sd * 74, -660], [sd * 62, -740]], .25), OR, 12));
    blob(g, () => { g.beginPath(); g.ellipse(0, -792, 104, 32, 0, PI * .98, PI * 2.02); g.lineTo(70, -778); g.quadraticCurveTo(0, -756, -70, -778); g.closePath(); }, OR, 10);
    // head: face, bangs, goggles, ear piece
    headT(g, R, 0, -790, () => {
      const hx = 0, hy = -866, r = 76, hw = wob(t, 2, 3, R.ph);
      ell(g, hx, hy + 4, r * .9, r); g.fillStyle = SKIN; g.fill(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
      const YF = { iris: '#4a72b8', skin: SKIN, lash: true, gap: .38, ew: .19, eh: .24, my: .5, mw: .22, browC: '#b8861a', browY: .12, nose: true, clip: () => ell(g, hx, hy + 4, r * .9, r) };
      face(g, R, hx, hy + 6, r, Object.assign({ parts: 'nobrow' }, YF));
      g.fillStyle = 'rgba(190,110,80,.55)'; [[-40, -830], [-48, -836], [-34, -838], [40, -830], [48, -836], [34, -838]].forEach(([x, y]) => { circ(g, x, y + 10, 2.4); g.fill(); });
      blob(g, () => P(g, [[-92, -850], [-84, -930], [-40, -982], [20, -990], [70, -966], [92, -910], [92, -850], [74, -880 + hw], [54, -904], [30, -886], [6, -912], [-16, -888], [-40, -906], [-62, -878], [-76, -892]], .28), HAIR, 10);
      face(g, R, hx, hy + 6, r, Object.assign({ parts: 'brow' }, YF));
      g.strokeStyle = HD; g.lineWidth = 4; [[-30, -970, -50, -905], [24, -975, 34, -900]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 - 6, (b + d) / 2, c, d); g.stroke(); });
      [-1, 1].forEach(sd => { blob(g, () => P(g, [[sd * 70, -880], [sd * 96, -860], [sd * (104 + hw), -760], [sd * 86, -730], [sd * 80, -800]], .3), HAIR, 8); });
      g.beginPath(); g.moveTo(-86, -950); g.quadraticCurveTo(0, -985, 86, -950); g.strokeStyle = K; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#a82820'; g.lineWidth = 8; g.stroke();
      [-1, 1].forEach(s => { circ(g, s * 30, -972, 26); ink(g, '#d8352c', 7); circ(g, s * 30, -972, 16); g.fillStyle = '#bfe8f4'; g.fill(); g.beginPath(); g.moveTo(s * 30 - 8, -980); g.lineTo(s * 30 + 2, -966); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); });
      circ(g, 84, hy + 2, 20); ink(g, '#1d1a22', 6); circ(g, 84, hy + 2, 11); ink(g, '#2fc6cf', 4);
    });
    // orange sleeves with hazard cuffs and black gloves
    [1, 0].forEach(i => { const A = armGeo(C, R, i), W = at(A.E, A.H, .86); limb(g, [A.S, A.E, W], 74, OR);
      const c0 = at(A.E, A.H, .5), c1 = W; limb(g, [c0, c1], 76, '#f2c21a', false);
      g.save(); g.beginPath(); g.lineCap = 'round'; g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineWidth = 76; g.strokeStyle = '#000'; const ang = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]);
      g.translate(c0[0], c0[1]); g.rotate(ang); const L = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); g.beginPath(); g.roundRect(-38, -38, L + 76, 76, 38); g.clip(); g.fillStyle = '#1d1a22'; for (let x = -60; x < L + 60; x += 30) { g.beginPath(); g.moveTo(x, -40); g.lineTo(x + 14, -40); g.lineTo(x - 6, 40); g.lineTo(x - 20, 40); g.closePath(); g.fill(); } g.restore();
      g.save(); g.translate(c0[0], c0[1]); g.rotate(ang); const L2 = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); g.beginPath(); g.roundRect(-38, -38, L2 + 76, 76, 38); g.lineWidth = LW; g.strokeStyle = K; g.stroke(); g.restore();
      hand(g, A, 34, '#1d1a22'); });
    g.restore(); g.restore(); };
})();
