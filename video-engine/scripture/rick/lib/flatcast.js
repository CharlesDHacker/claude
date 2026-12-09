// One Piece cast as flat 2D looks (Drum Island arc), canon outfits; proportions from the reference (~3.5 heads, big ball head,
// tall pill body, thin tube legs, mitten hands). Accessories are drawn shapes riding on the head/hands.
const SKIN = '#fcdecf';
const INK = '#0a0920';
// helpers used by accessories
function strawHat(F, c, { h, R, hrel }) { const y = h.y - R * .74, rx = R * 1.7, ry = R * .3;
  const brimB = new Path2D(); brimB.ellipse(h.x, y, rx, ry, 0, Math.PI, 0); brimB.lineTo(h.x + rx, y); // back half drawn first
  const crown = new Path2D(); const cw = R * .84, ct = R * .74, ch = R * .6; crown.moveTo(h.x - cw, y); crown.lineTo(h.x - ct, y - ch); crown.quadraticCurveTo(h.x, y - ch - R * .12, h.x + ct, y - ch); crown.lineTo(h.x + cw, y); crown.quadraticCurveTo(h.x, y + R * .22, h.x - cw, y); crown.closePath();
  const brim = new Path2D(); brim.ellipse(h.x, y, rx, ry, 0, 0, Math.PI * 2);
  F.fillCel(c, brim, '#e8b52c', { w: ry * 3, band: .35, pattern: cx => { cx.strokeStyle = 'rgba(150,90,10,.55)'; cx.lineWidth = Math.max(1, R * .02); for (const k of [.72, .86]) { cx.beginPath(); cx.ellipse(h.x, y, rx * k, ry * k, 0, 0, 7); cx.stroke(); } } });
  F.fillCel(c, crown, '#ecbc34', { w: cw * 2, band: .3, pattern: cx => { cx.fillStyle = '#d8141c'; cx.beginPath(); cx.moveTo(h.x - cw * .99, y - ch * .05); cx.lineTo(h.x - cw * .95, y - ch * .4); cx.quadraticCurveTo(h.x, y - ch * .28, h.x + cw * .95, y - ch * .4); cx.lineTo(h.x + cw * .99, y - ch * .05); cx.quadraticCurveTo(h.x, y + R * .2, h.x - cw * .99, y - ch * .05); cx.fill();
    cx.strokeStyle = 'rgba(150,90,10,.5)'; cx.lineWidth = Math.max(1, R * .018); for (const k of [.55, .72, .88]) { cx.beginPath(); cx.moveTo(h.x - ct, y - ch * k); cx.quadraticCurveTo(h.x, y - ch * k + R * .06, h.x + ct, y - ch * k); cx.stroke(); } } }); }
function topHat(F, c, { h, R }, o) { const y = h.y - R * (o.y ?? .62), rw = R * o.r, hh = R * o.h, brx = R * o.brim, bry = R * .2, tl = o.tilt || 0;
  c.save(); c.translate(h.x, y); c.rotate(tl); c.translate(-h.x, -y);
  const brim = new Path2D(); brim.ellipse(h.x, y, brx, bry, 0, 0, Math.PI * 2);
  const crown = new Path2D(); crown.moveTo(h.x - rw, y); crown.lineTo(h.x - rw * (o.flare ?? 1.08), y - hh); crown.quadraticCurveTo(h.x, y - hh - R * .1, h.x + rw * (o.flare ?? 1.08), y - hh); crown.lineTo(h.x + rw, y); crown.quadraticCurveTo(h.x, y + R * .15, h.x - rw, y); crown.closePath();
  F.fillCel(c, brim, o.brimCol || o.col, { w: bry * 3 });
  F.fillCel(c, crown, o.col, { w: rw * 2, band: .3, pattern: cx => { if (o.band) { cx.fillStyle = o.band; cx.fillRect(h.x - rw * 1.2, y - hh * .3, rw * 2.4, hh * .2); } if (o.mark) o.mark(cx, h.x, y - hh * .55, rw); } });
  const top = new Path2D(); top.ellipse(h.x, y - hh, rw * (o.flare ?? 1.08), R * .1, 0, 0, Math.PI * 2); F.fillCel(c, top, o.topCol || o.col, { w: R * .3, band: .5 });
  c.restore(); }
function tuft(F, c, h, R, list, col) { const p = new Path2D(); for (const [ax, ay, bx, by, cx2, cy2] of list) { p.moveTo(h.x + ax * R, h.y + ay * R); p.lineTo(h.x + bx * R, h.y + by * R); p.lineTo(h.x + cx2 * R, h.y + cy2 * R); p.closePath(); } F.fillCel(c, p, col, { w: R }); }

export const FLOOK = {
  luffy: { name: 'Luffy', headR: .22, bodyH: .44, bodyW: .46, legL: .4, legW: .03, armL: .4, armW: .046, handR: .046, shoulderY: .95, headSink: .42, armOut: .4, round: .22, skin: SKIN,
    face: { scar: true, eyeSp: .38, eyeY: .02, mouthY: .5, eyeS: 1.25, mouthW: .75 },
    hair: { col: '#17131f', fringe: .34, nape: .5, teeth: 13, amp: .3, puff: 1.1, backTeeth: true, hi: 'rgba(130,120,180,.35)', tufts: [[-1.45, .15, .35, .16], [1.45, .15, .35, .16], [-1.2, .45, .3, .14], [1.2, .45, .3, .14], [-1.65, -.15, .3, .14], [1.65, -.15, .3, .14]] },
    // canon Drum outfit: orange/yellow plaid parka with white fur hem and cuffs, blue shorts with fur cuffs, sandals
    body: '#f0b23a', sleeve: '#eeae36', cuff: '#f6f4f0', hem: '#f6f4f0', collar: '#f6f4f0',
    print(c, { w, h }) { c.globalAlpha = .5; c.fillStyle = '#e06a18'; const s = w * .3; for (let x = -w; x < w; x += s) c.fillRect(x, -h, s * .42, h * 2); for (let y = -h; y < h; y += s) c.fillRect(-w, y, w * 2, s * .42); c.globalAlpha = .9;
      c.strokeStyle = '#2e6a3a'; c.lineWidth = Math.max(1, w * .02); for (let x = -w + s * .2; x < w; x += s) { c.beginPath(); c.moveTo(x, -h); c.lineTo(x, h); c.stroke(); } for (let y = -h + s * .2; y < h; y += s) { c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); } c.globalAlpha = 1;
      c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .025); c.beginPath(); c.moveTo(0, -h * .45); c.lineTo(0, h * .2); c.stroke(); },
    lower: { col: '#2e4fae', from: .3, pattern: (cx, lit, sh) => {} },
    shoe: '#8a5426', foot: [1.7, 1.0],
    onHead: (F, c, ctx) => strawHat(F, c, ctx) },
  chopper: { name: 'Chopper', headR: .2, bodyH: .24, bodyW: .32, round: .42, legL: .14, legW: .034, armL: .17, armW: .038, handR: .05, headSink: .82, skin: '#8a4e26', hand: '#3e2a26', shoe: '#3e2a26', foot: [1.5, 1.1], shoulderY: .72,
    face: { eyeSp: .4, eyeS: 1.45, eyeY: .08, mouthY: .5, mouthW: .8, iris: '#2a1608', brow: '#3a1e10', lash: true,
      nose: (F, c, { pr, R }) => { const q = pr(0, -.27); if (q.v < .1) return; c.fillStyle = '#d9a874'; c.beginPath(); c.ellipse(q.x, q.y + R * .05, R * .3 * Math.max(.3, q.f), R * .18, 0, 0, 7); c.fill(); const n = new Path2D(); n.ellipse(q.x, q.y, R * .15 * Math.max(.4, q.f), R * .11, 0, 0, 7); F.fillCel(c, n, '#2f6cf0', { w: R * .3, band: .3, lw: F.ow * .7, pattern: cx => { cx.fillStyle = 'rgba(255,255,255,.8)'; cx.beginPath(); cx.ellipse(q.x - R * .05, q.y - R * .04, R * .04, R * .025, 0, 0, 7); cx.fill(); } }); } },
    body: '#8a4e26', sleeve: '#8a4e26',
    print(c, { w, h }) { c.fillStyle = '#e2392c'; c.fillRect(-w, h * .02, w * 2, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-w, h * .02, w * 2, Math.max(2, h * .03)); },
    behindHead: (F, c, { h, R, hrel }) => { // antlers + ears behind the ball
      const ant = new Path2D(); for (const s of [-1, 1]) { const P = (x, y) => [h.x + s * x * R, h.y - y * R]; const pts = [[.62, .55], [1.05, .95], [1.38, 1.0], [1.42, .9], [1.15, .84], [1.25, 1.25], [1.12, 1.27], [.98, .82], [.55, .7]].map(([x, y]) => P(x, y));
        pts.forEach(([x, y], i) => i ? ant.lineTo(x, y) : ant.moveTo(x, y)); ant.closePath(); }
      F.fillCel(c, ant, '#5a3420', { w: R * .3 });
      const ears = new Path2D(); for (const s of [-1, 1]) ears.ellipse(h.x + s * R * 1.05, h.y - R * .12, R * .34, R * .13, s * -.35, 0, Math.PI * 2); F.fillCel(c, ears, '#8a4e26', { w: R * .4 }); },
    onHead: (F, c, ctx) => topHat(F, c, ctx, { y: .66, r: .78, h: 1.0, brim: 1.12, col: '#ef5b98', brimCol: '#e04a88', topCol: '#f47aaa', tilt: -.06, flare: 1.08,
      mark: (cx, x, y, rw) => { cx.strokeStyle = '#fff'; cx.lineWidth = rw * .2; cx.lineCap = 'butt'; cx.beginPath(); cx.moveTo(x - rw * .32, y - rw * .4); cx.lineTo(x + rw * .32, y + rw * .4); cx.moveTo(x + rw * .32, y - rw * .4); cx.lineTo(x - rw * .32, y + rw * .4); cx.stroke(); } }) },
};
FLOOK.luffyC = { ...FLOOK.luffy, body: '#d8262c', sleeve: SKIN, shortSleeve: { col: '#d8262c', len: .3 }, cuff: null, hem: null, collar: null,
  print(c, { w, h }) { // open vest: bare chest strip with the X scar, yellow sash
    c.fillStyle = SKIN; c.beginPath(); c.moveTo(-w * .3, -h); c.lineTo(w * .3, -h); c.lineTo(w * .22, h * .3); c.lineTo(-w * .22, h * .3); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .022); c.stroke();
    c.strokeStyle = 'rgba(150,80,60,.8)'; c.lineWidth = Math.max(1, w * .012); c.beginPath(); c.moveTo(-w * .14, -h * .3); c.lineTo(w * .14, h * .05); c.moveTo(w * .14, -h * .3); c.lineTo(-w * .14, h * .05); c.stroke();
    c.fillStyle = '#f2c63a'; c.fillRect(-w, h * .18, w * 2, h * .13); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .02); c.strokeRect(-w * 1.2, h * .18, w * 2.4, h * .13); },
  lower: { col: '#2e5fc0', from: .25 } };
