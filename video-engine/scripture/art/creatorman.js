// Character construction measured from the reference creator's suited character (docs/ref/up2/ref.mp4 @31.6 s), rebuilt in code.
// Units: R = head half-width; origin between the feet on the ground; y up is negative.
//   head  : round, 2.1R wide x 1.86R tall, centre at y -6.7R, no neck (the chin overlaps the collar)
//   body  : one solid jacket block from y -5.76R to -3.26R, ~2.85R wide; the arms rest inside it, only round
//           mitten fists (r .3R) show at the lower corners
//   legs  : long and thin (.55R -> .48R wide), centres at x +-.4R, from the block's hem to the shoes; small dark shoes
//   finish: dark navy outline, warm rim light hugging one side of the silhouette, soft core shading
// window.creatorMan(g, o): o.R (px), o.look = look key, o.arms = { L: [shoulderDeg, elbowDeg], R: [...] } (0 = resting
// inside the block), o.expr ('bored' | 'stern'), o.t (seconds, drives breathing and blinks)
(function () {
  const INK = '#15111f';
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
  function sp(g, P, t = .5) { const n = P.length; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3, p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3, p2[0], p2[1]); }
    g.closePath(); }
  function inner(g, path, col, dx, dy, blur) { g.save(); path(); g.clip(); path(); g.rect(-1e5, -1e5, 2e5, 2e5);
    g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = '#000'; g.fill('evenodd'); g.restore(); }
  function paint(g, path, fill, R, lw = .05) { path(); g.fillStyle = fill; g.fill();
    inner(g, path, 'rgba(25,10,50,.42)', -R * .2, -R * .08, R * .3); path(); g.lineWidth = R * lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }

  const LOOKS = window.CREATOR_LOOKS = window.CREATOR_LOOKS || {};
  // the curly-haired admiral in the white suit (sleep mask, purple shirt, yellow tie, white coat as a cape, gold epaulettes)
  LOOKS.iceSuit = { skin: '#8a5a3c', skinSh: '#6e4530', jacket: '#eeecf4', sleeve: '#4c2a74', pants: '#eeecf4', shoe: '#221c2a', fist: '#8a5a3c',
    legK: 1.1, bodyW: 1.36, cape: { col: '#f4f2f8', lining: '#262438' }, hair: 'curls', mask: true, rim: '#ffb35a' };

  window.creatorMan = function (g, o = {}) {
    const R = o.R || 70, L = LOOKS[o.look || 'iceSuit'], t = o.t || 0, A = o.arms || {}, ex = o.expr || 'bored';
    const S = (x, y) => [x * R, y * R], br = Math.sin(t * 2.4) * .03;
    const legTop = -3.26 * (L.legK || 1), bodyTop = legTop - 2.5, headY = bodyTop - .95 + br * 2, bw = L.bodyW || 1.42;
    // render the figure to an offscreen canvas first, so the rim light can be built from its silhouette
    const W = Math.ceil(R * 9), H = Math.ceil(R * 10.5), off = document.createElement('canvas'); off.width = W; off.height = H;
    const q = off.getContext('2d'); q.translate(W / 2, H - R * .4);
    // ---- cape behind: hangs from the shoulders to mid-calf, dark lining between the front edges
    if (L.cape) { const cp = () => sp(q, [S(-bw * .95, bodyTop + .1), S(bw * .95, bodyTop + .1), S(bw * 1.12, legTop + 1.2), S(bw * 1.2, -1.2), S(0, -1.0), S(-bw * 1.2, -1.2), S(-bw * 1.12, legTop + 1.2)], .45);
      paint(q, cp, L.cape.col, R); const ln = () => sp(q, [S(-bw * .7, bodyTop + .9), S(bw * .7, bodyTop + .9), S(bw * .92, -1.3), S(0, -1.15), S(-bw * .92, -1.3)], .45); ln(); q.fillStyle = L.cape.lining; q.fill(); }
    // ---- legs: long, thin, one clean shape each, slight taper; small dark shoes
    [-1, 1].forEach(s => { const lg = () => sp(q, [S(s * .08, legTop + .1), S(s * .7, legTop + .1), S(s * .74, -.32), S(s * .2, -.32)], .25); paint(q, lg, L.pants, R);
      const sh = () => sp(q, [S(s * .14, -.36), S(s * .78, -.38), S(s * .96, -.12), S(s * .82, 0), S(s * .12, 0)], .4); paint(q, sh, L.shoe, R); });
    // ---- arms (only when lifted out of the block); a resting arm is the block's side panel + a fist at the corner
    const arm = (s, ang) => { const sh = S(s * (bw - .32), bodyTop + .55), a1 = (ang[0] || 0) * Math.PI / 180 * s, a2 = a1 + (ang[1] || 0) * Math.PI / 180 * s;
      const el = [sh[0] + Math.sin(a1) * R * 1.25 * s, sh[1] + Math.cos(a1) * R * 1.25], wr = [el[0] + Math.sin(a2) * R * 1.1 * s, el[1] + Math.cos(a2) * R * 1.1];
      q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = R * .62; q.beginPath(); q.moveTo(...sh); q.lineTo(...el); q.lineTo(...wr); q.stroke();
      q.strokeStyle = L.sleeve; q.lineWidth = R * .52; q.stroke();
      paint(q, () => ell(q, wr[0], wr[1], R * .32, R * .3), L.fist, R); };
    const lifted = s => { const a = A[s < 0 ? 'R' : 'L']; return a && (Math.abs(a[0]) > 8 || Math.abs(a[1] || 0) > 8); };
    [-1, 1].forEach(s => { if (lifted(s)) arm(s, A[s < 0 ? 'R' : 'L']); });
    // ---- the jacket block: rounded shoulders, gently bulging sides, flat-ish hem; purple sleeve panels at the sides
    const body = () => sp(q, [S(0, bodyTop - .05), S(bw * .72, bodyTop + .02), S(bw, bodyTop + .5), S(bw * 1.04, bodyTop + 1.4), S(bw * .97, legTop - .1), S(bw * .55, legTop + .12), S(0, legTop + .16), S(-bw * .55, legTop + .12), S(-bw * .97, legTop - .1), S(-bw * 1.04, bodyTop + 1.4), S(-bw, bodyTop + .5), S(-bw * .72, bodyTop + .02)], .5);
    body(); q.fillStyle = L.jacket; q.fill();
    q.save(); body(); q.clip();
    // shirt V, tie, vest buttons on the left front panel, vest hem
    sp(q, [S(-.42, bodyTop - .1), S(.42, bodyTop - .1), S(0, bodyTop + .95)], .1); q.fillStyle = '#4c2a74'; q.fill();
    sp(q, [S(-.08, bodyTop), S(.08, bodyTop), S(.12, bodyTop + .72), S(0, bodyTop + .88), S(-.12, bodyTop + .72)], .15); q.fillStyle = '#f2c63c'; q.fill(); q.lineWidth = R * .025; q.strokeStyle = INK; q.stroke();
    q.fillStyle = '#3a1d5c'; [0, 1, 2, 3].forEach(k => { ell(q, ...S(-.24, bodyTop + 1.15 + k * .34), R * .055, R * .055); q.fill(); });
    q.strokeStyle = 'rgba(40,30,70,.45)'; q.lineWidth = R * .03; q.beginPath(); q.moveTo(...S(0, bodyTop + .95)); q.lineTo(...S(0, legTop + .1)); q.stroke();
    q.restore();
    inner(q, body, 'rgba(25,10,50,.4)', -R * .22, -R * .08, R * .32); body(); q.lineWidth = R * .05; q.strokeStyle = INK; q.stroke();
    // resting arms: round sleeve bulges that form the sides of the silhouette, fists hanging just outside at the hips
    [-1, 1].forEach(s => { if (lifted(s)) return; const sl = () => sp(q, [S(s * (bw * .6), bodyTop + .25), S(s * (bw * 1.02), bodyTop + .3), S(s * (bw * 1.12), bodyTop + 1.3), S(s * (bw * 1.04), legTop - .2), S(s * (bw * .74), legTop - .25), S(s * (bw * .66), bodyTop + 1.3)], .5);
      paint(q, sl, L.sleeve, R); paint(q, () => ell(q, ...S(s * (bw * .95), legTop - .12), R * .33, R * .31), L.fist, R);
      q.lineWidth = R * .035; q.strokeStyle = INK; q.beginPath(); q.arc(...S(s * (bw * .95) - s * .1, legTop - .1), R * .13, s > 0 ? 2.2 : -.6, s > 0 ? 4.4 : 1.6); q.stroke(); });
    // gold epaulettes on the shoulder slope
    [-1, 1].forEach(s => { const c = S(s * bw * .78, bodyTop + .2); for (let i = 0; i < 8; i++) { const x = c[0] - R * .38 + i * R * .11; q.beginPath(); q.moveTo(x, c[1]); q.lineTo(x + s * R * .03, c[1] + R * .5); q.lineWidth = R * .075; q.strokeStyle = INK; q.stroke(); q.lineWidth = R * .045; q.strokeStyle = '#e8bd45'; q.stroke(); }
      paint(q, () => ell(q, c[0], c[1], R * .46, R * .17, s * .25), '#f0cf5c', R, .04); q.fillStyle = 'rgba(255,248,210,.7)'; ell(q, c[0] - s * R * .08, c[1] - R * .05, R * .2, R * .05, s * .25); q.fill(); });
    // ---- curly hair behind the head (to the jaw), coat collar points, head, face, hair on top, sleep mask
    const hc = S(0, headY);
    const curls = []; for (let i = 0; i < 17; i++) { const a = Math.PI * (.82 + 1.36 * i / 16); curls.push([hc[0] + Math.cos(a) * R * 1.12, hc[1] - R * .1 + Math.sin(a) * R * 1.02, R * (.34 + (i % 3) * .05)]); }
    q.fillStyle = INK; curls.forEach(([x, y, r]) => { ell(q, x, y, r + R * .05, r + R * .05); q.fill(); }); q.fillStyle = '#1a1620'; curls.forEach(([x, y, r]) => { ell(q, x, y, r, r); q.fill(); });
    q.strokeStyle = '#3a3546'; q.lineWidth = R * .035; curls.forEach(([x, y, r]) => { q.beginPath(); q.arc(x - r * .15, y - r * .1, r * .5, 3.5, 5.4); q.stroke(); });
    [-1, 1].forEach(s => paint(q, () => sp(q, [S(s * .5, bodyTop + .1), S(s * 1.18, headY + .05), S(s * 1.25, bodyTop - .15), S(s * 1.05, bodyTop + .25)], .2), '#f4f2f8', R));
    const head = () => ell(q, hc[0], hc[1], R * 1.05, R * .93);
    paint(q, head, L.skin, R);
    // face: the creator's simple features, bored half-lidded
    const blink = (t * 1.3) % 3.7 < .1;
    [-1, 1].forEach(s => { const ex0 = hc[0] + s * R * .36, ey = hc[1] + R * .02;
      if (!blink) { q.save(); ell(q, ex0, ey, R * .17, R * .21); q.clip(); q.fillStyle = '#f8f6f0'; q.fill(); q.fillStyle = '#2a1a14'; ell(q, ex0 + s * R * .02, ey + R * .05, R * .1, R * .13); q.fill(); q.fillStyle = '#fff'; ell(q, ex0 - R * .03, ey - R * .02, R * .03, R * .03); q.fill();
        q.fillStyle = L.skinSh; q.fillRect(ex0 - R * .2, ey - R * .25, R * .4, R * (ex === 'stern' ? .2 : .22)); q.restore(); }
      q.lineWidth = R * .06; q.strokeStyle = INK; q.beginPath(); q.moveTo(ex0 - R * .19, ey - R * .02 + (ex === 'stern' ? s * R * .03 : 0)); q.lineTo(ex0 + R * .19, ey - R * .02 - (ex === 'stern' ? s * R * .03 : 0)); q.stroke();
      q.lineWidth = R * .07; q.beginPath(); q.moveTo(ex0 - R * .2, ey - R * .3 + (ex === 'stern' ? s * R * .06 : 0)); q.lineTo(ex0 + R * .18, ey - R * .3 - (ex === 'stern' ? s * R * .02 : 0)); q.stroke(); });
    q.fillStyle = INK; q.beginPath(); q.roundRect(hc[0] - R * .16, hc[1] + R * .5, R * .32, R * .07, R * .03); q.fill();
    // curls over the top of the head, then the sleep mask band with printed eyes
    q.save(); head(); q.clip(); q.fillStyle = '#1a1620'; q.fillRect(hc[0] - R * 1.2, hc[1] - R * 1.2, R * 2.4, R * .55); q.restore();
    const band = () => sp(q, [S(-1.04, headY - .62), S(0, headY - .74), S(1.04, headY - .62), S(1.02, headY - .3), S(0, headY - .4), S(-1.02, headY - .3)], .25);
    band(); q.fillStyle = '#6a9a72'; q.fill(); q.save(); band(); q.clip(); q.strokeStyle = 'rgba(30,70,40,.55)'; q.lineWidth = R * .03; for (let i = -6; i <= 6; i++) { q.beginPath(); q.moveTo(hc[0] + i * R * .22, hc[1] - R * .8); q.lineTo(hc[0] + i * R * .22 + R * .36, hc[1] - R * .25); q.moveTo(hc[0] + i * R * .22, hc[1] - R * .25); q.lineTo(hc[0] + i * R * .22 + R * .36, hc[1] - R * .8); q.stroke(); } q.restore();
    band(); q.lineWidth = R * .045; q.strokeStyle = INK; q.stroke();
    [-1, 1].forEach(s => { ell(q, hc[0] + s * R * .3, hc[1] - R * .51, R * .14, R * .08); q.fillStyle = '#f6f4ea'; q.fill(); q.lineWidth = R * .025; q.stroke(); ell(q, hc[0] + s * R * .3, hc[1] - R * .51, R * .035, R * .035); q.fillStyle = INK; q.fill(); });
    // ---- composite: warm rim light (the silhouette shifted left, tinted), then the figure
    const rim = document.createElement('canvas'); rim.width = W; rim.height = H; const rq = rim.getContext('2d');
    rq.drawImage(off, 0, 0); rq.globalCompositeOperation = 'source-in'; rq.fillStyle = L.rim; rq.fillRect(0, 0, W, H);
    g.save(); g.translate(-W / 2, -(H - R * .4));
    g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(W / 2, H - R * .4, R * 1.9, R * .22, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(rim, -R * .07, -R * .03); g.drawImage(off, 0, 0); g.restore();
  };
})();
