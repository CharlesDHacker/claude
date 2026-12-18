// JP20 in the paper-doll style: the people of the Tale of the Bamboo Cutter (10th century). Original designs for this channel.
// bambooCutter: a small old man, grey topknot, white chin beard, a straw-brown work kimono with a rope belt, straw sandals
// oldWife: a small old woman, grey bun, an indigo kimono with a cream apron
// moonPrincess: very long glossy black hair, layered court robes (pink under lilac with flowers), a red skirt; serene
// princeA..princeE: five different suitors: the dandy, the rich one, the sailor, the warrior, the scholar (see the notes above their definitions)
// emperor: a tall black court cap, a black robe with gold, a white under-robe
// archer, archer1..archer7: palace guards, one army but eight different kits (armour coat, bare-armed vest, short archer's jacket, officer with cape, shoulder plates, heavy coat, footman, sergeant)
// moonEnvoy: moon people in shining white robes with pale-blue sashes and silver hair
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  PAPER.bambooCutter = P0({ skin: '#e8c09c', build: .92, legH: 400, hair: { col: '#cfcdd2', style: 'bun' }, face: { iris: '#2a1810', beard: '#ecebef', brow: '#cfcdd2', browW: 1.4 },
    layers: [{ type: 'shirt', col: '#e8dcc0', collar: true }, { type: 'coat', col: '#a8834e', open: .2, len: .1, pat: 'checker', pat2: 'rgba(80,50,20,.18)' }], bottom: { col: '#8a6a40' }, sash: '#5a3a1e', shoes: '#c8a870' });
  PAPER.oldWife = P0({ skin: '#ecc8a8', build: .9, legH: 390, hair: { col: '#d8d6dc', style: 'bun' }, face: { iris: '#2a1810', lashes: true },
    layers: [{ type: 'shirt', col: '#f2ecde', collar: true }, { type: 'coat', col: '#3a4a7a', open: .2, len: .08, pat: 'dots', pat2: 'rgba(220,230,255,.3)' }], bottom: { col: '#2a3a5a' }, sash: '#e8dcc0', shoes: '#c8a870' });
  PAPER.moonPrincess = P0({ skin: '#fbeee6', build: .92, headS: 1.04, legH: 440, hair: { col: '#0e0a14', style: 'long', len: 4.6, fringe: .06 }, face: { iris: '#3a2030', lashes: true, lips: '#d8506a' },
    layers: [{ type: 'shirt', col: '#f6c6d8', collar: true }, { type: 'coat', col: '#b89ae0', open: .35, len: .02, pat: 'flowers', pat2: 'rgba(255,240,250,.7)' }], bottom: { col: '#d8303e' }, balloon: 1.15, shoes: '#fbf6ee' });
  // five suitors, five different men (builds kept natural: the difference is height, shape, clothes, hat, face and what they carry)
  //   A the dandy: tall and slim, long loose hair and earrings, an open short jacket with a cape, no cap
  //   B the rich one (fakes the jewel): short and round, a gold robe to the floor, court cap, goatee
  //   C the sailor (sails into the storm): stocky, rolled sleeves, a quiver strap, rope belt, baggy trousers, a straw hat, stubble beard
  //   D the warrior: broad shoulders, bare arms in an armour vest and armour skirt, headband, full beard, a sword
  //   E the scholar: thin and neat, a long closed robe with wide sleeves, tall court cap, a monocle
  PAPER.princeA = P0({ skin: '#f8dcc4', build: .96, headS: 1.0, legH: 500, hair: { col: '#2a1a14', style: 'long', len: 3.0 }, face: { iris: '#4a2a1a', lashes: true, blush: true, earrings: '#e8b84a' },
    layers: [{ type: 'shirt', col: '#e8f2ee', collar: true, sleeve: 'long' }, { type: 'jacket', col: '#2a7a6a', open: .55, sleeve: 'short', cuffRoll: true, collar: true, collarCol: '#1e4a40' }],
    bottom: { col: '#d8d0bc' }, balloon: 1.0, necklace: '#e8b84a', cape: { col: '#1e4a40', len: .3 }, belt: '#3a2a1a', sash: null, shoes: '#3a2a1a' });
  PAPER.princeB = P0({ skin: '#f0c8a4', build: 1.1, headS: 1.04, legH: 400, belly: .8, hair: { col: '#16121a', style: 'short' }, hat2d: 'eboshi', face: { iris: '#2a1810', goatee: '#16121a', brow: '#16121a' },
    layers: [{ type: 'shirt', col: '#fbf6ea', collar: true }, { type: 'coat', col: '#c89a2a', open: .2, len: .01, sleeve: 'kinu', pat: 'checker', pat2: 'rgba(255,240,200,.35)' }], bottom: { col: '#6a4a1a' }, balloon: 1.2, sash: '#d8302e', shoes: '#16121a' });
  PAPER.princeC = P0({ skin: '#d8a47e', build: 1.08, headS: 1.0, legH: 430, hair: { col: '#16121a', style: 'wild' }, hat2d: 'straw', face: { iris: '#1a1a2a', beard: '#2a2224', brow: '#16121a', browW: 1.5, noBlush: true },
    layers: [{ type: 'shirt', col: '#3a7ac8', collar: true, sleeve: 'short', cuffRoll: true, pat: 'stripes', pat2: 'rgba(255,255,255,.35)' }], bottom: { col: '#e8dcc0' }, balloon: 1.3, rope: '#e8b830', bandolier: '#8a5a2a', wraps: '#d8d0bc', shoes: '#8a6a3a' });
  PAPER.princeD = P0({ skin: '#e2b08c', build: 1.12, vshape: .7, headS: .96, legH: 470, muscles: true, hair: { col: '#16121a', style: 'tied' }, headband: '#d8302e', face: { iris: '#3a2a10', beard: '#16121a', brow: '#16121a', browW: 1.7, scar: 1, noBlush: true },
    layers: [{ type: 'bare', col: '#e2b08c', sleeve: 'none' }, { type: 'vest', col: '#6a2a6a', open: .15, sleeve: 'none', yoke: '#2a1a2a', yokeH: .3 }], bottom: { col: '#2a1a2a' }, kilt: '#4a2a4a', wristbands: '#2a1a2a', wraps: '#d8d0bc', shoes: '#2a1e1a' });
  PAPER.princeE = P0({ skin: '#f0ccaa', build: .95, headS: 1.06, legH: 470, hair: { col: '#4a3a3a', style: 'short' }, hat2d: 'eboshi', face: { iris: '#2a1810', freckles: true, monocle: true, brow: '#4a3a3a' },
    layers: [{ type: 'shirt', col: '#24305a', collar: true }, { type: 'coat', col: '#a8482a', open: 0, len: .02, sleeve: 'wide', pat: 'clouds', pat2: 'rgba(255,230,200,.3)', band: '#f2c84a' }], bottom: { col: '#5a2a1a' }, balloon: 1.1, sash: '#f2c84a', shoes: '#16121a' });
  PAPER.emperor = P0({ skin: '#f2d2b6', build: 1.08, legH: 470, hair: { col: '#16121a', style: 'short' }, hat2d: 'eboshi', face: { iris: '#2a1810', goatee: '#16121a', brow: '#16121a' },
    layers: [{ type: 'shirt', col: '#fbf8f2', collar: true }, { type: 'coat', col: '#1a1620', open: .3, len: .02, pat: 'clouds', pat2: 'rgba(232,184,74,.55)' }], bottom: { col: '#fbf8f2' }, balloon: 1.2, sash: '#e8b84a', shoes: '#16121a' });
  // the palace guards: one kit (armour coat with lacing, dark leggings, shin wraps) but every man his own body, face, hair and colours
  const GH = ['#16121a', '#16121a', '#2a1a14', '#16121a', '#3a2a22', '#16121a', '#4a3426', '#16121a'];
  const GK = [
    // 0 laced armour coat, helmet, wide sleeves
    { hat2d: 'helmet', layers: [{ type: 'shirt', col: '#2a2a34', collar: true }, { type: 'coat', col: '#8a3a2a', open: 0, len: .1, sleeve: 'wide', pat: 'checker', pat2: 'rgba(232,184,74,.35)' }], bottom: { col: '#2a2a34' }, sash: '#e8b84a', wraps: '#d8d0bc' },
    // 1 big spearman: bare arms, sleeveless armour vest with bands, armour skirt, red headband
    { headband: '#c8302a', layers: [{ type: 'bare', col: '#d49a72', sleeve: 'none' }, { type: 'vest', col: '#6a2a22', open: .1, sleeve: 'none', bands: '#e8b84a' }], bottom: { col: '#3a3026' }, kilt: '#4a2a1e', wristbands: '#3a2a22', wraps: '#d8d0bc', shinW: 22 },
    // 2 young archer: short jacket, quiver strap and satchel, narrow trousers
    { layers: [{ type: 'shirt', col: '#e8e0cc', collar: true, sleeve: 'long' }, { type: 'jacket', col: '#2a3a5a', open: .4, sleeve: 'short', cuffRoll: true }], bottom: { col: '#24283a' }, balloon: .95, bandolier: '#8a5a2a', satchel: '#5a4030', belt: '#3a2a22' },
    // 3 helmeted officer: long coat with a red cape
    { hat2d: 'helmet', layers: [{ type: 'shirt', col: '#2a2a34', collar: true }, { type: 'coat', col: '#4a4a2a', open: .15, len: .06, sleeve: 'long', placket: '#e8b84a', buttons: '#e8b84a' }], bottom: { col: '#2a2a34' }, cape: { col: '#a8231a', len: .2 }, sash: '#c8502a' },
    // 4 shoulder plates and chest pouches over a padded shirt, armour skirt
    { layers: [{ type: 'shirt', col: '#5a4a3a', collar: true, sleeve: 'long' }, { type: 'vest', col: '#8a3a2a', open: 0, sleeve: 'none', yoke: '#2a2a34', yokeH: .34, pouches: '#6a2a22' }], bottom: { col: '#3a3026' }, kilt: '#2a2a34', wraps: '#d8d0bc' },
    // 5 heavy helmet: closed coat with a collar, big cuffs, thick shins
    { hat2d: 'helmet', layers: [{ type: 'shirt', col: '#24283a', collar: true }, { type: 'coat', col: '#2a3a5a', open: 0, len: .14, sleeve: 'wide', collar: true, collarCol: '#e8b84a', pat: 'stripes', pat2: 'rgba(232,184,74,.3)' }], bottom: { col: '#24283a' }, cuffs: '#d8d0bc', shinW: 22, sash: '#d8d0bc' },
    // 6 footman: rolled sleeves, headband, rope belt, straw-coloured hakama
    { layers: [{ type: 'shirt', col: '#5a2a3a', collar: true, sleeve: 'short', cuffRoll: true }], bottom: { col: '#c8b088' }, balloon: 1.2, headband: '#d8c8a0', rope: '#e8b830', wraps: '#d8d0bc' },
    // 7 helmeted sergeant: buttoned jacket, armour skirt, shoulder strap
    { hat2d: 'helmet', layers: [{ type: 'shirt', col: '#2a2a34', collar: true }, { type: 'jacket', col: '#6a2a22', open: 0, sleeve: 'long', placket: '#2a2a34', buttons: '#e8b84a', collar: true, collarCol: '#2a2a34' }], bottom: { col: '#2a2a34' }, kilt: '#3a2a1a', bandolier: '#d8d0bc' }];
  const GB = [['#e8b88e', 1.04, 1.0, 'short', {}, {}], ['#d49a72', 1.12, .97, 'wild', { beard: '#16121a', browW: 1.7 }, { vshape: .7, muscles: true }], ['#f2cca8', .96, 1.03, 'tied', { freckles: true }, {}],
    ['#c88e66', 1.06, 1.0, 'short', { goatee: '#16121a', scar: 1 }, {}], ['#ecc09a', 1.1, 1.02, 'bun', { eyeS: .85, browW: 1.5 }, { belly: .7 }], ['#deae86', 1.1, .98, 'short', { beard: '#2a2224' }, { vshape: .5 }],
    ['#f0c8a2', .98, 1.04, 'wild', { eyeS: 1.15 }, {}], ['#cf9a70', 1.08, 1.0, 'tied', { goatee: '#16121a', browW: 1.5 }, { belly: .5 }]];
  GB.forEach(([skin, build, headS, hs, face, body], i) => { PAPER[i ? 'archer' + i : 'archer'] = P0(Object.assign({ skin, build, headS, legH: 440 + (i * 37) % 50, hair: { col: GH[i], style: hs, len: 2.4 },
    face: Object.assign({ iris: ['#2a1810', '#1a1a2a', '#3a2a10'][i % 3], brow: GH[i] }, face), shoes: '#3a2a22' }, body, GK[i])); });
  PAPER.moonEnvoy = P0({ skin: '#f6f0f8', build: .95, legH: 450, hair: { col: '#dcdce8', style: 'long', len: 3.6 }, face: { iris: '#6a8ac8', lashes: true },
    layers: [{ type: 'shirt', col: '#ffffff', collar: true }, { type: 'coat', col: '#eef2ff', open: .3, len: .02, pat: 'clouds', pat2: 'rgba(150,180,255,.45)' }], bottom: { col: '#f6f8ff' }, balloon: 1.2, sash: '#9ab8f0', shoes: '#f6f8ff' });
})();

// ---- 'draw' props (A.type 'draw', A.fn), drawn in the hosts' ink style, base at (o.x, o.y), about 200 px tall
const jp20Glow = (g, x, y, r, col, a) => { return;   // off: a soft glow on a cut-out card gets a dark rim from the card's edge; the sparkles and scene lights carry the magic
   const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// jp20Potion: the elixir of eternal life: a small white porcelain jar with blue waves, a red cord and a gold stopper, glowing (o.glow)
function jp20Potion(g, o) { const t = o.t || 0, gl = o.glow ?? 1, bob = Math.sin(t * 2.4) * 6 * (o.float ?? 1);
  g.save(); g.translate(o.x, o.y - 20 + bob); g.scale(o.s || 1, o.s || 1);
  if (gl > 0 && o.sparkle) { jp20Glow(g, 0, -90, 150, 'rgba(255,236,160,A)', .55 * gl); for (let k = 0; k < 8; k++) { const a = k * .785 + t * .6, r = 90 + 14 * Math.sin(t * 3 + k); g.save(); g.translate(Math.cos(a) * r, -90 + Math.sin(a) * r); g.rotate(t * 2 + k); g.fillStyle = `rgba(255,246,200,${.8 * gl})`; g.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? 3 : 10; g.lineTo(Math.cos(i * .785) * rr, Math.sin(i * .785) * rr); } g.fill(); g.restore(); } }
  tsh(g, 'M-46 0 C-70 -40 -66 -110 -30 -130 L-22 -150 L22 -150 L30 -130 C66 -110 70 -40 46 0 Z', '#fbf8f2', 6);
  g.save(); g.clip(path('M-46 0 C-70 -40 -66 -110 -30 -130 L-22 -150 L22 -150 L30 -130 C66 -110 70 -40 46 0 Z')); for (let r = 0; r < 3; r++) tln(g, [-70, -30 - r * 26, -40, -42 - r * 26, -10, -30 - r * 26, 20, -42 - r * 26, 50, -30 - r * 26, 80, -42 - r * 26], 6, '#3a62c8');
  g.fillStyle = 'rgba(120,130,170,.22)'; g.fillRect(14, -160, 60, 170); g.restore();
  tsh(g, 'M-26 -150 L26 -150 L22 -176 L-22 -176 Z', '#e8b84a', 5); tell(g, 0, -182, 14, 10, '#f2c84a', 5);
  tln(g, [-30, -134, 0, -126, 30, -134], 7, '#d8302e'); tln(g, [24, -132, 36, -104], 6, '#d8302e'); tln(g, [-24, -132, -32, -100], 6, '#d8302e');
  g.restore(); }
window.jp20Potion = jp20Potion;
// jp20Letter: a folded court letter tied with a purple cord and a crescent-moon seal; o.burn 0..1 chars it from the bottom
function jp20Letter(g, o) { const t = o.t || 0, bob = Math.sin(t * 2.1) * 5 * (o.float ?? 1), bn = o.burn || 0;
  g.save(); g.translate(o.x, o.y - 30 + bob); g.scale(o.s || 1, o.s || 1); g.rotate(-.12 + Math.sin(t * 1.6) * .05);
  if (o.glow) jp20Glow(g, 0, -80, 140, 'rgba(220,230,255,A)', .45 * o.glow);
  tsh(g, 'M-90 0 L90 0 L96 -150 L-84 -156 Z', '#fbf4e4', 6); tsh(g, 'M-84 -156 L6 -96 L96 -150', null, 5);
  for (let r = 0; r < 4; r++) tln(g, [-60 + r * 34, -20, -58 + r * 34, -80], 4, 'rgba(60,50,60,.55)');
  tln(g, [-90, -60, 96, -66], 9, '#7a3a9a'); tell(g, 6, -62, 22, 22, '#3a4a8a', 5); g.fillStyle = '#f6e8a8'; g.beginPath(); g.arc(4, -62, 13, .6, 5.7); g.arc(10, -62, 10, 5.4, .9, true); g.fill();
  if (bn > 0) { const h = 160 * bn; g.save(); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, -h - 20); gr.addColorStop(0, 'rgba(30,16,12,1)'); gr.addColorStop(.8, 'rgba(120,50,20,.9)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(-110, -h - 20, 220, h + 30); g.restore();
    for (let k = 0; k < 5; k++) { const x = -70 + k * 34, fh = 40 + 20 * Math.sin(t * 13 + k * 2); tsh(g, `M${x - 14} ${-h + 4} Q${x - 10} ${-h - fh * .6} ${x} ${-h - fh} Q${x + 10} ${-h - fh * .6} ${x + 14} ${-h + 4} Z`, '#ffb43a', 3); } }
  g.restore(); }
window.jp20Letter = jp20Letter;
// jp20Jewel: the dragon's jewel: a big swirling sea-green orb with a gold claw mount; o.fake = 1 makes it a dull painted fake, o.crack 0..1 splits it
function jp20Jewel(g, o) { const t = o.t || 0, fk = o.fake || 0, cr = o.crack || 0, bob = Math.sin(t * 2) * 5;
  g.save(); g.translate(o.x, o.y + bob); g.scale(o.s || 1, o.s || 1);
  if (!fk) jp20Glow(g, 0, -110, 170, 'rgba(120,255,220,A)', .5);
  [-1, 0, 1].forEach(s => { tsh(g, `M${s * 30} -10 C${s * 46} -40 ${s * 60} -70 ${s * 56} -100 L${s * 44} -92 C${s * 40} -64 ${s * 22} -40 ${s * 10} -14 Z`, '#e8b84a', 5); });
  tsh(g, 'M-50 0 L50 0 L40 -24 L-40 -24 Z', '#c8902a', 5);
  const R = 70; g.save(); g.translate(0, -108); if (cr > 0) g.rotate(cr * .1); tell(g, 0, 0, R, R, fk ? '#7aa08a' : '#3ad8b4', 6);
  g.save(); g.beginPath(); g.arc(0, 0, R - 3, 0, 7); g.clip(); if (!fk) { g.rotate(t * .8); for (let k = 0; k < 3; k++) { g.rotate(2.1); tln(g, [-50, 30, -10, -10, 30, 10, 60, -30], 10, 'rgba(230,255,250,.6)'); } } else { g.fillStyle = 'rgba(90,70,50,.3)'; [[20, 10, 26], [-30, -20, 18], [10, -40, 12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); tln(g, [-60, 20, 60, 14], 5, 'rgba(255,255,255,.4)'); }
  g.restore(); tell(g, -24, -26, 16, 10, 'rgba(255,255,255,.85)', 0);
  if (cr > 0) { tln(g, [-10, -R, 6, -30, -14, 0, 10, 30, -4, R * cr], 6, '#1a1214'); tln(g, [6, -30, 40, -20], 5, '#1a1214'); }
  g.restore();
  if (fk && o.paint) { tln(g, [60, -60, 110, -20], 10, '#8a5a2a'); tsh(g, 'M104 -26 L124 -10 L116 -2 L96 -18 Z', '#3ad8b4', 4); }
  g.restore(); }
window.jp20Jewel = jp20Jewel;
// jp20Robe: the heavenly feather robe: white feathers shading to pale rainbow, floating and rippling, sparkling
function jp20Robe(g, o) { const t = o.t || 0, fl = o.float ?? 1;
  g.save(); g.translate(o.x, o.y - 10 + Math.sin(t * 1.8) * 8 * fl); g.scale(o.s || 1, o.s || 1);
  jp20Glow(g, 0, -110, 190, 'rgba(230,236,255,A)', .5);
  const W = (x) => Math.sin(t * 3 + x * .04) * 10 * fl;
  tsh(g, `M-40 -200 C-90 -190 -140 -150 -150 ${-60 + W(-150)} C-140 ${-20 + W(-120)} -110 ${10 + W(-100)} -70 ${8 + W(-70)} L70 ${8 + W(70)} C110 ${10 + W(100)} 140 ${-20 + W(120)} 150 ${-60 + W(150)} C140 -150 90 -190 40 -200 Z`, '#fbfbff', 6);
  const cols = ['rgba(255,190,200,.55)', 'rgba(255,230,170,.55)', 'rgba(180,240,210,.55)', 'rgba(170,210,255,.55)', 'rgba(210,190,255,.55)'];
  for (let r = 0; r < 5; r++) for (let k = -4 + (r % 2) * .5; k <= 4; k++) { const x = k * 32, y = -160 + r * 34 + W(x) * .6; tsh(g, `M${x} ${y} q-14 22 0 40 q14 -18 0 -40 Z`, cols[(r + Math.round(k) + 9) % 5], 2.4); }
  tsh(g, 'M-40 -200 Q0 -170 40 -200 Q0 -150 -40 -200 Z', '#e8ecff', 4);
  for (let k = 0; k < 7; k++) { const a = k * .9 + t * .7, rr = 120 + 20 * Math.sin(t * 2.6 + k); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(Math.cos(a) * rr, -110 + Math.sin(a) * rr * .8, 4 + 3 * Math.sin(t * 5 + k), 0, 7); g.fill(); }
  g.restore(); }
window.jp20Robe = jp20Robe;
