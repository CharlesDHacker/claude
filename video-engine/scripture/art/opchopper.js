// OP03 Chopper cast (fan-made stand-ins in the paper-doll style): Chopper, Hiriluk, Kureha, Wapol, castle soldiers,
// plus hats/noses hooked into paper2d (HAT2D / NOSE2D) and a side-view 2D reindeer for the herd shots (type 'draw').
(function () {
  const FUR = '#cf9a62', MUZ = '#e8c494', HOOF = '#4e4044';
  Object.assign(PAPER, {
    // Chopper, Drum Island: brown fur, tan face, blue nose, pink top hat with a white cross, antlers, pinkish-red shorts, hooves
    chopper: { skin: FUR, build: .74, headS: 1.6, legH: 230, thighW: 62, shinW: 28, armS: .78, hair: { col: FUR, style: 'none' }, hat2d: 'chopperHat', furHead: { muzzle: MUZ },
      face: { iris: '#1a1210', nose: 'chopper', eyeGap: .36, skinC: MUZ, noBlush: true },
      layers: [{ type: 'bare', col: FUR, sleeve: 'none', fur: true }], hands: HOOF, bottom: { col: '#7c2436' }, cuffAt: .5, legLow: FUR, shoes: HOOF },
    // Dr. Hiriluk (canon): wild blond hair, black top hat with skull + cherry blossom, black coat with a fur collar,
    // teal vest with gold crosses, pink leopard-print trousers, green fur-cuffed boots, small goatee
    hiriluk: { skin: '#e8c4a0', build: .82, legH: 600, hair: { col: '#f0dc8a', style: 'wings' }, hat2d: 'hirilukHat',
      face: { iris: '#2a1a14', goatee: '#d8b040', brow: '#c89a30', noBlush: true },
      layers: [{ type: 'vest', col: '#25a38c', pat: 'crosses', pat2: '#f2c63a', buttons: false }, { type: 'coat', col: '#25212e', open: .42, len: .2, sleeve: 'long', band: '#1c1820', fluff: '#f2eee6', collarOnly: true }],
      bottom: { col: '#f290b6', pat: 'leopard', pat2: '#8e3a5e' }, legLow: '#2f9a48', cuffs: '#e8e4dc', cuffAt: .62, shoes: '#2f9a48' },
    // Dr. Kureha (canon): long wavy pale hair, round dark glasses, purple jacket with orange flames, pink top, purple trousers, tan belt
    kureha: { skin: '#ecc8a8', build: .78, legH: 520, hair: { col: '#ebe6f0', style: 'long', len: 1.9 }, face: { iris: '#2a1a14', shades: '#3a2a4a', lashes: true, noBlush: true },
      layers: [{ type: 'shirt', col: '#f08ab6', collar: false }, { type: 'coat', col: '#7a3aa2', open: .45, len: .35, sleeve: 'long', pat: 'flames', pat2: '#f2902a', band: '#5e2a80' }], sash: '#c8a068', bottom: { col: '#5e2a80' }, shoes: '#1a141a' },
    // Wapol (canon, Drum arc): huge round body, white bear-head hood, purple hair flaring out, a riveted steel lower jaw,
    // laced steel plate armour with fur at the shoulders, white fur cloak, purple kilt with a white zig-zag hem, baggy beige trousers, fur boots, brown gloves
    wapol: { skin: '#eac2a0', build: 2.35, headS: 1.15, legH: 300, thighW: 96, shinW: 40, armS: 1.25, hair: { col: '#7a48c8', style: 'wings' }, hat2d: 'bearHood', face: { iris: '#2a1a14', ironJaw: true, noBlush: true, brow: '#5a2a9a', browW: 1.4 },
      cape: { col: '#f2eee6', len: .12 },
      layers: [{ type: 'jacket', col: '#b4bac4', sleeve: 'long', sleeveCol: '#a8aeb8', bands: true, pat: 'rivets', pat2: '#666', lace: '#7a4a2a', buttons: false, collar: false, fluff: '#f4f0ea', collarOnly: true }],
      kilt: { col: '#4e3a96', band: '#f2eee6', len: .36, w: .98 }, bottom: { col: '#d4c8a6' }, legLow: '#4e3a96', cuffs: '#f4f0ea', cuffAt: .82, shoes: '#6a3a2a', hands: '#5a3428' },
    // Dalton (canon): captain of Drum's guard, later the militia leader and king. Long green tunic with white fur at the neck and hem,
    // cream segmented armour on the arms, a brown strap across the chest with a silver buckle, red belt, slicked black hair, goatee, dark boots
    dalton: Object.assign({}, PAPER.base, { skin: '#e8c2a0', build: 1.35, headS: .95, legH: 560, armS: 1.2, hair: { col: '#1c1618', style: 'buzz' }, face: { iris: '#2a1a14', goatee: '#1c1618', brow: '#1c1618', browW: 1.5, noBlush: true },
      layers: [{ type: 'coat', col: '#2f6a36', open: 0, len: .14, sleeve: 'long', sleeveCol: '#dcd4a4', bands: true, buttons: false, fluff: '#f4f0ea', collarOnly: true, ruffle: '#f4f0ea', strap: '#7a4a26' }],
      sash: '#a8262c', bottom: { col: '#3a2a28' }, legLow: '#3a2a28', shoes: '#2e2224', hands: '#e8c2a0' }),
    // Drum castle soldiers: the same green fur-trimmed uniform, shorter, with fur caps
    drumsoldier: Object.assign({}, PAPER.base, { skin: '#e8c4a0', build: 1.1, hair: { col: '#3a2a22', style: 'short' }, face: { iris: '#2a1a14' }, hat2d: 'furHat',
      layers: [{ type: 'coat', col: '#3a7040', open: 0, len: .3, sleeve: 'long', sleeveCol: '#8a8a7a', buttons: false, fluff: '#f4f0ea', collarOnly: true, ruffle: '#f4f0ea' }], sash: '#7a4a26', bottom: { col: '#3a3030' }, shoes: '#2a2228' }),
    villager1: Object.assign({}, PAPER.base, { hair: { col: '#5a3a22', style: 'short' }, layers: [{ type: 'shirt', col: '#e8dcc8' }, { type: 'coat', col: '#4a6a8a', open: 0, len: .35, band: '#f2ece0' }], bottom: { col: '#3a3a44' } }),
    villager2: Object.assign({}, PAPER.base, { hair: { col: '#c8a060', style: 'long', len: 1.4 }, face: { iris: '#3a2a22', lashes: true }, layers: [{ type: 'coat', col: '#a8483a', open: 0, len: .4, band: '#f2ece0' }], bottom: { col: '#3a2a2a' } }),
  });
  // Luffy at Drum (canon): orange/yellow plaid parka with white fur hem and cuffs, blue shorts with fur cuffs, sandals, straw hat
  PAPER['luffy@drum'] = Object.assign({}, PAPER['luffy@wci'] || PAPER.luffy, { top: undefined, sash: undefined, sashTail: false, knot: false,
    layers: [{ type: 'jacket', col: '#f0b23a', open: 0, sleeve: 'long', pat: 'plaid', pat2: '#d8661a', band: '#f6f4f0', buttons: false, collar: false }], bottom: { col: '#2e4fae' }, cuffs: '#f6f4f0', hatBack: false });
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
  // Chopper's canon hat: big soft pink top hat, wide brim with a darker underside, white X on the crown,
  // antlers growing out of the crown sides and curling up, fur ears poking out under the brim
  function uAntler(g, x0, y0, sd, R, H) {
    const A = '#b07a4e', path = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + sd * R * .55, y0 + R * .05, x0 + sd * R * .72, y0 - R * .45);
      g.moveTo(x0 + sd * R * .42, y0 - R * .02); g.quadraticCurveTo(x0 + sd * R * .34, y0 - R * .32, x0 + sd * R * .3, y0 - R * .62);
      g.moveTo(x0 + sd * R * .7, y0 - R * .3); g.quadraticCurveTo(x0 + sd * R * .92, y0 - R * .5, x0 + sd * R * 1.0, y0 - R * .78); };
    g.lineCap = 'round'; g.lineJoin = 'round'; path(); g.strokeStyle = H.K; g.lineWidth = R * .2 + 14; g.stroke(); path(); g.strokeStyle = A; g.lineWidth = R * .2; g.stroke();
    path(); g.strokeStyle = 'rgba(255,240,220,.25)'; g.lineWidth = R * .05; g.stroke();
  }
  HAT2D.chopperHat = (g, S, hx, hy, R, H) => {
    const side = H.side, cx = hx + (side ? -R * .08 : 0), by = hy - R * .42, sq = side ? .62 : 1;
    // ears under the brim
    (side ? [-1] : [-1, 1]).forEach(sd => { g.beginPath(); g.ellipse(hx + sd * R * (side ? .5 : 1.12), hy - R * .1, R * .34, R * .15, sd * .35, 0, 7); H.ink(g, '#cf9a62', 6);
      g.beginPath(); g.ellipse(hx + sd * R * (side ? .52 : 1.14), hy - R * .1, R * .2, R * .07, sd * .35, 0, 7); g.fillStyle = '#e8b0a0'; g.fill(); });
    // antlers behind the crown
    (side ? [1] : [-1, 1]).forEach(sd => uAntler(g, cx + sd * R * .62 * sq, by - R * .72, side ? -1 : sd, R * (side ? .9 : 1), H));
    // crown: slightly flared cylinder with a soft rounded top
    const cw = R * .8 * sq, tw = R * .86 * sq, top = by - R * 1.45;
    g.beginPath(); g.moveTo(cx - cw, by); g.lineTo(cx - tw, top + R * .14); g.quadraticCurveTo(cx - tw, top, cx - tw + R * .16, top); g.lineTo(cx + tw - R * .16, top); g.quadraticCurveTo(cx + tw, top, cx + tw, top + R * .14); g.lineTo(cx + cw, by); g.closePath(); H.ink(g, '#e98494', 7);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(cx - tw * .55, top + R * .55, R * .1, R * .42, .04, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,30,60,.16)'; g.beginPath(); g.rect(cx + tw * .5, top + R * .08, tw * .45, by - top - R * .1); g.fill();
    // brim: dark underside, then the pink rim
    g.beginPath(); g.ellipse(cx, by + R * .02, R * 1.36 * (side ? .8 : 1), R * .36, 0, 0, 7); H.ink(g, '#9e4a62', 7);
    g.beginPath(); g.ellipse(cx, by - R * .05, R * 1.36 * (side ? .8 : 1), R * .3, 0, Math.PI, 0); g.ellipse(cx, by - R * .02, R * .98 * (side ? .8 : 1), R * .18, 0, 0, Math.PI, true); g.closePath(); H.ink(g, '#ef8e9e', 6);
    // white X with a dark outline
    const xx = cx + (side ? R * .18 : 0), yy = top + R * .66, s = R * .3; g.save(); g.translate(xx, yy); if (side) g.scale(.55, 1);
    g.lineCap = 'butt'; g.strokeStyle = H.K; g.lineWidth = s * .62 + 12; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s); g.stroke();
    g.strokeStyle = '#fbf6f4'; g.lineWidth = s * .62; g.stroke(); g.restore();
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
// Drum guard's white bear hood: a bear head sitting on top of the head, ears up, snout forward, the hood draping to the shoulders
(function () { const H2 = window.HAT2D; H2.bearHood = (g, S, hx, hy, R, H) => { const W = '#f2f0ea', D = '#cfcac0', cx = hx + (H.side ? R * .12 : 0);
  H.P(g, [[cx - R * 1.12, hy + R * .55], [cx - R * 1.15, hy - R * .4], [cx - R * .7, hy - R * 1.1], [cx + R * .7, hy - R * 1.1], [cx + R * 1.15, hy - R * .4], [cx + R * 1.12, hy + R * .55], [cx + R * .92, hy + R * .6], [cx + R * .95, hy - R * .35], [cx - R * .95, hy - R * .35], [cx - R * .92, hy + R * .6]], .35); H.ink(g, W, 7);
  (H.side ? [-.4] : [-1, 1]).forEach(sd => { H.circ(g, cx + sd * R * .72, hy - R * 1.12, R * .26); H.ink(g, W, 6); H.circ(g, cx + sd * R * .72, hy - R * 1.12, R * .13); H.ink(g, D, 3); });
  const sx = cx + (H.side ? R * .55 : 0); g.beginPath(); g.ellipse(sx, hy - R * .62, R * (H.side ? .42 : .5), R * .3, 0, 0, 7); H.ink(g, '#e6e2d8', 6);
  g.beginPath(); g.ellipse(sx + (H.side ? R * .3 : 0), hy - R * .7, R * .12, R * .08, 0, 0, 7); g.fillStyle = H.K; g.fill();
  (H.side ? [0] : [-1, 1]).forEach(sd => { H.circ(g, cx + sd * R * .38 + (H.side ? R * .1 : 0), hy - R * .92, R * .06); g.fillStyle = H.K; g.fill(); }); }; })();

(function () { const H2 = window.HAT2D;
  // fur cap for the castle soldiers: brown fur dome with a white fur band
  H2.furHat = (g, S, hx, hy, R, H) => { const cx = hx + (H.side ? -R * .08 : 0); g.beginPath(); g.ellipse(cx, hy - R * .62, R * .98, R * .78, 0, Math.PI, 0); g.closePath(); H.ink(g, '#6a4a32', 7);
    g.strokeStyle = 'rgba(40,24,16,.5)'; g.lineWidth = 4; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx + k * R * .22, hy - R * .7); g.lineTo(cx + k * R * .24, hy - R * 1.05); g.stroke(); }
    g.beginPath(); g.roundRect(cx - R * 1.04, hy - R * .76, R * 2.08, R * .3, R * .14); H.ink(g, '#f2eee6', 7); };
})();
