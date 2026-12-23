// JP19 in the paper-doll style: the gods of the Heavenly Rock Cave story (Kojiki / Nihon Shoki). Original designs for this channel.
// sunGoddess: white and gold robes with sun-disc dots, very long black hair, a gold sun halo behind her (actor option halo: 1)
// stormGod: big and wild: shaggy black hair and beard, heavy brows, an indigo cloud-pattern vest over bare muscled arms, grey-blue hakama
// dancer: bright and cheeky: hair tied up, a white top under a leaf-green robe with flowers, a red balloon hakama, bare feet
// strongGod: huge: a top-knot, bare muscled chest and arms, a rope belt, white hakama, a red-brown complexion
// godA..godD: the crowd of eight million: court caps, long hair, robes in four colour schemes
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  PAPER.sunGoddess = P0({ skin: '#fbe6d2', build: .95, headS: 1.04, legH: 420, hair: { col: '#120c14', style: 'long', len: 4.2, fringe: .1 }, face: { iris: '#6a3a10', lashes: true, blush: true, lips: '#d8504a' },
    layers: [{ type: 'shirt', col: '#d8342e', collar: true }, { type: 'coat', col: '#fbf6ea', open: .3, len: .02, pat: 'dots', pat2: 'rgba(242,184,58,.95)' }], bottom: { col: '#d8342e' }, sash: '#f2b83a', shoes: '#f4efe6' });
  PAPER.stormGod = P0({ skin: '#e2b08a', build: 1.35, headS: 1.0, legH: 500, armS: 1.15, hair: { col: '#16121a', style: 'wild' }, face: { iris: '#1a2a4a', beard: '#16121a', brow: '#16121a', browW: 1.6, noBlush: true },
    muscles: true, layers: [{ type: 'bare', col: '#e2b08a', sleeve: 'none' }, { type: 'vest', col: '#2a3a7a', open: .45, sleeve: 'none', pat: 'clouds', pat2: 'rgba(170,200,255,.35)' }],
    bottom: { col: '#5a6a88' }, balloon: 1.15, sash: '#d8c070', wraps: '#2a2a36', shoes: '#3a2a22' });
  PAPER.dancer = P0({ skin: '#f8dcc4', build: .9, legH: 420, hair: { col: '#16101a', style: 'tied' }, face: { iris: '#3a2010', lashes: true, blush: true, lips: '#e05a5a' },
    layers: [{ type: 'shirt', col: '#fbf8f2', collar: true }, { type: 'coat', col: '#5ab04a', open: .3, len: .1, pat: 'flowers', pat2: 'rgba(255,240,200,.75)' }], bottom: { col: '#d8302e' }, balloon: 1.2, sash: '#f2c84a', shoes: '#f8dcc4' });
  PAPER.strongGod = P0({ skin: '#c8865a', build: 1.7, headS: .92, legH: 520, armS: 1.3, hair: { col: '#1a1214', style: 'bun' }, face: { iris: '#2a1810', brow: '#1a1214', browW: 1.7, goatee: '#1a1214', noBlush: true },
    muscles: true, layers: [{ type: 'bare', col: '#c8865a', sleeve: 'none' }], bottom: { col: '#f2ecde' }, balloon: 1.2, sash: '#c8a85a', wraps: '#e8e0cc', shoes: '#8a6a3a' });
  const crowd = [['#3a5a9a', '#f2ecde', 'eboshi', 'short', '#2a1e1a'], ['#9a3a5a', '#e8d8c0', null, 'long', '#140e12'], ['#3a8a6a', '#f2ecde', 'eboshi', 'short', '#d8d4cc'], ['#c87a2a', '#fbf6ea', null, 'tied', '#1a1214']];
  crowd.forEach(([robe, under, hat, hs, hc], i) => { PAPER['god' + 'ABCD'[i]] = P0({ skin: ['#f0c8a4', '#f8dcc8', '#e8c0a0', '#e0b08c'][i], build: [1.05, .9, 1.0, 1.1][i], legH: 430, hair: { col: hc, style: hs, len: 3.2 }, hat2d: hat,
    face: { iris: '#2a1810', lashes: i === 1 || i === 3, beard: i === 2 ? '#d8d4cc' : undefined }, layers: [{ type: 'shirt', col: under, collar: true }, { type: 'coat', col: robe, open: .3, len: .08, pat: ['dots', 'flowers', 'clouds', 'stripes'][i], pat2: 'rgba(255,240,220,.35)' }],
    bottom: { col: ['#4a5468', '#f2ecde', '#5a4a3a', '#d8302e'][i] }, balloon: 1.12, sash: under, shoes: '#c8a870' }); });
})();

// ---- 'draw' actors (A.type 'draw', A.fn): drawn in the hosts' ink style, feet at (o.x, o.y)
// jp19Rooster: a long-crowing bird of heaven: white body, red comb and wattle, gold-green tail plumes; crows on o.crow keys
// (shot-local seconds) with the head thrown back, beak wide, chest puffed, wings flapping and little sound lines.
function jp19Rooster(g, o) { const t = o.t || 0, lt = o.__lt || 0, ph = o.ph || 0; let cr = 0; (o.crow || []).forEach(c => { const x = lt - c; if (x >= -.12 && x < 1.1) cr = Math.max(cr, x < 0 ? -x / .12 * -.3 : Math.min(1, x / .12) * Math.min(1, (1.1 - x) / .25)); });
  const W = '#fbf8f2', WD = '#d8d2d8', R = '#e0302a', GO = '#f2b83a', bob = Math.sin(t * 5 + ph) * 3 * (1 - cr);
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1) * (1 - .05 * cr), (o.s || 1) * (1 + .08 * cr));
  g.fillStyle = 'rgba(20,10,18,.3)'; g.beginPath(); g.ellipse(0, 4, 70, 10, 0, 0, 7); g.fill();
  [[-18, 0], [14, 0]].forEach(([x]) => { tln(g, [x, -60, x - 2, -4], 6, '#e8a23a'); tln(g, [x - 16, 0, x + 16, 0], 5, '#e8a23a'); });
  [['#2a6a4a', -.9], ['#3a8a5a', -.55], [GO, -.2]].forEach(([c, a]) => { g.save(); g.translate(-50, -96); g.rotate(a + Math.sin(t * 3 + ph) * .05); tsh(g, 'M0 0 C-30 -40 -60 -90 -40 -130 C-20 -100 -6 -60 10 -10 Z', c, 4); g.restore(); });
  g.save(); g.translate(0, bob); tsh(g, 'M-60 -80 C-70 -130 -20 -150 20 -140 C60 -130 70 -90 50 -60 C30 -40 -40 -40 -60 -80 Z', W, 5);
  const wf = cr > 0 ? Math.sin(lt * 30) * .5 * cr : 0; g.save(); g.translate(-10, -100); g.rotate(-.2 - wf); tsh(g, 'M0 0 C-30 0 -50 20 -40 40 C-20 44 10 30 14 10 Z', WD, 4); g.restore();
  g.save(); g.translate(36, -130); g.rotate(-.5 * Math.max(0, cr) + .05 * Math.sin(t * 2)); tsh(g, 'M-14 0 C-18 -40 -6 -64 14 -66 C34 -66 40 -44 34 -20 C30 0 10 10 -14 0 Z', W, 5);
  tsh(g, 'M0 -64 Q4 -84 14 -70 Q18 -88 26 -70 Q34 -84 36 -62 Z', R, 4); tsh(g, 'M30 -30 Q40 -10 28 -4 Q22 -16 24 -28 Z', R, 3);
  const op = Math.max(0, cr) * 16; tsh(g, `M34 -44 L58 ${-40 - op * .4} L36 -36 Z`, GO, 3); tsh(g, `M34 -36 L56 ${-30 + op} L34 -32 Z`, GO, 3);
  tell(g, 20, -46, 5, 5, '#1a1214', 0); tell(g, 21, -48, 1.6, 1.6, '#fff', 0);
  if (cr > .3) for (let k = 0; k < 3; k++) { const rr = 30 + k * 16 + (lt * 60) % 16; g.strokeStyle = `rgba(30,20,20,${.7 - k * .2})`; g.lineWidth = 4; g.beginPath(); g.arc(50, -40, rr, -.7, .3); g.stroke(); }
  g.restore(); g.restore(); g.restore(); }
window.jp19Rooster = jp19Rooster;
// jp19Horse: a piebald horse, cartoon, mid-fall: legs splayed, mane flying, eyes wide and mouth open in a yell (o.panic 0..1)
function jp19Horse(g, o) { const t = o.t || 0, pn = o.panic ?? 1, BR = '#a8683a', BRD = '#7a4a28', W = '#fbf6ec';
  g.save(); g.translate(o.x, o.y - 140); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  const leg = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 22 + x) * .35 * pn); ttube(g, 0, 0, 0, 80, 26, 20, BR, 5); tsh(g, 'M-14 76 L14 76 L16 96 L-16 96 Z', '#2a1e1a', 4); g.restore(); };
  leg(-70, 20, .9); leg(60, 20, -.9);
  tsh(g, 'M-120 -10 C-130 -70 -40 -80 40 -70 C110 -64 130 -20 110 20 C80 50 -90 50 -120 -10 Z', BR, 5);
  g.save(); g.clip(path('M-120 -10 C-130 -70 -40 -80 40 -70 C110 -64 130 -20 110 20 C80 50 -90 50 -120 -10 Z')); g.fillStyle = W; [[-60, -30, 34, 26], [30, -10, 40, 22], [-10, 20, 26, 16]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, .3, 0, 7); g.fill(); }); g.restore(); tsh(g, 'M-120 -10 C-130 -70 -40 -80 40 -70 C110 -64 130 -20 110 20 C80 50 -90 50 -120 -10 Z', null, 5);
  leg(-90, 24, 1.3); leg(80, 24, -1.3);
  g.save(); g.translate(-130, -6); g.rotate(-.5 + Math.sin(t * 9) * .2); for (let k = 0; k < 5; k++) tln(g, [0, 0, -30 - k * 6, -20 + k * 12 + Math.sin(t * 14 + k) * 6], 7, '#2a1e1a'); g.restore();
  g.save(); g.translate(110, -50); g.rotate(-.7 + Math.sin(t * 7) * .15); tsh(g, 'M-20 10 C-24 -60 10 -110 50 -110 C90 -110 104 -80 100 -50 C96 -30 60 -20 30 0 Z', BR, 5);
  for (let k = 0; k < 6; k++) tln(g, [0 + k * 8, -40 - k * 12, -30 + k * 4 + Math.sin(t * 16 + k) * 8, -50 - k * 14], 8, '#2a1e1a');
  tsh(g, 'M40 -116 L50 -146 L62 -112 Z', BR, 4); tell(g, 60, -86, 16, 18 * (1 + .3 * pn), '#fffdf8', 4); tell(g, 62, -84, 6, 7, '#1a1214', 0);
  tsh(g, `M84 -52 Q104 -40 100 -24 Q${86 - 10 * pn} ${-14 + 16 * pn} 70 -30 Z`, '#4a1418', 4); tell(g, 96, -58, 4, 3, '#1a1214', 0); g.restore();
  g.restore(); }
window.jp19Horse = jp19Horse;
