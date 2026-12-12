// JP18 cast: Watanabe no Tsuna, the woman on the bridge, the demon Ibaraki-doji (and its severed arm), Tsuna's "aunt",
// a shrine maiden, and present-day visitors dressed for a Kyoto autumn (long sleeves, knitwear, coats, a rented kimono).

// Tsuna wears his tachi slung edge-down at the left hip: draw the scabbard and hilt behind the body (only the part outside the silhouette shows)
function tachiHipT(g, L, G, o, t) { if (o.noScabbard) return; g.save(); g.translate(G.sw * .3, G.waist + 20); g.rotate(.95);
  tsh(g, 'M-20 -10 Q160 4 380 30 L384 46 Q160 22 -20 10 Z', '#1a1214', 4); [60, 150].forEach(x => { tsh(g, `M${x - 10} -12 L${x + 10} -10 L${x + 10} 16 L${x - 10} 14 Z`, '#c8a040', 3); tln(g, [x, 14, x - 20, 70], 3, '#7a2a2a'); });
  tsh(g, 'M372 26 L392 30 L392 50 L372 46 Z', '#c8a040', 3);
  if (!o.hold) { tsh(g, 'M-24 -22 Q-28 -2 -24 20 L-16 20 Q-20 0 -16 -22 Z', '#2a2626', 3); g.save(); g.translate(-26, 0); g.rotate(Math.PI / 2 + .06); tsh(g, 'M-9 0 L9 0 L8 130 L-8 130 Z', '#efe8d8', 3); for (let y = 6; y < 124; y += 18) tsh(g, `M-9 ${y} L0 ${y + 9} L9 ${y} L9 ${y + 6} L0 ${y + 15} L-9 ${y + 6} Z`, '#1e1a22', 0); tsh(g, 'M-10 128 L10 128 L9 142 L-9 142 Z', '#c8a040', 3); g.restore(); }
  g.restore(); }
// tate-eboshi worn by Heian men outside of armour
function eboshiTallT(g, L, rx, ry, o, t) { tsh(g, `M${-rx * .7} ${-ry * .62} C${-rx * .8} ${-ry * 2.0} ${rx * .1} ${-ry * 2.5} ${rx * .66} ${-ry * 1.9} L${rx * .7} ${-ry * .62} Z`, '#141216', 5); tln(g, [-rx * .3, -ry * 1.2, rx * .3, -ry * 1.75], 3, 'rgba(255,255,255,.28)'); tln(g, [-rx * .72, -ry * .7, rx * .72, -ry * .7], 4, '#2a2a30'); }
// knit beanie and a hair clip for the modern extras
function beanieT(g, L, rx, ry, o, t) { tsh(g, `M${-rx * 1.0} ${-ry * .42} C${-rx * 1.0} ${-ry * 1.4} ${rx * 1.0} ${-ry * 1.4} ${rx * 1.0} ${-ry * .42} Z`, L.cap || '#c8342a', 5); for (let k = -3; k <= 3; k++) tln(g, [k * rx * .26, -ry * .5, k * rx * .2, -ry * 1.1], 2.4, 'rgba(0,0,0,.2)'); tsh(g, `M${-rx * 1.04} ${-ry * .5} L${rx * 1.04} ${-ry * .5} L${rx * 1.02} ${-ry * .3} L${-rx * 1.02} ${-ry * .3} Z`, L.capD || '#a82a22', 4); }
// the aunt's simple hood-cloth (worn over a white bun)
function veilT(g, L, rx, ry, o, t) { tsh(g, `M${-rx * 1.08} ${ry * .2} C${-rx * 1.2} ${-ry * 1.5} ${rx * 1.2} ${-ry * 1.5} ${rx * 1.08} ${ry * .2} L${rx * .9} ${ry * .1} C${rx * .9} ${-ry * 1.0} ${-rx * .9} ${-ry * 1.0} ${-rx * .9} ${ry * .1} Z`, L.veil || '#6a5a6a', 5); }

Object.assign(TOON, {
  // Watanabe no Tsuna: indigo hitatare with white crest pattern, grey-blue hakama, tall black eboshi, the tachi Higekiri at his hip
  tsuna: { kind: 'adult', age: .32, skin: '#e8b88e', skinD: '#cc9a70', hair: '#16121a', hairHi: '#44405a', hairStyle: 'short', top: '#24305a', topD: '#1c2648', pat: 'diamond', patCol: 'rgba(240,236,220,.32)', collar: '#f2ecde', layers: ['#c8342a'],
    sleeve: 'wide', bottom: 'hakama', hakama: '#4a5468', hakamaD: '#3a4254', belt: '#f2ecde', feet: 'straw', wraps: '#e8e0cc', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', brow: 8, jaw: 'long', nose: 'line', bulk: 1.12, h: 1.0, headX: eboshiTallT, behind: tachiHipT },
  // the woman on the bridge: Heian court lady, floor-length hair, layered robes over red hakama, very pale
  nightLady: { kind: 'adult', female: true, age: .14, skin: '#fbeee6', skinD: '#e8d2c8', hair: '#0e0a12', hairHi: '#3a3456', hairStyle: 'heian', top: '#f4f0f6', topD: '#ddd6e2', pat: 'petals', patCol: 'rgba(160,120,190,.4)', collar: '#7a3a8a',
    layers: ['#c8323c', '#e8a0b8', '#7a3a8a'], sleeve: 'wide', bottom: 'skirt', skirt: '#c8302e', skirtD: '#9e2224', pleats: '#e0484a', belt: '#7a3a8a', feet: 'straw', eyes: 'adult', eyeShape: 'droopy', eyeS: 1.08, iris: '#2a1414', lashes: true, brow: 2, lips: '#c8323c', jaw: 'pointed', nose: 'button', h: .93 },
  // Ibaraki-doji: towering crimson oni, wild silver mane, two horns, fangs, gold eyes, claws, a torn dark robe and a tiger-hide waist
  ibaraki: { kind: 'adult', age: .4, skin: '#c4443c', skinD: '#9a2e2e', hair: '#e8e4ec', hairHi: '#ffffff', hairStyle: 'wild', top: '#2a1e30', topD: '#20162a', pat: 'waves', patCol: 'rgba(200,170,230,.25)', collar: '#e8d8c0', fur: '#e8dccc',
    sleeve: 'short', bottom: 'hakama', hakama: '#d8962e', hakamaD: '#b07a22', belt: '#1a1214', feet: 'straw', wraps: '#2a1e1e', eyes: 'adult', eyeShape: 'narrow', iris: '#ffd23f', brow: 11, browCol: '#e8e4ec', jaw: 'wide', nose: 'broad', bulk: 1.55, h: 1.12, horns: [2, '#f2e6c8', 1.5], fangs: 26, claws: '#f6f0e0' },
  // Tsuna's aunt Mashiba (the demon in disguise): bent old woman, white hair, plain brown robe and a hood-cloth
  mashiba: { kind: 'adult', female: true, age: .95, skin: '#e8c8aa', skinD: '#ccaa8a', hair: '#e2ded8', hairHi: '#f6f4f0', hairStyle: 'bun', top: '#6a5446', topD: '#56443a', pat: 'dots', patCol: 'rgba(240,220,190,.25)', collar: '#e8dcc8',
    sleeve: 'wide', bottom: 'skirt', skirt: '#4a3a32', skirtD: '#3a2e28', pleats: '#5a4a40', belt: '#8a6a4a', feet: 'straw', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', lashes: true, brow: 5, browCol: '#e8e4dc', lips: '#b87a6a', jaw: 'round', nose: 'button', h: .86, stoop: .14, headX: veilT, veil: '#5a4a5a' },
  // a shrine maiden at Kitano: white kosode, red hakama, low-tied hair with a paper ribbon
  miko: { kind: 'adult', female: true, age: .2, skin: '#f4d6ba', skinD: '#dcb898', hair: '#141016', hairHi: '#3e3848', hairStyle: 'lowtie', top: '#fbf8f2', topD: '#e6e0d4', collar: '#fbf8f2', layers: ['#c8302e'], sleeve: 'wide', bottom: 'hakama', hakama: '#c8302e', hakamaD: '#a22424', belt: '#c8302e', feet: 'straw', wraps: '#fbf8f2', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', lashes: true, brow: 3, lips: '#d8486a', jaw: 'pointed', nose: 'button', h: .93 },
  // ---------- modern extras for a Kyoto autumn ----------
  akM1: { kind: 'adult', age: .25, tee: true, skin: '#e8b88e', skinD: '#cc9a70', hair: '#16121a', hairHi: '#44405a', hairStyle: 'spiky', top: '#3a5a3a', topD: '#2e4a2e', collar: '#3a5a3a', bottom: 'pants', pants: '#2a2a34', shoes: '#f2f2f2', belt: '#2a2a34', eyes: 'adult', eyeShape: 'round', iris: '#2a1810', brow: 5, jaw: 'round', nose: 'button', h: 1.02, bag: '#2a2a2a', headX: beanieT, cap: '#e8a040', capD: '#c8862a' },
  akM2: { kind: 'adult', age: .5, suit: true, skin: '#eec8a2', skinD: '#d4a882', hair: '#2a2228', hairHi: '#5a5058', hairStyle: 'parted', top: '#4a4a58', topD: '#3a3a46', collar: '#4a4a58', tie: '#7a2a3a', bottom: 'pants', pants: '#3a3a46', shoes: '#1a1416', belt: '#2a2a30', eyes: 'adult', eyeShape: 'narrow', iris: '#2a1810', brow: 6, jaw: 'long', nose: 'line', glasses: true, h: 1.03, bag: '#3a2418' },
  akM3: { kind: 'adult', age: .85, tee: true, skin: '#d8a880', skinD: '#ba8a62', hair: '#c8c4bc', hairHi: '#f0eee8', hairStyle: 'short', top: '#8a6a4a', topD: '#725638', collar: '#8a6a4a', pat: 'dots', patCol: 'rgba(240,220,190,.3)', bottom: 'pants', pants: '#5a5448', shoes: '#4a3424', belt: '#3a2e22', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', brow: 8, browCol: '#e8e4dc', jaw: 'wide', nose: 'broad', bulk: 1.05, h: .93, stoop: .08, headX: beanieT, cap: '#4a5a6a', capD: '#3a4a58' },
  akM4: { kind: 'adult', age: .3, tee: true, skin: '#c89068', skinD: '#ac7650', hair: '#2a1c14', hairHi: '#5a4030', hairStyle: 'short', top: '#c8a050', topD: '#a8843a', collar: '#c8a050', print: '#3a2a1a', bottom: 'pants', pants: '#3a4a6a', shoes: '#c84a3a', belt: '#3a2a1a', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', brow: 6, jaw: 'long', nose: 'long', h: 1.04, bag: '#5a6a3a' },
  akF1: { kind: 'adult', female: true, age: .22, tee: true, skin: '#f4d0b0', skinD: '#dcb090', hair: '#2a1c14', hairHi: '#5a4030', hairStyle: 'long', top: '#e8dcc8', topD: '#d0c4ae', collar: '#e8dcc8', pat: 'dots', patCol: 'rgba(160,110,80,.35)', bottom: 'skirt', skirt: '#8a4a3a', skirtD: '#723a2e', pleats: '#9a5a48', belt: '#8a4a3a', feet: 'straw', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', lashes: true, brow: 3, lips: '#d8486a', jaw: 'pointed', nose: 'button', h: .94, bag: '#c8784a' },
  akF2: { kind: 'adult', female: true, age: .32, tee: true, skin: '#f0cca8', skinD: '#d8ac88', hair: '#141016', hairHi: '#3e3848', hairStyle: 'bob', top: '#2a3a5a', topD: '#202e4a', collar: '#2a3a5a', bottom: 'pants', pants: '#c8b8a0', shoes: '#f2f2f2', belt: '#2a3a5a', eyes: 'adult', eyeShape: 'round', iris: '#2a1810', lashes: true, brow: 3, lips: '#c8486a', jaw: 'round', nose: 'button', glasses: true, h: .95, bag: '#2a2a2a', headX: beanieT, cap: '#f2ecde', capD: '#d8d0c0' },
  akF3: { kind: 'adult', female: true, age: .8, tee: true, skin: '#e6c0a0', skinD: '#cca282', hair: '#d8d4cc', hairHi: '#f4f2ee', hairStyle: 'bun', top: '#5a4a6a', topD: '#463a54', collar: '#5a4a6a', pat: 'dots', patCol: 'rgba(255,255,255,.3)', bottom: 'skirt', skirt: '#3a3440', skirtD: '#2e2a34', pleats: '#4a4450', belt: '#5a4a6a', feet: 'straw', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', lashes: true, brow: 5, lips: '#b8586a', jaw: 'round', nose: 'button', h: .9, stoop: .06, bag: '#7a5a3a' },
  // a visitor in a rented kimono (common at Kyoto shrines), and her friend
  akF4: { kind: 'adult', female: true, age: .2, skin: '#f4d6ba', skinD: '#dcb898', hair: '#2a1c14', hairHi: '#5a4030', hairStyle: 'bun', top: '#f2a8b8', topD: '#d88a9c', pat: 'petals', patCol: 'rgba(255,255,255,.7)', collar: '#fbf8f2', layers: ['#f2c84a'],
    sleeve: 'wide', bottom: 'skirt', skirt: '#f2a8b8', skirtD: '#d88a9c', pleats: '#f6bcc8', belt: '#f2c84a', feet: 'straw', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', lashes: true, brow: 3, lips: '#d8486a', jaw: 'pointed', nose: 'button', h: .93 },
  akF5: { kind: 'adult', female: true, age: .24, skin: '#eec8a2', skinD: '#d4a882', hair: '#141016', hairHi: '#3e3848', hairStyle: 'bun', top: '#3a6a9a', topD: '#2e5680', pat: 'clouds', patCol: 'rgba(255,255,255,.55)', collar: '#fbf8f2', layers: ['#c8342a'],
    sleeve: 'wide', bottom: 'skirt', skirt: '#3a6a9a', skirtD: '#2e5680', pleats: '#4a7aa8', belt: '#c8342a', feet: 'straw', eyes: 'adult', eyeShape: 'round', iris: '#2a1810', lashes: true, brow: 3, lips: '#c8486a', jaw: 'round', nose: 'button', h: .94 },
  akK1: { kind: 'kid', tee: true, skin: '#f2cca8', skinD: '#dcac88', hair: '#16121a', hairHi: '#44405a', hairStyle: 'spiky', top: '#e8a040', topD: '#c8862a', collar: '#e8a040', print: '#2a3a5a', bottom: 'pants', pants: '#2a3a5a', shoes: '#f2f2f2', obi: '#2a2a2a', obiCord: '#2a2a2a', belt: '#2a3a5a', feet: 'geta', eyes: 'kid' },
  akK2: { kind: 'kid', tee: true, skin: '#f4d0b0', skinD: '#dcb090', hair: '#1c1418', hairHi: '#4a4048', hairStyle: 'ponytail', tie: '#f2c84a', top: '#c84a6a', topD: '#a83a58', collar: '#c84a6a', bottom: 'dress', dress: '#c84a6a', pat: 'dots', patCol: 'rgba(255,255,255,.6)', shoes: '#f2c84a', obi: '#2a2a2a', obiCord: '#2a2a2a', belt: '#c84a6a', feet: 'geta', eyes: 'kid' },
});

// ---------- held props ----------
// the demon's severed arm, carried by the wrist: clawed hand above the grip, forearm and upper arm hanging below, a torn sleeve at the stump
THOLD.oniArm = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate((o.holdRot ?? .2) + Math.sin(t * 3) * .04); const sk = '#c4443c', skD = '#962c2c', hi = '#e2705e';
  // forearm (gripped just below the wrist), elbow, upper arm, the torn sleeve at the cut
  ttube(g, 0, 0, 14, 230, 62, 84, sk, 5); ttube(g, 14, 230, 40, 470, 86, 96, sk, 5); tln(g, [-14, 40, -6, 200], 4, hi); tln(g, [6, 260, 18, 440], 4, hi); tln(g, [22, 90, 30, 210], 3, skD); tln(g, [44, 280, 52, 430], 3, skD);
  for (let k = 0; k < 7; k++) tln(g, [-30 + k * 3, 60 + k * 50, -44 + k * 3, 74 + k * 50], 3, '#3a1a1a');   // coarse hair
  tsh(g, 'M-12 460 L92 462 L100 500 L76 492 L70 524 L48 500 L30 530 L18 498 L-6 516 L-18 488 Z', '#2a1e30', 4); tell(g, 42, 478, 40, 16, '#5a1418', 3); tell(g, 42, 478, 20, 7, '#2a0a0c', 0);
  // the hand above the grip: palm, knuckles and four long clawed fingers curling over
  tsh(g, 'M-40 -6 C-50 -70 -20 -110 20 -108 C60 -104 66 -60 48 -6 Z', sk, 5); tsh(g, 'M48 -40 Q78 -54 84 -80 Q70 -92 52 -74 Z', sk, 4);
  [-34, -12, 10, 32].forEach((x, i) => { const L2 = i === 1 || i === 2 ? 1.1 : .95; tsh(g, `M${x - 10} -96 Q${x - 18} ${-150 * L2} ${x} ${-176 * L2} Q${x + 14} ${-150 * L2} ${x + 10} -96 Z`, sk, 4); tln(g, [x - 6, -128, x + 6, -128], 2.4, skD);
    tsh(g, `M${x - 6} ${-170 * L2} Q${x + 4} ${-214 * L2} ${x + 26} ${-226 * L2} Q${x + 12} ${-196 * L2} ${x + 8} ${-168 * L2} Z`, '#f6f0e0', 3); });
  g.restore(); };
// broom (the shrine maiden sweeps leaves)
THOLD.broom = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate((o.holdRot ?? .5) + Math.sin(t * 3) * .18); tln(g, [0, -140, 0, 300], 9, '#c8a868'); tsh(g, 'M-12 290 L12 290 L60 430 L-60 430 Z', '#a88a4a', 4); for (let k = -5; k <= 5; k++) tln(g, [k * 2, 300, k * 11, 428], 2, '#7a6030'); g.restore(); };
// the severed arm lying in the chest / on the floor (actor type 'draw', fn 'oniArm2D'); o.glow 0..1
function oniArm2D(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale(o.s || 1, o.s || 1); if (o.flip) g.scale(-1, 1);
  if (o.glow) glow(g, 0, -120, 520, 'rgba(255,80,60,1)', o.glow * .6);
  const sk = '#c4443c'; ttube(g, -420, -110, -120, -130, 66, 58, sk, 5); ttube(g, -120, -130, 170, -100, 58, 50, sk, 5); tsh(g, 'M-430 -150 L-470 -130 L-450 -110 L-480 -86 L-430 -76 Z', '#2a1e30', 4);
  tsh(g, 'M160 -140 C220 -160 270 -140 280 -100 C286 -70 250 -56 170 -66 Z', sk, 5); const tw = Math.sin(t * 6) * (o.twitch || 0) * 8;
  [-128, -110, -92, -76].forEach((y, i) => { tsh(g, `M270 ${y} Q320 ${y - 6 + tw} 340 ${y + 10} Q316 ${y + 8} 268 ${y + 12} Z`, sk, 4); tsh(g, `M334 ${y + 4} Q376 ${y - 4 + tw} 392 ${y + 22} Q366 ${y + 14} 334 ${y + 16} Z`, '#f6f0e0', 3); });
  g.restore(); }
// Higekiri for the end card insert: a tachi laid flat (actor type 'draw', fn 'tachi2D')
function tachi2D(g, o) { g.save(); g.translate(o.x, o.y - 200); g.scale((o.s || 1) * 1.2, (o.s || 1) * 1.2); g.rotate(-Math.PI / 2 + .08); THOLD.katana(g, [0, 380], { holdRot: 0 }, o.t || 0); g.restore(); }
