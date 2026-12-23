// OP09 (the 10-day duel) cast in the original paper-doll style. Visual keys only:
//  iceAdm    tall lanky admiral: dark brown skin, black curly hair to the jaw, green sleep mask with two printed eyes pushed
//            up on the forehead, bored half-lidded eyes, purple long-sleeved shirt, white sleeveless vest with a small V,
//            purple buttons and a yellow tie, white trousers, white coat worn as a cape with a tall collar and gold
//            fringed epaulettes. @ice: frosted pale-blue hands.
//  magmaAdm  broad stern admiral: white cap with a teal band, heavy brow, purple flame tattoo on the neck, open red floral
//            shirt, maroon suit jacket with gold buttons and a pink rose, black gloves, white coat worn as a cape with a
//            tall collar and gold fringed epaulettes. @magma: glowing lava hands.
// The coats are capes (S.cape): drawn behind the body with a stand-up collar, so the layers read shirt -> vest/jacket -> coat.
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const K = '#141018';
  const epaulettes = (g, H, torW, T0) => { if (H.side) return; [-1, 1].forEach(s => { const x = s * torW * .6, y = T0 + 22;
    for (let i = 0; i < 9; i++) { const fx = x + (i - 4) * torW * .046; g.beginPath(); g.moveTo(fx, y + 4); g.lineTo(fx + s * 8, y + 96);
      g.lineWidth = 11; g.strokeStyle = K; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#e2c25a'; g.stroke(); }
    g.beginPath(); g.ellipse(x, y, torW * .27, torW * .11, s * .14, 0, 7); H.ink(g, '#f0d470', 5);
    g.beginPath(); g.ellipse(x - s * 8, y - 5, torW * .14, torW * .03, s * .14, 0, 7); g.fillStyle = 'rgba(255,248,200,.7)'; g.fill(); }); };

  // ---------------- iceAdm ----------------
  H2.sleepMask2 = (g, S, hx, hy, R, H) => { g.save(); g.translate(hx, hy - R * .55);
    const band = () => { g.beginPath(); g.moveTo(-R * 1.0, -R * .16); g.quadraticCurveTo(0, -R * .32, R * 1.0, -R * .16); g.lineTo(R * .99, R * .16); g.quadraticCurveTo(0, 0, -R * .99, R * .16); g.closePath(); };
    band(); H.ink(g, '#6e9a74', 5);
    g.save(); band(); g.clip(); g.strokeStyle = 'rgba(30,70,40,.5)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * R * .2, -R * .3); g.lineTo(i * R * .2 + R * .3, R * .2); g.moveTo(i * R * .2, R * .2); g.lineTo(i * R * .2 + R * .3, -R * .3); g.stroke(); } g.restore();
    if (!H.side) [-1, 1].forEach(s => { g.beginPath(); g.ellipse(s * R * .28, -R * .06, R * .13, R * .075, 0, 0, 7); H.ink(g, '#f4f2ea', 3); H.circ(g, s * R * .28, -R * .06, R * .035); g.fillStyle = K; g.fill(); });
    g.restore(); };
  T2.iceAdm = (g, S, H) => { const { torW, T0 } = H; if (H.BACK) return; g.save();
    g.beginPath(); g.moveTo(-9, T0 + 2); g.lineTo(9, T0 + 2); g.lineTo(13, T0 + 74); g.lineTo(0, T0 + 92); g.lineTo(-13, T0 + 74); g.closePath(); H.ink(g, '#ecc840', 3);
    // buttons sit on the vest's left front panel, just beside the opening, from below the V down to above the hem
    const bx = -(torW * .13 + 16), y0 = T0 + 120, y1 = H.hip - 30; g.fillStyle = '#3e1f5c';
    [0, 1, 2, 3].forEach(k => { g.beginPath(); g.arc(bx, y0 + (y1 - y0) * k / 3, 8, 0, 7); g.fill(); });
    epaulettes(g, H, torW, T0); g.restore(); };
  PAPER.iceAdm = { skin: '#8a5a3c', headS: .84, build: 1.06, vshape: .35, torsoS: 1.06, armS: 1.0, legH: 660,
    hair: { col: '#16121a', style: 'afro', span: .9, size: 1.18 },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#16121a', browW: 1.7, noBlush: true, nose: 'long' }, hat2d: 'sleepMask2', torso2d: 'iceAdm',
    layers: [{ type: 'shirt', col: '#5b2c82', sleeve: 'long', collarCol: '#5b2c82' }, { type: 'jacket', col: '#eeecf4', open: .13, sleeve: 'none', buttons: false, collar: false }],
    cape: { col: '#f6f4ee', len: .14, collar: true, lining: '#d6d2e2' },
    bottom: { col: '#eeecf4' }, shoes: '#2a2430', hands: '#8a5a3c' };
  PAPER['iceAdm@ice'] = Object.assign({}, PAPER.iceAdm, { hands: '#bfe6ff' });

  // ---------------- magmaAdm ----------------
  H2.tealCap2 = (g, S, hx, hy, R, H) => { g.save(); g.translate(hx, hy - R * .68);
    g.beginPath(); g.moveTo(-R * .95, R * .14); g.bezierCurveTo(-R * 1.0, -R * .62, R * 1.0, -R * .62, R * .95, R * .14); g.closePath(); H.ink(g, '#f2f0ea', 6);
    g.beginPath(); g.moveTo(-R * .96, R * .02); g.lineTo(R * .96, R * .02); g.lineTo(R * .95, R * .26); g.lineTo(-R * .95, R * .26); g.closePath(); H.ink(g, '#3aa89a', 5);
    if (!H.side) { H.circ(g, 0, -R * .22, R * .12); H.ink(g, '#2a6a9a', 3); }
    g.beginPath(); g.ellipse(0, R * .32, R * 1.05, R * .15, 0, 0, Math.PI); H.ink(g, '#2a8a7e', 5); g.restore();
    g.fillStyle = 'rgba(20,10,10,.26)'; g.fillRect(hx - R * .85, hy - R * .44, R * 1.7, R * .26); };
  T2.magmaAdm = (g, S, H) => { const { torW, T0 } = H; if (H.BACK) return; g.save();
    // open floral collar over the jacket, neck tattoo, gold buttons, the rose, epaulettes
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, T0 + 120); g.lineTo(s * torW * .32, T0 - 4); g.lineTo(s * torW * .12, T0 - 10); g.closePath(); H.ink(g, '#c8402a', 4);
      g.fillStyle = '#f2a040'; [[.15, 30], [.22, 60], [.1, 70]].forEach(([u, y]) => { g.beginPath(); g.arc(s * torW * u, T0 + y, 7, 0, 7); g.fill(); }); });
    g.strokeStyle = 'rgba(90,60,150,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-torW * .12, T0 - 4); g.quadraticCurveTo(-torW * .2, T0 - 50, -torW * .1, T0 - 80); g.moveTo(-torW * .17, T0 - 10); g.quadraticCurveTo(-torW * .26, T0 - 40, -torW * .2, T0 - 70); g.stroke();
    const y0 = T0 + 190, y1 = H.hip - 34; g.fillStyle = '#e8c050';
    [0, 1, 2].forEach(k => [-1, 1].forEach(s => { g.beginPath(); g.arc(s * (torW * .3 + 18), y0 + (y1 - y0) * k / 2, 9, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); }));
    const x = torW * .34, y = T0 + 100; [0, 1, 2, 3, 4].forEach(k => { const a = k * 1.26; H.circ(g, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 13); H.ink(g, '#eaa2c2', 3); }); H.circ(g, x, y, 8); H.ink(g, '#d27aa2', 3);
    epaulettes(g, H, torW, T0); g.restore(); };
  PAPER.magmaAdm = { skin: '#c8946a', headS: .86, build: 1.22, vshape: .75, torsoS: 1.04, armS: 1.1, legH: 600, hair: { col: '#16121a', style: 'none' },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#16121a', browW: 1.9, noBlush: true, nose: 'long' }, hat2d: 'tealCap2', torso2d: 'magmaAdm',
    layers: [{ type: 'shirt', col: '#c8402a', sleeve: 'long' }, { type: 'jacket', col: '#6a1a24', open: .3, sleeve: 'long', buttons: false }],
    cape: { col: '#f6f4ee', len: .16, collar: true, lining: '#d6d2c8' },
    bottom: { col: '#6a1a24' }, shoes: '#16141a', hands: '#1a1a20' };
  PAPER['magmaAdm@magma'] = Object.assign({}, PAPER.magmaAdm, { hands: '#ff7a1a' });
})();
