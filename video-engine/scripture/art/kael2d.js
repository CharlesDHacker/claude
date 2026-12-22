// KAEL2D: the base character, drawn FLAT (2D canvas, no 3D; user: "No 3d"), on Kael's construction measured from his own videos
// (docs/ref/up2/ref.mp4, docs/ref/op10/creator_living_world.mp4; NOT the surgeon/warden sheets):
//   - a big wide soft-oval head (adult ~30% of the height, kid ~42%), sitting on the body with no neck
//   - a minimal face: small dark oval eyes with a white glint under one lid stroke, short brows, a short mouth stroke, no nose
//   - hair as one solid cap with a lobed fringe over the brow, plus a few chunky tufts
//   - a rounded tapered torso block, thin tube arms ending in round mitten fists with a thumb, straight tube legs, small round shoes
//   - SOFT shading (each shape gets a gentle light-to-dark gradient), a coloured rim light on one edge, and a THIN dark outline
// Our own characters start from this base and add detail on top (costume pieces, patterns, props, accessories).
// Use: kaelBase2D(g, { x, y (feet), s (scale; 1 = 1000 px tall), skin, top, bottom, shoes, hair, hairStyle, kid, face, pose... })
(function () {
  const INK = '#1c1626';
  const hex = c => { if (c.startsWith('rgb')) return c.match(/[\d.]+/g).slice(0, 3).map(Number); c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(h => h + h).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const mix = (c, k) => { const [r, g, b] = hex(c), t = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${Math.round(r + (t - r) * a)},${Math.round(g + (t - g) * a)},${Math.round(b + (t - b) * a)})`; };
  // fill a path softly (light top-left -> dark bottom-right), add a rim light along one edge, then a thin outline
  function shade(g, path, col, box, o = {}) { const [x0, y0, x1, y1] = box, gr = o.cyl ? g.createLinearGradient(x0, 0, x1, 0) : g.createLinearGradient(x0, y0, x1 + (x1 - x0) * .2, y1);
    if (o.cyl) { gr.addColorStop(0, mix(col, -.28)); gr.addColorStop(.22, mix(col, .02)); gr.addColorStop(.4, mix(col, .1)); gr.addColorStop(.72, col); gr.addColorStop(1, mix(col, -.38)); }
    else { gr.addColorStop(0, mix(col, .16)); gr.addColorStop(.45, col); gr.addColorStop(1, mix(col, -.34)); } g.fillStyle = gr; g.fill(path);
    if (o.pillow !== false) { const w = Math.max(20, x1 - x0), h = Math.max(20, y1 - y0), m = Math.min(w, h); g.save(); g.clip(path);
      g.filter = `blur(${m * .09}px)`; g.translate(m * .07, m * .06); g.lineWidth = m * .34; g.strokeStyle = 'rgba(24,10,40,.42)'; g.stroke(path); g.translate(-m * .07, -m * .06);
      const hl = g.createRadialGradient(x0 + w * .32, y0 + h * .26, 0, x0 + w * .32, y0 + h * .26, m * .6); hl.addColorStop(0, 'rgba(255,250,240,.22)'); hl.addColorStop(1, 'rgba(255,250,240,0)'); g.filter = 'none'; g.fillStyle = hl; g.fillRect(x0, y0, w, h); g.restore(); }
    if (o.rim !== false) { g.save(); g.clip(path); const rc = o.rimCol || 'rgba(150,200,255,.55)', rg = g.createLinearGradient(x0, 0, x1, 0); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(.78, 'rgba(0,0,0,0)'); rg.addColorStop(1, rc);
      g.lineWidth = Math.max(6, (x1 - x0) * .14); g.strokeStyle = rg; g.stroke(path); g.restore(); }
    g.lineWidth = o.ol || 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(path); }
  // a tapered tube from a to b (radius r0 at a, r1 at b), shaded across its width
  function tube(g, a, b, r0, r1, col, o = {}) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, p = new Path2D();
    p.moveTo(a[0] + nx * r0, a[1] + ny * r0); p.lineTo(b[0] + nx * r1, b[1] + ny * r1); p.arc(b[0], b[1], r1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true); p.lineTo(a[0] - nx * r0, a[1] - ny * r0); p.arc(a[0], a[1], r0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true); p.closePath();
    const gr = g.createLinearGradient(a[0] - nx * r0, a[1] - ny * r0, a[0] + nx * r0, a[1] + ny * r0); gr.addColorStop(0, mix(col, -.24)); gr.addColorStop(.55, col); gr.addColorStop(.85, mix(col, .1)); gr.addColorStop(1, mix(col, -.05));
    g.fillStyle = gr; g.fill(p); g.lineWidth = o.ol || 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(p); return p; }
  function limb(g, pts, r, col, ol) { const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); };
    g.lineCap = 'round'; g.lineJoin = 'round'; path(); g.lineWidth = 2 * r + 2 * ol; g.strokeStyle = INK; g.stroke(); path(); g.lineWidth = 2 * r; g.strokeStyle = col; g.stroke();
    g.save(); g.translate(r * .4, r * .1); path(); g.lineWidth = r * .7; g.strokeStyle = mix(col, -.2); g.globalAlpha = .55; g.filter = `blur(${r * .15}px)`; g.stroke(); g.restore(); g.filter = 'none';
    g.save(); g.translate(-r * .4, -r * .05); path(); g.lineWidth = r * .5; g.strokeStyle = mix(col, .1); g.globalAlpha = .35; g.filter = `blur(${r * .12}px)`; g.stroke(); g.restore(); g.filter = 'none'; }
  const qb = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  // a soft noodle limb from a through the joint j to b (no hard elbow): radius r0 at a tapering to r1 at b; t1 < 1 draws only the first part (a sleeve)
  function noodle(g, a, j, b, r0, r1, col, ol, t1 = 1, nc = 0) { const c = [2 * j[0] - (a[0] + b[0]) / 2, 2 * j[1] - (a[1] + b[1]) / 2], N = 28, L = [], R = [], C = [];
    for (let i = 0; i <= N; i++) { const t = t1 * i / N, p = qb(a, c, b, t), q = qb(a, c, b, Math.min(1, t + .01)), p0 = qb(a, c, b, Math.max(0, t - .01)), dx = q[0] - p0[0], dy = q[1] - p0[1], d = Math.hypot(dx, dy) || 1, r = r0 + (r1 - r0) * t;
      L.push([p[0] - dy / d * r, p[1] + dx / d * r]); R.push([p[0] + dy / d * r, p[1] - dx / d * r]); C.push(p); }
    const e0 = C[0], e1 = C[N], pa = new Path2D(); pa.moveTo(L[0][0], L[0][1]); L.forEach(([x, y]) => pa.lineTo(x, y));
    const ang1 = Math.atan2(L[N][1] - e1[1], L[N][0] - e1[0]), rr1 = Math.hypot(L[N][0] - e1[0], L[N][1] - e1[1]); pa.arc(e1[0], e1[1], rr1, ang1, ang1 + Math.PI, true);
    R.slice().reverse().forEach(([x, y]) => pa.lineTo(x, y)); const ang0 = Math.atan2(R[0][1] - e0[1], R[0][0] - e0[0]), rr0 = Math.hypot(R[0][0] - e0[0], R[0][1] - e0[1]); pa.arc(e0[0], e0[1], rr0, ang0, ang0 + Math.PI, true); pa.closePath();
    const mx = (L[N >> 1][0] + R[N >> 1][0]) / 2, gr = g.createLinearGradient(L[N >> 1][0], L[N >> 1][1], R[N >> 1][0], R[N >> 1][1]); const lx = L[N >> 1][0] < R[N >> 1][0];
    gr.addColorStop(0, mix(col, lx ? .08 : -.3)); gr.addColorStop(.45, col); gr.addColorStop(1, mix(col, lx ? -.3 : .08)); g.fillStyle = gr; g.fill(pa);
    { const m = Math.max(r0, r1) * 2; g.save(); g.clip(pa); g.filter = `blur(${m * .12}px)`; g.translate(m * .1, m * .08); g.lineWidth = m * .4; g.strokeStyle = 'rgba(24,10,40,.38)'; g.stroke(pa); g.restore(); }
    g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = 'round'; if (!nc) g.stroke(pa); else { const sp = new Path2D(); sp.moveTo(L[2][0], L[2][1]); L.slice(2).forEach(([x, y]) => sp.lineTo(x, y)); sp.arc(e1[0], e1[1], rr1, ang1, ang1 + Math.PI, true); R.slice(2).reverse().forEach(([x, y]) => sp.lineTo(x, y)); g.stroke(sp); }
    return { path: pa, end: e1, c, L, R, N }; }
  const pt = (o, ang, len) => [o[0] + Math.sin(ang) * len, o[1] + Math.cos(ang) * len];   // angle 0 = straight down
  // the face: drawn in head units (W wide, H tall) centred at (cx, cy)
  // faces at main-character size: bigger dark eyes with a strong glint, thick short brows, expressive mouths (teeth + tongue)
  const FACES = { neutral: { brow: 0, mouth: 'line' }, smile: { brow: .1, mouth: 'smile' }, happy: { eye: 'arc', brow: .2, mouth: 'open' }, serious: { lid: .5, brow: -.5, mouth: 'line' },
    angry: { lid: .6, brow: -.8, mouth: 'grit' }, shock: { eye: 'wide', brow: .7, mouth: 'o' }, sleep: { eye: 'shut', brow: 0, mouth: 'line' }, smug: { lid: .55, brow: -.2, mouth: 'smirk' },
    sad: { lid: .25, brow: .6, mouth: 'frown' }, laugh: { eye: 'squint', brow: .3, mouth: 'open' }, determined: { lid: .3, brow: -.6, mouth: 'grin' }, worry: { brow: .7, mouth: 'wobble' } };
  function face(g, cx, cy, W, H, name, o) { const F = Object.assign({}, FACES[name] || FACES.neutral), gap = W * .21, ey = cy + H * .06, er = W * .065; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
    const blink = o.blink || F.eye === 'shut';
    [-1, 1].forEach(sd => { const x = cx + sd * gap; g.fillStyle = INK;
      if (blink) { g.lineWidth = W * .03; g.beginPath(); g.arc(x, ey - er * .5, er * 1.1, .16 * Math.PI, .84 * Math.PI); g.stroke(); }
      else if (F.eye === 'squint') { g.lineWidth = W * .042; g.beginPath(); g.moveTo(x + sd * er * 1.3, ey - er * 1.05); g.lineTo(x - sd * er * 1.0, ey); g.lineTo(x + sd * er * 1.3, ey + er * 1.05); g.stroke(); }
      else if (F.eye === 'arc') { g.lineWidth = W * .032; g.beginPath(); g.arc(x, ey + er * .7, er * 1.15, 1.16 * Math.PI, 1.84 * Math.PI); g.stroke(); }
      else if (F.eye === 'wide') { const r = er * 1.35; g.beginPath(); g.ellipse(x, ey, r * 1.25, r * 1.45, 0, 0, 7); g.fillStyle = '#fbfaf6'; g.fill(); g.lineWidth = W * .02; g.stroke(); g.fillStyle = INK;
        g.beginPath(); g.ellipse(x, ey, r * .55, r * .77, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .2, ey - r * .3, r * .22, 0, 7); g.fill(); }
      else { // his main-character eye: a thick dark upper lid arc, a dark iris half-disc hanging under it, a tiny glint, a hint of white at the corners
        const r = er, lid = F.lid ?? .15, tilt = -sd * (F.brow || 0) * .3, ly = ey - r * .15 + lid * r * .8;
        g.save(); g.beginPath(); g.moveTo(x - r * 1.25, ly + tilt * -sd * r * .2); g.quadraticCurveTo(x, ly - r * .5, x + r * 1.25, ly + tilt * sd * r * .2); g.quadraticCurveTo(x + r * .4, ey + r * 1.15, x - r * .1, ey + r * 1.1); g.quadraticCurveTo(x - r * .9, ey + r * .95, x - r * 1.25, ly); g.closePath();
        g.fillStyle = '#f4efe6'; g.fill(); g.clip(); const ig = g.createRadialGradient(x, ly + r * .2, r * .1, x, ly + r * .3, r * 1.0); ig.addColorStop(0, o.iris || '#3a2218'); ig.addColorStop(1, '#100a0c'); g.fillStyle = ig;
        g.beginPath(); g.arc(x + sd * r * .05, ly + r * .05, r * .92, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .25, ly + r * .45, r * .17, 0, 7); g.fill(); g.restore();
        g.lineWidth = W * .045; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 1.35, ly + r * .12 + tilt * -sd * r * .2); g.quadraticCurveTo(x, ly - r * .62, x + r * 1.4, ly + r * .05 + tilt * sd * r * .2); g.stroke();
        if (o.lashes) { g.lineWidth = W * .022; [[1.25, -.15, 1.75, -.55], [1.0, -.35, 1.4, -.8]].forEach(([a1, b1, a2, b2]) => { g.beginPath(); g.moveTo(x + sd * r * a1, ly + r * b1); g.lineTo(x + sd * r * a2, ly + r * b2); g.stroke(); }); }
        g.lineWidth = W * .012; g.beginPath(); g.moveTo(x - sd * r * .2, ey + r * 1.12); g.quadraticCurveTo(x + sd * r * .6, ey + r * 1.15, x + sd * r * 1.05, ey + r * .7); g.stroke(); } });
    // thick short brows
    if (F.brow != null) { const b = F.brow, by = ey - er * 2.3; [-1, 1].forEach(sd => { const x = cx + sd * gap; g.beginPath(); g.moveTo(x - sd * er * 1.2, by + (b < 0 ? -b * er * .2 : -b * er * .7)); g.lineTo(x + sd * er * 1.3, by + (b < 0 ? b * er * 1.1 : 0)); g.lineWidth = W * (o.grimace ? .065 : .045); g.stroke(); }); }
    const my = cy + H * .29, mw = W * .085; g.lineWidth = W * .03;
    const openM = (wd, ht) => { g.beginPath(); g.moveTo(cx - wd, my - ht * .2); g.lineTo(cx + wd, my - ht * .2); g.bezierCurveTo(cx + wd * 1.0, my + ht * .55, cx + wd * .6, my + ht, cx, my + ht); g.bezierCurveTo(cx - wd * .6, my + ht, cx - wd * 1.0, my + ht * .55, cx - wd, my - ht * .2); g.closePath();
      g.fillStyle = '#4a1420'; g.fill(); g.save(); g.clip(); g.fillStyle = '#fbfaf6'; g.fillRect(cx - wd, my - ht * .3, wd * 2, ht * .36); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(cx, my + ht * .9, wd * .62, ht * .42, 0, 0, 7); g.fill(); g.restore(); g.stroke(); };
    if (o.talk > .15 && !['open', 'o', 'grin'].includes(F.mouth)) { openM(mw * .9, H * .06 * o.talk + H * .02); return; }
    if (F.mouth === 'line') { g.beginPath(); g.moveTo(cx - mw * .7, my); g.lineTo(cx + mw * .7, my); g.stroke(); }
    else if (F.mouth === 'smile') { g.beginPath(); g.arc(cx, my - mw * 1.0, mw * 1.3, .24 * Math.PI, .76 * Math.PI); g.stroke(); }
    else if (F.mouth === 'smirk') { g.beginPath(); g.moveTo(cx - mw * .8, my + 2); g.quadraticCurveTo(cx + mw * .3, my + mw * .35, cx + mw * 1.0, my - mw * .45); g.stroke(); }
    else if (F.mouth === 'frown') { g.beginPath(); g.arc(cx, my + mw * 1.0, mw * 1.0, 1.24 * Math.PI, 1.76 * Math.PI); g.stroke(); }
    else if (F.mouth === 'wobble') { g.beginPath(); g.moveTo(cx - mw, my); for (let k = 1; k <= 4; k++) g.lineTo(cx - mw + k * mw / 2, my + (k % 2 ? -mw * .25 : 0)); g.stroke(); }
    else if (F.mouth === 'o') { g.beginPath(); g.ellipse(cx, my + mw * .3, mw * .55, mw * .75, 0, 0, 7); g.fillStyle = '#4a1420'; g.fill(); g.stroke(); }
    else if (F.mouth === 'open') openM(mw * 2.1, mw * 1.9);
    else if (F.mouth === 'grit' && o.grimace) { const wd = mw * 1.55, ht = mw * .72, gp = new Path2D(); gp.moveTo(cx - wd, my + ht * .1); gp.quadraticCurveTo(cx - wd * .5, my - ht * .55, cx, my - ht * .5); gp.quadraticCurveTo(cx + wd * .5, my - ht * .55, cx + wd, my + ht * .1); gp.quadraticCurveTo(cx + wd * .5, my + ht * .7, cx, my + ht * .65); gp.quadraticCurveTo(cx - wd * .5, my + ht * .7, cx - wd, my + ht * .1); gp.closePath();
      g.fillStyle = '#fbf8f0'; g.fill(gp); g.save(); g.clip(gp); g.fillStyle = '#3a1418'; g.fillRect(cx - wd, my - ht * .04, wd * 2, ht * .1); g.strokeStyle = 'rgba(60,40,40,.6)'; g.lineWidth = W * .008; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx + k * wd * .26, my - ht * .6); g.lineTo(cx + k * wd * .26, my + ht * .7); g.stroke(); } g.restore(); g.lineWidth = W * .022; g.strokeStyle = INK; g.stroke(gp);
      [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(cx + sd * wd * 1.0, my + ht * .1); g.lineTo(cx + sd * wd * 1.18, my + ht * .4); g.lineWidth = W * .014; g.stroke(); }); }
    else if (F.mouth === 'grin' || F.mouth === 'grit') { const wd = mw * 1.3, ht = mw * .7; g.beginPath(); g.roundRect(cx - wd, my - ht * .5, wd * 2, ht, ht * .45); g.fillStyle = '#fbfaf6'; g.fill(); g.stroke(); g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx - wd * .9, my); g.lineTo(cx + wd * .9, my); g.stroke(); if (F.mouth === 'grit') for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * wd * .35, my - ht * .45); g.lineTo(cx + k * wd * .35, my + ht * .45); g.stroke(); } } }

  function kaelBase2D(g, o) { const S = Object.assign({ skin: '#f6d2b4', top: '#3a6ac8', bottom: '#2a3048', shoes: '#2a2026', hair: '#2a1e18', hairStyle: 'short', face: 'neutral', rimCol: 'rgba(150,200,255,.55)' }, o), kid = S.kid || 0, t = o.t || 0;
    const P = Object.assign({ armL: [.14, -.22], armR: [.1, -.16], legL: -.05, legR: .07, kneeL: 0, kneeR: .04, tilt: 0, lean: 0 }, o.pose || {});
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale((o.s || 1) * (S.huge ? 1.45 : 1), (o.s || 1) * (S.huge ? 1.45 : 1)); if (o.flip) g.scale(-1, 1);
    // builds (S.build): each sets the leg length, torso length, head size, the torso widths (shoulders sw, chest cw at 30%, belly bw at 62%, hem hw), limb thickness and arm length
    // measured on his figures: regular adults have heads ~35% of the height, kids/young heroes ~42-46%, only the tall ones (warrior women, suits, giants) ~22-28%;
    // torsos are full rounded barrels with round shoulders nearly as wide as the head; men's legs are short thick tubes; arms are thick and reach mid-thigh
    // [legLen, torH, headH, shoulders sw, chest cw, belly bw, hem hw (half-widths as fractions of the head width), legR, armR, armLen, hunch]
    const BUILDS = { average: [235, 300, 300, .46, .5, .52, .48, 26, 28, 285, 0], hero: [190, 235, 320, .4, .43, .45, .43, 20, 24, 225, 0], slim: [330, 430, 270, .43, .45, .41, .41, 16, 22, 335, 0],
      chunky: [210, 350, 300, .5, .63, .8, .68, 29, 31, 285, 0], broad: [380, 520, 260, .82, .92, .74, .63, 33, 41, 420, 0], elder: [190, 270, 300, .37, .43, .52, .5, 14, 20, 230, .14],
      woman: [265, 380, 280, .36, .4, .42, .48, 12, 19, 290, 0], kid: [160, 220, 330, .33, .37, .43, .4, 17, 19, 190, 0] };
    // user (2026-12-21): every character uses the SAME build; only a visibly huge character gets the huge version (same proportions, broader, scaled up by the caller)
    const STD = [300, 310, 300, .3, .34, .35, .33, 18, 21, 285, 0], HUGE = [300, 360, 300, .42, .5, .54, .48, 24, 28, 310, 0];   // Rick's bean body (the torso rounding Kael uses): about 0.6-0.7 of the head width, about as tall as the head, straight-ish sides, round shoulders and bottom
    const Bd = S.huge ? HUGE : STD, [legLen, torH0, headH, sw0, cw0, bw0, hw0, legR, armR, armLen, hunch] = Bd;
    const headW = headH * 1.1, torH = torH0 * (1 - hunch * .4), breath = Math.sin(t * 2.2) * 3, belly = (S.belly || 0) * .12;
    const hipY = -legLen, shY = hipY - torH + breath, ol = 8, rim = { rimCol: S.rimCol, ol };
    g.fillStyle = 'rgba(10,8,24,.28)'; g.beginPath(); g.ellipse(0, 4, 160 * (1 - (o.hop || 0) * .002), 22, 0, 0, 7); g.fill(); g.translate(0, -(o.hop || 0)); g.rotate(P.lean); g.fillStyle = 'rgba(0,0,0,0)'; g.beginPath(); g.ellipse(0, 4, headW * .48, 22, 0, 0, 7); g.fill();
    const sw = headW * sw0, cw = headW * cw0, bw = headW * (bw0 + belly), hwd = headW * hw0, sway = Math.sin(t * 1.6) * 4;
    // ---- outfit (S.outfit = { type: 'coat' | 'suit' | 'dress' | 'robe', col, lining, len (hem, as a fraction of the leg), open, tie, shirt, sash, pat, pat2, buttons })
    const O = S.outfit || null, OT = O && O.type, ocol = O && (O.col || S.top), hemY = (fr) => hipY + legLen * fr, c30y = shY + torH * .3, midY = shY + torH * .62, botY = hipY + 24;
    const panel = (path, col, box, extra) => { shade(g, path, col, box, Object.assign({ cyl: 1 }, rim, extra || {})); if (O && O.pat) { g.save(); g.clip(path); g.fillStyle = O.pat2 || 'rgba(255,255,255,.22)';
        const st = headW * .07; for (let y = box[1]; y < box[3]; y += st) for (let x = box[0] + ((y / st) % 2) * st / 2; x < box[2]; x += st) { g.beginPath(); if (O.pat === 'stripes') g.rect(x, box[1], st * .18, box[3] - box[1]); else g.arc(x, y, st * .12, 0, 7); g.fill(); } g.restore(); g.lineWidth = ol; g.strokeStyle = INK; g.stroke(path); } };
    if (OT === 'coat' || OT === 'robe') { const hy2 = hemY(O.len ?? (OT === 'robe' ? .92 : .72)), fl = headW * (OT === 'robe' ? .1 : .16), bk = new Path2D();
      bk.moveTo(-sw, shY + 6); bk.bezierCurveTo(-cw * 1.1, c30y, -bw * 1.1, midY, -(Math.max(hwd, bw) * 1.05 + fl), hy2); bk.quadraticCurveTo(0, hy2 + 14, Math.max(hwd, bw) * 1.05 + fl, hy2); bk.bezierCurveTo(bw * 1.1, midY, cw * 1.1, c30y, sw, shY + 6); bk.closePath();
      shade(g, bk, mix(ocol, -.25), [-bw - fl, shY, bw + fl, hy2], Object.assign({ cyl: 1 }, rim)); }
    { const A = S.acc || {}; if (A.cape) { const cy2 = hemY(A.capeLen ?? .6), fl = headW * .25, cp = new Path2D(); cp.moveTo(-sw * 1.05, shY + 4); cp.bezierCurveTo(-cw * 1.4, c30y, -bw * 1.4 - Math.sin(t * 1.6) * 10, midY, -(bw + fl) - Math.sin(t * 1.6) * 14, cy2);
        for (let k = 0; k <= 5; k++) cp.quadraticCurveTo(-(bw + fl) + (k + .5) * (bw + fl) * 2 / 6, cy2 + 16, -(bw + fl) + (k + 1) * (bw + fl) * 2 / 6, cy2); cp.bezierCurveTo(bw * 1.4, midY, cw * 1.4, c30y, sw * 1.05, shY + 4); cp.closePath(); shade(g, cp, A.cape, [-bw - fl, shY, bw + fl, cy2], Object.assign({ cyl: 1 }, rim)); }
    }
    // legs (behind the torso): thin soft noodles with a little curve, small rounded feet
    [[-1, P.legL, P.kneeL], [1, P.legR, P.kneeR]].forEach(([sd, a, k]) => { const h = [sd * Math.min(bw, hwd) * .4, hipY], ftp = pt(h, a + sd * .04, legLen - 16), kn = [(h[0] + ftp[0]) / 2 + sd * (6 + k * 60), (h[1] + ftp[1]) / 2 - k * 20];
      const ft = k ? pt(kn, a - k, legLen * .5 - 8) : ftp; noodle(g, h, kn, ft, legR * 1.15, legR * .85, S.bottom, ol);
      const sh = new Path2D(); sh.ellipse(ft[0] + sd * 10, ft[1] + 8, legR * 2.0, legR * 1.15, sd * .08, 0, 7); shade(g, sh, S.shoes, [ft[0] - 40, ft[1] - 20, ft[0] + 50, ft[1] + 36], rim); });
    // torso: a soft bean: narrow sloping shoulders right under the head, widening to a rounded belly, a round bottom
    const bot = hipY + 24, c30 = shY + torH * .3, mid = shY + torH * .62, tp = new Path2D(), side = (k) => { const x = (v) => k * v;
      return [[x(sw * .7), shY - 8, x(sw), shY + 4, x(Math.max(sw, cw * .9) * 1.02), shY + torH * .14], [x(cw * 1.02), c30 - torH * .08, x(cw * 1.0), c30 + torH * .05, x((cw + bw) / 2 * 1.02), (c30 + mid) / 2],
        [x(bw * 1.02), mid - torH * .08, x(bw * 1.02), mid + torH * .06, x((bw + hwd) / 2), mid + torH * .2], [x(hwd * 1.04), bot - 6, x(hwd * .6), bot + 14, 0, bot + 14]]; };
    { const top0 = shY - 10, bot0 = hipY + 26, rx = Math.max(bw, cw) * 1.0, rs = rx * .78, rb = rx * .95, bow = rx * .04;   // Rick's bean
      tp.moveTo(0, top0); tp.bezierCurveTo(rs * .56, top0, rx, top0 + rs * .44, rx, top0 + rs); tp.quadraticCurveTo(rx + bow, (top0 + rs + bot0 - rb) / 2, rx, bot0 - rb); tp.bezierCurveTo(rx, bot0 - rb * .44, rb * .56, bot0, 0, bot0);
      tp.bezierCurveTo(-rb * .56, bot0, -rx, bot0 - rb * .44, -rx, bot0 - rb); tp.quadraticCurveTo(-rx - bow, (top0 + rs + bot0 - rb) / 2, -rx, top0 + rs); tp.bezierCurveTo(-rx, top0 + rs * .44, -rs * .56, top0, 0, top0); }
    { g.save(); g.translate(-headW * .02, headW * .012); g.scale(1.03, 1.01); g.fillStyle = INK; g.fill(tp); g.restore(); }
    tp.closePath();
    const tW = Math.max(bw, cw, hwd); shade(g, tp, S.top, [-tW, shY, tW, bot], Object.assign({ cyl: 1 }, rim));
    g.save(); g.clip(tp); if (S.bottom !== S.top) { const pb = new Path2D(); pb.rect(-bw * 1.2, hipY - 18, bw * 2.4, 80); const gb = g.createLinearGradient(-bw, 0, bw, 0); gb.addColorStop(0, mix(S.bottom, -.28)); gb.addColorStop(.35, mix(S.bottom, .08)); gb.addColorStop(1, mix(S.bottom, -.38)); g.fillStyle = gb; g.fill(pb); g.strokeStyle = INK; g.lineWidth = ol * .7; g.beginPath(); g.moveTo(-bw * 1.2, hipY - 18); g.quadraticCurveTo(0, hipY - 10, bw * 1.2, hipY - 18); g.stroke(); }
      const hs = g.createRadialGradient(0, shY - 10, 10, 0, shY - 10, bw * 1.0); hs.addColorStop(0, 'rgba(20,10,40,.38)'); hs.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = hs; g.fillRect(-bw * 1.2, shY - 30, bw * 2.4, torH * .6); g.restore();
    g.lineWidth = ol; g.strokeStyle = INK; g.stroke(tp); const tw = bw;
    if (OT === 'dress') { const wy = midY - torH * .08, hy2 = hemY(O.len ?? .55), fl = headW * .12, sk = new Path2D(); sk.moveTo(-bw * .9, wy); sk.bezierCurveTo(-bw * 1.05, wy + 40, -(hwd + fl) * 1.05, hy2 - 60, -(hwd + fl), hy2);
      for (let k = 0; k <= 6; k++) sk.quadraticCurveTo(-(hwd + fl) + (k + .5) * (hwd + fl) * 2 / 7, hy2 + 14, -(hwd + fl) + (k + 1) * (hwd + fl) * 2 / 7, hy2); sk.bezierCurveTo((hwd + fl) * 1.05, hy2 - 60, bw * 1.05, wy + 40, bw * .9, wy); sk.quadraticCurveTo(0, wy + 10, -bw * .9, wy); sk.closePath();
      panel(sk, ocol, [-(hwd + fl), wy, hwd + fl, hy2]); g.save(); g.clip(sk); g.strokeStyle = mix(ocol, -.3); g.lineWidth = 5; [-.5, 0, .5].forEach(u => { g.beginPath(); g.moveTo(u * bw * .5, wy + 30); g.quadraticCurveTo(u * (hwd + fl) * .7, (wy + hy2) / 2, u * (hwd + fl) * .9, hy2); g.stroke(); }); g.restore();
      if (O.sash) { const sb = new Path2D(); sb.moveTo(-bw * .95, wy - 14); sb.quadraticCurveTo(0, wy - 4, bw * .95, wy - 14); sb.lineTo(bw * .93, wy + 12); sb.quadraticCurveTo(0, wy + 22, -bw * .93, wy + 12); sb.closePath(); shade(g, sb, O.sash, [-bw, wy - 14, bw, wy + 22], rim); } }
    if (OT === 'coat' || OT === 'suit' || OT === 'robe') { const suit = OT === 'suit', robe = OT === 'robe', hy2 = suit ? botY + 30 : hemY(O.len ?? (robe ? .92 : .72)), fl = suit ? 0 : headW * (robe ? .1 : .16), op = O.open ?? (suit || robe ? 0 : .5);
      // what shows in the opening: a shirt (and a tie) for a suit, the top colour for a coat
      if (suit) { const vs = new Path2D(); vs.moveTo(-sw * .45, shY - 2); vs.lineTo(sw * .45, shY - 2); vs.lineTo(0, midY - torH * .05); vs.closePath(); g.fillStyle = O.shirt || '#f4f2ee'; g.fill(vs);
        if (O.shirtPat === 'flowers') { g.save(); g.clip(vs); for (let k = 0; k < 14; k++) { const fx = -sw * .4 + ((k * 37) % 9) / 9 * sw * .8, fy = shY + ((k * 53) % 13) / 13 * (midY - shY), fs = headW * .035; g.fillStyle = O.flower || '#f2a03a';
          for (let pp = 0; pp < 5; pp++) { const an = pp / 5 * Math.PI * 2 + k; g.beginPath(); g.ellipse(fx + Math.cos(an) * fs, fy + Math.sin(an) * fs, fs * .7, fs * .45, an, 0, 7); g.fill(); } g.fillStyle = '#f8e06a'; g.beginPath(); g.arc(fx, fy, fs * .35, 0, 7); g.fill(); } g.restore();
          g.strokeStyle = INK; g.lineWidth = ol * .7; g.stroke(vs); }
        const tie = new Path2D(); tie.moveTo(-headW * .035, shY + 6); tie.lineTo(headW * .035, shY + 6); tie.lineTo(headW * .05, midY - torH * .12); tie.lineTo(0, midY - torH * .05); tie.lineTo(-headW * .05, midY - torH * .12); tie.closePath(); if (O.tie) shade(g, tie, O.tie, [-30, shY, 30, midY], Object.assign({}, rim, { rim: false })); }
      (robe ? [1, -1] : [-1, 1]).forEach(k => { const fp = new Path2D(), x = v => k * v, inner = suit ? 0 : robe ? -bw * .3 : headW * .08 * op;
        { const top0 = shY - 10, bot0 = hipY + 26, wy = top0 + (bot0 - top0) * .56, rx = Math.max(bw, cw) * 1.06, k2 = .56; fp.moveTo(x(rx * .32), top0 + 4); fp.bezierCurveTo(x(rx * .62), top0, x(rx), wy - (wy - top0) * k2, x(rx), wy);
          if (hy2 <= bot0 + 40) fp.bezierCurveTo(x(rx), wy + (hy2 - wy) * .6, x(rx * .8), hy2, x(rx * .5), hy2); else fp.bezierCurveTo(x(rx * 1.02 + fl * .3), (wy + hy2) / 2, x(rx * .98 + fl), hy2 - 30, x(rx * .96 + fl), hy2); }
        fp.quadraticCurveTo(x((Math.max(hwd, bw) + fl) * .5), hy2 + 10, x(inner), hy2 + (suit ? 6 : 0));
        if (suit) { fp.lineTo(0, midY - torH * .05); } else fp.bezierCurveTo(x(inner), midY, x(inner + (robe ? 0 : headW * .04)), c30y, x(robe ? -sw * .15 : sw * .2), shY + 4);
        fp.closePath(); panel(fp, ocol, [-bw - fl, shY, bw + fl, hy2]);
        // lapels: a folded triangle in the lining colour
        if (!robe) { const lp = new Path2D(); lp.moveTo(x(sw * .32), shY - 2); lp.lineTo(x(cw * .62), c30y - torH * .02); lp.lineTo(x(suit ? headW * .09 : inner + headW * .03), midY - torH * (suit ? .1 : .2)); lp.closePath(); shade(g, lp, O.lining || mix(ocol, -.22), [x(sw * .3) - 40, shY, x(cw * .6) + 40, midY], Object.assign({}, rim, { rim: false })); } });
      if (robe) { const rp = new Path2D(); rp.moveTo(sw * .5, shY - 2); rp.bezierCurveTo(cw * .4, c30y, -bw * .2, midY - torH * .05, -bw * .5, midY + torH * .05); g.lineWidth = ol; g.strokeStyle = INK; g.stroke(rp);
        if (O.sash) { const wy = midY, sb = new Path2D(); sb.moveTo(-bw * 1.06, wy - 22); sb.quadraticCurveTo(0, wy - 8, bw * 1.06, wy - 22); sb.lineTo(bw * 1.04, wy + 18); sb.quadraticCurveTo(0, wy + 32, -bw * 1.04, wy + 18); sb.closePath(); shade(g, sb, O.sash, [-bw, wy - 22, bw, wy + 32], rim); } }
      if (suit || O.buttons) { g.fillStyle = O.buttons || mix(ocol, -.45); [0, 1].forEach(i => { g.beginPath(); g.arc(suit ? 0 : -headW * .08 * op - 14, midY + torH * (.02 + i * .15), headW * .018, 0, 7); g.fill(); }); } }
    { const A = S.acc || {}, sub = Object.assign({}, rim, { ol: ol * .85 });
      if (A.belt) { const by = hipY - 16, bl = new Path2D(); bl.moveTo(-hwd * 1.05, by - 14); bl.quadraticCurveTo(0, by - 4, hwd * 1.05, by - 14); bl.lineTo(hwd * 1.04, by + 14); bl.quadraticCurveTo(0, by + 24, -hwd * 1.04, by + 14); bl.closePath(); g.save(); g.clip(tp); shade(g, bl, A.belt, [-hwd, by - 14, hwd, by + 24], sub); g.restore();
        const bk = new Path2D(); bk.roundRect(-headW * .06, by - 14, headW * .12, 30, 5); shade(g, bk, A.buckle || '#e8c050', [-30, by - 14, 30, by + 16], sub); }
      if (A.bag) { const st = new Path2D(); st.moveTo(-sw * .55, shY + 8); st.lineTo(bw * .75, hipY - 36); st.lineTo(bw * .75 + 26, hipY - 50); st.lineTo(-sw * .55 + 22, shY - 4); st.closePath(); shade(g, st, mix(A.bag, -.2), [-sw, shY, bw, hipY], sub);
        const bg2 = new Path2D(); bg2.roundRect(bw * .55, hipY - 40, headW * .32, headW * .26, 14); shade(g, bg2, A.bag, [bw * .55, hipY - 40, bw * .55 + headW * .32, hipY - 40 + headW * .26], sub); g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(bw * .55, hipY - 40 + headW * .1); g.lineTo(bw * .55 + headW * .32, hipY - 40 + headW * .1); g.stroke(); }
      if (A.rose) { const rx = -cw * .45, ry = shY + torH * .36, rs = headW * .085; for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2, pp = new Path2D(); pp.ellipse(rx + Math.cos(an) * rs * .55, ry + Math.sin(an) * rs * .5, rs * .55, rs * .42, an, 0, 7); shade(g, pp, A.rose, [rx - rs, ry - rs, rx + rs, ry + rs], Object.assign({}, sub, { rim: false, ol: 3.5 })); }
        const rc = new Path2D(); rc.arc(rx, ry, rs * .45, 0, 7); shade(g, rc, mix(A.rose, -.15), [rx - rs, ry - rs, rx + rs, ry + rs], Object.assign({}, sub, { rim: false, ol: 3.5 })); g.strokeStyle = mix(A.rose, -.4); g.lineWidth = 3; g.beginPath(); g.arc(rx, ry, rs * .22, 0, 5); g.stroke(); }
      if (A.necklace) { g.save(); for (let k = 0; k <= 10; k++) { const u = k / 10, x = -sw * .55 + u * sw * 1.1, y = shY + 18 + Math.sin(u * Math.PI) * torH * .12, b = new Path2D(); b.arc(x, y, headW * .028, 0, 7); shade(g, b, A.necklace, [x - 10, y - 10, x + 10, y + 10], Object.assign({}, sub, { rim: false, ol: 3 })); } g.restore(); }
      if (A.scarf) { const sc = new Path2D(), w2 = Math.max(sw, cw * .8) * 1.08; sc.moveTo(-w2, shY - 14); sc.quadraticCurveTo(0, shY + 40, w2, shY - 14); sc.lineTo(w2 * 1.04, shY + 34); sc.quadraticCurveTo(0, shY + 104, -w2 * 1.04, shY + 34); sc.closePath(); shade(g, sc, A.scarf, [-w2, shY - 14, w2, shY + 104], sub);
        g.save(); g.clip(sc); g.strokeStyle = mix(A.scarf, -.25); g.lineWidth = 4; [-.5, 0, .5].forEach(u => { g.beginPath(); g.moveTo(u * w2 - 20, shY + 10); g.quadraticCurveTo(u * w2, shY + 50, u * w2 + 14, shY + 80); g.stroke(); }); g.restore();
        const sw2 = Math.sin(t * 2) * 8; [[.35, 0, .5], [.6, .25, .38]].forEach(([x0, dx, len]) => { const tl = new Path2D(), X = w2 * x0, Y = shY + 60, Y2 = shY + torH * len;
          tl.moveTo(X - 26, Y); tl.quadraticCurveTo(X - 30 + dx * 60, (Y + Y2) / 2, X - 22 + dx * 80 + sw2, Y2); tl.lineTo(X + 34 + dx * 80 + sw2, Y2); tl.quadraticCurveTo(X + 34 + dx * 60, (Y + Y2) / 2, X + 26, Y); tl.closePath(); shade(g, tl, mix(A.scarf, -.06), [X - 30, Y, X + 40 + dx * 80, Y2], sub);
          if (A.scarfStripe) { g.save(); g.clip(tl); g.fillStyle = A.scarfStripe; for (let k = 0; k < 2; k++) g.fillRect(X - 60, Y2 - 70 + k * 26, 200, 12); g.restore(); }
          g.strokeStyle = mix(A.scarf, -.3); g.lineWidth = 4; for (let k = 0; k < 6; k++) { const fx = X - 18 + dx * 80 + sw2 + k * 10; g.beginPath(); g.moveTo(fx, Y2); g.lineTo(fx + 2, Y2 + 18); g.stroke(); } });
        const kn = new Path2D(); kn.ellipse(w2 * .5, shY + 58, 34, 28, 0, 0, 7); shade(g, kn, A.scarf, [w2 * .5 - 34, shY + 30, w2 * .5 + 34, shY + 86], sub); }
      if (A.sword) { g.save(); g.translate(Math.max(bw, hwd) * 1.02, hipY - 30); g.rotate(-.42); const sh2 = new Path2D(); sh2.roundRect(-13, 0, 26, headW * 1.15, 12); shade(g, sh2, A.sword, [-13, 0, 13, headW * 1.15], Object.assign({}, sub, { rim: false }));
        g.fillStyle = '#e8c050'; [.25, .6].forEach(u => g.fillRect(-13, headW * 1.15 * u, 26, 8)); const gd = new Path2D(); gd.roundRect(-30, -14, 60, 16, 6); shade(g, gd, '#e8c050', [-30, -14, 30, 2], Object.assign({}, sub, { rim: false }));
        const hl = new Path2D(); hl.roundRect(-10, -headW * .32, 20, headW * .3, 6); shade(g, hl, A.hilt || '#2a2030', [-10, -headW * .32, 10, -14], Object.assign({}, sub, { rim: false })); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-9, -14 - k * headW * .06); g.lineTo(9, -14 - k * headW * .06 + 6); g.stroke(); } g.restore(); }
      if (A.bag) { const fl2 = new Path2D(), bx = bw * .55, by2 = hipY - 40, bwid = headW * .32; fl2.moveTo(bx, by2); fl2.lineTo(bx + bwid, by2); fl2.lineTo(bx + bwid, by2 + headW * .12); fl2.quadraticCurveTo(bx + bwid / 2, by2 + headW * .17, bx, by2 + headW * .12); fl2.closePath(); shade(g, fl2, mix(A.bag, .08), [bx, by2, bx + bwid, by2 + headW * .17], sub);
        const cl = new Path2D(); cl.roundRect(bx + bwid / 2 - 9, by2 + headW * .1, 18, 18, 4); shade(g, cl, '#e8c050', [bx, by2, bx + bwid, by2 + 40], Object.assign({}, sub, { rim: false })); } }
    if (o.detail) o.detail(g, { tw: bw, sw, shY, hipY, torH, kid, S });
    // arms: soft noodles from the sloping shoulders, sleeve over the upper part, big round fists with finger creases
    // head: a wide dumpling (widest low down, broad soft chin, a flatter top), sitting on the shoulders with no neck
    g.save(); const hcY = shY - headH * (.4 - hunch * .5); g.translate(0, shY + 6); g.rotate(P.tilt); g.translate(0, -(shY + 6)); const hw = headW / 2, hh = headH / 2, hy = hcY, OLH = headW * .024;
    const hp = new Path2D(); hp.moveTo(0, hy - hh); hp.bezierCurveTo(hw * .56, hy - hh, hw, hy - hh * .56, hw, hy + hh * .02); hp.bezierCurveTo(hw, hy + hh * .66, hw * .66, hy + hh, 0, hy + hh);
    hp.bezierCurveTo(-hw * .66, hy + hh, -hw, hy + hh * .66, -hw, hy + hh * .02); hp.bezierCurveTo(-hw, hy - hh * .56, -hw * .56, hy - hh, 0, hy - hh); hp.closePath();
        { const gr = g.createLinearGradient(0, hy - hh, 0, hy + hh); gr.addColorStop(0, mix(S.skin, .1)); gr.addColorStop(.55, S.skin); gr.addColorStop(1, mix(S.skin, -.22)); g.fillStyle = gr; g.fill(hp);
      g.save(); g.clip(hp); const lg = g.createRadialGradient(-hw * .35, hy - hh * .2, 4, -hw * .35, hy - hh * .2, hw * .9); lg.addColorStop(0, 'rgba(255,245,230,.28)'); lg.addColorStop(1, 'rgba(255,245,230,0)'); g.fillStyle = lg; g.fillRect(-hw * 1.2, hy - hh * 1.2, hw * 2.4, hh * 2.4);
      const rg = g.createLinearGradient(-hw, 0, hw, 0); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(.82, 'rgba(0,0,0,0)'); rg.addColorStop(1, S.rimCol); g.lineWidth = hw * .2; g.strokeStyle = rg; g.stroke(hp);
      { const ao = g.createRadialGradient(-hw * .1, hy - hh * .05, hw * .55, 0, hy, hw * 1.08); ao.addColorStop(0, 'rgba(40,10,30,0)'); ao.addColorStop(1, 'rgba(40,10,30,.3)'); g.fillStyle = ao; g.fillRect(-hw * 1.2, hy - hh * 1.2, hw * 2.4, hh * 2.4); }
      if (S.blush) { g.fillStyle = 'rgba(240,120,130,.28)'; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(sd * hw * .58, hy + hh * .38, hw * .16, hh * .08, 0, 0, 7); g.fill(); }); } g.restore();
      g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(hp); }
    face(g, 0, hy + hh * .1, headW, headH, S.face, { skin: S.skin, iris: S.iris, lashes: S.lashes, grimace: (S.acc || {}).rugged, blink: o.blink ?? (((t * .45 + .7) % 3.4) < .1), talk: o.talk || 0 });
    const A = S.acc || {}, fy = hy + hh * .1, eyY = fy + headH * .06, eX = headW * .21, mY = fy + headH * .29;
    if (A.scar) { const sx = -A.scar * eX * 1.0 || -eX, sy = eyY + headH * .1; g.strokeStyle = '#b8403a'; g.lineWidth = headW * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx - headW * .05, sy - headW * .01); g.lineTo(sx + headW * .05, sy + headW * .015); g.stroke();
      for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(sx + k * headW * .03, sy - headW * .025); g.lineTo(sx + k * headW * .03 + headW * .005, sy + headW * .03); g.stroke(); } }
    if (A.rugged) { g.strokeStyle = mix(S.skin, -.42); g.lineCap = 'round'; g.lineWidth = headW * .012; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * headW * .045, eyY - headH * .1); g.lineTo(sd * headW * .03, eyY - headH * .02); g.stroke();
        g.beginPath(); g.moveTo(sd * headW * .2, eyY + headH * .12); g.quadraticCurveTo(sd * headW * .24, mY + headH * .02, sd * headW * .17, mY + headH * .09); g.stroke(); }); }
    if (A.sideburns) [-1, 1].forEach(sd => { const sbp = new Path2D(); sbp.moveTo(sd * hw * .99, hy - hh * .3); sbp.quadraticCurveTo(sd * hw * 1.02, hy + hh * .3, sd * hw * .86, hy + hh * .5); sbp.lineTo(sd * hw * .78, hy + hh * .3); sbp.quadraticCurveTo(sd * hw * .86, hy, sd * hw * .82, hy - hh * .3); sbp.closePath(); g.fillStyle = A.sideburns; g.fill(sbp); });
    if (A.burn) { g.save(); g.clip(hp); const bp2 = new Path2D(); bp2.moveTo(-hw * 1.0, hy - hh * .3); bp2.lineTo(-hw * .74, hy - hh * .24); bp2.lineTo(-hw * .8, hy - hh * .08); bp2.lineTo(-hw * .6, hy + hh * .02); bp2.lineTo(-hw * .7, hy + hh * .2); bp2.lineTo(-hw * .58, hy + hh * .34); bp2.lineTo(-hw * .78, hy + hh * .52); bp2.lineTo(-hw * 1.0, hy + hh * .44); bp2.closePath(); g.fillStyle = A.burn; g.fill(bp2); g.strokeStyle = mix(A.burn, -.25); g.lineWidth = 3; g.stroke(bp2); g.restore(); }
    if (A.beard) { const bc = A.beard, bt = A.beardType || 'full', bp = new Path2D();
      if (bt === 'full') { bp.moveTo(-hw * .92, hy + hh * .05); bp.quadraticCurveTo(-hw * .9, hy + hh * 1.2, 0, hy + hh * 1.32); bp.quadraticCurveTo(hw * .9, hy + hh * 1.2, hw * .92, hy + hh * .05); bp.quadraticCurveTo(hw * .7, mY - hh * .15, hw * .3, mY + hh * .1); bp.quadraticCurveTo(0, mY + hh * .26, -hw * .3, mY + hh * .1); bp.quadraticCurveTo(-hw * .7, mY - hh * .15, -hw * .92, hy + hh * .05); }
      else if (bt === 'goatee') { bp.moveTo(-hw * .3, mY + hh * .16); bp.quadraticCurveTo(-hw * .28, hy + hh * .92, -hw * .1, hy + hh * 1.02); bp.lineTo(0, hy + hh * 1.22); bp.lineTo(hw * .1, hy + hh * 1.02); bp.quadraticCurveTo(hw * .28, hy + hh * .92, hw * .3, mY + hh * .16); bp.quadraticCurveTo(0, mY + hh * .3, -hw * .3, mY + hh * .16); bp.closePath();
        if (A.stubble) { g.save(); g.clip(hp); g.fillStyle = 'rgba(40,20,20,.28)'; for (let k = 0; k < 90; k++) { const an = Math.PI * (.12 + (k % 30) / 30 * .76), rr2 = hh * (.78 + .08 * Math.floor(k / 30)); g.beginPath(); g.arc(Math.cos(an) * hw * .95 * rr2 / hh, hy + Math.sin(an) * rr2, 2.5, 0, 7); g.fill(); } g.restore(); } }
      bp.closePath(); if (bt !== 'stache') shade(g, bp, bc, [-hw, mY - hh * .2, hw, hy + hh * 1.3], Object.assign({}, rim, { ol: OLH * .8 }));
      if (bt === 'stache' || bt === 'full') { const sp2 = new Path2D(); sp2.moveTo(0, mY - hh * .06); sp2.bezierCurveTo(hw * .2, mY - hh * .16, hw * .42, mY - hh * .06, hw * .44, mY + hh * .04); sp2.bezierCurveTo(hw * .25, mY - hh * .02, hw * .1, mY + hh * .0, 0, mY - hh * .02);
        sp2.bezierCurveTo(-hw * .1, mY, -hw * .25, mY - hh * .02, -hw * .44, mY + hh * .04); sp2.bezierCurveTo(-hw * .42, mY - hh * .06, -hw * .2, mY - hh * .16, 0, mY - hh * .06); shade(g, sp2, bc, [-hw * .45, mY - hh * .16, hw * .45, mY + hh * .05], Object.assign({}, rim, { ol: OLH * .7 })); } }
    // hair: one cap over the top ~40% of the head, overhanging its outline a little; fringe 'straight' | 'zigzag' | 'lobes'; it casts a soft dark band on the forehead
    if (S.hairStyle !== 'none') { const fr = hy - hh * (S.kidFringe ?? .36), ow = 1.06, fringe = S.fringe || (S.hairStyle === 'spiky' ? 'zigzag' : 'lobes');
      const cap = new Path2D(); cap.moveTo(-hw * ow, fr + hh * .1);
      if (S.hairStyle === 'spiky') { const N = 9; for (let i = 0; i <= N; i++) { const a = Math.PI * (1.08 + i * .84 / N), rr = (i % 2 ? 1.3 : 1.04) * (i === 0 || i === N ? .98 : 1), sk = (i % 2 ? (i < N / 2 ? -.12 : .12) : 0);
          cap.lineTo(Math.cos(a + sk) * hw * rr * 1.02, hy - hh * .1 + Math.sin(a + sk) * hh * rr * 1.0); } cap.lineTo(hw * ow, fr + hh * .1); }
      else { cap.bezierCurveTo(-hw * 1.07, hy - hh * .62, -hw * .62, hy - hh * 1.07, 0, hy - hh * 1.07); cap.bezierCurveTo(hw * .62, hy - hh * 1.07, hw * 1.07, hy - hh * .62, hw * ow, fr + hh * .1); }
      const n = fringe === 'zigzag' ? 7 : fringe === 'strands' ? 6 : 5; for (let i = 0; i < n; i++) { const x0 = hw * ow - i * hw * 2 * ow / n, x1 = x0 - hw * 2 * ow / n;
        if (fringe === 'straight') { cap.lineTo(x1, fr + hh * .1); continue; }
        if (fringe === 'strands') { const m = (x0 + x1) / 2, dn = hh * (.32 + .12 * ((i * 7) % 3) / 2); cap.quadraticCurveTo(x0 - (x0 - x1) * .1, fr + dn * .5, m - (x0 - x1) * (i % 2 ? .15 : -.15), fr + dn); cap.quadraticCurveTo(m, fr + dn * .45, x1, fr + hh * .04); continue; }
        if (fringe === 'zigzag') cap.lineTo((x0 + x1) / 2, fr + hh * (.24 + .05 * (i % 2))), cap.lineTo(x1, fr + hh * .06); else cap.quadraticCurveTo((x0 + x1) / 2, fr + hh * (.3 + .04 * (i % 2)), x1, fr + hh * .08); }
      cap.closePath();
      // the hair's shadow on the forehead
      g.save(); g.clip(hp); g.translate(0, hh * .13); g.fillStyle = 'rgba(60,20,40,.42)'; g.filter = `blur(${hh * .025}px)`; g.fill(cap); g.restore(); g.filter = 'none';
      { const gr = g.createLinearGradient(0, hy - hh * 1.1, 0, fr + hh * .3); gr.addColorStop(0, mix(S.hair, .16)); gr.addColorStop(.6, S.hair); gr.addColorStop(1, mix(S.hair, -.3)); g.fillStyle = gr; g.fill(cap);
        g.save(); g.clip(cap); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = hh * .07; g.beginPath(); g.arc(-hw * .05, hy - hh * .1, hw * .72, 1.18 * Math.PI, 1.55 * Math.PI); g.stroke(); const rg = g.createLinearGradient(-hw, 0, hw, 0); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(.82, 'rgba(0,0,0,0)'); rg.addColorStop(1, S.rimCol); g.lineWidth = hw * .2; g.strokeStyle = rg; g.stroke(cap); g.restore();
        g.lineWidth = OLH; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(cap); }
      const tufts = S.hairStyle === 'buns' ? [-.72, .72] : [];
      tufts.forEach(u => { const bx = u * hw, by = hy - hh * (1.0 - Math.abs(u) * .3), tp2 = new Path2D();
        if (S.hairStyle === 'buns') tp2.arc(bx, by - hh * .06, hh * .26, Math.PI * .85, Math.PI * 2.15); else { tp2.moveTo(bx - hw * .2, by + hh * .14); tp2.lineTo(bx + u * hw * .1, by - hh * .3); tp2.lineTo(bx + hw * .2, by + hh * .14); tp2.closePath(); }
        shade(g, tp2, S.hair, [bx - hw * .25, by - hh * .4, bx + hw * .25, by + hh * .1], Object.assign({}, rim, { ol: OLH })); }); }
    { const A = S.acc || {}, fy = hy + hh * .1, eyY = fy + headH * .06, eX = headW * .21, er = headW * .065, sub = Object.assign({}, rim, { ol: OLH });
      if (A.earrings) [-1, 1].forEach(sd => { g.lineWidth = headW * .024; g.strokeStyle = INK; g.beginPath(); g.arc(sd * hw * 1.0, hy + hh * .42, headW * .05, 0, 7); g.stroke(); g.lineWidth = headW * .013; g.strokeStyle = A.earrings; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(sd * hw * 1.0 - headW * .03, hy + hh * .38, headW * .008, 0, 7); g.fill(); });
      if (A.glasses) { const dark = A.glasses === 'shades', gr2 = er * 1.75; g.lineWidth = headW * .014; g.strokeStyle = A.frame || INK;
        [-1, 1].forEach(sd => { g.beginPath(); if (dark) g.ellipse(sd * eX, eyY + er * .3, gr2 * 1.15, gr2 * .85, 0, 0, 7); else g.arc(sd * eX, eyY + er * .2, gr2, 0, 7); g.fillStyle = dark ? 'rgba(20,14,30,.92)' : 'rgba(220,235,255,.25)'; g.fill(); g.stroke();
          g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = er * .3; g.beginPath(); g.moveTo(sd * eX - gr2 * .6, eyY - gr2 * .2); g.lineTo(sd * eX - gr2 * .1, eyY - gr2 * .7); g.stroke(); g.restore();
          g.beginPath(); g.moveTo(sd * (eX + gr2 * (dark ? 1.15 : 1)), eyY); g.lineTo(sd * hw * .99, eyY - er * .2); g.stroke(); });
        g.beginPath(); g.moveTo(-eX + gr2 * .95, eyY); g.quadraticCurveTo(0, eyY - er * .6, eX - gr2 * .95, eyY); g.stroke(); }
      const H = A.hat, hc = A.hatCol || '#c8302e', hc2 = A.hatCol2 || '#f2f0ea', top = hy - hh, brimY = hy - hh * .5;
      if (H === 'straw') { const br = new Path2D(); br.ellipse(0, brimY + hh * .05, hw * 1.45, hh * .2, 0, 0, 7); shade(g, br, A.hatCol || '#e8c050', [-hw * 1.45, brimY - hh * .2, hw * 1.45, brimY + hh * .3], sub);
        const cr = new Path2D(); cr.moveTo(-hw * .72, brimY + hh * .02); cr.bezierCurveTo(-hw * .78, top - hh * .25, hw * .78, top - hh * .25, hw * .72, brimY + hh * .02); cr.quadraticCurveTo(0, brimY + hh * .14, -hw * .72, brimY + hh * .02); cr.closePath(); shade(g, cr, A.hatCol || '#e8c050', [-hw, top - hh * .3, hw, brimY], sub);
        g.save(); g.clip(cr); g.fillStyle = A.bandCol || '#d8302e'; g.fillRect(-hw, brimY - hh * .2, hw * 2, hh * .2); g.strokeStyle = 'rgba(120,80,20,.35)'; g.lineWidth = 3; for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(k * hw * .1, top - hh * .3); g.lineTo(k * hw * .1 + 6, brimY); g.stroke(); } g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr);
        g.save(); g.clip(br); g.strokeStyle = 'rgba(120,80,20,.3)'; g.lineWidth = 3; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(0, brimY + hh * .05, hw * (.75 + k * .17), hh * (.1 + k * .03), 0, 0, 7); g.stroke(); } g.restore(); }
      else if (H === 'fur') { const cr = new Path2D(); cr.moveTo(-hw * .98, brimY + hh * .05); cr.bezierCurveTo(-hw * 1.08, top - hh * .62, hw * 1.08, top - hh * .62, hw * .98, brimY + hh * .05); cr.closePath(); shade(g, cr, hc2, [-hw, top - hh * .6, hw, brimY], sub);
        if (A.spots) { g.save(); g.clip(cr); g.fillStyle = A.spots; [[-.5, -.2], [.1, -.45], [.55, -.1], [-.1, .1], [-.75, .15], [.75, .25], [.3, -.15]].forEach(([u, v]) => { g.beginPath(); g.ellipse(u * hw, top + v * hh, hw * .13, hh * .1, u, 0, 7); g.fill(); }); g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr); }
        const fc = A.furCol || '#f4efe6', fy0 = brimY + hh * .02, rim2 = new Path2D(), N = 22; rim2.moveTo(-hw * 1.14, fy0);
        for (let k = 0; k <= N; k++) { const u = k / N, x = -hw * 1.14 + u * hw * 2.28; rim2.quadraticCurveTo(x - hw * .05, fy0 - hh * (.26 + (k % 2) * .06), x, fy0 - hh * .18); }
        for (let k = N; k >= 0; k--) { const u = k / N, x = -hw * 1.14 + u * hw * 2.28; rim2.quadraticCurveTo(x + hw * .05, fy0 + hh * (.18 + (k % 2) * .06), x, fy0 + hh * .12); } rim2.closePath();
        shade(g, rim2, fc, [-hw * 1.1, fy0 - hh * .3, hw * 1.1, fy0 + hh * .24], sub); g.save(); g.clip(rim2); g.strokeStyle = mix(fc, -.22); g.lineWidth = 3; for (let k = 0; k < 40; k++) { const x = -hw * 1.1 + k * hw * .056; g.beginPath(); g.moveTo(x, fy0 - hh * .14); g.lineTo(x + 6, fy0 + hh * .1); g.stroke(); } g.restore(); }
      else if (H === 'navyCap') { g.save(); g.clip(hp); const sh3 = g.createLinearGradient(0, brimY + hh * .1, 0, brimY + hh * .55); sh3.addColorStop(0, 'rgba(30,6,16,.55)'); sh3.addColorStop(1, 'rgba(30,6,16,0)'); g.fillStyle = sh3; g.fillRect(-hw * 1.1, brimY + hh * .1, hw * 2.2, hh * .45); g.restore();
        const ct = top - hh * .36, cr = new Path2D(); cr.moveTo(-hw * 1.04, brimY + hh * .16); cr.bezierCurveTo(-hw * 1.12, brimY - hh * .4, -hw * .78, ct, 0, ct); cr.bezierCurveTo(hw * .78, ct, hw * 1.12, brimY - hh * .4, hw * 1.04, brimY + hh * .16); cr.quadraticCurveTo(0, brimY + hh * .06, -hw * 1.04, brimY + hh * .16);
        shade(g, cr, hc2, [-hw, ct, hw, brimY], sub); g.save(); g.clip(cr); g.fillStyle = A.stripe || '#2a4aa8'; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * hw * .05, ct); g.lineTo(sd * hw * .16, ct); g.lineTo(sd * hw * .36, brimY + hh * .1); g.lineTo(sd * hw * .2, brimY + hh * .1); g.closePath(); g.fill(); });
        g.fillStyle = mix(hc2, -.12); g.beginPath(); g.moveTo(-hw * 1.1, brimY - hh * .06); g.quadraticCurveTo(0, brimY - hh * .2, hw * 1.1, brimY - hh * .06); g.lineTo(hw * 1.1, brimY + hh * .2); g.lineTo(-hw * 1.1, brimY + hh * .2); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(80,80,90,.35)'; g.lineWidth = 3; [-.55, .55].forEach(u => { g.beginPath(); g.moveTo(u * hw * .3, ct + hh * .05); g.quadraticCurveTo(u * hw * 1.0, brimY - hh * .45, u * hw * 1.05, brimY - hh * .1); g.stroke(); }); g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr);
        g.strokeStyle = INK; g.lineWidth = OLH * .5; g.beginPath(); g.moveTo(-hw * 1.08, brimY - hh * .06); g.quadraticCurveTo(0, brimY - hh * .2, hw * 1.08, brimY - hh * .06); g.stroke(); const bt2 = new Path2D(); bt2.arc(0, ct + hh * .03, hh * .05, 0, 7); shade(g, bt2, mix(hc2, -.1), [-20, ct - 10, 20, ct + 20], Object.assign({}, sub, { rim: false }));
        const vz = new Path2D(); vz.moveTo(-hw * 1.0, brimY + hh * .14); vz.bezierCurveTo(-hw * .8, brimY + hh * .5, hw * .8, brimY + hh * .5, hw * 1.0, brimY + hh * .14); vz.quadraticCurveTo(0, brimY + hh * .26, -hw * 1.0, brimY + hh * .14); shade(g, vz, mix(hc2, -.08), [-hw, brimY, hw, brimY + hh * .5], sub);
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-hw * .6, brimY + hh * .3); g.quadraticCurveTo(0, brimY + hh * .38, hw * .55, brimY + hh * .3); g.stroke(); }
      else if (H === 'cap') { const cr = new Path2D(); cr.moveTo(-hw * 1.0, brimY + hh * .08); cr.bezierCurveTo(-hw * 1.05, top - hh * .3, hw * 1.05, top - hh * .3, hw * 1.0, brimY + hh * .08); cr.quadraticCurveTo(0, brimY + hh * .02, -hw * 1.0, brimY + hh * .08); shade(g, cr, hc, [-hw, top - hh * .3, hw, brimY], sub);
        g.save(); g.clip(cr); g.strokeStyle = mix(hc, -.3); g.lineWidth = 4; [-.45, 0, .45].forEach(u => { g.beginPath(); g.moveTo(0, top - hh * .25); g.quadraticCurveTo(u * hw * 1.2, top + hh * .1, u * hw * 1.4, brimY + hh * .1); g.stroke(); }); g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr);
        const vz = new Path2D(); vz.moveTo(-hw * .92, brimY + hh * .06); vz.bezierCurveTo(-hw * .7, brimY + hh * .42, hw * .7, brimY + hh * .42, hw * .92, brimY + hh * .06); vz.quadraticCurveTo(0, brimY + hh * .2, -hw * .92, brimY + hh * .06); shade(g, vz, A.visorCol || mix(hc, -.15), [-hw, brimY, hw, brimY + hh * .42], sub);
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-hw * .6, brimY + hh * .2); g.quadraticCurveTo(0, brimY + hh * .3, hw * .6, brimY + hh * .2); g.stroke(); const bt = new Path2D(); bt.arc(0, top - hh * .26, hh * .055, 0, 7); shade(g, bt, mix(hc, -.15), [-20, top - hh * .3, 20, top - hh * .2], Object.assign({}, sub, { rim: false })); }
      else if (H === 'beanie') { const cr = new Path2D(); cr.moveTo(-hw * 1.03, brimY); cr.bezierCurveTo(-hw * 1.1, top - hh * .55, hw * 1.1, top - hh * .55, hw * 1.03, brimY); cr.closePath(); shade(g, cr, hc, [-hw, top - hh * .5, hw, brimY], sub);
        g.save(); g.clip(cr); g.strokeStyle = mix(hc, -.25); g.lineWidth = 4; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(k * hw * .16, top - hh * .5); g.lineTo(k * hw * .16, brimY); g.stroke(); } g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr);
        const fo = new Path2D(); fo.roundRect(-hw * 1.07, brimY - hh * .12, hw * 2.14, hh * .26, hh * .1); shade(g, fo, mix(hc, -.1), [-hw, brimY - hh * .12, hw, brimY + hh * .14], sub); const pm = new Path2D(); pm.arc(0, top - hh * .5, hh * .17, 0, 7); shade(g, pm, hc2, [-hh * .2, top - hh * .7, hh * .2, top - hh * .3], sub); }
      else if (H === 'top') { const br = new Path2D(); br.ellipse(0, brimY, hw * 1.2, hh * .12, 0, 0, 7); shade(g, br, hc, [-hw * 1.2, brimY - hh * .12, hw * 1.2, brimY + hh * .12], sub); const cr = new Path2D(); cr.moveTo(-hw * .72, brimY); cr.lineTo(-hw * .78, top - hh * .95); cr.quadraticCurveTo(0, top - hh * 1.05, hw * .78, top - hh * .95); cr.lineTo(hw * .72, brimY); cr.quadraticCurveTo(0, brimY + hh * .08, -hw * .72, brimY); shade(g, cr, hc, [-hw, top - hh, hw, brimY], sub);
        g.save(); g.clip(cr); g.fillStyle = A.bandCol || mix(hc, -.4); g.fillRect(-hw, brimY - hh * .28, hw * 2, hh * .2); g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(cr); }
      else if (H === 'crown') { const cr = new Path2D(), n = 5; cr.moveTo(-hw * .7, brimY - hh * .05); for (let k = 0; k <= n; k++) { const x = -hw * .7 + k * hw * 1.4 / n; cr.lineTo(x, top - hh * .45); if (k < n) cr.lineTo(x + hw * .7 / n, top - hh * .05); } cr.lineTo(hw * .7, brimY - hh * .05); cr.closePath(); shade(g, cr, A.hatCol || '#f2c83a', [-hw, top - hh * .45, hw, brimY], sub);
        [-.4, 0, .4].forEach((u, i) => { g.fillStyle = ['#d8302e', '#3a8ae8', '#2aa84a'][i]; g.beginPath(); g.arc(u * hw, brimY - hh * .22, hh * .06, 0, 7); g.fill(); }); }
      else if (H === 'band') { const b = new Path2D(); b.moveTo(-hw * 1.03, brimY + hh * .02); b.quadraticCurveTo(0, brimY - hh * .14, hw * 1.03, brimY + hh * .02); b.lineTo(hw * 1.02, brimY + hh * .2); b.quadraticCurveTo(0, brimY + hh * .04, -hw * 1.02, brimY + hh * .2); b.closePath(); shade(g, b, A.hatCol || '#fbfaf6', [-hw, brimY - hh * .14, hw, brimY + hh * .2], sub);
        const tl = new Path2D(); tl.moveTo(hw * .95, brimY + hh * .05); tl.quadraticCurveTo(hw * 1.4, brimY + hh * .1, hw * 1.45, brimY + hh * .5); tl.lineTo(hw * 1.32, brimY + hh * .48); tl.quadraticCurveTo(hw * 1.25, brimY + hh * .2, hw * .95, brimY + hh * .18); tl.closePath(); shade(g, tl, A.hatCol || '#fbfaf6', [hw, brimY, hw * 1.5, brimY + hh * .5], sub); }
      else if (H === 'bandana') { const b = new Path2D(); b.moveTo(-hw * 1.05, brimY + hh * .08); b.bezierCurveTo(-hw * 1.1, top - hh * .3, hw * 1.1, top - hh * .3, hw * 1.05, brimY + hh * .08); b.quadraticCurveTo(0, brimY - hh * .02, -hw * 1.05, brimY + hh * .08); shade(g, b, hc, [-hw, top - hh * .3, hw, brimY], sub);
        g.save(); g.clip(b); g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(-hw * .8 + (k % 5) * hw * .4, top + (k > 4 ? hh * .1 : -hh * .15), hh * .05, 0, 7); g.fill(); } g.restore(); g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(b);
        const k2 = new Path2D(); k2.moveTo(-hw * 1.0, brimY); k2.lineTo(-hw * 1.35, brimY + hh * .15); k2.lineTo(-hw * 1.25, brimY - hh * .12); k2.closePath(); shade(g, k2, hc, [-hw * 1.4, brimY - hh * .2, -hw, brimY + hh * .2], sub); } }
    if (o.out) { const m = g.getTransform(); o.out.head = [m.e, m.b * 0 + m.d * hy + m.f]; o.out.chest = [m.e, m.d * (shY + torH * .35) + m.f]; }
    if (o.headDetail) o.headDetail(g, { hw, hh, hy, S });
    g.restore();
    // a coat worn over the shoulders like a cape: its side drapes hang behind the arms
    { const A = S.acc || {}, shx = Math.max(sw, cw * .88) * .95, shy0 = shY + torH * .16; if (A.capeFront) { const cy2 = hemY(A.capeLen ?? .55); [-1, 1].forEach(sd => { const dp = new Path2D(), x = v => sd * v, sway2 = Math.sin(t * 1.5 + sd) * 8; dp.moveTo(x(shx * .55), shY - 6); dp.bezierCurveTo(x(shx * 1.2), shY - 10, x(shx * 1.45), shy0, x(shx * 1.42 + 10), shy0 + torH * .3);
          dp.bezierCurveTo(x(shx * 1.5 + 20), (shy0 + cy2) / 2, x(shx * 1.48 + 30) + sway2, cy2 - 40, x(shx * 1.5 + 34) + sway2, cy2); dp.quadraticCurveTo(x(shx * 1.25 + 30) + sway2, cy2 + 14, x(shx * 1.02 + 20) + sway2, cy2 - 6);
          dp.bezierCurveTo(x(shx * 1.05 + 10), cy2 - 120, x(shx * 1.08), shy0 + torH * .4, x(shx * .98), shy0 + torH * .1); dp.quadraticCurveTo(x(shx * .8), shY + 8, x(shx * .55), shY - 6); dp.closePath();
          shade(g, dp, A.capeFront, [x(shx * .5), shY, x(shx * 1.6), cy2], Object.assign({ cyl: 1 }, rim)); g.save(); g.clip(dp); g.strokeStyle = mix(A.capeFront, -.18); g.lineWidth = 5; [.35, .7].forEach(u => { g.beginPath(); g.moveTo(x(shx * (1.1 + u * .3)), shy0 + torH * .3); g.quadraticCurveTo(x(shx * (1.15 + u * .3)), (shy0 + cy2) / 2, x(shx * (1.1 + u * .35) + 20) + sway2, cy2); g.stroke(); }); g.restore(); }); }
    }
    // arms (drawn after the head so raised hands can come in front of it)
    [[-1, P.armL], [1, P.armR]].forEach(([sd, [a, e, hand]]) => { const s0 = [sd * sw * 1.02, shY + torH * .13], el = pt(s0, sd * a, armLen * .5), wr = pt(el, sd * (a + e), armLen * .5);
      noodle(g, s0, el, wr, armR * .95, armR * .78, S.skin, ol); const slv = S.sleeve || (OT === 'dress' ? 'short' : OT ? 'long' : 'short'), scol = OT && OT !== 'dress' ? ocol : S.top, wide = OT === 'robe' ? 1.45 : 1;
      if (slv !== 'none') { const st = slv === 'long' ? .9 : .5, flare = slv === 'long' ? 1.22 : 1.3, nd = noodle(g, s0, el, wr, armR * 1.12, armR * flare * wide, scol, ol, st, 1);
        // hem band: a darker band just inside the sleeve end, across the sleeve
        const Lh = nd.L, Rh = nd.R, n = nd.N, k0 = Math.max(0, n - 4), band = new Path2D(); band.moveTo(Lh[k0][0], Lh[k0][1]); for (let k = k0; k <= n; k++) band.lineTo(Lh[k][0], Lh[k][1]); for (let k = n; k >= k0; k--) band.lineTo(Rh[k][0], Rh[k][1]); band.closePath();
        g.fillStyle = slv === 'long' && O && O.lining ? O.lining : mix(scol, -.22); g.fill(band); g.strokeStyle = INK; g.lineWidth = ol * .6; g.beginPath(); g.moveTo(Lh[k0][0], Lh[k0][1]); g.lineTo(Rh[k0][0], Rh[k0][1]); g.stroke();
        // fabric folds: two short creases at the bend (long sleeves) or one under the shoulder (short)
        const cq = (tt) => qb(s0, [2 * el[0] - (s0[0] + wr[0]) / 2, 2 * el[1] - (s0[1] + wr[1]) / 2], wr, tt); g.strokeStyle = mix(scol, -.38); g.lineWidth = ol * .55; g.lineCap = 'round';
        (slv === 'long' ? [.42, .52] : [.25]).forEach(tt => { const p0 = cq(tt), p1 = cq(tt + .04); g.beginPath(); g.moveTo(p0[0] - armR * .5, p0[1] - armR * .1); g.quadraticCurveTo(p1[0], p1[1] + armR * .15, p0[0] + armR * .45, p0[1] - armR * .2); g.stroke(); }); }
      const fa = sd * (a + e), fr2 = Math.max(headW * .12, armR * 1.45), f = pt(wr, fa, armR * .5); if (o.out) { const m = g.getTransform(), q = [f[0], f[1] + fr2 * .4]; o.out[sd < 0 ? 'handL' : 'handR'] = [m.a * q[0] + m.c * q[1] + m.e, m.b * q[0] + m.d * q[1] + m.f]; }
      if (hand === 'open' || hand === 'point') { g.save(); g.translate(f[0], f[1]); g.rotate(-fa); g.scale(sd, 1);   // local frame: fingers point +y (along the forearm), thumb toward -x (the body side)
        const fing = hand === 'point' ? [[0, 1.35]] : [[-.42, .95], [-.14, 1.1], [.14, 1.08], [.42, .92]];
        fing.forEach(([fx, L]) => { const fp2 = new Path2D(); fp2.roundRect(fx * fr2 - fr2 * .16, fr2 * .2, fr2 * .32, fr2 * L, fr2 * .16); shade(g, fp2, S.skin, [-fr2, 0, fr2, fr2 * 1.5], Object.assign({}, rim, { rim: false, ol: ol * .8 })); });
        if (hand === 'point') [[-.3, .55], [0, .6], [.3, .55]].forEach(([fx, L]) => { const k2 = new Path2D(); k2.arc(fx * fr2, fr2 * .5, fr2 * .2, 0, 7); shade(g, k2, S.skin, [-fr2, 0, fr2, fr2], Object.assign({}, rim, { rim: false, ol: ol * .8 })); });
        const pm = new Path2D(); pm.ellipse(0, fr2 * .15, fr2 * .72, fr2 * .62, 0, 0, 7); shade(g, pm, S.skin, [-fr2, -fr2, fr2, fr2], Object.assign({}, rim, { ol: ol * .9 }));
        const tb = new Path2D(); tb.ellipse(-fr2 * .72, fr2 * .25, fr2 * .2, fr2 * .42, .7, 0, 7); shade(g, tb, S.skin, [-fr2, 0, 0, fr2], Object.assign({}, rim, { rim: false, ol: ol * .8 }));
        g.strokeStyle = mix(S.skin, -.4); g.lineWidth = fr2 * .06; g.beginPath(); g.arc(0, fr2 * .05, fr2 * .32, .2, 1.9); g.stroke(); g.restore(); }
      else { const fp = new Path2D(); fp.ellipse(f[0], f[1], fr2, fr2 * 1.05, 0, 0, 7); shade(g, fp, S.skin, [f[0] - fr2, f[1] - fr2, f[0] + fr2, f[1] + fr2], rim);
      const th = new Path2D(); th.ellipse(f[0] - sd * fr2 * .8, f[1] - fr2 * .2, fr2 * .34, fr2 * .48, -sd * .4, 0, 7); shade(g, th, S.skin, [f[0] - 40, f[1] - 26, f[0] - 10, f[1] + 10], Object.assign({}, rim, { rim: false }));
      if (S.lava) { g.save(); g.clip(fp); const lg2 = g.createRadialGradient(f[0], f[1], 0, f[0], f[1], fr2 * 1.1); lg2.addColorStop(0, '#fff2a0'); lg2.addColorStop(.45, '#ff9a2a'); lg2.addColorStop(1, '#c8281a'); g.fillStyle = lg2; g.fillRect(f[0] - fr2 * 1.2, f[1] - fr2 * 1.2, fr2 * 2.4, fr2 * 2.4);
        g.strokeStyle = '#7a140e'; g.lineWidth = fr2 * .09; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(f[0] - fr2 + k * fr2 * .6, f[1] - fr2); g.lineTo(f[0] - fr2 * .7 + k * fr2 * .55, f[1]); g.lineTo(f[0] - fr2 * .9 + k * fr2 * .6, f[1] + fr2); g.stroke(); } g.restore(); g.lineWidth = ol; g.strokeStyle = INK; g.stroke(fp);
        g.save(); g.globalCompositeOperation = 'lighter'; const gl2 = g.createRadialGradient(f[0], f[1], 0, f[0], f[1], fr2 * 2.6); gl2.addColorStop(0, 'rgba(255,140,40,.55)'); gl2.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gl2; g.beginPath(); g.arc(f[0], f[1], fr2 * 2.6, 0, 7); g.fill(); g.restore();
        for (let k = 0; k < 3; k++) { const ph = (t * .9 + k * .33) % 1, dx = f[0] + (k - 1) * fr2 * .5, dy = f[1] + fr2 * .9 + ph * fr2 * 1.6, dr = fr2 * .16 * (1 - ph * .6); g.fillStyle = '#ff8a2a'; g.beginPath(); g.ellipse(dx, dy, dr, dr * 1.4, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } }
      else { g.strokeStyle = mix(S.skin, -.45); g.lineWidth = fr2 * .07; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const yy = f[1] - fr2 * .3 + k * fr2 * .3; g.beginPath(); g.moveTo(f[0] + sd * fr2 * .15, yy); g.quadraticCurveTo(f[0] + sd * fr2 * .5, yy + fr2 * .08, f[0] + sd * fr2 * .72, yy - fr2 * .05); g.stroke(); } } } });
    { const A = S.acc || {}, shx = Math.max(sw, cw * .88) * .95, shy0 = shY + torH * .16;
      if (A.epaulettes) [-1, 1].forEach(sd => { const ex = sd * shx * 1.0, ey = shY + torH * .06, ew = headW * .2, ep = new Path2D(); ep.ellipse(ex, ey, ew, ew * .5, sd * .28, 0, 7);
        for (let k = 0; k < 7; k++) { const fx = ex - ew * .78 + k * ew * .26, fl = new Path2D(); fl.roundRect(fx - 6, ey + ew * .2, 12, ew * (.8 + .08 * Math.sin(t * 3 + k)), 6); shade(g, fl, mix(A.epaulettes, -.08), [fx - 7, ey, fx + 7, ey + ew * .8], Object.assign({}, rim, { rim: false, ol: 4 })); }
        shade(g, ep, A.epaulettes, [ex - ew, ey - ew * .42, ex + ew, ey + ew * .42], Object.assign({}, rim, { ol: ol * .9 })); g.strokeStyle = mix(A.epaulettes, -.3); g.lineWidth = 4; g.beginPath(); g.ellipse(ex, ey, ew * .62, ew * .28, sd * .28, 0, 7); g.stroke(); const eb = new Path2D(); eb.arc(ex - sd * ew * .55, ey - ew * .05, ew * .12, 0, 7); shade(g, eb, mix(A.epaulettes, .15), [ex - ew, ey - ew, ex, ey], Object.assign({}, rim, { rim: false, ol: 3 })); }); }
    g.restore(); }
  // ---- performance (his acting, measured frame by frame): key poses snap in ~0.2 s with a small anticipation dip the other way and a ~10% overshoot,
  // the forearm trails the upper arm (follow-through), poses hold with a gentle bob, lowering is slower (~0.35 s); each new key gives a little hop;
  // the face swaps on the same beat as the gesture, with a 2-frame squint between big changes; the mouth flaps while talking.
  const GEST = { idle: { armL: [.14, -.22, 'fist'], armR: [.1, -.16, 'fist'] }, fistUp: { armL: [.14, -.22, 'fist'], armR: [2.8, .1, 'fist'], lean: -.03, tilt: .05 },
    cheer: { armL: [2.55, .3, 'fist'], armR: [2.55, .3, 'fist'], tilt: 0 }, palm: { armL: [.14, -.22, 'fist'], armR: [.85, 2.05, 'open'], tilt: -.07, lean: .02 },
    present: { armL: [.14, -.22, 'fist'], armR: [1.2, .45, 'open'], lean: .03, tilt: .06 }, tada: { armL: [1.3, .3, 'open'], armR: [1.3, .3, 'open'], tilt: 0 },
    point: { armL: [.14, -.22, 'fist'], armR: [1.65, -.1, 'point'], lean: .04, tilt: -.04 }, think: { armL: [.35, -1.3, 'fist'], armR: [.45, 2.45, 'fist'], tilt: .1 },
    shrug: { armL: [.55, 1.55, 'open'], armR: [.55, 1.55, 'open'], tilt: .12 }, clasp: { armL: [.3, -1.25, 'fist'], armR: [.3, -1.25, 'fist'] },
    handsHead: { armL: [2.35, 1.45, 'open'], armR: [2.35, 1.45, 'open'], tilt: .05 }, facepalm: { armL: [.14, -.22, 'fist'], armR: [.55, 2.75, 'open'], tilt: .12, lean: -.02 },
    wave: { armL: [.14, -.22, 'fist'], armR: [2.2, .55, 'open'], tilt: .06 } };
  const easeO = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // back-out: ~10% overshoot
  const curve = (u) => u < .22 ? -.08 * Math.sin(u / .22 * Math.PI) : easeO((u - .22) / .78);           // anticipation dip, then snap with overshoot
  const lerpArm = (A0, A1, u, ue) => [A0[0] + (A1[0] - A0[0]) * u, A0[1] + (A1[1] - A0[1]) * ue, (u > .3 ? A1 : A0)[2]];
  // keys: [[t, gesture, face, { talk: [t0, t1], hold }]...]; returns the props for kaelBase2D at time t
  function kaelPerform(keys, t) { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const K = keys[i], Kp = keys[Math.max(0, i - 1)];
    const G1 = GEST[K[1]] || GEST.idle, G0 = i ? (GEST[Kp[1]] || GEST.idle) : G1, lowering = (G1.armR[0] + G1.armL[0]) < (G0.armR[0] + G0.armL[0]) - .3, D = lowering ? .34 : .22;
    const dt = t - K[0], u = Math.min(1, Math.max(0, dt / D)), ue = Math.min(1, Math.max(0, (dt - .05) / D)), c = i ? curve(u) : 1, ce = i ? curve(ue) : 1;
    const pose = { armL: lerpArm(G0.armL, G1.armL, c, ce), armR: lerpArm(G0.armR, G1.armR, c, ce), tilt: (G0.tilt || 0) + ((G1.tilt || 0) - (G0.tilt || 0)) * c + Math.sin(t * 1.7) * .015, lean: (G0.lean || 0) + ((G1.lean || 0) - (G0.lean || 0)) * c };
    // the hold: a gentle bob and a little arm drift
    const hold = Math.max(0, dt - D); pose.armL[0] += Math.sin(t * 2.3) * .03; pose.armR[0] += Math.sin(t * 2.3 + 1) * .03;
    const hop = (i && dt < .3 ? Math.sin(dt / .3 * Math.PI) * 18 : 0) + Math.abs(Math.sin(t * 2.4)) * 3;
    const prevFace = Kp[2] || 'neutral', face = K[2] || prevFace, swap = i && face !== prevFace && dt < .067 && !['neutral', 'smile'].includes(face) ? 'sleep' : null;
    const tk = K[3] && K[3].talk, talking = tk && t >= tk[0] && t < tk[1], talk = talking ? Math.max(0, Math.sin((t - tk[0]) * 19)) * (.6 + .4 * Math.sin(t * 5.3)) : 0;
    return { pose, face: swap || face, hop, talk, blink: (((t * .45 + .7) % 3.4) < .1) && !swap }; }
  window.kaelPerform = kaelPerform; window.KAEL_GESTURES = Object.keys(GEST);
  // o.halo: a pale sticker border round the whole figure (as on his coat guy in op10)
  function kaelDraw(g, o) { if (!o.halo) return kaelBase2D(g, o); const W = g.canvas.width, H = g.canvas.height, cv = kaelDraw.cv || (kaelDraw.cv = document.createElement('canvas')); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.setTransform(g.getTransform()); kaelBase2D(c, Object.assign({}, o, { halo: null })); c.setTransform(1, 0, 0, 1, 0, 0);
    const sil = kaelDraw.sil || (kaelDraw.sil = document.createElement('canvas')); sil.width = W; sil.height = H; const q = sil.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = o.halo; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
    const r = (o.haloW || 4.5) * (o.s || 1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); } g.drawImage(cv, 0, 0); g.restore(); }
  window.kaelBase2D = kaelBase2D; window.kaelDraw = kaelDraw;
})();
