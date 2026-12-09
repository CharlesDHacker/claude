// OP04 Vegapunk cast (fan-made stand-ins in the paper-doll style), built from the user's reference of Stella, Vegapunk's real body:
// an enormously tall, bald, wrinkled cranium with wild white hair at the sides, a red apple cap with stem and leaf on top,
// small round eyes, a round pink nose, a white moustache, a long pink tongue hanging out, white lab coat over a pink shirt with red polka dots,
// a golden backpack whose straps he holds in both hands, and very long thin dark legs.
(function () {
  const SKIN = '#f2cdb0';
  Object.assign(PAPER, {
    stella: { skin: SKIN, build: .78, headS: 1.0, legH: 700, thighW: 30, shinW: 24, armS: .82, hair: { col: '#f4f2ee', style: 'none' }, hat2d: 'stellaDome',
      face: { iris: '#1a1418', nose: 'stella', eyeGap: .4, noBlush: true, eyeS: 1.25, ring: true, noLid: true, brow: '#f6f4f0', browInk: true, browW: 2.3, browY: .42 },
      backpack: { col: '#e8b432', dark: '#b07a18' },
      layers: [{ type: 'shirt', col: '#f6a8c4', pat: 'polka', pat2: '#e0283e', collar: false }, { type: 'coat', col: '#f6f6f2', open: .5, len: .5, sleeve: 'long', band: '#e6e6e0', buttons: false, straps: '#e8b432' }],
      bottom: { col: '#3a3440' }, legLow: '#3a3440', shoes: '#2a2228', hands: SKIN },
    // the same body as a satellite hologram base (each copy is tinted with its own colour via the card aura)
    // Admiral Kizaru (canon): yellow pinstripe suit, white Marine coat over the shoulders, tinted sunglasses, short wavy black hair
    kizaru: { skin: '#ecc4a0', build: 1.0, legH: 620, hair: { col: '#1a1418', style: 'short' }, face: { iris: '#2a1a14', shades: '#8a5a2a', noBlush: true, brow: '#1a1418' },
      layers: [{ type: 'shirt', col: '#2a2a30', collar: false }, { type: 'jacket', col: '#f2d23a', pat: 'stripes', pat2: '#d8b020', open: .25, sleeve: 'long', buttons: false, tie: '#f2f2ee' }, { type: 'coat', col: '#f6f6f2', open: .55, len: .3, sleeve: 'long', band: '#e8e8e2', buttons: false }],
      bottom: { col: '#f2d23a', pat: 'stripes', pat2: '#d8b020' }, shoes: '#f2f2ee' },
    // Saint Saturn (canon): one of the Five Elders; an old man in a black suit with a long white moustache and beard; shown as a looming shadow
    saturn: { skin: '#d8c8b8', build: 1.25, legH: 640, hair: { col: '#e8e4e0', style: 'short' }, face: { iris: '#c81a1a', goatee: '#eeeae6', brow: '#e8e4e0', browW: 1.5, noBlush: true },
      layers: [{ type: 'shirt', col: '#f2f2ee', collar: false }, { type: 'coat', col: '#1a1820', open: .3, len: .35, sleeve: 'long', band: '#121016', buttons: false }],
      bottom: { col: '#1a1820' }, shoes: '#0e0c10' },
  });
  // the six satellites: Stella's body with each copy's own shirt and coat colours (good, evil, thinking, wisdom, violence, greed)
  [['good', '#9ad8ff', '#ffffff', '#f6f6f2'], ['evil', '#3a2a3a', '#e0283e', '#2a2228'], ['think', '#ffe27a', '#f2a81a', '#f6f6f2'], ['wisdom', '#a8e08a', '#3a8a3a', '#f6f6f2'], ['violence', '#ff7a5a', '#8a1a1a', '#f6f6f2'], ['greed', '#c89aff', '#e8b432', '#e8d8ff']].forEach(([n, sc, pc, cc]) => {
    PAPER['sat_' + n] = Object.assign({}, PAPER.stella, { layers: [{ type: 'shirt', col: sc, pat: 'polka', pat2: pc, collar: false }, { type: 'coat', col: cc, open: .5, len: .5, sleeve: 'long', band: cc, buttons: false, straps: '#e8b432' }] }); });
  // a crowd for the broadcast
  ['#4a6a8a', '#a8483a', '#3a7a4a', '#7a4a9a', '#c8862a'].forEach((c, i) => { PAPER['citizen' + i] = Object.assign({}, PAPER.base, { hair: { col: ['#3a2a22', '#c8a060', '#1a1418', '#7a4a2a', '#e8d8b0'][i], style: i % 2 ? 'long' : 'short', len: 1.2 }, face: { iris: '#2a1a14', lashes: i % 2 === 1 }, layers: [{ type: 'coat', col: c, open: 0, len: .35, band: '#f2ece0' }], bottom: { col: '#3a3440' } }); });

  const HAT2D = window.HAT2D = window.HAT2D || {}, NOSE2D = window.NOSE2D = window.NOSE2D || {};
  // the tall wrinkled cranium rising out of the head circle, wild white hair at the sides, and the apple cap on top
  HAT2D.stellaDome = (g, S, hx, hy, R, H) => {
    const side = H.side, sk = S.skin || SKIN, top = hy - R * 2.6, w0 = R * .98, wT = R * .8;
    // hair tufts behind the dome sides (wild, spiky, white)
    const tuft = (sd, y, sc) => { const pts = []; for (let k = 0; k <= 7; k++) { const a = -1.1 + k * .32, r = R * sc * (k % 2 ? .55 : 1.0); pts.push([hx + sd * (w0 * .9 + Math.cos(a) * r), y + Math.sin(a) * r * .9]); } pts.push([hx + sd * w0 * .7, y + R * .5]); pts.push([hx + sd * w0 * .75, y - R * .5]); H.P(g, pts, .15); H.ink(g, '#f6f4f0', 6); };
    if (!side) { tuft(-1, hy - R * .15, .62); tuft(1, hy - R * .15, .62); } else tuft(-1, hy - R * .1, .6);
    // cranium: a tall rounded capsule, a touch wider at the bottom, slight lean
    g.beginPath(); g.moveTo(hx - w0, hy - R * .25); g.bezierCurveTo(hx - w0 * 1.02, hy - R * 1.6, hx - wT, top + R * .6, hx - wT * .55, top + R * .12);
    g.quadraticCurveTo(hx, top - R * .12, hx + wT * .55, top + R * .12); g.bezierCurveTo(hx + wT, top + R * .6, hx + w0 * 1.02, hy - R * 1.6, hx + w0, hy - R * .25);
    g.fillStyle = sk; g.fill(); g.strokeStyle = H.K; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke();
    // seam fill so the dome melts into the face circle
    // (no seam patch: the dome's bottom edge is left un-inked so it melts into the face, and the eyes/brows stay clear)
    // shading down one side and a shine on the other
    g.save(); g.beginPath(); g.moveTo(hx - w0, hy - R * .25); g.bezierCurveTo(hx - w0 * 1.02, hy - R * 1.6, hx - wT, top + R * .6, hx - wT * .55, top + R * .12); g.quadraticCurveTo(hx, top - R * .12, hx + wT * .55, top + R * .12); g.bezierCurveTo(hx + wT, top + R * .6, hx + w0 * 1.02, hy - R * 1.6, hx + w0, hy - R * .25); g.closePath(); g.clip();
    g.fillStyle = 'rgba(170,90,70,.16)'; g.fillRect(hx + w0 * .45, top, w0, hy - top); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(hx - w0 * .45, top + R * 1.1, R * .14, R * .7, -.05, 0, 7); g.fill();
    // forehead wrinkles: wavy horizontal lines stacked up the dome
    g.strokeStyle = 'rgba(150,80,60,.6)'; g.lineWidth = 5; g.lineCap = 'round';
    for (let k = 0; k < 5; k++) { const y = hy - R * .9 - k * R * .3, ww = w0 * (.62 - k * .02); g.beginPath(); g.moveTo(hx - ww, y + 6); g.quadraticCurveTo(hx - ww * .5, y - 10, hx, y + 2); g.quadraticCurveTo(hx + ww * .5, y + 12, hx + ww, y - 4); g.stroke(); }
    g.restore();
    // ears
    if (!side) [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(hx + sd * R * 1.0, hy + R * .08, R * .17, R * .26, sd * .2, 0, 7); H.ink(g, sk, 6); });
    // a short metal pole rising from the crown, with a collar at the scalp and a cap under the apple
    const ay = top - R * .78; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(hx, top + R * .06); g.lineTo(hx, ay + R * .12); g.lineWidth = R * .16 + 12; g.strokeStyle = H.K; g.stroke(); g.lineWidth = R * .16; g.strokeStyle = '#b8bcc8'; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = R * .04; g.beginPath(); g.moveTo(hx - R * .03, top); g.lineTo(hx - R * .03, ay + R * .14); g.stroke();
    g.beginPath(); g.ellipse(hx, top + R * .06, R * .2, R * .08, 0, 0, 7); H.ink(g, '#8a8e9a', 5); g.beginPath(); g.ellipse(hx, ay + R * .14, R * .14, R * .06, 0, 0, 7); H.ink(g, '#8a8e9a', 5);
    // the apple: a red dome with a highlight, a brown stem and a green leaf
    const aw = R * .74; g.beginPath(); g.moveTo(hx - aw, ay + R * .12); g.bezierCurveTo(hx - aw * 1.08, ay - R * .55, hx - aw * .3, ay - R * .72, hx, ay - R * .5); g.bezierCurveTo(hx + aw * .3, ay - R * .72, hx + aw * 1.08, ay - R * .55, hx + aw, ay + R * .12);
    g.quadraticCurveTo(hx, ay + R * .3, hx - aw, ay + R * .12); g.closePath(); H.ink(g, '#e0262e', 7);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(hx - aw * .45, ay - R * .25, R * .1, R * .17, -.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(110,0,10,.25)'; g.beginPath(); g.ellipse(hx + aw * .5, ay - R * .05, R * .18, R * .2, .3, 0, 7); g.fill();
    g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, ay - R * .5); g.quadraticCurveTo(hx + R * .05, ay - R * .75, hx - R * .04, ay - R * .9); g.lineWidth = R * .1 + 10; g.strokeStyle = H.K; g.stroke(); g.lineWidth = R * .1; g.strokeStyle = '#7a4a26'; g.stroke();
    g.beginPath(); g.moveTo(hx + R * .02, ay - R * .72); g.quadraticCurveTo(hx + R * .35, ay - R * 1.05, hx + R * .62, ay - R * .8); g.quadraticCurveTo(hx + R * .32, ay - R * .6, hx + R * .02, ay - R * .72); g.closePath(); H.ink(g, '#4ab04a', 5);
    g.strokeStyle = '#2e7a2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx + R * .06, ay - R * .73); g.lineTo(hx + R * .5, ay - R * .8); g.stroke();
  };
  // round pink nose, a bushy white moustache, and the long pink tongue hanging down to the chest
  NOSE2D.stella = (g, hx, ey, R, H) => {
    const ny = ey + R * .28, side = H.side, nx = hx + (side ? R * .55 : 0);
    // tongue first (it hangs from under the moustache)
    const t0 = performance.now ? 0 : 0, sw = Math.sin((window.__T || 0) * 2.2) * R * .04;
    g.beginPath(); g.moveTo(nx - R * .17, ny + R * .3); g.bezierCurveTo(nx - R * .2, ny + R * .75, nx - R * .12 + sw, ny + R * 1.15, nx + sw, ny + R * 1.2); g.bezierCurveTo(nx + R * .12 + sw, ny + R * 1.15, nx + R * .2, ny + R * .75, nx + R * .17, ny + R * .3); g.closePath(); H.ink(g, '#f07a90', 6);
    g.strokeStyle = 'rgba(170,40,70,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(nx, ny + R * .4); g.quadraticCurveTo(nx + sw * .5, ny + R * .8, nx + sw, ny + R * 1.05); g.stroke();
    // moustache: two puffy white lobes
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(nx, ny + R * .14); g.bezierCurveTo(nx + sd * R * .25, ny + R * .06, nx + sd * R * .55, ny + R * .14, nx + sd * R * .58, ny + R * .36); g.bezierCurveTo(nx + sd * R * .4, ny + R * .44, nx + sd * R * .15, ny + R * .4, nx, ny + R * .3); g.closePath(); H.ink(g, '#f8f6f2', 6);
      g.strokeStyle = 'rgba(150,150,160,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(nx + sd * R * .12, ny + R * .26); g.quadraticCurveTo(nx + sd * R * .3, ny + R * .22, nx + sd * R * .45, ny + R * .32); g.stroke(); });
    // nose ball
    g.beginPath(); g.ellipse(nx, ny, R * .2, R * .17, 0, 0, 7); H.ink(g, '#f4889a', 6); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(nx - R * .07, ny - R * .06, R * .05, R * .035, -.4, 0, 7); g.fill();
    // blush
    if (!side) [-1, 1].forEach(sd => { g.fillStyle = 'rgba(240,110,130,.35)'; g.beginPath(); g.ellipse(hx + sd * R * .58, ey + R * .25, R * .16, R * .09, 0, 0, 7); g.fill(); });
  };
})();
