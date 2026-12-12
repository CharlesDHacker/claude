// Admiral looks for the flat 2D renderer (lib/flat.js): Rick-clip structure (ball head, tall block body, tube legs)
// with the anime creator's clothing rule: the outfit IS the body block, shirt / tie / buttons are flat patches inside it,
// sleeves are thick (about a third of the body width) and fists are big balls.
const INK = '#0a0920';
// curly cloud of hair: a ring of bumps around a centre, filled as one shape
function curls(cx, cy, rx, ry, n, bump, seed = 1) {
  const p = new Path2D(); const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, j = 1 + .12 * Math.sin(i * 2.7 + seed); pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j, a]); }
  pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % n]; const mx = (x + x2) / 2, my = (y + y2) / 2; const dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1;
    if (!i) p.moveTo(x, y); p.quadraticCurveTo(mx + dx / L * bump, my + dy / L * bump, x2, y2); });
  p.closePath(); return p;
}
const SUITW = '#f2f1f7', PURP = '#53338f', TIE = '#f2c51f', HAIR = '#1b1418';

export const ALOOK = {
  // tall, lanky admiral: white vest-suit, purple shirt, yellow tie, white coat worn as a cape, green sleep mask on the forehead
  iceSuit: { name: 'iceSuit', flat2d: true, scale: 1.18, headR: .19, bodyH: .6, bodyW: .4, round: .16, box: true,
    legL: .44, legW: .05, legCol: SUITW, shoe: '#2a2438', foot: [1.7, .85],
    armL: .44, armW: .066, handR: .074, shoulderY: .9, armOut: .5, headSink: .7, skin: '#8d5b3d', hand: '#8d5b3d',
    face: { eyeSp: .34, eyeY: .05, mouthY: .5, eyeS: 1.15, mouthW: .7, iris: '#1a0f0a', brow: '#1b1418', anime: false },
    body: SUITW, sleeve: PURP, rimK: .25,
    // shirt V, tie, buttons, coat front seam and the trouser line: flat patches inside the body block
    print(c, { w, h, cel }) {
      const top = -(h - w) / 2 - w * .125, vw = w * .24, vd = h * .3;
      const v = new Path2D(); v.moveTo(-vw, top - 4); v.lineTo(vw, top - 4); v.lineTo(0, top + vd); v.closePath();
      cel(v, PURP, { w: vw * 2, band: .2, lw: Math.max(1.5, w * .02) });
      const tie = new Path2D(); const tt = top + h * .02, tw = w * .07;
      tie.moveTo(-tw * .8, tt); tie.lineTo(tw * .8, tt); tie.lineTo(tw * .55, tt + h * .06); tie.lineTo(tw, tt + vd * .92); tie.lineTo(0, tt + vd * 1.05); tie.lineTo(-tw, tt + vd * .92); tie.lineTo(-tw * .55, tt + h * .06); tie.closePath();
      cel(tie, TIE, { w: tw * 2, band: .3, lw: Math.max(1.5, w * .018) });
      c.strokeStyle = 'rgba(80,70,120,.45)'; c.lineWidth = Math.max(1.5, w * .018);
      // lapel folds either side of the V
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * vw * 1.05, top); c.lineTo(s * w * .05, top + vd * 1.02); c.stroke(); }
      // centre seam + vest points + trouser waist
      c.beginPath(); c.moveTo(0, top + vd); c.lineTo(0, h * .2); c.stroke();
      c.beginPath(); c.moveTo(-w * .5, h * .14); c.lineTo(0, h * .22); c.lineTo(w * .5, h * .14); c.stroke();
      c.fillStyle = PURP; for (const y of [-.04, .02, .08, .14]) { c.beginPath(); c.arc(0, y * h, w * .028, 0, 7); c.fill(); }
    },
    // the coat hangs off the shoulders behind the body like a cape
    back(F, c, { top, bot, bW, k, head, R: hr }) { head = { ...head, R: hr };
      const r = bW / 2, y0 = top.y + r * .15, y1 = bot.y + r * 1.9, sw = r * 1.32, bw = r * 1.55;
      const p = new Path2D(); p.moveTo(top.x - sw, y0); p.quadraticCurveTo(top.x, y0 - r * .3, top.x + sw, y0);
      p.lineTo(bot.x + bw, y1); p.quadraticCurveTo(bot.x, y1 + r * .12, bot.x - bw, y1); p.closePath();
      F.fillCel(c, p, '#e9e8f1', { w: bW * 1.5, band: .25 });
      // the curly hair cloud sits behind the head but in front of the cape, never over the chest
      const R = head.R || this._R; F.fillCel(c, curls(head.x, head.y - R * .12, R * 1.32, R * 1.32, 18, R * .2, 3), HAIR, { w: R * 2, band: .2 });
    },
    // gold fringe epaulettes riding on the shoulders, over the arm roots
    front(F, c, { top, bW }) {
      const r = bW / 2;
      for (const s of [-1, 1]) { const x = top.x + s * r * .98, y = top.y + r * .2, ew = r * .42, eh = r * .16;
        const pad = new Path2D(); pad.ellipse(x, y, ew, eh, 0, 0, 7); F.fillCel(c, pad, '#e8b93a', { w: ew * 2, band: .3 });
        const fr = new Path2D(); const n = 9; for (let i = 0; i < n; i++) { const fx = x - ew * .85 + i / (n - 1) * ew * 1.7; fr.rect(fx - ew * .05, y + eh * .3, ew * .1, eh * (1.6 + .25 * Math.sin(i * 1.9))); }
        F.fillCel(c, fr, '#d9a62c', { w: ew, band: .3, lw: Math.max(1.2, F.ow * .55) }); }
    },
    // big curly hair: a cloud behind the head, curls hanging over the temples
    onHead(F, c, { h, R, pr }) {
      // top curls in front of the ball
      F.fillCel(c, curls(h.x, h.y - R * .82, R * 1.02, R * .42, 12, R * .14, 1), HAIR, { w: R * 2, band: .2 });
      // green sleep mask pushed up on the forehead, wrapped round the ball
      const y = h.y - R * .5, bh = R * .3;
      c.save(); const ball = new Path2D(); ball.ellipse(h.x, h.y, R * 1.035, R * 1.035, 0, 0, 7); c.clip(ball);
      const band = new Path2D(); band.moveTo(h.x - R * 1.1, y - bh * .2); band.quadraticCurveTo(h.x, y - bh * 1.1, h.x + R * 1.1, y - bh * .2); band.lineTo(h.x + R * 1.1, y + bh * .8); band.quadraticCurveTo(h.x, y - bh * .05, h.x - R * 1.1, y + bh * .8); band.closePath();
      F.fillCel(c, band, '#4e9470', { w: bh * 2, band: .3, pattern: cx => { cx.fillStyle = 'rgba(20,70,40,.55)';
        for (let i = -4; i <= 4; i++) { const q = pr(i * .28, .55); if (q.v < .05) continue; cx.beginPath(); cx.arc(q.x, q.y + bh * .05, R * .035, 0, 7); cx.fill(); } } });
      // the printed cartoon eyes on the mask
      for (const s of [-1, 1]) { const q = pr(s * .32, .52); if (q.v < .15) continue; const ex = R * .13 * Math.max(.3, q.f), ey2 = R * .085;
        const e = new Path2D(); e.ellipse(q.x, q.y + bh * .05, ex, ey2, 0, 0, 7); F.fillCel(c, e, '#fbfaf4', { w: ex * 2, band: .1, lw: Math.max(1.2, F.ow * .5) });
        c.fillStyle = INK; c.beginPath(); c.arc(q.x + s * ex * .15, q.y + bh * .08, ey2 * .55, 0, 7); c.fill(); }
      c.restore();
    },
  },
};
