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
  function shade(g, path, col, box, o = {}) { const [x0, y0, x1, y1] = box, gr = g.createLinearGradient(x0, y0, x1 + (x1 - x0) * .2, y1);
    gr.addColorStop(0, mix(col, .16)); gr.addColorStop(.45, col); gr.addColorStop(1, mix(col, -.34)); g.fillStyle = gr; g.fill(path);
    if (o.rim !== false) { g.save(); g.clip(path); const rc = o.rimCol || 'rgba(150,200,255,.55)', rg = g.createLinearGradient(x0, 0, x1, 0); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(.78, 'rgba(0,0,0,0)'); rg.addColorStop(1, rc);
      g.lineWidth = Math.max(6, (x1 - x0) * .14); g.strokeStyle = rg; g.stroke(path); g.restore(); }
    g.lineWidth = o.ol || 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(path); }
  // a tapered tube from a to b (radius r0 at a, r1 at b), shaded across its width
  function tube(g, a, b, r0, r1, col, o = {}) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, p = new Path2D();
    p.moveTo(a[0] + nx * r0, a[1] + ny * r0); p.lineTo(b[0] + nx * r1, b[1] + ny * r1); p.arc(b[0], b[1], r1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true); p.lineTo(a[0] - nx * r0, a[1] - ny * r0); p.arc(a[0], a[1], r0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true); p.closePath();
    const gr = g.createLinearGradient(a[0] - nx * r0, a[1] - ny * r0, a[0] + nx * r0, a[1] + ny * r0); gr.addColorStop(0, mix(col, -.24)); gr.addColorStop(.55, col); gr.addColorStop(.85, mix(col, .1)); gr.addColorStop(1, mix(col, -.05));
    g.fillStyle = gr; g.fill(p); g.lineWidth = o.ol || 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(p); return p; }
  const pt = (o, ang, len) => [o[0] + Math.sin(ang) * len, o[1] + Math.cos(ang) * len];   // angle 0 = straight down
  // the face: drawn in head units (W wide, H tall) centred at (cx, cy)
  const FACES = { neutral: { lid: .15, brow: 0, mouth: 'line' }, smile: { lid: .2, brow: .1, mouth: 'smile' }, happy: { eye: 'arc', brow: .15, mouth: 'open' }, serious: { lid: .5, brow: -.4, mouth: 'line' },
    angry: { lid: .55, brow: -.7, mouth: 'frown' }, shock: { eye: 'wide', brow: .6, mouth: 'o' }, sleep: { eye: 'shut', mouth: 'line' }, smug: { lid: .55, brow: -.15, mouth: 'smirk' },
    sad: { lid: .3, brow: .5, mouth: 'frown' }, laugh: { eye: 'shut', brow: .2, mouth: 'open' } };
  function face(g, cx, cy, W, H, name, o) { const F = Object.assign({}, FACES[name] || FACES.neutral), gap = W * .19, ey = cy + H * .04, er = W * .052; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
    const blink = o.blink || F.eye === 'shut';
    [-1, 1].forEach(sd => { const x = cx + sd * gap;
      if (blink) { g.lineWidth = W * .028; g.beginPath(); g.arc(x, ey - er * .4, er * 1.1, .18 * Math.PI, .82 * Math.PI); g.stroke(); }
      else if (F.eye === 'arc') { g.lineWidth = W * .028; g.beginPath(); g.arc(x, ey + er * .6, er * 1.1, 1.18 * Math.PI, 1.82 * Math.PI); g.stroke(); }
      else { const r = F.eye === 'wide' ? er * 1.3 : er; g.beginPath(); g.ellipse(x, ey, r * .8, r * 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .28, ey - r * .42, r * .3, 0, 7); g.fill(); g.fillStyle = INK;
        if (F.eye !== 'wide') { const lid = F.lid ?? .15; g.lineWidth = W * .03; g.beginPath(); g.moveTo(x - er * 1.4, ey - er * 1.25 + lid * er * .9 + (sd > 0 ? 0 : 0)); g.quadraticCurveTo(x, ey - er * 1.75 + lid * er * 1.2, x + er * 1.4, ey - er * 1.25 + lid * er * .9); g.stroke(); } } });
    const b = F.brow || 0, by = ey - er * 3.1; g.lineWidth = W * .03; [-1, 1].forEach(sd => { const x = cx + sd * gap; g.beginPath(); g.moveTo(x - sd * er * 1.1, by - b * er * .6 + (b < 0 ? -b * er * .9 : 0)); g.lineTo(x + sd * er * 1.2, by - b * er * 1.0); g.stroke(); });
    const my = cy + H * .25, mw = W * .07; g.lineWidth = W * .026;
    if (o.talk > .15 && F.mouth !== 'open' && F.mouth !== 'o') { g.beginPath(); g.ellipse(cx, my + H * .01, mw * .8, H * .03 * o.talk + H * .01, 0, 0, 7); g.fillStyle = '#5a1e2a'; g.fill(); g.stroke(); return; }
    if (F.mouth === 'line') { g.beginPath(); g.moveTo(cx - mw, my); g.lineTo(cx + mw, my); g.stroke(); }
    else if (F.mouth === 'smile') { g.beginPath(); g.arc(cx, my - mw * .9, mw * 1.2, .22 * Math.PI, .78 * Math.PI); g.stroke(); }
    else if (F.mouth === 'smirk') { g.beginPath(); g.moveTo(cx - mw, my + 2); g.quadraticCurveTo(cx + mw * .3, my + mw * .3, cx + mw * 1.1, my - mw * .45); g.stroke(); }
    else if (F.mouth === 'frown') { g.beginPath(); g.arc(cx, my + mw * 1.0, mw * 1.05, 1.22 * Math.PI, 1.78 * Math.PI); g.stroke(); }
    else if (F.mouth === 'o') { g.beginPath(); g.ellipse(cx, my, mw * .55, mw * .8, 0, 0, 7); g.fillStyle = '#5a1e2a'; g.fill(); g.stroke(); }
    else if (F.mouth === 'open') { g.beginPath(); g.moveTo(cx - mw * 1.25, my - mw * .3); g.quadraticCurveTo(cx, my + mw * 1.9, cx + mw * 1.25, my - mw * .3); g.closePath(); g.fillStyle = '#5a1e2a'; g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(cx, my + mw * .9, mw * .7, mw * .45, 0, 0, 7); g.fill(); g.restore(); } }

  function kaelBase2D(g, o) { const S = Object.assign({ skin: '#f2c49a', top: '#3a6ac8', bottom: '#2a3048', shoes: '#2a2026', hair: '#2a1e18', hairStyle: 'short', face: 'neutral', rimCol: 'rgba(150,200,255,.55)' }, o), kid = S.kid || 0, t = o.t || 0;
    const P = Object.assign({ armL: [.1, -.06], armR: [.1, -.06], legL: 0, legR: 0, kneeL: 0, kneeR: 0, tilt: 0, lean: 0 }, o.pose || {});
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale(o.s || 1, o.s || 1); if (o.flip) g.scale(-1, 1);
    const legLen = 380 - kid * 120, torH = 250 - kid * 60, headH = 300 + kid * 100, headW = headH * 1.12, torW = 210 - kid * 20, breath = Math.sin(t * 2.2) * 3;
    const hipY = -legLen, shY = hipY - torH + breath, ol = 6, rim = { rimCol: S.rimCol, ol };
    g.rotate(P.lean); g.fillStyle = 'rgba(10,8,24,.28)'; g.beginPath(); g.ellipse(0, 4, 150, 22, 0, 0, 7); g.fill();
    // legs (behind the torso) with small round shoes
    [[-1, P.legL, P.kneeL], [1, P.legR, P.kneeR]].forEach(([sd, a, k]) => { const h = [sd * torW * .23, hipY + 10], kn = pt(h, a, legLen * .5), ft = pt(kn, a - k, legLen * .5 - 26);
      tube(g, h, kn, 34, 31, S.bottom, rim); tube(g, kn, ft, 31, 28, S.bottom, rim);
      const sh = new Path2D(); sh.ellipse(ft[0] + sd * 10, ft[1] + 10, 48, 26, 0, 0, 7); shade(g, sh, S.shoes, [ft[0] - 40, ft[1] - 20, ft[0] + 50, ft[1] + 36], rim); });
    // torso: a rounded tapered block, wider at the chest
    const tw = torW / 2, tp = new Path2D(); tp.moveTo(-tw * .86, hipY + 24); tp.bezierCurveTo(-tw * 1.02, hipY - torH * .4, -tw * 1.1, shY + 40, -tw * .82, shY + 6); tp.quadraticCurveTo(0, shY - 16, tw * .82, shY + 6);
    tp.bezierCurveTo(tw * 1.1, shY + 40, tw * 1.02, hipY - torH * .4, tw * .86, hipY + 24); tp.quadraticCurveTo(0, hipY + 40, -tw * .86, hipY + 24); tp.closePath();
    // trousers top over the hips, then the shirt
    const pp = new Path2D(); pp.moveTo(-tw * .9, hipY - 30); pp.lineTo(tw * .9, hipY - 30); pp.lineTo(tw * .92, hipY + 34); pp.quadraticCurveTo(0, hipY + 50, -tw * .92, hipY + 34); pp.closePath(); shade(g, pp, S.bottom, [-tw, hipY - 30, tw, hipY + 50], rim);
    const sp = new Path2D(); sp.moveTo(-tw * .9, hipY - 6); sp.bezierCurveTo(-tw * 1.02, hipY - torH * .4, -tw * 1.1, shY + 40, -tw * .82, shY + 6); sp.quadraticCurveTo(0, shY - 16, tw * .82, shY + 6); sp.bezierCurveTo(tw * 1.1, shY + 40, tw * 1.02, hipY - torH * .4, tw * .9, hipY - 6); sp.quadraticCurveTo(0, hipY + 8, -tw * .9, hipY - 6); sp.closePath();
    shade(g, sp, S.top, [-tw, shY, tw, hipY], rim); g.save(); g.clip(sp); const hs = g.createRadialGradient(0, shY - 10, 10, 0, shY - 10, tw * 1.1); hs.addColorStop(0, 'rgba(20,10,40,.35)'); hs.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = hs; g.fillRect(-tw * 1.2, shY - 30, tw * 2.4, torH * .6); g.restore(); if (o.detail) o.detail(g, { tw, shY, hipY, torH, kid, S });
    // arms: thin tubes, round mitten fists with a thumb
    [[-1, P.armL], [1, P.armR]].forEach(([sd, [a, e]]) => { const s0 = [sd * tw * .86, shY + 34], el = pt(s0, sd * a, 120 - kid * 25), wr = pt(el, sd * (a + e), 112 - kid * 22);
      tube(g, s0, el, 30, 27, S.top, rim); tube(g, el, wr, 25, 23, S.skin, rim); const f = pt(wr, sd * (a + e), 18), fp = new Path2D(); fp.arc(f[0], f[1], 34, 0, 7); shade(g, fp, S.skin, [f[0] - 34, f[1] - 34, f[0] + 34, f[1] + 34], rim);
      const th = new Path2D(); th.ellipse(f[0] - sd * 26, f[1] - 8, 12, 17, -sd * .4, 0, 7); shade(g, th, S.skin, [f[0] - 40, f[1] - 26, f[0] - 10, f[1] + 10], Object.assign({}, rim, { rim: false })); });
    // head: a wide soft oval, a little flatter at the chin, sitting on the shoulders (no neck)
    g.save(); const hcY = shY - headH * .42; g.translate(0, shY + 6); g.rotate(P.tilt); g.translate(0, -(shY + 6)); const hw = headW / 2, hh = headH / 2, hy = hcY;
    const hp = new Path2D(); hp.moveTo(0, hy - hh); hp.bezierCurveTo(hw * 1.02, hy - hh, hw * 1.06, hy - hh * .2, hw * 1.0, hy + hh * .25); hp.bezierCurveTo(hw * .92, hy + hh * .85, hw * .5, hy + hh, 0, hy + hh);
    hp.bezierCurveTo(-hw * .5, hy + hh, -hw * .92, hy + hh * .85, -hw * 1.0, hy + hh * .25); hp.bezierCurveTo(-hw * 1.06, hy - hh * .2, -hw * 1.02, hy - hh, 0, hy - hh); hp.closePath();
    shade(g, hp, S.skin, [-hw, hy - hh, hw, hy + hh], Object.assign({}, rim, { ol: 7 }));
    g.save(); g.clip(hp); g.fillStyle = 'rgba(120,60,50,.12)'; g.beginPath(); g.ellipse(0, hy + hh * 1.05, hw * .9, hh * .3, 0, 0, 7); g.fill(); g.restore();   // soft shade under the chin
    face(g, 0, hy, headW, headH, S.face, { blink: o.blink ?? (((t * .45 + .7) % 3.4) < .1), talk: o.talk || 0 });
    // hair: one solid cap, its front edge a row of chunky lobes over the brow, plus tufts
    if (S.hairStyle !== 'none') { const fr = hy - hh * .38, cap = new Path2D(); cap.moveTo(-hw * 1.04, hy + hh * .05); cap.bezierCurveTo(-hw * 1.12, hy - hh * .9, -hw * .5, hy - hh * 1.14, 0, hy - hh * 1.12); cap.bezierCurveTo(hw * .5, hy - hh * 1.14, hw * 1.12, hy - hh * .9, hw * 1.04, hy + hh * .05);
      cap.quadraticCurveTo(hw * .96, fr - hh * .05, hw * .82, fr - hh * .04); const n = 5; for (let i = 0; i < n; i++) { const x0 = hw * .82 - i * hw * 1.64 / n, x1 = x0 - hw * 1.64 / n; cap.quadraticCurveTo((x0 + x1) / 2, fr + hh * (.16 + .05 * (i % 2)), x1, fr - hh * .02); }
      cap.quadraticCurveTo(-hw * .96, fr - hh * .05, -hw * 1.04, hy + hh * .05); cap.closePath(); shade(g, cap, S.hair, [-hw, hy - hh * 1.15, hw, fr], Object.assign({}, rim, { ol: 7 }));
      g.save(); g.clip(cap); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = hh * .08; g.beginPath(); g.arc(-hw * .1, hy - hh * .2, hw * .7, 1.2 * Math.PI, 1.6 * Math.PI); g.stroke(); g.restore();
      const tufts = S.hairStyle === 'spiky' ? [-.75, -.4, -.05, .3, .65] : S.hairStyle === 'buns' ? [-.7, .7] : [];
      tufts.forEach((u, i) => { const bx = u * hw, by = hy - hh * (1.0 - Math.abs(u) * .25), tp2 = new Path2D();
        if (S.hairStyle === 'buns') tp2.arc(bx, by - hh * .1, hh * .24, 0, 7); else { tp2.moveTo(bx - hw * .2, by + hh * .1); tp2.quadraticCurveTo(bx - hw * .05, by - hh * .2, bx + u * hw * .25, by - hh * .38); tp2.quadraticCurveTo(bx + hw * .08, by - hh * .1, bx + hw * .2, by + hh * .1); tp2.closePath(); }
        shade(g, tp2, S.hair, [bx - hw * .25, by - hh * .4, bx + hw * .25, by + hh * .1], Object.assign({}, rim, { ol: 6 })); }); }
    if (o.headDetail) o.headDetail(g, { hw, hh, hy, S });
    g.restore(); g.restore(); }
  window.kaelBase2D = kaelBase2D;
})();
