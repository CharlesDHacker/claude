// OP06 "Nothing happened" cast (fan-made stand-ins in the paper-doll style), from the user's references:
// Kuma at Thriller Bark (black coat with the white circle-cross, white spotted trousers, spotted bear-ear cap, curly hair, Bible),
// young Kuma the Sorbet priest (brown hooded cloak, cream sash, glasses, bear ears), Thriller Bark Zoro clean and after the pain
// (torn shirt rag, blood), Thriller Bark Luffy (open orange vest, red shorts with fluffy white cuffs), Sanji in his black suit,
// elderly Sorbet villagers, and the paw-shaped pain bubble (a 'draw' actor: {type:'draw', tall:1, fn:'pawBubble'}).
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const glasses = (g, H, hx, hy, R, lens) => { const ey = hy + R * .08, dx = R * .34, r = R * .22; g.lineWidth = 6; g.strokeStyle = '#1a1418';
    [-1, 1].forEach(sd => { H.circ(g, hx + sd * dx, ey, r); g.fillStyle = lens || 'rgba(235,240,248,.92)'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; H.ell(g, hx + sd * dx - r * .35, ey - r * .35, r * .3, r * .16, -.5); g.fill(); });
    g.beginPath(); g.moveTo(hx - dx + r, ey); g.lineTo(hx + dx - r, ey); g.stroke(); };
  // ================= KUMA (Thriller Bark) =================
  // the cap: a white dome with black spots, a band, two round spotted bear ears; round glasses with blank lenses
  H2.kumaCap = (g, S, hx, hy, R, H) => { const sds = H.side ? [-1] : [-1, 1];
    sds.forEach(sd => { H.circ(g, hx + sd * R * .66, hy - R * .9, R * .27); H.ink(g, '#f2efe8', 6); H.circ(g, hx + sd * R * .66, hy - R * .9, R * .12); H.ink(g, '#2a2228', 3); });
    g.beginPath(); g.ellipse(hx, hy - R * .38, R * 1.0, R * .72, 0, Math.PI, 0); g.closePath(); H.ink(g, '#f2efe8', 7);
    g.fillStyle = '#1e1a1e'; [[-.55, -.6, .1], [-.2, -.85, .08], [.25, -.72, .11], [.6, -.5, .08], [-.05, -.5, .07], [.45, -.9, .06], [-.7, -.4, .06]].forEach(([x, y, r]) => { H.ell(g, hx + x * R, hy + y * R, r * R * 1.3, r * R, x); g.fill(); });
    g.beginPath(); g.moveTo(hx - R, hy - R * .38); g.lineTo(hx + R, hy - R * .38); g.lineWidth = 12; g.strokeStyle = '#d8d4cc'; g.stroke();
    if (!H.side) glasses(g, H, hx, hy, R); };
  // the coat: a high white collar, a white seam down the front and the big white circle-cross on the chest
  T2.kumaCross = (g, S, H) => { if (!H.coat || H.BACK) return; const { torW, T0, hip } = H, cy = T0 + (hip - T0) * .4, cx = torW * .1, r = torW * .36, w = torW * .14, W = '#f2f0ea';
    g.save(); g.lineCap = 'butt';
    // the white panel down his right side of the zip, then the zip line
    g.beginPath(); g.moveTo(-torW * .42, T0 - 6); g.lineTo(-torW * .02, T0 - 6); g.lineTo(-torW * .02, hip + 40); g.lineTo(-torW * .36, hip + 40); g.closePath(); H.ink(g, W, 6);
    g.strokeStyle = '#3a3840'; g.lineWidth = 5; g.beginPath(); g.moveTo(-torW * .02, T0); g.lineTo(-torW * .02, hip + 40); g.stroke();
    const st = (path, lw) => { g.lineWidth = lw + 12; g.strokeStyle = H.K; path(); g.stroke(); g.lineWidth = lw; g.strokeStyle = W; path(); g.stroke(); };
    // the ring, four short arms reaching out from it, each capped with a crossbar
    st(() => { g.beginPath(); g.arc(cx, cy, r, 0, 7); }, w);
    [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => { const L = r * 1.38, ex = cx + dx * L, ey = cy + dy * L;
      st(() => { g.beginPath(); g.moveTo(cx + dx * r, cy + dy * r); g.lineTo(ex, ey); }, w * .95);
      st(() => { g.beginPath(); g.moveTo(ex - dy * w * 1.05, ey - dx * w * 1.05); g.lineTo(ex + dy * w * 1.05, ey + dx * w * 1.05); }, w * .7); });
    // the high white collar
    g.beginPath(); g.ellipse(0, T0 - 4, torW * .42, 34, 0, 0, Math.PI); H.ink(g, W, 6); g.restore(); };
  // Zoro's haramaki: the wide ribbed green belly band over the top of his trousers
  T2.haramaki = (g, S, H) => { if (H.coat) return; const { torW, T0, hip } = H, y0 = T0 + (hip - T0) * .62, y1 = hip + 12, Wd = torW * 1.02;
    g.save(); g.beginPath(); g.moveTo(-Wd, y0); g.lineTo(Wd, y0); g.lineTo(Wd * 1.01, y1); g.lineTo(-Wd * 1.01, y1); g.closePath(); H.ink(g, '#2f8a3e', 6);
    g.strokeStyle = 'rgba(20,70,30,.55)'; g.lineWidth = 4; for (let k = 1; k < 14; k++) { const x = -Wd + k * Wd * 2 / 14; g.beginPath(); g.moveTo(x, y0 + 6); g.lineTo(x, y1 - 6); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-Wd, y0 + 4, Wd * 2, 14); g.restore(); };
  const KSKIN = '#a8744e';
  PAPER.kuma = { skin: KSKIN, build: 1.9, vshape: .6, armS: 1.45, legS: 1.2, headS: .62, legH: 700, hair: { col: '#16121a', style: 'afro' }, hat2d: 'kumaCap',
    face: { iris: '#1a1418', noBlush: true, brow: '#16121a', beard: '#16121a' }, torso2d: 'kumaCross',
    layers: [{ type: 'coat', col: '#1c1a1e', open: 0, len: .5, sleeve: 'long', cuffCol: '#1c1a1e', buttons: false }],
    bottom: { col: '#ecebe6', pat: 'dots', pat2: '#1a1618' }, shoes: '#1a1618', hands: KSKIN };
  PAPER['kuma@tb'] = PAPER.kuma;
  // ================= YOUNG KUMA, the Sorbet priest =================
  H2.kumaPriest = (g, S, hx, hy, R, H) => { (H.side ? [-1] : [-1, 1]).forEach(sd => { H.circ(g, hx + sd * R * .7, hy - R * .86, R * .25); H.ink(g, '#4a2e1e', 6); H.circ(g, hx + sd * R * .7, hy - R * .86, R * .11); H.ink(g, '#8a5a3a', 3); });
    if (!H.side) glasses(g, H, hx, hy, R, 'rgba(250,236,200,.85)'); };
  PAPER.kumaPriest = { skin: KSKIN, build: 1.75, armS: 1.35, legS: 1.15, headS: .64, legH: 640, hair: { col: '#16121a', style: 'afro' }, hat2d: 'kumaPriest',
    face: { iris: '#1a1418', noBlush: true, brow: '#16121a', beard: '#16121a' },
    layers: [{ type: 'coat', col: '#5a3424', open: 0, len: 1.15, sleeve: 'long', cuffCol: '#5a3424', buttons: false }],
    cape: { col: '#7a4a2e', len: .55, collar: true }, sash: '#e8d4a0', sashTail: true, bottom: { col: '#4a2a1e' }, shoes: '#2a1a12', hands: KSKIN };
  // ================= ZORO (Thriller Bark) =================
  PAPER['zoro@tb'] = { skin: '#e2b48c', build: 1.0, vshape: 1, muscles: true, armS: 1.08, hair: { col: '#3aa84a', style: 'buzz', jag: 10 }, face: { iris: '#1a1410', brow: '#2a7a3a', noBlush: true }, earrings: '#e8c050',
    layers: [{ type: 'shirt', col: '#f2f2ee', sleeve: 'short' }], torso2d: 'haramaki', bottom: { col: '#1e1e26' }, shoes: '#1a1416', hip: ['wadoS', 'kitetsuS', 'shusuiS'] };
  // after taking the pain: the shirt torn to a rag over one shoulder, blood running down the head, chest and arms
  H2.zoroBlood = (g, S, hx, hy, R, H) => { g.strokeStyle = 'rgba(150,20,24,.9)'; g.lineCap = 'round';
    [[-.55, -.7, -.6, .5, 10], [-.15, -.8, -.25, .2, 8], [.35, -.75, .45, .65, 12], [.7, -.4, .62, .4, 7]].forEach(([x0, y0, x1, y1, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(hx + x0 * R, hy + y0 * R); g.quadraticCurveTo(hx + (x0 + x1) / 2 * R + 6, hy + (y0 + y1) / 2 * R, hx + x1 * R, hy + y1 * R); g.stroke(); }); };
  T2.zoroBlood = (g, S, H) => { if (H.coat) return; T2.haramaki(g, S, H); if (H.BACK) return; const { torW, T0, hip } = H; g.save(); g.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const x = (-1 + k / 4) * torW * .85 + Math.sin(k * 2.3) * 20, y0 = T0 + 40 + (k * 53) % 160; g.strokeStyle = `rgba(${140 + (k % 3) * 15},18,22,.85)`; g.lineWidth = 12 + (k % 3) * 8;
      g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + 14, y0 + 90, x - 12, y0 + 180, x + 6, Math.min(hip - 20, y0 + 260 + (k % 4) * 50)); g.stroke(); }
    g.beginPath(); g.moveTo(-torW * .2, T0 - 6); g.bezierCurveTo(torW * .3, T0 + 40, torW * .6, T0 + 140, torW * .95, T0 + 220); g.lineTo(torW * 1.05, T0 + 120); g.bezierCurveTo(torW * .7, T0 + 40, torW * .3, T0 - 20, -torW * .05, T0 - 30); g.closePath(); H.ink(g, '#eeece4', 6);
    g.strokeStyle = 'rgba(150,20,24,.7)'; g.lineWidth = 9; g.beginPath(); g.moveTo(torW * .3, T0 + 40); g.lineTo(torW * .7, T0 + 150); g.stroke(); g.restore(); };
  PAPER['zoro@hurt'] = Object.assign({}, PAPER['zoro@tb'], { layers: [{ type: 'bare', col: '#e2b48c', sleeve: 'none' }], torso2d: 'zoroBlood', hat2d: 'zoroBlood', tattoo: undefined });
  // ================= LUFFY (Thriller Bark), SANJI (black suit) =================
  PAPER['luffy@tb'] = { build: .72, thighW: 60, shinW: 17, armS: .86, skin: '#f2cfa8', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, hatCord: '#e8dcc0',
    layers: [{ type: 'bare', col: '#f2cfa8', sleeve: 'none' }, { type: 'coat', col: '#ec8a2e', open: .34, len: .9, sleeve: 'none', buttons: true, buttonCol: '#e8c050' }],
    bottom: { col: '#cc4438' }, legLow: '#f2cfa8', cuffs: '#f2eee6', cuffAt: .55, shoes: '#c89a58', sandals: '#6a4a2a', hat: 'strawHat', hatBack: true };
  PAPER['sanji@tb'] = { skin: '#f6e2cc', build: .82, legH: 510, hair: { col: '#f2d04a', style: 'sanji' }, face: { iris: '#2a4a8a', curlyBrow: true, goatee: '#c8a030', cig: true },
    layers: [{ type: 'shirt', col: '#3a6ad8' }, { type: 'jacket', col: '#1c1c24', open: .3, tie: '#141418' }], bottom: { col: '#1c1c24' }, shoes: '#141418' };
  // ================= elderly Sorbet villagers =================
  const OLD = (hair, top, coat, x) => Object.assign({ skin: '#e2b894', build: .95, legH: 420, hair: { col: hair, style: 'short' }, face: { iris: '#3a2a22', noBlush: true, brow: hair, nose: 'long' },
    layers: [{ type: 'shirt', col: top }, { type: 'coat', col: coat, open: .2, len: .45 }], bottom: { col: '#5a4a3a' }, shoes: '#3a2a1e' }, x || {});
  PAPER.elder1 = OLD('#d8d4d0', '#e8e0cc', '#7a6a4a');
  PAPER.elder2 = OLD('#c8c4c8', '#d8c8e8', '#5a6a8a', { hair: { col: '#c8c4c8', style: 'bun' }, face: { iris: '#3a2a22', lashes: true, noBlush: true, nose: 'long' } });
  PAPER.elder3 = OLD('#eeeeee', '#f0e4d0', '#8a4a3a', { hair: { col: '#eeeeee', style: 'none' }, face: { iris: '#3a2a22', noBlush: true, beard: '#eeeeee', nose: 'long' } });
  // ================= the paw-shaped pain bubble =================
  // a big dark translucent paw: a round body and four toe lobes, each with a thick glowing pink-red rim (the anime look),
  // a slow inner swirl and wobble. o.pain (0..1) drives the glow, o.pop (0..1) bursts it into light.
  window.pawBubble = (g, o) => { const t = o.t || 0, s = o.s || 1, cx = o.x, by = o.y, R = 380 * s, cy = by - R * 1.0, wob = k => 1 + .025 * Math.sin(t * 2.3 + k * 1.7), pop = o.pop || 0;
    const shapes = [[cx, cy, R * wob(0), R * .92 * wob(1)]]; [-1.2, -.42, .42, 1.2].forEach((a, i) => shapes.push([cx + Math.sin(a) * R * .98, cy - Math.cos(a) * R * .86, R * .25 * wob(i + 2), R * .25 * wob(i + 3)]));
    g.save(); g.globalAlpha = (o.alpha == null ? 1 : o.alpha) * (1 - pop);
    // outer glow, then rim, then dark body
    shapes.forEach(([x, y, rx, ry]) => { const gr = g.createRadialGradient(x, y, Math.min(rx, ry) * .8, x, y, Math.max(rx, ry) * 1.18); gr.addColorStop(0, 'rgba(255,90,120,0)'); gr.addColorStop(.6, `rgba(255,90,120,${.35 + .2 * (o.pain || .5)})`); gr.addColorStop(1, 'rgba(255,90,120,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx * 1.18, ry * 1.18, 0, 0, 7); g.fill(); });
    shapes.forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = '#ef6f86'; g.fill(); });
    shapes.forEach(([x, y, rx, ry], i) => { const k = i ? .62 : .9; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, 7); const gr = g.createRadialGradient(x, y - ry * .2, 0, x, y, Math.max(rx, ry)); gr.addColorStop(0, i ? '#5a2a3a' : '#3a4a44'); gr.addColorStop(1, i ? '#3a1a26' : '#22302c'); g.fillStyle = gr; g.fill(); });
    // swirl of pain inside the body
    g.save(); g.beginPath(); g.ellipse(cx, cy, R * .88, R * .8, 0, 0, 7); g.clip(); g.globalAlpha *= .35; g.strokeStyle = '#a8344e'; g.lineWidth = 18;
    for (let k = 0; k < 4; k++) { g.beginPath(); for (let a = 0; a < 6; a += .12) { const r = R * (.15 + a * .11), q = a + t * .8 + k * 1.57; a ? g.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r * .9) : g.moveTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r * .9); } g.stroke(); } g.restore();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(cx - R * .4, cy - R * .45, R * .28, R * .12, -.6, 0, 7); g.fill(); g.restore();
    if (pop > 0) { g.save(); g.globalAlpha = Math.sin(pop * Math.PI); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * (1 + pop * 1.5)); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.4, 'rgba(200,230,255,.9)'); gr.addColorStop(1, 'rgba(255,120,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R * (1 + pop * 1.5), 0, 7); g.fill(); g.restore(); } };
})();
