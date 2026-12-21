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
  const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const mix = (c, k) => { const [r, g, b] = hex(c), t = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${Math.round(r + (t - r) * a)},${Math.round(g + (t - g) * a)},${Math.round(b + (t - b) * a)})`; };
  // fill a path softly (light top-left -> dark bottom-right), add a rim light along one edge, then a thin outline
  function shade(g, path, col, box, o = {}) { const [x0, y0, x1, y1] = box, gr = o.cyl ? g.createLinearGradient(x0, 0, x1, 0) : g.createLinearGradient(x0, y0, x1 + (x1 - x0) * .2, y1);
    if (o.cyl) { gr.addColorStop(0, mix(col, -.28)); gr.addColorStop(.22, mix(col, .02)); gr.addColorStop(.4, mix(col, .1)); gr.addColorStop(.72, col); gr.addColorStop(1, mix(col, -.38)); }
    else { gr.addColorStop(0, mix(col, .16)); gr.addColorStop(.45, col); gr.addColorStop(1, mix(col, -.34)); } g.fillStyle = gr; g.fill(path);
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
  const pt = (o, ang, len) => [o[0] + Math.sin(ang) * len, o[1] + Math.cos(ang) * len];   // angle 0 = straight down
  // the face: drawn in head units (W wide, H tall) centred at (cx, cy)
  // faces at main-character size: bigger dark eyes with a strong glint, thick short brows, expressive mouths (teeth + tongue)
  const FACES = { neutral: { brow: 0, mouth: 'line' }, smile: { brow: .1, mouth: 'smile' }, happy: { eye: 'arc', brow: .2, mouth: 'open' }, serious: { lid: .5, brow: -.5, mouth: 'line' },
    angry: { lid: .6, brow: -.8, mouth: 'grit' }, shock: { eye: 'wide', brow: .7, mouth: 'o' }, sleep: { eye: 'shut', brow: 0, mouth: 'line' }, smug: { lid: .55, brow: -.2, mouth: 'smirk' },
    sad: { lid: .25, brow: .6, mouth: 'frown' }, laugh: { eye: 'squint', brow: .3, mouth: 'open' }, determined: { lid: .3, brow: -.6, mouth: 'grin' }, worry: { brow: .7, mouth: 'wobble' } };
  function face(g, cx, cy, W, H, name, o) { const F = Object.assign({}, FACES[name] || FACES.neutral), gap = W * .2, ey = cy + H * .0, er = W * .062; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
    const blink = o.blink || F.eye === 'shut';
    [-1, 1].forEach(sd => { const x = cx + sd * gap; g.fillStyle = INK;
      if (blink) { g.lineWidth = W * .03; g.beginPath(); g.arc(x, ey - er * .5, er * 1.1, .16 * Math.PI, .84 * Math.PI); g.stroke(); }
      else if (F.eye === 'squint') { g.lineWidth = W * .042; g.beginPath(); g.moveTo(x + sd * er * 1.3, ey - er * 1.05); g.lineTo(x - sd * er * 1.0, ey); g.lineTo(x + sd * er * 1.3, ey + er * 1.05); g.stroke(); }
      else if (F.eye === 'arc') { g.lineWidth = W * .032; g.beginPath(); g.arc(x, ey + er * .7, er * 1.15, 1.16 * Math.PI, 1.84 * Math.PI); g.stroke(); }
      else if (F.eye === 'wide') { const r = er * 1.35; g.beginPath(); g.ellipse(x, ey, r * 1.25, r * 1.45, 0, 0, 7); g.fillStyle = '#fbfaf6'; g.fill(); g.lineWidth = W * .02; g.stroke(); g.fillStyle = INK;
        g.beginPath(); g.ellipse(x, ey, r * .55, r * .77, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .2, ey - r * .3, r * .22, 0, 7); g.fill(); }
      else { // almond eye: a dark round iris with a glint, a thick upper lid that ends in lash flicks at the outer corner, a short lower line
        const r = er * .9, lid = F.lid ?? .28, tilt = -sd * (F.brow || 0) * .25, lidY = (u) => ey - r * 1.02 + lid * r * 1.3 + u * tilt * r;
        g.save(); g.beginPath(); g.ellipse(x, ey, r * 1.25, r * 1.02, 0, 0, 7); g.clip();
        g.fillStyle = '#fbf8f2'; g.fillRect(x - r * 1.4, ey - r * 1.2, r * 2.8, r * 2.4);
        const ig = g.createRadialGradient(x - r * .2, ey - r * .2, r * .1, x, ey, r * .95); ig.addColorStop(0, o.iris || '#4a2e22'); ig.addColorStop(1, '#140c10'); g.fillStyle = ig; g.beginPath(); g.arc(x + sd * r * .08, ey + r * .08, r * .82, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .22, ey - r * .25, r * .24, 0, 7); g.fill();
        g.fillStyle = o.skin || '#f6d2b4'; g.beginPath(); g.moveTo(x - r * 1.5, ey - r * 1.4); g.lineTo(x + r * 1.5, ey - r * 1.4); g.lineTo(x + r * 1.5, lidY(sd)); g.lineTo(x - r * 1.5, lidY(-sd)); g.closePath(); g.fill(); g.restore();
        g.lineWidth = W * .03; g.beginPath(); g.moveTo(x - sd * r * 1.25, lidY(-sd) + r * .25); g.quadraticCurveTo(x, lidY(0) - r * .22, x + sd * r * 1.35, lidY(sd) + r * .05); g.stroke();
        g.lineWidth = W * .02; const lc = o.lashes ? 2 : 1; for (let k = 0; k < lc; k++) { g.beginPath(); g.moveTo(x + sd * r * (1.15 - k * .25), lidY(sd) + r * (.08 + k * .05)); g.lineTo(x + sd * r * (1.6 - k * .2), lidY(sd) - r * (.25 + k * .2)); g.stroke(); }
        g.lineWidth = W * .012; g.beginPath(); g.moveTo(x + sd * r * .1, ey + r * 1.0); g.quadraticCurveTo(x + sd * r * .7, ey + r * .95, x + sd * r * 1.05, ey + r * .55); g.stroke(); } });
    // thick short brows
    if (F.brow != null) { const b = F.brow, by = ey - er * 2.3; [-1, 1].forEach(sd => { const x = cx + sd * gap; g.beginPath(); g.moveTo(x - sd * er * 1.2, by + (b < 0 ? -b * er * .2 : -b * er * .7)); g.lineTo(x + sd * er * 1.3, by + (b < 0 ? b * er * 1.1 : 0)); g.lineWidth = W * .045; g.stroke(); }); }
    const my = cy + H * .25, mw = W * .085; g.lineWidth = W * .03;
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
    else if (F.mouth === 'grin' || F.mouth === 'grit') { const wd = mw * 1.3, ht = mw * .7; g.beginPath(); g.roundRect(cx - wd, my - ht * .5, wd * 2, ht, ht * .45); g.fillStyle = '#fbfaf6'; g.fill(); g.stroke(); g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx - wd * .9, my); g.lineTo(cx + wd * .9, my); g.stroke(); if (F.mouth === 'grit') for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * wd * .35, my - ht * .45); g.lineTo(cx + k * wd * .35, my + ht * .45); g.stroke(); } } }

  function kaelBase2D(g, o) { const S = Object.assign({ skin: '#f6d2b4', top: '#3a6ac8', bottom: '#2a3048', shoes: '#2a2026', hair: '#2a1e18', hairStyle: 'short', face: 'neutral', rimCol: 'rgba(150,200,255,.55)' }, o), kid = S.kid || 0, t = o.t || 0;
    const P = Object.assign({ armL: [.08, -.62], armR: [.1, -.5], legL: 0, legR: 0, kneeL: 0, kneeR: 0, tilt: 0, lean: 0 }, o.pose || {});
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale(o.s || 1, o.s || 1); if (o.flip) g.scale(-1, 1);
    const legLen = 290 - kid * 120, torH = 340 - kid * 130, headH = 300 + kid * 90, headW = headH * 1.18, torW = headW * (.84 - kid * .2), legR = 15 - kid * 2, armR = 27 - kid * 4, armLen = 215 - kid * 70, breath = Math.sin(t * 2.2) * 3;
    const hipY = -legLen, shY = hipY - torH + breath, ol = 8, rim = { rimCol: S.rimCol, ol };
    g.rotate(P.lean); g.fillStyle = 'rgba(10,8,24,.28)'; g.beginPath(); g.ellipse(0, 4, 150, 22, 0, 0, 7); g.fill();
    // legs (behind the torso): one smooth tube each, small round shoes
    [[-1, P.legL, P.kneeL], [1, P.legR, P.kneeR]].forEach(([sd, a, k]) => { const h = [sd * torW * .24, hipY + 6], kn = pt(h, a, legLen * .5), ft = pt(kn, a - k, legLen * .5 - 14);
      limb(g, [h, kn, ft], legR, S.bottom, ol);
      const sh = new Path2D(); sh.ellipse(ft[0] + sd * 8, ft[1] + 10, legR * 2.3, legR * 1.3, 0, 0, 7); shade(g, sh, S.shoes, [ft[0] - 40, ft[1] - 20, ft[0] + 50, ft[1] + 36], rim); });
    // torso: a tall straight column with rounded shoulders, a little narrower at the hem
    const tw = torW / 2, col = (y0, y1, k0, k1) => { const p = new Path2D(); p.moveTo(-tw * k1, y1); p.lineTo(-tw * k0 * .98, y0 + tw * .5); p.quadraticCurveTo(-tw * k0, y0, -tw * k0 * .45, y0 - 4); p.quadraticCurveTo(0, y0 - 10, tw * k0 * .45, y0 - 4);
      p.quadraticCurveTo(tw * k0, y0, tw * k0 * .98, y0 + tw * .5); p.lineTo(tw * k1, y1); p.quadraticCurveTo(0, y1 + 14, -tw * k1, y1); p.closePath(); return p; };
    const pp = new Path2D(); pp.moveTo(-tw * .9, hipY - 30); pp.lineTo(tw * .9, hipY - 30); pp.lineTo(tw * .9, hipY + 30); pp.quadraticCurveTo(0, hipY + 44, -tw * .9, hipY + 30); pp.closePath(); shade(g, pp, S.bottom, [-tw, hipY - 30, tw, hipY + 44], Object.assign({ cyl: 1 }, rim));
    const sp = col(shY, hipY, 1, .93);
    shade(g, sp, S.top, [-tw, shY, tw, hipY], Object.assign({ cyl: 1 }, rim)); g.save(); g.clip(sp); const hs = g.createRadialGradient(0, shY - 10, 10, 0, shY - 10, tw * 1.1); hs.addColorStop(0, 'rgba(20,10,40,.35)'); hs.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = hs; g.fillRect(-tw * 1.2, shY - 30, tw * 2.4, torH * .6); g.restore(); if (o.detail) o.detail(g, { tw, shY, hipY, torH, kid, S });
    // arms: one smooth tube each (sleeve to the elbow), round mitten fists with a thumb
    [[-1, P.armL], [1, P.armR]].forEach(([sd, [a, e]]) => { const s0 = [sd * tw * .84, shY + armR * 1.1], el = pt(s0, sd * a, armLen * .52), wr = pt(el, sd * (a + e), armLen * .48);
      limb(g, [s0, el, wr], armR * .88, S.skin, ol); const sl = [el[0] + (wr[0] - el[0]) * .12, el[1] + (wr[1] - el[1]) * .12]; limb(g, [s0, el, sl], armR, S.top, ol);
      const f = pt(wr, sd * (a + e), armR * .7), fr2 = headW * .125, fp = new Path2D(); fp.arc(f[0], f[1], fr2, 0, 7); shade(g, fp, S.skin, [f[0] - fr2, f[1] - fr2, f[0] + fr2, f[1] + fr2], rim);
      const th = new Path2D(); th.ellipse(f[0] - sd * fr2 * .78, f[1] - fr2 * .25, fr2 * .36, fr2 * .5, -sd * .4, 0, 7); shade(g, th, S.skin, [f[0] - 40, f[1] - 26, f[0] - 10, f[1] + 10], Object.assign({}, rim, { rim: false }));
      g.strokeStyle = mix(S.skin, -.45); g.lineWidth = fr2 * .07; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const yy = f[1] - fr2 * .3 + k * fr2 * .3; g.beginPath(); g.moveTo(f[0] + sd * fr2 * .15, yy); g.quadraticCurveTo(f[0] + sd * fr2 * .5, yy + fr2 * .08, f[0] + sd * fr2 * .72, yy - fr2 * .05); g.stroke(); } });
    // head: a wide dumpling (widest low down, broad soft chin, a flatter top), sitting on the shoulders with no neck
    g.save(); const hcY = shY - headH * .4; g.translate(0, shY + 6); g.rotate(P.tilt); g.translate(0, -(shY + 6)); const hw = headW / 2, hh = headH / 2, hy = hcY, OLH = headW * .024;
    const hp = new Path2D(); hp.moveTo(0, hy - hh); hp.bezierCurveTo(hw * .56, hy - hh, hw, hy - hh * .56, hw, hy + hh * .02); hp.bezierCurveTo(hw, hy + hh * .66, hw * .66, hy + hh, 0, hy + hh);
    hp.bezierCurveTo(-hw * .66, hy + hh, -hw, hy + hh * .66, -hw, hy + hh * .02); hp.bezierCurveTo(-hw, hy - hh * .56, -hw * .56, hy - hh, 0, hy - hh); hp.closePath();
        { const gr = g.createLinearGradient(0, hy - hh, 0, hy + hh); gr.addColorStop(0, mix(S.skin, .1)); gr.addColorStop(.55, S.skin); gr.addColorStop(1, mix(S.skin, -.22)); g.fillStyle = gr; g.fill(hp);
      g.save(); g.clip(hp); const lg = g.createRadialGradient(-hw * .35, hy - hh * .2, 4, -hw * .35, hy - hh * .2, hw * .9); lg.addColorStop(0, 'rgba(255,245,230,.28)'); lg.addColorStop(1, 'rgba(255,245,230,0)'); g.fillStyle = lg; g.fillRect(-hw * 1.2, hy - hh * 1.2, hw * 2.4, hh * 2.4);
      const rg = g.createLinearGradient(-hw, 0, hw, 0); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(.82, 'rgba(0,0,0,0)'); rg.addColorStop(1, S.rimCol); g.lineWidth = hw * .2; g.strokeStyle = rg; g.stroke(hp);
      { const ao = g.createRadialGradient(-hw * .1, hy - hh * .05, hw * .55, 0, hy, hw * 1.08); ao.addColorStop(0, 'rgba(40,10,30,0)'); ao.addColorStop(1, 'rgba(40,10,30,.3)'); g.fillStyle = ao; g.fillRect(-hw * 1.2, hy - hh * 1.2, hw * 2.4, hh * 2.4); }
      if (S.blush) { g.fillStyle = 'rgba(240,120,130,.28)'; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(sd * hw * .58, hy + hh * .38, hw * .16, hh * .08, 0, 0, 7); g.fill(); }); } g.restore();
      g.lineWidth = OLH; g.strokeStyle = INK; g.stroke(hp); }
    face(g, 0, hy + hh * .1, headW, headH, S.face, { skin: S.skin, iris: S.iris, lashes: S.lashes, blink: o.blink ?? (((t * .45 + .7) % 3.4) < .1), talk: o.talk || 0 });
    // hair: one cap over the top ~40% of the head, overhanging its outline a little; fringe 'straight' | 'zigzag' | 'lobes'; it casts a soft dark band on the forehead
    if (S.hairStyle !== 'none') { const fr = hy - hh * (S.kidFringe ?? .2), ow = 1.06, fringe = S.fringe || (S.hairStyle === 'spiky' ? 'zigzag' : 'lobes');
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
    if (o.headDetail) o.headDetail(g, { hw, hh, hy, S });
    g.restore(); g.restore(); }
  // o.halo: a pale sticker border round the whole figure (as on his coat guy in op10)
  function kaelDraw(g, o) { if (!o.halo) return kaelBase2D(g, o); const W = g.canvas.width, H = g.canvas.height, cv = kaelDraw.cv || (kaelDraw.cv = document.createElement('canvas')); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.setTransform(g.getTransform()); kaelBase2D(c, Object.assign({}, o, { halo: null })); c.setTransform(1, 0, 0, 1, 0, 0);
    const sil = kaelDraw.sil || (kaelDraw.sil = document.createElement('canvas')); sil.width = W; sil.height = H; const q = sil.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = o.halo; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
    const r = (o.haloW || 4.5) * (o.s || 1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); } g.drawImage(cv, 0, 0); g.restore(); }
  window.kaelBase2D = kaelBase2D; window.kaelDraw = kaelDraw;
})();
