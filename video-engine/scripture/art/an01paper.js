// AN01 (the spinning sphere) stand-ins in the paper-doll style. Visual descriptions only (docs/ref/an01/cast.md):
// orangeKid, orangeTeen, yellowFather, whiteSage, maskedTeacher, blondeHealer. Headgear and face marks are HAT2D plugins:
//   band        a cloth headband with a plain steel plate (S.bandCol), worn level, or slanted over one eye (S.bandSlant)
//   whiskers    three thin lines on each cheek (S.whiskers)
//   lowMask     a dark cloth mask over nose and mouth (S.lowMask)
//   diamond     a small diamond mark on the forehead (S.diamond)
//   sageLines   red lines running down from the eyes (S.sageLines)
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  window.HAT2D = window.HAT2D || {};
  const band = (g, S, hx, hy, R, h) => { const { ink, P } = h, side = h.side ? (S.flipSide ? 1 : -1) : 0, sl = S.bandSlant || 0;
    const y0 = hy - R * .6, y1 = hy - R * .34, xs = side ? [hx - R * .95, hx + R * .7] : [hx - R * 1.0, hx + R * 1.0];
    P(g, [[xs[0], y0 - sl * R * .1], [xs[1], y0 + sl * R * .5], [xs[1], y1 + sl * R * .55], [xs[0], y1 - sl * R * .1]], .05); ink(g, S.bandCol || '#2a4a9a', 4);
    const cx = side ? hx + side * R * .05 : hx + sl * R * .25, cy = (y0 + y1) / 2 + sl * R * .2, w = R * (side ? .42 : .62), hh = R * .2;
    P(g, [[cx - w / 2, cy - hh], [cx + w / 2, cy - hh], [cx + w / 2, cy + hh], [cx - w / 2, cy + hh]], .15); ink(g, '#c8ccd4', 4);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - w * .38, cy - hh * .5); g.lineTo(cx + w * .1, cy - hh * .5); g.stroke();
    [-1, 1].forEach(s => { g.fillStyle = '#6a7078'; g.beginPath(); g.arc(cx + s * w * .4, cy, 3.4, 0, 7); g.fill(); });
    if (S.sageHorn) { P(g, [[cx - R * .12, cy - hh], [cx, cy - hh - R * .34], [cx + R * .12, cy - hh]], .1); ink(g, '#c8ccd4', 4); }
    if (!side && !h.side && S.bandTails) [-1].forEach(s => { g.strokeStyle = S.bandCol || '#2a4a9a'; g.lineWidth = 9; g.beginPath(); g.moveTo(hx - R * .95, y0 + 8); g.quadraticCurveTo(hx - R * 1.3, y0 + R * .2, hx - R * 1.45, y0 + R * .5); g.stroke(); });
  };
  const marks = (g, S, hx, hy, R, h) => { const { ink, P } = h, ey = hy + R * .06, side = h.side;
    if (S.whiskers) { g.strokeStyle = '#7a4a3a'; g.lineWidth = 3.4; g.lineCap = 'round';
      [-1, 1].forEach(s => { if (side && s < 0) return; for (let k = 0; k < 3; k++) { const x0 = hx + s * R * (side ? .1 : .5), y = ey + R * (.3 + k * .1); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + s * R * .3, y + R * (k - 1) * .03); g.stroke(); } }); }
    if (S.sageLines) { g.strokeStyle = '#c8282a'; g.lineWidth = 6; g.lineCap = 'round'; [-1, 1].forEach(s => { if (side && s < 0) return; const x = hx + s * R * .38; g.beginPath(); g.moveTo(x, ey + R * .16); g.lineTo(x + s * R * .02, ey + R * .5); g.stroke(); }); }
    if (S.diamond) { const cy = hy - R * .45, d = R * .09; P(g, [[hx, cy - d * 1.3], [hx + d, cy], [hx, cy + d * 1.3], [hx - d, cy]], 0); ink(g, '#8a4ad8', 3); }
    if (S.lowMask) { g.beginPath(); g.moveTo(hx - R * (side ? .2 : .98), ey + R * .18); g.quadraticCurveTo(hx, ey + R * .05, hx + R * .98, ey + R * .18); g.lineTo(hx + R * .92, hy + R * .9); g.quadraticCurveTo(hx, hy + R * 1.2, hx - R * (side ? .2 : .92), hy + R * .9); g.closePath(); ink(g, S.lowMask, 4);
      g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - R * .1, ey + R * .2); g.quadraticCurveTo(hx + R * .05, ey + R * .5, hx - R * .02, ey + R * .75); g.stroke(); }
  };

  // big anime spikes (S.spikes = {col, n, len, tilt, bangs, mane}): a crown of sharp locks around the top of the head, optional
  // long bangs framing the face, and a mane of long locks down the sides (the sage)
  const spikes = (g, S, hx, hy, R, h) => { const Z = S.spikes; if (!Z) return; const { ink, P } = h, n = Z.n || 9, L = Z.len || 1.7, tl = Z.tilt || 0, col = Z.col;
    const pts = []; const a0 = Math.PI * (.92 + tl * .1), a1 = Math.PI * (2.08 + tl * .1);
    pts.push([hx + Math.cos(a0) * R * 1.0, hy + Math.sin(a0) * R * .9 + R * .25]);
    for (let k = 0; k <= n; k++) { const u = k / n, a = a0 + (a1 - a0) * u, ln = L * (.72 + .28 * Math.sin(u * Math.PI)) * (1 + ((k * 7) % 3) * .08), b = a + .5 / n * Math.PI;
      pts.push([hx + Math.cos(a) * R * 1.02, hy + Math.sin(a) * R * .98]); pts.push([hx + Math.cos(a + (b - a) * .5 + tl * .25) * R * ln, hy + Math.sin(a + (b - a) * .5 + tl * .25) * R * ln * .95]); }
    pts.push([hx + Math.cos(a1) * R * 1.0, hy + Math.sin(a1) * R * .9 + R * .25]);
    // the front edge sits on the hairline just above the band
    pts.push([hx + R * .9, hy - R * .55]); pts.push([hx - R * .9, hy - R * .55]);
    P(g, pts, .02); ink(g, col, 4);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; for (let k = 1; k < n; k += 2) { const a = a0 + (a1 - a0) * k / n; g.beginPath(); g.moveTo(hx + Math.cos(a) * R * 1.1, hy + Math.sin(a) * R * 1.05); g.lineTo(hx + Math.cos(a) * R * (L - .25), hy + Math.sin(a) * R * (L - .25) * .95); g.stroke(); }
    if (Z.bangs) [-1, 1].forEach(sd => { P(g, [[hx + sd * R * .75, hy - R * .5], [hx + sd * R * 1.02, hy + R * .05], [hx + sd * R * .98, hy + R * Z.bangs], [hx + sd * R * .84, hy + R * .1], [hx + sd * R * .62, hy - R * .45]], .05); ink(g, col, 4); });
    if (Z.front) { const f = []; for (let k = 0; k < 5; k++) { const x = hx - R * .7 + k * R * .35, dn = Z.front * (1 + ((k * 3) % 2) * .35); f.push([x, hy - R * .58], [x + R * .17 + (k - 2) * R * .03, hy - R * (.58 - dn)]); } f.push([hx + R * .75, hy - R * .58]); P(g, [[hx - R * .8, hy - R * .7], ...f, [hx + R * .8, hy - R * .7]], .02); ink(g, col, 3); }
    if (Z.mane) [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const x = hx + sd * R * (1.0 + k * .16); P(g, [[x - sd * R * .2, hy - R * .2], [x + sd * R * .25, hy + R * (1.2 + k * .5)], [x + sd * R * .05, hy + R * (.9 + k * .45)], [x - sd * R * .05, hy + R * .1]], .05); ink(g, col, 4); } });
  };
  HAT2D.band = (g, S, hx, hy, R, h) => { spikes(g, S, hx, hy, R, h); marks(g, S, hx, hy, R, h); band(g, S, hx, hy, R, h); };
  HAT2D.marks = (g, S, hx, hy, R, h) => marks(g, S, hx, hy, R, h);

  const YEL = '#f6d23a', ORG = '#f07a1e', BLU = '#2a56b8';
  PAPER.orangeKid = P0({ skin: '#f6d6b4', build: .86, headS: 1.22, legH: 350, hair: { col: YEL, style: 'none' }, spikes: { col: YEL, n: 12, len: 1.95, front: .42, bangs: .55 }, hat2d: 'band', bandCol: BLU, bandTails: 1, whiskers: 1,
    face: { iris: '#3a8ae0', brow: '#c89a1a' }, layers: [{ type: 'jacket', col: ORG, open: 0, collar: false, yoke: BLU, yokeH: .22, fluff: '#fbf6ee', collarOnly: true, placket: '#e8e4dc' }],
    bottom: { col: ORG }, shoes: BLU, collarCol: '#fbf6ee', sash: null });
  PAPER.orangeTeen = P0({ skin: '#f6d6b4', build: .98, headS: 1.06, legH: 470, hair: { col: YEL, style: 'none' }, spikes: { col: YEL, n: 12, len: 1.85, front: .4, bangs: .7 }, hat2d: 'band', bandCol: '#1a1a22', bandTails: 1, whiskers: 1,
    face: { iris: '#3a8ae0', brow: '#c89a1a' }, layers: [{ type: 'jacket', col: ORG, open: 0, collar: true, collarCol: '#1e1e26', yoke: '#1e1e26', yokeH: .34, placket: '#e8e4dc' }],
    bottom: { col: ORG }, shoes: '#1e1e26' });
  PAPER.yellowFather = P0({ skin: '#f6dcc0', build: 1.0, headS: 1.0, legH: 480, hair: { col: YEL, style: 'none' }, spikes: { col: YEL, n: 12, len: 1.75, front: .36, bangs: .95 }, hat2d: 'band', bandCol: '#24305a',
    face: { iris: '#3a8ae0', brow: '#c89a1a' }, layers: [{ type: 'shirt', col: '#24305a', collar: true }, { type: 'vest', col: '#6a8a5a', open: 0, sleeve: 'none', pouches: '#5a7a4a' },
      { type: 'coat', col: '#fbf8f2', open: .45, len: .02, pat: 'flames', pat2: 'rgba(216,52,42,.95)' }], bottom: { col: '#24305a' }, shoes: '#24305a', wraps: '#e8e4dc' });
  PAPER.whiteSage = P0({ skin: '#eccaa8', build: 1.35, headS: .98, legH: 500, hair: { col: '#f2f2f4', style: 'long', len: 4.2 }, spikes: { col: '#f2f2f4', n: 13, len: 2.0, mane: 1, bangs: .9, front: .3 }, hat2d: 'band', bandCol: '#5a6070', sageHorn: 1, sageLines: 1,
    face: { iris: '#2a1810', brow: '#d8d8dc', browW: 1.4 }, layers: [{ type: 'shirt', col: '#4a7a4a', collar: true }, { type: 'vest', col: '#c8302e', open: .3, sleeve: 'none' }],
    bottom: { col: '#4a7a4a' }, balloon: 1.1, shoes: '#8a6a3a', sash: '#2a2a2a' });
  PAPER.maskedTeacher = P0({ skin: '#f0d4b8', build: 1.02, legH: 490, hair: { col: '#dcdce4', style: 'none' }, spikes: { col: '#dcdce4', n: 10, len: 2.05, tilt: 1.3, front: .3 }, hat2d: 'band', bandCol: '#24305a', bandSlant: 1, lowMask: '#24305a',
    face: { iris: '#2a2a2a', brow: '#a8a8b0' }, layers: [{ type: 'shirt', col: '#24305a', collar: true }, { type: 'vest', col: '#6a8a5a', open: 0, sleeve: 'none', pouches: '#5a7a4a', collar: true, collarCol: '#6a8a5a' }],
    bottom: { col: '#24305a' }, shoes: '#24305a', wraps: '#e8e4dc' });
  PAPER.blondeHealer = P0({ skin: '#f6dcc4', build: .98, legH: 470, hair: { col: '#f2d264', style: 'twintail', fringe: .22 }, hat2d: 'marks', diamond: 1, spikes: null,
    face: { iris: '#8a6a3a', lashes: true, lips: '#d8706a' }, layers: [{ type: 'shirt', col: '#a8a8b0', collar: false, v: '#f6dcc4' }, { type: 'coat', col: '#4a8a5a', open: .45, len: .06, band: '#3a6a48' }],
    bottom: { col: '#2a2a3a' }, shoes: '#2a2a3a', sash: '#2a2a3a' });
})();
