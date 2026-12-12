// OP05 Beasts Pirates cast (fan-made stand-ins in the paper-doll style), built from the user's references in refs/op05:
// Kaido, the three All-Stars (King, Queen, Jack), the Tobi Roppo (Who's-Who, Black Maria, Sasaki, Ulti, Page One, X Drake),
// the Headliner Holdem, and the troops: Gifters, Pleasures, Waiters, and a Numbers giant.
// Custom pieces use the rig's hooks: HAT2D (on the head), TORSO2D (on the torso, before and after the coat) and BACK2D (behind the body).
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, B2 = window.BACK2D = window.BACK2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const shd = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  // a curved horn as a filled tapering band along a quadratic curve (base a, control c, tip b), base half-width w
  const horn = (g, H, a, c, b, w, col, rings) => { const L = [], Rr = [], n = 14;
    for (let i = 0; i <= n; i++) { const u = i / n, x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1];
      const dx = 2 * (1 - u) * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), dy = 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1, ww = w * (1 - u * .94);
      L.push([x - dy / l * ww, y + dx / l * ww]); Rr.push([x + dy / l * ww, y - dx / l * ww]); }
    g.beginPath(); [...L, ...Rr.reverse()].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); H.ink(g, col, 7);
    if (rings) { g.strokeStyle = 'rgba(120,96,60,.45)'; g.lineWidth = 4; for (let i = 1; i < 5; i++) { const k = i * 2; g.beginPath(); g.moveTo(L[k][0], L[k][1]); g.lineTo(Rr[n - k][0], Rr[n - k][1]); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); L.slice(2, 10).forEach((p, i) => { const q = [(p[0] * 2 + Rr[n - i - 2][0]) / 3, (p[1] * 2 + Rr[n - i - 2][1]) / 3]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke(); };
  const puffs = (g, H, pts, r, col) => { g.strokeStyle = H.K; g.lineWidth = 12; pts.forEach(([x, y], i) => { H.circ(g, x, y, r * (1 + (i % 2) * .15)); g.stroke(); }); g.fillStyle = col; pts.forEach(([x, y], i) => { H.circ(g, x, y, r * (1 + (i % 2) * .15)); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.35)'; pts.forEach(([x, y]) => { H.ell(g, x - r * .25, y - r * .3, r * .4, r * .22); g.fill(); }); };
  const braid = (g, H, x0, y0, x1, y1, w, col) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (w * 1.25)));
    for (let k = 0; k < n; k++) { const u = (k + .5) / n, x = x0 + (x1 - x0) * u + Math.sin(k * 1.7) * 3, y = y0 + (y1 - y0) * u; H.ell(g, x, y, w * (1 - u * .25), w * .75, Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); H.ink(g, col, 5); } };

  // ================= KAIDO =================
  // huge, bare-chested and scarred, long wild black hair and beard, two great ivory horns, two long dragon whiskers to the waist,
  // a purple cloth at the waist under a ring of white cloud-puffs, red striped hakama with white paper streamers, a dragon tattoo on the left arm
  H2.kaidoHorns = (g, S, hx, hy, R, H) => { const sds = H.side ? [-1] : [-1, 1];
    sds.forEach(sd => horn(g, H, [hx + sd * R * .5, hy - R * .72], [hx + sd * R * 1.9, hy - R * 1.2], [hx + sd * R * 1.45, hy - R * 2.7], R * .2, S.hornCol || '#f4ecd8', true)); };
  T2.kaido = (g, S, H) => { const { torW, T0, hip } = H;
    if (!H.coat) { // the cloud ring at the waist and the paper streamers hanging from it
      const y = hip - 10, pts = []; for (let k = 0; k <= 10; k++) pts.push([-torW * 1.04 + k * torW * 2.08 / 10, y + Math.sin(k * 1.3) * 5]); puffs(g, H, pts, 34, '#f6f2ea');
      [-.6, -.15, .35, .8].forEach((f, i) => { const x = f * torW, y0 = y + 26; g.beginPath(); g.moveTo(x - 18, y0); g.lineTo(x + 18, y0); g.lineTo(x + 2, y0 + 70); g.lineTo(x + 22, y0 + 70); g.lineTo(x + 4, y0 + 150); g.lineTo(x - 22, y0 + 150); g.lineTo(x - 4, y0 + 80); g.lineTo(x - 22, y0 + 80); g.closePath(); H.ink(g, '#f6f4ee', 5); });
      // pec and ab lines, an old scar
      g.strokeStyle = 'rgba(110,50,40,.45)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-torW * .6, T0 + 210); g.quadraticCurveTo(0, T0 + 260, torW * .6, T0 + 210); g.stroke(); [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .3, T0 + 320 + k * 90); g.lineTo(torW * .3, T0 + 320 + k * 90); g.stroke(); });
      g.strokeStyle = 'rgba(200,120,110,.8)'; g.lineWidth = 9; g.beginPath(); g.moveTo(-torW * .55, T0 + 120); g.lineTo(torW * .2, T0 + 380); g.stroke(); return; }
    if (H.BACK) return; // the two dragon whiskers from the lip, over everything, down to the belt
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 30, T0 - 40); g.bezierCurveTo(sd * torW * .5, T0 + 120, sd * torW * .2, T0 + 300, sd * torW * .42, hip - 90); g.lineWidth = 30; g.strokeStyle = H.K; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#1a1418'; g.stroke(); }); };
  PAPER.kaido = { skin: '#dcae88', build: 1.5, vshape: 1, muscles: true, armS: 1.4, legS: 1.3, headS: .8, hair: { col: '#16121a', style: 'flare' }, hat2d: 'kaidoHorns',
    face: { iris: '#1a1418', eyes: 'almond', beard: '#16121a', brow: '#16121a', browW: 1.6, noBlush: true, scar: 'eye' }, tattoo: 'rgba(40,70,150,.85)',
    layers: [{ type: 'bare', col: '#dcae88', sleeve: 'none' }, { type: 'coat', col: '#6a3a9a', pat: 'clouds', pat2: '#8a5ab8', open: .8, len: .15, sleeve: 'none', band: '#4a2470', buttons: false }],
    kilt: { col: '#6a3a9a', len: .18, w: 1.14, zig: 30 }, torso2d: 'kaido', wristbands: '#2a2228',
    bottom: { col: '#7a2030', pat: 'stripes', pat2: '#b8384a' }, legLow: '#2a2a3a', shoes: '#1e1a20', hands: '#dcae88', hold: 'kanabo' };

  // ================= KING =================
  // a tall man in black studded leather, a full black mask with a spiked crest, flames burning at the back of his head, two huge black wings, a sword at the hip
  H2.kingMask = (g, S, hx, hy, R, H) => {
    // flames behind (drawn first: the head card sits in front)
    const fl = (x, y, s) => { g.beginPath(); g.moveTo(x - s * .5, y); g.quadraticCurveTo(x - s * .7, y - s * .9, x - s * .1, y - s * 1.6); g.quadraticCurveTo(x, y - s * 1.0, x + s * .25, y - s * 1.3); g.quadraticCurveTo(x + s * .7, y - s * .8, x + s * .5, y); g.closePath(); };
    [[0, 1], [-.55, .7], [.55, .75], [-.25, .85], [.3, .8]].forEach(([dx, k]) => { fl(hx + dx * R, hy - R * .65, R * k); H.ink(g, '#ff8a2a', 5); fl(hx + dx * R, hy - R * .6, R * k * .6); g.fillStyle = '#ffd24a'; g.fill(); });
    // the mask: covers the whole head, a beaked front with a mouth grille, white eye slits, a row of spikes along the crest
    g.beginPath(); g.ellipse(hx, hy, R * 1.06, R * 1.08, 0, 0, 7); H.ink(g, '#1e1c26', 8);
    for (let k = -3; k <= 3; k++) { const x = hx + k * R * .22, y = hy - R * (1.0 - Math.abs(k) * .06); H.P(g, [[x - R * .1, y + R * .08], [x, y - R * .38], [x + R * .1, y + R * .08]], 0); H.ink(g, '#3a3848', 5); }
    g.fillStyle = 'rgba(255,255,255,.12)'; H.ell(g, hx - R * .4, hy - R * .45, R * .25, R * .4, -.4); g.fill();
    [-1, 1].forEach(sd => { H.P(g, [[hx + sd * R * .12, hy - R * .02], [hx + sd * R * .62, hy - R * .16], [hx + sd * R * .58, hy + R * .04], [hx + sd * R * .14, hy + R * .1]], 0); H.ink(g, '#f6f2ea', 4); });
    H.P(g, [[hx - R * .36, hy + R * .3], [hx + R * .36, hy + R * .3], [hx + R * .22, hy + R * .9], [hx - R * .22, hy + R * .9]], .2); H.ink(g, '#2a2834', 6);
    g.strokeStyle = '#6a6878'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { const y = hy + R * (.42 + k * .12); g.beginPath(); g.moveTo(hx - R * .28 + k * 12, y); g.lineTo(hx + R * .28 - k * 12, y); g.stroke(); }
    [-1, 1].forEach(sd => { H.circ(g, hx + sd * R * .82, hy + R * .4, R * .12); H.ink(g, '#8a8898', 4); }); };
  B2.kingWings = (g, S, H) => { if (H.flip) {} const { torW, torTop, legH, t } = H, flap = Math.sin(t * 1.3) * 18;
    [-1, 1].forEach(sd => { const base = [sd * torW * .5, torTop + 120], pts = [base, [sd * torW * 1.6, torTop - 380 - flap], [sd * torW * 2.9, torTop - 260 - flap * 1.4], [sd * torW * 3.2, torTop + 200], [sd * torW * 3.0, -legH * .1 + 60]];
      // trailing feather points along the lower edge
      for (let k = 0; k < 6; k++) { const u = k / 5; pts.push([sd * torW * (2.9 - u * 2.0), -legH * (.1 + u * .2) + 60 + (k % 2) * 90]); }
      pts.push([sd * torW * .7, torTop + 500]); H.P(g, pts, .12); H.ink(g, '#262236', 9);
      g.strokeStyle = '#3e3a52'; g.lineWidth = 7; for (let k = 0; k < 7; k++) { const u = k / 6; g.beginPath(); g.moveTo(sd * torW * (1.2 + u * 1.2), torTop - 200 + u * 120); g.quadraticCurveTo(sd * torW * (1.6 + u * 1.2), torTop + 200, sd * torW * (1.1 + u * 1.7), -legH * (.12 + u * .1) + 40); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 14; g.beginPath(); g.moveTo(sd * torW * 1.4, torTop - 300 - flap); g.quadraticCurveTo(sd * torW * 2.4, torTop - 330 - flap, sd * torW * 2.9, torTop - 200 - flap); g.stroke(); }); };
  PAPER.king = { skin: '#8a5a40', build: .95, legH: 760, thighW: 40, shinW: 32, armS: 1.0, hair: { col: '#f4f2ee', style: 'none' }, hat2d: 'kingMask', back2d: 'kingWings',
    face: { iris: '#f2f2ee', noBlush: true }, layers: [{ type: 'shirt', col: '#1e1c26', collar: false }, { type: 'jacket', col: '#2a2838', pat: 'rivets', pat2: '#8a88a0', open: .05, sleeve: 'long', collar: true, buttons: true, buttonCol: '#d8c890' }],
    belt: '#1a1820', bottom: { col: '#2a2838', pat: 'rivets', pat2: '#7a7890' }, shoes: '#18161e', hands: '#1e1c26', hip: 'sheathed' };

  // ================= QUEEN =================
  // enormous round body, bald with a thick blond braid running over the crown, a long drooping blond moustache, tiny round glasses,
  // black-and-white striped overall with buckled straps over the bare chest, a stitched scar, a cyborg left arm and an orange glove
  H2.queenHair = (g, S, hx, hy, R, H) => {
    braid(g, H, hx, hy - R * .62, hx, hy - R * 1.12, R * .22, '#f2c43a'); if (!H.side) braid(g, H, hx + R * .1, hy - R * 1.1, hx + R * .95, hy - R * .4, R * .2, '#f2c43a');
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(hx + sd * 6, hy + R * .3); g.quadraticCurveTo(hx + sd * R * .45, hy + R * .3, hx + sd * R * .5, hy + R * 1.35); g.lineTo(hx + sd * R * .32, hy + R * 1.3); g.quadraticCurveTo(hx + sd * R * .26, hy + R * .5, hx + sd * 4, hy + R * .42); g.closePath(); H.ink(g, '#f2c43a', 5); });
    [-1, 1].forEach(sd => { H.circ(g, hx + sd * R * .3, hy - R * .02, R * .16); H.ink(g, 'rgba(40,30,40,.85)', 5); }); g.beginPath(); g.moveTo(hx - R * .14, hy - R * .02); g.lineTo(hx + R * .14, hy - R * .02); g.lineWidth = 5; g.strokeStyle = H.K; g.stroke();
    g.strokeStyle = 'rgba(120,60,50,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - R * .5, hy - R * .52); g.lineTo(hx + R * .4, hy - R * .48); g.stroke(); for (let k = 0; k < 5; k++) { const x = hx - R * .42 + k * R * .2; g.beginPath(); g.moveTo(x, hy - R * .58); g.lineTo(x, hy - R * .42); g.stroke(); } };
  T2.queen = (g, S, H) => { const { torW, T0, hip } = H; if (H.coat) return;
    const bib = () => { g.beginPath(); g.moveTo(-torW * .62, T0 + 240); g.lineTo(torW * .62, T0 + 240); g.lineTo(torW * 1.0, hip + 20); g.lineTo(-torW * 1.0, hip + 20); g.closePath(); };
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * torW * .5, T0 + 250); g.lineTo(sd * torW * .62, T0 - 4); g.lineWidth = 46; g.strokeStyle = H.K; g.stroke(); g.lineWidth = 34; g.strokeStyle = '#1e1c20'; g.stroke();
      g.save(); g.translate(sd * torW * .53, T0 + 190); g.beginPath(); g.ellipse(0, -18, 20, 18, 0, 0, 7); g.moveTo(20, 18); g.ellipse(0, 18, 20, 18, 0, 0, 7); g.lineWidth = 9; g.strokeStyle = '#c8c4b8'; g.stroke(); g.restore(); });
    bib(); H.ink(g, '#f2f0ea', 7); g.save(); bib(); g.clip(); g.fillStyle = '#1a181c'; for (let k = -5; k <= 5; k += 2) g.fillRect(k * torW * .2 - torW * .1, T0 + 200, torW * .2, hip - T0 + 100); g.restore(); bib(); g.lineWidth = 7; g.strokeStyle = H.K; g.stroke();
    g.strokeStyle = 'rgba(140,60,50,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-torW * .2, T0 + 30); g.lineTo(-torW * .05, T0 + 200); g.stroke(); for (let k = 0; k < 5; k++) { const y = T0 + 50 + k * 32; g.beginPath(); g.moveTo(-torW * .2 + k * 3 - 14, y); g.lineTo(-torW * .2 + k * 3 + 18, y + 6); g.stroke(); } };
  PAPER.queen = { skin: '#f0c8a6', build: 1.75, belly: 1, armS: 1.35, legS: 1.15, headS: .9, legH: 440, hair: { col: '#f2c43a', style: 'none' }, hat2d: 'queenHair', torso2d: 'queen',
    face: { iris: '#2a1a14', noBlush: true, brow: '#f2c43a' }, tattoo: 'rgba(30,24,30,.85)',
    layers: [{ type: 'bare', col: '#f0c8a6', sleeve: 'none' }], bottom: { col: '#1a181c', pat: 'stripes', pat2: '#f2f0ea' }, shoes: '#3a2418', hands: '#d0662e', wristbands: '#9a9aa6' };

  // ================= JACK =================
  // huge and muscled, a dark shaggy fur cape, two enormous curved mammoth tusks from the sides of the head, a metal mask over the mouth,
  // long blond braids down the chest, a studded belt with a skull buckle, brown trousers
  H2.jackHead = (g, S, hx, hy, R, H) => { const sds = H.side ? [-1] : [-1, 1];
    sds.forEach(sd => horn(g, H, [hx + sd * R * .85, hy - R * .1], [hx + sd * R * 3.4, hy + R * .2], [hx + sd * R * 3.0, hy - R * 2.4], R * .3, '#f6f0e2', false));
    // mouth mask: a riveted metal plate from the nose down with a grille
    g.beginPath(); g.moveTo(hx - R * .8, hy + R * .12); g.quadraticCurveTo(hx, hy + R * .02, hx + R * .8, hy + R * .12); g.lineTo(hx + R * .6, hy + R * .9); g.quadraticCurveTo(hx, hy + R * 1.12, hx - R * .6, hy + R * .9); g.closePath(); H.ink(g, '#8a8e9a', 7);
    g.strokeStyle = '#4a4e5a'; g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + k * R * .2, hy + R * .3); g.lineTo(hx + k * R * .17, hy + R * .85); g.stroke(); }
    [-1, 1].forEach(sd => { H.circ(g, hx + sd * R * .66, hy + R * .22, R * .06); H.ink(g, '#c8ccd6', 3); });
    // blond hair tied up top and two long braids down the chest
    H.ell(g, hx, hy - R * 1.05, R * .4, R * .28); H.ink(g, '#e8c44a', 6);
    if (!H.side) [-1, 1].forEach(sd => braid(g, H, hx + sd * R * .7, hy + R * .3, hx + sd * R * .95, hy + R * 3.6, R * .2, '#e8c44a')); };
  B2.furCape = (g, S, H) => { const { torW, torTop, legH, t, sawPath } = H, col = S.fur || '#4a3428', cw = torW * 1.42, top = torTop - 60, bot = -legH * .3;
    const shape = [[-torW * .7, top], [torW * .7, top], [cw, top + 120], [cw * 1.08 + Math.sin(t) * 10, bot], [cw * .4, bot + 40], [-cw * .4, bot + 40], [-cw * 1.08 - Math.sin(t + 1) * 10, bot], [-cw, top + 120]];
    sawPath(g, shape, 30, 46); H.ink(g, col, 8); g.save(); sawPath(g, shape, 30, 46); g.clip(); g.strokeStyle = shd(col, .7); g.lineWidth = 6;
    for (let k = 0; k < 30; k++) { const x = -cw + k * cw * 2 / 30, y0 = top + 80 + (k % 4) * 70; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 16, y0 + 160, x - 8, y0 + 320); g.stroke(); } g.restore();
    // the fur collar rolls over the shoulders (in front of the cape, behind the head)
    const col2 = []; for (let k = 0; k <= 8; k++) col2.push([-torW * 1.05 + k * torW * 2.1 / 8, top + 40 - Math.sin(k / 8 * Math.PI) * 30]); puffs(g, H, col2, 70, shd(col, 1.15)); };
  T2.jack = (g, S, H) => { const { torW, T0, hip } = H; if (H.coat) return; const y = hip - 50; H.P(g, [[-torW, y], [torW, y], [torW, y + 56], [-torW, y + 56]], 0); H.ink(g, '#1e1e2e', 6);
    for (let k = 0; k < 12; k++) { H.circ(g, -torW * .92 + k * torW * 1.84 / 11, y + 28, 7); H.ink(g, '#d8d4c8', 2); }
    H.circ(g, 0, y + 28, 56); H.ink(g, '#c82a2a', 6); H.circ(g, 0, y + 28, 40); H.ink(g, '#f2eee2', 4); H.circ(g, -12, y + 22, 8); g.fillStyle = H.K; g.fill(); H.circ(g, 12, y + 22, 8); g.fill();
    g.strokeStyle = 'rgba(110,60,30,.45)'; g.lineWidth = 6; [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .32, T0 + 330 + k * 85); g.lineTo(torW * .32, T0 + 330 + k * 85); g.stroke(); }); g.beginPath(); g.moveTo(0, T0 + 280); g.lineTo(0, hip - 70); g.stroke(); };
  PAPER.jack = { skin: '#d8a070', build: 1.45, vshape: 1, muscles: true, armS: 1.45, legS: 1.25, headS: .78, hair: { col: '#e8c44a', style: 'none' }, hat2d: 'jackHead', back2d: 'furCape', fur: '#4a3428', torso2d: 'jack',
    face: { iris: '#1a1418', eyes: 'almond', brow: '#e8c44a', browW: 1.5, noBlush: true },
    layers: [{ type: 'bare', col: '#d8a070', sleeve: 'none' }], bottom: { col: '#a8724a' }, legLow: '#a8724a', shoes: '#1e1a18', hands: '#d8a070' };

  // ================= HOLDEM (a Headliner) =================
  // stocky and bare-chested with purple swirl tattoos on the arms, long wavy brown hair, a tall navy top hat with an emblem,
  // a lion's face on his belly (his Gifter part), a lion tail, puffy navy trousers and brown boots
  H2.holdemHat = (g, S, hx, hy, R, H) => { const hc = '#2a2a4a'; H.ell(g, hx, hy - R * .7, R * 1.1, R * .22); H.ink(g, hc, 6);
    H.P(g, [[hx - R * .62, hy - R * .7], [hx - R * .68, hy - R * 2.3], [hx + R * .68, hy - R * 2.3], [hx + R * .62, hy - R * .7]], 0); H.ink(g, hc, 7); H.ell(g, hx, hy - R * 2.3, R * .68, R * .14); H.ink(g, shd(hc, 1.3), 6);
    H.circ(g, hx, hy - R * 1.35, R * .3); H.ink(g, '#d8c070', 5); H.circ(g, hx, hy - R * 1.35, R * .14); H.ink(g, hc, 4); };
  T2.lionBelly = (g, S, H) => { const { torW, hip } = H; if (H.coat || H.BACK) return; const cx = torW * .05, cy = hip - 150, r = torW * .72;
    const mane = (rr, n) => { const pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rr * (1 + (k % 2) * .12), cy + Math.sin(a) * rr * (1 + (k % 2) * .12)]); } return pts; };
    H.sawPath(g, mane(r * 1.08, 22), 26, 34); H.ink(g, '#a8401e', 8); H.sawPath(g, mane(r * .92, 18), 20, 30); H.ink(g, '#d8642a', 5);
    g.strokeStyle = 'rgba(90,30,10,.5)'; g.lineWidth = 5; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); g.quadraticCurveTo(cx + Math.cos(a + .15) * r * .95, cy + Math.sin(a + .15) * r * .95, cx + Math.cos(a + .05) * r * 1.08, cy + Math.sin(a + .05) * r * 1.08); g.stroke(); }
    H.circ(g, cx, cy, r * .74); H.ink(g, '#f2d46a', 7); [-1, 1].forEach(sd => { H.circ(g, cx + sd * r * .55, cy - r * .62, r * .16); H.ink(g, '#e8b84a', 5); }); [-1, 1].forEach(sd => { H.ell(g, cx + sd * r * .3, cy - r * .18, r * .13, r * .09, sd * .3); H.ink(g, '#fff6d8', 4); H.circ(g, cx + sd * r * .3, cy - r * .17, r * .05); g.fillStyle = H.K; g.fill();
      g.beginPath(); g.moveTo(cx + sd * r * .12, cy - r * .36); g.lineTo(cx + sd * r * .46, cy - r * .32); g.lineWidth = 8; g.strokeStyle = H.K; g.stroke(); });
    H.P(g, [[cx - r * .12, cy + r * .02], [cx + r * .12, cy + r * .02], [cx, cy + r * .14]], 0); H.ink(g, '#3a2418', 4);
    g.beginPath(); g.moveTo(cx - r * .36, cy + r * .28); g.quadraticCurveTo(cx, cy + r * .2, cx + r * .36, cy + r * .28); g.quadraticCurveTo(cx, cy + r * .6, cx - r * .36, cy + r * .28); g.closePath(); H.ink(g, '#8a1a1a', 5);
    for (let k = -2; k <= 2; k++) { H.P(g, [[cx + k * r * .12 - 10, cy + r * .26], [cx + k * r * .12 + 10, cy + r * .26], [cx + k * r * .12, cy + r * .38]], 0); H.ink(g, '#ffffff', 2); } };
  B2.lionTail = (g, S, H) => { const { torW, legH, t } = H, x0 = torW * .6, y0 = -legH * .95; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(torW * 1.6, -legH * .7, torW * .6, -legH * .2, torW * 1.4 + Math.sin(t * 2) * 20, -60);
    g.lineWidth = 46; g.strokeStyle = H.K; g.stroke(); g.lineWidth = 30; g.strokeStyle = '#f2d46a'; g.stroke(); H.ell(g, torW * 1.4 + Math.sin(t * 2) * 20, -50, 60, 80, .3); H.ink(g, '#c8582a', 6); };
  PAPER.holdem = { skin: '#eab892', build: 1.45, belly: .5, armS: 1.3, legS: 1.1, headS: .9, hair: { col: '#5a3a22', style: 'long', len: 1.5 }, hat2d: 'holdemHat', torso2d: 'lionBelly', back2d: 'lionTail',
    face: { iris: '#1a1418', brow: '#3a2418', browW: 1.5, noBlush: true, goatee: '#3a2418' }, tattoo: 'rgba(110,60,140,.85)',
    layers: [{ type: 'bare', col: '#eab892', sleeve: 'none' }], belt: '#5a3a22', bottom: { col: '#2a2448' }, balloon: true, legLow: '#8a4a2a', shoes: '#7a3e20', hands: '#7a3e20' };

  // ================= TOBI ROPPO =================
  // Black Maria: very tall, long blonde hair with red spider-horn ornaments, a black kimono with gold stars, a long pipe
  H2.mariaHorns = (g, S, hx, hy, R, H) => { (H.side ? [-1] : [-1, 1]).forEach(sd => horn(g, H, [hx + sd * R * .45, hy - R * .8], [hx + sd * R * 1.5, hy - R * 1.3], [hx + sd * R * 1.1, hy - R * 2.1], R * .16, '#c82a2a', false));
    [-.4, .1, .5].forEach((dx, i) => { H.circ(g, hx + dx * R, hy - R * .95, R * .1); H.ink(g, ['#f2c43a', '#e85a8a', '#f2f2ee'][i], 4); }); };
  PAPER.maria = { skin: '#f6dcc8', build: 1.05, legH: 700, hair: { col: '#f2d26a', style: 'long', len: 2.4, fringe: .3 }, hat2d: 'mariaHorns',
    face: { iris: '#6a2a1a', lashes: true, lips: '#c8283a', noBlush: false },
    layers: [{ type: 'shirt', col: '#1a1418', collar: false }, { type: 'coat', col: '#1e1a22', pat: 'flowers', pat2: '#e8b84a', open: .3, len: .95, sleeve: 'long', band: '#c8283a', buttons: false }], sash: '#c8283a',
    bottom: { col: '#1e1a22' }, shoes: '#c8283a' };
  // Sasaki: a red horned (triceratops) helmet, black hair, a red-and-black armoured coat
  H2.sasakiHelm = (g, S, hx, hy, R, H) => { g.beginPath(); g.ellipse(hx, hy - R * .35, R * 1.12, R * .95, 0, Math.PI, 0); g.closePath(); H.ink(g, '#c82a2a', 7);
    H.P(g, [[hx - R * 1.4, hy - R * .5], [hx - R * .9, hy - R * 1.9], [hx, hy - R * 2.2], [hx + R * .9, hy - R * 1.9], [hx + R * 1.4, hy - R * .5]], .3); H.ink(g, '#a81e22', 7);
    [-1, 1].forEach(sd => horn(g, H, [hx + sd * R * .45, hy - R * 1.0], [hx + sd * R * .7, hy - R * 1.9], [hx + sd * R * .4, hy - R * 2.6], R * .14, '#f4ecd8', false));
    horn(g, H, [hx, hy - R * .7], [hx + R * .1, hy - R * 1.0], [hx, hy - R * 1.4], R * .12, '#f4ecd8', false); };
  PAPER.sasaki = { skin: '#e8c4a0', build: 1.15, hair: { col: '#16121a', style: 'spiky' }, hat2d: 'sasakiHelm', face: { iris: '#1a1418', noBlush: true, brow: '#16121a' },
    layers: [{ type: 'shirt', col: '#1e1a22', collar: false }, { type: 'coat', col: '#b8242c', pat: 'scales', pat2: '#8a1a1e', open: .3, len: .45, sleeve: 'long', band: '#1e1a22', buttons: false }], belt: '#1e1a22', bottom: { col: '#1e1a22' }, shoes: '#1a1418' };
  // Who's-Who: messy black hair, a scar, black leather jacket and trousers, a sabre-tooth's grin
  PAPER.whoswho = { skin: '#e8c4a0', build: 1.15, vshape: .6, hair: { col: '#1a1620', style: 'wild', fringe: .4 }, face: { iris: '#c8a838', eyes: 'almond', noBlush: true, scar: 'eye', brow: '#1a1620' },
    layers: [{ type: 'shirt', col: '#2a2630', collar: false }, { type: 'jacket', col: '#1a1820', open: .3, sleeve: 'long', collar: true, buttons: false }], belt: '#4a3a2a', bottom: { col: '#1a1820' }, shoes: '#0e0c10', earrings: '#e8c050' };
  // Ulti: small, long blue hair, a white horned (pachycephalosaur) helmet, a pale blue dress
  H2.ultiHelm = (g, S, hx, hy, R, H) => { g.beginPath(); g.ellipse(hx, hy - R * .45, R * 1.02, R * .8, 0, Math.PI, 0); g.closePath(); H.ink(g, '#f2f0ea', 7);
    (H.side ? [-1] : [-1, 1]).forEach(sd => horn(g, H, [hx + sd * R * .7, hy - R * .9], [hx + sd * R * 1.35, hy - R * 1.6], [hx + sd * R * .85, hy - R * 1.95], R * .13, '#f4ecd8', false)); };
  PAPER.ulti = { skin: '#f6dcc8', build: .85, legH: 520, hair: { col: '#4a8ae8', style: 'long', len: 2.0, fringe: .5 }, hat2d: 'ultiHelm', face: { iris: '#2a3a8a', lashes: true, blush: true },
    layers: [{ type: 'shirt', col: '#f2f6fa', collar: false }, { type: 'coat', col: '#a8d0f0', open: .4, len: .6, sleeve: 'long', band: '#f2f6fa', buttons: false }], bottom: { col: '#f2f6fa' }, shoes: '#3a5a9a' };
  // Page One: Ulti's brother, a white spiked cap, round shades, a green jacket
  H2.pageCap = (g, S, hx, hy, R, H) => { g.beginPath(); g.ellipse(hx, hy - R * .42, R * 1.04, R * .9, 0, Math.PI, 0); g.closePath(); H.ink(g, '#f2f0ea', 7);
    g.beginPath(); g.rect(hx - R * 1.06, hy - R * .55, R * 2.12, R * .2); H.ink(g, '#d8d6cc', 5); for (let k = -2; k <= 2; k++) { H.P(g, [[hx + k * R * .32 - R * .1, hy - R * 1.12 + Math.abs(k) * R * .14], [hx + k * R * .38, hy - R * 1.55 + Math.abs(k) * R * .2], [hx + k * R * .32 + R * .1, hy - R * 1.12 + Math.abs(k) * R * .14]], 0); H.ink(g, '#d8d6cc', 4); } };
  PAPER.pageone = { skin: '#f0d0b0', build: 1.0, hair: { col: '#f2d26a', style: 'short' }, hat2d: 'pageCap', face: { iris: '#2a1a14', shades: '#2a2a34', noBlush: true },
    layers: [{ type: 'shirt', col: '#f2f2ee', collar: false }, { type: 'jacket', col: '#3a8a4a', open: .3, sleeve: 'long', collar: true, buttons: false }], belt: '#2a2230', bottom: { col: '#2a5a3a' }, shoes: '#1a1418' };
  // X Drake (secretly a Marine spy): red-brown hair under a white captain's hat, an X scar on his chin, an orange coat
  H2.drakeHat = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.0, hy - R * .5); g.quadraticCurveTo(hx - R * 1.15, hy - R * 1.45, hx, hy - R * 1.45); g.quadraticCurveTo(hx + R * 1.15, hy - R * 1.45, hx + R * 1.0, hy - R * .5); g.closePath(); H.ink(g, '#f2f0ea', 7);
    g.beginPath(); g.rect(hx - R * 1.0, hy - R * .68, R * 2.0, R * .2); H.ink(g, '#2a2a34', 5); H.P(g, [[hx - R * 1.05, hy - R * .5], [hx + R * 1.05, hy - R * .5], [hx + R * .8, hy - R * .3], [hx - R * .8, hy - R * .3]], .3); H.ink(g, '#2a2a34', 5);
    if (!H.side) { g.strokeStyle = 'rgba(150,60,50,.85)'; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - R * .18, hy + R * .72); g.lineTo(hx + R * .18, hy + R * .98); g.moveTo(hx + R * .18, hy + R * .72); g.lineTo(hx - R * .18, hy + R * .98); g.stroke(); } };
  PAPER.drake = { skin: '#e8c4a0', build: 1.1, hair: { col: '#a83a2a', style: 'short' }, hat2d: 'drakeHat', face: { iris: '#2a1a14', noBlush: true, brow: '#a83a2a' },
    layers: [{ type: 'shirt', col: '#2a2630', collar: false }, { type: 'coat', col: '#e0782a', open: .35, len: .5, sleeve: 'long', band: '#b85a1a', buttons: false }], belt: '#2a2230', bottom: { col: '#2a2630' }, shoes: '#1a1418' };

  // ================= THE TROOPS =================
  // Pleasures: fur over the shoulders, bare chest, beard, stuck laughing (the shots give them the "laugh" face)
  T2.furCollar = (g, S, H) => { const { torW, T0 } = H; if (!H.coat) return; const pts = []; for (let k = 0; k <= 7; k++) pts.push([-torW * 1.0 + k * torW * 2 / 7, T0 + 20 + Math.sin(k / 7 * Math.PI) * 26]); puffs(g, H, pts, 52, S.fur || '#6a4a34'); };
  const grunt = (skin, hair, fur, pants, o = {}) => Object.assign({ skin, build: 1.15, vshape: .5, muscles: true, armS: 1.1, hair: { col: hair, style: o.hs || 'wild' }, face: { iris: '#1a1418', beard: o.beard === false ? undefined : hair, noBlush: true, brow: hair },
    layers: [{ type: 'bare', col: skin, sleeve: 'none' }], torso2d: 'furCollar', fur, belt: '#3a2a1e', bottom: { col: pants }, legLow: pants, shoes: '#2a1e16', hands: skin }, o.x || {});
  PAPER.pleasure0 = grunt('#e0b088', '#2a1e18', '#7a5a3a', '#4a3a5a');
  PAPER.pleasure1 = grunt('#c8946a', '#16121a', '#5a4434', '#3a3a3a', { hs: 'spiky' });
  PAPER.pleasure2 = grunt('#ecc4a0', '#5a3a22', '#8a6a4a', '#5a2a2a', { hs: 'long' });
  PAPER.pleasure3 = grunt('#b8845a', '#1a1418', '#6a5040', '#2a3a4a', { hs: 'buzz', beard: false });
  // Gifters: the same grunts with an animal part
  PAPER.gifter0 = grunt('#e0b088', '#2a1e18', '#7a5a3a', '#4a3a5a', { x: { hat2d: 'oniHorns', hornCol: '#e8dcc0' } });
  H2.bearEars = (g, S, hx, hy, R, H) => (H.side ? [-1] : [-1, 1]).forEach(sd => { H.circ(g, hx + sd * R * .72, hy - R * .82, R * .3); H.ink(g, '#6a4a30', 6); H.circ(g, hx + sd * R * .72, hy - R * .82, R * .15); H.ink(g, '#c89a6a', 3); });
  PAPER.gifter1 = grunt('#c8946a', '#16121a', '#5a4434', '#3a3a3a', { hs: 'spiky', x: { hat2d: 'bearEars', tail: true } });
  H2.boarTusks = (g, S, hx, hy, R, H) => (H.side ? [-1] : [-1, 1]).forEach(sd => horn(g, H, [hx + sd * R * .3, hy + R * .62], [hx + sd * R * .75, hy + R * .7], [hx + sd * R * .7, hy + R * .05], R * .1, '#f6f0e2', false));
  PAPER.gifter2 = grunt('#ecc4a0', '#5a3a22', '#8a6a4a', '#5a2a2a', { hs: 'long', x: { hat2d: 'boarTusks', face: { iris: '#1a1418', noBlush: true, brow: '#5a3a22', nose: 'pig' } } });
  // Waiters: no fruit yet, plain dark gi and a headband
  PAPER.waiter0 = { skin: '#e8c0a0', build: 1.0, hair: { col: '#1a1418', style: 'short' }, face: { iris: '#1a1418', noBlush: true }, headband: '#c82a2a',
    layers: [{ type: 'shirt', col: '#3a3440', collar: false }, { type: 'jacket', col: '#4a4458', open: .2, sleeve: 'short', buttons: false }], sash: '#c82a2a', bottom: { col: '#3a3440' }, shoes: '#2a2228' };
  PAPER.waiter1 = Object.assign({}, PAPER.waiter0, { skin: '#c8946a', hair: { col: '#3a2418', style: 'spiky' }, headband: '#2a5ab8', sash: '#2a5ab8' });
  // a Numbers giant: pink skin, wild purple hair, oni horns, fangs, a loincloth
  PAPER.numbers = { skin: '#f08ab8', build: 1.6, vshape: 1, muscles: true, armS: 1.45, legS: 1.3, headS: .95, hair: { col: '#6a3aa8', style: 'flare' }, hat2d: 'oniHorns', hornCol: '#f6f0e2',
    face: { iris: '#f2d23a', eyes: 'almond', noBlush: true, brow: '#6a3aa8', browW: 1.6 }, layers: [{ type: 'bare', col: '#f08ab8', sleeve: 'none' }],
    kilt: { col: '#f2f0ea', len: .22, w: 1.1, zig: 36, band: '#c82a2a' }, bottom: { col: '#f08ab8' }, legLow: '#f08ab8', shoes: '#c86a9a', hands: '#f08ab8', wristbands: '#2a2228' };
})();
