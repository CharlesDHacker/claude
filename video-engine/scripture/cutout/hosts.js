// Mio and Kon, our own hosts, in the cut-out look. Import this file once; draw(c, 'mio' | 'kon', pose, opts).
import { INK, shape, flip, ell, join, strip, card, line, brush, glow, face, strands, gloss } from './core.js';
import { CAST, STD, POSE, setup, legs, bean } from './cast.js';

export const blossom = (d, x, y, r, col = '#fff1ea', rot = 0, mid = '#f2b84c') => { d.fillStyle = col; for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; d.fill(ell(x + Math.sin(a) * r * .62, y - Math.cos(a) * r * .62, r * .36, r * .5, a)); } if (mid) { d.fillStyle = mid; d.fill(ell(x, y, r * .2)); } };
const RED = '#e02f35', TEAL = '#17736c', GOLD = '#f4c23c';

CAST.mio = { key: 'mio', ownBack: 1, B: { ...STD, sh: 62, belly: 72, foot: 566 }, skin: '#ffdcba', F: { iris: '#8a4a24', brow: '#1c1428', browW: 7, blush: '255,110,100', after(c) { // freckles and a tiny nose
    for (const s of [-1, 1]) for (const [x, y] of [[58, 37], [68, 43], [76, 36]]) { c.fillStyle = '#d9714f'; c.fill(ell(s * x, y, 2.6)); } } },
  draw(c, p) { const { B, skin } = this; this.hair(c, 0);
    legs(c, { ...B, legW: 22, legX: 30 }, '#fff6ec', { shoe: '#fffaf2', sole: '#8a4a26', spread: 5 });
    for (const s of [-1, 1]) { const x = s * 35 + (c.STANCE?.[s > 0 ? 1 : 0] || 0); line(c, flip([[x * s + 8, B.foot - 26], [x * s + 24, B.foot - 9]], s), 6, RED); }
    const body = () => {
      card(c, shape([[-34, 68, 1], [34, 68, 1], [60, 100], [74, 150], [78, 290], [86, 400], [94, 520, 1], [48, 528], [2, 523, 1], [-48, 530], [-96, 518, 1], [-87, 400], [-79, 290], [-74, 150], [-60, 100]]), RED, { top: [84, 184, .5], detail: d => {
        for (const [x, y, r, a] of [[-52, 136, 15, .2], [52, 330, 17, .7], [-46, 372, 20, .1], [30, 440, 15, .5], [-58, 470, 14, .9], [66, 486, 18, .3], [4, 352, 11, .4]]) blossom(d, x, y, r, '#fff1ea', a);
        d.fillStyle = '#b81f2e'; d.fill(shape([[-130, 502, 1], [0, 508], [130, 500, 1], [130, 560, 1], [-130, 560, 1]])); line(d, [[-110, 502], [0, 508], [110, 500]], 3.4);
        // front overlap: white under-collar, red collar band, long wrap edge
        d.fillStyle = '#fff8ee'; d.fill(shape([[-42, 62, 1], [42, 62, 1], [2, 176, 1]])); line(d, [[-2, 72], [6, 168]], 3, INK, .5);
        for (const s of [1, -1]) { const q = shape(flip([[26, 62, 1], [50, 62, 1], [2, 206, 1], [-16, 186, 1]], s)); d.fillStyle = s > 0 ? '#c9242f' : '#d62b34'; d.fill(q); d.strokeStyle = INK; d.lineWidth = 3.8; d.lineJoin = 'miter'; d.stroke(q); }
        line(d, [[14, 300], [26, 420], [38, 530]], 4); brush(d, [[-30, 520], [-34, 430], [-28, 360]], 6, INK, .6, 1, 0); brush(d, [[70, 516], [64, 450]], 5, INK, .6, 1, 0); } });
      card(c, shape([[-79, 206, 1], [79, 202, 1], [84, 292, 1], [0, 300], [-83, 295, 1]]), TEAL, { edge: .7, rim: .6, detail: d => { d.strokeStyle = '#2ba394'; d.lineWidth = 3; for (let i = -4; i < 5; i++) for (const y of [220, 266]) { d.beginPath(); d.arc(i * 24 + (y > 240 ? 12 : 0), y + 10, 11, Math.PI, 0); d.stroke(); } line(d, [[-90, 250], [0, 255], [90, 247]], 15); line(d, [[-90, 250], [0, 255], [90, 247]], 9, GOLD); } });
      card(c, ell(0, 254, 12.5), GOLD, { lw: 5, edge: .3, rim: .4, band: 4 }); };
    this.arms(c, p, { type: 'bell', col: RED, lining: '#fff1e2', trim: '#b81f2e', trimB: 2, skin, w: 26, pat: d => { for (const s of [-1, 1]) for (const [x, y, r] of [[78, 150, 13], [104, 236, 16], [70, 300, 13], [120, 180, 9]]) blossom(d, s * x, y, r, '#fff1ea', x); } }, body); this.head(c, p); },
  hair(c, front) { const h = '#2a1f3d';
    if (!front) { card(c, shape([[-104, -50], [-117, 30], [-115, 104], [-108, 158, 1], [-60, 166], [0, 162], [60, 166], [110, 156, 1], [117, 104], [119, 30], [104, -50], [0, -104]]), '#1b1329', { detail: d => strands(d, [0, -110], [[-92, 160], [-56, 164], [56, 164], [92, 160]], '#6a5a94', .5, .25) }); return; }
    for (const s of [-1, 1]) { // buns with red cords
      for (const k of [0, 1]) card(c, shape(flip([[92 + k * 13, -70, 1], [104 + k * 13, -72, 1], [116 + k * 12, -22 + k * -8, 1], [103 + k * 12, -14 + k * -8, 1]], s)), RED, { lw: 4.5, edge: .4, rim: .4, band: 3 });
      card(c, shape(flip([[38, -112], [48, -148], [84, -160], [118, -138], [124, -100], [102, -72], [62, -76]], s)), h, { lw: 6.5, detail: d => { gloss(d, flip([[58, -128], [76, -143], [98, -138]], s), 9, '#9c8fd6', .8); line(d, flip([[60, -86], [88, -104], [92, -126]], s), 2.8, '#8d7fc4', .5); } });
      card(c, shape(flip([[50, -92, 1], [98, -62, 1], [92, -48, 1], [44, -78, 1]], s)), RED, { lw: 5, edge: .4, rim: .4, band: 4 }); }
    card(c, join(shape([[-4, -106], [-30, -132], [-22, -154], [0, -138]]), shape([[4, -106], [30, -136], [20, -158], [0, -138]])), h, { lw: 5, edge: .5, rim: .5, band: 4 });
    card(c, shape([[-109, 84, 1], [-116, 10], [-108, -54], [-62, -106], [0, -118], [62, -106], [109, -54], [117, 10], [110, 86, 1], [92, 70, 1], [90, -2], [86, -26, 1], [68, -14, 1], [48, -30, 1], [26, -13, 1], [4, -30, 1], [-20, -12, 1], [-42, -30, 1], [-64, -13, 1], [-86, -28, 1], [-91, 0], [-93, 68, 1]]), h, { lw: 7, detail: d => { strands(d, [0, -118], [[-102, 50], [-84, -34], [-42, -36], [4, -36], [48, -36], [86, -32], [104, 50]], '#8d7fc4', .55); gloss(d, [[-80, -60], [-42, -82], [2, -88]], 11, '#a99be6', .8); gloss(d, [[24, -87], [46, -81]], 8, '#a99be6', .8); } });
    c.save(); c.translate(80, -48); const f = join(...[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 + .2; return ell(Math.sin(a) * 15, -Math.cos(a) * 15, 10.5, 13.5, a); })); card(c, f, '#ff9ec4', { lw: 5, edge: .5, rim: .5, band: 4 }); c.fillStyle = GOLD; const m = ell(0, 0, 6); c.fill(m); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(m); c.restore(); } };
setup(CAST.mio);

// ---------------------------------------------------------------- Kon. Drawn facing right with his feet on y = B.foot; flip: 1 turns him around
const W = '#fdf8f2', KR = '#dc2c30';
CAST.kon = { key: 'kon', B: { ...STD, hip: 566, foot: 566 },
  F: { iris: '#f0a01c', brow: KR, browW: 13, liner: KR, noMouth: 1, eyeAt: [[-14, 2, 1.14], [62, 0, .94, 1.1]] },
  draw(c, p) { c.save(); c.translate(0, this.B.foot); if (p.flip) { c.scale(-1, 1); c.FL = -1; } const t = p.t || 0, wag = p.wag ?? 1;
    // three tails, each one its own card with a ragged red tip
    [[[-60, -36], [-150, -26], [-214, -62], [-262, -128]], [[-58, -58], [-134, -92], [-186, -152], [-204, -232]], [[-44, -84], [-96, -148], [-128, -226], [-118, -306]]].forEach((sp, i) => {
      const a = Math.sin(t * 2 + i * .9) * .07 * wag, q = sp.map(([x, y], j) => { const k = a * j, X = x + 60, Y = y + 40; return [X * Math.cos(k) - Y * Math.sin(k) - 60, X * Math.sin(k) + Y * Math.cos(k) - 40]; });
      const w = u => 13 + 33 * Math.sin(Math.PI * Math.min(1, u * .93 + .03)) ** .8 * (1 - .25 * (1 - u)), w2 = u => w(u) * (u > .8 ? Math.sqrt(Math.max(0, 1 - ((u - .8) / .2) ** 2)) : 1), z = strip(q, w2, w2, 0); const n = z.L.length;
      card(c, shape(z.pts), W, { band: 11, detail: d => { const k = Math.round(n * .62); d.fillStyle = KR; const L = z.L, R = z.R, M = z.mid; const e = [L[k], [(L[k][0] + M[k][0]) / 2 + (M[k - 3][0] - M[k][0]), (L[k][1] + M[k][1]) / 2 + (M[k - 3][1] - M[k][1])], M[k + 1], [(R[k][0] + M[k][0]) / 2 + (M[k - 3][0] - M[k][0]), (R[k][1] + M[k][1]) / 2 + (M[k - 3][1] - M[k][1])], R[k]]; d.beginPath(); e.forEach(v => d.lineTo(v[0], v[1])); for (let j = k; j < n; j++) d.lineTo(R[j][0], R[j][1]); for (let j = n - 1; j >= k; j--) d.lineTo(L[j][0], L[j][1]); d.closePath(); d.fill(); d.lineWidth = 4; d.strokeStyle = INK; d.lineJoin = 'miter'; d.beginPath(); e.forEach(v => d.lineTo(v[0], v[1])); d.stroke(); } }); });
    const paw = (x, y, o = {}) => card(c, shape([[x - 20, y - 22, 1], [x + 14, y - 22, 1], [x + 32, y - 12], [x + 36, y, 1], [x - 22, y, 1]]), W, { band: 5, edge: .5, rim: .6, detail: d => { line(d, [[x + 14, y - 11], [x + 14, y]], 2.8); line(d, [[x + 24, y - 10], [x + 25, y]], 2.8); }, ...o });
    const leg = (x, top) => { paw(x, 0); card(c, shape([[x - 19, top, 1], [x + 19, top, 1], [x + 16, -16, 1], [x - 18, -18, 1]]), W, { band: 8, edge: .7, detail: d => { d.fillStyle = KR; d.fillRect(x - 40, -42, 80, 9); line(d, [[x - 40, -42], [x + 40, -42]], 2.4); line(d, [[x - 40, -33], [x + 40, -33]], 2.4); d.globalAlpha = .5; } }); };
    leg(70, -150);
    card(c, shape([[-84, -2, 1], [-112, -58], [-100, -150], [-54, -224], [8, -250], [58, -236], [86, -170], [88, -90], [70, -24], [54, -2, 1]]), W, { band: 15, top: [-250, -150, .5], detail: d => { brush(d, [[-104, -118], [-88, -112], [-78, -116]], 5, INK, .5, 1, 0); } });
    card(c, shape([[-84, -2, 1], [-108, -44], [-88, -92], [-40, -104], [4, -78], [14, -32], [2, -2, 1]]), W, { band: 10, edge: .5, rim: .7 }); paw(-10, 0);
    if (p.paw) { const k = p.paw, H = [52 + 92 * k, -20 - 200 * k]; const z = strip([[40, -158], [52 + 40 * k, -96 - 24 * k], H], () => 18); card(c, shape(z.pts), W, { band: 8, edge: .7 }); const a = Math.atan2(H[1] + 120, H[0] - 90); card(c, shape([[H[0] - 22, H[1] + 12], [H[0] - 18, H[1] - 18], [H[0] + 4, H[1] - 28], [H[0] + 24, H[1] - 14], [H[0] + 22, H[1] + 14], [H[0], H[1] + 24]]), W, { band: 6, edge: .5, rim: .6 }); line(c, [[H[0] + 2, H[1] - 26], [H[0] + 3, H[1] - 13]], 2.8); line(c, [[H[0] + 14, H[1] - 21], [H[0] + 14, H[1] - 9]], 2.8); }
    else leg(32, -140);
    // chest fluff, bandana, bell
    card(c, shape([[-16, -232, 1], [82, -232, 1], [92, -168, 1], [72, -178, 1], [66, -128, 1], [48, -156, 1], [34, -112, 1], [18, -150, 1], [-2, -130, 1], [-2, -168, 1], [-28, -166, 1]]), W, { lw: 5, edge: .4, rim: .4, band: 6 });
    card(c, shape([[-44, -236, 1], [88, -240, 1], [96, -204], [64, -180, 1], [40, -150, 1], [8, -184, 1], [-36, -198]]), KR, { edge: .6, rim: .5, detail: d => { brush(d, [[-40, -222], [10, -204], [40, -196]], 5, INK, .6, 1, 0); blossom(d, 64, -208, 11, '#fff1ea', .3, 0); } });
    card(c, shape([[-40, -232, 1], [-62, -214, 1], [-90, -212, 1], [-74, -196, 1], [-84, -172, 1], [-46, -194, 1], [-32, -206, 1]]), KR, { lw: 5, edge: .5, rim: .5, band: 5 });
    card(c, ell(40, -158, 14), GOLD, { lw: 5, edge: .35, rim: .5, band: 4 }); line(c, [[28, -156], [52, -156]], 2.8); c.fillStyle = INK; c.fill(ell(40, -150, 3.4));
    this.kHead(c, p); c.FL = 1; c.restore(); },
  kHead(c, p) { const f = p.face || {}, t = p.t || 0; c.save(); c.translate(24 + (p.hx || 0), -318 + (p.hy || 0)); c.translate(0, 70); c.rotate((p.tilt || 0)); c.translate(0, -70);
    const ea = p.ear || 0; [[-1, [[-86, -38, 1], [-94, -110], [-80, -186, 1], [-44, -140], [-8, -84, 1]]], [1, [[24, -84, 1], [44, -140], [80, -192, 1], [92, -116], [88, -42, 1]]]].forEach(([s, e]) => { c.save(); c.translate(s * 40, -70); c.rotate(s * .04 + ea * s); c.translate(-s * 40, 70);
      card(c, shape(e), W, { detail: d => { const cx = s < 0 ? -52 : 56, q = shape(e.map(([x, y, z]) => [cx + (x - cx) * .52 + (s < 0 ? -4 : 4), -70 + (y + 70) * .74, z])); d.fillStyle = '#f7a8b0'; d.fill(q); const T = s < 0 ? [[-120, -128], [-86, -122], [-74, -138], [-62, -120], [-20, -140]] : [[20, -140], [56, -124], [68, -142], [80, -126], [120, -134]]; d.fillStyle = KR; d.beginPath(); T.forEach(v => d.lineTo(...v)); d.lineTo(s * 130, -240); d.lineTo(-s * 10, -240); d.closePath(); d.fill(); d.strokeStyle = INK; d.lineWidth = 3.6; d.beginPath(); T.forEach(v => d.lineTo(...v)); d.stroke(); } }); c.restore(); });
    const op = f.mouth == 'grin' ? .75 : f.mouth == 'o' ? .9 : f.mouth == 'talk' ? f.open ?? .6 : 0;
    if (op > .05) card(c, shape([[40, 50, 1], [120, 30, 1], [124, 44 + 30 * op], [100, 70 + 46 * op], [56, 78 + 36 * op], [36, 72, 1]]), W, { lw: 6, edge: .5, rim: .5, band: 6, detail: d => { d.fillStyle = '#5a1024'; const q = shape([[48, 30, 1], [120, 20, 1], [115, 38 + 28 * op], [96, 58 + 42 * op], [66, 64 + 33 * op], [48, 60, 1]]); d.fill(q); d.save(); d.clip(q); d.fillStyle = '#ff6f7d'; d.fill(ell(88, 62 + 44 * op, 25, 15, -.25)); d.restore(); d.strokeStyle = INK; d.lineWidth = 3.6; d.stroke(q); } });
    card(c, shape([[-101, -14], [-90, -58], [-50, -90], [6, -99], [60, -90], [96, -58], [108, -20], [132, -8], [144, 10], [134, 30], [106, 42], [74, 62], [30, 80], [-20, 82], [-60, 72], [-78, 66, 1], [-108, 92, 1], [-100, 60, 1], [-130, 56, 1], [-106, 32, 1], [-124, 16, 1]]), W, { lw: 7, edge: 1.1, band: 14, over: d => { glow(d, -30, 42, 30, 'rgba(255,120,110,.6)', .7); glow(d, 82, 34, 22, 'rgba(255,120,110,.6)', .6); } });
    c.save(); const F = this.F; face(c, { ...f, turn: 0, brow: f.brow || 'flat' }, F); c.restore();
    line(c, [[140, 14], [134, 24]], 4.5); if (op <= .05) { if (f.mouth == 'frown') brush(c, [[76, 52], [94, 42], [116, 38], [134, 25]], 6.5, INK, 1, .5, .8); else brush(c, [[62, f.mouth == 'smirk' ? 34 : 40], [76, 52], [104, 48], [134, 25]], 6.5, INK, 1, .5, .8); if (f.mouth == 'smirk' || f.mouth == 'smile') { c.fillStyle = '#fff'; const q = shape([[98, 48, 1], [110, 43, 1], [106, 60, 1]]); c.fill(q); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(q); } } else { brush(c, [[52, 40], [80, 48], [112, 40], [134, 25]], 6.5, INK, 1, .7, .8); c.fillStyle = '#fff'; const q = shape([[96, 45, 1], [109, 41, 1], [105, 60, 1]]); c.fill(q); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(q); }
    const n = shape([[122, -14], [142, -18], [156, -6], [150, 10], [134, 12], [122, 2]]); c.fillStyle = INK; c.fill(n); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(ell(139, -9, 5, 3, -.2)); c.restore(); } };
POSE.sit = () => ({});
