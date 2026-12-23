// Shapes lifted from the reference creator's suited character (docs/ref/up2/ref.mp4 @31.6 s): outline points measured
// from the frame, in head half-widths (R), origin between the feet on the ground, y down. Drawn as smooth splines.
(function () {
  const SH = window.CREATOR_SHAPES = {"head": [[-0.562, -6.588], [-0.775, -6.288], [-1.0, -6.075], [-0.95, -5.55], [-0.838, -5.275], [-0.6, -5.0], [0.412, -5.0], [0.725, -5.262], [0.8, -5.45], [0.938, -5.538], [0.975, -5.788], [0.788, -6.188], [0.45, -6.538], [0.262, -6.525], [0.025, -6.65]], "body": [[-0.712, -5.2], [-0.625, -5.05], [-0.638, -4.938], [-0.888, -4.9], [-1.15, -4.625], [-1.312, -4.262], [-1.4, -3.875], [-1.35, -2.988], [-1.138, -2.825], [-0.925, -2.825], [-0.862, -2.725], [1.05, -2.725], [0.95, -3.088], [1.062, -3.362], [1.062, -3.9], [1.112, -4.0], [1.038, -4.062], [0.975, -4.412], [0.688, -4.862], [0.462, -4.912], [0.475, -5.025], [0.612, -5.188]], "hair": [[-0.85, -6.062], [-0.788, -6.012], [-0.675, -6.088], [-0.562, -5.975], [-0.388, -6.088], [-0.338, -6.012], [-0.462, -5.95], [-0.45, -5.875], [-0.212, -5.838], [-0.1, -5.9], [0.138, -5.625], [0.312, -5.712], [0.55, -5.625], [0.675, -5.738], [0.888, -5.65], [0.962, -5.75], [0.788, -6.162], [0.525, -6.462], [0.438, -6.525], [0.262, -6.525], [0.025, -6.65], [-0.4, -6.625], [-0.562, -6.562], [-0.588, -6.438]], "hands": [[-1.021, -3.217, 0.225], [0.727, -3.121, 0.25], [-0.177, -2.715, 0.163], [0.879, -2.695, 0.331]]};
  // legs measured by hand (the caption covers them in the frame): wide stance, long and thin
  SH.legs = [[[-.96, -2.8], [-.36, -2.8], [-.48, -.14], [-.92, -.14]], [[-.06, -2.8], [.52, -2.8], [.46, -.14], [.04, -.14]]];
  SH.face = { cx: .04, cy: -6.04, rx: .894, ry: .79 };
  const INK = '#120a1c';
  function sp(g, P, R, t = .5) { const n = P.length, Q = P.map(p => [p[0] * R, p[1] * R]); g.beginPath(); g.moveTo(Q[0][0], Q[0][1]);
    for (let i = 0; i < n; i++) { const p0 = Q[(i - 1 + n) % n], p1 = Q[i], p2 = Q[(i + 1) % n], p3 = Q[(i + 2) % n];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3, p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3, p2[0], p2[1]); } g.closePath(); }
  function inner(g, path, col, dx, dy, blur) { g.save(); path(); g.clip(); path(); g.rect(-1e5, -1e5, 2e5, 2e5); g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = '#000'; g.fill('evenodd'); g.restore(); }
  function paint(g, path, fill, R, shade = .4, lw = .03) { path(); g.fillStyle = fill; g.fill(); if (shade) inner(g, path, 'rgba(10,0,25,' + shade + ')', -R * .2, -R * .1, R * .3); if (lw) { path(); g.lineWidth = R * lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); } }
  window.CREATOR_DRESS = window.CREATOR_DRESS || {};
  // the creator's own character, used to verify the shapes: blond hair over one eye, dark suit, pale shirt, dark tie
  CREATOR_DRESS.suitBlond = { suit: '#1d1a3e', pants: '#1c1838', skin: '#f5d8ab', hair: '#f2c418', shirt: '#9fb8e0', tie: '#120a1c', rim: '#ffa040', edge: '#8a9ac8' };
  // the curly-haired admiral on the creator's exact construction: purple sleeves are the block's sides, a white vest in
  // the middle, white trousers, curls round the head, the green sleep mask, a white cape with a tall collar, gold epaulettes
  CREATOR_DRESS.iceSuit = { suit: '#4c2a74', pants: '#eeecf4', skin: '#8a5a3c', hair: '#18141e', shirt: '#4c2a74', tie: '#f2c63c', rim: '#ffa040', edge: '#b4bfe0', vest: '#f2f0f7', cape: '#f4f2f8', lining: '#262438',
    before(q, R, SH, K) { // cape behind: the block's outline widened and dropped to mid-calf
      const C = SH.body.map(([x, y]) => [x * 1.12, y < -4 ? y : y + (y + 4) * 1.35]); K.paint(q, () => K.sp(q, C, R, .45), this.cape, R, .3);
      K.sp(q, C.map(([x, y]) => [x * .72, y + .15]), R, .45); q.fillStyle = this.lining; q.fill();
      const cs = []; const hy = -6.05; for (let i = 0; i < 17; i++) { const a = Math.PI * (.82 + 1.36 * i / 16); cs.push([Math.cos(a) * 1.12, hy - .05 + Math.sin(a) * 1.0, .33 + (i % 3) * .05]); }
      q.fillStyle = K.INK; cs.forEach(([x, y, r]) => { q.beginPath(); q.arc(x * R, y * R, (r + .05) * R, 0, 7); q.fill(); });
      q.fillStyle = this.hair; cs.forEach(([x, y, r]) => { q.beginPath(); q.arc(x * R, y * R, r * R, 0, 7); q.fill(); });
      q.strokeStyle = '#45405a'; q.lineWidth = R * .04; cs.forEach(([x, y, r]) => { [.55, .3].forEach(f => { q.beginPath(); q.arc((x - r * .1) * R, (y - r * .05) * R, r * f * R, 3.4, 5.6); q.stroke(); }); }); },
    after(q, R, SH, K) { const body = () => K.sp(q, SH.body, R, .45);
      // white vest in the middle of the block (the purple sides read as the resting sleeves), V, tie, buttons
      q.save(); body(); q.clip(); K.sp(q, SH.body.map(([x, y]) => [x * .66 + .02, y]), R, .45); q.fillStyle = this.vest; q.fill();
      K.inner(q, () => K.sp(q, SH.body.map(([x, y]) => [x * .66 + .02, y]), R, .45), 'rgba(30,10,60,.35)', -R * .16, 0, R * .25);
      q.lineWidth = R * .035; q.strokeStyle = K.INK; q.stroke();
      K.sp(q, [[-.36, -5.45], [.38, -5.45], [.02, -4.6]], R, .1); q.fillStyle = this.shirt; q.fill(); K.sp(q, [[-.07, -5.4], [.09, -5.4], [.13, -4.78], [.02, -4.62], [-.09, -4.78]], R, .1); q.fillStyle = this.tie; q.fill(); q.lineWidth = R * .025; q.stroke();
      q.fillStyle = '#3a1d5c'; [0, 1, 2, 3].forEach(k => { q.beginPath(); q.arc(-.22 * R, (-4.4 + k * .33) * R, .055 * R, 0, 7); q.fill(); }); q.restore();
      // fists back on top (dark-skinned), epaulettes on the shoulder peaks, collar points
      SH.hands.slice(0, 2).forEach(([x, y, r]) => K.paint(q, () => { q.beginPath(); q.ellipse(x * R, y * R, r * R, r * R * .92, 0, 0, 7); }, this.skin, R, .25));
      [-1, 1].forEach(s => { const cx = s * .92 * R, cy = -5.25 * R; for (let i = 0; i < 8; i++) { const x = cx - R * .36 + i * R * .1; q.beginPath(); q.moveTo(x, cy); q.lineTo(x + s * R * .03, cy + R * .48); q.lineWidth = R * .07; q.strokeStyle = K.INK; q.stroke(); q.lineWidth = R * .042; q.strokeStyle = '#e8bd45'; q.stroke(); }
        K.paint(q, () => { q.beginPath(); q.ellipse(cx, cy, R * .42, R * .16, s * .25, 0, 7); }, '#f0cf5c', R, .2, .035); });
      [-1, 1].forEach(s => K.paint(q, () => K.sp(q, [[s * .42, -5.6], [s * 1.12, -6.25], [s * 1.18, -5.45], [s * .9, -5.25]], R, .2), this.cape, R, .25));
      // head (skin) over the collar, face, curls on top, sleep mask with printed eyes
      const head = () => K.sp(q, SH.head, R, .5); K.paint(q, head, this.skin, R, .3);
      q.save(); head(); q.clip(); q.fillStyle = this.hair; q.fillRect(-1.3 * R, -7.4 * R, 2.6 * R, .62 * R); q.restore();
      const mask = () => K.sp(q, [[-1.0, -6.62], [0, -6.74], [1.0, -6.62], [.98, -6.32], [0, -6.4], [-.98, -6.32]], R, .25); mask(); q.fillStyle = '#6a9a72'; q.fill();
      q.save(); mask(); q.clip(); q.strokeStyle = 'rgba(30,70,40,.55)'; q.lineWidth = R * .03; for (let i = -6; i <= 6; i++) { q.beginPath(); q.moveTo(i * R * .22, -6.8 * R); q.lineTo((i * .22 + .34) * R, -6.25 * R); q.moveTo(i * R * .22, -6.25 * R); q.lineTo((i * .22 + .34) * R, -6.8 * R); q.stroke(); } q.restore();
      mask(); q.lineWidth = R * .04; q.strokeStyle = K.INK; q.stroke();
      [-1, 1].forEach(s => { q.beginPath(); q.ellipse(s * .3 * R, -6.52 * R, .13 * R, .075 * R, 0, 0, 7); q.fillStyle = '#f6f4ea'; q.fill(); q.lineWidth = R * .022; q.stroke(); q.beginPath(); q.arc(s * .3 * R, -6.52 * R, .033 * R, 0, 7); q.fillStyle = K.INK; q.fill(); });
      [-1, 1].forEach(s => { const ex = (s * .36 + .02) * R, ey = -6.0 * R;
        q.save(); q.beginPath(); q.ellipse(ex, ey, .15 * R, .19 * R, 0, 0, 7); q.clip(); q.fillStyle = '#f8f6f0'; q.fill(); q.fillStyle = '#2a1a14'; q.beginPath(); q.ellipse(ex, ey + .05 * R, .09 * R, .12 * R, 0, 0, 7); q.fill(); q.fillStyle = '#6e4530'; q.fillRect(ex - .2 * R, ey - .24 * R, .4 * R, .21 * R); q.restore();
        q.lineWidth = R * .055; q.strokeStyle = K.INK; q.beginPath(); q.moveTo(ex - .17 * R, ey - .03 * R); q.lineTo(ex + .17 * R, ey - .03 * R); q.stroke();
        q.lineWidth = R * .065; q.beginPath(); q.moveTo(ex - .18 * R, ey - .3 * R); q.lineTo(ex + .17 * R, ey - .3 * R); q.stroke(); });
      q.fillStyle = K.INK; q.beginPath(); q.roundRect(-.12 * R, -5.6 * R, .28 * R, .065 * R, .03 * R); q.fill(); } };
  window.creatorFig = function (g, o = {}) { const R = o.R || 80, D = CREATOR_DRESS[o.dress || 'suitBlond'];
    const W = R * 8, H = R * 9, off = document.createElement('canvas'); off.width = W; off.height = H; const q = off.getContext('2d'); q.translate(W / 2, H - R * .3);
    if (o.before) o.before(q, R, SH, { sp, paint, inner, INK }); if (D.before) D.before(q, R, SH, { sp, paint, inner, INK });
    SH.legs.forEach(L => paint(q, () => sp(q, L, R, .2), D.pants, R, .3));
    const body = () => sp(q, SH.body, R, .45); paint(q, body, D.suit, R, .35);
    q.save(); body(); q.clip(); sp(q, [[-.32, -5.3], [.32, -5.3], [.02, -4.55]], R, .1); q.fillStyle = D.shirt; q.fill(); sp(q, [[-.07, -5.25], [.09, -5.25], [.12, -4.7], [.02, -4.55], [-.08, -4.7]], R, .1); q.fillStyle = D.tie; q.fill(); q.restore();
    SH.hands.slice(0, 2).forEach(([x, y, r]) => paint(q, () => { q.beginPath(); q.ellipse(x * R, y * R, r * R, r * R * .92, 0, 0, 7); }, D.skin, R, .25));
    if (!o.dress || o.dress === 'suitBlond') { paint(q, () => sp(q, SH.head, R, .5), D.skin, R, .25);
      paint(q, () => sp(q, SH.hair, R, .5), D.hair, R, .2);
      q.save(); sp(q, SH.hair, R, .5); q.clip(); q.strokeStyle = 'rgba(150,90,0,.6)'; q.lineWidth = R * .035; for (let k = 1; k < 6; k++) { q.beginPath(); q.ellipse(.75 * R, -6.95 * R, k * .26 * R, k * .2 * R, -.3, 2.2, 4.4); q.stroke(); } q.restore();
      q.fillStyle = '#2a3a7a'; q.beginPath(); q.ellipse(-.48 * R, -6.0 * R, .13 * R, .11 * R, 0, 0, 7); q.fill(); q.fillStyle = INK; q.fillRect(-.12 * R, -5.62 * R, .26 * R, .07 * R); }
    if (D.after) D.after(q, R, SH, { sp, paint, inner, INK }); if (o.after) o.after(q, R, SH, { sp, paint, inner, INK });
    // ---- the creator's render: a cut-out card with thickness, a thick brushy outer outline, soft shadow masses, grain, scene tint
    const tint = (src, col) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); return c; };
    // big soft shadow mass on the side away from the key light + a warm/cool scene cast, kept inside the figure
    const sh = document.createElement('canvas'); sh.width = W; sh.height = H; const sx = sh.getContext('2d'); sx.drawImage(off, 0, 0); sx.globalCompositeOperation = 'multiply';
    const gr = sx.createLinearGradient(W * .3, 0, W * .75, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(150,130,190,1)'); sx.fillStyle = gr; sx.fillRect(0, 0, W, H);
    const vg = sx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, o.top || '#e6e4ff'); vg.addColorStop(1, o.bottom || '#ffe0d0'); sx.fillStyle = vg; sx.fillRect(0, 0, W, H);
    // film grain
    const ns = sx.createImageData(W, H); for (let i = 0; i < ns.data.length; i += 4) { const v = Math.random() * 255; ns.data[i] = ns.data[i + 1] = ns.data[i + 2] = v; ns.data[i + 3] = 34; }
    const nc = document.createElement('canvas'); nc.width = W; nc.height = H; nc.getContext('2d').putImageData(ns, 0, 0); sx.globalCompositeOperation = 'soft-light'; sx.drawImage(nc, 0, 0); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(off, 0, 0);
    const ink = tint(off, INK), edge = tint(off, D.edge || '#b9c3e0'), hot = tint(off, D.rim);
    g.save(); g.translate(-W / 2, -(H - R * .3)); g.globalAlpha = o.alpha ?? 1;
    // thick outer outline: the silhouette in ink, stamped round the figure
    const ow = R * .045; for (let a = 0; a < 12; a++) g.drawImage(ink, Math.cos(a / 12 * 6.283) * ow, Math.sin(a / 12 * 6.283) * ow);
    // card thickness: a lighter edge band to the right, then the warm hot line on its outer rim
    for (let k = 1; k <= 6; k++) g.drawImage(k === 6 ? hot : edge, R * .016 * k + ow, R * .004 * k);
    for (let a = 0; a < 12; a++) g.drawImage(ink, Math.cos(a / 12 * 6.283) * ow * .6, Math.sin(a / 12 * 6.283) * ow * .6);
    g.drawImage(sh, 0, 0); g.restore(); };
})();
