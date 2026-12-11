// OP08 "He was free?!" (Marineford) cast, fan-made stand-ins in the paper-doll style:
// Ace (orange hat with the two little faces, freckles, red bead necklace, bare chest, black shorts, the Whitebeard mark on
// his back), Ace wounded (the burned hole through the chest), Whitebeard (giant, black bandana, white crescent moustache,
// white captain coat on the shoulders, blue sash, scarred chest), Akainu (red suit, white Marine coat, Marine cap),
// Sengoku (seagull cap, braided beard), Marco (blond tuft, open purple shirt), Blackbeard (fat, bandana, gap-toothed beard),
// Gol D. Roger (moustache, red captain coat), Navy grunts and Impel Down prisoners; plus drawn effect cards for the fights:
// fireFist (Ace's Hiken), magma (Akainu's fist and arm), quake (Whitebeard's cracked-air shockwave), flames (a body on fire).
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const K = '#141018';
  // ================= ACE =================
  H2.aceHat = (g, S, hx, hy, R, H) => { const s = H.side ? .8 : 1; g.save(); g.translate(hx, hy - R * .78); g.rotate(-.1);
    // brim (wide, curled at the sides), crown with the dent, dark band and the two little faces
    g.beginPath(); g.moveTo(-R * 1.45 * s, -R * .02); g.quadraticCurveTo(-R * 1.2 * s, R * .18, 0, R * .2); g.quadraticCurveTo(R * 1.2 * s, R * .18, R * 1.45 * s, -R * .02);
    g.quadraticCurveTo(R * 1.25 * s, -R * .22, R * .7, -R * .12); g.lineTo(-R * .7, -R * .12); g.quadraticCurveTo(-R * 1.25 * s, -R * .22, -R * 1.45 * s, -R * .02); g.closePath(); H.ink(g, '#e8862a', 7);
    g.beginPath(); g.moveTo(-R * .72, -R * .1); g.bezierCurveTo(-R * .8, -R * .95, -R * .2, -R * 1.0, 0, -R * .78); g.bezierCurveTo(R * .2, -R * 1.0, R * .8, -R * .95, R * .72, -R * .1); g.closePath(); H.ink(g, '#ef9234', 7);
    g.beginPath(); g.moveTo(-R * .74, -R * .3); g.quadraticCurveTo(0, -R * .2, R * .74, -R * .3); g.lineTo(R * .73, -R * .14); g.quadraticCurveTo(0, -R * .04, -R * .73, -R * .14); g.closePath(); H.ink(g, '#3a2418', 5);
    [[-.3, 1], [.08, -1]].forEach(([u, m]) => { const x = u * R, y = -R * .22; H.circ(g, x, y, R * .13); H.ink(g, '#f2eee4', 4);
      g.fillStyle = K; g.beginPath(); g.arc(x - R * .04, y - R * .03, R * .022, 0, 7); g.arc(x + R * .04, y - R * .03, R * .022, 0, 7); g.fill();
      g.beginPath(); g.arc(x, y + (m > 0 ? 0 : R * .09), R * .055, m > 0 ? .3 : Math.PI + .3, m > 0 ? Math.PI - .3 : -.3); g.lineWidth = 3; g.strokeStyle = K; g.stroke(); });
    g.restore();
    // the chin cord
    g.beginPath(); g.moveTo(hx - R * .9, hy - R * .75); g.quadraticCurveTo(hx - R * .95, hy + R * .6, hx, hy + R * 1.05); g.lineWidth = 3; g.strokeStyle = '#d84a3a'; g.stroke(); };
  // red bead necklace, the belt with the "A" buckle; on his back the Whitebeard Jolly Roger tattoo; wound: the burned hole
  const jolly = (g, cx, cy, r) => { g.strokeStyle = 'rgba(70,40,120,.85)'; g.lineWidth = r * .22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - r * 1.5, cy - r * .9); g.lineTo(cx + r * 1.5, cy + r * .9); g.moveTo(cx + r * 1.5, cy - r * .9); g.lineTo(cx - r * 1.5, cy + r * .9); g.stroke();
    g.fillStyle = 'rgba(70,40,120,.85)'; g.beginPath(); g.ellipse(cx, cy - r * .1, r * .9, r * .85, 0, 0, 7); g.fill();
    g.fillStyle = '#f0c8a0'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * r * .35, cy - r * .1, r * .22, r * .26, 0, 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(70,40,120,.85)'; g.lineWidth = r * .16; g.beginPath(); g.moveTo(cx - r * 1.1, cy - r * .55); g.quadraticCurveTo(cx - r * 1.6, cy - r * .2, cx - r * 1.4, cy + r * .2); g.moveTo(cx + r * 1.1, cy - r * .55); g.quadraticCurveTo(cx + r * 1.6, cy - r * .2, cx + r * 1.4, cy + r * .2); g.stroke(); };
  T2.ace = (g, S, H) => { if (H.coat) return; const { torW, T0, hip } = H; g.save();
    if (H.BACK) { jolly(g, 0, T0 + (hip - T0) * .42, torW * .34); g.restore(); return; }
    g.strokeStyle = 'rgba(150,80,60,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-torW * .5, T0 + 180); g.quadraticCurveTo(0, T0 + 215, torW * .5, T0 + 180); g.stroke();
    [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .2, T0 + 280 + k * 70); g.lineTo(torW * .2, T0 + 280 + k * 70); g.stroke(); });
    if (S.wound) { const cy = T0 + (hip - T0) * .4; g.beginPath(); g.ellipse(0, cy, torW * .3, torW * .28, 0, 0, 7); g.fillStyle = '#2a0c08'; g.fill();
      g.lineWidth = 14; g.strokeStyle = '#c83a1a'; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffb03a'; g.stroke();
      g.strokeStyle = 'rgba(160,20,20,.85)'; g.lineWidth = 9; [[-.2, 1], [.15, 1.4], [.02, 1.8]].forEach(([dx, l]) => { g.beginPath(); g.moveTo(dx * torW, cy + torW * .25); g.lineTo(dx * torW * 1.1, cy + torW * .25 + l * 60); g.stroke(); }); }
    // bead necklace
    for (let k = 0; k <= 12; k++) { const u = k / 12, x = -torW * .5 + u * torW, y = T0 + 10 + Math.sin(u * Math.PI) * 110; H.circ(g, x, y, 13); H.ink(g, '#d0302a', 3); }
    // belt and the A buckle
    g.beginPath(); g.rect(-torW * .62, hip - 36, torW * 1.24, 30); H.ink(g, '#2a1e14', 4); g.beginPath(); g.roundRect(-34, hip - 46, 68, 50, 8); H.ink(g, '#e0b040', 4);
    g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillStyle = K; g.fillText('A', 0, hip - 6); g.restore(); };
  const ACE = { skin: '#efc49a', build: .86, vshape: .9, muscles: true, armS: .95, thighW: 58, shinW: 22, hair: { col: '#16121a', style: 'wild' },
    face: { iris: '#2a1a14', freckles: true, noBlush: true, brow: '#16121a' }, hat2d: 'aceHat', torso2d: 'ace',
    layers: [{ type: 'bare', col: '#efc49a', sleeve: 'none' }], bottom: { col: '#22222a' }, legLow: '#22222a', cuffs: '#22222a', cuffAt: .55,
    wristbands: '#e8862a', shoes: '#2a2018', hands: '#efc49a' };
  PAPER.ace = ACE; PAPER['ace@hurt'] = Object.assign({}, ACE, { wound: true, face: Object.assign({}, ACE.face, { scar: 'stitch' }) });
  PAPER['ace@cuffed'] = Object.assign({}, ACE, { hat2d: null, wristbands: '#5a6a78' });
  // ================= WHITEBEARD =================
  H2.whitebeard = (g, S, hx, hy, R, H) => { const sd = H.side ? 1 : 0;
    // black bandana knotted at the back, tails flying
    g.beginPath(); g.moveTo(hx - R * .98, hy - R * .12); g.bezierCurveTo(hx - R * 1.05, hy - R * 1.1, hx + R * 1.05, hy - R * 1.1, hx + R * .98, hy - R * .12); g.quadraticCurveTo(hx, hy - R * .38, hx - R * .98, hy - R * .12); g.closePath(); H.ink(g, '#1e1e26', 6);
    g.beginPath(); g.moveTo(hx + R * .92, hy - R * .3); g.quadraticCurveTo(hx + R * 1.45, hy - R * .1, hx + R * 1.6, hy + R * .35); g.lineTo(hx + R * 1.3, hy + R * .2); g.quadraticCurveTo(hx + R * 1.2, hy - R * .05, hx + R * .9, hy - R * .1); g.closePath(); H.ink(g, '#1e1e26', 5);
    // the white crescent moustache curling up past the cheeks
    const my = hy + R * .38, mx = hx + sd * R * .2; [-1, 1].forEach(s => { if (H.side && s < 0) return; g.beginPath(); g.moveTo(mx, my); g.bezierCurveTo(mx + s * R * .5, my + R * .25, mx + s * R * 1.25, my + R * .1, mx + s * R * 1.45, my - R * .75);
      g.bezierCurveTo(mx + s * R * 1.1, my - R * .05, mx + s * R * .55, my + R * .02, mx, my - R * .1); g.closePath(); H.ink(g, '#f6f4ee', 6); }); };
  T2.whitebeard = (g, S, H) => { const { torW, T0, hip } = H; if (H.coat || H.BACK) return; g.save();
    g.strokeStyle = 'rgba(120,60,40,.45)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-torW * .7, T0 + 220); g.quadraticCurveTo(0, T0 + 270, torW * .7, T0 + 220); g.stroke(); [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .28, T0 + 330 + k * 90); g.lineTo(torW * .28, T0 + 330 + k * 90); g.stroke(); });
    // scars across the chest
    g.strokeStyle = 'rgba(215,140,120,.95)'; g.lineWidth = 10; [[-.6, 90, .3, 330], [.55, 120, -.2, 300], [-.2, 360, .5, 470]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a * torW, T0 + b); g.lineTo(c * torW, T0 + d); g.stroke(); });
    if (S.wounded) { g.fillStyle = 'rgba(170,20,24,.9)'; [[-.3, 260, 30], [.35, 400, 38], [0, 520, 26], [-.45, 470, 22]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x * torW, T0 + y, r, r * 1.6, .3, 0, 7); g.fill(); }); }
    g.restore(); };
  const WB = { skin: '#d6a070', build: 1.55, vshape: 1, muscles: true, armS: 1.35, legS: 1.15, headS: .82, hair: { col: '#16121a', style: 'none' },
    face: { iris: '#c8a030', eyes: 'almond', brow: '#f2e6c8', browW: 1.5, noBlush: true, nose: 'long' }, hat2d: 'whitebeard', torso2d: 'whitebeard',
    layers: [{ type: 'bare', col: '#d6a070', sleeve: 'none' }, { type: 'coat', col: '#f4f2ec', open: .78, len: .95, sleeve: 'none', band: '#e0dcd0', buttons: false }],
    sash: '#3a6ad0', sashTail: true, bottom: { col: '#2a2a34' }, legLow: '#2a2a34', shoes: '#16141a', hands: '#d6a070', hold: 'bisento' };
  PAPER.whitebeard = WB; PAPER['whitebeard@hurt'] = Object.assign({}, WB, { wounded: true });
  // ================= AKAINU =================
  const marineCap = (g, hx, hy, R, H, col) => { g.save(); g.translate(hx, hy - R * .7);
    g.beginPath(); g.moveTo(-R * .9, R * .12); g.bezierCurveTo(-R * .95, -R * .55, R * .95, -R * .55, R * .9, R * .12); g.closePath(); H.ink(g, col || '#f4f2ec', 6);
    g.beginPath(); g.moveTo(-R * .92, R * .05); g.lineTo(R * .92, R * .05); g.lineTo(R * .9, R * .22); g.lineTo(-R * .9, R * .22); g.closePath(); H.ink(g, '#2a4a8a', 5);
    g.beginPath(); g.ellipse(0, R * .3, R * .95, R * .12, 0, 0, Math.PI); H.ink(g, '#1e2a40', 5);
    g.beginPath(); g.ellipse(0, -R * .18, R * .2, R * .14, 0, 0, 7); H.ink(g, '#3a6ad0', 4); g.restore(); };
  H2.akainu = (g, S, hx, hy, R, H) => { marineCap(g, hx, hy, R, H, '#e8e4dc');
    // the hood-like cap flap at the back and a shadow over the eyes
    g.fillStyle = 'rgba(20,10,10,.28)'; g.fillRect(hx - R * .85, hy - R * .48, R * 1.7, R * .3); };
  T2.akainu = (g, S, H) => { const { torW, T0, hip } = H; if (H.BACK) return; g.save();
    if (!H.coat) { g.beginPath(); g.moveTo(-torW * .22, T0 + 6); g.lineTo(torW * .22, T0 + 6); g.lineTo(0, T0 + 160); g.closePath(); H.ink(g, '#2a1a1a', 4);
      g.beginPath(); g.moveTo(-14, T0 + 20); g.lineTo(14, T0 + 20); g.lineTo(8, T0 + 150); g.lineTo(0, T0 + 168); g.lineTo(-8, T0 + 150); g.closePath(); H.ink(g, '#7a1a1e', 3); }
    else { // a red rose in the lapel
      const x = -torW * .42, y = T0 + 120; [0, 1, 2, 3, 4].forEach(k => { const a = k * 1.26; H.circ(g, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 13); H.ink(g, '#d02a3a', 3); }); H.circ(g, x, y, 9); H.ink(g, '#a81a2a', 3); }
    g.restore(); };
  PAPER.akainu = { skin: '#d6a27a', build: 1.12, vshape: .7, armS: 1.08, legH: 560, hair: { col: '#16121a', style: 'none' },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#16121a', browW: 1.5, noBlush: true, nose: 'long' }, hat2d: 'akainu', torso2d: 'akainu',
    layers: [{ type: 'shirt', col: '#a8242a', sleeve: 'long' }, { type: 'jacket', col: '#b02a30', open: .3 }, { type: 'coat', col: '#f4f2ec', open: .6, len: .85, sleeve: 'none', band: '#e0dcd0', buttons: false }],
    bottom: { col: '#a8242a' }, legLow: '#a8242a', shoes: '#16141a', hands: '#d6a27a' };
  PAPER['akainu@magma'] = Object.assign({}, PAPER.akainu, { hands: '#ff7a1a' });
  // ================= SENGOKU =================
  H2.sengoku = (g, S, hx, hy, R, H) => { // seagull perched on the cap
    marineCap(g, hx, hy, R, H); const x = hx + R * .1, y = hy - R * 1.2; g.beginPath(); g.ellipse(x, y, R * .38, R * .2, -.1, 0, 7); H.ink(g, '#f6f6f2', 5);
    g.beginPath(); g.moveTo(x + R * .3, y - R * .05); g.lineTo(x + R * .58, y + R * .04); g.lineTo(x + R * .3, y + R * .08); g.closePath(); H.ink(g, '#e8b030', 3);
    g.beginPath(); g.moveTo(x - R * .2, y); g.quadraticCurveTo(x - R * .5, y - R * .45, x - R * .65, y - R * .2); g.quadraticCurveTo(x - R * .4, y - R * .05, x - R * .2, y + R * .05); H.ink(g, '#c8ccd4', 4);
    g.fillStyle = K; g.beginPath(); g.arc(x + R * .18, y - R * .05, R * .04, 0, 7); g.fill();
    // braided beard
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(hx, hy + R * 1.0 + k * R * .22, R * (.18 - k * .015), R * .13, 0, 0, 7); H.ink(g, '#1e1a1e', 4); } };
  PAPER.sengoku = { skin: '#e0b48c', build: 1.15, vshape: .7, armS: 1.05, legH: 540, hair: { col: '#1e1a1e', style: 'afro' }, hat2d: 'sengoku',
    face: { iris: '#1a1410', brow: '#1e1a1e', noBlush: true, nose: 'long', shades: false },
    layers: [{ type: 'shirt', col: '#2a3a5a', sleeve: 'long' }, { type: 'coat', col: '#f4f2ec', open: .55, len: .85, sleeve: 'none', band: '#e0dcd0', buttons: false }],
    bottom: { col: '#2a3a5a' }, shoes: '#16141a' };
  // ================= MARCO, BLACKBEARD, ROGER =================
  H2.marco = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * .35, hy - R * .82); g.bezierCurveTo(hx - R * .5, hy - R * 1.6, hx + R * .5, hy - R * 1.6, hx + R * .35, hy - R * .82); g.quadraticCurveTo(hx, hy - R * .95, hx - R * .35, hy - R * .82); H.ink(g, '#f0d050', 6); };
  T2.marco = (g, S, H) => { const { torW, T0 } = H; if (H.coat || H.BACK) return; jolly(g, 0, T0 + 190, torW * .3); };
  PAPER.marco = { skin: '#eec8a0', build: .9, vshape: .7, armS: .95, legH: 560, hair: { col: '#f0d050', style: 'none' }, hat2d: 'marco', torso2d: 'marco',
    face: { iris: '#1a1410', brow: '#f0d050', noBlush: true, eyes: 'almond' }, sash: '#3a7ad8', sashTail: true,
    layers: [{ type: 'bare', col: '#eec8a0', sleeve: 'none' }, { type: 'coat', col: '#6a4ab0', open: .62, len: .55, sleeve: 'short', buttons: false }],
    bottom: { col: '#2a2a44' }, legLow: '#eec8a0', cuffs: '#2a2a44', cuffAt: .6, shoes: '#6a4a2a', sandals: '#6a4a2a', necklace: '#3a2a6a' };
  H2.blackbeard = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * .98, hy - R * .1); g.bezierCurveTo(hx - R * 1.05, hy - R * 1.12, hx + R * 1.05, hy - R * 1.12, hx + R * .98, hy - R * .1); g.quadraticCurveTo(hx, hy - R * .4, hx - R * .98, hy - R * .1); H.ink(g, '#d84a3a', 6);
    g.fillStyle = '#f4f2ec'; [-.5, .1, .6].forEach(u => { g.beginPath(); g.arc(hx + u * R, hy - R * .55, R * .07, 0, 7); g.fill(); }); };
  PAPER.blackbeard = { skin: '#d8a880', build: 1.45, belly: 1.2, armS: 1.15, legH: 480, headS: 1.1, hair: { col: '#16121a', style: 'none' }, hat2d: 'blackbeard',
    face: { iris: '#1a1410', brow: '#16121a', beard: '#16121a', noBlush: true, nose: 'long' },
    layers: [{ type: 'shirt', col: '#f0ece0', sleeve: 'long', open: .3 }, { type: 'coat', col: '#16141e', open: .55, len: .85, sleeve: 'long', cuffCol: '#16141e', buttons: false }],
    sash: '#c8a040', bottom: { col: '#3a2a1e' }, shoes: '#16121a' };
  PAPER.roger = { skin: '#e2b08a', build: 1.15, vshape: .8, muscles: true, armS: 1.05, legH: 560, hair: { col: '#16121a', style: 'wild' },
    face: { iris: '#1a1410', brow: '#16121a', noBlush: true, nose: 'long', beard: false, goatee: '#16121a' },
    hat2d: 'rogerTache', layers: [{ type: 'shirt', col: '#f0ece0', sleeve: 'long', open: .35 }, { type: 'coat', col: '#c8282a', open: .55, len: .9, sleeve: 'long', cuffCol: '#e8c050', buttons: true, buttonCol: '#e8c050' }],
    sash: '#1e1a1e', bottom: { col: '#2a2430' }, shoes: '#16121a' };
  H2.rogerTache = (g, S, hx, hy, R, H) => { const my = hy + R * .36; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(hx, my); g.bezierCurveTo(hx + s * R * .4, my + R * .1, hx + s * R * .8, my - R * .05, hx + s * R * 1.05, my - R * .45);
    g.bezierCurveTo(hx + s * R * .7, my - R * .05, hx + s * R * .4, my - R * .02, hx, my - R * .12); g.closePath(); H.ink(g, '#16121a', 4); }); };
  // ================= Navy grunts and Impel Down prisoners =================
  H2.marineCap = (g, S, hx, hy, R, H) => marineCap(g, hx, hy, R, H);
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
  // Ace's Fire Fist: a roaring cone of fire from the fist, pointing right, o.amt grows it, o.len stretches it
  window.fireFist = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; const x = o.x - 600, y = o.y - 500, L = 1200 * k * (o.len || 1), W = 300 * Math.min(1, k * 1.6);
    g.save(); if (o.flip) { g.translate(o.x, 0); g.scale(-1, 1); g.translate(-o.x, 0); } g.globalCompositeOperation = 'source-over';
    const lobe = (r, col, ox) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 20; i++) { const u = i / 20, w = W * r * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25) + flick(t, i) * 18;
        g.lineTo(x + u * L * r + ox, y - w); } for (let i = 20; i >= 0; i--) { const u = i / 20, w = W * r * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25) + flick(t, i + 9) * 18; g.lineTo(x + u * L * r + ox, y + w); }
      g.closePath(); g.fillStyle = col; g.fill(); };
    g.lineJoin = 'round'; lobe(1.04, K, 8); lobe(1, '#e8381a', 0); lobe(.84, '#ff8a1a', 0); lobe(.62, '#ffd23f', 0); lobe(.36, '#fff6d0', 0);
    // licking flame tongues off the edge
    for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 1.6) % 1, px = x + u * L, w = W * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) * (1 - u * .25), sd = i % 2 ? 1 : -1;
      g.beginPath(); g.moveTo(px - 40, y + sd * w * .9); g.quadraticCurveTo(px + 10, y + sd * (w + 90 * (1 - u)), px + 60, y + sd * (w + 40)); g.quadraticCurveTo(px + 20, y + sd * w, px + 40, y + sd * w * .8); g.fillStyle = i % 3 ? '#ff8a1a' : '#ffd23f'; g.fill(); }
    g.restore(); };
  // flames licking up around a body (Ace's Logia), o.amt intensity
  window.flames = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; const n = 9; g.save();
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, h = (380 + 220 * Math.sin(t * 7 + i * 2.1)) * k, x = o.x + u * 420, y = o.y - 40;
      [[K, 1.12], ['#e8381a', 1], ['#ff8a1a', .75], ['#ffd23f', .45]].forEach(([c, s]) => { g.beginPath(); g.moveTo(x - 70 * s, y); g.quadraticCurveTo(x - 60 * s, y - h * s * .6, x + flick(t, i) * 40, y - h * s);
        g.quadraticCurveTo(x + 60 * s, y - h * s * .6, x + 70 * s, y); g.closePath(); g.fillStyle = c; g.fill(); }); }
    g.restore(); };
  // Akainu's magma: o.mode 'fist' (a huge glowing fist on a lava arm, pointing right) or 'pool' (a spreading lava puddle); o.amt growth
  window.magma = (g, o) => { const k = o.amt ?? 1, t = o.t || 0; if (k <= .01) return; g.save(); if (o.flip) { g.translate(o.x, 0); g.scale(-1, 1); g.translate(-o.x, 0); }
    const rock = '#2a1210', hot = '#ff5a14', glow = '#ffd23f';
    if (o.mode === 'pool') { const w = 620 * k; g.beginPath(); g.ellipse(o.x, o.y - 30, w, w * .16, 0, 0, 7); g.fillStyle = hot; g.fill(); g.lineWidth = 10; g.strokeStyle = rock; g.stroke();
      for (let i = 0; i < 7; i++) { const a = i * .9 + t * .4, r = w * (.2 + (i % 3) * .2); g.beginPath(); g.ellipse(o.x + Math.cos(a) * r, o.y - 30 + Math.sin(a) * r * .14, 60, 12, 0, 0, 7); g.fillStyle = glow; g.fill(); }
      for (let i = 0; i < 5; i++) { const u = ((t * .6 + i / 5) % 1), x = o.x + (i - 2) * w * .3, y = o.y - 60 - u * 500; g.globalAlpha = (1 - u) * .25; g.beginPath(); g.arc(x, y, 40 + u * 80, 0, 7); g.fillStyle = '#8a7a78'; g.fill(); }
      g.restore(); return; }
    const x0 = o.x - 600, y0 = o.y - 520, L = 1050 * k, fx = x0 + L, R = 210 * Math.min(1, k * 1.4);
    // arm: a lumpy lava tube with dark crust plates
    g.beginPath(); g.moveTo(x0, y0 - 90); for (let i = 0; i <= 12; i++) { const u = i / 12; g.lineTo(x0 + u * (L - R * .7), y0 - 90 - 30 * u + Math.sin(i * 1.9 + t * 3) * 14); }
    g.lineTo(fx - R * .7, y0 + 120); for (let i = 12; i >= 0; i--) { const u = i / 12; g.lineTo(x0 + u * (L - R * .7), y0 + 90 + 30 * u + Math.sin(i * 2.3 + t * 3) * 14); } g.closePath();
    g.fillStyle = grad(g, x0, 0, fx, 0, [[0, '#c8280e'], [1, hot]]); g.fill(); g.lineWidth = 12; g.strokeStyle = rock; g.stroke();
    // the fist: a big rounded block of knuckles
    g.beginPath(); g.roundRect(fx - R, y0 - R * .95, R * 1.6, R * 1.9, R * .45); g.fillStyle = hot; g.fill(); g.lineWidth = 14; g.strokeStyle = rock; g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(fx + R * .18, y0 - R * .9 + i * R * .46, R * .42, R * .4, R * .14); g.fillStyle = '#ff8a1a'; g.fill(); g.lineWidth = 8; g.strokeStyle = rock; g.stroke(); }
    // crust plates and glowing cracks
    g.fillStyle = 'rgba(50,20,16,.85)'; for (let i = 0; i < 10; i++) { const u = (i + .5) / 10; g.beginPath(); g.ellipse(x0 + u * (L - R), y0 + ((i % 3) - 1) * 50, 50, 28, i, 0, 7); g.fill(); }
    g.strokeStyle = glow; g.lineWidth = 6; for (let i = 0; i < 6; i++) { const u = (i + .3) / 6; g.beginPath(); g.moveTo(x0 + u * (L - R), y0 - 60); g.lineTo(x0 + u * (L - R) + 30, y0); g.lineTo(x0 + u * (L - R) - 10, y0 + 60); g.stroke(); }
    // drips and smoke
    for (let i = 0; i < 6; i++) { const u = (t * .9 + i / 6) % 1, x = x0 + (i + .5) / 6 * L; g.beginPath(); g.ellipse(x, y0 + 110 + u * 260, 16, 26, 0, 0, 7); g.fillStyle = i % 2 ? hot : glow; g.fill(); }
    for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1, x = x0 + (i + .5) / 6 * L; g.globalAlpha = (1 - u) * .25; g.beginPath(); g.arc(x, y0 - 120 - u * 300, 50 + u * 70, 0, 7); g.fillStyle = '#8a7a78'; g.fill(); } g.globalAlpha = 1;
    g.restore(); };
  // Whitebeard's quake: the air cracks like glass around the fist, rings blow outwards; o.amt 0..1 (crack), o.ring 0..1 (shock rings)
  window.quake = (g, o) => { const k = o.amt ?? 1, t = o.t || 0, rg = o.ring ?? k; g.save(); const cx = o.x, cy = o.y - 600;
    if (k > .01) { const r = 520 * k, rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(5);
      g.beginPath(); g.arc(cx, cy, r * .5, 0, 7); g.fillStyle = 'rgba(240,250,255,.55)'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke();
      g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + rnd() * .3; let x = cx + Math.cos(a) * r * .5, y = cy + Math.sin(a) * r * .5;
        g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { const l = r * (.18 + rnd() * .2); x += Math.cos(a + (rnd() - .5) * .9) * l; y += Math.sin(a + (rnd() - .5) * .9) * l; g.lineTo(x, y); }
        g.lineWidth = 12; g.strokeStyle = K; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke(); } }
    if (rg > .01) for (let i = 0; i < 3; i++) { const u = Math.min(1, rg * 1.2 - i * .15); if (u <= 0) continue; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(cx, cy, 300 + u * 1200, (300 + u * 1200) * .45, 0, 0, 7); g.lineWidth = 30 * (1 - u) + 4; g.strokeStyle = '#e8f4ff'; g.stroke(); }
    g.restore(); };
  // a falling Navy battleship seen from below (Luffy's entrance): o.amt unused, it is just a big drawn hull with a splash
  window.fallShip = (g, o) => { const x = o.x, y = o.y - 300, t = o.t || 0; g.save(); g.translate(x, y); g.rotate(-.35 + Math.sin(t * 2) * .03);
    g.beginPath(); g.moveTo(-560, -60); g.lineTo(560, -60); g.quadraticCurveTo(520, 160, 300, 220); g.lineTo(-380, 220); g.quadraticCurveTo(-560, 120, -560, -60); g.closePath(); g.fillStyle = '#f2f0ea'; g.fill(); g.lineWidth = 12; g.strokeStyle = K; g.stroke();
    g.fillStyle = '#3a6ad0'; g.fillRect(-560, -60, 1120, 40); g.strokeRect(-560, -60, 1120, 40); g.font = 'bold 70px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#3a6ad0'; g.fillText('MARINE', 0, 120);
    [-260, 120].forEach(mx => { g.fillStyle = '#8a5a2a'; g.fillRect(mx - 14, -620, 28, 560); g.strokeRect(mx - 14, -620, 28, 560); g.beginPath(); g.moveTo(mx - 200, -560); g.quadraticCurveTo(mx, -470, mx + 200, -560); g.lineTo(mx + 190, -260); g.quadraticCurveTo(mx, -200, mx - 190, -260); g.closePath(); g.fillStyle = '#f4f2ec'; g.fill(); g.stroke(); });
    g.restore(); };
})();
