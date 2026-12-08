// OP03 Chopper cast (fan-made stand-ins in the paper-doll style): Chopper, Hiriluk, Kureha, Wapol, castle soldiers,
// plus hats/noses hooked into paper2d (HAT2D / NOSE2D) and a side-view 2D reindeer for the herd shots (type 'draw').
(function () {
  const FUR = '#b8743e', MUZ = '#e0a468';
  Object.assign(PAPER, {
    // Chopper, Drum Island: brown fur, tan face, blue nose, pink top hat with a white cross, antlers, pinkish-red shorts, hooves
    chopper: { skin: MUZ, build: .78, headS: 1.55, legH: 230, thighW: 64, shinW: 26, armS: .8, hair: { col: FUR, style: 'buzz' }, hat2d: 'chopperHat',
      face: { iris: '#1a1210', nose: 'chopper', blush: true, skinC: MUZ },
      layers: [{ type: 'bare', col: FUR, sleeve: 'none' }], hands: FUR, bottom: { col: '#c8463a' }, cuffAt: .5, legLow: FUR, shoes: '#3a2418' },
    // Dr. Hiriluk: very tall and thin, long dark hair, moustache, a long faded coat over a striped shirt, a tall dark hat with a skull-and-blossom badge
    hiriluk: { skin: '#e8c4a0', build: .82, legH: 600, hair: { col: '#2a2024', style: 'long', len: 1.3 }, hat2d: 'hirilukHat',
      face: { iris: '#2a1a14', goatee: '#2a2024', brow: '#2a2024' },
      layers: [{ type: 'shirt', col: '#e8dcc4', pat: 'stripes', pat2: '#c8b48a' }, { type: 'coat', col: '#5a4a6a', open: .35, len: 1.1, sleeve: 'long', band: '#463a54' }],
      bottom: { col: '#3a3440' }, shoes: '#241c18' },
    // Dr. Kureha: thin old woman, long white hair, dark round sunglasses, purple top with a bare midriff, dark trousers
    kureha: { skin: '#ecc8a8', build: .78, legH: 520, hair: { col: '#eceae8', style: 'long', len: 1.9 }, face: { iris: '#2a1a14', shades: '#3a2a4a', lashes: true },
      layers: [{ type: 'shirt', col: '#8a4ab0', pat: 'stripes', pat2: '#a86ad0' }], bottom: { col: '#2a2430' }, shoes: '#1a141a' },
    // Wapol: a round, cruel king with a tall crown-hat and a fur-trimmed coat
    wapol: { skin: '#e8c0a0', build: 2.0, headS: 1.25, legH: 360, hair: { col: '#6a5a7a', style: 'buzz' }, hat2d: 'shako', hatCol: '#5a3a8a', face: { iris: '#1a1a1a' },
      layers: [{ type: 'coat', col: '#7a4aa8', open: 0, len: .3, band: '#f2ece0', buttons: true, buttonCol: '#e8c058' }], bottom: { col: '#3a2a4a' }, shoes: '#1a141a' },
    drumsoldier: Object.assign({}, PAPER.toysoldier || {}, { hat2d: 'shako', hatCol: '#e8e4dc', layers: [{ type: 'jacket', col: '#3a4a7a', open: 0, buttons: true, buttonCol: '#e8c058' }], bottom: { col: '#e8e4dc' }, shoes: '#1a1a1a' }),
    villager1: Object.assign({}, PAPER.base, { hair: { col: '#5a3a22', style: 'short' }, layers: [{ type: 'shirt', col: '#e8dcc8' }, { type: 'coat', col: '#4a6a8a', open: 0, len: .35, band: '#f2ece0' }], bottom: { col: '#3a3a44' } }),
    villager2: Object.assign({}, PAPER.base, { hair: { col: '#c8a060', style: 'long', len: 1.4 }, face: { iris: '#3a2a22', lashes: true }, layers: [{ type: 'coat', col: '#a8483a', open: 0, len: .4, band: '#f2ece0' }], bottom: { col: '#3a2a2a' } }),
  });
  PAPER['luffy@drum'] = PAPER.luffy;
  PAPER.chopper0 = Object.assign({}, PAPER.chopper, { hat2d: 'antlersOnly' });

  const HAT2D = window.HAT2D = window.HAT2D || {}, NOSE2D = window.NOSE2D = window.NOSE2D || {};
  // antlers: branching brown tines rising behind the hat brim
  function antlers(g, hx, hy, R, H, side) {
    const A = '#a8743e', D = '#6a4424';
    const one = (sd, sc) => { g.save(); g.translate(hx + sd * R * (side ? .1 : .82), hy - R * .7); g.scale(sd * sc, sc);
      const pts = [[0, 0], [R * .15, -R * .55], [R * .45, -R * .95], [R * .35, -R * 1.0], [R * .15, -R * .7], [R * .02, -R * .9], [-R * .1, -R * .88], [R * .02, -R * .55], [-R * .12, -R * .15]];
      H.P(g, pts, .3); H.ink(g, A, 7); g.strokeStyle = D; g.lineWidth = 3; g.beginPath(); g.moveTo(R * .05, -R * .1); g.lineTo(R * .3, -R * .8); g.stroke(); g.restore(); };
    if (side) one(-1, 1.4); else { one(-1, 1.45); one(1, 1.45); }
  }
  HAT2D.__ant = (g, hx, hy, R, H) => { antlers(g, hx, hy + R * .25, R, H, H.side); (H.side ? [-1] : [-1, 1]).forEach(sd => { g.beginPath(); g.ellipse(hx + sd * R * (H.side ? .55 : 1.05), hy - R * .1, R * .32, R * .16, sd * .5, 0, 7); H.ink(g, '#b8743e', 6); }); };
  HAT2D.chopperHat = (g, S, hx, hy, R, H) => {
    const side = H.side;
    antlers(g, hx, hy, R, H, side);
    // little reindeer ears poking out under the brim
    (side ? [-1] : [-1, 1]).forEach(sd => { g.beginPath(); g.ellipse(hx + sd * R * (side ? .55 : 1.05), hy - R * .1, R * .32, R * .16, sd * .5, 0, 7); H.ink(g, '#b8743e', 6); });
    // pink top hat: a wide soft brim and a tall rounded crown with a white X
    const cx = hx + (side ? -R * .1 : 0);
    g.beginPath(); g.ellipse(cx, hy - R * .55, R * 1.18, R * .3, 0, 0, 7); H.ink(g, '#e8708a', 7);
    g.beginPath(); g.moveTo(cx - R * .78, hy - R * .6); g.quadraticCurveTo(cx - R * .92, hy - R * 1.65, cx - R * .55, hy - R * 1.82); g.lineTo(cx + R * .55, hy - R * 1.82); g.quadraticCurveTo(cx + R * .92, hy - R * 1.65, cx + R * .78, hy - R * .6); g.closePath(); H.ink(g, '#f28aa2', 7);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(cx - R * .45, hy - R * 1.3, R * .12, R * .45, .1, 0, 7); g.fill();
    g.beginPath(); g.rect(cx - R * .8, hy - R * .82, R * 1.6, R * .16); H.ink(g, '#d85a78', 5);
    if (!side || true) { const xx = side ? cx + R * .2 : cx, yy = hy - R * 1.28, s = R * .26; g.save(); g.translate(xx, yy); if (side) g.scale(.55, 1);
      [[1, 1], [1, -1]].forEach(([a, b]) => { g.save(); g.rotate(Math.atan2(b, a) - Math.PI / 4 + Math.PI / 4 * (b > 0 ? 1 : -1)); g.restore(); });
      g.lineCap = 'round'; g.strokeStyle = H.K; g.lineWidth = s * .55 + 8; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s); g.stroke();
      g.strokeStyle = '#fbf6f4'; g.lineWidth = s * .55; g.stroke(); g.restore(); }
  };
  HAT2D.hirilukHat = (g, S, hx, hy, R, H) => {
    const cx = hx + (H.side ? -R * .1 : 0);
    g.beginPath(); g.ellipse(cx, hy - R * .58, R * 1.15, R * .22, 0, 0, 7); H.ink(g, '#2a2430', 7);
    H.P(g, [[cx - R * .72, hy - R * .62], [cx - R * .78, hy - R * 2.1], [cx + R * .78, hy - R * 2.15], [cx + R * .72, hy - R * .62]], .1); H.ink(g, '#2e2836', 7);
    g.beginPath(); g.rect(cx - R * .74, hy - R * .9, R * 1.48, R * .18); H.ink(g, '#8a2a3a', 5);
    // badge: a small white skull over crossed bones with a pink blossom
    const bx = cx + (H.side ? R * .25 : 0), by = hy - R * 1.45; H.circ(g, bx, by, R * .2); H.ink(g, '#f4f0ea', 4); H.circ(g, bx - R * .07, by - R * .02, R * .04); g.fillStyle = H.K; g.fill(); H.circ(g, bx + R * .07, by - R * .02, R * .04); g.fill();
    g.strokeStyle = '#f4f0ea'; g.lineWidth = 7; g.beginPath(); g.moveTo(bx - R * .3, by + R * .3); g.lineTo(bx + R * .3, by + R * .12); g.moveTo(bx + R * .3, by + R * .3); g.lineTo(bx - R * .3, by + R * .12); g.stroke();
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; H.circ(g, bx + R * .34 + Math.cos(a) * R * .07, by - R * .2 + Math.sin(a) * R * .07, R * .06); H.ink(g, '#f6a6c4', 2); }
  };
  NOSE2D.chopper = (g, hx, y, R, H) => {
    const x = H.side ? hx + R * .92 : hx, yy = H.side ? y + R * .22 : y + R * .2;
    g.beginPath(); g.ellipse(x, yy, R * .16, R * .12, 0, 0, 7); H.ink(g, '#3a6ad8', 6);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - R * .05, yy - R * .04, R * .05, R * .03, 0, 0, 7); g.fill();
  };

  // ---- side-view reindeer (Walk Point / the herd). draw fn for engine 'draw' cards: o = {x, y(feet), s, t, walk, blue, flip, antler}
  window.drawReindeer = (g, o) => {
    const s = o.s * 1.4, t = o.t || 0, K = '#17111c', fur = o.fur || '#a8683a', belly = '#e8c8a0';
    g.save(); g.translate(o.x - (o.flip ? -1 : 1) * 40 * s, o.y); g.scale(o.flip ? -s : s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const ink = (f, w = 7) => { g.fillStyle = f; g.fill(); g.strokeStyle = K; g.lineWidth = w; g.stroke(); };
    const wk = o.walk ? t * 7 : 0, bob = o.walk ? Math.abs(Math.sin(wk)) * 4 : Math.sin(t * 1.5) * 1.5;
    // legs (far pair darker), with knees and hooves
    const leg = (x, ph, far) => { const a = o.walk ? Math.sin(wk + ph) * .45 : 0; g.save(); g.translate(x, -150 - bob); g.rotate(a);
      g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.lineTo(9, 70); g.lineTo(6, 140); g.lineTo(-6, 140); g.lineTo(-9, 70); g.closePath(); ink(far ? '#7a4a28' : fur);
      g.beginPath(); g.rect(-9, 132, 18, 16); ink('#2a1a12', 5); g.restore(); };
    leg(-70, Math.PI, 1); leg(60, 0, 1); leg(-55, 0, 0); leg(75, Math.PI, 0);
    // body
    g.beginPath(); g.ellipse(0, -185 - bob, 120, 58, 0, 0, 7); ink(fur);
    g.beginPath(); g.ellipse(5, -160 - bob, 90, 26, 0, 0, Math.PI); g.fillStyle = belly; g.fill();
    g.beginPath(); g.ellipse(-120, -205 - bob, 16, 10, -.6, 0, 7); ink(belly, 5); // tail
    // neck + head
    g.beginPath(); g.moveTo(80, -215 - bob); g.quadraticCurveTo(120, -260 - bob, 130, -300 - bob); g.lineTo(165, -295 - bob); g.quadraticCurveTo(150, -240 - bob, 118, -165 - bob); g.closePath(); ink(fur);
    g.beginPath(); g.moveTo(108, -175 - bob); g.quadraticCurveTo(125, -200 - bob, 128, -240 - bob); g.lineWidth = 14; g.strokeStyle = '#f2e6d4'; g.stroke(); // neck ruff
    g.beginPath(); g.ellipse(160, -310 - bob, 44, 30, .25, 0, 7); ink(fur);
    g.beginPath(); g.ellipse(198, -298 - bob, 22, 16, .3, 0, 7); ink(belly, 6);
    g.beginPath(); g.ellipse(214, -298 - bob, 11, 9, 0, 0, 7); ink(o.blue ? '#3a6ad8' : '#2a1a14', 5);
    g.beginPath(); g.ellipse(132, -332 - bob, 20, 9, -.7, 0, 7); ink(fur, 5); // ear
    g.beginPath(); g.ellipse(172, -318 - bob, 7, 8, 0, 0, 7); g.fillStyle = K; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(174, -321 - bob, 2.5, 0, 7); g.fill();
    if (o.sad) { g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(160, -332 - bob); g.lineTo(182, -326 - bob); g.stroke(); }
    // antlers
    if (o.antler !== false) { g.strokeStyle = K; g.lineWidth = 16; const tine = () => { g.beginPath(); g.moveTo(150, -335 - bob); g.quadraticCurveTo(130, -400 - bob, 160, -450 - bob); g.moveTo(140, -390 - bob); g.lineTo(108, -420 - bob); g.moveTo(152, -428 - bob); g.lineTo(185, -455 - bob); g.moveTo(147, -360 - bob); g.lineTo(180, -385 - bob); };
      tine(); g.stroke(); g.strokeStyle = '#c8a070'; g.lineWidth = 9; tine(); g.stroke(); }
    g.restore();
  };
})();
// Chopper before Hiriluk gives him the hat: antlers and ears only
(function () { const H2 = window.HAT2D; H2.antlersOnly = (g, S, hx, hy, R, H) => { const s = g.save(); H2.__ant(g, hx, hy, R, H); g.restore(); }; })();
