// JP22 in the paper-doll style: Momotaro, the Peach Boy. Original designs for this channel. Every person is their own kind of person.
// oldWoman: small and round, grey bun under a blue-dotted headscarf, a faded indigo kimono with sleeves tied back, a cream apron
// oldMan: thin and tall, bald on top with white side hair and a long white moustache-beard, a brown work kimono, firewood pack
// youngWife / youngHusband: the same two after eating the peach: same clothes, black hair, smooth faces (a deliberate visual rhyme)
// babyMomo: a chubby baby in a peach-pink wrap with a topknot
// momotaro: a bold teen hero: white headband with a peach crest, a peach-orange vest over white, blue hakama, a sword, straw sandals
// oniRed: huge red oni with a spiky black mane, two horns, a tiger-stripe loincloth, an iron club; oniBlue: lanky blue oni, one horn,
//   a torn vest; oniGreen: short, round green oni with tiny horns and a big belly; oniYellow: a wiry yellow oni with a wild white mane
// teacher: a Meiji-era schoolteacher: a dark jacket and hakama, a high collar, round glasses, a neat moustache
// pupilBoy: a schoolboy in a dark uniform and student cap; pupilGirl: a schoolgirl in a maroon hakama with a big ribbon
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  // a headscarf knotted at the top (old woman)
  H2.scarf22 = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.02, hy - R * .05); g.quadraticCurveTo(hx - R * 1.05, hy - R * 1.15, hx, hy - R * 1.16); g.quadraticCurveTo(hx + R * 1.05, hy - R * 1.15, hx + R * 1.02, hy - R * .05);
    g.quadraticCurveTo(hx, hy - R * .55, hx - R * 1.02, hy - R * .05); H.ink(g, S.scarfCol || '#3a5a9a', 6); g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(hx - R * .7 + (k % 5) * R * .35, hy - R * (.5 + (k > 4 ? .35 : 0)), R * .06, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(hx + R * .1, hy - R * 1.2, R * .22, R * .12, -.4, 0, 7); H.ink(g, S.scarfCol || '#3a5a9a', 5); g.beginPath(); g.ellipse(hx + R * .38, hy - R * 1.24, R * .2, R * .1, .5, 0, 7); H.ink(g, S.scarfCol || '#3a5a9a', 5); };
  // a white headband with a peach crest on the forehead (Momotaro)
  H2.peachBand = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.0, hy - R * .42); g.quadraticCurveTo(hx, hy - R * .62, hx + R * 1.0, hy - R * .42); g.lineTo(hx + R * 1.0, hy - R * .22); g.quadraticCurveTo(hx, hy - R * .42, hx - R * 1.0, hy - R * .22); g.closePath(); H.ink(g, '#fbfaf2', 5);
    g.beginPath(); g.moveTo(hx, hy - R * .3); g.bezierCurveTo(hx - R * .26, hy - R * .36, hx - R * .22, hy - R * .7, hx, hy - R * .66); g.bezierCurveTo(hx + R * .22, hy - R * .7, hx + R * .26, hy - R * .36, hx, hy - R * .3); H.ink(g, '#f6a0a8', 4);
    g.beginPath(); g.ellipse(hx + R * .12, hy - R * .72, R * .1, R * .05, -.5, 0, 7); H.ink(g, '#5aa83a', 3);
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(hx + sd * R * 1.0, hy - R * .34); g.quadraticCurveTo(hx + sd * R * 1.4, hy - R * .1, hx + sd * R * 1.35, hy + R * .25); g.strokeStyle = '#fbfaf2'; g.lineWidth = R * .14; g.stroke(); }); };
  // a single big horn (blue oni)
  H2.oneHorn = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * .2, hy - R * .85); g.quadraticCurveTo(hx - R * .05, hy - R * 1.6, hx + R * .12, hy - R * 1.85); g.quadraticCurveTo(hx + R * .1, hy - R * 1.4, hx + R * .22, hy - R * .85); g.closePath(); H.ink(g, '#f2e6c8', 5); };
  // tiger-stripe loincloth over the hips (oni)
  T2.tiger = (g, S, H) => { const { torW, hip } = H, x0 = -torW * .58, x1 = torW * .58, y0 = hip - 36, y1 = hip + 70;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 * .9, y1); for (let k = 0; k <= 6; k++) g.lineTo(x1 * .9 - (x1 * 1.8) * k / 6, y1 - (k % 2) * 22); g.closePath(); H.ink(g, '#f2b23a', 6);
    g.strokeStyle = '#1a1214'; g.lineWidth = 9; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { const x = x0 + 20 + k * (x1 - x0 - 40) / 5; g.beginPath(); g.moveTo(x - 10, y0 + 8); g.quadraticCurveTo(x + 8, y0 + 30, x - 4, y0 + 52); g.stroke(); } };
  PAPER.oldWoman = P0({ skin: '#ecc4a0', build: 1.04, belly: .4, headS: 1.06, legH: 340, hair: { col: '#cfcdd2', style: 'bun' }, hat2d: 'scarf22', scarfCol: '#3a5a9a', face: { iris: '#2a1810', lashes: true, eyeS: .85 },
    layers: [{ type: 'shirt', col: '#3a4a6a', collar: true, pat: 'stripes', pat2: 'rgba(255,255,255,.15)' }], bottom: { col: '#3a4a6a' }, kilt: '#e8dcc0', sash: '#8a3a2a', shoes: '#c8a870' });
  PAPER.oldMan = P0({ skin: '#e2b08c', build: .9, headS: 1.0, legH: 470, hair: { col: '#e8e6ea', style: 'none' }, face: { iris: '#2a1810', beard: '#f2f0f4', brow: '#e8e6ea', browW: 1.6, eyeS: .8 },
    layers: [{ type: 'shirt', col: '#e8dcc0', collar: true }, { type: 'coat', col: '#7a5a3a', open: .3, len: .16, sleeve: 'long', pat: 'checker', pat2: 'rgba(30,20,10,.15)' }], bottom: { col: '#5a4a3a' }, satchel: '#8a6a3a', rope: '#c8a870', wraps: '#e8e0cc', shoes: '#c8a870' });
  PAPER.youngWife = Object.assign({}, PAPER.oldWoman, { skin: '#f6d8bc', belly: 0, build: .94, headS: 1.0, legH: 440, hair: { col: '#1a1214', style: 'bun' }, face: { iris: '#3a2010', lashes: true, blush: true, lips: '#d8505a' } });
  PAPER.youngHusband = Object.assign({}, PAPER.oldMan, { skin: '#eebc94', build: 1.04, legH: 480, hair: { col: '#16121a', style: 'tied' }, face: { iris: '#2a1810', brow: '#16121a', browW: 1.3 } });
  PAPER.babyMomo = P0({ skin: '#fbdcc4', build: .9, headS: 1.3, legH: 150, hair: { col: '#16121a', style: 'bun' }, face: { iris: '#2a1810', blush: true, eyeS: 1.25 },
    layers: [{ type: 'shirt', col: '#f6a8b0', collar: true, collarCol: '#fbf6ee', pat: 'dots', pat2: 'rgba(255,255,255,.6)' }], bottom: { col: '#f6a8b0' }, balloon: 1.2, shoes: '#fbdcc4' });
  PAPER.momotaro = P0({ skin: '#f2c8a2', build: 1.02, vshape: .3, headS: 1.04, legH: 450, hair: { col: '#16121a', style: 'tied' }, hat2d: 'peachBand', face: { iris: '#2a1810', brow: '#16121a', browW: 1.5 },
    layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }, { type: 'vest', col: '#f2864a', open: .35, sleeve: 'none', pat: 'dots', pat2: 'rgba(255,230,200,.5)', yoke: '#d8302e', yokeH: .16 }], bottom: { col: '#2a4a8a' }, balloon: 1.2, sash: '#f6c84a', wraps: '#fbfaf2', shoes: '#c8a870' });
  PAPER.oniRed = P0({ skin: '#d8402e', build: 1.18, vshape: .8, muscles: true, headS: .98, legH: 470, hair: { col: '#16121a', style: 'wild' }, hat2d: 'oniHorns', torso2d: 'tiger', face: { iris: '#f2c83a', brow: '#16121a', browW: 1.9, beard: '#16121a', noBlush: true },
    layers: [{ type: 'bare', col: '#d8402e', sleeve: 'none' }], bottom: { col: '#d8402e' }, wristbands: '#2a2a2a', shoes: '#d8402e' });
  PAPER.oniBlue = P0({ skin: '#3a6ac8', build: .9, headS: 1.04, legH: 520, hair: { col: '#16121a', style: 'long', len: 2.2 }, hat2d: 'oneHorn', torso2d: 'tiger', face: { iris: '#f2e23a', brow: '#16121a', browW: 1.4, noBlush: true, eyeS: 1.15 },
    layers: [{ type: 'bare', col: '#3a6ac8', sleeve: 'none' }, { type: 'vest', col: '#4a3a2a', open: .5, sleeve: 'none' }], bottom: { col: '#3a6ac8' }, shoes: '#3a6ac8' });
  PAPER.oniGreen = P0({ skin: '#5aa04a', build: 1.12, belly: .9, headS: 1.12, legH: 330, hair: { col: '#2a3a1a', style: 'short' }, hat2d: 'oniHorns', torso2d: 'tiger', face: { iris: '#f2c83a', brow: '#2a3a1a', noBlush: true, eyeS: .9 },
    layers: [{ type: 'bare', col: '#5aa04a', sleeve: 'none' }], bottom: { col: '#5aa04a' }, shoes: '#5aa04a' });
  PAPER.oniYellow = P0({ skin: '#e8c03a', build: .96, headS: .96, legH: 480, muscles: true, hair: { col: '#f6f4f0', style: 'wild' }, hat2d: 'oniHorns', torso2d: 'tiger', face: { iris: '#d8302e', brow: '#f6f4f0', browW: 1.6, noBlush: true },
    layers: [{ type: 'bare', col: '#e8c03a', sleeve: 'none' }], bottom: { col: '#e8c03a' }, wristbands: '#5a3a2a', shoes: '#e8c03a' });
  PAPER.teacher = P0({ skin: '#ecc4a0', build: 1.0, legH: 470, hair: { col: '#2a2228', style: 'short' }, face: { iris: '#2a1810', monocle: true, goatee: '#2a2228', brow: '#2a2228' },
    layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }, { type: 'jacket', col: '#2a2a34', open: .25, sleeve: 'long', collar: true, collarCol: '#1a1a22' }], bottom: { col: '#6a6a74' }, balloon: 1.15, sash: '#3a3a44', shoes: '#1a1416' });
  PAPER.pupilBoy = P0({ skin: '#f2cca8', build: .88, headS: 1.12, legH: 330, hair: { col: '#16121a', style: 'short' }, hat2d: 'copCap', hatCol: '#1e2a3a', face: { iris: '#2a1810', freckles: true },
    layers: [{ type: 'jacket', col: '#1e2a3a', open: 0, sleeve: 'long', placket: '#2a3a4a', buttons: '#e8c84a', collar: true, collarCol: '#1e2a3a' }], bottom: { col: '#1e2a3a' }, shoes: '#2a1e1a' });
  PAPER.pupilGirl = P0({ skin: '#f8dcc4', build: .86, headS: 1.12, legH: 320, hair: { col: '#1a1214', style: 'twintail' }, face: { iris: '#3a2010', lashes: true, blush: true },
    layers: [{ type: 'shirt', col: '#f2e8d8', collar: true, pat: 'flowers', pat2: 'rgba(200,90,110,.35)' }], bottom: { col: '#7a2a3a' }, balloon: 1.25, sash: '#7a2a3a', headband: '#d8302e', shoes: '#2a1e1a' });
})();

// ---- 'draw' actors: props and the three animal friends, in the hosts' ink style, base at (o.x, o.y)
// jp22Peach: a giant peach with a leaf; o.cut 0..1 splits it into two halves with a glow between; o.float bobs it on water; o.bite (0..1) takes a bite out
function jp22Peach(g, o) { const t = o.t || 0, cut = o.cut || 0, bob = o.float ? Math.sin(t * 2) * 8 : 0, rot = o.float ? Math.sin(t * 1.3) * .06 : 0;
  g.save(); g.translate(o.x, o.y - 110 + bob); g.scale(o.s || 1, o.s || 1); g.rotate(rot);
  if (cut > 0) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 160); gr.addColorStop(0, `rgba(255,246,200,${.9 * cut})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 160, 0, 7); g.fill(); }
  [-1, 1].forEach(sd => { g.save(); g.translate(sd * cut * 70, 0); g.rotate(sd * cut * .25); g.beginPath(); if (cut > 0) { g.moveTo(0, -104); g.bezierCurveTo(sd * 120, -110, sd * 130, 60, 0, 100); g.lineTo(0, -104); } else { g.moveTo(0, -104); g.bezierCurveTo(118, -110, 128, 70, 0, 102); g.bezierCurveTo(-128, 70, -118, -110, 0, -104); }
    const gr = g.createRadialGradient(-30, -30, 10, 0, 0, 130); gr.addColorStop(0, '#ffd8c0'); gr.addColorStop(.55, '#f8a8a0'); gr.addColorStop(1, '#e8707a'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#2a1414'; g.lineWidth = 6; g.stroke(); if (cut <= 0) return g.restore();
    g.fillStyle = '#fff0d0'; g.beginPath(); g.moveTo(0, -98); g.bezierCurveTo(sd * 30, -60, sd * 30, 60, 0, 96); g.closePath(); g.fill(); g.restore(); if (cut <= 0) return; });
  if (cut <= 0) { g.strokeStyle = 'rgba(200,80,90,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -100); g.bezierCurveTo(-20, -40, -20, 40, 0, 96); g.stroke(); }
  if (o.bite) { g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(96 - k * 6, -30 + k * 30, 34, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  g.save(); g.translate(14, -104); g.rotate(-.5); tsh(g, 'M0 0 C20 -40 70 -46 90 -20 C60 -6 30 0 0 0 Z', '#5aa83a', 5); g.restore(); tln(g, [6, -98, 12, -122], 7, '#6a4a2a');
  g.restore(); }
window.jp22Peach = jp22Peach;
// jp22Dango: three millet dumplings on a skewer (o.n left, 0..3), golden yellow with a soft shine
function jp22Dango(g, o) { const t = o.t || 0, n = o.n ?? 3; g.save(); g.translate(o.x, o.y - 20 + Math.sin(t * 2) * 5); g.scale(o.s || 1, o.s || 1); g.rotate(o.rot ?? -.35);
  tln(g, [0, 20, 0, -250], 9, '#c8a060'); for (let k = 0; k < n; k++) { const y = -40 - k * 64; tell(g, 0, y, 38, 34, '#f2d06a', 6); tell(g, -12, y - 12, 10, 6, 'rgba(255,255,255,.75)', 0); for (let d = 0; d < 6; d++) tell(g, -20 + (d % 3) * 18, y + 6 + Math.floor(d / 3) * 12, 2.5, 2.5, 'rgba(160,110,40,.6)', 0); }
  g.restore(); }
window.jp22Dango = jp22Dango;
// jp22Treasure: a cart heaped with gold coins, a coral branch, a lucky mallet and silk rolls, sparkling
function jp22Treasure(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale(o.s || 1, o.s || 1);
  tell(g, -110, -26, 30, 30, '#5a3a22', 6); tell(g, 110, -26, 30, 30, '#5a3a22', 6); tsh(g, 'M-170 -40 L170 -40 L150 -120 L-150 -120 Z', '#8a5a34', 6);
  for (let k = 0; k < 14; k++) tell(g, -120 + (k % 7) * 40, -130 - Math.floor(k / 7) * 24, 22, 12, '#f2c83a', 4);
  tsh(g, 'M60 -150 C50 -200 90 -230 70 -270 M70 -210 C100 -220 110 -250 100 -270', null, 0); tln(g, [60, -150, 66, -210, 74, -262], 12, '#e8504a'); tln(g, [66, -200, 100, -240], 9, '#e8504a'); tln(g, [62, -180, 34, -224], 8, '#e8504a');
  tsh(g, 'M-90 -150 L-40 -150 L-40 -200 L-90 -200 Z', '#c8302e', 5); tln(g, [-65, -150, -65, -110], 10, '#8a5a34');
  for (let k = 0; k < 5; k++) { const a = t * 2 + k * 1.26, x = Math.cos(a) * 140, y = -170 + Math.sin(a) * 60; tln(g, [x - 10, y, x + 10, y], 4, '#fff6c0'); tln(g, [x, y - 10, x, y + 10], 4, '#fff6c0'); }
  g.restore(); }
window.jp22Treasure = jp22Treasure;
// jp22Book: an open Meiji-era school reader: a woodblock picture of the baby in the split peach on one page, kana text on the other
function jp22Book(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y - 10); g.scale(o.s || 1, o.s || 1);
  tsh(g, 'M-230 0 L0 14 L230 0 L230 -250 L0 -236 L-230 -250 Z', '#f4ead0', 6); tln(g, [0, 14, 0, -236], 4, '#b8a888');
  tsh(g, 'M-200 -30 L-30 -22 L-30 -214 L-200 -222 Z', '#fbf4e0', 3);
  jp22Peach(g, { x: -115, y: -40, s: .62, cut: 1, t }); tell(g, -115, -112, 22, 22, '#fbdcc4', 4); tell(g, -122, -114, 3, 3, '#1a1214', 0); tell(g, -108, -114, 3, 3, '#1a1214', 0);
  g.fillStyle = '#2a1e1a'; g.font = 'bold 30px serif'; ['ももたろう', 'むかしむかし', 'おじいさんと', 'おばあさんが'].forEach((s, i) => { g.save(); g.translate(190 - i * 44, -214); for (let k = 0; k < s.length; k++) g.fillText(s[k], -14, 30 + k * 34); g.restore(); });
  g.restore(); }
window.jp22Book = jp22Book;
// jp22Dog: a white-and-orange village dog, sitting or trotting (o.run), tail wagging, tongue out when happy
function jp22Dog(g, o) { const t = o.t || 0, run = o.run ? 1 : 0, ph = t * (run ? 12 : 3), bob = run ? Math.abs(Math.sin(ph)) * -14 : Math.sin(t * 2) * 3;
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); const OR = '#e8964a', W = '#fbf6ec';
  g.fillStyle = 'rgba(20,10,10,.25)'; g.beginPath(); g.ellipse(0, 2, 90, 10, 0, 0, 7); g.fill(); g.translate(0, bob);
  [[-50, .4], [40, -.4]].forEach(([x, a], i) => { const sw = run ? Math.sin(ph + i * 3) * .6 : 0; g.save(); g.translate(x, -40); g.rotate(sw); ttube(g, 0, 0, 0, 40, 22, 18, i ? OR : W, 5); g.restore(); });
  g.save(); g.translate(-70, -80); g.rotate(-.8 + Math.sin(t * (o.happy ? 14 : 4)) * .35); tsh(g, 'M0 0 C-30 -30 -20 -70 10 -60 C0 -40 6 -20 14 0 Z', OR, 5); g.restore();
  tsh(g, 'M-80 -50 C-90 -110 40 -120 70 -80 C80 -50 40 -36 -60 -40 Z', OR, 6); tsh(g, 'M-30 -44 C-20 -70 40 -76 60 -60 C50 -42 0 -36 -30 -44 Z', W, 0);
  [[-30, -.2], [54, .3]].forEach(([x, a], i) => { const sw = run ? Math.sin(ph + i * 3 + 1.5) * .6 : 0; g.save(); g.translate(x, -46); g.rotate(sw); ttube(g, 0, 0, 0, 44, 22, 18, W, 5); g.restore(); });
  g.save(); g.translate(70, -100); tsh(g, 'M-40 10 C-46 -40 30 -50 44 -20 C66 -16 70 4 52 12 C30 24 -30 30 -40 10 Z', OR, 6); tsh(g, 'M10 4 C20 -10 54 -14 62 0 C50 14 20 18 10 4 Z', W, 0);
  tsh(g, 'M-30 -26 L-20 -66 L0 -34 Z', OR, 5); tsh(g, 'M0 -36 L20 -70 L30 -30 Z', OR, 5); tell(g, 62, -4, 7, 6, '#1a1214', 0); tell(g, 14, -14, 6, 7, '#1a1214', 0); tell(g, 16, -16, 2, 2, '#fff', 0);
  if (o.happy) tsh(g, 'M40 10 Q46 34 34 36 Q28 24 30 12 Z', '#e8506a', 3); g.restore(); g.restore(); }
window.jp22Dog = jp22Dog;
// jp22Monkey: a brown macaque with a red face, sitting with a dumpling or hopping (o.hop)
function jp22Monkey(g, o) { const t = o.t || 0, hop = o.hop ? Math.max(0, Math.sin(t * 7)) * -50 : Math.sin(t * 2.4) * 3; const BR = '#8a5a3a', FC = '#e8706a';
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); g.fillStyle = 'rgba(20,10,10,.25)'; g.beginPath(); g.ellipse(0, 2, 60, 9, 0, 0, 7); g.fill(); g.translate(0, hop);
  g.save(); g.translate(-30, -50); g.rotate(-.6 + Math.sin(t * 3) * .2); tln(g, [0, 0, -40, -10, -50, -50], 12, BR); g.restore();
  tsh(g, 'M-46 0 C-60 -70 60 -70 46 0 Z', BR, 6); tsh(g, 'M-24 -8 C-28 -44 28 -44 24 -8 Z', '#d8b088', 0);
  [-1, 1].forEach(sd => { g.save(); g.translate(sd * 40, -44); g.rotate(sd * (o.wave && sd > 0 ? -2.2 + Math.sin(t * 9) * .4 : .4)); ttube(g, 0, 0, 0, 50, 18, 14, BR, 5); g.restore(); });
  g.save(); g.translate(0, -100); tell(g, 0, 0, 52, 46, BR, 6); tell(g, -50, 0, 16, 18, FC, 5); tell(g, 50, 0, 16, 18, FC, 5); tsh(g, 'M-34 -6 C-36 -34 36 -34 34 -6 C34 26 -34 26 -34 -6 Z', FC, 4);
  tell(g, -14, -8, 6, 7, '#1a1214', 0); tell(g, 14, -8, 6, 7, '#1a1214', 0); tln(g, [-12, 12, 0, 18, 12, 12], 4); g.restore(); g.restore(); }
window.jp22Monkey = jp22Monkey;
// jp22Pheasant: a green pheasant with a red face patch and a long barred tail; o.fly flaps the wings
function jp22Pheasant(g, o) { const t = o.t || 0, fl = o.fly ? Math.sin(t * 16) : 0; const GR = '#2a7a5a', BL = '#2a4a8a';
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); if (!o.fly) { g.fillStyle = 'rgba(20,10,10,.25)'; g.beginPath(); g.ellipse(0, 2, 70, 9, 0, 0, 7); g.fill(); tln(g, [-8, -40, -10, 0], 5, '#c8964a'); tln(g, [10, -40, 12, 0], 5, '#c8964a'); }
  g.save(); g.translate(-50, -60); g.rotate(.25 + Math.sin(t * 2) * .05); tsh(g, 'M0 0 L-170 20 L-174 32 L0 12 Z', '#a8844a', 4); for (let k = 1; k < 7; k++) tln(g, [-k * 24, 3 + k * 2.4, -k * 24 + 2, 13 + k * 2.6], 4, '#4a3420'); g.restore();
  tsh(g, 'M-60 -60 C-60 -100 30 -110 50 -80 C60 -50 20 -34 -40 -40 Z', GR, 6); g.save(); g.translate(-10, -76); g.rotate(-.3 - fl * .9); tsh(g, 'M0 0 C-30 -40 -80 -40 -90 -10 C-60 -6 -30 4 0 0 Z', '#3a8a6a', 5); g.restore();
  g.save(); g.translate(50, -96); tsh(g, 'M-14 20 C-20 -24 10 -40 26 -22 C36 -6 20 24 -14 20 Z', BL, 5); tsh(g, 'M0 -18 C10 -30 26 -22 22 -4 C14 4 2 -2 0 -18 Z', '#d8302e', 3);
  tsh(g, 'M24 -12 L44 -6 L24 0 Z', '#e8c050', 3); tell(g, 12, -14, 4, 4, '#1a1214', 0); tln(g, [-12, 14, 14, 14], 6, '#fbf6ec'); g.restore(); g.restore(); }
window.jp22Pheasant = jp22Pheasant;
// jp22Banner: Momotaro's tall flag, "日本一" (best in Japan) with a peach crest, fluttering
function jp22Banner(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale(o.s || 1, o.s || 1); tln(g, [0, 0, 0, -420], 10, '#6a4a2a');
  g.beginPath(); g.moveTo(6, -410); for (let k = 0; k <= 10; k++) g.lineTo(86 + Math.sin(t * 5 + k * .7) * 8, -410 + k * 30); g.lineTo(6, -110); g.closePath(); g.fillStyle = '#fbfaf2'; g.fill(); g.strokeStyle = '#2a1414'; g.lineWidth = 5; g.stroke();
  tell(g, 46, -370, 20, 18, '#f6a0a8', 4); g.fillStyle = '#1a1214'; g.font = 'bold 46px serif'; ['日', '本', '一'].forEach((c, i) => g.fillText(c, 24, -290 + i * 56)); g.restore(); }
window.jp22Banner = jp22Banner;
