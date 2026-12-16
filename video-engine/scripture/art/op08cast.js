// OP08 "He was free?!" cast in the paper-doll style, matched to the user's reference stills. Visual keys only:
//  fireHat        lean shirtless youth: orange cowboy hat with two little face badges, shoulder-length messy black hair,
//                 freckles, big red bead necklace, orange studded belt with a letter buckle, black knee shorts, orange
//                 wrist guard, a purple cross-and-crescent tattoo on the back. @hurt: burned hole through the chest. @cuffed: no hat, shackles.
//  crescentGiant  towering old captain: black bandana, white crescent moustache curling up like horns, scarred bare chest
//                 (a stitched X and one long diagonal scar), white captain coat over the shoulders with a tall red collar and
//                 gold fringed epaulettes, black waist sash, cream baggy trousers, black boots, a long-bladed pole weapon. @hurt: bleeding.
//  magmaSuit      tall stern admiral: white cap with a teal band, heavy brow, purple flame tattoo on the neck, open red floral
//                 shirt collar, maroon double-breasted suit with gold buttons, a pink rose on the lapel, black gloves,
//                 white coat over the shoulders with gold fringed epaulettes. @magma: glowing lava hands.
//  iceSuit        tall lanky admiral: big black curly hair, green sleep mask with printed eyes on the forehead, white vest
//                 suit, purple shirt and sleeves, yellow tie, white coat over the shoulders with gold fringed epaulettes. @ice: frosted hands.
//  strawKid       wiry boy: straw hat with a red band, spiky black hair, stitched scar under the left eye, open yellow vest,
//                 red shorts with white fluffy cuffs, sandals.
//  marine1-3 navy grunts, con1-3 escaped prisoners in striped uniforms.
// Effect cards: fireBlast (a cone of fire from the fist), flames (a body on fire), magma (a lava fist on a lava arm, or a lava
// pool), quake (the air cracking like glass with shock rings), fallShip (a falling warship seen from below).
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const K = '#141018';
  // gold fringed epaulettes on a coat draped over the shoulders (drawn after the coat)
  const epaulettes = (g, H, torW, T0) => { if (H.side) return; [-1, 1].forEach(s => { const x = s * torW * .58, y = T0 + 14;
    for (let i = 0; i < 8; i++) { const fx = x + (i - 3.5) * torW * .045; g.beginPath(); g.moveTo(fx, y + 6); g.lineTo(fx + s * 6, y + 78);
      g.lineWidth = 10; g.strokeStyle = K; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#e2c25a'; g.stroke(); }
    g.beginPath(); g.ellipse(x, y, torW * .22, torW * .085, s * .12, 0, 7); H.ink(g, '#ecd06a', 5); }); };

  // ================= fireHat =================
  H2.cowboyHat = (g, S, hx, hy, R, H) => { const s = H.side ? .8 : 1; g.save(); g.translate(hx, hy - R * .78); g.rotate(-.1);
    // brim (wide, curled at the sides), crown with the dent, dark band and the two little faces
    g.beginPath(); g.moveTo(-R * 1.45 * s, -R * .02); g.quadraticCurveTo(-R * 1.2 * s, R * .18, 0, R * .2); g.quadraticCurveTo(R * 1.2 * s, R * .18, R * 1.45 * s, -R * .02);
    g.quadraticCurveTo(R * 1.25 * s, -R * .22, R * .7, -R * .12); g.lineTo(-R * .7, -R * .12); g.quadraticCurveTo(-R * 1.25 * s, -R * .22, -R * 1.45 * s, -R * .02); g.closePath(); H.ink(g, '#e8862a', 7);
    g.beginPath(); g.moveTo(-R * .72, -R * .1); g.bezierCurveTo(-R * .8, -R * .95, -R * .2, -R * 1.0, 0, -R * .78); g.bezierCurveTo(R * .2, -R * 1.0, R * .8, -R * .95, R * .72, -R * .1); g.closePath(); H.ink(g, '#ef9234', 7);
    g.beginPath(); g.moveTo(-R * .74, -R * .3); g.quadraticCurveTo(0, -R * .2, R * .74, -R * .3); g.lineTo(R * .73, -R * .14); g.quadraticCurveTo(0, -R * .04, -R * .73, -R * .14); g.closePath(); H.ink(g, '#3a2418', 5);
    [[-.3, 1], [.08, -1]].forEach(([u, m]) => { const x = u * R, y = -R * .22; H.circ(g, x, y, R * .13); H.ink(g, '#f2eee4', 4);
      g.fillStyle = K; g.beginPath(); g.arc(x - R * .04, y - R * .03, R * .022, 0, 7); g.arc(x + R * .04, y - R * .03, R * .022, 0, 7); g.fill();
      g.beginPath(); g.arc(x, y + (m > 0 ? 0 : R * .09), R * .055, m > 0 ? .3 : Math.PI + .3, m > 0 ? Math.PI - .3 : -.3); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); });
    g.restore();
    g.beginPath(); g.moveTo(hx - R * .9, hy - R * .75); g.quadraticCurveTo(hx - R * .95, hy + R * .6, hx, hy + R * 1.05); g.lineWidth = 3; g.strokeStyle = '#d84a3a'; g.stroke(); };
  // the purple back tattoo: a cross of bones behind a round skull shape with a crescent moustache
  const backMark = (g, cx, cy, r) => { const P = 'rgba(80,40,130,.88)'; g.strokeStyle = P; g.lineWidth = r * .22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r * 1.5, cy - r * .9); g.lineTo(cx + r * 1.5, cy + r * .9); g.moveTo(cx + r * 1.5, cy - r * .9); g.lineTo(cx - r * 1.5, cy + r * .9); g.stroke();
    g.fillStyle = P; g.beginPath(); g.ellipse(cx, cy - r * .1, r * .9, r * .85, 0, 0, 7); g.fill();
    g.fillStyle = '#f0c8a0'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * r * .35, cy - r * .1, r * .22, r * .26, 0, 0, 7); g.fill(); });
    g.lineWidth = r * .16; g.beginPath(); g.moveTo(cx - r * 1.1, cy - r * .55); g.quadraticCurveTo(cx - r * 1.6, cy - r * .2, cx - r * 1.4, cy + r * .2); g.moveTo(cx + r * 1.1, cy - r * .55); g.quadraticCurveTo(cx + r * 1.6, cy - r * .2, cx + r * 1.4, cy + r * .2); g.stroke(); };
  T2.beadsBelt = (g, S, H) => { if (H.coat) return; const { torW, T0, hip } = H; g.save();
    if (H.BACK) { backMark(g, 0, T0 + (hip - T0) * .42, torW * .34); g.restore(); return; }
    g.strokeStyle = 'rgba(150,80,60,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-torW * .5, T0 + 180); g.quadraticCurveTo(0, T0 + 215, torW * .5, T0 + 180); g.stroke();
    [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .2, T0 + 280 + k * 70); g.lineTo(torW * .2, T0 + 280 + k * 70); g.stroke(); });
    if (S.wound) { const cy = T0 + (hip - T0) * .4; g.beginPath(); g.ellipse(0, cy, torW * .3, torW * .28, 0, 0, 7); g.fillStyle = '#2a0c08'; g.fill();
      g.lineWidth = 14; g.strokeStyle = '#c83a1a'; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffb03a'; g.stroke();
      g.strokeStyle = 'rgba(160,20,20,.85)'; g.lineWidth = 9; [[-.2, 1], [.15, 1.4], [.02, 1.8]].forEach(([dx, l]) => { g.beginPath(); g.moveTo(dx * torW, cy + torW * .25); g.lineTo(dx * torW * 1.1, cy + torW * .25 + l * 60); g.stroke(); }); }
    // big red bead necklace with a highlight on each bead
    for (let k = 0; k <= 11; k++) { const u = k / 11, x = -torW * .52 + u * torW * 1.04, y = T0 + 8 + Math.sin(u * Math.PI) * 120; H.circ(g, x, y, 18); H.ink(g, '#b81e28', 3);
      g.fillStyle = 'rgba(255,200,200,.7)'; g.beginPath(); g.arc(x - 5, y - 6, 5, 0, 7); g.fill(); }
    // orange studded belt and the letter buckle
    g.beginPath(); g.rect(-torW * .62, hip - 38, torW * 1.24, 34); H.ink(g, '#d0782a', 4);
    g.fillStyle = '#f2e2b0'; for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) { g.beginPath(); g.arc(k * torW * .11, hip - 21, 6, 0, 7); g.fill(); }
    g.beginPath(); g.roundRect(-36, hip - 48, 72, 52, 8); H.ink(g, '#eeeae0', 4); g.beginPath(); g.roundRect(-26, hip - 40, 52, 36, 5); H.ink(g, '#c82a2a', 3);
    g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#f6f2ea'; g.fillText('A', 0, hip - 10); g.restore(); };
  const FIRE = { skin: '#efc49a', build: .86, vshape: .9, muscles: true, armS: .95, thighW: 58, shinW: 22, hair: { col: '#16121a', style: 'wild' },
    face: { iris: '#2a1a14', freckles: true, noBlush: true, brow: '#16121a' }, hat2d: 'cowboyHat', torso2d: 'beadsBelt',
    layers: [{ type: 'bare', col: '#efc49a', sleeve: 'none' }], bottom: { col: '#1e1e26' }, legLow: '#1e1e26', cuffs: '#1e1e26', cuffAt: .55,
    wristbands: '#e8862a', shoes: '#2a2018', hands: '#efc49a' };
  PAPER.fireHat = FIRE; PAPER['fireHat@hurt'] = Object.assign({}, FIRE, { wound: true, face: Object.assign({}, FIRE.face, { scar: 'stitch' }) });
  PAPER['fireHat@cuffed'] = Object.assign({}, FIRE, { hat2d: null, wristbands: '#5a6a78' });

  // ================= crescentGiant =================
  H2.crescentTache = (g, S, hx, hy, R, H) => { const sd = H.side ? 1 : 0;
    // black bandana knotted at the back, tails flying
    g.beginPath(); g.moveTo(hx - R * .98, hy - R * .12); g.bezierCurveTo(hx - R * 1.05, hy - R * 1.1, hx + R * 1.05, hy - R * 1.1, hx + R * .98, hy - R * .12); g.quadraticCurveTo(hx, hy - R * .38, hx - R * .98, hy - R * .12); g.closePath(); H.ink(g, '#1e1e26', 6);
    g.beginPath(); g.moveTo(hx + R * .92, hy - R * .3); g.quadraticCurveTo(hx + R * 1.45, hy - R * .1, hx + R * 1.6, hy + R * .35); g.lineTo(hx + R * 1.3, hy + R * .2); g.quadraticCurveTo(hx + R * 1.2, hy - R * .05, hx + R * .9, hy - R * .1); g.closePath(); H.ink(g, '#1e1e26', 5);
    // the white crescent moustache curling up past the cheeks like horns
    const my = hy + R * .38, mx = hx + sd * R * .2; [-1, 1].forEach(s => { if (H.side && s < 0) return; g.beginPath(); g.moveTo(mx, my); g.bezierCurveTo(mx + s * R * .5, my + R * .25, mx + s * R * 1.25, my + R * .1, mx + s * R * 1.5, my - R * .85);
      g.bezierCurveTo(mx + s * R * 1.1, my - R * .05, mx + s * R * .55, my + R * .02, mx, my - R * .1); g.closePath(); H.ink(g, '#f6f4ee', 6); }); };
  T2.crescentChest = (g, S, H) => { const { torW, T0, hip } = H; if (H.BACK) return; g.save();
    if (H.coat) { // tall red upturned collar behind the neck, then the epaulettes
      if (!H.side) [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * torW * .14, T0 + 24); g.quadraticCurveTo(s * torW * .34, T0 - 40, s * torW * .5, T0 - 105);
        g.quadraticCurveTo(s * torW * .66, T0 - 70, s * torW * .64, T0 + 40); g.closePath(); H.ink(g, '#7e1a24', 6);
        g.beginPath(); g.moveTo(s * torW * .5, T0 - 105); g.quadraticCurveTo(s * torW * .66, T0 - 70, s * torW * .63, T0 + 30); g.lineWidth = 7; g.strokeStyle = '#f2efe6'; g.stroke(); });
      epaulettes(g, H, torW, T0); g.restore(); return; }
    g.strokeStyle = 'rgba(120,60,40,.45)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-torW * .7, T0 + 220); g.quadraticCurveTo(0, T0 + 270, torW * .7, T0 + 220); g.stroke();
    for (let k = 0; k < 3; k++) [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * torW * .04, T0 + 330 + k * 90); g.lineTo(s * torW * .3, T0 + 320 + k * 90); g.stroke(); });
    // scars: a long diagonal down the centre, a stitched X on each pec
    g.strokeStyle = 'rgba(150,50,40,.95)'; g.lineWidth = 12; g.beginPath(); g.moveTo(torW * .12, T0 + 80); g.lineTo(-torW * .12, T0 + 300); g.stroke();
    [[-.42, 170], [.42, 150]].forEach(([u, y]) => { const x = u * torW; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 40, y + T0 - 40); g.lineTo(x + 40, y + T0 + 40); g.moveTo(x + 40, y + T0 - 40); g.lineTo(x - 40, y + T0 + 40); g.stroke();
      g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 14 - 8, y + T0 + i * 14 + 8); g.lineTo(x + i * 14 + 8, y + T0 + i * 14 - 8); g.stroke(); } });
    if (S.wounded) { g.fillStyle = 'rgba(170,20,24,.9)'; [[-.3, 260, 30], [.35, 400, 38], [0, 520, 26], [-.45, 470, 22]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x * torW, T0 + y, r, r * 1.6, .3, 0, 7); g.fill(); }); }
    g.restore(); };
  const GIANT = { skin: '#d29a6c', build: 1.55, vshape: 1, muscles: true, armS: 1.35, legS: 1.15, headS: .82, hair: { col: '#16121a', style: 'none' },
    face: { iris: '#c8a030', eyes: 'almond', brow: '#f2e6c8', browW: 1.5, noBlush: true, nose: 'long' }, hat2d: 'crescentTache', torso2d: 'crescentChest',
    layers: [{ type: 'bare', col: '#d29a6c', sleeve: 'none' }, { type: 'coat', col: '#f4f2ec', open: .78, len: .95, sleeve: 'none', band: '#8e1c28', buttons: false }],
    sash: '#2e2420', sashTail: true, bottom: { col: '#dcd2a2' }, legLow: '#16141a', cuffAt: .72, shoes: '#16141a', hands: '#d29a6c', hold: 'bisento' };
  PAPER.crescentGiant = GIANT; PAPER['crescentGiant@hurt'] = Object.assign({}, GIANT, { wounded: true });

  // ================= magmaSuit =================
  H2.tealCap = (g, S, hx, hy, R, H) => { g.save(); g.translate(hx, hy - R * .7);
    g.beginPath(); g.moveTo(-R * .9, R * .12); g.bezierCurveTo(-R * .95, -R * .6, R * .95, -R * .6, R * .9, R * .12); g.closePath(); H.ink(g, '#f2f0ea', 6);
    g.beginPath(); g.moveTo(-R * .92, R * .02); g.lineTo(R * .92, R * .02); g.lineTo(R * .9, R * .24); g.lineTo(-R * .9, R * .24); g.closePath(); H.ink(g, '#3aa89a', 5);
    g.beginPath(); g.ellipse(0, R * .3, R * 1.0, R * .14, 0, 0, Math.PI); H.ink(g, '#2a8a7e', 5); g.restore();
    g.fillStyle = 'rgba(20,10,10,.26)'; g.fillRect(hx - R * .85, hy - R * .48, R * 1.7, R * .28); };
  T2.magmaSuit = (g, S, H) => { const { torW, T0 } = H; if (H.BACK) return; g.save();
    if (!H.coat) { // the open floral collar and the neck tattoo
      [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, T0 + 120); g.lineTo(s * torW * .3, T0 - 4); g.lineTo(s * torW * .12, T0 - 10); g.closePath(); H.ink(g, '#c8402a', 4);
        g.fillStyle = '#f2a040'; [[.15, 30], [.22, 60], [.1, 70]].forEach(([u, y]) => { g.beginPath(); g.arc(s * torW * u, T0 + y, 7, 0, 7); g.fill(); }); });
      g.strokeStyle = 'rgba(90,60,150,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-torW * .12, T0 - 4); g.quadraticCurveTo(-torW * .2, T0 - 50, -torW * .1, T0 - 80); g.moveTo(-torW * .17, T0 - 10); g.quadraticCurveTo(-torW * .26, T0 - 40, -torW * .2, T0 - 70); g.stroke();
      g.restore(); return; }
    // gold buttons in two rows, the pink rose on the lapel, epaulettes
    g.fillStyle = '#e8c050'; [0, 1, 2].forEach(k => [-1, 1].forEach(s => { g.beginPath(); g.arc(s * torW * .14, T0 + 200 + k * 90, 9, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); }));
    const x = torW * .3, y = T0 + 110; [0, 1, 2, 3, 4].forEach(k => { const a = k * 1.26; H.circ(g, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 14); H.ink(g, '#eaa2c2', 3); }); H.circ(g, x, y, 9); H.ink(g, '#d27aa2', 3);
    epaulettes(g, H, torW, T0); g.restore(); };
  PAPER.magmaSuit = { skin: '#c8946a', build: 1.12, vshape: .7, armS: 1.08, legH: 600, hair: { col: '#16121a', style: 'none' },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#16121a', browW: 1.7, noBlush: true, nose: 'long' }, hat2d: 'tealCap', torso2d: 'magmaSuit',
    layers: [{ type: 'shirt', col: '#c8402a', sleeve: 'long' }, { type: 'jacket', col: '#5e171c', open: .26 }, { type: 'coat', col: '#f4f2ec', open: .62, len: .95, sleeve: 'none', band: '#e0dcd0', buttons: false }],
    bottom: { col: '#5e171c' }, legLow: '#5e171c', shoes: '#16141a', hands: '#1a1a20' };
  PAPER['magmaSuit@magma'] = Object.assign({}, PAPER.magmaSuit, { hands: '#ff7a1a' });

  // ================= iceSuit =================
  // tall lanky admiral: big black curly hair, green sleep mask with two printed eyes pushed up on the forehead, white vest suit
  // with purple buttons, purple shirt and sleeves, yellow tie, long white coat worn over the shoulders with gold fringed epaulettes
  H2.sleepMask = (g, S, hx, hy, R, H) => { g.save(); g.translate(hx, hy - R * .52);
    const band = () => { g.beginPath(); g.moveTo(-R * 1.0, -R * .14); g.quadraticCurveTo(0, -R * .3, R * 1.0, -R * .14); g.lineTo(R * .98, R * .16); g.quadraticCurveTo(0, 0, -R * .98, R * .16); g.closePath(); };
    band(); H.ink(g, '#6e9a74', 5);
    g.save(); band(); g.clip(); g.strokeStyle = 'rgba(30,70,40,.55)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * R * .2, -R * .3); g.lineTo(i * R * .2 + R * .3, R * .2); g.moveTo(i * R * .2, R * .2); g.lineTo(i * R * .2 + R * .3, -R * .3); g.stroke(); } g.restore();
    if (!H.side) [-1, 1].forEach(s => { g.beginPath(); g.ellipse(s * R * .3, -R * .05, R * .14, R * .08, 0, 0, 7); H.ink(g, '#f4f2ea', 3); H.circ(g, s * R * .3, -R * .05, R * .035); g.fillStyle = K; g.fill(); });
    g.restore(); };
  T2.iceSuit = (g, S, H) => { const { torW, T0 } = H; if (H.BACK) return; g.save();
    if (!H.coat) { // drawn over the vest: narrow yellow tie in the shirt's V, purple vest buttons
      g.beginPath(); g.moveTo(-10, T0 + 4); g.lineTo(10, T0 + 4); g.lineTo(14, T0 + 80); g.lineTo(0, T0 + 100); g.lineTo(-14, T0 + 80); g.closePath(); H.ink(g, '#ecc840', 3);
      g.fillStyle = '#3e1f5c'; [0, 1, 2, 3, 4].forEach(k => { g.beginPath(); g.arc(torW * .05, T0 + 150 + k * 62, 8, 0, 7); g.fill(); });
      g.restore(); return; }
    epaulettes(g, H, torW, T0); g.restore(); };
  // layered like the reference: purple long-sleeved shirt -> white sleeveless vest (small V) -> long white coat over the shoulders
  PAPER.iceSuit = { skin: '#8a5a3c', build: .98, vshape: .3, armS: 1.0, legH: 640, hair: { col: '#16121a', style: 'afro', span: .86, size: 1.3 },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#16121a', browW: 1.6, noBlush: true, nose: 'long' }, hat2d: 'sleepMask', torso2d: 'iceSuit',
    layers: [{ type: 'shirt', col: '#4a2a6e', sleeve: 'long', collarCol: '#4a2a6e' }, { type: 'jacket', col: '#eeecf4', open: .13, sleeve: 'none', buttons: false, collar: false },
      { type: 'coat', col: '#f6f4ee', open: .8, len: .2, sleeve: 'none', band: '#e2ded4', buttons: false }],
    bottom: { col: '#eeecf4' }, legLow: '#eeecf4', shoes: '#2a2430', hands: '#8a5a3c' };
  PAPER['iceSuit@ice'] = Object.assign({}, PAPER.iceSuit, { hands: '#bfe6ff' });

  // ================= strawKid =================
  PAPER.strawKid = { build: .72, thighW: 60, shinW: 17, armS: .86, skin: '#f2cfa8', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, hatCord: '#e8dcc0',
    layers: [{ type: 'bare', col: '#f2cfa8', sleeve: 'none' }, { type: 'coat', col: '#e8c050', open: .4, len: .7, sleeve: 'none', buttons: false }],
    sash: '#cc3a30', bottom: { col: '#c8352e' }, legLow: '#f2cfa8', cuffs: '#f6f2ea', cuffAt: .55, shoes: '#c89a58', sandals: '#6a4a2a', hat: 'strawHat' };

  // ================= navy grunts and escaped prisoners =================
  const navyCap = (g, hx, hy, R, H) => { g.save(); g.translate(hx, hy - R * .7);
    g.beginPath(); g.moveTo(-R * .9, R * .12); g.bezierCurveTo(-R * .95, -R * .55, R * .95, -R * .55, R * .9, R * .12); g.closePath(); H.ink(g, '#f4f2ec', 6);
    g.beginPath(); g.moveTo(-R * .92, R * .05); g.lineTo(R * .92, R * .05); g.lineTo(R * .9, R * .22); g.lineTo(-R * .9, R * .22); g.closePath(); H.ink(g, '#2a4a8a', 5);
    g.beginPath(); g.ellipse(0, R * .3, R * .95, R * .12, 0, 0, Math.PI); H.ink(g, '#1e2a40', 5); g.restore(); };
  H2.marineCap = (g, S, hx, hy, R, H) => navyCap(g, hx, hy, R, H);
  const GRUNT = (skin, hair, x) => Object.assign({ skin, build: 1.0, legH: 520, hair: { col: hair, style: 'none' }, hat2d: 'marineCap', face: { iris: '#1a1410', noBlush: true, brow: hair },
    layers: [{ type: 'shirt', col: '#f4f2ec', sleeve: 'long' }], necklace: '#2a5ab0', bottom: { col: '#f4f2ec' }, shoes: '#1e1a20', hold: 'sword' }, x || {});
  PAPER.marine1 = GRUNT('#e8bc94', '#3a2a1e'); PAPER.marine2 = GRUNT('#c8946a', '#16121a', { build: 1.2 }); PAPER.marine3 = GRUNT('#f0c8a2', '#8a5a2a', { build: .9 });
  const CON = (skin, hair, style, x) => Object.assign({ skin, build: 1.1, legH: 500, hair: { col: hair, style }, face: { iris: '#1a1410', noBlush: true, brow: hair },
    layers: [{ type: 'shirt', col: '#e8e0c8', sleeve: 'short', pat: 'stripes', pat2: '#2a2a2a' }], bottom: { col: '#e8e0c8', pat: 'stripes', pat2: '#2a2a2a' }, shoes: '#6a5a4a' }, x || {});
  PAPER.con1 = CON('#e0b088', '#2a6ad8', 'wild'); PAPER.con2 = CON('#c8946a', '#16121a', 'curly', { build: 1.5 }); PAPER.con3 = CON('#f0c8a2', '#e8a030', 'spiky');

  // ================= drawn effect cards ({type:'draw', tall:1, fn, p, h, k}) =================
  // all keyed: o.amt (0..1 growth), o.flip faces left; the card's origin (o.x, o.y) is the bottom centre
  const grad = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([u, c]) => gr.addColorStop(u, c)); return gr; };
  const flick = (t, k) => Math.sin(t * 23 + k * 1.7) * .5 + Math.sin(t * 37 + k * 2.3) * .3;
  // a roaring cone of fire from the fist, pointing right, o.amt grows it, o.len stretches it
  window.fireBlast = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; const x = o.x - 600, y = o.y - 500, L = 1200 * k * (o.len || 1), W = 300 * Math.min(1, k * 1.6);
    g.save(); if (o.flip) { g.translate(o.x, 0); g.scale(-1, 1); g.translate(-o.x, 0); } g.globalCompositeOperation = 'source-over';
    const lobe = (r, col, ox) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 20; i++) { const u = i / 20, w = W * r * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25) + flick(t, i) * 18;
        g.lineTo(x + u * L * r + ox, y - w); } for (let i = 20; i >= 0; i--) { const u = i / 20, w = W * r * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25) + flick(t, i + 9) * 18; g.lineTo(x + u * L * r + ox, y + w); }
      g.closePath(); g.fillStyle = col; g.fill(); };
    g.lineJoin = 'round'; lobe(1.04, K, 8); lobe(1, '#e8381a', 0); lobe(.84, '#ff8a1a', 0); lobe(.62, '#ffd23f', 0); lobe(.36, '#fff6d0', 0);
    for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 1.6) % 1, px = x + u * L, w = W * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25), sd = i % 2 ? 1 : -1;
      g.beginPath(); g.moveTo(px - 40, y + sd * w * .9); g.quadraticCurveTo(px + 10, y + sd * (w + 90 * (1 - u)), px + 60, y + sd * (w + 40)); g.quadraticCurveTo(px + 20, y + sd * w, px + 40, y + sd * w * .8); g.fillStyle = i % 3 ? '#ff8a1a' : '#ffd23f'; g.fill(); }
    g.restore(); };
  // flames licking up around a body, o.amt intensity
  window.flames = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; const n = 9; g.save();
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, h = (380 + 220 * Math.sin(t * 7 + i * 2.1)) * k, x = o.x + u * 420, y = o.y - 40;
      [[K, 1.12], ['#e8381a', 1], ['#ff8a1a', .75], ['#ffd23f', .45]].forEach(([c, s]) => { g.beginPath(); g.moveTo(x - 70 * s, y); g.quadraticCurveTo(x - 60 * s, y - h * s * .6, x + flick(t, i) * 40, y - h * s);
        g.quadraticCurveTo(x + 60 * s, y - h * s * .6, x + 70 * s, y); g.closePath(); g.fillStyle = c; g.fill(); }); }
    g.restore(); };
  // magma: o.mode 'fist' (a glowing fist on a billowing lava-and-smoke arm, pointing right) or 'pool' (a lava puddle); o.amt growth;
  // o.yo lifts or drops the arm (px, + is down) so it can land on a chest instead of a face
  window.magma = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; g.save(); if (o.flip) { g.translate(o.x, 0); g.scale(-1, 1); g.translate(-o.x, 0); }
    const rock = '#1e0c0a', hot = '#ff5a14', glow = '#ffd23f';
    if (o.mode === 'pool') { const w = 620 * k; g.beginPath(); g.ellipse(o.x, o.y - 30, w, w * .16, 0, 0, 7); g.fillStyle = hot; g.fill(); g.lineWidth = 10; g.strokeStyle = rock; g.stroke();
      for (let i = 0; i < 7; i++) { const a = i * .9 + t * .4, r = w * (.2 + (i % 3) * .2); g.beginPath(); g.ellipse(o.x + Math.cos(a) * r, o.y - 30 + Math.sin(a) * r * .14, 60, 12, 0, 0, 7); g.fillStyle = glow; g.fill(); }
      for (let i = 0; i < 5; i++) { const u = ((t * .6 + i / 5) % 1), x = o.x + (i - 2) * w * .3, y = o.y - 60 - u * 500; g.globalAlpha = (1 - u) * .25; g.beginPath(); g.arc(x, y, 40 + u * 80, 0, 7); g.fillStyle = '#8a7a78'; g.fill(); }
      g.restore(); return; }
    const x0 = o.x - 600, y0 = o.y - 520 + (o.yo || 0), L = 1050 * k, fx = x0 + L, R = 170 * Math.min(1, k * 1.4);
    // the arm: a chain of billowing black-smoke and lava puffs (dark crust, orange glow at the core)
    const P = []; for (let i = 0; i < 22; i++) { const u = i / 21; P.push([x0 + u * (L - R * .6) + Math.sin(i * 3.1) * 30, y0 + Math.sin(i * 1.7 + t * 3) * 30 + Math.cos(i * 2.3) * 24, (70 + 30 * Math.sin(i * 2.1 + t * 4)) * (.8 + u * .3)]); }
    g.fillStyle = K; P.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 8, 0, 7); g.fill(); });
    P.forEach(([x, y, r], i) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = i % 3 ? '#3a1812' : '#2a120e'; g.fill(); });
    P.forEach(([x, y, r], i) => { if (i % 2) return; g.beginPath(); g.ellipse(x + r * .15, y + r * .1, r * .72, r * .5, .3, 0, 7); g.fillStyle = grad(g, x - r, y, x + r, y, [[0, '#c8280e'], [.5, hot], [1, glow]]); g.fill(); });
    // the fist: four knuckles and a thumb, glowing orange with dark seams
    g.beginPath(); g.roundRect(fx - R, y0 - R * .9, R * 1.7, R * 1.8, R * .5); g.fillStyle = grad(g, fx - R, 0, fx + R, 0, [[0, '#e8401a'], [1, '#ff9a2a']]); g.fill(); g.lineWidth = 14; g.strokeStyle = K; g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(fx + R * .25, y0 - R * .86 + i * R * .43, R * .48, R * .4, R * .16); g.fillStyle = '#ffb03a'; g.fill(); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); }
    g.beginPath(); g.roundRect(fx - R * .5, y0 + R * .45, R * .8, R * .38, R * .16); g.fillStyle = '#ff8a1a'; g.fill(); g.lineWidth = 8; g.strokeStyle = K; g.stroke();
    // drips and rising smoke
    for (let i = 0; i < 6; i++) { const u = (t * .9 + i / 6) % 1, x = x0 + (i + .5) / 6 * L; g.beginPath(); g.ellipse(x, y0 + 90 + u * 260, 14, 24, 0, 0, 7); g.fillStyle = i % 2 ? hot : glow; g.fill(); }
    for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1, x = x0 + (i + .5) / 6 * L; g.globalAlpha = (1 - u) * .3; g.beginPath(); g.arc(x, y0 - 160 - u * 300, 50 + u * 70, 0, 7); g.fillStyle = '#6a5a58'; g.fill(); } g.globalAlpha = 1;
    g.restore(); };
  // the air cracks like glass around the fist, rings blow outwards; o.amt 0..1 (crack), o.ring 0..1 (shock rings)
  window.quake = (g, o) => { const k = o.amt ?? 1, t = o.t || 0, rg = o.ring ?? k; g.save(); const cx = o.x, cy = o.y - 600;
    if (k > .01) { const r = 520 * k, rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(5);
      g.beginPath(); g.arc(cx, cy, r * .5, 0, 7); g.fillStyle = 'rgba(240,250,255,.55)'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke();
      g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + rnd() * .3; let x = cx + Math.cos(a) * r * .5, y = cy + Math.sin(a) * r * .5;
        g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { const l = r * (.18 + rnd() * .2); x += Math.cos(a + (rnd() - .5) * .9) * l; y += Math.sin(a + (rnd() - .5) * .9) * l; g.lineTo(x, y); }
        g.lineWidth = 12; g.strokeStyle = K; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke(); } }
    if (rg > .01) for (let i = 0; i < 3; i++) { const u = Math.min(1, rg * 1.2 - i * .15); if (u <= 0) continue; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(cx, cy, 300 + u * 1200, (300 + u * 1200) * .45, 0, 0, 7); g.lineWidth = 30 * (1 - u) + 4; g.strokeStyle = '#e8f4ff'; g.stroke(); }
    g.restore(); };
  // a falling warship seen from below: a big drawn hull with masts and sails
  window.fallShip = (g, o) => { const x = o.x, y = o.y - 300, t = o.t || 0; g.save(); g.translate(x, y); g.rotate(-.35 + Math.sin(t * 2) * .03);
    g.beginPath(); g.moveTo(-560, -60); g.lineTo(560, -60); g.quadraticCurveTo(520, 160, 300, 220); g.lineTo(-380, 220); g.quadraticCurveTo(-560, 120, -560, -60); g.closePath(); g.fillStyle = '#f2f0ea'; g.fill(); g.lineWidth = 12; g.strokeStyle = K; g.stroke();
    g.fillStyle = '#3a6ad0'; g.fillRect(-560, -60, 1120, 40); g.strokeRect(-560, -60, 1120, 40);
    [-260, 120].forEach(mx => { g.fillStyle = '#8a5a2a'; g.fillRect(mx - 14, -620, 28, 560); g.strokeRect(mx - 14, -620, 28, 560); g.beginPath(); g.moveTo(mx - 200, -560); g.quadraticCurveTo(mx, -470, mx + 200, -560); g.lineTo(mx + 190, -260); g.quadraticCurveTo(mx, -200, mx - 190, -260); g.closePath(); g.fillStyle = '#f4f2ec'; g.fill(); g.stroke(); });
    g.restore(); };
})();
