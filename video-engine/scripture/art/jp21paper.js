// JP21 in the paper-doll style: the kappa and the river village. Original designs for this channel.
// kappa: child-sized, frog-green skin, yellow eyes, an orange beak, a dark-green shell on its back and a pale belly plate, a ring of
//   shaggy hair around a white dish of water on its head (kappaDry: the same kappa with the dish spilled empty)
// villagers, each their own kind of person (not reskins):
//   swimBoy: a skinny tanned boy in a loincloth-style wrap and a headband, ready to swim
//   mother: a young mother in a dotted indigo work kimono with an apron, hair in a low knot
//   farmer: a broad, bearded farmer in a straw hat, bare arms in an open work vest, a towel round his neck
//   grandma: a tiny grandmother, white bun, a plum padded jacket over a grey kimono, a walking stick
//   girl: a little girl with twin tails in a bright red kimono with a yellow sash
//   merchant: a travelling merchant in a sedge hat with a pack on his back, a long brown coat, leggings
//   chef: a sushi chef in a white coat, a twisted headband, a neat moustache
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  const H2 = window.HAT2D = window.HAT2D || {}, N2 = window.NOSE2D = window.NOSE2D || {}, B2 = window.BACK2D = window.BACK2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  // the dish and its hair ring; S.dish = water level 0..1
  H2.kappaDish = (g, S, hx, hy, R, H) => { const lv = S.dish ?? 1, cy = hy - R * .82;
    for (let k = 0; k < 15; k++) { const a = Math.PI * (.05 + .9 * k / 14), x = hx - Math.cos(a) * R * 1.02, y = cy + R * .26 - Math.sin(a) * R * .12;
      g.beginPath(); g.moveTo(x - R * .12, y - R * .05); g.quadraticCurveTo(x, y + R * .5, x + R * .1, y - R * .02); H.ink(g, '#1e3a22', 4); }
    g.beginPath(); g.ellipse(hx, cy, R * .62, R * .2, 0, 0, 7); H.ink(g, '#f4f0e0', 6);
    g.beginPath(); g.ellipse(hx, cy + R * .02, R * .5, R * .14, 0, 0, 7); g.fillStyle = '#d8d2bc'; g.fill();
    if (lv > 0) { g.beginPath(); g.ellipse(hx, cy + R * .03, R * .48 * (.6 + .4 * lv), R * .12 * (.6 + .4 * lv), 0, 0, 7); g.fillStyle = '#5ab8e8'; g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(hx - R * .16, cy - R * .01, R * .12, R * .03, -.2, 0, 7); g.fill(); } };
  N2.kappaBeak = (g, hx, ey, R, H) => { const x = H.side ? hx + R * .88 : hx, y = ey + R * .28;
    g.beginPath(); if (H.side) { g.moveTo(x - R * .2, y - R * .14); g.quadraticCurveTo(x + R * .32, y - R * .08, x + R * .26, y + R * .1); g.quadraticCurveTo(x, y + R * .12, x - R * .2, y + R * .1); }
    else { g.moveTo(x - R * .3, y - R * .06); g.quadraticCurveTo(x, y - R * .22, x + R * .3, y - R * .06); g.quadraticCurveTo(x + R * .2, y + R * .2, x, y + R * .22); g.quadraticCurveTo(x - R * .2, y + R * .2, x - R * .3, y - R * .06); }
    H.ink(g, '#f2a02a', 5); g.beginPath(); g.moveTo(x - R * .22, y + R * .04); g.quadraticCurveTo(x, y + R * .1, x + R * .22, y + R * .04); g.strokeStyle = H.K; g.lineWidth = 3; g.stroke(); };
  B2.kappaShell = (g, S, H) => { const { torW, torTop, legH } = H, cx = 0, cy = (torTop - legH) / 2 - 10, rx = torW * .98, ry = (-legH - torTop) * .7;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); H.ink(g, '#3a5a2a', 7);
    g.beginPath(); g.ellipse(cx, cy, rx * .86, ry * .88, 0, 0, 7); g.strokeStyle = '#2a4420'; g.lineWidth = 4; g.stroke(); };
  T2.kappaBelly = (g, S, H) => { const { torW, T0, hip } = H, x0 = -torW * .3, x1 = torW * .3, y0 = T0 + 50, y1 = hip - 10;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(0, y0 - 18, x1, y0); g.lineTo(x1 * .9, y1); g.quadraticCurveTo(0, y1 + 20, x0 * .9, y1); g.closePath(); H.ink(g, '#f2e2a0', 5);
    g.strokeStyle = 'rgba(150,120,50,.7)'; g.lineWidth = 3; for (let k = 1; k < 4; k++) { const y = y0 + (y1 - y0) * k / 4; g.beginPath(); g.moveTo(x0 * .95, y); g.lineTo(x1 * .95, y); g.stroke(); } };
  const KG = '#6ab04a';
  PAPER.kappa = P0({ skin: KG, hands: KG, build: .95, headS: 1.12, legH: 330, hair: { col: '#1e3a22', style: 'none' }, hat2d: 'kappaDish', dish: 1,
    face: { iris: '#f2c83a', nose: 'kappaBeak', noBlush: true, brow: '#1e3a22', eyeS: 1.15 }, back2d: 'kappaShell', torso2d: 'kappaBelly',
    layers: [{ type: 'bare', col: KG, sleeve: 'none' }], bottom: { col: KG }, shoes: '#4a8a3a', sash: null });
  PAPER.kappaDry = Object.assign({}, PAPER.kappa, { dish: 0 });
  PAPER.swimBoy = P0({ skin: '#d8a072', build: .86, headS: 1.08, legH: 300, hair: { col: '#16121a', style: 'short' }, headband: '#f2f2f2', face: { iris: '#2a1810', freckles: true },
    layers: [{ type: 'bare', col: '#d8a072', sleeve: 'none' }], bottom: { col: '#f2ecde' }, balloon: .9, sash: '#f2ecde', shoes: '#d8a072' });
  PAPER.mother = P0({ skin: '#f2cca8', build: .94, legH: 440, hair: { col: '#1a1214', style: 'tied' }, face: { iris: '#3a2010', lashes: true, lips: '#c8505a' },
    layers: [{ type: 'shirt', col: '#2a4a7a', collar: true, collarCol: '#f2ecde', pat: 'dots', pat2: 'rgba(255,255,255,.35)' }], bottom: { col: '#2a4a7a' }, kilt: '#e8dcc0', sash: '#c8302e', shoes: '#c8a870' });
  PAPER.farmer = P0({ skin: '#c88e66', build: 1.1, vshape: .4, legH: 430, hair: { col: '#16121a', style: 'short' }, hat2d: 'straw', face: { iris: '#2a1810', beard: '#2a2224', brow: '#16121a', browW: 1.5, noBlush: true },
    muscles: true, layers: [{ type: 'bare', col: '#c88e66', sleeve: 'none' }, { type: 'vest', col: '#8a6a3a', open: .35, sleeve: 'none' }], bottom: { col: '#4a5a6a' }, balloon: 1.0, necklace: '#f2f2f2', rope: '#e8c870', wraps: '#e8e0cc', shoes: '#8a6a3a' });
  PAPER.grandma = P0({ skin: '#ecc8a8', build: .9, headS: 1.06, legH: 340, hair: { col: '#e2e0e6', style: 'bun' }, face: { iris: '#2a1810', lashes: true, eyeS: .85 },
    layers: [{ type: 'shirt', col: '#8a8a90', collar: true }, { type: 'jacket', col: '#7a3a5a', open: .4, sleeve: 'wide', pat: 'flowers', pat2: 'rgba(255,220,240,.3)' }], bottom: { col: '#6a6a70' }, balloon: 1.1, sash: '#3a2a3a', shoes: '#c8a870' });
  PAPER.girl = P0({ skin: '#f8dcc4', build: .84, headS: 1.14, legH: 280, hair: { col: '#16101a', style: 'twintail' }, face: { iris: '#3a2010', lashes: true, blush: true, eyeS: 1.15 },
    layers: [{ type: 'shirt', col: '#d8302e', collar: true, collarCol: '#f2ecde', sleeve: 'wide', pat: 'flowers', pat2: 'rgba(255,230,200,.6)' }], bottom: { col: '#d8302e' }, balloon: 1.1, sash: '#f2c84a', shoes: '#c8a870' });
  PAPER.merchant = P0({ skin: '#e8b88e', build: 1.0, legH: 470, hair: { col: '#3a2a22', style: 'tied' }, hat2d: 'straw', face: { iris: '#2a1810', goatee: '#3a2a22', eyeS: .9 },
    layers: [{ type: 'shirt', col: '#e8e0cc', collar: true }, { type: 'coat', col: '#7a5a3a', open: .25, len: .12, sleeve: 'long', pat: 'stripes', pat2: 'rgba(40,30,20,.2)' }], bottom: { col: '#3a3a44' }, satchel: '#5a4030', bandolier: '#3a2a22', wraps: '#e8e0cc', shoes: '#c8a870' });
  PAPER.chef = P0({ skin: '#f0c8a4', build: 1.04, belly: .4, legH: 440, hair: { col: '#16121a', style: 'short' }, headband: '#1e3a6a', face: { iris: '#2a1810', brow: '#16121a', browW: 1.4, goatee: '#16121a' },
    layers: [{ type: 'jacket', col: '#fbfbf8', open: 0, sleeve: 'long', collar: true, collarCol: '#fbfbf8', placket: '#e8e8e4', buttons: '#c8c8c4' }], bottom: { col: '#2a2a34' }, sash: '#1e3a6a', shoes: '#16121a' });
})();

// ---- 'draw' props, base at (o.x, o.y), about 200 px tall, in the hosts' ink style
// jp21Cucumber: a fat green cucumber with bumps and a name carved into it (o.name); o.float bobs it as if on water
function jp21Cucumber(g, o) { const t = o.t || 0, bob = (o.float ? Math.sin(t * 2.2) * 8 : 0); g.save(); g.translate(o.x, o.y - 40 + bob); g.scale(o.s || 1, o.s || 1); g.rotate((o.rot ?? -.2) + (o.float ? Math.sin(t * 1.4) * .08 : 0));
  tsh(g, 'M-150 0 C-150 -46 150 -46 150 -6 C150 40 -150 44 -150 0 Z', '#3a8a2a', 6); tsh(g, 'M-140 -6 C-120 -30 120 -32 140 -12', null, 0);
  g.fillStyle = 'rgba(200,240,160,.55)'; g.beginPath(); g.ellipse(-10, -18, 120, 8, 0, 0, 7); g.fill();
  for (let k = 0; k < 14; k++) { const x = -130 + k * 20, y = (k % 2 ? -14 : 14); tell(g, x, y, 3, 3, '#2a5a1e', 0); }
  tsh(g, 'M150 -6 L172 -14 L170 4 Z', '#6a8a3a', 4); tell(g, -152, 0, 8, 12, '#f2e8a0', 4);
  if (o.name) { g.fillStyle = '#e8f6c8'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText(o.name, 0, 12); g.strokeStyle = 'rgba(20,60,10,.6)'; g.lineWidth = 2; g.strokeText(o.name, 0, 12); }
  g.restore(); }
window.jp21Cucumber = jp21Cucumber;
// jp21Maki: a wooden geta board with six kappa-maki (cucumber rolls): white rice, nori wrap, green centre; o.bite removes pieces
function jp21Maki(g, o) { const t = o.t || 0, n = 6 - Math.round(o.bite || 0); g.save(); g.translate(o.x, o.y - 10); g.scale(o.s || 1, o.s || 1);
  tsh(g, 'M-190 0 L190 0 L180 -40 L-180 -40 Z', '#d8b07a', 5); tsh(g, 'M-170 0 L-160 18 L-130 18 L-130 0 Z', '#a8804e', 4); tsh(g, 'M130 0 L130 18 L160 18 L170 0 Z', '#a8804e', 4);
  for (let k = 0; k < n; k++) { const x = -140 + k * 56, y = -78; tell(g, x, y, 30, 38, '#1e2a1e', 5); tell(g, x, y - 6, 24, 28, '#fbfaf2', 0); tell(g, x, y - 6, 10, 12, '#4aa83a', 3); }
  tsh(g, 'M150 -44 Q170 -70 160 -90 Q140 -70 150 -44 Z', '#e88aa0', 3);
  g.restore(); }
window.jp21Maki = jp21Maki;
// jp21Orb: the mythical shirikodama: a little glowing pearl with a swirl and shimmer, wobbling
function jp21Orb(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y - 80 + Math.sin(t * 3) * 8); g.scale(o.s || 1, o.s || 1); g.rotate(Math.sin(t * 2) * .1);
  tell(g, 0, 0, 56, 56, '#f6eefc', 6); g.save(); g.beginPath(); g.arc(0, 0, 52, 0, 7); g.clip(); g.rotate(t); tln(g, [-40, 20, -10, -10, 20, 10, 44, -20], 8, 'rgba(200,170,240,.7)'); g.restore();
  tell(g, -18, -20, 14, 8, 'rgba(255,255,255,.95)', 0); for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; tln(g, [Math.cos(a) * 74, Math.sin(a) * 74, Math.cos(a) * 92, Math.sin(a) * 92], 6, '#f2c84a'); }
  g.restore(); }
window.jp21Orb = jp21Orb;
