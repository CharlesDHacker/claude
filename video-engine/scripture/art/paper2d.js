// Paper-doll anime characters (the anime-explainer reference base style), drawn on a card each frame:
//   a big round head (~1/3 of the height) sitting straight on the body, a small simple face low on the head,
//   a flat hair cap with a jagged sawtooth edge, a wide rectangular torso printed with the outfit pattern,
//   thick sleeve-tube arms with round mitten hands, short chunky block legs, small rounded feet, dark ink outline (the engine adds the white sticker rim).
// 3D props (hats, weapons, masks) attach at the anchors written to o.__anch. Units: feet at y=0, top of head at about y=-1000.
const PAPER = window.PAPER = window.PAPER || {};
(function () {
  const K = '#17111c', LW = 9;
  const P = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const ink = (g, col, w = LW) => { if (col) { g.fillStyle = col; g.fill(); } g.lineWidth = w; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); };
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  const lerp = (a, b, k) => a + (b - a) * k, eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // fabric patterns, clipped to the current path
  function pattern(g, kind, c1, c2, box) { if (!kind) return; const [x0, y0, x1, y1] = box; g.save(); g.clip();
    if (kind === 'checker') { const s = 46; for (let y = y0 - s; y < y1 + s; y += s) for (let x = x0 - s; x < x1 + s; x += s) if (((Math.round((x - x0) / s) + Math.round((y - y0) / s)) & 1) === 0) { g.fillStyle = c2; g.fillRect(x, y, s, s); } }
    if (kind === 'clouds') { g.fillStyle = c2; for (let y = y0; y < y1 + 60; y += 70) for (let x = x0 + ((y / 70) % 2) * 40; x < x1 + 60; x += 84) { [[0, 0, 18], [16, -8, 20], [34, 0, 16], [17, 6, 18]].forEach(([dx, dy, r]) => { circ(g, x + dx, y + dy, r); g.fill(); }); } }
    if (kind === 'stripes') { g.fillStyle = c2; for (let x = x0 - 40; x < x1 + 40; x += 44) g.fillRect(x, y0, 18, y1 - y0); }
    if (kind === 'dots') { g.fillStyle = c2; for (let y = y0; y < y1; y += 40) for (let x = x0 + ((y / 40) % 2) * 20; x < x1; x += 40) { circ(g, x, y, 7); g.fill(); } }
    if (kind === 'flowers') { g.fillStyle = c2; for (let y = y0; y < y1; y += 64) for (let x = x0 + ((y / 64) % 2) * 32; x < x1; x += 64) for (let k = 0; k < 5; k++) { circ(g, x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7); g.fill(); } }
    if (kind === 'scales') { g.strokeStyle = c2; g.lineWidth = 5; for (let y = y0; y < y1 + 30; y += 30) for (let x = x0 + ((y / 30) % 2) * 22; x < x1 + 44; x += 44) { g.beginPath(); g.arc(x, y, 22, 0, Math.PI); g.stroke(); } }
    g.restore(); }

  // the face: small eyes and mouth, set low on the head
  function face(g, F, hx, hy, R, o, t) { const ex = o.expr || 'neutral', blink = (t + (o.ph || 0)) % 3.6 < .11 && !['happy', 'laugh', 'closed'].includes(ex), lx = (o.look ? o.look[0] : 0) * 10;
    const ey = hy + R * .06, dx = R * (F.eyeGap || .38), mo = o.talk || 0, eyeT = F.eyes || 'almond';
    if (F.blush) [-1, 1].forEach(s => { ell(g, hx + s * R * .52, ey + R * .3, 26, 12); g.fillStyle = 'rgba(240,110,120,.45)'; g.fill(); });
    [-1, 1].forEach(s => { const x = hx + s * dx; g.lineCap = 'round';
      if (blink || ex === 'closed') { g.beginPath(); g.moveTo(x - 24, ey + 2); g.quadraticCurveTo(x, ey + 12, x + 24, ey + 2); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); return; }
      if (ex === 'happy' || ex === 'laugh') { g.beginPath(); g.moveTo(x - 24, ey + 8); g.quadraticCurveTo(x, ey - 20, x + 24, ey + 8); g.lineWidth = 9; g.strokeStyle = K; g.stroke(); return; }
      if (ex === 'strain' || ex === 'hurt') { g.beginPath(); g.moveTo(x - s * 22, ey - 18); g.lineTo(x + s * 16, ey); g.lineTo(x - s * 22, ey + 18); g.lineWidth = 9; g.strokeStyle = K; g.stroke(); return; }
      if (ex === 'shock') { circ(g, x, ey, 22); ink(g, '#ffffff', 6); circ(g, x, ey, 6); g.fillStyle = K; g.fill(); return; }
      if (eyeT === 'dot') { ell(g, x + lx, ey, 9, 13); g.fillStyle = K; g.fill(); return; }
      // almond eye with a coloured iris and a highlight; anger/smugness lower the lid
      const lid = ex === 'angry' ? .45 : ex === 'smug' || ex === 'tired' ? .4 : ex === 'serious' ? .7 : 1;
      g.save(); ell(g, x, ey, 24, 21 * lid + 2); g.fillStyle = '#fbf6ee'; g.fill(); g.clip(); circ(g, x + lx * .6, ey + 2, 19); g.fillStyle = F.iris || '#3a2414'; g.fill(); circ(g, x + lx * .6, ey + 2, 7); g.fillStyle = K; g.fill(); circ(g, x + lx * .6 - 5, ey - 5, 4); g.fillStyle = '#ffffff'; g.fill(); g.restore();
      ell(g, x, ey, 24, 21 * lid + 2); g.lineWidth = 4; g.strokeStyle = K; g.stroke(); g.beginPath(); g.moveTo(x - s * 28, ey - 10 * lid); g.quadraticCurveTo(x, ey - 30 * lid - 2, x + s * 30, ey - 16 * lid + 2); g.lineWidth = 11; g.stroke();
      if (F.lashes) { g.beginPath(); g.moveTo(x + s * 28, ey - 18 * lid); g.lineTo(x + s * 40, ey - 28 * lid); g.lineWidth = 6; g.stroke(); } });
    // brows only when they matter
    if (ex === 'angry' || ex === 'serious' || ex === 'worry' || ex === 'sad' || ex === 'shock') [-1, 1].forEach(s => { const x = hx + s * dx, tilt = ex === 'angry' || ex === 'serious' ? 1 : -1; g.beginPath(); g.moveTo(x - s * 26, ey - 40 + tilt * s * -0 - (tilt > 0 ? -6 : 6) * 1); g.lineTo(x + s * 26, ey - 46 - tilt * 6 * 1); g.lineWidth = 8; g.strokeStyle = F.brow || K; g.stroke(); });
    const my = hy + R * .46; g.lineWidth = 7; g.strokeStyle = K; g.lineCap = 'round';
    if (ex === 'strain' || ex === 'grit') { g.beginPath(); g.roundRect(hx - 40, my - 14, 80, 28, 6); ink(g, '#ffffff', 6); g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(hx - 40 + i * 16, my - 14); g.lineTo(hx - 40 + i * 16, my + 14); } g.moveTo(hx - 40, my); g.lineTo(hx + 40, my); g.lineWidth = 3; g.stroke(); }
    else if (mo > .1 || ex === 'shock' || ex === 'laugh' || ex === 'shout') { const o2 = Math.max(mo, ex === 'shock' ? .7 : ex === 'laugh' || ex === 'shout' ? .9 : 0), w = ex === 'shock' ? 16 : 30, h = 8 + o2 * 30;
      g.beginPath(); if (ex === 'laugh' || ex === 'shout' || ex === 'happy') { g.moveTo(hx - w, my - 6); g.lineTo(hx + w, my - 6); g.quadraticCurveTo(hx + w, my + h, hx, my + h); g.quadraticCurveTo(hx - w, my + h, hx - w, my - 6); } else g.ellipse(hx, my + h * .25, w * .8, h * .6, 0, 0, 7); ink(g, '#5a1a20', 6); }
    else if (ex === 'sad' || ex === 'worry') { g.beginPath(); g.moveTo(hx - 18, my + 6); g.quadraticCurveTo(hx, my - 8, hx + 18, my + 6); g.stroke(); }
    else if (ex === 'smug') { g.beginPath(); g.moveTo(hx - 20, my); g.quadraticCurveTo(hx + 4, my + 12, hx + 24, my - 8); g.stroke(); }
    else if (ex === 'neutral' || ex === 'serious' || ex === 'angry') { g.beginPath(); g.moveTo(hx - 14, my + 2); g.lineTo(hx + 14, my + 2); g.stroke(); }
    else { g.beginPath(); g.moveTo(hx - 22, my - 2); g.quadraticCurveTo(hx, my + 16, hx + 22, my - 2); g.stroke(); }
    // marks: the stitched scar under the left eye, freckles, a scar through one eye, a forehead mark
    if (F.scar === 'stitch') { const sx = hx - dx, sy = ey + 40; g.strokeStyle = '#a8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx - 20, sy); g.lineTo(sx + 20, sy - 4); [-8, 8].forEach(d => { g.moveTo(sx + d - 3, sy - 12); g.lineTo(sx + d + 3, sy + 9); }); g.stroke(); }
    if (F.freckles) [-1, 1].forEach(s => [[-12, 0], [0, 8], [12, -2]].forEach(([a, b]) => { circ(g, hx + s * dx + a, ey + 42 + b, 4); g.fillStyle = '#b05a3a'; g.fill(); }));
    if (F.scar === 'eye') { g.strokeStyle = '#8a2a24'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + dx - 6, ey - 52); g.lineTo(hx + dx + 8, ey + 42); g.stroke(); }
    if (o.sweat) { const x = hx + R * .78, y = hy - R * .3; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 20, y, x, y + 14); g.quadraticCurveTo(x - 20, y, x, y - 30); ink(g, '#9ad8ff', 4); }
    if (o.tears) [-1, 1].forEach(s => { g.fillStyle = 'rgba(130,200,255,.9)'; g.fillRect(hx + s * dx - 8, ey + 16, 16, 70); }); }

  // the hair: a flat cap with a jagged sawtooth outline; styles change the silhouette and the fringe
  function sawPath(g, pts, amp, step) { g.beginPath(); for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step)), nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
      for (let k = 0; k < n; k++) { const u = k / n, u2 = (k + .5) / n; if (i === 0 && k === 0) g.moveTo(x0, y0); else g.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); g.lineTo(x0 + (x1 - x0) * u2 + nx * amp, y0 + (y1 - y0) * u2 + ny * amp); } } g.closePath(); }
  function hair(g, S, hx, hy, R, back) { const H = S.hair || {}, col = H.col || '#1a141c', st = H.style || 'short', amp = H.jag ?? 5, step = H.step ?? 90;
    const arc = (a0, a1, r, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; });
    if (back) { if (st === 'long' || st === 'tied') { const L = R * (H.len || 1.6); sawPath(g, [...arc(Math.PI * .95, Math.PI * 2.05, R * 1.08, 14), [hx + R * 1.02, hy + L], [hx - R * 1.02, hy + L]], amp * .7, step); ink(g, shade(col, .85)); }
      if (st === 'spiky' || st === 'wild') { const pts = [], n = st === 'wild' ? 9 : 7; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (.88 + 1.24 * i / (n * 2)), r = i % 2 ? R * 1.04 : R * (1.22 + ((i * 7) % 5) * .025); pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); } P(g, [[hx - R * .98, hy + R * .3], ...pts, [hx + R * .98, hy + R * .3]]); ink(g, col); }
      if (st === 'bun') { circ(g, hx, hy - R * 1.05, R * .38); ink(g, col); } return; }
    // front cap: covers the top of the head down to a fringe line, sides come down past the ears
    const fy = hy - R * (H.fringe ?? .1), side = R * (H.side ?? .45);
    const cap = [...arc(Math.PI * .97, Math.PI * 2.03, R * 1.04, 18), [hx + R * 1.0, hy + side]];
    const fr = st === 'swept' ? [[hx + R * .9, hy + R * .35], [hx + R * .1, fy + R * .1], [hx - R * .5, fy - R * .05], [hx - R * .98, fy + R * .05]]
      : st === 'buzz' ? [[hx + R * .9, hy - R * .3], [hx, hy - R * .42], [hx - R * .9, hy - R * .3]]
      : [[hx + R * .92, hy + R * .3], [hx + R * .7, fy - R * .05], [hx + R * .52, fy + R * .1], [hx + R * .2, fy - R * .3], [hx - R * .05, fy + R * .05], [hx - R * .3, fy - R * .25], [hx - R * .6, fy + R * .12], [hx - R * .8, fy - R * .02], [hx - R * .94, hy + R * .3]];
    sawPath(g, [...cap, ...fr, [hx - R * 1.0, hy + side]], amp, step); ink(g, col);
    g.save(); g.clip(); g.strokeStyle = shade(col, 1.35); g.lineWidth = 6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(hx + i * R * .22, hy - R * .95); g.quadraticCurveTo(hx + i * R * .26, hy - R * .6, hx + i * R * .3, fy + R * .05); g.stroke(); } g.restore();
    if (S.headband) { g.beginPath(); g.rect(hx - R * 1.02, hy - R * .52, R * 2.04, R * .2); ink(g, S.headband, 6); } }

  // 2D arm poses: per arm [shoulder angle from straight down (+ = out/up), elbow bend (+ = outward, - = across the body)] (index 0 = right arm, on the viewer's left)
  const POSE = { idle: [[.12, -.25], [.12, -.25]], hips: [[.85, -2.0], [.85, -2.0]], wave: [[2.55, .4], [.12, -.25]], point: [[1.5, -.05], [.12, -.25]], up: [[2.7, .15], [2.7, .15]], cheer: [[2.65, .2], [.12, -.25]],
    fists: [[.35, -2.0], [.35, -2.0]], punch: [[1.6, 0], [.4, -2.1]], cross: [[.3, -2.25], [.35, -2.15]], cheeks: [[.3, -2.65], [.3, -2.65]], chin: [[.25, -2.75], [.3, -2.1]], hold: [[.4, -1.25], [.12, -.25]], show: [[1.1, -.7], [.12, -.25]],
    sword: [[2.9, .25], [.3, -.6]], slash: [[1.25, -.3], [.5, .4]], grab: [[1.3, -.25], [1.3, -.25]], strain: [[.3, .25], [.3, .25]], shrug: [[.9, 1.1], [.9, 1.1]], sad: [[.04, -.1], [.04, -.1]], eat: [[.25, -2.55], [.35, -1.9]], reach: [[1.65, -.1], [.12, -.25]], face: [[.25, -2.85], [.12, -.25]], hug: [[1.1, -1.5], [1.1, -1.5]] };

  window.paper2D = function (g, o) { const S = typeof o.c === 'string' ? PAPER[o.c] : o.c, t = o.t || 0, ph = o.ph || 0, skin = S.skin || '#f4e2cc';
    const R = 136 * (S.headS || 1), legH = S.legH || 470, torTop = -(legH + 255 * (S.torsoS || 1)), torW = 168 * (S.build || 1), coatHem = S.coat ? -legH * (S.coatLen ?? .32) : -legH + 14;
    const pa = POSE[o.arms] || POSE.idle, pb = o.arms2 ? POSE[o.arms2] || POSE.idle : null, k = pb && o.mix != null ? eio(Math.min(1, Math.max(0, o.mix))) : 0;
    const Q = [0, 1].map(i => [lerp(pa[i][0], pb ? pb[i][0] : pa[i][0], k), lerp(pa[i][1], pb ? pb[i][1] : pa[i][1], k)]); if (o.arms === 'wave' && k < .5) Q[0][1] += Math.sin(t * 9) * .35;
    const wk = o.walk ? t * (o.walkRate || 8) : null, sw = wk != null ? Math.sin(wk) : 0, bob = wk != null ? -Math.abs(Math.cos(wk)) * 14 : Math.sin(t * 1.9 + ph) * 2.5, hop = o.hop ? -Math.abs(Math.sin(t * 9)) * 50 * o.hop : 0;
    const top = S.top || {}, tc = top.col || '#2a6a3a', bc = (S.bottom && S.bottom.col) || '#24243a', legC = S.legCol || bc;
    g.save(); g.translate(o.x + (o.shake ? Math.sin(t * 50) * 8 * o.shake : 0), o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
    if (o.shadow !== false) { ell(g, 0, 4, 170, 22); g.fillStyle = 'rgba(20,10,24,.3)'; g.fill(); }
    g.translate(0, bob + hop); if (o.lean) { g.translate(0, -legH); g.rotate(o.lean); g.translate(0, legH); }
    // legs: short chunky blocks (trousers, leg wraps or bare skin) with small rounded feet
    [-1, 1].forEach((sd, i) => { const s2 = wk != null ? (i ? sw : -sw) : 0, lift = wk != null ? Math.max(0, -Math.cos(wk + i * Math.PI)) * 24 : 0; g.save(); g.translate(sd * 56, -legH); g.rotate(s2 * .3);
      const lw = 50, L = legH - lift; P(g, [[-lw, 0], [lw, 0], [lw * .9, L - 20], [-lw * .9, L - 20]]); ink(g, legC); if (S.legPat) pattern(g, S.legPat, legC, S.legPat2 || '#ffffff', [-lw, 0, lw, L]);
      if (S.legLow) { P(g, [[-lw * .9, L * .48], [lw * .9, L * .48], [lw * .86, L - 20], [-lw * .86, L - 20]]); ink(g, S.legLow); P(g, [[-lw, 0], [lw, 0], [lw * .95, L * .5], [-lw * .95, L * .5]]); ink(g, legC); }
      if (S.wraps) { P(g, [[-lw * .92, L * .45], [lw * .92, L * .45], [lw * .9, L - 20], [-lw * .9, L - 20]]); ink(g, S.wraps); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; for (let y = L * .5; y < L - 24; y += 22) { g.beginPath(); g.moveTo(-lw * .9, y); g.lineTo(lw * .9, y + 10); g.stroke(); } }
      if (S.cuffs) for (let c = 0; c < 2; c++) { g.beginPath(); g.roundRect(-lw * 1.08, L * (.44 + c * .08), lw * 2.16, L * .08, 10); ink(g, S.cuffs, 6); }
      ell(g, sd * 10, L - 14, lw * 1.1, 22); ink(g, S.shoes || '#3a2a22'); g.restore(); });
    // a long coat (haori) behind the arms; the torso rectangle
    const bodyP = () => P(g, [[-torW, torTop + 30], [-torW + 26, torTop], [torW - 26, torTop], [torW, torTop + 30], [torW * 1.04, coatHem], [-torW * 1.04, coatHem]]);
    bodyP(); ink(g, tc); pattern(g, top.pat, tc, top.pat2 || '#ffffff', [-torW * 1.1, torTop, torW * 1.1, coatHem]);
    bodyP(); g.save(); g.clip(); const H = coatHem - torTop;
    if (top.inner) { P(g, [[-torW * .38, torTop - 4], [torW * .38, torTop - 4], [torW * .32, coatHem + 10], [-torW * .32, coatHem + 10]]); ink(g, top.inner, 6); if (top.buttons) [.25, .42, .59].forEach(u => { circ(g, 0, torTop + H * u, 8); ink(g, '#e8c050', 4); }); }
    if (top.v) { P(g, [[-torW * .34, torTop - 4], [0, torTop + H * .5], [torW * .34, torTop - 4]]); ink(g, top.v, 6); }
    if (top.collar) { P(g, [[-torW * .4, torTop - 4], [-torW * .06, torTop + H * .32], [-torW * .2, torTop - 4]]); ink(g, top.collar, 5); P(g, [[torW * .4, torTop - 4], [torW * .06, torTop + H * .32], [torW * .2, torTop - 4]]); ink(g, top.collar, 5); }
    if (top.tie) { P(g, [[-12, torTop + 6], [12, torTop + 6], [18, torTop + H * .5], [0, torTop + H * .58], [-18, torTop + H * .5]]); ink(g, top.tie, 5); }
    if (top.chest) { g.strokeStyle = 'rgba(80,40,30,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, torTop + H * .18); g.lineTo(0, torTop + H * .55); g.moveTo(-torW * .6, torTop + H * .2); g.quadraticCurveTo(-torW * .3, torTop + H * .32, 0, torTop + H * .22); g.quadraticCurveTo(torW * .3, torTop + H * .32, torW * .6, torTop + H * .2); g.stroke(); }
    if (S.sash) { const y = S.sashY ?? torTop + H * .72; g.fillStyle = S.sash; g.fillRect(-torW * 1.1, y, torW * 2.2, 46); g.lineWidth = 6; g.strokeStyle = K; g.strokeRect(-torW * 1.2, y, torW * 2.4, 46); if (S.knot) { g.beginPath(); g.moveTo(0, y + 22); g.lineTo(-16, y + 80); g.moveTo(0, y + 22); g.lineTo(16, y + 80); g.lineWidth = 8; g.strokeStyle = shade(S.sash, .7); g.stroke(); } }
    if (S.belt) { const y = torTop + H * .8; g.fillStyle = S.belt; g.fillRect(-torW * 1.1, y, torW * 2.2, 30); g.fillStyle = '#e8c050'; g.fillRect(-22, y - 2, 44, 34); }
    if (S.coat) { g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.moveTo(-torW * .42, torTop); g.lineTo(-torW * .42, coatHem); g.moveTo(torW * .42, torTop); g.lineTo(torW * .42, coatHem); g.stroke(); }
    g.fillStyle = 'rgba(30,10,40,.12)'; g.fillRect(torW * .45, torTop, torW, H); g.restore(); bodyP(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
    // arms: thick sleeve tubes with a square cuff and a round mitten hand
    const shY = torTop + 40, sleeveW = 44 * (S.armS || 1), arm = i => { const sd = i ? 1 : -1, [a, b] = Q[i], swing = wk != null ? (i ? -sw : sw) * .35 : 0, aa = a + swing, s0 = [sd * (torW - 34), shY];
      const L1 = 168, L2 = 150, el = [s0[0] + Math.sin(aa) * sd * L1, s0[1] + Math.cos(aa) * L1], fa = aa + b, h = [el[0] + Math.sin(fa) * sd * L2, el[1] + Math.cos(fa) * L2];
      const seg = (p0, p1, w0, w1, col) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; P(g, [[p0[0] + nx * w0, p0[1] + ny * w0], [p1[0] + nx * w1, p1[1] + ny * w1], [p1[0] - nx * w1, p1[1] - ny * w1], [p0[0] - nx * w0, p0[1] - ny * w0]]); ink(g, col); pattern(g, top.pat, col, top.pat2 || '#ffffff', [Math.min(p0[0], p1[0]) - 60, Math.min(p0[1], p1[1]) - 60, Math.max(p0[0], p1[0]) + 60, Math.max(p0[1], p1[1]) + 60]); };
      const ac = top.sleeve === 'none' ? skin : tc; circ(g, s0[0], s0[1], sleeveW); ink(g, ac); circ(g, el[0], el[1], sleeveW * .95); ink(g, ac);
      seg(s0, el, sleeveW, sleeveW * .95, ac); seg(el, h, sleeveW * .95, sleeveW * (top.sleeve === 'none' ? .7 : 1.02), ac);
      circ(g, h[0] + (h[0] - el[0]) * .18, h[1] + (h[1] - el[1]) * .18, 40); ink(g, S.hands || skin); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(h[0] + (h[0] - el[0]) * .18, h[1] + (h[1] - el[1]) * .18, 22, -.3, 1.2); g.stroke();
      return [h[0] + (h[0] - el[0]) * .18, h[1] + (h[1] - el[1]) * .18]; };
    const behind = i => Q[i][1] > -1.2;   // arms that cross the body are drawn over it, others first
    let hR, hL; if (behind(0)) hR = arm(0); if (behind(1)) hL = arm(1);
    // head: hair behind, round head, ears, face, hair cap
    const hx = 0, hy = torTop - R * .92, tilt = (o.tilt || 0) + (o.look ? o.look[0] * .05 : 0);
    g.save(); g.translate(hx, hy + R); g.rotate(tilt); g.translate(-hx, -hy - R);
    hair(g, S, hx, hy, R, true);
    [-1, 1].forEach(sd => { ell(g, hx + sd * R * .98, hy + R * .12, 20, 30); ink(g, skin, 7); if (S.earrings) { g.beginPath(); g.rect(hx + sd * R * .98 - 12, hy + R * .3, 24, 40); ink(g, S.earrings, 5); } });
    circ(g, hx, hy, R); const gr = g.createRadialGradient(hx - R * .3, hy - R * .4, 10, hx, hy, R * 1.05); gr.addColorStop(0, shade(skin, 1.05)); gr.addColorStop(.75, skin); gr.addColorStop(1, shade(skin, .9)); g.fillStyle = gr; g.fill(); g.lineWidth = LW + 2; g.strokeStyle = K; g.stroke();
    face(g, Object.assign({}, S.face || {}), hx, hy, R, o, t);
    hair(g, S, hx, hy, R, false);
    if (S.mark) { g.save(); circ(g, hx, hy, R - 4); g.clip(); g.fillStyle = S.mark; g.beginPath(); g.moveTo(hx - R * .5, hy - R * .55); g.quadraticCurveTo(hx - R * .2, hy - R * .7, hx - R * .1, hy - R * .3); g.quadraticCurveTo(hx - R * .35, hy - R * .35, hx - R * .5, hy - R * .55); g.fill(); g.restore(); }
    g.restore();
    if (!behind(0)) hR = arm(0); if (!behind(1)) hL = arm(1);
    const M = g.getTransform(), tp = p => { const q = M.transformPoint({ x: p[0], y: p[1] }); return [q.x, q.y]; }, Mh = new DOMMatrix([M.a, M.b, M.c, M.d, M.e, M.f]).translate(hx, hy + R).rotate(tilt * 180 / Math.PI).translate(-hx, -hy - R);
    const hp = Mh.transformPoint({ x: hx, y: hy - R * .74 }), fp = Mh.transformPoint({ x: hx, y: hy + R * .08 });
    o.__anch = { head: [hp.x, hp.y], face: [fp.x, fp.y], headR: R * Math.abs(M.a), hand: tp(hR), handL: tp(hL), tilt: tilt * (o.flip ? -1 : 1), flip: !!o.flip };
    g.restore(); };
})();
