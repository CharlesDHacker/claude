// 2D stick-figure anime characters (the anime-explainer reference look): egg head with an anime face, drawn hair, a tube body that carries the outfit,
// stick arms and legs, ball hands. Drawn on a card each frame; 3D props (hats, weapons, masks) are attached by the engine at the anchors this writes to o.__anch.
// Units: feet at y=0, top of head at about y=-1000.
const STICK = window.STICK = window.STICK || {};
(function () {
  const K = '#16101a';
  const stroke = (g, w = 9, c = K) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const fillS = (g, col, w = 9) => { g.fillStyle = col; g.fill(); stroke(g, w); };
  const limb = (g, pts, w, col) => { g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w + 14; g.strokeStyle = K; g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); };
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255, f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [f(r), f(gg), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  // 2D poses: per arm [shoulder angle from straight down (+ = outward/up), elbow bend (+ = outward, - = inward across the body)]
  const P2 = { idle: [[.16, .08], [.16, .08]], hips: [[.95, -2.1], [.95, -2.1]], wave: [[2.5, .5], [.16, .08]], point: [[1.55, 0], [.16, .08]], up: [[2.7, .15], [2.7, .15]], cheer: [[2.6, .3], [.16, .08]],
    fists: [[.55, -2.1], [.55, -2.1]], punch: [[1.6, 0], [.5, -2.2]], cross: [[.45, -2.35], [.5, -2.25]], cheeks: [[.4, -2.75], [.4, -2.75]], chin: [[.3, -2.8], [.4, -2.1]], hold: [[.5, -1.3], [.16, .08]], show: [[1.2, -.6], [.16, .08]],
    sword: [[2.9, .2], [.4, .3]], slash: [[1.2, -.2], [.6, .5]], grab: [[1.3, -.2], [1.3, -.2]], strain: [[.35, .35], [.35, .35]], shrug: [[.9, 1.2], [.9, 1.2]], sad: [[.06, .02], [.06, .02]], eat: [[.3, -2.6], [.5, -1.9]], reach: [[1.7, -.1], [.16, .08]] };
  const lerp = (a, b, k) => a + (b - a) * k, eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const faceCv = {}; const fcv = key => { const c = faceCv[key] || (faceCv[key] = document.createElement('canvas')); c.width = c.height = 512; return c.getContext('2d'); };

  // hair: drawn over the head (front layer) and behind it (back layer)
  function hairBack(g, S, hx, hy, rx, ry, t) { const H = S.hair || {}, col = H.col || '#16121a';
    if (H.style === 'long' || H.style === 'longBangs') { const L = 420 * (H.len || 1), sw = Math.sin(t * 1.4) * 8; g.beginPath(); g.moveTo(hx - rx * 1.05, hy - ry * .2); g.bezierCurveTo(hx - rx * 1.25, hy + L * .4, hx - rx * 1.1 + sw, hy + L * .8, hx - rx * .9 + sw, hy + L); g.lineTo(hx + rx * .9 + sw, hy + L); g.bezierCurveTo(hx + rx * 1.1 + sw, hy + L * .8, hx + rx * 1.25, hy + L * .4, hx + rx * 1.05, hy - ry * .2); g.closePath(); fillS(g, shade(col, .82)); }
    if (H.style === 'spiky') { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * (.95 + i / 12 * 1.1), r = i % 2 ? 1.08 : 1.32; g.lineTo(hx + Math.cos(a) * rx * r, hy + Math.sin(a) * ry * r * .95 + ry * .05); } g.closePath(); fillS(g, col); }
    if (H.style === 'bun') { ell(g, hx, hy - ry * 1.02, rx * .42, ry * .36); fillS(g, col); } }
  function hairFront(g, S, hx, hy, rx, ry, t) { const H = S.hair || {}, col = H.col || '#16121a', st = H.style || 'spiky'; if (st === 'bald') return;
    // the cap over the top of the head, ending in a fringe shape
    g.save(); ell(g, hx, hy, rx + 6, ry + 6); g.clip();
    g.beginPath(); g.moveTo(hx - rx * 1.2, hy + ry * .15); g.lineTo(hx - rx * 1.2, hy - ry * 1.3); g.lineTo(hx + rx * 1.2, hy - ry * 1.3); g.lineTo(hx + rx * 1.2, hy + ry * .15);
    const fy = hy - ry * (st === 'buzz' ? .5 : .5);
    if (st === 'spiky') { const n = 7; for (let i = 0; i <= n; i++) { const x = hx + rx * 1.1 - i * rx * 2.2 / n; g.lineTo(x, fy - (i % 2 ? ry * .12 : -ry * (.1 + (i % 3) * .06))); } }
    else if (st === 'swept') { const sd = H.side || 1; g.lineTo(hx + sd * rx * 1.1, hy + ry * .35); g.quadraticCurveTo(hx + sd * rx * .1, hy + ry * .3, hx - sd * rx * .2, fy - ry * .1); g.lineTo(hx - sd * rx * 1.2, fy - ry * .2); }
    else if (st === 'long' || st === 'longBangs' || st === 'bob') { const n = 6; for (let i = 0; i <= n; i++) { const x = hx + rx * 1.1 - i * rx * 2.2 / n; g.lineTo(x, fy + (i % 2 ? 0 : ry * .12)); } }
    else { g.lineTo(hx + rx * 1.1, fy); g.quadraticCurveTo(hx, fy - ry * .12, hx - rx * 1.2, fy); }
    g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = K; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6; g.beginPath(); g.arc(hx - rx * .3, hy - ry * .55, rx * .45, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); g.restore();
    if (st === 'spiky') { // tufts that stick out past the head outline
      [[-1.05, -.55, -1], [1.02, -.62, 1], [-.5, -1.02, -1], [.35, -1.05, 1], [-1.1, -.05, -1], [1.1, -.1, 1]].forEach(([u, v, sd]) => { const x = hx + u * rx, y = hy + v * ry; g.beginPath(); g.moveTo(x - 20, y + 16); g.lineTo(x + sd * 46 * Math.abs(u), y - 34 * Math.abs(v) - 10); g.lineTo(x + 22, y - 6); g.closePath(); fillS(g, col, 7); }); }
    if (st === 'long' || st === 'longBangs') [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(hx + sd * rx * .98, hy - ry * .3); g.quadraticCurveTo(hx + sd * rx * 1.12, hy + ry * .5, hx + sd * rx * .92, hy + ry * 1.1); g.lineTo(hx + sd * rx * .74, hy + ry * .6); g.quadraticCurveTo(hx + sd * rx * .86, hy, hx + sd * rx * .8, hy - ry * .3); g.closePath(); fillS(g, col, 7); });
    if (st === 'swept') { const sd = H.side || 1; g.beginPath(); g.moveTo(hx + sd * rx * .2, hy - ry * .5); g.quadraticCurveTo(hx + sd * rx * 1.15, hy - ry * .2, hx + sd * rx * .85, hy + ry * .55); g.quadraticCurveTo(hx + sd * rx * .5, hy + ry * .2, hx + sd * rx * .05, hy - ry * .3); g.closePath(); fillS(g, col, 7); } }

  // the outfit on the tube body
  function body(g, S, top, bot, wT, wB, t) { const T = S.top || {}, tc = T.col || '#c8342a', bc = (S.bottom && S.bottom.col) || '#2a4a9a', robe = S.bottom && S.bottom.type === 'robe', bare = T.type === 'bare', skin = S.skin || '#f6d2b0';
    const tubeP = () => { g.beginPath(); g.moveTo(-wT, top + 24); g.quadraticCurveTo(-wT, top, -wT + 24, top); g.lineTo(wT - 24, top); g.quadraticCurveTo(wT, top, wT, top + 24); g.lineTo(wB, bot - 16); g.quadraticCurveTo(wB, bot, wB - 16, bot); g.lineTo(-wB + 16, bot); g.quadraticCurveTo(-wB, bot, -wB, bot - 16); g.closePath(); };
    tubeP(); g.fillStyle = bare ? skin : tc; g.fill(); g.save(); tubeP(); g.clip(); const H = bot - top, cx = 0;
    const lo = robe ? bot : top + H * .8; if (!robe) { g.fillStyle = bc; g.fillRect(-wB - 10, lo, wB * 2 + 20, bot - lo + 10); }
    if (T.type === 'vest') { g.beginPath(); g.moveTo(-wT * .32, top - 4); g.lineTo(0, top + H * .55); g.lineTo(wT * .32, top - 4); g.closePath(); g.fillStyle = skin; g.fill(); stroke(g, 6); [.18, .34, .5].forEach(k => { ell(g, -wT * .55, top + H * k, 9, 9); fillS(g, '#f2e6c8', 4); }); }
    if (T.type === 'shirt') { g.beginPath(); g.moveTo(-wT * .38, top - 4); g.lineTo(0, top + H * .26); g.lineTo(wT * .38, top - 4); g.closePath(); g.fillStyle = T.collar || '#ffffff'; g.fill(); stroke(g, 5); if (T.tie) { g.beginPath(); g.moveTo(-10, top + 6); g.lineTo(10, top + 6); g.lineTo(16, top + H * .55); g.lineTo(0, top + H * .64); g.lineTo(-16, top + H * .55); g.closePath(); fillS(g, T.tie, 5); }
      if (T.jacket) { [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * wT * .4, top - 4); g.lineTo(sd * wT * .08, top + H * .7); g.lineTo(sd * wB * 1.1, top + H * .7); g.lineTo(sd * wT * 1.1, top - 4); g.closePath(); fillS(g, T.jacket, 5); }); } }
    if (T.type === 'robe') { g.beginPath(); g.moveTo(-wT * .45, top - 4); g.lineTo(wT * .2, top + H * .45); g.lineTo(wT * .35, top + H * .42); g.lineTo(-wT * .2, top - 4); g.closePath(); fillS(g, T.collar || '#f2ecde', 5); g.beginPath(); g.moveTo(wT * .45, top - 4); g.lineTo(-wT * .05, top + H * .3); stroke(g, 5); }
    if (bare) { g.strokeStyle = 'rgba(90,40,30,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, top + H * .2); g.lineTo(0, top + H * .62); g.moveTo(-wT * .7, top + H * .22); g.quadraticCurveTo(-wT * .3, top + H * .34, 0, top + H * .24); g.quadraticCurveTo(wT * .3, top + H * .34, wT * .7, top + H * .22); g.stroke(); if (T.tattoo) { g.fillStyle = T.tattoo; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText(T.tattooText || '', 0, top + H * .5); } }
    if (S.sash) { g.fillStyle = S.sash; g.fillRect(-wB - 10, lo - H * .13, wB * 2 + 20, H * .13); g.beginPath(); g.moveTo(-wB - 10, lo - H * .13); g.lineTo(wB + 10, lo - H * .13); g.moveTo(-wB - 10, lo); g.lineTo(wB + 10, lo); stroke(g, 5); g.beginPath(); g.moveTo(0, lo - H * .06); g.lineTo(-12, lo + 30); g.moveTo(0, lo - H * .06); g.lineTo(12, lo + 30); stroke(g, 6, shade(S.sash, .7)); }
    if (S.belt) { g.fillStyle = S.belt; g.fillRect(-wB - 10, lo - 22, wB * 2 + 20, 22); g.fillStyle = '#e8c050'; g.fillRect(-16, lo - 24, 32, 26); }
    if (robe) { g.strokeStyle = 'rgba(20,14,20,.3)'; g.lineWidth = 4; [-.4, .4].forEach(u => { g.beginPath(); g.moveTo(u * wB, top + H * .5); g.lineTo(u * wB * 1.1, bot); g.stroke(); }); }
    g.fillStyle = 'rgba(30,10,40,.14)'; g.fillRect(wT * .3, top, wB, H); g.restore(); tubeP(); stroke(g, 10); return lo; }

  // ---------- the character ----------
  window.stick2D = function (g, o) { const S = typeof o.c === 'string' ? STICK[o.c] : o.c, t = o.t || 0, ph = o.ph || 0, skin = S.skin || '#f6d2b0', robe = S.bottom && S.bottom.type === 'robe';
    const legL = robe ? 160 : 290, torH = robe ? 420 : 300, wT = 82 * (S.build || 1), wB = (robe ? 120 : 92) * (S.build || 1), rx = 205, ry = 190;
    // pose (blended), walk, breath
    const pa = P2[o.arms] || P2.idle, pb = o.arms2 ? P2[o.arms2] || P2.idle : null, k = pb && o.mix != null ? eio(Math.min(1, Math.max(0, o.mix))) : 0;
    const Q = [0, 1].map(i => [lerp(pa[i][0], pb ? pb[i][0] : pa[i][0], k), lerp(pa[i][1], pb ? pb[i][1] : pa[i][1], k)]);
    if ((o.arms === 'wave') && k < .5) Q[0][1] += Math.sin(t * 9) * .35;
    const wk = o.walk ? t * (o.walkRate || 8) : null, sw = wk != null ? Math.sin(wk) : 0, bob = wk != null ? -Math.abs(Math.cos(wk)) * 14 : Math.sin(t * 1.9 + ph) * 3, hop = o.hop ? -Math.abs(Math.sin(t * 9)) * 50 * o.hop : 0;
    g.save(); g.translate(o.x + (o.shake ? Math.sin(t * 50) * 8 * o.shake : 0), o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
    if (o.shadow !== false) { g.fillStyle = 'rgba(20,10,20,.32)'; ell(g, 0, 6, 150, 20); g.fill(); }
    g.translate(0, bob + hop); const hipY = -legL, top = hipY - torH; if (o.lean) { g.translate(0, hipY); g.rotate(o.lean); g.translate(0, -hipY); }
    // legs: sticks with tiny feet; shorts/pants/robe colour the upper part
    const legCol = (S.bottom && S.bottom.type === 'pants') ? S.bottom.col : skin;
    [-1, 1].forEach((sd, i) => { const s2 = wk != null ? (i ? sw : -sw) : 0, hx = sd * 36, fx = hx + s2 * 60 + sd * 6, kx = hx + s2 * 30, ky = hipY + legL * .5 - (wk != null ? Math.max(0, -Math.cos(wk + i * Math.PI)) * 30 : 0), fy = -6 - (wk != null ? Math.max(0, -Math.cos(wk + i * Math.PI)) * 26 : 0);
      if (!robe) limb(g, [[hx, hipY], [kx, ky], [fx, fy]], 20, legCol);
      if (S.bottom && S.bottom.type === 'shorts') { limb(g, [[hx, hipY - 10], [hx + (kx - hx) * .6, hipY + (ky - hipY) * .7]], 58, S.bottom.col); if (S.bottom.cuff !== false) for (let c = 0; c < 3; c++) { ell(g, kx + (fx - kx) * (.5 + c * .12), ky + (fy - ky) * (.5 + c * .12), 26, 8); fillS(g, '#f2ecde', 5); } }
      ell(g, fx + sd * 8, fy - 4, 34, 18); fillS(g, S.shoes || '#3a2a22', 8); });
    // arms behind the body when both hang down; otherwise after
    const shY = top + 40, arm = (i) => { const sd = i ? 1 : -1, [a, b] = Q[i], swing = wk != null ? (i ? -sw : sw) * .4 : 0, aa = a + swing, ux = Math.sin(aa) * sd, uy = Math.cos(aa), s0 = [sd * (wT - 6), shY], el = [s0[0] + ux * 150, s0[1] + uy * 150];
      const fa = aa + b, h = [el[0] + Math.sin(fa) * sd * 140, el[1] + Math.cos(fa) * 140]; const sleeve = S.top && S.top.sleeve, ac = sleeve === 'long' ? (S.top.col) : skin;
      limb(g, [s0, el, h], 20, ac); if (sleeve) { limb(g, [s0, [s0[0] + ux * 60, s0[1] + uy * 60]], 44, S.top.col); }
      ell(g, h[0], h[1], 36, 36); fillS(g, S.hands || skin, 8); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, h[0] - 10, h[1] - 12, 10, 8); g.fill(); return h; };
    const lo = body(g, S, top, hipY + 20, wT, wB, t);
    const hR = arm(0), hL = arm(1);
    // neck + head (egg), face, hair
    const hx = 0, hy = top - ry + 24, tilt = (o.tilt || 0) + (o.look ? o.look[0] * .06 : 0) + (o.talk > .05 ? Math.sin(t * 7) * .02 : 0);
    g.save(); g.translate(hx, hy + ry); g.rotate(tilt); g.translate(-hx, -hy - ry);
    hairBack(g, S, hx, hy, rx, ry, t);
    ell(g, hx, hy, rx, ry); const gr = g.createRadialGradient(hx - rx * .35, hy - ry * .45, 20, hx, hy, rx * 1.1); gr.addColorStop(0, shade(skin, 1.06)); gr.addColorStop(.7, skin); gr.addColorStop(1, shade(skin, .86)); g.fillStyle = gr; g.fill(); stroke(g, 11);
    [-1, 1].forEach(sd => { ell(g, hx + sd * (rx - 4), hy + 14, 22, 32); fillS(g, skin, 7); });
    // face from the shared anime-face painter, mapped onto the head
    const fg = fcv(o.k || o.c); const blink = (t + ph) % 3.7 < .12 && !['happy', 'laugh', 'strain', 'dots'].includes(o.expr);
    if (window.drawAnimeFace) { window.drawAnimeFace(fg, Object.assign({ skin }, S.face || {}), { expr: o.expr, blink, mouth: Math.round((o.talk || 0) * 6) / 6, lookX: o.look ? o.look[0] : 0, sweat: o.sweat, tears: o.tears }); g.save(); ell(g, hx, hy, rx - 4, ry - 4); g.clip(); g.drawImage(fg.canvas, hx - rx * 1.02, hy - ry * 1.12, rx * 2.04, ry * 2.04); g.restore(); }
    hairFront(g, S, hx, hy, rx, ry, t);
    g.restore();
    const M = g.getTransform(), tp = p => { const q = M.transformPoint({ x: p[0], y: p[1] }); return [q.x, q.y]; }, Mh = new DOMMatrix([M.a, M.b, M.c, M.d, M.e, M.f]).translate(hx, hy + ry).rotate(tilt * 180 / Math.PI).translate(-hx, -hy - ry);
    const hp = Mh.transformPoint({ x: hx, y: hy - ry * .78 }); o.__anch = { head: [hp.x, hp.y], headR: rx * Math.abs(M.a), hand: tp(hR), handL: tp(hL), tilt: tilt * (o.flip ? -1 : 1), flip: !!o.flip };
    g.restore(); };
})();
