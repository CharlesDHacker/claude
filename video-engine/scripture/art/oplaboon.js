// OP07 "50 years for a promise?!" cast (fan-made stand-ins in the paper-doll style), from the user's references:
// Laboon the whale as a drawn card ({type:'draw', tall:1, fn:'laboon'}): baby (round, big eye, happy open mouth) or adult
// (dark navy, white gloss streaks, a long toothy mouth, cracked scars on the forehead, Luffy's crude Jolly Roger painted on);
// Brook the skeleton (afro, top hat, skull face, navy tailcoat, purple frills, yellow cravat), young Brook (alive, same outfit),
// Captain Yorki (feather crown, pink tank top), Rumbar crewmen, Crocus (flower crown, glasses, white beard, pink shirt),
// and pre-timeskip Luffy (red vest, blue shorts, straw hat).
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const K = '#141018';
  // ================= the top hat (Brook, alive or dead) =================
  const topHat = (g, hx, hy, R, H, tilt) => { g.save(); g.translate(hx + R * .08, hy - R * 1.32); g.rotate(tilt || -.08);
    g.beginPath(); g.ellipse(0, 0, R * .95, R * .2, 0, 0, 7); H.ink(g, '#16141c', 7);
    g.beginPath(); g.moveTo(-R * .62, 0); g.lineTo(-R * .58, -R * 1.25); g.quadraticCurveTo(0, -R * 1.36, R * .58, -R * 1.25); g.lineTo(R * .62, 0); g.quadraticCurveTo(0, R * .12, -R * .62, 0); g.closePath(); H.ink(g, '#1c1a24', 7);
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-R * .45, -R * 1.18, R * .16, R * 1.1); g.restore(); };
  H2.brookHat = (g, S, hx, hy, R, H) => topHat(g, hx, hy, R, H);
  // ================= Brook's skull, drawn over the face =================
  H2.brookSkull = (g, S, hx, hy, R, H) => { const bone = '#f4efe2', fx = H.side ? R * .22 : 0;
    // cranium and cheekbones, a narrower jaw
    g.beginPath(); g.moveTo(hx - R * .92, hy + R * .05); g.bezierCurveTo(hx - R * 1.0, hy - R * 1.05, hx + R * 1.0, hy - R * 1.05, hx + R * .92, hy + R * .05);
    g.bezierCurveTo(hx + R * .9, hy + R * .35, hx + R * .62, hy + R * .48, hx + R * .55, hy + R * .62); g.lineTo(hx + R * .5, hy + R * .98); g.quadraticCurveTo(hx, hy + R * 1.12, hx - R * .5, hy + R * .98);
    g.lineTo(hx - R * .55, hy + R * .62); g.bezierCurveTo(hx - R * .62, hy + R * .48, hx - R * .9, hy + R * .35, hx - R * .92, hy + R * .05); g.closePath(); H.ink(g, bone, 7);
    g.fillStyle = 'rgba(150,140,120,.22)'; g.beginPath(); g.ellipse(hx - R * .55, hy + R * .3, R * .22, R * .12, .4, 0, 7); g.fill(); g.beginPath(); g.ellipse(hx + R * .55, hy + R * .3, R * .22, R * .12, -.4, 0, 7); g.fill();
    // big black eye sockets with a faint glint, the nose hole
    (H.side ? [1] : [-1, 1]).forEach(sd => { g.beginPath(); g.ellipse(hx + fx + sd * R * .36, hy - R * .02, R * .27, R * .3, sd * -.15, 0, 7); g.fillStyle = K; g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(hx + fx + sd * R * .3, hy - R * .1, R * .05, 0, 7); g.fill(); });
    g.beginPath(); g.moveTo(hx + fx, hy + R * .22); g.lineTo(hx + fx - R * .12, hy + R * .42); g.quadraticCurveTo(hx + fx, hy + R * .48, hx + fx + R * .12, hy + R * .42); g.closePath(); g.fillStyle = K; g.fill();
    // the grin: two rows of square teeth
    const ty = hy + R * .7, tw = R * .82; g.beginPath(); g.roundRect(hx + fx - tw / 2, ty - R * .14, tw, R * .3, R * .08); H.ink(g, '#fbf8ee', 6);
    g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + fx - tw / 2, ty + R * .01); g.lineTo(hx + fx + tw / 2, ty + R * .01); for (let k = 1; k < 7; k++) { const x = hx + fx - tw / 2 + k * tw / 7; g.moveTo(x, ty - R * .14); g.lineTo(x, ty + R * .16); } g.stroke();
    // a hairline crack on the crown
    g.strokeStyle = 'rgba(60,50,40,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + R * .35, hy - R * .82); g.lineTo(hx + R * .28, hy - R * .62); g.lineTo(hx + R * .38, hy - R * .5); g.lineTo(hx + R * .3, hy - R * .36); g.stroke();
    topHat(g, hx, hy, R, H); };
  // Brook's front: purple frilled shirt, the big yellow cravat with a ribbed knot and a blue bow
  T2.brookCravat = (g, S, H) => { if (H.BACK) return; const { torW, T0 } = H; g.save();
    g.beginPath(); g.moveTo(-torW * .3, T0 + 10); g.lineTo(torW * .3, T0 + 10); g.lineTo(torW * .36, T0 + 260); g.lineTo(-torW * .36, T0 + 260); g.closePath(); H.ink(g, '#6a3ab0', 6);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(0, T0 + 90 + k * 46, torW * .3, 20, 0, 0, Math.PI); g.strokeStyle = '#4a2288'; g.lineWidth = 6; g.stroke(); }
    g.beginPath(); g.moveTo(-torW * .42, T0 + 4); g.quadraticCurveTo(0, T0 + 70, torW * .42, T0 + 4); g.lineTo(torW * .28, T0 + 120); g.quadraticCurveTo(0, T0 + 190, -torW * .28, T0 + 120); g.closePath(); H.ink(g, '#f0b43a', 6);
    g.strokeStyle = '#c8862a'; g.lineWidth = 5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * torW * .08, T0 + 40); g.lineTo(k * torW * .11, T0 + 140); g.stroke(); }
    g.beginPath(); g.ellipse(0, T0 + 28, 30, 20, 0, 0, 7); H.ink(g, '#3a5ad8', 5); g.restore(); };
  const BONE = '#f2ede0', NAVY = '#1c2638';
  const BROOKBASE = { build: .66, vshape: .3, armS: .62, foreS: .8, headS: .92, legH: 720, thighW: 22, shinW: 15, hair: { col: '#141018', style: 'afro' },
    layers: [{ type: 'shirt', col: '#6a3ab0', sleeve: 'long' }, { type: 'coat', col: NAVY, open: .34, len: .62, sleeve: 'long', cuffCol: '#7a4ac8', buttons: true, buttonCol: '#c8a040' }],
    torso2d: 'brookCravat', bottom: { col: NAVY }, legLow: NAVY, shoes: '#141018' };
  PAPER.brook = Object.assign({}, BROOKBASE, { skin: BONE, hands: BONE, hat2d: 'brookSkull', face: { iris: '#141018', noBlush: true } });
  PAPER.brookAlive = Object.assign({}, BROOKBASE, { skin: '#d8ac84', hands: '#d8ac84', hat2d: 'brookHat', face: { iris: '#1a1410', noBlush: true, brow: '#141018', nose: 'long' } });
  // ================= Captain Yorki and the Rumbar Pirates =================
  H2.yorkiCrown = (g, S, hx, hy, R, H) => { const n = H.side ? 6 : 11, base = hy - R * .78;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * (H.side ? 1.6 : 2.4), L = R * (1.15 + (i % 2) * .15), x0 = hx + Math.cos(a) * R * .35, y0 = base + Math.sin(a) * R * .2, x1 = hx + Math.cos(a) * L, y1 = base + Math.sin(a) * L * .9;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + Math.sin(a) * 20, (y0 + y1) / 2, x1, y1); g.quadraticCurveTo((x0 + x1) / 2 - Math.sin(a) * 30, (y0 + y1) / 2 + 26, x0 + 18, y0 + 8); g.closePath(); H.ink(g, '#f2e08a', 5); }
    g.beginPath(); g.ellipse(hx, base, R * .5, R * .2, 0, 0, 7); H.ink(g, '#e8708a', 6); };
  const MAN = (skin, hair, top, bottom, x) => Object.assign({ skin, build: 1.1, legH: 500, hair, face: { iris: '#1a1410', noBlush: true, brow: hair.col },
    layers: [{ type: 'shirt', col: top, sleeve: 'short' }], bottom: { col: bottom }, shoes: '#2a1e16' }, x || {});
  PAPER.yorki = MAN('#e2b088', { col: '#16121a', style: 'spiky' }, '#a8487a', '#e6e0cc', { build: 1.3, vshape: .9, muscles: true, armS: 1.15, legH: 540, hat2d: 'yorkiCrown',
    layers: [{ type: 'shirt', col: '#a8487a', sleeve: 'none' }], face: { iris: '#1a1410', noBlush: true, brow: '#16121a', goatee: '#16121a' } });
  PAPER.rumbar1 = MAN('#e8bc94', { col: '#e8c860', style: 'wild' }, '#e8e0d0', '#f2eee6', { layers: [{ type: 'bare', col: '#e8bc94', sleeve: 'none' }, { type: 'coat', col: '#1e5a44', open: .42, len: .75, sleeve: 'long', cuffCol: '#e8b83a', buttons: false }],
    sash: '#e0583a', sashTail: true, hat: 'cowboyHat' });
  PAPER.rumbar2 = MAN('#d8a880', { col: '#8a8478', style: 'long' }, '#9a98b8', '#6a8ab0', { face: { iris: '#1a1410', noBlush: true, brow: '#5a5448', nose: 'long' } });
  PAPER.rumbar3 = MAN('#e0b088', { col: '#16121a', style: 'curly' }, '#8a6a3a', '#5a4a6a', { build: 1.6, legH: 420, face: { iris: '#1a1410', noBlush: true, brow: '#16121a', beard: '#2a2220' } });
  PAPER.rumbar4 = MAN('#e8c09a', { col: '#f0d050', style: 'spiky', jag: 14 }, '#f0f0e8', '#6a4a2a', { layers: [{ type: 'shirt', col: '#e8862a', sleeve: 'short' }, { type: 'jacket', col: '#7a3a2a', open: .4 }] });
  // ================= Crocus, the lighthouse keeper =================
  H2.crocusFlower = (g, S, hx, hy, R, H) => { const n = H.side ? 7 : 12, cy = hy - R * .62;
    for (let i = 0; i < n; i++) { const a = Math.PI + (i + .5) / n * Math.PI, x = hx + Math.cos(a) * R * 1.0, y = cy + Math.sin(a) * R * .55;
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.beginPath(); g.ellipse(0, -R * .2, R * .17, R * .32, 0, 0, 7); H.ink(g, '#f2d84a', 5);
      g.fillStyle = '#5a2a6a'; [[-.06, -.3], [.06, -.18], [0, -.42]].forEach(([dx, dy]) => { g.beginPath(); g.arc(dx * R, dy * R, R * .035, 0, 7); g.fill(); }); g.restore(); }
    for (let i = 0; i < 7; i++) { const x = hx + (i - 3) * R * .16; g.beginPath(); g.moveTo(x, cy + R * .05); g.lineTo(x + (i - 3) * 6, cy - R * .48 - (i % 2) * R * .1); g.lineWidth = 12; g.strokeStyle = '#6a3a9a'; g.lineCap = 'round'; g.stroke(); }
    // small round glasses
    if (!H.side) [-1, 1].forEach(sd => { H.circ(g, hx + sd * R * .33, hy + R * .02, R * .17); g.lineWidth = 5; g.strokeStyle = '#2a2024'; g.stroke(); g.fillStyle = 'rgba(230,240,250,.35)'; g.fill(); }); };
  T2.crocusBand = (g, S, H) => { if (H.BACK || !H.coat) return; const { torW, T0, hip } = H, y = T0 + (hip - T0) * .55; g.save();
    g.beginPath(); g.rect(-torW * .3, T0 + 20, torW * .6, y - T0 - 20); H.ink(g, '#3a8a4a', 5); g.strokeStyle = '#8ad06a'; g.lineWidth = 4; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-torW * .26 + k * torW * .1, T0 + 40); g.lineTo(-torW * .26 + k * torW * .1, y - 10); g.stroke(); }
    g.beginPath(); g.rect(-torW * .34, y, torW * .68, 70); H.ink(g, '#e8c040', 5); [-.18, 0, .18].forEach(dx => { H.circ(g, dx * torW, y + 35, 18); H.ink(g, '#3a8a4a', 4); }); g.restore(); };
  PAPER.crocus = { skin: '#d49a72', build: 1.15, vshape: .5, armS: 1.1, headS: 1.0, legH: 430, hair: { col: '#f2f2ee', style: 'none' }, hat2d: 'crocusFlower',
    face: { iris: '#1a1410', noBlush: true, brow: '#f2f2ee', beard: '#f2f2ee', nose: 'long' }, torso2d: 'crocusBand',
    layers: [{ type: 'bare', col: '#d49a72', sleeve: 'none' }, { type: 'coat', col: '#c8486a', open: .4, len: .42, sleeve: 'short', cuffCol: '#c8486a', buttons: false }],
    bottom: { col: '#c8dce4' }, legLow: '#d49a72', cuffs: '#e8f0f4', cuffAt: .5, shoes: '#6a4a3a', sandals: '#6a4a3a' };
  // ================= Luffy, pre-timeskip (red vest, blue shorts) =================
  PAPER['luffy@rm'] = { build: .72, thighW: 60, shinW: 17, armS: .86, skin: '#f4d6b8', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, hatCord: '#e8dcc0',
    layers: [{ type: 'bare', col: '#f4d6b8', sleeve: 'none' }, { type: 'coat', col: '#d8302a', open: .34, len: .9, sleeve: 'none', buttons: true, buttonCol: '#e8c050' }],
    bottom: { col: '#2e5ab8' }, legLow: '#f4d6b8', cuffs: '#f2eee6', cuffAt: .55, shoes: '#c89a58', sandals: '#6a4a2a', hat: 'strawHat', hatBack: true };

  // ================= LABOON =================
  // Facing left by default (o.flip faces right). o.baby: the round cartoon baby. o.scars (0..1) cracks on the forehead,
  // o.jolly (0..1) Luffy's painted Jolly Roger wiping on from left to right, o.mouth (0..1) opens the jaw, o.squash (0..1)
  // squashes the head on impact, o.cry (0..1) tears, o.spout (0..1) a blowhole spout, o.foam the splash at the waterline.
  const BODY = '#1c3654', DEEP = '#0e1e30', GLOSS = 'rgba(210,230,250,.85)';
  window.laboon = (g, o) => { const t = o.t || 0, baby = !!o.baby, L = (o.len || 1) * 1240, x = o.x, y0 = o.y - 30 + Math.sin(t * 1.3 + (o.ph || 0)) * 10;
    const Hh = L * (baby ? .52 : .44), x0 = x - L / 2, sq = o.squash || 0, mo = o.mouth || 0;
    g.save(); if (o.flip) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
    g.translate(x0, y0); g.scale(1 - sq * .14, 1 + sq * .06); g.translate(-x0, -y0);
    const X = u => x0 + u * L, Y = v => y0 - v * Hh, col = baby ? '#2a5a8c' : BODY;
    // tail flukes
    g.save(); g.translate(X(.9), Y(.28)); g.rotate(Math.sin(t * 2.2) * .12 - .25); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .06, -Hh * .1, L * .1, -Hh * .38, L * .12, -Hh * .5); g.quadraticCurveTo(L * .08, -Hh * .2, L * .04, -Hh * .06);
    g.bezierCurveTo(L * .1, -Hh * .02, L * .14, Hh * .12, L * .15, Hh * .3); g.quadraticCurveTo(L * .07, Hh * .1, 0, Hh * .1); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 9; g.strokeStyle = K; g.stroke(); g.restore();
    // the lower jaw swings down when the mouth opens
    const jaw = () => { g.beginPath(); g.moveTo(X(.03), Y(.3)); g.quadraticCurveTo(X(.22), Y(.26 - mo * .2), X(.46), Y(.2)); g.lineTo(X(.5), Y(.1)); g.quadraticCurveTo(X(.25), Y(-.06 - mo * .35), X(.05), Y(.12 - mo * .3)); g.closePath(); };
    if (mo > .02) { jaw(); g.fillStyle = '#7a1e2e'; g.fill(); g.beginPath(); g.ellipse(X(.24), Y(.14 - mo * .2), L * .12, Hh * .05 * (1 + mo), 0, 0, 7); g.fillStyle = '#e86a7a'; g.fill(); }
    // body
    const body = () => { g.beginPath(); g.moveTo(X(0), Y(.42)); g.bezierCurveTo(X(-.01), Y(baby ? 1.12 : 1.02), X(.36), Y(baby ? 1.18 : 1.1), X(.56), Y(.8)); g.bezierCurveTo(X(.7), Y(.6), X(.82), Y(.36), X(.92), Y(.3));
      g.lineTo(X(.92), Y(.14)); g.bezierCurveTo(X(.75), Y(.02), X(.55), Y(-.02), X(.48), Y(.04)); g.quadraticCurveTo(X(.25), Y(mo > .02 ? .26 : .02), X(.03), Y(.22)); g.quadraticCurveTo(X(-.01), Y(.3), X(0), Y(.42)); g.closePath(); };
    body(); g.fillStyle = col; g.fill(); g.save(); body(); g.clip();
    // shading underneath, a paler belly line
    const gr = g.createLinearGradient(0, Y(1.1), 0, Y(0)); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(X(-.1), Y(1.2), L * 1.2, Hh * 1.4);
    g.fillStyle = baby ? 'rgba(170,210,240,.5)' : 'rgba(120,160,200,.25)'; g.beginPath(); g.ellipse(X(.3), Y(.08), L * .3, Hh * .1, -.05, 0, 7); g.fill();
    // white gloss streaks across the top (the anime's wet look)
    g.strokeStyle = GLOSS; g.lineCap = 'round'; [[.08, .78, .2, .96, 10], [.26, .98, .4, .97, 12], [.46, .86, .58, .72, 9], [.62, .62, .74, .48, 8], [.12, .62, .16, .7, 7]].forEach(([u0, v0, u1, v1, w]) => {
      g.lineWidth = w * (baby ? 1.6 : 1.2); g.beginPath(); g.moveTo(X(u0), Y(v0)); g.quadraticCurveTo(X((u0 + u1) / 2), Y(Math.max(v0, v1) + .06), X(u1), Y(v1)); g.stroke(); });
    if (baby) { g.fillStyle = 'rgba(200,230,250,.75)'; g.beginPath(); g.ellipse(X(.06), Y(.62), L * .035, Hh * .12, .2, 0, 7); g.fill(); }
    // scars: cracked lines across the forehead
    const sc = o.scars || 0; if (sc > 0) { const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(7); g.lineCap = 'round';
      for (let k = 0; k < 14; k++) { let u = .03 + r() * .34, v = .5 + r() * .48; const pts = [[u, v]]; for (let j = 0; j < 4; j++) { u += (r() - .3) * .05; v += (r() - .5) * .12; pts.push([u, v]); }
        g.globalAlpha = sc; g.strokeStyle = 'rgba(190,210,230,.8)'; g.lineWidth = 12; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(X(a) + 3, Y(b) + 3) : g.moveTo(X(a) + 3, Y(b) + 3)); g.stroke();
        g.strokeStyle = DEEP; g.lineWidth = 7; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))); g.stroke(); } g.globalAlpha = 1; }
    // Luffy's Jolly Roger, painted on, wiping in from the left
    const jr = o.jolly || 0; if (jr > 0) { g.save(); g.beginPath(); g.rect(X(-.05), Y(1.3), L * (.06 + .46 * jr), Hh * 1.4); g.clip(); const cx = X(.24), cy = Y(.72), r2 = Hh * .2;
      g.strokeStyle = '#f6f2ea'; g.lineWidth = r2 * .3; g.lineCap = 'round'; [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([a, b]) => { g.beginPath(); g.moveTo(cx, cy + r2 * .3); g.lineTo(cx + a * r2 * 1.9, cy + r2 * .3 + b * r2 * 1.3); g.stroke(); g.beginPath(); g.arc(cx + a * r2 * 1.95, cy + r2 * .3 + b * r2 * 1.33, r2 * .2, 0, 7); g.fillStyle = '#f6f2ea'; g.fill(); });
      g.beginPath(); g.ellipse(cx, cy, r2 * 1.05, r2, 0, 0, 7); g.fillStyle = '#f6f2ea'; g.fill(); g.beginPath(); g.roundRect(cx - r2 * .6, cy + r2 * .6, r2 * 1.2, r2 * .55, r2 * .15); g.fill();
      g.fillStyle = K; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(cx + sd * r2 * .42, cy - r2 * .02, r2 * .3, r2 * .36, sd * .2, 0, 7); g.fill(); }); g.beginPath(); g.arc(cx, cy + r2 * .38, r2 * .08, 0, 7); g.fill();
      g.strokeStyle = K; g.lineWidth = 5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * r2 * .22, cy + r2 * .62); g.lineTo(cx + k * r2 * .22, cy + r2 * 1.12); g.stroke(); }
      // the straw hat on top
      g.beginPath(); g.ellipse(cx, cy - r2 * .72, r2 * 1.3, r2 * .26, -.08, 0, 7); g.fillStyle = '#f0c844'; g.fill(); g.beginPath(); g.ellipse(cx, cy - r2 * .95, r2 * .75, r2 * .42, -.08, Math.PI, 0); g.fill();
      g.beginPath(); g.ellipse(cx, cy - r2 * .8, r2 * .74, r2 * .1, -.08, 0, 7); g.fillStyle = '#d42a2a'; g.fill();
      // paint drips
      g.strokeStyle = '#f6f2ea'; g.lineWidth = 7; [[-.8, .9, .5], [.6, 1.0, .35], [1.6, .4, .3]].forEach(([dx, dy, l]) => { g.beginPath(); g.moveTo(cx + dx * r2, cy + dy * r2); g.lineTo(cx + dx * r2, cy + (dy + l) * r2); g.stroke(); }); g.restore(); }
    g.restore();
    body(); g.lineWidth = 10; g.strokeStyle = K; g.stroke();
    // mouth line and teeth
    if (mo > .02) { jaw(); g.lineWidth = 9; g.strokeStyle = K; g.stroke(); g.fillStyle = col; }
    if (!baby) { g.fillStyle = '#f6f4ee'; g.strokeStyle = K; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const u = .05 + k * .03, yy = Y(.25 - u * .1); g.beginPath(); g.moveTo(X(u), yy); g.lineTo(X(u + .012), yy + Hh * (.06 + mo * .04)); g.lineTo(X(u + .024), yy); g.closePath(); g.fill(); g.stroke();
        if (mo > .1) { const yb = Y(.12 - mo * .3 + u * .3); g.beginPath(); g.moveTo(X(u), yb); g.lineTo(X(u + .012), yb - Hh * .07); g.lineTo(X(u + .024), yb); g.closePath(); g.fill(); g.stroke(); } } }
    else if (mo <= .02) { g.beginPath(); g.moveTo(X(.03), Y(.26)); g.quadraticCurveTo(X(.2), Y(.12), X(.3), Y(.22)); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); }
    // the eye: small with a white ring (adult), big and shiny (baby)
    const ex = X(baby ? .3 : .36), ey = Y(baby ? .56 : .5), er = Hh * (baby ? .11 : .07);
    g.beginPath(); g.arc(ex, ey, er * 1.35, 0, 7); g.fillStyle = '#f2f6fa'; g.fill(); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fillStyle = K; g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - er * .35, ey - er * .35, er * .3, 0, 7); g.fill();
    if (o.cry) { g.globalAlpha = o.cry; g.fillStyle = 'rgba(140,210,255,.95)'; for (let k = 0; k < 3; k++) { const q = (t * .9 + k / 3) % 1; g.beginPath(); g.ellipse(ex - er * .2, ey + er * 1.4 + q * Hh * .45, er * .28, er * .5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
    // blowhole spout
    const sp = o.spout || 0; if (sp > 0) { const bx = X(.42), by = Y(.96), H2 = Hh * 1.25 * sp, wob = Math.sin(t * 9) * 4, top = by - H2;
      const OUT = '#2f7fc4', MID = '#8fd2ff', HI = '#e6f7ff'; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      // the falling fountain arcs (drawn first so the column sits on top): dark outline pass, then light water pass
      const arcs = [-1, -.62, -.28, .28, .62, 1].map(a => [a, H2 * (.38 + Math.abs(a) * .3)]);
      [[OUT, 30], [MID, 20], [HI, 6]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w * Math.max(.5, sp);
        arcs.forEach(([a, r]) => { g.beginPath(); g.moveTo(bx + a * 8, top + 6); g.quadraticCurveTo(bx + a * r * .75, top - H2 * .2, bx + a * r, top + H2 * .42 + wob); g.stroke(); }); });
      // the column: a tapering jet that widens towards the top
      const col2 = () => { g.beginPath(); g.moveTo(bx - 16, by + 8); g.quadraticCurveTo(bx - 10 + wob, by - H2 * .5, bx - 34, top); g.quadraticCurveTo(bx, top - 26, bx + 34, top);
        g.quadraticCurveTo(bx + 10 - wob, by - H2 * .5, bx + 16, by + 8); g.closePath(); };
      col2(); g.fillStyle = MID; g.fill(); g.lineWidth = 6; g.strokeStyle = OUT; g.stroke();
      g.strokeStyle = HI; g.lineWidth = 7; g.beginPath(); g.moveTo(bx - 4, by - 10); g.quadraticCurveTo(bx - 6 + wob, by - H2 * .5, bx - 16, top + 10); g.stroke();
      // droplets falling off the arc ends
      for (let k = 0; k < 14; k++) { const q = (t * 1.1 + k / 14) % 1, [a, r] = arcs[k % 6], dx = bx + a * r * (1 + q * .25), dy = top + H2 * .42 + q * H2 * .45, rr = (9 + (k % 3) * 4) * Math.max(.5, sp);
        g.beginPath(); g.moveTo(dx, dy - rr * 1.8); g.quadraticCurveTo(dx + rr, dy - rr * .2, dx, dy + rr); g.quadraticCurveTo(dx - rr, dy - rr * .2, dx, dy - rr * 1.8);
        g.fillStyle = MID; g.fill(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke(); }
      g.restore(); }
    g.restore();
    // splash at the waterline
    if (o.foam !== 0) { const fy = o.y - 30 + (o.foamY || 0); g.fillStyle = 'rgba(255,255,255,.92)'; for (let k = 0; k < 16; k++) { const u = k / 15, px = x - L * .52 + u * L * 1.02, ph = Math.sin(t * 3 + k * 1.7); g.beginPath(); g.ellipse(px, fy + ph * 6, 34 + (k % 3) * 14, 14 + (k % 2) * 6, 0, 0, 7); g.fill(); } }
  };
})();
